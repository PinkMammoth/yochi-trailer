// THE GORGE AT NIGHT. The approved arena's own depth planes, relit by the round's candle (tools/bake_night.py): each plane
// has an ink-night bake and a green-lit and crimson-lit bake, crossfaded by the candle's state, so the light falls on
// the world's paint. The candle is a standard OHLC candle, flat colour, square edges: only its size is extraordinary.
// Every player is a lantern on the terraces: UP on the left cliff, DOWN on the right.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Canvas2D } from '../../../flagship-v2/film/remotion/src/lib/frame';
import { clamp, easeOut, mulberry } from '../../../flagship-v2/film/remotion/src/lib/motion';
import LIGHTS from './lights.json';
import type { Px } from './tl';

const BASE = 0.96, OX = 1000, OY = 562.5;
export interface Cam { x: number; y: number; z: number; f?: number; px?: number; py?: number; r?: number }
export const HOME: Cam = { x: OX, y: OY, z: 1 };
const DEPTH = { sky: 40, mountains: 16, valley: 6.5, candle: 5, cliffR: 3.1, cliffL: 2.9, platform: 1, fgL: 0.78, fgR: 0.82 };
type Lyr = keyof typeof DEPTH;
export const CX = 915, OPEN = 470, UNIT = 300;
export const proj = (c: Cam, L: number) => {
  const s = (L / (L - (c.f ?? 0))) * BASE, z = c.z;
  return { k: z * s, x: (x: number) => 960 + z * ((x - OX) * s - (c.x - OX) * BASE - ((c.px ?? 0) * BASE) / L), y: (y: number) => 540 + z * ((y - OY) * s - (c.y - OY) * BASE - ((c.py ?? 0) * BASE) / L) };
};
export const candleX = (c: Cam) => proj(c, DEPTH.candle).x(CX);
const G = [61, 220, 132], R = [255, 77, 109];

const Plane: React.FC<{ n: Exclude<Lyr, 'candle'>; c: Cam; g: number; r: number; dim: number; split?: boolean }> = ({ n, c, g, r, dim, split }) => {
  const q = proj(c, DEPTH[n]);
  const st: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 2000, height: 1125, transformOrigin: '0 0', transform: `matrix(${q.k},0,0,${q.k},${q.x(0)},${q.y(0)})` };
  // lantern light has no candle to come from: it falls off across the frame from its own side, the same on every plane
  const side = (a: string): React.CSSProperties => (split ? { WebkitMaskImage: `linear-gradient(${a}, black 8%, rgba(0,0,0,.5) 26%, transparent 46%)` } : {});
  const blur = n === 'fgL' || n === 'fgR' ? 1.2 * (c.z - 1) + (c.f ?? 0) * 8 : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, filter: [dim !== 1 ? `brightness(${dim})` : '', blur > 0.4 ? `blur(${blur}px)` : ''].join(' ') || undefined }}>
      <Img src={staticFile(`night/${n}-N.webp`)} style={st} />
      {g > 0.004 && <div style={{ position: 'absolute', inset: 0, ...side('90deg') }}><Img src={staticFile(`night/${n}-G.webp`)} style={{ ...st, opacity: g }} /></div>}
      {r > 0.004 && <div style={{ position: 'absolute', inset: 0, ...side('270deg') }}><Img src={staticFile(`night/${n}-R.webp`)} style={{ ...st, opacity: r }} /></div>}
    </div>
  );
};
const Fog: React.FC<{ t: number; c: Cam; L: number; y: number; h: number; v: number; a: number; tex: 'A' | 'B'; g: number; r: number }> = ({ t, c, L, y, h, v, a, tex, g, r }) => {
  const q = proj(c, L); const w = h * 2 * q.k, col = [0, 1, 2].map((i) => Math.round(58 - i * 6 + (G[i] * 0.72 - 40) * g + (R[i] * 0.72 - 40) * r));
  const off = q.x(0) + t * v * q.k; const url = `url(${staticFile(`night/fog${tex}.webp`)})`;
  return <div style={{ position: 'absolute', left: 0, width: 1920, top: q.y(y), height: h * q.k, opacity: a, background: `rgb(${col.map((k) => clamp(k, 0, 255)).join(',')})`, WebkitMaskImage: url, WebkitMaskSize: `${w}px 100%`, WebkitMaskPosition: `${((off % w) + w) % w}px 0`, WebkitMaskRepeat: 'repeat-x' }} />;
};

