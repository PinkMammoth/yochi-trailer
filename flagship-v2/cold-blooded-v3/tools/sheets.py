#!/usr/bin/env python3
"""Review sheets for Cold Blooded v3, from the encoded renders. usage: python3 tools/sheets.py
  cold-blooded-v3-pose-registration.jpg   the three paintings, the three masks mapped back to A's mask (same object?), numbers
  cold-blooded-v3-layers.jpg              the moving arm layers, the plate, C's rising sleeve
  cold-blooded-v3-mask-transition-dense.jpg   EVERY frame of the movement (cinematic), face crop, plus the full frame every 0.1 s
  cold-blooded-v3-method-ab.jpg           method A (relay, chosen) vs method B (single arm) vs v2, same moments
  <cut>-contact.jpg                       timed contact sheets
"""
import json, os, shutil, subprocess, tempfile, atexit
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DL = f'{H}/deliverables'; DR = f'{H}/assets/derived'
INK, PAPER = (22, 19, 15), (242, 236, 224)
def font(s):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
    except OSError: return ImageFont.load_default()
_c = {}
def frames(mp4):
    if mp4 in _c: return _c[mp4]
    d = tempfile.mkdtemp(); atexit.register(shutil.rmtree, d, True)
    subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-q:v', '2', f'{d}/%04d.jpg'], check=True); _c[mp4] = (d, len(os.listdir(d))); return _c[mp4]
def fr(d, i): return Image.open(f'{d}/{i + 1:04d}.jpg').convert('RGB')
def label(im, t, s=20):
    im = im.copy(); dr = ImageDraw.Draw(im); dr.rectangle([0, 0, im.width, s + 10], fill=INK); dr.text((6, 4), t, fill=PAPER, font=font(s)); return im
