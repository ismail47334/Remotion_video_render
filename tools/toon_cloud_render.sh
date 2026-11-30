#!/usr/bin/env bash
# toon_cloud_render.sh <project_dir> [--stills-only] [--workers N]
set -e

PROJECT_DIR="${1:-projects/salma}"
PROJECT_DIR="${PROJECT_DIR%/}"
PROJECT_NAME="$(basename "$PROJECT_DIR")"
REPO="ismail47334/Remotion_video_render"
STUDIO_DIR="$(cd "$(dirname "$0")/.." && pwd)"

cd "$STUDIO_DIR"

echo "=== [1/5] Validating screenplay locally ==="
if [ -f "$PROJECT_DIR/screenplay.json" ]; then
  node -e "
    const play = require('./toon-engine/play');
    const P = play.build({ screenplay: '$PROJECT_DIR/screenplay.json', baseDir: '$PROJECT_DIR' });
    console.log('Screenplay valid! Duration: ' + P.TOTAL.toFixed(1) + 's, Shots: ' + P.SH.length);
  "
else
  echo "Project must contain screenplay.json"
  exit 1
fi

echo "=== [2/5] Committing & pushing to GitHub ($REPO) ==="
CURRENT_BRANCH="$(git branch --show-current)"
git add "$PROJECT_DIR" toon-engine .github/workflows/render-toon.yml
if git diff --staged --quiet; then
  echo "No changes to commit, proceeding with current remote state."
else
  git commit -m "Toon project: $PROJECT_NAME [skip ci]"
  git push origin "$CURRENT_BRANCH"
fi

echo "=== [3/5] Triggering GitHub Actions workflow (render-toon) ==="
STILLS_ONLY=false
WORKERS=4
for arg in "$@"; do
  case "$arg" in
    --stills-only) STILLS_ONLY=true ;;
    --workers=*) WORKERS="${arg#*=}" ;;
  esac
done

gh workflow run render-toon.yml -R "$REPO" -r "$CURRENT_BRANCH" \
  -f project="$PROJECT_DIR" \
  -f stills_only="$STILLS_ONLY" \
  -f workers="$WORKERS"

echo "Waiting for run to start..."
sleep 6

RUN_ID="$(gh run list --workflow=render-toon.yml -R "$REPO" --limit 1 --json databaseId -q '.[0].databaseId')"
echo "Workflow run started: ID $RUN_ID"
echo "URL: https://github.com/$REPO/actions/runs/$RUN_ID"

echo "=== [4/5] Watching render in cloud ==="
gh run watch "$RUN_ID" -R "$REPO"

echo "=== [5/5] Downloading rendered artifacts ==="
mkdir -p "$PROJECT_DIR/output"
if [ "$STILLS_ONLY" = "true" ]; then
  gh run download "$RUN_ID" -R "$REPO" -n "toon-stills-$PROJECT_NAME" -D "$PROJECT_DIR/output/stills"
  echo "Stills downloaded to: $PROJECT_DIR/output/stills"
else
  gh run download "$RUN_ID" -R "$REPO" -n "toon-video-$PROJECT_NAME" -D "$PROJECT_DIR/output"
  echo "Video downloaded to: $PROJECT_DIR/output"
  ls -lh "$PROJECT_DIR/output"/*.mp4 || true
fi

echo "=== Done! ==="
