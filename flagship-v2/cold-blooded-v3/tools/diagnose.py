#!/usr/bin/env python3
"""Mask trajectory and orientation, measured from an ENCODED locked-camera render (not from the animation maths).
For every frame: SIFT-match the frame (inside a search window around the last position) against reference crops of the
three painted masks (A, B, C on A's canvas, mapped to screen by the locked camera), RANSAC a similarity, and express it
as the mask's pose relative to A's mask: rotation (deg), scale, centre. The inlier count says whether the mask's front
(its markings) is what's visible: a flip or a different object collapses it.
usage: python3 tools/diagnose.py <locked.mp4> <f0> <f1> <out_prefix> [label]
Locked camera: painting (688, 400) at screen centre, zoom 1.6 (screen = (p - (688, 400)) x 1.1934 + (960, 540))."""
import json, os, subprocess, sys, tempfile
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
mp4, f0, f1, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
label = sys.argv[5] if len(sys.argv) > 5 else os.path.basename(mp4)
K = 1080 / 1448 * 1.6
to_screen = lambda p: ((p[0] - 688) * K + 960, (p[1] - 400) * K + 540)
reg = json.load(open(f'{H}/assets/derived/registration.json'))
A = cv2.imread(f'{H}/assets/source/cb-A-mask-lowered.webp'); B = cv2.imread(f'{H}/assets/derived/reg/B-on-A.png'); C = cv2.imread(f'{H}/assets/derived/reg/C-on-A.png')
S = np.float32([[K, 0, 960 - 688 * K], [0, K, 540 - 400 * K]])
# reference masks (A canvas boxes) and their known pose relative to A's mask (from tools/register.py)
refs = {'A': (A, (600, 400, 790, 715), np.float32([[1, 0, 0], [0, 1, 0]])),
        'B': (B, (585, 320, 800, 580), np.float32(reg['mask_AB']['M'])),
        'C': (C, (585, 115, 800, 390), np.float32(reg['mask_AC']['M']))}
sift = cv2.SIFT_create(4000)
R = {}
for k, (img, b, M) in refs.items():
    m = np.zeros(img.shape[:2], np.uint8); m[b[1]:b[3], b[0]:b[2]] = 255
    kp, de = sift.detectAndCompute(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), m)
    R[k] = (np.float32([x.pt for x in kp]), de, M)
def compose(P, Q): return np.vstack([P, [0, 0, 1]]) @ np.vstack([Q, [0, 0, 1]])
d = tempfile.mkdtemp()
subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vf', f'select=between(n\\,{f0}\\,{f1})', '-vsync', '0', '-q:v', '1', f'{d}/%04d.jpg'], check=True)
fs = sorted(os.listdir(d)); rows = []
pA = np.float32([700, 560])
prev = to_screen(pA)
for i, fn in enumerate(fs):
    fr = cv2.imread(f'{d}/{fn}'); g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
    win = np.zeros(g.shape, np.uint8); cx, cy = int(prev[0]), int(prev[1]); win[max(0, cy - 330):cy + 330, max(0, cx - 300):cx + 300] = 255
    kf, df = sift.detectAndCompute(g, win)
    best = None
    if df is not None and len(kf) > 8:
        pf = np.float32([x.pt for x in kf])
        for k, (pr, de, M) in R.items():
            mt = [m for m, n in cv2.BFMatcher().knnMatch(de, df, k=2) if m.distance < 0.8 * n.distance]
            if len(mt) < 6: continue
            src = pr[[m.queryIdx for m in mt]] @ S[:, :2].T + S[:, 2]; dst = pf[[m.trainIdx for m in mt]]
            T, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=3.0, maxIters=5000)
            if T is None: continue
            n_in = int(inl.sum())
            if best is None or n_in > best[0]: best = (n_in, k, T)
    if best is None or best[0] < 6:
        rows.append(dict(f=f0 + i, ok=False)); continue
    n_in, k, T = best
    # the frame's mask pose relative to A's mask, in screen space: T (ref-screen -> frame) . S M S^-1 (A-screen -> ref-screen)
    Sh = np.vstack([S, [0, 0, 1]]); G = (np.vstack([T, [0, 0, 1]]) @ Sh @ np.vstack([refs[k][2], [0, 0, 1]]) @ np.linalg.inv(Sh))[:2]
    sc = float(np.hypot(*G[:, 0])); rot = float(np.degrees(np.arctan2(G[1, 0], G[0, 0])))
    c = G[:, :2] @ np.float32(to_screen(pA)) + G[:, 2]; prev = (float(c[0]), float(c[1]))
    rows.append(dict(f=f0 + i, ok=True, ref=k, inliers=n_in, rot=round(rot, 2), scale=round(sc, 4), cx=round(float(c[0]), 1), cy=round(float(c[1]), 1)))
