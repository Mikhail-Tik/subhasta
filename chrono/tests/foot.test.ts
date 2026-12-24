/* BOARD L-37: the foot soldier of the fields near the eye — one skin over each joint, the belts on the coat, the hands on the musket. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { B, Builder, JOINT, P, PLAIN, infantryman, manArms, manLegs, manTrunk, officer, type Detail } from '../src/field3d/geometry';
import { armTo, MAN } from '../src/field3d/shared/manform';
import { LIMB_GLSL } from '../src/field3d/shared/walk';

const crowd = readFileSync('src/field3d/crowd.ts', 'utf8');
const built = (f: (b: Builder) => void): Builder => { const b = new Builder(); f(b); return b; };
const triangles = (g: { index: { count: number } | null }): number => g.index!.count / 3;
/** the bones a triangle of a part hangs on */
const joined = (b: Builder, part: number, one: number, two: number): boolean => {
  for (let i = 0; i < b.idx.length; i += 3) { const t = [b.idx[i]!, b.idx[i + 1]!, b.idx[i + 2]!]; if (t.every((k) => b.part[k] === part) && t.some((k) => b.bone[k] === one) && t.some((k) => b.bone[k] === two)) return true; }
  return false;
};

describe('the foot soldier near the eye', () => {
  it('costs no more than before', () => {
    const most: Record<Detail, number> = { hero: 3368, near: 1440, far: 307 };
    for (const d of ['hero', 'near', 'far'] as const) for (const hat of ['kiver', 'shako'] as const) expect(triangles(infantryman(d, hat))).toBeLessThanOrEqual(most[d]);
    expect(triangles(officer('hero', 'kiver'))).toBeLessThanOrEqual(3368);
  });

  it('bends in one cloth at the knee and at the elbow', () => {
    for (const d of ['hero', 'near'] as const) {
      const legs = built((b) => manLegs(b, d)), arms = built((b) => manArms(b, d));
      expect(joined(legs, P.trousers, B.thighL, B.shinL)).toBe(true); expect(joined(legs, P.trousers, B.thighR, B.shinR)).toBe(true);
      expect(joined(arms, P.coat, B.upperArmL, B.foreArmL)).toBe(true); expect(joined(arms, P.coat, B.upperArmR, B.foreArmR)).toBe(true);
    }
  });

  it('wears its belts on the coat, before and behind', () => {
    const b = built((q) => manTrunk(q, 'hero', { ...PLAIN, lapels: true }, { pack: false }));
    let before = 0, behind = 0;
    for (let i = 0; i < b.part.length; i++) if (b.part[i] === P.belts) {
      const [x, y, z] = [b.pos[i * 3]!, b.pos[i * 3 + 1]!, b.pos[i * 3 + 2]!];
      let k = 0; while (k < MAN.length - 2 && y > MAN[k + 1]![0]) k++;
      const [q, r] = [MAN[k]!, MAN[k + 1]!], t = (y - q[0]) / (r[0] - q[0]), at = (n: 1 | 2 | 3): number => q[n] + (r[n] - q[n]) * t, far = Math.hypot(x / at(1), (z - at(3)) / at(2));
      expect(far).toBeGreaterThan(1.02); expect(far).toBeLessThan(1.3);
      if (z < -0.05) before++; if (z > 0.05) behind++;
    }
    expect(before).toBeGreaterThan(8); expect(behind).toBeGreaterThan(8);
    expect(built((q) => manTrunk(q, 'near', PLAIN, { pack: false, belts: false })).part).not.toContain(P.belts);
  });

  it('draws no triangle without a surface in a ball', () => {
    const b = built((q) => q.ell([0, 0, 0], [1, 2, 3], 0, 0, 8, 6));
    expect(b.idx.length / 3).toBe(2 * 8 * 5);
  });

  it('brings the hand to what it holds', () => {
    /* the arm of the model turned as the shader turns it */
    const S = JOINT.shoulderR, E = JOINT.elbowR, hand = [S[0] + 0.012, 0.834, 0];
    const rx = (v: number[], a: number): number[] => [v[0]!, Math.cos(a) * v[1]! - Math.sin(a) * v[2]!, Math.sin(a) * v[1]! + Math.cos(a) * v[2]!];
    for (const [d, low] of [[[0.05, -0.47, -0.05], true], [[-0.02, -0.3, -0.25], false], [[-0.2, -0.1, -0.4], false], [[-0.1, 0.05, -0.35], false]] as const) {
      const [u, f, s] = armTo(d, 1, low);
      let p = rx([hand[0]! - E[0], hand[1]! - E[1], 0], f).map((v, i) => v + E[i]! - S[i]!); p = rx(p, u);
      const c = Math.cos(s), n = Math.sin(s), q = low ? [c * p[0]! - n * p[1]!, n * p[0]! + c * p[1]!, p[2]!] : [c * p[0]! - n * p[2]!, p[1]!, n * p[0]! + c * p[2]!];
      expect(Math.hypot(q[0]! - d[0], q[1]! - d[1], q[2]! - d[2])).toBeLessThan(0.02);
    }
    expect(crowd).toContain('const float U = 0.291, F = 0.286;');
  });

  it('stands on both legs: no joint takes its angle from an exact nought', () => { expect(crowd).toContain('${LIMB_GLSL}'); expect(LIMB_GLSL).toContain('float phi = atan(1e-5 - d.y, -d.x);'); });
});
