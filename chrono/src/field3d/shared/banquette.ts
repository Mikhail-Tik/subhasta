/* field3d/shared/banquette.ts — BOARD L-124: an earthwork as those who hold it use it. A flèche or a lunette was a bank of bare earth with nobody on it; its
   guns stood in one ruled line, some of them in the bank and in the ditch before it.

   The section of a field work of the time: J. J. B. de Gassendi, Aide-mémoire à l'usage des officiers d'artillerie de France, t. 2 (1798), p. 658: «La largeur de la
   Banquette qui est au pied du parapet, doit avoir 4 pi. 6 po. et 10 à 12 pi., si on y met des pièces de campagne»; of two to three feet high, its slope is twice its
   height. The top of the parapet falls outwards a foot to the toise, and over the step it stands 4 feet 2 inches (1.35 m): over one of 4½ feet a man of 5 feet
   6 inches fires «avec gêne» (p. 659). The men of 1812 were on an average three inches shorter still, so here it is 1.32 m, more or less. That the Russian works were built by the
   same measures, the cuts before the guns, the planks under their wheels, and who stood where are ours, a reconstruction.
   One outline serves the mesh (works.ts), the places of the guns and of the men (army.ts) and the ground the figures stand on (crowd.ts). */
import * as THREE from 'three';
import { hash11 } from '../drill';
import { POSTS, POST_KIND, type Posted } from './posts';
import { within } from './rampart';

export interface Spot { x: number; z: number }
/** What the page knows of a work: its middle and front, the outline of its record, how many guns the record gives it, whether logs close its gorge */
export interface Fort extends Spot { yaw: number; kind?: string; trace?: Spot[]; guns?: number; palisade?: boolean }
/** One straight face of the crest: from a to b, the way along it (u), outwards (n); m of the trace before it; how far the next face turns away at either end
 *  (the tangent of half the angle; −1: the work is open there); whether it looks to the enemy, so that guns stand behind it */
export interface Face { a: Spot; b: Spot; len: number; ux: number; uz: number; nx: number; nz: number; from: number; t0: number; t1: number; front: boolean }
export interface Outline { pts: Spot[]; closed: boolean; /** its middle */ c: Spot; /** to the enemy */ fx: number; fz: number; faces: Face[]; length: number; palisade: boolean;
  /** the middle of its open side (of a closed work: its own), and half that side */ gorge: Spot; half: number }
/** A gun's place: its axle, the way it looks, its face, and where along the trace it stands */
export interface Station extends Spot { yaw: number; face: number; s: number }

/** the step over the ground, m; where its two ranks stand behind the crest; the axle of a gun behind it */
export const STEP = 0.82, RANK = [1.4, 2.04] as const, AXLE = 2.4;
/** half the platform of a gun along the face, m; the least room between two guns, and the most (ours) */
const PLATFORM = 2.3, CLOSE = 4.05, WIDE = 12;
/** The section across, from the inner foot to beyond the ditch: m out from the crest, m over the ground, and how much of the earth's unevenness it has */
const SECTION: readonly (readonly [number, number, number])[] = [[-4.05, 0.03, 0], [-2.35, STEP, 0.12], [-0.85, STEP, 0.12], [-0.38, 2.14, 0.85], [0.7, 1.98, 0.6], [1.8, 1.62, 1], [3.0, 0.88, 1], [4.0, 0.25, 1], [4.6, 0.06, 1], [7.6, 0.06, 1], [8.4, 0.03, 1]];
/** … behind a gun the step is twelve feet deep; and before its muzzle the crest is cut down: to what height, and how wide on either hand */
const DEEP: readonly number[] = [-6.45, -4.75], CUT: Readonly<Record<number, readonly [number, number]>> = { 3: [1.5, 0.4], 4: [1.45, 0.8], 5: [1.3, 1.2] };
/** the open ends run down to the ground over so many metres, and draw in towards the crest, the ditch with them */
const END = 2.6, DRAWN = 0.35, MIDDLE = 0.4;

const smooth = (v: number): number => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };

/** where the inner foot of the step lies, m from the crest's line */
export const INNER = SECTION[0]![0];