json.dump(rows, open(f'{out}.json', 'w'), indent=1)
ok = [r for r in rows if r['ok']]
print(f'{label}: frames {len(rows)}, tracked {len(ok)}, rot range {min(r["rot"] for r in ok):+.2f} .. {max(r["rot"] for r in ok):+.2f} deg, '
      f'max frame-to-frame rot change {max([abs(a["rot"] - b["rot"]) for a, b in zip(ok, ok[1:]) if b["f"] - a["f"] == 1] or [0]):.2f} deg, '
      f'min inliers {min(r["inliers"] for r in ok)}')
# plot: trajectory over the last frame (centre path, coloured by frame), and the angle / scale / inliers per frame
last = Image.open(f'{d}/{fs[-1]}').convert('RGB'); first = Image.open(f'{d}/{fs[0]}').convert('RGB')
base = Image.blend(first, last, 0.5).resize((960, 540)); dr = ImageDraw.Draw(base)
try: fnt = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18); big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 24)
except OSError: fnt = big = ImageFont.load_default()
for a, b in zip(ok, ok[1:]):
    u = (a['f'] - f0) / max(1, f1 - f0); col = (int(255 * u), int(80 + 100 * (1 - u)), int(255 * (1 - u)))
    dr.line([(a['cx'] / 2, a['cy'] / 2), (b['cx'] / 2, b['cy'] / 2)], fill=col, width=4)
for r in ok[::6]:   # orientation ticks: the mask's 'up' direction
    a = np.radians(r['rot'] - 90); L = 26 * r['scale']
    dr.line([(r['cx'] / 2, r['cy'] / 2), (r['cx'] / 2 + L * np.cos(a), r['cy'] / 2 + L * np.sin(a))], fill=(255, 255, 255), width=2)
dr.rectangle([0, 0, 960, 34], fill=(22, 19, 15)); dr.text((8, 5), f'{label}: mask centre path (blue -> red) and its up-axis (white), measured', fill=(242, 236, 224), font=fnt)
W, Hh = 960, 540; P = Image.new('RGB', (W, Hh), (242, 236, 224)); dp = ImageDraw.Draw(P)
def plot(y0, y1, key, lo, hi, col, name, ticks):
    dp.rectangle([60, y0, W - 20, y1], outline=(160, 150, 140)); dp.text((64, y0 + 2), name, fill=(22, 19, 15), font=fnt)
    for tv in ticks:
        yy = y1 - (tv - lo) / (hi - lo) * (y1 - y0); dp.line([(60, yy), (W - 20, yy)], fill=(215, 205, 190)); dp.text((8, yy - 9), f'{tv:g}', fill=(90, 80, 70), font=fnt)
    pts = [(60 + (r['f'] - f0) / max(1, f1 - f0) * (W - 80), y1 - (min(max(r[key], lo), hi) - lo) / (hi - lo) * (y1 - y0)) for r in ok]
    for a, b in zip(pts, pts[1:]): dp.line([a, b], fill=col, width=3)
plot(40, 200, 'rot', -12, 12, (214, 64, 43), 'mask rotation vs A (deg)', [-10, -5, 0, 5, 10])
plot(215, 345, 'scale', 0.9, 1.1, (21, 128, 74), 'mask scale vs A', [0.95, 1.0, 1.05])
plot(360, 520, 'inliers', 0, max(60, max(r['inliers'] for r in ok)), (60, 90, 160), 'SIFT inliers (front of the mask recognised)', [0, 20, 40])
dp.text((64, 522), f'frames {f0}-{f1}', fill=(22, 19, 15), font=fnt)
T_ = Image.new('RGB', (1920, 540)); T_.paste(base, (0, 0)); T_.paste(P, (960, 0)); T_.save(f'{out}.jpg', quality=88)
for x in fs: os.remove(f'{d}/{x}')
os.rmdir(d)
