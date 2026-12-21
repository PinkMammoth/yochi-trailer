// ONE CANDLE. Every frame is a pure function of film time; every time comes from timing.json (audio/build_audio.py).
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Grade } from '../../../yochi-2p5d/remotion/src/lib';
import { MATCH, T as DT, fr as dfr } from '../../../flagship-v2/film/remotion/src/data';
import { useFonts, PAPER, UP_PAPER } from '../../../flagship-v2/film/remotion/src/lib/brand';
import { brushWipe, splatter } from '../../../flagship-v2/film/remotion/src/lib/brush';
import { Canvas2D, FmtCtx } from '../../../flagship-v2/film/remotion/src/lib/frame';
import { focusLines } from '../../../flagship-v2/film/remotion/src/lib/manga';
import { Motes } from '../../../flagship-v2/film/remotion/src/lib/Motes';
import { mulberry, stampK } from '../../../flagship-v2/film/remotion/src/lib/motion';
import { Challenger, PickHer, PickHim, Threat } from '../../../flagship-v2/film/remotion/src/scenes/Open';
import { CandleOpen, LastGrin, Reversal, Winning } from '../../../flagship-v2/film/remotion/src/scenes/Candle';
import { CALM_AT, Calm, Disbelief, Lunge } from '../../../flagship-v2/film/remotion/src/scenes/Turn';
import { Strike } from './Strike';
import { Victory } from '../../../flagship-v2/film/remotion/src/scenes/Victory';
import { InkWipe, WIPE_LEN } from '../../../flagship-v2/film/remotion/src/scenes/Wipe';
import { HighRollerShot } from '../../../flagship-v2/cast-performance-test/remotion/src/HighRoller';
import { HR_TRAILER } from '../../../flagship-v2/cast-performance-test/remotion/src/timing';
import { Untouchable2Shot, PROVISIONAL_PAYOUT } from '../../../flagship-v2/cast-performance-test-v2/remotion/src/Untouchable2';
import { UN_TRAILER } from '../../../flagship-v2/cast-performance-test-v2/remotion/src/timing';
import { ColdBlooded3Shot } from '../../../flagship-v2/cold-blooded-v3/remotion/src/ColdBlooded3';
import { TRAILER as CB_TRAILER } from '../../../flagship-v2/cold-blooded-v3/remotion/src/timing';
import { LastLegendShot } from '../../../flagship-v2/last-legend-test/remotion/src/LastLegend';
import { TRAILER6 } from '../../../flagship-v2/last-legend-test/remotion/src/timing';
import { PullbackScene, PT } from './Pullback';
import { burst, Cam, candleX, Gorge, HOME } from './Gorge';
import { Big, clamp, CREAM, DELA, DOWN, easeInOut, easeOut, Face, INK, lerp, MONO, OUT, Pay, Pick, shakeAt, StampSeal, SUMI, Tri, UP } from './Pieces';
import { B, BAR, candleAt, FPS, fr, TL } from './tl';

const mix = (a: Cam, b: Cam, k: number): Cam => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: a.z * Math.pow(b.z / a.z, k), f: lerp(a.f ?? 0, b.f ?? 0, k), px: lerp(a.px ?? 0, b.px ?? 0, k), py: lerp(a.py ?? 0, b.py ?? 0, k), r: lerp(a.r ?? 0, b.r ?? 0, k) });
/** film time inside a sequence that starts at s */
const useFT = (s: number) => (fr(s) + useCurrentFrame()) / FPS;
export const Cut: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => <Sequence from={fr(a)} durationInFrames={Math.max(1, fr(b) - fr(a))}>{children}</Sequence>;
const Flash: React.FC<{ t: number; at: number; n?: number }> = ({ t, at, n = 1 }) => { const f = Math.round((t - at) * FPS); return f >= 0 && f < n ? <div style={{ position: 'absolute', inset: -80, background: PAPER.bg }} /> : null; };

