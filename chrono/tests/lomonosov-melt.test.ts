import { describe, expect, test } from 'vitest';
import { name } from '../src/lomonosov/glass';
import { Melt, type Drop, type Pinch } from '../src/lomonosov/melt';

const run = (m: Melt, secs: number, blow = 0): void => { for (let i = 0; i < secs * 60; i++) m.step(1 / 60, blow); };
/** a pot charged, melted and poured, as the hands do it */
const cast = (m: Melt, i: number, what: Pinch, spot: number): Drop => {
  const p = m.pots[i]!;
  expect(m.take(what)).toBe(true); expect(m.sprinkle(p)).toBe(true);
  p.at = 'coals'; run(m, 26, .9); expect(p.glass.runs).toBe(true);
  p.at = 'hand'; let d: Drop | null = null;
  for (let k = 0; k < 60; k++) d = m.pour(p, spot, 1 / 60) ?? d;
  run(m, .1); p.at = 'stone';
  return d!;
};

describe('the hearth of 1752', () => {
  test('two pots of the same copper: the sea and the liver, and then the question', () => {
    const m = new Melt(), a = cast(m, 0, 'fixed', 0), b = cast(m, 1, 'volatile', 1);
    expect(m.pair).toBe(false); run(m, 16);
    expect(a.was).toBe('sea'); expect(b.was).toBe('liver'); expect(m.pair).toBe(true);
    expect(m.pots[0]!.left).toBe(0); expect(a.size).toBeCloseTo(1, 2);
    expect(m.sprinkle(m.pots[0]!)).toBe(false); expect(m.refill(m.pots[0]!)).toBe(true); expect(m.pots[0]!.left).toBe(1);
  });
  test('gold: clear from the first fire, red from the second; in white heat the drop runs away', () => {
    const m = new Melt(), g = cast(m, 2, 'purple', 0);
    run(m, 40); expect(g.was).toBe('clear'); expect(m.forge.heat).toBeLessThan(760);
    g.at = 'coals'; run(m, 12); g.at = 'slab'; run(m, 14);
    expect(name(g.glass)).toBe('ruby'); expect(g.was).toBe('clear'); expect(m.seen.has('ruby')).toBe(true);
    g.at = 'coals'; run(m, 20, 1); expect(m.drops).toHaveLength(0); expect(m.lost).toBe(0);
  });
  test('nothing runs from a cold pot, nor out of coals nobody blows on', () => {
    const m = new Melt(), p = m.pots[0]!;
    m.take('fixed'); m.sprinkle(p); p.at = 'coals'; run(m, 60);
    expect(p.glass.runs).toBe(false); expect(m.pour(p, 0, 1)).toBeNull(); expect(m.drops).toHaveLength(0);
  });
  test('the mosaic is whole when three drops lie in it', () => {
    const m = new Melt(), all = [cast(m, 0, 'fixed', 0), cast(m, 1, 'volatile', 1), cast(m, 2, 'purple', 2)];
    expect(m.room('slab')).toBe(-1);
    all.forEach((d, i) => { expect(m.done).toBe(false); d.spot = m.room('set'); expect(d.spot).toBe(i); d.at = 'set'; });
    expect(m.done).toBe(true); expect(m.room('slab')).toBe(0);
  });
});
