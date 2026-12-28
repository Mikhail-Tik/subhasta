/* An attack in waves and fire in bouts on the 1:1 fields (BOARD L-88): a battalion of an attack's first line goes on under fire, stops, gives ground,
   falls back in a crowd and forms again where the record puts it, several times and not with the others; and nobody fires all day long. It is a
   function of the second like the rest: whatever moment the page comes from, the frame is the same. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army, ARMY_NOTES, type ArmyUnit } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import { waveOf, type WaveStep } from '../src/field3d/drill';
import type { Ground } from '../src/field3d/ground';

const ix = loadEra(era1812);
type Part = ArmyUnit['parts'][number];
interface Wave { at: number; to: number; steps: WaveStep[] }
interface Inside { waves: Map<Part, Wave[]>; fires(p: Part, n: number): boolean }
interface Men { alive: number[]; manAt(row: number, n: number, out: Float64Array): boolean }
const far = new THREE.Vector3(1e6, 0, 0);
const field = (id: string): { army: Army; crowd: Crowd; waves: Map<Part, Wave[]> } => {
  const b = ix.battles.get(id)!, k = 6371008.8 * Math.PI / 180;
  const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  const army = new Army(b, ground, crowd, ix, 1);
  return { army, crowd, waves: (army as unknown as Inside).waves };
};

describe('a wave', () => {
  it('ends where it began, is thrown back in a crowd and forms again', () => {
    for (const reach of [190, 114, 76, -60, -148]) for (let i = 0; i < 40; i++) {
      const steps = waveOf(reach, i / 40, 130), kinds = steps.map((q) => q.do);
      expect(steps[0]!.from).toBeCloseTo(0, 6); expect(steps.at(-1)!.to).toBeCloseTo(0, 6);
      steps.forEach((q, j) => { expect(q.t).toBeGreaterThan(0); if (j) expect(q.from).toBeCloseTo(steps[j - 1]!.to, 6); });
      expect(kinds.filter((q) => q === 'back').length).toBe(1); expect(kinds.indexOf('rally')).toBe(kinds.indexOf('back') + 1);
      expect(kinds.filter((q) => q === 'check').length).toBeGreaterThan(0); expect(kinds).toContain('give');
      /* never farther than its reach, to either side */
      for (const q of steps) for (const v of [q.from, q.to]) { expect(v * Math.sign(reach)).toBeGreaterThanOrEqual(-1e-6); expect(Math.abs(v)).toBeLessThanOrEqual(Math.abs(reach) + 1e-6); }
    }
  });
});

