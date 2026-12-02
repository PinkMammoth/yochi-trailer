# Cold Blooded v3: the mask lift

**Status: for owner review.** This is a new folder; v1, v2 and every approved painting are untouched. Nothing is
integrated into the flagship, merged or published.

## The short answer

**The third painting solves it.** In v3 the mask travels from his chest to his face as one rigid object:
- it keeps its front, its markings, its shape and its grip throughout;
- it turns by 3.4° in total, smoothly;
- it passes in front of his face (never through it), and his expression disappears behind it.

Measured on the encoded frames (`cold-blooded-v3-mask-orientation-diagnostic.jpg`):
- **v3:** the largest frame-to-frame turn is 0.6° (at the final settle), and the mask's front is recognised in
  every frame (≥38 SIFT inliers).
- **v2, measured the same way:** it turns 2.2° in one frame, and its front stops being recognised for about 40
  frames (inliers near 6). That's the flip you saw.

## 1. Why v2 flipped (it wasn't the art)

The three paintings' masks are the same rigid object. Brought back to the same pose, they show the same snout, eye
slot, markings and grip (`cold-blooded-v3-pose-registration.jpg`). Measured on the masks themselves:

| | rotation | scale | |
|---|---|---|---|
| A → B | +0.3° | 0.986 | the bridge is a near-pure translation: 110 px up |
| B → C | −2.9° | 0.965 | 179 px up |

v2 had no bridge and used an **eyeballed** path (320 px) plus an **invented 5° turn about the wrong pivot**. At the
hand-over, the raised mask therefore appeared ~30 px off and turned the wrong way. Under motion blur that read as a
flip. The cause was my implementation, not the artwork.

## 2. The technique (chosen: "relay")

- **Registration.** All three paintings are registered on A's canvas. B was painted from A: its body matches to
  0.85 px. C's matches to 1.29 px.
- **One moving piece per painting.** Each painting's mask, hand, forearm and sleeve cuff is a single piece.
  - It's cut along its real edges: GrabCut seeded by an authored outline, then trimmed along the mask's own left
    contour, so none of his face, chin or hair travels with it.
  - It moves only by the **measured similarity, interpolated about the mask's centre**: translation along the
    measured path, ≤3° of rotation, ≤3.5% of scale. Nothing is warped or deformed.
- **A relay of arms.**
  1. **A's arm** carries the first stretch.
  2. Where it lands exactly on B's mask (within 1.5 px), **B's arm** takes over mid-movement. This is invisible
     frame by frame (f164→165).
  3. **B's arm** carries the second stretch. Meanwhile **C's raised sleeve rises into the bottom of the frame**
     behind it, so the sleeve follows the elbow instead of jumping.
  4. On arrival, a cut to **C's own painting**: the head settles into the mask (kept from v2).
- **One ease over the whole path**, by distance, so the speed is continuous through every hand-over.
- **Plate.** Under the moving arm, the figure comes from a no-arm plate built from whichever painting is clear at
  each pixel.
