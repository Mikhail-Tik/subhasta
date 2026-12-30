/* field3d/village.ts — a Russian village of 1812 on a field (BOARD L-20): log izbas gable-end to the street, each with its entry, a
   covered yard behind, a gate, a kitchen garden in a wattle fence and a barn; a well with a sweep; a church with its churchyard.

   A plan of the time marks where a village and its church stood, no more. How many houses there were, how each looked and how the
   church looked is reconstruction after the common types of central Russia, and the page says so. Everything here is triangles for the
   works' one mesh (field3d/works.ts), in its kinds: 1 logs and planks, 2 thatch, 3 lime-washed walls, 4 metal and glaze. */
import * as THREE from 'three';
import { type Block, block } from './shared/elbowroom';
import type { House } from './shared/posts';

type RGB = [number, number, number];
/** where the triangles go (field3d/works.ts Mesh) */
export interface Faces {
  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, rgb: RGB, k: number): void;
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, rgb: RGB, k: number): void;
}
type Height = (x: number, z: number) => number;

const LOG: RGB = [0.42, 0.35, 0.27], OLD: RGB = [0.37, 0.33, 0.28], PLANK: RGB = [0.4, 0.33, 0.25], TRIM: RGB = [0.56, 0.47, 0.34], DARK: RGB = [0.13, 0.11, 0.09];
const THATCH: RGB = [0.5, 0.44, 0.31], EAVE: RGB = [0.36, 0.31, 0.21], HAY: RGB = [0.62, 0.54, 0.33], GLASS: RGB = [0.1, 0.12, 0.14], WATTLE: RGB = [0.36, 0.3, 0.22];
const SOIL: RGB = [0.385, 0.315, 0.235], BANK: RGB = [0.45, 0.39, 0.3], CUT: RGB = [0.66, 0.53, 0.36], TOPS: RGB = [0.36, 0.43, 0.2], CABBAGE: RGB = [0.5, 0.59, 0.44], TYRE: RGB = [0.24, 0.21, 0.18];
/** woven rods (field3d/works.ts reads the kind) */
const WOVEN = 1.25;
const LIME: RGB = [0.87, 0.85, 0.79], SHADE: RGB = [0.78, 0.76, 0.7], IRON: RGB = [0.27, 0.35, 0.29], GILT: RGB = [0.8, 0.65, 0.24];

const TAU = Math.PI * 2;
const rnd = (a: number, b: number): number => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
const tone = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];

/** A frame on the ground: `a` goes away from (x, z) along `yaw` (0 = +x, a quarter turn = +z), `b` to its right hand, `h` up from y0. */
class Frame {
  private readonly c: number; private readonly s: number;
  constructor(readonly m: Faces, readonly x: number, readonly z: number, readonly yaw: number, readonly y0: number) { this.c = Math.cos(yaw); this.s = Math.sin(yaw); }
  at(a: number, b: number, h: number): THREE.Vector3 { return new THREE.Vector3(this.x + this.c * a - this.s * b, this.y0 + h, this.z + this.s * a + this.c * b); }
  /** a box; its bottom is never drawn */
  box(a0: number, a1: number, b0: number, b1: number, h0: number, h1: number, rgb: RGB, k: number, top = true): void {
    const q = [this.at(a0, b0, h0), this.at(a1, b0, h0), this.at(a1, b1, h0), this.at(a0, b1, h0)], Q = [this.at(a0, b0, h1), this.at(a1, b0, h1), this.at(a1, b1, h1), this.at(a0, b1, h1)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.m.quad(q[j]!, q[i]!, Q[i]!, Q[j]!, rgb, k); }
    if (top) this.m.quad(Q[3]!, Q[2]!, Q[1]!, Q[0]!, rgb, k);
  }
  /** a gable roof along `a` over a0…a1, b0…b1: slopes of a given thickness, overhanging by `out` at the eaves and `front` at the ends; an old
   *  one has sunk in its middle by `sag` */
  roof(a0: number, a1: number, b0: number, b1: number, h: number, rise: number, out: number, front: number, thick: number, rgb: RGB, k: number, edge: RGB, sag = 0): void {
    const mid = (b0 + b1) / 2, half = (b1 - b0) / 2, drop = (rise * out) / half, C = (a0 + a1) / 2;
    for (const [A, B] of sag ? [[a0 - front, C], [C, a1 + front]] as const : [[a0 - front, a1 + front]] as const) for (const s of [-1, 1]) {
      const e = mid + s * (half + out), lo = h - drop, hi = h + rise, P = (a: number, up: number, eave: boolean): THREE.Vector3 => this.at(a, eave ? e : mid, (eave ? lo : hi) + up - (sag && a === C ? sag * (eave ? 0.35 : 1) : 0));
      const f = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, t: THREE.Vector3, c: RGB, kk: number): void => { if (s < 0) this.m.quad(p, q, r, t, c, kk); else this.m.quad(t, r, q, p, c, kk); };
      f(P(A, thick, true), P(A, thick, false), P(B, thick, false), P(B, thick, true), rgb, k);     /* the slope */
      f(P(A, 0, true), P(B, 0, true), P(B, 0, false), P(A, 0, false), edge, k);                     /* its underside */
      f(P(A, 0, true), P(A, thick, true), P(B, thick, true), P(B, 0, true), edge, k);               /* the eave */
      for (const [a, turn] of [[A, 1], [B, -1]] as const) {
        if (sag && a === C) continue;
        const q = [P(a, 0, true), P(a, 0, false), P(a, thick, false), P(a, thick, true)] as const;
        if (turn * s < 0) this.m.quad(q[0], q[1], q[2], q[3], edge, k); else this.m.quad(q[3], q[2], q[1], q[0], edge, k);
      }
    }
  }
  /** the triangle of a gable's end at `a`, facing back along a (−1) or on (1) */
  gable(a: number, b0: number, b1: number, h: number, rise: number, face: number, rgb: RGB, k: number): void {
    const p = this.at(a, b0, h), q = this.at(a, b1, h), t = this.at(a, (b0 + b1) / 2, h + rise);
    if (face < 0) this.m.tri(p, q, t, rgb, k); else this.m.tri(q, p, t, rgb, k);
  }
  /** a turned solid about (a, b): radii and heights from the bottom up, whole or its half toward +a */
  turn(a: number, b: number, prof: [number, number][], n: number, rgb: RGB, k: number, half = false): void {
    const ring = (r: number, h: number): THREE.Vector3[] => Array.from({ length: n + 1 }, (_, i) => { const t = half ? (i / n - 0.5) * Math.PI : (i / n) * Math.PI * 2 + Math.PI / n; return this.at(a + Math.cos(t) * r, b + Math.sin(t) * r, h); });
    let was = ring(prof[0]![0], prof[0]![1]);
    for (const [r, h] of prof.slice(1)) {
      const now = ring(r, h);
      for (let i = 0; i < n; i++) if (r < 0.01) this.m.tri(was[i + 1]!, was[i]!, now[0]!, rgb, k); else this.m.quad(was[i + 1]!, was[i]!, now[i]!, now[i + 1]!, rgb, k);
      was = now;
    }
  }
  /** a hayrick: broad at the shoulder, no side of it like another, leaning a little to where the wind has pressed it (`lot`: its own number, 0..1); kind 2.25 — loose hay */
  rick(lot: number, rgb: RGB): void {
    const n = 14, k0 = 0.88 + 0.24 * lot, lean = 0.22 * Math.sin(lot * 40), w = (i: number, h: number): number => 1 + 0.07 * Math.sin(2 * i * TAU / n + lot * 31 + h) + 0.05 * Math.sin(3 * i * TAU / n + lot * 57 - h * 1.7);
    const ring = (r: number, h: number): THREE.Vector3[] => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * TAU, q = r * k0 * w(i % n, h); return this.at(Math.cos(t) * q + lean * h * h * 0.09, Math.sin(t) * q, h * (0.94 + 0.12 * lot)); });
    let was = ring(1.2, -0.3);
    for (const [r, h] of [[1.5, 0.45], [1.62, 1.15], [1.42, 1.95], [0.95, 2.75], [0.42, 3.35], [0, 3.62]] as const) {
      const now = ring(r, h);
      for (let i = 0; i < n; i++) { const col = tone(rgb, 0.93 + 0.12 * Math.abs(Math.sin(i * 7.3 + h * 3 + lot * 9))); if (r < 0.01) this.m.tri(was[i + 1]!, was[i]!, now[0]!, col, 2.25); else this.m.quad(was[i + 1]!, was[i]!, now[i]!, now[i + 1]!, col, 2.25); }
      was = now;
    }
  }
  /** a pole or a log from p to q (each `a`, `b`, `h`), `t` its half-breadth, with four or more sides */
  beam(p: readonly [number, number, number], q: readonly [number, number, number], t: number, rgb: RGB, k: number, sides = 4, end = rgb): void {
    const A = this.at(...p), B = this.at(...q), ax = new THREE.Vector3().subVectors(B, A).normalize(), u = new THREE.Vector3(0, 1, 0).cross(ax); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize();
    const v = new THREE.Vector3().crossVectors(ax, u), on = (c: THREE.Vector3, i: number): THREE.Vector3 => { const g = ((i + 0.5) / sides) * Math.PI * 2; return c.clone().addScaledVector(u, Math.cos(g) * t).addScaledVector(v, Math.sin(g) * t); };
    for (let i = 0; i < sides; i++) this.m.quad(on(A, i), on(A, i + 1), on(B, i + 1), on(B, i), rgb, k);
    if (t > 0.06) for (let i = 1; i + 1 < sides; i++) { this.m.tri(on(A, 0), on(A, i + 1), on(A, i), end, k); this.m.tri(on(B, 0), on(B, i), on(B, i + 1), end, k); }
  }
  /** a window on the wall b = `b` (side ±1) or, with `end`, on the wall a = `b`: the pane, its casing, a board over it */
  window(at: number, b: number, side: number, h: number, w: number, tall: number, casing: RGB, k: number, end = false): void {
    const put = (u0: number, u1: number, d: number, h0: number, h1: number, c: RGB, kk: number): void => {
      const lo = Math.min(b, b + side * d), hi = Math.max(b, b + side * d);
      if (end) this.box(lo, hi, u0, u1, h0, h1, c, kk); else this.box(u0, u1, lo, hi, h0, h1, c, kk);
    };
    put(at - w / 2 - 0.13, at + w / 2 + 0.13, 0.05, h - 0.13, h + tall + 0.13, casing, k);
    put(at - w / 2, at + w / 2, 0.07, h, h + tall, GLASS, 4);
    put(at - 0.025, at + 0.025, 0.09, h, h + tall, casing, k); put(at - w / 2, at + w / 2, 0.09, h + tall * 0.55, h + tall * 0.55 + 0.05, casing, k);
    put(at - w / 2 - 0.22, at + w / 2 + 0.22, 0.12, h + tall + 0.13, h + tall + 0.26, casing, k);
  }
}

