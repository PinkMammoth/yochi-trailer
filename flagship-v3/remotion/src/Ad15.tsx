// ONE CANDLE, 15 seconds: eleven bars, one question, one candle, one answer. The film's own scenes on a shorter clock.
// No payout figure appears here on purpose: the Free for All amounts are not checked against the app yet.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Grade } from '../../../yochi-2p5d/remotion/src/lib';
import { useFonts } from '../../../flagship-v2/film/remotion/src/lib/brand';
import { FmtCtx } from '../../../flagship-v2/film/remotion/src/lib/frame';
import { Close, Cold, Cut, Dread, End, Lucky, Opens, Player, Turn, WinLucky } from './Main';
import { B, FPS, TL } from './tl';
export const AD_FRAMES = 900;
const b = (n: number) => n * B;
/** one beat climbs with the candle (film beats 4.6 to 8), one goes wide for the cross (8 to 12), then 0:01, then the silence */
const turn = (s: number) => { const n = s / B; return TL.turn + B * (n < 1 ? 4.6 + n * 3.39 : n < 2 ? 8 + (n - 1) * 3.99 : 12 + n); };
export const Ad15: React.FC = () => {
  useFonts(); useCurrentFrame();
  return (
    <FmtCtx.Provider value="16:9">
      <AbsoluteFill style={{ background: '#0f0d0b' }}>
        <Cut a={0} b={b(8)}><Cold /></Cut>
        <Cut a={b(8)} b={b(10)}><Player i={0} /></Cut>
        <Cut a={b(10)} b={b(12)}><Player i={1} /></Cut>
        <Cut a={b(12)} b={b(16)}><Lucky at={1.5} /></Cut>
        <Cut a={b(16)} b={b(18)}><Opens /></Cut>
        <Cut a={b(18)} b={b(19)}><Dread i={1} /></Cut>
        <Cut a={b(19)} b={b(20)}><Dread i={3} /></Cut>
        <Cut a={b(20)} b={b(24)}><Turn remap={turn} /></Cut>
        <Cut a={b(24)} b={b(28)}><Close /></Cut>
        <Cut a={b(28)} b={b(32)}><WinLucky line="WHOEVER'S RIGHT SPLITS THE POOL" /></Cut>
        <Cut a={b(32)} b={AD_FRAMES / FPS}><End d={[0.12, 0.28, 0.42]} /></Cut>
        <Grade W={1920} H={1080} vignette={0.2} grain={0.05} />
      </AbsoluteFill>
    </FmtCtx.Provider>
  );
};
