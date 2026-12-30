/* field3d/shared/square.ts — BOARD L-132: the battalion in square, and the horse that rides round it. The infantry that the horse of the 4th corps rode at on 7 September 1812 stood in
   squares («aus drei Quarrées», Roth von Schreckenstein, Die Kavallerie in der Schlacht an der Moskwa, Münster 1855, p. 94); it fired at twenty paces at the most, the riders went past the
   square to the right and to the left, and it fired again at their backs (p. 94, 98). How a battalion of 1812 went from its line into the square we have no page for: here the middle quarter of
   the files stands fast as the front face, the quarters next to it wheel back to the sides, and the two ends close the rear — ours, and so are the measures below.
   The front face stays on the battalion's own line. A place is a function of the man's number, of nothing else: the figures' shader (crowd.ts) and the page (drill.ts, army.ts) reckon it here,
   the two in step. */

export interface SquareLines { ranks: number; fileSpacing: number; rankSpacing: number }
/** (ours) the inside: the officers behind the last rank of a face, m; how far from the front face the colours stand; the seconds a battalion takes to form it and to go back into line */
export const SQUARE = { officers: 1.15, colours: 4.4, form: 52, calm: 40 } as const;
/** from the middle of a square to the front rank of a face, m; `count` — how many stood in the ranks when it was formed */
export const halfSquare = (count: number, g: SquareLines): number => (Math.ceil(count / Math.max(g.ranks, 1)) / 8 + 0.5) * g.fileSpacing;
/* a place on the faces: `w` — along the line, in files from its middle; `deep` — behind the front rank, m */
function onFace(w: number, deep: number, count: number, g: SquareLines): { x: number; z: number; turn: number; face: number } {
  const A = Math.ceil(count / Math.max(g.ranks, 1)) / 4, H = halfSquare(count, g), k = Math.min(2, Math.max(-2, Math.floor(w / A + 0.5))), e = (w - k * A) * g.fileSpacing * (1 - deep / H), out = H - deep, turn = (k * Math.PI) / 2;
  const s = k === 1 ? 1 : k === -1 ? -1 : 0, c = k === 0 ? 1 : k === 2 || k === -2 ? -1 : 0;
  return { x: c * e + s * out, z: s * e - c * out + H, turn, face: k };
}
/** (ours) no face is drawn with a ruler: how far a file stands behind or before the line of its face, m, a slow wave and a quicker one, each battalion's own; at the corners it keeps its place, or two faces would press into one another */
const sway = (file: number, count: number, w: number, quarter: number): number => { const u = 2 * (w / quarter - Math.floor(w / quarter + 0.5)); return (0.19 * Math.sin(file * 0.13 + count) + 0.09 * Math.sin(file * 0.41 + count * 1.7)) * (1 - u * u); };
/** The place of the n-th man: x to the right of the middle of the front face, z behind it, which way he fronts. `j1`, `j2` — his own two numbers, −½…½. */
export function squareAt(n: number, count: number, g: SquareLines, j1 = 0, j2 = 0): { x: number; z: number; turn: number; rank: number; face: number } {
  const R = Math.max(g.ranks, 1), F = Math.ceil(count / R), f = Math.floor(n / R), r = n % R, w = f - (F - 1) * 0.5, q = onFace(w, r * g.rankSpacing + sway(f, count, w, F / 4), count, g);
  return { x: q.x + j1 * 0.12, z: q.z + j2 * 0.12, turn: q.turn, rank: r, face: q.face };
}
/** an officer or a sergeant: inside, behind his company's part of the faces; `along` 0…1 from the right end of the line to its left, `inward` files more */
export function squareOfficer(along: number, inward: number, role: number, count: number, g: SquareLines): { x: number; z: number; turn: number; rank: number } {
  const F = Math.ceil(count / Math.max(g.ranks, 1)), q = onFace((0.5 - along) * F * 0.985 - inward, (Math.max(g.ranks, 1) - 1) * g.rankSpacing + SQUARE.officers + (role === 0 ? 1 : 0), count, g);
  return { x: q.x, z: q.z, turn: q.turn, rank: Math.max(g.ranks, 1) };
}

/* ───────── a battalion in square through a day ───────── */
/** From when to when a battalion is in square, the forming and the going back into line in it (SQUARE.form s each); its place in line; how far out the faces are; from when to when its first rank
 *  has the bayonets down; at which seconds the second rank fires, as the riders come, and the third, at those who go home past it */
export interface Stand { at: number; to: number; x: number; z: number; yaw: number; half: number; downs: [number, number][]; shots: [number[], number[]] }
/** (ours) the skirmishers' company of a battalion about to form goes in behind the middle of the line, and the square closes round it: straight back and then along the line, s; for so
 *  long before the change and after it the ranks shoulder arms and rest again, s; a rank does not fire again before it has loaded, s */
