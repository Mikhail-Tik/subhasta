/* Ranks not drawn with a ruler (BOARD L-126). The regulation of 1 August 1791 (p. 49, 198) and Jomini (Précis, t. 2, 1838, p. 230) say how a battalion loses its dressing: one wing hangs back,
   one half is pushed together and the other opens. How far is ours. The colours keep theirs, men keep a shoulder apart, and out of the fire order stays. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { Army, ARMY_NOTES } from '../src/field3d/army';
import { Crowd, type UnitPose } from '../src/field3d/crowd';
import { hash11, packStray, stray, unpackStray } from '../src/field3d/drill';
import type { Ground } from '../src/field3d/ground';
import { bentLine, DRESS, DRESS_GLSL, FRONT, unevenAt, woundColumn } from '../src/field3d/shared/dressing';

const ROWS = Array.from({ length: 60 }, (_, r) => r * 7 + 3), F = 0.62, HALF = 96;
describe('a line', () => {
  it('keeps its dressing at the colours and loses it towards the wings', () => {
    for (const r of ROWS) for (const k of [0.4, 1, 2]) for (const t of [0, 27_000, 60_000]) { const o = bentLine(0, r, k, t); expect(Math.hypot(o.x, o.z)).toBeLessThan(1e-9); }
    const bent = ROWS.map((r) => { const z = Array.from({ length: 2 * HALF + 1 }, (_, i) => bentLine((i - HALF) * F, r, 1, 40_000).z); return Math.max(...z) - Math.min(...z); });
    expect(Math.min(...bent)).toBeGreaterThan(1.2); expect(Math.max(...bent)).toBeLessThan(5);
  });
  it('opens gaps between its platoons, and nowhere pushes two men into one', () => {
    let gaps = 0;
    for (const r of ROWS) for (const k of [0.5, 1, 2, DRESS.most]) for (let i = 1 - HALF; i <= HALF; i++) {
      const a = bentLine((i - 1) * F, r, k, 9000), b = bentLine(i * F, r, k, 9000), d = F + b.x - a.x;
      expect(d).toBeGreaterThan(0.5); if (k === 1 && d > F + 0.3) gaps++;
    }
    expect(gaps / ROWS.length).toBeGreaterThan(2);
  });
  it('no two battalions are bent alike', () => { const z = (r: number): string => [-50, -25, 25, 50].map((x) => bentLine(x, r, 1, 0).z.toFixed(1)).join(); expect(new Set(ROWS.map(z)).size).toBe(ROWS.length); });
});
describe('a column', () => {
  it('winds a little and is now longer, now shorter; nobody treads on the man before him', () => {
    for (const r of ROWS) { let was = 0; for (let z = 1.3; z < 110; z += 1.3) { const o = woundColumn(z, r, 1.6, 5000), d = 1.3 + o.z - was; expect(d).toBeGreaterThan(0.95); expect(Math.abs(o.x)).toBeLessThan(1.2); was = o.z; } }
  });
});
describe('the front of a corps', () => {
  it('follows no ruler, and its battalions do not run into each other', () => {
    for (let who = 0; who < 80; who++) {
      const at = Array.from({ length: 13 }, (_, i) => ({ x: (i - 6) * 107, ...unevenAt((i - 6) * 107, 0, who) })), d = at.map((q) => q.ahead);
      expect(Math.max(...d) - Math.min(...d)).toBeGreaterThan(9); expect(Math.max(...d.map(Math.abs))).toBeLessThan(2 * (FRONT.bend + FRONT.over) + FRONT.own);
      /* the flanks of two neighbours, 96 m of front each, on the ground */
      for (let i = 1; i < at.length; i++) { const a = at[i - 1]!, b = at[i]!, r = { x: a.x + 48 * Math.cos(a.turn), z: -a.ahead + 48 * Math.sin(a.turn) }, l = { x: b.x - 48 * Math.cos(b.turn), z: -b.ahead - 48 * Math.sin(b.turn) }; expect(l.x - r.x).toBeGreaterThan(8); expect(Math.abs(l.z - r.z)).toBeLessThan(14); expect(Math.abs(b.turn)).toBeLessThan(0.25); }
    }
  });
});
it('one number holds the man\'s own unrest and the body\'s; up to 1 all is as it was', () => {
  for (const v of [0, 0.22, 0.64, 1, 1.37, 2.6, 4]) expect(unpackStray(Math.fround(packStray(v, 0, 0.6, true))).loose).toBeCloseTo(v, 2);
  const a = stray('line', 40, 600, 0.3, 9, 31, 0, 1, 0, 500), b = stray('line', 40, 600, 0.3, 9, 31, 0, 2, 0, 500), o = bentLine(31, 9, 1, 500); expect(b.x - a.x).toBeCloseTo(o.x, 9); expect(b.z - a.z).toBeCloseTo(o.z, 9);
});
it('the shader reckons the same', () => {
  const js = DRESS_GLSL.replace(/^(?:vec2|float) (\w+)\(([^)]*)\)/gm, (_, n: string, a: string) => `function ${n}(${a.replace(/\bfloat /g, '')})`).replace(/\bfloat /g, 'let ').replace(/k \* (vec2\([\s\S]*?\));\n\}/, 'times(k, $1);\n}');
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const run = new Function('uTime', 'hash11', 'vec2', 'times', 'max', 'min', 'abs', 'floor', 'sin', 'cos', `${js}; return { bentLine, woundColumn };`) as (...a: unknown[]) => { bentLine(x: number, r: number, k: number): { x: number; z: number }; woundColumn(z: number, r: number, k: number): { x: number; z: number } };
  const v = (x: number, z: number): { x: number; z: number } => ({ x, z });
  for (const t of [0, 31_234]) { const s = run(t, hash11, v, (k: number, q: { x: number; z: number }) => v(k * q.x, k * q.z), Math.max, Math.min, Math.abs, Math.floor, Math.sin, Math.cos);
    for (const r of [3, 88, 401]) for (const x of [-60.3, -17.1, -0.4, 0, 8.4, 16.8, 51]) for (const k of [0.4, 1, 2.3]) { const a = s.bentLine(x, r, k), b = bentLine(x, r, k, t), c = s.woundColumn(Math.abs(x), r, k), d = woundColumn(Math.abs(x), r, k, t); expect(a.x).toBeCloseTo(b.x, 5); expect(a.z).toBeCloseTo(b.z, 5); expect(c.x).toBeCloseTo(d.x, 5); expect(c.z).toBeCloseTo(d.z, 5); }
  }
});

