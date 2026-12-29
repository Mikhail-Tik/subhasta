/* BOARD L-110: eight men serve a gun (field3d/shared/gunners.ts) */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import type { Ground } from '../src/field3d/ground';
import { easeOf, gunnerAt, gunSeed, KEYS, LATE, lateOf, POSTS, READY, readyAt, RECOIL, ROUND, roundAt, RUN_UP, crewSheet, holderOf, MOUTH, SPONGE, VENT, workAt } from '../src/field3d/shared/gunners';

const men = Array.from({ length: POSTS }, (_, m) => m), secs = Array.from({ length: ROUND * 20 + 1 }, (_, k) => k / 20);
const back = (t: number): number => { const k = Math.min(1, Math.max(0, (t - RUN_UP[0]) / (RUN_UP[1] - RUN_UP[0]))); return t < 0.05 ? 0 : RECOIL * (1 - k * k * (3 - 2 * k)); };

describe('the crew of a gun, by Durtubie 1794', () => {
  it('goes from shot to shot without a jump, no faster than a man walks', () => {
    for (const m of men) {
      expect(KEYS[m]!.every((k, i, a) => !i || k[0] > a[i - 1]![0])).toBe(true);
      for (let i = 1; i < secs.length; i++) {
        const a = gunnerAt(m, secs[i - 1]!), b = gunnerAt(m, secs[i]!);
        expect(Math.hypot(b.x - a.x, b.z - a.z) / 0.05, `m${m} at ${secs[i]}`).toBeLessThan(2.1);
        expect(Math.abs(Math.sin((b.face - a.face) / 2)), `m${m} turns at ${secs[i]}`).toBeLessThan(0.2);
      }
      const a = gunnerAt(m, 0), b = gunnerAt(m, ROUND);
      expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(1e-9);
    }
  });
  it('nobody stands in another man, nor in the wheels, the trail or the limber', () => {
    let least = 9;
    for (const t of secs) {
      const at = men.map((m) => gunnerAt(m, t)), r = back(t);
      at.forEach((a, m) => {
        at.forEach((b, k) => { if (k > m) { const d = Math.hypot(a.x - b.x, a.z - b.z); least = Math.min(least, d); expect(d, `m${m} and m${k} at ${t}`).toBeGreaterThan(0.55); } });
        expect(Math.abs(a.x) < 0.95 && Math.abs(a.x) > 0.55 && Math.abs(a.z - r) < 0.62, `m${m} in a wheel at ${t}`).toBe(false);
        expect(Math.abs(a.x) < 0.3 && a.z > -1.3 + r && a.z < 2.3 + r, `m${m} in the gun at ${t}`).toBe(false);
        expect(a.z > 7.15 && Math.abs(a.x) < 0.5, `m${m} in the chest at ${t}`).toBe(false);
      });
    }
    expect(least).toBeLessThan(2);
  });
  it('nobody is before the wheels when the gun fires, nor behind them while it runs back; all are at their posts by READY', () => {
    for (const m of men) {
      for (const t of secs.filter((q) => q >= READY || q < 1.4)) {
        const a = gunnerAt(m, t);
        expect(a.z).toBeGreaterThan(-0.2);
        if (Math.abs(a.x) < 1.05) expect(a.z).toBeGreaterThan(2.3 + RECOIL);
        expect(Math.hypot(a.x - gunnerAt(m, READY).x, a.z - gunnerAt(m, READY).z)).toBeLessThan(1e-9);
      }
    }
    for (const t of secs) if (t < 20.6 || t > 34.3) for (const m of men) expect(gunnerAt(m, t).z, `m${m} at ${t}`).toBeGreaterThan(-0.3);
  });
  it('the guns of a battery are out of step, each with a number the shader reckons without rounding', () => {
    for (let row = 0; row < 900; row += 7) {
      const late = Array.from({ length: 12 }, (_, m) => lateOf(gunSeed(row, m)));
      expect(new Set(late.map((q) => q.toFixed(2))).size).toBeGreaterThan(8);
      for (const q of late) { expect(q).toBeGreaterThanOrEqual(0); expect(q).toBeLessThan(LATE); }
      for (let m = 0; m < 12; m++) expect(Math.fround(gunSeed(row, m))).toBe(gunSeed(row, m));
    }
  });
  it('the round goes on over the beat; a battery that will not fire again stays at its posts and stands easy', () => {
    const all = { before: true, now: true, next: true };
    for (const seed of [0.1, 0.4, 0.77]) {
      const late = lateOf(seed);
      expect(roundAt(late + 12, all, seed)).toBeCloseTo(12); expect(roundAt(late - 0.5 + ROUND, all, seed)).toBeCloseTo(39.5);
      if (late > 0.5) expect(roundAt(late - 0.5, all, seed)).toBeCloseTo(39.5);
      /* the first round: they take their tools up before it; the last one: they load, and wait */
      const first = { before: false, now: false, next: true }, last = { before: true, now: true, next: false };
      expect(roundAt(late + 20, first, seed)).toBe(READY); expect(readyAt(late + 20, first, seed)).toBe(0);
      expect(roundAt(late + 39, first, seed)).toBeCloseTo(39); expect(readyAt(late + 39.9, first, seed)).toBe(1);
      expect(roundAt(late + 25, last, seed)).toBeCloseTo(25); expect(readyAt(late + 25, last, seed)).toBe(1);
      expect(roundAt(late + 39, last, seed)).toBe(READY); expect(readyAt(late + 39.9, last, seed)).toBe(0);
      expect(roundAt(12, undefined, seed)).toBe(READY); expect(readyAt(12, undefined, seed)).toBe(0);
    }
    /* over a beat both tellings agree: the end of one is the beginning of the next */
    for (const [b, n, x] of [[true, true, true], [false, true, true], [true, false, true], [true, true, false], [false, false, true], [true, false, false]] as const) for (const seed of [0.2, 0.6, 0.9]) {
      const end = { before: true, now: b, next: n }, begin = { before: b, now: n, next: x };
      expect(roundAt(ROUND - 1e-6, end, seed)).toBeCloseTo(roundAt(0, begin, seed), 4); expect(readyAt(ROUND - 1e-6, end, seed)).toBeCloseTo(readyAt(0, begin, seed), 4);
    }
  });
  it('those who stand by are not in a ruled line', () => {
    const e = Array.from({ length: 40 }, (_, k) => easeOf(k / 40 + 0.003));
    expect(new Set(e.map((q) => q.turn.toFixed(2))).size).toBeGreaterThan(30);
    for (const q of e) expect(Math.hypot(q.x, q.z)).toBeLessThan(0.47);
  });
  it('the sheet the shader reads tells the same as the reckoning, between its columns too', () => {
    const { data, width, height } = crewSheet(), row = height / POSTS, read = (m: number, k: number, t: number): number[] => {
      const c = t * (width - 1) / ROUND, i = Math.min(width - 2, Math.floor(c)), at = (x: number): number => ((m * row + k) * width + x) * 4;
      return [0, 1, 2, 3].map((n) => data[at(i) + n]! + (data[at(i + 1) + n]! - data[at(i) + n]!) * (c - i));
    };
    let place = 0, turn = 0, hand = 0;
    for (let m = 0; m < POSTS; m++) for (let t = 0; t < ROUND; t += 0.037) {
      const M = gunnerAt(m, t), w = workAt(m, t), [x, z, face] = read(m, 0, t) as [number, number, number], r = read(m, 2, t);
      place = Math.max(place, Math.hypot(x - M.x, z - M.z)); turn = Math.max(turn, Math.abs(Math.atan2(Math.sin(face - M.face), Math.cos(face - M.face))));
      if (w.onRight > 0.9) hand = Math.max(hand, Math.hypot(r[0]! - w.right[0], r[1]! - w.right[1], r[2]! - w.right[2]));
    }
    expect(place).toBeLessThan(0.03); expect(turn).toBeLessThan(0.12); expect(hand).toBeLessThan(0.05);
  });
  it('the wool goes to the bottom of the bore, the match to the vent, each hand to its own thing', () => {
    const end = (t: number, k: number): number => { const s = workAt(0, t).tool!; return s.at[2] + s.dir[2] * k * SPONGE / 2; };
    expect(end(24.6, 1)).toBeGreaterThan(MOUTH + 1.4);                                  // the wool in the bore
    expect(end(30, -1)).toBeGreaterThan(MOUTH + 1);                                      // then the other end, with the charge
    for (let t = 34.4; t < ROUND; t += 0.1) { const s = workAt(0, t).tool!; expect(Math.abs(s.at[0])).toBeGreaterThan(0.8); }   // and none of it is before the mouth at the shot
    const fire = workAt(2, ROUND - 0.1).tool!, tip = fire.at.map((v, k) => v + fire.dir[k]! * 0.98); expect(Math.hypot(tip[0]! - VENT[0], tip[1]! - VENT[1], tip[2]! - VENT[2])).toBeLessThan(0.16);
    for (let t = 0; t <= ROUND; t += 0.05) {
      expect(Array.from({ length: POSTS }, (_, m) => m).filter((m) => m !== 0 && m !== 2 && workAt(m, t).tool).length).toBeLessThanOrEqual(1);
      const a = holderOf(t); if (a >= 0 && t > 0.1 && t < ROUND - 0.1 && holderOf(t - 0.05) === a) { const p = workAt(a, t).tool!.at, q = workAt(a, t - 0.05).tool!.at; expect(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / 0.05).toBeLessThan(3.2); }
    }
  });
});

