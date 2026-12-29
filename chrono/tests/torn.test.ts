/* A wood tears the ranks (BOARD L-115, shared/torn.ts): files stray where there are trees about them and only there; nobody comes to stand on another; the page and
   the figures' shader reckon the same; coming into a wood nobody is carried. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { GROUNDS } from '../src/data/eras';
import { loadEra } from '../src/core/load';
import { Army, ARMY_NOTES } from '../src/field3d/army';
import { Cover } from '../src/field3d/cover';
import { Crowd, seedOf } from '../src/field3d/crowd';
import { hash11, slotOf } from '../src/field3d/drill';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { packShade, shadeOf, thickOf, TORN_GLSL, TORN_MOST, tornOf } from '../src/field3d/shared/torn';
import { groundOf, planOf, relief } from './relief';

const LINES = { files: 174, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 29, crewPerGun: 8, men: 520 };
const HALF = (LINES.files * LINES.fileSpacing) / 2;

describe('a body among trees', () => {
  it('in the open stands as it stood; in a wood no file keeps the front, and nobody stands on another', () => {
    for (const form of ['line', 'column'] as const) for (const row of [3, 71, 408]) {
      const men = Array.from({ length: 520 }, (_, n) => { const s = seedOf(row, n), p = slotOf(form, n, s, 520, LINES), t = tornOf(p.x, p.z, row, s, 1, 1, HALF, 0.62); const o = tornOf(p.x, p.z, row, s, 0, 0, HALF, 0.62); expect(Math.abs(o.x) + Math.abs(o.z) + Math.abs(o.turn)).toBe(0); return { x: p.x + t.x, z: p.z + t.z, by: t.z, rank: n % 3 }; });
      const by = men.filter((_, n) => slotOf(form, n, seedOf(row, n), 520, LINES).z < 0.3).map((q) => q.by), mean = by.reduce((a, b) => a + b, 0) / by.length;
      expect(Math.sqrt(by.reduce((a, b) => a + (b - mean) ** 2, 0) / by.length), `${form} ${row}`).toBeGreaterThan(0.9);
      expect(Math.max(...by.map(Math.abs))).toBeLessThan(TORN_MOST + 0.6);
      let close = 0;
      men.forEach((a, i) => { for (let j = i + 1; j < men.length; j++) if (Math.hypot(a.x - men[j]!.x, a.z - men[j]!.z) < 0.34) close++; });
      expect(close / men.length, `${form} ${row}`).toBeLessThan(0.01);
    }
  });
  it('one wing in the wood: that wing alone', () => {
    const [l, r] = shadeOf((u) => (u > 0.2 ? 1 : 0));
    expect(l).toBe(0); expect(r).toBeCloseTo(0.8, 6);
    let left = 0, right = 0;
    for (let x = 1; x < HALF; x += 0.62) { left = Math.max(left, Math.abs(tornOf(-HALF + x * 0.2, 0, 5, 0.3, l, r, HALF, 0.62).z)); right = Math.max(right, Math.abs(tornOf(HALF - x * 0.5, 0, 5, 0.3, l, r, HALF, 0.62).z)); }
    expect(left).toBeLessThan(0.5); expect(right).toBeGreaterThan(1);
    expect(thickOf(0.2)).toBe(0); expect(thickOf(0.8)).toBe(1); expect(shadeOf(() => 1)).toEqual([1, 1]);
    for (const row of [0, 1, 256]) for (const w of [0, 0.3, 1, 2]) { const v = Math.fround(packShade(row, w)); expect(Math.floor(v)).toBe(row); expect((v - Math.floor(v)) / 0.98).toBeCloseTo(Math.min(1, w), 4); }
  });
  it('is the same in the shader', () => {
    const src = TORN_GLSL.slice(TORN_GLSL.indexOf('vec3 tornOf')).replace(/vec3 tornOf\([^)]*\)/, 'function tornOf(a, row, seed, shade, half_, file)').replace(/float (?=w = |lag = )/g, 'let ').replace(/return w \* vec3\(/, 'return vec3(w, ');
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const f = new Function('floor', 'mix', 'clamp', 'min', 'max', 'sin', 'hash11', 'vec3', `${src}; return tornOf;`)(Math.floor, (a: number, b: number, k: number) => a + (b - a) * k, (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), Math.min, Math.max, Math.sin, hash11, (w: number, x: number, y: number, z: number) => [w * x, w * y, w * z]) as (a: { x: number; y: number }, row: number, seed: number, shade: { x: number; y: number }, half: number, file: number) => number[];
    for (let k = 0; k < 40; k++) { const x = (k - 20) * 2.7, z = (k % 3) * 0.66, seed = hash11(k), t = tornOf(x, z, k * 7, seed, 0.2, 0.9, HALF, 0.62), g = f({ x, y: z }, k * 7, seed, { x: 0.2, y: 0.9 }, HALF, 0.62); expect(g[0]).toBeCloseTo(t.x, 2); expect(g[1]).toBeCloseTo(t.z, 2); expect(g[2]).toBeCloseTo(t.turn, 2); }
  });
  it('says on the page whose word it is, and that the measure is ours', () => { expect(ARMY_NOTES.some((q) => q.includes('Лоссберг') && q.includes('реконструкция'))).toBe(true); });
});

describe('Borodino', () => {
  it('the ranks are torn in the wood and nowhere else, and nobody is carried from place to place', { timeout: 60000 }, async () => {
    const ix = loadEra(era1812), m = readGrounds(GROUNDS['war-1812']).find((q) => q.battleId === 'borodino')!, b = ix.battles.get('borodino')!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks), plan = readPlan(relief(planOf(m.files.ground)), g, b.date.start)!;
    const cover = new Cover(g, { villages: plan.villages.map((v) => ({ x: v.x, z: v.z, r: 200 })), works: [] }, plan), wood = (x: number, z: number): number => cover.at(cover.wood, x, z);
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), army = new Army(b, g, crowd, ix, 1, [], [], cover), eye = new THREE.Vector3(1e6, 0, 0);
    army.woods(cover);
    let inWood = 0, torn = 0, open = 0, fast = 0, seen = 0;
    for (const h of [8, 10.1, 11.5, 14, 16.2]) {
      const at = (sec: number): Map<string, { x: number; z: number }> => { army.update(sec, eye); const out = new Map<string, { x: number; z: number }>(); for (const a of army.units) for (const p of a.parts) if (p.kind === 'foot') { const st = army.menOf(p); if (st) for (let n = 0; n < st.alive; n += 41) out.set(`${p.row}:${n}`, st.at(n)); } return out; };
      const now = at(h * 3600);
      for (const a of army.units) for (const p of a.parts) {
        const q = crowd.pose(p.row); if (p.kind !== 'foot' || !(q.alive > 0) || q.form !== 'line' && q.form !== 'column' || q.formTo) continue;
        const w = wood(q.x, q.z); if (w > 0.8) { inWood++; if (q.wood && q.wood[0] + q.wood[1] > 0.5) torn++; } else if (w < 0.05 && q.wood && q.wood[0] > 0.9 && q.wood[1] > 0.9) open++;
        expect(q.wood === undefined || q.wood.every((v) => v >= 0 && v <= 1)).toBe(true);
      }
      const next = at(h * 3600 + 1);
      for (const [k, q] of next) { const o = now.get(k); if (!o) continue; seen++; if (Math.hypot(q.x - o.x, q.z - o.z) > 6) fast++; }
    }
    /* nobody of those in the wood is closer to another than a shoulder's breadth, but for a few who are pushed together; nobody stands in another */
    army.update(10.1 * 3600, eye);
    let men = 0, touch = 0, inside = 0; const cell = new Map<number, { x: number; z: number }[]>(), key = (x: number, z: number): number => Math.floor(x) * 65536 + Math.floor(z);
    for (const a of army.units) for (const p of a.parts) {
      const w = crowd.pose(p.row).wood, st = p.kind === 'foot' && w && w[0] + w[1] > 0.4 ? army.menOf(p) : null; if (!st) continue;
      for (let n = 0; n < st.alive; n++) {
        const q = st.at(n); if (!q) continue; men++;
        for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const e of cell.get(key(q.x + i, q.z + j)) ?? []) { const d = Math.hypot(e.x - q.x, e.z - q.z); if (d < 0.34) touch++; if (d < 0.2) inside++; }
        const k = key(q.x, q.z); (cell.get(k) ?? cell.set(k, []).get(k)!).push({ x: q.x, z: q.z });
      }
    }
    expect(men).toBeGreaterThan(20000); expect(touch / men).toBeLessThan(0.006); expect(inside / men).toBeLessThan(0.0006);
    expect(inWood).toBeGreaterThan(10); expect(torn / inWood).toBeGreaterThan(0.8); expect(open).toBe(0);
    expect(seen).toBeGreaterThan(3000); expect(fast / seen).toBeLessThan(0.002);
  });
});