function outline(pts: Spot[], closed: boolean, yaw: number, palisade: boolean): Outline {
  const n = pts.length, k = closed ? n : n - 1, c = { x: pts.reduce((q, p) => q + p.x, 0) / n, z: pts.reduce((q, p) => q + p.z, 0) / n };
  const p0 = pts[0]!, p1 = pts[n - 1]!, gorge = closed ? c : { x: (p0.x + p1.x) / 2, z: (p0.z + p1.z) / 2 };
  let fx = Math.sin(yaw), fz = -Math.cos(yaw), half = 0;
  if (!closed) {
    const gx = p1.x - p0.x, gz = p1.z - p0.z, l = Math.hypot(gx, gz) || 1; half = l / 2;
    fx = -gz / l; fz = gx / l;
    if (fx * (c.x - gorge.x) + fz * (c.z - gorge.z) < 0) { fx = -fx; fz = -fz; }
  }
  let from = 0;
  const faces = Array.from({ length: k }, (_, i): Face => {
    const a = pts[i]!, b = pts[(i + 1) % n]!, len = Math.hypot(b.x - a.x, b.z - a.z) || 1, ux = (b.x - a.x) / len, uz = (b.z - a.z) / len;
    let nx = -uz, nz = ux;
    if (nx * ((a.x + b.x) / 2 - c.x) + nz * ((a.z + b.z) / 2 - c.z) < 0) { nx = -nx; nz = -nz; }
    const f = { a, b, len, ux, uz, nx, nz, from, t0: -1, t1: -1, front: nx * fx + nz * fz > 0.45 }; from += len;
    return f;
  });
  for (let i = 0; i < k; i++) {
    if (!closed && i === k - 1) break;
    const p = faces[i]!, q = faces[(i + 1) % k]!, dot = Math.min(1, Math.max(-0.8, p.nx * q.nx + p.nz * q.nz));
    p.t1 = q.t0 = Math.sqrt((1 - dot) / (1 + dot));
  }
  return { pts, closed, c, fx, fz, faces, length: from, palisade, gorge, half };
}

/** The crests of a work: by its record's outline; where there is none, the drill of the time — an arrow, a front with two flanks, five equal faces (a reconstruction) */
export function outlinesOf(w: Fort): Outline[] {
  const T = w.trace;
  if (T && T.length >= 2) {
    const last = T[T.length - 1]!, closed = T.length > 3 && Math.hypot(last.x - T[0]!.x, last.z - T[0]!.z) < 0.5;
    return [outline(closed ? T.slice(0, -1) : T.slice(), closed, w.yaw, !!w.palisade && !closed)];
  }
  const c = Math.cos(w.yaw), s = Math.sin(w.yaw), at = (q: readonly (readonly [number, number])[]): Spot[] => q.map(([a, b]) => ({ x: w.x + c * a + s * b, z: w.z + s * a - c * b }));
  if (w.kind === 'fleche') return ([[0, -35], [-170, 0], [170, 0]] as const).map(([x, z]) => outline(at([[-34 + x, -14 + z], [x, 16 + z], [34 + x, -14 + z]]), false, w.yaw, false));
  if (w.kind === 'lunette' || w.kind === 'battery') return [outline(at([[-55, -28], [-38, 12], [38, 12], [55, -28]]), false, w.yaw, false)];
  return [outline(at(Array.from({ length: 5 }, (_, k) => { const a = (k / 5) * Math.PI * 2; return [Math.sin(a) * 26, Math.cos(a) * 26] as const; })), true, w.yaw, false)];
}

