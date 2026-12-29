/* austerlitz/cuts.ts — written by tools/austerlitz/heard.py: where each piece of docs/audio/foley/austerlitz/lying.mp3 begins and how long it is, in seconds. */
/** the click at the head of the file, by which the page finds what the decoder has put before it */
export const CLICK = 0;
export const FIGHT_CUT = { at: 0.22, long: 4.0 }, STEM_CUT = { at: 4.34, long: 2.6 };
/** each a whole breath of the recording: `turn` where the breath in ends, `out` where the breath out begins */
export const BREATH_CUTS = [
  { at: 7.06, long: 1.12, turn: 0.38, out: 0.44 },
  { at: 8.3, long: 1.14, turn: 0.56, out: 0.62 },
  { at: 9.56, long: 1.22, turn: 0.58, out: 0.64 },
  { at: 10.9, long: 1.43, turn: 0.61, out: 0.67 },
  { at: 12.45, long: 1.56, turn: 0.56, out: 0.68 },
  { at: 14.13, long: 2.12, turn: 0.98, out: 1.16 },
  { at: 16.37, long: 2.28, turn: 1.14, out: 1.16 },
  { at: 18.77, long: 2.64, turn: 0.94, out: 1.04 },
  { at: 21.53, long: 2.74, turn: 1.04, out: 1.12 },
  { at: 24.39, long: 2.94, turn: 0.9, out: 1.34 },
  { at: 27.45, long: 3.18, turn: 1.14, out: 1.46 },
  { at: 30.75, long: 2.26, turn: 1.02, out: 1.06 },
  { at: 33.13, long: 2.06, turn: 0.96, out: 1.0 },
  { at: 35.31, long: 2.3, turn: 1.1, out: 1.14 },
] as const;
