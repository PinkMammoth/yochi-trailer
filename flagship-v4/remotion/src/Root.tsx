import React from 'react';
import { Composition } from 'remotion';
import { EarnIt } from './Main';
import { fr, TL } from './tl';
export const Root: React.FC = () => <Composition id="EarnIt" component={EarnIt} width={1920} height={1080} fps={60} durationInFrames={fr(TL.dur)} />;