export interface Village { x: number; z: number; houses: number; church: boolean; /** the share of stone houses (0..1) and a town's plank roofs instead of thatch */ stone?: number; town?: boolean; /** the street's direction (radians from north), when a road gives it */ yaw?: number;
  /** L-113: the road of the plan that runs through it: it is the village's street */ road?: readonly P[];
  /** where its houses stand, when it is laid out already (layOut()) */ laid?: Settled }
type P = { x: number; z: number };
/** a run of street; `open`: it ends among the grass, not at another road, and is not cut off there by a ruler (works.ts `buildRoads`) */
export type Street = P[] & { open?: true };
export interface Settled {
  lots: { x: number; z: number; yaw: number; seed: number; stone?: { l: number; w: number; h: number }; /** L-118: a suburb's yard with a garden behind it (`garden`) and a stack of firewood by its side */ garden?: boolean; stack?: boolean; /** L-122: the street it stands on */ street?: readonly P[] }[];
  wells: { x: number; z: number; yaw: number }[];
  /** the street's runs, up to the churchyard and on from it */
  streets: Street[];
  /** the axes of what is built, with half its breadth: no tree and no grass there */
  shells: { pts: P[]; half: number[] }[];
  /** L-114: the ground of each yard and of the churchyard: no body of troops takes its place there */
  yards: Block[];
}
/* a road nearer than this to a village's mark on the plan is its street, m; one farther gives the street its direction, up to `BY` */
const THROUGH = 30, BY = 300;
/** The villages of a plan of the time, each with the road it stands on or by. */
export function villagesOf(plan: { roads: readonly { pts: readonly P[] }[]; villages: readonly { x: number; z: number; church: boolean; houses?: number; stone?: number; town?: boolean }[] }): Village[] {
  return plan.villages.map((v) => {
    let best = BY, yaw: number | undefined, road: readonly P[] | undefined;
    for (const r of plan.roads) for (let k = 0; k < r.pts.length - 1; k++) {
      const a = r.pts[k]!, b = r.pts[k + 1]!, vx = b.x - a.x, vz = b.z - a.z, t = Math.max(0, Math.min(1, ((v.x - a.x) * vx + (v.z - a.z) * vz) / (vx * vx + vz * vz || 1))), d = Math.hypot(a.x + vx * t - v.x, a.z + vz * t - v.z);
      if (d < best) { best = d; yaw = Math.atan2(vx, -vz); road = r.pts; }
    }
    return { x: v.x, z: v.z, houses: v.houses ?? 14, church: v.church, stone: v.stone, town: v.town, yaw, ...(best < THROUGH && !v.church && !v.town && !v.stone ? { road } : {}) };
  });
}
/** A line of points walked by the metre from the place nearest to `c`; past its ends it goes straight on. */
function walked(pts: readonly P[], c: P): (along: number) => P {
  const s = [0]; let from = 0, best = Infinity;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1]!, b = pts[k]!, vx = b.x - a.x, vz = b.z - a.z, l = Math.hypot(vx, vz), t = Math.max(0, Math.min(1, ((c.x - a.x) * vx + (c.z - a.z) * vz) / (l * l || 1))), d = Math.hypot(a.x + vx * t - c.x, a.z + vz * t - c.z);
    if (d < best) { best = d; from = s[k - 1]! + l * t; }
    s.push(s[k - 1]! + l);
  }
  return (along) => {
    const w = from + along; let k = 1; while (k < pts.length - 1 && s[k]! < w) k++;
    const a = pts[k - 1]!, b = pts[k]!, u = (w - s[k - 1]!) / (s[k]! - s[k - 1]! || 1);
    return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u };
  };
}
/** Where a house or the church of these villages stands. */
export function builtOn(all: readonly Settled[]): (x: number, z: number) => boolean {
  /* a village's houses by themselves, and a circle about them all: far from it nothing is reckoned */
  const near = all.map((s) => {
    const boxes = s.shells.map(({ pts: [a, b], half: [w] }) => { const dx = b!.x - a!.x, dz = b!.z - a!.z, l = Math.hypot(dx, dz) || 1; return { x: a!.x, z: a!.z, c: dx / l, s: dz / l, l, w: w! - 0.9 }; });
    const n = boxes.length || 1, x = boxes.reduce((q, b) => q + b.x, 0) / n, z = boxes.reduce((q, b) => q + b.z, 0) / n;
    return { boxes, x, z, r: boxes.reduce((q, b) => Math.max(q, Math.hypot(b.x - x, b.z - z) + b.l + b.w + 1), 0) };
  }).filter((q) => q.boxes.length);
  return (x, z) => near.some((v) => Math.hypot(x - v.x, z - v.z) < v.r && v.boxes.some((q) => { const dx = x - q.x, dz = z - q.z, a = dx * q.c + dz * q.s; return a > -0.6 && a < q.l + 0.6 && Math.abs(dz * q.c - dx * q.s) < q.w; }));
}
/** what a lot takes up, m: from its front away from the street, and to the left and the right of the izba's middle; a town's has no garden */
const LOT = { front: -1.5, deep: 43, yard: 21, left: -4.6, right: 12.4 } as const;
/** Two quadrangles (corners in turn) that touch or cross. */
const meet = (p: readonly P[], q: readonly P[]): boolean => ![p, q].some((o) => o.some((a, i) => {
  const c = o[(i + 1) % 4]!, nx = c.z - a.z, nz = a.x - c.x, on = (w: readonly P[]): [number, number] => { const d = w.map((k) => k.x * nx + k.z * nz); return [Math.min(...d), Math.max(...d)]; };
  const [p0, p1] = on(p), [q0, q1] = on(q); return p1 <= q0 || q1 <= p0;
}));
const spin = (x: number, z: number, yaw: number, a: number, b: number): P => ({ x: x + Math.cos(yaw) * a - Math.sin(yaw) * b, z: z + Math.sin(yaw) * a + Math.cos(yaw) * b });
/** Where a village's houses stand: two rows along its street — the road through it when there is one, else the slope's contour. The
 *  number of the houses and their places are a scheme. L-112: a village grew house by house: its street bends, neighbours stand wall to wall or with a waste plot between
 *  them, one nearer to the ruts and another farther, each turned a little his own way, and no house looks straight into the one across. A town's streets are as they were. */
