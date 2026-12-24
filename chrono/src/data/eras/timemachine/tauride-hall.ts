/* The hall of sittings of the Tauride palace (the «Белый зал», the former winter garden) as one model for the three scenes that stand
   in it: tauride-duma-1906 (27 April 1906), tauride-february-1917 (27 February 1917), constituent-1918 (5—6 January 1918). Each scene
   takes the hall from here — its walls with the tall windows on the garden, the colonnade to the Catherine hall, the skylight, the
   chairman's dais, the boxes left and right of it, the gallery (хоры) over the back, the amphitheatre of seats in its steps, and the
   balustrade on the Catherine hall's side — and adds its own: the portrait or its empty frame, the furniture of that day, the people.

   Plan: x east, z south, y up; −z is north, towards the Shpalernaya. All measures are ours (each scene's fabric.reconstructed), after
   what the eyewitnesses say of the hall's shape:
   – the amphitheatre rises in steps: «Выше, выше поднимаются ступени амфитеатра и на нихъ фигуры крестьянскихъ депутатовъ»
     (А. Л. Цитрон, «72 дня перваго русскаго парламента», СПб., 1906, с. 12, 29 апреля 1906 г.; сверено по снимку листа 24); the
     peasants on «верхнихъ креслахъ амфитеатра» are «гора» (с. 47); the Trudoviks come down «съ верхнихъ ступенекъ» and stand «у нижнихъ
     ступенекъ» (с. 105);
   – the top of it is at the height of the boxes: «На верхних ступенях зала, на уровне ложи, в которой я находился, стояло несколько
     солдат» (Н. Суханов, «Записки о революции», кн. 1, 1919, с. 119, 28 февраля 1917 г.);
   – from the hall one comes out onto a balustrade over the Catherine hall: «с баллюстрады, на которую я вышел из „белой залы“ в
     Екатерининскую, я увидел новую картину» (с. 120); a speaker stands «на баллюстраде против входа, высоко над толпой» (с. 250).
   How many steps, how high each, where the balustrade's stairs come down, and that it runs the whole width of the hall are ours. No plan
   or drawing of the hall of 1906—1912 was found on archive.org (searched 24 December 2026: «амфитеатр», «ступени амфитеатра»,
   «балюстрада», «зал заседаний» with «Таврическ»). */

import type { FabricPart, RoomScene, Scatter } from '../../../types/sandbox';

export const X0 = -17, X1 = 17, Z0 = -10, Z1 = 16, H = 12.5;           // the hall of sittings
export const GZ = 11.6, GF = 5.2;                                       // the gallery (хоры): its front, its floor
export const EX0 = -30, EX1 = 30, EZ0 = -26, EZ1 = -10.6, EH = 12;      // the Catherine hall
export const FZ = -40;                                                  // the palace's front on the court
export const CZ0 = -91, CZ1 = FZ - 1.2;                                 // the court
export const RZ = -92.5;                                                // the railing on the street
export const SZ0 = -114, SZ1 = -94;                                     // the Shpalernaya
export const C: [number, number] = [0, -6.4];                           // the centre of the amphitheatre's rows
export const DZ = -18.3;                                                // the axis of the Catherine hall
/** the chairman's high dais, and the two boxes left and right of it (Mogilyansky, 1907, p. 5: «В ложах слева и справа председательского
 *  места помещаются члены Государственного Совета и министры»; which box was whose is ours) */
export const TRIB = { x0: -3, x1: 3, z0: Z0, z1: -7.3, h: 2.0 };
export const MBOX = { x0: -15.6, x1: -8.2, z0: Z0, z1: -6.6, h: 1.1 };   // the ministers' box (west)
export const SBOX = { x0: 8.2, x1: 15.6, z0: Z0, z1: -6.6, h: 1.1 };     // the State Council's box (east)

/* ———— the rows: arcs of desks round C, open to the south; three aisles (0°, ±42°); a desk and an armchair for each seat ———— */
export const RADII = [4.6, 6.05, 7.5, 8.95, 10.4, 11.85, 13.3, 14.75];
export const AISLES = [0, 42, -42];
/** the rise of each row's step: the eighth row stands at 1.05 m, a hair under the boxes' floor (1.1 m: Sukhanov's «на уровне ложи») */
export const RISE = 0.15;
/** a row's step: from 0.35 m before its desk to the next row's desk (the last one wider: a passage behind the top row) */
const STEP_IN = 0.35, STEP_OUT = 1.1, TOP_OUT = 1.85, ARC = 82;
export const stepOf = (row: number): number => Math.round(row * RISE * 1000) / 1000;

