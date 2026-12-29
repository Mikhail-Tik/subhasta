/* A battery lays its guns on a body of the enemy it sees, not through its own people (BOARD L-105). */
import { gunnerAt, gunSeed, readyAt, roundAt } from '../src/field3d/shared/gunners';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army, type ArmyUnit } from '../src/field3d/army';
import { Crowd, type UnitPose } from '../src/field3d/crowd';
import type { Shot } from '../src/field3d/fire';
import type { Ground } from '../src/field3d/ground';
import { aboutGun, LAY, laying, type Mark, markOf } from '../src/field3d/shared/laying';

const body = (id: number, x: number, z: number, side = 'b', half = 40): Mark => ({ id, x, z, half, side, worth: 1 });
/* the battery at nought looks north: before it is −z */
const at = (marks: Mark[], k = 0, most: number = LAY.open) => markOf(0, 0, 0, 'a', 0.37, k, most, marks);

describe('a battery takes a mark', () => {
  it('turns to a body it sees within the turn of its trail, the guns of the flanks inwards; to none beyond it, behind it or out of reach', () => {
    const q = at([body(1, 200, -700)])!;
    expect(q.turn).toBeCloseTo(Math.atan2(200, 700), 6); expect(q.range).toBeCloseTo(Math.hypot(200, 700), 6); expect(q.meet).toBeLessThan(0);
    /* the gun on the right flank points nearer to the middle of the mark than one that lies as the battery does */
    const aside = (yaw: number): number => Math.abs((200 - 99) * -Math.cos(yaw) - -700 * Math.sin(yaw));
    expect(aside(q.turn + q.meet * 99)).toBeLessThan(aside(q.turn));
    expect(at([body(1, 700, -200)])).toBeNull(); expect(at([body(1, 0, 600)])).toBeNull(); expect(at([body(1, 0, -LAY.far - 20)])).toBeNull(); expect(at([body(1, 200, -700, 'a')])).toBeNull();
    expect(at([body(1, 200, -700)], 0, LAY.work)).toBeNull();
  });
  it('does not fire through its own people while there is another mark, and says so when there is none', () => {
    const own = body(9, 0, -200, 'a');
    for (let k = 0; k < 60; k++) expect(at([body(1, 0, -500), body(2, -300, -800), own], k)!.id).toBe(2);
    const q = at([body(1, 0, -500), own])!; expect(q.id).toBe(1); expect(q.masked).toBe(true); expect(at([body(1, 0, -500)])!.masked).toBe(false);
    expect(at([body(1, 0, -500), body(9, 0, -700, 'a')])!.masked).toBe(false);
  });
  it('keeps to it for some rounds and then may take another', () => {
    const marks = [body(1, 0, -600), body(2, 150, -640), body(3, -160, -620), body(4, -60, -660)], ids = Array.from({ length: 120 }, (_, k) => at(marks, k)!.id);
    expect(new Set(ids).size).toBeGreaterThan(2); expect(ids.filter((v, k) => k && v !== ids[k - 1]).length).toBeLessThanOrEqual(120 / LAY.rounds);
  });
  it('is turned between two rounds, after the gun has been run up, without a jerk', () => {
    const a = { turn: -0.3, meet: 0, range: 1, masked: false, id: 1 }, b = { turn: 0.4, meet: -0.001, range: 1, masked: false, id: 2 };
    expect(laying(a, b, 3)).toEqual({ turn: -0.3, meet: 0 }); expect(laying(a, b, LAY.to).turn).toBeCloseTo(0.4, 9);
    for (let t = 0, was = -0.3; t < 40; t += 1 / 60) { const v = laying(a, b, t).turn; expect(Math.abs(v - was)).toBeLessThan(0.004); was = v; }
    const p = aboutGun(1, 0, 0, 0, Math.PI / 2); expect(p.x).toBeCloseTo(0, 9); expect(p.z).toBeCloseTo(1, 9);
  });
});

