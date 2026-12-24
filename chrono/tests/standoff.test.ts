/* The eye up close to a thing (field3d/shared/eye.ts `standoff`): from the side it comes, a little above it; a picture on a wall
   from in front of its face, level, whichever side of the wall the eye was on. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { standoff } from '../src/field3d/shared/eye';

describe('the eye up close to a thing', () => {
  const centre = new THREE.Vector3(0, 1.6, 0);
  it('a thing on a table: on the side the eye comes from, looked down on a little', () => {
    const s = standoff({ x: 3, z: 0 }, centre, 0.3, 3.2);
    expect(s.to.x).toBeGreaterThan(0);
    expect(Math.abs(s.to.z)).toBeLessThan(1e-9);
    expect(s.el).toBeGreaterThan(0);
  });
  it('a picture facing into the room (+z): from in front of it, level, even with the eye behind its wall', () => {
    for (const eyeAt of [{ x: 0, z: -4 }, { x: 5, z: 1 }, { x: -3, z: 6 }]) {
      const s = standoff(eyeAt, centre, 0.9, 3.2, [0, 1]);
      expect(s.to.z, JSON.stringify(eyeAt)).toBeGreaterThan(1.5);
      expect(Math.abs(s.to.x)).toBeLessThan(1e-9);
      expect(s.el).toBe(0);
      expect(s.to.y).toBeCloseTo(centre.y, 9);
    }
  });
  it('a picture on a side wall facing −x: the eye stands out along −x', () => {
    const s = standoff({ x: 2, z: 0 }, centre, 0.7, 3.2, [-1, 0]);
    expect(s.to.x).toBeLessThan(-1);
  });
  it('a thing with a side of its own (S-11): from that side and as far from above as it says', () => {
    const s = standoff({ x: 0, z: 6 }, centre, 0.5, 4, [0, -1], 0.5);
    expect(s.to.z).toBeLessThan(-0.5); expect(s.el).toBeCloseTo(0.5, 6); expect(s.to.y).toBeGreaterThan(centre.y + 0.3);
  });
});