const r2 = (v: number) => Math.round(v * 100) / 100;
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
export const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

export interface Seat { x: number; z: number; turn: number; row: number; deg: number; y: number }
/** the places of the hall: where one sits, its turn towards the tribune, its row and its step's height */
export const SEATS: Seat[] = RADII.flatMap((r, row) => {
  const out: Seat[] = [];
  const step = (0.98 / r) * (180 / Math.PI);
  for (let deg = -78; deg <= 78; deg += step) {
    if (AISLES.some((a) => Math.abs(deg - a) < 2.6 * (6 / r) + 1.1)) continue;
    const a = (deg * Math.PI) / 180, x = C[0] + Math.sin(a) * (r + 0.55), z = C[1] + Math.cos(a) * (r + 0.55);
    if (Math.abs(x) > 16.1 || z > GZ - 0.6) continue;
    out.push({ x: r2(x), z: r2(z), turn: r2(facing([x, z], C)), row, deg, y: stepOf(row) });
  }
  return out;
});
/** the seat nearest to `deg` in a row */
export const seatAt = (row: number, deg: number): [number, number] => {
  const s = SEATS.filter((q) => q.row === row).reduce((b, q) => (Math.abs(q.deg - deg) < Math.abs(b.deg - deg) ? q : b));
  return [s.x, s.z];
};
/** each seat's armchair and the desk before it (halls.ts), on its step: [x, z, turn, y] */
export const SEAT_AT: [number, number, number, number][] = SEATS.map((s) => { const a = (s.deg * Math.PI) / 180; return [r2(s.x + Math.sin(a) * 0.06), r2(s.z + Math.cos(a) * 0.06), s.turn, s.y]; });
export const DESK_AT: [number, number, number, number][] = SEATS.map((s) => { const a = (s.deg * Math.PI) / 180; return [r2(s.x - Math.sin(a) * 0.55), r2(s.z - Math.cos(a) * 0.55), s.turn, s.y]; });
/** the desk before a seat at [x, z], where a thing lies (the desk's top is 0.77 m over its step) */
export const deskOf = ([x, z]: [number, number]): [number, number] => {
  const a = Math.atan2(x - C[0], z - C[1]);
  return [r2(x - Math.sin(a) * 0.55), r2(z - Math.cos(a) * 0.55)];
};
/** a point of an aisle: `deg` off the axis, `r` from the centre */
export const aisle = (deg: number, r: number): [number, number] => { const a = (deg * Math.PI) / 180; return [r2(C[0] + Math.sin(a) * r), r2(C[1] + Math.cos(a) * r)]; };

/* ———— the steps as boxes: each row's step cut into short straight pieces along its arc ———— */
interface Piece { x: number; z: number; w: number; d: number; turn: number; y: number }
const PIECES: Piece[] = RADII.slice(1).flatMap((r, i) => {
  const row = i + 1, r0 = r - STEP_IN, r1 = r + (row === RADII.length - 1 ? TOP_OUT : STEP_OUT), y = stepOf(row);
  const n = Math.ceil((((2 * ARC) * Math.PI) / 180) * r1 / 0.9), dt = (2 * ARC) / n, out: Piece[] = [];
  for (let k = 0; k < n; k++) {
    const deg = -ARC + (k + 0.5) * dt, a = (deg * Math.PI) / 180, rc = (r0 + r1) / 2, w = 2 * r1 * Math.sin((dt * Math.PI) / 360) + 0.02;
    const x = C[0] + Math.sin(a) * rc, z = C[1] + Math.cos(a) * rc;
    /* the pieces that would come out through the long walls' windows are left to the wall (its inner face at ±17) */
    const corners = [-1, 1].flatMap((u) => [r0, r1].map((rr) => C[0] + Math.sin(a) * rr + Math.cos(a) * u * (w / 2)));
    if (corners.some((cx) => Math.abs(cx) > X1 + 0.25)) continue;
    out.push({ x: r2(x), z: r2(z), w: r2(w), d: r2(r1 - r0), turn: r2(deg), y });
  }
  return out;
});
const inPiece = (p: Piece, x: number, z: number): boolean => {
  const a = (p.turn * Math.PI) / 180, dx = x - p.x, dz = z - p.z;
  const u = dx * Math.cos(a) - dz * Math.sin(a), v = dx * Math.sin(a) + dz * Math.cos(a);
  return Math.abs(u) <= p.w / 2 && Math.abs(v) <= p.d / 2;
};