// ------------------------------------------------------------------ 0. the question
export const Cold: React.FC = () => {
  const t = useFT(0), c1 = t < BAR, s = c1 ? t : t - BAR;
  const p = c1 ? 0.95 + 0.55 * easeOut(s / 0.3) + 0.05 * s : lerp(1.5, -0.86, easeOut(s / 0.16)) - 0.12 * Math.min(1, s);
  const cam = mix({ x: 925, y: 580, z: 1.24, f: 0.06 }, { x: 960, y: 566, z: 1.06 }, easeOut(t / 2.7));
  const sh = shakeAt(t, [{ t: 0, px: 16, dur: 0.6 }, { t: BAR + 0.05, px: 22, dur: 0.6 }]);
  const x = candleX(cam);
  return (
    <Gorge t={t} cam={cam} px={{ p, hi: c1 ? p : 1.5, lo: c1 ? -0.12 : p - 0.1 }} light={1.05} shake={sh} rise={c1 ? 700 * s : -900 * s}>
      <Big t={t} t0={-1} x={x - 150} y={352} size={250} anchor="r">UP</Big>
      <Big t={t} t0={BAR + 0.03} x={x + 150} y={300} size={92} anchor="l">OR</Big>
      <Big t={t} t0={BAR + 0.03} x={x + 146} y={408} size={150} anchor="l">DOWN?</Big>
    </Gorge>
  );
};

