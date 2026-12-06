#!/usr/bin/env python3
"""Maya 2 Native TTS — script file to one voice-over WAV + timing metadata.

Runs the `llama-tts` binary (ROCmFPX fork of llama.cpp) on the Maya 2 Native GGUF
model. No Python/PyTorch is needed for the model itself; this file only drives the
binary, joins the segments and writes timing metadata for the video engine.

Script file format (voice_script.txt, one segment per line):

    # comments start with '#'
    @voice Jahnavi        # default voice for the lines that follow
    @lang bn              # language code (bn en hi ta te kn ml mr gu pa or as)
    @emotion sad          # best-effort emotion tag, prefixed to the next lines
    @emotion none         # stop prefixing a tag
    @gap 300              # silence after the next segment, in milliseconds
    আজ আর কিছু বলব না।    # one segment
    Ahana | bn | অন্য লাইন   # per-line override: voice | lang | text

Long lines are split at sentence boundaries (। ! ? … .) so the model never gets a
paragraph in one go; every split part becomes its own segment.

Outputs (inside --out):
    <name>.wav          the joined voice-over
    <name>.srt          segment level SRT (not word level)
    segments.json       per segment start/end/text/voice/lang/seed
    script_tokens.json  words of the whole script (for tools/forced_align.py)
    timings.txt         generation time vs audio time per segment
    segments/NNN.wav    the individual segments
"""

import argparse
import json
import os
import re
import subprocess
import sys
import time
import wave

VOICES = [
    "Ahana", "Vaidehi", "Malini", "Charvi", "Jahnavi", "Anirban", "Nakul",
    "Vasant", "Siddhant", "Satvik", "Abhay", "Nivedita", "Ishwari", "Ritvik",
    "Vrinda", "Sreekar", "Kayal", "Shaunak", "Akshat", "Tanushree",
]
LANG_CODES = ["as", "bn", "en", "gu", "hi", "kn", "ml", "mr", "or", "pa", "ta", "te"]
SENT_END = "।!?…"
# the model card documents these as best-effort inline tags; anything else is
# dropped instead of being passed through (unknown brackets can be read aloud)
KNOWN_TAGS = {
    "laughs", "laugh", "sighs", "sigh", "whisper", "whispers",
    "sad", "excited", "angry", "happy", "crying", "cries",
}


def die(msg, code=2):
    print("error: " + msg, file=sys.stderr)
    sys.exit(code)


def parse_script(path, voice, lang, gap_ms, use_tags=True):
    """Return a list of segments: {voice, lang, gap_ms, text, tag}."""
    segs = []
    tag = None
    with open(path, encoding="utf-8") as fh:
        for lineno, raw in enumerate(fh, 1):
            line = raw.strip()
            if not line or line.startswith("#"):
                continue

            if line.startswith("@"):
                m = re.match(r"@(\w+)\s*(.*)$", line)
                if not m:
                    die(f"{path}:{lineno}: bad directive {line!r}")
                key, val = m.group(1).lower(), m.group(2).strip()
                if key == "voice":
                    if val not in VOICES:
                        die(f"{path}:{lineno}: unknown voice {val!r}")
                    voice = val
                elif key == "lang":
                    if val not in LANG_CODES:
                        die(f"{path}:{lineno}: unknown lang {val!r}")
                    lang = val
                elif key == "gap":
                    gap_ms = int(val)
                elif key == "emotion":
                    tag = None if val.lower() in ("", "none", "off") else val.strip("[]").lower()
                    if tag and tag not in KNOWN_TAGS:
                        print("warning: %s:%d unknown emotion tag %r, ignored "
                              "(allowed: %s)" % (path, lineno, tag, ", ".join(sorted(KNOWN_TAGS))),
                              file=sys.stderr)
                        tag = None
                else:
                    die(f"{path}:{lineno}: unknown directive @{key}")
                continue

            seg_voice, seg_lang, text = voice, lang, line
            if "|" in line:
                parts = [p.strip() for p in line.split("|", 2)]
                if (len(parts) == 3 and parts[0] in VOICES and parts[1] in LANG_CODES):
                    seg_voice, seg_lang, text = parts
            if not text:
                continue
            segs.append({
                "voice": seg_voice,
                "lang": seg_lang,
                "gap_ms": gap_ms,
                "tag": tag if use_tags else None,
                "text": text,
            })
    return segs


