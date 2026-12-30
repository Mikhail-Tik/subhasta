/* BOARD AU-3: the height above Pratzen and the colour in his hands: the measured land, a cloth that behaves as one. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readGridFile } from '../src/field3d/gridfile';
import { height } from '../src/austerlitz/field/land';
import { airAt, folk, FOLKS, gone, held, hoist, lands, MAN_FLOATS, pace, step, strides } from '../src/austerlitz/field/run';
import { drawn, N, SIDE, Silk, SILK_FLOATS, ROW } from '../src/austerlitz/field/silk';
import { BEATS, BED_CUT } from '../src/austerlitz/field/cuts';
import { ran, when } from '../src/austerlitz/field/sound';
import { THING_FLOATS, things } from '../src/austerlitz/field/things';
import { crowd, CROWD_FLOATS, mine, NEAREST, read } from '../src/austerlitz/field/flesh';

const MEN = JSON.parse(readFileSync(new URL('../src/austerlitz/field/men.json', import.meta.url), 'utf8')) as { cols: number; rows: number };
const file = (n: string): ReturnType<typeof readGridFile> => { const b = readFileSync(new URL(`../../docs/img/relief/field/austerlitz-${n}.png`, import.meta.url)); return readGridFile(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer); };
const run = (s: number): Silk => { const c = new Silk(hoist(0)); for (let i = 0; i < s * 60; i++) c.go(1 / 60, hoist, airAt); return c; };

describe('the height above Pratzen', () => {
  it('is the measured one: the slope falls away before him, the top is behind, and the far grid agrees with the near', async () => {
    const { near, wide } = lands(await file('ground'), await file('far'));
    expect(Math.abs(height(near, 0, 0))).toBeLessThan(0.01);
    const s = step(2, 16 / 9, (x, z) => height(near, x, z)), on = (d: number): number => height(near, s.bodyAhead[0] * d, s.bodyAhead[2] * d);
    expect(on(400)).toBeLessThan(-10); expect(on(1500)).toBeLessThan(on(400));
    let top = -1e9; for (let x = -700; x <= 300; x += 25) for (let z = -300; z <= 700; z += 25) top = Math.max(top, height(near, x, z));
    expect(top).toBeGreaterThan(20); expect(top).toBeLessThan(35);
    for (const [x, z] of [[-2000, -2000], [1500, -2500], [-1000, 2500]] as const) expect(Math.abs(height(near, x, z) - height(wide, x, z))).toBeLessThan(12);
  });
  it('has the sun behind him on his left', () => { const s = step(0, 16 / 9, () => 0), dot = (a: readonly number[]): number => a.reduce((n, v, i) => n + v * s.sun[i]!, 0); expect(dot(s.bodyAhead)).toBeLessThan(0); expect(dot(s.bodyRight)).toBeLessThan(0); });
});
describe('the colour', () => {
  it('is one cloth every time, stays on its nails and does not stretch', () => {
    const a = run(3), b = run(3); expect(Array.from(a.at)).toEqual(Array.from(b.at));
    const h = hoist(a.t), d = SIDE / N, W = N + 1;
    for (let i = 0; i <= N; i++) for (let c = 0; c < 3; c++) expect(Math.abs(a.at[3 * i * W + c]! - (h.top[c]! + h.down[c]! * i * d))).toBeLessThan(0.02);
    for (let i = 0; i <= N; i++) { const p = 3 * i * W, q = p + 3 * N; expect(Math.hypot(a.at[q]! - a.at[p]!, a.at[q + 1]! - a.at[p + 1]!, a.at[q + 2]! - a.at[p + 2]!)).toBeLessThan(SIDE * 1.03); }
    for (const v of drawn(a)) if (!Number.isFinite(v)) throw new Error('a point is lost');
    expect(drawn(a).length).toBe(ROW * ROW * SILK_FLOATS);
  });
  it('hangs while he stands and opens because he runs', () => {
    const low = (s: Silk): number => { let y = 0; for (let i = 0; i <= N; i++) y += s.at[3 * (i * (N + 1) + N) + 1]! - s.at[3 * i * (N + 1) + 1]!; return y / (N + 1); };
    expect(low(run(0.7))).toBeLessThan(low(run(4)) - 0.15);
  });
  it('is carried by arms: nothing jumps from frame to frame', () => {
    expect(pace(0)).toBe(0); expect(pace(5)).toBeGreaterThan(3);
    for (let t = 0; t < 10; t += 1 / 60) { const a = held(t), b = held(t + 1 / 60); expect(Math.hypot(...a.way.map((v, i) => v - b.way[i]!))).toBeLessThan(0.023); expect(Math.hypot(...a.grip.map((v, i) => v - b.grip[i]!))).toBeLessThan(0.0088); }
  });
  it('does not go through itself', () => { const s = run(6), W = N + 1; let close = 0; for (let i = 0; i < W * W; i += 3) for (let j = i + 1; j < W * W; j++) { if (Math.abs(Math.floor(i / W) - Math.floor(j / W)) < 4 && Math.abs((i % W) - (j % W)) < 4) continue; if (Math.hypot(s.at[3 * i]! - s.at[3 * j]!, s.at[3 * i + 1]! - s.at[3 * j + 1]!, s.at[3 * i + 2]! - s.at[3 * j + 2]!) < 0.012) close++; } expect(close).toBeLessThan(4); });
});
describe('living men', () => {
  const b = readFileSync(new URL('../src/austerlitz/field/flesh.bin', import.meta.url)), f = read(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  /** where a point of the body stands in a picture of his own run, in his axes from the eye */
  const put = (row: number, bone: number, p: readonly number[]): number[] => { const o = 12 * (row * f.bones + bone), m = (r: number): number => f.told[o + 4 * r]! * p[0]! + f.told[o + 4 * r + 1]! * p[1]! + f.told[o + 4 * r + 2]! * p[2]! + f.told[o + 4 * r + 3]!; return [-m(0), m(1), m(2)]; };
  it('his fist goes with the staff at every second', () => {
    /* every point of the closed right hand, of which some must lie close round the staff and none inside it */
    const pts = new Map<number, number[]>(); for (let i = f.sets.own![0]; i < f.sets.own![0] + f.sets.own![1]; i++) { const v = f.index[i]!; if (f.kind[v] === 3 && f.pos[3 * v]! < 0 && f.weight[4 * v]! > 250) pts.set(v, [f.pos[3 * v]! / 16000, f.pos[3 * v + 1]! / 16000, f.pos[3 * v + 2]! / 16000]); }
    expect(pts.size).toBeGreaterThan(200);
    for (let t = 0; t <= 13; t += 0.25) { const [r] = mine(f, t), h = held((r - f.own.from) / f.own.fps); let near = 0; for (const [v, p] of pts) { const q = put(r, f.bone[4 * v]!, p).map((x, i) => x - h.grip[i]!), a = q[0]! * h.way[0] + q[1]! * h.way[1] + q[2]! * h.way[2], d = Math.hypot(...q.map((x, i) => x - a * h.way[i]!)); if (Math.abs(a) < 0.06 && d < 0.028) near++; } expect(near).toBeGreaterThan(30); }
  });
  it('nobody is drawn close by, and the wings of the battalion come into sight and go before him', () => {
    let last = 0; for (const t of [2, 5, 8, 11, 12.5]) { const c = crowd(f, t), seen = c.men.filter((m) => m.ahead - gone(t) > Math.abs(m.right)); for (const m of c.men) expect(m.near).toBeGreaterThanOrEqual(NEAREST); expect(seen.length).toBeGreaterThanOrEqual(last); last = seen.length; for (const v of Object.values(c.sets)) { expect(v.length % CROWD_FLOATS).toBe(0); expect(v.every(Number.isFinite)).toBe(true); } }
    expect(last).toBeGreaterThan(60);
  });
});
describe('the run', () => {
  it('goes on evenly: as far as the pace says, and the strides with it', () => {
    let s = 0; for (let t = 0; t < 12; t += 1 / 240) s += pace(t + 1 / 480) / 240; expect(gone(12)).toBeCloseTo(s, 1); expect(gone(0.5)).toBe(0); expect(strides(8) - strides(7)).toBeGreaterThan(1.2); expect(strides(8) - strides(7)).toBeLessThan(1.6);
    for (let t = 0; t < 12; t += 1 / 60) { const a = step(t, 16 / 9, () => 0), b = step(t + 1 / 60, 16 / 9, () => 0); expect(Math.hypot(...a.eye.map((v, i) => v - b.eye[i]!))).toBeLessThan(0.08); expect(Math.hypot(...a.ahead.map((v, i) => v - b.ahead[i]!))).toBeLessThan(0.0073); }
  });
  it('has people before him, each on a picture of his own movement and none of them near enough to be only a picture', () => {
    for (let t = 0; t <= 12; t += 0.25) { const f = folk(t), s = step(t, 16 / 9, () => 0); expect(f.length).toBe(FOLKS * MAN_FLOATS); for (let i = 0; i < f.length; i += MAN_FLOATS) { const x = f[i]! - s.eye[0], z = f[i + 1]! - s.eye[2], d = Math.hypot(x, z), on = (x * s.ahead[0] + z * s.ahead[2]) / d; if (on > 0.68) expect(d).toBeGreaterThan(16); expect(f[i + 3]!).toBeLessThan(MEN.cols * MEN.rows); } }
  });
  it('things on the field are whole numbers', () => { const t = things(); expect(t.data.length).toBe(t.count * THING_FLOATS); expect(t.data.every(Number.isFinite)).toBe(true); expect(t.count).toBeLessThan(60000); });
  it('is heard as it is seen: a foot to every half stride, the silk when it beats', () => {
    const all = ran(0, 12); expect(all.some((p) => p.cut === BED_CUT.at && p.at === 0)).toBe(true); expect(strides(when(5.21))).toBeCloseTo(5.21, 3);
    expect(BEATS.length).toBeGreaterThan(8); for (let i = 1; i < BEATS.length; i++) expect(BEATS[i]![0]).toBeGreaterThan(BEATS[i - 1]![0]); expect(ran(0, 5).concat(ran(5, 12)).length).toBe(all.length); expect(all.every((p) => p.loud > 0 && p.loud <= 1.01)).toBe(true);
  });
});
