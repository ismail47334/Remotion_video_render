"""Transcribe any audio/video to timestamped JSON + SRT + VTT + TXT with faster-whisper.

Cloud-friendly: no GPU, int8 on CPU. Designed for GitHub Actions (see
.github/workflows/whisper-transcribe.yml) but runs anywhere faster-whisper installs.

Usage:
  python tools/whisper_transcribe.py <audio|video|URL> [--out DIR] [--model small]
                                     [--lang auto] [--no-words] [--prompt "..."]
                                     [--chapters-every 180]

Outputs in --out (default: <source dir>/whisper):
  transcript.json  full segments (+ word timings), chapters, text
  transcript.srt   subtitles
  transcript.vtt   subtitles (web)
  transcript.txt   plain text

Models: tiny, base, small, medium, large-v3 (bigger = slower but more accurate;
Bengali is noticeably better from 'medium' up).
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

VIDEO_EXT = {".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v", ".ts", ".flv", ".wmv"}
AUDIO_EXT = {".wav", ".mp3", ".m4a", ".aac", ".ogg", ".opus", ".flac", ".wma"}


# ------------------------------------------------------------------ input
def fetch_source(src: str, workdir: Path) -> Path:
    """Local path stays as-is; http(s) URL is downloaded into workdir."""
    if re.match(r"^https?://", src):
        name = os.path.basename(src.split("?")[0]) or "input"
        dest = workdir / name
        print(f"downloading {src}")
        urllib.request.urlretrieve(src, dest)
        return dest
    p = Path(src).expanduser()
    if not p.exists():
        raise SystemExit(f"source not found: {p}")
    return p


def to_wav16k(src: Path, workdir: Path) -> Path:
    """Convert everything (mp3/mp4/m4a/...) to 16 kHz mono wav with ffmpeg.

    Decoding through ffmpeg instead of PyAV avoids timestamp/seek glitches that
    make Whisper skip whole passages on some VBR mp3 files.
    """
    if src.suffix.lower() == ".wav":
        return src
    out = workdir / (src.stem + "_16k.wav")
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return src
    print(f"decoding -> {out.name}")
    subprocess.run(
        [ffmpeg, "-y", "-loglevel", "error", "-i", str(src),
         "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(out)],
        check=True,
    )
    return out


# ------------------------------------------------------------------ output
def fmt_ts(sec: float, sep: str = ",") -> str:
    sec = max(0.0, float(sec))
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    if ms == 1000:
        s, ms = s + 1, 0
    return f"{h:02d}:{m:02d}:{s:02d}{sep}{ms:03d}"


def write_srt(segments: List[Dict[str, Any]], path: Path) -> None:
    with path.open("w", encoding="utf-8") as fh:
        for i, s in enumerate(segments, 1):
            fh.write(f"{i}\n{fmt_ts(s['start'])} --> {fmt_ts(s['end'])}\n{s['text']}\n\n")


def write_vtt(segments: List[Dict[str, Any]], path: Path) -> None:
    with path.open("w", encoding="utf-8") as fh:
        fh.write("WEBVTT\n\n")
        for i, s in enumerate(segments, 1):
            fh.write(f"{i}\n{fmt_ts(s['start'], '.')} --> {fmt_ts(s['end'], '.')}\n{s['text']}\n\n")


def split_into_cues(
    segments: List[Dict[str, Any]], max_sec: float, max_chars: int
) -> List[Dict[str, Any]]:
    """Split long Whisper segments into subtitle-sized cues at word boundaries.

    Whisper happily returns 20-30s segments; SRT players show those as one giant
    line. Cues stay <= max_sec and <= max_chars, never cutting a word.
    """
    cues: List[Dict[str, Any]] = []
    for seg in segments:
        words = seg.get("words") or []
        if not words:
            # no word timings: split the text proportionally
            text = seg["text"]
            dur = max(0.1, seg["end"] - seg["start"])
            parts = max(1, int(dur / max_sec) + (1 if dur % max_sec else 0))
            if len(text) <= max_chars and dur <= max_sec:
                cues.append({"start": seg["start"], "end": seg["end"], "text": text})
                continue
            tokens = text.split()
            per = max(1, len(tokens) // parts)
            for i in range(0, len(tokens), per):
                chunk = " ".join(tokens[i:i + per])
                if not chunk:
                    continue
                s = seg["start"] + dur * (i / max(1, len(tokens)))
                e = min(seg["end"], s + dur * (len(tokens[i:i + per]) / max(1, len(tokens))) + 0.05)
                cues.append({"start": round(s, 2), "end": round(e, 2), "text": chunk})
            continue

        cur: List[Dict[str, Any]] = []
        for w in words:
            candidate = " ".join(x["text"] for x in cur + [w])
            too_long = (
                cur
                and (
                    w["end"] - cur[0]["start"] > max_sec
                    or len(candidate) > max_chars
                )
            )
            if too_long:
                cues.append({
                    "start": cur[0]["start"],
                    "end": cur[-1]["end"],
                    "text": " ".join(x["text"] for x in cur),
                })
                cur = [w]
            else:
                cur.append(w)
        if cur:
            cues.append({
                "start": cur[0]["start"],
                "end": cur[-1]["end"],
                "text": " ".join(x["text"] for x in cur),
            })
    return cues


def build_chapters(segments: List[Dict[str, Any]], every: float) -> List[Dict[str, Any]]:
    chapters: List[Dict[str, Any]] = []
    next_at = 0.0
    for s in segments:
        if s["start"] >= next_at and s["text"].strip():
            chapters.append({"start": round(s["start"], 2), "title": s["text"].strip()[:60]})
            next_at = s["start"] + every
    return chapters


# ------------------------------------------------------------------ main
def main() -> int:
    ap = argparse.ArgumentParser(description="Whisper transcription -> JSON/SRT/VTT/TXT")
    ap.add_argument("source")
    ap.add_argument("--out", default="")
    ap.add_argument("--model", default="small")
    ap.add_argument("--lang", default="auto", help="auto | bn | en | hi ...")
    ap.add_argument("--no-words", action="store_true", help="skip word-level timestamps")
    ap.add_argument("--prompt", default="", help="initial prompt (names, spellings)")
    ap.add_argument("--chapters-every", type=float, default=180.0)
    ap.add_argument("--cue-max", type=float, default=7.0, help="max seconds per subtitle cue")
    ap.add_argument("--cue-chars", type=int, default=84, help="max characters per cue")
    ap.add_argument("--no-vad", action="store_true", help="disable VAD trimming (use if speech is dropped)")
    ap.add_argument("--condition", action="store_true", help="condition_on_previous_text (steadier long runs)")
    ap.add_argument("--beam", type=int, default=5)
    ap.add_argument("--no-speech", type=float, default=0.6,
                    help="no_speech_threshold (raise to 0.9 if quiet speech is skipped)")
    ap.add_argument("--logprob", type=float, default=-1.0,
                    help="log_prob_threshold; lower (e.g. -2.0) keeps uncertain speech")
    ap.add_argument("--compression", type=float, default=2.4,
                    help="compression_ratio_threshold; raise (e.g. 3.0) to stop skips")
    ap.add_argument("--chunk", type=float, default=0.0,
                    help="cut audio into N-second chunks (e.g. 24) — fixes skipped passages "
                         "and timestamp drift on long files; 0 = single pass")
    ap.add_argument("--threads", type=int, default=4)
    args = ap.parse_args()

    try:
        from faster_whisper import WhisperModel  # noqa: WPS433
    except ImportError:
        print("faster-whisper missing. Install: pip install faster-whisper", file=sys.stderr)
        return 3

    tmp = Path(tempfile.mkdtemp(prefix="whisper_"))
    try:
        src = fetch_source(args.source, tmp)
        audio = to_wav16k(src, tmp)

        out_dir = Path(args.out) if args.out else (src.parent / "whisper")
        out_dir.mkdir(parents=True, exist_ok=True)

        print(f"loading model={args.model} (int8, cpu_threads={args.threads})")
        model = WhisperModel(args.model, device="cpu", compute_type="int8",
                             cpu_threads=args.threads)

        language = None if args.lang in ("", "auto", "None") else args.lang

        def transcribe_span(path: Path, offset: float) -> Tuple[List[Dict[str, Any]], Any]:
            seg_iter, info = model.transcribe(
                str(path),
                language=language,
                word_timestamps=not args.no_words,
                vad_filter=not args.no_vad,
                no_speech_threshold=args.no_speech,
                log_prob_threshold=args.logprob,
                compression_ratio_threshold=args.compression,
                beam_size=args.beam,
                condition_on_previous_text=args.condition,
                initial_prompt=args.prompt or None,
            )
            out: List[Dict[str, Any]] = []
            for s in seg_iter:
                text = (s.text or "").strip()
                if not text:
                    continue
                seg: Dict[str, Any] = {
                    "start": round(offset + float(s.start), 2),
                    "end": round(offset + float(s.end), 2),
                    "text": text,
                }
                if not args.no_words and getattr(s, "words", None):
                    seg["words"] = [
                        {
                            "text": (w.word or "").strip(),
                            "start": round(offset + float(w.start), 2),
                            "end": round(offset + float(w.end), 2),
                            "probability": round(float(getattr(w, "probability", 0.0)), 3),
                        }
                        for w in s.words if (w.word or "").strip()
                    ]
                out.append(seg)
            return out, info

        segments: List[Dict[str, Any]] = []
        if args.chunk and args.chunk > 0:
            total = float(subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration",
                 "-of", "csv=p=0", str(audio)], text=True).strip() or 0)
            step = args.chunk
            pos = 0.0
            idx = 0
            info = None
            while pos < total - 0.2:
                end = min(pos + step, total)
                part = tmp / f"chunk_{idx:04d}.wav"
                subprocess.run(
                    ["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{pos:.3f}",
                     "-to", f"{end:.3f}", "-i", str(audio),
                     "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(part)],
                    check=True,
                )
                got, info = transcribe_span(part, pos)
                segments.extend(got)
                print(f"  chunk {idx} {pos:.0f}-{end:.0f}s -> {len(got)} segments")
                pos = end
                idx += 1
        else:
            segments, info = transcribe_span(audio, 0.0)

        if info is not None:
            print(f"detected language={info.language} p={getattr(info, 'language_probability', 0):.2f}")

        # chunk boundaries can repeat a line; collapse consecutive duplicates
        deduped: List[Dict[str, Any]] = []
        for seg in segments:
            if deduped and seg["text"].strip() == deduped[-1]["text"].strip():
                deduped[-1]["end"] = max(deduped[-1]["end"], seg["end"])
                continue
            deduped.append(seg)
        segments = deduped

        for i, seg in enumerate(segments):
            seg["id"] = i

        if not segments:
            print("no speech detected", file=sys.stderr)
            return 4

        full_text = " ".join(s["text"] for s in segments).strip()
        word_count = sum(len(s.get("words", [])) for s in segments) or len(full_text.split())
        cues = split_into_cues(segments, args.cue_max, args.cue_chars)

        srt = out_dir / "transcript.srt"
        vtt = out_dir / "transcript.vtt"
        txt = out_dir / "transcript.txt"
        js = out_dir / "transcript.json"
        write_srt(cues, srt)
        write_vtt(cues, vtt)
        txt.write_text(full_text, encoding="utf-8")

        result = {
            "success": True,
            "source": str(args.source),
            "model": args.model,
            "language": info.language,
            "language_probability": round(float(getattr(info, "language_probability", 0.0)), 3),
            "duration": round(float(segments[-1]["end"]), 2),
            "segment_count": len(segments),
            "word_count": word_count,
            "text": full_text,
            "chapters": build_chapters(segments, args.chapters_every),
            "cues": cues,
            "cue_count": len(cues),
            "segments": segments,
            "files": {"json": str(js), "srt": str(srt), "vtt": str(vtt), "txt": str(txt)},
        }
        js.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")

        print(json.dumps({
            "ok": True,
            "language": result["language"],
            "duration": result["duration"],
            "segments": result["segment_count"],
            "cues": result["cue_count"],
            "words": result["word_count"],
            "out": str(out_dir),
        }, ensure_ascii=False))
        print("\n--- transcript head ---")
        print(full_text[:600] + ("..." if len(full_text) > 600 else ""))
        return 0
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    raise SystemExit(main())
