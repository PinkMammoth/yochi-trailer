// What you earn: the tenth win, the character it unlocks, more characters and how you earn them, all 28, then the rankings.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { PAPER } from '../../../flagship-v2/film/remotion/src/lib/brand';
import { splatter } from '../../../flagship-v2/film/remotion/src/lib/brush';
import { Canvas2D } from '../../../flagship-v2/film/remotion/src/lib/frame';
import { Motes } from '../../../flagship-v2/film/remotion/src/lib/Motes';
import { Big, clamp, CREAM, DELA, easeInOut, easeOut, Face, INK, lerp, MONO, shakeAt, slamK, StampSeal, SUMI, YUJI } from '../../../flagship-v3/remotion/src/Pieces';
import { B, FPS, fr, TL } from './tl';
import FACES from '../../../flagship-v3/remotion/src/faces.json';
(FACES as Record<string, number[]>)['grudge-settled'] = [980, 610];   // the one card v3 didn't use
const RED = PAPER.red;
const loc = () => useCurrentFrame() / FPS;

/** nine wins on the page. The tenth lands */
export const Tenth: React.FC = () => {
  const t = loc(), S = 2 * B, done = t >= S, sh = shakeAt(t, [{ t: S, px: 14, dur: 0.45 }]);
  const w = 150, gap = 22, x0 = (1920 - (10 * w + 9 * gap)) / 2;
  return (
    <AbsoluteFill style={{ background: PAPER.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 46%, rgba(255,252,245,.7), rgba(214,200,176,.4) 100%)' }} />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(${1 + 0.025 * easeInOut(t / (4 * B))})` }}>
        <Big t={t} t0={0} from={1.15} x={960} y={150} size={120} color={PAPER.ink}>DUELS WON</Big>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontFamily: DELA, fontSize: 250, lineHeight: 1, color: done ? RED : PAPER.ink, transform: `scale(${slamK(t, done ? S : 0, 1.3).s})` }}>{done ? 10 : 9}</div>
        {done && <Canvas2D draw={(ctx) => splatter(ctx, x0 + 9 * (w + gap) + w / 2, 475, 210, clamp((t - S) / 0.16), 'rgba(22,19,15,.85)', 12, 34)} />}
        {Array.from({ length: 10 }, (_, i) => { const x = x0 + i * (w + gap), e = easeOut((t - i * 0.028) / 0.12);
          return i < 9
            ? <div key={i} style={{ position: 'absolute', left: x, top: 400, width: w, height: w, borderRadius: 20, background: PAPER.ink, opacity: e, transform: `scale(${1.25 - 0.25 * e}) rotate(${[-3, 2, -1, 4, -2, 1, -4, 3, -1][i]}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `inset 0 0 0 6px ${PAPER.bg}` }}><div style={{ fontFamily: YUJI, fontSize: 98, lineHeight: 1, color: PAPER.bg, marginTop: -6 }}>勝</div></div>
            : <div key={i} style={{ position: 'absolute', left: x, top: 400, width: w - 10, height: w - 10, borderRadius: 20, border: `5px dashed ${PAPER.ink}`, opacity: done ? 0 : 0.5 * e }} />; })}
        <StampSeal t={t} t0={S - 0.07} glyph="勝" x={x0 + 9 * (w + gap) + w / 2} y={475} size={186} fill={RED} ink={PAPER.onRed} rest={-7} />
      </AbsoluteFill>
      <Motes t={t} n={26} strength={0.5} tint="22,19,15" />
    </AbsoluteFill>
  );
};

/** the painting on one side, who they are and how you earn them on the other */
const Plate: React.FC<{ t: number; flip?: boolean; dark?: boolean; children: React.ReactNode; w?: number }> = ({ t, flip, dark, children, w = 860 }) => {
  const e = easeOut(t / 0.14);
  return <div style={{ position: 'absolute', [flip ? 'left' : 'right']: -20, top: -20, bottom: -20, width: w + 20, background: dark ? INK : PAPER.bg, transform: `translateX(${(flip ? -1 : 1) * 300 * (1 - e)}px)`, clipPath: flip ? 'polygon(0 0,100% 0,91% 100%,0 100%)' : 'polygon(9% 0,100% 0,100% 100%,0 100%)' }}>{children}</div>;
};
export const Hero: React.FC = () => {
  const t = loc(), sh = shakeAt(t, [{ t: 0, px: 12, dur: 0.4 }]), z = lerp(1.0, 1.05, easeOut(t / 1.4)) + 0.18 * (1 - easeOut(t / 0.3));
  const L = 1150, k = slamK(t, 0.03, 1.2), k2 = slamK(t, B, 1.25);
  return (
    <AbsoluteFill style={{ background: PAPER.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(1.012)` }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1240, height: 1080, overflow: 'hidden' }}><Face id="duel-master" w={1240} h={1080} z={0.98 * z} fx={0.48} fy={0.41} /></div>
        <Plate t={t} w={840}><></></Plate>
        <div style={{ position: 'absolute', left: L + 24, top: 118, display: 'flex', alignItems: 'center', gap: 34, opacity: clamp(t / 0.08) }}>
          <Img src={staticFile('ach/duel_win_10.webp')} style={{ width: 210, height: 210, transform: `scale(${k.s})` }} />
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 48, lineHeight: 1.2, letterSpacing: '0.08em', color: RED }}>CHARACTER<br />UNLOCKED</div>
        </div>
        <div style={{ position: 'absolute', left: L, top: 440, fontFamily: DELA, fontSize: 122, lineHeight: 1.06, color: PAPER.ink, transform: `scale(${k.s})`, transformOrigin: 'left center' }}>DUEL<br />MASTER</div>
        {k2.a > 0 && <div style={{ position: 'absolute', left: L + 4, top: 770, padding: '20px 34px 16px', background: PAPER.ink, fontFamily: DELA, fontSize: 72, lineHeight: 1, color: PAPER.bg, whiteSpace: 'nowrap', transform: `scale(${k2.s})`, transformOrigin: 'left center' }}>Win 10 duels</div>}
      </AbsoluteFill>
      <Motes t={t} n={26} strength={0.5} tint="22,19,15" />
    </AbsoluteFill>
  );
};
const RUN: [string, string[], string[], number, number][] = [   // the kit's own unlock lines
  ['cold-blooded-v2', ['COLD', 'BLOODED'], ['Win 10 in a row'], 1.28, 0.46],
  ['took-the-pool', ['TOOK THE', 'POOL'], ['Win 250 USDC', 'in one round'], 1.22, 0.42],
  ['deadeye', ['DEADEYE'], ['60% win rate', 'over 100 rounds'], 1.3, 0.42],
  ['whale', ['WHALE'], ['Reach level 5'], 1.24, 0.46]];
