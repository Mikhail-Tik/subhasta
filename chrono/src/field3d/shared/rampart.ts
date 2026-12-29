/* field3d/shared/rampart.ts — BOARD L-117: the men on a fortress wall. G. de Chambray, a captain in the horse artillery of the Guard in that campaign (his preface), says how Smolensk was
   held on 17 August 1812: Doctorov had placed his troops «in the suburbs, the outer works, the covered ways and behind the crenels of the wall's top»
   (Histoire de l'expédition de Russie. 2e éd. T. 1. Paris, 1825, p. 312—313, the editors' translation); the guns that could not breach it were turned
   on the crenels (p. 316). On our field the wall stood empty, and the battalions behind it fired into it from the kitchen gardens.
   Here: the gaps between the teeth of the wall as field3d/works.ts draws them, which of them a unit of the garrison holds, and the line its battalion stands
   along; and how they come down when the town is left (L-119). Who stood at which tooth, and how many, is ours (a reconstruction). */
import { WAY_POINTS, WayLine } from '../crossing';
import type { Masonry } from '../plan1812';

type Wall = Masonry['walls'][number];
interface XZ { x: number; z: number }
/** the wall as it is drawn: pieces of at most `piece` m, teeth about `tooth` m apart, `solid` — the share of a tooth's stretch before it begins; the parapet's thickness, m */
export const TEETH = { piece: 12, tooth: 2.4, solid: 0.18, thick: 0.9 } as const;
/** (ours) how far behind the parapet the man at the gap stands, m; within this of a tower's middle nobody does: its shaft; a step of the walk higher than this
 *  between two pieces, and nobody stands on it */
const BACK = 0.36, SHAFT = { round: 7.6, square: 6.6 } as const, STEP = 0.12;
/** the measure along the line of the men: one gap, m; and where the first of them is: the line begins a little before him, for the officer on the flank */
export const GAP = TEETH.tooth, FIRST = 2.4;

/** A gap between two teeth: where the man at it stands, on what height, and the way out of it; `piece` — which piece of the wall it is in */
export interface Crenel extends XZ { y: number; yaw: number; piece: number; /** along the wall, to the man's right */ ux: number; uz: number }

const wrap = (a: number): number => a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));

/** The gaps of a wall in order, from the left of those who look out of them to their right. The same reckoning as works.ts: the trace cut in pieces, the outer
 *  edge half its thickness off the axis away from the middle of the walls, the top level on each piece at the higher of its ends. */
