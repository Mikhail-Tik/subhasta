/* Horses that stand on the 1:1 fields, and the men on them (BOARD L-97): one hind leg slack and then the other, the feet set elsewhere by a step and not by a slide,
   the neck, the rider's look and hands, each in its own time; and the second a squadron came and the second it goes on, between which all this happens. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army, ARMY_NOTES, type ArmyUnit } from '../src/field3d/army';
import { Crowd, type UnitPose } from '../src/field3d/crowd';
import { hash11 } from '../src/field3d/drill';
import type { Ground } from '../src/field3d/ground';
import { legsAt, NECK, neckAt, PAWS, riderAt, SETTLE, settled } from '../src/field3d/shared/standing';

const seeds = Array.from({ length: 60 }, (_, i) => (i * 0.6180339 + 0.013) % 1), T0 = 60_000;

describe('a horse at rest', () => {
  it('stands on three legs or four; a hoof is moved only when it is lifted; nothing jumps', () => {
    const dt = 1 / 30; let two = 0, all = 0, slackLeft = 0, slackRight = 0, square = 0;
    for (const seed of seeds) {
      const digs = hash11(seed * 67.1) < PAWS.of;
      let was = legsAt(T0, seed, 1), wasN = neckAt(T0, seed, 1), wasR = riderAt(T0, seed, 1);
      for (let t = T0 + dt; t < T0 + 200; t += dt) {
        const now = legsAt(t, seed, 1), n = neckAt(t, seed, 1), r = riderAt(t, seed, 1);
        const paws = digs && now.feet.some((f, i) => i < 2 && f.toe > 0);
        now.feet.forEach((f, i) => {
          const o = was.feet[i]!;
          if (Math.hypot(f.fore - o.fore, f.aside - o.aside) > 0.0006 && !(i < 2 && digs)) expect(Math.max(f.up, o.up)).toBeGreaterThan(0.0002);
          expect(Math.hypot(f.fore - o.fore, f.aside - o.aside, f.up - o.up)).toBeLessThan(0.075); expect(f.up).toBeGreaterThanOrEqual(0);
        });
        expect(Math.min(now.slack[0], now.slack[1])).toBe(0);
        const up = now.feet.filter((f) => f.up > 0.004).length; all++; if (up > 1 && !paws) two++;
        expect(up).toBeLessThan(3);
        if (now.slack[0] > 0.5) slackLeft++; else if (now.slack[1] > 0.5) slackRight++; else square++;
        expect(Math.abs(n.pitch - wasN.pitch)).toBeLessThan(0.07); expect(Math.abs(n.yaw - wasN.yaw)).toBeLessThan(0.03);
        expect(n.pitch).toBeGreaterThan(NECK.down - 0.16); expect(Math.abs(r.look - wasR.look)).toBeLessThan(0.15); expect(Math.abs(r.bend - wasR.bend)).toBeLessThan(0.03); expect(Math.abs(r.thigh - wasR.thigh)).toBeLessThan(0.05);
        was = now; wasN = n; wasR = r;
      }
    }
    expect(two / all).toBeLessThan(0.02);
    for (const q of [slackLeft, slackRight]) expect(q / all).toBeGreaterThan(0.2);
    expect(square / all).toBeGreaterThan(0.1);
  });
  it('the same second, the same horse; no two alike', () => {
    for (const s of seeds) { expect(legsAt(T0 + 7.3, s, 1)).toEqual(legsAt(T0 + 7.3, s, 1)); expect(riderAt(T0 + 7.3, s, 1)).toEqual(riderAt(T0 + 7.3, s, 1)); }
    expect(new Set(seeds.map((s) => neckAt(T0, s, 1).pitch.toFixed(3))).size).toBeGreaterThan(45);
    const thigh = seeds.filter((s) => riderAt(T0, s, 1).thigh > 0.5).length; expect(thigh).toBeGreaterThan(20); expect(thigh).toBeLessThan(50);
  });
  it('it comes square to a stand and is square again before it goes', () => {
    for (const s of seeds) {
      expect(settled(T0, T0, T0 + 600, s)).toBe(0); expect(settled(T0 + 600 - SETTLE.before, T0, T0 + 600, s)).toBe(0); expect(settled(T0 + 300, T0, T0 + 600, s)).toBe(1);
      const q = legsAt(T0, s, 0); for (const f of q.feet) expect([f.fore, f.aside, f.up, f.toe].every((v) => Math.abs(v) < 1e-9)).toBe(true);
      expect(Math.abs(neckAt(T0, s, 0).pitch)).toBe(0); expect(riderAt(T0, s, 0).thigh).toBe(0);
    }
  });
});

const ix = loadEra(era1812), far = new THREE.Vector3(1e6, 0, 0);
describe('the second a squadron came and the second it goes on', () => {
  for (const id of ['borodino', 'smolensk', 'berezina']) it(id, () => {
    const b = ix.battles.get(id)!, k = 6371008.8 * Math.PI / 180;
    const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
    const army = new Army(b, ground, crowd, ix, 1), q = army as unknown as { units: ArmyUnit[]; gridFrom: number; gridTo: number };
    const parts = q.units.flatMap((a) => a.parts.filter((p) => p.kind === 'horse' || p.kind === 'team')), poses = (t: number): UnitPose[] => { army.update(t, far); return parts.map((p) => ({ ...crowd.pose(p.row) })); };
    let halted = 0, all = 0;
    for (let t = q.gridFrom * 60 + 1800; t < q.gridTo * 60 - 7200; t += 7207) {
      const now = poses(t); const next = [0.5, 61].map((d) => ({ d, at: poses(t + d) }));
      now.forEach((p, i) => {
        all += p.gait === 'halt' && p.alive > 0 ? 1 : 0;
        if (!p.stood) return;
        halted++; expect(p.stood.from).toBeLessThanOrEqual(t); expect(p.stood.to).toBeGreaterThan(t);
        for (const { d, at } of next) {
          const n = at[i]!;
          if (t + d >= p.stood.to) continue;
          expect([parts[i]!.row, n.gait, n.stood, n.x, n.z, n.form]).toEqual([parts[i]!.row, 'halt', p.stood, p.x, p.z, p.form]);
        }
      });
    }
    expect(halted).toBeGreaterThan(50);
    /* the rest of those at a halt are forming, opening a way or in a fight */
    expect(halted / all).toBeGreaterThan(0.98);
    crowd.dispose();
  }, 60_000);
  it('the note says whose it is', () => expect(ARMY_NOTES.some((n) => /Конница на месте/.test(n) && /реконструкция/.test(n))).toBe(true));
});
