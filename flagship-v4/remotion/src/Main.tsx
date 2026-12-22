// EARN IT (flagship v4). Every frame is a pure function of film time; every time comes from timing.json (audio/build_audio.py), and
// every cut sits on a beat of one unbroken stretch of the track.
import React from 'react';
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Grade } from '../../../yochi-2p5d/remotion/src/lib';
import { useFonts, PAPER } from '../../../flagship-v2/film/remotion/src/lib/brand';
import { splatter } from '../../../flagship-v2/film/remotion/src/lib/brush';
import { Canvas2D, FmtCtx } from '../../../flagship-v2/film/remotion/src/lib/frame';
import { focusLines } from '../../../flagship-v2/film/remotion/src/lib/manga';
import { Motes } from '../../../flagship-v2/film/remotion/src/lib/Motes';
import { mulberry, stampK } from '../../../flagship-v2/film/remotion/src/lib/motion';
import { HighRollerShot } from '../../../flagship-v2/cast-performance-test/remotion/src/HighRoller';
import { HR_TRAILER } from '../../../flagship-v2/cast-performance-test/remotion/src/timing';
import { LastLegendShot } from '../../../flagship-v2/last-legend-test/remotion/src/LastLegend';
import { TRAILER } from '../../../flagship-v2/last-legend-test/remotion/src/timing';
import { PullbackScene, PT } from '../../../flagship-v3/remotion/src/Pullback';
import { burst, Cam, candleX, Gorge, HOME } from '../../../flagship-v3/remotion/src/Gorge';
import { Big, clamp, CREAM, DELA, DOWN, easeInOut, easeOut, Face, INK, lerp, MONO, Pay, Pick, shakeAt, StampSeal, SUMI, Tri, UP } from '../../../flagship-v3/remotion/src/Pieces';
import { T as DT } from './duel/data';
import { Challenger, PickHer, PickHim, Stakes, Threat } from './duel/Open';
import { CandleOpen, LastGrin, Losing, Reversal, Winning } from './duel/Candle';
import { CALM_AT, Calm, Disbelief, Lunge } from './duel/Turn';
import { Strike } from './duel/Strike';
import { Victory } from './duel/Victory';
import { InkWipe, WIPE_LEN } from './duel/Wipe';
import { Earned, Hero, Rankings, RUN_N, Tenth, Wall } from './Earn';
import { B, BAR, candleAt, FPS, fr, TL } from './tl';

const mix = (a: Cam, b: Cam, k: number): Cam => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: a.z * Math.pow(b.z / a.z, k), f: lerp(a.f ?? 0, b.f ?? 0, k), px: lerp(a.px ?? 0, b.px ?? 0, k), py: lerp(a.py ?? 0, b.py ?? 0, k), r: lerp(a.r ?? 0, b.r ?? 0, k) });
const useFT = (s: number) => (fr(s) + useCurrentFrame()) / FPS;   // film time inside a sequence that starts at s
const Cut: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => <Sequence from={fr(a)} durationInFrames={Math.max(1, fr(b) - fr(a))}>{children}</Sequence>;
const Flash: React.FC<{ t: number; at: number; n?: number }> = ({ t, at, n = 1 }) => { const f = Math.round((t - at) * FPS); return f >= 0 && f < n ? <div style={{ position: 'absolute', inset: -80, background: PAPER.bg }} /> : null; };

// ------------------------------------------------------------------ 1. the question (one bar)
const Cold: React.FC = () => {
  const t = useFT(0), H = 2 * B, c1 = t < H, s = c1 ? t : t - H;
  const p = c1 ? 0.95 + 0.5 * easeOut(s / 0.3) + 0.05 * s : lerp(1.45, -0.86, easeOut(s / 0.14)) - 0.12 * Math.min(1, s);
  const cam = mix({ x: 925, y: 580, z: 1.22, f: 0.06 }, { x: 960, y: 566, z: 1.06 }, easeOut(t / 1.6)), x = candleX(cam);
  const sh = shakeAt(t, [{ t: 0, px: 12, dur: 0.4 }, { t: H, px: 18, dur: 0.5 }]);
  return (
    <Gorge t={t} cam={cam} px={{ p, hi: c1 ? p : 1.45, lo: c1 ? -0.12 : p - 0.1 }} light={1.05} shake={sh} rise={c1 ? 700 * s : -900 * s}>
      <Big t={t} t0={-1} x={x - 150} y={352} size={250} anchor="r">UP</Big>
      <Big t={t} t0={H} x={x + 150} y={300} size={92} anchor="l">OR</Big>
      <Big t={t} t0={H} x={x + 146} y={408} size={150} anchor="l">DOWN?</Big>
    </Gorge>
  );
};

