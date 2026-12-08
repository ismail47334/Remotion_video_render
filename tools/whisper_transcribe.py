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
from typing import Any, Dict, List, Optional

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
    """Convert video (or exotic audio) to 16 kHz mono wav so decoding never fails."""
    if src.suffix.lower() == ".wav":
        return src
    if src.suffix.lower() in AUDIO_EXT and src.suffix.lower() != ".wav":
        # faster-whisper decodes these fine with av; only convert if av chokes later
        return src
    out = workdir / (src.stem + "_16k.wav")
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return src
    print(f"extracting audio -> {out.name}")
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
        seg_iter, info = model.transcribe(
            str(audio),
            language=language,
            word_timestamps=not args.no_words,
            vad_filter=True,
            beam_size=5,
            condition_on_previous_text=False,
            initial_prompt=args.prompt or None,
        )
        print(f"detected language={info.language} p={getattr(info, 'language_probability', 0):.2f}")

        segments: List[Dict[str, Any]] = []
        for i, s in enumerate(seg_iter):
            text = (s.text or "").strip()
            if not text:
                continue
            seg: Dict[str, Any] = {
                "id": len(segments),
                "start": round(float(s.start), 2),
                "end": round(float(s.end), 2),
                "text": text,
            }
            if not args.no_words and getattr(s, "words", None):
                seg["words"] = [
                    {
                        "text": (w.word or "").strip(),
                        "start": round(float(w.start), 2),
                        "end": round(float(w.end), 2),
                        "probability": round(float(getattr(w, "probability", 0.0)), 3),
                    }
                    for w in s.words if (w.word or "").strip()
                ]
            segments.append(seg)
            if len(segments) % 25 == 0:
                print(f"  ... {len(segments)} segments, {seg['end']:.0f}s")

        if not segments:
            print("no speech detected", file=sys.stderr)
            return 4

        full_text = " ".join(s["text"] for s in segments).strip()
        word_count = sum(len(s.get("words", [])) for s in segments) or len(full_text.split())

        srt = out_dir / "transcript.srt"
        vtt = out_dir / "transcript.vtt"
        txt = out_dir / "transcript.txt"
        js = out_dir / "transcript.json"
        write_srt(segments, srt)
        write_vtt(segments, vtt)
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
            "segments": segments,
            "files": {"json": str(js), "srt": str(srt), "vtt": str(vtt), "txt": str(txt)},
        }
        js.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")

        print(json.dumps({
            "ok": True,
            "language": result["language"],
            "duration": result["duration"],
            "segments": result["segment_count"],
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
