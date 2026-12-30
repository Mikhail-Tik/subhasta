/* field3d/plan1812.ts — a plan of the time, laid on the ground: what tools/plans_1812.py read off the sheet and tied to the
   relief (the woods it draws, its roads, its villages), in the ground's own grid and frame.

   The file names its plan, the tie and the tie's error; the page says them beside what it draws from it. Where the plan's map
   does not reach (its frame, less the cartouche and the flap), the land stays the reconstruction of field3d/cover.ts. */
import type { FloatBridge } from './shared/floatbridge';
import type { Ford } from './shared/ford';
import type { Exodus } from './shared/wounded';
import type { Evidence } from '../types/chronoglobe';
import { cityVisits } from './cityVisit';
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
  walls: { id: string; name: string; pts: { x: number; z: number }[]; height: number; thickness: number; /** L-117: the units whose men stood behind its teeth, by the file's source */ guard?: string[] }[];
  towers: { name: string; x: number; z: number; shape: 'round' | 'square'; height: number; gate: boolean; /** a tent roof on a narrower upper tier, metres (the 17th-century tops of the Kremlin's towers) */ tent?: number; evidence?: Evidence; placed?: string; sources?: string[] }[];
  /** what stood inside and beside the walls: each a simple, rounded shape of its kind at its place, turned by `yaw` (radians from
      north), `w` across and `l` along, `h` to the eaves; `poly` — a footprint from the plan instead of a rectangle */
  buildings: Building[];
  /** a castle of round towers and curtains to their height round open courts, in a dry moat inside an outer wall, a bastion
      beside it (the Bastille): its pieces in the ground's frame */
  castles?: Castle[];
  /** L-119: bridges of boats, there from a minute of the battle to a minute of it (field3d/shared/floatbridge.ts) */
  floats?: FloatBridge[];
  /** L-123: fords, a man goes in to `depth` metres (field3d/shared/ford.ts) */
  fords?: Ford[];
  /** L-122: the wounded who go from a gate through the town and over its bridge (field3d/shared/wounded.ts) */
  exodus?: Exodus;
}
export interface Castle {
  id: string; name: string;
  towers: { name: string; n: number; x: number; z: number; r: number }[];
  /** the curtains' outline (through the towers' middles), the courts open to the sky inside it */
  body: { x: number; z: number }[]; courts: { x: number; z: number }[][];
  /** the towers' and curtains' height over the street, the moat's depth under it, the outer wall's height over the street */
  height: number; moatDepth: number; outerWall: number;
  moat: { x: number; z: number }[]; bastion: { x: number; z: number }[]; garden: { x: number; z: number };
  bridges: { a: { x: number; z: number }; b: { x: number; z: number }; width: number; up: boolean }[];
  evidence?: Evidence; placed?: string; sources?: string[]; note?: string;
}
export interface Building {
  /** 'spire' — a tower under a gilt needle; 'domed' — a classical church under one dome (Petersburg) */
  kind: 'cathedral' | 'belltower' | 'hall' | 'tentchurch' | 'rows' | 'bridge' | 'rotunda' | 'spire' | 'domed' | 'gothic' | 'column';
  name: string; x: number; z: number; yaw: number; w: number; l: number; h: number;
  poly?: { x: number; z: number }[];
  /** a bridge's other end */
  to?: { x: number; z: number };
  /** a small bridge of logs on piles, the engine's own at a road's crossing: whole, or one part of it — what is left when it is
      taken up (the piles, the ways up at either bank), or what is taken (the deck, its beams and rails) */
  logs?: 'whole' | 'left' | 'taken';
  /** what the file says of it, for its card: the evidence label, where it stands and why, its sources (edition, page) */
  evidence?: Evidence; placed?: string; sources?: string[]; note?: string;
  /** what happened there that the card tells (its sources among `sources`) */
  story?: string;
  /** what it is, where the kind's own word would mislead (a yard of works, a heap of stone) */
  what?: string;
  /** trading rows with an arcade on the ground floor */
  arcade?: boolean;
}
/** A citation the city's cards show: the edition and page, its V/S/U flag, the words it says. */
export interface Cite { cite: string; flag: string; says: string }
/** The town one walks in (field3d/city.ts): the plan's quarters with the edges that face a street, the trading rows, the paving's
    raster, the named streets and squares with their sources, and where the archive's photographs were taken from. */