export function settle(v: Village, height: Height): Settled {
  const e = 12, gx = height(v.x + e, v.z) - height(v.x - e, v.z), gz = height(v.x, v.z + e) - height(v.x, v.z - e);
  const yaw = v.yaw ?? (Math.hypot(gx, gz) > 1e-3 ? Math.atan2(gx, -gz) : 0.3) + Math.PI / 2, sx = Math.sin(yaw), sz = -Math.cos(yaw);
  const per = Math.ceil(v.houses / 2), out: Settled = { lots: [], wells: [], streets: [], shells: [], yards: [] }, town = !!v.town || !!v.stone, half = ((per - 1) / 2) * 24, gap = v.church ? 45 : 0;
  const own = (n: number): number => rnd(v.x * 0.37 + v.z * 0.11 + 3.1, n + 0.5);
  /* how far the street goes aside at `along`, and its turn there: less where a road of the plan gives it, none by the church */
  const far = half + gap + 22, sway = town ? 0 : (v.yaw === undefined ? 5 : 2.6) + own(1) * (v.yaw === undefined ? 4 : 1.4), beat = (Math.PI * (0.9 + own(2) * 0.8)) / Math.max(60, far), phase = own(3) * TAU;
  const aside = (along: number): number => { const k = v.church ? Math.min(1, Math.max(0, (Math.abs(along) - 30) / 40)) : 1; return sway * k * k * (3 - 2 * k) * (Math.sin(along * beat + phase) - (v.church ? 0 : Math.sin(phase))); };
  const way = v.road ? walked(v.road, v) : null, head = (along: number): P => { if (!way) return { x: sx, z: sz }; const a = way(along - 8), b = way(along + 8), l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: (b.x - a.x) / l, z: (b.z - a.z) / l }; };
  const on = (along: number, across: number): P => {
    if (way) { const p = way(along), h = head(along); return { x: p.x - h.z * across, z: p.z + h.x * across }; }
    const w = across + aside(along); return { x: v.x + sx * along - sz * w, z: v.z + sz * along + sx * w };
  };
  /* the places along the street: as many metres as an even row would take, dealt out unevenly, a side apart from the other */
  const places = [-1, 1].map((side) => {
    const n = side < 0 ? per : v.houses - per, tight = 17.6, spare = Array.from({ length: Math.max(0, n - 1) }, (_, i) => { const r = own(20 + side * 7 + i * 1.9); return 0.12 + r * r * r * 2.4 + (own(60 + side * 5 + i * 2.3) < 0.15 ? 1.6 : 0); });
    const all = spare.reduce((q, w) => q + w, 0) || 1, free = (n - 1) * (24 - tight), at: number[] = []; let along = -((n - 1) / 2) * 24 + (own(9 + side) - 0.5) * 9;
    for (let i = 0; i < n; i++) { at.push(along); along += tight + ((spare[i] ?? 0) / all) * free; }
    return at;
  });
  const boxes: P[][] = [];
  for (let k = 0; k < v.houses; k++) {
    const side = k < per ? -1 : 1, i = k < per ? k : k - per;
    const h1 = Math.sin(k * 12.9898 + v.x) * 43758.5453, r = h1 - Math.floor(h1), h2 = Math.sin(k * 78.233 + v.z) * 43758.5453, r2 = h2 - Math.floor(h2);
    if (town) {
      /* the houses start beyond the church's ground, when the village has one */
      const along = (i - (per - 1) / 2) * 24 + (r - 0.5) * 6 + (v.church ? Math.sign(i - (per - 1) / 2 || 1) * 45 : 0);
      if (r2 < (v.stone ?? 0)) { const p = on(along, side * (13 + r * 3)); out.lots.push({ ...p, yaw: yaw + Math.PI / 2 + (r - 0.5) * 0.06, seed: k, stone: { l: 13 + r * 7, w: 9 + r2 * 20, h: r > 0.45 ? 8.5 : 5.2 } }); out.shells.push({ pts: [p, { x: p.x + 0.1, z: p.z }], half: [9, 9] }); continue; }
      const p = on(along, side * (9 + r * 1.5)), turn = Math.atan2(sx * side, -sz * side) + (r - 0.5) * 0.08;
      out.lots.push({ ...p, yaw: turn, seed: k * 7.3 + v.x * 0.013 + v.z * 0.007 });
      out.shells.push({ pts: [p, spin(p.x, p.z, turn, 19, 0)], half: [4.4, 4.4] });
      continue;
    }
    const want = places[k < per ? 0 : 1]![i]!, deep = v.houses <= 20 ? LOT.deep : LOT.yard, back = (way ? 10.8 : 8.8) + (v.yaw === undefined ? r * r * 4.6 + (r2 < 0.14 ? 4 : 0) : r * r * 3);
    /* its own way about the line of the street; where it would lean on a yard that is there already, it stands straighter, then farther on */
    for (let t = 0; ; t++) {
      const along = want + (v.church ? Math.sign(want || 1) * 45 : 0) + Math.max(0, t - 3) * 0.7, h = head(along), bend = way ? 0 : Math.atan2(aside(along + 2) - aside(along - 2), 4), turn = Math.atan2(h.x * side, -h.z * side) + bend * 0.5 + (r - 0.5) * 0.3 * Math.max(0, 1 - t / 3), p = on(along, side * back);
      const box = [[LOT.front, LOT.left], [deep, LOT.left], [deep, LOT.right], [LOT.front, LOT.right]].map(([a, b]) => spin(p.x, p.z, turn, a!, b!));
      if (t < 60 && boxes.some((q) => meet(q, box))) continue;
      const mid = spin(p.x, p.z, turn, (deep + LOT.front) / 2, (LOT.left + LOT.right) / 2);
      boxes.push(box); out.yards.push(block(mid.x, mid.z, turn, (deep - LOT.front) / 2, (LOT.right - LOT.left) / 2)); out.lots.push({ ...p, yaw: turn, seed: k * 7.3 + v.x * 0.013 + v.z * 0.007 }); out.shells.push({ pts: [p, spin(p.x, p.z, turn, 19, 0)], half: [4.4, 4.4] });
      break;
    }
  }
  /* a well in the street for every seven houses or so */
  const wells = Math.floor(v.houses / 7);
  for (let k = 0; k < wells; k++) out.wells.push({ ...on(((k + 0.5) / wells - 0.5) * per * 24 + (v.church ? (k ? 45 : -45) : 0) + 12, way ? 7.4 : 5.5), yaw: yaw - Math.PI / 2 });
  const end = half + gap + 22;
  /* the road through it is its street: no other is drawn */
  if (v.houses && !way) for (const [a, b] of v.church ? [[-end, -32], [32, end]] : [[-end, end]]) { const n = Math.ceil((b! - a!) / 12); const run: Street = Array.from({ length: n + 1 }, (_, i) => on(a! + ((b! - a!) * i) / n, Math.sin(i * 1.7 + v.x) * 0.7)); run.open = true; out.streets.push(run); }
  for (const q of out.lots) { const near = (l: readonly P[]): number => l.reduce((m, p) => Math.min(m, Math.hypot(p.x - q.x, p.z - q.z)), Infinity), own_ = [...out.streets].sort((a, b) => near(a) - near(b))[0] ?? v.road; if (own_) q.street = own_; }
  if (v.church) out.shells.push({ pts: [{ x: v.x - 21, z: v.z }, { x: v.x + 11, z: v.z }], half: [8, 8] });
  if (v.church) out.yards.push(block(v.x - 5.5, v.z, 0, 25, 17.5));
  return out;
}

/** L-118: the villages of a field laid out, each with its houses. In the suburbs of Smolensk the houses stood in gardens («in Häusern und Gärten», «an der Hecke
 *  des Gartens», «hinter Holzbeugen»: Martens, Vor fünfzig Jahren, I, 1862, S. 98–99); the long suburbs had bare yards. Behind each yard where there is room — no other
 *  yard, no road, nothing else that is `taken` — a fenced garden, and in the yard a stack of firewood. Which yard has one is ours. */
