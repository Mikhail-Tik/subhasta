/* BOARD L-69: a unit whose road crosses a river goes over the field's bridge — on the plan (core/battle.ts legWays) and on the
   ground (field3d/crossing.ts, army.ts, crowd.ts) — and through the gate and between the houses, not over the river's bed. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { DRILL, legWays, unitsAt } from '../src/core/battle';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { Army, type ArmyUnit } from '../src/field3d/army';
import { City } from '../src/field3d/city';
import { deckOf, FILING_GLSL, onWay, RoadNet, WAY_POINTS, WayLine, type Ways } from '../src/field3d/crossing';
import { Crowd, type UnitPose } from '../src/field3d/crowd';
import { Ground } from '../src/field3d/ground';
import type { GroundManifest } from '../src/field3d/manifest';
import { campFires } from '../src/field3d/night';
import { readPlan } from '../src/field3d/plan1812';
import { floatDeck } from '../src/field3d/shared/floatbridge';
import { fordDeck } from '../src/field3d/shared/ford';
import { within } from '../src/field3d/shared/rampart';
import { groundOf, planOf, relief } from './relief';

const ix = loadEra(era1812), RU = (all: string): string[] => all.split(' ').map((q) => `smol-ru-${q}`);
/* L-69: the help sent over on 17 August; L-119: Raevsky's corps and Bagration's grenadiers relieved in the night to it; and the garrison that left the town in the night to 18 August */
const RELIEVED = RU('12-mstislavl 26-bastion 26-krasninskoe 2gren cav-left'), LEFT = RU('24 24-bastion 27 27-roslavl 3 4 6jaeger 7 bridge skalon 17-jaegers'), OVER = [...RELIEVED, 'smol-ru-4', ...LEFT];
/* L-123: and in the morning the Württembergers of Ney's corps wade below the town (shared/ford.ts) */
const WADED = ['smol-fr-wurttemberg', 'smol-fr-wurttemberg-first'];
interface Over { way: number; form: number; off: number; v: number; came: number; at?: number }
interface Inside { plans: Map<string, { recs: { m: number }[]; legs: { over: unknown }[] }>; track(a: ArmyUnit): { ways: { over?: Over }[][] }; ways: Ways }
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
    expect(found.filter((q) => q.startsWith('smolensk ')).sort()).toEqual([...OVER, ...WADED].map((q) => `smolensk ${q}`).sort());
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
    const eye = new THREE.Vector3(1e6, 0, 0), out = new Float64Array(2), wet: string[] = [], wrong: string[] = [], decks = g.roads!.decks;
    let onDeck = 0, looked = 0;
    for (const a of army.units) for (const ways of inside.track(a).ways) {
      const id = a.u.id, all = ways.flatMap((w) => (w.over && (onDeckWay(inside, w.over.way) || a.u.side === 'russia') ? [w.over] : []));
      if (!all.length) continue;
      const from = Math.min(...all.map((o) => o.off)), to = Math.max(...all.map((o) => o.came));
      for (let t = from; t <= to; t += 61) {
        army.update(t, eye);
        a.parts.forEach((p, k) => {
          const o = ways[k]!.over, pose = crowd.pose(p.row), n = Math.round(pose.alive * p.men);
          if (!o || p.wall || !n || t < o.off || t > o.came) return;
          men.alive[p.row] = n;
          for (let j = 0; j < n; j += 17) {
            if (!men.manAt(p.row, j, out)) continue;
            const [x, z] = out as unknown as [number, number];
            looked++;
            if (g.waterAt(x, z) > 0.36) {
              const d = decks.find((q) => { const s = (x - q.a.x) * q.ux + (z - q.a.z) * q.uz; return s > -1 - Math.hypot(q.fa.x - q.a.x, q.fa.z - q.a.z) && s < q.len + 1 + Math.hypot(q.fb.x - q.b.x, q.fb.z - q.b.z) && Math.abs((x - q.a.x) * -q.uz + (z - q.a.z) * q.ux) < q.half; });
              if (d) onDeck++; else wet.push(`${id} ${p.kind} ${k}/${j} at ${Math.round(t)}: in the water, ${x.toFixed(0)}, ${z.toFixed(0)}`);
            }
            if (city.solidAt(x, z)) wrong.push(`${id} ${p.kind} ${k}/${j} at ${Math.round(t)}: in a wall or a house, ${x.toFixed(0)}, ${z.toFixed(0)}`);
          }
        });
      }
    }
    void b;
    expect(looked).toBeGreaterThan(100000); expect(onDeck).toBeGreaterThan(2000);
    /* nobody in the river (a horse in a brook far from the town is no harm); in the narrow lanes one man in a thousand brushes the corner of a house as the column turns */
    expect(wet.length / looked, wet.slice(0, 12).join('\n')).toBeLessThan(0.0001);
    expect(wet.filter((q) => !/ horse /.test(q))).toEqual([]);
    expect(wrong.length / looked, wrong.slice(0, 12).join('\n')).toBeLessThan(0.001);
    expect(wrong.filter((q) => q.startsWith('smol-ru-4 ') || q.startsWith('smol-ru-17-jaegers ')).length, wrong.join('\n')).toBeLessThan(10);
  });
  it('they stand on the deck the works draw', async () => {
    const { g, plan, inside } = await smolensk;
    const bridge = plan.masonry!.buildings.find((q) => q.kind === 'bridge' && q.to && !q.logs)!, all = [deckOf(g, bridge), ...plan.masonry!.floats!.map((q) => floatDeck(g, q)), ...plan.masonry!.fords!.map((q) => fordDeck(g, q))], used = new Set<number>();
    const over = inside.ways.lines.filter((_, w) => onDeckWay(inside, w));
    expect(over.length).toBeGreaterThan(100);
    for (const l of over) {
      const on = l.p.filter((q) => q.y > -9000), n = all.findIndex((q) => Math.hypot((q.a.x + q.b.x) / 2 - (on[1]!.x + on[2]!.x) / 2, (q.a.z + q.b.z) / 2 - (on[1]!.z + on[2]!.z) / 2) < 1), d = all[n]!;
      expect(n).toBeGreaterThanOrEqual(0); used.add(n);
      expect(on.length).toBe(4);
      expect(on[1]!.y).toBeCloseTo(d.top, 6); expect(on[2]!.y).toBeCloseTo(d.top, 6);
      const q = l.at((on[1]!.s + on[2]!.s) / 2), s = onWay(l, (on[1]!.s + on[2]!.s) / 2, { kind: 'foot', files: 1, fileSpacing: 0.7 } as never, 'route' as never, 0, { x: 0, z: 0 });
      expect(Math.hypot(q.x - (d.a.x + d.b.x) / 2, q.z - (d.a.z + d.b.z) / 2)).toBeLessThan(1);
      expect(Math.hypot(s.x - q.x, s.z - q.z)).toBeLessThan(1);
    }
    /* the pile bridge, both bridges of boats and the ford */
    expect([...used].sort()).toEqual([0, 1, 2, 3]);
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

/* L-119: «the town was left with order, speed and in the greatest silence» (G. de Chambray, t. 1, 1825, p. 317—318, the editors' translation) */
describe('the night the town was left', () => {
  const D = 86400, H = 3600, eye = new THREE.Vector3(1e6, 0, 0);
  it('at five in the morning of 18 August there is nobody of the garrison in the town, on its wall or on this bank', { timeout: 60000 }, async () => {
    const { plan, army } = await smolensk, ring = plan.masonry!.walls.find((w) => w.guard)!.pts, left = new Set(LEFT), still: string[] = [];
    let men = 0;
    army.update(2 * D + 5 * H, eye);
    for (const a of army.units) {
      if (!left.has(a.u.id)) continue;
      for (const p of a.parts) { const st = army.menOf(p); if (!st) continue; for (let k = 0; k < st.alive; k += 7) { const q = st.at(k); men++; if (within(ring, q.x, q.z) || q.z > -1000) still.push(`${a.u.id} ${p.kind} ${q.x.toFixed(0)}, ${q.z.toFixed(0)}`); } }
    }
    expect(men).toBeGreaterThan(1500); expect(still.slice(0, 8)).toEqual([]);
    /* and at midnight they are all there */
    army.update(2 * D, eye);
    const there = army.units.filter((a) => left.has(a.u.id)).flatMap((a) => a.parts).filter((p) => p.kind === 'foot').filter((p) => { const q = army.menOf(p)?.at(0); return !!q && q.z > -1000; });
    expect(there.length).toBeGreaterThan(40);
  });
  it('they go over one after another: no two columns are on one bridge at once, and nobody on a bridge of boats that is not laid yet or is taken up', async () => {
    const { g, army, inside } = await smolensk, on = g.roads!.decks.map(() => [] as { who: string; from: number; to: number }[]);
    for (const a of army.units) for (const ways of inside.track(a).ways) {
      const seen = new Set<Over>();
      ways.forEach(({ over: o }, k) => {
        if (!o || seen.has(o) || !onDeckWay(inside, o.way)) return;
        seen.add(o);
        const l = inside.ways.lines[o.way]!, p = l.p.filter((q) => q.y > -9000), n = g.roads!.decks.findIndex((d) => Math.hypot((d.a.x + d.b.x) / 2 - (p[1]!.x + p[2]!.x) / 2, (d.a.z + d.b.z) / 2 - (p[1]!.z + p[2]!.z) / 2) < 1);
        on[n]!.push({ who: `${a.u.id}:${k}`, from: o.off + (p[0]!.s - (o.at ?? 0)) / o.v, to: o.off + (p[3]!.s - (o.at ?? 0)) / o.v });
      });
    }
    g.roads!.decks.forEach((d, n) => {
      const all = on[n]!.sort((p, q) => p.from - q.from);
      expect(all.length).toBeGreaterThan(d.ford ? 4 : 20);
      /* the head of the next comes to the ramp when the last man of the one before has left its foot behind: half a minute and more later */
      for (let i = 1; i < all.length; i++) expect(all[i]!.from - all[i - 1]!.from, `${all[i - 1]!.who} and ${all[i]!.who}`).toBeGreaterThan(30);
      if (d.until !== undefined) for (const q of all) { expect(q.from, q.who).toBeGreaterThanOrEqual(d.from! * 60); expect(q.to, q.who).toBeLessThan(d.until * 60); }
    });
    expect(g.roads!.decks.filter((d) => d.until !== undefined).length).toBe(2);
  });
  it('a column whose way another one crosses or joins lets it by: they do not go through one another', async () => {
    const { army, crowd } = await smolensk, men = crowd as unknown as { alive: number[]; manAt(row: number, n: number, out: Float64Array): boolean }, out = new Float64Array(2);
    let all = 0, over = 0;
    for (const m of [1619, 2445, 2457, 2466, 2966, 2977, 2988, 2999, 3010]) {
      army.update(m * 60, eye);
      const cells = new Map<number, number[]>(), X: number[] = [], Z: number[] = [], who: number[] = [];
      let body = 0;
      for (const a of army.units) if (a.u.side === 'russia') for (const p of a.parts) {
        if (p.wall || (p.kind !== 'foot' && p.kind !== 'skirm')) continue;
        body++; men.alive[p.row] = Math.round(crowd.pose(p.row).alive * p.men);
        for (let j = 0; j < men.alive[p.row]!; j++) if (men.manAt(p.row, j, out)) { X.push(out[0]!); Z.push(out[1]!); who.push(body); }
      }
      const hit = new Uint8Array(X.length);
      for (let i = 0; i < X.length; i++) {
        const cx = Math.floor(X[i]! / 0.5), cz = Math.floor(Z[i]! / 0.5), k = cx * 1000003 + cz;
        for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const o of cells.get((cx + u) * 1000003 + cz + v) ?? []) if (who[o] !== who[i] && Math.hypot(X[o]! - X[i]!, Z[o]! - Z[i]!) < 0.42) hit[o] = hit[i] = 1;
        const c = cells.get(k); if (c) c.push(i); else cells.set(k, [i]);
      }
      all += X.length; for (const h of hit) over += h;
    }
    expect(all).toBeGreaterThan(200000); expect(over / all).toBeLessThan(0.0005);
  });
  it('who forms among the houses forms on his way, not behind the place it begins from, and not an hour before his turn', async () => {
    const { g, army, inside } = await smolensk;
    let ahead = 0;
    for (const a of army.units) for (const ways of inside.track(a).ways) ways.forEach(({ over: o }, k) => {
      if (!o || a.parts[k]!.wall || inside.ways.lines[o.way]!.across || a.parts[k]!.kind !== 'foot') return;
      const b = inside.ways.lines[o.way]!.p[0]!;
      if (g.roads!.inTown(b) && o.at) ahead++;
      expect(o.off - o.form).toBeLessThanOrEqual(DRILL.form + 0.01);
    });
    expect(ahead).toBeGreaterThan(20);
  });
  it('those on the wall go along its walk to a tower, down in it and out of its door on the ground', async () => {
    const { g, plan, army, inside } = await smolensk, ring = plan.masonry!.walls.find((w) => w.guard)!.pts, posts = army.units.flatMap((a) => a.parts.filter((p) => p.wall));
    expect(posts.length).toBe(5);
    for (const { wall: w } of posts) {
      const l = inside.ways.lines[w!.leaves!.way]!, up = l.p[0]!, out = w!.down!.out, door = l.p.findIndex((q) => Math.hypot(q.x - out.x, q.z - out.z) < 0.5);
      expect(l.across).toBe(true); expect(l.p.length).toBeLessThanOrEqual(WAY_POINTS);
      expect(up.y - g.heightAt(up.x, up.z)).toBeGreaterThan(6);
      expect(door).toBeGreaterThan(0); expect(Math.abs(l.p[door - 1]!.y - g.heightAt(l.p[door - 1]!.x, l.p[door - 1]!.z))).toBeLessThan(0.5); expect(l.p[door]!.y).toBeLessThan(-9000);
      expect(w!.down!.tower.gate).toBeFalsy(); expect(within(ring, out.x, out.z)).toBe(true);
      /* nobody steps off a height: down in the tower, never faster than its stairs go */
      for (let i = 1; i < door; i++) { const a = l.p[i - 1]!, q = l.p[i]!, by = `${i}: ${a.x.toFixed(0)}, ${a.z.toFixed(0)} at ${a.y.toFixed(1)} to ${q.x.toFixed(0)}, ${q.z.toFixed(0)} at ${q.y.toFixed(1)}`; if (a.y - q.y > 1 && a.y - q.y > 0.4 * Math.hypot(q.x - a.x, q.z - a.z)) expect(Math.hypot(((a.x + q.x) / 2) - w!.down!.tower.x, ((a.z + q.z) / 2) - w!.down!.tower.z), by).toBeLessThan(9); }
    }
    /* two battalions never go down one tower at once: the second waits for the first */
    const by = new Map<string, number[]>();
    for (const { wall: w } of posts) by.set(w!.down!.tower.name, [...(by.get(w!.down!.tower.name) ?? []), w!.leaves!.off]);
    for (const all of by.values()) expect(new Set(all).size).toBe(all.length);
  });
  it('a unit\'s sign goes with its men, and the line on the ground shows the road they take, over the bridge they go by', async () => {
    const { b, g, army, crowd, inside } = await smolensk, far: string[] = [];
    let signs = 0;
    for (let m = 1575; m < 3120; m += 7) {
      army.update(m * 60, eye);
      for (const x of unitsAt(b, m)) {
        const a = army.units.find((q) => q.u.id === x.u.id)!, own = a.parts.filter((p) => p.kind !== 'crew' && p.kind !== 'team').map((p) => crowd.pose(p.row)), plan = inside.plans.get(x.u.id)!, i = plan.legs.findIndex((_, k) => m >= plan.recs[k]!.m + 2 && m <= plan.recs[k + 1]!.m - 2);
        if (i < 0 || !plan.legs[i]!.over) continue;
        const p = g.toLocal(x.lat, x.lng), h = army.heldBack(x), d = Math.min(...own.map((q) => Math.hypot(q.x - p.x - h.x, q.z - p.z - h.z)));
        signs++; if (d > 1) far.push(`${x.u.id} at ${m}: ${d.toFixed(0)} m`);
      }
    }
    expect(signs).toBeGreaterThan(200); expect(far.slice(0, 8)).toEqual([]);
    /* some go by the boats, some by the piles: each line crosses the river on one of the three decks */
    const used = new Set<number>();
    for (const id of LEFT) {
      const q = army.roads(id, 2 * D + 6 * H)!; expect(q.goes).toEqual([]);
      const on = q.came.filter((p) => g.roads!.decks.some((d) => Math.hypot(p.x - d.a.x, p.z - d.a.z) < 1));
      expect(on.length, id).toBeGreaterThan(0);
      for (const p of on) { const n = g.roads!.decks.findIndex((d) => Math.min(Math.hypot(p.x - d.a.x, p.z - d.a.z), Math.hypot(p.x - d.b.x, p.z - d.b.z)) < 1); if (n >= 0) used.add(n); }
    }
    expect(used.size).toBeGreaterThan(1);
    expect(army.roads('smol-fr-davout', 2 * D)).toBeNull();
  });
  it('the figures turn to the right into their files as the reckoning has it', () => {
    const src = FILING_GLSL.replace(/float filing\(float n, float turned\)/, 'return function(n, turned)'), glsl = new Function('clamp', 'fract', src)((x: number, a: number, c: number) => Math.min(c, Math.max(a, x)), (x: number) => x - Math.floor(x)) as (n: number, t: number) => number;
    const l = WayLine.along([{ x: 0, z: 0, s: 0, y: 5, yaw: 0, narrow: 1 }, { x: 100, z: 0, s: 100, y: 5, yaw: 0, narrow: 1 }]);
    for (const t of [0, 0.2, 0.5, 0.8, 1]) for (let n = 0; n < 40; n++) expect(onWay(l, 50, { kind: 'foot', files: 100, fileSpacing: 0.7 } as never, 'line' as never, n, { x: 0, z: 0 }, t).yaw).toBeCloseTo(glsl(n, t), 6);
    expect(glsl(3, 0)).toBe(0); expect(glsl(3, 1)).toBeCloseTo(Math.PI / 2, 5);
  });
  it('by dark nobody fires, and the besiegers lie by their fires round the town, none of them at the foot of the wall', async () => {
    const { b, g, plan, army, crowd } = await smolensk, shots = (sec: number): string[] => { army.update(sec, eye); return army.units.flatMap((a) => a.parts.filter((p) => crowd.pose(p.row).gait === 'fire').map((p) => `${a.u.id} ${p.kind}`)); };
    for (const t of [22, 24, 26, 28, D / H + 22, D / H + 24, D / H + 26, D / H + 28]) expect(shots(t * H), `${t} h`).toEqual([]);
    expect(shots(D + 17.5 * H).length).toBeGreaterThan(5);
    const walls = plan.masonry!.walls, fires = campFires(b, g as never, new Map(army.units.map((a) => [a.u.id, a.men])), walls).filter((f) => f.night === 2), ring = walls.find((w) => w.guard)!.pts;
    const near = fires.filter((f) => f.z > -1000 && Math.hypot(f.x, f.z) < 1500);
    expect(near.length).toBeGreaterThan(150);
    const close = near.filter((f) => within(ring, f.x, f.z) || [0, 1, 2, 3, 4, 5, 6, 7].some((i) => within(ring, f.x + 40 * Math.cos((i * Math.PI) / 4), f.z + 40 * Math.sin((i * Math.PI) / 4))));
    expect(close.map((f) => `${f.x.toFixed(0)}, ${f.z.toFixed(0)}`)).toEqual([]);
  });
});
