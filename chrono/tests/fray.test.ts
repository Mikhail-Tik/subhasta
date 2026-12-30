/* BOARD L-129: hand to hand there is no line (field3d/shared/fray.ts): it bends and breaks into knots with daylight between them, both sides are moved by one field, so nobody comes to stand
   in an enemy, and every file walks to its place and back. The two fields are built as the page builds them (tests/fielded.ts). */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { ARMY_NOTES, type ArmyUnit } from '../src/field3d/army';
import { CLASH } from '../src/field3d/crowd';
import { hash11 } from '../src/field3d/drill';
import { FRAY, FRAY_MOST, FRAY_WIDE, frayed, frayFrom, frayGlsl, frayTo, packFray, tornLeft } from '../src/field3d/shared/fray';
import { fielded } from './fielded';

const FILE = 0.62, RANK = 0.66, HALF = 40, ix = loadEra(era1812);
type Part = ArmyUnit['parts'][number];
interface Strike { at: number; out: number; foe: Part; mine: boolean }
interface Men { alive: number[]; uniforms: { uTime: { value: number } }; manAt(row: number, n: number, out: Float64Array): boolean }
const files = Array.from({ length: Math.round((HALF * 2) / FILE) }, (_, i) => (i - (HALF * 2) / FILE / 2) * FILE);
const of = (side: 1 | -1, seed: number): number => Math.fround(packFray({ at: 0, seed, side, foe: HALF }));