describe('on the field of Borodino', () => {
  const ix = loadEra(era1812), b = ix.battles.get('borodino')!, K = 6371008.8 * Math.PI / 180;
  const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * K * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * K }), heightAt: () => 0 } as unknown as Ground;
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), army = new Army(b, ground, crowd, ix, 1), eye = new THREE.Vector3(1e6, 0, 0);
  const inside = army as unknown as { nearGrid: Float32Array[]; gridFrom: number; plans: Map<string, { legs: { D: number; go0: number; go1: number }[] }> }, men = crowd as unknown as { alive: number[]; manAt(row: number, n: number, out: Float64Array): boolean };
  it('who stands before the enemy has lost his dressing, who waits far behind has not', () => {
    let hot = 0, calm = 0;
    for (let m = 400; m < 1150; m += 25) { army.update(m * 60, eye);
      army.units.forEach((a, k) => { const near = [0, 1, 2, 3].map((q) => inside.nearGrid[k]![m - q - inside.gridFrom] ?? 0), goes = inside.plans.get(a.u.id)!.legs.some((l) => l.D > 1 && m * 60 > l.go0 && m * 60 < l.go1 + 60);
        if (goes) return;
        for (const p of a.parts as unknown as { kind: string; row: number; men: number }[]) { const q = crowd.pose(p.row); if (p.kind !== 'foot' || !q || q.form !== 'line' && q.form !== 'column' || q.formTo || !(q.alive > 0.94)) continue;
          if (near.every((d) => d < 480) && q.form === 'line') { hot++; /* L-129: hand to hand the bend is common to both sides (tests/fray.test.ts) */ if (!q.fray) expect(q.loose ?? 0).toBeGreaterThan(1.3); } else if (near.every((d) => d > 1050)) { calm++; expect(q.loose ?? 0).toBeLessThan(1); } } }); }
    expect(hot).toBeGreaterThan(40); expect(calm).toBeGreaterThan(40);
  });
  it('and nobody is carried over the ground faster than a man runs while the line bends and dresses', () => {
    const A = new Float64Array(2), B = new Float64Array(2); let looked = 0, worst = 0;
    for (let m = 420; m < 1100; m += 13) for (const a of army.units) for (const p of a.parts as unknown as { kind: string; row: number }[]) {
      if (p.kind !== 'foot') continue;
      /* every battalion is asked at its own second */
      const at = m * 60 + (p.row * 17) % 60; if ((p.row + m) % 23) continue;
      army.update(at, eye); const q: UnitPose = { ...crowd.pose(p.row)! }, n = men.alive[p.row]!; if (!(q.alive > 0) || q.formTo || (q.scatter ?? 0) > 0.05 || q.form === 'posts') continue;
      const was = [0.05, 0.3, 0.7, 0.95].map((s) => { const j = Math.floor(n * s); return men.manAt(p.row, j, A) ? [j, A[0]!, A[1]!] as const : null; }); army.update(at + 0.5, eye); const r = crowd.pose(p.row)!; if (r.formTo || r.form !== q.form || men.alive[p.row] !== n) continue;
      for (const w of was) if (w && men.manAt(p.row, w[0], B)) { looked++; worst = Math.max(worst, Math.hypot(B[0]! - w[1], B[1]! - w[2]) / 0.5); }
    }
    expect(looked).toBeGreaterThan(400); expect(worst).toBeLessThan(4.6);
  });
});
it('«Источник» tells whose word it is and what is ours', () => { const n = ARMY_NOTES.find((q) => q.includes('равнение'))!; expect(n).toMatch(/с\. 198/); expect(n).toMatch(/Жомини/); expect(n).toMatch(/реконструкция/); });