/* ———— the balustrade on the Catherine hall's side: a terrace at the boxes' height along the hall's north front, its rail of balusters
   over the Catherine hall, a stair down at each end; the floor-level doorway into the hall (x = −5.8) is left open through it ———— */
export const BAL = { x0: -16.4, x1: 16.4, z0: EZ1 - 1.4, z1: EZ1, h: MBOX.h, door: [-7.1, -4.5] as [number, number] };
/** the balustrade's two stairs: their foot on the Catherine hall's floor, their head at the terrace; each 1.6 m long along x */
const BAL_STAIRS = [{ x0: BAL.x0 - 1.6, x1: BAL.x0, up: 1 }, { x0: BAL.x1, x1: BAL.x1 + 1.6, up: -1 }];
const BAL_STEPS = 6;

/** The height of the floor at a point of the hall or the Catherine hall: a step of the amphitheatre, a box, the chairman's dais, the
 *  balustrade or its stairs; 0 elsewhere. What stands, sits or lies there stands on it (a figure's `depth` is minus this). */
export function floorAt(x: number, z: number): number {
  if (x >= TRIB.x0 && x <= TRIB.x1 && z >= TRIB.z0 && z <= TRIB.z1) return TRIB.h;
  if (Math.abs(x) <= (TRIB.x1 - TRIB.x0 - 0.6) / 2 && z > TRIB.z1 && z <= TRIB.z1 + 0.6) return TRIB.h * 0.5;
  for (const b of [MBOX, SBOX]) if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1) return b.h;
  return stepAt(x, z);
}
/** the height the amphitheatre's steps and the balustrade (with its stairs) give a point (the boxes and the dais aside: what the scenes
 *  set there carries its height already) */
export function stepAt(x: number, z: number): number {
  if (z >= BAL.z0 && z <= BAL.z1) {
    if (x >= BAL.x0 && x <= BAL.x1 && !(x > BAL.door[0] && x < BAL.door[1])) return BAL.h;
    for (const s of BAL_STAIRS) if (x >= s.x0 && x <= s.x1) {
      const f = s.up > 0 ? (x - s.x0) / (s.x1 - s.x0) : (s.x1 - x) / (s.x1 - s.x0);
      return r2((Math.min(BAL_STEPS - 1, Math.floor(f * BAL_STEPS)) + 1) * (BAL.h / BAL_STEPS));
    }
  }
  let y = 0;
  for (const p of PIECES) if (p.y > y && inPiece(p, x, z)) y = p.y;
  return y;
}
/** a placement [x, z, turn?, y?] of a still figure or a thing set for a flat floor, lifted by the step or the balustrade under it (its
 *  own y, a seat's or a crate's, on top) */
export function lift(at: [number, number, number?, number?]): [number, number, number?, number?] {
  const y = stepAt(at[0], at[1]);
  return y ? [at[0], at[1], at[2] ?? 0, Math.round(((at[3] ?? 0) + y) * 1000) / 1000] : at;
}
/** a living figure of the hall or the Catherine hall stood on the step or the balustrade under its feet (`depth` is minus that height:
 *  a figure stands `depth` deep in its floor); one that has its own `depth` (on the dais) keeps it */
export function stood<F extends { at: [number, number]; depth?: number }>(f: F): F {
  if (f.depth !== undefined) return f;
  const y = stepAt(f.at[0], f.at[1]);
  return y ? { ...f, depth: -y } : f;
}

/* ———— the parts ———— */
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const OAKT = 0x5a3a24, OAK_D = 0x4a2e1c, OAK_DD = 0x3e2616, GILT_T = 0xc9a24a, CARPET = 0x6a2a26;

/** How the hall looks in a scene: the plaster of its walls, the panelled wall behind the chair, the stucco of the columns, ceiling and
 *  balusters, the cornices, the gallery's underside; how bright its panes are; the white surround of the windows (1906) */
export interface HallLook {
  wall: number; cream: number; stucco: number; cornice: number; under: number;
  /** the glow of the skylight, of the long walls' windows, of the gallery's three windows */
  sky: number; windows: number; south: number;
  /** the white surround of each window on the inner face (1906: «весь белый снаружи и внутри», Tyrkova, p. 264) */
  surround?: number;
  /** the balusters' rail and the posts' stucco on the balustrade (the boxes' own) */
  posts?: number;
}

