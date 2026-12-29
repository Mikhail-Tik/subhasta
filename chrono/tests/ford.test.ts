/* The dawn of 18 August 1812 at Smolensk (BOARD L-123): the French come into the town the garrison has left (Chambray, t. 1, 1825, p. 318); below it the Württembergers of Ney's corps go
   over the Dnieper by a ford, «wobei den Leuten das Wasser bis an die Lenden ging» (Martens, I, 1862, S. 98); the fight for the suburb and the counter-attack (Bernhardi, Toll, I, S. 375). */
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { legWays, unitsAt } from '../src/core/battle';
import { loadEra } from '../src/core/load';
import { GROUNDS } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { Army, type ArmyUnit } from '../src/field3d/army';
import { type Deck, RoadNet } from '../src/field3d/crossing';
import { Crowd } from '../src/field3d/crowd';
import { Ground, readGrounds } from '../src/field3d/ground';
import { type Masonry, readPlan } from '../src/field3d/plan1812';
import { WADE } from '../src/field3d/shared/ford';
import { within } from '../src/field3d/shared/rampart';
import { downstream, surfaceAt, Wade } from '../src/field3d/shared/wade';
import { layOut, shelterOf, villagesOf } from '../src/field3d/village';
import { groundOf, planOf, relief } from './relief';

const ix = loadEra(era1812), b = ix.battles.get('smolensk')!, DAWN = 2 * 86400, eye = new THREE.Vector3(1e6, 0, 0);
const FIRST = ['smol-fr-wurttemberg', 'smol-fr-wurttemberg-first'];
let army: Army, crowd: Crowd, g: Ground, ford: Deck, ring: { x: number; z: number }[], wade: Wade;
/* every k-th man of a unit at a second */
const men = (a: ArmyUnit, k: number): { x: number; z: number; y: number; row: number }[] => a.parts.flatMap((p) => {
  const q = army.menOf(p), r = crowd.pose(p.row); if (!q || !(r.alive > 0) || p.wall) return [];
  return Array.from({ length: Math.ceil(q.alive / k) }, (_, i) => { const e = q.at(i * k); return { x: e.x, z: e.z, y: e.y, row: p.row }; });
});
/* how far along the ford and across it a place is, m */
const on = (x: number, z: number, d: Deck): { s: number; c: number } => ({ s: (x - d.a.x) * d.ux + (z - d.a.z) * d.uz, c: (x - d.a.x) * -d.uz + (z - d.a.z) * d.ux });
const crossing = (d: Deck, x: number, z: number): boolean => { const { s, c } = on(x, z, d); return s > -45 && s < d.len + 45 && Math.abs(c) < d.half; };
beforeAll(async () => {
  const m = readGrounds(GROUNDS['war-1812']).find((q) => q.battleId === 'smolensk')!, { heights, marks } = await groundOf(m);
  g = new Ground(m, heights, marks); g.fitRiver();
  const plan = readPlan(relief(planOf(m.files.ground)), g, b.date.start)!; g.roads = RoadNet.of(g, plan.masonry!, plan.city?.march);
  ford = g.roads!.decks.find((d) => d.ford)!; ring = plan.masonry!.walls.find((w) => w.guard)!.pts;
  const laid = layOut(villagesOf(plan), (x, z) => g.heightAt(x, z), plan.roads, (x, z) => !!g.river && g.waterAt(x, z) > 0.05), houses = laid.flatMap((v) => v.laid.lots.map((q) => shelterOf(q, q.garden ?? v.houses <= 20)));
  crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  army = new Army(b, g, crowd, ix, 1, [], [], undefined, plan.masonry as Masonry, houses);
  wade = (army as unknown as { wades: Wade[] }).wades[0]!;
}, 60000);

