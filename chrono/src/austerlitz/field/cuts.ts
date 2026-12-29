/* austerlitz/field/cuts.ts — written by tools/austerlitz/run_heard.py: where each piece of docs/audio/foley/austerlitz/run.mp3 begins and how long it is, seconds; and when the silk beats (snaps.mjs). */
export const BED_CUT = { at: 0.22, long: 15.0 };
export const STEP_CUTS = [{ at: 15.34, long: 0.33 }, { at: 15.79, long: 0.33 }, { at: 16.24, long: 0.33 }, { at: 16.69, long: 0.33 }, { at: 17.14, long: 0.33 }] as const;
export const BEAT_CUTS = [{ at: 17.59, long: 0.44 }, { at: 18.15, long: 0.44 }, { at: 18.71, long: 0.44 }, { at: 19.27, long: 0.44 }, { at: 19.83, long: 0.44 }, { at: 20.39, long: 0.44 }, { at: 20.95, long: 0.44 }, { at: 21.51, long: 0.44 }, { at: 22.07, long: 0.44 }, { at: 22.63, long: 0.44 }] as const;
export const PANT_CUTS = [{ at: 23.19, long: 1.12 }, { at: 24.43, long: 1.14 }, { at: 25.69, long: 1.22 }, { at: 27.03, long: 1.43 }, { at: 28.58, long: 1.56 }] as const;
/** second of the run, how hard */
export const BEATS: readonly (readonly [number, number])[] = [[3.717, 0.64], [4.35, 0.84], [4.783, 0.67], [5.117, 0.89], [5.5, 0.85], [5.833, 0.85], [6.183, 0.68], [6.367, 0.65], [6.567, 0.83], [7.283, 0.73], [7.817, 0.65], [9.45, 0.75], [10.133, 0.97], [10.75, 0.65], [11.283, 0.74], [11.583, 1], [12.167, 0.86], [12.35, 0.8], [12.9, 0.69], [13.1, 0.72], [13.283, 0.65], [13.8, 0.89]];
