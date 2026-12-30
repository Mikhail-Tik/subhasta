/* field3d/crossing.ts — BOARD L-69: how a column goes over a bridge.

   The records say where a unit stood and when, seldom how it came there; on the ground a unit goes in a straight line. Over a river
   that line is the bed of it, so a leg that core/battle.ts legWays() sends over the field's bridge goes here along a way: from its
   place to the bridge, up the ramp, over the deck, down, through the gate and the streets of the plan where a wall stands before
   it, and to its place. The men keep their ranks of eight and follow the head of their column round every turn, and stand on the
   deck, not on the river's bed. The whole is a function of the second: a man's place is his column's head, less his own distance
   behind it. The order of the march, its pace and the streets taken are ours (a reconstruction); the bridge, the gates and the
   streets are the plan's.

   Here: the deck (the same one field3d/works.ts draws), the net of streets and gates, the way as a line of up to 128 points and
   the texture the crowd's shader reads it from (field3d/crowd.ts onWay()), and the same reckoning on the CPU. */
import * as THREE from 'three';
import type { Formation } from './crowd';
import type { Building, Masonry } from './plan1812';
import { floatDeck } from './shared/floatbridge';
import { fordDeck } from './shared/ford';

export interface XZ { x: number; z: number }
export interface Land { heightAt(x: number, z: number): number; waterAt?(x: number, z: number): number }

/* ───────── the deck of a bridge and the ramps at its ends ───────── */
export interface Deck { a: XZ; b: XZ; /** the feet of the ramps */ fa: XZ; fb: XZ; top: number; half: number; len: number; /** along the deck, from a to b */ ux: number; uz: number; /** L-119: the minutes of the battle between which it is there (none: always) */ from?: number; until?: number; /** L-123: no deck at all but the river's bed, a man wades (shared/ford.ts) */ ford?: boolean }
/** The plan's bridge over the survey's river: where an end of it falls in the water, the deck goes on to the bank. */
export function deckOf(g: Land, b: Pick<Building, 'x' | 'z' | 'to' | 'w'>): Deck {
  const to = b.to!, L0 = Math.hypot(to.x - b.x, to.z - b.z) || 1, ux = (to.x - b.x) / L0, uz = (to.z - b.z) / L0;
  const shore = (e: XZ, s: number): XZ => {
    let d = 0;
    while (d < 120 && (g.waterAt?.(e.x + ux * s * d, e.z + uz * s * d) ?? 0) > 0.36) d += 3;
    return { x: e.x + ux * s * d, z: e.z + uz * s * d };
  };
  const e0 = shore(b, -1), e1 = shore(to, 1), len = Math.hypot(e1.x - e0.x, e1.z - e0.z);
  const top = Math.max(g.heightAt(e0.x, e0.z), g.heightAt(e1.x, e1.z)) + (len < 45 ? 0.7 : 1.5);
  const foot = (e: XZ, s: number): XZ => { const run = Math.min(40, Math.max(8, (top - g.heightAt(e.x, e.z)) * 7)); return { x: e.x + ux * s * run, z: e.z + uz * s * run }; };
  return { a: e0, b: e1, fa: foot(e0, -1), fb: foot(e1, 1), top, half: b.w / 2, len, ux, uz };
}

/* ───────── the way as a line ───────── */
export const WAY_POINTS = 128;
/** no deck here: the ground's own height */
const NONE = -1e4;
/** how far apart the guns of a battery go on the road, m: a gun, its limber and two pairs of horses, and a horse's length (ours) */
export const GUN_STEP = 15;
/** half the width a column of eight takes with its officers at its sides, m (drill.ts oslotOf) */
const COLUMN = 3.7;
/** A point of a way: a turn of it, the height of the deck there, how much of the column's width there is room for. */
export interface Turn extends XZ { y?: number; narrow?: number }
export interface OnWay { x: number; z: number; yaw: number; /** the deck's height, or under −9000 */ y: number; narrow: number }

