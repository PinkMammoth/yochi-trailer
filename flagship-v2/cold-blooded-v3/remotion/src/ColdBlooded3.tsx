// COLD BLOODED v3: the mask rises as one rigid object. Three approved paintings on A's canvas: A (mask at the chest),
// B (mask at the chin; painted from A, registers to it at 0.85 px), C (mask over the face; registered at 1.3 px).
//
// The mask's own rigid transforms between paintings are measured (SIFT on the mask, tools/register.py):
//   A -> B: translation 110 px up, rotation +0.3 deg, scale 0.986      B -> C: 179 px up, -2.9 deg, 0.965
// Every moving layer (a painting's mask + hand + forearm + cuff, one piece) follows the interpolated similarity about
// the mask's centre, so the mask only ever translates, turns by at most 3 deg and scales smoothly: one physical object.
//
// method 'relay' (each painting's arm carries the stretch nearest its own pose):
//   A's arm travels A -> B; where it lands exactly on B's (1.5 px), B's arm takes over and travels B -> C, while C's
//   raised sleeve rises into the bottom of the frame behind it; on arrival the cut to C (the head settles into it).
// method 'single': B's arm carries the whole path, from A's pose (taking over on the first moving frame) to C's.
// One ease over the whole path by distance, so the speed is continuous through every hand-over.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Grade } from '../../../../yochi-2p5d/remotion/src/lib';
import { PAPER, MONO, useFonts } from '../../../film/remotion/src/lib/brand';
import { StampSeal } from '../../../film/remotion/src/lib/manga';
import { clamp, easeInOut } from '../../../film/remotion/src/lib/motion';
import { ArenaWorld, camAt, k01, Motes } from './common';
import paths from '../../assets/derived/layers/paths.json';
import { CBCut, FPS } from './timing';

const PW = 1086, PH = 1448;
const K0 = 1080 / PH, OX = 960 - (PW / 2) * K0;
const toStage = (c: [number, number, number]): [number, number, number] => [c[0] * K0 + OX, c[1] * K0, c[2]];

type M = number[][];   // 2x3
const sim = (Mx: M) => { const a = Mx[0][0], b = Mx[1][0]; return { s: Math.hypot(a, b), r: Math.atan2(b, a) }; };
const apply = (Mx: M, p: number[]) => [Mx[0][0] * p[0] + Mx[0][1] * p[1] + Mx[0][2], Mx[1][0] * p[0] + Mx[1][1] * p[1] + Mx[1][2]];
/** the similarity at fraction u of Mx, about pivot p: rotate and scale by u of the way, translate p by u of its move */
function partial(Mx: M, p: number[], u: number): M {
  const { s, r } = sim(Mx); const q = apply(Mx, p);
  const su = Math.pow(s, u), ru = r * u, c = su * Math.cos(ru), sn = su * Math.sin(ru);
  const tx = p[0] + u * (q[0] - p[0]), ty = p[1] + u * (q[1] - p[1]);
  return [[c, -sn, tx - (c * p[0] - sn * p[1])], [sn, c, ty - (sn * p[0] + c * p[1])]];
}
const mul = (X: M, Y: M): M => [[X[0][0] * Y[0][0] + X[0][1] * Y[1][0], X[0][0] * Y[0][1] + X[0][1] * Y[1][1], X[0][0] * Y[0][2] + X[0][1] * Y[1][2] + X[0][2]],
  [X[1][0] * Y[0][0] + X[1][1] * Y[1][0], X[1][0] * Y[0][1] + X[1][1] * Y[1][1], X[1][0] * Y[0][2] + X[1][1] * Y[1][2] + X[1][2]]];
const inv = (X: M): M => { const d = X[0][0] * X[1][1] - X[0][1] * X[1][0]; const a = X[1][1] / d, b = -X[0][1] / d, c = -X[1][0] / d, e = X[0][0] / d;
  return [[a, b, -(a * X[0][2] + b * X[1][2])], [c, e, -(c * X[0][2] + e * X[1][2])]]; };
const css = (X: M) => `matrix(${X[0][0]}, ${X[1][0]}, ${X[0][1]}, ${X[1][1]}, ${X[0][2]}, ${X[1][2]})`;
const I: M = [[1, 0, 0], [0, 1, 0]];

const AB = paths.AB.M as M, BC = paths.BC.M as M;
const pA = paths.pivots.A, pB = paths.pivots.B;
const L1 = Math.hypot(apply(AB, pA)[0] - pA[0], apply(AB, pA)[1] - pA[1]);
const L2 = Math.hypot(apply(BC, pB)[0] - pB[0], apply(BC, pB)[1] - pB[1]);

/** where the mask is at progress d (0..L1+L2): which arm layer, its transform, the sleeve offset, the mask centre and angle */
export function poseAt(d: number, method: CBCut['method']) {
  let layer: 'A' | 'B' | 'C', T: M, v = 0;
  if (d >= L1 + L2) { layer = 'C'; T = I; v = 1; }
  else if (d < L1) {
    const u = d / L1;
    if (method === 'relay' || d <= 0) { layer = 'A'; T = partial(AB, pA, u); }
    else { layer = 'B'; T = mul(partial(AB, pA, u), inv(AB)); }       // B's arm, carried from A's pose
  } else { v = (d - L1) / L2; layer = 'B'; T = partial(BC, pB, v); }
  // the mask centre and its angle in A's frame, for the diagnostic
  const home = layer === 'A' ? pA : layer === 'B' ? pB : apply(BC, pB);
  const c = apply(T, home);
  const ang = layer === 'C' ? sim(BC).r + sim(AB).r : layer === 'A' ? sim(T).r : sim(T).r + sim(AB).r;
  return { layer, T, v, centre: c, angle: (ang * 180) / Math.PI };
}