/* what a gun takes of the ground with its men, and its limber behind it: from, to behind the axle, half its width */
const TAKES = [[-1.6, 3.6, 1.2], [6.4, 8.7, 0.9]] as const, ROOM = 0.2;
type Box = readonly (readonly [number, number])[];
const boxesOf = (x: number, z: number, nx: number, nz: number): Box[] => TAKES.map(([a, b, w]) => ([[a, -w], [a, w], [b, w], [b, -w]] as const).map(([d, e]) => [x - nx * d - nz * e, z - nz * d + nx * e] as const));
/* how far apart two such boxes are, m (below nought: one stands in the other) */
function apart(p: Box, q: Box): number {
  let best = -Infinity;
  for (const P of [p, q]) for (let i = 0; i < 2; i++) {
    const ex = P[i + 1]![0] - P[i]![0], ez = P[i + 1]![1] - P[i]![1], l = Math.hypot(ex, ez), ax = -ez / l, az = ex / l;
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const [x, z] of p) { const v = ax * x + az * z; a0 = Math.min(a0, v); a1 = Math.max(a1, v); }
    for (const [x, z] of q) { const v = ax * x + az * z; b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
    best = Math.max(best, b0 - a1, a0 - b1);
  }
  return best;
}
/** Where the guns of a work stand: on the faces that look to the enemy, evenly on each, square to it; near a corner so far from it that they do not stand in one
 *  another with their trails and limbers. No more than the work has room for. */
export function stationsOf(o: Outline, guns = Infinity): Station[] {
  interface On { f: Face; k: number; lo: number; hi: number; n: number }
  const on: On[] = o.faces.map((f, k) => ({ f, k, lo: f.t0 < 0 ? 0.6 + PLATFORM : 2.6, hi: f.len - (f.t1 < 0 ? 0.6 + PLATFORM : 2.6), n: 0 })).filter((q) => q.f.front && q.hi > q.lo);
  const most = (q: On): number => 1 + Math.floor((q.hi - q.lo) / CLOSE + 1e-6);
  const along = (q: On, lo: number, hi: number): number[] => { const step = q.n > 1 ? Math.min(WIDE, (hi - lo) / (q.n - 1)) : 0; return Array.from({ length: q.n }, (_, i) => (lo + hi) / 2 + step * (i - (q.n - 1) / 2)); };
  const boxes = (q: On, at: readonly number[]): Box[] => at.flatMap((u) => boxesOf(q.f.a.x + q.f.ux * u - q.f.nx * AXLE, q.f.a.z + q.f.uz * u - q.f.nz * AXLE, q.f.nx, q.f.nz));
  const between = (p: Box[], q: Box[]): number => { let d = Infinity; for (const a of p) for (const b of q) { const v = apart(a, b); if (v < d) d = v; } return d; };
  for (let i = 0; i < Math.min(guns, 200); i++) {
    /* the next gun goes to the face where it has the most room */
    let best: On | null = null;
    for (const q of on) if (q.n < most(q) && (!best || (q.hi - q.lo + CLOSE) / (q.n + 1) > (best.hi - best.lo + CLOSE) / (best.n + 1) + 1e-6)) best = q;
    if (!best) break;
    best.n++;
  }
  /* two faces with guns that meet: both move back from the corner, no farther than they must; a gun there is no room for stands elsewhere */
  const whole = on.map((q) => ({ lo: q.lo, hi: q.hi }));
  for (let tries = 0; tries < 40; tries++) {
    on.forEach((q, i) => { q.lo = whole[i]!.lo; q.hi = whole[i]!.hi; });
    let tight: On | null = null;
    for (const q of on) {
      const r = on.find((e) => e.k === (q.k + 1) % o.faces.length); if (!r || r === q || !q.n || !r.n || (!o.closed && r.k === 0)) continue;
      const P: { back: number; at: Box[] }[] = [], R: typeof P = [];
      for (let back = 0; back < 16; back += 0.4) {
        const h = q.hi - back, l = r.lo + back;
        if (h >= q.lo && (q.n < 2 || (h - q.lo) / (q.n - 1) >= CLOSE - 1e-6)) P.push({ back, at: boxes(q, along(q, q.lo, h)) });
        if (l <= r.hi && (r.n < 2 || (r.hi - l) / (r.n - 1) >= CLOSE - 1e-6)) R.push({ back, at: boxes(r, along(r, l, r.hi)) });
      }
      let best = Infinity, p = 0, e = 0, wide = -Infinity;
      for (const a of P) for (const b of R) { const far = Math.hypot(a.back, b.back); if (far >= best) continue; const d = between(a.at, b.at); if (d >= ROOM) { best = far; p = a.back; e = b.back; } else if (best === Infinity && d > wide) { wide = d; p = a.back; e = b.back; } }
      q.hi -= p; r.lo += e;
      if (best === Infinity) tight = q.n >= r.n ? q : r;
    }
    if (!tight) break;
    tight.n--;
  }
  return on.flatMap((q) => along(q, q.lo, q.hi).map((u) => ({ x: q.f.a.x + q.f.ux * u - q.f.nx * AXLE, z: q.f.a.z + q.f.uz * u - q.f.nz * AXLE, yaw: Math.atan2(q.f.nx, -q.f.nz), face: q.k, s: q.f.from + u })));
}
/** … of each of its crests (an old drawing of flèches has three), as many as the record gives; where nothing says a work had guns, its crest is whole */
export function gunsOf(w: Fort, lines = outlinesOf(w)): Station[][] {
  let left = w.guns ?? 0;
  const all = lines.map((o) => stationsOf(o, Math.ceil(left / lines.length)));
  return all.map((q) => { const some = q.slice(0, left); left -= some.length; return some; });
}
/** How many guns the record says a work held: as many as its plan shows, else by its size («8 орудий по размеру (на плане — 7)») */
export function gunsTold(placed: string): { guns?: number } { const n = /на плане — (\d+)/.exec(placed) ?? /(\d+)\s+оруди/.exec(placed); return n ? { guns: Number(n[1]) } : {}; }
/** a way as the shader of the planks reads it: 0…2π */
export const wrapYaw = (yaw: number): number => yaw - 2 * Math.PI * Math.floor(yaw / (2 * Math.PI));

