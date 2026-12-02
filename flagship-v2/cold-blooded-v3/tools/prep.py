#!/usr/bin/env python3
"""Cold Blooded v3 layers, all on A's canvas (1086x1448). Original pixels + alpha; B and C only resampled to register.
  arm-A/B/C.png   each painting's mask + hand + forearm + sleeve cuff (the piece that travels rigidly)
  plate.png       the figure with NO arm: A, else B, else C wherever their arms don't cover, else inpainted
  sleeve-C.png    C's raised sleeve (rises into the frame behind the arm in the B->C segment)
  C.png           all of C (the final pose)
  paths.json      the measured mask transforms (A->B, B->C) and pivots, for the shot
"""
import json, os, cv2, numpy as np
from PIL import Image
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = f'{H}/assets/derived'; L = f'{D}/layers'
reg = json.load(open(f'{D}/registration.json'))
src = lambda f: np.array(Image.open(f'{H}/assets/source/{f}').convert('RGB'))
A = src('cb-A-mask-lowered.webp'); h, w = A.shape[:2]
def alpha(p): return np.array(Image.open(p))[..., 3].astype(np.float32) / 255
Bsrc = src('cb-B-mask-chin.webp'); Csrc = src('cb-C-mask-raised.webp')
# refined mattes (the house GrabCut, then the v1 refinement: holes in paper-coloured fur filled, soft ink fringe)
v1 = open(f'{H}/../cast-performance-test/tools/prep.py').read()
exec(v1[v1.index('def paper_distance'):v1.index('def save_rgba')])
aA = refine(A, alpha(f'{D}/cb-A-mask-lowered-matte.png'), fringe=40, gaps=[])
aB0 = refine(Bsrc, alpha(f'{D}/cb-B-mask-chin-matte.png'), fringe=40, gaps=[])
aC0 = np.array(Image.open(f'{H}/../cast-performance-test/assets/derived/layers/cb-fig.png'))[..., 3].astype(np.float32) / 255  # v1's refined matte of C
def warp(img, a, M):
    x = cv2.warpAffine(np.dstack([img, (a * 255).astype(np.uint8)]), np.array(M, np.float32), (w, h), flags=cv2.INTER_LANCZOS4, borderValue=(0, 0, 0, 0))
    return x[..., :3], x[..., 3].astype(np.float32) / 255