// ------------------------------------------------------------------ 1. the duel: THE LAST STAND's own scenes
const Duel: React.FC = () => {
  const S = ({ a, b, children }: { a: number; b: number; children: React.ReactNode }) => <Sequence from={dfr(a)} durationInFrames={dfr(b) - dfr(a)}>{children}</Sequence>;
  const end = PT.t0Flag + PT.retreat;
  return (
    <AbsoluteFill style={{ background: '#0f0d0b' }}>
      <S a={0} b={DT.threat.end}><Threat /></S><S a={DT.challenger.start} b={DT.challenger.end}><Challenger /></S>
      <S a={DT.pickHim.start} b={DT.pickHim.end}><PickHim /></S><S a={DT.pickHer.start} b={DT.pickHer.end}><PickHer /></S>
      <S a={DT.candle.start} b={DT.candle.end}><CandleOpen /></S><S a={DT.winning.start} b={DT.winning.end}><Winning /></S>
      <S a={DT.reversal.start} b={DT.reversal.end}><Reversal /></S><S a={DT.lastGrin.start} b={DT.lastGrin.end}><LastGrin /></S>
      <S a={DT.disbelief.start} b={CALM_AT}><Disbelief /></S><S a={CALM_AT} b={DT.strike.start}><Calm /></S>
      <S a={DT.strike.start} b={DT.strike.wide}><Lunge /></S><S a={DT.strike.wide} b={DT.victory.start}><Strike /></S>
      <S a={DT.victory.start} b={end}><Victory lockup={false} /></S><S a={DT.victory.wipe} b={DT.victory.wipe + WIPE_LEN}><InkWipe /></S>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 2. the world
const FFA: React.FC<{ t: number; color: string }> = ({ t, color }) => <Big t={t} t0={TL.ffa} t1={TL.night + BAR - 0.12} x={960} y={92} size={176} color={color} sh={color === INK ? '0 0 34px rgba(239,231,216,.95), 0 0 80px rgba(239,231,216,.9)' : undefined}>FREE FOR ALL</Big>;
const Pull: React.FC = () => {
  const t = useFT(TL.pull), s = t - TL.pull, k = 1 - easeOut(s / 0.7);
  return (
    <AbsoluteFill>
      <PullbackScene t={PT.retreat + s} grade={false} />
      {k > 0 && <div style={{ position: 'absolute', left: 1260, width: 660, top: 70, textAlign: 'center', opacity: k }}>
        <div style={{ fontFamily: DELA, fontSize: 52, lineHeight: 1, color: PAPER.ink }}>{MATCH.her.handle}</div>
        <div style={{ fontFamily: DELA, fontSize: 96, lineHeight: 1.12, color: UP_PAPER }}>+{MATCH.payout} USDC</div>
      </div>}
      <FFA t={t} color={INK} />
    </AbsoluteFill>
  );
};
const NightFalls: React.FC = () => {
  const t = useFT(TL.night), s = t - TL.night, R = 2150 * easeOut(s / 0.75) + 40;
  const cam = mix(HOME, { x: 990, y: 520, z: 1.13, f: 0.02 }, easeInOut(s / (2.6 * BAR)));
  const on = clamp((s - 0.12) / 1.7), picked = easeInOut((s - BAR) / 0.5), sh = shakeAt(t, [{ t: TL.night, px: 14, dur: 0.6 }]);
  const lab = (up: boolean) => <div style={{ display: 'flex', gap: 22, alignItems: 'center', fontFamily: DELA, fontSize: 104, lineHeight: 1, color: up ? UP : DOWN }}><Tri up={up} s={74} c={up ? UP : DOWN} />{up ? 'UP' : 'DOWN'}</div>;
  const side = BAR + 0.02;
  return (
    <AbsoluteFill>
      <PullbackScene t={PT.end + 0.4 + s} grade={false} />
      {s < 0.75 && <AbsoluteFill style={{ background: INK, clipPath: burst(878, 860, R * 1.09, 11, 150, 0.3) }} />}
      <AbsoluteFill style={{ clipPath: s < 0.75 ? burst(878, 860, R) : undefined }}>
        <Gorge t={t} cam={cam} on={[on, on]} picked={picked} shake={sh} dim={lerp(2.3, 1.75, picked)}>
          <FFA t={t} color={CREAM} />
          <Big t={t} t0={TL.night + BAR} x={960} y={72} size={98}>EVERYONE PICKS A SIDE</Big>
          <Big t={t} t0={TL.night + BAR + 2 * B} x={960} y={196} size={50} mono ls="0.06em">WHOEVER'S RIGHT SPLITS THE POOL</Big>
          {s > side && <div style={{ position: 'absolute', left: 120, top: 860, opacity: clamp((s - side) / 0.1), transform: `translateY(${60 * (1 - easeOut((s - side) / 0.25))}px)` }}>{lab(true)}</div>}
          {s > side && <div style={{ position: 'absolute', right: 110, top: 860, opacity: clamp((s - side) / 0.1), transform: `translateY(${-60 * (1 - easeOut((s - side) / 0.25))}px)` }}>{lab(false)}</div>}
        </Gorge>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 3. the players
const CASTING: [string, string, string, boolean, number?, number?][] = [
  ['high-roller-v2', 'high_roll', '100', true, 1.4], ['cold-blooded-v2', 'frost', '80', false, 1.4], ['untouchable', 'ghost', '40', true, 1.42],
  ['last-legend', 'oldguard', '75', false, 1.45], ['bloodsport', 'vex', '60', true, 1.42], ['deadeye', 'longshot', '50', false, 1.5]];
export const Player: React.FC<{ i: number }> = ({ i }) => { const t = useCurrentFrame() / FPS, [id, h, a, up, z] = CASTING[i]; return <Pick t={t} dur={2 * B} id={id} handle={h} amt={a} up={up} z={z} flip={i % 2 === 1} />; };

/** the nobody: only her eyes in the dark, and the smallest stake in the film */
export const Lucky: React.FC<{ at?: number }> = ({ at = 3 }) => {   // `at`: the beat her stake lands on
  const t = useCurrentFrame() / FPS, open = easeOut(t / 0.35), h = lerp(8, 430, open), k = 1 + 0.035 * t;
  const eyes = (z: number) => <div style={{ position: 'absolute', left: 0, top: 540 - h / 2 - 70, width: 1920, height: h, overflow: 'hidden' }}><Face id="starter-lucky-fool" w={1920} h={h} z={z} fx={0.4} fy={0.62} /></div>;
  return (
    <AbsoluteFill style={{ background: SUMI.bg }}>
      {eyes(1.62 * k)}
      <Big t={t} t0={Math.min(0.34, at * B - 0.3)} x={140} y={790} size={58} anchor="l" mono ls="0.02em" from={1.1}>lucky</Big>
      <Big t={t} t0={at * B} x={960} y={762} size={128} color={CREAM}>5 USDC</Big>
      {t > at * B && <div style={{ position: 'absolute', right: 140, top: 768, display: 'flex', gap: 20, alignItems: 'center', fontFamily: DELA, fontSize: 116, lineHeight: 1, color: UP }}><Tri up s={80} c={UP} />UP</div>}
    </AbsoluteFill>
  );
};
const Lock: React.FC = () => {
  const t = useFT(TL.lock), s = t - TL.lock, n = Math.min(5, Math.floor(s / B)), sb = s - n * B, dead = s >= 5 * B;
  const cam = mix({ x: 915, y: 600, z: 1.32, f: 0.02 }, { x: 915, y: 660, z: 1.62, f: 0.1 }, easeInOut(s / (6 * B)));
  const dim = dead ? 0.6 : 1.6 - 0.35 * (s / (6 * B)) + 0.12 * Math.exp(-sb * 14);
  return (
    <Gorge t={t} cam={cam} dim={dim} line={easeOut((s - 4 * B) / 0.3)}>
      <Big t={t} t0={TL.lock} t1={TL.open - B - 0.06} x={960} y={66} size={84}>PICKS LOCKED</Big>
      {!dead && <div style={{ position: 'absolute', left: 0, right: 0, top: 205, textAlign: 'center', fontFamily: DELA, fontSize: 250, lineHeight: 1, color: CREAM, transform: `scale(${1 + 0.16 * Math.exp(-sb * 16)})` }}>0:0{5 - n}</div>}
    </Gorge>
  );
};

// ------------------------------------------------------------------ 4. the candle
export const Opens: React.FC = () => {
  const t = useFT(TL.open), s = t - TL.open, px = candleAt(t), wide = s < 4 * B;
  const cam = wide ? mix({ x: 915, y: 640, z: 1.75, f: 0.1 }, { x: 985, y: 566, z: 1.02 }, easeOut(s / 0.5)) : mix({ x: 905, y: 742, z: 3.0, r: -1.2 }, { x: 912, y: 730, z: 2.55, r: -0.6 }, (s - 4 * B) / (4 * B));
  const sh = shakeAt(t, [{ t: TL.open, px: 26, dur: 0.8 }, { t: TL.open + 4 * B, px: 10, dur: 0.4 }]);
  return (
    <Gorge t={t} cam={cam} px={px} light={1.1} shake={sh} rise={-700 * s} line={wide ? 1 : 0}>
      <Big t={t} t0={TL.open + 0.02} t1={TL.open + 4 * B} x={96} y={66} size={64} anchor="l">LIVE</Big>
      <Big t={t} t0={TL.open + 0.02} t1={TL.open + 4 * B} x={96} y={148} size={34} mono anchor="l" color={CREAM}>5M CANDLE</Big>
      <Flash t={t} at={TL.open} n={2} />
    </Gorge>
  );
};
const REACT: [string, number, number][] = [['starter-fomo-v2', 1.55, 0.5], ['starter-paper-hands', 1.6, 0.52], ['starter-degenerate', 1.65, 0.5], ['starter-lucky-fool', 1.9, 0.5]];
/** the UP side watching it fall: the crimson candle body drops between two faces, deeper every beat */
export const Dread: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame(), t = f / FPS, [id, z] = REACT[i], left = i % 2 === 0, sh = shakeAt(t, [{ t: 0, px: 12, dur: 0.25 }]);
  const drop = lerp(0.35 + 0.2 * i, 0.45 + 0.2 * i, easeOut(t / 0.2)) * 1080;
  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(1.015)` }}>
        <div style={{ position: 'absolute', left: left ? 0 : 400, width: 1520, height: 1080, overflow: 'hidden' }}><Face id={id} w={1520} h={1080} z={z * (1.06 - 0.12 * t)} fy={0.46} /></div>
        <div style={{ position: 'absolute', left: left ? 1520 : 0, top: 0, width: 400, height: 1080, background: SUMI.bg }} />
        <div style={{ position: 'absolute', left: left ? 1590 : 70, top: -20, width: 260, height: drop, background: DOWN }} />
        <div style={{ position: 'absolute', left: left ? 1711 : 191, top: drop - 30, width: 18, height: 90, background: DOWN }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const CALMS: [string, number, number, number][] = [['cold-blooded-v2', 1.9, 0.43, 0.78], ['untouchable', 2.0, 0.52, 0.5], ['starter-lucky-fool', 1.75, 0.4, 0.66]];
export const Turn: React.FC<{ remap?: (local: number) => number }> = ({ remap }) => {   // remap: local seconds -> film time (the cutdown plays it faster)
  const ft = useFT(TL.turn), t = remap ? remap(ft - TL.turn) : ft, s = t - TL.turn, px = candleAt(t), b = s / B;
  const last = b >= 12, hush = b >= 15;
  let cam: Cam;
  if (b < 4) cam = mix({ x: 915, y: 735, z: 2.3, r: 0.8 }, { x: 915, y: 690, z: 1.95 }, easeInOut(b / 4));             // the bottom: her, and the foot of it
  else if (b < 8) { const y = 470 - px.p * 300; cam = { x: 935, y: lerp(660, Math.min(660, y + 20), easeInOut((b - 4) / 2)), z: 2.15, r: -0.8 }; } // the camera climbs with the close
  else cam = mix({ x: 985, y: 566, z: 1.03 }, { x: 930, y: 520, z: 1.32 }, easeInOut((b - 8) / 8));
  const cross = TL.zero, sh = shakeAt(t, [{ t: cross, px: 12, dur: 0.5 }, { t: TL.turn + 12 * B, px: 5, dur: 0.2 }, { t: TL.turn + 13 * B, px: 6, dur: 0.2 }, { t: TL.turn + 14 * B, px: 8, dur: 0.2 }]);
  const n = 3 - Math.min(2, Math.floor(b - 12)), sb = (b - Math.floor(b)) * B;
  return (
    <Gorge t={t} cam={cam} px={px} light={hush ? 0.75 : 1.05} dim={hush ? 0.5 : 1} shake={hush ? undefined : sh} rise={900 * s} line={b >= 4 ? 1 : 0}>
      {last && !hush && <div style={{ position: 'absolute', left: 110, top: 400, fontFamily: DELA, fontSize: 200, lineHeight: 1, color: CREAM, transformOrigin: 'left center', transform: `scale(${1 + 0.14 * Math.exp(-sb * 16)})` }}>0:0{n}</div>}
    </Gorge>
  );
};
/** three pairs of eyes, stacked, as the build climbs */
const Eyes: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: INK }}>
      {CALMS.map(([id, z, fx, fy], i) => { const a = i * B * 0.66; if (t < a) return null; const e = easeOut((t - a) / 0.16);
        return <div key={id} style={{ position: 'absolute', left: 0, top: 12 + i * 356, width: 1920, height: 344, overflow: 'hidden', transform: `translateX(${(i % 2 ? 1 : -1) * 1920 * (1 - e)}px)` }}><Face id={id} w={1920} h={344} z={z * (1 + 0.03 * t)} fx={fx} fy={fy} dx={(i % 2 ? -1 : 1) * 40 * t} /></div>; })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 5. the close
export const Close: React.FC = () => {
  const t = useFT(TL.close), s = t - TL.close, px = candleAt(t);
  const cam = mix({ x: 930, y: 560, z: 1.42, f: 0.08 }, { x: 975, y: 562, z: 1.03 }, easeOut(s / 0.7));
  const sh = shakeAt(t, [{ t: TL.close, px: 34, dur: 1.0 }]), x = candleX(cam);
  const neg = Math.round(s * FPS) >= 1 && Math.round(s * FPS) <= 2;
  return (
    <AbsoluteFill style={{ filter: neg ? 'invert(1) grayscale(1) contrast(3)' : undefined }}>
      <Gorge t={t} cam={cam} px={px} light={1.15} shake={sh} rise={1800 * easeOut(s / 0.8)} out={easeInOut((s - 0.25) / 0.7)}>
        <Canvas2D draw={(ctx) => { const e = easeOut(s / 0.9), y = 540; ctx.strokeStyle = '#d9ffe8'; for (let i = 0; i < 2; i++) { ctx.globalAlpha = (1 - e) * (i ? 0.4 : 0.9); ctx.lineWidth = 26 * (1 - e) + 2; ctx.beginPath(); ctx.ellipse(x, y + 60, 1500 * e * (1 - 0.18 * i), 420 * e * (1 - 0.18 * i), 0, 0, 6.3); ctx.stroke(); } ctx.globalAlpha = 1;
          focusLines(ctx, 1920, 1080, [x, 420], [360, 420], 130, '#eafff2', 0.5 * (1 - clamp(s / 0.45)), 7, t); }} />
        <Big t={t} t0={TL.close + 0.05} x={x - 130} y={334} size={116} anchor="r" from={1.3}>CLOSED</Big>
        <Big t={t} t0={TL.close + 0.05} x={x + 130} y={268} size={250} anchor="l" from={1.3}>UP</Big>
        <Flash t={t} at={TL.close} n={1} />
      </Gorge>
    </AbsoluteFill>
  );
};
const WinHR: React.FC = () => { const t = useCurrentFrame() / FPS; return <AbsoluteFill><HighRollerShot cut={HR_TRAILER} type={false} /><Pay t={t} t0={0.3} handle="high_roll" amount="+131.56" win /></AbsoluteFill>; };
const UNC = { ...UN_TRAILER, dur: 4 * B, reveal0: -0.12, reveal1: 0.42, freeze: 2 * B, freezeFor: 0.24, gusts: [{ t: 2 * B - 0.2, k: 0.9, w: 0.3 }], cams: [{ t: 0, c: [960, 545, 1.04] as [number, number, number] }, { t: 4 * B, c: [985, 420, 1.36] as [number, number, number] }] };
const WinUN: React.FC = () => { const t = useCurrentFrame() / FPS; return <AbsoluteFill><Untouchable2Shot cut={UNC} payout={{ ...PROVISIONAL_PAYOUT, show: false }} /><Pay t={t} t0={2 * B - 0.05} handle="ghost" amount="+52.63" win w={560} /></AbsoluteFill>; };

const COINS = [0, 1, 3, 5].map((i) => ({ i, s: [246, 0, 202, 202][0] }));
/** the peak: the smallest stake, the biggest face, and it rains (her own painted coins) */
export const WinLucky: React.FC<{ line?: string }> = ({ line }) => {   // `line`: a rule on a green band instead of her payout
  const t = useCurrentFrame() / FPS, z = 1.02 + 0.32 * Math.pow(1 - easeOut(t / 0.35), 1) + 0.03 * t, sh = shakeAt(t, [{ t: 0, px: 12, dur: 0.4 }]);
  const coins = (near: boolean) => { const r = mulberry(near ? 5 : 77); return Array.from({ length: near ? 18 : 64 }, (_, k) => {
    const c = COINS[Math.floor(r() * 4)], d = near ? 1.15 + r() * 1.3 : 0.34 + r() * 0.5, x1 = r() * 1330 - 40, x = x1 < 640 ? x1 : x1 + 710, y0 = -r() * (near ? 2300 : 2000) - 100, v = (near ? 1250 : 780) * (0.8 + r() * 0.5), sp = 2 + r() * 5, ph = r() * 6.28, w0 = (r() - 0.5) * 240;
    const y = y0 + v * (t + 0.55) + 240 * t * t; r(); if (y > 1300 || y < -260) return null; const cs = Math.cos(ph + sp * t);
    return <Img key={k} src={staticFile(`night/coin-${c.i}.png`)} style={{ position: 'absolute', left: x, top: y, width: 170 * d, transform: `rotate(${ph * 57 + w0 * t}deg) scaleX(${Math.sign(cs || 1) * Math.max(0.22, Math.abs(cs))})`, filter: near ? `blur(${(1.4 + (d - 1.15) * 5).toFixed(1)}px)` : undefined }} />; }); };
  return (
    <AbsoluteFill style={{ background: '#e8d9b9', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(1.012)` }}>
        <Face id="starter-lucky-fool" w={1920} h={1080} z={(line ? 1.24 : 1.4) * z} fx={0.5} fy={line ? 0.44 : 0.5} />
        {coins(false)}
      </AbsoluteFill>
      {coins(true)}
      {line ? <div style={{ position: 'absolute', left: 0, bottom: 0, width: 1920, height: 200, background: UP, transform: `translateY(${200 * (1 - easeOut((t - 0.12) / 0.16))}px)`, fontFamily: DELA, fontSize: 70, lineHeight: '200px', textAlign: 'center', whiteSpace: 'nowrap', color: INK }}>{line}</div>
        : <Pay t={t} t0={B} handle="lucky · put in 5" amount="+6.58" win side="l" w={600} />}
    </AbsoluteFill>
  );
};
const LLC = { ...TRAILER6, dur: 4 * B, seal: undefined };
const LoseLL: React.FC = () => { const t = useCurrentFrame() / FPS; return <AbsoluteFill><LastLegendShot cut={LLC} method="cut-smear" /><Pay t={t} t0={2.6 * B} handle="oldguard" amount="−75" win={false} side="l" w={480} h={250} /></AbsoluteFill>; };
const CBC = { ...CB_TRAILER, dur: 7 * B, seal: undefined, cams: [{ t: 0, c: [705, 525, 1.82] as [number, number, number] }, { t: 0.7, c: [690, 330, 2.2] as [number, number, number] }, { t: 7 * B, c: [700, 335, 2.05] as [number, number, number] }] };
const LoseCB: React.FC = () => { const t = useCurrentFrame() / FPS; return <AbsoluteFill><ColdBlooded3Shot cut={CBC} type={false} /><Pay t={t} t0={4 * B} handle="frost" amount="−80" win={false} w={480} h={250} /><AbsoluteFill style={{ background: '#0f0d0b', opacity: easeInOut((t - 6.5 * B) / (0.45 * B)) }} /></AbsoluteFill>; };