describe('the batteries of Borodino', () => {
  it('serve their guns without a jump, stop in time to limber up, and a click finds the man where he is drawn', { timeout: 60000 }, () => {
    const ix = loadEra(era1812), b = ix.battles.get('borodino')!, k = 6371008.8 * Math.PI / 180;
    const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
    const army = new Army(b, ground, crowd, ix, 1), eye = new THREE.Vector3(1e6, 0, 0), crews = army.units.flatMap((a) => a.parts.filter((p) => p.kind === 'crew'));
    let was = new Map<string, { x: number; z: number }>(), seen = 0, work = 0, fastest = 0;
    for (let t = 14 * 3600; t < 14 * 3600 + 100; t++) {
      army.update(t, eye); crowd.uniforms.uTime!.value = t;
      const now = new Map<string, { x: number; z: number }>();
      for (const p of crews) {
        const st = army.menOf(p); if (!st || st.pose.form !== 'crew' || st.pose.formTo) continue;
        for (let m = 0; m < st.alive; m++) {
          const q = crowd.serving(p.row, m)!, at = st.at(m), o = was.get(`${p.row}:${m}`);
          expect(at.x).toBe(q.x); expect(at.z).toBe(q.z);
          now.set(`${p.row}:${m}`, q); seen++;
          if (o) { const v = Math.hypot(q.x - o.x, q.z - o.z); fastest = Math.max(fastest, v); if (v > 0.2) work++; }
        }
      }
      was = now;
    }
    expect(seen).toBeGreaterThan(100000);
    expect(work / seen).toBeGreaterThan(0.05);
    expect(fastest).toBeLessThan(2.8);
    /* the last shot is long before the horses: whoever goes to limber up has nothing in his hands */
    let left = 0;
    for (let t = 6 * 3600; t < 18 * 3600; t += 20) {
      army.update(t, eye);
      for (const p of crews) { const q = crowd.pose(p.row); if (q.formTo && q.alive > 0) { left++; expect(q.rounds).toBeUndefined(); } }
    }
    expect(left).toBeGreaterThan(20);
  });
});
