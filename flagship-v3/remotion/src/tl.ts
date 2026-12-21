import timing from './timing.json';
export const FPS = 60;
export const TL = timing as typeof timing & { price: number[] };
export const B = TL.beat, BAR = TL.bar;
export const fr = (s: number) => Math.round(s * FPS);
const P = TL.price, HI: number[] = [], LO: number[] = [];
P.forEach((p, i) => { HI[i] = Math.max(p, HI[i - 1] ?? 0); LO[i] = Math.min(p, LO[i - 1] ?? 0); });
export interface Px { p: number; hi: number; lo: number }
/** the round's candle at film time t: 0 is the open, +-1 about a third of the frame. After the close it erupts. */
export function candleAt(t: number): Px {
  if (t >= TL.close) { const s = t - TL.close, p = -0.06 + 1.62 * (1 - Math.pow(1 - Math.min(1, s / 0.16), 4)) + 0.05 * Math.min(1, s / 1.4); return { p, hi: Math.max(p + 0.0, HI[P.length - 1]), lo: LO[P.length - 1] }; }
  const x = Math.max(0, (t - TL.open) * FPS), i = Math.min(P.length - 1, Math.floor(x)), j = Math.min(P.length - 1, i + 1), f = x - i;
  return { p: P[i] + (P[j] - P[i]) * f, hi: HI[i], lo: LO[i] };
}
