/* Lane L, L-101: the soldiers of the field are as tall as the service lists say, they stand by height in their companies, and a company stays together
   when the battalion goes from the line to the column. */
import { describe, expect, it } from 'vitest';
import { columnRanks, depthOf, extentOf, type Lines, slotOf } from '../src/field3d/drill';
import { seedOf } from '../src/field3d/crowd';
import { FIGURE, HEIGHTS, heightOf, ORDER, packHeight, statureOf, STATURE_GLSL } from '../src/field3d/shared/stature';
import table from '../../data/research/armies-1812/demography.json';

const g: Lines = { files: 168, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 56, crewPerGun: 8, men: 504 };
const cm = (row: number, n: number, companies = true): number => statureOf(n, Math.fround(seedOf(row, n)), g, companies) * FIGURE;
const mean = (l: number[]): number => l.reduce((a, b) => a + b, 0) / l.length;
const all = Array.from({ length: 24 }, (_, row) => Array.from({ length: g.men }, (_v, n) => ({ row, n, file: Math.floor(n / 3), rank: n % 3, cm: cm(row, n) }))).flat();

describe('the height of a soldier', () => {
  it('is spread as in the service lists of 1812: every band of the table within a few hundredths, the mean the same', () => {
    for (const l of [all.map((m) => m.cm), all.map((m) => cm(m.row, m.n, false))]) {
      const m = mean(l), sd = Math.sqrt(mean(l.map((v) => (v - m) ** 2))), h = table.russia.height;
      expect(Math.abs(m - h.privates.mean_cm)).toBeLessThan(0.7); expect(Math.abs(sd - h.generator.privates.sd)).toBeLessThan(0.5);
      for (const q of h.privates.value) expect(Math.abs((100 * l.filter((v) => v >= q.from_cm - 0.5 && v < q.to_cm + 0.5).length) / l.length - q.pct), `${q.from_cm}–${q.to_cm}`).toBeLessThan(6);
      expect(Math.min(...l)).toBeGreaterThan(144); expect(Math.max(...l)).toBeLessThan(184.5);
    }
  });
  it('is the table\'s for each kind of foot: the numbers, and who is who by the names of the records', () => {
    const r = table.russia.height.generator, q = table.france.height, H = HEIGHTS, pair = (v: { mean: number; sd: number }): number[] => [v.mean, v.sd];
    expect([H.privates, H.grenadiers, H.jaegers, H.strelki, H.guard]).toEqual([r.privates, r.grenadiers, r.jaegers, r.strelki, r.guard_infantry].map(pair));
    expect([H.fusiliers, H.frGrenadiers, H.voltigeurs]).toEqual([q.generator.fusiliers, q.generator.grenadiers, q.generator.voltigeurs].map(pair)); expect(H.frLight[0]).toBe(q.light_mean_cm.value);
    const of = (name: string, side = 'russia', arm = 'infantry', skirm = false): unknown => heightOf({ side, arm, name }, skirm);
    expect(of('2-я гренадерская дивизия')).toBe(H.grenadiers); expect(of('2-я сводно-гренадерская дивизия')).toBe(H.grenadiers); expect(of('Гвардейская пехота (резерв)', 'russia', 'guard')).toBe(H.guard);
    expect(of('20-й и 21-й егерские полки генерала Шаховского')).toBe(H.jaegers); expect(of('27-я пехотная дивизия и 6-й егерский полк')).toBe(H.privates); expect(of('7-й пехотный корпус Раевского')).toBe(H.privates);
    expect(of('Императорская гвардия', 'coalition', 'guard')).toBe(H.frGuard); expect(of('Дивизия Фриана', 'coalition')).toBe(H.fusiliers); expect(of('Дивизия Фриана', 'coalition', 'infantry', true)).toBe(H.voltigeurs);
    for (const [m, s] of Object.values(H)) { const v = packHeight([m, s]); expect(Math.floor(Math.fround(v)) / 10).toBeCloseTo(m, 6); expect((Math.fround(v) % 1) * 20).toBeCloseTo(s, 1); }
  });
  it('goes by the regulation: the tallest third in the first rank, the shortest in the second; down from the right of each company to its left', () => {
    const rank = [0, 1, 2].map((r) => mean(all.filter((m) => m.rank === r).map((m) => m.cm)));
    expect(rank[0]! - rank[2]!).toBeGreaterThan(3); expect(rank[2]! - rank[1]!).toBeGreaterThan(3);
    /* the right of the line is where x grows (slotOf); a company is half a division wide */
    expect(slotOf('line', 501, 0.5, 504, g).x).toBeGreaterThan(slotOf('line', 0, 0.5, 504, g).x);
    for (let c = 0; c < 6; c++) { const at = (lo: number, hi: number): number => mean(all.filter((m) => m.file >= c * 28 + lo && m.file < c * 28 + hi).map((m) => m.cm)); expect(at(20, 28) - at(0, 8), `company ${c}`).toBeGreaterThan(1.5); }
  });
  it('but some do not stand by it: the front was filled by whoever stood behind', () => {
    const taller = all.filter((m) => m.rank === 0).filter((m) => all[(m.row * 504) + m.n + 1]!.cm > m.cm).length / (all.length / 3);
    expect(taller).toBeGreaterThan(ORDER.out / 6); expect(taller).toBeLessThan(ORDER.out);
  });
  it('is his own: skirmishers, crews and officers by their seed alone; the shader has the same numbers', () => {
    expect(statureOf(-1, 0.31, g, true)).toBe(statureOf(-7, 0.31, g, true)); expect(statureOf(5, 0.31, g, false)).toBe(statureOf(400, 0.31, g, false));
    expect(STATURE_GLSL).toContain('float statureOf(float n, float seed, vec4 g, vec4 h, bool companies, float tall)'); expect(STATURE_GLSL).not.toMatch(/undefined|NaN|0\.30000/);
  });
});