def split_long(text, max_chars):
    """Split a long line at sentence boundaries, keeping the punctuation."""
    if len(text) <= max_chars:
        return [text]
    pieces = re.findall(r"[^" + SENT_END + r"]*[" + SENT_END + r"]+|[^" + SENT_END + r"]+$", text)
    pieces = [p.strip() for p in pieces if p.strip()]
    out, buf = [], ""
    for p in pieces:
        if buf and len(buf) + 1 + len(p) > max_chars:
            out.append(buf)
            buf = p
        else:
            buf = (buf + " " + p).strip() if buf else p
    if buf:
        out.append(buf)
    # a single sentence can still be too long: hard wrap on whitespace
    final = []
    for piece in out:
        while len(piece) > max_chars:
            cut = piece.rfind(" ", 0, max_chars)
            if cut <= 0:
                cut = max_chars
            final.append(piece[:cut].strip())
            piece = piece[cut:].strip()
        if piece:
            final.append(piece)
    return final


def wav_info(path):
    with wave.open(path, "rb") as w:
        return {
            "rate": w.getframerate(),
            "channels": w.getnchannels(),
            "width": w.getsampwidth(),
            "frames": w.getnframes(),
            "seconds": w.getnframes() / float(w.getframerate() or 1),
        }


def to_pcm16(src, dst, rate=None):
    """Convert anything ffmpeg understands into 16-bit mono PCM WAV."""
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", src]
    if rate:
        cmd += ["-ar", str(rate)]
    cmd += ["-ac", "1", "-c:a", "pcm_s16le", dst]
    subprocess.run(cmd, check=True)
    return dst


def speak(binary, model, mmproj, seg, out_path, seed, threads, timeout, retries=2):
    """Generate one segment. Returns (path, seconds, generation_seconds, seed)."""
    prompt = ("{%s}: %s" % (seg["voice"], seg["text"]))
    if seg.get("tag"):
        prompt = "{%s}: [%s] %s" % (seg["voice"], seg["tag"], seg["text"])

    last_err = ""
    for attempt in range(retries + 1):
        cur_seed = seed + attempt
        cmd = [
            binary, "-m", model, "-mm", mmproj,
            "-ngl", "0", "-t", str(threads),
            "--tts-lang", seg["lang"],
            "-p", prompt,
            "-s", str(cur_seed),
            "-o", out_path,
        ]
        t0 = time.time()
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        except subprocess.TimeoutExpired:
            last_err = "timeout after %ss" % timeout
            continue
        dt = time.time() - t0
        if proc.returncode != 0 or not os.path.exists(out_path) or os.path.getsize(out_path) < 4096:
            tail = (proc.stderr or proc.stdout or "").strip().splitlines()[-6:]
            last_err = "exit %s: %s" % (proc.returncode, " / ".join(tail))
            continue
        try:
            info = wav_info(out_path)
        except Exception as exc:  # noqa: BLE001
            last_err = "bad wav: %s" % exc
            continue
        if info["seconds"] < 0.15:
            last_err = "too short (%.2fs)" % info["seconds"]
            continue
        return out_path, info, dt, cur_seed
    die("segment %r failed: %s" % (seg["text"][:40], last_err), code=1)


