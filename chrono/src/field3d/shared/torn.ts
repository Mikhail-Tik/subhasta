/* field3d/shared/torn.ts — BOARD L-115: a wood tears the ranks. A battalion went through a dense wood in three ruled lines. An officer who fought in this very
   wood by Utitsa wrote two days after the battle that all went «sehr durch einander» there, as in every fight in a wood (F. W. von Loßberg, Briefe in die
   Heimath, Cassel 1844, p. 178). So where there are trees about a body in line or in column its files keep no front: one is a few steps ahead, the next
   lags, the touch of elbows is lost; where one wing alone is among the trees, that wing alone. A file moves as one, so nobody comes to stand on another.
   How far they stray is ours, a reconstruction. A function of the man's place in the ranks, of his unit and of the wood about it: the figures' shader
   and the page (crowd.ts place(), manAt()) reckon the same. */
import { hash11 } from '../drill';

/** how much wood there is at the left and at the right end of a body's front, 0…1 */
export type Shade = readonly [number, number];
/** (ours) how far a file strays, m: along the whole front in long waves, in short ones, and by itself; how far its men drop behind one another, in the first ranks and,
 *  for each metre of a column, farther back; how much the front opens out, its share, and gathers in knots, m; a man's own step aside, m; his turn, rad */
export const TORN = { long: 2.4, short: 2, own: 1.4, deep: 2.2, ranks: 1.4, tail: 0.25, open: 0.08, side: 0.4, man: 0.06, turn: 1.1 } as const;
/** the farthest anybody strays ahead or to the side, and back, m (the tail of a column besides) */
export const TORN_MOST = TORN.long + TORN.short + TORN.own, TORN_BACK = TORN_MOST + TORN.deep * TORN.ranks;
/** how thick a wood is there, 0…1, by the share of it in the cover (cover.ts): scattered trees at its edge tear nothing */
export const thickOf = (share: number): number => { const k = Math.min(1, Math.max(0, (share - 0.25) / 0.45)); return k * k * (3 - 2 * k); };
/** The wood about a body whose front is `half` to each side of its middle, `at` — how thick it is so far to the right. */
export function shadeOf(at: (u: number) => number): Shade {
  const a = at(-0.9), b = at(-0.45), c = at(0), d = at(0.45), e = at(0.9);
  return [(2 * a + 2 * b + c) / 5, (2 * e + 2 * d + c) / 5];
}
/** How far a man strays from his place in the ranks: to his right and back, m, and his turn. `x`, `z` — that place; `half` — half the front of the unit in line; `file` — the room of one
 *  file, m: all its men go by the file, not each by where he himself stands in it. */
export function tornOf(at: number, z: number, row: number, seed: number, left: number, right: number, half: number, file: number): { x: number; z: number; turn: number } {
  const x = Math.floor(at / (file * 0.5) + 0.5) * file * 0.5, u = Math.min(1, Math.max(0, (x / half) * 0.5 + 0.5)), w = left + (right - left) * u, h = hash11(seed * 53.9) - 0.5;
  const lag = TORN.deep * (0.5 + 0.5 * Math.sin(x * 1.9 + row * 0.7)) * Math.min(TORN.ranks, Math.max(0, z)) + TORN.tail * Math.max(0, z - TORN.ranks);
  return {
    x: w * (TORN.open * x + TORN.side * Math.sin(x * 0.45 + row * 0.7) + TORN.man * h),
    z: w * (TORN.long * Math.sin(x * 0.21 + row * 1.3) + TORN.short * Math.sin(x * 0.63 + row * 2.9) + TORN.own * Math.sin(x * 3.1 + row * 2.1) + lag),
    turn: w * TORN.turn * h,
  };
}
const F = (v: number): string => v.toFixed(3);
export const TORN_GLSL = /* glsl */ `
/* L-115: how far a man strays from his place where a wood tears the ranks (shared/torn.ts tornOf(), the same reckoning) */
vec3 tornOf(vec2 a, float row, float seed, vec2 shade, float half_, float file) {
  a.x = floor(a.x / (file * 0.5) + 0.5) * file * 0.5;
  float w = mix(shade.x, shade.y, clamp(a.x / half_ * 0.5 + 0.5, 0.0, 1.0)), h = hash11(seed * 53.9) - 0.5;
  float lag = ${F(TORN.deep)} * (0.5 + 0.5 * sin(a.x * 1.9 + row * 0.7)) * min(${F(TORN.ranks)}, max(0.0, a.y)) + ${F(TORN.tail)} * max(0.0, a.y - ${F(TORN.ranks)});
  return w * vec3(${F(TORN.open)} * a.x + ${F(TORN.side)} * sin(a.x * 0.45 + row * 0.7) + ${F(TORN.man)} * h,
    ${F(TORN.long)} * sin(a.x * 0.21 + row * 1.3) + ${F(TORN.short)} * sin(a.x * 0.63 + row * 2.9) + ${F(TORN.own)} * sin(a.x * 3.1 + row * 2.1) + lag, ${F(TORN.turn)} * h);
}
`;
/** The rows of the houses' sheet about a body (shared/around.ts) and the wood at one end of its front, in one number of the units' texture. */
export const packShade = (row: number, shade: number): number => Math.max(0, row) + Math.min(1, Math.max(0, shade)) * 0.98;
