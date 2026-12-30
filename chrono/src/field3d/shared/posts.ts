/* field3d/shared/posts.ts — BOARD L-118: a battalion that holds a village does not hold it in line. Christian von Martens, a lieutenant of the
   Württemberg division (Vor fünfzig Jahren, I, Stuttgart 1862), on the suburbs of Smolensk: the Russians defended themselves «von Haus zu Haus» (17 August
   1812, S. 97), held out with his own side «in Häusern und Gärten» (S. 98), «hinter Holzbeugen standen» on the other bank while his men were spread «an der
   Hecke des Gartens», and those who waited stood in the broad street of the suburb «mit Gewehr bei Fuß» (18 August, S. 99).
   So here: for one place where a body stands among houses each man is given a post. At the corner of a house he steps out, fires and steps back behind
   the wall to load; behind a fence or a stack of wood he fires over it and loads bent down; others wait behind the houses, a company stands in its ranks in
   the street, butts on the ground. Nobody aims into a wall, nobody has a comrade before his barrel. Whose post is which is ours (a reconstruction).
   A post is a texel of a row: the figures' shader and the page (crowd.ts place(), manAt()) read the same. */
import * as THREE from 'three';
import { hash11 } from '../drill';

/** What stands on a peasant's lot, in its own frame: (a) away from the street, (b) to its right. Walls a0, a1, b0, b1; rails a0, b0, a1, b1. */
export interface House { x: number; z: number; yaw: number; walls: (readonly [number, number, number, number])[]; rails: (readonly [number, number, number, number])[];
  /** L-122: its yard's gate stands open: the way in from the street to the door, in its own frame; and the street it stands on */ home?: readonly (readonly [number, number])[]; street?: readonly { x: number; z: number }[] }
/** what a man does at his post: in the open with room to go about, in the open without it, at a corner whose wall is to his left or his right, behind what he fires over, waiting */
export const POST_KIND = { open: 0, shut: 1, left: 2, right: 3, low: 4, wait: 5 } as const;
/** how far he steps behind the corner and back from it to load, m; how low he bends behind a fence, m; the row's length and the rows */
export const HIDE = { side: 0.75, back: 0.35 } as const, BEND = 0.3, POSTS = 1024, POST_ROWS = 64;
/** the seconds of his round (c from 0 to P): the shot is at 1.2; gone behind the wall by `in`, out again by `out` before the next */
export const DUCK = { from: 2.1, in: 3.3, back: 3.4, out: 1.9 } as const;
export const hidden = (c: number, P: number): number => { const s = (a: number, b: number): number => { const k = Math.min(1, Math.max(0, (c - a) / (b - a))); return k * k * (3 - 2 * k); }; return s(DUCK.from, DUCK.in) - s(P - DUCK.back, P - DUCK.out); };

/** One body that looks for its posts: where it stands and its front; how many men, and of its officers, sergeants and colour party; where each would stand
 *  without the houses, in its own frame; `reach` — how far from there he goes to a shelter, m (a skirmisher; Infinity: the whole battalion goes into the houses) */
export interface Seeker { x: number; z: number; yaw: number; men: number; extras: number; party: number; seed: number; reach: number; slot(n: number): { x: number; z: number; turn?: number } }
export interface Posted { /** x, z, turn, kind for each man in the body's own frame; its extras from the end of the row */ row: Float32Array; box: [number, number, number, number]; /** how many fire, wait, and stand in the open */ fire: number; wait: number; open: number }

const BARREL = 24;   // m before a barrel where no comrade stands (ours)
const CELL = 0.4, SEE = 45, AHEAD = SEE + 2, TURNS = [0, 0.16, -0.16, 0.33, -0.33, 0.5, -0.5] as const, SIN = TURNS.map(Math.sin), COS = TURNS.map(Math.cos);
const FAR = 220;    // a body farther than this from every house has nothing to do with them
const NEAR = 60;   // a house farther than this from the ground of the body is nothing to it

/* the company that keeps its ranks in the street: files, ranks to a platoon, platoons one behind another, m between files, ranks and platoons (ours) */
const KEEPS = { share: 0.26, files: 12, ranks: 3, file: 0.62, rank: 0.75, gap: 1.6 } as const;
/* how many wait behind one house, and how far from the wall */
const KNOT = 46, SHADE = 13;
/* the least share of a battalion that must find something to fire from, and the fewest houses it holds this way (ours) */
const LEAST = 0.07, HAMLET = 2;

