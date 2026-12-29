/* A battalion does not fire into the backs of its own (BOARD L-120). At Smolensk, on 17 August at 15:30, a battery of Poniatowski's corps stood a hundred metres before a
   battalion that went on firing through it. Now who has his own before more than half of his front waits for the word; how much of the front is ours. */
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { GROUNDS } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { Army, ARMY_NOTES, nearerThan } from '../src/field3d/army';
import { Crowd, type UnitPose } from '../src/field3d/crowd';
import { RoadNet } from '../src/field3d/crossing';
import { extentOf } from '../src/field3d/drill';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { type Block, block as standsOn, blockOf } from '../src/field3d/shared/elbowroom';
import { groundOf, planOf, relief } from './relief';

interface Part { row: number; kind: string; men: number; front: number; first: boolean; wall?: unknown; spec: { files: number; ranks: number; fileSpacing: number; rankSpacing: number; columnFiles: number } }
interface Inside { gridFrom: number; engagedGrid: Uint8Array[]; nearGrid: Float32Array[]; away(p: Part, sec: number): boolean; masked(p: Part, sec: number): boolean }
interface Field { army: Army; crowd: Crowd; g: Ground; units: { u: { id: string; side: string; name: string }; parts: Part[] }[]; inside: Inside; from: number; to: number }
const fields: Record<string, Field> = {}, eye = new THREE.Vector3(1e6, 0, 0);
beforeAll(async () => {
  const ix = loadEra(era1812);
  for (const [id, from, to] of [['borodino', 400, 1230], ['smolensk', 2280, 2690], ['austerlitz', 480, 880]] as const) {
    const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === id)!, b = ix.battles.get(id)!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
    if (id === 'smolensk') g.fitRiver();
    const plan = id === 'smolensk' ? readPlan(relief(planOf(m.files.ground)), g, b.date.start) : undefined;
    if (plan?.masonry) g.roads = RoadNet.of(g, plan.masonry, plan.city?.march);
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
    const army = new Army(b, g, crowd, ix, 1, [], [], undefined, plan?.masonry);
    fields[id] = { army, crowd, g, units: army.units as unknown as Field['units'], inside: army as unknown as Inside, from, to };
  }
}, 120_000);

/* the ground a part stands on, by the pose that is drawn: of a battery, from its first gun to its last */
const standing = (q: UnitPose): boolean => !q.formTo && (q.gait === 'halt' || q.gait === 'order' || q.gait === 'fire' || q.gait === 'crew');
const block = (p: Part, q: UnitPose): Block => {
  const half = ((p.spec.files - 1) / 2) * p.spec.fileSpacing + 1.9;
  return blockOf(q, p.kind === 'gun' ? [-half, half, -3, 4] : extentOf(q.form, p.men, { ...p.spec, crewPerGun: 8 } as never));
};
const inside = (b: Block, x: number, z: number): boolean => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c + dz * b.s) <= b.hx && Math.abs(-dx * b.s + dz * b.c) <= b.hz; };
/* the share of nine files of the front that have one of their own before them, up to 300 m */
const covered = (f: Field, side: string, own: Part, q: UnitPose, reach: number): number => {
  const c = Math.cos(q.yaw), s = Math.sin(q.yaw), bodies: Block[] = [];
  for (const a of f.units) if (a.u.side === side) for (const p of a.parts) {
    if (p === own || p.wall || (p.kind !== 'foot' && p.kind !== 'gun' && p.kind !== 'horse')) continue;
    const e = f.crowd.pose(p.row); if (!(e.alive > 0) || !standing(e) || e.form === 'open' || e.form === 'posts' || Math.hypot(e.x - q.x, e.z - q.z) > reach + 250) continue;
    bodies.push(block(p, e));
  }
  let shut = 0;
  for (let i = 0; i < 9; i++) { const u = ((i + 0.5) / 9 - 0.5) * own.front, X = q.x + c * u, Z = q.z + s * u; for (let d = 6; d < reach; d += 2) if (bodies.some((b) => inside(b, X + s * d, Z - c * d))) { shut++; break; } }
  return shut / 9;
};
/* the battalions of a second that fire as they stand (an attack has its own order) */
const firing = (f: Field, sec: number): { side: string; id: string; p: Part; q: UnitPose }[] => f.units.flatMap((a) => a.parts.filter((p) => p.kind === 'foot' && !p.wall && !f.inside.away(p, sec) && !f.inside.away(p, sec + 24)).map((p) => ({ side: a.u.side, id: a.u.id, p, q: f.crowd.pose(p.row) })))
  .filter(({ q }) => q.alive > 0 && q.form === 'line' && q.gait === 'fire' && q.volley !== undefined && sec >= q.volley && sec < q.volley + (q.files ?? 6));

describe('who fires has the enemy before him, not his own', () => {
  for (const id of ['borodino', 'smolensk', 'austerlitz']) it(id, () => {
    const f = fields[id]!, bad: string[] = []; let fires = 0;
    for (let m = f.from; m < f.to; m += 7) {
      const sec = m * 60 + 17; f.army.update(sec, eye);
      for (const { side, id: u, p, q } of firing(f, sec)) {
        fires++;
        const near = f.inside.nearGrid[f.army.units.findIndex((a) => a.u.id === u)]![m - f.inside.gridFrom]!, k = covered(f, side, p, q, Math.min(300, near));
        if (k > 0.67) bad.push(`${u} ${p.row} at ${m}: ${k.toFixed(2)}`);
      }
    }
    expect(fires).toBeGreaterThan(id === 'austerlitz' ? 3 : 100);
    expect(bad).toEqual([]);
  });
  it('the fire at the enemy does not die: whoever has him within a musket\'s reach has somebody who answers', () => {
    for (const id of ['borodino', 'smolensk', 'austerlitz']) {
      const f = fields[id]!, silent: string[] = [];
      for (const side of new Set(f.units.map((a) => a.u.side))) for (let m = f.from; m < f.to; m++) {
        const near = f.units.map((a, k) => ({ a, k })).filter(({ a, k }) => a.u.side === side && f.inside.engagedGrid[k]![m - f.inside.gridFrom] && f.inside.nearGrid[k]![m - f.inside.gridFrom]! < 600), foot = near.flatMap(({ a }) => a.parts.filter((p) => p.kind === 'foot' && p.first && !p.wall));
        if (foot.length > 8 && foot.every((p) => f.inside.masked(p, m * 60))) silent.push(`${id} ${side} ${m}`);
      }
      expect(silent).toEqual([]);
    }
  });
});