export function layOut(vs: readonly Village[], height: Height, roads: readonly { pts: readonly P[]; width?: number }[] = [], taken: (x: number, z: number) => boolean = () => false): (Village & { laid: Settled })[] {
  const all = vs.map((v) => ({ ...v, laid: settle(v, height) })), boxes: { b: P[]; x: number; z: number }[] = [];
  const put = (b: P[]): void => { boxes.push({ b, x: (b[0]!.x + b[2]!.x) / 2, z: (b[0]!.z + b[2]!.z) / 2 }); };
  const quad = (q: { x: number; z: number; yaw: number }, a0: number, a1: number, b0: number, b1: number): P[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]) => spin(q.x, q.z, q.yaw, a!, b!));
  for (const v of all) { for (const q of v.laid.lots) put(q.stone ? quad(q, -q.stone.l / 2 - 2, q.stone.l / 2 + 2, -q.stone.w / 2 - 2, q.stone.w / 2 + 2) : quad(q, LOT.front, v.houses <= 20 ? LOT.deep : LOT.yard, LOT.left, LOT.right)); if (v.church) put(quad({ x: v.x - 5.5, z: v.z, yaw: 0 }, -26, 26, -18.5, 18.5)); }
  const ways = [...roads.map((r) => ({ pts: r.pts, half: (r.width ?? 6) / 2 + 1.5 })), ...all.flatMap((v) => v.laid.streets.map((pts) => ({ pts: pts as readonly P[], half: 4.5 })))];
  const onWay = (p: P): boolean => ways.some(({ pts, half }) => pts.some((b, k) => { if (!k) return false; const a = pts[k - 1]!, vx = b.x - a.x, vz = b.z - a.z, t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.z - a.z) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(a.x + vx * t - p.x, a.z + vz * t - p.z) < half; }));
  for (const v of all) {
    if (v.town || v.houses <= 20) continue;
    for (const q of v.laid.lots) {
      if (q.stone) continue;
      q.stack = rnd(q.seed, 119.5) < 0.72;
      const { deep, yw, far, back } = lotPlan(q.seed), g = quad(q, LOT.yard + 0.2, back + 0.8, -yw - 1, far + 0.8), x = (g[0]!.x + g[2]!.x) / 2, z = (g[0]!.z + g[2]!.z) / 2;
      if (boxes.some((o) => Math.hypot(o.x - x, o.z - z) < 60 && meet(o.b, g))) continue;
      let shut = false; for (let a = deep; a <= back + 1 && !shut; a += 2.5) for (let b = -yw - 1; b <= far + 1 && !shut; b += 2.5) { const p = spin(q.x, q.z, q.yaw, a, b); shut = taken(p.x, p.z) || onWay(p); }
      if (shut) continue;
      q.garden = true; put(g);
    }
  }
  return all;
}
/** the stack of split wood in a suburb's yard, in the lot's frame: from `a`, `b` along the yard, its lengths of a metre */
const stackOf = (seed: number): { a: number; b: number; n: number } => { const p = lotPlan(seed); return { a: p.L + 1.6 + rnd(seed, 120.5) * 4.5, b: p.far - 1 - rnd(seed, 121.5) * 1.1, n: 3 + Math.floor(rnd(seed, 122.5) * 3) }; };

/** L-122: whose yard gate stands open, its leaf swung in (ours) */
const OPEN = 0.42, opened = (seed: number): boolean => rnd(seed, 123.5) < OPEN;
/** The measures of a lot by its own number, m: the izba's length and half-breadth, where the yard ends and its half-breadth, the gate, the far fence, the garden's end. */
export function lotPlan(seed: number): { L: number; w: number; e: number; deep: number; yw: number; gate: number; far: number; back: number } {
  const r = (n: number): number => rnd(seed, n + 0.5), L = 6.4 + r(1) * 1.6, w = 2.7 + r(2) * 0.4, deep = L + 3 + 8.5 + r(6) * 2;
  return { L, w, e: L + 3, deep, yw: w + 0.9 + r(12) * 0.6, gate: w + 1.1, far: 11.2, back: deep + 14 + r(13) * 6 };
}
/** L-118: what of a lot stands in a man's way or gives him cover, in the lot's own frame (a: away from the street, b: to its right), as lot() builds it:
 *  walls a ball does not pass and nobody sees over, and what a man fires over (fences, stacks of firewood, a cart). */
export function shelterOf(q: { x: number; z: number; yaw: number; seed: number; stone?: { l: number; w: number }; garden?: boolean; stack?: boolean; street?: readonly P[] }, garden = q.garden === true): House {
  if (q.stone) return { x: q.x, z: q.z, yaw: q.yaw, walls: [[-q.stone.l / 2, q.stone.l / 2, -q.stone.w / 2, q.stone.w / 2]], rails: [] };
  const r = (n: number): number => rnd(q.seed, n + 0.5), { L, w, e, deep, yw, gate, far, back } = lotPlan(q.seed);
  const walls: House['walls'] = [[-0.46, e, -w - 0.42, w], [L + 0.4, L + 2.4, w, w + 1.95], [e, deep, -yw, yw], opened(q.seed) ? [0.2, 2.9, gate - 0.2, gate + 0.3] : [0.2, 0.6, gate - 0.2, gate + 2.9]], rails: House['rails'] = [[0.4, gate + 2.9, 0.4, far]];
  if (r(44) < 0.8) { const a0 = e + 0.5 + r(45) * 1.5; rails.push([a0, -yw - 0.3, a0 + 3 + Math.floor(r(46) * 3), -yw - 0.3]); }
  if (r(64) >= 0.38 && r(64) < 0.68) { const a = -2.1 - r(105) * 0.5, b = gate + 4.6 + r(106), t = Math.PI / 2 + (r(107) - 0.5) * 0.5; rails.push([a - Math.cos(t) * 1.3, b - Math.sin(t) * 1.3, a + Math.cos(t) * 1.2, b + Math.sin(t) * 1.2]); }
  if (q.stack) { const k = stackOf(q.seed); rails.push([k.a, k.b, k.a + k.n * 1.02, k.b]); }
  if (garden) {
    rails.push([0.4, far, back, far], [deep - 0.5, -yw - 0.4, back, -yw - 0.4], [back, -yw - 0.4, back, far]); walls.push([back - 6.9, back - 2.2, far - 6, far - 2]);
    if (r(15) > 0.4) { const a = deep + 3 + r(16) * 3; walls.push([a - 1.5, a + 1.5, far - 3.9, far - 0.9]); }
  }
  return { x: q.x, z: q.z, yaw: q.yaw, walls, rails, ...(opened(q.seed) ? { home: [[-2.6, gate + 1.5], [0.4, gate + 1.5], [3.2, gate + 1.3], [L + 1.4, w + 2.3], [L + 1.4, w + 0.1]] as const } : {}), ...(q.street ? { street: q.street } : {}) };
}

