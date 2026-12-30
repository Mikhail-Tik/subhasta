/* austerlitz/field/things.ts — BOARD AU-3: what stands and what has been thrown down on the slope before him: four guns that the gunners are leaving ("Князь Андрей с батальоном уже был в 20-ти шагах
   от орудий", vol. 1, part 3, ch. XVI), muskets, round packs of 1802, caps, papers. The guns are of the light twelve-pounder's size, brass on green carriages; where each thing lies is ours.
   A list of triangles, the same each time: [from its own place: north, up, east | normal | colour, gloss | its place: north, east]. */
import { COURSE } from './run';
export const THING_FLOATS = 12;
type P = [number, number, number];
const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: P): P => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const WOOD = [0.115, 0.066, 0.036, 0.10], IRON = [0.105, 0.10, 0.10, 0.35], BRASS = [0.46, 0.31, 0.11, 0.75], GREEN = [0.058, 0.076, 0.047, 0.08], BLACK = [0.018, 0.017, 0.017, 0.14], HIDE = [0.15, 0.095, 0.055, 0.05], WHITE = [0.47, 0.45, 0.40, 0.03], RED = [0.30, 0.045, 0.035, 0.02];
export const GUNS: readonly (readonly [ahead: number, right: number, turned: number])[] = [[44, -9.8, 0.10], [46.5, -3.6, -0.07], [45, 4.0, 0.10], [49.5, 12, 0.62]];
/** where a thing lies: metres before him as he begins, and to his right */
export const place = (ahead: number, right: number): [number, number] => [Math.cos(COURSE) * ahead - Math.sin(COURSE) * right, Math.sin(COURSE) * ahead + Math.cos(COURSE) * right];
export function things(): { data: Float32Array<ArrayBuffer>; count: number } {
  const out: number[] = [];
  let at: [number, number] = [0, 0], turn = 0, tip = 0, roll = 0, up = 0;
  /* a thing's own axes: x along it, y up, z across; tipped along its length, rolled round it, then turned about the upright */
  const lay = (p: P): P => { const cr = Math.cos(roll), sr = Math.sin(roll), y0 = p[1] * cr - p[2] * sr, z0 = p[1] * sr + p[2] * cr, ct = Math.cos(tip), st = Math.sin(tip), x1 = p[0] * ct - y0 * st, y1 = p[0] * st + y0 * ct, a = COURSE + turn, c = Math.cos(a), s = Math.sin(a); return [x1 * c - z0 * s, y1, x1 * s + z0 * c]; };
  const tri = (a: P, b: P, c: P, dye: readonly number[], ns?: [P, P, P]): void => { const flat = unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]])); [a, b, c].forEach((p, i) => { const q = lay(p), n = lay(ns ? ns[i]! : flat); out.push(q[0], q[1] + up, q[2], ...n, ...dye, ...at); }); };
  const quad = (a: P, b: P, c: P, d: P, dye: readonly number[]): void => { tri(a, b, c, dye); tri(a, c, d, dye); };
  /** a round body through points along a line: [how far along, radius] */
  const turned = (from: P, to: P, rings: readonly (readonly [number, number])[], dye: readonly number[], S = 14, flat = 1): void => {
    const z = unit([to[0] - from[0], to[1] - from[1], to[2] - from[2]]), x = unit(cross(z, Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), y = cross(z, x);
    const n = (j: number): P => { const a = (j / S) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a) * flat; return [x[0] * c + y[0] * s, x[1] * c + y[1] * s, x[2] * c + y[2] * s]; };
    const p = (i: number, j: number): P => { const [u, r] = rings[i]!, m = n(j); return [from[0] + (to[0] - from[0]) * u + m[0] * r, from[1] + (to[1] - from[1]) * u + m[1] * r, from[2] + (to[2] - from[2]) * u + m[2] * r]; };
    const long = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    for (let i = 0; i + 1 < rings.length; i++) { /* a flank that narrows looks along the body too */ const k = (rings[i]![1] - rings[i + 1]![1]) / Math.max(1e-4, (rings[i + 1]![0] - rings[i]![0]) * long), m = (j: number): P => { const r = n(j); return unit([r[0] + z[0] * k, r[1] + z[1] * k, r[2] + z[2] * k]); }; for (let j = 0; j < S; j++) { tri(p(i, j), p(i + 1, j), p(i + 1, j + 1), dye, [m(j), m(j), m(j + 1)]); tri(p(i, j), p(i + 1, j + 1), p(i, j + 1), dye, [m(j), m(j + 1), m(j + 1)]); } }
    for (const e of [0, rings.length - 1]) for (let j = 1; j < S - 1; j++) tri(p(e, 0), p(e, j), p(e, j + 1), dye);
  };
  const box = (c: P, h: P, dye: readonly number[]): void => { const v = (i: number): P => [c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]; for (const [a, b, d, e] of [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]] as const) quad(v(a), v(b), v(d), v(e), dye); };
  const wheel = (z: number, R: number): void => {
    const S = 28; for (let j = 0; j < S; j++) { const a = (j / S) * 2 * Math.PI, b = ((j + 1) / S) * 2 * Math.PI, w = 0.036, q = (t: number, r: number, s: number): P => [Math.cos(t) * r, Math.sin(t) * r + R, z + s * w]; quad(q(a, R, -1), q(b, R, -1), q(b, R, 1), q(a, R, 1), IRON); quad(q(a, R - 0.075, 1), q(b, R - 0.075, 1), q(b, R - 0.075, -1), q(a, R - 0.075, -1), GREEN); for (const s of [-1, 1]) quad(q(a, R - 0.075, s), q(b, R - 0.075, s), q(b, R, s), q(a, R, s), GREEN); }
    for (let j = 0; j < 12; j++) { const a = ((j + 0.5) / 12) * 2 * Math.PI; turned([Math.cos(a) * 0.08, R + Math.sin(a) * 0.08, z], [Math.cos(a) * (R - 0.06), R + Math.sin(a) * (R - 0.06), z], [[0, 0.03], [1, 0.022]], GREEN, 6); }
    turned([0, R, z - 0.17], [0, R, z + 0.17], [[0, 0.06], [0.3, 0.095], [0.7, 0.095], [1, 0.06]], GREEN, 10);
  };
  for (const [a, r, t] of GUNS) {
    at = place(a, r); turn = t; tip = roll = 0; up = -0.05; const R = 0.62;
    wheel(-0.74, R); wheel(0.74, R); turned([0, R, -0.86], [0, R, 0.86], [[0, 0.045], [1, 0.045]], IRON, 8);
    /* the barrel looks away from him, as he runs up to it from behind; the trail comes towards him */
    turned([-0.62, 0.90, 0], [1.02, 0.96, 0], [[0, 0.055], [0.02, 0.155], [0.05, 0.165], [0.08, 0.150], [0.30, 0.142], [0.33, 0.155], [0.36, 0.138], [0.62, 0.118], [0.65, 0.128], [0.68, 0.112], [0.94, 0.096], [0.97, 0.125], [1, 0.115]], BRASS, 18); turned([-0.76, 0.895, 0], [-0.62, 0.90, 0], [[0, 0.02], [0.4, 0.055], [0.8, 0.045], [1, 0.05]], BRASS, 10); turned([0.02, 0.92, -0.24], [0.02, 0.92, 0.24], [[0, 0.045], [1, 0.045]], BRASS, 8);
    for (const s of [-1, 1]) { const c = (x: number, y: number, z: number): P => [x, y, s * 0.17 + z * 0.035], v = [[0.42, 0.70], [0.42, 0.98], [-0.75, 0.80], [-2.05, 0.20], [-2.15, 0.05], [-0.75, 0.52]] as const; for (const z of [-1, 1]) for (let i = 1; i < 5; i++) tri(c(v[0]![0], v[0]![1], z), c(v[i]![0], v[i]![1], z), c(v[i + 1]![0], v[i + 1]![1], z), GREEN); for (let i = 0; i < 6; i++) { const p = v[i]!, q = v[(i + 1) % 6]!; quad(c(p[0], p[1], -1), c(q[0], q[1], -1), c(q[0], q[1], 1), c(p[0], p[1], 1), GREEN); } }
    for (const x of [-0.7, -1.35, -1.98]) box([x, x > -1 ? 0.62 : x > -1.6 ? 0.42 : 0.16, 0], [0.05, 0.05, 0.17], GREEN);
  }
  const musket = (a: number, r: number, t: number, lean = 0): void => { at = place(a, r); turn = t; tip = lean; roll = 0.5; up = 0.05; turned([-0.34, 0, 0], [0.72, 0.03, 0], [[0, 0.028], [0.25, 0.026], [0.4, 0.020], [1, 0.013]], WOOD, 8, 0.8); turned([-0.34, 0, 0], [-0.68, -0.055, 0], [[0, 0.024], [0.5, 0.040], [1, 0.058]], WOOD, 8, 0.42); turned([-0.28, 0.022, 0], [0.82, 0.045, 0], [[0, 0.015], [1, 0.011]], IRON, 8); turned([0.80, 0.045, 0.018], [1.20, 0.05, 0.018], [[0, 0.007], [0.1, 0.013], [1, 0.002]], IRON, 4); for (const x of [0.1, 0.42, 0.66]) turned([x, 0.02, 0], [x + 0.03, 0.02, 0], [[0, 0.026], [1, 0.026]], BRASS, 8); box([-0.22, 0.02, 0.026], [0.07, 0.016, 0.006], IRON); };
  const pack = (a: number, r: number, t: number): void => { at = place(a, r); turn = t; tip = 0.04; roll = 0.3; up = 0.11; turned([-0.21, 0, 0], [0.21, 0, 0], [[0, 0.105], [0.03, 0.125], [0.97, 0.125], [1, 0.105]], HIDE, 16); for (const x of [-0.10, 0.10]) turned([x - 0.012, 0, 0], [x + 0.012, 0, 0], [[0, 0.129], [1, 0.129]], WHITE, 16); turned([-0.10, -0.04, 0.12], [-0.02, -0.085, 0.46], [[0, 0.020], [1, 0.020]], WHITE, 5, 0.25); turned([-0.02, -0.085, 0.46], [0.13, -0.085, 0.38], [[0, 0.020], [1, 0.020]], WHITE, 5, 0.25); };
  const cap = (a: number, r: number, t: number): void => { at = place(a, r); turn = t; tip = 0.05; roll = 0; up = 0.09; turned([-0.10, 0, 0], [0.09, 0.012, 0], [[0, 0.092], [0.03, 0.098], [1, 0.106]], BLACK, 16); turned([-0.10, 0, 0], [-0.075, 0, 0], [[0, 0.100], [1, 0.100]], WHITE, 16); turned([0.03, 0.10, 0], [0.24, 0.10, 0.04], [[0, 0.018], [0.4, 0.034], [0.85, 0.036], [1, 0.012]], RED, 8); };
  const paper = (a: number, r: number, t: number, s: number): void => { at = place(a, r); turn = t; tip = 0.16 * Math.sin(t * 5); roll = 0.2 * Math.cos(t * 3); up = 0.055; const c = 0.05 * s; quad([-c * 1.4, 0, -c], [0, 0.012, -c], [0, 0.006, c], [-c * 1.4, 0.014, c], WHITE); quad([0, 0.012, -c], [c * 1.4, 0, -c], [c * 1.4, 0.010, c], [0, 0.006, c], WHITE); };
  musket(4.6, 1.25, 2.2); musket(10.8, -1.9, 0.7); musket(17.5, 1.1, -0.9); musket(26, -2.7, 1.8); musket(33, 2.6, 0.2); musket(41, -0.8, 2.6);
  pack(7.4, -1.5, 0.9); pack(15.2, 2.5, 2.0); pack(29, 0.9, -0.4); pack(37, -3.4, 1.2); cap(5.9, -0.75, 0.6); cap(12.9, 1.7, 2.8); cap(22.5, -1.3, -1.1); cap(35, 1.3, 0.3);
  let s = 1805; const h = (): number => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return ((s >>> 8) & 0xffff) / 0x10000; };
  for (let i = 0; i < 46; i++) { const heap = [5.2, 11.5, 16.5, 27, 36][i % 5]!; paper(heap + (h() + h() - 1) * 3.2, (h() + h() - 1) * 3.6 + (i % 2 ? 1 : -1), h() * 6.28, 0.6 + 0.8 * h()); }
  return { data: new Float32Array(out), count: out.length / THING_FLOATS };
}
