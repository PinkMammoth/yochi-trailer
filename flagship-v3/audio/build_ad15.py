"""The 15 s cutdown's sound: the film's synth, track and limiter (audio/build_audio.py), re-cut to eleven bars.
Writes out/ad15_mix.wav only; the film's timing.json is not touched. Not auditioned by ear."""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); full = open(H + '/build_audio.py').read()
head, rest = full.split('# cold open\nput(', 1); a, tail = head.split('SEG = [', 1); _, tail = tail.split('N = int(DUR * SR)', 1)
a += """FCO, FCL, FTU = CO, CL, TU; DUR = 15.0; v = lambda b: b * B
SEG = [(0, bar(24), bar(28) - .5 * B, 'the question and the picks: drop 1, continuous'),
  (v(16), bar(120), bar(121), 'the candle opens: drop 3'), (v(20), bar(135), bar(136) - B, 'the build (last beat silent)'),
  (v(24), bar(136), bar(138), 'the close, the win'), (v(32), bar(144), 213.0, 'the final slam and stab')]
N = int(DUR * SR)"""
G = {'__file__': H + '/build_audio.py', '__name__': 'ad'}; exec(compile(a + tail, 'build_audio.py', 'exec'), G); globals().update({k: x for k, x in G.items() if not k.startswith('__')})
v = lambda b: b * B
put(0, boom(), .8); put(BAR - .32, rev(.32), .5); put(BAR, boom(), .85)
for q in range(2): put(v(8 + 2 * q) - .05, L['whoosh'](.1, .5, 500, 7000), .3, (-1) ** q * .5); put(v(8 + 2 * q), sub(130, 48, .5, .14), .45); put(v(9 + 2 * q) - .07, L['stamp'](.5), .4, (-1) ** q * .3)
put(v(12), sub(100, 40, .6, .2), .4); put(v(13.5), L['stamp'](.35), .4, .2); put(v(13.5), ping(2093, .7), .12, .2, None, .6)
put(v(16) - .9, rev(.9), .6); put(v(16), boom(), 1.1); put(v(16), L['mega_impact'](.6), .45)
for q in range(2): put(v(18 + q) - .03, L['whoosh'](.08, .5, 700, 6000), .28, (-1) ** q * .5); put(v(18 + q), sub(120, 50, .4, .12), .4)
# the drone still follows the price that is on screen
n_ = int(7 * B * SR); b_ = np.arange(n_) / SR / B; ft = np.where(b_ < 4, b_ * B, np.where(b_ < 6, FTU - FCO + B * np.where(b_ < 5, 4.6 + (b_ - 4) * 3.39, 8 + (b_ - 5) * 3.99), FTU - FCO + B * (8 + b_)))
ph = 2 * np.pi * np.cumsum(65 * 2 ** (np.interp(ft, te, price) * .9)) / SR
vc = L['lp'](np.tanh(2.2 * (np.sin(ph) + .5 * np.sin(2.005 * ph) + .25 * np.sin(3.01 * ph))), 900) * np.interp(b_, [0, .5, 4, 6.95, 7], [0, .6, .7, 1, 0]); put(v(16), vc, .17, send=.3)
put(v(20), riser(3 * B, 110, 880), .4); put(v(21.94), ping(1760, .8), .25, 0, None, .8)
put(v(22), L['tick'](.8), .6, send=.5); put(v(23), L['tick'](.8), .6, send=.5)
put(v(24), boom(), 1.25); put(v(24), L['mega_impact'](.6), .6); put(v(24) + .1, L['whoosh'](1.1, .5, 200, 5000), .5)
put(v(28), boom(), .55); put(v(28) + .1, L['stamp'](.5), .4)
for q in range(30): put(v(28) + .05 + 1.2 * rng.random() if q else v(28) + .05, ping(rng.choice([2093, 2637, 3136, 3520, 4186]) * (1 + .01 * rng.standard_normal()), .5), .035 + .04 * rng.random(), rng.uniform(-.9, .9), None, .7)
STAB = v(32) + (209.177 - bar(144)); put(v(31.5), rev(.5 * B), .4); put(v(32), boom(), .7); put(STAB - .07, L['stamp'](.8), .95); put(STAB, sub(95, 36, 1.6, .5), .6)
for c in range(2): sfx[c] += L['reverb'](wet[c], 1.9, 1.0, seed=7 + c)[:N] * .8
e_ = int(.6 * SR); sfx[:, -e_:] *= np.linspace(1, 0, e_)
CO, CL, NI = v(16), v(24), 0.0; OUT = OUT + '/ad15_parts'; os.makedirs(OUT, exist_ok=True)
fin = '# the music makes room' + rest.split('# the music makes room', 1)[1].split('TM = dict(')[0]; fin = fin.replace(", (NI, .75, .3)]", "]")
exec(compile(fin, 'build_audio.py', 'exec'), globals()); os.replace(OUT + '/mix.wav', H + '/out/ad15_mix.wav')
