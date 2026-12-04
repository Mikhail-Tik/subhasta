/* field3d/plan1812.ts — a plan of the time, laid on the ground: what tools/plans_1812.py read off the sheet and tied to the
   relief (the woods it draws, its roads, its villages), in the ground's own grid and frame.

   The file names its plan, the tie and the tie's error; the page says them beside what it draws from it. Where the plan's map
   does not reach (its frame, less the cartouche and the flap), the land stays the reconstruction of field3d/cover.ts. */
import type { Ground } from './ground';

export interface PlanMeta {
  plan: string; title: string; author: string; year: number; in: string;
  scan: { item: string; read_url: string };
  tie: { method: string; scaleMetresPerPx: number; turnDeg: number; pairs: number; rmsMetres: number; checkMetres: number };
  woodShare: number; coveredShare: number; evidence: string; certainty: string;
}
export interface PlanLayer {
  meta: PlanMeta;
  /** 1 where the plan's map covers the grid point */
  covered: Uint8Array;
  /** the share of the point's cell the plan draws as wood, 0..1 */
  wood: Float32Array;
  roads: { id: string; name: string; pts: { x: number; z: number }[] }[];
  villages: { id: string; name: string; x: number; z: number; church: boolean }[];
}

const bytes = (b64: string): Uint8Array => { const s = atob(b64), out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; };
const inside = (x: number, z: number, poly: { x: number; z: number }[]): boolean => {
  let on = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if ((a.z > z) !== (b.z > z) && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) on = !on;
  }
  return on;
};

export function readPlan(raw: unknown, g: Ground): PlanLayer | null {
  const r = raw as Record<string, unknown> | null;
  if (!r || typeof r.woodIndex !== 'string' || !Array.isArray(r.frame)) return null;
  const grid = r.grid as { cols: number; rows: number };
  if (grid.cols !== g.cols || grid.rows !== g.rows) return null;
  const L = (p: number[]): { x: number; z: number } => g.toLocal(p[0]!, p[1]!);
  const frame = (r.frame as number[][]).map(L), holes = (r.holes as number[][][]).map((h) => h.map(L));
  const n = g.cols * g.rows, covered = new Uint8Array(n), wood = new Float32Array(n);
  for (let j = 0; j < g.rows; j++) for (let i = 0; i < g.cols; i++) {
    const x = g.x0 + i * g.dx, z = g.z0 + j * g.dz;
    if (inside(x, z, frame) && !holes.some((h) => inside(x, z, h))) covered[j * g.cols + i] = 1;
  }
  const ib = bytes(r.woodIndex as string), vb = bytes(r.woodShareOfCell as string);
  const idx = new DataView(ib.buffer);
  for (let k = 0; k < vb.length; k++) { const i = idx.getUint32(k * 4, true); if (i < n) wood[i] = vb[k]! / 255; }
  return {
    meta: r as unknown as PlanMeta, covered, wood,
    roads: (r.roads as { id: string; name: string; line: number[][] }[]).map((x) => ({ id: x.id, name: x.name, pts: x.line.map(L) })),
    villages: (r.villages as { id: string; name: string; at: number[]; church: boolean }[]).map((v) => ({ id: v.id, name: v.name, church: v.church, ...L(v.at) })),
  };
}