def srt_time(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return "%02d:%02d:%02d,%03d" % (h, m, s, ms)


def main():
    ap = argparse.ArgumentParser(description="Maya 2 Native TTS for the video studio")
    ap.add_argument("--bin", default="ROCmFPX/build/bin/llama-tts")
    ap.add_argument("--model", required=True, help="Maya2 backbone .gguf")
    ap.add_argument("--mmproj", required=True, help="mmproj (depth decoder + Mimi) .gguf")
    ap.add_argument("--script", required=True, help="voice script file")
    ap.add_argument("--out", required=True, help="output directory")
    ap.add_argument("--name", default="voice", help="output file base name")
    ap.add_argument("--voice", default="Ahana")
    ap.add_argument("--lang", default="bn")
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--gap-ms", type=int, default=250)
    ap.add_argument("--threads", type=int, default=os.cpu_count() or 4)
    ap.add_argument("--timeout", type=int, default=900, help="seconds per segment")
    ap.add_argument("--max-chars", type=int, default=220)
    ap.add_argument("--strip-tags", action="store_true", help="do not send @emotion tags")
    ap.add_argument("--dry-run", action="store_true", help="only parse and print segments")
    args = ap.parse_args()

    segs = parse_script(args.script, args.voice, args.lang, args.gap_ms, not args.strip_tags)

    expanded = []
    for seg in segs:
        for part in split_long(seg["text"], args.max_chars):
            item = dict(seg)
            item["text"] = part
            expanded.append(item)
    segs = expanded

    if not segs:
        die("script has no segments: %s" % args.script)

    print("segments: %d  (voice=%s lang=%s gap=%dms)" %
          (len(segs), segs[0]["voice"], segs[0]["lang"], args.gap_ms))
    if args.dry_run:
        for i, s in enumerate(segs, 1):
            tag = ("[%s] " % s["tag"]) if s.get("tag") else ""
            print("%3d  %-9s %-3s %s%s" % (i, s["voice"], s["lang"], tag, s["text"]))
        return

    os.makedirs(args.out, exist_ok=True)
    seg_dir = os.path.join(args.out, "segments")
    os.makedirs(seg_dir, exist_ok=True)

    cursor = 0.0
    rows, timings = [], []
    rate = None
    gap_frames_cache = {}

    for i, seg in enumerate(segs, 1):
        raw = os.path.join(seg_dir, "%03d.wav" % i)
        path, info, dt, used_seed = speak(
            args.bin, args.model, args.mmproj, seg, raw,
            args.seed, args.threads, args.timeout)
        if rate is None:
            rate = info["rate"]
        if info["rate"] != rate or info["channels"] != 1 or info["width"] != 2:
            fixed = os.path.join(seg_dir, "%03d_fixed.wav" % i)
            to_pcm16(path, fixed, rate)
            path = fixed
            info = wav_info(path)

        gap_ms = seg["gap_ms"]
        gap_frames = int(rate * gap_ms / 1000.0)
        start = cursor
        end = start + info["seconds"]
        rows.append({
            "index": i,
            "voice": seg["voice"],
            "lang": seg["lang"],
            "tag": seg.get("tag"),
            "text": seg["text"],
            "file": os.path.relpath(path, args.out),
            "start": round(start, 3),
            "end": round(end, 3),
            "gap_ms": gap_ms,
            "dur": round(info["seconds"], 3),
            "gen_seconds": round(dt, 2),
            "seed": used_seed,
        })
        timings.append("%3d  %6.2fs audio  %6.2fs gen  x%.2f  %s" % (
            i, info["seconds"], dt, (dt / info["seconds"]) if info["seconds"] else 0,
            seg["text"][:48]))
        cursor = end + gap_frames / float(rate)

    # join: 16-bit mono PCM, silence between segments
    master = os.path.join(args.out, args.name + ".wav")
    with wave.open(master, "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(rate)
        for row in rows:
            with wave.open(os.path.join(args.out, row["file"]), "rb") as src:
                out.writeframes(src.readframes(src.getnframes()))
            if row is not rows[-1] and row["dur"] > 0:
                gap_frames = int(rate * row["gap_ms"] / 1000.0)
                out.writeframes(b"\x00\x00" * gap_frames)

    # segment level SRT
    with open(os.path.join(args.out, args.name + ".srt"), "w", encoding="utf-8") as fh:
        for row in rows:
            fh.write("%d\n%s --> %s\n%s\n\n" % (
                row["index"], srt_time(row["start"]), srt_time(row["end"]), row["text"]))

    # words of the full script, for tools/forced_align.py
    words = " ".join(s["text"] for s in segs).split()
    with open(os.path.join(args.out, "script_tokens.json"), "w", encoding="utf-8") as fh:
        json.dump(words, fh, ensure_ascii=False, indent=0)

    total = wav_info(master)["seconds"]
    with open(os.path.join(args.out, "segments.json"), "w", encoding="utf-8") as fh:
        json.dump({
            "name": args.name,
            "voice": args.voice,
            "lang": args.lang,
            "seed": args.seed,
            "sampleRate": rate,
            "duration": round(total, 3),
            "segments": rows,
        }, fh, ensure_ascii=False, indent=1)

    with open(os.path.join(args.out, "timings.txt"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(timings) + "\n")

    gen_total = sum(r["gen_seconds"] for r in rows)
    print("\n".join(timings))
    print("\nvoice-over: %s  (%.1fs audio, %.1fs generation, x%.2f)" %
          (master, total, gen_total, (gen_total / total) if total else 0))
    print("segments: %d, words: %d" % (len(rows), len(words)))


if __name__ == "__main__":
    main()
