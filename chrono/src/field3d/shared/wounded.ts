/* field3d/shared/wounded.ts — BOARD L-122: the wounded in the street. Eugen of Württemberg rode over the bridge into Smolensk on the afternoon of 5 (17)
   August 1812: behind it he was at once in «einer so gedrängten Masse von Verwundeten» that he hardly got through; those who came away from the fight filled
   «von den Brücken bis zum Malachówskischen Thore die ganzen breiten Straßen», under the enemy's balls, and covered «den schaurigen Pfad mit Leichen»
   (Memoiren, T. 2, Frankfurt a. O. 1862, p. 4). So here: from the gate the plan's file names to the bridge, over it and to the yards of the suburb behind it
   they go, each at his own pace: by himself, a hand pressed to his side, the musket for a staff; under a comrade's arm; carried by two on poles. Some sit down by a wall and
   go on later, a few are hit once more and lie where they fell. Nobody walks through another: who comes up with a slower man goes behind him. A column that comes
   towards them has the middle of the street, and they press to the walls; it has the bridge and the gate to itself, and they wait before them — the throng behind
   the bridge is made of that. How many go at what hour, who with whom, at what pace, whither beyond the river — ours, a reconstruction.
   A function of the second: every man's hours along the way are reckoned once, his place at a second is read from them. */
import * as THREE from 'three';
import { hash11 } from '../drill';
import type { OnWay, WayLine } from '../crossing';

/** What the plan's file says of them: from which gate, in which minutes of the battle, how many wounded at the most (each by himself, held up or carried), of whose units */
export interface Exodus { gate: string; from: number; until: number; parties: number; units: string[] }
/** Whither one goes in at the end: before the yard's gate, inside it, before the porch, the door (m) */
export type Home = readonly { x: number; z: number }[];
/** A column that comes along or across the way: at which seconds it is at the way's node `k`, and the half of its breadth */
export interface Window { from: number; to: number; half: number }

