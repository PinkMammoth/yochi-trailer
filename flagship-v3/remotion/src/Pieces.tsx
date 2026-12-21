// Type, the candle-panels, and the painted-cast cards. The one graphic device of the film: picks, payouts and losses are
// candle bodies. UP rises from the floor, DOWN drops from the top, a loss is grey.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { DELA, MONO, SUMI, YUJI } from '../../../flagship-v2/film/remotion/src/lib/brand';
import { StampSeal } from '../../../flagship-v2/film/remotion/src/lib/manga';
import { clamp, easeInOut, easeOut, lerp, shakeAt, slamK } from '../../../flagship-v2/film/remotion/src/lib/motion';
import FACES from './faces.json';
export { DELA, MONO, SUMI, YUJI, StampSeal, clamp, easeInOut, easeOut, lerp, shakeAt, slamK };
export const UP = '#3ddc84', DOWN = '#ff4d6d', INK = '#140f0c', OUT = '#8f8676', CREAM = '#efe7d8';

export const Big: React.FC<{ t: number; t0: number; t1?: number; x: number; y: number; size: number; color?: string; anchor?: 'l' | 'c' | 'r'; from?: number; mono?: boolean; ls?: string; sh?: string; children: React.ReactNode }> = ({ t, t0, t1 = 1e9, x, y, size, color = CREAM, anchor = 'c', from = 1.4, mono, ls, sh, children }) => {
  const k = slamK(t, t0, from); if (!k.a || t >= t1 + 0.12) return null; const o = 1 - clamp((t - t1) / 0.12);
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1, fontFamily: mono ? MONO : DELA, fontWeight: mono ? 800 : 400, fontSize: size, color, letterSpacing: ls ?? (mono ? '0.16em' : '0'), opacity: o, textShadow: sh,
    transform: `translateX(${anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0'}) scale(${k.s})`, transformOrigin: anchor === 'c' ? 'center' : anchor === 'l' ? 'left center' : 'right center' }}>{children}</div>;
};

/** a kit painting framed on a face: (fx, fy) of the frame sits on the face, `z` = screen px per card px. Never shows the card's frame. */
export const Face: React.FC<{ id: string; w: number; h: number; z: number; fx?: number; fy?: number; grey?: number; dx?: number; dy?: number }> = ({ id, w, h, z, fx = 0.5, fy = 0.45, grey = 0, dx = 0, dy = 0 }) => {
  const f = (FACES as Record<string, number[]>)[id]; const Z = Math.max(z, w / 1376, h / 1722);
  const X = Math.min(-80 * Z, Math.max(w - 1456 * Z, w * fx - f[0] * Z + dx)), Y = Math.min(-250 * Z, Math.max(h - 1972 * Z, h * fy - f[1] * Z + dy));
  return <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden' }}><Img src={staticFile(`cards/${id}.webp`)} style={{ position: 'absolute', left: 0, top: 0, width: 1536, height: 2048, transformOrigin: '0 0', transform: `translate(${X}px,${Y}px) scale(${Z})`, filter: grey ? `grayscale(${grey}) brightness(${1 - 0.12 * grey})` : undefined }} /></div>;
};

const Tri: React.FC<{ up: boolean; s: number; c: string }> = ({ up, s, c }) => <svg width={s} height={s * 0.86} viewBox="0 0 100 86" style={{ display: 'block' }}><polygon points={up ? '50,0 100,86 0,86' : '0,0 100,0 50,86'} fill={c} /></svg>;
export { Tri };

/** one player: the painting takes the frame, the pick arrives as a candle body, 決 stamps the lock */
export const Pick: React.FC<{ t: number; dur: number; id: string; handle: string; amt: string; up: boolean; flip?: boolean; z?: number; fy?: number }> = ({ t, dur, id, handle, amt, up, flip, z = 1.42, fy = 0.44 }) => {
  const PW = 640, W = 1920 - PW, e = easeOut(t / 0.15), k = 1.09 - 0.09 * easeOut(t / dur) + 0.02 * t, wk = up ? 1 : -1;
  const sh = shakeAt(t, [{ t: 0, px: 9, dur: 0.22 }, { t: 0.34, px: 6, dur: 0.25 }]), px = flip ? 0 : W;
  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) scale(1.012)` }}>
        <div style={{ position: 'absolute', left: flip ? PW : 0, top: 0, width: W, height: 1080, overflow: 'hidden' }}><Face id={id} w={W} h={1080} z={z * k} fy={fy} dx={(flip ? 60 : -60) * (1 - easeOut(t / 0.4))} /></div>
        <div style={{ position: 'absolute', left: px, top: 0, width: PW, height: 1080, background: up ? UP : DOWN, transform: `translateY(${wk * 1080 * (1 - e)}px)` }} />
        <div style={{ position: 'absolute', left: px, top: 0, width: PW, height: 1080, transform: `translateY(${wk * 260 * (1 - easeOut(t / 0.24))}px)`, opacity: clamp(t / 0.07), color: INK, textAlign: 'center' }}>
          <div style={{ position: 'absolute', left: PW / 2 - 105, top: up ? 188 : 640 }}><Tri up={up} s={210} c={INK} /></div>
          <div style={{ position: 'absolute', left: 0, width: PW, top: up ? 392 : 452, fontFamily: DELA, fontSize: up ? 214 : 142, lineHeight: 1 }}>{up ? 'UP' : 'DOWN'}</div>
          <div style={{ position: 'absolute', left: 0, width: PW, top: up ? 690 : 230, fontFamily: DELA, fontSize: 92, lineHeight: 1 }}>{amt}</div>
          <div style={{ position: 'absolute', left: 0, width: PW, top: up ? 800 : 340, fontFamily: MONO, fontWeight: 800, fontSize: 34, letterSpacing: '0.14em' }}>USDC</div>
          <div style={{ position: 'absolute', left: 0, width: PW, top: up ? 930 : 108, fontFamily: MONO, fontWeight: 800, fontSize: 42, letterSpacing: '0.04em' }}>{handle}</div>
        </div>
        <StampSeal t={t} t0={0.27} glyph="決" x={flip ? PW : W} y={up ? 905 : 175} size={170} fill={INK} ink={CREAM} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** the payout as a candle body in the corner: green rising, or grey dropping */
export const Pay: React.FC<{ t: number; t0: number; handle: string; amount: string; win: boolean; side?: 'l' | 'r'; w?: number; h?: number }> = ({ t, t0, handle, amount, win, side = 'r', w = 640, h = 270 }) => {
  if (t < t0) return null; const e = easeOut((t - t0) / 0.16), y = win ? h * (1 - e) : -h * (1 - e), col = win ? UP : OUT;
  return (
    <div style={{ position: 'absolute', [side === 'r' ? 'right' : 'left']: 96, [win ? 'bottom' : 'top']: 0, width: w, height: h, background: col, transform: `translateY(${y}px)`, color: INK, textAlign: 'center' } as React.CSSProperties}>
      <div style={{ position: 'absolute', left: w / 2 - 7, width: 14, [win ? 'top' : 'bottom']: -70, height: 72, background: col } as React.CSSProperties} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: win ? 34 : 66, fontFamily: MONO, fontWeight: 800, fontSize: 36, letterSpacing: '0.04em' }}>{handle}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: win ? 88 : 118, fontFamily: DELA, fontSize: 104, lineHeight: 1 }}>{amount}</div>
    </div>
  );
};