const Blur: React.FC<{ id: string; px: number }> = ({ id, px }) => (
  <svg width={0} height={0} style={{ position: 'absolute' }}><filter id={id} x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation={`0 ${px}`} /></filter></svg>
);
const Lyr: React.FC<{ src: string; T?: M; dy?: number; dx?: number; blur?: boolean }> = ({ src, T = I, dx = 0, dy = 0, blur }) => (
  <Img src={staticFile(`cp/${src}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: PW, height: PH, transformOrigin: '0 0',
    transform: `translate(${dx}px, ${dy}px) ${css(T)}`, filter: blur ? 'url(#cb3)' : undefined }} />
);

export const ColdBlooded3Shot: React.FC<{ cut: CBCut; type?: boolean; diag?: boolean; lockCam?: boolean }> = ({ cut, type = false, diag = false, lockCam = false }) => {
  useFonts();
  const f = useCurrentFrame(); const t = f / FPS;
  const cam = toStage(lockCam ? [688, 400, 1.6] : camAt(cut.cams, t));
  const Ltot = L1 + L2;
  const prog = (tt: number) => easeInOut((tt - cut.lift0) / (cut.lift1 - cut.lift0)) * Ltot;
  const d = t >= cut.settle ? Ltot : Math.min(prog(t), Ltot - 1e-6);
  const speed = Math.abs(prog(t + 1 / FPS) - prog(t));                 // painting px per frame
  const pose = poseAt(d, cut.method);
  const final = t >= cut.settle;
  // grade: the world first, then him; the wash after the stillness
  const gw = 0.12 + 0.4 * k01(t, cut.greyIn, cut.greyFull);
  const gf = 0.3 * k01(t, cut.greyIn + 0.3, cut.greyFull + 0.2) + 0.3 * k01(t, cut.hold1, cut.hold1 + 1.2);
  // breathing: present in the recognition, gone once the mask is on (acceptance is complete stillness)
  const still = k01(t, cut.lift1 - 0.4, cut.lift1);
  const breath = 0.0018 * (1 - still) * Math.sin((t / 3.6) * Math.PI * 2);
  const sink = k01(t, cut.settle, cut.settle + 0.9);
  const s = 1 + breath - 0.004 * sink;
  const figTf = `translate(${OX}px, 0px) scale(${K0}) translate(543px, ${PH}px) scale(${s}) translate(-543px, ${-PH}px)`;
  // motion blur sized like a 180-degree shutter: a box of half the frame's travel (stdDev ~ travel / 7)
  const blurPx = final ? (f === Math.round(cut.settle * FPS) ? 2 : 0) : speed / 7;
  const sleeveDY = (1 - pose.v) * 178, sleeveDX = (1 - pose.v) * 18;
  return (
    <AbsoluteFill style={{ background: '#d9cfbd', overflow: 'hidden' }}>
      <Blur id="cb3" px={Math.max(blurPx, 0.01)} />
      <ArenaWorld cam={cam} side="down" grey={gw} floor={false} blur={9}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: PW, height: PH, transformOrigin: '0 0', transform: figTf, filter: `grayscale(${gf}) brightness(${1 - 0.05 * gf})` }}>
          {final ? <Lyr src="C" blur={blurPx > 0.3} /> : d <= 0 ? <Lyr src="A" /> : (
            <>
              <Lyr src="plate" />
              {pose.layer === 'B' && <Lyr src="sleeve-C" dx={sleeveDX} dy={sleeveDY} />}
              <Lyr src={`arm-${pose.layer}`} T={pose.T} blur={blurPx > 0.15} />
            </>
          )}
        </div>
      </ArenaWorld>
      <Motes t={t} n={30} seed={9} wind={-20} life={0.4 * (1 - 0.7 * sink)} cam={cam} col="#3a352e" />
      <Grade W={1920} H={1080} vignette={0.3 + 0.1 * sink} grain={0.4} />
      {type && cut.seal !== undefined && (
        <>
          <div style={{ position: 'absolute', right: -60, top: -20, width: 860, height: 520, opacity: clamp((t - cut.seal) / 0.12),
            background: 'radial-gradient(closest-side, rgba(242,236,224,0.88), rgba(242,236,224,0.72) 60%, rgba(242,236,224,0) 100%)' }} />
          <StampSeal t={t} t0={cut.seal} glyph="敗" x={1690} y={150} size={140} fill={PAPER.out} ink={PAPER.bg} />
          <div style={{ position: 'absolute', right: 110, top: 240, textAlign: 'right', fontFamily: MONO, fontWeight: 800, fontSize: 68, color: PAPER.out, opacity: clamp((t - cut.seal - 0.1) / 0.15) }}>−80 USDC</div>
          <div style={{ position: 'absolute', right: 112, top: 330, fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: '0.2em', color: PAPER.out, opacity: clamp((t - cut.seal - 0.18) / 0.15) }}>FROST · PROVISIONAL</div>
        </>
      )}
      {diag && <div style={{ position: 'absolute', left: 16, bottom: 12, fontFamily: 'monospace', fontSize: 22, color: '#fff', background: 'rgba(0,0,0,.6)', padding: '3px 8px' }}>
        {cut.method} · t {t.toFixed(3)} f {f} · layer {final ? 'C (final)' : pose.layer} · centre ({pose.centre[0].toFixed(0)}, {pose.centre[1].toFixed(0)}) · angle {pose.angle.toFixed(2)}° · speed {speed.toFixed(1)} px/f</div>}
    </AbsoluteFill>
  );
};