/** the ground about one body in cells of its own frame: 1 — a wall, 2 — what a man fires over */
class Ground2 {
  readonly nu: number; readonly nv: number; readonly what: Uint8Array; readonly body: Uint8Array; readonly lane: Uint8Array; /** where men stand in their ranks: nobody fires through them */ readonly mass: Uint8Array;
  walls = 0;
  /** the cells anything stands on; `edge()` — those of them with free ground beside them */
  private readonly full: number[] = [];
  edge(): number[] { const { nv, what } = this, n = what.length; return this.full.filter((o) => { const j = o % nv; return j === 0 || j === nv - 1 || o < nv || o >= n - nv || !what[o - 1] || !what[o + 1] || !what[o - nv] || !what[o + nv]; }); }
  constructor(readonly u0: number, u1: number, readonly v0: number, v1: number) {
    this.nu = Math.ceil((u1 - u0) / CELL); this.nv = Math.ceil((v1 - v0) / CELL);
    this.what = new Uint8Array(this.nu * this.nv); this.body = new Uint8Array(this.nu * this.nv); this.lane = new Uint8Array(this.nu * this.nv); this.mass = new Uint8Array(this.nu * this.nv);
  }
  at(u: number, v: number): number { const i = Math.floor((u - this.u0) / CELL), j = Math.floor((v - this.v0) / CELL); return i < 0 || j < 0 || i >= this.nu || j >= this.nv ? -1 : i * this.nv + j; }
  /** a slanting box filled: its middle, the way of its length, half its length and half its breadth */
  fill(u: number, v: number, cu: number, cv: number, hl: number, hb: number, what: number): void {
    const R = Math.abs(cu) * hl + Math.abs(cv) * hb, Q = Math.abs(cv) * hl + Math.abs(cu) * hb;
    for (let a = Math.max(0, Math.floor((u - R - this.u0) / CELL)); a <= Math.min(this.nu - 1, Math.floor((u + R - this.u0) / CELL)); a++) for (let b = Math.max(0, Math.floor((v - Q - this.v0) / CELL)); b <= Math.min(this.nv - 1, Math.floor((v + Q - this.v0) / CELL)); b++) {
      const du = this.u0 + (a + 0.5) * CELL - u, dv = this.v0 + (b + 0.5) * CELL - v;
      if (Math.abs(du * cu + dv * cv) <= hl + CELL * 0.5 && Math.abs(-du * cv + dv * cu) <= hb + CELL * 0.35) { const o = a * this.nv + b; if (this.what[o] !== 1) { if (!this.what[o]) this.full.push(o); this.what[o] = what; if (what === 1) this.walls++; } }
    }
  }
  /** no man stands within a hand of a wall or in a fence */
  widen(): void {
    const { nu, nv, what, body } = this; for (const o of this.full) body[o] = 1;
    for (const o of this.edge()) { const a = Math.floor(o / nv), b = o % nv, wall = what[o] === 1; for (let p = Math.max(0, a - 1); p <= Math.min(nu - 1, a + 1); p++) for (let q = Math.max(0, b - 1); q <= Math.min(nv - 1, b + 1); q++) if (wall || p === a || q === b) body[p * nv + q] = 1; }
  }
  free(u: number, v: number): boolean { const o = this.at(u, v); return o >= 0 && !this.body[o]; }
  /** how far a ball flies from here before a wall, m; close by looked at twice as finely, so that no corner slips between (L-128) */
  sees(u: number, v: number, s: number, c: number, far = SEE): number { for (let d = CELL; d < far; d += d < 8 ? CELL / 2 : CELL) { const o = this.at(u + s * d, v - c * d); if (o < 0) return far; if (this.what[o] === 1) return d; } return far; }
}