export interface CityLayer {
  blocks: { p: { x: number; z: number }[]; f: string; kg: boolean }[];
  rows: { p: { x: number; z: number }[] }[];
  paving: { file: string; rect: [number, number, number, number]; note: string } | null;
  streets: { id: string; name: string; line: { x: number; z: number }[]; width: number; named: string; label: string; in1812: Cite[]; after: Cite[] }[];
  squares: { id: string; name: string; poly?: { x: number; z: number }[]; at?: { x: number; z: number }; kremlin?: { x: number; z: number }[]; placed: string; evidence: Evidence; sources: Cite[]; note: string }[];
  views: CityView[];
  editions: Record<string, string>;
  blocksNote: string; planDate: string;
  /** the share of stone houses outside and inside the old walls (a scheme: no source gives it) */
  stone?: [number, number];
  /** streets read as lines where the plan is too small to read its quarters whole: houses stand on both sides */
  lanes?: { x: number; z: number }[][];
  /** L-69: the road of the columns through the town, between our own houses, and the room on either side of it, m (a reconstruction:
   *  data/research/v97) */
  march?: { x: number; z: number; half: number }[][];
  /** the town's wall, when houses along the lanes must stay inside it */
  town?: { x: number; z: number }[];
  /** how the cards name the plan the quarters come from */
  planName?: string;
  /** the look of the houses: 'paris' — stone houses wall to wall, two to five storeys under slate and tile, stone walls between yards;
      else the Russian town of the album (stone, wood, manors) */
  style?: 'paris';
  /** the day the ground is shown (`readPlan`'s `on`): what the town had by then that the file does not draw (city.ts, the quays) */
  on?: string;
  /** the middle of the town drawn whole (else the paving's middle), and how far round it its houses are drawn whole (metres;
      1 150 when the file does not say) */
  heart?: { x: number; z: number };
  nearRadius?: number;
}
/** Where an archive sheet was taken from: the point, the point it looks at, the eye's height, and how that was found. */
export interface CityView { sheet: string; from: { x: number; z: number }; look: { x: number; z: number }; eye: number; placed: string }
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
  /** the town one walks in, when the file brings it */
  city: CityLayer | null;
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

/** `on` (an ISO day): what the file says stood only for a while (`since`, `until`) is kept only if it stood that day. */
export function readPlan(raw: unknown, g: Ground, on?: string): PlanLayer | null {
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
  const plan: PlanLayer = {
    meta: r as unknown as PlanMeta, survey, covered, wood,
    roads: (r.roads as { id: string; name: string; line: number[][] }[]).map((x) => ({ id: x.id, name: x.name, pts: x.line.map(L) })),
    villages: (r.villages as { id: string; name: string; at: number[]; church: boolean; houses?: number; stone?: number; town?: boolean }[]).map((v) => ({ id: v.id, name: v.name, church: v.church, houses: v.houses, stone: v.stone, town: v.town, ...L(v.at) })),
    masonry: readMasonry(r.masonry, L, on),
    city: readCity(r.city, L, on),
    blazes: ((r.blazes as { at: number[]; r: number; from: number; to: number; strength: number; drift?: [number, number] }[] | undefined) ?? []).map((b) => ({ ...L(b.at), r: b.r, from: b.from, to: b.to, strength: b.strength, drift: b.drift ?? [0, 0] })),
  };
  cityVisits.get(g.m)?.prepare(plan);
  return plan;
}

