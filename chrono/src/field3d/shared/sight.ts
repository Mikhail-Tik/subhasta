/* field3d/shared/sight.ts — the view of a place as a few plain numbers: what a stop of a lesson records and comes back to
   (lane U, chrono/LESSONS.md), what a bookmark could carry. The place's engine reads its view as a sight and goes to a sight by
   the curve every commanded view takes — never a jump (CLAUDE.md §3).

   A ground (a field, a town) is seen either from over it — an orbit about a point of the land — or from a man's place on it;
   the globe in free flight is seen from a pose over a point of the Earth (core/frame.ts Pose). The numbers are rounded to what
   the eye can tell apart, so a sight written into an address and read back is the same picture. Pure: tests/sight.test.ts. */

/** A ground seen from over it: the point of the land the camera looks at (metres east and south of the ground's centre), how far
 *  from it, how steeply down (degrees), from which side (the bearing the camera looks along, degrees from north clockwise). */
export interface OrbitSight { mode: 'orbit'; x: number; z: number; dist: number; pitch: number; bearing: number; lens: number }
/** A ground seen from a man's place: where the eye stands, which way it looks, how far up or down (degrees), how high over the
 *  land the eye is (1.7 m on foot), and the lens (degrees). */
export interface WalkSight { mode: 'walk'; x: number; z: number; bearing: number; tilt: number; eye: number; lens: number }
export type GroundSight = OrbitSight | WalkSight;

/** The rig a ground's view keeps (field3d/view.ts): both of its hands at once, and which has the camera. */
export interface GroundRig { mode: 'orbit' | 'walk'; tx: number; tz: number; dist: number; pitch: number; bearing: number; wx: number; wz: number; wb: number; wt: number; eye: number }

const round = (v: number, step: number): number => Math.round(v / step) * step;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
const turn = (deg: number): number => round((((Number.isFinite(deg) ? deg : 0) % 360) + 360) % 360, 0.1) % 360;
const fix = (v: number, digits: number): number => Number(v.toFixed(digits));

/** The view a rig holds, as a sight: metres to a tenth, degrees to a tenth. */
export function sightOf(rig: GroundRig, lens: number): GroundSight {
  const l = fix(clamp(lens, 8, 90), 1);
  return rig.mode === 'walk'
    ? { mode: 'walk', x: fix(rig.wx, 1), z: fix(rig.wz, 1), bearing: fix(turn(rig.wb), 1), tilt: fix(clamp(rig.wt, -85, 85), 1), eye: fix(clamp(rig.eye, 0.5, 400), 1), lens: l }
    : { mode: 'orbit', x: fix(rig.tx, 1), z: fix(rig.tz, 1), dist: fix(clamp(rig.dist, 5, 60000), 1), pitch: fix(clamp(rig.pitch, 1, 89.9), 1), bearing: fix(turn(rig.bearing), 1), lens: l };
}

/** A sight read from outside (an address, a lesson's file): its numbers made safe — no view under the land, no lens the engine
 *  cannot take, no number that is not one. Null when it is not a sight at all. */
export function readSight(v: unknown): GroundSight | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as Record<string, unknown>, n = (k: string): number => (typeof s[k] === 'number' ? (s[k] as number) : Number.NaN);
  if (!Number.isFinite(n('x')) || !Number.isFinite(n('z'))) return null;
  const lens = Number.isFinite(n('lens')) ? n('lens') : 45;
  if (s.mode === 'walk') return sightOf({ mode: 'walk', tx: 0, tz: 0, dist: 0, pitch: 0, bearing: 0, wx: n('x'), wz: n('z'), wb: n('bearing'), wt: Number.isFinite(n('tilt')) ? n('tilt') : -1.5, eye: Number.isFinite(n('eye')) ? n('eye') : 1.7 }, lens);
  if (s.mode === 'orbit') return sightOf({ mode: 'orbit', tx: n('x'), tz: n('z'), dist: Number.isFinite(n('dist')) ? n('dist') : 600, pitch: Number.isFinite(n('pitch')) ? n('pitch') : 30, bearing: n('bearing'), wx: 0, wz: 0, wb: 0, wt: 0, eye: 1.7 }, lens);
  return null;
}

/** A sight as a short string for an address or a file, and back: «o,x,z,dist,pitch,bearing,lens» or «w,x,z,bearing,tilt,eye,lens». */
export function sightCode(s: GroundSight): string {
  return (s.mode === 'orbit' ? ['o', s.x, s.z, s.dist, s.pitch, s.bearing, s.lens] : ['w', s.x, s.z, s.bearing, s.tilt, s.eye, s.lens]).join(',');
}
export function sightFrom(code: string): GroundSight | null {
  const [kind, ...rest] = code.split(','), v = rest.map(Number);
  if (v.length !== 6 || v.some((x) => !Number.isFinite(x))) return null;
  if (kind === 'o') return readSight({ mode: 'orbit', x: v[0], z: v[1], dist: v[2], pitch: v[3], bearing: v[4], lens: v[5] });
  if (kind === 'w') return readSight({ mode: 'walk', x: v[0], z: v[1], bearing: v[2], tilt: v[3], eye: v[4], lens: v[5] });
  return null;
}
