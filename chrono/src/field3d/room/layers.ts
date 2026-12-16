/* field3d/room/layers.ts — surfaces that a scene lays one on another at one height (a parquet on the flagstones, a sill on the wall
   below the window, a cloth on a cloth) would share a plane and flicker as the eye moves (z-fighting). The smaller of two overlapping
   coplanar tops is raised by a few millimetres, one step a layer: no step an eye can see at 1:1, enough for the depth buffer from a
   pace and from flight F. The scene's data are not changed; the engine lays the floors apart. */
import type { FabricPart } from '../../types/sandbox';

/** the lift of one layer, metres */
export const LAYER = 0.004;

interface Top { i: number; y: number; x0: number; x1: number; z0: number; z1: number; area: number }

/** the top of a box turned by a right angle (other turns are left as they are) */
function topOf(p: FabricPart, i: number): Top | null {
  if (p.kind !== 'box') return null;
  const t = ((p.turn ?? 0) * Math.PI) / 180, c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t));
  if (Math.min(c, s) > 1e-6) return null;
  const [w, h, d] = p.size, hx = (c > s ? w : d) / 2, hz = (c > s ? d : w) / 2;
  return { i, y: p.at[1] + h, x0: p.at[0] - hx, x1: p.at[0] + hx, z0: p.at[2] - hz, z1: p.at[2] + hz, area: w * d };
}

const overlap = (a: Top, b: Top): boolean =>
  Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.01 && Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0) > 0.01;

/** The parts with every coplanar overlap laid apart: the larger top stays, the smaller rises a layer above the ones it lies on. */
export function separateTops(parts: readonly FabricPart[]): FabricPart[] {
  const tops = parts.map(topOf).filter((t): t is Top => !!t)
    /* larger first: a floor before the rug on it; the order of the file breaks ties, so the result is the same on every run */
    .sort((a, b) => b.area - a.area || a.i - b.i);
  const lift = new Map<number, number>();
  const placed: Top[] = [];
  for (const t of tops) {
    let k = 0;
    for (const p of placed) if (Math.abs(p.y - t.y) < 0.002 && overlap(p, t)) k = Math.max(k, (lift.get(p.i) ?? 0) + 1);
    if (k) lift.set(t.i, k);
    placed.push(t);
  }
  if (!lift.size) return parts.slice();
  return parts.map((p, i) => {
    const k = lift.get(i);
    return k ? { ...p, size: [p.size[0], p.size[1] + k * LAYER, p.size[2]] as [number, number, number] } : p;
  });
}