/** The section of the bank at a place along the trace, for the mesh: m out, m up, the share of unevenness. Its guns widen the step and cut the crest. */
export function sectionAt(o: Outline, guns: readonly Station[], s: number): [number, number, number][] {
  let deep = 0, end = 1, in_ = 1;
  const gap = (g: Station): number => { const d = Math.abs(s - g.s); return o.closed ? Math.min(d, o.length - d) : d; };
  const on = guns.map((g) => ({ g, d: gap(g) })).sort((a, b) => a.d - b.d);
  if (on[0]) deep = (1 - smooth((on[0].d - PLATFORM + 0.2) / 1.2)) * (0.9 + 0.22 * hash11(Math.fround(on[0].g.s * 0.37 + 0.11)));
  /* between two guns that stand close the step does not run in again */
  if (on[1]) { const [p, q] = [on[0]!.g, on[1].g], between = Math.abs(p.s - q.s), wrapped = o.closed ? Math.min(between, o.length - between) : between; if (Math.abs(on[0]!.d + on[1].d - wrapped) < 0.01 && wrapped < 2 * PLATFORM + (p.face === q.face ? 2 : 5.6)) deep = Math.max(deep, 0.97); }
  if (!o.closed) { const at = Math.min(s, o.length - s); end = smooth(at / END); in_ = Math.sqrt(1 - (1 - Math.min(1, at / END)) ** 2); }
  return SECTION.map(([out, up, uneven], q) => {
    let u = q < 2 ? out + (DEEP[q]! - out) * deep : out, h = up, k = uneven;
    const cut = CUT[q];
    if (cut && on[0]) { const w = 1 - smooth((on[0].d - cut[1]) / 0.3); h += (Math.min(h, cut[0]) - h) * w; k *= 1 - 0.6 * w; }
    if (q < 9) h = 0.03 + (h - 0.03) * end;
    if (in_ < 1) u = MIDDLE + (u - MIDDLE) * (DRAWN + (1 - DRAWN) * in_);
    return [u, h, k * end];
  });
}
/** Where along a face the mesh takes its sections: every metre or so, and close by a gun's cut and the edges of its platform */
export function cutsOf(o: Outline, guns: readonly Station[], k: number): number[] {
  const f = o.faces[k]!, at = [0], all: number[] = [];
  const steps = Math.max(1, Math.ceil(f.len / 1.1));
  for (let i = 1; i < steps; i++) { const u = (f.len * i) / steps; if (o.closed || ((f.t0 >= 0 || u > END) && (f.t1 >= 0 || f.len - u > END))) all.push(u); }
  for (const g of guns) if (g.face === k) for (const d of [0.38, 0.72, 1.12, 1.5, PLATFORM - 0.2, PLATFORM + 0.4, PLATFORM + 1]) all.push(g.s - f.from - d, g.s - f.from + d);
  if (!o.closed) for (const d of [0.3, 0.9, 1.7, END]) { if (f.t0 < 0) all.push(d); if (f.t1 < 0) all.push(f.len - d); }
  for (const u of all.sort((a, b) => a - b)) if (u - at[at.length - 1]! > 0.16 && f.len - u > 0.16) at.push(u);
  return at;
}
/** The way out from the crest at a place on a face: square to it, and at a corner halfway between the two faces, so that they meet without a gap */
export function outAt(o: Outline, k: number, u: number): [number, number] {
  const f = o.faces[k]!, most = f.len * 0.5, room = (t: number): number => Math.min(most, Math.max(0.01, 8 * t));
  const lean = (f.t0 > 0 ? -f.t0 * Math.max(0, 1 - u / room(f.t0)) : 0) + (f.t1 > 0 ? f.t1 * Math.max(0, 1 - (f.len - u) / room(f.t1)) : 0);
  return [f.nx + f.ux * lean, f.nz + f.uz * lean];
}