/** One peasant's lot. (x, z): the middle of the izba's front; `yaw`: away from the street; `seed`: the lot's own number. */
export function lot(m: Faces, height: Height, x: number, z: number, yaw: number, seed: number, o: { planks?: boolean; garden?: boolean; /** L-118: a suburb's: no cabbages one by one, a stack of firewood in the yard */ plain?: boolean; stack?: boolean } = {}): void {
  const r = (n: number): number => rnd(seed, n + 0.5), c = Math.cos(yaw), s = Math.sin(yaw);
  const { L, w, deep, yw, gate, far, back } = lotPlan(seed), H = 2.9 + r(3) * 0.4, rise = w * (0.8 + r(4) * 0.15), aged = 0.86 + r(5) * 0.26;
  const ys = [0, deep].flatMap((a) => [-w, w].map((b) => height(x + c * a - s * b, z + s * a + c * b)));
  const f = new Frame(m, x, z, yaw, Math.min(...ys) + (Math.max(...ys) - Math.min(...ys)) * 0.35);
  const log = tone(r(7) < 0.5 ? LOG : OLD, aged), top = o.planks ? tone(PLANK, 0.8 + r(8) * 0.3) : tone(THATCH, 0.8 + r(8) * 0.35), tk = o.planks ? 1 : 2, thick = o.planks ? 0.08 : 0.3, eave = o.planks ? tone(PLANK, 0.7) : EAVE;
  const foot = -1.4;
  /* the izba: a frame of logs whose ends cross at the corners, a thatched roof, its gable to the street */
  f.box(0, L, -w, w, foot, H, log, 1, false);
  for (const a of [0.16, L - 0.16]) for (const b of [-1, 1]) f.box(a - 0.13, a + 0.13, b * w, b * (w + 0.24), foot, H - 0.05, tone(log, 0.94), 1);
  for (const b of [-w + 0.16, w - 0.16]) f.box(-0.24, 0, b - 0.13, b + 0.13, foot, H - 0.05, tone(log, 0.94), 1);
  f.gable(0, -w, w, H, rise, -1, tone(log, 1.06), 1); f.gable(L, -w, w, H, rise, 1, log, 1);
  /* L-108: no ridge of an old roof is a ruler's line */
  const sag = 0.05 + 0.2 * r(40) ** 2, ridge = H + rise + thick + 0.03;
  f.roof(0, L, -w, w, H, rise, 0.55, 0.6, thick, top, tk, eave, sag);
  for (const [a, b] of [[-0.7, L / 2], [L / 2, L + 0.6]] as const) f.beam([a, 0, ridge - (a > 0 ? sag : 0)], [b, 0, ridge - (a > 0 ? 0 : sag)], 0.12, tone(OLD, 0.9), 1, 5);       /* the ridge log */
  /* three windows to the street: the poorer house has two sliding slits and one framed window, the better one three framed */
  const good = r(9) > 0.45, casing = tone(TRIM, 0.85 + r(10) * 0.3);
  for (const b of [-1, 0, 1]) {
    if (b === 0 || good) f.window(b * w * 0.56, 0, -1, 1.25, 0.62, 0.8, casing, 1, true);
    else f.box(-0.04, 0, b * w * 0.56 - 0.34, b * w * 0.56 + 0.34, 1.5, 1.82, DARK, 1);
  }
  f.window(L * 0.3, w, 1, 1.25, 0.6, 0.78, casing, 1);
  f.box(-0.05, 0, -0.2, 0.2, H + rise * 0.28, H + rise * 0.28 + 0.36, DARK, 1);                                /* the loft's slit in the gable */
  /* the smoke's way out: a wooden flue on the ridge, or a brick chimney in the better house */
  if (r(11) > 0.35) f.box(L * 0.62 - 0.28, L * 0.62 + 0.28, 0.25, 0.8, H + rise * 0.6, H + rise + 0.95, good ? [0.5, 0.33, 0.26] : tone(OLD, 0.7), good ? 5 : 1);
  /* the entry, its porch on the yard's side */
  const e = L + 3;
  f.box(L, e, -w + 0.3, w, foot, H - 0.35, tone(OLD, aged), 1, false);
  f.box(L + 0.9, L + 1.9, w, w + 0.06, 0.55, 2.35, tone(PLANK, 0.6), 1);
  f.box(L + 0.5, L + 2.3, w, w + 1.5, foot, 0.5, tone(PLANK, 0.95), 1); f.box(L + 0.8, L + 2.0, w + 1.5, w + 1.95, foot, 0.22, tone(PLANK, 0.85), 1);
  for (const a of [L + 0.58, L + 2.22]) f.box(a - 0.07, a + 0.07, w + 1.34, w + 1.48, 0.5, 2.35, TRIM, 1);
  { const p = (a: number, b: number, h: number): THREE.Vector3 => f.at(a, b, h); m.quad(p(L + 0.3, w + 1.75, 2.35), p(L + 2.5, w + 1.75, 2.35), p(L + 2.5, w, 2.85), p(L + 0.3, w, 2.85), top, tk); }
  /* the covered yard: lower, broader, under one more roof; its gate of planks */
  const yh = 2.35;
  f.box(e, deep, -yw, yw, foot, yh, tone(OLD, aged * 0.95), 1, false);
  f.gable(e, -yw, yw, yh, yw * 0.72, -1, tone(OLD, aged * 0.9), 1); f.gable(deep, -yw, yw, yh, yw * 0.72, 1, tone(OLD, aged * 0.9), 1);
  f.roof(L - 0.1, e, -w, w, H - 0.35, rise * 0.94, 0.45, 0.02, thick * 0.9, tone(top, 0.95), tk, eave);
  f.roof(e, deep, -yw, yw, yh, yw * 0.72, 0.5, 0.35, thick, tone(top, 0.92), tk, eave, 0.08 + 0.3 * r(41) ** 2);
  f.box(e + 2.6, e + 5.2, yw, yw + 0.07, foot, 2.1, tone(PLANK, 0.72), 1);
  /* the lot's gate and fence along the street, on the side the porch looks to */
  const on = (a: number, b: number): [number, number, number] => { const px = x + c * a - s * b, pz = z + s * a + c * b; return [px, height(px, pz), pz]; };
  const run = (pts: [number, number][], tall: number, rgb: RGB, step: number): void => {
    for (let k = 0; k < pts.length - 1; k++) {
      const [a0, b0] = pts[k]!, [a1, b1] = pts[k + 1]!, n = Math.max(1, Math.round(Math.hypot(a1 - a0, b1 - b0) / step));
      for (let i = 0; i < n; i++) {
        const p = on(a0 + ((a1 - a0) * i) / n, b0 + ((b1 - b0) * i) / n), q = on(a0 + ((a1 - a0) * (i + 1)) / n, b0 + ((b1 - b0) * (i + 1)) / n), hp = tall * (0.9 + 0.2 * r(20 + k * 31 + i)), hq = tall * (0.9 + 0.2 * r(21 + k * 31 + i));
        const V = (v: [number, number, number], h: number): THREE.Vector3 => new THREE.Vector3(v[0], v[1] + h, v[2]);
        m.quad(V(p, -0.15), V(q, -0.15), V(q, hq), V(p, hp), rgb, 1);
        const post = new Frame(m, p[0], p[2], yaw, p[1]); post.box(-0.06, 0.06, -0.06, 0.06, -0.2, hp + 0.22, tone(rgb, 0.85), 1);
      }
    }
  };
  /* L-108: a fence of rods woven round stakes: the stakes lean and stand at their own heights, the rods have settled between them; here and
     there a length of it has given way */
  const wattle = (pts: [number, number][], tall: number, from: number): void => {
    let n = from;
    for (let k = 0; k < pts.length - 1; k++) {
      const [a0, b0] = pts[k]!, [a1, b1] = pts[k + 1]!, l = Math.hypot(a1 - a0, b1 - b0), many = Math.max(1, Math.round(l / 1.45)), ca = -(b1 - b0) / l, cb = (a1 - a0) / l;
      const stake = (i: number): { p: [number, number, number]; h: number; out: number } => {
        const u = Math.min(1, Math.max(0, (i + (i && i < many ? (r(n + i) - 0.5) * 0.5 : 0)) / many)), slow = Math.sin(i * 0.42 + seed * 1.7 + k) * 0.13, down = i && i < many && r(n + i + 0.31) < 0.055 ? 0.85 : 0;
        return { p: on(a0 + (a1 - a0) * u, b0 + (b1 - b0) * u), h: tall * (0.82 + 0.3 * r(n + i + 0.7)) * (down ? 0.55 : 1), out: slow + down * (r(n + i + 0.9) < 0.5 ? -1 : 1) };
      };
      const top = (q: { p: [number, number, number]; h: number; out: number }, h: number): THREE.Vector3 => { const lean = (q.out * h) / tall; return new THREE.Vector3(q.p[0] + (c * ca - s * cb) * lean, q.p[1] + h, q.p[2] + (s * ca + c * cb) * lean); };
      let was = stake(0);
      for (let i = 1; i <= many; i++) {
        const now = stake(i), mid = { p: on(a0 + ((a1 - a0) * (i - 0.5)) / many, b0 + ((b1 - b0) * (i - 0.5)) / many), h: Math.min(was.h, now.h) * (0.86 + 0.12 * r(n + i + 0.5)), out: (was.out + now.out) / 2 + (r(n + i + 0.2) - 0.5) * 0.12 }, col = tone(WATTLE, 0.84 + 0.36 * r(n + i + 0.13));
        m.quad(top(was, -0.12), top(mid, -0.12), top(mid, mid.h), top(was, was.h * 0.93), col, WOVEN); m.quad(top(mid, -0.12), top(now, -0.12), top(now, now.h * 0.93), top(mid, mid.h), col, WOVEN);
        was = now;
      }
      for (let i = 0; i < many + (k === pts.length - 2 ? 1 : 0); i++) {
        const q = stake(i), H1 = q.h + 0.1 + 0.3 * r(n + i + 0.41), P = top(q, -0.2), Q = top(q, H1), t = 0.028, col = tone(WATTLE, 0.8 + 0.3 * r(n + i));
        for (let g = 0; g < 3; g++) { const o = (e: number): [number, number] => [Math.cos((e * TAU) / 3) * t, Math.sin((e * TAU) / 3) * t], [x0, z0] = o(g), [x1, z1] = o(g + 1); m.quad(new THREE.Vector3(P.x + x0, P.y, P.z + z0), new THREE.Vector3(P.x + x1, P.y, P.z + z1), new THREE.Vector3(Q.x + x1 * 0.6, Q.y, Q.z + z1 * 0.6), new THREE.Vector3(Q.x + x0 * 0.6, Q.y, Q.z + z0 * 0.6), col, 3); }
      }
      n += many + 3;
    }
  };
  /* L-108: what stands about a house, its own set to each */
  const things = (): void => {
    /* the bank of earth round the foot of the walls, that keeps the frost from under the floor and serves for a bench */
    const bank = (a0: number, a1: number, b0: number, b1: number, up: number): void => f.box(a0, a1, b0, b1, foot, up, tone(BANK, 0.85 + 0.25 * r(42)), 3);
    const up = 0.34 + 0.16 * r(43);
    bank(-0.46, 0.03, -w - 0.42, w + 0.05, up); bank(0.03, L - 0.3, -w - 0.42, -w + 0.02, up * 0.94);
    /* firewood for the winter, split and stacked under the eave of the yard */
    if (r(44) < 0.8) {
      const a0 = e + 0.5 + r(45) * 1.5, n = 3 + Math.floor(r(46) * 3);
      for (let i = 0; i < n; i++) f.box(a0 + i * 1.02, a0 + (i + 1) * 1.02 - 0.03, -yw - 0.52 - 0.06 * r(47 + i), -yw - 0.02, foot, 0.75 + 0.75 * r(52 + i) * (i === n - 1 ? 0.5 : 1), tone(CUT, 0.7 + 0.3 * r(57 + i)), 1);
    }
    /* a ladder on the slope of the yard's roof */
    if (r(62) < 0.4) {
      const a = e + 1.2 + r(63) * 2.2, foot4 = [a, yw + 1.25, 0.05] as const, head = [a + 0.15, yw + 0.12, yh + 0.55] as const, at4 = (t: number, d: number): [number, number, number] => [foot4[0] + (head[0] - foot4[0]) * t + d, foot4[1] + (head[1] - foot4[1]) * t, foot4[2] + (head[2] - foot4[2]) * t];
      for (const d of [-0.2, 0.2]) f.beam(at4(0, d), at4(1, d * 0.85), 0.035, tone(OLD, 1.1), 1, 3);
      for (let i = 1; i < 8; i++) f.beam(at4(i / 8, -0.22), at4(i / 8, 0.22), 0.02, tone(OLD, 1.2), 1, 3);
    }
    /* logs for a new wall, brought in winter and lying by the fence */
    if (r(64) < 0.38) {
      const p = on(-1.5, gate + 5.4), g = new Frame(m, p[0], p[2], yaw + Math.PI / 2 + (r(65) - 0.5) * 0.12, p[1]), col = tone(LOG, 1.15);
      for (const [i, [b, h]] of ([[-0.5, 0.13], [-0.22, 0.12], [0.07, 0.14], [0.36, 0.13], [-0.35, 0.36], [-0.06, 0.37], [0.22, 0.35]] as const).slice(0, 4 + Math.floor(r(66) * 4)).entries()) g.beam([-2.1 + 0.5 * r(67 + i), b, h], [2 + 0.6 * r(75 + i), b + 0.05 * (r(83 + i) - 0.5), h], 0.125 + 0.02 * r(90 + i), tone(col, 0.85 + 0.3 * r(97 + i)), 1, 6, CUT);
    } else if (r(64) < 0.68) {
      const p = on(-2.1 - r(105) * 0.5, gate + 4.6 + r(106)), g = new Frame(m, p[0], p[2], yaw + Math.PI / 2 + (r(107) - 0.5) * 0.5, p[1]); cart(g, r(108));
    }
  };
  for (const b of [gate, gate + 2.7]) { const p = on(0.4, b); new Frame(m, p[0], p[2], yaw, p[1]).box(-0.14, 0.14, -0.14, 0.14, -0.3, 2.7, tone(PLANK, 0.8), 1); }
  /* the leaf is shut, or it has been swung into the yard (L-122) */
  if (opened(seed)) { const p = on(0.4, gate + 0.17); new Frame(m, p[0], p[2], yaw + 0.02 + 0.12 * r(124), p[1]).box(0.04, 2.44, -0.05, 0.05, 0.15, 2.05, tone(PLANK, 0.9), 1); }
  { const p = on(0.4, gate + 1.35), g = new Frame(m, p[0], p[2], yaw, p[1]); if (!opened(seed)) g.box(-0.05, 0.05, -1.2, 1.2, 0.15, 2.05, tone(PLANK, 0.9), 1); g.box(-0.16, 0.16, -1.65, 1.65, 2.45, 2.62, TRIM, 1); g.box(-0.42, 0.42, -1.75, 1.75, 2.62, 2.72, tone(PLANK, 0.7), 1); }
  run([[0.4, gate + 2.7], [0.4, far]], 1.35, tone(PLANK, 0.85), 2.2);
  things();
  /* L-118: a stack of split wood by the side of the yard, breast-high, a stake at either end */
  if (o.stack) {
    const k = stackOf(seed);
    for (let i = 0; i < k.n; i++) { const p = on(k.a + (i + 0.5) * 1.02, k.b); new Frame(m, p[0], p[2], yaw, p[1]).box(-0.5, 0.5, -0.26 - 0.05 * r(123 + i), 0.26 + 0.05 * r(129 + i), -0.3, 1.12 + 0.26 * r(135 + i), tone(CUT, 0.72 + 0.3 * r(141 + i)), 1); }
    for (const a of [-0.07, k.n * 1.02 + 0.07]) { const p = on(k.a + a, k.b); new Frame(m, p[0], p[2], yaw, p[1]).box(-0.05, 0.05, -0.05, 0.05, -0.3, 1.55, tone(OLD, 0.9), 1); }
  }
  if (o.garden === false) return;
  /* the kitchen garden behind: a wattle fence, a barn or a bath-house at its far end, a hayrick */
for (const [k, side] of ([[[0.4, far], [back, far]], [[deep - 0.5, -yw - 0.4], [back, -yw - 0.4], [back, far]]] as [number, number][][]).entries()) wattle(side, 0.95, 50 + k * 170);
  { const p = on(back - 4.5, far - 4), g = new Frame(m, p[0], p[2], yaw + (r(14) - 0.5) * 0.2, p[1]); g.box(-2, 2, -1.7, 1.7, -1, 2, tone(OLD, 0.95), 1, false); g.gable(-2, -1.7, 1.7, 2, 1.3, -1, OLD, 1); g.gable(2, -1.7, 1.7, 2, 1.3, 1, OLD, 1); g.roof(-2, 2, -1.7, 1.7, 2, 1.3, 0.4, 0.4, 0.26, THATCH, 2, EAVE); g.box(-2.06, -2, -0.45, 0.45, 0, 1.55, DARK, 1); }
  if (r(15) > 0.4) { const p = on(deep + 3 + r(16) * 3, far - 2.4); new Frame(m, p[0], p[2], 0, p[1]).rick(r(17), HAY); }
  /* L-108: the beds, raised with a spade, their length away from the house; cabbages on some, the tops of roots on others, one dug over */
  const rick = r(15) > 0.4, a0 = deep + 1.3, a1 = back - 7.4;
  for (let i = 0, b = -yw + 0.5; b < far - 1.3; i++, b += 1.55 + 0.25 * r(200 + i)) {
    const from = rick && b > far - 5.2 ? Math.max(a0, deep + 8.2) : a0 + r(210 + i) * 0.6, to = a1 - r(220 + i) * 0.8, n = Math.max(1, Math.round((to - from) / 2.4)), what = r(230 + i);
    if (to - from < 2) continue;
    const V = (u: number, d: number, h: number): THREE.Vector3 => { const p = on(from + (to - from) * u, b + d * (1 + 0.16 * Math.sin(u * 23 + i * 2.1)) + 0.07 * Math.sin(u * 5 + i)); return new THREE.Vector3(p[0], p[1] + h, p[2]); };
    const soil = tone(SOIL, 0.85 + 0.35 * r(240 + i)), green = what > 0.42 && what < 0.85;
    for (let k = 0; k < n; k++) {
      const u = k / n, v = (k + 1) / n;
      for (const [d0, h0, d1, h1, col] of [[-0.56, -0.05, -0.36, 0.16, soil], [-0.36, 0.16, 0.36, 0.16, green ? tone(TOPS, (0.8 + 0.4 * r(250 + i)) * (0.86 + 0.28 * r(800 + i * 17 + k))) : tone(soil, 1.04)], [0.36, 0.16, 0.56, -0.05, soil]] as const) m.quad(V(u, d0, h0), V(v, d0, h0), V(v, d1, h1), V(u, d1, h1), col, green && col !== soil ? 2 : 3);
    }
    if (what <= 0.42 && !o.plain) for (let k = 0, c4 = Math.floor((to - from) / 0.62); k < c4; k++) {
      if (r(260 + i * 31 + k) < 0.12) continue;   // cut already, or eaten
      const p = V((k + 0.5 + 0.3 * (r(300 + i * 31 + k) - 0.5)) / c4, (k % 2 ? 0.17 : -0.17), 0.1), R = 0.13 + 0.07 * r(500 + i * 31 + k), col = tone(CABBAGE, 0.8 + 0.35 * r(700 + i * 31 + k));
      new Frame(m, p.x, p.z, r(900 + k) * 6, p.y).turn(0, 0, [[R * 1.45, 0.03], [R * 0.92, R * 1.05], [0, R * 1.65]], 5, col, 4);
    }
  }
}

