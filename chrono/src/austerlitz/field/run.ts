/* austerlitz/field/run.ts — BOARD AU-3: where he is and what he sees at a second of the run with the colour. Numbers only, as look.ts: a second gives everything the shaders ask for. */
import { MORNING, smooth, sunAt, type V3 } from '../look';
import { grid, height, type Grid } from './land';
import type { Hoist } from './silk';
import type { GridFile } from '../../field3d/gridfile';
import { PANT_CUTS } from './cuts';
import MEN from './men.json' with { type: 'json' };

export const LENS: [number, number] = [0.25, 60000], LENS_NEAR: [number, number] = [0.05, 30];
const D = Math.PI / 180, BOX = { north: 49.195, west: 16.665, step: 1 / 3600 };
/** the two grids of the project's files, told from the place where he stands */
export function lands(ground: GridFile, far: GridFile): { near: Grid; wide: Grid } {
  const g = ground.layers.get('heights')!, f = far.layers.get('far.h')!, m = far.meta as { base: number; unit: number; far: { north: number; west: number; stepLat: number; stepLng: number } };
  const raw = grid(g.data, g.rows, g.cols, BOX.north, BOX.west, BOX.step, BOX.step, 0.01, 0), here = height(raw, 0, 0); for (let i = 0; i < raw.data.length; i++) raw.data[i]! -= here;
  const w = grid(f.data, f.rows, f.cols, m.far.north, m.far.west, m.far.stepLat, m.far.stepLng, m.unit, -m.base);
  /* the far file counts from the sea, the near one from its own lowest point: the difference is taken over the ground they share */
  let s = 0, n = 0; for (let x = -3000; x <= 3000; x += 500) for (let z = -3000; z <= 3000; z += 500) { s += height(w, x, z) - height(raw, x, z); n++; } for (let i = 0; i < w.data.length; i++) w.data[i]! -= s / n;
  return { near: raw, wide: w };
}
/** he runs a little north of west, down towards Pratzen */
export const COURSE = 287 * D;
const norm = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export interface Step { eye: V3; right: V3; up: V3; ahead: V3; wide: [number, number]; course: [number, number]; sun: V3; sunlight: V3; zenith: V3; rim: V3; dusk: V3; deck: [number, number, number, number]; share: [number, number]; time: number; fog: [number, number, number, number]; lids: V3; wind: V3; /** powder smoke on the slope before him: how thick (1/m), how far off, how deep, how high it lies */ smoke: [number, number, number, number]; /** the way of the trodden ground */ track: [number, number]; nod: V3; steam: V3; bodyRight: V3; bodyAhead: V3; staffTop: V3; staffDown: V3; castX: V3; castY: V3; cast_: [number, number, number, number]; /** the same for the wide map of the men about him */ cast2: [number, number, number, number] }
/** How fast he runs: he stands with it a moment, it is heavy; then he goes, and in a second and a half he runs. m/s */
export const SPEED = 3.3, pace = (t: number): number => SPEED * smooth(SETS, SETS + RISE, t);
const SETS = 0.7, RISE = 1.7;
/** how far he has run: the pace gathered up, metres */
export function gone(t: number): number { const u = Math.min(1, Math.max(0, (t - SETS) / RISE)); return SPEED * (RISE * (u ** 3 - u ** 4 / 2) + Math.max(0, t - SETS - RISE)); }
/** Strides since he set off. The length of one is that of the man whose running was recorded (men.json, head: CMU 09_06), a little shorter for the weight he carries. */
export const strides = (t: number): number => gone(t) / (MEN.head.pace * MEN.head.long * 0.88);
/** How his head goes as he runs: the recorded man's own, by the stride; the eyes keep to what they look at, so of the turning only a part is seen. His right, up, ahead, metres; nod, sway, roll, degrees */
export function head(t: number): { at: V3; turn: V3 } {
  const n = MEN.head.at.length, k = pace(t) / SPEED, u = (((strides(t) % 1) + 1) % 1) * n, i = Math.floor(u), f = u - i;
  const of = (a: number[][], c: number, m: number): number => { const p = [i - 1, i, i + 1, i + 2].map((j) => a[(j + n) % n]![c]!), [x, y, z, w] = p as [number, number, number, number]; return k * m * (y + 0.5 * f * (z - x + f * (2 * x - 5 * y + 4 * z - w + f * (3 * (y - z) + w - x)))); };
  return { at: [of(MEN.head.at, 0, 0.8), of(MEN.head.at, 1, 0.8), of(MEN.head.at, 2, 0.6)], turn: [of(MEN.head.turn, 0, 0.20), of(MEN.head.turn, 1, 0.16), of(MEN.head.turn, 2, 0.30)] };
}
/** When he breathes: the second at which each breath begins, and which of the recorded ones it is. One before he goes; then in and out, once to every three steps. */
export function pants(to: number): { at: number; n: number; long: number }[] { const out: { at: number; n: number; long: number }[] = []; let at = 0.15; for (let n = 0; at < to; n++) { const c = PANT_CUTS[(n * 2) % PANT_CUTS.length]!; out.push({ at, n, long: c.long }); at += c.long + (n < 1 ? 0.25 : 0.05); } return out; }
/** What is seen of it in the cold: how long the last breath is out, how thick it is, its own number */
export function steam(t: number): V3 { const p = pants(t + 1e-6).filter((b) => t >= b.at + 0.5 * b.long).pop(); if (!p) return [0, 0, 0]; const a = (t - p.at - 0.5 * p.long) / 1.05; return a < 1 ? [a, 0.65 + 0.35 * Math.sin(p.n * 2.3), (p.n * 0.618) % 1] : [0, 0, 0]; }
/** The air as it meets him: what he runs into, and the light morning air from his right, that carries the silk to his left across the field. His right, up, ahead. */
export const airAt = (t: number): V3 => [-1.3 - 1.1 * pace(t) / SPEED + 0.5 * Math.sin(t * 0.9), 0.05, -0.4 - pace(t)];
/** Where his arms hold the staff: `grip` is in the fist of the upper hand, the right, before his breast; the left holds it lower, across his body. The weight at its end draws it to his left, and every step goes through it. */
/** It is heavy, some three and a half kilos and most of them at the far end. He heaves it up out of the clay; then, stride after stride, the point sinks forward and to his left, until he pulls it up again: how far
 *  it has sunk, 0 … 1, and never twice alike. */
