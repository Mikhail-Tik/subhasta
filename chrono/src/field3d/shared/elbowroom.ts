/* field3d/shared/elbowroom.ts — BOARD L-76: two bodies of troops do not stand on one piece of ground. The records give a unit one point,
   read off a plan to within some hundreds of metres, and often give two units the same one (a corps and a division of it, two
   divisions of one line); its battalions, laid out from that point, came to stand inside another's. Here each battalion, squadron
   or battery is a block of ground with the time it is taken; they take their places one after another, and one whose ground is taken
   goes to the nearest free: aside along its own front, or back behind the others, seldom forward. The unit's point and its minutes are not moved.
   That the troops made room for each other is certain; which of them stood aside, and where, is ours. */

export interface Block { /** its middle */ x: number; z: number; yaw: number; /** half its width along the front, half its depth */ hx: number; hz: number }
/** The block of a body whose place is (x, z), facing `yaw`, that covers x0…x1 along its front and z0…z1 behind it. */
export function blockOf(p: { x: number; z: number; yaw: number }, [x0, x1, z0, z1]: readonly [number, number, number, number]): Block {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  return { x: p.x + c * mx - s * mz, z: p.z + s * mx + c * mz, yaw: p.yaw, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2 };
}
/** Whether two blocks come nearer than `gap` metres. */
export function touch(a: Block, b: Block, gap = 0): boolean {
  const dx = b.x - a.x, dz = b.z - a.z, reach = Math.hypot(a.hx, a.hz) + Math.hypot(b.hx, b.hz) + gap;
  if (dx * dx + dz * dz > reach * reach) return false;
  const ca = Math.cos(a.yaw), sa = Math.sin(a.yaw), cb = Math.cos(b.yaw), sb = Math.sin(b.yaw), c = Math.abs(ca * cb + sa * sb), s = Math.abs(ca * sb - sa * cb);
  return Math.abs(dx * ca + dz * sa) <= a.hx + b.hx * c + b.hz * s + gap && Math.abs(-dx * sa + dz * ca) <= a.hz + b.hx * s + b.hz * c + gap
    && Math.abs(dx * cb + dz * sb) <= b.hx + a.hx * c + a.hz * s + gap && Math.abs(-dx * sb + dz * cb) <= b.hz + a.hx * s + a.hz * c + gap;
}

interface Taken extends Block { from: number; to: number; own: unknown }
const CELL = 260, key = (i: number, j: number): number => i * 100003 + j;
/** The ground taken, and when. */
export class Taking {
  private readonly cells = new Map<number, Taken[]>();
  private cover(b: Block, gap: number, each: (k: number) => boolean | void): boolean {
    const r = Math.hypot(b.hx, b.hz) + gap;
    for (let i = Math.floor((b.x - r) / CELL); i <= Math.floor((b.x + r) / CELL); i++) for (let j = Math.floor((b.z - r) / CELL); j <= Math.floor((b.z + r) / CELL); j++) if (each(key(i, j))) return true;
    return false;
  }
  add(b: Block, from: number, to: number, own: unknown = null): void {
    const t: Taken = { ...b, from, to, own };
    this.cover(b, 0, (k) => { const c = this.cells.get(k); if (c) c.push(t); else this.cells.set(k, [t]); });
  }
  /** the ground of `b` is free from one second to another (what `own` itself takes does not count) */
  free(b: Block, from: number, to: number, gap: number, own: unknown = undefined): boolean {
    return !this.cover(b, gap, (k) => { const c = this.cells.get(k); if (c) for (const t of c) if (t.from < to && t.to > from && t.own !== own && touch(b, t, gap)) return true; return false; });
  }
  /** what is taken near a block at any second of the time */
  near(b: Block, from: number, to: number, own: unknown = undefined): Block[] {
    const out = new Set<Taken>();
    this.cover(b, 0, (k) => { const c = this.cells.get(k); if (c) for (const t of c) if (t.from < to && t.to > from && t.own !== own) out.add(t); });
    return [...out];
  }
}

/* (ours) how far a body may go to be clear of another, and by what steps; a metre back costs a little more than one aside, a metre forward —
   towards the enemy — four times as much */
const ASIDE = 720, BACK = 540, AHEAD = 60, STEP = 12;
const PLACES: readonly (readonly [number, number])[] = (() => {
  const out: [number, number, number][] = [];
  for (let u = -ASIDE; u <= ASIDE; u += STEP) for (let v = -AHEAD; v <= BACK; v += STEP) if (u || v) out.push([u, v, Math.hypot(u, v < 0 ? v * 4 : v * 1.25)]);
  return out.sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0]).map(([u, v]) => [u, v] as const);
})();
/** Clear ground between two bodies side by side, m (ours): a man can pass, and the eye sees two bodies. */
export const CLEAR = 3;
/** The least shift that brings a body to free ground: (0, 0) where it stands on it already; null where none is near. */
export function standAside(taking: Taking, b: Block, from: number, to: number, may: (dx: number, dz: number) => boolean): readonly [number, number] | null {
  if (taking.free(b, from, to, CLEAR)) return [0, 0];
  const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
  for (const [u, v] of PLACES) {
    const dx = c * u - s * v, dz = s * u + c * v;
    if (taking.free({ ...b, x: b.x + dx, z: b.z + dz }, from, to, CLEAR) && may(dx, dz)) return [dx, dz];
  }
  return null;
}