describe('the battalions of an attack', () => {
  for (const [id, least] of [['borodino', 25], ['smolensk', 12]] as const) it(id, { timeout: 90000 }, () => {
    const { army, crowd, waves } = field(id), all = [...waves];
    expect(all.length).toBeGreaterThanOrEqual(least);
    /* they come again, and not all at one minute */
    expect(all.filter(([, l]) => l.length > 1).length).toBeGreaterThan(all.length / 2);
    expect(new Set(all.map(([, l]) => Math.round(l[0]!.at / 10))).size).toBeGreaterThan(all.length / 3);
    for (const [part, l] of all) {
      l.forEach((q, i) => { if (i) expect(q.at).toBeGreaterThan(l[i - 1]!.to); });
      const q = l[0]!, pose = (t: number): ReturnType<Crowd['pose']> => { army.update(t, far); return { ...crowd.pose(part.row) }; };
      /* the place of the record is the same before and after */
      const home = pose(q.at - 5), after = pose(q.to + 5);
      expect(Math.hypot(after.x - home.x, after.z - home.z)).toBeLessThan(0.01); expect(after.yaw).toBeCloseTo(home.yaw, 6);
      let t = q.at;
      for (const e of q.steps) {
        const now = pose(t + e.t / 2), s = Math.sin(home.yaw), c = Math.cos(home.yaw), out = (now.x - home.x) * s - (now.z - home.z) * c, wide = (now.x - home.x) * c + (now.z - home.z) * s;
        expect(Math.abs(wide)).toBeLessThan(0.01); expect(out).toBeGreaterThan(Math.min(e.from, e.to) - 0.01); expect(out).toBeLessThan(Math.max(e.from, e.to) + 0.01);
        if (e.do === 'back') { expect(now.gait).toBe('back'); expect(now.scatter).toBeGreaterThan(0.4); }
        if (e.do === 'go') { expect(now.gait).toBe('quick'); expect(now.free).toBe(true); }
        t += e.t;
      }
      expect(after.scatter ?? 0).toBeLessThan(0.01);
    }
  });
  it('no man is carried over the ground', { timeout: 90000 }, () => {
    const { army, crowd, waves } = field('borodino'), men = crowd as unknown as Men, out = new Float64Array(2);
    let seen = 0;
    for (const [part, l] of [...waves].slice(0, 12)) {
      const q = l[0]!;
      for (let t = Math.floor(q.at) - 2; t < q.to + 4; t += 3) {
        const step: ([number, number] | null)[][] = []; let n = 0, same = true;
        for (const d of [0, 1]) { army.update(t + d, far); const m = Math.round(crowd.pose(part.row).alive * part.men); if (d && m !== n) same = false; n = m; men.alive[part.row] = m; step.push(Array.from({ length: Math.floor(n / 13) }, (_, i) => (men.manAt(part.row, i * 13, out) ? [out[0]!, out[1]!] : null))); }
        if (same) step[0]!.forEach((p, i) => { const r = step[1]![i]; if (p && r) { seen++; expect(Math.hypot(p[0] - r[0], p[1] - r[1]), `${part.row} ${t - q.at}`).toBeLessThan(4); } });
      }
    }
    expect(seen).toBeGreaterThan(20000);
  });
  it('the same second is the same frame, whichever way the page came to it', { timeout: 60000 }, () => {
    const { army, crowd, waves } = field('borodino'), [part, l] = [...waves][0]!, q = l[0]!;
    for (const d of [30, 170, 300]) {
      army.update(q.at + d, far); const a = JSON.stringify(crowd.pose(part.row));
      army.update(q.to + 4000, far); army.update(q.at + d, far); expect(JSON.stringify(crowd.pose(part.row))).toBe(a);
      army.update(q.at - 900, far); army.update(q.at + d, far); expect(JSON.stringify(crowd.pose(part.row))).toBe(a);
    }
  });
});

describe('fire', () => {
  it('comes in bouts: a battalion fires for minutes, and for minutes it waits', () => {
    const { army } = field('borodino'), inside = army as unknown as Inside, foot = army.units.flatMap((a) => a.parts.filter((p) => p.kind === 'foot' && p.first));
    let on = 0, all = 0; const starts = new Set<number>();
    for (const p of foot) {
      const beats = Array.from({ length: 400 }, (_, n) => inside.fires(p, n + 1000)), runs: { fire: boolean; n: number }[] = [];
      for (const f of beats) { const w = runs.at(-1); if (w?.fire === f) w.n++; else runs.push({ fire: f, n: 1 }); }
      /* 24 seconds a beat: four to eight minutes of fire, three to six of waiting */
      for (const r of runs.slice(1, -1)) { expect(r.n * 24 / 60).toBeGreaterThan(3); expect(r.n * 24 / 60).toBeLessThan(8); }
      on += beats.filter(Boolean).length; all += beats.length; starts.add(beats.indexOf(true) * 100 + runs[1]!.n);
    }
    expect(on / all).toBeGreaterThan(0.5); expect(on / all).toBeLessThan(0.62); expect(starts.size).toBeGreaterThan(20);
  });
  it('the page says that it is a reconstruction, and names the source', () => {
    const say = ARMY_NOTES.find((q) => q.startsWith('Волны атаки'))!;
    expect(say).toContain('реконструкция'); expect(say).toContain('Богданович'); expect(say).toContain('с. 178'); expect(say).toContain('наше допущение');
  });
});
