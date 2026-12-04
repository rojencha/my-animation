#!/usr/bin/env bash
# Re-render the shots hit by the ocean z-fight (3, 9, 11, 14) for splicing into the full render.
set -u
cd "$(dirname "$0")/.."
export REMOTION_TMP=/tmp/claude-0/remotion-tmp TEMP=/tmp/claude-0/remotion-tmp TMP=/tmp/claude-0/remotion-tmp TMPDIR=/tmp/claude-0/remotion-tmp
CP=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=out/balloon/final/fix; mkdir -p $OUT
job() { for r in "$@"; do f=$OUT/seg_$r.mp4; [ -s "$f" ] && continue
  npx remotion render src/index.ts BalloonShort "$f.tmp.mp4" --frames=$r --gl=swangle --browser-executable=$CP --concurrency=1 \
    --timeout=300000 --codec h264 --crf 16 --pixel-format yuv420p --log=error 2>&1 | grep -v "404\|Failed to load\|^\[" | tail -3
  [ -s "$f.tmp.mp4" ] && mv "$f.tmp.mp4" "$f" && echo "done $r"; done; }
job 1455-1708 & job 159-248 888-974 1157-1238 & wait
