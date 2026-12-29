/* BOARD AU-3: the height above Pratzen and the colour in his hands: the measured land, a cloth that behaves as one. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readGridFile } from '../src/field3d/gridfile';
import { height } from '../src/austerlitz/field/land';
import { airAt, held, hoist, lands, pace, step } from '../src/austerlitz/field/run';
import { drawn, N, SIDE, Silk, SILK_FLOATS, ROW } from '../src/austerlitz/field/silk';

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
    expect(low(run(0.7))).toBeLessThan(-1.0); expect(low(run(4))).toBeGreaterThan(-0.95);
  });
  it('is carried by arms: nothing jumps from frame to frame', () => {
    expect(pace(0)).toBe(0); expect(pace(5)).toBeGreaterThan(3);
    for (let t = 0; t < 10; t += 1 / 60) { const a = held(t), b = held(t + 1 / 60); expect(Math.hypot(...a.way.map((v, i) => v - b.way[i]!))).toBeLessThan(0.02); expect(Math.hypot(...a.grip.map((v, i) => v - b.grip[i]!))).toBeLessThan(0.006); }
  });
});
