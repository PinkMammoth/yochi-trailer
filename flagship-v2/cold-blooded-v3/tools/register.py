"""Register B (mask at chin) and C (mask raised) onto A's canvas (body similarity), then measure the MASK's own
rigid transform between each pair (SIFT restricted to the mask), which is what must be animated continuously."""
import json, os, cv2, numpy as np
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = f'{H}/assets/derived/reg'
im = {k: cv2.imread(f'{H}/assets/source/{f}') for k, f in (('A', 'cb-A-mask-lowered.webp'), ('B', 'cb-B-mask-chin.webp'), ('C', 'cb-C-mask-raised.webp'))}
h, w = im['A'].shape[:2]; g = {k: cv2.cvtColor(v, cv2.COLOR_BGR2GRAY) for k, v in im.items()}
sift = cv2.SIFT_create(12000)
def match(ga, gb, ma=None, mb=None, ratio=0.75):
    ka, da = sift.detectAndCompute(ga, ma); kb, db = sift.detectAndCompute(gb, mb)
    good = [m for m, n in cv2.BFMatcher().knnMatch(db, da, k=2) if m.distance < ratio * n.distance]
    return np.float32([kb[x.queryIdx].pt for x in good]), np.float32([ka[x.trainIdx].pt for x in good])
def sim(src, dst, thr=2.0):
    S, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=thr, maxIters=30000); inl = inl.ravel() > 0
    res = np.linalg.norm(src[inl] @ S[:, :2].T + S[:, 2] - dst[inl], axis=1)
    return S, int(inl.sum()), float(np.median(res))
# body: exclude the right half above the sash (the arm/mask/head region) so the fit is the torso and lower robe
body = np.full((h, w), 255, np.uint8); body[:820, 560:] = 0; body[:420, :] = 0
out = {}
for k in ('B', 'C'):
    pb, pa = match(g['A'], g[k], body, body)
    S, n, r = sim(pb, pa)
    out[k] = dict(to_A=S.tolist(), scale=float(np.hypot(*S[:, 0])), rot=float(np.degrees(np.arctan2(S[1, 0], S[0, 0]))), inliers=n, res=r)
    cv2.imwrite(f'{R}/{k}-on-A.png', cv2.warpAffine(im[k], S, (w, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE))
    print(k, '-> A body fit: scale %.4f rot %.2f inl %d res %.2f' % (out[k]['scale'], out[k]['rot'], n, r))
reg = {k: cv2.imread(f'{R}/{k}-on-A.png') for k in ('B', 'C')}; reg['A'] = im['A']
gr = {k: cv2.cvtColor(v, cv2.COLOR_BGR2GRAY) for k, v in reg.items()}
# mask boxes on A's canvas (authored by eye, then checked): A lower right, B at the chin, C over the face
MB = {'A': (590, 380, 790, 720), 'B': (590, 380, 830, 700), 'C': (560, 120, 830, 470)}
def boxmask(b, pad=0):
    m = np.zeros((h, w), np.uint8); m[b[1] - pad:b[3] + pad, b[0] - pad:b[2] + pad] = 255; return m
for a, b in (('A', 'B'), ('B', 'C'), ('A', 'C')):
    pb, pa = match(gr[a], gr[b], boxmask(MB[a]), boxmask(MB[b]), 0.8)
    if len(pb) < 6: print(a, b, 'too few mask matches', len(pb)); continue
    S, n, r = sim(pa, pb, 3.0)   # mask in a -> mask in b
    sc = float(np.hypot(*S[:, 0])); rot = float(np.degrees(np.arctan2(S[1, 0], S[0, 0])))
    out[f'mask_{a}{b}'] = dict(M=S.tolist(), scale=sc, rot=rot, inliers=n, matches=len(pb), res=r)
    print(f'mask {a}->{b}: matches {len(pb)} inliers {n} scale {sc:.3f} rot {rot:+.1f} deg  t {S[:,2].round(1)}  res {r:.2f}')
json.dump(out, open(f'{H}/assets/derived/registration.json', 'w'), indent=1)