/** What a man does (0: he is not there); 1 and 2 as crowd.ts has them from the wounded of a line (L-77): who is held up, who holds him */
export const ROLE = { none: 0, held: 1, holds: 2, staff: 4, arm: 5, carried: 6, first: 7, second: 8 } as const;
/** (ours) the share of those who go in twos and of those who are carried; who sits down on the way, and who is hit again; the paces, m/s */
export const KIND = { pairs: 0.27, litters: 0.1, rests: 0.07, falls: 0.012, alone: [0.62, 0.34], pair: [0.5, 0.2], litter: [0.58, 0.16] } as const;
/** m between the nodes the hours are kept for; from a man to the next behind him, standing; and how much later the next one starts, s; how far before and behind the middle of a litter its bearers go */
const DS = 12, GAP = 1.25, WAVE = 1.1, BEARS = 1.12;
/** the free half of the street, of a gate's arch and of the open road, m; from the wall to who sits there */
const FREE = { street: 4.65, gate: 2.2, open: 5.6 } as const, SITS = 0.42, BROAD = 8.4, TURN = 8;
const LANES = [-1, -0.34, 0.34, 1] as const;
/** men in a row of the texture, and its rows */
export const EACH = 256, EACH_ROWS = 8;
const smooth = (v: number): number => { const k = v <= 0 ? 0 : v >= 1 ? 1 : v; return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

interface Trip {
  kind: 0 | 1 | 2; u: number; v: number; h: number;
  /** its first and last node, and the second it is at each; where it starts and ends between them is at a node */
  k0: number; t: Float32Array;
  /** it comes from the wall, where it sat; it ends at a wall until `up`, hit, or in a yard */
  rises: boolean; end: 'home' | 'wall' | 'falls'; up: number; home: Home | null; last: number;
}
/** One man of a party at a second: where, whither, on what (under −9000: the ground), how far he has gone, what he does, how far he has sat down, whether he walks */
export interface Goes { x: number; z: number; yaw: number; y: number; own: number; role: number; sat: number; moving: number }
export interface Hit { x: number; z: number; yaw: number; t: number; row: number; man: number }

export class Wounded {
  readonly nodes: number;
  /** the parties of the day; those who found nobody free to be drawn as them (for the test) */
  readonly trips: Trip[] = []; readonly hits: Hit[] = []; missed = 0;
  /** by a row and a man: his parties, one after another, and his part in each */
  private readonly of: { trip: number; role: number }[][][];
  private readonly wins: Window[][];
  private readonly free: Float32Array;
  /** the free half of the street on either hand, as the houses stand (widen()): two numbers a node, the left and the right */
  private readonly sides: Float32Array;
  /** the way, a point every metre: x, z, the way it goes, the deck */
  private readonly path: Float64Array;
  readonly from: number; until: number;
  readonly data = new Float32Array(EACH * 2 * EACH_ROWS * 4);
  readonly texture = new THREE.DataTexture(this.data, EACH * 2, EACH_ROWS, THREE.RGBAFormat, THREE.FloatType);

  /** `line` — the way from the gate's arch on; `windows` — for a node, the columns that pass it; `homes` — the yards at its end, by how far along they lie; `rows` × `men` — the figures there are for it */
  constructor(readonly line: WayLine, x: Exodus, windows: (at: OnWay, k: number) => Window[], homes: readonly { s: number; side: number; way: Home }[], readonly rows: number, readonly men: number, private readonly ground: (x: number, z: number) => number = () => 0) {
    this.texture.minFilter = this.texture.magFilter = THREE.NearestFilter;
    const N = this.nodes = Math.max(2, Math.floor(line.length / DS) + 1), H = 60;
    this.from = x.from * H; this.until = x.until * H;
    this.of = Array.from({ length: rows }, () => Array.from({ length: men }, () => []));
    this.path = rounded(line);
    this.free = new Float32Array(N); this.wins = [];
    const strait = new Uint8Array(N);
    for (let k = 0; k < N; k++) {
      const w = line.at(k * DS), deck = w.y > -9000; let arch = false;
      if (!deck) for (let d = -8; d <= 8 && !arch; d++) { const q = line.at(Math.max(0, k * DS + d)); arch = q.narrow < 0.62 && q.y < -9000; }
      this.free[k] = arch ? FREE.gate : deck ? Math.max(1.4, 4.7 * w.narrow - 0.4) : w.narrow < 0.99 ? FREE.street : FREE.open;
      strait[k] = arch || deck ? 1 : 0;
      this.wins.push(windows({ ...w, x: this.path[k * DS * 4]!, z: this.path[k * DS * 4 + 1]! }, k).sort((a, b) => a.from - b.from));
    }
    this.sides = Float32Array.from({ length: N * 2 }, (_, i) => this.free[i >> 1]!);
    /* the straits: a column has them to itself. From which node to which; the seconds they are taken */
    const straits: { k0: number; k1: number; taken: [number, number][] }[] = [];
    for (let k = 0; k < N; k++) if (strait[k]) {
      let e = k; while (e + 1 < N && strait[e + 1]) e++;
      const all = this.wins.slice(k, e + 1).flat().sort((a, b) => a.from - b.from), taken: [number, number][] = [];
      for (const w of all) { const l = taken.at(-1); if (l && w.from < l[1] + 45) l[1] = Math.max(l[1], w.to); else taken.push([w.from, w.to]); }
      straits.push({ k0: Math.max(0, k - 1), k1: Math.min(N - 1, e + 1), taken }); k = e;
    }
    /* who sits by the wall, and who fell there: no two at one place */
    const busy = new Map<number, [number, number][]>();
    const spot = (k: number, side: number, a: number, b: number): boolean => {
      const key = k * 2 + (side > 0 ? 1 : 0), l = busy.get(key) ?? [];
      if (strait[k] || this.free[k]! > FREE.street + 0.01 || l.some(([p, q]) => p < b && q > a)) return false;
      l.push([a, b]); busy.set(key, l); return true;
    };
    const lead = LANES.map(() => new Float32Array(N).fill(-1e9)), idle = Array.from({ length: rows }, () => new Float32Array(men).fill(-1e9)), doors = homes.map(() => -1e9), gates = homes.map(() => -1e9);
    const again: { t: number; from: Trip; k: number; row: number; who: number[] }[] = [];
    const dusk = this.until, span = dusk - this.from, rate = x.parties / (span * 0.6);
    let next = this.from, n = 0;
    while (next < dusk && n < x.parties || again.length) {
      const back = again.length && (again[0]!.t <= next || next >= dusk || n >= x.parties) ? again.shift()! : null, i = this.trips.length, id = back ? 0 : ++n, h = (q: number): number => hash11(id * 0.7131 + q * 3.17);
      let start = next;
      if (back) start = back.t;
      else { const f = (next - this.from) / span; next += ((0.25 + 1.5 * h(0.1)) / rate) / (0.18 + 0.82 * smooth(f / 0.3) * (1 - smooth((f - 0.5) / 0.35))); }
      const kind: 0 | 1 | 2 = back ? back.from.kind : h(0.2) < KIND.litters ? 2 : h(0.2) < KIND.litters + KIND.pairs ? 1 : 0, pace = kind === 2 ? KIND.litter : kind === 1 ? KIND.pair : KIND.alone;
      const lane = back ? LANES.indexOf(back.from.u as never) : Math.floor(h(0.3) * 4) % 4, v = back ? back.from.v : pace[0] + pace[1] * h(0.4), k0 = back ? back.k : 0, u = LANES[lane]!;
      /* how it ends */
      const fate = back ? 1 : h(0.5);
      let end: Trip['end'] = 'home', kEnd = N - 1, home: Home | null = null, door = -1;
      if (kind === 0 && Math.abs(u) === 1 && fate < KIND.falls * 2 / 0.63) { end = 'falls'; kEnd = 6 + Math.floor(h(0.6) * (N * 0.78 - 8)); }
      else if (kind === 0 && Math.abs(u) === 1 && fate < (KIND.falls + KIND.rests) * 2 / 0.63) { end = 'wall'; kEnd = 6 + Math.floor(h(0.6) * (N * 0.78 - 8)); }
      if (end !== 'home') { while (kEnd < N - 4 && (strait[kEnd] || strait[kEnd + 1] || strait[kEnd - 1] || this.free[kEnd]! > FREE.street + 0.01)) kEnd++; if (kEnd >= N - 4) { end = 'home'; kEnd = N - 1; } }
      if (end === 'home' && homes.length) {
        /* the yard on his side of the street that has waited longest */
        for (let q = 0; q < homes.length; q++) if ((homes[q]!.side > 0) === (u > 0) && (door < 0 || doors[q]! < doors[door]!)) door = q;
        if (door < 0) door = 0;
        home = homes[door]!.way; kEnd = Math.max(k0 + 1, Math.min(N - 1, Math.floor(homes[door]!.s / DS)));
      }
      /* its hours: at its own pace, behind whoever goes before it in its file, and not into a strait a column is in */
      const t = new Float32Array(kEnd - k0 + 1), L = lead[lane]!, gap = GAP + (kind === 2 ? BEARS : 0), own = back ? 3 : 0;
      let T = start + own;
      for (let k = k0; k <= kEnd; k++) {
        if (k > k0) T += DS / (v * (0.9 + 0.2 * hash11(id * 1.37 + k * 0.61)));
        const l0 = L[k]!, l1 = k + 1 < N ? L[k + 1]! : l0 + 4;
        T = Math.max(T, l0 + (l1 > l0 ? Math.min(l1 - l0, 900) * Math.min(1, gap / DS) : 0) + WAVE);
        for (const s of straits) if (s.k0 === k) for (const [a, b] of s.taken) if (T < b + 2 && T + ((s.k1 - s.k0) * DS) / (v * 0.88) > a - 8) T = b + 2 + 5 * h(0.7);
        /* into the yard one party after another, and none catches up with the one before it on the way to the door */
        if (k === kEnd && home) T = Math.max(T, gates[door]!, doors[door]! + 3 - (wayOf(home) - 6) / v);
        t[k - k0] = T;
      }
      /* the figures it is drawn by: of one regiment, free since before it starts */
      const many = kind + 1, till = T + (home ? wayOf(home) / v : 0), row0 = back ? back.row : Math.floor(h(0.8) * rows) % rows, side = u > 0 ? 1 : -1;
      let who: number[] = back ? back.who : [], row = row0, sitting = 0;
      if (end !== 'home') { sitting = end === 'wall' ? T + 260 + 900 * h(0.9) : Infinity; if (!spot(kEnd, side, T - 30, sitting + 40)) { end = 'home'; } }
      if (end === 'home' && !home && kEnd < N - 1) { this.missed++; continue; }
      for (let q = 0; q < rows && who.length < many; q++) { row = (row0 + q) % rows; who = []; const F = idle[row]!; for (let m = 0; m < men && who.length < many; m++) if (F[m]! < start - 1) who.push(m); }
      if (who.length < many) { this.missed++; continue; }
      if (door >= 0) { doors[door] = till; gates[door] = T + (gap + (kind === 2 ? BEARS : 0)) / v + WAVE; }
      /* (of a litter: when its second bearer is past the node) */
      for (let k = k0; k <= kEnd; k++) { const a = t[k - k0]!; L[k] = a + (kind === 2 ? (k < kEnd ? ((t[k - k0 + 1]! - a) * BEARS) / DS : BEARS / v) : 0); }
      const trip: Trip = { kind, u, v, h: hash11(id * 0.917 + 0.3), k0, t, rises: !!back, end, up: sitting, home, last: end === 'wall' ? sitting : till };
      this.trips.push(trip);
      who.forEach((m, q) => { this.of[row]![m]!.push({ trip: i, role: kind === 0 ? (hash11(id * 0.533 + 0.7) < 0.62 ? ROLE.staff : ROLE.arm) : kind === 1 ? (q ? ROLE.holds : ROLE.held) : q === 0 ? ROLE.carried : q === 1 ? ROLE.first : ROLE.second }); idle[row]![m] = end === 'wall' ? 1e9 : trip.last; });
      if (end === 'wall') { const q = { t: sitting, from: trip, k: kEnd, row, who }; let at = again.length; while (at > 0 && again[at - 1]!.t > q.t) at--; again.splice(at, 0, q); }
      this.until = Math.max(this.until, trip.last);
      if (end === 'falls') { const g = this.goes(row, who[0]!, T - 0.05); if (g) this.hits.push({ x: g.x, z: g.z, yaw: g.yaw, t: T, row, man: who[0]! }); }
    }
  }

  /** The houses are built: how broad the street is on either hand, no farther than `BROAD`. Who falls falls where it was reckoned before */
  widen(solid: (x: number, z: number) => boolean): void {
    const N = this.nodes, base = this.free, W = this.sides, P = this.path, L = Math.floor(this.line.length);
    for (const e of [0, 1]) {
      /* metre by metre, how far it is to what stands there; a pace more than he needs: a shoulder, a litter's pole */
      const clear = Float32Array.from({ length: L + 1 }, (_, i) => {
        const x = P[i * 4]!, z = P[i * 4 + 1]!, c = Math.cos(P[i * 4 + 2]!) * (e ? 1 : -1), n = Math.sin(P[i * 4 + 2]!) * (e ? 1 : -1);
        let a = 3; while (a < BROAD + 0.8 && !solid(x + c * a, z + n * a)) a += 0.3;
        /* nor so far out where the way turns that he would have to run */
        const bend = Math.abs(P[Math.min(L, i + 3) * 4 + 2]! - P[Math.max(0, i - 3) * 4 + 2]!) / 6;
        return Math.min(a - 0.8, Math.max(2.8, 0.3 / Math.max(bend, 1e-3)));
      });
      for (let k = 0; k < N; k++) { let w = base[k]!; if (w > 4.6) { let most = BROAD; for (let m = Math.max(0, k * DS - DS); m <= Math.min(L, k * DS + DS); m++) most = Math.min(most, clear[m]!); w = Math.max(2.4, most); } W[k * 2 + e] = w; }
    }
    /* it does not widen at once */
    for (const step of [1, -1]) for (let i = step > 0 ? 2 : N * 2 - 3; i >= 0 && i < N * 2; i += step) { const was = W[i - 2 * step]; if (was !== undefined) W[i] = Math.min(W[i]!, was + 2.4); }
    this.told = NaN;
  }
  /** how far a column has pressed them aside at a node: 0 — it is not there, 1 — it is; and the half of its breadth */
  private pressed(k: number, t: number): number {
    let most = 0;
    for (const w of this.wins[k]!) { if (w.from > t + 20) break; if (w.to < t - 9) continue; most = Math.max(most, w.half * smooth((t - w.from + 18) / 12) * (1 - smooth((t - w.to) / 8))); }
    return most;
  }
  private readonly at: Goes = { x: 0, z: 0, yaw: 0, y: 0, own: 0, role: 0, sat: 0, moving: 0 };
  /** Where the man `m` of the row `r` is at a second; null — he is not on the way. */
  goes(r: number, m: number, sec: number): Goes | null {
    const all = this.of[r]?.[m]; if (!all) return null;
    let q: Trip | null = null, role = 0;
    for (const o of all) { const c = this.trips[o.trip]!; if (sec >= c.t[0]! - (c.rises ? 3 : 0) && sec < c.last) { q = c; role = o.role; break; } }
    if (!q) return null;
    const g = this.at, T = q.t, K = T.length - 1; g.role = role; g.sat = 0;
    if (sec >= T[K]! && q.end === 'falls') return null;
    /* between which nodes, and how far; in a throng he goes on by half a metre at a time and stands */
    let lo = 0, hi = K; while (hi - lo > 1) { const c = (lo + hi) >> 1; if (T[c]! <= sec) lo = c; else hi = c; }
    const dt = Math.max(0.1, T[lo + 1]! - T[lo]!), x = Math.min(1, Math.max(0, (sec - T[lo]!) / dt)) * DS, brisk = Math.max(1, 0.55 / (DS / dt)), hop = x / 0.5;
    let s = (q.k0 + lo) * DS + 0.5 * (Math.floor(hop) + Math.min(1, (hop - Math.floor(hop)) * brisk));
    g.moving = sec < T[K]! && sec > T[0]! && (brisk <= 1 || (hop - Math.floor(hop)) * brisk < 1) ? 1 : 0;
    if (sec >= T[K]!) s = (q.k0 + K) * DS;
    const ahead = role === ROLE.first ? BEARS : role === ROLE.second ? -BEARS : 0, beside = role === ROLE.held ? 0.21 : role === ROLE.holds ? -0.21 : 0;
    const over = sec > T[K]! ? (sec - T[K]!) * q.v : s - (q.k0 + K) * DS;   // m past the end of his street; less than nothing while he is on it
    if (q.home && over + ahead > 0) {
      /* off the street: to the yard's gate, in, to the porch and the door */
      const e = this.on(q, q.k0 + K, (q.k0 + K) * DS, T[K]!), P = [{ x: e.x, z: e.z }, ...q.home];
      let d = over + ahead, i = 0, l = Math.hypot(P[1]!.x - P[0]!.x, P[1]!.z - P[0]!.z);
      while (d > l && i < P.length - 2) { d -= l; i++; l = Math.hypot(P[i + 1]!.x - P[i]!.x, P[i + 1]!.z - P[i]!.z); }
      if (d > l) return null;
      const a = P[i]!, b = P[i + 1]!, f = d / (l || 1), yaw = Math.atan2(b.x - a.x, a.z - b.z), was = i ? Math.atan2(a.x - P[i - 1]!.x, P[i - 1]!.z - a.z) : e.yaw, then = i < P.length - 2 ? Math.atan2(P[i + 2]!.x - b.x, b.z - P[i + 2]!.z) : yaw;
      /* he turns within a pace of the corner */
      const turn = (from: number, to: number, k: number): number => from + (to - from - 2 * Math.PI * Math.floor((to - from + Math.PI) / (2 * Math.PI))) * k;
      g.yaw = d < 0.8 ? turn(was, yaw, 0.5 + 0.5 * smooth(d / 0.8)) : l - d < 0.8 ? turn(yaw, then, 0.5 * smooth(1 - (l - d) / 0.8)) : yaw;
      g.x = a.x + (b.x - a.x) * f + Math.cos(g.yaw) * beside; g.z = a.z + (b.z - a.z) * f + Math.sin(g.yaw) * beside;
      /* up the porch's steps */
      g.y = i === P.length - 2 ? this.ground(g.x, g.z) + 0.5 * smooth(d / 1.2) : -1e4;
      g.own = (q.k0 + K) * DS + over; g.moving = role === ROLE.carried ? 0 : 1;
      return g;
    }
    const sBy = Math.min(this.line.length, Math.max(0, s + ahead)), k = Math.min(this.nodes - 2, Math.floor(sBy / DS)), e = this.on(q, k, sBy, sec);
    let { x: px, z: pz, yaw } = e;
    if (role === ROLE.carried) g.moving = 0;
    if (q.end === 'wall' && sec > T[K]!) {
      /* down by the wall, his back to it; up again some minutes later */
      const since = sec - T[K]!, left = q.up - sec, out = e.way + (q.u > 0 ? -Math.PI / 2 : Math.PI / 2);
      yaw = e.way + (out - e.way) * smooth(since / 1.6); g.sat = smooth((since - 1.4) / 2.8) * smooth((left - 0.3) / 2.2); g.moving = 0;
    } else if (q.rises && sec < T[0]!) { const out = e.way + (q.u > 0 ? -Math.PI / 2 : Math.PI / 2); yaw = out + (e.way - out) * smooth((sec - T[0]! + 3) / 2); g.moving = 0; }
    g.yaw = yaw; g.x = px + Math.cos(yaw) * beside; g.z = pz + Math.sin(yaw) * beside; g.y = e.y; g.own = s + ahead + 0.6 * Math.abs(e.lat);
    return g;
  }
  private readonly spot_ = { x: 0, z: 0, yaw: 0, way: 0, y: 0, lat: 0 };
  /* the party's place in the breadth of the street at `s`, between the nodes k and k + 1 */
  private on(q: Trip, k: number, s: number, sec: number): { x: number; z: number; yaw: number; way: number; y: number; lat: number } {
    const P = this.path, i0 = Math.min(P.length / 4 - 2, Math.floor(s)), j = i0 * 4, e_ = s - i0, y0 = P[j + 3]!, y1 = P[j + 7]!, wx = P[j]! + (P[j + 4]! - P[j]!) * e_, wz = P[j + 1]! + (P[j + 5]! - P[j + 1]!) * e_, way = P[j + 2]! + (P[j + 6]! - P[j + 2]!) * e_;
    const k1 = Math.min(this.nodes - 1, k + 1), f = Math.min(1, Math.max(0, s / DS - k)), hand = q.u > 0 ? 1 : 0, last = (q.k0 + q.t.length - 1) * DS, near = q.end === 'falls' ? smooth((s - last + 40) / 34) : 0, tight = mix(this.free[k]!, this.free[k1]!, f), room = mix(mix(this.sides[k * 2 + hand]!, this.sides[k1 * 2 + hand]!, f), tight, near), col = mix(this.pressed(k, sec), this.pressed(k1, sec), f);
    const rank = Math.abs(q.u) === 1 ? 1 : 0, side = q.u > 0 ? 1 : -1, wide = room - 1.05, p = Math.min(1, col / 2);
    /* by himself he does not go by a line */
    const wave = (z: number): number => Math.sin(z * 0.045 + q.h * 50) * 0.6 + Math.sin(z * 0.11 + q.h * 90) * 0.4, own = Math.max(0, wide / 3 - 0.42) * (1 - p);
    const lane = (z: number): number => { const calm = q.u * wide + own * wave(z), gone = side * Math.max(Math.abs(calm), Math.min(room - 0.35 - 0.55 * (1 - rank), col + 0.6 + 0.6 * rank + Math.max(0, room - col - 1.7) * (rank * 0.5 + 0.42 * q.h))); return calm + (gone - calm) * p; };
    let lat = lane(s), slope = lane(s + 0.5) - lat;
    /* to the wall, and from it */
    const K = q.k0 + q.t.length - 1, wall = side * (room - SITS), to = q.end !== 'home' ? smooth((s - (K * DS - 7)) / 7) : 0, off = q.rises ? 1 - smooth((s - q.k0 * DS) / 7) : 0, e = Math.max(to, off);
    if (e > 0) { slope = slope * (1 - e) + (wall - lat) * ((to > 0 ? 6 : -6) * e * (1 - e)) / 14; lat += (wall - lat) * e; }
    const o = this.spot_; o.way = way; o.yaw = way + Math.atan2(slope, 0.5); o.x = wx + Math.cos(way) * lat; o.z = wz + Math.sin(way) * lat; o.y = y0 > -9000 && y1 > -9000 ? y0 + (y1 - y0) * e_ : -1e4; o.lat = lat;
    return o;
  }

  private told = NaN; private readonly nearAt = new Float64Array(EACH_ROWS);
  /** The frame's second: every man's place is written for the figures' shader. How many of a row are there at all. */
  tell(sec: number): boolean {
    if (sec < this.from - 1 || sec > this.until + 1) return false;
    if (sec === this.told) return true;
    this.told = sec;
    for (let r = 0; r < this.rows; r++) for (let m = 0; m < this.men; m++) {
      const o = (r * EACH * 2 + m * 2) * 4, g = this.goes(r, m, sec), d = this.data;
      if (!g) { d[o + 5] = 0; continue; }
      d[o] = g.x; d[o + 1] = g.z; d[o + 2] = g.yaw; d[o + 3] = g.y; d[o + 4] = g.own; d[o + 5] = g.role; d[o + 6] = g.sat; d[o + 7] = g.moving;
    }
    this.texture.needsUpdate = true;
    return true;
  }
  /** as it was told last: a man's place, x, z, and the deck he is on (false: he is not there) */
  man(r: number, m: number, out: Float64Array): number | null {
    const o = (r * EACH * 2 + m * 2) * 4, d = this.data;
    if (!d[o + 5]) return null;
    out[0] = d[o]!; out[1] = d[o + 1]!;
    return d[o + 3]!;
  }
  /** how far the nearest man of a row is from a point */
  near(r: number, x: number, z: number): number {
    let best = Infinity; const d = this.data;
    for (let m = 0, o = r * EACH * 8; m < this.men; m++, o += 8) if (d[o + 5]) { const a = d[o]! - x, b = d[o + 1]! - z, q = a * a + b * b; if (q < best) best = q; }
    return (this.nearAt[r] = Math.sqrt(best));
  }
  dispose(): void { this.texture.dispose(); }
}
/** The way, a point every metre — x, z, whither, the deck — its corners cut round, so that who goes by the wall does not leap about them; a gate's arch and the bridge as they are */
function rounded(line: WayLine): Float64Array {
  const n = Math.ceil(line.length) + 2, w = Array.from({ length: n }, (_, i) => line.at(Math.min(i, line.length))), room = new Float64Array(n).fill(TURN), P = new Float64Array(n * 4);
  for (let i = 0; i < n; i++) if (i < 2 || i > n - 4 || w[i]!.narrow < 0.62 || w[i]!.y > -9000) for (let d = -TURN - 2; d <= TURN + 2; d++) if (room[i + d] !== undefined) room[i + d] = Math.min(room[i + d]!, Math.max(0, Math.abs(d) - 2));
  let x = w.map((q) => q.x), z = w.map((q) => q.z);
  for (let t = 0; t < 2; t++) {
    const mean = (v: number[]): number[] => v.map((_, i) => { const r = Math.floor(room[i]!); let sum = 0; for (let d = -r; d <= r; d++) sum += v[i + d]!; return sum / (2 * r + 1); });
    x = mean(x); z = mean(z);
  }
  let was = w[0]!.yaw;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 2, i + 1), dx = x[b]! - x[a]!, dz = z[b]! - z[a]!; let yaw = Math.hypot(dx, dz) > 0.2 ? Math.atan2(dx, -dz) : was;
    yaw = was + (yaw - was - 2 * Math.PI * Math.floor((yaw - was + Math.PI) / (2 * Math.PI))); P.set([x[i]!, z[i]!, (was = yaw), w[i]!.y], i * 4);
  }
  return P;
}
const wayOf = (h: Home): number => { let l = 0; for (let i = 1; i < h.length; i++) l += Math.hypot(h[i]!.x - h[i - 1]!.x, h[i]!.z - h[i - 1]!.z); return l + 6; };

