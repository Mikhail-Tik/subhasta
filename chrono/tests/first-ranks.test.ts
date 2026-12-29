import { readFileSync } from 'node:fs';
import { seedOf } from '../src/field3d/crowd';
import { hash11 } from '../src/field3d/drill';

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

it('varies the posture in a halted line, before both hands and stock are positioned', () => {
  const code = readFileSync('src/field3d/crowd.ts','utf8');
  expect(code).toContain('bool waiting = !goes && (gait < .5 || idle > .5)');
  expect(code).toContain('bool carrying = goes && gait < .5 && mp < .5 && !off && gLed < .5;');
  const tilt = code.indexOf('mq.x += .185');
  expect(tilt).toBeGreaterThan(code.indexOf('if (mp < .5 && !turns)'));
  expect(tilt).toBeLessThan(code.indexOf('armsOf(hd.y'));
  const postures = Array.from({length:24}, (_,i) => hash11(seedOf(1,321+i)*32.17));
  expect(postures.some(t => t < .31)).toBe(true);
  expect(postures.some(t => t > .9)).toBe(true);
});
