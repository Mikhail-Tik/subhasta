/* field3d/shared/passage.ts — BOARD L-87, the passage of lines. A body on the march goes round who stands on its way (elbowroom.ts); where there is no
   way round, who stands lets it through, if it is of his own side: the files on its way fall back behind their neighbours, a dense column parts to
   both sides, a squadron wheels back by halves; when the last man has gone by they close up again. The armies of the time drilled it; which
   battalion did it on these fields at which minute no source says: the place and the minute come out of the records' own ways, and the rest is ours,
   a reconstruction. Here is the reckoning alone: where a way cuts a standing body, and how it may open. The men's own steps are drill.ts gateOf(). */
import type { Gate } from '../drill';
import { type Block, blockOf } from './elbowroom';

export interface Goer {
  /** where its head is, and when, s; `from` — where its tail stands before it sets off: since when */
  path: readonly { x: number; z: number; t: number; from?: number }[];
  /** half its width, m; how long after its head its tail comes by, s, and how far behind it is, m; until when the tail is there after the head has come to its place, s */
  half: number; lag: number; long: number; stays: number;
  /** a battery in line: so many guns so many metres apart */
  guns?: number; every?: number;
}
/** A body that stands: its place and facing, the ground it covers in its own frame, how far behind it is clear, and from when to when it is there. */
export interface Standing { x: number; z: number; yaw: number; box: readonly [number, number, number, number]; behind: number; horse: boolean; dense: boolean; from: number; to: number }
/** A way through it: its lean from straight back (to the right), how far to the right of the body's centre it passes, both as Gate has them */
export interface Cut { off: number; lean: number; half: number; every: number; from: number; to: number }
export type Way = Omit<Gate, 't' | 'closing'>;

/** (ours) clear ground to either side of who goes through, m */
const ROOM = 0.7;
interface At { u: number; v: number; t: number; from: number; s: number }

/** Where, and from when to when, a way cuts a standing body; null where it does not. */
export function cutOf(g: Goer, b: Standing): Cut | null {
  const c = Math.cos(b.yaw), n = Math.sin(b.yaw), [x0, x1, z0, z1] = b.box;
  let gone = 0;
  const P: At[] = g.path.map((q, i) => { if (i) gone += Math.hypot(q.x - g.path[i - 1]!.x, q.z - g.path[i - 1]!.z); return { u: c * (q.x - b.x) + n * (q.z - b.z), v: -n * (q.x - b.x) + c * (q.z - b.z), t: q.t, from: q.from ?? q.t, s: gone }; });
  let out: Cut | null = null;
  for (let k = 0; k < (g.guns ?? 1); k++) {
    const off = g.guns ? (k - (g.guns - 1) / 2) * g.every! : 0;
    let first = null as At | null, last = null as At | null;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1]!, e = P[i]!, du = e.u - a.u, dv = e.v - a.v, L = Math.hypot(du, dv);
      if (L < 1e-6) continue;
      const ox = -(dv / L) * off, oz = (du / L) * off, wu = (g.half * Math.abs(dv)) / L + ROOM, wv = (g.half * Math.abs(du)) / L + ROOM;
      let f0 = 0, f1 = 1;
      for (const [p, d, lo, hi] of [[a.u + ox, du, x0 - wu, x1 + wu], [a.v + oz, dv, z0 - wv, z1 + wv]] as const) {
        if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) f1 = -1; continue; }
        const q = (lo - p) / d, r = (hi - p) / d;
        f0 = Math.max(f0, Math.min(q, r)); f1 = Math.min(f1, Math.max(q, r));
      }
      if (f0 >= f1) continue;
      const at = (f: number): At => ({ u: a.u + ox + du * f, v: a.v + oz + dv * f, t: a.t + (e.t - a.t) * f, from: a.from + (e.from - a.from) * f, s: a.s + (e.s - a.s) * f });
      first ??= at(f0); last = at(f1);
    }
    if (!first || !last) continue;
    let du = last.u - first.u, dv = last.v - first.v;
    const L = Math.hypot(du, dv);
    if (L < 0.8) continue;
    if (dv < 0) { du = -du; dv = -dv; }
    const lean = Math.atan2(du, dv), to = P.at(-1)!.s - last.s < g.long ? Math.max(last.t + g.lag, g.stays) : last.t + g.lag;
    if (!out) out = { off: ((first.u + last.u) / 2) * Math.cos(lean) - ((first.v + last.v) / 2) * Math.sin(lean), lean, half: g.half + ROOM, every: g.guns ? g.every! : 0, from: first.from, to };
    else { out.from = Math.min(out.from, first.from); out.to = Math.max(out.to, to); }
  }
  return out;
}

const turnTo = (a: number, b: number): number => { const d = Math.abs(a - b); return Math.min(d, Math.PI - d); };
/** Two ways through one body at one time as one: side by side, one wide way; well apart, two of a kind; null where they cross. */
export function both(a: Cut, b: Cut): Cut | null {
  if (a.every || b.every || turnTo(a.lean, b.lean) > 0.45) return null;
  const from = Math.min(a.from, b.from), to = Math.max(a.to, b.to), lo = Math.min(a.off - a.half, b.off - b.half), hi = Math.max(a.off + a.half, b.off + b.half), lean = (a.lean + b.lean) / 2, half = Math.max(a.half, b.half), apart = Math.abs(a.off - b.off);
  if (apart > half * 4) return { off: a.off, lean, half, every: Math.round(apart * 4) / 4, from, to };
  return { off: (lo + hi) / 2, lean, half: (hi - lo) / 2, every: 0, from, to };
}

