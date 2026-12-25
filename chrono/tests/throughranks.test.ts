/* BOARD L-76: on the fields nobody stands inside another's ranks, and those on the march go round those who stand
   (field3d/shared/elbowroom.ts, field3d/army.ts layOut and wayRound). Borodino is looked over man by man. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { Army, type ArmyUnit } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import { Ground } from '../src/field3d/ground';
import type { GroundManifest } from '../src/field3d/manifest';
import { block, blockOf, goRound, onBend, standAside, Taking, touch } from '../src/field3d/shared/elbowroom';
import { groundOf } from './relief';

const ix = loadEra(era1812);
interface Men { alive: number[]; manAt(row: number, n: number, out: Float64Array): boolean }
interface Inside { plans: Map<string, { recs: { m: number; x: number; z: number; state: string }[] }>; held: Map<string, { x: number; z: number }>; laid: Map<ArmyUnit, { x: number; z: number }[][]> }

describe('ground of its own', () => {
  it('two blocks touch only where they cover the same ground', () => {
    const a = block(0, 0, 0, 50, 2);
    expect(touch(a, block(0, 5, 0, 50, 2))).toBe(false);
    expect(touch(a, block(0, 5, 0, 50, 2), 1.5)).toBe(true);
    expect(touch(a, block(60, 0, Math.PI / 2, 50, 2))).toBe(false);
    expect(touch(a, block(40, 0, Math.PI / 2, 50, 2))).toBe(true);
    expect(blockOf({ x: 10, z: 20, yaw: Math.PI / 2 }, [-1, 1, 0, 8])).toMatchObject({ x: 6, z: 20, hx: 1, hz: 4 });
  });
  it('a body whose ground is taken stands aside by the least, and only while it is taken', () => {
    const t = new Taking();
    t.add(block(0, 0, 0, 50, 2), 0, 100);
    const at = (from: number, to: number) => [{ b: block(0, 0, 0, 50, 2), from, to }];
    expect(standAside(t, at(100, 200), null, () => true)).toEqual([0, 0]);
    const go = standAside(t, at(50, 200), null, () => true)!;
    expect(Math.hypot(...go)).toBeLessThan(20);
    expect(t.free({ ...block(0, 0, 0, 50, 2), x: go[0], z: go[1] }, 50, 200, 0)).toBe(true);
  });
  it('one on the march goes round who stands in the way, sets off and comes in on its own heading, and straight where nobody does', () => {
    const wall = block(0, -300, 0, 60, 3), share = Array.from({ length: 60 }, (_, j) => (j + 0.5) / 60), at = (v: number, j: number) => block(v, -600 * share[j]!, 0, 8, 10);
    expect(goRound(600, share, () => 0)).toEqual({ way: null, left: 0 });
    const { way, left } = goRound(600, share, (j, v) => (touch(at(v, j), wall) ? 2 : 0));
    expect(left).toBe(0);
    expect(way!.len).toBeGreaterThan(600); expect(way!.len).toBeLessThan(660);
    for (const g of [0, 1]) { const q = onBend(way!, g); expect(Math.abs(q.v)).toBeLessThan(0.01); expect(Math.abs(q.turn)).toBeLessThan(0.02); }
    let was = onBend(way!, 0);
    for (let g = 0.002; g <= 1; g += 0.002) { const q = onBend(way!, g); expect(Math.abs(q.turn - was.turn)).toBeLessThan(0.05); expect(q.gone).toBeGreaterThan(was.gone); was = q; }
  });
});

describe('Borodino', () => {
  it('of a hundred thousand men not one in a thousand stands where another stands, and every unit is where its record has it', { timeout: 120000 }, async () => {
    const b = ix.battles.get('borodino')!, m = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === 'borodino')!, { heights, marks } = await groundOf(m);
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
    const army = new Army(b, new Ground(m, heights, marks), crowd, ix, 1), men = crowd as unknown as Men, inside = army as unknown as Inside, eye = new THREE.Vector3(1e6, 0, 0), out = new Float64Array(2);
    let all = 0, over = 0;
    for (const minute of [330, 370, 435, 480, 545, 590, 640, 705, 780, 870, 960, 1020]) {
      army.update(minute * 60, eye);
      const cells = new Map<number, number[]>(), X: number[] = [], Z: number[] = [], who: number[] = [];
      let body = 0;
      for (const a of army.units) for (const p of a.parts) {
        /* a battery's gunners stand among their own guns */
        if (p.kind !== 'crew' && p.kind !== 'team') body++;
        const n = Math.round(crowd.pose(p.row).alive * p.men);
        men.alive[p.row] = n;
        for (let j = 0; j < n; j++) if (men.manAt(p.row, j, out)) { X.push(out[0]!); Z.push(out[1]!); who.push(body); }
      }
      const hit = new Uint8Array(X.length);
      for (let i = 0; i < X.length; i++) {
        const cx = Math.floor(X[i]! / 0.5), cz = Math.floor(Z[i]! / 0.5);
        for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const o of cells.get((cx + u) * 1000003 + cz + v) ?? []) if (who[o] !== who[i] && Math.hypot(X[o]! - X[i]!, Z[o]! - Z[i]!) < 0.42) hit[o] = hit[i] = 1;
        const c = cells.get(cx * 1000003 + cz); if (c) c.push(i); else cells.set(cx * 1000003 + cz, [i]);
      }
      all += X.length; for (const h of hit) over += h;
    }
    expect(all).toBeGreaterThan(1e6);
    expect(over / all).toBeLessThan(0.001);
    /* the battalions made room for each other; the unit as a whole did not leave its record — but for an attack held back by the enemy who
       stands on the very spot (L-80): that one is before him, by no more than HELD, and its sign with it */
    for (const a of army.units) inside.laid.get(a)!.forEach((places, i) => {
      const r = inside.plans.get(a.u.id)!.recs[i]!, h = inside.held.get(`${a.u.id}:${i}`) ?? { x: 0, z: 0 };
      expect(Math.hypot(h.x, h.z)).toBeLessThan(1100); if (r.state !== 'attacking') expect(h).toEqual({ x: 0, z: 0 });
      if (places.length) expect(Math.min(...places.map((q) => Math.hypot(q.x - r.x - h.x, q.z - r.z - h.z)))).toBeLessThan(420);
    });
  });
});

