/* BOARD L-21: a town whose plan is cut by its sheet does not end in a ruled line — the houses thin into gardens near the frame
   (field3d/city.ts City.fringe) and the common runs out past it (materials.ts townCommon). A walled town that stands whole on its
   sheet (Smolensk) keeps every house. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { City } from '../src/field3d/city';
import { Cover } from '../src/field3d/cover';
import { Ground, readGrounds, TERRAIN_FS } from '../src/field3d/ground';
import { OPEN_TONE_GLSL } from '../src/field3d/materials';
import { readPlan } from '../src/field3d/plan1812';
import { groundOf, planOf, relief } from './relief';

const town = async (id: string): Promise<{ g: Ground; plan: NonNullable<ReturnType<typeof readPlan>> }> => {
  const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === id)!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  return { g, plan: readPlan(relief(planOf(m.files.ground)), g)! };
};
const built = (t: Awaited<ReturnType<typeof town>>, within: number, most: number): City => {
  const r = t.plan.city!.paving!.rect;
  const blocks = t.plan.city!.blocks.filter((b) => b.p.some((q) => Math.min(q.x - r[0], r[2] - q.x, q.z - r[1], r[3] - q.z) < within)).slice(0, most);
  const c = new City(t.g, { ...t.plan.city!, blocks }, null, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
  c.dispose();
  return c;
};

describe('the edge of a Russian town', async () => {
  const [moscow, smolensk] = await Promise.all([town('moscow'), town('smolensk')]);
  it('thins the houses of Moscow into gardens near its frame, the same every time, and says so', () => {
    const a = built(moscow, 100, 60), b = built(moscow, 100, 60);
    expect(a.stats.gardens).toBeGreaterThan(20);
    expect(b.stats).toEqual(a.stats);
    expect(a.note).toMatch(/реконструкция: какие участки стояли открытыми/);
  });
  it('leaves every house of Smolensk where it stood', () => {
    const c = built(smolensk, Infinity, 60);
    expect(c.stats.houses).toBeGreaterThan(100); expect(c.stats.gardens).toBe(0); expect(c.note).not.toMatch(/стояли открытыми/);
  });
  it('lays the common past the frame in the ground and in the grass by one rule', () => {
    expect(OPEN_TONE_GLSL).toContain('float townCommon(vec2 p, vec4 rect)');
    expect(TERRAIN_FS).toContain('townCommon(p, uCityRect)');
  });
});

/* BOARD L-22: what the radar finds round a city today is roofs; only a document may draw a wood there (as tools/horizon.py CITY_KM) */
describe('the land round a city', async () => {
  const paris = await town('paris'), field = await town('borodino');
  it('is fields, not a wood of today\'s roofs', () => {
    let roofs = 0; for (const m of paris.g.marks) roofs += m & 1;
    expect(roofs / paris.g.marks.length).toBeGreaterThan(0.6);   // the radar's bump is there …
    expect(new Cover(paris.g, { villages: [], works: [] }, paris.plan).shares.wood).toBe(0);   // … and no wood comes of it
  });
  it('leaves the woods of a battlefield alone', () => expect(new Cover(field.g, { villages: [], works: [] }, field.plan).shares.wood).toBeGreaterThan(0.03));
});
