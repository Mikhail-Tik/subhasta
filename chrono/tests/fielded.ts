/* A field with its army as the page builds them (field3d/view.ts): the river, the roads and bridges, the earthworks, the villages with their yards, what grows there. A test that asks where men
   stand and what they do to the second needs all of it: a wood or a house moves a battalion's way, and with it the minute it comes. */
import * as THREE from 'three';
import type { EraIndex } from '../src/core/era';
import { GROUNDS } from '../src/data/eras';
import { Army } from '../src/field3d/army';
import { BrookMap, courses, townBrooks } from '../src/field3d/brook';
import { Cover } from '../src/field3d/cover';
import { RoadNet } from '../src/field3d/crossing';
import { Crowd } from '../src/field3d/crowd';
import { Ground, readGrounds } from '../src/field3d/ground';
import { type PlanLayer, readPlan } from '../src/field3d/plan1812';
import { gunsTold } from '../src/field3d/shared/banquette';
import type { Work } from '../src/field3d/works';
import { layOut, shelterOf, type Village, villagesOf } from '../src/field3d/village';
import { FRINGE } from '../src/field3d/city';
import { groundOf, planOf, relief } from './relief';

export interface Fielded { g: Ground; crowd: Crowd; army: Army; plan: PlanLayer | null; works: Work[]; cover: Cover; laid: (Village & { laid: ReturnType<typeof layOut>[number]['laid'] })[] }
export async function fielded(ix: EraIndex, id: string): Promise<Fielded> {
  const m = readGrounds(GROUNDS['war-1812']).find((q) => q.battleId === id)!, b = ix.battles.get(id)!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  let raw: unknown = null, water: unknown = null;
  try { raw = relief(planOf(m.files.ground)); } catch { /* a field without a plan */ }
  try { water = relief(m.files.ground.replace(/-ground\.(json|png)$/, '-streams.json')); } catch { /* nor its brooks */ }
  if ((raw as { city?: unknown } | null)?.city) g.fitRiver();
  const plan = raw ? readPlan(raw, g, b.date.start) : null, run = water ? courses(g.streams(water as Parameters<Ground['streams']>[0])) : [];
  g.brooks = new BrookMap(plan?.city ? townBrooks(run, plan.city.blocks) : run);
  g.roads = RoadNet.of(g, plan?.masonry ?? null, plan?.city?.march);
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  crowd.add({ id: 'scale', name: 'scale', kind: 'foot', men: 500, files: 167, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 36, headgear: 'kiver', palette: 0, stride: 0.7 });
  const at = (p: { lat: number; lng: number }): { x: number; z: number } => g.toLocal(p.lat, p.lng), units = b.units.map((u) => ({ side: u.side, at: u.positions.map((p) => at(p.coord)) }));
  /* whose ground it is, and where his enemy is (view.ts sideAt(), facing()) */
  const facing = (x: number, z: number): number => {
    const side = units.flatMap((u) => u.at.map((q) => ({ side: u.side, d: Math.hypot(q.x - x, q.z - z) }))).sort((p, q) => p.d - q.d)[0]?.side;
    let pts = b.hq.filter((q) => { const s = q.personId ? ix.people.get(q.personId)?.side : undefined; return !!s && s !== side; }).map((q) => at(q.coord));
    if (!pts.length) pts = units.filter((u) => u.side !== side).flatMap((u) => u.at);
    return pts.length ? Math.atan2(pts.reduce((n, q) => n + q.x, 0) / pts.length - x, -(pts.reduce((n, q) => n + q.z, 0) / pts.length - z)) : 0;
  };
  const placed = b.features.filter((f) => f.point), forts = placed.filter((f) => f.kind === 'fleche' || f.kind === 'battery' || f.kind === 'redoubt');
  const works: Work[] = forts.map((f) => { const q = at(f.point!); return { kind: f.kind === 'fleche' ? 'fleche' : f.kind === 'battery' ? 'lunette' : 'redoubt', ...q, yaw: facing(q.x, q.z), trace: f.line && f.line.length >= 2 ? f.line.map(at) : undefined, palisade: /палисад/i.test(f.placed), ...gunsTold(f.placed) }; });
  const laid = plan ? layOut(villagesOf(plan), (x, z) => g.heightAt(x, z), plan.roads, (x, z) => !!g.river && g.waterAt(x, z) > 0.05) : [];
  const cover = new Cover(g, {
    villages: [...(plan?.villages ?? []).map((v) => ({ x: v.x, z: v.z, r: 200 })), ...placed.filter((f) => (f.kind === 'village' || f.kind === 'town') && !plan?.villages.some((v) => v.id === f.id)).map((f) => ({ ...at(f.point!), r: 200 }))],
    works: placed.filter((f) => ['fleche', 'redoubt', 'battery', 'height'].includes(f.kind)).map((f) => ({ ...at(f.point!), r: 260 })), clear: plan?.city?.paving?.rect, ...(plan?.city?.style === 'paris' ? { fade: FRINGE } : {}),
  }, plan);
  const army = new Army(b, g, crowd, ix, 1, works, plan?.city ? [] : laid.flatMap((v) => v.laid.yards), cover, plan?.masonry, laid.flatMap((v) => v.laid.lots.map((q) => shelterOf(q, q.garden ?? v.houses <= 20))));
  army.woods(cover);
  return { g, crowd, army, plan, works, cover, laid };
}