describe('between two enemies', () => {
  for (const id of ['borodino', 'smolensk', 'moscow', 'austerlitz']) it(`there is a front: ${id}`, { timeout: 60000 }, () => {
    const b = ix.battles.get(id)!, k = 6371008.8 * Math.PI / 180;
    const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), army = new Army(b, ground, crowd, ix, 1);
    const ms = [...(army as unknown as Inside).plans.values()].flatMap((p) => p.recs.map((r) => r.m)), eye = new THREE.Vector3(1e6, 0, 0);
    let lines = 0, backs = 0;
    for (let m = Math.min(...ms); m <= Math.max(...ms); m += 15) {
      army.update(m * 60, eye);
      const all = army.units.flatMap((a) => a.parts.filter((p) => p.kind === 'foot' || p.kind === 'horse').map((p) => ({ side: a.u.side, o: crowd.pose(p.row) }))).filter((e) => e.o.alive > 0);
      for (const e of all) {
        if (e.o.form !== 'line' || e.o.formTo) continue;
        lines++;
        const c = Math.cos(e.o.yaw), s = Math.sin(e.o.yaw);
        /* an enemy at his back: within a hundred and fifty metres behind the middle of the line */
        if (all.some((g) => { const dx = g.o.x - e.o.x, dz = g.o.z - e.o.z, z = c * dz - s * dx; return g.side !== e.side && z > 0 && z < 150 && Math.abs(c * dx + s * dz) < 70; })) backs++;
      }
    }
    expect(lines).toBeGreaterThan(20);
    /* (before L-80 at Borodino one line in seven, 1008 of 6923; at Smolensk 520 of 22995) */
    expect(backs / lines).toBeLessThan(0.01);
  });
});
