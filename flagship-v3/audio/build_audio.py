"""ONE CANDLE: the music edit, the sound design, the price path and the picture's timing map, from one place.
Music: the owner's "Victory Stamp" dark DnB, cut on bar lines only (176 BPM). No new music. Splices were chosen by
chroma similarity and level (docs/REPORT.md); nobody has auditioned them by ear yet.
Writes out/{music,sfx,mix}.wav, out/edl.json, ../remotion/src/timing.json."""
import json, os, subprocess, numpy as np, wave
from scipy.signal import butter, sosfilt, fftconvolve
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(H + '/../..'); OUT = H + '/out'; os.makedirs(OUT, exist_ok=True)
SRC = ROOT + '/last-candle-standing/v4/music-source/Victory Stamp_dark_dnb.mp3'
SR, B = 48000, 0.34095; BAR = 4 * B
bar = lambda n: 12.144 + n * BAR
D0 = 164 / 60                       # the duel starts here (whole frame)
DU = json.load(open(ROOT + '/flagship-v2/film/remotion/src/timing.json'))
v2 = lambda s: D0 + 9.10405 + (s - 110.399)      # run 2 of the duel edit, source -> video
S1 = v2(bar(85)); CO = S1 + 3 * BAR; TU = CO + 3 * BAR; CL = TU + 4 * BAR; MO = CL + 7 * BAR; EN = MO + 2 * BAR; DUR = round((EN + 4.95) * 60) / 60
SEG = [  # video in, src in, src out, what
  (0, bar(24), bar(26) - .03, 'cold open: drop 1'),
  (D0, 102.3178, 110.399, 'the duel (approved edit, run 1)'),
  (v2(110.399), 110.399, bar(85), 'the strike, victory, pullback, the gorge (continuous)'),
  (S1, bar(88), bar(91) - B, 'the hush: picks close (last beat silent)'),
  (CO, bar(120), bar(123), 'drop 3: the candle opens'),
  (TU, bar(132), bar(136) - B, 'the build: the turn (last beat silent)'),
  (CL, bar(136), bar(143), 'the outro slam: the close, winners, losers'),
  (MO, bar(104), bar(106) - .5 * B, 'the roster'),
  (EN, bar(144), 213.0, 'the final slam, the last stab, its decay')]
N = int(DUR * SR); music = np.zeros((2, N))
def grab(a, b):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a:.5f}', '-t', f'{b-a:.5f}', '-i', SRC, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, '<f4').reshape(-1, 2).T.astype(float).copy()
for v, a, b, _ in SEG:
    pre = 0 if v == 0 or abs(a - 110.399) < 1e-3 or abs(a-102.3178)<1e-3 else .006      # a hair early, so the transient is whole
    x = grab(a - pre, b); fi, fo = int(.005 * SR), int(.014 * SR)
    x[:, :fi] *= np.linspace(0, 1, fi); x[:, -fo:] *= np.linspace(1, 0, fo)
    i = int(round((v - pre) * SR)); x = x[:, :N - i]; music[:, i:i + x.shape[1]] += x
f = int(1.1 * SR); music[:, -f:] *= np.linspace(1, 0, f) ** 1.5

# ------------------------------------------------ the price path: 60 samples a second from the open to the close
E = CL - CO; n = int(round(E * 60)) + 1; te = np.arange(n) / 60
rng = np.random.default_rng(21)
k = lambda *p: np.interp(te, [q[0] for q in p], [q[1] for q in p])
base = k((0, 0), (.10, .10), (.34, -.16), (1.0, -.42), (1.5, -.36), (2.1, -.74), (2.8, -.70), (3.5, -.96), (4.09, -1.0),
         (4.6, -.94), (5.4, -.72), (5.9, -.76), (6.8, -.40), (7.2, -.45), (7.9, -.12), (8.2, .07), (8.45, -.05), (8.75, .06), (9.0, -.07), (9.2, -.06), (E, -.06))
w = np.cumsum(rng.standard_normal(n)); w -= np.convolve(np.pad(w, 20, 'edge'), np.ones(41) / 41, 'valid')
jit = w * .012 * k((0, .4), (.4, 1), (4, .7), (8, .55), (9.2, .25), (E, .2))
ker = np.hanning(9); ker /= ker.sum(); price = np.convolve(np.pad(base, 4, 'edge'), ker, 'valid') + jit; price[0] = 0