const wrap = (a: number): number => a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
const heading = (a: XZ, b: XZ): number => Math.atan2(b.x - a.x, -(b.z - a.z));

export class WayLine {
  readonly p: { x: number; z: number; s: number; y: number; yaw: number; narrow: number }[] = [];
  readonly length: number;
  /** L-117: men stand along it side by side, facing the way its points look, instead of marching down it (shared/rampart.ts) */
  across = false;
  /** L-117: a line whose points say themselves how far along each of them is */
  static along(p: WayLine['p']): WayLine { const l = new WayLine([]); l.p.push(...p); l.across = true; (l as { length: number }).length = p.at(-1)?.s ?? 0; return l; }
  /** `turns`: the points of the way in order; its corners are rounded (14 m, between houses 2.5 to 5, or less where the stretches are short).
   *  `even` (L-132): the points lie on a curve already — the way turns evenly from one to the next, not by a jerk at each of them. */
  constructor(turns: Turn[], even = false) {
    const t = turns.filter((q, i) => i === 0 || Math.hypot(q.x - turns[i - 1]!.x, q.z - turns[i - 1]!.z) > 0.5);
    const put = (x: number, z: number, y: number, yaw: number, narrow: number): void => {
      const was = this.p.at(-1);
      this.p.push({ x, z, s: was ? was.s + Math.hypot(x - was.x, z - was.z) : 0, y, yaw: was ? was.yaw + wrap(yaw - was.yaw) : yaw, narrow });
    };
    t.forEach((q, i) => {
      const a = t[i - 1], b = t[i + 1], y = q.y ?? NONE, narrow = q.narrow ?? 1;
      if (!a || !b) { put(q.x, q.z, y, a ? heading(a, q) : b ? heading(q, b) : 0, narrow); return; }
      const h0 = heading(a, q), h1 = heading(q, b), turn = wrap(h1 - h0);
      if (even || Math.abs(turn) < 0.05 || q.y !== undefined) { put(q.x, q.z, y, h0 + turn / 2, narrow); return; }
      const La = Math.hypot(q.x - a.x, q.z - a.z), Lb = Math.hypot(b.x - q.x, b.z - q.z), d = Math.min((narrow < 0.7 ? 2.5 : q.narrow !== undefined ? 5 : 14) * Math.tan(Math.min(Math.abs(turn), 2.6) / 2), La * 0.45, Lb * 0.45);
      if (narrow < 1 && Math.abs(turn) < 0.35) { put(q.x, q.z, y, h0 + turn / 2, narrow); return; }
      const p0 = { x: q.x + ((a.x - q.x) * d) / La, z: q.z + ((a.z - q.z) * d) / La }, p1 = { x: q.x + ((b.x - q.x) * d) / Lb, z: q.z + ((b.z - q.z) * d) / Lb };
      put(p0.x, p0.z, y, h0, narrow);
      put((p0.x + 2 * q.x + p1.x) / 4, (p0.z + 2 * q.z + p1.z) / 4, y, h0 + turn / 2, narrow);
      put(p1.x, p1.z, y, h1, narrow);
    });
    /* no more points than the texture holds: the one without which the way changes least goes first */
    if (this.p.length > WAY_POINTS) {
      const off = (i: number): number => {
        const a = this.p[i - 1], q = this.p[i]!, b = this.p[i + 1];
        if (!a || !b || q.y > -9000) return Infinity;
        const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, f = Math.min(1, Math.max(0, ((q.x - a.x) * dx + (q.z - a.z) * dz) / L2));
        return Math.hypot(a.x + dx * f - q.x, a.z + dz * f - q.z) + Math.max(0, a.narrow + (b.narrow - a.narrow) * f - q.narrow) * 3;
      };
      const all = this.p.map((_, i) => off(i));
      while (this.p.length > WAY_POINTS) {
        let k = 0;
        all.forEach((q, i) => { if (q < all[k]!) k = i; });
        this.p.splice(k, 1); all.splice(k, 1);
        for (const i of [k - 1, k]) if (i >= 0 && i < all.length) all[i] = off(i);
      }
      this.p.forEach((q, i) => { const was = this.p[i - 1]; if (was) q.s = was.s + Math.hypot(q.x - was.x, q.z - was.z); });
    }
    this.length = this.p.at(-1)?.s ?? 0;
  }
  /** The place `s` metres along; before its start and after its end the way goes straight on. */
  at(s: number): OnWay {
    const p = this.p;
    let lo = 0, hi = p.length;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p[m]!.s <= s) lo = m; else hi = m; }
    const a = p[lo]!, b = p[lo + 1];
    if (s < 0 || !b) { const d = s - a.s; return { x: a.x + Math.sin(a.yaw) * d, z: a.z - Math.cos(a.yaw) * d, yaw: a.yaw, y: NONE, narrow: a.narrow }; }
    const k = (s - a.s) / (b.s - a.s), m = (u: number, v: number): number => u + (v - u) * k;
    return { x: m(a.x, b.x), z: m(a.z, b.z), yaw: m(a.yaw, b.yaw), y: a.y > -9000 && b.y > -9000 ? m(a.y, b.y) : NONE, narrow: m(a.narrow, b.narrow) };
  }
}

