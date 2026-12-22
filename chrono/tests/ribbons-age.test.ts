/* A line long done steps back on the globe (board task A-7): brightness by the days since its last day alone. */
import { describe, expect, it } from 'vitest';
import { ageFade } from '../src/globe/ribbons';

describe('ageFade', () => {
  it('is whole while the line moves and on its last day', () => {
    expect(ageFade(-5)).toBe(1);
    expect(ageFade(0)).toBe(1);
    expect(ageFade(Number.NaN)).toBe(1);
  });
  it('steps back to a quarter in a month and to a tenth in a year', () => {
    expect(ageFade(30)).toBeCloseTo(0.28, 2);
    expect(ageFade(400)).toBeCloseTo(0.28 * 0.36, 3);
    expect(ageFade(5000)).toBeCloseTo(0.28 * 0.36, 3);
  });
  it('never brightens as the days go', () => {
    let was = 1;
    for (let d = 0; d <= 800; d += 0.5) { const f = ageFade(d); expect(f).toBeLessThanOrEqual(was + 1e-12); was = f; }
  });
});
