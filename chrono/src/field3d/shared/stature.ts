/* field3d/shared/stature.ts — BOARD L-101: how tall a soldier is, and where the tall ones stand. The numbers are the table's (data/research/armies-1812,
   demography.json; its README says how each was read): the measured heights of 1 022 Russian privates of 1812 (D. G. Tselorungo, 2017, p. 176, table 49) make
   a mean of 165 cm, the same book gives 165 for the French line and 162 for its light foot (p. 177); how much taller grenadiers were and how much shorter the
   skirmishers is the table's reconstruction. A company was formed by height from its right to its left, whatever its place in the battalion: the tallest third
   made the first rank, the shortest the second, the rest the third (Règlement du 1er août 1791, ed. 1793, p. 7). By the day of a battle the order was no longer
   whole: the gaps of the front were filled by whoever stood behind. How many stood out of their places is ours; so is each man's own height (a reconstruction).
   A man's height goes by his number in the battalion, so it is his own the whole day, in the line, in the column and on the march. */
import { hash11, type Lines } from '../drill';

/** a body's middle height and its spread, cm, without shoes */
export type Height = readonly [mean: number, spread: number];
/** of the table: Russian privates, grenadiers, jägers, the skirmishers chosen from a battalion, the Guard's foot; the French line, grenadiers, voltigeurs; its light
 *  foot (the mean measured, the spread the jägers'); its Guard (the middle of the two heights a regiment's list of candidates asked for, 1.76 m and 1.705 m) */
export const HEIGHTS = { privates: [164.7, 6.7], grenadiers: [170, 5], jaegers: [161, 5], strelki: [160, 4], guard: [176, 5],
  fusiliers: [164.5, 6], frGrenadiers: [171, 5], voltigeurs: [157, 4], frLight: [162, 5], frGuard: [173, 5] } as const satisfies Record<string, Height>;
/** Of which height the men of a unit on foot are: by its arm and its name in the records (a whole division with a regiment of jägers in it is a division). */
export function heightOf(u: { side: string; arm?: string; name: string }, skirmishers = false): Height {
  const ru = u.side === 'russia', whole = /дивизия|корпус|арьергард|колонна/i.test(u.name), H = HEIGHTS;
  if (skirmishers) return ru ? H.strelki : H.voltigeurs;
  if (u.arm === 'guard' || /^гвардейская пехота/i.test(u.name)) return ru ? H.guard : H.frGuard;
  if (u.arm === 'grenadiers' || /гренад[её]рская дивизия/i.test(u.name)) return ru ? H.grenadiers : H.frGrenadiers;
  if (u.arm === 'light-infantry' || !whole && /егерск|л[её]гкий полк/i.test(u.name)) return ru ? H.jaegers : H.frLight;
  return ru ? H.privates : H.fusiliers;
}
/** the figure's own height without shoes, cm (shared/manform.ts: the crown at 1.695 m, on a sole of 25 mm) */
export const FIGURE = 167;
/** (ours) the share of men who do not stand by their height; how loosely the others do, in shares of the company */
export const ORDER = { out: 0.3, loose: 0.08 } as const;

/** the height a share `p` of the men do not reach, in spreads from the middle (Tukey's curve, within two hundredths of the normal one) */
const spreads = (p: number): number => { const q = Math.min(0.992, Math.max(0.008, p)); return (Math.pow(q, 0.135) - Math.pow(1 - q, 0.135)) / 0.1975; };

/** A man's height as a share of the figure's: `n` — his number among the men (below zero, or in a body without companies — by his seed alone). */
export function statureOf(n: number, seed: number, g: Pick<Lines, 'ranks' | 'columnFiles'>, companies: boolean, [mean, spread]: Height = HEIGHTS.privates): number {
  let p = hash11(seed * 23.7);
  if (companies && n >= 0 && hash11(seed * 29.3) >= ORDER.out) {
    const R = Math.max(1, g.ranks), wide = Math.max(1, g.columnFiles) * 0.5, u = (Math.floor(n / R) + 0.5) / wide, r = n % R;
    /* from the company's left (0) to its right (1); the second rank the shortest, the third between, the first the tallest */
    p = ((r < 0.5 ? 2 : r > 1.5 ? 1 : 0) + (u - Math.floor(u))) / 3 + (p - 0.5) * 2 * ORDER.loose;
  }
  return (mean + spread * spreads(p)) / FIGURE;
}
/** the two in one number of the units' texture: tenths of a centimetre of the middle, the spread in the fraction */
export const packHeight = ([mean, spread]: Height): number => Math.round(mean * 10) + spread / 20;

const f = (v: number): string => (Number.isInteger(v) ? v.toFixed(1) : String(v));
/** the same for the figures' shader: g, h — the unit's texels 1 and 4 (its ranks; its column's files), tall — packHeight() */
export const STATURE_GLSL = /* glsl */ `
float statureOf(float n, float seed, vec4 g, vec4 h, bool companies, float tall) {
  float p = hash11(seed * 23.7);
  if (companies && n > -0.5 && hash11(seed * 29.3) >= ${f(ORDER.out)}) {
    float R = max(1.0, g.y), file = floor(n / R + 0.0001), r = n - file * R;
    p = ((r < 0.5 ? 2.0 : r > 1.5 ? 1.0 : 0.0) + fract((file + 0.5) / (max(1.0, h.x) * 0.5))) / 3.0 + (p - 0.5) * ${f(2 * ORDER.loose)};
  }
  p = clamp(p, 0.008, 0.992);
  return (floor(tall) * 0.1 + fract(tall) * 20.0 * (pow(p, 0.135) - pow(1.0 - p, 0.135)) / 0.1975) / ${f(FIGURE)};
}
`;