const HEAVES = [1.55, 3.7, 5.45, 7.75, 9.35, 11.4, 13.2, 15.4] as const;
export function sunk(t: number): number {
  if (t < HEAVES[0]) return 0; let i = 0; while (i + 1 < HEAVES.length && t >= HEAVES[i + 1]!) i++; const a = HEAVES[i]!, z = HEAVES[i + 1] ?? a + 2, deep = 0.72 + 0.28 * Math.sin(i * 2.4 + 1), was = i ? 0.72 + 0.28 * Math.sin((i - 1) * 2.4 + 1) : 0;
  const up = smooth(a, a + 0.78, t), down = smooth(a + 0.35, z, t); return was * (1 - up) + deep * down * down;
}
export function held(t: number): { grip: V3; way: V3 } {
  const k = smooth(0.9, 2.4, t), beat = 4 * Math.PI * strides(t), lag = beat - 0.7, up = smooth(0.1, 1.5, t), over = 0.10 * Math.exp(-(((t - 1.55) / 0.35) ** 2)), s = sunk(t), low = 1 - up;
  const way = norm([-0.05 - 0.20 * low - 0.21 * s + 0.034 * k * Math.sin(lag / 2 + 0.4) + 0.02 * Math.sin(t * 1.7), 0.66 - 0.40 * low + over - 0.25 * s + 0.050 * k * Math.sin(lag), 0.72 + 0.22 * low + 0.07 * s + 0.040 * k * Math.sin(lag + 1.1)]);
  return { grip: [0.175 - 0.02 * low + 0.012 * k * Math.sin(beat / 2), -0.25 - 0.10 * low - 0.03 * s + 0.35 * over + 0.026 * k * Math.sin(beat), 0.445 - 0.02 * low + 0.005 * s], way };
}
/** from the upper hand to the head's point; the silk is nailed from under the head down */
const REACH = 2.30, UNDER = 0.244;
export const hoist = (t: number): Hoist => { const { grip, way } = held(t); return { top: [0, 1, 2].map((k) => grip[k]! + way[k]! * (REACH - UNDER)) as V3, down: way.map((v) => -v) as V3 }; };
/** The far people: [north, east, the picture now, the next | between them, height, shade], seven numbers each. What each of them does is a recording (men.py); who goes where is ours, after the page:
 *  gunners who throw the guns and run towards him, two who fight for a sponge-staff, French foot who come up and lay hold of the guns. */
