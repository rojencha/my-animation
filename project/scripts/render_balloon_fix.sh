#!/usr/bin/env bash
# Re-render the shots hit by the ocean z-fight (3, 9, 11, 14) for splicing into the full render.
set -u
cd "$(dirname "$0")/.."
export REMOTION_TMP=${REMOTION_TMP:-$HOME/remotion-tmp} TEMP=${REMOTION_TMP:-$HOME/remotion-tmp} TMP=${REMOTION_TMP:-$HOME/remotion-tmp} TMPDIR=${REMOTION_TMP:-$HOME/remotion-tmp}; mkdir -p "$TMPDIR"
CP=${CHROME_PATH:-}  # optional Chrome/Chromium binary; empty = Remotion downloads its own
OUT=out/balloon/final/fix; mkdir -p $OUT
job() { for r in "$@"; do f=$OUT/seg_$r.mp4; [ -s "$f" ] && continue
  npx remotion render src/index.ts BalloonShort "$f.tmp.mp4" --frames=$r --gl=swangle ${CP:+--browser-executable=$CP} --concurrency=1 \
    --timeout=300000 --codec h264 --crf 16 --pixel-format yuv420p --log=error 2>&1 | grep -v "404\|Failed to load\|^\[" | tail -3
  [ -s "$f.tmp.mp4" ] && mv "$f.tmp.mp4" "$f" && echo "done $r"; done; }
job 1455-1708 & job 159-248 888-974 1157-1238 & wait
