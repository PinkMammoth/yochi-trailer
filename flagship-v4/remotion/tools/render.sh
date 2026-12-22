#!/usr/bin/env bash
# picture + sound -> ../deliverables/. Usage: tools/render.sh [version]   (needs: npm ci, tools/sync-assets.sh, audio/build_audio.py)
# Two halves, one after the other, so a crash costs half a render; then one delivery encode under GitHub's 100 MB file limit.
set -euo pipefail
cd "$(dirname "$0")/.."; V=${1:-v1}; mkdir -p out ../deliverables
O=../deliverables/yochi-earn-it_16x9_$V.mp4
[ -e "$O" ] && { echo "$O exists: pick a new version"; exit 1; }
N=$(python3 -c "import json;print(round(json.load(open('src/timing.json'))['dur']*60))"); H=$((N/2))
node tools/render.mjs out/a.mp4 1 14 0 $((H-1)); node tools/render.mjs out/b.mp4 1 14 $H $((N-1))
printf "file 'a.mp4'\nfile 'b.mp4'\n" > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i ../audio/out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 18 -maxrate 18M -bufsize 30M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$O"
echo "$O"
