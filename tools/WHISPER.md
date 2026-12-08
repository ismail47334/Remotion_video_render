# Whisper transcription (cloud, CPU-only)

Turns any audio/video into text with word timestamps — no GPU, no local build.
Runs on GitHub Actions (`whisper-transcribe.yml`), so the phone/PC only uploads
the source and downloads the result.

## Why

- `tools/align_whisper.py` aligns a **known script** to audio (time only).
- This one **transcribes unknown speech**: subtitles, SEO from transcript,
  checking what a voice-over really says, turning a reference video into text.

## Quick start

```bash
cd remote-render-repo

# a file already in the repo
tools/whisper_cloud.sh projects/law7_align/assets/voice.mp3 --model small --lang bn

# any public URL (mp4/mp3/wav...)
tools/whisper_cloud.sh https://example.com/clip.mp4 --model medium --out whisper-out/clip
```

Results land in `transcripts/<name>/`:

| file | contents |
|---|---|
| `transcript.json` | segments + word timings + chapters + full text |
| `transcript.srt` | subtitles |
| `transcript.vtt` | subtitles for web |
| `transcript.txt` | plain text |

## Models

| model | size | speed (4 vCPU) | note |
|---|---|---|---|
| `tiny` | ~75 MB | ~20× realtime | rough, draft only |
| `base` | ~145 MB | ~12× realtime | ok for English |
| `small` | ~480 MB | ~5× realtime | default, usable Bangla |
| `medium` | ~1.5 GB | ~2× realtime | clearly better Bangla |
| `large-v3` | ~3 GB | ~1× realtime | best accuracy, slowest |

The model is cached between runs (`actions/cache`), so only the first run per
model pays the download.

## Notes

- Bengali text from Whisper is usually good but **names and English words get
  misspelled**. If the exact wording matters, keep the times and fix the text —
  that is what `align_whisper.py` already does with a known script.
- `--prompt` biases spelling: `--prompt "বাংলা গল্প। রাশেদ, মিতু, ক্লায়েন্ট, রিপোর্ট"`.
- `--commit` writes the transcript back into the repo (off by default).
- Long files: the job times out at 180 minutes; `large-v3` on a 2-hour file is
  close to that limit — split or use `medium`.
- Video input is converted to 16 kHz mono WAV with ffmpeg first.