describe('the ford', () => {
  it('has the bed 0.95 m under the water from bank to bank, and dry land at either end', () => {
    const r = surfaceAt(g, (ford.a.x + ford.b.x) / 2, (ford.a.z + ford.b.z) / 2);
    expect(r.share).toBeGreaterThan(0.6); expect(r.y - ford.top).toBeGreaterThan(0.75); expect(r.y - ford.top).toBeLessThan(1.25);
    for (const q of [ford.fa, ford.fb]) expect(g.waterAt(q.x, q.z)).toBeLessThan(0.36);
  });
  it('is gone through only by those a record puts at its bank: nobody of the night, and no other battle knows of it', () => {
    const line = b.features.find((f) => f.id === 'smolensk-ford')!.line!, end = (q: { lat: number; lng: number }): boolean => line.some((p) => p.lat === q.lat && p.lng === q.lng), by: string[] = [];
    for (const u of b.units) if (legWays(b, u).some((w) => w.via?.some(end))) by.push(u.id);
    expect(by.sort()).toEqual(FIRST);
    for (const [id, q] of ix.battles) if (id !== 'smolensk') expect(q.features.some((f) => f.what === 'брод')).toBe(false);
  });
  it('is asked of nobody in the quiz: there is nothing left of it to find', async () => {
    const src = (await import('node:fs')).readFileSync((await import('node:path')).join(__dirname, '../src/core/fieldpauses.ts'), 'utf8');
    expect(src).toMatch(/kind === 'bridge' && f\.what/);
  });
});

describe('the morning', () => {
  it('nobody is in the river but on the ford, and whoever is there goes with his feet on its bed, slower than on the road', { timeout: 60000 }, () => {
    const wet: string[] = [], used = new Set<string>(); let waded = 0;
    for (let m = 300; m <= 480; m += 1.5) {
      army.update(DAWN + m * 60, eye);
      for (const a of army.units) for (const q of men(a, 6)) {
        if (g.waterAt(q.x, q.z) <= 0.45) continue;
        const d = g.roads!.decks.find((e) => crossing(e, q.x, q.z));
        if (!d) { wet.push(`${a.u.id} at ${m}: ${q.x.toFixed(0)}, ${q.z.toFixed(0)}`); continue; }
        if (d !== ford) continue;
        used.add(a.u.id); const { s } = on(q.x, q.z, ford);
        if (s > 1 && s < ford.len - 1) { waded++; expect(Math.abs(q.y - ford.top)).toBeLessThan(0.05); }
      }
    }
    expect(wet.slice(0, 8)).toEqual([]); expect(waded).toBeGreaterThan(300); expect([...used].sort()).toEqual(FIRST);
    expect(WADE).toBeLessThan(1);
  });
  it('the French are within the walls only when the last of the garrison has gone: the first at five, the guard by eight', () => {
    const inside = (id: string, m: number): number => { army.update(DAWN + m * 60, eye); const all = men(army.units.find((a) => a.u.id === id)!, 5); return all.filter((q) => within(ring, q.x, q.z)).length / Math.max(1, all.length); };
    expect(inside('smol-fr-first', 290)).toBe(0); expect(inside('smol-fr-first', 325)).toBeGreaterThan(0.95);
    expect(inside('smol-fr-guard-foot', 440)).toBe(0); expect(inside('smol-fr-guard-foot', 478)).toBeGreaterThan(0.95);
    army.update(DAWN + 305 * 60, eye);
    for (const a of army.units) if (a.u.side === 'russia') expect(men(a, 5).filter((q) => within(ring, q.x, q.z)).length, a.u.id).toBe(0);
  });
  it('the fight goes there and back: to the height of the suburb, then to the river', () => {
    const at = (m: number): number => g.toLocal(...((q) => [q.lat, q.lng] as [number, number])(unitsAt(b, DAWN / 60 + m).find((q) => q.u.id === 'smol-fr-wurttemberg-first')!)).z;
    expect(at(303)).toBeGreaterThan(-700); expect(at(360)).toBeLessThan(-1550); expect(at(405)).toBeGreaterThan(-1400);
  });
  it('Konovnitsyn\'s jaegers come to the bayonet with the first battalion; and those who hold the houses afterwards fire from them, nobody runs out of them at the enemy nor at them', () => {
    interface Strike { at: number; out: number; foe: object; mine: boolean }
    const strikes = (army as unknown as { strikes: Map<object, Strike[]> }).strikes, of = (part: object): string => army.units.find((a) => (a.parts as object[]).includes(part))!.u.id;
    const made = [...strikes].flatMap(([p, l]) => l.filter((q) => q.mine && q.at > DAWN + 4 * 3600).map((q) => ({ by: of(p), at: of(q.foe), meets: (q.at + q.out - DAWN) / 60 })));
    expect(made.map((q) => `${q.by} > ${q.at}`)).toEqual(['smol-ru-3-jaegers > smol-fr-wurttemberg-first']);
    expect(made[0]!.meets).toBeGreaterThan(376); expect(made[0]!.meets).toBeLessThan(395);
    /* and they do fire at one another, for hours */
    let fires = 0; for (const h of [7.5, 8, 8.5, 9]) { army.update(DAWN + h * 3600, eye); for (const id of ['smol-ru-korf', 'smol-fr-wurttemberg']) if (army.units.find((a) => a.u.id === id)!.parts.some((p) => ['fire', 'skirmish'].includes(crowd.pose(p.row).gait))) fires++; }
    expect(fires).toBe(8);
  });
  it('no two bodies stand in one another at the places they fight for', () => {
    for (const m of [345, 358, 378, 385, 398, 412, 430, 455]) {
      army.update(DAWN + m * 60, eye);
      const cell = new Map<string, number[]>(), all = army.units.flatMap((a) => men(a, 1)).filter((q) => q.z < -1130 && q.z > -2700 && Math.abs(q.x) < 900); let hit = 0;
      all.forEach((q, i) => { const k = `${Math.floor(q.x)},${Math.floor(q.z)}`; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const j of cell.get(`${Math.floor(q.x) + u},${Math.floor(q.z) + v}`) ?? []) if (all[j]!.row !== q.row && Math.hypot(all[j]!.x - q.x, all[j]!.z - q.z) < 0.35) hit++; (cell.get(k) ?? cell.set(k, []).get(k)!).push(i); });
      expect(all.length).toBeGreaterThan(2000); expect(hit / all.length, `${m}: ${hit} of ${all.length}`).toBeLessThan(0.004);
    }
  });
});

