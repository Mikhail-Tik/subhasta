/* BOARD L-69: a unit whose road crosses a river goes over the field's bridge — on the plan (core/battle.ts legWays) and on the
   ground (field3d/crossing.ts, army.ts, crowd.ts) — and through the gate and between the houses, not over the river's bed. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { legWays, unitsAt } from '../src/core/battle';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { Army, type ArmyUnit } from '../src/field3d/army';
import { City } from '../src/field3d/city';
import { deckOf, onWay, RoadNet, WAY_POINTS, WayLine, type Ways } from '../src/field3d/crossing';
import { Crowd, type UnitPose } from '../src/field3d/crowd';
import { Ground } from '../src/field3d/ground';
import type { GroundManifest } from '../src/field3d/manifest';
import { readPlan } from '../src/field3d/plan1812';
import { groundOf, planOf, relief } from './relief';

const ix = loadEra(era1812), OVER = ['smol-ru-4', 'smol-ru-17-jaegers'];
interface Inside { track(a: ArmyUnit): { ways: { over?: { way: number; form: number; off: number; v: number; came: number } }[][] }; ways: Ways }
interface Men { alive: number[]; manAt(row: number, n: number, out: Float64Array): boolean }

/** a way over the bridge, not one of a column that winds between the others on the field (L-76) */
const onDeckWay = (inside: Inside, way: number): boolean => !inside.ways.lines[way]!.across && inside.ways.lines[way]!.p.some((q) => q.y > -9000);

const field = async (id: string) => {
  const b = ix.battles.get(id)!, m = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === id)!, { heights, marks } = await groundOf(m);
  const g = new Ground(m, heights, marks);
  g.fitRiver();
  const plan = readPlan(relief(planOf(m.files.ground)), g, b.date.start)!;
  g.roads = RoadNet.of(g, plan.masonry, plan.city?.march);
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  const army = new Army(b, g, crowd, ix, 1, [], [], undefined, plan.masonry);
  return { b, g, plan, crowd, army, inside: army as unknown as Inside, men: crowd as unknown as Men };
};
const smolensk = field('smolensk');

describe('a leg over a bridge, on the plan', () => {
  it('goes to the bridge, over it and on; every other leg goes straight', () => {
    const found: string[] = [];
    for (const [id, b] of ix.battles) for (const u of b.units) legWays(b, u).forEach((w) => { if (w.via) found.push(`${id} ${u.id}`); });
    expect(found.filter((q) => q.startsWith('smolensk ')).sort()).toEqual(OVER.map((q) => `smolensk ${q}`).sort());
  });
  it('the marker stands on the bridge in the middle of the crossing and never leaves the leg at once', () => {
    const b = ix.battles.get('smolensk')!, bridge = b.features.find((f) => f.kind === 'bridge' && f.line)!, k = 111195, c = Math.cos(b.centre.lat * Math.PI / 180);
    const u = b.units.find((q) => q.id === 'smol-ru-4')!, [i, w] = legWays(b, u).map((q, j) => [j, q] as const).find(([, q]) => q.via)!;
    expect(w.via!.length).toBe(2);
    const day = Date.parse(`${b.date.start.slice(0, 10)}T00:00:00Z`), all = u.positions.map((q) => ({ m: (Date.parse(`${(q.date ?? b.date.start).slice(0, 10)}T${q.time}:00Z`) - day) / 60000 })).sort((x, y) => x.m - y.m);
    const t0 = all[i]!.m, t1 = all[i + 1]!.m;
    let near = Infinity, was: { lat: number; lng: number } | null = null, step = 0;
    for (let t = t0; t <= t1; t += 0.25) {
      const q = unitsAt(b, t).find((x) => x.u.id === u.id)!;
      for (const p of bridge.line!) near = Math.min(near, Math.hypot((q.lat - p.lat) * k, (q.lng - p.lng) * k * c));
      if (was) step = Math.max(step, Math.hypot((q.lat - was.lat) * k, (q.lng - was.lng) * k * c));
      was = q;
    }
    expect(near).toBeLessThan(25);
    expect(step).toBeLessThan(40);
  });
});

describe('the way as a line', () => {
  it('a man far down the column follows its head round the corner, at his own distance', () => {
    const l = new WayLine([{ x: 0, z: 0 }, { x: 0, z: -200 }, { x: 150, z: -200 }]);
    for (let s = 1; s < l.length; s += 1) { const a = l.at(s - 1), q = l.at(s); expect(Math.hypot(q.x - a.x, q.z - a.z)).toBeLessThanOrEqual(1.0001); expect(Math.hypot(q.x - a.x, q.z - a.z)).toBeGreaterThan(0.9); expect(Math.abs(q.yaw - a.yaw)).toBeLessThan(0.12); }
    expect(l.length).toBeLessThan(350); expect(l.length).toBeGreaterThan(330);
  });
  it('holds no more points than the texture, and the same ones each time', async () => {
    const { inside } = await smolensk;
    expect(inside.ways.lines.length).toBeGreaterThan(8);
    for (const l of inside.ways.lines) { expect(l.p.length).toBeLessThanOrEqual(WAY_POINTS); l.p.forEach((q, i) => { if (i) expect(q.s).toBeGreaterThan(l.p[i - 1]!.s); }); }
  });
});

