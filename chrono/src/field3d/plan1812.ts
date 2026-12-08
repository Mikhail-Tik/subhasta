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
  /** what the radar's cover on this ground is today: a city's roofs are not drawn as shrub or wood inside the plan's frame */
  todayCover?: 'city';
  /** the card's words on this plan, when the file brings its own (a ground other than Borodino) */
  note?: string;
}
/** stone walls and towers the file lays on the ground (a fortress, a kremlin): the wall's trace, its drawn height and thickness;
    a tower's place, shape and height. The file says with each where it comes from and what is reconstruction. */
export interface Masonry {
  walls: { id: string; name: string; pts: { x: number; z: number }[]; height: number; thickness: number }[];
  towers: { name: string; x: number; z: number; shape: 'round' | 'square'; height: number; gate: boolean; /** a tent roof on a narrower upper tier, metres (the 17th-century tops of the Kremlin's towers) */ tent?: number }[];
  /** what stood inside and beside the walls: each a simple, rounded shape of its kind at its place, turned by `yaw` (radians from
      north), `w` across and `l` along, `h` to the eaves; `poly` — a footprint from the plan instead of a rectangle */
  buildings: Building[];
}
export interface Building {
  kind: 'cathedral' | 'belltower' | 'hall' | 'tentchurch' | 'rows' | 'bridge' | 'rotunda';
  name: string; x: number; z: number; yaw: number; w: number; l: number; h: number;
  poly?: { x: number; z: number }[];
  /** a bridge's other end */
  to?: { x: number; z: number };
}
/** a seat of fire from the cartridge's fire records: where (as closely as the record says), how wide, from and to (the battle's
    minutes), how strong, and where the wind carries its smoke (metres a second east and south) */
export interface BlazeSeat { x: number; z: number; r: number; from: number; to: number; strength: number; drift: [number, number] }
/** the woods of the French survey of 1812 as the 2023 study maps them (tools/survey_1812.py), on the same grid */
export interface SurveyLayer {
  meta: { plan: string; title: string; author: string; year: number; in: string; read_url: string; tie: { method: string; pairs: number; rmsMetres: number } };
  covered: Uint8Array;
  wood: Float32Array;
}
export interface PlanLayer {
  meta: PlanMeta;
  /** the second document of the same ground, when the file carries it */
  survey: SurveyLayer | null;
  /** 1 where the plan's map covers the grid point */
  covered: Uint8Array;
  /** the share of the point's cell the plan draws as wood, 0..1 */
  wood: Float32Array;
  roads: { id: string; name: string; pts: { x: number; z: number }[] }[];
  villages: { id: string; name: string; x: number; z: number; church: boolean; houses?: number; stone?: number; town?: boolean }[];
  masonry: Masonry | null;
  blazes: BlazeSeat[];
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
  const cells = (iB64: string, vB64: string, into: Float32Array): void => {
    const ib = bytes(iB64), vb = bytes(vB64), idx = new DataView(ib.buffer);
    for (let k = 0; k < vb.length; k++) { const i = idx.getUint32(k * 4, true); if (i < n) into[i] = vb[k]! / 255; }
  };
  cells(r.woodIndex as string, r.woodShareOfCell as string, wood);
  let survey: SurveyLayer | null = null;
  const sv = r.survey as Record<string, unknown> | undefined;
  if (sv && typeof sv.woodIndex === 'string' && Array.isArray(sv.frame)) {
    const sf = (sv.frame as number[][]).map(L), sc = new Uint8Array(n), sw = new Float32Array(n);
    for (let j = 0; j < g.rows; j++) for (let i = 0; i < g.cols; i++) if (inside(g.x0 + i * g.dx, g.z0 + j * g.dz, sf)) sc[j * g.cols + i] = 1;
    cells(sv.woodIndex as string, sv.woodShareOfCell as string, sw);
    survey = { meta: sv as unknown as SurveyLayer['meta'], covered: sc, wood: sw };
  }
  return {
    meta: r as unknown as PlanMeta, survey, covered, wood,
    roads: (r.roads as { id: string; name: string; line: number[][] }[]).map((x) => ({ id: x.id, name: x.name, pts: x.line.map(L) })),
    villages: (r.villages as { id: string; name: string; at: number[]; church: boolean; houses?: number; stone?: number; town?: boolean }[]).map((v) => ({ id: v.id, name: v.name, church: v.church, houses: v.houses, stone: v.stone, town: v.town, ...L(v.at) })),
    masonry: readMasonry(r.masonry, L),
    blazes: ((r.blazes as { at: number[]; r: number; from: number; to: number; strength: number; drift?: [number, number] }[] | undefined) ?? []).map((b) => ({ ...L(b.at), r: b.r, from: b.from, to: b.to, strength: b.strength, drift: b.drift ?? [0, 0] })),
  };
}

function readMasonry(raw: unknown, L: (p: number[]) => { x: number; z: number }): Masonry | null {
  type RawB = { kind: Building['kind']; name: string; at: number[]; yaw?: number; w?: number; l?: number; h?: number; poly?: number[][]; to?: number[] };
  const m = raw as { walls?: { id: string; name: string; line: number[][]; height: number; thickness: number }[]; towers?: { name: string; at: number[]; shape: string; height: number; gate?: boolean; tent?: number }[]; buildings?: RawB[] } | undefined;
  if (!m || !Array.isArray(m.walls)) return null;
  return {
    walls: m.walls.map((w) => ({ id: w.id, name: w.name, pts: w.line.map(L), height: w.height, thickness: w.thickness })),
    towers: (m.towers ?? []).map((t) => ({ name: t.name, ...L(t.at), shape: t.shape === 'round' ? 'round' : 'square', height: t.height, gate: !!t.gate, tent: t.tent })),
    buildings: (m.buildings ?? []).map((b) => ({ kind: b.kind, name: b.name, ...L(b.at), yaw: ((b.yaw ?? 0) * Math.PI) / 180, w: b.w ?? 20, l: b.l ?? 30, h: b.h ?? 12, poly: b.poly?.map(L), to: b.to ? L(b.to) : undefined })),
  };
}