export function crenelsOf(w: Wall, towers: Masonry['towers'], heightAt: (x: number, z: number) => number): Crenel[] {
  const pts: XZ[] = [];
  for (let k = 0; k < w.pts.length - 1; k++) {
    const a = w.pts[k]!, b = w.pts[k + 1]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / TEETH.piece));
    for (let i = 0; i < n; i++) pts.push({ x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n });
  }
  pts.push(w.pts[w.pts.length - 1]!);
  const cx = w.pts.reduce((q, p) => q + p.x, 0) / w.pts.length, cz = w.pts.reduce((q, p) => q + p.z, 0) / w.pts.length, half = w.thickness / 2;
  const edge = (k: number): XZ => {
    const p = pts[k]!, a = pts[Math.max(0, k - 1)]!, b = pts[Math.min(pts.length - 1, k + 1)]!, L = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    let ox = -(b.z - a.z) / L, oz = (b.x - a.x) / L;
    if (ox * (p.x - cx) + oz * (p.z - cz) < 0) { ox = -ox; oz = -oz; }
    return { x: p.x + ox * half, z: p.z + oz * half };
  };
  const out: Crenel[] = [], top = (k: number): number => Math.max(heightAt(pts[k]!.x, pts[k]!.z), heightAt(pts[k + 1]!.x, pts[k + 1]!.z)) + w.height;
  for (let k = 0; k < pts.length - 1; k++) {
    const a = edge(k), b = edge(k + 1), L = Math.hypot(b.x - a.x, b.z - a.z) || 1, ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, y = top(k), n = Math.max(1, Math.round(L / TEETH.tooth));
    let nx = -uz, nz = ux;
    if (nx * ((a.x + b.x) / 2 - cx) + nz * ((a.z + b.z) / 2 - cz) < 0) { nx = -nx; nz = -nz; }
    const yaw = Math.atan2(nx, -nz), rx = Math.cos(yaw), rz = Math.sin(yaw), right = rx * ux + rz * uz > 0 ? 1 : -1;
    /* the gap at the joint of two pieces belongs to the second of them, where the walk goes on level enough */
    for (let i = k > 0 && Math.abs(top(k - 1) - y) < STEP && Math.abs(turnAt(pts, k)) < 0.1 ? 0 : 1; i < n; i++) {
      const x = a.x + ux * L * (i / n) - nx * (TEETH.thick + BACK), z = a.z + uz * L * (i / n) - nz * (TEETH.thick + BACK);
      if (towers.some((t) => Math.hypot(t.x - x, t.z - z) < SHAFT[t.shape])) continue;
      out.push({ x, z, y, yaw, piece: k, ux: ux * right, uz: uz * right });
    }
  }
  const m = out[out.length >> 1];
  return m && m.ux * (out[(out.length >> 1) + 1]!.x - m.x) + m.uz * (out[(out.length >> 1) + 1]!.z - m.z) < 0 ? out.reverse() : out;
}
const turnAt = (p: XZ[], k: number): number => { const a = p[k - 1]!, b = p[k]!, c = p[k + 1]; return c ? wrap(Math.atan2(c.x - b.x, b.z - c.z) - Math.atan2(b.x - a.x, a.z - b.z)) : 0; };

/** The line a battalion stands along: GAP metres of it to a gap, from `from` on; its files stand at the gaps, its ranks go back from them. */
export function lineOf(gaps: readonly Crenel[], from: number, many: number): WayLine {
  const p: { x: number; z: number; s: number; y: number; yaw: number; narrow: number }[] = [], EDGE = 0.45;
  let was = 0;
  for (let i = from; i < from + many; i++) {
    const g = gaps[i]!, first = i === from || gaps[i - 1]!.piece !== g.piece, last = i === from + many - 1 || gaps[i + 1]!.piece !== g.piece;
    const yaw = p.length ? was + wrap(g.yaw - was) : g.yaw, put = (d: number): void => { p.push({ x: g.x + g.ux * d, z: g.z + g.uz * d, s: FIRST + (i - from) * GAP + d, y: g.y, yaw, narrow: 1 }); };
    was = yaw;
    if (first) put(i === from ? -FIRST : -EDGE);
    if (last) put(i === from + many - 1 ? FIRST : EDGE);
  }
  return WayLine.along(p);
}

/* ───────── L-119: down from the wall ─────────
   In the night of 17 to 18 August the town was left «with order, speed and in the greatest silence» (Chambray, p. 317—318, the editors' translation). How those on the wall came
   down no source of ours tells: here (a reconstruction) a battalion turns to the right and goes off by threes along the walk to the first tower that is no gate, down
   inside it and out by its door on the side of the town. */