describe('the troops over the Dnieper', () => {
  it('nobody of them walks in the river, through a wall or a house', { timeout: 60000 }, async () => {
    const { b, g, plan, crowd, army, inside, men } = await smolensk;
    const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } }, plan.blazes);
    const eye = new THREE.Vector3(1e6, 0, 0), out = new Float64Array(2), wrong: string[] = [], decks = g.roads!.decks;
    let onDeck = 0, looked = 0;
    for (const id of OVER) {
      const a = army.units.find((q) => q.u.id === id)!, T = inside.track(a), i = T.ways.findIndex((w) => w.some((q) => q.over && onDeckWay(inside, q.over.way))), ways = T.ways[i]!;
      const from = Math.min(...ways.map((w) => w.over!.off)), to = Math.max(...ways.map((w) => w.over!.came));
      for (let t = from; t <= to; t += 41) {
        army.update(t, eye);
        a.parts.forEach((p, k) => {
          const o = ways[k]!.over!, pose = crowd.pose(p.row), n = Math.round(pose.alive * p.men);
          if (!n || t < o.off || t > o.came) return;
          men.alive[p.row] = n;
          for (let j = 0; j < n; j += 13) {
            if (!men.manAt(p.row, j, out)) continue;
            const [x, z] = out as unknown as [number, number];
            looked++;
            if (g.waterAt(x, z) > 0.36) {
              const d = decks.find((q) => { const s = (x - q.a.x) * q.ux + (z - q.a.z) * q.uz; return s > -1 && s < q.len + 1 && Math.abs((x - q.a.x) * -q.uz + (z - q.a.z) * q.ux) < q.half; });
              if (d) onDeck++; else wrong.push(`${id} ${p.kind} ${k}/${j} at ${Math.round(t)}: in the water, ${x.toFixed(0)}, ${z.toFixed(0)}`);
            }
            if (city.solidAt(x, z)) wrong.push(`${id} ${p.kind} ${k}/${j} at ${Math.round(t)}: in a wall or a house, ${x.toFixed(0)}, ${z.toFixed(0)}`);
          }
        });
      }
    }
    void b;
    expect(looked).toBeGreaterThan(5000); expect(onDeck).toBeGreaterThan(200);
    expect(wrong.length, wrong.slice(0, 12).join('\n')).toBe(0);
  });
  it('they stand on the deck the works draw', async () => {
    const { g, plan, inside } = await smolensk;
    const bridge = plan.masonry!.buildings.find((q) => q.kind === 'bridge' && q.to && !q.logs)!, d = deckOf(g, bridge);
    const over = inside.ways.lines.filter((_, w) => onDeckWay(inside, w));
    expect(over.length).toBeGreaterThan(10);
    for (const l of over) {
      const on = l.p.filter((q) => q.y > -9000);
      expect(on.length).toBe(4);
      expect(on[1]!.y).toBeCloseTo(d.top, 6); expect(on[2]!.y).toBeCloseTo(d.top, 6);
      const q = l.at((on[1]!.s + on[2]!.s) / 2), s = onWay(l, (on[1]!.s + on[2]!.s) / 2, { kind: 'foot', files: 1, fileSpacing: 0.7 } as never, 'route' as never, 0, { x: 0, z: 0 });
      expect(Math.hypot(q.x - (d.a.x + d.b.x) / 2, q.z - (d.a.z + d.b.z) / 2)).toBeLessThan(1);
      expect(Math.hypot(s.x - q.x, s.z - q.z)).toBeLessThan(1);
    }
  });
  it('the parts go one after another, at one marching pace, and are there by the record', async () => {
    const { army, inside } = await smolensk;
    const a = army.units.find((q) => q.u.id === 'smol-ru-4')!, T = inside.track(a), i = T.ways.findIndex((w) => w.some((q) => q.over && onDeckWay(inside, q.over.way))), ways = T.ways[i]!;
    const heads = a.parts.flatMap((p, k) => (p.kind === 'foot' || p.kind === 'gun' ? [ways[k]!.over!] : []));
    expect(new Set(heads.map((o) => o.v)).size).toBe(1);
    expect(heads[0]!.v).toBeGreaterThan(0.8); expect(heads[0]!.v).toBeLessThan(1.4);
    expect(new Set(heads.map((o) => Math.round(o.off))).size).toBe(heads.length);
    const r = (army as unknown as { plans: Map<string, { recs: { m: number }[] }> }).plans.get(a.u.id)!.recs;
    for (const o of heads) expect(o.came).toBeLessThanOrEqual(r[i + 1]!.m * 60 + 1);
  });
  it('the same second gives the same frame, from whatever side it is come to', async () => {
    const { army, crowd } = await smolensk, a = army.units.find((q) => q.u.id === 'smol-ru-4')!, eye = new THREE.Vector3(0, 0, 0), T = 2440 * 60 + 17;
    const at = (): UnitPose[] => { army.update(T, eye); return a.parts.map((p) => ({ ...crowd.pose(p.row) })); };
    army.update(2300 * 60, eye); const x = at(); army.update(2500 * 60, eye);
    expect(at()).toEqual(x);
  });
});
