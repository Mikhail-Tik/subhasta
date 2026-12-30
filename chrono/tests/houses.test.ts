/* Troops among the houses of a town (BOARD L-75): every file counts its places over open ground, a house across it is stepped over. Nobody stands in a
   house, on another or out of his order; the unit's place by the record is not moved; the shader reads what the page reads. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { GROUNDS } from '../src/data/eras';
import { loadEra } from '../src/core/load';
import { Army, ARMY_NOTES } from '../src/field3d/army';
import { City } from '../src/field3d/city';
import { Crowd } from '../src/field3d/crowd';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { Around, AROUND_GLSL, LAT, stepOf } from '../src/field3d/shared/around';
import { groundOf, planOf, relief } from './relief';

const REST = { x: 0, z: 0, yaw: 0 };
/* a house 8 m wide and 6 deep, its front 2 m behind the front rank; and another behind it */
const house = (x: number, z: number): boolean => Math.abs(x) < 4 && z > 2 && z < 8 || x > 1 && x < 9 && z > 14 && z < 20;

describe('a file among houses', () => {
  const box = [-20, 20, -0.1, 12] as const, w = new Around(house), row = w.rowOf(REST, 'column', 'foot', box, true);
  it('steps over what is built, and keeps its order and its distances', () => {
    expect(row).toBeGreaterThan(0);
    for (let x = -19; x < 20; x += 0.31) {
      let was = -Infinity;
      for (let z = 0; z < 12; z += 0.66) { const q = z + w.back(row, stepOf('column'), x, z); expect(house(x, q), `${x} ${z}`).toBe(false); expect(q - was).toBeGreaterThan(0.65); was = q; }
    }
    expect(w.back(row, stepOf('column'), -10, 9)).toBe(0);
    expect(w.back(row, stepOf('column'), 0, 1)).toBe(0);
    expect(w.back(row, stepOf('column'), 0, 4)).toBeGreaterThan(5.9);
  });
  it('a body in the open has no row; one that may not be reckoned yet says so; the same place gives the same row', () => {
    expect(w.rowOf({ x: 500, z: 0, yaw: 1 }, 'column', 'foot', box, true)).toBe(0);
    expect(w.rowOf({ x: 1, z: 0, yaw: 0 }, 'column', 'foot', box, false)).toBe(-1);
    expect(w.rowOf(REST, 'column', 'foot', box, false)).toBe(row);
  });
  it('a front rank that stands in a house goes behind it with its whole file', () => {
    const at = { x: 0, z: 5, yaw: 0 }, r = w.rowOf(at, 'line', 'foot', [-20, 20, -0.1, 1.4], true);
    for (const z of [0, 0.66, 1.32]) { const by = w.back(r, stepOf('line'), 0.3, z); expect(by).toBeGreaterThan(3); expect(by).toBeLessThan(4.2); expect(house(0.3, 5 + z + by)).toBe(false); }
  });
  it('is the same in the shader', () => {
    const body = AROUND_GLSL.slice(AROUND_GLSL.indexOf('vec2 aroundOf')).replace('vec2 aroundOf(float row, float form, vec2 a)', 'function aroundOf(row, form, a)').replace(/\b(?:float|vec4) (?=\w+ =)/g, 'let ').replace(/\bint\(/g, 'Math.trunc(');
    const fetch = (_: unknown, p: number[]): Record<string, number> => { const o = (p[1]! * LAT + p[0]!) * 4, d = w.data; return { x: d[o]!, y: d[o + 1]!, z: d[o + 2]!, w: d[o + 3]! }; };
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const g = new Function('texelFetch', 'uAround', 'ivec2', 'vec2', 'abs', 'floor', 'clamp', `${body}; return aroundOf;`)(fetch, null, (...q: number[]) => q, (...q: number[]) => q, Math.abs, Math.floor, (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))) as (r: number, f: number, a: { x: number; y: number }) => number[];
    for (let x = -19; x < 20; x += 0.47) for (let z = -2; z < 14; z += 0.7) expect(g(row, 1, { x, y: z })[0]).toBeCloseTo(w.back(row, stepOf('column'), x, z), 9);
    expect(g(0, 1, { x: 0, y: 4 })).toEqual([0, 1]);
  });
});

