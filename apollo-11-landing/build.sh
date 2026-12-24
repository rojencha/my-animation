#!/bin/sh
# Rebuild the film: sh build.sh   (needs the Lemo-Opuscar library, raw/ filled as listed in SOURCES.md)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
[ -f "$HERE/raw/land550.wav" ] || sh "$HERE/tools/fetch_raw.sh"
[ -d "$HERE/frames/win" ] || sh "$HERE/tools/prep.sh"
cd "$LIB"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
"$LIB/.venv/bin/python" "$HERE/tools/master.py"   # replaces mux.sh, which needs ffmpeg 7
