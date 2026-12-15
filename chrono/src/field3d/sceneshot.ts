/* field3d/sceneshot.ts — «Глаз картины»: how a scene after a painting opens, as one function of its own clock u (0..1).

   The owner, 8 December 2026: the painting comes alive. At u = 0 the sheet lies over the ground's view in the same frame — the
   camera stands where the artist stood (the place found from the sheet, the register's `artist`), looks the way he looked, with
   his horizon where the sheet has it and his field of view. Then the sheet fades into the scene, the eye holds a breath at the
   artist's place, and rises on a cinematic curve (a cubic Bézier, higher in its middle) into the free orbit round the scene.
   «Открыть картину» runs the same clock back to 0: the camera returns to the artist's eye and the sheet fades in over it.

   Nothing here keeps state: the pose and the sheet's opacity are functions of u and of the two ends (the artist's eye and the
   free view), so a jump to u gives the frame that playing to u gives. */

export interface Pose { x: number; y: number; z: number; lx: number; ly: number; lz: number; fov: number }

/** The stages of the opening, as shares of u. */
export const SHOT = {
  /** the sheet alone over the matched view */
  sheet: 0.1,
  /** the sheet faded out: the scene at the artist's eye */
  alive: 0.32,
  /** the breath at the artist's eye before the rise */
  hold: 0.42,
  /** seconds for u to run from 0 to 1 */
  seconds: 11,
} as const;

const clamp = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Smootherstep: no jerk at either end (a move that starts and lands without a bump). */
export const ease = (t: number): number => { const s = clamp(t); return s * s * s * (s * (s * 6 - 15) + 10); };
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** The sheet's opacity over the scene at u. */
export function sheetAt(u: number): number { return 1 - ease((u - SHOT.sheet) / (SHOT.alive - SHOT.sheet)); }

/** The camera at u: the artist's eye up to `hold`, then the curve to the free view. */
export function poseAt(u: number, artist: Pose, free: Pose): Pose {
  const s = ease((u - SHOT.hold) / (1 - SHOT.hold));
  if (s <= 0) return { ...artist };
  if (s >= 1) return { ...free };
  /* a cubic Bézier for the eye: it leaves the artist's place rising, and comes down onto the free view from above its line */
  const dx = free.x - artist.x, dy = free.y - artist.y, dz = free.z - artist.z, span = Math.hypot(dx, dy, dz);
  const rise = Math.max(6, span * 0.35);
  const p1 = [artist.x + dx * 0.15, Math.max(artist.y, free.y) + rise, artist.z + dz * 0.15];
  const p2 = [free.x - dx * 0.25, free.y + rise * 0.45, free.z - dz * 0.25];
  const b = (a: number, c1: number, c2: number, d: number): number => { const k = 1 - s; return k * k * k * a + 3 * k * k * s * c1 + 3 * k * s * s * c2 + s * s * s * d; };
  /* the gaze turns on its own, slightly later ease, so the eye first lifts and then swings round to the scene's middle */
  const g = ease((s - 0.08) / 0.84);
  return {
    x: b(artist.x, p1[0]!, p2[0]!, free.x), y: b(artist.y, p1[1]!, p2[1]!, free.y), z: b(artist.z, p1[2]!, p2[2]!, free.z),
    lx: mix(artist.lx, free.lx, g), ly: mix(artist.ly, free.ly, g), lz: mix(artist.lz, free.lz, g), fov: mix(artist.fov, free.fov, s),
  };
}

/** The camera's vertical lens that frames the sheet as it lies on the screen: the whole sheet fits the view (contained), so on a
    screen wider than the sheet its height is the view's height, on a narrower one its width is the view's width. */
export function lensFor(sheetVfov: number, sheetAspect: number, viewAspect: number): number {
  if (viewAspect >= sheetAspect) return sheetVfov;
  const t = Math.tan((sheetVfov * Math.PI) / 360) * (sheetAspect / viewAspect);
  return (Math.atan(t) * 360) / Math.PI;
}

/** Where the sheet lies on a view of w × h (contained, centred): its left, top, width and height in pixels. */
export function sheetRect(sheetAspect: number, w: number, h: number): { x: number; y: number; w: number; h: number } {
  const sw = w / h >= sheetAspect ? h * sheetAspect : w, sh = sw / sheetAspect;
  return { x: (w - sw) / 2, y: (h - sh) / 2, w: sw, h: sh };
}

/** The artist's eye as a pose: his place and height over the ground, his bearing and tilt (degrees), the lens. */
export function artistPose(x: number, ground: number, z: number, eye: number, bearing: number, tilt: number, fov: number): Pose {
  const b = (bearing * Math.PI) / 180, t = (tilt * Math.PI) / 180, y = ground + eye;
  return { x, y, z, lx: x + Math.sin(b) * Math.cos(t) * 60, ly: y + Math.sin(t) * 60, lz: z - Math.cos(b) * Math.cos(t) * 60, fov };
}

/** The free view: round the scene's middle at `dist`, `pitch` degrees above it, from `bearing` (the way the eye looks). */
export function orbitPose(x: number, ground: number, z: number, dist: number, pitch: number, bearing: number, fov = 45): Pose {
  const b = (bearing * Math.PI) / 180, e = (pitch * Math.PI) / 180;
  return { x: x - Math.sin(b) * dist * Math.cos(e), y: ground + dist * Math.sin(e), z: z + Math.cos(b) * dist * Math.cos(e), lx: x, ly: ground, lz: z, fov };
}
