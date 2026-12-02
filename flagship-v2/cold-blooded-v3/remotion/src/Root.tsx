import React from 'react';
import { Composition } from 'remotion';
import { ColdBlooded3Shot } from './ColdBlooded3';
import { CINEMATIC, FPS, SINGLE, TRAILER } from './timing';

const dims = { fps: FPS, width: 1920, height: 1080 } as const;
const fr = (s: number) => Math.round(s * FPS);
const CB = ColdBlooded3Shot as unknown as React.FC<Record<string, unknown>>;
export const Root: React.FC = () => (
  <>
    <Composition id="ColdBlooded3-Cinematic" component={CB} durationInFrames={fr(CINEMATIC.dur)} {...dims} defaultProps={{ cut: CINEMATIC, type: false, diag: false, lockCam: false }} />
    <Composition id="ColdBlooded3-Trailer" component={CB} durationInFrames={fr(TRAILER.dur)} {...dims} defaultProps={{ cut: TRAILER, type: true, diag: false, lockCam: false }} />
    <Composition id="ColdBlooded3-Single" component={CB} durationInFrames={fr(SINGLE.dur)} {...dims} defaultProps={{ cut: SINGLE, type: false, diag: false, lockCam: false }} />
  </>
);