const FOLK: readonly (readonly [clip: keyof typeof MEN.clips, ahead: number, right: number, from: number, high: number])[] = [
  ['f', 92, -20, 0.15, 1.01], ['f', 97, -13, 0.45, 0.99], ['f', 101, -16, 0.8, 1.03], ['e', 90, 19, 0.35, 1.0], ['e', 95, 24, 0.05, 1.02], ['e', 104, 21, 0.65, 0.98], ['f', 108, -6, 0.5, 1.0], ['e', 111, 11, 0.25, 1.01], ['f', 116, -9, 0.7, 1.0], ['e', 99, 30, 0.9, 1.0], ['f', 105, -27, 0.6, 0.99], ['e', 120, 5, 0.4, 1.0], ['f', 124, 0, 0.75, 1.02],
];
export const MAN_FLOATS = 7, FOLKS = FOLK.length;
export function folk(t: number): Float32Array<ArrayBuffer> {
  const g = gone(t), cos = Math.cos(COURSE), sin = Math.sin(COURSE), row = FOLK.map(([clip, a, r, from, high]) => {
    const c = MEN.clips[clip] as { from: number; n: number; long: number; pace: number; loop: number; turn: number }, u = t / c.long + from; let q = c.loop ? (((u % 1) + 1) % 1) * c.n : (1 - Math.abs((((u / 2) % 1) + 1) % 1 * 2 - 1)) * (c.n - 1.001);
    const i = Math.floor(q), f = q - i, way = c.pace * high * t, x = a - Math.cos(c.turn) * way, y = r + Math.sin(c.turn) * way; q = c.loop ? (i + 1) % c.n : i + 1;
    return { far: Math.hypot(x - g, y), v: [cos * x - sin * y, sin * x + cos * y, c.from + i, c.from + q, f, high, 1] };
  }).sort((p, q) => p.far - q.far);
  return new Float32Array(row.flatMap((p) => p.v));
}
export function step(t: number, aspect: number, ground: (x: number, z: number) => number): Step {
  const s = sunAt(MORNING), v = Math.tan((aspect < 1 ? 36 : 29) * D), wide: [number, number] = [v * aspect, v];
  const bodyAhead: V3 = [Math.cos(COURSE), 0, Math.sin(COURSE)], bodyRight: V3 = [-Math.sin(COURSE), 0, Math.cos(COURSE)], run = gone(t), go = head(t), north = bodyAhead[0] * run, east = bodyAhead[2] * run;
  const sag = sunk(t), first = 1 - smooth(0.45, 2.2, t), pant = Math.sin(2 * Math.PI * strides(t) / 1.5) * smooth(1.5, 4, t); const eye: V3 = [0, 1, 2].map((k) => (k === 1 ? ground(north, east) + 1.66 + go.at[1] : (k ? east : north) + bodyRight[k]! * go.at[0] + bodyAhead[k]! * go.at[2])) as V3, way = COURSE + go.turn[1] * D + 0.012 * Math.sin(t * 0.7) - 0.016 * sag - 0.05 * first, pitch = (-1.4 + go.turn[0] + 0.5 * Math.sin(t * 0.53) - 21 * first - 1.6 * sag + 0.45 * pant) * D, ahead: V3 = [Math.cos(way) * Math.cos(pitch), Math.sin(pitch), Math.sin(way) * Math.cos(pitch)];
  const r0 = norm(cross(ahead, [0, 1, 0])), u0 = cross(r0, ahead), roll = (go.turn[2] - 3.2 * sag - 1.5 * first) * D, right = r0.map((v, k) => v * Math.cos(roll) + u0[k]! * Math.sin(roll)) as V3, up = cross(right, ahead);
  const h = held(t), staffTop = h.grip.map((v, k) => v + h.way[k]! * REACH) as V3, staffDown = h.way.map((v) => -v) as V3;
  const castX = norm(cross(s.way, [0, 1, 0])), castY = cross(castX, s.way), mid = h.grip.map((v, k) => v + h.way[k]! * 1.35 - (k === 1 ? 0.45 : 0)) as V3, m = [0, 1, 2].map((k) => bodyRight[k]! * mid[0] + (k === 1 ? mid[1] : 0) + bodyAhead[k]! * mid[2]) as V3, on = (a: V3): number => a[0] * m[0] + a[1] * m[1] + a[2] * m[2];
  return {
    eye, right, up, ahead, wide, course: [way, Math.atan2(wide[0], Math.cos(pitch) + wide[1] * Math.min(0, Math.sin(pitch))) * 1.12 + 0.05], sun: s.way, sunlight: [0.47, 0.435, 0.39], zenith: [0.160, 0.200, 0.258], rim: [0.400, 0.428, 0.462], dusk: [0.140, 0.153, 0.178],
    deck: [1500, 1960, 0.53, 0.0048], share: [1.2, 1.0], time: 60 + t, fog: [-24, 15, 1 / 38, 1 / 5200], lids: [0, 0.9, 1], wind: [0.4, -0.2, 0.35], smoke: [0.075, 86 - run, 24, 7.5], track: [bodyAhead[0], bodyAhead[2]], nod: go.at, steam: steam(t),
    bodyRight, bodyAhead, staffTop, staffDown, castX, castY, cast_: [on(castX), on(castY), 1 / 1.9, 1 / 1.9], cast2: [16 * dot(bodyAhead, castX) - castX[1], 16 * dot(bodyAhead, castY) - castY[1], 1 / 24, 1 / 8],
  };
}