# ------------------------------------------------ sound design, on the house synth (last-candle-standing/audio/score.py)
V1 = ROOT + '/last-candle-standing/audio/score.py'
src = open(V1).read().split('# ------------------------------------------------------------------ the cue sheet')[0]
src = src.replace("T = json.load(open(os.path.join(HERE, '..', 'remotion', 'src', 'timing.json')))", 'T = {"dur": 30, "bpm": 176}')
L = {'__file__': V1}; exec(compile(src, V1, 'exec'), L)
sfx = np.zeros((2, N)); wet = np.zeros((2, N)); cues = []
def put(t, x, g=1., pan=0., what=None, send=.25):
    if x.ndim == 1: x = np.vstack([x * np.sqrt(1 - pan), x * np.sqrt(1 + pan)])
    i = int(round(t * SR)); lo, hi = max(0, i), min(N, i + x.shape[1])
    if hi <= lo: return
    sfx[:, lo:hi] += x[:, lo - i:hi - i] * g; wet[:, lo:hi] += x[:, lo - i:hi - i] * g * send
    if what: cues.append((round(t, 3), what))
tt = L['tt']
def sub(f0, f1, d, tau): t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 9); return np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / tau) * np.minimum(1, t / .002)
def boom(g=1.): # the monolith: sub drop, a body crack, falling debris of noise
    d = 2.6; t = tt(d); x = sub(120, 34, d, .75) * .9
    x += L['lp'](L['noise'](d), 700) * np.exp(-t / .22) * .8 + L['bp'](L['noise'](d), 1200, 6000) * np.exp(-t / .05) * .5
    return x * g
