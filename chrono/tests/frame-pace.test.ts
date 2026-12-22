/* The device's pace (field3d/shared/quality.ts, Pace): judged against the display's own refresh. A model display ticks at its rate;
   a frame costs `cost × scale²` ms (the pixels) plus `fixed` (the work that is not pixels) and is shown on the first tick after
   it is done. Steady 24, 30, 50 and 60 Hz keep the whole picture; a 60 Hz display that gets every second frame comes down until it
   gets every frame; after a dip the picture comes back; a 120 Hz display is learned. */
import { describe, expect, it } from 'vitest';
import { Pace } from '../src/field3d/shared/quality';

const run = (pace: Pace, hz: number, cost: (t: number) => number, seconds: number, fixed = 0): number[] => {
  const tick = 1000 / hz, scales: number[] = [];
  let t = 0;
  while (t < seconds * 1000) {
    const work = cost(t) * pace.scale ** 2 + fixed;
    const shown = Math.max(1, Math.ceil(work / tick)) * tick;
    pace.sample(shown); t += shown; scales.push(pace.scale);
  }
  return scales;
};
/* the globe's rule (globe/stage.ts) and the places' (Resolution) */
const RULES = { globe: { floor: .55, step: .12, up: .06, slowRun: 24, fastRun: 420 }, places: undefined } as const;

describe('the pace follows the display, not 60 Hz', () => {
  for (const [name, rule] of Object.entries(RULES)) {
    for (const hz of [24, 30, 50, 60]) {
      it(`${name}: a steady ${hz} Hz display keeps the whole picture`, () => {
        const p = new Pace(rule as never);
        const s = run(p, hz, () => 4, 20);
        expect(s.at(-1)).toBe(1);
        expect(s.filter((x) => x < 1).length / s.length).toBeLessThan(.15);   // at most a short look at a softer picture, once
      });
    }
    it(`${name}: a 60 Hz display that gets every second frame comes down until it gets every frame`, () => {
      const p = new Pace(rule as never);
      const s = run(p, 60, () => 24, 20);
      expect(s.at(-1)).toBeLessThan(1);
      expect(24 * s.at(-1)! ** 2).toBeLessThan(1000 / 60 * 1.05);
    });
    it(`${name}: after a heavy moment the picture comes back`, () => {
      const p = new Pace(rule as never);
      const s = run(p, 60, (t) => (t < 5000 ? 24 : 6), 30);
      expect(Math.min(...s)).toBeLessThan(1);
      expect(s.at(-1)).toBe(1);
    });
    it(`${name}: a 50 Hz display recovers from a dip (it never reached 57 frames a second before)`, () => {
      const p = new Pace(rule as never);
      const s = run(p, 50, (t) => (t < 4000 ? 30 : 8), 60);
      expect(Math.min(...s)).toBeLessThan(1);
      expect(s.at(-1)).toBe(1);
    });
    it(`${name}: work that is not the pixels does not take the picture down for nothing`, () => {
      const p = new Pace(rule as never);
      const s = run(p, 60, () => 2, 20, 20);   // 20 ms of script each frame: fewer pixels would not help
      expect(s.at(-1)).toBe(1);
    });
  }
  it('learns a 120 Hz display and judges its frames by it', () => {
    const p = new Pace();
    run(p, 120, () => 4, 3);
    expect(p.interval).toBeLessThan(9);
    const s = run(p, 120, () => 14, 10);   // every second refresh at 120 Hz: late there
    expect(s.at(-1)).toBeLessThan(1);
  });
});
