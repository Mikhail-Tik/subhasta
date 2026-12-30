/* The villages of a battlefield and the men who fight there (BOARD L-112, L-113, L-114): the road of the plan is the village's street and no house
   stands on it; no body of troops takes its place in a yard; where there is no other place its files step round the izbas. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { GROUNDS } from '../src/data/eras';
import { loadEra } from '../src/core/load';
import { Army } from '../src/field3d/army';
import { City } from '../src/field3d/city';
import { Crowd } from '../src/field3d/crowd';
import { extentOf } from '../src/field3d/drill';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { type Block, blockOf, touch } from '../src/field3d/shared/elbowroom';
import { builtOn, settle, type Settled, villagesOf } from '../src/field3d/village';
import { groundOf, planOf, relief } from './relief';

type P = { x: number; z: number };
const ix = loadEra(era1812);
const field = async (id: string) => {
  const m = readGrounds(GROUNDS['war-1812']).find((q) => q.battleId === id)!, b = ix.battles.get(id)!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks), plan = readPlan(relief(planOf(m.files.ground)), g, b.date.start)!;
  const villages = villagesOf(plan);
  return { b, g, plan, villages, settled: villages.map((v) => settle(v, (x, z) => g.heightAt(x, z))) };
};
const off = (p: P, pts: readonly P[]): number => {
  let least = Infinity;
  for (let k = 1; k < pts.length; k++) { const a = pts[k - 1]!, b = pts[k]!, vx = b.x - a.x, vz = b.z - a.z, t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.z - a.z) * vz) / (vx * vx + vz * vz || 1))); least = Math.min(least, Math.hypot(a.x + vx * t - p.x, a.z + vz * t - p.z)); }
  return least;
};
/** the nearest a house and its yard come to a road's middle */
const nearest = (s: Settled, roads: readonly { pts: readonly P[] }[]): number => Math.min(...s.lots.flatMap((l) => [0, 4, 8, 12, 16, 20].flatMap((a) => roads.map((r) => off({ x: l.x + Math.cos(l.yaw) * a, z: l.z + Math.sin(l.yaw) * a }, r.pts)))));
const crowdOf = (): Crowd => new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
/** the bodies at rest that touch a yard, and the men (every `every`-th) who stand in a house, at these hours */
const look = (army: Army, crowd: Crowd, hours: readonly number[], yards: readonly Block[], house: (x: number, z: number) => boolean, every: number): { bodies: number; inYards: number; men: number; inHouses: number } => {
  const eye = new THREE.Vector3(1e6, 0, 0), cam = new THREE.PerspectiveCamera(), n = { bodies: 0, inYards: 0, men: 0, inHouses: 0 };
  cam.position.copy(eye); crowd.aroundPerFrame = Infinity;
  for (const h of hours) {
    army.update(h * 3600, eye); crowd.update(cam, h * 3600);
    for (const a of army.units) for (const p of a.parts) {
      const q = crowd.pose(p.row);
      if (!(q.alive > 0) || q.gait === 'march' || q.gait === 'quick' || q.gait === 'charge') continue;
      if (p.kind !== 'team' && p.kind !== 'crew') { n.bodies++; if (yards.some((y) => touch(blockOf(q, extentOf(q.form, q.alive, p.spec as Parameters<typeof extentOf>[2])), y))) n.inYards++; }
      const st = p.kind === 'gun' ? null : army.menOf(p);
      for (let i = 0; st && i < st.alive; i += every) { const w = st.at(i); n.men++; if (house(w.x, w.z)) n.inHouses++; }
    }
  }
  return n;
};

describe('the villages of a field', () => {
  it('Borodino: no house and no yard stands on a road; the Old Smolensk road is the street of Utitsa', async () => {
    const { plan, villages, settled } = await field('borodino');
    expect(plan.villages.map((v) => v.id)).toEqual(['borodino-village', 'gorki', 'utitsa']);
    settled.forEach((s, i) => { expect(s.lots, plan.villages[i]!.id).toHaveLength(14); expect(nearest(s, plan.roads), plan.villages[i]!.id).toBeGreaterThan(9); });
    const utitsa = settled[2]!, road = villages[2]!.road!;
    expect(villages.map((v) => !!v.road)).toEqual([false, false, true]);
    /* its houses stand along both sides of the road, none far from it, and it has no second street */
    expect(utitsa.streets).toHaveLength(0);
    for (const l of utitsa.lots) expect(off(l, road)).toBeLessThan(20);
    for (const w of utitsa.wells) expect(off(w, road)).toBeGreaterThan(6);
  });
  it('Borodino: the troops take their places outside the yards, and nobody stands in an izba', { timeout: 60000 }, async () => {
    const { b, g, settled } = await field('borodino'), yards = settled.flatMap((s) => s.yards), house = builtOn(settled), hours = [6, 8.5, 10, 11.5, 13, 14.5, 16, 17.5];
    const seen = (own: readonly Block[]): ReturnType<typeof look> => { const crowd = crowdOf(); try { const army = new Army(b, g, crowd, ix, 1, [], own); if (own.length) crowd.among(house); return look(army, crowd, hours, yards, house, 11); } finally { crowd.dispose(); } };
    const before = seen([]), after = seen(yards);
    expect(before.inYards).toBeGreaterThan(10); expect(before.inHouses).toBeGreaterThan(20);
    expect(after.inYards).toBe(0); expect(after.inHouses).toBe(0);
    expect(after.men).toBeGreaterThan(before.men * 0.99);   // nobody is taken away
  });
  it('Smolensk: the yards of the suburbs keep clear of the town, of the roads and of the river, and the files step round their izbas', { timeout: 60000 }, async () => {
    const { b, g, plan, settled } = await field('smolensk'), house = builtOn(settled), city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } } as unknown as ConstructorParameters<typeof City>[4]), crowd = crowdOf();
    try {
      for (const [i, s] of settled.entries()) {
        if (!s.lots.length) continue;
        expect(nearest(s, plan.roads), plan.villages[i]!.id).toBeGreaterThan(9);
        for (const l of s.lots) for (const a of [1, 6, 11]) { const x = l.x + Math.cos(l.yaw) * a, z = l.z + Math.sin(l.yaw) * a; expect(city.solidAt(x, z), `${plan.villages[i]!.id} ${x} ${z}`).toBe(false); expect(g.waterAt(x, z)).toBeLessThan(0.3); }
      }
      const army = new Army(b, g, crowd, ix, 1), hours = [10, 13, 16, 18], before = look(army, crowd, hours, [], house, 11);
      crowd.among((x, z) => city.solidAt(x, z) || house(x, z));
      const after = look(army, crowd, hours, [], house, 11);
      expect(before.inHouses).toBeGreaterThan(20); expect(after.men).toBe(before.men); expect(after.inHouses).toBeLessThan(before.inHouses / 10);
    } finally { city.dispose(); crowd.dispose(); }
  });
  it('says where a house stands and where it does not', () => {
    const s = settle({ x: 0, z: 0, houses: 6, church: false, yaw: 0 }, () => 0), house = builtOn([s]);
    for (const l of s.lots) { expect(house(l.x + Math.cos(l.yaw) * 5, l.z + Math.sin(l.yaw) * 5)).toBe(true); expect(house(l.x - Math.cos(l.yaw) * 4, l.z - Math.sin(l.yaw) * 4)).toBe(false); }
    expect(house(0, 0)).toBe(false); expect(house(5000, 0)).toBe(false); expect(builtOn([])(0, 0)).toBe(false);
  });
});
