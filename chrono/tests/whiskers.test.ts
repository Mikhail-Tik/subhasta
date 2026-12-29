/* Lane L, L-102: who of the foot wears a moustache — by the table of the armies of 1812; no triangle over the figures' budget. */
import { describe, expect, it } from 'vitest';
import table from '../../data/research/armies-1812/demography.json';
import { type Lines } from '../src/field3d/drill';
import { seedOf } from '../src/field3d/crowd';
import { infantryman, MOUSTACHE, officer } from '../src/field3d/geometry';
import { LIPS, lipOf, moustached, onRight, packLip, WHISKERS_GLSL } from '../src/field3d/shared/whiskers';

const g: Lines = { files: 168, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 56, crewPerGun: 8, men: 504 };
const men = Array.from({ length: 24 * 504 }, (_, i) => ({ n: i % 504, seed: Math.fround(seedOf(Math.floor(i / 504), i % 504)) }));
const share = (u: Parameters<typeof lipOf>[0], skirm = false, only: (n: number) => boolean = () => true, kind = 0): number => { const q = lipOf(u, skirm), l = men.filter((m) => only(m.n)); return l.filter((m) => moustached(m.n, m.seed, kind, g, q)).length / l.length; };

describe('moustaches of the foot', () => {
  const ru = (name: string, arm = 'infantry') => ({ side: 'russia', arm, name }), fr = (name: string, arm = 'infantry') => ({ side: 'coalition', arm, name });
  it('the shares are the table\'s', () => {
    const r = table.russia.moustache_share, f = table.france.moustache_share;
    expect([LIPS.grenadiers, LIPS.over22, LIPS.recruits, LIPS.young]).toEqual([r.grenadiers_nco, r.privates_over_22, r.recruits, table.russia.recruits_share_infantry.value]);
    expect([LIPS.frGrenadiers, LIPS.voltigeurs, LIPS.fusiliers]).toEqual([f.grenadiers, f.voltigeurs, f.fusiliers]);
  });
  it('Russians: nearly all the grenadiers and the sergeants, about half of the privates, no officer', () => {
    expect(share(ru('2-я гренадерская дивизия'))).toBeCloseTo(0.9, 1); expect(share(ru('7-й пехотный корпус'))).toBeGreaterThan(0.44); expect(share(ru('7-й пехотный корпус'))).toBeLessThan(0.54);
    expect(share(ru('7-й пехотный корпус'), false, undefined, 4)).toBeCloseTo(0.9, 1);
    for (const u of [ru('Гвардейская пехота (резерв)', 'guard'), fr('Императорская гвардия', 'guard')]) expect(share(u, false, undefined, 3)).toBe(0);
  });
  it('French of the line: the company on the right, and hardly anybody else', () => {
    const right = (n: number): boolean => onRight(n, g);
    expect(men.slice(0, 504).filter((m) => right(m.n)).length).toBe(504 / 6); expect(right(503)).toBe(true); expect(right(0)).toBe(false);
    expect(share(fr('Дивизия Фриана'), false, right)).toBeGreaterThan(0.9); expect(share(fr('Дивизия Фриана'), false, (n) => !right(n))).toBeLessThan(0.08);
    expect(share(fr('Дивизия Фриана'), true)).toBeCloseTo(0.3, 1); expect(share(fr('Императорская гвардия', 'guard'))).toBeGreaterThan(0.9);
  });
  it('the shader reads the same number', () => {
    expect(packLip({ share: 0.4875, waxed: true, right: false })).toBe(49 + 128); expect(packLip({ share: 0.05, waxed: false, right: true })).toBe(5 + 256); expect(WHISKERS_GLSL).not.toMatch(/undefined|NaN/);
  });
  it('the strip is on the lip of the near figures only, of few triangles', () => {
    const lip = (q: { getAttribute(n: string): { array: ArrayLike<number>; count: number } }): number => { const t = q.getAttribute('tint'); let k = 0; for (let i = 0; i < t.count; i++) if (Math.abs(t.array[i * 2 + 1]! - MOUSTACHE) < 0.01) k++; return k; };
    for (const d of ['hero', 'near'] as const) for (const q of [infantryman(d, 'kiver'), officer(d, 'kiver')]) { expect(lip(q as never)).toBeGreaterThan(5); expect(q.index!.count / 3).toBeLessThanOrEqual(d === 'hero' ? 3368 : 1440); }
    expect(lip(infantryman('far', 'kiver') as never)).toBe(0);
  });
});