// ------------------------------------------------------------------ 2. the duel (THE LAST STAND's scenes, longer, with two new shots)
const Duel: React.FC = () => <>
  <Cut a={DT.threat.start} b={DT.threat.end}><Threat /></Cut><Cut a={DT.challenger.start} b={DT.challenger.end}><Challenger /></Cut>
  <Cut a={DT.stakes.start} b={DT.stakes.end}><Stakes /></Cut>
  <Cut a={DT.pickHim.start} b={DT.pickHim.end}><PickHim /></Cut><Cut a={DT.pickHer.start} b={DT.pickHer.end}><PickHer /></Cut>
  <Cut a={DT.candle.start} b={DT.candle.end}><CandleOpen /></Cut><Cut a={DT.winning.start} b={DT.winning.end}><Winning /></Cut><Cut a={DT.losing.start} b={DT.losing.end}><Losing /></Cut>
  <Cut a={DT.reversal.start} b={DT.reversal.end}><Reversal /></Cut><Cut a={DT.lastGrin.start} b={DT.lastGrin.end}><LastGrin /></Cut>
  <Cut a={DT.disbelief.start} b={CALM_AT}><Disbelief /></Cut><Cut a={CALM_AT} b={DT.strike.start}><Calm /></Cut>
  <Cut a={DT.strike.start} b={DT.strike.wide}><Lunge /></Cut><Cut a={DT.strike.wide} b={DT.victory.start}><Strike /></Cut>
  <Cut a={DT.victory.start} b={TL.tenth}><Victory lockup={false} /></Cut><Cut a={DT.victory.wipe} b={DT.victory.wipe + WIPE_LEN}><InkWipe /></Cut>
</>;