def riser(d, f0, f1): t = tt(d); u = t / d; f = f0 * (f1 / f0) ** u; x = np.sin(2*np.pi*np.cumsum(f)/SR) + .5*np.sin(2*np.pi*np.cumsum(f*1.505)/SR); nz = L['hp'](L['noise'](d), 2500); return (x * .35 + nz * .5) * u ** 2.2
def rev(d, g=1.): t = tt(d); x = L['bp'](L['noise'](d), 250, 5000); return x * (t / d) ** 3.5 * g
def ping(f, d=.5): t = tt(d); return (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*f*2.76*t)) * np.exp(-t / .09) * np.minimum(1, t/.002)
# cold open
put(0, boom(), .8, what='cold open: the green monolith'); put(BAR - .32, rev(.32), .5); put(BAR, boom(), .85, what='it turns crimson')
put(D0 - .3, rev(.3), .35)
# the duel's own effects, at the approved cue points
T = DU; d = lambda x: D0 + x
put(d(T['challenger']['vs'] - .07), L['stamp'](.6), .5, what='対 stamps'); put(d(T['challenger']['vs'] - .1), L['whoosh'](.14, .5, 400, 5000), .35, .3)
put(d(T['pickHim']['lock'] - .07), L['stamp'](.6), .75, -.3, 'brick UP'); put(d(T['pickHim']['lock']), L['confirm'](.5), .35, -.3)
put(d(T['pickHer']['lock'] - .06), L['stamp'](.6), .45, .3, 'mira DOWN')
for q in range(3): put(d(T['candle']['start'] + q * .9), L['tick'](.6), .4)
put(d(T['reversal']['start']), L['whoosh'](.4, .5, 4000, 250), .45, what='the reversal'); put(d(T['reversal']['cross']), L['life_lost'](.6), .35)
put(d(T['strike']['start'] - .05), L['whoosh'](.2, .5, 600, 8000), .6, .4, 'her lunge out of silence'); put(d(T['strike']['wide']), L['brush'](.12, .5), .7, -.2)
put(d(T['strike']['hit']), L['mega_impact'](.6), .5, what='THE HIT'); put(d(T['strike']['hit']), sub(150, 38, 1.4, .4), .5)
put(d(T['strike']['hit'] + .2), L['whoosh'](.5, .5, 220, 2600), .5, -.5)
for q, h in enumerate(T['impact']['pulses']): put(d(h), L['ink_drop'](.5, .8 + .15 * q), .45, -.3)
put(d(T['impact']['pulses'][2] - .06), L['stamp'](.6), .4, -.3); put(d(T['victory']['wipe']), L['brush'](.3, .5), .55, .2)
put(d(T['victory']['amount'] - .06), L['stamp'](.6), .5, what='+19 USDC')
# the world
P0 = v2(bar(75)); NI = v2(bar(80)); PO = v2(bar(82))
put(P0 + .5, L['whoosh'](3.4, .5, 120, 1800), .75, what='pullback: air'); put(P0 + 3.0, L['whoosh'](.7, .5, 3000, 300), .45, -.5, 'the lantern passes the lens')
put(P0 + 4 * BAR - .07, L['stamp'](.7), .6); put(P0 + 4 * BAR, sub(90, 40, 1.2, .4), .5, what='FREE FOR ALL')
put(NI - .9, rev(.9), .7); put(NI, boom(), .75, what='night falls: the ink shock')
g0 = np.random.default_rng(9)
for q in range(90): put(NI + .15 + 1.9 * g0.random() ** .8, ping(g0.choice([1174.7, 1396.9, 1760., 2093., 2349.3, 2793.8]), .4), .018 + .02 * g0.random(), g0.uniform(-.9, .9), 'the players light up' if q == 0 else None, .9)
put(NI + BAR - .07, L['stamp'](.6), .45)
for q in range(6): put(PO + q * 2 * B - .05, L['whoosh'](.1, .5, 500, 7000), .3, (-1) ** q * .5); put(PO + q * 2 * B, sub(130, 48, .5, .14), .45, (-1) ** q * .15, f'player {q+1}'); put(PO + q * 2 * B + B - .07, L['stamp'](.5), .4, (-1) ** q * .3)
put(S1 + 1.02, L['stamp'](.35), .35, .2, 'five dollars'); put(S1 + 1.02, ping(2093, .7), .12, .2, None, .6)
LK = S1 + 6 * B
for q in range(5): put(LK + q * B, L['tick'](.7), .42 + .06 * q, what='tick'); put(LK + q * B, sub(70, 42, .3, .09), .35)
put(CO - 1.0, rev(1.0), .55)
put(CO, boom(), 1.1, what='THE CANDLE OPENS'); put(CO, L['mega_impact'](.6), .45)
# the candle's voice: a low drone whose pitch IS the price
pv = np.interp(np.arange(int(E * SR)) / SR, te, price); ph = 2 * np.pi * np.cumsum(65 * 2 ** (pv * .9)) / SR
voice = np.tanh(2.2 * (np.sin(ph) + .5 * np.sin(2.005 * ph) + .25 * np.sin(3.01 * ph))); voice = L['lp'](voice, 900)
vi = np.interp(np.arange(len(voice)) / SR, [0, .2, 3.6, 4.1, 7.5, E - B - .02, E - B, E], [0, .5, .5, .8, 1, 1, 0, 0])
put(CO, voice * vi, .17, what="the candle's drone (its pitch follows the price)", send=.4)
for q in range(4): put(CO + 2 * BAR + q * B - .03, L['whoosh'](.08, .5, 700, 6000), .28, (-1) ** q * .5); put(CO + 2 * BAR + q * B, sub(120, 50, .4, .12), .4)
put(TU, riser(CL - TU - B, 110, 880), .34, what='the build'); X = TU + 2.45 * BAR
zero = CO + te[np.argmax(price * (te > 6) > 0)]; put(zero, ping(1760, .8), .25, 0, 'price crosses the open', .8); put(zero, sub(110, 45, .9, .3), .5)
for q in range(4): put(CL - (4 - q) * B, L['tick'](.8), .6, what='the last seconds' if q == 0 else None, send=.5)
put(CL, boom(), 1.25, what='THE CLOSE'); put(CL, L['mega_impact'](.6), .6); put(CL + .1, L['whoosh'](1.3, .5, 200, 5000), .5)
# the reactions
Cb = lambda b: CL + b * B
put(Cb(4), sub(120, 45, .7, .2), .5, what='High Roller')
for q in range(9): put(Cb(4) + .12 + q * .06 + .02 * g0.random(), ping(3100 + 900 * g0.random(), .25), .06, g0.uniform(-.8, .3), None, .5)
put(Cb(8), sub(100, 40, .9, .3), .5, what='Untouchable'); put(Cb(8), L['whoosh'](.9, .5, 300, 2600), .4, -.4)
put(Cb(12), boom(), .55, what='Lucky Fool')
for q in range(34): put(Cb(12) + .05 + 1.5 * g0.random(), ping(g0.choice([2093, 2637, 3136, 3520, 4186]) * (1 + .01 * g0.standard_normal()), .5), .035 + .04 * g0.random(), g0.uniform(-.9, .9), 'coins' if q == 0 else None, .7)
put(Cb(17), L['brush'](.3, .5), .5, -.3, 'the ink takes Last Legend'); put(Cb(17), sub(80, 36, 1.2, .45), .5); put(Cb(20) - .07, L['stamp'](.5), .45, .2)
put(Cb(21), L['whoosh'](1.6, .5, 200, 900), .25, .2, 'the mask rises'); put(Cb(21) + 1.52, L['stamp'](.3), .3)
for q in range(16): put(MO + q * B / 2, L['click'](.6, 1500 + 90 * q), .3, (-1) ** q * .4, 'the roster' if q == 0 else None); put(MO + q * B / 2, sub(120, 55, .2, .06), .3)
put(EN - .5 * B, rev(.5 * B), .4)
STAB = EN + (209.177 - bar(144)); put(EN, boom(), .7, what='the final slam'); put(STAB - .07, L['stamp'](.8), .95, what='the seal'); put(STAB, sub(95, 36, 1.6, .5), .6)
for c in range(2): sfx[c] += L['reverb'](wet[c], 1.9, 1.0, seed=7 + c)[:N] * .8
sil = lambda a, b: sfx.__setitem__((slice(None), slice(int(a * SR), int(b * SR))), sfx[:, int(a * SR):int(b * SR)] * np.r_[np.linspace(1, 0, 480), np.zeros(int(b*SR) - int(a*SR) - 480)])
sil(d(T['disbelief']['start']), d(T['strike']['start'] - .06))
# the music makes room for the four big moments
duck = np.ones(N)
for t0, dp, dd in [(CO, .7, .35), (CL, .72, .4), (STAB, .8, .4), (NI, .75, .3)]:
    s0, m = int(t0 * SR), int(dd * SR); duck[s0:s0 + m] = np.minimum(duck[s0:s0 + m], dp + (1 - dp) * np.linspace(0, 1, m) ** 2)