/** a long wall along z at x with its tall windows «от пола до потолка» (Tyrkova, p. 264), every `bay` metres */
function windowWallZ(look: HallLook, x: number, z0: number, z1: number, height: number, thick: number, bay: number, ww: number, sill: number, top: number): FabricPart[] {
  const out: FabricPart[] = [];
  const n = Math.floor((z1 - z0) / bay);
  const first = z0 + ((z1 - z0) - (n - 1) * bay) / 2;
  let cursor = z0;
  for (let i = 0; i < n; i++) {
    const c = first + i * bay, a = c - ww / 2, b = c + ww / 2;
    out.push(box(x, 0, (cursor + a) / 2, thick, height, a - cursor, 'plaster', look.wall));
    out.push(box(x, 0, c, thick, sill, ww, 'plaster', look.wall), box(x, top, c, thick, height - top, ww, 'plaster', look.wall));
    out.push(box(x, sill, c, 0.06, top - sill, ww, 'glass', undefined, look.windows));
    for (let k = 1; k < 4; k++) out.push(box(x, sill + ((top - sill) * k) / 4, c, 0.1, 0.06, ww, 'plaster', look.surround ?? 0xe6dcc6));
    if (look.surround !== undefined) out.push(box(x - Math.sign(x) * (thick / 2 + 0.04), sill - 0.1, c, 0.08, top - sill + 0.2, ww + 0.36, 'plaster', look.surround));
    cursor = b;
  }
  out.push(box(x, 0, (cursor + z1) / 2, thick, height, z1 - cursor, 'plaster', look.wall));
  return out;
}

/** the amphitheatre's steps (parquet, as the floor) and the carpet of the three aisles over each step */
function amphitheatre(): FabricPart[] {
  const out: FabricPart[] = PIECES.map((p) => box(p.x, 0, p.z, p.w, p.y, p.d, 'parquet', undefined, undefined, p.turn));
  for (const a of AISLES) RADII.forEach((r, row) => {
    const r0 = row === 0 ? 4.2 : r - STEP_IN, r1 = r + (row === RADII.length - 1 ? TOP_OUT : STEP_OUT), [x, z] = aisle(a, (r0 + r1) / 2);
    out.push(box(x, stepOf(row) + 0.004, z, 1.3, 0.01, r2(r1 - r0), 'cloth', CARPET, undefined, a));
  });
  return out;
}

/** the chairman's dais with its panelled front, the panelled wall behind the chair with its cloth, and the two boxes */
function presidium(look: HallLook): FabricPart[] {
  const out: FabricPart[] = [];
  out.push(box(0, 0, (TRIB.z0 + TRIB.z1) / 2, TRIB.x1 - TRIB.x0, TRIB.h, TRIB.z1 - TRIB.z0, 'oak', OAKT));
  out.push(box(0, 0, TRIB.z1 + 0.3, TRIB.x1 - TRIB.x0 - 0.6, TRIB.h * 0.5, 0.6, 'oak', OAK_D));
  /* the dais's front in raised oak panels under a moulded edge */
  for (let i = 0; i < 4; i++) out.push(box(-2.25 + i * 1.5, TRIB.h * 0.5 + 0.08, TRIB.z1 + 0.02, 1.2, TRIB.h * 0.5 - 0.22, 0.05, 'oak', OAK_D));
  out.push(box(0, TRIB.h - 0.1, TRIB.z1 + 0.05, TRIB.x1 - TRIB.x0 + 0.1, 0.1, 0.12, 'oak', OAK_DD));
  /* the wall of panels behind the chairman (the rest of the north side is the colonnade) and the cloth over the chair */
  out.push(box(0, 0, Z0 - 0.15, 9, 7.6, 0.3, 'plaster', look.cream), box(0, 7.6, Z0 - 0.12, 9.4, 0.3, 0.36, 'gilt', GILT_T));
  out.push(box(0, 3.6, Z0 + 0.03, 3.2, 3.6, 0.04, 'cloth', 0x6a2a26), box(0, 7.2, Z0 + 0.05, 3.6, 0.2, 0.06, 'gilt', GILT_T));
  /* the two boxes: a raised floor, a gilt rail on balusters along the front and the inner side, a stair up from the hall */
  for (const b of [MBOX, SBOX]) {
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    out.push(box(cx, 0, cz, b.x1 - b.x0, b.h, b.z1 - b.z0, 'oak', OAK_D));
    out.push({ kind: 'colonnade', at: [cx, b.h, b.z1 - 0.1], size: [b.x1 - b.x0, 0.85, 0.06], count: 18, order: 'post', material: 'oak', tint: 0xeee8da });
    out.push(box(cx, b.h + 0.85, b.z1 - 0.1, b.x1 - b.x0, 0.07, 0.16, 'gilt', GILT_T));
    out.push({ kind: 'colonnade', at: [b.x0 < 0 ? b.x1 - 0.1 : b.x0 + 0.1, b.h, cz], size: [b.z1 - b.z0, 0.85, 0.06], turn: 90, count: 8, order: 'post', material: 'oak', tint: 0xeee8da });
    out.push({ kind: 'stair', at: [b.x0 < 0 ? b.x1 + 0.5 : b.x0 - 0.5, 0, -8.2], size: [0.9, b.h, 1.0], count: 4, material: 'oak', tint: OAK_D });
  }
  return out;
}