describe('on the field of Borodino', () => {
  const ix = loadEra(era1812), b = ix.battles.get('borodino')!, k = 6371008.8 * Math.PI / 180;
  const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  const army = new Army(b, ground, crowd, ix, 1), q = army as unknown as { units: ArmyUnit[]; shots: Shot[] }, O = new THREE.Vector3();
  const bodies = (): { side: string; half: number; pose: UnitPose }[] => q.units.flatMap((a) => a.parts.filter((p) => p.kind !== 'crew' && p.kind !== 'team').map((p) => { const pose = crowd.pose(p.row); return { side: a.u.side, half: p.kind === 'foot' && pose.form !== 'line' ? 15 : p.front / 2, pose }; })).filter((o) => o.pose.alive > 0);
  it('most balls go at the enemy all day long, few through friends', () => {
    let shots = 0, foe = 0, own = 0;
    for (const sec of [30_600, 39_600, 46_800, 54_000]) {
      const seen = new Set<string>();
      for (let t = sec; t < sec + 40; t += 6) {
        army.update(t, O, 9000);
        const all = bodies(), guns = q.units.flatMap((a) => a.parts.filter((p) => p.kind === 'gun').map((p) => ({ side: a.u.side, pose: crowd.pose(p.row) })));
        for (const h of q.shots) {
          const key = `${h.x.toFixed(1)},${h.z.toFixed(1)},${h.t.toFixed(1)}`; if (seen.has(key)) continue; seen.add(key); shots++;
          const dx = Math.sin(h.yaw), dz = -Math.cos(h.yaw), side = guns.reduce((m, g) => { const d = Math.hypot(g.pose.x - h.x, g.pose.z - h.z); return d < m.d ? { d, side: g.side } : m; }, { d: Infinity, side: '' }).side;
          const met = all.filter((o) => { const ex = o.pose.x - h.x, ez = o.pose.z - h.z, u = ex * dx + ez * dz; return u > 60 && u < h.range + 450 && Math.abs(ex * dz - ez * dx) < o.half; });
          if (met.some((o) => o.side !== side)) foe++;
          if (met.some((o) => o.side === side && (o.pose.x - h.x) * dx + (o.pose.z - h.z) * dz < h.range)) own++;
        }
      }
    }
    expect(shots).toBeGreaterThan(400); expect(foe / shots).toBeGreaterThan(0.66); expect(own / shots).toBeLessThan(0.24);
  });
  it('the guns and the men who serve them stand by the same reckoning on the card and in the ranks; the same at a second however it was reached', () => {
    const told = (): string => JSON.stringify(q.units.flatMap((a) => a.parts.map((p) => crowd.pose(p.row).aim ?? null)));
    army.update(46_830, O); const one = told();
    let turned = 0;
    for (const a of q.units) a.parts.forEach((p, i) => {
      const pose = crowd.pose(p.row);
      if (p.kind !== 'gun' || !pose.aim || !(pose.alive > 0)) return;
      expect(crowd.pose(a.parts[i + 1]!.row).aim).toEqual(pose.aim);
      const guns = army.menOf(p)!, crew = army.menOf(a.parts[i + 1]!)!;
      if (Math.abs(pose.aim.turn) > 0.1) turned++;
      for (let m = 0; m < guns.alive; m++) {
        const g = guns.at(m), man = m * 8 < crew.alive ? crew.at(m * 8) : null, by = pose.aim.turn + pose.aim.meet * (m - (guns.alive - 1) / 2) * p.spec.fileSpacing * (pose.flip ? -1 : 1);
        expect(g.yaw).toBeCloseTo(pose.yaw + by, 6);
        /* the first man of a crew stands where his work at this second of the gun's round has him (L-110), as the gun lies */
        if (man) { const c = Math.cos(g.yaw), s = Math.sin(g.yaw), x = c * (man.x - g.x) + s * (man.z - g.z), z = -s * (man.x - g.x) + c * (man.z - g.z); const w = crew.pose, no = gunSeed(p.row, m), since = 46_830 - w.volley!, at = gunnerAt(0, roundAt(since, w.rounds, no)), easy = 0.35 * (1 - readyAt(since, w.rounds, no)); expect(Math.abs(x - at.x)).toBeLessThan(0.2 + easy); expect(Math.abs(z - at.z)).toBeLessThan(0.2 + easy); }
      }
    });
    expect(turned).toBeGreaterThan(3);
    army.update(30_000, O); army.update(54_000, O); army.update(46_830, O); expect(told()).toBe(one);
  });
});

describe('in every battle', () => {
  it('a battery looks over every body it can reach, though it asks only for the units near it (army.ts ASTRAY)', { timeout: 60000 }, () => {
    const ix = loadEra(era1812), k = 6371008.8 * Math.PI / 180, far = new THREE.Vector3(1e6, 0, 0); let looked = 0;
    for (const b of ix.battles.values()) {
      if (!b.units.length) continue;
      const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
      const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
      const army = new Army(b, ground, crowd, ix, 1), q = army as unknown as { gridFrom: number; gridTo: number; marks(j: number, x: number, z: number): Mark[] };
      for (let i = 1; i < 24; i++) {
        const j = Math.round((q.gridFrom + ((q.gridTo - q.gridFrom) * i) / 24) * 1.5);
        army.update(j * 40, far);
        const parts = army.units.flatMap((a) => a.parts).map((p) => ({ p, pose: crowd.pose(p.row) })), bodies = parts.filter(({ p, pose }) => p.kind !== 'crew' && p.kind !== 'team' && pose.alive > 0);
        for (const g of parts) {
          if (g.p.kind !== 'gun') continue;
          const seen = new Set(q.marks(j, g.pose.x, g.pose.z).map((m) => m.id));
          for (const o of bodies) if (Math.hypot(o.pose.x - g.pose.x, o.pose.z - g.pose.z) < LAY.far) { looked++; if (!seen.has(o.p.row)) throw new Error(`${b.id}: ${o.p.row} is not seen at ${j * 40} s`); }
        }
      }
    }
    expect(looked).toBeGreaterThan(20_000);
  });
});