/** A peasant's four-wheeled cart, its shafts on the ground. `a` — the way it goes. */
export function cart(f: Frame, lot: number): void {
  const wood = tone(OLD, 0.95 + 0.25 * lot);
  const wheel = (a: number, b: number, R: number): void => {
    const n = 10, at = (i: number, k: number, d: number): THREE.Vector3 => f.at(a + Math.cos((i / n) * TAU) * R * k, b + d, R + Math.sin((i / n) * TAU) * R * k);
    for (let i = 0; i < n; i++) {
      f.m.quad(at(i, 0.86, 0.03), at(i + 1, 0.86, 0.03), at(i + 1, 1, 0.03), at(i, 1, 0.03), wood, 1); f.m.quad(at(i, 1, -0.03), at(i + 1, 1, -0.03), at(i + 1, 0.86, -0.03), at(i, 0.86, -0.03), wood, 1);
      f.m.quad(at(i, 1, 0.03), at(i + 1, 1, 0.03), at(i + 1, 1, -0.03), at(i, 1, -0.03), TYRE, 1);
    }
    for (let i = 0; i < 4; i++) { const g = (i / 4) * Math.PI + lot * 3, x = Math.cos(g) * R * 0.88, y = Math.sin(g) * R * 0.88; f.beam([a - x, b, R - y], [a + x, b, R + y], 0.022, wood, 1, 3); }
    f.beam([a, b - 0.13, R], [a, b + 0.13, R], 0.07, tone(wood, 0.8), 1, 6);
  };
  for (const s of [-0.62, 0.62]) { wheel(0.75, s, 0.36); wheel(-0.8, s, 0.43); }
  f.beam([0.75, -0.6, 0.36], [0.75, 0.6, 0.36], 0.05, wood, 1); f.beam([-0.8, -0.6, 0.43], [-0.8, 0.6, 0.43], 0.05, wood, 1); f.beam([-1.1, 0, 0.5], [1, 0, 0.45], 0.05, wood, 1);
  /* the body: a floor, low slanting sides of poles */
  f.box(-1.25, 1.1, -0.42, 0.42, 0.52, 0.6, tone(wood, 1.05), 1);
  for (const s of [-1, 1]) { for (const h of [0.72, 0.9]) f.beam([-1.3, s * (0.44 + (h - 0.6) * 0.4), h], [1.15, s * (0.44 + (h - 0.6) * 0.3), h - 0.02], 0.026, wood, 1, 3); for (const a of [-1.15, -0.4, 0.35, 1]) f.beam([a, s * 0.41, 0.56], [a, s * 0.57, 0.96], 0.024, wood, 1, 3); }
  for (const s of [-1, 1]) f.beam([0.75, s * 0.42, 0.4], [3.05, s * 0.33, 0.06], 0.032, wood, 1, 4);
}