/** The posts of bodies that stand near each other: in turn, no two men on one place. Null for a body the ground offers too little. */
export function nooksOf(all: readonly Seeker[], houses: readonly House[]): (Posted | null)[] {
  /* who stands where already, by square metres; and the same by squares of eight metres, for the long look along a barrel */
  const stood = new Map<number, { x: number; z: number }[]>(), wide = new Map<number, { x: number; z: number }[]>(), key = (x: number, z: number): number => (Math.floor(x) + 32768) * 65536 + Math.floor(z) + 32768;
  const near = (x: number, z: number, d: number): boolean => { for (let a = Math.floor(x - d); a <= Math.floor(x + d); a++) for (let b = Math.floor(z - d); b <= Math.floor(z + d); b++) { const l = stood.get(key(a, b)); if (l) for (const q of l) if ((q.x - x) ** 2 + (q.z - z) ** 2 < d * d) return true; } return false; };
  /* the barrels of all who fire, of whichever body: nobody stands in one's way, and nobody aims at a comrade's back (the first BARREL m of it, a shoulder's width) */
  const barrels: { x: number; z: number; s: number; c: number }[] = [];
  const inWay = (x: number, z: number, b: (typeof barrels)[number]): boolean => { const dx = x - b.x, dz = z - b.z, on = dx * b.s - dz * b.c; return on > 0.2 && on < BARREL && Math.abs(dx * b.c + dz * b.s) < 0.45; };
  const before = (x: number, z: number): boolean => barrels.some((b) => inWay(x, z, b));
  const blocked = (x: number, z: number, yaw: number): boolean => { const b = { x, z, s: Math.sin(yaw), c: Math.cos(yaw) }; for (let i = Math.floor((x + Math.min(0, b.s * BARREL) - 0.5) / 8); i <= Math.floor((x + Math.max(0, b.s * BARREL) + 0.5) / 8); i++) for (let j = Math.floor((z - Math.max(0, b.c * BARREL) - 0.5) / 8); j <= Math.floor((z - Math.min(0, b.c * BARREL) + 0.5) / 8); j++) { const l = wide.get(key(i, j)); if (l) for (const e of l) if (inWay(e.x, e.z, b)) return true; } return false; };
  const enter = (m: typeof stood, k: number, w: { x: number; z: number }): void => { const l = m.get(k); if (l) l.push(w); else m.set(k, [w]); }, leave = (m: typeof stood, k: number, w: { x: number; z: number }): void => { const l = m.get(k)!; l.splice(l.findIndex((e) => e.x === w.x && e.z === w.z), 1); };
  let tight = false;   // whether the last one asked for had something to fire from and too little room behind it
  const lodge = (q: Seeker, roomy: boolean): Posted | null => {
    const had = barrels.length; tight = false;
    const c = Math.cos(q.yaw), s = Math.sin(q.yaw), slots = Array.from({ length: q.men }, (_, n) => q.slot(n)), whole = q.reach === Infinity;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity; for (const p of slots) { u0 = Math.min(u0, p.x); u1 = Math.max(u1, p.x); v0 = Math.min(v0, p.z); v1 = Math.max(v1, p.z); }
    const room = whole ? { u0: u0 - 14, u1: u1 + 14, v0: v0 - 34, v1: v1 + 52 } : { u0: u0 - q.reach, u1: u1 + q.reach, v0: v0 - q.reach, v1: v1 + q.reach };
    const about = houses.filter((h) => { const x = h.x - q.x, z = h.z - q.z, u = x * c + z * s, v = -x * s + z * c; return u > room.u0 - NEAR && u < room.u1 + NEAR && v > room.v0 - NEAR - 20 && v < room.v1 + 30; });
    if (!about.length || (whole && about.filter((h) => { const [a0, a1, b0, b1] = h.walls[0] ?? [0, 0, 0, 0], a = (a0 + a1) / 2, b = (b0 + b1) / 2, hc = Math.cos(h.yaw), hs = Math.sin(h.yaw), x = h.x + a * hc - b * hs - q.x, z = h.z + a * hs + b * hc - q.z, u = x * c + z * s, v = -x * s + z * c; return u > room.u0 - 8 && u < room.u1 + 8 && v > room.v0 - 8 && v < room.v1 + 8; }).length < HAMLET)) return null;
    const g = new Ground2(room.u0 - AHEAD * 0.5, room.u1 + AHEAD * 0.5, room.v0 - AHEAD, room.v1 + 4);
    for (const h of about) {
      const t = h.yaw - q.yaw, cu = Math.cos(t), cv = Math.sin(t), x = h.x - q.x, z = h.z - q.z, u = x * c + z * s, v = -x * s + z * c;
      for (const [a0, b0, a1, b1] of h.rails) { const a = (a0 + a1) / 2, b = (b0 + b1) / 2, l = Math.hypot(a1 - a0, b1 - b0), e = Math.atan2(b1 - b0, a1 - a0); g.fill(u + cu * a - cv * b, v + cv * a + cu * b, Math.cos(t + e), Math.sin(t + e), l / 2, 0.08, 2); }
      for (const [a0, a1, b0, b1] of h.walls) { const a = (a0 + a1) / 2, b = (b0 + b1) / 2; g.fill(u + cu * a - cv * b, v + cv * a + cu * b, cu, cv, (a1 - a0) / 2, (b1 - b0) / 2, 1); }
    }
    if (whole && !g.walls) return null;
    g.widen();
    const world = (u: number, v: number): { x: number; z: number } => ({ x: q.x + c * u - s * v, z: q.z + s * u + c * v });
    /* where one can fire from under cover: a step off the edge of a wall, or before what one fires over */
    interface Cand { u: number; v: number; turn: number; kind: number; lot: number }
    const cands: Cand[] = [];
    const i0 = Math.floor((room.u0 - g.u0) / CELL), i1 = Math.floor((room.u1 - g.u0) / CELL), j0 = Math.floor((room.v0 - g.v0) / CELL), j1 = Math.floor((room.v1 - g.v0) / CELL);
    const rnd = (n: number): number => hash11(Math.fround(q.seed * 7.13 + n * 0.0137));
    /* only the ground close about what stands there is looked at */
    const close = new Uint8Array(g.nu * g.nv);
    for (const o of g.edge()) { const i = Math.floor(o / g.nv), j = o % g.nv; for (let a = Math.max(0, i0, i - 3); a <= Math.min(g.nu - 1, i1, i + 3); a++) for (let b = Math.max(0, j0, j - 1); b <= Math.min(g.nv - 1, j1, j + 4); b++) close[a * g.nv + b] = 1; }
    for (let i = Math.max(0, i0); i <= Math.min(g.nu - 1, i1); i++) for (let j = Math.max(0, j0); j <= Math.min(g.nv - 1, j1); j++) {
      const o = i * g.nv + j; if (!close[o] || g.body[o] || ((i + j) & 1)) continue;
      const u = g.u0 + (i + 0.5) * CELL, v = g.v0 + (j + 0.5) * CELL;
      for (let t = 0; t < TURNS.length; t++) {
        const st = SIN[t]!, ct = COS[t]!; let kind = -1;
        for (let d = 0.4; d < 1 && kind < 0; d += 0.2) { const w = g.at(u + st * d, v - ct * d); if (w >= 0 && g.what[w] === 2) kind = POST_KIND.low; }
        /* (to his right: (cos, sin) in the frame whose forward is (sin, −cos)) */
        for (let e = -1; e <= 1; e += 2) if (kind < 0) { const hu = u + e * ct * HIDE.side - st * HIDE.back, hv = v + e * st * HIDE.side + ct * HIDE.back; if (g.free(hu, hv) && g.sees(hu, hv, st, ct, 2.4) < 2.4) kind = e < 0 ? POST_KIND.left : POST_KIND.right; }
        if (kind >= 0 && g.sees(u, v, st, ct) >= SEE) { cands.push({ u, v, turn: TURNS[t]!, kind, lot: rnd(o % 100003) }); break; }
      }
    }
    if (whole && cands.length < q.men * LEAST) return null;
    cands.sort((a, b) => a.lot - b.lot || a.u - b.u || a.v - b.v);
    const posts: { u: number; v: number; turn: number; kind: number }[] = [], fires: Cand[] = [];
    const put = (u: number, v: number, turn: number, kind: number): void => { const w = world(u, v); enter(stood, key(w.x, w.z), w); enter(wide, key(w.x / 8, w.z / 8), w); posts.push({ u, v, turn, kind }); };
    /* nobody before his barrel, he before nobody's */
    const clear = (u: number, v: number, turn: number): boolean => {
      const o = g.at(u, v); if (o < 0 || g.lane[o]) return false;
      const st = Math.sin(turn), ct = Math.cos(turn);
      for (let d = 0.6; d < SEE; d += CELL) { const k = g.at(u + st * d, v - ct * d); if (k < 0) break; if (g.mass[k]) return false; }
      return !fires.some((f) => { const du = f.u - u, dv = f.v - v, along = du * st - dv * ct; return along > 0 && along < SEE && Math.abs(du * ct + dv * st) < 0.7; });
    };
    const lane = (f: Cand): void => { const st = Math.sin(f.turn), ct = Math.cos(f.turn); for (let d = 0.8; d < SEE; d += CELL) for (const e of [-0.5, 0, 0.5]) { const o = g.at(f.u + st * d + ct * e, f.v - ct * d + st * e); if (o >= 0) g.lane[o] = 1; } };
    const aims = (w: { x: number; z: number }, turn: number): void => { barrels.push({ ...w, s: Math.sin(q.yaw + turn), c: Math.cos(q.yaw + turn) }); };
    const take = (f: Cand): void => { fires.push(f); lane(f); put(f.u, f.v, f.turn, f.kind); aims(world(f.u, f.v), f.turn); };
    const fits = (w: { x: number; z: number }, f: { turn: number; kind: number }, d: number): boolean => !near(w.x, w.z, d) && !before(w.x, w.z) && !blocked(w.x, w.z, q.yaw + f.turn);
    const apart = (kind: number, lot: number): number => (kind === POST_KIND.low ? 0.85 + 1.7 * lot * lot : 1.05);
    const row = new Float32Array(POSTS * 4), fill = (n: number, p: { u: number; v: number; turn: number; kind: number }): void => { row.set([p.u, p.v, p.turn, p.kind], n * 4); };
    let wait = 0, open = 0;
    if (whole) {
      /* a company in its ranks where the street is broad enough, behind the middle of the battalion; one with no street of its own has none in its ranks, unless the houses cannot hide it all (`roomy`) */
      const formed = Math.min(Math.round(q.men * KEEPS.share), KEEPS.files * KEEPS.ranks * 4), per = KEEPS.files * KEEPS.ranks, deep = Math.ceil(formed / per) * (KEEPS.ranks * KEEPS.rank + KEEPS.gap), half = (KEEPS.files * KEEPS.file) / 2 + 0.6;
      let spot: { u: number; v: number } | null = null, worst = Infinity;
      const sides = new Uint8Array(g.nu * g.nv), W = Math.round(17 / CELL);
      for (let j = 0; j < g.nv; j++) { let l = -1e9; const right = new Int32Array(g.nu); for (let i = g.nu - 1, r = 1e9; i >= 0; i--) { if (g.what[i * g.nv + j] === 1) r = i; right[i] = r; } for (let i = 0; i < g.nu; i++) { if (g.what[i * g.nv + j] === 1) l = i; if (i - l < W && right[i]! - i < W) sides[i * g.nv + j] = 1; } }
      for (let u = room.u0 + half; u <= room.u1 - half; u += 1) for (let v = Math.max(room.v0, 4); v <= room.v1 - deep; v += 1.5) {
        /* (in the street: a house on either hand) */
        const o = g.at(u, v + deep / 2); const cost = Math.abs(u - (room.u0 + room.u1) / 2) * 0.35 + Math.abs(v - 18) + (o >= 0 && sides[o]! ? 0 : 60); if (cost >= worst || (cost >= 60 && !roomy)) continue;
        let ok = true; for (let a = -half; a <= half + 0.01 && ok; a += half / 5) for (let b = -0.8; b <= deep && ok; b += 0.7) { if (!g.free(u + a, v + b)) ok = false; else if (b < 1 || b > deep - 1) { const w = world(u + a, v + b); ok = !near(w.x, w.z, 1) && !before(w.x, w.z); } }
        if (ok) { spot = { u, v }; worst = cost; }
      }
      const ranks: { u: number; v: number; turn: number; kind: number }[] = [];
      const inRank = (at: { u: number; v: number }, k: number): { u: number; v: number } => {
        const pl = Math.floor(k / per), m = k % per, r = m % KEEPS.ranks, f = Math.floor(m / KEEPS.ranks), u = at.u + (f - (KEEPS.files - 1) / 2) * KEEPS.file + (rnd(k + 11) - 0.5) * 0.14, v = at.v + pl * (KEEPS.ranks * KEEPS.rank + KEEPS.gap) + r * KEEPS.rank + (rnd(k + 611) - 0.5) * 0.13;
        return { u, v };
      };
      if (spot) for (let k = 0; k < formed; k++) {
        const { u, v } = inRank(spot, k);
        put(u, v, (rnd(k + 1211) - 0.5) * 0.1, POST_KIND.wait); ranks.push(posts.at(-1)!);
        for (const a of [-0.4, 0, 0.4]) { const o = g.at(u + a, v); if (o >= 0) g.mass[o] = 1; }
      }
      const most = ranks.length + Math.round(q.men * 0.45);
      for (const f of cands) { if (posts.length >= most) break; if (clear(f.u, f.v, f.turn) && fits(world(f.u, f.v), f, apart(f.kind, rnd(f.lot * 977)))) take(f); }
      /* the others behind the houses: a wall before each, and a shoulder of it on either side; nearer to the wall first, in knots */
      const shade: { u: number; v: number; rank: number; by: number }[] = [], K = Math.ceil(0.9 / CELL);
      const cover = new Float32Array(g.nu * g.nv).fill(99), whose = new Int32Array(g.nu * g.nv);
      for (let i = 0; i < g.nu; i++) for (let j = 1, d = 99, h = 0; j < g.nv; j++) { const o = i * g.nv + j; if (g.what[o] === 1) { d = 0; h = Math.floor(i / 28) * 1000 + Math.floor(j / 22); } else d += CELL; cover[o] = d; whose[o] = h; }
      for (let i = Math.max(K, i0); i <= Math.min(g.nu - 1 - K, i1); i++) for (let j = j0; j <= j1; j++) {
        const o = i * g.nv + j; if (g.body[o] || g.lane[o] || cover[o]! > SHADE || cover[(i - K) * g.nv + j]! > SHADE + 2 || cover[(i + K) * g.nv + j]! > SHADE + 2) continue;
        const u = g.u0 + (i + 0.5 + (rnd(o % 99991) - 0.5) * 0.7) * CELL, v = g.v0 + (j + 0.5 + (rnd((o * 3) % 99991) - 0.5) * 0.7) * CELL;
        shade.push({ u, v, rank: cover[o]! * (0.7 + 0.6 * rnd(Math.floor(u / 3.1) * 31 + Math.floor(v / 2.7) * 17 + 5)) + 0.5 * rnd(o % 65521), by: whose[o]! });
      }
      shade.sort((a, b) => a.rank - b.rank || a.u - b.u || a.v - b.v);
      const need0 = q.men + q.extras, need = need0 - posts.length, back: { u: number; v: number; turn: number; kind: number }[] = [];
      const many = new Map<number, number>();
      for (const [least, more, cap] of [[0.78, 0.75, KNOT], [0.7, 0.3, KNOT * 1.7]] as const) for (const p of shade) {
        if (back.length >= need) break;
        const n = many.get(p.by) ?? 0; if (n >= cap) continue;
        const w = world(p.u, p.v); if (near(w.x, w.z, least + more * rnd(p.rank * 131)) || before(w.x, w.z)) continue;
        many.set(p.by, n + 1);
        const h = rnd(p.rank * 977 + p.u), turn = h < 0.12 ? (h / 0.12 - 0.5) * 5 : (rnd(p.rank * 577 + p.v) - 0.5) * 0.9;
        put(p.u, p.v, turn, POST_KIND.wait); back.push(posts.at(-1)!);
      }
      const undo = (): null => { for (const p of posts) { const w = world(p.u, p.v); leave(stood, key(w.x, w.z), w); leave(wide, key(w.x / 8, w.z / 8), w); } barrels.length = had; tight = true; return null; };
      /* (a hamlet of two or three houses is no cover for a battalion: it keeps its line, and the line goes round them) */
      if (posts.length < q.men * (roomy ? 0.7 : 0.95) || fires.length < q.men * LEAST) return undo();
      /* the colours and who is with them stand together in the thick of one knot; the officers among those who wait */
      const extra: typeof posts = [], given = new Set<object>(), grab = (p: (typeof posts)[number]): void => { extra.push(p); given.add(p); };
      const K6 = q.extras - q.party;
      if (back.length) {
        const mid = back.reduce((m, p) => (Math.hypot(p.u, p.v - 12) < Math.hypot(m.u, m.v - 12) ? p : m)), by = back.slice().sort((a, b) => Math.hypot(a.u - mid.u, a.v - mid.v) - Math.hypot(b.u - mid.u, b.v - mid.v)).slice(0, q.party);
        const rest = back.filter((p) => !by.includes(p)).sort((a, b) => a.u - b.u);
        for (let k = 0; k < K6; k++) { const p = rest[Math.floor(((k + 0.5) / K6) * rest.length)]; if (p) grab(p); }
        for (const p of by) grab(p);
      }
      for (let k = 0; k < q.extras; k++) if (extra[k]) fill(POSTS - 1 - k, extra[k]!); else fill(POSTS - 1 - k, { u: 0, v: 1e5, turn: 0, kind: POST_KIND.wait });
      /* the files keep their order from left to right; the last numbers, who fall first, are taken from among all of them */
      /* (who has found no wall falls in behind the company, or stands where he stood in the line, or behind it, out of the way of the balls) */
      if (spot) for (let k = formed; posts.length < need0 && k < formed + per * 3; k++) { const { u, v } = inRank(spot, k), o = g.at(u, v), w = world(u, v); if (o >= 0 && !g.body[o] && !g.lane[o] && !near(w.x, w.z, 0.5) && !before(w.x, w.z)) put(u, v, (rnd(k + 1211) - 0.5) * 0.1, POST_KIND.wait); }
      for (let n = 0; posts.length < need0 && n < q.men * 12; n++) { const p = slots[(n * 7) % q.men]!, v = p.z + 6 + Math.floor(n / q.men) * 1.1, o = g.at(p.x, v), w = world(p.x, v); if (o >= 0 && !g.body[o] && !g.lane[o] && !near(w.x, w.z, 0.6) && !before(w.x, w.z)) put(p.x, v, 0, POST_KIND.wait); }
      if (posts.length < need0) return undo();
      const left = posts.filter((p) => !given.has(p)).sort((a, b) => a.u - b.u || a.v - b.v);
      const last = Math.floor(q.men * 0.2), tail = left.filter((_, i) => Math.floor(((i + 1) * last) / left.length) > Math.floor((i * last) / left.length)), tails = new Set<object>(tail), head = left.filter((p) => !tails.has(p));
      const order = slots.map((p, n) => ({ n, x: p.x })), first = order.filter((p) => p.n < head.length).sort((a, b) => a.x - b.x || a.n - b.n), end = order.filter((p) => p.n >= head.length);
      first.forEach((p, i) => fill(p.n, head[i]!)); end.forEach((p, i) => { const k = tail[(i * 7919) % tail.length]!; fill(p.n, k); });
      wait = q.men - fires.length;
    } else {
      const left = cands.slice();
      for (let n = 0; n < q.men; n++) {
        const p = slots[n]!; let best = -1, d = q.reach;
        left.forEach((f, k) => { const e = Math.hypot(f.u - p.x, f.v - p.z); if (e < d) { if (clear(f.u, f.v, f.turn) && fits(world(f.u, f.v), f, apart(f.kind, f.lot))) { d = e; best = k; } } });
        if (best >= 0) { const f = left[best]!; left.splice(best, 1); take(f); fill(n, f); continue; }
        /* in the open: where he would stand, or the nearest clear ground with nobody before his barrel; turned from a wall if there is one before him */
        const own = (p.turn ?? 0) * 0.5, look = (u: number, v: number): number | undefined => { for (const t of TURNS) for (const e of [t + own, t]) if (g.sees(u, v, Math.sin(e), Math.cos(e)) >= SEE) return e; return undefined; };
        const good = (u: number, v: number): boolean => { if (!g.free(u, v)) return false; const t = look(u, v), w = world(u, v); return t !== undefined && fits(w, { turn: t, kind: 0 }, 0.8); };
        let u = p.x, v = p.z, ok = good(u, v); for (let r = 0.6; r < 14 && !ok; r += 0.6) for (let k = 0; k < 12 && !ok; k++) { u = p.x + Math.cos(k * 0.5236 + r) * r; v = p.z + Math.sin(k * 0.5236 + r) * r; ok = good(u, v); }
        if (!ok) { u = p.x; v = p.z; for (let r = 0.5; r < 14 && !(g.free(u, v) && !near(world(u, v).x, world(u, v).z, 0.6)); r += 0.5) for (let k = 0; k < 12 && !(g.free(u, v) && !near(world(u, v).x, world(u, v).z, 0.6)); k++) { u = p.x + Math.cos(k * 0.5236) * r; v = p.z + Math.sin(k * 0.5236) * r; } }
        const turn = ok ? look(u, v) : undefined, w = world(u, v);
        /* (one with a neighbour or a wall close by keeps to his place: `shut`) */
        let shut = near(w.x, w.z, 1); for (let a = -10; a <= 10 && !shut; a += 2) for (let b = -10; b <= 10 && !shut; b += 2) if (g.body[Math.max(0, g.at(u + a * CELL, v + b * CELL))]) shut = true;
        put(u, v, turn ?? 0, turn === undefined ? POST_KIND.wait : shut ? POST_KIND.shut : POST_KIND.open); fill(n, posts.at(-1)!); if (turn !== undefined) aims(w, turn);
        if (turn === undefined) wait++; else open++;
      }
      if (!fires.length && !wait) return null;
    }
    const box: Posted['box'] = [Infinity, -Infinity, Infinity, -Infinity]; for (const p of posts) { box[0] = Math.min(box[0], p.u); box[1] = Math.max(box[1], p.u); box[2] = Math.min(box[2], p.v); box[3] = Math.max(box[3], p.v); }
    return { row, box, fire: fires.length, wait, open };
  };
  return all.map((q) => (houses.some((h) => Math.abs(h.x - q.x) < FAR && Math.abs(h.z - q.z) < FAR) ? lodge(q, false) ?? (tight ? lodge(q, true) : null) : null));
}

