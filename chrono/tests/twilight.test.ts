import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { airOf } from '../src/field3d/common';
import { exposureOf, openTwilight } from '../src/field3d/view';

/* BOARD L-28: the film of Borodino opens before the sun is up, and the ground lay black under a bright sky from 4:50 to 5:25 */
const sun = (deg: number): THREE.Vector3 => new THREE.Vector3(Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180), 0);
const lum = (c: THREE.Color): number => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
/** what the level ground sends to the print: the light of the sky, the sun and the ground, times the exposure */
const ground = (deg: number, open: boolean): number => {
  const air = airOf(sun(deg)); if (open) openTwilight(air);
  return (lum(air.sky) + lum(air.bounce) + Math.max(0, Math.sin(deg * Math.PI / 180)) * lum(air.sunColour)) * exposureOf(air);
};

describe('the ground in the twilight', () => {
  it('is lifted while the sun is a few degrees under the horizon and as it rises', () => {
    for (const d of [-4, -2, 0, 1]) expect(ground(d, true), `sun at ${d}`).toBeGreaterThan(ground(d, false) * 1.25);
  });
  it('leaves the night and the day as they were', () => {
    for (const d of [-30, -14, -10, 6.5, 9, 20, 45]) expect(ground(d, true), `sun at ${d}`).toBeCloseTo(ground(d, false), 6);
  });
  it('gives way to the sun: it only fades once the sun is up, and is gone while the morning still brightens', () => {
    /* measured on the picture, one place of the field, mean of 255 (4:50, 5:11, 5:25, 5:35, 5:45, 6:00, 6:20): 30, 37, 38, 41, 57, 81, 88 before;
       a lift that lasted to 9 degrees gave 99 at 6:00 and 91 at 6:20, a morning that darkens */
    let last = Infinity;
    for (let d = -0.5; d <= 10; d += 0.5) { const k = lum(openTwilight(airOf(sun(d))).sky) / lum(airOf(sun(d)).sky); expect(k, `sun at ${d}`).toBeLessThanOrEqual(last + 1e-9); last = k; }
    expect(lum(openTwilight(airOf(sun(4.9))).sky) / lum(airOf(sun(4.9)).sky)).toBeLessThan(1.2);
    expect(last).toBeCloseTo(1, 9);
  });
  it('is a blue light: less green than the same hour unlifted', () => {
    const a = airOf(sun(-3)), b = openTwilight(airOf(sun(-3)));
    expect(b.sky.g / b.sky.b).toBeLessThan(a.sky.g / a.sky.b);
  });
});
