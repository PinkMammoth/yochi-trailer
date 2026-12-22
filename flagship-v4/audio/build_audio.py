"""EARN IT (flagship v4): the sound, the round's price path and the picture's timing map, from one place.
Music: the owner's "Victory Stamp" dark DnB from 2:41 to its own ending, ONE UNBROKEN STRETCH: no splices, no inserted silence, no
ducking. The picture is cut to it, not the other way round. Effects are few and quiet: they sit on hits the track already has.
Writes out/{music,sfx,mix}.wav, out/cues.json, ../remotion/src/timing.json."""
import json, os, subprocess, numpy as np, wave
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(H + '/../..'); OUT = H + '/out'; os.makedirs(OUT, exist_ok=True)
SRC = ROOT + '/last-candle-standing/v4/music-source/Victory Stamp_dark_dnb.mp3'
SR, B = 48000, .34095; BAR = 4 * B
IN = 161.122                       # a kick: film second 0. Every bar line of the film is n * BAR and the track's hits land on it (+-15 ms)
DUR = 3126 / 60
b = lambda bar, beat=0: bar * BAR + beat * B
N = int(DUR * SR)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{IN:.5f}', '-t', f'{DUR:.5f}', '-i', SRC, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, '<f4').reshape(-1, 2).T.astype(float); music = np.zeros((2, N)); m = min(N, x.shape[1]); music[:, :m] = x[:, :m]
f = int(.003 * SR); music[:, :f] *= np.linspace(0, 1, f); f = int(.7 * SR); music[:, -f:] *= np.linspace(1, 0, f) ** 1.5

STAB = 48.051                      # the track's last hit
HIT, CLOSE = b(11), b(27) + .012
duel = dict(fps=60, beat=B, threat=dict(start=b(1), end=b(2)), challenger=dict(start=b(2), vs=b(2), end=b(3)), stakes=dict(start=b(3), her=b(3, 1), pot=b(3, 2), end=b(4)),
  pickHim=dict(start=b(4), lock=b(4) + .017, end=b(5)), pickHer=dict(start=b(5), lock=b(5, 2), end=b(6)), candle=dict(start=b(6), end=b(7)), winning=dict(start=b(7), end=b(7, 2)),
  losing=dict(start=b(7, 2), end=b(8)), reversal=dict(start=b(8), cross=b(8, 2), end=b(9)), lastGrin=dict(start=b(9), end=b(9, 2)), close=b(9, 2),
  disbelief=dict(start=b(9, 2), push=b(9, 2) + .16, calm=b(10, 1), end=b(10, 3)), strike=dict(start=b(10, 3), wide=HIT - .101, hit=HIT),
  impact=dict(hitStop=.2, pulses=[b(11, 2), b(11, 3), b(12)], end=b(12, 1)), victory=dict(wipe=b(12, 1) - .27, start=b(12, 1), amount=b(13), brand=99, sub=99, url=99, end=b(14.4)))
TM = dict(fps=60, beat=B, bar=BAR, dur=DUR, duel=duel, tenth=b(14), hero=b(15), run=b(16), wall=b(18), ranks=b(19), night=b(21), picks=b(23), lucky=b(24), open=b(25), close=CLOSE,
  winHR=b(28, 2), coins=b(30), modes=b(31, 2), rise=45.04, end=b(35), stab=STAB)

# the Free for All round: 60 samples a second from the open to the close
n = int(round((CLOSE - TM['open']) * 60)) + 1; te = np.arange(n) / 60; rng = np.random.default_rng(21)
base = np.interp(te, [0, .10, .30, .75, 1.3, 1.75, 2.15, 2.5, 2.74], [0, .04, -.55, -.86, -.66, -.70, -.32, -.07, -.05])
w = np.cumsum(rng.standard_normal(n)); w -= np.convolve(np.pad(w, 20, 'edge'), np.ones(41) / 41, 'valid'); ker = np.hanning(9); ker /= ker.sum()
price = np.convolve(np.pad(base, 4, 'edge'), ker, 'valid') + w * .008; price[0] = 0; TM['price'] = [round(float(p), 4) for p in price]

