/* austerlitz/field/cuts.ts — written by tools/austerlitz/run_heard.py: where each piece of docs/audio/foley/austerlitz/run.mp3 begins and how long it is, seconds; and when the silk beats (snaps.mjs). */
export const BED_CUT = { at: 0.22, long: 15.0 };
export const STEP_CUTS = [{ at: 15.34, long: 0.33 }, { at: 15.79, long: 0.33 }, { at: 16.24, long: 0.33 }, { at: 16.69, long: 0.33 }, { at: 17.14, long: 0.33 }] as const;
export const BEAT_CUTS = [{ at: 17.59, long: 0.44 }, { at: 18.15, long: 0.44 }, { at: 18.71, long: 0.44 }, { at: 19.27, long: 0.44 }, { at: 19.83, long: 0.44 }, { at: 20.39, long: 0.44 }, { at: 20.95, long: 0.44 }, { at: 21.51, long: 0.44 }, { at: 22.07, long: 0.44 }, { at: 22.63, long: 0.44 }] as const;
export const PANT_CUTS = [{ at: 23.19, long: 1.12 }, { at: 24.43, long: 1.14 }, { at: 25.69, long: 1.22 }, { at: 27.03, long: 1.43 }, { at: 28.58, long: 1.56 }] as const;
/** second of the run, how hard */
export const BEATS: readonly (readonly [number, number])[] = [[2.7, 0.62], [2.967, 0.65], [3.483, 0.64], [3.767, 0.92], [4.417, 0.76], [4.85, 0.9], [5.05, 0.62], [5.267, 0.64], [5.583, 0.82], [5.85, 0.77], [6.567, 0.73], [7.867, 0.64], [8.05, 0.74], [9.25, 0.68], [9.483, 1], [9.783, 0.71], [10.25, 0.73], [11.6, 0.62], [12.883, 0.7], [13.1, 0.85], [13.583, 0.68]];