- **Motion blur** is sized like a 180° shutter (about half each frame's travel). It doesn't hide anything: the
  hand-over is geometric, not concealed.

**Timing.** Cinematic (5.9 s):
- 0–2.1 s: recognition, as the grey reaches the world, then him;
- 2.1–3.5 s: the withdrawal (1.4 s);
- 3.58 s: the concealment, the settle into C;
- 3.6–4.7 s: acceptance, complete stillness with no breath;
- 4.7–5.9 s: the wash and a slow pull back.

The trailer is 8 beats (2.73 s): the lift takes a full 1.0 s (not rushed), then the grey 敗 and `−80 USDC`
(provisional).

## 3. A/B (`cold-blooded-v3-method-ab.jpg`; method B is `cold-blooded-v3-method-b-single-arm.mp4`)

**Method B, "single rigid mask":** B's arm (the bridge) carries the whole path from A's pose to C's.
- Equally smooth in orientation: 0.6° maximum frame-to-frame turn, ≥43 inliers.
- But its hand-over from A happens on the first moving frame, at almost zero speed. The knuckles and the forearm's
  angle change visibly while the mask is barely moving.

**The relay is better:** each stretch is carried by the painting drawn nearest that pose, so near any rest you always
see an original painting.

## 4. What remains, candidly

1. **The settle cut (f214→215).** The mask holds its position (<2 px) and orientation, but its *brushwork* changes,
   because B's and C's masks are separately painted. At the same frame his head lowers into it (C's head is bowed
   more). This is v2's settle, which you asked me to keep. A dissolve here would double the markings, so it stays a
   cut.
2. **Arm and sleeve between keys.** The forearm moves rigidly with the hand. The elbow's actual bend is only what
   each painting shows; it isn't animated between them. The forearm's angle changes at the A→B hand-over. That's
   hidden by the close framing, with the forearm running off the bottom of the frame, and by the motion. In a wider
   framing you'd see the angle change.
3. **A small residue.** A thin dark sliver along the cuff's left edge may travel with A's arm for its first ~110 px.
   It isn't visible in the 1080p frames I checked.
4. **Resolution.** The three paintings arrived at 1086×1448, and the close-up is a ~1.7× upscale (soft). This is
   unchanged from v2.
5. **Sound** is a placeholder and **unauditioned**: the flagship's track at bar 137, plus synthesised effects.

**I can't play video at normal speed.** I judged the result from:
- every frame of the movement (`cold-blooded-v3-mask-transition-dense.jpg`);
- full-resolution crops through both hand-overs;
- the measured orientation tracking.

Along the way the frames caught two defects, which I fixed before the final render: a ghost of B's cheek travelling
with its mask, and blur three times too strong. Whether it feels ceremonial at speed is your call.

**Further artwork:** none is needed for this close-up gesture. A wide version, with the whole arm visible, would need
the elbow's bend between keys: a fourth painting, "forearm level with the collar", or the hand-over left to the cut.

## 5. Files

| | |
|---|---|
| `deliverables/cold-blooded-v3-cinematic.mp4`, `-trailer.mp4` | v3, the relay (5.9 s / 2.73 s) |
| `deliverables/cold-blooded-v3-method-b-single-arm.mp4` | the A/B alternative |
| `deliverables/cold-blooded-v3-mask-transition-dense.jpg` | every frame f118–225, plus the whole cut every 0.1 s |
| `deliverables/cold-blooded-v3-mask-orientation-diagnostic.jpg` | the measured mask path, up-axis, rotation, scale and inliers per frame: v3 relay, v3 single, v2 |
| `deliverables/cold-blooded-v3-pose-registration.jpg`, `-layers.jpg`, `-method-ab.jpg`, `*-contact.jpg` | registration, layers, A/B, contact sheets |
| `assets/derived/layers/` | arm-A/B/C (mask + hand + forearm + cuff, RGBA), plate, sleeve-C, C, A, paths.json (the measured transforms) |
| `assets/derived/diag/` | locked-camera renders (v3 relay, v3 single, v2) and the per-frame measurements (json) |
| `audio/out/` | separate music, sfx and mix stems per cut |
| `remotion/src/ColdBlooded3.tsx`, `timing.ts` | the shot and every timing |

Rebuild:

```bash
cd flagship-v2/cold-blooded-v3
python3 tools/register.py
for p in A-mask-lowered B-mask-chin; do python3 ../film/tools/matte.py assets/source/cb-$p.webp assets/derived/cb-$p-matte.png --fill-holes; done
python3 tools/prep.py
cd remotion && npm ci && tools/sync-assets.sh && node --experimental-strip-types tools/timing.mts && python3 ../audio/build.py
tools/render.sh ColdBlooded3-Cinematic cb3-cinematic ../deliverables/cold-blooded-v3-cinematic.mp4      # also -Trailer, -Single
tools/render.sh ColdBlooded3-Cinematic cb3-cinematic ../assets/derived/diag/v3-relay-locked.mp4 '{"lockCam":true}'
cd .. && python3 tools/diagnose.py assets/derived/diag/v3-relay-locked.mp4 118 232 assets/derived/diag/v3-relay "v3 relay"
python3 tools/sheets.py
```
