// Every timing for the v3 cuts (seconds, 60 fps). Audio reads the same numbers via tools/timing.mts.
export const FPS = 60;
export const BEAT = 0.34095;
type Key = { t: number; c: [number, number, number] };

export interface CBCut {
  dur: number;
  method: 'relay' | 'single';   // relay: A's arm, then B's, then C; single: B's arm carries the whole path
  greyIn: number; greyFull: number;   // the loss reaches the world, then him
  lift0: number; lift1: number;       // the mask's travel (one ease over the whole A -> C path)
  settle: number;                     // the cut to C's own painting (the head settles into the mask)
  hold1: number;                      // end of the complete stillness; then the wash and the pull back
  seal?: number;
  cams: Key[];                        // [x, y, zoom] in painting px (A's canvas)
}
// Version A, cinematic (5.9 s): recognition 0-2.1, withdrawal 2.1-3.5, concealment 3.5-3.6, acceptance (stillness) to 4.7
export const CINEMATIC: CBCut = {
  dur: 5.9, method: 'relay', greyIn: 0.5, greyFull: 1.7,
  lift0: 2.1, lift1: 3.5, settle: 3.58, hold1: 4.7,
  cams: [{ t: 0, c: [700, 560, 1.75] }, { t: 1.5, c: [705, 520, 1.82] }, { t: 2.4, c: [690, 330, 2.25] }, { t: 4.7, c: [688, 322, 2.3] }, { t: 5.9, c: [660, 440, 1.7] }],
};
// Version B, trailer (8 beats, 2.73 s): the lift is 1.0 s, unrushed; the grey seal on beat 6
export const TRAILER: CBCut = {
  dur: 8 * BEAT, method: 'relay', greyIn: 0.0, greyFull: 0.6,
  lift0: 0.45, lift1: 1.45, settle: 1.52, hold1: 99, seal: 6 * BEAT,
  cams: [{ t: 0, c: [705, 525, 1.82] }, { t: 0.7, c: [690, 330, 2.25] }, { t: 8 * BEAT, c: [688, 322, 2.3] }],
};
export const SINGLE: CBCut = { ...CINEMATIC, method: 'single' };
