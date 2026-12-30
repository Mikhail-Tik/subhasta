/* BOARD L-128: a chain of skirmishers keeps to its own half of the ground between the lines (field3d/shared/noman.ts). It used to stand a hundred and fifty metres before its battalion
   whoever was there: behind the enemy's line, or behind his chain. The two fields are built as the page builds them (tests/fielded.ts). */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import type { Army, ArmyUnit } from '../src/field3d/army';
import type { Crowd } from '../src/field3d/crowd';
import { hash11 } from '../src/field3d/drill';
import { CHAIN, gone, halfWay, inTime, NOMAN_GLSL, overFor, type Shift } from '../src/field3d/shared/noman';
import { fielded } from './fielded';

const ix = loadEra(era1812);
type Part = ArmyUnit['parts'][number];
interface Inside { outs: Map<Part, { grid: Uint8Array; overs: Shift[] }>; gridFrom: number; gridTo: number }
interface Men { alive: number[]; uniforms: { uTime: { value: number } }; manAt(row: number, n: number, out: Float64Array): boolean }

describe('the ground between two lines', () => {
  it('is halved: every man of the chain is nearer to his own line than to the enemy', () => {
    let near = 0;
    for (let i = 0; i < 4000; i++) {
      const h = (k: number): number => hash11(i * 0.713 + k * 3.1), own = { x: 0, z: 0, s: 0, c: 1 }, wide = 30 + 60 * h(1);
      const foe = { x: (h(2) - 0.5) * 400, z: -(20 + 380 * h(3)), yaw: h(4) * Math.PI * 2, half: 10 + 70 * h(5) }, d = halfWay(own, wide, foe); if (d === Infinity || d > 300) continue;
      near++;
      for (let u = -1; u <= 1; u += 0.25) for (const e of [-1, -0.5, 0, 0.5, 1]) {
        const x = foe.x + Math.cos(foe.yaw) * e * foe.half, z = foe.z + Math.sin(foe.yaw) * e * foe.half;
        if (-z >= 6) expect(Math.hypot(x - u * wide, z + d)).toBeGreaterThanOrEqual(d);
      }
    }
    expect(near).toBeGreaterThan(1000);
  });
  it('is given up in good time: nobody has to run for it', () => {
    const room = inTime([300, 300, 300, 300, 300, 300, 300, 300, 300, 300, 100, 60, 60, 300]);
    for (let m = 1; m < room.length; m++) expect(room[m - 1]! - room[m]!).toBeLessThanOrEqual(CHAIN.rate + 1e-3);
    expect(room[10]).toBeLessThanOrEqual(60 + CHAIN.rate); expect(room[0]).toBeGreaterThan(280);
  });
  it('is crossed man by man, in the figures\' shader as in the page', () => {
    const js = NOMAN_GLSL.replace('float paceOver(float way) {', 'const paceOver = (way) => {').replace('float goneOver(float seed, float since, float way) {', 'const goneOver = (seed, since, way) => {'), glsl = new Function('hash11', 'clamp', 'max', 'min', `${js}; return goneOver;`)(hash11, (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), Math.max, Math.min) as (a: number, b: number, c: number) => number;
    for (const way of [14, 40, 60, 100]) {
      const at = Array.from({ length: 50 }, (_, i) => gone(i * 0.37 + 0.1, hash11, 14, way));
      expect(new Set(at.map((v) => v.toFixed(3))).size).toBeGreaterThan(20);
      for (let i = 0; i < 50; i++) { expect(glsl(i * 0.37 + 0.1, 14, way)).toBeCloseTo(at[i]!, 6); expect(gone(i * 0.37 + 0.1, hash11, overFor(way), way)).toBe(1); }
      expect(overFor(way) + 5).toBeLessThan(60);
    }
  });
});

