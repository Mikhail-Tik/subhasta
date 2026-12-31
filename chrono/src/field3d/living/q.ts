/* field3d/living/q.ts — H-52: turns and points for the living body, as plain numbers: [x, y, z, w] and [x, y, z]. */
export type Q = [number, number, number, number];
export type V = [number, number, number];
export const ID: Q = [0, 0, 0, 1];
export const mul = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const inv = (q: Q): Q => [-q[0], -q[1], -q[2], q[3]];
export const rot = (q: Q, v: V): V => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
export const norm = (q: Q): Q => { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
export const mix = (a: Q, b: Q, t: number): Q => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -t : t, u = 1 - t; return norm([a[0] * u + b[0] * s, a[1] * u + b[1] * s, a[2] * u + b[2] * s, a[3] * u + b[3] * s]); };
/** part of a turn, or more than all of it */
export const part = (q: Q, k: number): Q => { const s = q[3] < 0 ? -1 : 1, a = 2 * Math.acos(Math.min(1, q[3] * s)), l = Math.hypot(q[0], q[1], q[2]); if (l < 1e-9) return ID; const h = (a * k) / 2, m = (Math.sin(h) * s) / l; return [q[0] * m, q[1] * m, q[2] * m, Math.cos(h)]; };
export const about = (ax: V, a: number): Q => { const s = Math.sin(a / 2), l = Math.hypot(ax[0], ax[1], ax[2]) || 1; return [(ax[0] / l) * s, (ax[1] / l) * s, (ax[2] / l) * s, Math.cos(a / 2)]; };
export const plus = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const minus = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const times = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V): number => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V): V => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** the shortest turn that lays one direction along another */
export const aim = (a: V, b: V): Q => { a = unit(a); b = unit(b); const c = cross(a, b), d = 1 + dot(a, b); return d < 1e-6 ? about(Math.abs(a[0]) < 0.9 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0]), Math.PI) : norm([c[0], c[1], c[2], d]); };
/** the turn that carries the pair (f0, n0) onto (f1, n1): the first direction exactly, the second as nearly as it can */
export function frame(f0: V, n0: V, f1: V, n1: V): Q { const a = aim(f0, f1), f = unit(f1), n = rot(a, n0), p = unit(minus(n, times(f, dot(n, f)))), g = unit(minus(n1, times(f, dot(n1, f)))); return mul(about(f, Math.atan2(dot(cross(p, g), f), dot(p, g))), a); }
/** how far a turn goes about a line, and what is left of it */
export const twist = (q: Q, ax: V): Q => { const d = q[0] * ax[0] + q[1] * ax[1] + q[2] * ax[2]; const l = Math.hypot(d, q[3]); return l < 1e-9 ? ID : [(ax[0] * d) / l, (ax[1] * d) / l, (ax[2] * d) / l, q[3] / l]; };
export const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
export const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** a reach as a hand makes it: least jerk, the top of its speed a little before the middle */
export const reach = (a: number, b: number, x: number): number => { let t = clamp((x - a) / (b - a)); t = Math.pow(t, 0.88); return t * t * t * (10 + t * (6 * t - 15)); };
/** a number in 0…1 that a name and a place in a row always give again */
export const own = (id: string, k: number): number => { let h = 2166136261 ^ Math.imul(k + 1, 0x9e3779b1); for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
/** a slow wandering between −1 and 1, never the same twice, always the same at the same second */
export const wander = (id: string, k: number, t: number, slow = 1): number => { const s = t / slow, i = Math.floor(s), f = s - i, u = f * f * (3 - 2 * f), at = (n: number): number => 2 * own(id, k * 7919 + n + 4096) - 1; return (at(i) * (1 - u) + at(i + 1) * u) * 0.7 + 0.3 * Math.sin(s * 2.31 + 6.28 * own(id, k)); };
