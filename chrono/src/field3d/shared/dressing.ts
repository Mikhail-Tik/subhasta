/* The dressing of a body of men (BOARD L-126). Nobody marches or stands under fire as if ruled. The regulation of 1 August 1791 says how a battalion comes to it: if the bearer
   of the colours leaves the right way, «l'alignement se perdroit; il surviendroit des poussées dans le demi-bataillon de droite, et de l'ouverture dans les files du demi-bataillon
   de gauche» (École de bataillon, n. 476, p. 198), and one man's false step goes from neighbour to neighbour down to the wing, «un flottement continuel dans la marche» (École du
   soldat, n. 198, p. 49). Jomini gives a battalion that goes in line more of this «flottement» than one in a long square (Précis de l'art de la guerre, t. 2, 1838, p. 230).
   So: the front bends, one wing hangs back and the other goes ahead; one half of the line is pushed together and the other opens; between two platoons a gap opens where they close up on
   their own middle. At the colours, in the middle of the line, the dressing holds: they are what the others dress by. A column winds a little and is now longer, now shorter.
   How much of it, m, and where is ours (a reconstruction). A function of the place, the body's number and the second; the same reckoning stands in the figures' shader. */
import { hash11 } from '../drill';

/** platoon — a platoon's front; closes — how far, at most, a platoon's edge closes up on its middle; edge — over what part of its front the gap opens, m, m, share */
export const DRESS = { platoon: 17, closes: 0.62, edge: 0.035, bend: 1.1, ripple: 0.3, lean: 0.021, push: 0.6, winds: 0.34, breathes: 0.3, most: 3 } as const;
const D = DRESS, TAU = 6.2831853;

/* how far the edge of a platoon at the gap `j` has gone back from it; the colours stand at gap 0 */
const closes = (j: number, row: number): number => (j === 0 ? 0.25 : hash11(j * 3.71 + row * 1.37 + 211)) * D.closes;

/** A line: how far a man stands off his place, to his right and back, m. `x` — his place from the middle of the front, `k` — how far the dressing is lost: up to 1 a line that
 *  stands under fire, up to 2 — one that goes */
export function bentLine(x: number, row: number, k: number, t: number): { x: number; z: number } {
  const p = hash11(row * 7.13 + 5) * TAU, q = hash11(row * 4.57 + 19) * TAU, w = hash11(row * 9.31 + 43) * TAU, on = Math.max(0, k - 1);
  const u = x / D.platoon, j = Math.floor(u), f = u - j, a = closes(j, row), b = -closes(j + 1, row);
  const gap = f < D.edge ? (a * f) / D.edge : f > 1 - D.edge ? (b * (1 - f)) / D.edge : a + (b - a) * ((f - D.edge) / (1 - 2 * D.edge));
  return {
    x: gap * Math.min(1, k) + on * D.push * (Math.sin(x * 0.07 + w) - Math.sin(w)),
    z: k * (D.bend * (Math.sin(x * 0.062 + p + t * 0.004) - Math.sin(p + t * 0.004)) + D.ripple * (Math.sin(x * 0.19 + q) - Math.sin(q))) + on * D.lean * x * Math.cos(w * 3 + t * 0.006),
  };
}
/** A column: the same by his place from its head, `z` back */
export function woundColumn(z: number, row: number, k: number, t: number): { x: number; z: number } {
  const p = hash11(row * 7.13 + 5) * TAU, q = hash11(row * 4.57 + 19) * TAU;
  return { x: k * D.winds * (Math.sin(z * 0.17 + p + t * 0.02) - Math.sin(p + t * 0.02)), z: k * D.breathes * (Math.sin(z * 0.26 + q + t * 0.03) - Math.sin(q + t * 0.03)) };
}

/** The battalions of a corps do not stand on one straight line either: its front follows the ground, some paces ahead here and behind there, and each battalion fronts as the line bends.
 *  bend, individual — m; length — the line's own measure, m; turns — a battalion's own share, rad */
export const FRONT = { bend: 15, over: 4, length: 220, own: 4, turns: 0.015 } as const;
/** how far a body stands ahead of the ruled line of its corps, m, and how far it is turned (clockwise): `ox`, `oz` — its place in the corps, `who` — the corps' number */
export function unevenAt(ox: number, oz: number, who: number): { ahead: number; turn: number } {
  const p = hash11(who * 5.3 + 11) * TAU, q = hash11(who * 8.9 + 31) * TAU, u = ox / FRONT.length, h = (k: number): number => hash11(Math.round(ox) * 0.731 + Math.round(oz) * 0.317 + who * 3.7 + k) * 2 - 1;
  const at = FRONT.bend * Math.sin(u + p) + FRONT.over * Math.sin(u * 2.3 + q) - FRONT.bend * Math.sin(p) - FRONT.over * Math.sin(q), slope = (FRONT.bend * Math.cos(u + p) + 2.3 * FRONT.over * Math.cos(u * 2.3 + q)) / FRONT.length;
  return { ahead: at + FRONT.own * h(1), turn: -Math.atan(slope) + FRONT.turns * h(2) };
}

const f = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(x));
export const DRESS_GLSL = /* glsl */ `
/* the dressing of a line and of a column (shared/dressing.ts, the same reckoning) */
float closesAt(float j, float row) { return (abs(j) < 0.5 ? 0.25 : hash11(j * 3.71 + row * 1.37 + 211.0)) * ${f(D.closes)}; }
vec2 bentLine(float x, float row, float k) {
  float p = hash11(row * 7.13 + 5.0) * ${f(TAU)}, q = hash11(row * 4.57 + 19.0) * ${f(TAU)}, w = hash11(row * 9.31 + 43.0) * ${f(TAU)}, on = max(0.0, k - 1.0);
  float u = x / ${f(D.platoon)}, j = floor(u), e = u - j, a = closesAt(j, row), b = -closesAt(j + 1.0, row);
  float gap = e < ${f(D.edge)} ? a * e / ${f(D.edge)} : e > ${f(1 - D.edge)} ? b * (1.0 - e) / ${f(D.edge)} : a + (b - a) * ((e - ${f(D.edge)}) / ${f(1 - 2 * D.edge)});
  return vec2(gap * min(1.0, k) + on * ${f(D.push)} * (sin(x * 0.07 + w) - sin(w)),
    k * (${f(D.bend)} * (sin(x * 0.062 + p + uTime * 0.004) - sin(p + uTime * 0.004)) + ${f(D.ripple)} * (sin(x * 0.19 + q) - sin(q))) + on * ${f(D.lean)} * x * cos(w * 3.0 + uTime * 0.006));
}
vec2 woundColumn(float z, float row, float k) {
  float p = hash11(row * 7.13 + 5.0) * ${f(TAU)}, q = hash11(row * 4.57 + 19.0) * ${f(TAU)};
  return k * vec2(${f(D.winds)} * (sin(z * 0.17 + p + uTime * 0.02) - sin(p + uTime * 0.02)), ${f(D.breathes)} * (sin(z * 0.26 + q + uTime * 0.03) - sin(q + uTime * 0.03)));
}
`;