/** The seconds a column is at a place of the way: `line`, `at`, `long` — its own way, how far its head is along it at `off`, and its length; `v` — its pace; no farther than `wide` m from it; `off` — how far its middle goes from the place. */
export function passes(p: { x: number; z: number }, c: { line: WayLine; off: number; at: number; long: number; v: number; came: number }, wide: number): { from: number; to: number; off: number } | null {
  const P = c.line.p; let best = wide, s = -1;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1]!, b = P[i]!, dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, f = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / L2)), d = Math.hypot(a.x + dx * f - p.x, a.z + dz * f - p.z);
    if (d < best) { best = d; s = a.s + (b.s - a.s) * f; }
  }
  if (s < 0) return null;
  const from = c.off + Math.max(0, s - c.at) / c.v, to = c.off + (s - c.at + c.long) / c.v;
  return to > c.off && from < c.came ? { from, to: Math.min(to, c.came + 30), off: best } : null;
}

/** The same places for the figures' shader: two texels a man. */
export const EACH_GLSL = /* glsl */ `
uniform highp sampler2D uEach;
/* L-122: how far he has sat down by the wall, 0..1; how short his steps are */
float gSat = 0.0, gShort = 1.0;
vec4 eachAt(float row, float n, int k) { return texelFetch(uEach, ivec2(int(n + 0.5) * 2 + k, int(row + 0.5)), 0); }
`;