/** The rows of posts the figures read: a body's row and one is its number; the row is given again to another when nobody has asked for it longest. */
export class PostRows {
  readonly data = new Float32Array(POSTS * POST_ROWS * 4);
  readonly texture = new THREE.DataTexture(this.data, POSTS, POST_ROWS, THREE.RGBAFormat, THREE.FloatType);
  private readonly rows: { of: Posted; used: number }[] = []; private readonly known = new Map<Posted, number>(); private tick = 0;
  constructor() { this.texture.minFilter = this.texture.magFilter = THREE.NearestFilter; }
  frame(): void { this.tick++; }
  rowOf(p: Posted): number {
    let at = this.known.get(p);
    if (at === undefined) {
      at = this.rows.length; if (at >= POST_ROWS) { at = 0; this.rows.forEach((q, k) => { if (q.used < this.rows[at!]!.used) at = k; }); this.known.delete(this.rows[at]!.of); }
      this.rows[at] = { of: p, used: 0 }; this.known.set(p, at); this.data.set(p.row, at * POSTS * 4); this.texture.needsUpdate = true;
    }
    this.rows[at]!.used = this.tick;
    return at + 1;
  }
  dispose(): void { this.texture.dispose(); }
}
/** a man's post; n < 0 — one of the extras */
export const postAt = (p: Posted, n: number): { x: number; z: number; turn: number; kind: number } => { const o = (n < 0 ? POSTS + n : n) * 4; return { x: p.row[o]!, z: p.row[o + 1]!, turn: p.row[o + 2]!, kind: p.row[o + 3]! }; };

/** the same for the figures' shader; the row's number stands in the unit's texel of rows (shared/around.ts) past ${1000} */
export const POST_FROM = 1000;
export const POSTS_GLSL = /* glsl */ `
uniform highp sampler2D uPosts;
/* L-118: what he does at his post (−1: he has none), and how far he is behind his cover to load, 0..1 */
float gNook = -1.0, gHide = 0.0;
bool posted(float row) { return row > ${(POST_FROM + 0.5).toFixed(1)}; }
vec4 postOf(float row, float n) { return texelFetch(uPosts, ivec2(int(n < -0.5 ? n + ${POSTS.toFixed(1)} + 0.5 : n + 0.5), int(row + 0.5) - ${POST_FROM + 1}), 0); }
float hiddenAt(float c, float P) { return smoothstep(${DUCK.from.toFixed(2)}, ${DUCK.in.toFixed(2)}, c) - smoothstep(P - ${DUCK.back.toFixed(2)}, P - ${DUCK.out.toFixed(2)}, c); }
`;