export function readMasonry(raw: unknown, L: (p: number[]) => { x: number; z: number }, on?: string): Masonry | null {
  type Said = { evidence?: Evidence; placed?: string; sources?: string[]; since?: string; until?: string };
  const stood = (q: Said): boolean => !on || ((!q.since || q.since <= on) && (!q.until || q.until >= on));
  type RawB = Said & { kind: Building['kind']; name: string; at: number[]; yaw?: number; w?: number; l?: number; h?: number; poly?: number[][]; to?: number[]; note?: string; story?: string; what?: string; arcade?: boolean };
  type RawC = Said & { id: string; name: string; towers: { name: string; n: number; at: number[]; r: number }[]; body: number[][]; courts: number[][][]; height: number; moatDepth: number; outerWall: number;
    moat: number[][]; bastion: number[][]; garden: number[]; bridges: { a: number[]; b: number[]; width: number; up: boolean }[]; note?: string };
  const m = raw as { walls?: (Said & { id: string; name: string; line: number[][]; height: number; thickness: number; guard?: { units: string[] } })[]; towers?: (Said & { name: string; at: number[]; shape: string; height: number; gate?: boolean; tent?: number })[]; buildings?: RawB[]; castles?: RawC[]; floats?: { name: string; at: number[]; to: number[]; w: number; from: number; until: number }[]; fords?: { name: string; at: number[]; to: number[]; w: number; depth: number }[]; exodus?: Exodus } | undefined;
  if (!m || !Array.isArray(m.walls)) return null;
  return {
    walls: m.walls.filter(stood).map((w) => ({ id: w.id, name: w.name, pts: w.line.map(L), height: w.height, thickness: w.thickness, ...(w.guard ? { guard: w.guard.units } : {}) })),
    towers: (m.towers ?? []).filter(stood).map((t) => ({ name: t.name, ...L(t.at), shape: t.shape === 'round' ? 'round' : 'square', height: t.height, gate: !!t.gate, tent: t.tent, evidence: t.evidence, placed: t.placed, sources: t.sources })),
    buildings: (m.buildings ?? []).filter(stood).map((b) => ({ kind: b.kind, name: b.name, ...L(b.at), yaw: ((b.yaw ?? 0) * Math.PI) / 180, w: b.w ?? 20, l: b.l ?? 30, h: b.h ?? 12, poly: b.poly?.map(L), to: b.to ? L(b.to) : undefined, evidence: b.evidence, placed: b.placed, sources: b.sources, note: b.note, ...(b.story ? { story: b.story } : {}), ...(b.what ? { what: b.what } : {}), arcade: !!b.arcade })),
    castles: (m.castles ?? []).filter(stood).map((c) => ({ id: c.id, name: c.name, towers: c.towers.map((t) => ({ name: t.name, n: t.n, r: t.r, ...L(t.at) })), body: c.body.map(L), courts: c.courts.map((q) => q.map(L)),
      height: c.height, moatDepth: c.moatDepth, outerWall: c.outerWall, moat: c.moat.map(L), bastion: c.bastion.map(L), garden: L(c.garden),
      bridges: c.bridges.map((b) => ({ a: L(b.a), b: L(b.b), width: b.width, up: b.up })), evidence: c.evidence, placed: c.placed, sources: c.sources, note: c.note })),
    ...(m.floats?.length ? { floats: m.floats.map((b) => ({ name: b.name, ...L(b.at), to: L(b.to), w: b.w, from: b.from, until: b.until })) } : {}),
    ...(m.fords?.length ? { fords: m.fords.map((b) => ({ name: b.name, ...L(b.at), to: L(b.to), w: b.w, depth: b.depth })) } : {}),
    ...(m.exodus ? { exodus: m.exodus } : {}),
  };
}

function readCity(raw: unknown, L: (p: number[]) => { x: number; z: number }, on?: string): CityLayer | null {
  type RawSq = { id: string; name: string; poly?: number[][]; at?: number[]; kremlin?: number[][]; placed: string; evidence: Evidence; sources: Cite[]; note?: string };
  const c = raw as {
    blocks?: { p: number[][]; f: string; kg?: number }[]; rows?: { p: number[][] }[]; paving?: { file: string; rect: number[]; note: string };
    streets?: { id: string; name: string; line: number[][]; width: number; named: string; label?: string; in1812?: Cite[]; after?: Cite[] }[];
    squares?: RawSq[]; views?: { sheet: string; from: number[]; look: number[]; eye: number; placed: string }[];
    editions?: Record<string, string>; blocksNote?: string; planDate?: string; stone?: [number, number];
    lanes?: number[][][]; march?: number[][][]; town?: number[][]; planName?: string; style?: string; heart?: number[]; nearRadius?: number;
  } | undefined;
  if (!c || !Array.isArray(c.blocks)) return null;
  const r = c.paving?.rect;
  return {
    blocks: c.blocks.map((b) => ({ p: b.p.map(L), f: b.f, kg: !!b.kg })),
    rows: (c.rows ?? []).map((x) => ({ p: x.p.map(L) })),
    paving: c.paving && r && r.length === 4 ? { file: c.paving.file, rect: [r[0]!, r[1]!, r[2]!, r[3]!], note: c.paving.note } : null,
    streets: (c.streets ?? []).map((t) => ({ id: t.id, name: t.name, line: t.line.map(L), width: t.width, named: t.named, label: t.label ?? '', in1812: t.in1812 ?? [], after: t.after ?? [] })),
    squares: (c.squares ?? []).map((q) => ({ id: q.id, name: q.name, poly: q.poly?.map(L), at: q.at ? L(q.at) : undefined, kremlin: q.kremlin?.map(L), placed: q.placed, evidence: q.evidence, sources: q.sources, note: q.note ?? '' })),
    views: (c.views ?? []).map((v) => ({ sheet: v.sheet, from: L(v.from), look: L(v.look), eye: v.eye, placed: v.placed })),
    editions: c.editions ?? {}, blocksNote: c.blocksNote ?? '', planDate: c.planDate ?? '', stone: c.stone,
    lanes: c.lanes?.map((l) => l.map(L)), ...(c.march ? { march: c.march.map((l) => l.map((q) => ({ ...L(q), half: q[2] ?? 3.6 }))) } : {}), town: c.town?.map(L), planName: c.planName,
    style: c.style === 'paris' ? 'paris' : undefined, heart: c.heart ? L(c.heart) : undefined, nearRadius: c.nearRadius, ...(on ? { on } : {}),
  };
}
