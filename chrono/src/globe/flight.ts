/* globe/flight.ts — the curves the globe's camera flies, as pure functions of poses (no renderer, no DOM): the dive down to a
   place at 1:1, the spring every other flight takes, and where the rise out of a place starts. The stage (globe/stage.ts) keeps
   the clocks and the poses; the page (main.ts) decides when a dive or a rise is made. Tested in tests/globe-flight.test.ts.

   No flight is a straight line and none starts or ends with a jump (CLAUDE.md §3): the dive is eased at both ends and lifts in
   the middle of a long hop; the spring goes by a share of what is left each frame and rises over a long way. */
import type { Pose } from '../core/frame';
import { EARTH_KM, angleBetween, lerp, lerpAngle, llToVec, slerp, smoother, vecToLl } from '../core/math';

/** The height a rise out of a place starts from, km: low enough to be the place still, high enough for the relief to read; and
 *  the least the globe's camera comes down to. */
export const RISE_FROM_KM = 24, LOWEST_KM = 3;

/** The dive at `u` of its way, 0..1 (written into `out`): along the great circle on a smootherstep; the height in log space with
 *  a lift in the middle of a long hop (the wider the hop against the height, the higher it rises); the tilt holds, then comes
 *  down towards the horizon; the lens is kept. */
export function diveAt(from: Pose, to: Pose, u: number, out: Pose = { ...from }): Pose {
  const e = smoother(u);
  const a = llToVec(from.lat, from.lng), b = llToVec(to.lat, to.lng), gap = angleBetween(a, b) * EARTH_KM;
  const at = vecToLl(slerp(a, b, e));
  const top = Math.max(from.distance, to.distance);
  const lift = Math.max(0, Math.log((gap * 0.7 + top) / top));
  out.lat = at.lat; out.lng = at.lng;
  out.distance = Math.exp(lerp(Math.log(from.distance), Math.log(to.distance), smoother(Math.min(1, u * 1.08))) + lift * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 1.5);
  out.pitch = lerp(from.pitch, to.pitch, smoother((u - 0.35) / 0.65));
  out.bearing = lerpAngle(from.bearing, to.bearing, e);
  out.fov = from.fov;
  return out;
}

/** One step of the spring: the pose `c` goes towards `g` by the share `k` of what is left (k = 1 − e^(−dt/τ)) — along the great
 *  circle, the height in log space; with `rise` a long way lifts the camera by its length, so it climbs first and comes down to
 *  the place. Returns the way still to go over the ground before the step, km. */
export function springStep(c: Pose, g: Pose, k: number, rise: boolean): number {
  const from = llToVec(c.lat, c.lng), to = llToVec(g.lat, g.lng), gap = angleBetween(from, to) * EARTH_KM;
  const at = vecToLl(slerp(from, to, k));
  c.lat = at.lat; c.lng = at.lng;
  const aim = rise && gap > 5 ? g.distance + gap * 0.9 : g.distance;
  c.distance = Math.exp(lerp(Math.log(c.distance), Math.log(aim), k));
  c.pitch = lerp(c.pitch, g.pitch, k); c.bearing = lerpAngle(c.bearing, g.bearing, k); c.fov = lerp(c.fov, g.fov, k);
  return gap;
}

/** Where the rise out of a place starts: low over it, tilted as a dive ends, with the heading and the lens of the last picture.
 *  `towards` is the height the camera is going to, km, where it is known: the rise begins well under it, so it is a rise. */
export function lowOver(lat: number, lng: number, like: Pose | null, towards = Infinity): Pose {
  const distance = Math.max(LOWEST_KM, Math.min(RISE_FROM_KM, towards * 0.3));
  return { lat, lng, distance, pitch: 64, bearing: like?.bearing ?? 0, fov: like?.fov ?? 35 };
}

/** How much of its time a dive spends on one frame, in seconds. A frame counts at most a tenth of a second, so that one late frame
 *  (a file parsed, a shader made) never throws the camera forward. A computer that draws every frame later than a quarter of a second
 *  (no graphics card) would then sit through some thirty of them, minutes in all: from the third slow frame in a row the dive goes by
 *  the clock on the wall, a second and a half a frame at the most (D-71: at half a second a 2.8 s dive took eight frames of two seconds,
 *  and the 1:1 scene waiting under it was built that much later). `real` — since the frame before; `slow` — late frames in a row. */
export const SLOW_FRAME = 0.25;
export const SLOW_STEP = 1.5;
export function diveStep(dt: number, real: number, slow: number): number {
  return slow >= 3 ? Math.max(Math.min(0.1, dt), Math.min(SLOW_STEP, real)) : Math.min(0.1, dt);
}