# ------------------------------------------------ the few effects, on the house synth
V1 = ROOT + '/last-candle-standing/audio/score.py'
src = open(V1).read().split('# ------------------------------------------------------------------ the cue sheet')[0]
src = src.replace("T = json.load(open(os.path.join(HERE, '..', 'remotion', 'src', 'timing.json')))", 'T = {"dur": 30, "bpm": 176}')
L = {'__file__': V1}; exec(compile(src, V1, 'exec'), L); tt = L['tt']
sfx = np.zeros((2, N)); wet = np.zeros((2, N)); cues = []
def put(t, x, g=1., pan=0., what=None, send=.25):
    if x.ndim == 1: x = np.vstack([x * np.sqrt(1 - pan), x * np.sqrt(1 + pan)])
    i = int(round(t * SR)); lo, hi = max(0, i), min(N, i + x.shape[1])
    if hi <= lo: return
    sfx[:, lo:hi] += x[:, lo - i:hi - i] * g; wet[:, lo:hi] += x[:, lo - i:hi - i] * g * send
    if what: cues.append((round(t, 3), what))
def sub(f0, f1, d, tau): t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 9); return np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / tau) * np.minimum(1, t / .002)
def ping(f, d=.5): t = tt(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t / .09) * np.minimum(1, t / .002)
stamp = lambda t, g, pan=0., what=None: put(t - .07, L['stamp'](.6), g, pan, what)
stamp(b(4) + .07, .4, -.3, 'brick picks UP'); stamp(b(5, 2) + .07, .35, .3, 'mira picks DOWN')
put(HIT - .24, L['whoosh'](.2, .5, 600, 8000), .4, .4, 'her lunge'); put(HIT, L['mega_impact'](.6), .4, what='THE HIT'); put(HIT, sub(150, 38, 1.2, .35), .3)
stamp(b(13), .4, .3, '+19 USDC'); stamp(b(14, 2), .6, .4, 'the tenth 勝')
for q in (2, 3, 4): put(b(19, q), L['tick'](.6), .4, what=f'the climb')
put(CLOSE, L['mega_impact'](.6), .4, what='CLOSED UP'); put(CLOSE, sub(120, 34, 2., .6), .35)
g0 = np.random.default_rng(9)
for q in range(30): put(b(30) + .03 + 1.4 * g0.random(), ping(g0.choice([2093, 2637, 3136, 3520, 4186]) * (1 + .01 * g0.standard_normal()), .5), .02 + .025 * g0.random(), g0.uniform(-.9, .9), 'coins' if q == 0 else None, .7)
stamp(STAB, .7, 0, 'the seal')
for c in range(2): sfx[c] += L['reverb'](wet[c], 1.6, 1.0, seed=7 + c)[:N] * .6
def write(name, x):
    with wave.open(f'{OUT}/{name}', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').T.copy().tobytes())
def lufs(p):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[1]
    return float(r.split('I:')[1].split('LUFS')[0]), float(r.split('Peak:')[1].split('dBFS')[0])
def limit(x, c):
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = np.minimum(1, c / np.maximum(np.abs(x).max(0), 1e-9)); g = minimum_filter1d(g, 481); g = np.minimum(g, uniform_filter1d(minimum_filter1d(g, 3841), 3841)); return x * uniform_filter1d(g, 241)
GS = .42; mix = music + sfx * GS; write('tmp.wav', mix * .3); I0, _ = lufs(OUT + '/tmp.wav'); g = 10 ** ((-13.6 - (I0 + 10.46)) / 20)
write('mix.wav', limit(mix * g, .84)); write('music.wav', music * g); write('sfx.wav', sfx * GS * g); os.remove(OUT + '/tmp.wav')
print('mix LUFS/TP', lufs(OUT + '/mix.wav'), 'sfx', lufs(OUT + '/sfx.wav'), 'dur', DUR, 'music from', IN, 'to', round(IN + DUR, 3), 'of source')
json.dump(TM, open(H + '/../remotion/src/timing.json', 'w')); json.dump(dict(source=os.path.relpath(SRC, ROOT), src_in=IN, src_out=IN + DUR, splices=0, cues=sorted(cues)), open(OUT + '/cues.json', 'w'), ensure_ascii=False, indent=1)
print({k: round(v, 3) for k, v in TM.items() if isinstance(v, float)})