export const RUN_N = RUN.length;
export const Earned: React.FC<{ i: number }> = ({ i }) => {
  const t = loc(), [id, name, how, z, fy] = RUN[i], flip = i % 2 === 0, dark = i % 2 === 1, W = 1140, sh = shakeAt(t, [{ t: 0, px: 9, dur: 0.25 }]);
  const col = dark ? CREAM : PAPER.ink, k = slamK(t, 0.02, 1.2, 0.12), e = easeOut((t - 0.1) / 0.14), size = name.length > 1 ? 102 : 106, h = name.length * size * 1.08;
  const top = 540 - (h + 60 + how.length * 84) / 2;
  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(1.012)` }}>
        <div style={{ position: 'absolute', left: flip ? 1920 - W : 0, top: 0, width: W, height: 1080, overflow: 'hidden' }}><Face id={id} w={W} h={1080} z={z * (1.1 - 0.1 * easeOut(t / 0.3) + 0.035 * t)} fx={flip ? 0.54 : 0.44} fy={fy} dx={(flip ? 50 : -50) * (1 - easeOut(t / 0.35))} /></div>
        <Plate t={t} flip={flip} dark={dark} w={900}><></></Plate>
        <div style={{ position: 'absolute', left: flip ? 96 : 1150, top }}>
          <div style={{ fontFamily: DELA, fontSize: size, lineHeight: 1.08, color: col, whiteSpace: 'nowrap', transform: `scale(${k.s})`, transformOrigin: 'left center' }}>{name.map((n) => <div key={n}>{n}</div>)}</div>
          <div style={{ marginTop: 34, borderTop: `6px solid ${RED}`, width: 130 * e }} />
          <div style={{ marginTop: 26, opacity: e, fontFamily: DELA, fontSize: 62, lineHeight: 1.28, color: col, whiteSpace: 'nowrap' }}>{how.map((n) => <div key={n}>{n}</div>)}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const FREE = ['starter-fomo-v2', 'starter-night-shift', 'starter-perma-bull-v2', 'starter-doomer', 'starter-strategist-v3', 'starter-contrarian', 'starter-degenerate', 'starter-bagholder-v2', 'starter-lucky-fool', 'starter-paper-hands'];
const WALL = ['ronin', 'starter-fomo-v2', 'cold-blooded-v2', 'bloodsport', 'starter-perma-bull-v2', 'whale', 'final-three', 'starter-doomer', 'took-the-pool', 'high-roller-v2', 'starter-lucky-fool', 'untouchable', 'starter-strategist-v3', 'deadeye',
  'insider-v2', 'starter-degenerate', 'last-legend', 'duel-master', 'in-the-green', 'starter-contrarian', 'hundred-trials', 'bughunter', 'rampage', 'starter-paper-hands', 'grudge-settled', 'starter-night-shift', 'lab-rat', 'starter-bagholder-v2'];
export const Wall: React.FC = () => {
  const t = loc(), S = 2 * B, w = 1920 / 7, h = 210, z = lerp(1.1, 1, easeOut(t / 1.0)), dim = easeOut((t - S) / 0.2), band = 1080 - 4 * h;
  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 4 * h, overflow: 'hidden' }}><AbsoluteFill style={{ width: 1920, height: 4 * h, transform: `scale(${z})`, transformOrigin: '50% 40%' }}>
        {WALL.map((id, i) => { const c = i % 7, r = Math.floor(i / 7), e = easeOut((t + 0.09 - 0.022 * (Math.abs(c - 3) + 1.4 * Math.abs(r - 1)) * 2) / 0.13), free = FREE.includes(id);
          return <div key={id} style={{ position: 'absolute', left: c * w + 2, top: r * h + 2, width: w - 4, height: h - 4, overflow: 'hidden', opacity: e, transform: `scale(${1.3 - 0.3 * e})`, filter: free && dim > 0 ? `brightness(${1 - 0.74 * dim}) saturate(${1 - 0.5 * dim})` : undefined }}><Face id={id} w={w - 4} h={h - 4} z={0.36} fy={0.5} fx={id === 'grudge-settled' ? 0.3 : 0.5} /></div>; })}
      </AbsoluteFill></div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: band, background: PAPER.bg }} />
      {t < S ? <Big t={t} t0={0} from={1.12} x={960} y={904} size={112} color={PAPER.ink}>28 CHARACTERS</Big> : <Big t={t} t0={S} from={1.12} x={960} y={904} size={112} color={PAPER.ink}>18 YOU HAVE TO EARN</Big>}
    </AbsoluteFill>
  );
};

// the ladder, redrawn from the app's Rankings page at a size you can read. Handles and scores are fictional
const ROWS: { h: string; id: string; s: number }[] = [{ h: 'brick', id: 'rampage', s: 2480 }, { h: 'oldguard', id: 'last-legend', s: 2310 }, { h: 'ghost', id: 'untouchable', s: 2140 }];
const LOW = { h: 'high_roll', id: 'high-roller-v2', s: 1780 };
const CLIMB = [2 * B, 3 * B, 4 * B], SCORE = [1960, 2215, 2390, 2560];
export const Rankings: React.FC<{ t: number }> = ({ t }) => {
  const n = CLIMB.filter((c) => t >= c).length, H = 158, y0 = 244, last = n ? CLIMB[n - 1] : -9;
  const pos = 3 - CLIMB.reduce((a, c) => a + easeOut((t - c) / 0.13), 0);          // my row, 0 = first
  const score = n ? lerp(SCORE[n - 1], SCORE[n], easeOut((t - last) / 0.22)) : SCORE[0];
  const sh = shakeAt(t, [{ t: CLIMB[0], px: 5, dur: 0.2 }, { t: CLIMB[1], px: 7, dur: 0.2 }, { t: CLIMB[2], px: 14, dur: 0.4 }]), top = t >= CLIMB[2];
  const Row = (p: { y: number; rank: number; h: string; id: string; s: number; me?: boolean; i: number }) => {
    const e = easeOut((t - 0.05 * p.i) / 0.16), fg = p.me ? PAPER.bg : PAPER.ink, one = p.me && top, hop = p.me && t - last < 0.3 ? 1 + 0.035 * Math.exp(-(t - last) * 12) : 1;
    return (
      <div style={{ position: 'absolute', left: 96, width: 1728, top: y0 + p.y * H, height: H - 14, opacity: e, transform: `translateX(${220 * (1 - e)}px) scale(${hop})`, background: p.me ? INK : '#fbf6ea', boxShadow: p.me ? `12px 12px 0 ${RED}` : `inset 0 0 0 4px ${PAPER.ink}`, zIndex: p.me ? 5 : 1 }}>
        <div style={{ position: 'absolute', left: 24, top: 0, width: 130, textAlign: 'center', fontFamily: DELA, fontSize: 84, lineHeight: `${H - 14}px`, color: fg, opacity: one ? 0 : 1 }}>{p.rank}</div>
        <div style={{ position: 'absolute', left: 178, top: 8, width: 190, height: H - 30, overflow: 'hidden' }}><Face id={p.id} w={190} h={H - 30} z={0.34} fy={0.5} /></div>
        <div style={{ position: 'absolute', left: 410, top: 0, fontFamily: DELA, fontSize: p.me ? 88 : 66, lineHeight: `${H - 14}px`, color: fg }}>{p.h}</div>
        <div style={{ position: 'absolute', right: 40, top: 0, fontFamily: DELA, fontSize: 80, lineHeight: `${H - 14}px`, color: fg }}>{Math.round(p.s).toLocaleString('en-US')}<span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, marginLeft: 20 }}>PTS</span></div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ background: PAPER.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 46%, rgba(255,252,245,.7), rgba(214,200,176,.4) 100%)' }} />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(${1 + 0.02 * easeInOut(t / (8 * B))})` }}>
        <Big t={t} t0={0} from={1.15} x={96} y={78} size={118} color={PAPER.ink} anchor="l">RANKINGS</Big>
        <div style={{ position: 'absolute', right: 96, top: 122, fontFamily: MONO, fontWeight: 800, fontSize: 46, lineHeight: 1, letterSpacing: '0.05em', color: PAPER.ink, opacity: clamp(t / 0.1) }}>SCORE FROM EVERY MODE</div>
        {ROWS.map((r, i) => { const pushed = easeOut((t - CLIMB[2 - i]) / 0.13); return <Row key={r.h} {...r} i={i} y={i + pushed} rank={i + 1 + (pushed > 0.5 ? 1 : 0)} />; })}
        <Row {...LOW} i={4} y={4} rank={5} />
        <Row me i={3} y={pos} rank={4 - n} h="YOU" id="duel-master" s={score} />
        <div style={{ position: 'absolute', inset: 0, zIndex: 9 }}><StampSeal t={t} t0={CLIMB[2] - 0.02} glyph="勝" x={186} y={y0 + (H - 14) / 2} size={150} fill={RED} ink={PAPER.onRed} rest={-9} /></div>
      </AbsoluteFill>
      <Motes t={t} n={22} strength={0.45} tint="22,19,15" />
    </AbsoluteFill>
  );
};
export { SUMI };
