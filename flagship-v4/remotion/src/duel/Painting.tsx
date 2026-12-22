// The house Painting, held until its pixels exist. CharacterShot releases its render handles a moment before React has mounted and drawn
// the WebGL plate, so the first frame each render tab draws after a cut could be captured blank. This keeps the frame waiting for the plate.
import React, { useLayoutEffect, useRef, useState } from 'react';
import { continueRender, delayRender } from 'remotion';
import { Painting as Base } from '../../../../flagship-v2/film/remotion/src/lib/camera';

let probe: CanvasRenderingContext2D | null = null;
export const Painting: React.FC<React.ComponentProps<typeof Base>> = (props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [h] = useState(() => delayRender('painting drawn: ' + props.id));
  useLayoutEffect(() => {
    let live = true;
    probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
    const look = () => {
      if (!live) return;
      const c = ref.current?.querySelector('canvas');   // the first canvas is the painting's plate
      if (c && c.width) {
        probe!.clearRect(0, 0, 1, 1); probe!.drawImage(c, c.width / 2, c.height / 2, 1, 1, 0, 0, 1, 1);
        if (probe!.getImageData(0, 0, 1, 1).data[3] > 0) { continueRender(h); return; }
      }
      setTimeout(look, 4);
    };
    look();
    return () => { live = false; continueRender(h); };
  }, [h]);
  return <div ref={ref} style={{ display: 'contents' }}><Base {...props} /></div>;
};
