import { expect, it } from 'vitest';
import { B, JOINT, infantryman } from '../src/field3d/geometry';
import { readFileSync } from 'node:fs';

it('keeps elbows, knees and feet articulated on both fallen meshes, with a stable choice of side', () => {
  const fallen = readFileSync('src/field3d/crowd.ts', 'utf8').split('const FALLEN_VS')[1]!.split('gl_Position = projectionMatrix')[0]!;
  expect(fallen).toContain('hash11(seed*7.1)');
  expect(fallen).toContain('ground(contact)');
  expect(fallen.indexOf('limb(p,n,knee')).toBeGreaterThan(0);
  expect(fallen.indexOf('limb(p,n,knee')).toBeLessThan(fallen.indexOf('limb(p,n,hip'));
  for (const d of ['near', 'far'] as const) {
    const g = infantryman(d, 'kiver'), bones = new Set(g.getAttribute('bone').array);
    for (const b of [B.thighL,B.thighR,B.shinL,B.shinR,B.footL,B.footR,B.foreArmL,B.foreArmR]) expect(bones.has(b)).toBe(true);
    g.dispose();
  }
  const thigh = JOINT.hipR[1] - JOINT.kneeR[1], shin = JOINT.kneeR[1] - JOINT.ankleR[1];
  for (const bend of [.09,.38,.70]) {
    expect(Math.abs(thigh*Math.sin(bend) - shin*Math.sin(.96*bend))).toBeLessThan(.03);
  }
});
