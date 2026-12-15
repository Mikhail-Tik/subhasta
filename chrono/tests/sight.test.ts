import { describe, expect, it } from 'vitest';
import { sight, where } from '../src/field3d/sight';
import type { Ground } from '../src/field3d/ground';

/* a plain with one ridge 10 m high at x = 500 */
const g = { heightAt: (x: number) => (Math.abs(x - 500) < 20 ? 10 : 0) } as unknown as Ground;

describe('line of sight', () => {
  it('is blocked by a ridge between the eye and the target, and says how far', () => {
    const s = sight(g, null, 0, 0, 1.7, 1000, 0, 2);
    expect(s.visible).toBe(false); expect(s.blocker).toBe('relief');
    expect(s.at).toBeGreaterThan(470); expect(s.at).toBeLessThan(530);
    expect(Math.round(s.bearing)).toBe(90);
  });
  it('sees over the ridge from high enough, and a wood hides only away from the eye and the target', () => {
    expect(sight(g, null, 0, 0, 25, 1000, 0, 2).visible).toBe(true);
    const wood = (x: number): number => (x > 200 && x < 300 ? 1 : 0);
    expect(sight(g, wood, 0, 0, 25, 400, 0, 2).blocker).toBe('wood');
    expect(sight(g, wood, 250, 0, 1.7, 400, 0, 2).visible).toBe(true);
  });
  it('writes distance and compass in Russian', () => {
    expect(where({ visible: true, blocker: null, at: 0, distance: 1240, bearing: 300 })).toBe('1,2 км, СЗ');
  });
});