/** The ways of a field's columns, and the texture the figures' shader reads them from: two rows a way — x, z, the metres from its
 *  start, the deck's height; the heading, the room for the column. */
export class Ways {
  readonly lines: WayLine[] = [];
  add(l: WayLine): number { this.lines.push(l); return this.lines.length - 1; }
  texture(): THREE.DataTexture {
    const rows = Math.max(1, this.lines.length) * 2, d = new Float32Array(WAY_POINTS * rows * 4);
    this.lines.forEach((l, r) => {
      for (let i = 0; i < WAY_POINTS; i++) {
        const q = l.p[i], o = (r * 2 * WAY_POINTS + i) * 4, o2 = o + WAY_POINTS * 4;
        if (q) { d.set([q.x, q.z, q.s, q.y], o); d.set([q.yaw, q.narrow, 0, 0], o2); } else d.set([0, 0, 1e9, NONE], o);
      }
    });
    const t = new THREE.DataTexture(d, WAY_POINTS, rows, THREE.RGBAFormat, THREE.FloatType);
    t.needsUpdate = true;
    return t;
  }
}
/** The shader's side of it: `wayAt` — x, z, the heading, the room; `y` — the deck's height or under −9000. */
export const WAY_GLSL = /* glsl */ `
uniform sampler2D uWays;
vec4 wayAt(float way, float s, out float y) {
  int r = int(way + 0.5) * 2, lo = 0, hi = ${WAY_POINTS - 1};
  for (int k = 0; k < 7; k++) { int m = (lo + hi) / 2; if (texelFetch(uWays, ivec2(m, r), 0).z <= s) lo = m; else hi = m; }
  vec4 a = texelFetch(uWays, ivec2(lo, r), 0), b = texelFetch(uWays, ivec2(lo + 1, r), 0);
  vec2 ha = texelFetch(uWays, ivec2(lo, r + 1), 0).xy;
  y = ${NONE.toFixed(1)};
  if (s < 0.0 || b.z > 1e8) return vec4(a.xy + vec2(sin(ha.x), -cos(ha.x)) * (s - a.z), ha);
  vec2 hb = texelFetch(uWays, ivec2(lo + 1, r + 1), 0).xy;
  float k = (s - a.z) / (b.z - a.z);
  if (a.w > -9000.0 && b.w > -9000.0) y = mix(a.w, b.w, k);
  return vec4(mix(a.xy, b.xy, k), mix(ha, hb, k));
}`;

