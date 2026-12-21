"""The gorge at night, relit by the candle. Reads the approved arena's depth layers (pullback-test, read-only) and bakes,
per layer: N (ink night), G (the same night lit by a green candle in the valley) and R (lit crimson). The film crossfades
between them, so the light is on the WORLD's paint, never on a character. Also bakes tileable fog and the player lights."""
import os, json, numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); SRC = H + '/../../flagship-v2/pullback-test/assets/derived/layers/'; OUT = H + '/../assets/night/'
CX, OPEN = 915.0, 470.0     # the candle's axis and its open price, in the 2000x1125 master
yy, xx = np.mgrid[0:1125, 0:2000].astype(np.float32)
# name: (night gain, light gain, falloff px, direct light on ink-dark rock)
P = dict(sky=(.17, .92, 500), mountains=(.17, .92, 500), valley=(.17, .92, 500), cliffL=(.17, .92, 500), cliffR=(.17, .92, 500), platform=(.19, .95, 470), fgL=(.10, .25, 700), fgR=(.10, .25, 700))
COL = dict(G=np.array([0x84, 0xdc, 0x3d], np.float32) / 255, R=np.array([0x6d, 0x4d, 0xff], np.float32) / 255)  # BGR
def bake(name):
    ng, lg, fall = P[name]
    im = cv2.imread(SRC + name + '.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
    if im.shape[2] == 3: im = np.dstack([im, np.ones(im.shape[:2], np.float32)])
    c, a = im[..., :3], im[..., 3]
    lum = c @ np.array([.114, .587, .299], np.float32)
    # vermilion cloth keeps a little of its own colour at night
    sat = np.clip((c[..., 2] - np.maximum(c[..., 0], c[..., 1]) - .18) * 3, 0, 1)
    tint = np.array([.86, .95, 1.05], np.float32)
    base = (np.power(lum, 1.45)[..., None] * tint * ng + c * np.array([.25, .3, .5]) * sat[..., None] * .35)
    base = base + np.array([11, 13, 15], np.float32) / 255 * .75
    if name == 'platform': d = np.hypot((xx - CX) * .8, (yy - 760) * 1.9)
    else: d = np.hypot(xx - CX, (yy - 420) * .75)
    f = np.exp(-np.square(d / fall) * .9) * .8 + np.exp(-d / (fall * .45)) * .55
    # rock faces turned to the light: horizontal gradient of a blurred luminance, signed toward the candle
    gx = cv2.Sobel(cv2.GaussianBlur(lum, (0, 0), 1.2), cv2.CV_32F, 1, 0, ksize=3)
    rim = np.clip(gx * np.where(xx < CX, -1, 1), 0, 1) * .55
    if name in ('sky', 'mountains', 'valley'): rim *= .5
    L = (np.power(lum, 1.35) + rim) * f * lg
    cv2.imwrite(OUT + name + '-N.webp', out(base, a), [cv2.IMWRITE_WEBP_QUALITY, 93])
    for k, col in COL.items():
        hot = np.clip(L - .75, 0, 1)[..., None] * .55
        lit = base + L[..., None] * col * .95 + hot
        cv2.imwrite(OUT + f'{name}-{k}.webp', out(lit, a), [cv2.IMWRITE_WEBP_QUALITY, 93])
def out(c, a): return np.dstack([np.clip(c, 0, 1), a]) .__mul__(255).round().astype(np.uint8)
def fog(seed, oct0, name):
    # periodic noise from random-phase spectra, so it tiles exactly
    W, Hh = 2048, 1024; r = np.random.default_rng(seed)
    fx = np.fft.fftfreq(W)[None] * W; fy = np.fft.fftfreq(Hh)[:, None] * Hh
    k = np.sqrt((fx * .55) ** 2 + (fy * 1.5) ** 2); amp = np.where(k > oct0, k ** -1.75, 0)
    n = np.fft.ifft2(amp * np.exp(2j * np.pi * r.random((Hh, W)))).real; n = (n - n.mean()) / n.std()
    a = np.clip(n * .33 + .42, 0, 1) ** 1.6
    v = np.sin(np.linspace(0, np.pi, Hh)) ** .9
    a = a * v[:, None]
    cv2.imwrite(OUT + name, np.dstack([np.full((Hh, W, 3), 255, np.uint8), (a * 235).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 90])
DECKS = dict(L=[[(100,203),(300,258),(345,274)],[(345,276),(410,338)],[(415,356),(500,358),(618,368)],[(300,458),(398,457)],[(412,462),(500,466)],[(410,466),(485,528)],[(502,478),(600,458),(712,436)],[(468,530),(608,544)],[(450,540),(386,598)],[(165,597),(350,598)],[(368,642),(556,646)],[(355,160),(435,166)],[(178,420),(288,421)],[(110,600),(170,655)]],
  R=[[(1522,312),(1705,308)],[(1735,196),(1850,194)],[(1652,436),(1770,424),(1890,432)],[(1912,422),(1996,416)],[(1508,462),(1628,463)],[(1432,530),(1600,528),(1690,534)],[(1702,544),(1795,596)],[(1778,606),(1900,602)],[(1428,686),(1690,696)],[(1897,566),(1996,564)],[(1870,362),(1945,360)],[(1840,205),(1915,240)],[(1920,246),(1990,250)]])
def lights():
    r = np.random.default_rng(4); L = []
    for side, decks in DECKS.items():
        for dk in decks:
            dk = np.array(dk, float); seg = np.hypot(*np.diff(dk, axis=0).T); cum = np.r_[0, np.cumsum(seg)]
            n = int(cum[-1] / 7.2)
            for u in np.sort(r.random(n)) * cum[-1]:
                x, y = np.interp(u, cum, dk[:, 0]), np.interp(u, cum, dk[:, 1])
                L.append(dict(s=side, x=round(x + r.normal() * 1.5, 1), y=round(y - 5 - abs(r.normal()) * 4, 1), r=round(.75 + r.random() * .75, 2), o=round(float(r.random()), 3), p=round(float(r.random() * 6.28), 2)))
    json.dump(L, open(H + '/../remotion/src/lights.json', 'w')); print(len(L), 'lights')
with ThreadPoolExecutor(4) as ex:
    list(ex.map(bake, P)); fog(3, 1.2, 'fogA.webp'); fog(8, 2.5, 'fogB.webp')
lights()
# her silhouette, for the shadow the candle throws toward the lens
f = cv2.imread(SRC + 'figure.png', cv2.IMREAD_UNCHANGED); s = np.zeros_like(f); s[..., 3] = f[..., 3]; cv2.imwrite(OUT + 'her-shadow.webp', s)
