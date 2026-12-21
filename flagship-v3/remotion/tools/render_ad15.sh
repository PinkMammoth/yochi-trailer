#!/usr/bin/env bash
# The 15 s cutdown -> ../deliverables/. Usage: tools/render_ad15.sh [version]   (build its sound first: audio/build_ad15.py)
set -euo pipefail
cd "$(dirname "$0")/.."; V=${1:-v1}; O=../deliverables/yochi-one-candle-15s_16x9_$V.mp4
[ -e "$O" ] && { echo "$O exists: pick a new version"; exit 1; }
COMP=Ad15 node tools/render.mjs out/ad15.mp4 1 16
ffmpeg -v error -y -i out/ad15.mp4 -i ../audio/out/ad15_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -t 15 "$O"
echo "$O"
