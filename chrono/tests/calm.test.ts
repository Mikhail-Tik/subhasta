import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { calmRatio, CALM_PIXELS, Steady } from '../src/field3d/shared/calm';
import config from '../vite.config';

/** pictures for so many seconds on a machine whose picture takes `cost(scale, spare)` ms, on a panel of `hz` */
const play = (s: Steady, seconds: number, cost: (scale: number, spare: number) => number, hz = 60): void => {
  const tick = 1000 / hz;
  for (let t = 0; t < seconds * 1000;) { const ms = Math.max(1, Math.ceil(cost(s.scale, s.spare) / tick - .001)) * tick; s.sample(ms); t += ms; }
};

describe('the guard against heat', () => {
  test('no panel asks for more points than the budget, and a small window is left as it is', () => {
    for (const [w, h, d] of [[1512, 982, 2], [1920, 1080, 2], [3840, 2160, 1], [2560, 1440, 2]] as const) {
      expect((w * calmRatio(w, h, d)) * (h * calmRatio(w, h, d))).toBeLessThanOrEqual(CALM_PIXELS + 1);
    }
    expect(calmRatio(1000, 700, 1)).toBe(1);
  });
  test('a machine in time keeps everything', () => {
    const s = new Steady(); play(s, 30, () => 9);
    expect([s.scale, s.spare, s.half]).toEqual([1, 0, false]);
  });
  test('late by its points: fewer points and nothing else is taken', () => {
    const s = new Steady(); play(s, 30, (k) => 26 * k * k);
    expect(s.scale).toBeLessThan(.85); expect([s.spare, s.half]).toEqual([0, false]);
  });
  test('still late with few points: the extras go, then an even 30', () => {
    const s = new Steady(); play(s, 60, (k, spare) => 55 * k * k + 30 - 14 * spare);
    expect(s.spare).toBeGreaterThan(0);
    const t = new Steady(); play(t, 60, (k, spare) => 90 * k * k + 60 - 18 * spare);
    expect(t.half).toBe(true);
  });
  test('a television at 30 Hz is not a slow machine', () => {
    const s = new Steady(); play(s, 60, () => 8, 30);
    expect([s.scale, s.spare, s.half]).toEqual([1, 0, false]);
  });
  test('a picture of half a second is told too', () => {
    const s = new Steady(.36); play(s, 20, () => 500);
    expect(s.scale).toBeLessThan(1);
  });
});

describe('the locked site', () => {
  /* tools/lock_site.js seals every file; its worker opens all but the .bin, an ending it keeps for its own sealed pages */
  test('no file of the build has an ending the lock leaves sealed', () => {
    const lock = readFileSync('../tools/lock_site.js', 'utf8'), skipped = /\/\\\\\.(\w+)\$\/i\.test\(url\.pathname\)\) return;/.exec(lock)?.[1];
    expect(skipped).toBe('bin');
    const out = (config as { build: { rolldownOptions: { output: { assetFileNames: (a: { names: string[] }) => string } } } }).build.rolldownOptions.output;
    for (const f of ['air.bin', 'bench.bin', 'kamchatka.bin']) expect(out.assetFileNames({ names: [f] })).toMatch(/\.dat$/);
    expect(out.assetFileNames({ names: ['lab-yard.webp'] })).toBe('assets/[name]-[hash][extname]');
  });
});