/** A well by the street with its sweep: a log crib, a forked post, a pole weighted at its butt, the bucket's rod. */
export function well(m: Faces, height: Height, x: number, z: number, yaw: number): void {
  const f = new Frame(m, x, z, yaw, height(x, z));
  for (const [a0, a1, b0, b1] of [[-0.75, 0.75, -0.75, -0.6], [-0.75, 0.75, 0.6, 0.75], [-0.75, -0.6, -0.6, 0.6], [0.6, 0.75, -0.6, 0.6]] as const) f.box(a0, a1, b0, b1, -0.4, 0.9, LOG, 1);
  f.box(-0.6, 0.6, -0.6, 0.6, 0, 0.35, DARK, 1);
  f.box(3.05, 3.3, -0.13, 0.13, -0.3, 4.1, OLD, 1);
  const beam = (p: [number, number], q: [number, number], t: number, rgb: RGB): void => {
    const V = (v: [number, number], b: number, up: number): THREE.Vector3 => f.at(v[0], b, v[1] + up);
    for (const b of [-t, t]) { const o = [V(p, b, -t), V(q, b, -t), V(q, b, t), V(p, b, t)] as const; if (b < 0) m.quad(o[3], o[2], o[1], o[0], rgb, 1); else m.quad(o[0], o[1], o[2], o[3], rgb, 1); }
    m.quad(V(p, -t, t), V(q, -t, t), V(q, t, t), V(p, t, t), rgb, 1); m.quad(V(p, t, -t), V(q, t, -t), V(q, -t, -t), V(p, -t, -t), rgb, 1);
  };
  beam([5.6, 2.5], [0.05, 6.1], 0.07, OLD); beam([5.5, 2.4], [6.0, 2.15], 0.2, tone(OLD, 0.8)); beam([0.02, 6.1], [0.0, 1.3], 0.025, OLD);
}

/** A village church, its altar to the east (+x): two tiers of windows, an apse, one dome on its drum, a refectory, a belfry in tiers, the
 *  churchyard's low wall with a gate. The type is the common one of the time about Moscow; the plan gives its place alone. */