// ------------------------------------------------------------------ 4. everyone picks a side
const NightFalls: React.FC = () => {
  const t = useFT(TL.night), s = t - TL.night, R = 2150 * easeOut(s / 0.75) + 40, side = BAR;
  const cam = mix(HOME, { x: 990, y: 520, z: 1.14, f: 0.02 }, easeInOut(s / (2.4 * BAR)));
  const on = clamp((s - 0.1) / 1.3), picked = easeInOut((s - side) / 0.45), sh = shakeAt(t, [{ t: TL.night, px: 12, dur: 0.6 }]);
  const lab = (up: boolean) => <div style={{ display: 'flex', gap: 22, alignItems: 'center', fontFamily: DELA, fontSize: 112, lineHeight: 1, color: up ? UP : DOWN }}><Tri up={up} s={80} c={up ? UP : DOWN} />{up ? 'UP' : 'DOWN'}</div>;
  const e = easeOut((s - side) / 0.25);
  return (
    <AbsoluteFill>
      {s < 0.75 && <Rankings t={t - TL.ranks} />}
      {s < 0.75 && <AbsoluteFill style={{ background: INK, clipPath: burst(960, 560, R * 1.09, 11, 150, 0.3) }} />}
      <AbsoluteFill style={{ clipPath: s < 0.75 ? burst(960, 560, R) : undefined }}>
        <Gorge t={t} cam={cam} on={[on, on]} picked={picked} shake={sh} dim={lerp(2.3, 1.75, picked)}>
          <Big t={t} t0={TL.night + 2 * B} x={960} y={88} size={98}>EVERYONE PICKS A SIDE</Big>
          {s > side && <div style={{ position: 'absolute', left: 120, top: 850, opacity: clamp((s - side) / 0.1), transform: `translateY(${60 * (1 - e)}px)` }}>{lab(true)}</div>}
          {s > side && <div style={{ position: 'absolute', right: 110, top: 850, opacity: clamp((s - side) / 0.1), transform: `translateY(${-60 * (1 - e)}px)` }}>{lab(false)}</div>}
        </Gorge>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const CASTING: [string, string, string, boolean, number][] = [['high-roller-v2', 'high_roll', '100', true, 1.4], ['bloodsport', 'vex', '60', false, 1.42]];
const Player: React.FC<{ i: number }> = ({ i }) => { const t = useCurrentFrame() / FPS, [id, h, a, up, z] = CASTING[i]; return <Pick t={t} dur={2 * B} id={id} handle={h} amt={a} up={up} z={z} flip={i % 2 === 1} />; };
/** the smallest stake in the film: only her eyes in the dark */
const Lucky: React.FC = () => {
  const t = useCurrentFrame() / FPS, h = lerp(8, 430, easeOut(t / 0.35)), k = 1 + 0.035 * t, S = 2 * B;
  return (
    <AbsoluteFill style={{ background: SUMI.bg }}>
      <div style={{ position: 'absolute', left: 0, top: 470 - h / 2, width: 1920, height: h, overflow: 'hidden' }}><Face id="starter-lucky-fool" w={1920} h={h} z={1.62 * k} fx={0.4} fy={0.62} /></div>
      <Big t={t} t0={0.3} x={140} y={790} size={58} anchor="l" mono ls="0.02em" from={1.1}>lucky</Big>
      <Big t={t} t0={S} x={960} y={762} size={128}>5 USDC</Big>
      {t > S && <div style={{ position: 'absolute', right: 140, top: 768, display: 'flex', gap: 20, alignItems: 'center', fontFamily: DELA, fontSize: 116, lineHeight: 1, color: UP }}><Tri up s={80} c={UP} />UP</div>}
    </AbsoluteFill>
  );
};
/** two bars of candle: it falls, it turns, and the last three seconds land on the beat */
const Round: React.FC = () => {
  const t = useFT(TL.open), s = t - TL.open, b = s / B, px = candleAt(t);
  const cam = b < 2 ? mix({ x: 915, y: 640, z: 1.6, f: 0.1 }, { x: 985, y: 566, z: 1.02 }, easeOut(s / 0.5)) : mix({ x: 985, y: 566, z: 1.02 }, { x: 930, y: 535, z: 1.36 }, easeInOut((b - 2) / 6));
  const sh = shakeAt(t, [{ t: TL.open, px: 18, dur: 0.6 }, ...[2, 4, 6].map((q) => ({ t: TL.open + q * B, px: 5 + q, dur: 0.2 }))]);
  const q = Math.floor(b / 2), n = 4 - Math.min(3, q), sb = s - q * 2 * B;
  return (
    <Gorge t={t} cam={cam} px={px} light={1.08} shake={sh} rise={s < 0.8 ? -700 * s : -560 + 900 * (s - 0.8)} line={1}>
      {q >= 1 && <div style={{ position: 'absolute', left: 110, top: 400, fontFamily: DELA, fontSize: 210, lineHeight: 1, color: CREAM, transformOrigin: 'left center', transform: `scale(${1 + 0.14 * Math.exp(-sb * 14)})` }}>0:0{n}</div>}
      <Flash t={t} at={TL.open} />
    </Gorge>
  );
};

// ------------------------------------------------------------------ 5. the close, and who gets paid
const Close: React.FC = () => {
  const t = useFT(TL.close), s = t - TL.close, px = candleAt(t), f = Math.round(s * FPS);
  const cam = mix({ x: 930, y: 560, z: 1.42, f: 0.08 }, { x: 975, y: 562, z: 1.03 }, easeOut(s / 0.7)), x = candleX(cam);
  const sh = shakeAt(t, [{ t: TL.close, px: 32, dur: 1.0 }]);
  return (
    <AbsoluteFill style={{ filter: f >= 1 && f <= 2 ? 'invert(1) grayscale(1) contrast(3)' : undefined }}>
      <Gorge t={t} cam={cam} px={px} light={1.15} shake={sh} rise={1800 * easeOut(s / 0.8)} out={0}>
        <Canvas2D draw={(ctx) => { const e = easeOut(s / 0.9); ctx.strokeStyle = '#d9ffe8'; for (let i = 0; i < 2; i++) { ctx.globalAlpha = (1 - e) * (i ? 0.4 : 0.9); ctx.lineWidth = 26 * (1 - e) + 2; ctx.beginPath(); ctx.ellipse(x, 600, 1500 * e * (1 - 0.18 * i), 420 * e * (1 - 0.18 * i), 0, 0, 6.3); ctx.stroke(); } ctx.globalAlpha = 1;
          focusLines(ctx, 1920, 1080, [x, 420], [360, 420], 130, '#eafff2', 0.5 * (1 - clamp(s / 0.45)), 7, t); }} />
        <Big t={t} t0={TL.close + 0.05} x={x - 130} y={334} size={116} anchor="r" from={1.3}>CLOSED</Big>
        <Big t={t} t0={TL.close + 0.05} x={x + 130} y={268} size={250} anchor="l" from={1.3}>UP</Big>
        <Flash t={t} at={TL.close} />
      </Gorge>
    </AbsoluteFill>
  );
};
const HRC = { ...HR_TRAILER, dur: 6 * B, cams: [{ t: 0, c: [920, 470, 1.2] as [number, number, number] }, { t: 6 * B, c: [955, 310, 1.55] as [number, number, number] }] };
const WinHR: React.FC = () => { const t = useCurrentFrame() / FPS; return <AbsoluteFill><HighRollerShot cut={HRC} type={false} /><Pay t={t} t0={B} handle="high_roll" amount="CALLED IT" win w={830} /></AbsoluteFill>; };
const WinLucky: React.FC = () => {
  const t = useCurrentFrame() / FPS, z = 1.02 + 0.32 * (1 - easeOut(t / 0.35)) + 0.03 * t, sh = shakeAt(t, [{ t: 0, px: 12, dur: 0.4 }]);
  const coins = (near: boolean) => { const r = mulberry(near ? 5 : 77); return Array.from({ length: near ? 20 : 74 }, (_, k) => {
    const c = [0, 1, 3, 5][Math.floor(r() * 4)], d = near ? 1.15 + r() * 1.3 : 0.34 + r() * 0.5, x1 = r() * 1330 - 40, x = x1 < 640 ? x1 : x1 + 710, y0 = -r() * (near ? 2900 : 2500) - 100, v = (near ? 1250 : 780) * (0.8 + r() * 0.5), sp = 2 + r() * 5, ph = r() * 6.28, w0 = (r() - 0.5) * 240;
    const y = y0 + v * (t + 0.55) + 200 * t * t; if (y > 1300 || y < -460) return null; const cs = Math.cos(ph + sp * t);
    return <Img key={k} src={staticFile(`night/coin-${c}.png`)} style={{ position: 'absolute', left: x, top: y, width: 170 * d, transform: `rotate(${ph * 57 + w0 * t}deg) scaleX(${Math.sign(cs || 1) * Math.max(0.22, Math.abs(cs))})`, filter: near ? `blur(${(1.4 + (d - 1.15) * 5).toFixed(1)}px)` : undefined }} />; }); };
  return (
    <AbsoluteFill style={{ background: '#e8d9b9', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(1.012)` }}><Face id="starter-lucky-fool" w={1920} h={1080} z={1.24 * z} fx={0.5} fy={0.44} />{coins(false)}</AbsoluteFill>
      {coins(true)}
      <div style={{ position: 'absolute', left: 0, bottom: 0, width: 1920, height: 200, background: UP, transform: `translateY(${200 * (1 - easeOut((t - 0.12) / 0.16))}px)`, fontFamily: DELA, fontSize: 72, lineHeight: '196px', textAlign: 'center', whiteSpace: 'nowrap', color: INK }}>WHOEVER'S RIGHT SPLITS THE POOL</div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 6. three ways to play
const RISE = TL.rise, IN = [0, B, 2 * B].map((q) => TL.modes + q), LL0 = IN[2] - 0.05, sw = RISE - LL0;
const LLC = { ...TRAILER, dur: 9, wave0: 0, wave1: 0.3, hit: 0.1, settle: 0.45, push0: 0.2, push1: sw + 0.2, still: sw - 0.05, rise0: sw - 0.2, swap: sw, body0: sw + 0.25, body1: sw + 1.0, lift1: sw + 0.6, greyMax: 0, seal: undefined,
  cams: [{ t: 0, c: [985, 560, 1.02] as [number, number, number] }, { t: sw - 0.1, c: [1010, 480, 1.12] as [number, number, number] }, { t: sw + 0.5, c: [1030, 370, 1.3] as [number, number, number] }, { t: sw + 3, c: [1034, 345, 1.4] as [number, number, number] }] };
const Modes: React.FC = () => {
  const t = useFT(TL.modes), TOP = 200, LAB = 206, wide = easeInOut((t - RISE + 0.12) / 0.45), w0 = lerp(640, 500, wide), W = [w0, w0, 1920 - 2 * w0], X = [0, w0, 2 * w0], ph = 1080 - TOP - LAB;
  const sh = shakeAt(t, [...IN.map((q) => ({ t: q, px: 6, dur: 0.25 })), { t: RISE, px: 9, dur: 0.4 }]);
  const names: [string, string][] = [['DUELS', 'ONE ON ONE'], ['FREE FOR ALL', 'EVERYONE, ONE POOL'], ['BATTLE ROYALE', 'LAST ONE STANDING']];
  const k = 1 + 0.02 * (t - TL.modes);
  const art = (i: number, w: number) => i === 0
    ? <><div style={{ position: 'absolute', left: 0, top: 0, width: w, height: ph / 2 - 3, overflow: 'hidden' }}><Face id="rampage" w={w} h={ph / 2 - 3} z={0.86 * k} fy={0.52} fx={0.56} /></div>
        <div style={{ position: 'absolute', left: 0, top: ph / 2 + 3, width: w, height: ph / 2 - 3, overflow: 'hidden' }}><Face id="duel-master" w={w} h={ph / 2 - 3} z={0.86 * k} fy={0.5} fx={0.46} /></div>
        <StampSeal t={t} t0={IN[0] + 0.12} glyph="対" x={74} y={ph / 2} size={110} fill={INK} ink={CREAM} rest={-8} /></>
    : i === 1 ? <div style={{ position: 'absolute', left: w / 2 - 960 * 0.72 + 30, top: -40, width: 1920, height: 1080, transform: 'scale(.72)', transformOrigin: '0 0' }}><Gorge t={t} cam={{ x: 960, y: 566, z: 1.03 * k }} px={{ p: 1.35 + 0.04 * Math.sin(t * 3), hi: 1.5, lo: -0.2 }} light={1.1} rise={500 * (t - TL.modes)} /></div>
    : <div style={{ position: 'absolute', left: w / 2 - 960 * 0.8, top: ph / 2 - 540 * 0.8, width: 1920, height: 1080, transform: 'scale(.8)', transformOrigin: '0 0' }}><Sequence from={fr(LL0) - fr(TL.modes)} layout="none"><LastLegendShot cut={LLC} method="cut-smear" /></Sequence></div>;
  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(1.01)` }}>
        <div style={{ position: 'absolute', left: -20, right: -20, top: -20, height: TOP + 20, background: PAPER.bg }} />
        <Big t={t} t0={TL.modes} x={960} y={52} size={108} color={PAPER.ink} from={1.15}>THREE WAYS TO PLAY</Big>
        {names.map(([n, sub], i) => { const e = easeOut((t - IN[i]) / 0.18); if (t < IN[i]) return null; const w = W[i], gap = i < 2 ? 6 : 0;
          return <div key={n} style={{ position: 'absolute', left: X[i], top: TOP, width: w - gap, height: 1080 - TOP + 20, overflow: 'hidden', transform: `translateY(${900 * (1 - e)}px)`, background: INK }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: w - gap, height: ph, overflow: 'hidden' }}>{art(i, w - gap)}</div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: ph, height: LAB + 30, background: INK, textAlign: 'center' }}>
              <div style={{ marginTop: 34, fontFamily: DELA, fontSize: i === 2 ? lerp(50, 70, wide) : 50, lineHeight: '78px', color: CREAM, whiteSpace: 'nowrap' }}>{n}</div>
              <div style={{ marginTop: 4, fontFamily: MONO, fontWeight: 800, fontSize: i === 2 ? lerp(34, 40, wide) : 34, lineHeight: '48px', letterSpacing: '0.04em', color: CREAM, whiteSpace: 'nowrap' }}>{sub}</div>
            </div>
          </div>; })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 7. the seal, on the track's last hit
const End: React.FC = () => {
  const t = useFT(TL.end), s = t - TL.end, S = TL.stab, k = stampK(t, S - 0.07, 0), hit = shakeAt(t, [{ t: S, px: 11, dur: 0.45 }]), a0 = easeOut(s / 0.12);
  const line = (at: number, y: number, size: number, col: string, txt: string, mono = false, ls = '0') => { const e = easeOut((t - at) / 0.3); return <div style={{ position: 'absolute', left: 0, right: 0, top: y + 18 * (1 - e), textAlign: 'center', opacity: e, fontFamily: mono ? MONO : DELA, fontWeight: mono ? 800 : 400, fontSize: size, lineHeight: 1, letterSpacing: ls, color: col }}>{txt}</div>; };
  return (
    <AbsoluteFill style={{ background: PAPER.bg, overflow: 'hidden', opacity: a0 }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 42%, rgba(255,252,245,.7), rgba(214,200,176,.42) 100%)' }} />
      <AbsoluteFill style={{ transform: `translate(${hit.x}px,${hit.y}px)` }}>
        <AbsoluteFill style={{ opacity: 0.3 * easeOut((t - S) / 1.2), transform: `scale(${1.08 - 0.012 * (t - S)})`, WebkitMaskImage: 'radial-gradient(ellipse 62% 70% at 50% 48%, rgba(0,0,0,.12) 55%, black 100%)' }}><PullbackScene t={PT.end + 0.4 + s} grade={false} /></AbsoluteFill>
        <Motes t={t} n={34} strength={0.5} tint="22,19,15" />
        {t >= S - 0.02 && <Canvas2D draw={(ctx) => splatter(ctx, 960, 232, 300, clamp((t - S) / 0.18), 'rgba(22,19,15,.82)', 12, 46)} />}
        {k.a > 0 && <Img src={staticFile('logo/yochi-seal-paper.svg')} style={{ position: 'absolute', left: 960 - 145, top: 88, width: 290, height: 290, opacity: k.a, transform: `scale(${k.s}) rotate(${k.r - 6}deg)` }} />}
        {t >= S && <Big t={t} t0={S + 0.02} x={960} y={420} size={196} color={PAPER.ink}>YOCHI</Big>}
        {line(S + 0.25, 652, 66, PAPER.ink, 'Call it right. Take the pool.')}
        {line(S + 0.45, 768, 76, '#b3301e', 'yochigg.xyz', true, '0.08em')}
        {line(S + 0.7, 898, 34, PAPER.ink, 'DUELS · FREE FOR ALL · BATTLE ROYALE', true, '0.14em')}
        {line(S + 0.7, 978, 28, '#5d5548', '18+ · REAL-MONEY GAMEPLAY · PLAY RESPONSIBLY', true, '0.12em')}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const RankScene: React.FC = () => <Rankings t={useCurrentFrame() / FPS} />;
export const EarnIt: React.FC = () => {
  useFonts();
  const ft = useCurrentFrame() / FPS, own = ft >= TL.winHR && ft < TL.coins;   // High Roller's shot carries its own grade
  return (
    <FmtCtx.Provider value="16:9">
      <AbsoluteFill style={{ background: '#0f0d0b' }}>
        <Cut a={0} b={BAR}><Cold /></Cut>
        <Duel />
        <Cut a={TL.tenth} b={TL.hero}><Tenth /></Cut>
        <Cut a={TL.hero} b={TL.run}><Hero /></Cut>
        {Array.from({ length: RUN_N }, (_, i) => <Cut key={i} a={TL.run + i * 2 * B} b={TL.run + (i + 1) * 2 * B}><Earned i={i} /></Cut>)}
        <Cut a={TL.wall} b={TL.ranks}><Wall /></Cut>
        <Cut a={TL.ranks} b={TL.night}><RankScene /></Cut>
        <Cut a={TL.night} b={TL.picks}><NightFalls /></Cut>
        {CASTING.map((_, i) => <Cut key={i} a={TL.picks + i * 2 * B} b={TL.picks + (i + 1) * 2 * B}><Player i={i} /></Cut>)}
        <Cut a={TL.lucky} b={TL.open}><Lucky /></Cut>
        <Cut a={TL.open} b={TL.close}><Round /></Cut>
        <Cut a={TL.close} b={TL.winHR}><Close /></Cut>
        <Cut a={TL.winHR} b={TL.coins}><WinHR /></Cut>
        <Cut a={TL.coins} b={TL.modes}><WinLucky /></Cut>
        <Cut a={TL.modes} b={TL.end + 0.15}><Modes /></Cut>
        <Cut a={TL.end} b={TL.dur}><End /></Cut>
        {!own && <Grade W={1920} H={1080} vignette={ft >= TL.modes && ft < TL.end ? 0.04 : 0.2} grain={0.05} />}
      </AbsoluteFill>
    </FmtCtx.Provider>
  );
};