music *= duck; GS = .5
def write(name, x):
    with wave.open(f'{OUT}/{name}', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').T.copy().tobytes())
def lufs(p):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[1]
    return float(r.split('I:')[1].split('LUFS')[0]), float(r.split('Peak:')[1].split('dBFS')[0])
def limit(x, c):   # look-ahead peak limiter: 5 ms window, 80 ms release
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = np.minimum(1, c / np.maximum(np.abs(x).max(0), 1e-9)); g = minimum_filter1d(g, 481); g = np.minimum(g, uniform_filter1d(minimum_filter1d(g, 3841), 3841)); return x * uniform_filter1d(g, 241)
mix = music + sfx * GS; write('tmp.wav', mix * .3); I0, _ = lufs(OUT + '/tmp.wav'); g = 10 ** ((-13.6 - (I0 + 10.46)) / 20)
m = limit(mix * g, .84); write('mix.wav', m); write('music.wav', music * g); write('sfx.wav', sfx * GS * g); os.remove(OUT + '/tmp.wav')
print('mix LUFS/TP', lufs(OUT + '/mix.wav'), 'dur', DUR)
TM = dict(fps=60, beat=B, bar=BAR, dur=DUR, D0=D0, pull=P0, ffa=P0 + 4 * BAR, night=NI, players=PO, lucky=S1, lock=LK, open=CO, turn=TU, close=CL, roster=MO, end=EN, stab=STAB, zero=float(zero), price=[round(float(x), 4) for x in price])
json.dump(TM, open(H + '/../remotion/src/timing.json', 'w'))
json.dump(dict(source=os.path.relpath(SRC, ROOT), segments=[dict(video_in=round(v, 3), src_in=round(a, 3), src_out=round(b, 3), what=x) for v, a, b, x in SEG], sfx=sorted(cues)), open(OUT + '/edl.json', 'w'), ensure_ascii=False, indent=1)
print({a: round(b, 3) for a, b in TM.items() if isinstance(b, float)})