export const TUCK = { back: 14, all: 62, ready: 13, rests: 14, loads: 57 } as const;
/** how far behind the front face the company's column stands in it; `deep` — how deep it is, m */
export const companyIn = (half: number, deep: number): number => half - deep / 2 + 1.5;
/** (ours) the faces fire one after another as the riders pass them, s: 0 the front, 1 a side, 2 the rear; the second time from the rear on */
export const faceLate = (face: number, second: boolean): number => (second ? [7.5, 3.5, 0] : [0, 3, 6.5])[Math.abs(face)]!;
/** the last of the shots by this second */
export function shotAt(list: readonly number[], sec: number): number { let t = -1e6; for (const q of list) if (q <= sec && q > t) t = q; return t; }
/** the bayonets: the span it is in, or was last, or comes to first; spans that touch are one */
export function downAt(downs: readonly [number, number][], sec: number): [number, number] {
  let on: [number, number] | null = null;
  for (const [from, to] of [...downs].sort((p, q) => p[0] - q[0])) {
    if (on && from <= on[1] + 12) on[1] = Math.max(on[1], to);
    else { if (on && sec < on[1] + 6) break; on = [from, to]; }
  }
  return on ?? [1e6, 1e6];
}

/* ───────── the horse round it ───────── */
/** (ours) how far a rider keeps from the front rank, m; over how many metres before it and behind it the files part and close again; at how many times the way out nobody has to give way any
 *  more; how far beyond it they turn, m */
export const ROUND = { clear: 2.6, over: 55, wide: 2.8, beyond: [62, 48, 36], opens: 125 } as const;
const smooth = (k: number): number => { const q = Math.min(1, Math.max(0, k)); return q * q * (3 - 2 * q); };
/** How far a rider goes aside of his way because of the square: `x` — his way, to the right of the one through its middle, m; `past` — how far he is past the middle; `r` — how far out of the
 *  middle the way round it lies; `right` — to which side he goes. And how much his horse turns for it, to the right. */
export function rounded(x: number, past: number, r: number, right: boolean): { x: number; turn: number } {
  const side = right ? 1 : -1, d = Math.abs(past) - r, k = Math.min(1, Math.max(0, d / ROUND.over)), gives = r * Math.max(0, 1 - (side * x) / (ROUND.wide * r));
  return { x: side * gives * (1 - smooth(k)), turn: Math.atan(side * gives * ((-6 * k * (1 - k)) / ROUND.over) * Math.sign(past)) };
}

const f = (v: number): string => (Number.isInteger(v) ? v.toFixed(1) : String(+v.toFixed(5)));
/** The same in the shader. g: the unit's texel 1 (files, ranks, their spacing); x, z, the way he fronts, the rank */
export const SQUARE_GLSL = /* glsl */ `
float halfSquare(float count, vec4 g) { return (ceil(count / max(g.y, 1.0)) / 8.0 + 0.5) * g.z; }
vec3 onFace(float w, float deep, float count, vec4 g) {
  float A = ceil(count / max(g.y, 1.0)) / 4.0, H = halfSquare(count, g), k = clamp(floor(w / A + 0.5), -2.0, 2.0), e = (w - k * A) * g.z * (1.0 - deep / H), out_ = H - deep;
  float s = abs(k) > 0.5 && abs(k) < 1.5 ? k : 0.0, c = abs(k) < 0.5 ? 1.0 : abs(k) > 1.5 ? -1.0 : 0.0;
  return vec3(c * e + s * out_, s * e - c * out_ + H, k * 1.5707963);
}
/* on which face he stands, and how long after the first it fires */
float faceOf(float n, float count, vec4 g) { float R = max(g.y, 1.0), F = ceil(count / R); return min(2.0, abs(floor((floor(n / R + 0.0001) - (F - 1.0) * 0.5) / (F / 4.0) + 0.5))); }
float faceLate(float face, bool second) { return face < 0.5 ? (second ? ${f(faceLate(0, true))} : ${f(faceLate(0, false))}) : face < 1.5 ? (second ? ${f(faceLate(1, true))} : ${f(faceLate(1, false))}) : (second ? ${f(faceLate(2, true))} : ${f(faceLate(2, false))}); }
vec4 squareAt(float n, float count, vec4 g, float j1, float j2) {
  float R = max(g.y, 1.0), file = floor(n / R + 0.0001), r = n - file * R, F = ceil(count / R), w = file - (F - 1.0) * 0.5, u = 2.0 * (w * 4.0 / F - floor(w * 4.0 / F + 0.5));
  vec3 q = onFace(w, r * g.w + (0.19 * sin(file * 0.13 + count) + 0.09 * sin(file * 0.41 + count * 1.7)) * (1.0 - u * u), count, g);
  return vec4(q.x + j1 * 0.12, q.y + j2 * 0.12, q.z, r);
}
vec4 squareOfficer(float along, float inward, float role, float count, vec4 g) {
  float R = max(g.y, 1.0);
  return vec4(onFace((0.5 - along) * ceil(count / R) * 0.985 - inward, (R - 1.0) * g.w + ${f(SQUARE.officers)} + (role < 0.5 ? 1.0 : 0.0), count, g), R);
}
vec2 rounded(float x, float past, float r, float side) {
  float k = clamp((abs(past) - r) / ${f(ROUND.over)}, 0.0, 1.0), gives = r * max(0.0, 1.0 - side * x / (${f(ROUND.wide)} * r));
  return vec2(side * gives * (1.0 - k * k * (3.0 - 2.0 * k)), atan(side * gives * (-6.0 * k * (1.0 - k) / ${f(ROUND.over)}) * sign(past)));
}
`;
