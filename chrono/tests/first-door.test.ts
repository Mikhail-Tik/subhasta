import { expect, it } from 'vitest';
import { fili1812 } from '../src/data/eras/timemachine/fili-1812';
import { bez, planArrival } from '../src/field3d/room/arrival';

it.each([false, true])('keeps the eye on the council through the inner doorway at Fili (reduced %s)', reduced => {
  const plan = planArrival(fili1812, 'izba', reduced)!;
  const i = plan.crossings.find(c => c.space === 'izba')!.at;
  const approach = plan.legs[i - 1]!, cross = plan.legs[i]!;
  expect(approach.path[3]).toEqual([-.95, 1.7, -8.6]);
  expect(cross.path[0]).toEqual(approach.path[3]);
  expect(cross.path[3]).toEqual([-.95, 1.7, -7.3]);
  expect(approach.look[1]).toEqual(cross.look[0]);
  expect(approach.look[1][2]).toBeGreaterThan(approach.path[3][2] + .8);
  for (const { path, look: [a, b] } of [approach, cross]) {
    for (let j = 0; j <= 60; j++) {
      const u = j / 60, [x, y, z] = bez(path, u);
      const dx = a[0] + u * (b[0] - a[0]) - x, dz = a[2] + u * (b[2] - a[2]) - z;
      const dy = a[1] + u * (b[1] - a[1]) - y;
      expect(Math.abs(Math.atan2(dy, Math.hypot(dx, dz)))).toBeLessThan(Math.PI / 9);
    }
  }
});
