/* field3d/brook.ts (BOARD L-19): the brooks of the fields are water with banks. Two that meet do meet, nothing is built or grows in
   them, and a town keeps only the ones that come to it from outside. On the measured grounds. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { type Brook, brookGeometry, BrookMap, brookMaterial, BrookWindow, courses, crossings, townBrooks } from '../src/field3d/brook';
import { City } from '../src/field3d/city';
import { Ground, type GroundManifest, TERRAIN_FS } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { buildRoads, buildWorks, worksMaterial } from '../src/field3d/works';
import { groundOf, planOf, relief } from './relief';

const of = (id: string): GroundManifest => (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === id)!;
const read = async (id: string): Promise<{ g: Ground; run: Brook[] }> => {
  const m = of(id), { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  return { g, run: courses(g.streams(relief(m.files.streams))) };
};

describe('the brooks of a field', () => {
  it('run on unbroken, broader downstream, and end in the water of the greater one', async () => {
    for (const id of ['borodino', 'austerlitz']) {
      const { run } = await read(id);
      expect(run.length).toBeGreaterThan(100);
      let far = 0, mouths = 0;
      for (const b of run) {
        for (let k = 1; k < b.pts.length; k++) expect(Math.hypot(b.pts[k]!.x - b.pts[k - 1]!.x, b.pts[k]!.z - b.pts[k - 1]!.z)).toBeLessThan(24);
        expect(Math.max(...b.half)).toBeLessThan(8);
        expect(b.half[b.half.length - 1]!).toBeGreaterThan(b.half[0]!);
        if (!b.into) continue;
        mouths++;
        const e = b.pts[b.pts.length - 1]!, others = new BrookMap(run.filter((q) => q !== b));
        if (others.near(e.x, e.z) > 0) far++;
        if (mouths > 40) break;
      }
      expect(mouths).toBeGreaterThan(30);
      expect(far).toBe(0);
    }
  });

  it('is one ribbon of water and bank on the ground, light enough for a frame', async () => {
    const { g, run } = await read('borodino'), geo = brookGeometry(g, run), p = geo.getAttribute('position');
    for (let k = 0; k < p.count; k += 7) { const d = p.getY(k) - g.heightAt(p.getX(k), p.getZ(k)); expect(d).toBeGreaterThan(0); expect(d).toBeLessThan(1.6); }
    expect(geo.index!.count / 3).toBeLessThan(300_000);
  });

  /* L-130: the land folds between two points of a course, and a wedge of stubble stood across the water (up to 0.46 m over it) */
  it('has no ground standing through it, however the land folds, and still lies close to it', async () => {
    for (const id of ['borodino', 'austerlitz']) {
      const { g, run } = await read(id), geo = brookGeometry(g, run), p = geo.getAttribute('position').array, ix = geo.index!.array;
      let all = 0, over = 0, most = 0;
      for (let t = 0; t < ix.length; t += 3) for (const [u, v, w] of [[1 / 3, 1 / 3, 1 / 3], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5], [0.7, 0.15, 0.15], [0.15, 0.7, 0.15], [0.15, 0.15, 0.7]] as const) {
        const at = (k: number): number => p[ix[t]! * 3 + k]! * u + p[ix[t + 1]! * 3 + k]! * v + p[ix[t + 2]! * 3 + k]! * w, up = g.heightAt(at(0), at(2)) - at(1);
        all++; if (up > 0) { over++; most = Math.max(most, up); }
      }
      expect(over / all, id).toBeLessThan(0.0002); expect(most, id).toBeLessThan(0.12); geo.dispose();
    }
  }, 60000);
  it('is no hose: each bank gives way and draws in by itself, and both have the light of the field beside them', () => {
    const fs = brookMaterial({}).fragmentShader, m = /vec3 light = uSky \* ([.\d]+) \+ uSunColour \* \(min\(max\(uSun\.y, 0\.\) \/ \.08, 1\.\) \* lit \* ([.\d]+)\);/.exec(fs)!;
    const land = /amb \* \(([.\d]+) - [.\d]+ \* under\) \+ uSunColour \* \(rel \* ([.\d]+)/.exec(TERRAIN_FS)!;
    expect(m.slice(1).map(Number)).toEqual(land.slice(1).map(Number));
    for (const k of ['pinch', 'wide', 'bare']) expect(fs).toMatch(new RegExp(`float ${k} = [^;]*mix\\(surfNoise\\(p \\* ([.\\d]+) \\+ ([.\\d]+)\\), surfNoise\\(p \\* \\1 \\+ (?!\\2\\))[.\\d]+\\), side\\)`));
    expect(fs).toContain('ragged * near_');                         /* from the air it is an even thread again, or it would flicker */
  });

  it('tells how far the water is, and the grass one and the same window from any way there', async () => {
    const { run } = await read('borodino'), map = new BrookMap(run), b = run.reduce((a, q) => (Math.max(...q.half) > Math.max(...a.half) ? q : a)), k = b.pts.length >> 1, q = b.pts[k]!;
    expect(map.near(q.x, q.z)).toBeCloseTo(-b.half[k]!, 1);
    const n = b.pts[k + 1]!, l = Math.hypot(n.x - q.x, n.z - q.z), out = b.half[k]! + 2;
    expect(Math.abs(map.near(q.x - (n.z - q.z) / l * out, q.z + (n.x - q.x) / l * out) - 2)).toBeLessThan(0.7);
    const w = new BrookWindow(map), v = new BrookWindow(map);
    w.follow(q.x, q.z);
    v.follow(q.x + 900, q.z - 300); v.follow(q.x + 3, q.z + 1); v.follow(q.x, q.z);
    expect(v.rect.toArray()).toEqual(w.rect.toArray());
    expect([...(v.tex.image.data as Uint8Array)]).toEqual([...(w.tex.image.data as Uint8Array)]);
    expect((w.tex.image.data as Uint8Array).some((x) => x < 100)).toBe(true);
  });
});

