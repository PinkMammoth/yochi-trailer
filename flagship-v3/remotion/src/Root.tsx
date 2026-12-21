import React from 'react';
import { Composition } from 'remotion';
import { OneCandle } from './Main';
import { fr, TL } from './tl';
export const Root: React.FC = () => <Composition id="OneCandle" component={OneCandle} width={1920} height={1080} fps={60} durationInFrames={fr(TL.dur)} defaultProps={{ audio: false }} />;
