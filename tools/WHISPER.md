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

## Measured on this repo (2026-12-08, ubuntu-latest 4 vCPU, int8)

Test file: `projects/law7_align/assets/voice.mp3` (Bangla TTS narration, 2:07).

| config | result |
|---|---|
| `small`, single pass | **unusable** — mixed Devanagari / Telugu / Kannada junk |
| `large-v3`, single pass, VAD on | 137 words, 14 segments — usable text, a quiet passage skipped, times drift |
| `large-v3`, `--no-vad --condition` | repetition loops, 35 words — do not use |
| `large-v3 --chunk 24` | 66 words, passages dropped — worse than single pass here |

`Transcribe` step for that file with `large-v3` (model already cached): **3m30s**
(~1.6× the audio length). `small` is roughly 4× faster but not usable for Bangla.

## What to use for what

| job | tool |
|---|---|
| your own scripted video (you have the script) | **`align_whisper.py`** — `align.yml` workflow. Whisper is used only for timing; your correct text is kept, so Whisper's spelling never reaches the output. |
| unknown speech: subtitles for a clip, what a reference video says | **this tool** (`large-v3`), then proofread |
| quick draft, English only | `--model small` is fine |

## Notes

- Bengali text from Whisper is usually **good but not clean**: names, English
  words and even common words come out misspelled (`সুধু` for `শুধু`,
  `কাছটা` for `কাজটা`). Rule: **keep the times, fix the words** — that is exactly
  what `align_whisper.py` does when the script is known.
- Quiet narration can be skipped in a single pass. `--no-speech 0.9` and
  `--chunk 24` are the knobs; on the file above neither fully fixed it, so always
  check the transcript against the audio before publishing.
- `--prompt` biases spelling: `--prompt "বাংলা গল্প। রাশেদ, মিতু, ক্লায়েন্ট, রিপোর্ট"`.
- `--commit` writes the transcript back into the repo (off by default).
- Long files: the job times out at 180 minutes. `large-v3` runs ~1.6× the audio
  length, so ~100 minutes of audio is the practical ceiling for one run.
- Video input is decoded to 16 kHz mono WAV with ffmpeg first (PyAV decoding
  skipped passages on some VBR mp3 files).
- SRT/VTT are written from subtitle-sized cues (`--cue-max 7`, `--cue-chars 84`),
  not from Whisper's 20–30 second segments.
