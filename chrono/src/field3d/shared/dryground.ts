/* field3d/shared/dryground.ts — BOARD L-67: a body of troops stands on dry land. The records give a unit one point, read off a plan to within some tens
   of metres, and its battalions are laid out from it: beside a river some of them came to stand in the water. The whole body is moved then by the least
   that brings it ashore, in its own order and on the bank its point is on. Where no such place is near, each part by itself goes back from the water. */
export interface Placed { x: number; z: number; yaw: number }
/** how wide a part stands (metres from one flank to the other) and how deep */
export interface Extent { front: number; deep: number }

/* (ours) the steps of the search; how far a whole body may be moved before its parts are moved one by one; and how far one of them */
const STEP = 15, WHOLE = 240, ONE = 600, ROUND = 24;
/** Whether a part standing there has water under its feet: along its front and its rear. */
export function wetAt(water: (x: number, z: number) => boolean, p: Placed, e: Extent): boolean {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw), n = Math.max(2, Math.ceil(e.front / 12));
  for (let i = 0; i <= n; i++) for (const back of [0, e.deep]) { const u = (i / n - 0.5) * e.front; if (water(p.x + c * u - s * back, p.z + s * u + c * back)) return true; }
  return false;
}
/** no water on the straight line between two points */
const ashore = (water: (x: number, z: number) => boolean, x0: number, z0: number, x1: number, z1: number): boolean => {
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 8); for (let i = 0; i <= n; i++) if (water(x0 + ((x1 - x0) * i) / Math.max(1, n), z0 + ((z1 - z0) * i) / Math.max(1, n))) return false; return true;
};
/** the least shift from (x, z) that `fits`, ring by ring outwards; of one ring the first round from the north */
function least(far: number, fits: (dx: number, dz: number) => boolean): readonly [number, number] | null {
  for (let r = STEP; r <= far; r += STEP) for (let k = 0; k < ROUND; k++) { const a = (k / ROUND) * Math.PI * 2, dx = Math.sin(a) * r, dz = -Math.cos(a) * r; if (fits(dx, dz)) return [dx, dz]; }
  return null;
}
/** The parts of a unit whose point is (x, z), brought out of the water; the same list where all of them are dry. */
export function onDryGround(water: (x: number, z: number) => boolean, at: { x: number; z: number }, parts: readonly Placed[], size: readonly Extent[]): readonly Placed[] {
  if (!parts.some((p, i) => wetAt(water, p, size[i]!))) return parts;
  const own = !water(at.x, at.z);
  const all = least(WHOLE, (dx, dz) => (!own || ashore(water, at.x, at.z, at.x + dx, at.z + dz)) && parts.every((p, i) => !wetAt(water, { ...p, x: p.x + dx, z: p.z + dz }, size[i]!)));
  if (all) return parts.map((p) => ({ ...p, x: p.x + all[0], z: p.z + all[1] }));
  return parts.map((p, i) => {
    if (!wetAt(water, p, size[i]!)) return p;
    const dry = (dx: number, dz: number): boolean => !wetAt(water, { ...p, x: p.x + dx, z: p.z + dz }, size[i]!);
    const one = (own ? least(ONE, (dx, dz) => dry(dx, dz) && ashore(water, at.x, at.z, p.x + dx, p.z + dz)) : null) ?? least(ONE, dry);
    return one ? { ...p, x: p.x + one[0], z: p.z + one[1] } : p;
  });
}
