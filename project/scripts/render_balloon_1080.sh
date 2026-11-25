#!/usr/bin/env bash
# Final 1080x1920 render of BalloonShort in resumable chunks (software WebGL), then concat.
set -u
cd "$(dirname "$0")/.."
export REMOTION_TMP=${REMOTION_TMP:-$HOME/remotion-tmp} TEMP=${REMOTION_TMP:-$HOME/remotion-tmp} TMP=${REMOTION_TMP:-$HOME/remotion-tmp} TMPDIR=${REMOTION_TMP:-$HOME/remotion-tmp}; mkdir -p "$TMPDIR"
CP=${CHROME_PATH:-}  # optional Chrome/Chromium binary; empty = Remotion downloads its own
OUT=out/balloon/final
for r in 0-457 458-915 916-1373 1374-1829; do
  f=$OUT/part_$r.mp4
  [ -s "$f" ] && { echo "skip $r"; continue; }
  s=$(date +%s)
  npx remotion render src/index.ts BalloonShort "$f.tmp.mp4" --frames=$r --gl=swangle ${CP:+--browser-executable=$CP} --concurrency=1 \
    --timeout=300000 --codec h264 --crf 16 --pixel-format yuv420p --log=error 2>&1 | grep -v "404\|Failed to load\|^\[" | tail -3
  [ -s "$f.tmp.mp4" ] && mv "$f.tmp.mp4" "$f" && echo "done $r in $(( $(date +%s) - s )) s"
done
