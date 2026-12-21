"""The two strike paintings run off their canvas, which left ruler-straight cuts on the page. This only touches alpha:
the last stretch before each cropped edge breaks up into dry-brush streaks, the way the kit's own strokes end."""
import sys, numpy as np
from pathlib import Path
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d
HERE = Path(__file__).resolve().parent; PUB = HERE.parent / 'remotion/public'; OUT = HERE.parent / 'assets/night'
def go(src, out, edges, reach, keep=None):
    im = Image.open(PUB / src).convert('RGBA'); a = np.array(im); h, w = a.shape[:2]; rng = np.random.default_rng(7); k = np.ones((h, w))
    for e in edges:
        horiz = e in 'LR'                                     # streaks run out through the edge
        n = rng.random((h, w)); n = gaussian_filter(n, (3.2, 70) if horiz else (70, 3.2)); n = (n - n.mean()) / n.std()
        n2 = gaussian_filter(rng.random((h, w)), (22, 120) if horiz else (120, 22)); n2 = (n2 - n2.mean()) / n2.std()
        d = {'L': np.arange(w)[None], 'R': (w - 1 - np.arange(w))[None], 'T': np.arange(h)[:, None], 'B': (h - 1 - np.arange(h))[:, None]}[e]
        x = d / reach - 0.5 - 0.2 * n - 0.16 * n2
        A = a[..., 3] / 255.; line = {'L': A[:, :4].max(1), 'R': A[:, -4:].max(1), 'T': A[:4].max(0), 'B': A[-4:].max(0)}[e]
        cut = np.clip(gaussian_filter1d((line > .3).astype(float), 9) * 2.2, 0, 1)   # only where the paint really was cut off
        cut = cut[:, None] if horiz else cut[None]
        k *= 1 - cut * (1 - np.clip(x * 9 + .5, 0, 1) * np.clip(d / 6, 0, 1))
    if keep:                                                  # leave the blade whole
        x0, y0, x1, y1 = keep; m = np.zeros((h, w)); m[y0:y1, x0:x1] = 1; m = np.clip(gaussian_filter(m, 14) * 1.6, 0, 1); k = k * (1 - m) + m
    a[..., 3] = (a[..., 3] * k).astype(np.uint8); Image.fromarray(a).save(OUT / out, quality=92); print(out, w, h)
if __name__ == '__main__':
    go(sys.argv[1], 'strike-her.webp', 'LR', 110, (0, 1010, 420, 1400)); go(sys.argv[2], 'strike-him.webp', 'LRB', 110)