/* the ground of a gun's men, from its muzzle to its limber */
const atGun = (g: Station, x: number, z: number): boolean => { const dx = x - g.x, dz = z - g.z, s = Math.sin(g.yaw), c = Math.cos(g.yaw), behind = c * dz - s * dx; return Math.abs(dx * c + dz * s) < 2.4 && behind > -2.6 && behind < 10; };
/** One battalion that holds a work: its men on the step between the guns and along the flanks in two ranks, the front one firing over the parapet; the others in
 *  their platoons by the gorge, clear of the guns and of the way to their limbers. `at`: where it would stand in line, its own frame; `extras`: its officers and
 *  sergeants, `party` of them round the colours. Null when the work has no room for a man to fire from. */
export function garrisonOf(o: Outline, guns: readonly Station[], at: Spot & { yaw: number }, men: number, extras: number, party: number, seed: number): Posted | null {
  const c = Math.cos(at.yaw), s = Math.sin(at.yaw), rnd = (n: number): number => hash11(Math.fround(seed * 7.13 + n * 0.0137)), rx = -o.fz, rz = o.fx;
  interface P { x: number; z: number; turn: number; kind: number }
  const wrap = (a: number): number => a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
  const own = (x: number, z: number, yaw: number, kind: number): P => ({ x: c * (x - at.x) + s * (z - at.z), z: -s * (x - at.x) + c * (z - at.z), turn: wrap(yaw - at.yaw), kind });
  interface Kept extends P { dear: number }
  const fires: Kept[] = [], back: Kept[] = [];
  o.faces.forEach((f, k) => {
    const yaw = Math.atan2(f.nx, -f.nz);
    RANK.forEach((d, r) => {
      const edge = (t: number): number => (t < 0 ? END + 0.2 : d * t + 0.36);
      const lo = edge(f.t0), hi = f.len - edge(f.t1), n = Math.floor((hi - lo) / 0.68) + 1;
      for (let i = 0; i < n; i++) {
        const j = k * 977 + r * 401 + i, u = lo + i * 0.68 + (r ? 0.34 : 0) + (rnd(j) - 0.5) * 0.12, off = d + (rnd(j + 5000) - 0.5) * 0.1;
        if (u > hi || guns.some((g) => g.face === k && Math.abs(g.s - f.from - u) < PLATFORM + 0.25)) continue;
        const x = f.a.x + f.ux * u - f.nx * off, z = f.a.z + f.uz * u - f.nz * off;
        if (guns.some((g) => atGun(g, x, z))) continue;
        (r ? back : fires).push({ ...own(x, z, yaw + (rnd(j + 9000) - 0.5) * (r ? 0.5 : 0.16), r ? POST_KIND.wait : POST_KIND.low), dear: rnd(k * 733 + Math.floor((i + 2.4 * rnd(k * 31 + Math.floor(i / 9))) / 4.3) * 7 + 20011) * 0.8 + rnd(j + 12007) * 0.2 + (f.front ? 0.14 : 0) });
      }
    });
  });
  if (fires.length < 8) return null;
  /* a work too long for them: they stand in knots of a few men with gaps between, thicker on the side of the enemy; one platoon stays with the colours */
  if (fires.length + back.length > men) {
    const hold = Math.max(8, men - 36), keep = (q: Kept[], n: number): Kept[] => (q.length <= n ? q : [...q].sort((x, y) => y.dear - x.dear).slice(0, n));
    const front = keep(fires, hold), behind = keep(back, hold - front.length); fires.splice(0, Infinity, ...front); back.splice(0, Infinity, ...behind);
  }
  /* the platoons of the reserve, twelve files in three ranks, in lines across the gorge: within the work where it is deep enough, the others behind it */
  const F = 12, file = 0.62, rank = 0.75, wide = F * file + 1.1, free = (x: number, z: number): boolean => {
    for (const f of o.faces) { const along = (x - f.a.x) * f.ux + (z - f.a.z) * f.uz, off = (x - f.a.x) * f.nx + (z - f.a.z) * f.nz; if (along > -8.6 && along < f.len + 8.6 && off > -4.4 && off < 8.8 && !(along < 0 && f.t0 < 0) && !(along > f.len && f.t1 < 0)) return false; }
    if (guns.some((g) => atGun(g, x, z))) return false;
    const v = (o.gorge.x - x) * o.fx + (o.gorge.z - z) * o.fz;
    /* (ahead of the gorge only between the banks, never outside before them) */
    if ((v < 0 || o.closed) && !within(o.pts, x, z)) return false;
    return !(o.palisade && v > -3.4 && v < 0.6);
  };
  const need = Math.max(0, men + extras - fires.length - back.length), reserve: { p: P; k: number; f: number; r: number }[] = [], heads: P[] = [], lines = o.closed ? [-6, -2, 2, 6, 10, 14] : [-13.5, -10.4, -7.3, 4, 7.1, 10.2, 13.3, 16.4, 19.5];
  const across = Math.ceil((o.closed ? 20 : o.half + 6) / wide), order = Array.from({ length: across * 2 + 1 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2)), front = Math.atan2(o.fx, -o.fz);
  let k = 0;
  for (const v of lines) for (const i of order) {
    if (reserve.length >= need) break;
    const spots = Array.from({ length: F * 3 }, (_, m) => { const f = m % F, r = Math.floor(m / F), u = i * wide + (f - (F - 1) / 2) * file, w = v + r * rank; return { x: o.gorge.x + rx * u - o.fx * w, z: o.gorge.z + rz * u - o.fz * w, f, r }; });
    if (!spots.every((q) => free(q.x, q.z))) continue;
    for (const q of spots) if (reserve.length < need) { const j = k * 41 + q.r * 12 + q.f; reserve.push({ p: own(q.x + (rnd(j + 211) - 0.5) * 0.13, q.z + (rnd(j + 733) - 0.5) * 0.13, front + (rnd(j + 1211) - 0.5) * 0.12, POST_KIND.wait), k, f: q.f, r: q.r }); }
    /* the officer of a platoon at its right, his sergeant in the interval behind him */
    const e = i * wide + ((F - 1) / 2) * file + 0.86; for (const w of [v, v + 1.4]) { const x = o.gorge.x + rx * e - o.fx * w, z = o.gorge.z + rz * e - o.fz * w; if (free(x, z)) heads.push(own(x, z, front, POST_KIND.wait)); }
    k++;
  }
  const all = [...fires, ...back, ...reserve.map((q) => q.p)];
  /* (more men than ground: they stand on behind the last of them) */
  for (let n = 0; all.length < men; n++) { const u = ((n % 40) - 19.5) * file, w = (o.closed ? 17 : 22.8) + Math.floor(n / 40) * rank; all.push(own(o.gorge.x + rx * u - o.fx * w, o.gorge.z + rz * u - o.fz * w, front, POST_KIND.wait)); }
  const row = new Float32Array(POSTS * 4), box: Posted['box'] = [Infinity, -Infinity, Infinity, -Infinity], taken = new Set<P>();
  const put = (n: number, p: P): void => { row.set([p.x, p.z, p.turn, p.kind], n * 4); box[0] = Math.min(box[0], p.x); box[1] = Math.max(box[1], p.x); box[2] = Math.min(box[2], p.z); box[3] = Math.max(box[3], p.z); };
  /* the colours before the middle of the first platoon, their guard about them; the officers with their platoons, those left over behind the parapet */
  const mid = reserve.filter((q) => q.k === 0 && q.r === 0), centre = mid.length ? mid[mid.length >> 1]!.p : all[all.length >> 1]!, lead = extras - party;
  const step = (u: number, w: number): P => ({ ...centre, x: centre.x + Math.cos(centre.turn) * u - Math.sin(centre.turn) * w, z: centre.z + Math.sin(centre.turn) * u + Math.cos(centre.turn) * w });
  for (let e = 0; e < extras; e++) put(POSTS - 1 - e, e < lead ? heads[e] ?? step((e - heads.length) * 0.8 - 2, -1.9) : step((e - lead - (party - 1) / 2) * 0.66, -0.95));
  /* the files keep their order from left to right; the last numbers, who fall first, are taken from among all of them */
  const sorted = all.slice(0, men).sort((a, b) => a.x - b.x || a.z - b.z), last = Math.floor(men * 0.2), tail = sorted.filter((_, i) => Math.floor(((i + 1) * last) / men) > Math.floor((i * last) / men));
  for (const p of tail) taken.add(p);
  sorted.filter((p) => !taken.has(p)).forEach((p, i) => put(i, p));
  tail.forEach((_, i) => put(men - last + i, tail[(i * 7919) % tail.length]!));
  return { row, box, fire: fires.length, wait: men - fires.length, open: 0 };
}

