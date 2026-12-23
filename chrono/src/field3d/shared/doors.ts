/* field3d/shared/doors.ts — the doors of a ground: the 1:1 scenes of the time machine that stand inside a field or a town at
   1:1, each marked on its own place. A touch on a door goes into the scene without a way back through the list of places
   (main.ts: the haze closes over the ground and the scene comes out of it, field3d/room/arrival.ts).

   Pure functions, no renderer and no DOM (tests/doors.test.ts): which stops of the switcher are doors of a ground, where a door
   stands in the picture, how far it is. The page draws the marks with the globe's own mark of «a place with something to see»
   and moves them every frame by the ground's camera (`FieldView.projection`), as it does the marks of the streets. */

import type { GroundRoute } from '../../data/eras';

/** A door on a ground: a 1:1 scene and where it stands, in the ground's own metres (x east, z south). */
export interface Door { id: string; title: string; x: number; z: number }

/** What a ground gives to find its doors: metres from a latitude and a longitude, and the square it covers [x0, z0, x1, z1]. */
export interface Land { toLocal(lat: number, lng: number): { x: number; z: number }; bounds: readonly [number, number, number, number] }

/** The scenes that stand on this ground in the ground's own year, each a door on its place. A scene of another year standing on
 *  the same ground is not a door: a step through it would change the time, and that is the switcher's to offer. `margin` keeps a
 *  door off the very edge of the square, where the ground ends under one's feet. */
export function doorsOf(routes: readonly GroundRoute[], land: Land, year: number, margin = 60): Door[] {
  const [x0, z0, x1, z1] = land.bounds, out: Door[] = [];
  for (const r of routes) {
    if (r.engine !== 'room' || !r.at || r.year !== year) continue;
    const { x, z } = land.toLocal(r.at[0], r.at[1]);
    if (x < x0 + margin || x > x1 - margin || z < z0 + margin || z > z1 - margin) continue;
    out.push({ id: r.id, title: r.title, x, z });
  }
  return out;
}

/** A point of the ground in the camera's clip space: `view` is the camera's world matrix inverted and `projection` its
 *  projection, each as three.js keeps a matrix (sixteen numbers, column by column). A point behind the eye comes back with z = 2:
 *  not in the picture. */
export function clipOf(p: { x: number; y: number; z: number }, view: ArrayLike<number>, projection: ArrayLike<number>): { x: number; y: number; z: number } {
  const v = view as number[], q = projection as number[];
  const ex = v[0]! * p.x + v[4]! * p.y + v[8]! * p.z + v[12]!, ey = v[1]! * p.x + v[5]! * p.y + v[9]! * p.z + v[13]!;
  const ez = v[2]! * p.x + v[6]! * p.y + v[10]! * p.z + v[14]!, ew = v[3]! * p.x + v[7]! * p.y + v[11]! * p.z + v[15]!;
  const cw = q[3]! * ex + q[7]! * ey + q[11]! * ez + q[15]! * ew;
  if (!(cw > 1e-6)) return { x: 0, y: 0, z: 2 };
  return { x: (q[0]! * ex + q[4]! * ey + q[8]! * ez + q[12]! * ew) / cw, y: (q[1]! * ex + q[5]! * ey + q[9]! * ez + q[13]! * ew) / cw,
    z: (q[2]! * ex + q[6]! * ey + q[10]! * ez + q[14]! * ew) / cw };
}

/** The part of the picture a mark may stand in, pixels from each edge: the strips of the page lie over the rest. */
export interface Keep { top: number; right: number; bottom: number; left: number }

/** Where a door stands in the picture: its point in the camera's clip space (x, y in −1…1, z beyond 1 or before −1 when it is
 *  behind the eye or past the far plane) on a picture `w` by `h` pixels. Null when it is not in the part of the picture a mark
 *  may stand in. */
export function doorAt(clip: { x: number; y: number; z: number }, w: number, h: number, keep: Keep): { x: number; y: number } | null {
  if (!(Math.abs(clip.z) <= 1) || !Number.isFinite(clip.x) || !Number.isFinite(clip.y)) return null;
  const x = (clip.x + 1) * w / 2, y = (1 - clip.y) * h / 2;
  if (x < keep.left || x > w - keep.right || y < keep.top || y > h - keep.bottom) return null;
  return { x: Math.round(x), y: Math.round(y) };
}