B, aB = warp(Bsrc, aB0, reg['B']['to_A']); C, aC = warp(Csrc, aC0, reg['C']['to_A'])
def poly(P, f=1.5, grow=16):
    m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array(P, np.int32)], 1)
    if grow: m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1, 2 * grow + 1)))
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), f)
# arm polygons (A canvas px), authored on the 1:1 grids; each includes the sleeve cuff, whose lower edge is feathered
PA = [(700, 408), (746, 418), (774, 518), (792, 556), (814, 592), (832, 636), (842, 700), (852, 800), (782, 806), (770, 722), (730, 706), (680, 702), (638, 662), (626, 590), (638, 508), (674, 438)]
PB = [(698, 326), (746, 332), (772, 398), (792, 446), (818, 478), (834, 520), (854, 580), (870, 650), (880, 790), (806, 798), (790, 700), (770, 622), (742, 578), (690, 572), (640, 562), (598, 522), (586, 458), (618, 388), (660, 344)]
PC = [(698, 120), (748, 122), (764, 198), (794, 248), (814, 290), (810, 338), (824, 378), (848, 448), (864, 518), (886, 600), (796, 610), (778, 522), (758, 442), (738, 384), (700, 382), (640, 378), (598, 342), (584, 270), (606, 188), (656, 138)]
ys = np.arange(h)[:, None].astype(np.float32)
def cut(img, P, a):
    # the arm's own edges: GrabCut seeded by the authored polygon (inside = probable arm, its 14 px core = sure arm,
    # a 40 px ring outside it = probable background, beyond = background), then x the figure matte, feathered 1 px
    tight = poly(P, 0.1, 0) > 0.5; core = cv2.erode(tight.astype(np.uint8), np.ones((29, 29), np.uint8)) > 0
    near = poly(P, 0.1, 10) > 0.5                                   # 10 px past the outline: may still be arm
    ring = poly(P, 0.1, 40) > 0.5
    xs_ = np.arange(w)[None, :]; right = xs_ > (np.array(P)[:, 0].min() + np.array(P)[:, 0].max()) / 2   # the paper side
    gc = np.full((h, w), cv2.GC_BGD, np.uint8); gc[ring & right] = cv2.GC_PR_BGD; gc[near] = cv2.GC_PR_FGD; gc[core] = cv2.GC_FGD
    bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(cv2.cvtColor(img, cv2.COLOR_RGB2BGR), gc, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    m = np.isin(gc, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    if n > 1: m = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.0) * np.maximum(a, 0.0)
mA = cut(A, PA, aA) * np.clip((806 - ys) / 50, 0, 1); mB = cut(B, PB, aB) * np.clip((798 - ys) / 50, 0, 1); mC = cut(C, PC, aC) * np.clip((610 - ys) / 40, 0, 1)
# the mask's own left outline (traced on the 1:1 grids, 3 px outward): nothing left of it travels with the arm
# (that side is his face, chin, hair and chest, which belong to the plate)
EXA = [(540, 360), (719, 360), (713, 413), (697, 429), (672, 469), (652, 519), (637, 569), (633, 619), (645, 664), (672, 697), (700, 712), (540, 780)]
EXB = [(540, 280), (752, 280), (752, 316), (697, 327), (662, 352), (637, 388), (629, 430), (635, 478), (667, 538), (702, 568), (540, 620)]
mA = mA * (1 - poly(EXA, 1.0, 0)); mB = mB * (1 - poly(EXB, 1.0, 0))
hardA, hardB, hardC = [cv2.dilate((m > 0.15).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0 for m in (cut(A, PA, np.ones_like(aA)), cut(B, PB, np.ones_like(aB)), cut(C, PC, np.ones_like(aC)))]
rgba = lambda img, a: Image.fromarray(np.dstack([img, (np.clip(a, 0, 1) * 255).astype(np.uint8)]))
rgba(A, mA).save(f'{L}/arm-A.png'); rgba(B, mB).save(f'{L}/arm-B.png'); rgba(C, mC).save(f'{L}/arm-C.png')
# the plate: per pixel the first painting whose arm doesn't cover it; never C's head (it's bowed, under its mask)
src_id = np.where(~hardA, 0, np.where(~hardB, 1, np.where(~hardC, 2, 3)))
headC = np.zeros((h, w), bool); headC[:420, :] = True
src_id = np.where((src_id == 2) & headC, 3, src_id)
stackc = np.stack([A, B, C, A]); stacka = np.stack([aA, aB, aC, aA])
P = np.take_along_axis(stackc, src_id[None, ..., None].repeat(3, -1), 0)[0].astype(np.uint8)
Pa = np.take_along_axis(stacka, src_id[None], 0)[0]
hole = (src_id == 3).astype(np.uint8)
if hole.any():
    hd = cv2.dilate(hole, np.ones((5, 5), np.uint8))
    P = cv2.inpaint(P, hd, 9, cv2.INPAINT_TELEA)
    Pa = cv2.inpaint((Pa * 255).astype(np.uint8), hd, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
# soften the seams between sources (they register to ~1-3 px)
k = cv2.GaussianBlur(src_id.astype(np.float32), (0, 0), 2); seam = np.abs(k - src_id) > 0.05
Pb = cv2.GaussianBlur(P, (0, 0), 1.2); P = np.where(seam[..., None], Pb, P)
rgba(P, Pa).save(f'{L}/plate.png')
# C's raised sleeve: right of the forearm, from the cuff down
PS = [(780, 540), (880, 545), (960, 600), (1010, 700), (1030, 860), (840, 880), (800, 700)]
rgba(C, poly(PS, 3) * aC * np.clip((900 - ys) / 60, 0, 1)).save(f'{L}/sleeve-C.png')
rgba(C, aC).save(f'{L}/C.png'); rgba(A, aA).save(f'{L}/A.png')
# pivots: the mask centres (the mask polygons' mask part, by eye) in A, B, C
piv = {'A': [700.0, 560.0], 'B': [665.0, 450.0], 'C': [665.0, 255.0]}
def at(M, p): M = np.array(M); return (M[:, :2] @ np.array(p) + M[:, 2]).tolist()
json.dump(dict(pivots=piv, AB=reg['mask_AB'], BC=reg['mask_BC'], AC=reg['mask_AC'],
               check=dict(A_to_B=at(reg['mask_AB']['M'], piv['A']), B_to_C=at(reg['mask_BC']['M'], piv['B']))), open(f'{L}/paths.json', 'w'), indent=1)
print('pivot A ->', at(reg['mask_AB']['M'], piv['A']), ' pivot B ->', at(reg['mask_BC']['M'], piv['B']), ' plate holes', int(hole.sum()))
chk = lambda n: (lambda a: (a[..., :3] * (a[..., 3:] / 255) + np.array([255, 0, 255]) * (1 - a[..., 3:] / 255)).astype(np.uint8))(np.array(Image.open(f'{L}/{n}.png')).astype(np.float32))
row = np.hstack([chk(n) for n in ('arm-A', 'arm-B', 'arm-C', 'plate', 'sleeve-C')])
Image.fromarray(row).resize((row.shape[1] // 3, row.shape[0] // 3)).save(f'{D}/reg/layers.jpg', quality=86)
