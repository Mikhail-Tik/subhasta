/* BOARD L-31: the first picture of a town's film shows the town. Smolensk's stood 7.4 km off and showed a grey meadow, Moscow's was
   lost in an air made for looks along the streets. */
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { GROUNDS } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { CityCut } from '../src/field3d/citycut';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { sight } from '../src/field3d/sight';
import { clearOf } from '../src/field3d/view';
import { groundOf, planOf, relief } from './relief';

const ix = loadEra(era1812);
const filmOf = async (id: string) => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === id)!;
  const { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  const plan = readPlan(relief(planOf(m.files.ground)), g)!;
  return { g, plan, cut: new CityCut({ ground: g, battle: ix.battles.get(id)!, ix, masonry: plan.masonry, blazes: plan.blazes, built: null }) };
};

describe('the first picture of a town’s film', async () => {
  const { g, plan, cut } = await filmOf('smolensk');
  const wall = plan.masonry!.walls[0]!.pts, first = cut.shots[0]!;
  it('looks into Smolensk from above: near, the whole wall in the picture, nothing of the ground before it', () => {
    expect(first.kind).toBe('panorama');
    for (const u of [0, 0.5, 1]) {
      const p = first.pose(first.a, u), e = p.eye, L = Math.hypot(p.at.x - e.x, p.at.z - e.z), fx = (p.at.x - e.x) / L, fz = (p.at.z - e.z) / L;
      const half = Math.atan(Math.tan((p.fov * Math.PI) / 360) * 16 / 9) * 180 / Math.PI;
      const sides = wall.map((w) => { const x = w.x - e.x, z = w.z - e.z; return Math.abs(Math.atan2(x * fz - z * fx, x * fx + z * fz)) * 180 / Math.PI; });
      expect(sides.filter((a) => a < half).length / wall.length, `at ${u}`).toBeGreaterThan(0.8);
      const c = { x: wall.reduce((s, w) => s + w.x, 0) / wall.length, z: wall.reduce((s, w) => s + w.z, 0) / wall.length }, d = Math.hypot(c.x - e.x, c.z - e.z);
      expect(d).toBeLessThan(2500);
      expect((Math.atan2(e.y - g.heightAt(c.x, c.z), d) * 180) / Math.PI).toBeGreaterThan(3.5);
      const above = e.y - g.heightAt(e.x, e.z);
      expect(wall.every((w) => sight(g, null, e.x, e.z, above, w.x, w.z, 6).visible)).toBe(true);
    }
  });
  it('takes no panorama from a citadel’s wall, which says nothing of the town round it (Petersburg)', async () => {
    expect((await filmOf('petersburg')).cut.shots.some((s) => s.kind === 'panorama')).toBe(false);
  });
});

describe('the air of a town seen from afar', () => {
  it('is the streets’ own near the town and thins with the distance, without a step', () => {
    const d = 0.00055;
    expect(clearOf(d, 0)).toBe(1); expect(clearOf(d, 1400)).toBe(1);
    let was = 1;
    for (let far = 0; far < 12000; far += 50) { const k = clearOf(d, far); expect(k).toBeLessThanOrEqual(was); expect(was - k).toBeLessThan(0.05); was = k; }
    /* from the Sparrow Hills (6.8 km): the share of the town's own colour the air leaves (field3d/common.ts inAir) */
    const x = d * clearOf(d, 6760) * 6760;
    expect(Math.exp(-x * x - x * 0.32)).toBeGreaterThan(0.38);
  });
});