describe('Poniatowski\'s battery at Smolensk, 17 August, 15:30', () => {
  it('the battalion behind it waits for the word, its colours in the front rank; beside it they fire', () => {
    const f = fields.smolensk!, a = f.units.find((x) => x.u.id === 'smol-fr-poniatowski')!, sec = (24 * 60 + 15 * 60 + 30) * 60;
    f.army.update(sec, eye);
    const line = a.parts.filter((p) => p.kind === 'foot' && p.first), waits = line.filter((p) => f.inside.masked(p, sec));
    expect(waits.length).toBeGreaterThan(0); expect(waits.length).toBeLessThan(line.length);
    for (const p of waits) { const q = f.crowd.pose(p.row); expect(q.files ?? 0).toBe(0); if (q.colours) expect(q.colours.z).toBeLessThan(0.3); }
  });
  it('a touch on him says what he waits for', () => {
    const f = fields.smolensk!, a = f.units.find((x) => x.u.id === 'smol-fr-poniatowski')!, sec = (24 * 60 + 15 * 60 + 30) * 60;
    f.army.update(sec, eye);
    const p = a.parts.find((x) => x.kind === 'foot' && x.first && f.inside.masked(x, sec))!, q = f.army.menOf(p as never)!.at(40), y = f.g.heightAt(q.x, q.z) + 1.1, from = new THREE.Vector3(q.x + Math.sin(q.yaw) * 4, y, q.z - Math.cos(q.yaw) * 4);
    const hit = f.army.inspect(from, new THREE.Vector3(q.x, y, q.z).sub(from).normalize(), sec) as { lines?: { label: string; text: string }[] } | null;
    expect(hit?.lines?.find((l) => l.label === 'Огонь')?.text).toMatch(/^ждёт приказа: впереди своя батарея/);
    expect(ARMY_NOTES.some((n) => n.includes('закрыто своими, не стреляет'))).toBe(true);
  });
  it('and the same second is the same from whatever hour one comes to it', () => {
    const f = fields.smolensk!, sec = 2375 * 60 + 11, told = (): string => f.units.flatMap((a) => a.parts.filter((p) => p.kind === 'foot').map((p) => { const q = f.crowd.pose(p.row); return `${q.gait} ${q.volley ?? '-'} ${q.files ?? '-'} ${q.colours?.z.toFixed(3) ?? '-'}`; })).join('|');
    f.army.update(sec, eye); const one = told(); f.army.update(2300 * 60, eye); f.army.update(2680 * 60, eye); f.army.update(sec, eye); expect(told()).toBe(one);
  });
});

describe('what of a front a body before it shuts (L-126)', () => {
  const at = { x: 0, z: 0, yaw: 0 };   // he looks north: forward is -z, his right is +x
  it('a battery square before it: all of it or nothing, as the enemy is farther or nearer', () => {
    const b = standsOn(10, -100, 0, 20, 4);
    expect(nearerThan(b, at, 200, 40)).toEqual({ lo: -10, hi: 30 }); const none = nearerThan(b, at, 90, 40); expect(none.hi).toBeLessThan(none.lo);
  });
  it('a battery aslant, its middle beyond the enemy, shuts the front with its near end only', () => {
    const b = standsOn(0, -163, -0.72, 108, 4), q = nearerThan(b, at, 156, 200); let lo = Infinity, hi = -Infinity;
    for (let i = -108; i <= 108; i += 0.25) for (const j of [-4, 4]) { const x = b.x + b.c * i - b.s * j, z = b.z + b.s * i + b.c * j; if (-z < 156) { lo = Math.min(lo, x); hi = Math.max(hi, x); } }
    expect(q.lo).toBeCloseTo(lo, 0); expect(q.hi).toBeCloseTo(hi, 0); expect(q.hi - q.lo).toBeGreaterThan(50); expect(q.hi - q.lo).toBeLessThan(120);
  });
});
describe('among the houses of a town (L-126)', () => {
  it('a battalion keeps the place and the ranks its streets give it; out in the fields it does not', () => {
    const f = fields.smolensk!, inside = f.army as unknown as { amongHouses(x: number, z: number): boolean }; let town = 0, out = 0;
    for (const m of [2360, 2420]) { f.army.update(m * 60, eye);
      for (const a of f.units) for (const p of a.parts) { const q = f.crowd.pose(p.row); if (p.kind !== 'foot' || p.wall || !(q.alive > 0) || q.gait !== 'order' && q.gait !== 'fire' || q.formTo) continue;
        if (inside.amongHouses(q.x, q.z)) { town++; expect(q.loose ?? 0, `${a.u.id} ${p.row}`).toBeLessThanOrEqual(1); } else if ((q.loose ?? 0) > 1.2) out++; } }
    expect(town).toBeGreaterThan(20); expect(out).toBeGreaterThan(10);
  });
});
