#!/usr/bin/env bash
# Fills public/ (not committed), read-only, from the approved v2 tests, the kit and this film's baked night world.
set -euo pipefail
cd "$(dirname "$0")/.."
R=../..; V=$R/flagship-v2
mkdir -p public/{characters,fonts,poses,mattes,logo,pullback,cast,cp,ll,cards,night}
for id in rampage duel-master; do
  b=$R/yochi-2p5d/characters/$id/build
  [ -f "$b/fig.png" ] || python3 $R/yochi-2p5d/prep/prepare_character.py "$id"
  mkdir -p public/characters/$id; cp "$b"/{fig,bg,depth,meta}.* public/characters/$id/; cp "$b"/flow.png public/characters/$id/ 2>/dev/null || true
  python3 -c "from PIL import Image; Image.new('RGBA',(1392,1828),(0,0,0,0)).save('public/characters/$id/frame.png')"
done
cp $V/film/assets/poses/*.webp public/poses/; cp $V/film/assets/mattes/*.png public/mattes/
cp $V/pullback-test/assets/derived/layers/*.png public/pullback/
cp $V/pullback-test/assets/source/arena-master-v2-as-received.webp public/pullback/arena-master.webp
cp $V/film/assets/cast/*.webp public/cast/
cp $V/cast-performance-test/assets/derived/layers/{arena-*,hr-*}.png public/cp/
cp $V/cast-performance-test-v2/assets/derived/layers/un-*.png public/cp/
cp $V/cold-blooded-v3/assets/derived/layers/*.png public/cp/
cp $V/last-legend-test/assets/derived/layers/*.png public/ll/
cp $R/asset-pack/sumi/avatars/cards/*.webp public/cards/
rm -f public/cards/{gunslinger,starter-perma-bull,cold-blooded}.webp
cp $R/asset-pack/sumi/fonts/*.woff2 $R/asset-pack/sumi/fonts/YujiSyuku-Regular.ttf public/fonts/
cp $R/asset-pack/sumi/logo/yochi-seal-{paper,sumi}.svg public/logo/
cp ../assets/night/* public/night/ 2>/dev/null || true
echo synced