/* ───────── a man's place in a column on its way ───────── */
export interface Goer { kind: 'foot' | 'horse' | 'gun'; team?: boolean; crewPerGun?: number; files: number; fileSpacing: number }
/** how many of a formation go with one gun: the guns of a battery go one after another; 0 — a column of men */
const perGun = (g: Goer, form: Formation): number => (form === 'team' ? 4 : form === 'escort' ? Math.max(g.crewPerGun ?? 8, 1) : g.kind === 'gun' ? 1 : 0);
/** L-119: those who stood along a way side by side turn to the right and go down it: how far this man has turned, not all at one moment */
const filing = (n: number, turned: number): number => Math.min(1, Math.max(0, turned * 1.5 - 0.5 * (n * 0.618 - Math.floor(n * 0.618)))) * (Math.PI / 2);
/** the same in the figures' shader: `u7.z` carries the share after its flags (crowd.ts) */
export const FILING_GLSL = /* glsl */ `
float filing(float n, float turned) { return clamp(turned * 1.5 - 0.5 * fract(n * 0.618), 0.0, 1.0) * 1.5707963; }`;
/** Where the man (horse, gun) `n` of a formation stands when its head is `s` metres along the way: `slot` — his place in the
 *  formation (drill.ts). A gun goes trail first behind its limber and team, so what is behind a gun in position goes before it. */
export function onWay(l: WayLine, s: number, g: Goer, form: Formation, n: number, slot: { x: number; z: number; turn?: number }, turned = 0): OnWay {
  if (l.across) { const w = l.at(s + slot.x), z = Math.max(0, slot.z); return { ...w, x: w.x - Math.sin(w.yaw) * z, z: w.z + Math.cos(w.yaw) * z, yaw: w.yaw + (slot.turn ?? 0) + filing(n, turned) }; }
  const per = perGun(g, form);
  let at = s - slot.z, side = slot.x, turn = slot.turn ?? 0;
  if (per) {
    const gi = Math.floor(n / per), gx = (gi - (g.files - 1) / 2) * g.fileSpacing, dir = form === 'escort' ? 1 : -1;
    at = s - gi * GUN_STEP - dir * slot.z; side = dir * (slot.x - gx); if (dir < 0) turn += Math.PI;
  }
  const w = l.at(at);
  if (!per) side *= w.narrow;
  return { ...w, x: w.x + Math.cos(w.yaw) * side, z: w.z + Math.sin(w.yaw) * side, yaw: w.yaw + turn };
}
/** the place of the gun he goes with (its own turn): what a battery's change of order turns about */
export function gunOnWay(l: WayLine, s: number, g: Goer, form: Formation, n: number): OnWay {
  const w = l.at(s - Math.floor(n / perGun(g, form)) * GUN_STEP);
  return { ...w, yaw: w.yaw + Math.PI };
}
/** how long a part is on the road, m, from its head to its last man */
export const lengthOnWay = (g: Goer, form: Formation, depth: number): number => (perGun(g, form) ? g.files * GUN_STEP : depth);
/** The share of a column's width there is room for between two sides `half` metres from the middle. */
const room = (half: number): number => Math.min(1, Math.max(0.5, (half - 0.1) / COLUMN));

/* ───────── the streets and the gates ───────── */
interface Gate extends XZ { ax: number; az: number }
interface Node extends XZ { narrow?: number; out: { to: number; cost: number }[] }
/** off the road a metre counts for more than on it: in the field a little, inside the walls much, where houses stand; how near two roads
 *  are joined; how far before a gate and behind it a column goes straight, m (ours) */