describe('the water about them (shared/wade.ts)', () => {
  it('lies on the river\'s surface over the ford and is there only while somebody wades', () => {
    const p = wade.mesh.geometry.getAttribute('position'), a = wade.mesh.geometry.getAttribute('aAt'); let wet = 0;
    for (let i = 0; i < p.count; i++) if (a.getZ(i) > 0.5) { wet++; expect(p.getY(i) - surfaceAt(g, p.getX(i), p.getZ(i)).y).toBeCloseTo(0.025, 3); }
    expect(wet).toBeGreaterThan(60); expect(p.count).toBeLessThan(600);
    const seen: number[] = []; for (let m = 290; m <= 400; m++) { wade.at(DAWN + m * 60); if (wade.mesh.visible) seen.push(m); }
    expect(seen.length).toBeGreaterThan(10); expect(seen[0]!).toBeGreaterThan(315); expect(seen.at(-1)!).toBeLessThan(400);
  });
  it('is stirred where the men are, not before the first of them', () => {
    let checked = 0;
    for (let sec = DAWN + 320 * 60; sec < DAWN + 340 * 60; sec += 20) {
      army.update(sec, eye); wade.at(sec);
      const u = (wade.mesh.material as THREE.ShaderMaterial).uniforms, all = (u.uMen!.value as THREE.Vector4[]).filter((q) => q.w > 0.5), len = (u.uFrame!.value as THREE.Vector4).w;
      for (const a of army.units) if (FIRST.includes(a.u.id)) for (const q of men(a, 9)) {
        if (g.waterAt(q.x, q.z) < 0.5 || !crossing(ford, q.x, q.z)) continue;
        const s = (q.x - ford.fa.x) * ford.ux + (q.z - ford.fa.z) * ford.uz; checked++;
        expect(all.some((e) => { const t = e.z > 0 ? s : len - s; return t < e.x + 1.5 && t > e.y - 3; }), `${sec}: ${s.toFixed(1)}`).toBe(true);
      }
    }
    expect(checked).toBeGreaterThan(100);
  });
  it('knows which way the river goes', () => {
    /* the Dnieper goes from the east to the west by Smolensk */
    const x = (ford.a.x + ford.b.x) / 2, z = (ford.a.z + ford.b.z) / 2, d = downstream(g, x, z, ford.ux, ford.uz);
    expect(-ford.uz * d).toBeLessThan(0);
  });
  it('the ford\'s place and depth are the crowd\'s too: the ring about a man lies on the surface', () => {
    army.update(DAWN + 326 * 60, eye); const f = crowd.uniforms.uFord!.value as THREE.Vector4;
    expect(f.w).toBe(1); expect(f.z - ford.top).toBeGreaterThan(0.7); expect(Math.hypot(f.x - (ford.a.x + ford.b.x) / 2, f.y - (ford.a.z + ford.b.z) / 2)).toBeLessThan(0.01);
    army.update(DAWN + 460 * 60, eye); expect(f.w).toBe(0);
  });
});
