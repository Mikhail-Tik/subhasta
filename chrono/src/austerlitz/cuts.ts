/* austerlitz/cuts.ts — written by tools/austerlitz/heard.py: where each piece of docs/audio/foley/austerlitz/lying.mp3 begins and how long it is, in seconds. */
/** the click at the head of the file, by which the page finds what the decoder has put before it */
export const CLICK = 0;
export const FIGHT_CUT = { at: 0.22, long: 4.0 }, STEM_CUT = { at: 4.34, long: 2.6 };
/** each a whole breath of the recording: `turn` where the breath in ends, `out` where the breath out begins */
export const BREATH_CUTS = [
  { at: 7.06, long: 2.12, turn: 0.98, out: 1.16 },
  { at: 9.3, long: 2.02, turn: 0.96, out: 1.0 },
  { at: 11.44, long: 2.28, turn: 1.14, out: 1.16 },
  { at: 13.84, long: 2.56, turn: 1.08, out: 1.44 },
  { at: 16.52, long: 2.26, turn: 1.1, out: 1.14 },
  { at: 18.9, long: 2.26, turn: 1.02, out: 1.06 },
  { at: 21.28, long: 2.66, turn: 1.2, out: 1.26 },
  { at: 24.06, long: 1.82, turn: 0.78, out: 0.86 },
  { at: 26.0, long: 2.14, turn: 0.9, out: 1.04 },
  { at: 28.26, long: 2.24, turn: 0.96, out: 1.3 },
] as const;