export function church(m: Faces, height: Height, x: number, z: number): void {
  const f = new Frame(m, x, z, 0, Math.min(height(x - 22, z), height(x, z), height(x + 11, z)) - 0.1), down = -2;
  const strip = (a0: number, a1: number, b0: number, b1: number, h0: number, h1: number, d = 0.18): void => f.box(a0 - d, a1 + d, b0 - d, b1 + d, h0, h1, LIME, 3);
  const cross = (a: number, b: number, h: number, k = 1): void => { f.box(a - 0.05 * k, a + 0.05 * k, b - 0.05 * k, b + 0.05 * k, h, h + 2 * k, GILT, 4); f.box(a - 0.04 * k, a + 0.04 * k, b - 0.55 * k, b + 0.55 * k, h + 1.25 * k, h + 1.36 * k, GILT, 4); f.box(a - 0.04 * k, a + 0.04 * k, b - 0.3 * k, b + 0.3 * k, h + 1.6 * k, h + 1.69 * k, GILT, 4); };
  const onion = (a: number, b: number, h: number, r: number, rgb: RGB): void => f.turn(a, b, [[r * 0.78, h], [r * 1.0, h + r * 0.35], [r * 1.08, h + r * 0.7], [r * 0.92, h + r * 1.15], [r * 0.55, h + r * 1.6], [r * 0.22, h + r * 1.95], [r * 0.08, h + r * 2.3], [0, h + r * 2.45]], 14, rgb, 4);
  const hip = (a0: number, a1: number, b0: number, b1: number, h: number, up: number, keep: number): void => {
    const A = [f.at(a0, b0, h), f.at(a1, b0, h), f.at(a1, b1, h), f.at(a0, b1, h)], ca = (a0 + a1) / 2, cb = (b0 + b1) / 2, B = [f.at(ca - keep, cb - keep, h + up), f.at(ca + keep, cb - keep, h + up), f.at(ca + keep, cb + keep, h + up), f.at(ca - keep, cb + keep, h + up)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; m.quad(A[j]!, A[i]!, B[i]!, B[j]!, IRON, 4); }
  };
  /* the nave: a cube in two tiers, pilasters at its corners, a cornice, four slopes of iron */
  f.box(-6.5, 6.5, -6.5, 6.5, down, 11, LIME, 3, false);
  strip(-6.5, 6.5, -6.5, 6.5, down, 0.7, 0.25); strip(-6.5, 6.5, -6.5, 6.5, 5.3, 5.65); strip(-6.5, 6.5, -6.5, 6.5, 10.5, 11, 0.35);
  for (const a of [-6.2, 6.2]) for (const b of [-6.2, 6.2]) f.box(a - 0.5, a + 0.5, b - 0.5, b + 0.5, 0.7, 10.5, LIME, 3);
  for (const s of [-1, 1]) for (const a of [-3.7, 0, 3.7]) { f.window(a, s * 6.5, s, 2, 0.95, 2.1, LIME, 3); f.window(a, s * 6.5, s, 6.9, 0.95, 2.1, LIME, 3); }
  for (const b of [-3.7, 3.7]) f.window(b, 6.5, 1, 7.4, 0.9, 1.7, LIME, 3, true);
  hip(-6.95, 6.95, -6.95, 6.95, 11, 2.3, 2.1);
  f.turn(0, 0, [[2.1, 12.6], [2.1, 16.4], [2.35, 16.4], [2.35, 16.7], [0, 16.8]], 12, LIME, 3);
  for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2, w = new Frame(m, x + Math.cos(t) * 2.03, z + Math.sin(t) * 2.03, t, f.y0); w.box(0, 0.09, -0.3, 0.3, 13.7, 15.7, GLASS, 4); }
  onion(0, 0, 16.7, 2.35, IRON); cross(0, 0, 22.2, 1.15);
  /* the apse and the refectory */
  f.turn(6.4, 0, [[4.4, down], [4.4, 5.6], [4.7, 5.6], [4.7, 5.95]], 10, LIME, 3, true); f.turn(6.4, 0, [[4.8, 5.95], [0, 8.1]], 10, IRON, 4, true);
  for (const t of [-0.75, 0, 0.75]) { const w = new Frame(m, x + 6.4 + Math.cos(t) * 4.36, z + Math.sin(t) * 4.36, t, f.y0); w.box(0, 0.07, -0.52, 0.52, 1.95, 4.1, LIME, 3); w.box(0, 0.1, -0.4, 0.4, 2.1, 3.95, GLASS, 4); }
  f.box(-15.5, -6.4, -5, 5, down, 5, LIME, 3, false); strip(-15.5, -6.6, -5, 5, down, 0.6, 0.2); strip(-15.5, -6.6, -5, 5, 4.65, 5, 0.25);
  f.roof(-15.5, -6.5, -5, 5, 5, 2.3, 0.4, 0, 0.1, IRON, 4, IRON);
  f.gable(-15.5, -5, 5, 5, 2.3, -1, LIME, 3);
  for (const s of [-1, 1]) for (const a of [-13.4, -8.5]) f.window(a, s * 5, s, 1.7, 0.95, 1.9, LIME, 3);
  for (const s of [-1, 1]) { f.box(-11.6, -10.2, Math.min(s * 5, s * 5.08), Math.max(s * 5, s * 5.08), 0.4, 3.1, tone(PLANK, 0.6), 1); f.box(-12.2, -9.6, Math.min(s * 5, s * 6.3), Math.max(s * 5, s * 6.3), down, 0.4, SHADE, 3); }
  /* the belfry: two square tiers and an eight-sided one, open where the bells hang, a small dome */
  f.box(-21.5, -15.4, -3.05, 3.05, down, 8.5, LIME, 3, false); strip(-21.5, -15.4, -3.05, 3.05, down, 0.7, 0.2); strip(-21.5, -15.4, -3.05, 3.05, 8.1, 8.6, 0.3);
  f.box(-20.9, -16, -2.45, 2.45, 8.6, 14, LIME, 3, false); strip(-20.9, -16, -2.45, 2.45, 13.6, 14.05, 0.3);
  f.box(-21.58, -21.5, -0.85, 0.85, 0.3, 3.3, tone(PLANK, 0.6), 1); f.window(0, -21.5, -1, 5, 0.8, 1.5, LIME, 3, true);
  const arch = (a: number, b: number, out: number, end: boolean, w: number, h0: number, h1: number): void => {
    const pts: [number, number][] = [[-w, h0], [w, h0], [w, h1 - w]]; for (let i = 1; i < 6; i++) { const t = (i / 6) * Math.PI; pts.push([Math.cos(t) * w, h1 - w + Math.sin(t) * w]); } pts.push([-w, h1 - w]);
    const P = ([u, h]: [number, number]): THREE.Vector3 => (end ? f.at(a + out * 0.03, b + u, h) : f.at(a + u, b + out * 0.03, h));
    for (let i = 1; i < pts.length - 1; i++) m.tri(P(pts[0]!), P(pts[i]!), P(pts[i + 1]!), DARK, 3);
  };
  for (const s of [-1, 1]) { arch(-18.45, s * 2.45, s, false, 0.95, 9.4, 13); arch(s < 0 ? -20.9 : -16, 0, s, true, 0.95, 9.4, 13); }
  f.turn(-18.45, 0, [[2.15, 14], [2.15, 18], [2.45, 18], [2.45, 18.35]], 8, LIME, 3);
  for (let i = 0; i < 4; i++) { const t = (i / 4) * Math.PI * 2, w = new Frame(m, x - 18.45 + Math.cos(t) * 1.97, z + Math.sin(t) * 1.97, t, f.y0); w.box(0, 0.06, -0.5, 0.5, 14.8, 17.2, DARK, 3); w.turn(0.18, 0, [[0.36, 15.3], [0.2, 15.75], [0.12, 16]], 7, [0.42, 0.34, 0.18], 4); }
  f.turn(-18.45, 0, [[2.6, 18.35], [2.1, 19.7], [1, 20.5], [0.62, 20.7], [0.62, 21.9]], 8, IRON, 4);
  onion(-18.45, 0, 21.9, 0.85, IRON); cross(-18.45, 0, 23.9, 0.9);
  /* the churchyard: a low white wall with its gate to the west, wooden crosses among the grass */
  const wall = (ax: number, az: number, bx: number, bz: number): void => {
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 5)), yaw = Math.atan2(bz - az, bx - ax), l = Math.hypot(bx - ax, bz - az) / n;
    for (let i = 0; i < n; i++) {
      const px = x + ax + ((bx - ax) * i) / n, pz = z + az + ((bz - az) * i) / n, w = new Frame(m, px, pz, yaw, Math.min(height(px, pz), height(px + Math.cos(yaw) * l, pz + Math.sin(yaw) * l)));
      w.box(0, l, -0.18, 0.18, -0.8, 1.25, SHADE, 3); w.box(-0.32, 0.32, -0.32, 0.32, -0.8, 1.75, LIME, 3); w.turn(0, 0, [[0.42, 1.75], [0, 2.2]], 4, IRON, 4);
    }
  };
  wall(-30, -17, 19, -17); wall(19, -17, 19, 17); wall(19, 17, -30, 17); wall(-30, 17, -30, 2.4); wall(-30, -2.4, -30, -17);
  for (const b of [-2.4, 2.4]) { const g = new Frame(m, x - 30, z + b, 0, height(x - 30, z + b)); g.box(-0.55, 0.55, -0.55, 0.55, -0.6, 3.1, LIME, 3); g.turn(0, 0, [[0.8, 3.1], [0, 4.1]], 4, IRON, 4); }
  for (let i = 0; i < 16; i++) {
    const a = -26 + rnd(i, 3.1) * 42, b = (i % 2 ? 1 : -1) * (9.5 + rnd(i, 7.7) * 5.5), g = new Frame(m, x + a, z + b, (rnd(i, 1.9) - 0.5) * 0.5, height(x + a, z + b)), t = 1.1 + rnd(i, 5.3) * 0.6;
    g.box(-0.05, 0.05, -0.05, 0.05, -0.2, t, OLD, 1); g.box(-0.04, 0.04, -0.34, 0.34, t * 0.68, t * 0.68 + 0.09, OLD, 1);
  }
}
