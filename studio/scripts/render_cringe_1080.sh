#!/usr/bin/env bash
# Final 1080x1920 render of CringeShort in resumable chunks (software WebGL), then concat.
set -u
cd "$(dirname "$0")/.."
export REMOTION_TMP=/tmp/claude-0/remotion-tmp TEMP=/tmp/claude-0/remotion-tmp TMP=/tmp/claude-0/remotion-tmp TMPDIR=/tmp/claude-0/remotion-tmp
CP=${CHROME_PATH:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
OUT=${OUT:-out/cringe/final2}
mkdir -p $OUT
job() {
for r in "$@"; do
  f=$OUT/part_$r.mp4
  [ -s "$f" ] && { echo "skip $r"; continue; }
  s=$(date +%s)
  npx remotion render src/index.ts CringeShort "$f.tmp.mp4" --frames=$r --gl=swangle --browser-executable=$CP --concurrency=1 \
    --timeout=300000 --codec h264 --crf 16 --pixel-format yuv420p --log=error 2>&1 | grep -v "404\|Failed to load\|^\[" | tail -3
  [ -s "$f.tmp.mp4" ] && mv "$f.tmp.mp4" "$f" && echo "done $r in $(( $(date +%s) - s )) s"
done
}
# 1876 frames (ElevenLabs cut) in 3 parallel chunks (4 cores)
job 0-624 & job 625-1249 & job 1250-1875 & wait