const sprites: Record<string, HTMLCanvasElement> = {};
const glow = (col: string) => (sprites[col] ??= (() => {
  const s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d')!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.16, `rgba(${col},.85)`); g.addColorStop(0.3, `rgba(${col},.25)`); g.addColorStop(1, `rgba(${col},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return s;
})());

export interface World {
  t: number; cam: Cam; px?: Px | null; light?: number;       // light: how hard the candle lights the gorge (0..1)
  on?: [number, number];                                     // how much of each cliff has lit its lanterns (UP, DOWN)
  picked?: number;                                           // 0 lantern cream .. 1 the side's colour
  out?: number;                                              // the DOWN side goes out, 0..1
  her?: boolean; shake?: { x: number; y: number; r: number }; rise?: number; dim?: number; children?: React.ReactNode; line?: number; w?: number;
}
export const Gorge: React.FC<World> = ({ t, cam: c, px = null, light = 1, on = [1, 1], picked = 1, out = 0, her = true, shake, rise = 0, dim = 1, children, line = 0, w = 150 }) => {
  const up = px ? px.p >= 0 : true;
  const lv = px ? light * clamp(0.5 + 0.5 * Math.abs(px.p)) * (0.96 + 0.04 * Math.sin(t * 31) * Math.sin(t * 17.3)) : 0;
  const g = up ? lv : 0, r = up ? 0 : lv, col = up ? G : R, rgb = col.join(',');
  const q = proj(c, DEPTH.candle), Y = (p: number) => q.y(OPEN - p * UNIT);
  const x0 = q.x(CX), bw = w * q.k;
  const lamp = 0.75 * picked;   // before the candle opens, each side's own lanterns light its cliff
  const plane = (n: Exclude<Lyr, 'candle'>) => <Plane n={n} c={c} g={px ? g : lamp * on[0]} r={px ? r : lamp * on[1]} dim={dim} split={!px} />;
  const f = proj(c, 1), HK = 179.43 / 1365, hx = f.x(915), hy = f.y(906), hk = f.k * HK * 1.12;
  return (
    <AbsoluteFill style={{ background: '#0c0a08', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${shake?.x ?? 0}px,${shake?.y ?? 0}px) rotate(${(c.r ?? 0) + (shake?.r ?? 0)}deg) scale(${shake ? 1.012 : 1})` }}>
        {plane('sky')}{plane('mountains')}{plane('valley')}
        <Fog t={t} c={c} L={8} y={330} h={420} v={14} a={0.42} tex="A" g={g} r={r} />
        {px && (
          <>
            {/* the light it throws on the air */}
            <div style={{ position: 'absolute', left: x0 - 760 * q.k, width: 1520 * q.k, top: Math.min(Y(px.p), Y(0)) - 420 * q.k, height: Math.abs(Y(px.p) - Y(0)) + 840 * q.k, mixBlendMode: 'screen', opacity: 0.55 * lv, background: `radial-gradient(closest-side, rgba(${rgb},.75), rgba(${rgb},.22) 45%, rgba(${rgb},0))` }} />
            <div style={{ position: 'absolute', left: x0 - 7 * q.k, width: 14 * q.k, top: Y(px.hi), height: Y(px.lo) - Y(px.hi), background: `rgb(${rgb})` }} />
            <div style={{ position: 'absolute', left: x0 - bw / 2, width: bw, top: Math.min(Y(px.p), Y(0)), height: Math.max(6 * q.k, Math.abs(Y(px.p) - Y(0))), background: `rgb(${rgb})` }} />
          </>
        )}
        {line > 0 && <div style={{ position: 'absolute', left: x0 - 520 * q.k * line, width: 1040 * q.k * line, top: Y(0) - 1.5, height: 3, background: 'repeating-linear-gradient(90deg, rgba(239,231,216,.8) 0 14px, transparent 14px 26px)' }} />}
        <Fog t={t} c={c} L={4.6} y={560} h={330} v={-20} a={0.8} tex="B" g={g} r={r} />
        {plane('cliffR')}{plane('cliffL')}
        <Canvas2D draw={(ctx) => {
          ctx.globalCompositeOperation = 'lighter';
          for (const l of LIGHTS as { s: string; x: number; y: number; r: number; o: number; p: number }[]) {
            const U = l.s === 'L', lit = clamp(((U ? on[0] : on[1]) * 1.12 - l.o) * 9); if (lit <= 0) continue;
            const dead = U ? 0 : clamp((out * 1.15 - (l.x - 1380) / 620) * 6); if (dead >= 1) continue;
            const m = proj(c, U ? DEPTH.cliffL : DEPTH.cliffR), pop = 1 + 1.6 * clamp(1 - Math.abs(lit - 0.6) * 2.4);
            const s = (15 + 9 * (1 - picked)) * l.r * m.k * pop, a = lit * (1 - dead) * (0.82 + 0.18 * Math.sin(t * (2 + l.r * 2) + l.p)) * (dim < 1 ? 0.4 + 0.6 * dim : 1);
            const X = m.x(l.x), YY = m.y(l.y);
            ctx.globalAlpha = a * (1 - picked); if (picked < 1) ctx.drawImage(glow('255,214,150'), X - s / 2, YY - s / 2, s, s);
            ctx.globalAlpha = a * picked; if (picked > 0) ctx.drawImage(glow(U ? '90,240,155' : '255,96,124'), X - s / 2, YY - s / 2, s, s);
          }
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        }} />
        <Fog t={t} c={c} L={2} y={600} h={300} v={34} a={0.5} tex="A" g={g * 0.8} r={r * 0.8} />
        {plane('platform')}
        {her && (
          <>
            {/* the shadow the candle throws from her toward the lens, then her (graded down with the night, no colour cast) */}
            {px && <Img src={staticFile('night/her-shadow.webp')} style={{ position: 'absolute', left: hx - 557 * hk, top: hy - 1365 * hk, width: 1086 * hk, height: 1448 * hk, transformOrigin: `${557 * hk}px ${1365 * hk}px`, transform: `scaleY(-1.35) scaleX(1.12)`, opacity: 0.75 * lv, filter: `blur(${1.6 * c.z}px)`, WebkitMaskImage: 'linear-gradient(0deg, black 6%, transparent 85%)' }} />}
            <Img src={staticFile('pullback/figure.png')} style={{ position: 'absolute', left: hx - 557 * hk, top: hy - 1365 * hk, width: 1086 * hk, height: 1448 * hk, filter: `brightness(${0.5 * Math.min(1.35, dim)}) contrast(1.12) saturate(.95)` }} />
          </>
        )}
        {plane('fgL')}{plane('fgR')}
        {/* ash and sparks: they rise when the candle climbs and fall when it drops */}
        <Canvas2D draw={(ctx) => {
          const rn = mulberry(42);
          for (let i = 0; i < 120; i++) {
            const d = 0.5 + rn() * 1.7, x = rn() * 2100 - 90, y = rn() * 1200, ph = rn() * 6.28, sz = (0.8 + Math.pow(rn(), 3) * 3.6) * d, hot = rn() < 0.55;
            const yy = ((((y - (rise + t * 14) * d) % 1200) + 1200) % 1200) - 60, xx = x + Math.sin(t * 0.9 + ph) * 26 * d;
            ctx.globalAlpha = (hot ? 0.75 * lv : 0.35) * (d > 1.6 ? 0.45 : 1); ctx.fillStyle = hot ? `rgb(${rgb})` : '#8f8676';
            ctx.beginPath(); ctx.ellipse(xx, yy, sz * 0.8, sz * (1 + Math.min(3, Math.abs(rise) / 900)), 0, 0, 6.3); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 46%, rgba(8,6,5,0) 48%, rgba(8,6,5,.62) 100%)' }} />
      {/* type sits above the vignette, so its colour is even from edge to edge, and shakes with the world */}
      <AbsoluteFill style={{ transform: `translate(${shake?.x ?? 0}px,${shake?.y ?? 0}px)` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
/** a jagged ink circle growing out of a point: the night breaking over the day */
export const burst = (x: number, y: number, rad: number, seed = 3, n = 120, k = 0.12) => {
  const rn = mulberry(seed); const a: string[] = [];
  for (let i = 0; i < n; i++) { const th = (i / n) * Math.PI * 2, R0 = Math.max(0, rad * (1 + (rn() - 0.35) * k + 0.05 * Math.sin(th * 7 + seed))); a.push(`${(x + Math.cos(th) * R0).toFixed(1)}px ${(y + Math.sin(th) * R0 * 0.92).toFixed(1)}px`); }
  return `polygon(${a.join(',')})`;
};
export { easeOut };