// ------------------------------------------------------------------ 6. the roster: whose face will you wear
const ROLL = ['starter-fomo-v2', 'starter-night-shift', 'in-the-green', 'starter-perma-bull-v2', 'ronin', 'whale', 'took-the-pool', 'starter-doomer', 'bloodsport', 'insider-v2', 'starter-strategist-v3', 'final-three', 'duel-master', 'bughunter', 'starter-contrarian',
  'deadeye', 'hundred-trials', 'starter-degenerate', 'high-roller-v2', 'starter-bagholder-v2', 'last-legend', 'untouchable', 'starter-lucky-fool', 'cold-blooded-v2'];
const Roster: React.FC = () => {
  const t = useCurrentFrame() / FPS, b = t / B, half = Math.min(15, Math.floor(b * 2)), W = 632;
  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {[0, 1, 2].map((c) => { const step = Math.max(0, Math.floor((half + 2 - c) / 3)), idx = (step * 3 + c) % ROLL.length, t0 = Math.max(0, (step * 3 - 2 + c) * B / 2), k = easeOut((t - t0) / 0.14);
        return <div key={c} style={{ position: 'absolute', left: c * (W + 12), top: 0, width: W, height: 1080, overflow: 'hidden' }}><div style={{ position: 'absolute', inset: 0, transform: `scale(${1.3 - 0.26 * k})` }}><Face id={ROLL[idx]} w={W} h={1080} z={0.95} fy={0.4} /></div></div>; })}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 236, background: PAPER.bg }} />
      {b < 4 ? <Big t={t} t0={0} from={1.12} x={960} y={904} size={112} color={PAPER.ink}>28 FACES TO PLAY</Big> : <Big t={t} t0={4 * B} from={1.12} x={960} y={904} size={112} color={PAPER.ink}>18 YOU HAVE TO EARN</Big>}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 7. the seal
