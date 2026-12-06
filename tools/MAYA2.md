# Maya 2 Native TTS (voice-over)

Text → voice-over with **Maya 2 Native** (2.5B, open weights, Apache-2.0): 12 languages
(**bn** en hi ta te kn ml mr gu pa or as), 20 built-in voices, 24 kHz mono.
Runs as a **GGUF model** with the `llama-tts` binary from the ROCmFPX llama.cpp fork —
native C++, **CPU only is enough** (no CUDA, no Python, no PyTorch for the model).

- workflow: `.github/workflows/maya2-tts.yml`
- driver: `tools/maya2_tts.py`
- local one-liner: `tools/maya2_cloud_tts.sh projects/<name> --text "..."`

## Run from the phone

```bash
# short sample, no project needed
tools/maya2_cloud_tts.sh projects/_voice --text "আজ আর কিছু বলব না।" --voice Jahnavi --lang bn

# a whole narration: one line = one segment
tools/maya2_cloud_tts.sh projects/salma --voice Anirban --lang bn
```

It commits `projects/<name>/voice_script.txt`, triggers the workflow on GitHub Actions,
downloads `projects/<name>/assets/voice.wav` and commits that too (input `commit`).

## Script file format

```
# comments start with '#'
@voice Jahnavi
@lang bn
@emotion sad
একটা নাম… শুধু একটা নাম।
রিপোর্টে সেটা লেখা হয়নি, আর তাতেই রাশেদের সাত বছরের চাকরি শেষ।
@emotion none
Ahana | bn | কিন্তু এবার সবাই খুশি।
```

- `@voice` / `@lang` / `@gap` (ms silence) / `@emotion` persist until changed.
- `Voice | lang | text` overrides for one line.
- Long lines are split at `। ! ? … .` (about 220 chars) so the model never gets a paragraph.
- Emotion tags (see below) are best effort: `[sad]`, `[excited]`, `[laughs]`, `[sighs]`,
  `[whisper]`, `[angry]`, `[happy]`, `[crying]`. Unknown brackets are dropped.

## Output

| file | what |
|---|---|
| `assets/voice.wav` | the joined voice-over (16-bit mono, 24 kHz) |
| `assets/voice.srt` | segment level subtitles (start/end per segment) |
| `assets/segments.json` | per segment voice/lang/text/start/end/seed + generation time |
| `assets/script_tokens.json` | every word of the script, ready for `tools/forced_align.py` |
| `assets/timings.txt` | audio seconds vs generation seconds per segment |

Word timestamps are **not** produced by the TTS. Feed `voice.wav` +
`script_tokens.json` to `tools/forced_align.py` (workflow `align-ctc.yml`) to get
`words.js`, then point the screenplay `voice: {audio, transcript}` at them.

## Speed / cost (measured on this repo)

Measured on a GitHub `ubuntu-latest` runner (4 vCPU), Q4_K_M backbone:

| run | what | time |
|---|---|---|
| first | download + build llama.cpp + quantize + 3 segments | 8m 30s |
| later | cache restored, 2 segments | 2m 58s |
| later | cache restored, 4 segments (25 s audio) | ~4m |

Generation speed is **x6–8 slower than real time** (a 3.2 s line takes ~23 s, a 25 s
voice-over ~2m 30s of generation). Plan roughly **7 minutes of job per minute of speech**
on the first pass of a project; the build is cached, the model is re-downloaded or restored.

- Public repo → GitHub-hosted minutes are free.
- Backbone precision: `q4` (quantized in the job, fastest), `q6`, `q8`, `bf16`
  (quality order: bf16 ≥ q8 > q6 > q4, speed the other way round).

## Emotion

There is no style/emotion input in the model — the prompt is `<|lang|> text <|audio|>`, so
"emotion" comes from the writing, the voice and the clock, plus these inline tags:
`[sad] [excited] [laughs] [sighs] [whisper] [angry] [happy] [crying]`.
Only these are passed through; any other bracket is dropped (an unknown tag can be read
aloud). Use `@emotion sad` in the script file or `--strip-tags` to turn tags off.

Measured: the same line with `[sad]` came out **38% longer** (8.08 s vs 5.84 s) — a slower,
heavier delivery. `[excited]` kept the same length but changed the delivery. Judge by ear;
result varies per voice and seed.

## Limits to keep in mind

- No voice cloning here: `--tts-speaker-file` is ignored for Maya2 (20 fixed voices only).
- Numbers, URLs and heavy code-mixing are the weak spots of the model even with
  normalization; listen before publishing.
- Emotion comes mostly from the writing, the voice choice and the seed. Tags are a nudge.
- Model: `maya-research/maya2-native` (Apache-2.0). Mimi codec: CC-BY-4.0 (keep attribution).