describe('Smolensk', () => {
  it('the troops stand among the houses, not in them; nobody is carried from place to place', { timeout: 120000 }, async () => {
    const ix = loadEra(era1812), m = readGrounds(GROUNDS['war-1812']).find((b) => b.battleId === 'smolensk')!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks), plan = readPlan(relief(planOf(m.files.ground)), g)!;
    const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } });
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
    const army = new Army(ix.battles.get('smolensk')!, g, crowd, ix, 1, [], [], undefined, plan.masonry), eye = new THREE.Vector3(1e6, 0, 0), cam = new THREE.PerspectiveCamera(), men = crowd as unknown as { manAt(row: number, n: number, out: Float64Array): boolean; fallen: { x: number; z: number; yaw: number }[] };
    cam.position.copy(eye); crowd.aroundPerFrame = Infinity;
    const xz = new Float64Array(2), look = (sec: number, every: number): { all: number; inside: number; at: Map<string, [number, number]> } => {
      army.update(sec, eye); crowd.update(cam, sec);
      let all = 0, inside = 0; const at = new Map<string, [number, number]>();
      for (const a of army.units) for (const p of a.parts) { if (p.kind === 'gun') continue; const pose = crowd.pose(p.row), n = Math.round(pose.alive * p.men), rests = !!pose.rest && !pose.formTo; for (let i = 0; i < n; i += every) if (men.manAt(p.row, i, xz)) { if (rests) { all++; if (city.solidAt(xz[0]!, xz[1]!)) inside++; } at.set(`${p.kind} ${p.row} ${i}`, [xz[0]!, xz[1]!]); } }
      return { all, inside, at };
    };
    try {
      const hours = [600, 1500, 2360, 2520].map((q) => q * 60), before = hours.map((t) => look(t, 7));
      const lying = (): number => men.fallen.filter((f) => city.solidAt(f.x, f.z)).length, dead = men.fallen.length, under = lying();
      crowd.among((x, z) => city.solidAt(x, z));
      /* nor do the fallen lie in a house: at the foot of its wall */
      expect(men.fallen.length).toBe(dead); expect(under).toBeGreaterThan(20); expect(lying()).toBe(0);
      const after = hours.map((t) => look(t, 7));
      for (let i = 0; i < hours.length; i++) { expect(after[i]!.all).toBe(before[i]!.all); expect(after[i]!.inside / after[i]!.all, String(hours[i])).toBeLessThan(0.001); expect(after[i]!.inside).toBeLessThan(before[i]!.inside / 10 + 1); }
      /* the card, the thing in hand and the ball look for a man where he is drawn */
      let met = 0; const lost: string[] = [];
      look(hours[2]!, 23);
      for (const a of army.units) for (const p of a.parts) {
        const st = p.kind === 'foot' ? army.menOf(p) : null;
        if (!st || st.pose.formTo || st.pose.form === 'march') continue;
        for (let i = 0; i < st.alive; i += 17) { const q = st.at(i); men.manAt(p.row, i, xz); met++; if (Math.hypot(q.x - xz[0]!, q.z - xz[1]!) > 3) lost.push(`${a.u.id} ${p.row} ${i}: ${Math.hypot(q.x - xz[0]!, q.z - xz[1]!).toFixed(1)}`); }
      }
      expect(met).toBeGreaterThan(1000); expect(lost.length / met, lost.slice(0, 5).join('; ')).toBeLessThan(0.01);
      /* the same second, the same places, however one came to it */
      expect([...look(hours[1]!, 7).at]).toEqual([...after[1]!.at]);
      /* second by second through the hours of the fight nobody goes faster than he can */
      const wrong: string[] = [];
      for (let t = 2290 * 60; t < 2550 * 60; t += Number(process.env.EVERY ?? 613)) {
        const a = look(t, 31).at, b = look(t + 1, 31).at;
        for (const [k, q] of b) { const o = a.get(k); if (o && Math.hypot(q[0] - o[0], q[1] - o[1]) > (k.startsWith('horse') || k.startsWith('team') ? 12 : 6)) wrong.push(`${k} at ${t}: ${Math.hypot(q[0] - o[0], q[1] - o[1]).toFixed(1)} m`); }
      }
      if (process.env.OUT) (await import('node:fs')).writeFileSync(process.env.OUT, `${JSON.stringify(hours.map((h, i) => [h / 60, before[i]!.inside, after[i]!.inside, before[i]!.all]))}\n${wrong.length}\n${wrong.join('\n')}`);
      expect(wrong.slice(0, 8)).toEqual([]);
    } finally { city.dispose(); crowd.dispose(); }
  });
  it('says on the page that it is a reconstruction', () => { expect(ARMY_NOTES.some((q) => q.includes('ряды обходят дома'))).toBe(true); });
});
