#!/usr/bin/env bash
# whisper_cloud.sh <source> [--model small] [--lang bn] [--out DIR] [--prompt "..."]
#                            [--commit] [--no-wait]
#
# Transcribes any audio/video on GitHub Actions with faster-whisper (CPU only),
# then brings transcript.json / .srt / .vtt / .txt back to this machine.
#
# <source> = a path inside the repo (projects/x/assets/voice.mp3) or an http(s) URL.
#
# Examples:
#   tools/whisper_cloud.sh projects/law7_align/assets/voice.mp3 --model small --lang bn
#   tools/whisper_cloud.sh https://example.com/clip.mp4 --model medium --out /sdcard/whisper
set -e

SRC="${1:-}"
[ -z "$SRC" ] && { echo "usage: $0 <repo-path|URL> [--model small] [--lang auto] [--out DIR] ..."; exit 1; }
shift || true

MODEL="small"
LANG_CODE="auto"
PROMPT=""
OUT_DIR=""
DO_COMMIT=0
DO_WAIT=1
VAD="true"
COND="false"

while [ $# -gt 0 ]; do
  case "$1" in
    --model)  MODEL="$2"; shift 2 ;;
    --lang)   LANG_CODE="$2"; shift 2 ;;
    --prompt) PROMPT="$2"; shift 2 ;;
    --out)    OUT_DIR="$2"; shift 2 ;;
    --no-vad) VAD="false"; shift ;;
    --condition) COND="true"; shift ;;
    --commit) DO_COMMIT=1; shift ;;
    --no-wait) DO_WAIT=0; shift ;;
    *) shift ;;
  esac
done

REPO="ismail47334/Remotion_video_render"
STUDIO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$STUDIO_DIR"

if [ ! -f ".github/workflows/whisper-transcribe.yml" ]; then
  echo "This checkout ($(git branch --show-current)) has no whisper-transcribe workflow."
  echo "Run the tool from the main checkout:"
  echo "  cd \"$STUDIO_DIR\" && tools/whisper_cloud.sh $SRC ..."
  exit 1
fi

case "$SRC" in
  http://*|https://*) ;;
  *)
    if [ ! -f "$SRC" ]; then
      echo "Source not found in repo: $SRC"
      exit 1
    fi
    ;;
esac

BRANCH="$(git branch --show-current)"
NAME="$(basename "${SRC%%\?*}")"
NAME="${NAME%.*}"
[ -z "$OUT_DIR" ] && OUT_DIR="whisper-out/$NAME"

echo "=== [1/4] Pushing workflow + tool to GitHub ($REPO / $BRANCH) ==="
git add tools/whisper_transcribe.py tools/whisper_cloud.sh .github/workflows/whisper-transcribe.yml tools/WHISPER.md 2>/dev/null || true
if git diff --staged --quiet; then
  echo "Nothing to commit, using the remote as-is."
else
  git commit -m "whisper: cloud transcription workflow [skip ci]"
  git push origin "$BRANCH"
fi

echo "=== [2/4] Triggering whisper-transcribe (model=$MODEL lang=$LANG_CODE) ==="
gh workflow run whisper-transcribe.yml -R "$REPO" -r "$BRANCH" \
  -f source="$SRC" -f model="$MODEL" -f lang="$LANG_CODE" \
  -f prompt="$PROMPT" -f out="$OUT_DIR" \
  -f vad="$VAD" -f condition="$COND" \
  -f commit=$([ "$DO_COMMIT" = 1 ] && echo true || echo false)

if [ "$DO_WAIT" = 0 ]; then
  echo "Dispatched. Watch: https://github.com/$REPO/actions/workflows/whisper-transcribe.yml"
  exit 0
fi

echo "Waiting for the run to register..."
sleep 10
RUN_ID="$(gh run list --workflow=whisper-transcribe.yml -R "$REPO" --limit 1 \
  --json databaseId -q '.[0].databaseId')"
echo "Run $RUN_ID -> https://github.com/$REPO/actions/runs/$RUN_ID"

echo "=== [3/4] Transcribing in the cloud (model download is cached after the first run) ==="
gh run watch "$RUN_ID" -R "$REPO" -i 15 || {
  echo "Workflow failed. Failed log:"
  gh run view "$RUN_ID" -R "$REPO" --log-failed | tail -60 || true
  exit 1
}

echo "=== [4/4] Downloading transcript ==="
LOCAL_DIR="transcripts/$NAME"
mkdir -p "$LOCAL_DIR"
gh run download "$RUN_ID" -R "$REPO" -n "whisper-$RUN_ID" -D "$LOCAL_DIR" || true

# artifact keeps the repo-relative folder; flatten it for convenience
if [ -d "$LOCAL_DIR/$OUT_DIR" ]; then
  cp -f "$LOCAL_DIR/$OUT_DIR"/transcript.* "$LOCAL_DIR"/ 2>/dev/null || true
fi

ls -lh "$LOCAL_DIR"/transcript.* 2>/dev/null || true
echo "=== Done: $LOCAL_DIR/transcript.json ==="
