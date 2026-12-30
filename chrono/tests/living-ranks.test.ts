/* Living ranks on the 1:1 fields (BOARD L-77): the dressing bends under fire, the last men of a column fall behind, a body beaten off goes
   back as a crowd, and two men of a file go to have a wound dressed and come back. All of it is a function of the second, and no man is
   carried over the ground for it. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import type { Ground } from '../src/field3d/ground';
import { DRESS } from '../src/field3d/shared/dressing';
import { LED, led, packStray, stray, unpackStray } from '../src/field3d/drill';

const ix = loadEra(era1812);
interface Men { alive: number[]; manAt(row: number, n: number, out: Float64Array): boolean }
function field(id: string): { army: Army; crowd: Crowd; men: Men; first: number; last: number } {
  const b = ix.battles.get(id)!, k = 6371008.8 * Math.PI / 180;
  const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  const army = new Army(b, ground, crowd, ix, 1), plans = (army as unknown as { plans: Map<string, { recs: { m: number }[] }> }).plans, ms = [...plans.values()].flatMap((p) => p.recs.map((r) => r.m));
  return { army, crowd, men: crowd as unknown as Men, first: Math.min(...ms), last: Math.max(...ms) };
}
const far = new THREE.Vector3(1e6, 0, 0);

describe('the ranks', () => {
  it('bend under fire, and no man steps into his neighbour', () => {
    for (const t of [0, 1000, 40800]) {
      const at = (f: number, r: number): { x: number; z: number } => { const x = (f - 100) * 0.62, s = stray('line', f * 3 + r, 600, ((f * 37 + r * 11) % 97) / 97, 5, x, r * 0.66, 1, 0, t); return { x: x + s.x, z: r * 0.66 + s.z }; };
      const z = Array.from({ length: 200 }, (_, f) => at(f, 0).z);
      expect(Math.max(...z) - Math.min(...z)).toBeGreaterThan(0.6);
      for (let f = 1; f < 200; f++) { const a = at(f - 1, 1), b = at(f, 1); expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.3); expect(at(f, 2).z - at(f, 1).z).toBeGreaterThan(0); }
    }
  });
  it('trail behind on the road only at the tail of the column', () => {
    expect(Math.abs(stray('march', 100, 600, 0.5, 5, 0, 0, 1, 0, 0).z)).toBeLessThan(0.5);
    expect(stray('march', 599, 600, 0.5, 5, 0, 0, 1, 0, 0).z).toBeGreaterThan(5);
  });
  it('are written in one number for the shader and read back', () => {
    for (const [l, s, w, e] of [[0.4, 0, 0, false], [0.77, 0.85, 0, false], [0.7, 0, 1, false], [0.7, 0, 0.3, true]] as const) {
      const q = unpackStray(Math.fround(packStray(l, s, w, e)));
      expect(q.loose).toBeCloseTo(l, 5); expect(q.scatter).toBeCloseTo(s, 3); expect(q.leave).toBeCloseTo(w, 3); expect(q.last).toBe(e);
    }
  });
});

describe('the wounded', () => {
  it('go two by two, side by side, and both come back to their places', () => {
    let pairs = 0;
    for (let row = 1; row < 40; row++) for (let f = 0; f < 200; f++) {
      const of = (rank: number, t: number): ReturnType<typeof led> => led(f * 3 + rank, 3, rank, row, t, 1, false, 0.66);
      if (!Array.from({ length: LED.every / 20 }, (_, i) => of(1, i * 20)).some(Boolean)) continue;
      pairs++;
      expect(of(0, 100)).toBeNull();
      let farthest = 0, was: [number, number] | null = null;
      for (let t = 0; t <= LED.every * 2; t += 1) {
        const a = of(1, t), b = of(2, t); expect(!a).toBe(!b);
        const p: [number, number] = [a?.x ?? 0, a?.z ?? 0];
        if (was) expect(Math.hypot(p[0] - was[0], p[1] - was[1])).toBeLessThan(1.7);
        was = p;
        if (a && b && a.z > 20) { expect(Math.abs(a.z - b.z - 0.66)).toBeLessThan(0.7); expect(b.x - a.x).toBeCloseTo(0.4, 5); }
        farthest = Math.max(farthest, a?.z ?? 0);
      }
      expect(farthest).toBeGreaterThan(80);
    }
    /* about one file in twenty-eight */
    expect(pairs / (39 * 200)).toBeGreaterThan(0.02); expect(pairs / (39 * 200)).toBeLessThan(0.05);
  });
});

describe('on the fields', () => {
  it('a body beaten off goes back as a crowd, nobody faster than a man runs; far from the enemy the ranks are kept', { timeout: 60000 }, () => {
    const { army, crowd, men, first, last } = field('austerlitz');
    let apart = 0, wild = 0; const out = new Float64Array(2);
    for (let m = first; m <= last; m += 4) {
      army.update(m * 60, far);
      for (const a of army.units) for (const p of a.parts) {
        if (p.kind !== 'foot') continue;
        const pose = { ...crowd.pose(p.row) };
        expect(pose.loose ?? 0).toBeLessThanOrEqual(1 + DRESS.most);
        if ((pose.scatter ?? 0) < 0.3) continue;
        apart++;
        const n = men.alive[p.row]!, A: ([number, number] | null)[] = [], turn = pose.formTo;
        for (let j = 0; j < n; j += 7) A.push(men.manAt(p.row, j, out) ? [out[0]!, out[1]!] : null);
        army.update(m * 60 + 1, far);
        if (!turn && !crowd.pose(p.row).formTo && crowd.pose(p.row).form === pose.form && men.alive[p.row] === n) for (let j = 0, i = 0; j < n; j += 7, i++) if (A[i] && men.manAt(p.row, j, out) && Math.hypot(out[0]! - A[i]![0], out[1]! - A[i]![1]) > 4) wild++;
        army.update(m * 60, far);
      }
    }
    expect(apart).toBeGreaterThan(3); expect(wild).toBe(0);
  });
  it('the wounded leave a line only while it stands under fire, and are back before it moves', { timeout: 60000 }, () => {
    const { army, crowd } = field('borodino'), first = 480, last = 720;
    let gone = 0; const was = new Map<number, number>();
    for (let t = first * 60; t <= last * 60; t += 20) {
      army.update(t, far);
      for (const a of army.units) for (const p of a.parts) {
        if (p.kind !== 'foot') continue;
        const pose = crowd.pose(p.row), k = pose.leave ?? 0;
        if (k > 0) { gone++; expect(pose.form).toBe('line'); expect(pose.formTo).toBeUndefined(); }
        /* never at once: in twenty seconds no more than half the way */
        if (t > first * 60) expect(Math.abs(k - (was.get(p.row) ?? 0))).toBeLessThan(0.55);
        was.set(p.row, k);
      }
    }
    expect(gone).toBeGreaterThan(20);
  });
});