/** the gallery over the back of the hall: its floor on columns, the balusters and rail of its front, the steps of its benches (the
 *  benches are each scene's), the press's partition at the west end, the stair up in the south-east corner. Propper: «Для публики
 *  отведено на хорах всего несколько десятков мест» (1907, p. 17); Mogilyansky: two boxes for the press (1907, p. 5) */
function gallery(look: HallLook): FabricPart[] {
  const out: FabricPart[] = [];
  out.push(box(0, GF - 0.35, (GZ + Z1) / 2, X1 - X0, 0.35, Z1 - GZ, 'plaster', look.under));
  out.push(box(0, GF, (GZ + Z1) / 2 + 0.3, X1 - X0 - 0.4, 0.02, Z1 - GZ - 0.6, 'parquet'));
  out.push({ kind: 'colonnade', at: [0, -0.32, GZ + 0.35], size: [X1 - X0 - 1.2, GF - 0.03, 0.55], count: 10, order: 'ionic', material: 'plaster', tint: look.stucco });
  out.push({ kind: 'colonnade', at: [0, GF, GZ + 0.1], size: [X1 - X0 - 0.4, 0.95, 0.07], count: 46, order: 'post', material: 'plaster', tint: look.stucco });
  out.push(box(0, GF + 0.95, GZ + 0.1, X1 - X0 - 0.4, 0.08, 0.22, 'oak', OAKT));
  for (let k = 1; k < 3; k++) out.push(box(0, GF, GZ + 1.0 + k * 1.05, X1 - X0 - 0.6, k * 0.3, 1.05, 'oak', OAK_D));
  out.push(box(-11.6, GF, GZ + 2.2, 0.08, 1.1, 3.4, 'oak', OAKT));
  out.push({ kind: 'stair', at: [16.0, 0, GZ - 4.2], size: [1.6, GF, 4.0], count: 18, material: 'oak', tint: OAK_D, turn: 180 });
  return out;
}

/** the balustrade: the terrace (parquet on an oak front), its rail of balusters over the Catherine hall, its two stairs */
function balustrade(look: HallLook): FabricPart[] {
  const out: FabricPart[] = [], d = BAL.z1 - BAL.z0, cz = (BAL.z0 + BAL.z1) / 2;
  for (const [a, b] of [[BAL.x0, BAL.door[0]], [BAL.door[1], BAL.x1]] as const) {
    const cx = (a + b) / 2, L = b - a;
    out.push(box(cx, 0, cz, L, BAL.h - 0.02, d, 'oak', OAK_D), box(cx, BAL.h - 0.02, cz, L, 0.02, d, 'parquet'));
    out.push({ kind: 'colonnade', at: [cx, BAL.h, BAL.z0 + 0.06], size: [L, 0.9, 0.07], count: Math.max(4, Math.round(L / 0.24)), order: 'post', material: 'plaster', tint: look.posts ?? look.stucco });
    out.push(box(cx, BAL.h + 0.9, BAL.z0 + 0.06, L, 0.08, 0.2, 'plaster', look.posts ?? look.stucco));
    /* the terrace's face to the Catherine hall in raised panels */
    const n = Math.max(1, Math.round(L / 1.6));
    for (let i = 0; i < n; i++) out.push(box(a + (L * (i + 0.5)) / n, 0.14, BAL.z0 - 0.02, L / n - 0.3, BAL.h - 0.3, 0.04, 'oak', OAKT));
  }
  /* the doorway's two cheeks, where the terrace is cut for the way in at the floor's level */
  for (const x of BAL.door) out.push(box(x + (x < -5.8 ? -0.05 : 0.05), 0, cz, 0.1, BAL.h + 0.98, d, 'oak', OAKT));
  for (const s of BAL_STAIRS) out.push({ kind: 'stair', at: [(s.x0 + s.x1) / 2, 0, cz], size: [d, BAL.h, s.x1 - s.x0], count: BAL_STEPS, material: 'oak', tint: OAK_D, turn: s.up > 0 ? -90 : 90 });
  return out;
}

