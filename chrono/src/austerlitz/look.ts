/* austerlitz/look.ts — BOARD AU-1: what the man on his back sees at a second, as numbers. No drawing here and no memory: a second and what the viewer does with
   his eyes give everything the shaders ask for, so the page, the tests and the recording read one and the same sky.

   The hour is told as the sun's: `day` 0 is the morning of the fall, about nine; 1 is the evening, a little before four, when in the novel Napoleon rides over
   the field. The sun's places are reckoned for 49.13° N, 16.76° E, 2 December 1805, by local mean time (austerlic-bolkonskij.md, section 2). */

import { BREATH_CUTS } from './cuts';

export type V3 = [number, number, number];
const D = Math.PI / 180;
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const norm = (a: V3): V3 => mul(a, 1 / Math.hypot(...a));

/** The sun of that day by the hour of local mean time: height and bearing from the north, degrees (the script's own table, straight between its lines). */
const SUN: readonly [hour: number, height: number, bearing: number][] = [[7.58, 0, 123], [8, 2.6, 129], [8.5, 6.2, 134], [9, 9.5, 141], [10, 14.8, 154], [11, 18.1, 168], [12, 18.9, 182], [13, 17.2, 196], [14, 13.2, 210], [15, 7.3, 224], [15.5, 3.7, 230], [16.08, 0, 236]];
export function sunAt(hour: number): { height: number; bearing: number; way: V3 } {
  const i = clamp(SUN.findIndex((r) => r[0] >= hour), 1, SUN.length - 1), a = SUN[i - 1]!, b = SUN[i]!, k = clamp((hour - a[0]) / (b[0] - a[0]));
  const height = mix(a[1], b[1], k), bearing = mix(a[2], b[2], k), c = Math.cos(height * D);
  return { height, bearing, way: [c * Math.cos(bearing * D), Math.sin(height * D), c * Math.sin(bearing * D)] };
}
export const MORNING = 9.1, EVENING = 15.72;

/** How much of the run and the blow is still in him: 1 as he falls, a half after seven seconds, hardly anything when he looks into the high sky and never more again. The breath in the
 *  ear, the chest under it, the grass and the staff at the edge of sight and the wandering of the eyes all go by this one curve. */
export const storm = (t: number): number => Math.exp(-((Math.max(0, t) / 8.8) ** 1.5));
/** The breaths, one after another, each a whole breath of a recording (cuts.ts) and the rest after it, seconds: torn and quick after the run, then heavy, then each longer than the one before
 *  it, and rarer. Afterwards the quiet ones come in no order, never one of the last two again. The chest that moves the picture and the breath in the ear are one and the same. */
const FIRST: readonly (readonly [cut: number, rest: number])[] = [[0, 0.04], [1, 0.06], [2, 0.14], [3, 0.10], [4, 0.24], [5, 0.42], [6, 0.80], [7, 1.35], [8, 2.05], [9, 2.70], [10, 3.20]];
const QUIET = [8, 10, 11, 12, 13] as const, WAKES = 0.75;
/** how loud a breath is, by the same curve */
export const loudness = (t: number): number => 10 ** ((5.5 - 22.5 * (1 - storm(t))) / 20);
const row: { at: number; cut: number; long: number; rest: number }[] = [];
/** the breath number `n`: when it begins, which of the recording's it is, how long it sounds and how long the chest then lies still */
export function breathOf(n: number): (typeof row)[number] {
  while (row.length <= n) {
    const i = row.length, last = row[i - 1], at = last ? last.at + last.long + last.rest : WAKES, h = (k: number): number => { const s = Math.sin(i * 41.31 + k * 17.7) * 24634.6345; return s - Math.floor(s); };
    let [cut, rest] = FIRST[i] ?? [Math.floor(h(1) * 5), 3.0 + 1.5 * h(2)];
    if (i >= FIRST.length) { while (QUIET[cut] === last!.cut || QUIET[cut] === row[i - 2]!.cut) cut = (cut + 1) % 5; cut = QUIET[cut]!; }
    row.push({ at, cut, long: BREATH_CUTS[cut]!.long, rest });
  }
  return row[n]!;
}
/** How full the chest is at a second, 0..1; `out` −1 while he draws the breath in, then 0..1 as it leaves him; and which breath it is. */
export function breath(t: number): { full: number; out: number; n: number } {
  let n = 0; while (t >= breathOf(n + 1).at) n++;
  const b = breathOf(n), c = BREATH_CUTS[b.cut]!, s = Math.max(0, t - b.at), deep = 0.62 + 0.16 * (c.long - 1);
  const full = t < b.at ? 0 : deep * (s < c.out ? 0.5 - 0.5 * Math.cos(Math.PI * clamp(s / c.turn)) : 0.5 + 0.5 * Math.cos(Math.PI * clamp((s - c.out) / (c.long - c.out))));
  return { full, out: s < c.out ? -1 : clamp((s - c.out) / 2.6), n };
}

