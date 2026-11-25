#!/usr/bin/env bash
# Install the cartoon-3d-short skill for Claude Code and set up its Remotion project.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/.claude/skills/cartoon-3d-short"
if [ "$HERE" != "$DEST" ]; then
  mkdir -p "$HOME/.claude/skills"
  if [ -e "$DEST" ]; then echo "Backing up existing skill to $DEST.bak.$(date +%s)"; mv "$DEST" "$DEST.bak.$(date +%s)"; fi
  cp -R "$HERE" "$DEST"
  echo "Skill copied to $DEST"
fi
command -v node >/dev/null || { echo "Node 18+ is required (https://nodejs.org)"; exit 1; }
command -v ffmpeg >/dev/null || echo "Warning: ffmpeg not found (needed to mux audio and run QA)"
(cd "$DEST/project" && npm install)
echo
echo "Optional Python tools: pip install numpy scipy soundfile kokoro-onnx faster-whisper"
echo "Done. In Claude Code say: \"Use the cartoon short skill and make a 50 s video on <topic>\""