describe('a fight hand to hand', () => {
  it('is bent, and broken by daylight into knots', () => {
    for (let k = 0; k < 24; k++) {
      const p = of(1, hash11(k * 3.3)), q = files.map((x) => frayed(p, x, 0, FILE, RANK, 40, CLASH)), z = q.map((o) => o.z), mean = z.reduce((a, b) => a + b, 0) / z.length;
      expect(Math.sqrt(z.reduce((a, b) => a + (b - mean) ** 2, 0) / z.length)).toBeGreaterThan(1.2);
      const open = q.filter((o) => o.gap > 0.5).length / q.length; expect(open).toBeGreaterThan(0.08); expect(open).toBeLessThan(0.6);
    }
  });
  it('moves both sides by one field: across from each other they are never nearer than they met, but for the step they close in by', () => {
    for (let k = 0; k < 12; k++) for (const t of [2, 9, 18, 40, 64]) {
      const s = hash11(k * 5.7), a = of(1, s), b = of(-1, s);
      for (const u of files) {
        /* who stood faces −z from z = 0; who came at him faces +z from z = −d: his own right is the other's left */
        const m = frayed(a, u, 0, FILE, RANK, t, CLASH), o = frayed(b, -u, 0, FILE, RANK, t, CLASH);
        if (t > 25 && t < 65) expect(m.x).toBeCloseTo(-o.x, 1);   // (he who comes has drawn together on his way)
        expect(m.z + o.z).toBeGreaterThanOrEqual(-2 * FRAY.close - 1e-6);
      }
    }
  });
  it('a file moves as one: nobody passes through his comrade, and nobody goes farther than the detail reckons', () => {
    for (let k = 0; k < 12; k++) for (const side of [1, -1] as const) for (const t of [-8, 5, 30, 64, 80, 100]) {
      const p = of(side, hash11(k * 2.9));
      files.forEach((x, i) => {
        const [a, b, c] = [0, 1, 2].map((r) => frayed(p, x, r * RANK, FILE, RANK, t, CLASH)) as [ReturnType<typeof frayed>, ReturnType<typeof frayed>, ReturnType<typeof frayed>];
        expect(b.z - a.z).toBeGreaterThanOrEqual(-1e-6); expect(c.z - b.z).toBeGreaterThanOrEqual(-1e-6);
        for (const o of [a, b, c]) { expect(Math.abs(o.z)).toBeLessThan(FRAY_MOST + FRAY.lap); expect(Math.abs(o.x)).toBeLessThan(FRAY_WIDE); }
        if (i) { const n = frayed(p, files[i - 1]!, 0, FILE, RANK, t, CLASH); expect(x + a.x - files[i - 1]! - n.x).toBeGreaterThan(FILE * 0.7); }
      });
    }
  });
  it('begins and ends in the ranks, and on the way nobody is carried: at a walk, and at the pace the figures step by', () => {
    for (let k = 0; k < 12; k++) for (const side of [1, -1] as const) {
      const p = of(side, hash11(k * 7.1));
      for (let i = 0; i < files.length; i += 7) {
        const at = (t: number): ReturnType<typeof frayed> => frayed(p, files[i]!, RANK, FILE, RANK, t, CLASH);
        for (const t of [frayFrom, frayTo(CLASH)]) { expect(Math.abs(at(t).z)).toBeLessThan(1e-6); expect(Math.abs(at(t).x)).toBeLessThan(1e-6); }
        for (let t = frayFrom; t < frayTo(CLASH); t += 1.5) { const a = at(t), b = at(t + 0.5), v = (a.z - b.z) / 0.5; expect(Math.abs(v)).toBeLessThan(1.3); expect(a.v).toBeCloseTo(v, 6); }
      }
    }
    expect(tornLeft(frayFrom, CLASH)).toBe(1); expect(tornLeft(20, CLASH)).toBe(0); expect(tornLeft(frayTo(CLASH), CLASH)).toBe(1);
  });
  it('whoever has nobody before him, at the end of the longer front, laps round it', () => {
    const p = Math.fround(packFray({ at: 0, seed: 0.3, side: 1, foe: 15 })), near = Math.fround(packFray({ at: 0, seed: 0.3, side: 1, foe: 60 }));
    for (const x of [30, -30]) { const a = frayed(p, x, 0, FILE, RANK, 40, CLASH), b = frayed(near, x, 0, FILE, RANK, 40, CLASH); expect(a.z).toBeLessThan(b.z - 1); expect(Math.sign(a.turn - b.turn)).toBe(-Math.sign(x)); }
  });
  it('is the same in the shader', () => {
    const src = frayGlsl(CLASH).replace(/\/\*[\s\S]*?\*\//g, '').replace(/6\.2831853 \* vec4\(/g, 'turns(')
      .replace(/\b(?:float|vec4) (\w+)\(([^)]*)\) \{/g, (_m, n: string, a: string) => `function ${n}(${a.replace(/(out )?(float|vec2|vec4) /g, '')}) {`).replace(/\b(?:float|vec4) /g, 'let ').replace('return q;', 'q.v = v; return q;');
    const TAU = 6.2831853, pick = { hash11, turns: (x: number, y: number, z: number, w: number) => ({ x: x * TAU, y: y * TAU, z: z * TAU, w: w * TAU }), clamp: (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), sin: Math.sin, cos: Math.cos, abs: Math.abs, floor: Math.floor, min: Math.min, max: Math.max, vec4: (x: number, y: number, z: number, w: number) => ({ x, y, z, w }) };
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const f = new Function(...Object.keys(pick), `${src}; return [frayed, tornLeft];`)(...Object.values(pick)) as [(p: number, a: { x: number; y: number }, file: number, rank: number, t: number) => { x: number; y: number; z: number; w: number; v: number }, (t: number) => number];
    for (let k = 0; k < 200; k++) {
      const p = of(k % 2 ? 1 : -1, hash11(k)), x = (k - 100) * 0.31 * 1.7, z = (k % 3) * RANK, t = frayFrom + hash11(k * 1.9) * (frayTo(CLASH) - frayFrom), a = frayed(p, x, z, FILE, RANK, t, CLASH), b = f[0](p, { x, y: z }, FILE, RANK, t);
      expect(b.x).toBeCloseTo(a.x, 2); expect(b.y).toBeCloseTo(a.z, 2); expect(b.z).toBeCloseTo(a.turn, 2); expect(b.w).toBeCloseTo(a.gap, 2); expect(b.v).toBeCloseTo(a.v, 2); expect(f[1](t)).toBeCloseTo(tornLeft(t, CLASH), 2);
    }
  });
  it('says on the page that the measure is ours', () => { expect(ARMY_NOTES.some((q) => q.startsWith('Рукопашная — реконструкция') && q.includes('кучками'))).toBe(true); });
});

describe('on the fields of Borodino and Smolensk', () => {
  for (const id of ['borodino', 'smolensk']) it(`nobody stands in an enemy, and the card finds a man where he is drawn: ${id}`, { timeout: 120000 }, async () => {
    const { crowd, army } = await fielded(ix, id), c = crowd as unknown as Men, eye = new THREE.Vector3(1e6, 0, 0), xz = new Float64Array(2);
    const list = [...(army as unknown as { strikes: Map<Part, Strike[]> }).strikes].flatMap(([part, l]) => l.filter((q) => q.mine).map((q) => ({ part, ...q }))); expect(list.length).toBeGreaterThan(20);
    let asked = 0, close = 0, off = 0, seen = 0;
    for (let i = 0; i < list.length; i += Math.max(1, Math.floor(list.length / 8))) for (const t of [3, 20, 45, 70, 90]) {
      const q = list[i]!, sec = q.at + q.out + t; army.update(sec, eye); c.uniforms.uTime.value = sec;
      const men = [q.part, q.foe].map((p) => { const n = c.alive[p.row] = Math.round(crowd.pose(p.row).alive * p.men), out: [number, number, number][] = []; for (let m = 0; m < n; m++) if (c.manAt(p.row, m, xz)) out.push([xz[0]!, xz[1]!, m]); return out; });
      for (const a of men[0]!) { asked++; if (men[1]!.some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.45)) close++; }
      if (t === 45) for (const [k, p] of [q.part, q.foe].entries()) { const st = army.menOf(p)!; for (const [x, z, m] of men[k]!.filter((_, j) => j % 5 === 0)) { const w = st.at(m); seen++; if (Math.hypot(w.x - x, w.z - z) > 1.2) off++; } }
    }
    expect(asked).toBeGreaterThan(5000); expect(close / asked).toBeLessThan(0.0005);
    expect(seen).toBeGreaterThan(500); expect(off / seen).toBeLessThan(0.02);
  });
});