/** slow wandering without a period one could notice */
const roam = (t: number, s: number): number => 0.5 * Math.sin(t * 0.231 + s) + 0.3 * Math.sin(t * 0.377 + 2.1 * s) + 0.2 * Math.sin(t * 0.613 + 3.7 * s);

/** Where he looks of himself. His eyes search and do not float: they rest on something, go over to another thing when there is a reason, rest again, and the head comes
 *  after them. In the first half minute: the edge of a cloud; a rift in the grey, where they stay; the stem that has stirred by his cheek, down to the grass, and there
 *  the eye takes hold of the near thing and the sky goes soft; then slowly back into the height, to the same rift.
 *  [when he begins to turn, how long it takes, across, up, radians, how far the eye has taken hold of what is near]. */
type Glance = readonly [at: number, long: number, x: number, y: number, close: number];
const GLANCES: readonly Glance[] = [[4.4, 1.9, 0.070, 0.012, 0], [11.55, 2.1, -0.045, 0.082, 0], [20.15, 1.7, -0.150, -0.098, 1], [24.0, 2.6, -0.030, 0.090, 0]];
export function glance(t: number, day = 0): Gaze & { close: number } {
  const all: Glance[] = [...GLANCES];
  /* afterwards every six to ten seconds to another place, now and then to the grass again, never twice running */
  for (let i = 0, at = 33; at < t; i++) { const h = (k: number): number => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); }, down = h(5) < 0.2 && !all[all.length - 1]![4]; all.push([at, 1.9 + 0.8 * h(1), down ? -0.13 : (h(2) - 0.5) * 0.17, down ? -0.08 : (h(3) - 0.30) * 0.12, down ? 1 : 0]); at += 6 + 4 * h(4); }
  let x = 0, y = 0, close = 0;
  for (const [at, long, gx, gy, near] of all) {
    if (t <= at) break;
    /* sooner off than home: the eyes are there first, the head settles after them */
    const u = clamp((t - at) / long), w = 1 - (1 - u) ** 1.45, k = w * w * w * (w * (w * 6 - 15) + 10);
    x += (gx - x) * k; y += (gy - y) * k; close += (near - close) * smooth(0.25, 0.8, u);
  }
  /* in the evening he looks at nothing but the sky */
  const up = smooth(0.35, 0.6, day);
  return { x: x * (1 - 0.7 * up), y: mix(y, 0.030 + 0.25 * y, up), close: close * (1 - up) };
}

/** The stem he fell upon frees itself and swings, 0 rest … 1 pressed down: the one thing that moves near him. */
export const SPRINGS = 19.85;
export const stem = (t: number): number => { const s = t - SPRINGS; return s < 0 ? 1 + 0.02 * Math.sin(t * 1.3) : Math.exp(-s * 1.15) * Math.cos(s * 7.3); };

export interface Gaze { /** where he turned his eyes, radians */ x: number; y: number }
export interface Look {
  right: V3; up: V3; ahead: V3; wide: [number, number]; nod: V3;
  time: number; sun: V3; sunlight: V3; zenith: V3; rim: V3; dusk: V3; deck: [number, number, number, number]; share: [number, number];
  mist: [number, number, number, number]; lids: V3; stir: [number, number, number, number]; pupil: number; /** what the eye is focused on, 1/m: 0 the sky */ focus: number;
}
/** half the height of what he sees, radians, at a wide window */
const HALF = 29 * D;