export const End: React.FC<{ d?: [number, number, number] }> = ({ d = [0.3, 0.55, 0.85] }) => {
  const t = useFT(TL.end), s = t - TL.end, S = TL.stab, k = stampK(t, S - 0.07, 0), hit = shakeAt(t, [{ t: TL.end, px: 10, dur: 0.4 }, { t: S, px: 9, dur: 0.45 }]);
  const line = (at: number, y: number, size: number, col: string, txt: string, mono = false, ls = '0') => { const e = easeOut((t - at) / 0.3); return <div style={{ position: 'absolute', left: 0, right: 0, top: y + 18 * (1 - e), textAlign: 'center', opacity: e, fontFamily: mono ? MONO : DELA, fontWeight: mono ? 800 : 400, fontSize: size, lineHeight: 1, letterSpacing: ls, color: col }}>{txt}</div>; };
  return (
    <AbsoluteFill style={{ background: PAPER.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 42%, rgba(255,252,245,.7), rgba(214,200,176,.42) 100%)' }} />
      <AbsoluteFill style={{ transform: `translate(${hit.x}px,${hit.y}px)` }}>
        <AbsoluteFill style={{ opacity: 0.3 * easeOut((t - S) / 1.2), transform: `scale(${1.08 - 0.012 * (t - S)})`, WebkitMaskImage: 'radial-gradient(ellipse 62% 70% at 50% 48%, rgba(0,0,0,.12) 55%, black 100%)' }}><PullbackScene t={PT.end + 0.4 + s} grade={false} /></AbsoluteFill>
        <Motes t={t} n={34} strength={0.5} tint="22,19,15" />
        {t < S - 0.02 && <Big t={t} t0={TL.end} x={960} y={452} size={168} color={PAPER.ink}>YOUR CALL</Big>}
        {t >= S - 0.02 && <Canvas2D draw={(ctx) => splatter(ctx, 960, 232, 300, clamp((t - S) / 0.18), 'rgba(22,19,15,.82)', 12, 46)} />}
        {k.a > 0 && <Img src={staticFile('logo/yochi-seal-paper.svg')} style={{ position: 'absolute', left: 960 - 145, top: 88, width: 290, height: 290, opacity: k.a, transform: `scale(${k.s}) rotate(${k.r - 6}deg)` }} />}
        {t >= S && <Big t={t} t0={S + 0.02} x={960} y={420} size={196} color={PAPER.ink}>YOCHI</Big>}
        {line(S + d[0], 652, 66, PAPER.ink, 'Call it right. Take the pool.')}
        {line(S + d[1], 768, 76, '#b3301e', 'yochigg.xyz', true, '0.08em')}
        {line(S + d[2], 898, 34, PAPER.ink, 'DUELS · FREE FOR ALL · BATTLE ROYALE', true, '0.14em')}
        {line(S + d[2], 978, 28, '#5d5548', '18+ · REAL-MONEY GAMEPLAY · PLAY RESPONSIBLY', true, '0.12em')}
      </AbsoluteFill>
      {s < 0.05 && <AbsoluteFill style={{ background: '#fff' }} />}
    </AbsoluteFill>
  );
};

export const OneCandle: React.FC<{ audio?: boolean }> = ({ audio }) => {
  useFonts();
  const c = (b: number) => TL.close + b * B, ft = useCurrentFrame() / FPS;
  const own = ft >= c(4) && ft < TL.roster && !(ft >= c(12) && ft < c(17));   // these shots carry their own grade
  return (
    <FmtCtx.Provider value="16:9">
      <AbsoluteFill style={{ background: '#0f0d0b' }}>
        <Cut a={0} b={TL.D0}><Cold /></Cut>
        <Cut a={TL.D0} b={TL.pull}><Duel /></Cut>
        <Cut a={TL.pull} b={TL.night}><Pull /></Cut>
        <Cut a={TL.night} b={TL.players}><NightFalls /></Cut>
        {CASTING.map((_, i) => <Cut key={i} a={TL.players + i * 2 * B} b={i === 5 ? TL.lucky : TL.players + (i + 1) * 2 * B}><Player i={i} /></Cut>)}
        <Cut a={TL.lucky} b={TL.lock}><Lucky /></Cut>
        <Cut a={TL.lock} b={TL.open}><Lock /></Cut>
        <Cut a={TL.open} b={TL.open + 8 * B}><Opens /></Cut>
        {REACT.map((_, i) => <Cut key={i} a={TL.open + (8 + i) * B} b={i === 3 ? TL.turn : TL.open + (9 + i) * B}><Dread i={i} /></Cut>)}
        <Cut a={TL.turn} b={TL.close}><Turn /></Cut>
        <Cut a={TL.turn + 8 * B} b={TL.turn + 10.5 * B}><Eyes /></Cut>
        <Cut a={TL.close} b={c(4)}><Close /></Cut>
        <Cut a={c(4)} b={c(8)}><WinHR /></Cut>
        <Cut a={c(8)} b={c(12)}><WinUN /></Cut>
        <Cut a={c(12)} b={c(17)}><WinLucky /></Cut>
        <Cut a={c(17)} b={c(21)}><LoseLL /></Cut>
        <Cut a={c(21)} b={TL.roster}><LoseCB /></Cut>
        <Cut a={TL.roster} b={TL.end}><Roster /></Cut>
        <Cut a={TL.end} b={TL.dur}><End /></Cut>
        {!own && <Grade W={1920} H={1080} vignette={0.2} grain={0.05} />}
        {audio && <Audio src={staticFile('audio/mix.wav')} />}
      </AbsoluteFill>
    </FmtCtx.Provider>
  );
};