/** How far a door is, as a signpost says it: metres to the nearest ten under a kilometre, kilometres with one decimal over it
 *  (a comma, a thin no-break space before the unit); nothing when one stands at it. */
export function doorDistance(metres: number): string {
  if (!(metres >= 30)) return '';
  if (metres < 995) return `${Math.round(metres / 10) * 10}\u00a0м`;
  /* a day's ride and more is told in whole kilometres */
  if (metres >= 9950) return `${Math.round(metres / 1000)}\u00a0км`;
  return `${(Math.round(metres / 100) / 10).toFixed(1).replace('.', ',')}\u00a0км`;
}

/* ───────── the neighbours of a 1:1 scene: where one can go on from it ─────────
   A door leads from a town's ground into a scene; the way back, and the way on to the next scene, are the scene's neighbours:
   the places of its own year that lie near it — the ground of the town it stands in, the scenes a walk or a ride away — each in
   its true direction and at its distance. The scene shows them on its horizon under the open sky (field3d/room/index.ts) and
   lists them in «В это же время». */

/** A neighbour of a scene: a ground (a town, a battlefield) or another scene, how far it is and which way: `bearing` in degrees
 *  from north clockwise. */
export interface Neighbour { id: string; title: string; kind: 'ground' | 'scene'; km: number; bearing: number; /** not near by: the way on from a scene that stands alone */ far?: true }

const RAD = Math.PI / 180;
/** The way from one point of the Earth to another: kilometres along the great circle and the bearing it starts on. */
export function wayTo(from: readonly [number, number], to: readonly [number, number]): { km: number; bearing: number } {
  const a = from[0] * RAD, b = to[0] * RAD, dl = (to[1] - from[1]) * RAD;
  const h = Math.sin((b - a) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(dl / 2) ** 2;
  const bearing = Math.atan2(Math.sin(dl) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(dl)) / RAD;
  return { km: 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(h))), bearing: (bearing + 360) % 360 };
}

/** The places one can go on to from a scene: the stops of the switcher of the scene's own year that stand within `reach`
 *  kilometres of it, the nearest first, `most` at the most. `placeOf` says where a stop stands (a scene's own point, a ground's
 *  centre). A stop of another year is no neighbour (the way there is through time: the switcher's), nor is the scene itself.
 *  A scene that stands alone — none of its year within `reach` (the carriage at Pskov, the camp at Tarutino) — is still given
 *  the way on: the `onward` nearest stops of its year at whatever distance, marked `far`. */
export function neighboursOf(route: GroundRoute, routes: readonly GroundRoute[], placeOf: (r: GroundRoute) => readonly [number, number] | undefined,
  reach = 30, most = 5, onward = 2): Neighbour[] {
  const here = placeOf(route);
  if (!here) return [];
  const out: Neighbour[] = [];
  for (const r of routes) {
    if (r.id === route.id || r.year !== route.year) continue;
    const there = placeOf(r);
    if (!there) continue;
    const { km, bearing } = wayTo(here, there);
    out.push({ id: r.id, title: r.title, kind: r.engine === 'room' ? 'scene' : 'ground', km, bearing });
  }
  out.sort((a, b) => a.km - b.km);
  const near = out.filter((n) => n.km <= reach);
  return near.length ? near.slice(0, most) : out.slice(0, onward).map((n) => ({ ...n, far: true as const }));
}

const WINDS = ['к северу', 'к северо-востоку', 'к востоку', 'к юго-востоку', 'к югу', 'к юго-западу', 'к западу', 'к северо-западу'] as const;
/** Which way a neighbour lies, in words: one of eight winds. */
export const windOf = (bearing: number): string => WINDS[Math.round((((bearing % 360) + 360) % 360) / 45) % 8]!;

/** A neighbour as a line of a list: «Поклонная гора · 1,0 км к юго-западу». */
export const neighbourLine = (n: Neighbour): string => `${n.title} · ${doorDistance(n.km * 1000) || 'рядом'} ${windOf(n.bearing)}`;