describe('the plan’s roads', () => {
  it('lie face up (they were built face down: nobody ever saw the New Smolensk road)', async () => {
    const { g } = await read('borodino'), plan = readPlan(relief(planOf(of('borodino').files.ground)), g)!;
    const p = buildRoads(g, plan.roads.map((r) => ({ pts: r.pts, width: 8 }))).getAttribute('position');
    expect(p.count).toBeGreaterThan(3000);
    for (let k = 0; k < p.count; k += 3) expect((p.getZ(k + 1) - p.getZ(k)) * (p.getX(k + 2) - p.getX(k)) - (p.getX(k + 1) - p.getX(k)) * (p.getZ(k + 2) - p.getZ(k))).toBeGreaterThan(0);
  });

  it('and the villages’ houses are drawn from both sides, the normal turned to the eye', () => {
    const m = worksMaterial({});
    expect(m.side).toBe(THREE.DoubleSide);
    expect(m.fragmentShader).toContain('if (dot(n, uEye - vW) < 0.0) n = -n;');
  });

  it('go over the Kolocha and the Voyna by a bridge from bank to bank', async () => {
    const { g, run } = await read('borodino'), plan = readPlan(relief(planOf(of('borodino').files.ground)), g)!, map = new BrookMap(run);
    const over = crossings(run, plan.roads.map((r) => ({ pts: r.pts, width: 12 })));
    expect(over.length).toBeGreaterThanOrEqual(3); expect(over.length).toBeLessThan(8);
    expect(over.some((o) => Math.hypot((o.x + o.to.x) / 2 - 796, (o.z + o.to.z) / 2 + 1938) < 60)).toBe(true);
    for (const o of over) { expect(map.near((o.x + o.to.x) / 2, (o.z + o.to.z) / 2)).toBeLessThan(0); expect(map.near(o.x, o.z)).toBeGreaterThan(0); expect(map.near(o.to.x, o.to.z)).toBeGreaterThan(0); }
    expect(buildWorks(g, [], [], null, over).getAttribute('position').count).toBeGreaterThan(over.length * 100);
  });
});

describe('the brooks of a town', () => {
  it('keeps the Neglinnaya under the Kremlin, not the gullies among the houses; no house stands in it', async () => {
    const { g, run } = await read('moscow'), plan = readPlan(relief(planOf(of('moscow').files.ground)), g)!, kept = townBrooks(run, plan.city!.blocks);
    g.fitRiver();
    g.brooks = new BrookMap(kept);
    expect(kept.some((b) => b.pts.some((q) => Math.hypot(q.x + 286, q.z + 174) < 60))).toBe(true);
    const near = plan.city!.blocks.filter((b) => b.p.some((q) => Math.hypot(q.x - 67, q.z + 884) < 260));
    expect(near.length).toBeGreaterThan(3);
    const c = new City(g, { ...plan.city!, blocks: near }, { ...plan.masonry!, walls: [], towers: [], buildings: [] }, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
    expect(c.stats.houses).toBeGreaterThan(10);
    const at = (c.group.children[0] as THREE.Mesh).geometry.getAttribute('position');
    let deep = 0;
    for (let k = 0; k < at.count; k++) if (g.brooks.near(at.getX(k), at.getZ(k)) < -0.4) deep++;
    expect(deep / at.count).toBeLessThan(.001);
    c.dispose();
    for (const id of ['paris', 'petersburg']) {
      const t = await read(id), pl = readPlan(relief(planOf(of(id).files.ground)), t.g)!, [x, z] = id === 'paris' ? [2368, -784] : [-75, 685];
      const by = (l: Brook[]): boolean => l.some((b) => b.pts.some((q) => Math.hypot(q.x - x, q.z - z) < 80));
      expect(by(t.run)).toBe(true);
      expect(by(townBrooks(t.run, pl.city!.blocks))).toBe(false);
    }
  });
});
