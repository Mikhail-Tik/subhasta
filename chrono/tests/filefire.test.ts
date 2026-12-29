/* The fire of two ranks (BOARD L-111): the first round runs through each platoon from the right, then every man loads and fires for himself; the third rank only loads and changes
   muskets with the second; a roll of the drum, and all are loaded with their muskets at the shoulder. A function of the second, the same in the figures' shader and here. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { ARMY_NOTES, Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import { hash11 } from '../src/field3d/drill';
import type { Ground } from '../src/field3d/ground';
import { fileAt, FILES, FILES_GLSL, type Fire, FLASH, shotsOf } from '../src/field3d/shared/filefire';
import { type Held, HOLD, HOLD_GLSL, VOLLEY_AT } from '../src/field3d/shared/hold';

const SPAN = 260, men = Array.from({ length: 75 }, (_, n) => ({ place: Math.floor(n / 3), rank: n % 3, seed: hash11(n * 1.618 + 0.37), file: hash11(Math.floor(n / 3) * 0.317 + 0.4) }));
const of = (h: Held, hold: number): number => (h.from === hold ? 1 - h.k : 0) + (h.to === hold ? h.k : 0);
const apart = (a: Held, b: Held): number => { let m = 0; for (const q of [a.from, a.to, b.from, b.to]) m = Math.max(m, Math.abs(of(a, q) - of(b, q))); return m; };
const at = (q: (typeof men)[number], t: number): Fire => fileAt(t, SPAN, q.place, q.rank, q.seed, q.file, 50_000 + t);
const shots = men.map((q) => shotsOf(q.rank, SPAN, q.place, q.seed, q.file));

describe('the fire by files', () => {
  it('begins at the right of the platoon and runs to its left, the two front ranks of a file together', () => {
    for (let k = 0; k < 25; k++) {
      const [one, two, three] = [shots[k * 3]!, shots[k * 3 + 1]!, shots[k * 3 + 2]!];
      expect(Math.abs(one[0]! - two[0]!)).toBeLessThan(0.11); expect(three).toEqual([]);
      if (k) expect(one[0]! - shots[k * 3 - 3]![0]!).toBeGreaterThan(FILES.step - 0.6);
    }
  });
  it('then each for himself: no second of it with the platoon as one, and nobody faster than he can load', () => {
    const all = shots.flat().filter((t) => t > 25 * FILES.step + 12);
    for (let t = 60; t < SPAN; t += 1) expect(all.filter((q) => q >= t && q < t + 1).length).toBeLessThan(9);
    men.forEach((q, i) => {
      if (q.rank === 2) return;
      const gaps = shots[i]!.slice(1).map((t, k) => t - shots[i]![k]!);
      if (q.rank === 0) for (const g of gaps) { expect(g).toBeGreaterThan(20); expect(g).toBeLessThan(35); }
      else gaps.forEach((g, k) => (k % 2 ? expect(g).toBeGreaterThan(20) : expect(g).toBeLessThan(6)));   // twice with the change of muskets between, then he loads
    });
  });
  it('goes by movements, never by a jump', () => {
    for (const q of men) { let was = at(q, -14), worst = 0; for (let t = -13.95; t < SPAN + 60; t += 0.05) { const h = at(q, t); worst = Math.max(worst, apart(was.hd, h.hd)); was = h; } expect(worst).toBeLessThan((0.05 / VOLLEY_AT.up) * 1.5 + 0.01); }
  });
  it('the second rank holds its empty musket out as the third holds out the loaded one', () => {
    let met = 0;
    for (let k = 0; k < 25; k++) for (let t = 0; t < SPAN; t += 0.1) { const b = at(men[k * 3 + 1]!, t).hd, c = at(men[k * 3 + 2]!, t).hd; if (of(b, HOLD.back) > 0.99) { met++; expect(of(c, HOLD.forth)).toBeGreaterThan(0.98); } }
    expect(met).toBeGreaterThan(25 * 6 * 3);
  });
  it('ends with the drum: no shot after it, all are loaded and at the shoulder before the battalion can be called on', () => {
    for (const q of men) for (const t of [SPAN + 8.5, SPAN + 15, SPAN + 23]) { const h = at(q, t); if (q.rank < 2) expect(h.t > FLASH && h.t < FLASH + 0.2).toBe(false); }
    for (const q of men) expect(of(at(q, SPAN + FILES.rest + 0.5).hd, HOLD.shoulder)).toBeCloseTo(1, 5);
    expect(Math.max(...shots.flat())).toBeLessThan(SPAN + 7);
  });
  it('is the same in the shader', () => {
    const js = (HOLD_GLSL + FILES_GLSL).replace(/^(?:vec3|vec4|float) (\w+)\(([^)]*)\)/gm, (_, n: string, a: string) => `function ${n}(${a.replace(/\b(?:float|bool) /g, '')})`)
      .replace(/\b(?:float|vec3|bool) (?=\w+ =)/g, 'let ').replace(/\brest\.y\b/g, 'rest[1]').replace(/hands\.x/g, 'hands[0]').replace(/hands\.y/g, 'hands[1]').replace(/hands\.z/g, 'hands[2]');
    const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const run = new Function('hash11', 'smoothstep', 'mod', 'floor', 'min', 'max', 'vec3', 'vec4', `let uTime = 0; ${js}; return (now, ...q) => { uTime = now; return fileAt(...q); };`)(
      hash11, step, (a: number, b: number) => a - b * Math.floor(a / b), Math.floor, Math.min, Math.max, (a: number, b: number, c: number) => [a, b, c], (v: number[], w: number) => [...v, w]) as (...q: number[]) => number[];
    for (const q of men) for (let t = -14; t < SPAN + 60; t += 2.37) {
      const h = at(q, t), g = run(50_000 + t, t, SPAN, q.place, q.rank, q.seed, q.file);
      expect(g[0]).toBe(h.hd.from); expect(g[1]).toBe(h.hd.to); expect(g[2]).toBeCloseTo(h.hd.k, 5); expect(g[3]).toBeCloseTo(h.t, 3);
    }
  });
});

describe('the battalions of Borodino', () => {
  it('fire by files or by volleys, over before they leave their places; the same at a second however it was reached', { timeout: 60000 }, () => {
    const ix = loadEra(era1812), b = ix.battles.get('borodino')!, k = 6371008.8 * Math.PI / 180;
    const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
    const army = new Army(b, ground, crowd, ix, 1), eye = new THREE.Vector3(), foot = army.units.flatMap((a) => a.parts.filter((p) => p.kind === 'foot'));
    let files = 0, volleys = 0, broken = 0, puffs = 0; const was = new Map<number, { at: number; span: number }>();
    for (let t = 8 * 3600; t < 15.5 * 3600; t += 20) {
      puffs = Math.max(puffs, army.update(t, eye, 9000).reduce((n, e) => n + e.count, 0));
      for (const p of foot) {
        const q = crowd.pose(p.row), old = was.get(p.row);
        if (q.files) { files++; expect(q.gait).toBe('fire'); expect(q.files).toBeGreaterThanOrEqual(45); if (old && old.at === q.volley) expect(old.span).toBeCloseTo(q.files, 6); was.set(p.row, { at: q.volley!, span: q.files }); }
        else { if (q.gait === 'fire' && (q.volley ?? -1e6) > t - 24) volleys++; if (old && old.at + old.span + 20 > t && q.gait !== 'fire') broken++; was.delete(p.row); }
      }
    }
    expect(files).toBeGreaterThan(1000); expect(volleys).toBeGreaterThan(200); expect(broken).toBeLessThan(files * 0.004);
    expect(puffs).toBeLessThan(9000);
    const told = (): string => JSON.stringify(foot.map((p) => { const q = crowd.pose(p.row); return [q.volley, q.files, q.gait]; }));
    army.update(46_830, eye); const one = told(); army.update(30_000, eye); army.update(54_000, eye); army.update(46_830, eye); expect(told()).toBe(one);
  });
  it('and the page says whose the scheme is', () => { expect(ARMY_NOTES.some((q) => q.includes('огонь двух шеренг') && q.includes('с. 57–59') && q.includes('реконструкция'))).toBe(true); });
});