/* ───────── the ground the figures stand on ───────── */
const TILE = 16, FINE = 0.25, SIDE = TILE / FINE + 1, ACROSS = 16, WIDTH = SIDE * ACROSS;
type Quad = readonly [Spot & { y: number }, Spot & { y: number }, Spot & { y: number }, Spot & { y: number }];

/** How high the banks stand over the measured ground, in tiles of sixteen metres where there is any bank; the shader and the page read the same numbers */
export class Rise {
  readonly texture: THREE.DataTexture;
  /** the corner of the tiles' map, its cells across and down; the row its cells begin at */
  readonly at: THREE.Vector4; readonly row: number;
  private readonly map: Int32Array; private readonly data: Float32Array;
  constructor(quads: readonly Quad[], ground: (x: number, z: number) => number) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const q of quads) for (const p of q) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    x0 = Math.floor(x0 / TILE) * TILE; z0 = Math.floor(z0 / TILE) * TILE;
    const nx = Math.floor((x1 - x0) / TILE) + 1, nz = Math.floor((z1 - z0) / TILE) + 1; this.map = new Int32Array(nx * nz);
    this.at = new THREE.Vector4(x0, z0, nx, nz);
    /* every fine point a face covers: its height over the ground */
    const tiles: Float32Array[] = [], put = (i: number, j: number, h: number): void => {
      /* (a point on the edge of a tile belongs to its neighbours too) */
      const per = SIDE - 1; for (let a = Math.floor((i - 1) / per); a <= Math.floor(i / per); a++) for (let b = Math.floor((j - 1) / per); b <= Math.floor(j / per); b++) {
        const u = i - a * per, v = j - b * per; if (a < 0 || b < 0 || a >= nx || b >= nz || u > per || v > per) continue;
        let t = this.map[b * nx + a]!; if (!t) { tiles.push(new Float32Array(SIDE * SIDE)); t = this.map[b * nx + a] = tiles.length; }
        const T = tiles[t - 1]!; T[v * SIDE + u] = Math.max(T[v * SIDE + u]!, h);
      }
    };
    for (const [a, b, c, d] of quads) for (const [p, q, r] of [[a, b, c], [a, c, d]] as const) {
      const area = (q.x - p.x) * (r.z - p.z) - (r.x - p.x) * (q.z - p.z); if (Math.abs(area) < 1e-8) continue;
      for (let i = Math.ceil((Math.min(p.x, q.x, r.x) - x0) / FINE); i <= Math.floor((Math.max(p.x, q.x, r.x) - x0) / FINE); i++) for (let j = Math.ceil((Math.min(p.z, q.z, r.z) - z0) / FINE); j <= Math.floor((Math.max(p.z, q.z, r.z) - z0) / FINE); j++) {
        const x = x0 + i * FINE, z = z0 + j * FINE, u = ((x - p.x) * (r.z - p.z) - (z - p.z) * (r.x - p.x)) / area, v = ((z - p.z) * (q.x - p.x) - (x - p.x) * (q.z - p.z)) / area;
        if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
        const h = p.y + u * (q.y - p.y) + v * (r.y - p.y) - ground(x, z); if (h > 0.02) put(i, j, h);
      }
    }
    this.row = Math.ceil(tiles.length / ACROSS) * SIDE;
    const H = this.row + Math.ceil((nx * nz) / WIDTH);
    this.data = new Float32Array(WIDTH * H);
    tiles.forEach((T, n) => { const ox = (n % ACROSS) * SIDE, oz = Math.floor(n / ACROSS) * SIDE; for (let v = 0; v < SIDE; v++) this.data.set(T.subarray(v * SIDE, (v + 1) * SIDE), (oz + v) * WIDTH + ox); });
    this.map.forEach((t, k) => { this.data[this.row * WIDTH + k] = t; });
    this.texture = new THREE.DataTexture(this.data, WIDTH, H, THREE.RedFormat, THREE.FloatType);
    this.texture.minFilter = this.texture.magFilter = THREE.NearestFilter; this.texture.needsUpdate = true;
  }
  /** the height of the bank over the ground at a point, m (0: none) */
  over(x: number, z: number): number {
    const gx = (x - this.at.x) / TILE, gz = (z - this.at.y) / TILE; if (gx < 0 || gz < 0 || gx >= this.at.z || gz >= this.at.w) return 0;
    const i = Math.floor(gx), j = Math.floor(gz), t = this.map[j * this.at.z + i]!; if (!t) return 0;
    const qx = (gx - i) * (SIDE - 1), qz = (gz - j) * (SIDE - 1), a = Math.floor(qx), b = Math.floor(qz), fx = qx - a, fz = qz - b, o = (Math.floor((t - 1) / ACROSS) * SIDE + b) * WIDTH + ((t - 1) % ACROSS) * SIDE + a, d = this.data;
    return (d[o]! * (1 - fx) + d[o + 1]! * fx) * (1 - fz) + (d[o + WIDTH]! * (1 - fx) + d[o + WIDTH + 1]! * fx) * fz;
  }
  dispose(): void { this.texture.dispose(); }
}
/** the same for the figures' shader */
export const RISE_GLSL = /* glsl */ `
uniform highp sampler2D uRise;
uniform vec4 uRiseAt;
uniform float uRiseRow;
/* L-124: how high a bank of earth stands over the measured ground here */
float riseAt(ivec2 c) { return texelFetch(uRise, c, 0).r; }
float rise(vec2 xz) {
  vec2 g = (xz - uRiseAt.xy) / ${TILE.toFixed(1)};
  if (g.x < 0.0 || g.y < 0.0 || g.x >= uRiseAt.z || g.y >= uRiseAt.w) return 0.0;
  ivec2 c = ivec2(g);
  int k = c.y * int(uRiseAt.z + 0.5) + c.x;
  int t = int(riseAt(ivec2(k % ${WIDTH}, int(uRiseRow + 0.5) + k / ${WIDTH})) + 0.5) - 1;
  if (t < 0) return 0.0;
  vec2 q = (g - vec2(c)) * ${(SIDE - 1).toFixed(1)}, i = floor(q), f = q - i;
  ivec2 o = ivec2((t % ${ACROSS}) * ${SIDE} + int(i.x), (t / ${ACROSS}) * ${SIDE} + int(i.y));
  return mix(mix(riseAt(o), riseAt(o + ivec2(1, 0)), f.x), mix(riseAt(o + ivec2(0, 1)), riseAt(o + ivec2(1, 1)), f.x), f.y);
}
`;
