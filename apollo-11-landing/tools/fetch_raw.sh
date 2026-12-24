#!/bin/sh
# Download the source material into raw/ (about 215 MB). See SOURCES.md.
set -e; cd "$(dirname "$0")/.."; mkdir -p raw; U="FilmResearch/1.0"; I=https://images-assets.nasa.gov
curl -fL -A $U -o raw/landing.mp4 https://archive.org/download/Apollo-11-16mm-Onboards_Lunar-Landing_30-FPS_719466.mxf/Apollo-11-16mm-Onboards_Lunar-Landing_30-FPS_719466.mp4
curl -fL -A $U -r 27520000-32960000 -o raw/a.mp3 https://archive.org/download/Apollo11Audio/550-AAG.mp3; ffmpeg -v error -y -i raw/a.mp3 raw/land550.wav
V=jsc2019m000563_Apollo_MissionControl_Media_B_roll; curl -fL -A $U -o raw/mcc.mp4 $I/video/$V/$V~large.mp4
for p in S69-31739 S69-39593 as11-40-5915 as11-40-5927; do curl -fL -A $U -o raw/$p.jpg "$I/image/$p/$p~orig.jpg"; done
