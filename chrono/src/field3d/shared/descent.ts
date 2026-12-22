/* field3d/shared/descent.ts — the way down onto a ground's opening view: out of the haze at a bird's height, behind and above the
   place one will stand, level at first, then down and in along the line one will look — one curve, ending exactly on the view
   (the same arrival a 1:1 scene makes, field3d/room/arrival.ts; on a ground there are no rooms to walk into, so it is one leg).

   A pure function of the view and the land (no renderer, no DOM): tests/descent.test.ts. The field flies it with what it has —
   the shared eye's `arrive` when one opens on foot, its own hop when one opens over the field (field3d/view.ts). */

export type P3 = [number, number, number];

export interface Descent {
  /** a cubic Bézier for the eye: from the sky to the view */
  path: [P3, P3, P3, P3];
  /** what the eye looks at as it starts and as it arrives */
  look: [P3, P3];
  /** how long the way down takes */
  ms: number;
  /** the height the descent starts from, metres above the view's own eye */
  height: number;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** The descent to a view: `eye` is where the camera comes to rest, `aim` what it looks at from there, `ground` the height of the
 *  land under a point. On foot (the eye within a few metres of the land) it starts 150 m up and 240 m behind, looking at the
 *  place where one will stand; over a field it starts higher and farther by the measure of the view itself and keeps looking at
 *  what the view looks at. The curve stays clear of the land all the way. */
export function descentTo(eye: P3, aim: P3, ground: (x: number, z: number) => number): Descent {
  let dx = aim[0] - eye[0], dz = aim[2] - eye[2];
  const flat = Math.hypot(dx, dz), far = Math.hypot(flat, aim[1] - eye[1]);
  /* looking straight down there is no «behind»: come from the south */
  if (flat < 1e-3) { dx = 0; dz = -1; } else { dx /= flat; dz /= flat; }
  const over = eye[1] - ground(eye[0], eye[2]), onFoot = over < 4;
  const height = onFoot ? 150 : clamp(over * 0.9, 120, 900), back = onFoot ? 240 : clamp(far * 0.8, 200, 1500);
  const clear = (p: P3, margin: number): P3 => [p[0], Math.max(p[1], ground(p[0], p[2]) + margin), p[2]];
  const start = clear([eye[0] - dx * back, eye[1] + height, eye[2] - dz * back], 60);
  /* level for the first part of the way; then down steeply and in over the last metres, along the line of the look */
  const b = clear([start[0] + dx * back * 0.45, start[1], start[2] + dz * back * 0.45], 40);
  const c = clear([eye[0] - dx * back * 0.07, eye[1] + (start[1] - eye[1]) * 0.32, eye[2] - dz * back * 0.07], onFoot ? 6 : 20);
  const first: P3 = onFoot ? [eye[0] + dx * 30, ground(eye[0] + dx * 30, eye[2] + dz * 30), eye[2] + dz * 30] : [...aim];
  return { path: [start, b, c, [...eye]], look: [first, [...aim]], ms: Math.round(clamp(3600 + (start[1] - eye[1]) * 6, 4200, 5600)), height: start[1] - eye[1] };
}

/** A point of the descent's curve at `u` of its way, 0..1 (the cubic Bézier of `path`). */
export function descentAt(d: Descent, u: number): P3 {
  const [a, b, c, e] = d.path, v = 1 - u, k0 = v * v * v, k1 = 3 * v * v * u, k2 = 3 * v * u * u, k3 = u * u * u;
  return [a[0] * k0 + b[0] * k1 + c[0] * k2 + e[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + e[1] * k3, a[2] * k0 + b[2] * k1 + c[2] * k2 + e[2] * k3];
}