export interface WayDown { line: WayLine; /** where the first of them steps out on the ground */ out: XZ; tower: Masonry['towers'][number] }
/** a tower's half width (field3d/works.ts), and how far before its door the men are clear of it, m */
export const TOWER = { round: 6.5, square: 5.5 } as const;
const CLEAR = 7;
export function downFrom(gaps: readonly Crenel[], from: number, many: number, towers: Masonry['towers'], ring: readonly XZ[], heightAt: (x: number, z: number) => number): WayDown | null {
  let e = from + many, tower: Masonry['towers'][number] | null = null;
  for (; e <= gaps.length; e++) {
    const g = gaps[e - 1]!;
    tower = towers.find((t) => { const d = Math.hypot(t.x - g.x, t.z - g.z); return !t.gate && d < 13 && (t.x - g.x) * g.ux + (t.z - g.z) * g.uz > d * 0.7; }) ?? null;
    if (tower) break;
  }
  if (!tower) return null;
  const g = gaps[e - 1]!, p = lineOf(gaps, from, e - from).p.map((q) => ({ ...q })), half = TOWER[tower.shape];
  /* into the town, square to the wall */
  const yaw = g.yaw, ix = -Math.sin(yaw), iz = Math.cos(yaw), side = within(ring, tower.x + ix * 20, tower.z + iz * 20) ? 1 : -1, nx = ix * side, nz = iz * side;
  const put = (x: number, z: number, y: number): void => { const was = p.at(-1)!, h = Math.atan2(x - was.x, was.z - z) - Math.PI / 2; p.push({ x, z, s: was.s + Math.hypot(x - was.x, z - was.z), y, yaw: was.yaw + wrap(h - was.yaw), narrow: 1 }); };
  /* (a square tower's sides look along the axes of the field, field3d/works.ts) */
  const reach = tower.shape === 'round' ? half : half / Math.max(Math.abs(nx), Math.abs(nz)), door = { x: tower.x + nx * reach, z: tower.z + nz * reach }, out = { x: tower.x + nx * (reach + CLEAR), z: tower.z + nz * (reach + CLEAR) }, low = heightAt(door.x, door.z);
  put(tower.x, tower.z, g.y - 1);
  put(door.x, door.z, low);
  put(out.x, out.z, heightAt(out.x, out.z));
  return { line: WayLine.along(p), out, tower };
}
/** The way down and the road from the tower's door on, as one line: its points look to the left of the march, as the men looked out of the gaps. */
export function onward(down: WayDown, road: WayLine): WayLine {
  const p = down.line.p.map((q) => ({ ...q })), base = p.at(-1)!;
  base.y = road.p[0]!.y;
  for (const q of road.p.slice(1)) { const was = p.at(-1)!; p.push({ ...q, s: base.s + q.s, yaw: was.yaw + wrap(q.yaw - Math.PI / 2 - was.yaw), narrow: 1 }); }
  /* no more points than the texture holds: the one its neighbours tell the best goes first */
  while (p.length > WAY_POINTS) {
    let k = -1, least = Infinity;
    for (let i = 1; i < p.length - 1; i++) {
      const a = p[i - 1]!, q = p[i]!, b = p[i + 1]!, f = (q.s - a.s) / (b.s - a.s), up = (a.y > -9000 ? 1 : 0) + (q.y > -9000 ? 1 : 0) + (b.y > -9000 ? 1 : 0);
      if (up === 1 || up === 2) continue;
      const off = Math.hypot(a.x + (b.x - a.x) * f - q.x, a.z + (b.z - a.z) * f - q.z) + (up ? Math.abs(a.y + (b.y - a.y) * f - q.y) : 0) + Math.abs(a.yaw + (b.yaw - a.yaw) * f - q.yaw);
      if (off < least) { least = off; k = i; }
    }
    if (k < 0) break;
    p.splice(k, 1);
  }
  return WayLine.along(p);
}

/** One of the garrison: where it is reckoned from, the way it fronts, how many battalions it can send up, and the files of each. */
export interface Garrison { id: string; x: number; z: number; yaw: number; battalions: number; files: number }
export interface Post { from: number; many: number }
/** Which gaps each battalion of the garrison holds: those that look the unit's way and lie nearer to it than to any other of the garrison, from the nearest on. */
export function postsOf(gaps: readonly Crenel[], garrison: readonly Garrison[]): Map<string, Post[]> {
  const out = new Map<string, Post[]>(), looks = (g: Garrison, c: Crenel): boolean => Math.cos(wrap(c.yaw - g.yaw)) > 0.3, far = (g: Garrison, c: Crenel): number => Math.hypot(g.x - c.x, g.z - c.z);
  const whose = gaps.map((c) => { let best = -1, d = Infinity; garrison.forEach((g, i) => { const q = far(g, c); if (looks(g, c) && q < d) { d = q; best = i; } }); return best; });
  garrison.forEach((g, i) => {
    let at = -1;
    gaps.forEach((c, k) => { if (whose[k] === i && (at < 0 || far(g, c) < far(g, gaps[at]!))) at = k; });
    if (at < 0) return;
    let a = at, b = at + 1;
    while (a > 0 && whose[a - 1] === i) a--;
    while (b < gaps.length && whose[b] === i) b++;
    const n = Math.min(g.battalions, Math.floor((b - a) / g.files)), from = Math.max(a, Math.min(b - n * g.files, Math.round(at - (n * g.files) / 2)));
    /* what is left over goes between the battalions */
    const spare = n > 1 ? Math.min(8, Math.floor((b - from - n * g.files) / (n - 1))) : 0;
    out.set(g.id, Array.from({ length: n }, (_, k) => ({ from: from + k * (g.files + spare), many: g.files })));
  });
  return out;
}