const OFF = 1.6, YARD = 8, LINK = 12, BEFORE = 24, BEHIND = 12;
/** A road for the columns: its points, and the room on either side of it there, m (none given — a full column's). */
export type Road = readonly { x: number; z: number; half?: number }[];
/** The cheapest first: a heap of costs, each with its place and whence it is reached, in flat arrays (there are thousands at a time). */
class Cheapest {
  private n = 0;
  private cost = new Float64Array(4096);
  private what = new Int32Array(8192);
  c = 0; i = 0; by = 0;
  clear(): void { this.n = 0; }
  put(c: number, i: number, by: number): void {
    if (this.n === this.cost.length) { const q = new Float64Array(this.n * 2), w = new Int32Array(this.n * 4); q.set(this.cost); w.set(this.what); this.cost = q; this.what = w; }
    const q = this.cost, w = this.what;
    let k = this.n++;
    while (k > 0) { const u = (k - 1) >> 1; if (q[u]! <= c) break; q[k] = q[u]!; w[k * 2] = w[u * 2]!; w[k * 2 + 1] = w[u * 2 + 1]!; k = u; }
    q[k] = c; w[k * 2] = i; w[k * 2 + 1] = by;
  }
  /** the cheapest is taken out into `c`, `i`, `by`; false — there is none */
  take(): boolean {
    if (!this.n) return false;
    const q = this.cost, w = this.what, n = --this.n, c = q[n]!, i = w[n * 2]!, by = w[n * 2 + 1]!;
    this.c = q[0]!; this.i = w[0]!; this.by = w[1]!;
    let k = 0;
    for (;;) { let u = 2 * k + 1; if (u >= n) break; if (u + 1 < n && q[u + 1]! < q[u]!) u++; if (q[u]! >= c) break; q[k] = q[u]!; w[k * 2] = w[u * 2]!; w[k * 2 + 1] = w[u * 2 + 1]!; k = u; }
    q[k] = c; w[k * 2] = i; w[k * 2 + 1] = by;
    return true;
  }
}
export class RoadNet {
  readonly decks: Deck[];
  private readonly nodes: Node[] = [];
  private readonly gates: number;
  private readonly wet: (a: XZ, b: XZ) => boolean;
  private readonly roads: number;
  private constructor(g: Land, m: Masonry, roads: readonly Road[], bridges: readonly Building[]) {
    this.roads = roads.length;
    this.decks = [...bridges.map((b) => deckOf(g, b)), ...(m.floats ?? []).map((b) => floatDeck(g, b)), ...(m.fords ?? []).map((b) => fordDeck(g, b))];
    this.wet = (a, b) => { const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(L / 8); for (let i = 1; i < n; i++) if ((g.waterAt?.(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n) ?? 0) > 0.36) return true; return false; };
    this.walls = m.walls.map((w) => w.pts);
    this.ring = this.walls.flat();
    /* a gate is passed square to its wall, as its passage is drawn (field3d/city.ts) */
    const gates = m.towers.filter((t) => t.gate).map((t): Gate => {
      let best = Infinity, ax = 0, az = 1;
      for (const w of this.walls) for (let k = 0; k < w.length - 1; k++) {
        const a = w[k]!, b = w[k + 1]!, dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, q = Math.min(1, Math.max(0, ((t.x - a.x) * dx + (t.z - a.z) * dz) / L2));
        const d = Math.hypot(a.x + dx * q - t.x, a.z + dz * q - t.z);
        if (d < best - 0.01) { best = d; [ax, az] = Math.abs(dx) > Math.abs(dz) ? [0, 1] : [1, 0]; }
      }
      return { x: t.x, z: t.z, ax, az };
    });
    const join = (i: number, k: number, cost: number): void => { this.nodes[i]!.out.push({ to: k, cost }); this.nodes[k]!.out.push({ to: i, cost }); };
    const all = this.ring, cx = all.reduce((q, r) => q + r.x, 0) / (all.length || 1), cz = all.reduce((q, r) => q + r.z, 0) / (all.length || 1);
    for (const t of gates) {
      /* the outer end of its passage, then the inner one (towards the middle of the walls) */
      const i = this.nodes.length, s = (cx - t.x) * t.ax + (cz - t.z) * t.az > 0 ? 1 : -1;
      for (const d of [-BEFORE, BEHIND]) this.nodes.push({ x: t.x + t.ax * s * d, z: t.z + t.az * s * d, out: [] });
      join(i, i + 1, BEFORE + BEHIND);
    }
    this.gates = this.nodes.length;
    /* the roads, a point every twelve metres to leave them by */
    const lane: number[] = [];
    roads.forEach((l, k) => l.forEach((q, i) => {
      const a = l[i - 1], L = a ? Math.hypot(q.x - a.x, q.z - a.z) : 0, n = a ? Math.max(1, Math.round(L / 12)) : 1;
      for (let j = a ? 1 : n; j <= n; j++) {
        const w = q.half ?? COLUMN + 0.1, was = a?.half ?? COLUMN + 0.1;
        this.nodes.push({ x: a ? a.x + ((q.x - a.x) * j) / n : q.x, z: a ? a.z + ((q.z - a.z) * j) / n : q.z, narrow: room(a ? was + ((w - was) * j) / n : w), out: [] });
        lane.push(k);
        if (a) join(this.nodes.length - 2, this.nodes.length - 1, L / n);
      }
    }));
    for (let i = 0; i < this.nodes.length; i++) for (let k = Math.max(i + 1, this.gates); k < this.nodes.length; k++) {
      if (i >= this.gates && lane[i - this.gates] === lane[k - this.gates]) continue;
      const a = this.nodes[i]!, b = this.nodes[k]!, L = Math.hypot(a.x - b.x, a.z - b.z);
      if ((i < this.gates || L < LINK) && !this.walled(a, b)) join(i, k, L * this.off(a, b));
    }
    this.flat = Float64Array.from(this.nodes.flatMap((q) => [q.x, q.z]));
  }
  private readonly walls: XZ[][];
  private readonly ring: XZ[];
  /** what a metre off the road costs: dear when the stretch lies inside the walls */
  private off(a: XZ, b: XZ): number {
    return this.roads && this.inTown({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }) ? YARD : OFF;
  }
  /** whether a place lies within the walls */
  inTown({ x, z }: XZ): boolean {
    const ring = this.ring;
    let odd = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const p = ring[i]!, q = ring[j]!; if (p.z > z !== q.z > z && x < ((q.x - p.x) * (z - p.z)) / (q.z - p.z) + p.x) odd = !odd; }
    return odd;
  }
  /** The net of a town's plan; null where the plan has no bridge. */
  static of(g: Land, m: Masonry | null, roads: readonly Road[] = []): RoadNet | null {
    const bridges = m?.buildings.filter((b) => b.kind === 'bridge' && b.to && !b.logs) ?? [];
    return m && bridges.length ? new RoadNet(g, m, roads, bridges) : null;
  }
  walled(a: XZ, b: XZ): boolean {
    const side = (p: XZ, q: XZ, r: XZ): number => (q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x);
    return this.walls.some((w) => w.some((p, i) => { const q = w[i + 1]; return !!q && side(a, b, p) * side(a, b, q) < 0 && side(p, q, a) * side(p, q, b) < 0; }));
  }
  /** the shortest ways from every point of the net to one place (a bridge's end), reckoned once: the cost, and the next point on (−1: straight there) */
  private readonly trees = new Map<string, { cost: Float64Array; next: Int32Array }>();
  private readonly drowned = new Map<number, boolean>();
  private readonly heap = new Cheapest();
  /** the points' places once more, side by side */
  private readonly flat: Float64Array;
  /** (`from` — it is asked for one place only: the look goes no farther than the way there needs, and is not kept) */
  private tree(to: XZ, from?: XZ): { cost: Float64Array; next: Int32Array } {
    const key = `${to.x.toFixed(2)},${to.z.toFixed(2)}`, old = this.trees.get(key);
    if (old) return old;
    const N = this.nodes.length, cost = new Float64Array(N).fill(Infinity), next = new Int32Array(N).fill(-1), done = new Uint8Array(N);
    /* who may go straight there is asked only when no road has proved shorter: the look for a wall and for water is what takes the time */
    let enough = Infinity;
    const heap = this.heap, STRAIGHT = -1, MAYBE = -2, direct = (q: XZ): number => Math.hypot(q.x - to.x, q.z - to.z);
    heap.clear();
    for (let i = 0; i < N; i++) { const dx = this.flat[i * 2]! - to.x, dz = this.flat[i * 2 + 1]! - to.z; heap.put(Math.sqrt(dx * dx + dz * dz) * Math.min(OFF, YARD), i, MAYBE); }
    while (heap.take()) {
      const { c, i, by } = heap, here = this.nodes[i]!;
      if (done[i]) continue;
      if (by === MAYBE) { const all = direct(here) * this.off(here, to); if (all > c + 1e-6) { heap.put(all, i, STRAIGHT); continue; } }
      if (by < 0 && (this.walled(here, to) || this.wet(here, to))) continue;
      if (c > enough) break;
      done[i] = 1; cost[i] = c; next[i] = Math.max(by, -1);
      if (from) { const d = Math.hypot(from.x - here.x, from.z - here.z); if (c + d * Math.min(OFF, YARD) < enough) { const all = c + d * this.off(from, here); if (all < enough && !this.walled(from, here) && !this.wet(from, here)) enough = all; } }
      for (const o of here.out) if (!done[o.to] && c + o.cost < cost[o.to]!) {
        const m = Math.min(i, o.to) * N + Math.max(i, o.to);
        let wet = this.drowned.get(m);
        if (wet === undefined) this.drowned.set(m, (wet = this.wet(here, this.nodes[o.to]!)));
        if (!wet) { cost[o.to] = c + o.cost; heap.put(cost[o.to]!, o.to, i); }
      }
    }
    const t = { cost, next };
    if (!from) this.trees.set(key, t);
    return t;
  }
  /** The shortest way from a place to the place `at` (a bridge's end), on dry land and not through a wall: straight where nothing stands
   *  between them and no road is as good; the points between them; `back` — the same way from `at`. */
  private between(from: XZ, at: XZ, back = false, once = false): Turn[] | null {
    const { cost, next } = this.tree(at, once ? from : undefined), N = this.nodes.length;
    /* the cheapest point of the net to go to first (N: straight there); a point whose cost at the best is no less than the best found is not looked at */
    let first = -1, best = Infinity;
    const look = (k: number, q: XZ, more: number): void => {
      const d = Math.hypot(from.x - q.x, from.z - q.z);
      if (more + d * Math.min(OFF, YARD) > best) return;
      const c = more + d * this.off(from, q);
      if (c > best || (c === best && first === N) || this.walled(from, q) || this.wet(from, q)) return;
      best = c; first = k;
    };
    look(N, at, 0);
    /* the likeliest of them first: the others are then hardly looked at */
    const X = this.flat, least = Math.min(OFF, YARD);
    let k0 = -1, low = Infinity;
    for (let k = 0; k < N; k++) { const dx = from.x - X[k * 2]!, dz = from.z - X[k * 2 + 1]!, c = cost[k]! + Math.sqrt(dx * dx + dz * dz) * least; if (c < low) { low = c; k0 = k; } }
    if (k0 >= 0) look(k0, this.nodes[k0]!, cost[k0]!);
    for (let k = 0; k < N; k++) if (cost[k]! < best) { const dx = from.x - X[k * 2]!, dz = from.z - X[k * 2 + 1]!, m = (best - cost[k]!) / least; if (dx * dx + dz * dz <= m * m) look(k, this.nodes[k]!, cost[k]!); }
    if (first < 0) return null;
    if (first === N) return [];
    const path: number[] = [];
    for (let k = first; k >= 0; k = next[k]!) path.push(k);
    if (back) path.reverse();
    const out: Turn[] = [];
    path.forEach((k, i) => {
      const q = this.nodes[k]!, was = path[i - 1] ?? -1;
      /* through the gate the files close up for its arch (4.6 m wide), between the houses as the road's own width asks */
      if (k < this.gates && was >= 0 && was < this.gates && (k ^ 1) === was) {
        const a = this.nodes[was]!, L = BEFORE + BEHIND, mid = was < k ? BEFORE : BEHIND;
        for (const d of [mid - 9, mid + 9]) out.push({ x: a.x + ((q.x - a.x) * d) / L, z: a.z + ((q.z - a.z) * d) / L, narrow: room(2.3) });
      }
      out.push({ x: q.x, z: q.z, narrow: q.narrow });
    });
    /* a point the road goes straight through says nothing */
    return out.filter((q, i) => { const a = out[i - 1], b = out[i + 1]; return !a || !b || a.narrow !== q.narrow || b.narrow !== q.narrow || Math.abs(wrap(heading(q, b) - heading(a, q))) > 0.02; });
  }
  /** The end of a bridge that comes first for those who cross the river the way they go who come to `first` of `main`. */
  nearEnd(d: Deck, main: Deck, first: XZ): XZ {
    const s = Math.hypot(first.x - main.a.x, first.z - main.a.z) <= Math.hypot(first.x - main.b.x, first.z - main.b.z) ? 1 : -1;
    return (d.ux * main.ux + d.uz * main.uz) * s >= 0 ? d.a : d.b;
  }
  /** The bridge nearest a place, within 80 m. */
  deckNear(p: XZ): Deck | null {
    let best: Deck | null = null, near = 80;
    for (const d of this.decks) { const k = Math.hypot((d.a.x + d.b.x) / 2 - p.x, (d.a.z + d.b.z) / 2 - p.z); if (k < near) { near = k; best = d; } }
    return best;
  }
  /** L-119: the way between two places the wall stands between, through a gate and by the streets; null — the river is between them. */
  through(from: XZ, to: XZ): WayLine | null { const way = this.between(from, to, false, true); return way && new WayLine([from, ...way, to]); }
  /** The gates a way goes through, and how far along it the column has the gate behind it: what two columns cannot pass at once. */
  gatesOn(l: WayLine): { gate: number; at: number }[] {
    const out: { gate: number; at: number }[] = [];
    for (let i = 0; i < this.gates; i += 2) {
      const a = this.nodes[i]!, b = this.nodes[i + 1]!, k = BEFORE / (BEFORE + BEHIND), x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k;
      for (let j = 1; j < l.p.length; j++) {
        const p = l.p[j - 1]!, q = l.p[j]!, dx = q.x - p.x, dz = q.z - p.z, L2 = dx * dx + dz * dz || 1, f = Math.min(1, Math.max(0, ((x - p.x) * dx + (z - p.z) * dz) / L2));
        if (Math.hypot(p.x + dx * f - x, p.z + dz * f - z) < 4) { out.push({ gate: i, at: p.s + (q.s - p.s) * f + BEFORE }); break; }
      }
    }
    return out;
  }
  /** The way from one place over a bridge to another: `first` — the end of it that comes first; and how far along the column leaves the
   *  near ramp's foot behind (where the parts of a unit follow one another). */
  over(from: XZ, d: Deck, first: XZ, to: XZ, g: Land): { line: WayLine; foot: number } {
    const ahead = Math.hypot(first.x - d.a.x, first.z - d.a.z) <= Math.hypot(first.x - d.b.x, first.z - d.b.z);
    const [n, a, b, f, s] = ahead ? [d.fa, d.a, d.b, d.fb, 1] as const : [d.fb, d.b, d.a, d.fa, -1] as const;
    const step = (p: XZ, k: number): XZ => ({ x: p.x + d.ux * s * k, z: p.z + d.uz * s * k }), on = room(d.half), low = (p: XZ): number => g.heightAt(p.x, p.z) - 0.1;
    const j0 = step(n, -16), j1 = step(f, 8);
    const line = new WayLine([from, ...(this.between(from, j0) ?? []), j0, { ...n, y: low(n), narrow: on }, { ...a, y: d.top, narrow: on }, { ...b, y: d.top, narrow: on }, { ...f, y: low(f), narrow: on }, j1, ...(this.between(to, j1, true) ?? []), to]);
    return { line, foot: line.p.find((q) => q.y > -9000)!.s };
  }
}
