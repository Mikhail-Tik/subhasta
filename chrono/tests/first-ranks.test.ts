import { expect, it } from 'vitest';
import { B, infantryman, P, WORN } from '../src/field3d/geometry';

it.each(['kiver','shako'] as const)('joins the elbows and knees in the middle ranks with %s', hat => {
  const m = infantryman('far', hat), index = m.index!;
  const bone = m.getAttribute('bone'), part = m.getAttribute('part'), worn = m.getAttribute('worn');
  const joined = (a: number, b: number) => {
    for (let i=0; i<index.count; i+=3) {
      const tri = [0,1,2].map(k => bone.getX(index.getX(i+k)));
      if (tri.includes(a) && tri.includes(b)) return true;
    }
    return false;
  };
  expect(joined(B.foreArmL,B.upperArmL)).toBe(true);
  expect(joined(B.foreArmR,B.upperArmR)).toBe(true);
  expect(joined(B.shinL,B.thighL)).toBe(true);
  expect(joined(B.shinR,B.thighR)).toBe(true);
  expect(Array.from(part.array).some((p,i) => p===P.cloth && worn.getX(i)===WORN.pack)).toBe(true);
  expect(index.count/3).toBeLessThanOrEqual(307);
  m.dispose();
});
