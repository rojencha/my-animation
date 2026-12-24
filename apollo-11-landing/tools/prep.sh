#!/bin/sh
# raw/ -> frames/. Film time t = M + 58 (M = 0 at "Contact light").
# Window: 1 film frame = 1/6 s of real time. DV transfer: M = 2.0 + (s - 193.1)*4.995 (touchdown settling, +/-2 s).
# NASA 720p clip = DV time + 14.61 s (tools/match_hd.py). Frame n is shown from t = n/6 - 0.2.
set -e; cd "$(dirname "$0")/.."; rm -rf frames; mkdir -p frames/win frames/room frames/kranz frames/after frames/men
G="eq=contrast=1.07:saturation=0.9:gamma=0.97:brightness=-0.01,colorbalance=rs=-0.02:bs=0.03:rh=0.03:bh=-0.02"; X="-v error -y"
C="crop=956:712:162:4"
ffmpeg $X -ss 181.048 -t 3.2 -i raw/landing.mp4 -vf "fps=30000/1001,crop=624:468:8:6,scale=956:712:flags=lanczos,$G,eq=brightness=-0.045:contrast=1.08,colorbalance=rs=0.03:gs=-0.03:bs=0.03:gm=-0.02:bm=0.05" -q:v 2 -start_number 0 frames/win/%04d.jpg &
ffmpeg $X -ss 198.628 -t 10.3 -i raw/mcc.mp4 -vf "fps=30000/1001,$C,$G" -q:v 2 -start_number 89 frames/win_%04d.jpg &
wait; mv frames/win_*.jpg frames/win/ 2>/dev/null; for f in frames/win/win_*; do mv "$f" "frames/win/${f##*win_}"; done
# cut <name> <source start> <film start> <duration>
cut(){ n=$(python3 -c "print(round($3*30))"); ffmpeg $X -ss $2 -t $4 -i raw/mcc.mp4 -vf "fps=30,$C,$G" -q:v 3 -start_number $n frames/$1/%04d.jpg; }
cut room 0.1 14.5 16.2 & cut room 16.5 30.7 8.6 & cut kranz 25.6 26 11.3 & cut kranz 37.4 37.3 9.5 & cut men 126.42 46.8 11.4 & wait
cut after 83.4 65.2 12.6 & cut after 70.4 77.8 3.2 & cut after 105.4 87.1 4.9 & wait
P="$G"
ffmpeg $X -i raw/S69-31739.jpg -vf "scale=2600:-2,$P" -q:v 2 frames/crew.jpg
ffmpeg $X -i raw/S69-39593.jpg -vf "scale=1300:-2,$P" -q:v 2 frames/mocr.jpg
ffmpeg $X -i raw/as11-40-5915.jpg -vf "scale=2100:-2,$P" -q:v 2 frames/lm1.jpg
ffmpeg $X -i raw/as11-40-5927.jpg -vf "scale=2100:-2,$P" -q:v 2 frames/lm2.jpg
for d in frames/*/; do echo "$d $(ls $d | head -1) $(ls $d | tail -1) $(ls $d | wc -l)"; done
