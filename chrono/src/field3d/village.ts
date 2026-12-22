/* field3d/village.ts — a Russian village of 1812 on a field (BOARD L-20): log izbas gable-end to the street, each with its entry, a
   covered yard behind, a gate, a kitchen garden in a wattle fence and a barn; a well with a sweep; a church with its churchyard.

   A plan of the time marks where a village and its church stood, no more. How many houses there were, how each looked and how the
   church looked is reconstruction after the common types of central Russia, and the page says so. Everything here is triangles for the
   works' one mesh (field3d/works.ts), in its kinds: 1 logs and planks, 2 thatch, 3 lime-washed walls, 4 metal and glaze. */
import * as THREE from 'three';

type RGB = [number, number, number];
/** where the triangles go (field3d/works.ts Mesh) */
export interface Faces {
  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, rgb: RGB, k: number): void;
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, rgb: RGB, k: number): void;
}
type Height = (x: number, z: number) => number;

const LOG: RGB = [0.42, 0.35, 0.27], OLD: RGB = [0.37, 0.33, 0.28], PLANK: RGB = [0.4, 0.33, 0.25], TRIM: RGB = [0.56, 0.47, 0.34], DARK: RGB = [0.13, 0.11, 0.09];
const THATCH: RGB = [0.5, 0.44, 0.31], EAVE: RGB = [0.36, 0.31, 0.21], HAY: RGB = [0.62, 0.54, 0.33], GLASS: RGB = [0.1, 0.12, 0.14], WATTLE: RGB = [0.36, 0.3, 0.22];
const LIME: RGB = [0.87, 0.85, 0.79], SHADE: RGB = [0.78, 0.76, 0.7], IRON: RGB = [0.27, 0.35, 0.29], GILT: RGB = [0.8, 0.65, 0.24];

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
  /** a gable roof along `a` over a0…a1, b0…b1: slopes of a given thickness, overhanging by `out` at the eaves and `front` at the ends */
  roof(a0: number, a1: number, b0: number, b1: number, h: number, rise: number, out: number, front: number, thick: number, rgb: RGB, k: number, edge: RGB): void {
    const mid = (b0 + b1) / 2, half = (b1 - b0) / 2, drop = (rise * out) / half;
    for (const s of [-1, 1]) {
      const e = mid + s * (half + out), lo = h - drop, hi = h + rise, A = a0 - front, B = a1 + front, P = (a: number, up: number, eave: boolean): THREE.Vector3 => this.at(a, eave ? e : mid, (eave ? lo : hi) + up);
      const f = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, t: THREE.Vector3, c: RGB, kk: number): void => { if (s < 0) this.m.quad(p, q, r, t, c, kk); else this.m.quad(t, r, q, p, c, kk); };
      f(P(A, thick, true), P(A, thick, false), P(B, thick, false), P(B, thick, true), rgb, k);     /* the slope */
      f(P(A, 0, true), P(B, 0, true), P(B, 0, false), P(A, 0, false), edge, k);                     /* its underside */
      f(P(A, 0, true), P(A, thick, true), P(B, thick, true), P(B, 0, true), edge, k);               /* the eave */
      for (const [a, turn] of [[A, 1], [B, -1]] as const) {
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

export interface Village { x: number; z: number; houses: number; church: boolean; /** the share of stone houses (0..1) and a town's plank roofs instead of thatch */ stone?: number; town?: boolean; /** the street's direction (radians from north), when a road gives it */ yaw?: number }
type P = { x: number; z: number };
export interface Settled {
  lots: { x: number; z: number; yaw: number; seed: number; stone?: { l: number; w: number; h: number } }[];
  wells: { x: number; z: number; yaw: number }[];
  /** the street's runs, up to the churchyard and on from it */
  streets: P[][];
  /** the axes of what is built, with half its breadth: no tree and no grass there */
  shells: { pts: P[]; half: number[] }[];
}
/** Where a village's houses stand: two rows along its street — the road through it when there is one, else the slope's contour. The
 *  number of the houses and their places are a scheme. */
export function settle(v: Village, height: Height): Settled {
  const e = 12, gx = height(v.x + e, v.z) - height(v.x - e, v.z), gz = height(v.x, v.z + e) - height(v.x, v.z - e);
  const yaw = v.yaw ?? (Math.hypot(gx, gz) > 1e-3 ? Math.atan2(gx, -gz) : 0.3) + Math.PI / 2, sx = Math.sin(yaw), sz = -Math.cos(yaw);
  const per = Math.ceil(v.houses / 2), out: Settled = { lots: [], wells: [], streets: [], shells: [] };
  const on = (along: number, across: number): P => ({ x: v.x + sx * along - sz * across, z: v.z + sz * along + sx * across });
  for (let k = 0; k < v.houses; k++) {
    const side = k < per ? -1 : 1, i = k < per ? k : k - per;
    const h1 = Math.sin(k * 12.9898 + v.x) * 43758.5453, r = h1 - Math.floor(h1), h2 = Math.sin(k * 78.233 + v.z) * 43758.5453, r2 = h2 - Math.floor(h2);
    /* the houses start beyond the church's ground, when the village has one */
    const along = (i - (per - 1) / 2) * 24 + (r - 0.5) * 6 + (v.church ? Math.sign(i - (per - 1) / 2 || 1) * 45 : 0);
    if (r2 < (v.stone ?? 0)) { const p = on(along, side * (13 + r * 3)); out.lots.push({ ...p, yaw: yaw + Math.PI / 2 + (r - 0.5) * 0.06, seed: k, stone: { l: 13 + r * 7, w: 9 + r2 * 20, h: r > 0.45 ? 8.5 : 5.2 } }); out.shells.push({ pts: [p, { x: p.x + 0.1, z: p.z }], half: [9, 9] }); continue; }
    const p = on(along, side * (9 + r * 1.5)), turn = Math.atan2(sx * side, -sz * side) + (r - 0.5) * 0.08, q = { x: p.x + Math.cos(turn) * 19, z: p.z + Math.sin(turn) * 19 };
    out.lots.push({ ...p, yaw: turn, seed: k * 7.3 + v.x * 0.013 + v.z * 0.007 });
    out.shells.push({ pts: [p, q], half: [4.4, 4.4] });
  }
  /* a well in the street for every seven houses or so */
  const wells = Math.floor(v.houses / 7);
  for (let k = 0; k < wells; k++) out.wells.push({ ...on(((k + 0.5) / wells - 0.5) * per * 24 + (v.church ? (k ? 45 : -45) : 0) + 12, 5.5), yaw: yaw - Math.PI / 2 });
  const end = ((per - 1) / 2) * 24 + (v.church ? 45 : 0) + 22;
  if (v.houses) for (const [a, b] of v.church ? [[-end, -32], [32, end]] : [[-end, end]]) { const n = Math.ceil((b! - a!) / 12); out.streets.push(Array.from({ length: n + 1 }, (_, i) => on(a! + ((b! - a!) * i) / n, Math.sin(i * 1.7 + v.x) * 0.7))); }
  if (v.church) out.shells.push({ pts: [{ x: v.x - 21, z: v.z }, { x: v.x + 11, z: v.z }], half: [8, 8] });
  return out;
}

/** One peasant's lot. (x, z): the middle of the izba's front; `yaw`: away from the street; `seed`: the lot's own number. */
export function lot(m: Faces, height: Height, x: number, z: number, yaw: number, seed: number, o: { planks?: boolean; garden?: boolean } = {}): void {
  const r = (n: number): number => rnd(seed, n + 0.5), c = Math.cos(yaw), s = Math.sin(yaw);
  const L = 6.4 + r(1) * 1.6, w = 2.7 + r(2) * 0.4, H = 2.9 + r(3) * 0.4, rise = w * (0.8 + r(4) * 0.15), aged = 0.86 + r(5) * 0.26;
  const deep = L + 3 + 8.5 + r(6) * 2, ys = [0, deep].flatMap((a) => [-w, w].map((b) => height(x + c * a - s * b, z + s * a + c * b)));
  const f = new Frame(m, x, z, yaw, Math.min(...ys) + (Math.max(...ys) - Math.min(...ys)) * 0.35);
  const log = tone(r(7) < 0.5 ? LOG : OLD, aged), top = o.planks ? tone(PLANK, 0.8 + r(8) * 0.3) : tone(THATCH, 0.8 + r(8) * 0.35), tk = o.planks ? 1 : 2, thick = o.planks ? 0.08 : 0.3, eave = o.planks ? tone(PLANK, 0.7) : EAVE;
  const foot = -1.4;
  /* the izba: a frame of logs whose ends cross at the corners, a thatched roof, its gable to the street */
  f.box(0, L, -w, w, foot, H, log, 1, false);
  for (const a of [0.16, L - 0.16]) for (const b of [-1, 1]) f.box(a - 0.13, a + 0.13, b * w, b * (w + 0.24), foot, H - 0.05, tone(log, 0.94), 1);
  for (const b of [-w + 0.16, w - 0.16]) f.box(-0.24, 0, b - 0.13, b + 0.13, foot, H - 0.05, tone(log, 0.94), 1);
  f.gable(0, -w, w, H, rise, -1, tone(log, 1.06), 1); f.gable(L, -w, w, H, rise, 1, log, 1);
  f.roof(0, L, -w, w, H, rise, 0.55, 0.6, thick, top, tk, eave);
  f.box(-0.7, L + 0.6, -0.12, 0.12, H + rise + thick - 0.08, H + rise + thick + 0.14, tone(OLD, 0.9), 1);       /* the ridge log */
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
  const yw = w + 0.9 + r(12) * 0.6, yh = 2.35;
  f.box(e, deep, -yw, yw, foot, yh, tone(OLD, aged * 0.95), 1, false);
  f.gable(e, -yw, yw, yh, yw * 0.72, -1, tone(OLD, aged * 0.9), 1); f.gable(deep, -yw, yw, yh, yw * 0.72, 1, tone(OLD, aged * 0.9), 1);
  f.roof(L - 0.1, e, -w, w, H - 0.35, rise * 0.94, 0.45, 0.02, thick * 0.9, tone(top, 0.95), tk, eave);
  f.roof(e, deep, -yw, yw, yh, yw * 0.72, 0.5, 0.35, thick, tone(top, 0.92), tk, eave);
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
  const gate = w + 1.1, far = 11.2;
  for (const b of [gate, gate + 2.7]) { const p = on(0.4, b); new Frame(m, p[0], p[2], yaw, p[1]).box(-0.14, 0.14, -0.14, 0.14, -0.3, 2.7, tone(PLANK, 0.8), 1); }
  { const p = on(0.4, gate + 1.35), g = new Frame(m, p[0], p[2], yaw, p[1]); g.box(-0.05, 0.05, -1.2, 1.2, 0.15, 2.05, tone(PLANK, 0.9), 1); g.box(-0.16, 0.16, -1.65, 1.65, 2.45, 2.62, TRIM, 1); g.box(-0.42, 0.42, -1.75, 1.75, 2.62, 2.72, tone(PLANK, 0.7), 1); }
  run([[0.4, gate + 2.7], [0.4, far]], 1.35, tone(PLANK, 0.85), 2.2);
  if (o.garden === false) return;
  /* the kitchen garden behind: a wattle fence, a barn or a bath-house at its far end, a hayrick */
  const back = deep + 14 + r(13) * 6;
  run([[0.4, far], [back, far]], 0.85, WATTLE, 2.6); run([[deep - 0.5, -yw - 0.4], [back, -yw - 0.4], [back, far]], 0.85, WATTLE, 2.6);
  { const p = on(back - 4.5, far - 4), g = new Frame(m, p[0], p[2], yaw + (r(14) - 0.5) * 0.2, p[1]); g.box(-2, 2, -1.7, 1.7, -1, 2, tone(OLD, 0.95), 1, false); g.gable(-2, -1.7, 1.7, 2, 1.3, -1, OLD, 1); g.gable(2, -1.7, 1.7, 2, 1.3, 1, OLD, 1); g.roof(-2, 2, -1.7, 1.7, 2, 1.3, 0.4, 0.4, 0.26, THATCH, 2, EAVE); g.box(-2.06, -2, -0.45, 0.45, 0, 1.55, DARK, 1); }
  if (r(15) > 0.4) { const p = on(deep + 3 + r(16) * 3, far - 2.4); new Frame(m, p[0], p[2], 0, p[1]).turn(0, 0, [[1.25, -0.3], [1.6, 0.9], [1.45, 1.9], [0.7, 3.1], [0, 3.7]], 9, HAY, 2); }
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