def grid(tiles, cols, tw, th, title, caps=None, top=56, cap_h=20, pad=4):
    rows = (len(tiles) + cols - 1) // cols
    S = Image.new('RGB', (cols * (tw + pad) + pad, top + rows * (th + cap_h + pad) + pad), PAPER); dr = ImageDraw.Draw(S); dr.text((8, 14), title, fill=INK, font=font(24))
    for i, im in enumerate(tiles):
        x = pad + (i % cols) * (tw + pad); y = top + (i // cols) * (th + cap_h + pad); S.paste(im.resize((tw, th), Image.LANCZOS), (x, y))
        if caps: dr.text((x + 2, y + th + 2), caps[i], fill=INK, font=font(14))
    return S
def stack(*ims):
    S = Image.new('RGB', (max(i.width for i in ims), sum(i.height for i in ims)), PAPER); y = 0
    for i in ims: S.paste(i, (0, y)); y += i.height
    return S

# ---- registration: the three paintings and the three masks brought back to A's mask pose
reg = json.load(open(f'{DR}/registration.json'))
A = cv2.imread(f'{H}/assets/source/cb-A-mask-lowered.webp'); B = cv2.imread(f'{DR}/reg/B-on-A.png'); C = cv2.imread(f'{DR}/reg/C-on-A.png')
h, w = A.shape[:2]
back = lambda img, M: cv2.warpAffine(img, cv2.invertAffineTransform(np.float32(M)), (w, h), flags=cv2.INTER_LANCZOS4)
crop = lambda x: Image.fromarray(cv2.cvtColor(x[380:740, 580:840], cv2.COLOR_BGR2RGB))
src = [Image.open(f'{H}/assets/source/{f}').convert('RGB') for f in ('cb-A-mask-lowered.webp', 'cb-B-mask-chin.webp', 'cb-C-mask-raised.webp')]
top = grid([label(s, n) for s, n in zip(src, ('A: mask lowered', 'B: mask at the chin (new bridge)', 'C: mask raised'))] +
           [label(crop(A), "A's mask"), label(crop(back(B, reg['mask_AB']['M'])), "B's mask, mapped back to A's"), label(crop(back(C, reg['mask_AC']['M'])), "C's mask, mapped back to A's")],
           3, 520, 693, 'COLD BLOODED v3 · the three paintings, and their masks brought back to the same pose (one object: same front, markings, grip)', cap_h=0)
dr = ImageDraw.Draw(top); y = top.height - 150
S = Image.new('RGB', (top.width, top.height + 170), PAPER); S.paste(top, (0, 0)); dr = ImageDraw.Draw(S); y = top.height + 8
for k, t in (('B', 'B body onto A'), ('C', 'C body onto A')):
    r = reg[k]; dr.text((12, y), f"{t}: scale {r['scale']:.4f}, rotation {r['rot']:+.2f} deg, {r['inliers']} inliers, median {r['res']:.2f} px", fill=INK, font=font(19)); y += 26
for k, t in (('mask_AB', 'mask A -> B'), ('mask_BC', 'mask B -> C'), ('mask_AC', 'mask A -> C')):
    r = reg[k]; dr.text((12, y), f"{t}: rotation {r['rot']:+.2f} deg, scale {r['scale']:.3f}, {r['inliers']} inliers of {r['matches']}, median {r['res']:.2f} px", fill=INK, font=font(19)); y += 26
S.save(f'{DL}/cold-blooded-v3-pose-registration.jpg', quality=86)

# ---- layers
L = f'{DR}/layers'
def chk(n):
    a = np.array(Image.open(f'{L}/{n}.png')).astype(np.float32); al = a[..., 3:] / 255
    return Image.fromarray((a[..., :3] * al + np.array([255, 0, 255]) * (1 - al)).astype(np.uint8))
grid([label(chk(n), c) for n, c in (('arm-A', "A's mask+hand+forearm+cuff"), ('arm-B', "B's (the bridge)"), ('arm-C', "C's (plate only)"), ('plate', 'plate: no arm'), ('sleeve-C', "C's rising sleeve"))],
     5, 362, 483, 'COLD BLOODED v3 · layers (magenta = transparent)', cap_h=0).save(f'{DL}/cold-blooded-v3-layers.jpg', quality=86)

# ---- dense transition sheet + contacts
cin = f'{DL}/cold-blooded-v3-cinematic.mp4'
d, n = frames(cin)
idx = list(range(118, 226))
dense = grid([fr(d, i).crop((560, 0, 1620, 1060)) for i in idx], 12, 200, 200, 'COLD BLOODED v3 · EVERY frame of the mask movement (cinematic f118-225, 60 fps), face crop of the encoded video',
             [f'f{i}' for i in idx], cap_h=18)
full = grid([fr(d, i) for i in range(0, n, 6)], 10, 192, 108, 'the whole cut, every 0.1 s', [f'{i / 60:.1f}s' for i in range(0, n, 6)], cap_h=18)
stack(dense, full).save(f'{DL}/cold-blooded-v3-mask-transition-dense.jpg', quality=86)
for name, title, step in (('cold-blooded-v3-cinematic', 'COLD BLOODED v3 · cinematic', 0.1), ('cold-blooded-v3-trailer', 'COLD BLOODED v3 · trailer (8 beats)', 0.05),
                          ('cold-blooded-v3-method-b-single-arm', 'COLD BLOODED v3 · method B (single arm)', 0.1)):
    mp4 = f'{DL}/{name}.mp4'
    if not os.path.exists(mp4): continue
    d2, n2 = frames(mp4); ii = list(range(0, n2, max(1, round(step * 60))))
    grid([fr(d2, i) for i in ii], 8, 300, 169, f'{title} ({n2 / 60:.2f} s) · every {step} s', [f'{i / 60:.2f}s f{i}' for i in ii]).save(f'{DL}/{name}-contact.jpg', quality=84)

# ---- A/B: relay vs single arm vs v2, the same moments of the movement (locked-camera diagnostics)
diag = f'{DR}/diag'
vids = [('v3 relay (chosen)', f'{diag}/v3-relay-locked.mp4', [130, 150, 160, 164, 168, 180, 200, 216]),
        ('v3 single arm', f'{diag}/v3-single-locked.mp4', [130, 150, 160, 164, 168, 180, 200, 216]),
        ('v2', f'{diag}/v2-locked.mp4', [130, 150, 154, 156, 160, 180, 200, 224])]
rows = []
for name, p, ff in vids:
    if not os.path.exists(p): continue
    dd, _ = frames(p)
    rows += [label(fr(dd, i).crop((620, 60, 1460, 900)), f'{name} f{i}', 15) for i in ff]
if rows:
    grid(rows, 8, 300, 300, 'COLD BLOODED · the movement, locked camera: v3 relay (top), v3 single arm (middle), v2 (bottom)', cap_h=0).save(f'{DL}/cold-blooded-v3-method-ab.jpg', quality=86)
print('sheets written')