/** Whether a point lies inside the walls. */
export function within(ring: readonly XZ[], x: number, z: number): boolean {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const p = ring[i]!, q = ring[j]!; if (p.z > z !== q.z > z && x < ((q.x - p.x) * (z - p.z)) / (q.z - p.z) + p.x) odd = !odd; }
  return odd;
}

/** (ours) how far from the foot of the wall the first line of those who have come up to it stands, m, and how near to it its skirmishers come */
export const FOOT = { line: 75, near: 30 } as const;
/** How far before their battalion the skirmishers may be, whose first line is `far` m from the wall: the farthest they would go in the field is `most`. */
export const chainsOf = (far: number, most: number): number[] => { const d = Math.min(most, far - FOOT.near); return [0, -10, 10, -20, -30].map((k) => d + k); };
/** The place of a battalion before a wall it has come up to: `along` metres to the right of the point of the wall nearest to (x, z), as one sees it who looks at
 *  the wall, `back` metres behind the first line (below zero — before it, as a battery is), its front `wide` m: it stands along the wall, the first line as far from it as (x, z) is, and nobody in it
 *  nearer than FOOT.line; `far` — how far that is. */
export function footOf(ring: readonly XZ[], x: number, z: number, along: number, back: number, wide: number): { x: number; z: number; yaw: number; far: number } {
  const n = ring.length, at: number[] = [0];
  for (let i = 1; i < n; i++) at.push(at[i - 1]! + Math.hypot(ring[i]!.x - ring[i - 1]!.x, ring[i]!.z - ring[i - 1]!.z));
  const L = at[n - 1]!, on = (s0: number): XZ => { const s = s0 - L * Math.floor(s0 / L); let i = 1; while (i < n - 1 && at[i]! < s) i++; const a = ring[i - 1]!, b = ring[i]!, f = (s - at[i - 1]!) / (at[i]! - at[i - 1]! || 1); return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f }; };
  let s0 = 0, least = Infinity;
  for (let s = 0; s < L; s += 4) { const p = on(s), d = Math.hypot(p.x - x, p.z - z); if (d < least) { least = d; s0 = s; } }
  /* which way round is to the right of one who looks in */
  const a = on(s0 - 3), b = on(s0 + 3), k = Math.hypot(b.x - a.x, b.z - a.z) || 1, tx = (b.x - a.x) / k, tz = (b.z - a.z) / k, m = on(s0), round = within(ring, m.x + tz * 8, m.z - tx * 8) ? 1 : -1;
  const s = s0 + round * along, p = on(s - (round * wide) / 2), q = on(s + (round * wide) / 2), w = Math.hypot(q.x - p.x, q.z - p.z) || 1, rx = (q.x - p.x) / w, rz = (q.z - p.z) / w;
  /* he looks in, along (rz, -rx); the wall between its ends may stand out before the chord */
  let out = 0;
  for (let i = 0; i <= 8; i++) { const c = on(s + round * (i / 8 - 0.5) * wide); out = Math.max(out, -((c.x - p.x) * rz - (c.z - p.z) * rx)); }
  const far = Math.max(FOOT.line, within(ring, x, z) ? 0 : least), d = out + Math.max(FOOT.line, far + back);
  return { x: (p.x + q.x) / 2 - rz * d, z: (p.z + q.z) / 2 + rx * d, yaw: Math.atan2(rz, rx), far };
}
