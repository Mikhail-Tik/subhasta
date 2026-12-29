/* austerlitz/field/run.ts — BOARD AU-3: where he is and what he sees at a second of the run with the colour. Numbers only, as look.ts: a second gives everything the shaders ask for. */
import { MORNING, smooth, sunAt, type V3 } from '../look';
import { grid, height, type Grid } from './land';
import type { Hoist } from './silk';
import type { GridFile } from '../../field3d/gridfile';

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
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export interface Step { eye: V3; right: V3; up: V3; ahead: V3; wide: [number, number]; course: [number, number]; sun: V3; sunlight: V3; zenith: V3; rim: V3; dusk: V3; deck: [number, number, number, number]; share: [number, number]; time: number; fog: [number, number, number, number]; lids: V3; wind: V3; /** powder smoke on the slope before him: how thick (1/m), how far off, how deep, how high it lies */ smoke: [number, number, number, number]; bodyRight: V3; bodyAhead: V3; staffTop: V3; staffDown: V3; castX: V3; castY: V3; cast_: [number, number, number, number] }
/** How fast he runs: he stands with it a moment, it is heavy; then he goes, and in a second and a half he runs. m/s */
export const pace = (t: number): number => 3.3 * smooth(0.7, 2.4, t);
/** The air as it meets him: what he runs into, and the light morning air from his left. His right, up, ahead. */
export const airAt = (t: number): V3 => [0.9 + 0.35 * Math.sin(t * 0.9), 0.05, -0.5 - pace(t)];
/** Where his arms hold the staff: the lower hand by the hip, the upper at the breast; the weight at its end draws it to his left, and every step goes through it. */
export function held(t: number): { grip: V3; way: V3 } {
  const k = smooth(0.9, 2.4, t), beat = 2.75 * Math.PI * t, lag = beat - 0.7;
  const way = norm([-0.61 + 0.030 * k * Math.sin(lag / 2 + 0.4) + 0.02 * Math.sin(t * 1.7), 0.55 + 0.040 * k * Math.sin(lag) - 0.02 * k, 0.56 + 0.04 * k + 0.035 * k * Math.sin(lag + 1.1)]);
  return { grip: [0.17 + 0.012 * k * Math.sin(beat / 2), -0.43 + 0.022 * k * Math.sin(beat), 0.46], way };
}
/** from the upper hand to the head's point; the silk is nailed from under the head down */
const REACH = 2.30, UNDER = 0.244;
export const hoist = (t: number): Hoist => { const { grip, way } = held(t); return { top: [0, 1, 2].map((k) => grip[k]! + way[k]! * (REACH - UNDER)) as V3, down: way.map((v) => -v) as V3 }; };
export function step(t: number, aspect: number, ground: (x: number, z: number) => number): Step {
  const s = sunAt(MORNING), v = Math.tan((aspect < 1 ? 36 : 29) * D), wide: [number, number] = [v * aspect, v];
  const eye: V3 = [0, ground(0, 0) + 1.66, 0], way = COURSE, pitch = -3.5 * D, ahead: V3 = [Math.cos(way) * Math.cos(pitch), Math.sin(pitch), Math.sin(way) * Math.cos(pitch)];
  const right = norm(cross(ahead, [0, 1, 0])), up = cross(right, ahead);
  const bodyAhead: V3 = [Math.cos(COURSE), 0, Math.sin(COURSE)], bodyRight: V3 = [-Math.sin(COURSE), 0, Math.cos(COURSE)], h = held(t), staffTop = h.grip.map((v, k) => v + h.way[k]! * REACH) as V3, staffDown = h.way.map((v) => -v) as V3;
  const castX = norm(cross(s.way, [0, 1, 0])), castY = cross(castX, s.way), mid = h.grip.map((v, k) => v + h.way[k]! * 1.35 - (k === 1 ? 0.45 : 0)) as V3, m = [0, 1, 2].map((k) => bodyRight[k]! * mid[0] + (k === 1 ? mid[1] : 0) + bodyAhead[k]! * mid[2]) as V3, on = (a: V3): number => a[0] * m[0] + a[1] * m[1] + a[2] * m[2];
  return {
    eye, right, up, ahead, wide, course: [way, Math.atan(wide[0]) * 1.12 + 0.05], sun: s.way, sunlight: [0.72, 0.60, 0.44], zenith: [0.135, 0.175, 0.240], rim: [0.345, 0.378, 0.425], dusk: [0.140, 0.153, 0.178],
    deck: [1500, 1960, 0.50, 0.0165], share: [0.62, 1.0], time: 60 + t, fog: [-24, 15, 1 / 38, 1 / 5200], lids: [0, 0.9, 1], wind: [0.4, -0.2, 0.35], smoke: [0.075, 135, 60, 4.2],
    bodyRight, bodyAhead, staffTop, staffDown, castX, castY, cast_: [on(castX), on(castY), 1 / 1.9, 1 / 1.9],
  };
}