describe('a division is the same men in the line and in the column', () => {
  it('each keeps his file and his rank; the thinned last division closes to its middle, all of it inside the ground of the column', () => {
    for (const alive of [504, 503, 420, 337, 170, 168, 100, 40, 2, 1]) {
      const [x0, x1, z0, z1] = extentOf('column', alive, g), seen = new Set<string>();
      for (let n = 0; n < alive; n++) {
        const a = slotOf('line', n, 0.5, alive, g), b = slotOf('column', n, 0.5, alive, g), next = n + 3 < alive ? { l: slotOf('line', n + 3, 0.5, alive, g), c: slotOf('column', n + 3, 0.5, alive, g) } : null;
        expect(b.rank).toBe(a.rank); expect(b.x).toBeGreaterThanOrEqual(x0); expect(b.x).toBeLessThanOrEqual(x1); expect(b.z).toBeGreaterThanOrEqual(z0); expect(b.z).toBeLessThanOrEqual(z1);
        if (next && Math.floor(n / 168) === Math.floor((n + 3) / 168)) { expect(next.c.x - b.x).toBeCloseTo(next.l.x - a.x, 6); expect(next.c.z).toBeCloseTo(b.z, 6); }
        seen.add(`${b.x.toFixed(2)},${b.z.toFixed(2)}`);
      }
      expect(seen.size).toBe(alive); expect(depthOf('column', alive, g)).toBeGreaterThanOrEqual(columnRanks(alive, g) * g.rankSpacing);
    }
  });
  it('a company of skirmishers and a squadron, which have no divisions, fill their columns rank by rank', () => {
    const c: Lines = { ...g, files: 28, columnFiles: 8, men: 83 }, h: Lines = { ...g, files: 60, ranks: 2, columnFiles: 12, men: 120 };
    for (const [q, n] of [[c, 83], [h, 120]] as const) { expect(columnRanks(n, q)).toBe(Math.ceil(n / q.columnFiles)); expect(slotOf('column', 1, 0.5, n, q).x - slotOf('column', 0, 0.5, n, q).x).toBeCloseTo(q.fileSpacing, 6); expect(slotOf('column', q.columnFiles, 0.5, n, q).rank).toBe(1); }
  });
  it('so on the way from one to the other men do not run through each other as they did', () => {
    /* the old column was filled rank by rank: the man of the second file stood where the fourth of the first rank stands */
    const old = (n: number): { x: number; z: number } => ({ x: (n % 56 - 27.5) * 0.62, z: Math.floor(n / 56) * 0.66 + Math.floor(n / 168) * 1.95 }), men = Array.from({ length: 504 }, (_, n) => n);
    const met = (to: (n: number) => { x: number; z: number }): number => {
      const A = men.map((n) => slotOf('line', n, 0.5, 504, g)), B = men.map(to); let k = 0;
      for (let s = 1; s < 20; s++) { const at = men.map((n) => [A[n]!.x + ((B[n]!.x - A[n]!.x) * s) / 20, A[n]!.z + ((B[n]!.z - A[n]!.z) * s) / 20] as const); for (const i of men) for (let j = i + 1; j < 504; j++) if (Math.abs(at[i]![0] - at[j]![0]) < 0.25 && Math.hypot(at[i]![0] - at[j]![0], at[i]![1] - at[j]![1]) < 0.25) k++; }
      return k;
    };
    const was = met(old), now = met((n) => slotOf('column', n, 0.5, 504, g));
    expect(was).toBeGreaterThan(400); expect(now).toBeLessThan(was / 5);
  });
});