const SPLITS = [0, -0.25, 0.25, -0.5, 0.5, -0.75, 0.75, -1, 1] as const;
/** How a standing body opens for a cut: the first of the ways that puts nobody on another's ground (`free`), and the farthest any man has to go; null where there is none. */
export function openFor(cut: Cut, b: Standing, free: (b: Block) => boolean): { gate: Way; far: number } | null {
  const [x0, x1, z0, z1] = b.box, mid = (z0 + z1) / 2, C = Math.cos(cut.lean), S = Math.sin(cut.lean), D = b.behind, X = (x1 - x0) / 2, place = (q: readonly [number, number, number, number]): Block => blockOf(b, q);
  const way = (o: Partial<Way>): Way => ({ off: cut.off, half: cut.half, lean: cut.lean, split: 0, mode: 'fold', every: 0, ...o });
  /* the way along the body's own front, at the middle of its depth */
  const wide = cut.half / Math.max(C, 0.05), at = (cut.off + mid * S) / Math.max(C, 0.05);
  const fold = (): { gate: Way; far: number } | null => {
    if (C < 0.35) return null;
    /* falling back they go along the way, not across it */
    const run = (D * S) / C;
    if (cut.every) {
      /* a battery goes through gun by gun: a small way for each */
      return cut.half * 2 > cut.every * 0.55 ? null : { gate: way({ every: cut.every }), far: Math.hypot(wide + Math.abs(run), D) };
    }
    /* at the flank only so much of the way as the body stands on */
    const l0 = Math.max(at - wide, x0 - 0.3), l1 = Math.min(at + wide, x1 + 0.3), h = (l1 - l0) / 2, m = (l0 + l1) / 2;
    if (h <= 0) return null;
    for (const split of SPLITS) {
      const c = m + split * h, left = c - l0, right = l1 - c;
      /* those who fall back find somebody to stand behind, or stand a few paces beyond the flank */
      if (left > l0 - x0 + 12 || right > x1 - l1 + 12) continue;
      if ((left > 0.05 && !free(place([l0 - left + run, l0 + run, z0 + D, z1 + D]))) || (right > 0.05 && !free(place([l1 + run, l1 + right + run, z0 + D, z1 + D])))) continue;
      return { gate: way({ off: m * C - mid * S, half: h * C, split }), far: Math.hypot(Math.max(left, right) + Math.abs(run), D) };
    }
    return null;
  };
  const part = (): { gate: Way; far: number } | null => {
    if (cut.every) return null;
    /* the body lies across the way from a to e; no more of the way is opened than it covers */
    const reach = X * C + ((z1 - z0) / 2) * Math.abs(S), o = ((x0 + x1) / 2) * C - mid * S, p0 = Math.max(cut.off - cut.half, o - reach - 0.3), p1 = Math.min(cut.off + cut.half, o + reach + 0.3), h = (p1 - p0) / 2, off = (p0 + p1) / 2;
    if (h <= 0) return null;
    for (const split of SPLITS) {
      const k = split * h, left = k + h, right = h - k, some = Math.abs(z1 - z0) / 2, edge = (v: number): number => (C > 0.2 ? (off + k + v * S) / C : 0);
      const a = Math.min(x1, Math.max(x0, C > 0.2 ? Math.max(edge(mid - some), edge(mid + some)) : x1)), e = Math.min(x1, Math.max(x0, C > 0.2 ? Math.min(edge(mid - some), edge(mid + some)) : x0));
      const moved = (q0: number, q1: number, d: number): boolean => q1 - q0 < 0.1 || free(place([q0 + d * C, q1 + d * C, z0 - d * S, z1 - d * S]));
      if ((left > 0.05 && off + k > o - reach && !moved(x0, a, -left)) || (right > 0.05 && off + k < o + reach && !moved(e, x1, right))) continue;
      return { gate: way({ off, half: h, split, mode: 'part' }), far: Math.max(left, right) };
    }
    return null;
  };
  const wheel = (): { gate: Way; far: number } | null => {
    if (b.dense || cut.every || C < 0.3) return null;
    /* the halves wheel back on their flanks: the whole of the front is open between them */
    for (const split of [0, -1, 1]) {
      if ((split < 1 && at + wide > x1 + 1) || (split > -1 && at - wide < x0 - 1)) continue;
      const l = split * X + X, r = X - split * X, deep = z1 - z0;
      if ((l > 0.1 && !free(place([x0 - deep, x0, z1 + 0.5, l + 0.5]))) || (r > 0.1 && !free(place([x1, x1 + deep, z1 + 0.5, r + 0.5])))) continue;
      return { gate: way({ split, mode: 'wheel' }), far: Math.SQRT2 * Math.max(l, r) };
    }
    return null;
  };
  return b.dense ? part() ?? fold() : wide <= X * 0.6 ? fold() ?? part() ?? wheel() : cut.half < 9 ? part() ?? wheel() ?? fold() : wheel() ?? fold() ?? part();
}