/** The hall of sittings as a scene shows it: floors, the amphitheatre, the ceiling and its skylight, the long walls, the south wall
 *  under the gallery, the colonnade to the Catherine hall and the wall over it, the dais and the boxes, the gallery, the balustrade. */
export function whiteHall(look: HallLook): FabricPart[] {
  return [
    /* the steps before the floor under them: drawn first, they hide the floor beneath from being painted at all (one parquet draw) */
    ...amphitheatre(),
    box(0, -0.06, (Z0 + Z1) / 2, X1 - X0, 0.06, Z1 - Z0, 'parquet'),
    box(0, -0.06, (EZ1 + Z0) / 2, EX1 - EX0, 0.06, Z0 - EZ1 + 0.6, 'parquet'),
    box(0, H, (Z0 + Z1) / 2, X1 - X0 + 0.8, 0.4, Z1 - Z0 + 0.6, 'plaster', look.stucco),
    box(0, H - 0.04, (Z0 + Z1) / 2, 16, 0.06, 14, 'glass', undefined, look.sky),
    ...Array.from({ length: 7 }, (_, i) => box(-8 + i * (16 / 6), H - 0.12, (Z0 + Z1) / 2, 0.14, 0.14, 14, 'plaster', look.cornice)),
    ...[Z0 + 0.15, Z1 - 0.15].map((z) => box(0, H - 0.55, z, X1 - X0, 0.55, 0.3, 'plaster', look.cornice)),
    ...[X0 + 0.15, X1 - 0.15].map((x) => box(x, H - 0.55, (Z0 + Z1) / 2, 0.3, 0.55, Z1 - Z0, 'plaster', look.cornice)),
    ...windowWallZ(look, X0 - 0.3, Z0, Z1, H, 0.6, 3.6, 2.2, 0.5, 10.6),
    ...windowWallZ(look, X1 + 0.3, Z0, Z1, H, 0.6, 3.6, 2.2, 0.5, 10.6),
    box(0, 0, Z1 + 0.3, X1 - X0 + 1.2, H, 0.6, 'plaster', look.wall),
    ...[-9, 0, 9].map((x) => box(x, GF + 1.4, Z1 - 0.02, 2.4, 4.6, 0.06, 'glass', undefined, look.south)),
    /* the north side: the colonnade between the hall and the Catherine hall (Propper, p. 19: «отделенный от зала заседаний рядом
       колонн»), over the boxes and either side of the panelled wall */
    ...[[-16.4, -4.6], [4.6, 16.4]].map(([a, b]) => ({ kind: 'colonnade', at: [(a! + b!) / 2, -0.44, Z0 - 0.3], size: [b! - a!, 10.04, 0.8], count: 4, order: 'ionic', material: 'plaster', tint: look.stucco } as FabricPart)),
    box(0, 9.6, Z0 - 0.3, X1 - X0, H - 9.6, 0.9, 'plaster', look.wall),
    ...presidium(look), ...gallery(look), ...balustrade(look),
  ];
}

/** the kinds whose places already carry the height of their step (SEAT_AT, DESK_AT), and those hung from a ceiling */
const OWN_HEIGHT = new Set<string>(['duma-seat', 'duma-desk', 'duma-desk-pad', 'chandelier']);
/** A scene in this hall with everything set for a flat floor put on the step or the balustrade under it: its still figures and things
 *  (`lift`), the things one takes up (their y), its living people (`stood`). What stands in the boxes, on the dais or on the gallery
 *  carries its height already and is left as it is. */
export function onTheSteps(scene: RoomScene): RoomScene {
  return {
    ...scene,
    clutter: (scene.clutter ?? []).map((c: Scatter) => (OWN_HEIGHT.has(c.kind) ? c : { ...c, at: c.at.map(lift) })),
    items: scene.items.map((i) => { const y = stepAt(i.at[0], i.at[2]); return y ? { ...i, at: [i.at[0], Math.round((i.at[1] + y) * 1000) / 1000, i.at[2]] as [number, number, number] } : i; }),
    ...(scene.people ? { people: scene.people.map(stood) } : {}),
  };
}