/** `t` seconds since the blow; `day` 0 morning … 1 evening; `shut` 0 eyes open … 1 shut; `aspect` the window's width by its height; `calm` 0 for one whom moving pictures make ill. */
export function look(t: number, day: number, shut: number, aspect: number, gaze: Gaze = { x: 0, y: 0 }, calm = 1): Look {
  const b = breath(t), hour = mix(MORNING, EVENING, day), s = sunAt(hour), wild = storm(t);
  /* the head lies on the ground and is moved by the chest; the eyes wander less and less */
  const heave = calm * mix(0.0026, 0.0115, wild) * (b.full - 0.5), drift = calm * mix(0.0070, 0.017, wild);
  /* the head has just struck the ground: it rocks once and lies still */
  const rock = calm * Math.exp(-t * 1.7), own = glance(t, day), nod = 0.050 * rock * Math.cos(t * 3.4);
  const nx = 0.5 * drift * roam(t, 1.3) + 0.25 * heave + calm * own.x + 0.022 * rock * Math.sin(t * 2.9), ny = 0.4 * drift * roam(t * 0.9, 4.2) + heave - calm * own.y + nod;
  const roll = calm * (0.005 * roam(t * 0.6, 7.7) + 0.16 * own.x) + 0.035 * rock * Math.sin(t * 2.6 + 0.6);
  /* the face looks up and a little towards the feet: a head on the ground does */
  const down = 13 * D - gaze.y + ny, across = gaze.x + nx;
  const cp = Math.cos(down), sp = Math.sin(down), cy = Math.cos(across), sy = Math.sin(across);
  /* world: x north (his right), y up, z east (behind his brow) */
  const straight: V3 = [0, cp, -sp], brow: V3 = [0, sp, cp];
  const ahead = norm(add(mul(straight, cy), [sy, 0, 0])), side: V3 = norm(add([cy, 0, 0], mul(straight, -sy)));
  const right = norm(add(mul(side, Math.cos(roll)), mul(brow, Math.sin(roll)))), up = norm(add(mul(brow, Math.cos(roll)), mul(side, -Math.sin(roll))));
  /* a tall window sees less to the sides, and a little more up and down */
  const v = Math.tan(aspect < 1 ? Math.min(38 * D, HALF * (1.12 + 0.2 * (1 - aspect))) : HALF), wide: [number, number] = [v * aspect, v];

  /* the light: cold and pale at nine; before four the low sun comes under the cloud, from the feet's side, the colour of old brass */
  const eve = smooth(0.35, 1, day), noon = Math.sin(Math.PI * clamp(day));
  const sunlight = mix3(mix3([0.47, 0.435, 0.39], [0.70, 0.66, 0.60], noon), [0.80, 0.42, 0.18], eve);
  const zenith = mix3([0.160, 0.200, 0.258], [0.060, 0.090, 0.170], eve), rim = mix3([0.400, 0.428, 0.462], [0.36, 0.315, 0.31], eve), dusk = mix3([0.140, 0.153, 0.178], [0.19, 0.145, 0.14], eve);
  /* the novel: «с еще выше поднявшимися плывущими облаками» — by the evening they have gone up and closed */
  const deck: Look['deck'] = [mix(1500, 1620, eve), mix(1960, 2260, eve), mix(0.47, 0.37, eve), mix(0.0165, 0.0125, eve)];
  const gone = Math.max(0, b.out), cold = mix(0.13, 0.36, wild);
  return {
    right, up, ahead, wide, nod: [-across, ny - gaze.y - 0.5 * heave, roll],
    /* six and a half hours of drift go by behind the lids */
    time: 140 + t + day * 2900, sun: s.way, sunlight, zenith, rim, dusk, deck, share: [mix(0.76, 0.7, eve), mix(1.0, 0.85, eve)],
    mist: [b.out < 0 ? 0 : cold * smooth(0, 0.22, b.out) * (1 - smooth(0.45, 1, b.out)), gone * 2.3, 0.10 + 0.05 * roam(b.n * 9.1, 2), (b.n * 0.377) % 1],
    lids: [shut, mix(0.9, 0.55, eve) + 0.25 * noon, smooth(3, 6, t)],
    /* …and behind the lids the silk is gone: «знамя уже, как трофей, было взято французами» (гл. XIX); the staff lies beside him, thrown down */
    stir: [0.35 + 0.25 * roam(t * 0.7, 3), stem(t), mix(0.0030, 0.0085, wild) * (b.full - 0.5), smooth(0.35, 0.6, day)],
    pupil: mix(0.0052, 0.0060, eve) + 0.010 * (1 - smooth(0.2, 2.4, t)), focus: 2.7 * own.close * calm,
  };
}

/** How the eyes come open after the blow, and the blinks of the first half minute: one as he looks away from the cloud, a shorter one as he leaves the stem: 0 open … 1 shut. */
export function lidsOf(t: number): number {
  const open = 1 - smooth(0.15, 1.5, t) * 0.86 - smooth(1.7, 2.6, t) * 0.14, blink = (at: number, long: number): number => { const s = (t - at) / long; return s < 0 || s > 1 ? 0 : s < 0.38 ? smooth(0, 0.38, s) : 1 - smooth(0.42, 1, s); };
  return clamp(Math.max(open, blink(11.6, 0.42), blink(24.1, 0.34)));
}

/** The viewer shut his eyes at `from` and opens them at `to` (seconds of the page): how far shut they are, and how far the day has gone behind them. */
export function eyes(t: number, from: number, to = Infinity): { shut: number; day: number } {
  const shut = smooth(from, from + 0.7, t) * (1 - smooth(to, to + 1.5, t)), day = smooth(from + 0.9, from + 6.4, Math.min(t, to));
  return { shut, day };
}