describe('the chains of the great fields', () => {
  for (const [id, step, out, moves] of [['smolensk', 20, 1500, 150], ['borodino', 20, 1500, 200]] as const) it(id, { timeout: 90000 }, async () => {
    const { crowd, army } = await fielded(ix, id) as { crowd: Crowd; army: Army }, inside = army as unknown as Inside, men = crowd as unknown as Men, eye = new THREE.Vector3(1e6, 0, 0);
    const first = inside.gridFrom, last = inside.gridTo - 150;
    const wrong: string[] = []; let chains = 0, among = 0, all = 0;
    for (let t = first; t <= last; t += step) {
      army.update(t * 60, eye); men.uniforms.uTime.value = t * 60;
      const lines: { side: string; x: number; z: number; yaw: number; half: number; deep: number; to: number; row: number }[] = [], out_: { side: string; part: Part; x: number; z: number; bx: number; bz: number; yaw: number; men: { x: number; z: number }[] }[] = [];
      for (const a of army.units) for (const p of a.parts) {
        const r = crowd.pose(p.row); if (!(r.alive > 0) || p.wall) continue;
        if ((p.kind === 'foot' || p.kind === 'horse') && !r.formTo && r.form !== 'posts' && r.form !== 'open') { const line = r.form === 'line'; lines.push({ side: a.u.side, x: r.x, z: r.z, yaw: r.yaw, half: line ? p.front / 2 : 11, deep: line ? (p.kind === 'horse' ? 5 : 2) : 14, to: p.kind === 'foot' ? 1 : 0, row: p.row }); }
        if (p.kind === 'skirm' && p.bat && r.gait === 'skirmish') { const q = army.menOf(p)!, b = crowd.pose(p.bat.row), m = Array.from({ length: Math.ceil(q.alive / 4) }, (_, i) => q.at(i * 4)); out_.push({ side: a.u.side, part: p, x: m.reduce((s, e) => s + e.x, 0) / m.length, z: m.reduce((s, e) => s + e.z, 0) / m.length, bx: b.x, bz: b.z, yaw: b.yaw, men: m }); }
      }
      chains += out_.length;
      for (const c of out_) {
        const s = Math.sin(c.yaw), k = Math.cos(c.yaw), to = (e: { x: number; z: number }): { d: number; w: number } => ({ d: s * (e.x - c.bx) - k * (e.z - c.bz), w: Math.abs(k * (e.x - c.bx) + s * (e.z - c.bz)) }), own = to(c).d;
        for (const e of lines) if (e.to && e.side !== c.side) { const q = to(e); if (q.d > 25 && q.w < 60 + e.half && own > q.d - 8) wrong.push(`${crowd.units[c.part.row]!.id} at ${t}: ${own.toFixed(0)} m out, the enemy's line ${q.d.toFixed(0)}`); }
        for (const e of out_) if (e.side !== c.side && Math.cos(e.yaw - c.yaw) < -0.5 && to({ x: e.bx, z: e.bz }).d > 25 && to(e).w < 100 && own > to(e).d - 4) wrong.push(`${crowd.units[c.part.row]!.id} at ${t}: ${own.toFixed(0)} m out, the enemy's chain ${to(e).d.toFixed(0)}`);
        for (const m of c.men) { all++; if (lines.some((f) => { const dx = m.x - f.x, dz = m.z - f.z, u = Math.cos(f.yaw) * dx + Math.sin(f.yaw) * dz, v = -Math.sin(f.yaw) * dx + Math.cos(f.yaw) * dz; return Math.abs(u) < f.half && v > -0.5 && v < f.deep; })) among++; }
      }
    }
    expect(wrong.slice(0, 10)).toEqual([]);
    /* they are still there: the chain is out most of the time it was, and hardly a man of it stands in the ranks of a body */
    expect(chains).toBeGreaterThan(out); expect(among / all).toBeLessThan(0.005);
    /* they give ground and follow, and nobody jumps on the way */
    const goes = [...inside.outs].flatMap(([part, q]) => q.overs.filter((o) => o.from !== o.to).map((o) => ({ part, o })));
    expect(goes.length).toBeGreaterThan(moves); expect(goes.filter(({ o }) => o.to < o.from).length).toBeGreaterThan(moves / 3);
    const xz = new Float64Array(3);
    for (let i = 0; i < goes.length; i += 9) {
      const { part, o } = goes[i]!; let was: [number, number][] | null = null, count = 0;
      for (let t = Math.floor(o.at) - 1; t < o.at + overFor(o.to - o.from) + 2; t++) {
        army.update(t, eye); men.uniforms.uTime.value = t; const pose = crowd.pose(part.row), alive = (men.alive[part.row] = Math.round(pose.alive * part.men));
        const now = [0, 0.3, 0.6].map((f): [number, number] => { men.manAt(part.row, Math.floor(part.men * f), xz); return [xz[0]!, xz[1]!]; });
        /* (the card finds him where he is drawn) */
        const told = army.menOf(part)!; now.forEach((q, j) => { const e = told.at(Math.floor(part.men * [0, 0.3, 0.6][j]!)); if (Math.hypot(e.x - q[0], e.z - q[1]) > 0.3) wrong.push(`${crowd.units[part.row]!.id} at ${t}: the card looks for him ${Math.hypot(e.x - q[0], e.z - q[1]).toFixed(1)} m off`); });
        if (was && alive === count) now.forEach((q, j) => { if (Math.hypot(q[0] - was![j]![0], q[1] - was![j]![1]) > 5) wrong.push(`${crowd.units[part.row]!.id} at ${t}: a man jumps`); });
        was = now; count = alive;
      }
    }
    expect(wrong.slice(0, 10)).toEqual([]);
  });
});
it('a skirmisher on his way has his musket in his hand and does not fire', () => {
  const src = readFileSync('src/field3d/crowd.ts', 'utf8');
  expect(src).toMatch(/gOver = paceOver\(way\)/); expect(src).toMatch(/\* \(gOver > 0\.5 \? 0\.0 : 1\.0\); ram = c;/); expect(src).toMatch(/if \(gOver > 0\.5\) one = 7\.0;/);
});
