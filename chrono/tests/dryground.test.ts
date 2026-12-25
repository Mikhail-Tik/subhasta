/* BOARD L-67: a body of troops stands on dry land beside the river of a town (field3d/shared/dryground.ts, army.ts places). */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import { Ground } from '../src/field3d/ground';
import type { GroundManifest } from '../src/field3d/manifest';
import { EDGE } from '../src/field3d/river';
import { onDryGround, wetAt } from '../src/field3d/shared/dryground';
import { groundOf } from './relief';

describe('dry ground', () => {
  const band = (x: number): boolean => x > 40 && x < 100, size = { front: 40, deep: 8 };
  it('leaves alone what is dry, moves the whole body by the least, on its own bank, in its own order', () => {
    const dry = [{ x: -60, z: 0, yaw: 0 }, { x: -10, z: 0, yaw: 0 }]; expect(onDryGround(band, { x: -30, z: 0 }, dry, [size, size])).toBe(dry);
    const parts = [{ x: -40, z: 0, yaw: 0 }, { x: 10, z: 0, yaw: 0 }, { x: 60, z: 0, yaw: 0 }], out = onDryGround(band, { x: 10, z: 0 }, parts, [size, size, size]);
    for (const [i, p] of out.entries()) { expect(wetAt(band, p, size)).toBe(false); expect(p.x).toBeLessThan(40); expect(p.x - parts[i]!.x).toBeCloseTo(out[0]!.x - parts[0]!.x, 6); expect(p.yaw).toBe(0); }
    expect(parts[0]!.x - out[0]!.x).toBeLessThan(60);
  });
  it('a body too wide for its bank sends back only those who stand in the water', () => {
    const island = (x: number, z: number): boolean => Math.abs(x) > 90 && Math.abs(z) < 300, parts = [-120, -40, 40, 120].map((x) => ({ x, z: 0, yaw: 0 })), out = onDryGround(island, { x: 0, z: 0 }, parts, parts.map(() => size));
    for (const p of out) expect(wetAt(island, p, size)).toBe(false);
    expect(out[1]).toBe(parts[1]); expect(out[2]).toBe(parts[2]);
  });
});

describe('the towns on their rivers', () => {
  it.each(['smolensk', 'moscow'])('%s: no battalion, squadron or battery stands in the river at any record', { timeout: 60000 }, async (id) => {
    const ix = loadEra(era1812), b = ix.battles.get(id)!, m = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === id)!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
    const crowd = (): Crowd => new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
    interface Inside { plans: Map<string, { recs: { x: number; z: number; m: number }[]; facing: number[] }>; places(a: unknown, r: unknown, lay: number, mirrored: boolean): { x: number; z: number; yaw: number }[] }
    const all = (army: Army) => army.units.map((a) => { const n = army as unknown as Inside, p = n.plans.get(a.u.id)!; return { a, at: p.recs.map((r, i) => ({ r, parts: n.places(a, r, p.facing[i]!, false) })) }; });
    const before = all(new Army(b, g, crowd(), ix, 1)); g.fitRiver();
    const after = all(new Army(b, g, crowd(), ix, 1)), water = (x: number, z: number): boolean => g.waterAt(x, z) > EDGE * 0.6;
    let was = 0, moved = 0; const wet: string[] = [], far: string[] = [];
    after.forEach(({ a, at }, u) => at.forEach(({ r, parts }, i) => parts.forEach((p, k) => {
      const q = before[u]!.at[i]!.parts[k]!, e = { front: a.parts[k]!.front, deep: 8 }, d = Math.hypot(p.x - q.x, p.z - q.z);
      if (wetAt(water, q, e)) was++; if (d > 0) moved++; if (wetAt(water, p, e)) wet.push(`${a.u.id} ${k} at ${r.m}`); if (d > 420) far.push(`${a.u.id} ${k} ${d.toFixed(0)} m`);
    })));
    expect(was).toBeGreaterThan(3); expect(moved).toBeGreaterThan(0);
    expect(wet).toEqual([]); expect(far).toEqual([]);
  });
});
