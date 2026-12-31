/* tests/living.test.ts — H-52: the living body (field3d/living). The files read; the gesture is a function of the second alone; the hand
   holds the cap by its edge; a standing foot stands; nobody jerks; two men do the same thing each in his own way. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readBody, readMotion, unpack } from '../src/field3d/living/data';
import { Cap } from '../src/field3d/living/cap';
import { Doff, type Moment } from '../src/field3d/living/doff';
import { mixOf } from '../src/field3d/living/man';
import { LAD, LAD_WAY, OLDER, OLDER_WAY, YOUNGER, YOUNGER_WAY } from '../src/field3d/living/peasants';
import { Rig } from '../src/field3d/living/rig';
import { len, minus, type V } from '../src/field3d/living/q';

const file = (n: string): ArrayBuffer => { const b = readFileSync(`src/field3d/living/${n}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; };
const body = readBody(file('body.bin')), motion = readMotion(file('motion.bin'));
const rider = (t: number): V => [-15 + 2.6 * t, 2.25, 3.6];
function man(L: typeof YOUNGER, w: typeof YOUNGER_WAY): { rig: Rig; doff: Doff; cap: Cap } {
  const by = mixOf(body, L.shape), rig = new Rig(body, motion, by), cap = new Cap(L.felt, () => 0.1, L.id), e = rig.J[body.index.eyeL!]!;
  return { rig, cap, doff: new Doff(rig, motion, w, cap, [0, e[1] + 0.043, e[2] - 0.093], [0, e[1], e[2]]) };
}
const men = [{ name: 'the younger', ...man(YOUNGER, YOUNGER_WAY), way: YOUNGER_WAY }, { name: 'the older', ...man(OLDER, OLDER_WAY), way: OLDER_WAY }, { name: 'the lad', ...man(LAD, LAD_WAY), way: LAD_WAY }];

describe('the living body', () => {
  it('is one skin and one set of clothes on one set of bones, every point fully held', () => {
    expect(Object.keys(body.parts).sort()).toEqual(['belt', 'cords', 'shirt', 'shoes', 'skin', 'trousers', 'wraps']);
    for (const [k, p] of Object.entries(body.parts)) for (let i = 0; i < p.n; i++) { const s = p.weight[4 * i]! + p.weight[4 * i + 1]! + p.weight[4 * i + 2]! + p.weight[4 * i + 3]!; if (Math.abs(s - 255) > 2) throw new Error(`${k} ${i}: ${s}`); }
  });
  it('is drawn far off with a tenth of the triangles, out of the same points', () => {
    const tris = (v: number): number => Object.values(body.parts).reduce((s, p) => s + p.lods[Math.min(v, p.lods.length - 1)]!.length / 3, 0);
    expect(tris(1)).toBeLessThan(tris(0) * 0.3); expect(tris(2)).toBeLessThan(tris(0) * 0.12);
    for (const p of Object.values(body.parts)) for (const l of p.lods) for (const i of l) if (i >= p.n) throw new Error('a triangle out of the net');
  });
});
describe.each(men)('the greeting of $name', ({ rig, doff, way }) => {
  const hand = (s: 'L' | 'R'): V => [...rig.X[body.index['hand' + s]!]!] as V;
  it('is the same at the same second, whichever way the time went', () => {
    const shot = (t: number): number[] => { doff.at(t, rider); return Array.from(rig.out); }, a = [2, 4, 7, 11].map(shot), b = [11, 7, 4, 2].map(shot).reverse();
    a.forEach((x, k) => { expect(Math.max(...x.map((v, i) => Math.abs(v - b[k]![i]!)))).toBe(0); });
  });
  it('the hand keeps to the edge of the cap from the touch until it lets go', () => {
    const { T } = doff, s = way.lead, d: number[] = [];
    for (let t = T.touch + 0.05; t < T.free - 0.1; t += 1 / 15) { const m: Moment = doff.at(t, rider), h = hand(s); d.push(len(minus(h, m.ask.led[s]!.at))); expect(len(minus(m.cap.at, h)), `at ${t.toFixed(2)}`).toBeLessThan(0.34); }
    /* (the arm reaches what it is led to) */
    expect(Math.max(...d)).toBeLessThan(0.012);
  });
  it('nothing jerks: no hand and no head goes faster than a living one', () => {
    let last: V[] | null = null, top = 0; for (let t = 0.5; t < 16; t += 1 / 30) { doff.at(t, rider); const now = [hand('L'), hand('R'), [...rig.X[body.index.head!]!] as V]; if (last) now.forEach((p, k) => { const v = len(minus(p, last![k]!)) * 30; top = Math.max(top, k === 2 ? v * 2 : v); }); last = now; }
    expect(top).toBeLessThan(3.2); expect(top).toBeGreaterThan(0.8);
  });
  it('a foot that stands does not slide', () => {
    let bad = 0, n = 0, last: { p: V; low: boolean }[] | null = null; for (let t = 0.5; t < 16; t += 1 / 30) { doff.at(t, rider); const now = (['L', 'R'] as const).map((s) => { const p = [...rig.X[body.index['foot' + s]!]!] as V; return { p, low: p[1] < rig.J[body.index['foot' + s]!]![1] + 0.004 }; }); if (last) now.forEach((f, k) => { if (!f.low || !last![k]!.low) return; n++; if (Math.hypot(f.p[0] - last![k]!.p[0], f.p[2] - last![k]!.p[2]) * 30 > 0.12) bad++; }); last = now; }
    expect(n).toBeGreaterThan(400); expect(bad / n).toBeLessThan(0.02);
  });
});
it('two men do the same thing each in his own way', () => {
  expect(YOUNGER_WAY.lead).not.toBe(OLDER_WAY.lead); const a = men[0]!.doff.T, b = men[1]!.doff.T; expect((b.held - b.see) / (a.held - a.see)).toBeGreaterThan(1.15);
  expect(men[1]!.rig.X.length).toBe(men[0]!.rig.X.length); expect(men[0]!.rig.J[body.index.head!]![1] - men[1]!.rig.J[body.index.head!]![1]).toBeGreaterThan(0.05);
});
it('a packed file of one scene is laid back exactly, and stays small', async () => {
  const small = file('duel1837.bin'), d = await unpack(small), a = body.parts.skin!, b = d.body.parts.skin!;
  expect(small.byteLength).toBeLessThan(3e6); for (const k of ['pos', 'bone', 'weight', 'by', 'uv', 'face', 'weld'] as const) { const p = a[k]!, q = b[k]!; expect(q.length).toBe(p.length); expect(p.every((x: number, i: number) => x === q[i]), k).toBe(true); }
  expect(Object.keys(d.motion!.clips).sort()).toEqual(['oldWait', 'snow']); const m = motion.clips.snow!; expect([...d.motion!.clips.snow!.q]).toEqual([...m.q]); expect([...d.motion!.clips.snow!.feet]).toEqual([...m.feet]);
});
