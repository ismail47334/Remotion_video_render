#!/usr/bin/env bash
# toon_cloud_render.sh <project_dir> [--stills-only | --design-only] [--workers N]
# Pushes the project to GitHub and renders it on GitHub Actions (no Chromium needed locally),
# then downloads the artifacts back into <project_dir>/output/.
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
    const path = require('path');
    const play = require('./toon-engine/play');
    const sp = path.resolve('$PROJECT_DIR/screenplay.json');
    const P = play.build({ screenplay: sp, baseDir: path.dirname(sp) });
    console.log('Screenplay valid! Duration: ' + P.TOTAL.toFixed(1) + 's, Shots: ' + P.SH.length);
  "
else
  echo "Project must contain screenplay.json"
  exit 1
fi

MODE=video
WORKERS=4
for arg in "$@"; do
  case "$arg" in
    --stills-only) MODE=stills ;;
    --design-only) MODE=design ;;
    --workers=*) WORKERS="${arg#*=}" ;;
    --workers) ;;
    *) if [ "$arg" != "$PROJECT_DIR" ] && [[ "$arg" =~ ^[0-9]+$ ]]; then WORKERS="$arg"; fi ;;
  esac
done

echo "=== [2/5] Committing & pushing to GitHub ($REPO) ==="
CURRENT_BRANCH="$(git branch --show-current)"
git add "$PROJECT_DIR" toon-engine tools .github/workflows/render-toon.yml
if git diff --staged --quiet; then
  echo "No changes to commit, proceeding with current remote state."
else
  git commit -m "Toon project: $PROJECT_NAME ($MODE) [skip ci]"
  git push origin "$CURRENT_BRANCH"
fi

echo "=== [3/5] Triggering GitHub Actions workflow (render-toon, mode=$MODE) ==="
gh workflow run render-toon.yml -R "$REPO" -r "$CURRENT_BRANCH" \
  -f project="$PROJECT_DIR" \
  -f stills_only=$([ "$MODE" = "stills" ] && echo true || echo false) \
  -f design_only=$([ "$MODE" = "design" ] && echo true || echo false) \
  -f workers="$WORKERS"

echo "Waiting for run to start..."
sleep 8

RUN_ID="$(gh run list --workflow=render-toon.yml -R "$REPO" --limit 1 --json databaseId -q '.[0].databaseId')"
echo "Workflow run started: ID $RUN_ID"
echo "URL: https://github.com/$REPO/actions/runs/$RUN_ID"

echo "=== [4/5] Watching render in cloud ==="
gh run watch "$RUN_ID" -R "$REPO" || {
  echo "Workflow failed. Showing failed logs:"
  gh run view "$RUN_ID" -R "$REPO" --log-failed || true
  exit 1
}

echo "=== [5/5] Downloading rendered artifacts ==="
mkdir -p "$PROJECT_DIR/output"
case "$MODE" in
  stills)
    gh run download "$RUN_ID" -R "$REPO" -n "toon-stills-$PROJECT_NAME" -D "$PROJECT_DIR/output/stills"
    echo "Stills downloaded to: $PROJECT_DIR/output/stills"
    ;;
  design)
    gh run download "$RUN_ID" -R "$REPO" -n "toon-design-$PROJECT_NAME" -D "$PROJECT_DIR/output/design"
    echo "Design sheets downloaded to: $PROJECT_DIR/output/design"
    ;;
  *)
    gh run download "$RUN_ID" -R "$REPO" -n "toon-video-$PROJECT_NAME" -D "$PROJECT_DIR/output"
    echo "Video downloaded to: $PROJECT_DIR/output"
    ls -lh "$PROJECT_DIR/output"/*.mp4 || true
    ;;
esac

echo "=== Done! ==="
