#!/usr/bin/env bash
# maya2_cloud_tts.sh <project_dir> [--text "..."] [--script file] [--voice Name] [--lang bn]
#                                  [--quant q4|q6|q8|bf16] [--seed 42] [--gap 250]
#                                  [--no-commit] [--no-wait]
#
# Generates a Maya 2 Native voice-over on GitHub Actions (no GPU, no local build),
# then brings <project_dir>/assets/voice.wav back into the repo.
# The script file is projects/<name>/voice_script.txt and is committed, so the
# cloud job always speaks exactly the text that is in the repo.
set -e

PROJECT_DIR="${1:-}"
[ -z "$PROJECT_DIR" ] && { echo "usage: $0 projects/<name> [--text \"...\"] [--script file] ..."; exit 1; }
PROJECT_DIR="${PROJECT_DIR%/}"
PROJECT_NAME="$(basename "$PROJECT_DIR")"
REPO="ismail47334/Remotion_video_render"
STUDIO_DIR="$(cd "$(dirname "$0")/.." && pwd)"

TEXT=""
SCRIPT=""
VOICE="Ahana"
LANG_CODE="bn"
QUANT="q4"
SEED="42"
GAP="250"
DO_COMMIT=1
DO_WAIT=1

while [ $# -gt 0 ]; do
  case "$1" in
    --text)      TEXT="$2"; shift 2 ;;
    --script)    SCRIPT="$2"; shift 2 ;;
    --voice)     VOICE="$2"; shift 2 ;;
    --lang)      LANG_CODE="$2"; shift 2 ;;
    --quant)     QUANT="$2"; shift 2 ;;
    --seed)      SEED="$2"; shift 2 ;;
    --gap)       GAP="$2"; shift 2 ;;
    --no-commit) DO_COMMIT=0; shift ;;
    --no-wait)   DO_WAIT=0; shift ;;
    *) shift ;;
  esac
done

cd "$STUDIO_DIR"

if [ ! -f ".github/workflows/maya2-tts.yml" ]; then
  echo "This checkout ($(git branch --show-current)) has no maya2-tts workflow."
  echo "Run the tool from the main checkout:"
  echo "  cd \"$STUDIO_DIR/remote-render-repo\" && tools/maya2_cloud_tts.sh $PROJECT_DIR ..."
  exit 1
fi

mkdir -p "$PROJECT_DIR"

if [ -n "$TEXT" ]; then
  printf '%s\n' "$TEXT" > "$PROJECT_DIR/voice_script.txt"
  SCRIPT="$PROJECT_DIR/voice_script.txt"
elif [ -z "$SCRIPT" ]; then
  if [ -f "$PROJECT_DIR/voice_script.txt" ]; then
    SCRIPT="$PROJECT_DIR/voice_script.txt"
  else
    echo "No text: pass --text \"...\" or write $PROJECT_DIR/voice_script.txt"
    exit 1
  fi
fi

echo "=== [1/5] Checking script ==="
python3 tools/maya2_tts.py --model x --mmproj y --script "$SCRIPT" \
  --out "$PROJECT_DIR/assets" --dry-run --voice "$VOICE" --lang "$LANG_CODE"
echo "segments above will be generated with voice=$VOICE lang=$LANG_CODE quant=$QUANT"

echo "=== [2/5] Pushing script to GitHub ($REPO) ==="
BRANCH="$(git branch --show-current)"
git add "$SCRIPT" tools/maya2_tts.py tools/maya2_cloud_tts.sh .github/workflows/maya2-tts.yml 2>/dev/null || true
if git diff --staged --quiet; then
  echo "No changes to commit, proceeding with current remote state."
else
  git commit -m "Maya2 script: $PROJECT_NAME [skip ci]"
  git push origin "$BRANCH"
fi

echo "=== [3/5] Triggering maya2-tts on GitHub Actions ==="
gh workflow run maya2-tts.yml -R "$REPO" -r "$BRANCH" \
  -f project="$PROJECT_DIR" \
  -f script="$SCRIPT" \
  -f voice="$VOICE" -f lang="$LANG_CODE" -f quant="$QUANT" \
  -f seed="$SEED" -f gap_ms="$GAP" \
  -f commit=$([ "$DO_COMMIT" = 1 ] && echo true || echo false)

if [ "$DO_WAIT" = 0 ]; then
  echo "Dispatched. Watch: https://github.com/$REPO/actions/workflows/maya2-tts.yml"
  exit 0
fi

echo "Waiting for run to start..."
sleep 10
RUN_ID="$(gh run list --workflow=maya2-tts.yml -R "$REPO" --limit 1 --json databaseId -q '.[0].databaseId')"
echo "Workflow run started: ID $RUN_ID"
echo "URL: https://github.com/$REPO/actions/runs/$RUN_ID"

echo "=== [4/5] Generating the voice-over in the cloud ==="
gh run watch "$RUN_ID" -R "$REPO" -i 15 || {
  echo "Workflow failed. Showing failed logs:"
  gh run view "$RUN_ID" -R "$REPO" --log-failed | tail -60 || true
  exit 1
}

echo "=== [5/5] Downloading the voice-over ==="
mkdir -p "$PROJECT_DIR/assets"
gh run download "$RUN_ID" -R "$REPO" -n "maya2-voice-$PROJECT_NAME" -D "$PROJECT_DIR/assets" || true
git pull --rebase --autostash origin "$BRANCH" >/dev/null 2>&1 || true
ls -lh "$PROJECT_DIR/assets/voice.wav" 2>/dev/null || true

echo "=== Done: $PROJECT_DIR/assets/voice.wav ==="
echo "Next: python tools/forced_align.py to get word timestamps, or render with tools/toon_cloud_render.sh"
