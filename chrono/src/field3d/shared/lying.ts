/* field3d/shared/lying.ts — BOARD L-109: every man who falls has a place of his own. A battalion that stands for hours under fire loses its men along
   one edge of its column, and they came to lie in one another, seventy on a piece of ground eight metres square, in a strip as straight as the ranks.
   So each, in the order they fall, goes to the nearest place where nobody lies yet and where no body of troops, no gun and no team stands then or
   later in the day: comrades do not stand on the fallen, and those by the guns are carried from under the wheels. Who falls in the ranks falls beside
   them; who finds no room there has gone out of the ranks wounded, and falls a few steps farther (the walk is the shader's, crowd.ts outOfRanks()).
   How many fall and when is not touched (losses.ts). Where each lies is ours, a reconstruction (army.ts ARMY_NOTES). */
import { type Block, block } from './elbowroom';

/** half the length of a man's body, of a horse's, and half the breadth, m; how far his middle is from his feet, m */
export const BODY = { man: [0.7, 0.27], horse: [0.95, 0.62], middle: 0.85 } as const;
/** (ours) how many places are looked at, and how much farther out each next one is, m; within this of a body of troops nobody lies, m; from how far on he
 *  is seen to walk, m, and how fast, m/s */
export const ROOM = { tries: 30, first: 0.5, step: 0.27, clear: 0.35, walks: 1.4, pace: 0.9 } as const;

/** One who falls: his feet, the way he faces, the second; `dir` — 1 he falls on his face, -1 on his back, 0 a horse, on its side; (outX, outZ) — the way out
 *  of the ranks, a unit vector; `lot` — his own lots, 0…1. */
export interface Falls { x: number; z: number; yaw: number; t: number; dir: 1 | -1 | 0; outX: number; outZ: number; lot(k: number): number }
export interface Place { x: number; z: number; yaw: number }
interface Stood extends Block { from: number; to: number }
const hold = (v: number, h: number): number => (v < -h ? -h : v > h ? h : v);
/** The least distance, squared, between two stretches given by their middles, directions and half-lengths. */
export function apart2(ax: number, az: number, aux: number, auz: number, ah: number, bx: number, bz: number, bux: number, buz: number, bh: number): number {
  const dx = bx - ax, dz = bz - az, d = aux * bux + auz * buz, p = dx * aux + dz * auz, q = dx * bux + dz * buz, D = 1 - d * d;
  let s = D > 1e-6 ? hold((p - q * d) / D, ah) : 0;
  const u = hold(s * d - q, bh); s = hold(u * d + p, ah);
  const x = dx + bux * u - aux * s, z = dz + buz * u - auz * s;
  return x * x + z * z;
}
/* the squares the lying are kept in: no two who touch are farther apart than one of them; a horse is kept as three pieces of its length */
const BED = 2, GROUND = 10, SQUARES = 1 << 17, PIECE = 0.32;
const square = (i: number, j: number): number => ((Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 0) & (SQUARES - 1);
const key = (i: number, j: number): number => (i << 16) ^ (j & 65535);
/* the square itself first, then those round it: who lies in another is soon found */
const ROUND = [0, 0, 1, 0, -1, 0, 0, 1, 0, -1, 1, 1, -1, -1, 1, -1, -1, 1];

/** The ground where the fallen lie: who stands on it and when, and who lies there already. */
export class Lying {
  private readonly head = new Int32Array(SQUARES).fill(-1);
  private next: Int32Array; private at: Float32Array; private count = 0;
  private readonly held = new Map<number, Stood[]>();
  /** those who found no place quite their own (for the test) */
  tight = 0;
  constructor(many = 1024) { this.next = new Int32Array(many * 3); this.at = new Float32Array(many * 3 * 6); }
  /** a body of troops, a gun with its team on the ground of `b` from one second to another */
  stands(b: Block, from: number, to: number): void {
    const s: Stood = { ...block(b.x, b.z, b.yaw, b.hx + ROOM.clear, b.hz + ROOM.clear), from, to };
    /* the squares it covers, piece by piece of its own length */
    const n = Math.max(1, Math.ceil((s.hx * 2) / GROUND)), m = Math.max(1, Math.ceil((s.hz * 2) / GROUND)), seen = new Set<number>(), r = Math.hypot(s.hx / n, s.hz / m);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const u = ((i + 0.5) / n) * 2 * s.hx - s.hx, v = ((j + 0.5) / m) * 2 * s.hz - s.hz, x = s.x + s.c * u - s.s * v, z = s.z + s.s * u + s.c * v;
      for (let a = Math.floor((x - r) / GROUND); a <= Math.floor((x + r) / GROUND); a++) for (let c = Math.floor((z - r) / GROUND); c <= Math.floor((z + r) / GROUND); c++) seen.add(key(a, c));
    }
    for (const k of seen) { const c = this.held.get(k); if (c) c.push(s); else this.held.set(k, [s]); }
  }
  /* how much of a body lies where somebody stands from its second on: its head, its middle, its feet */
  private under(x: number, z: number, ux: number, uz: number, half: number, t: number): number {
    let most = 0;
    for (let e = -1; e <= 1; e++) {
      const px = x + ux * half * e, pz = z + uz * half * e, c = this.held.get(key(Math.floor(px / GROUND), Math.floor(pz / GROUND)));
      if (c) for (const s of c) if (s.to > t) { const dx = px - s.x, dz = pz - s.z; if (Math.abs(dx * s.c + dz * s.s) < s.hx && Math.abs(dz * s.c - dx * s.s) < s.hz) { most++; break; } }
    }
    return most;
  }
  /* how deep a piece lies in others, m; no farther looked at than `enough` */
  private within(x: number, z: number, ux: number, uz: number, half: number, wide: number, enough: number): number {
    const i0 = Math.floor(x / BED), j0 = Math.floor(z / BED), A = this.at; let sum = 0;
    for (let q = 0; q < 18; q += 2) for (let e = this.head[square(i0 + ROUND[q]!, j0 + ROUND[q + 1]!)]!; e >= 0; e = this.next[e]!) {
      const o = e * 6, dx = A[o]! - x, dz = A[o + 1]! - z, need = wide + A[o + 5]!, far = need + half + A[o + 4]!;
      if (dx * dx + dz * dz >= far * far) continue;
      const d = apart2(0, 0, ux, uz, half, dx, dz, A[o + 2]!, A[o + 3]!, A[o + 4]!);
      if (d < need * need) { sum += need - Math.sqrt(d); if (sum >= enough) return sum; }
    }
    return sum;
  }
  private keep(x: number, z: number, ux: number, uz: number, half: number, wide: number): void {
    const e = this.count++;
    if (e >= this.next.length) { const n = new Int32Array(this.next.length * 2), a = new Float32Array(this.at.length * 2); n.set(this.next); a.set(this.at); this.next = n; this.at = a; }
    const k = square(Math.floor(x / BED), Math.floor(z / BED)), o = e * 6, A = this.at;
    A[o] = x; A[o + 1] = z; A[o + 2] = ux; A[o + 3] = uz; A[o + 4] = half; A[o + 5] = wide; this.next[e] = this.head[k]!; this.head[k] = e;
  }
  /* how bad a place is: 0 — free; no farther reckoned than `enough` */
  private bad(x: number, z: number, yaw: number, dir: number, t: number, enough: number): number {
    const [half, wide] = dir ? BODY.man : BODY.horse, step = half - PIECE, ux = Math.sin(yaw), uz = -Math.cos(yaw), mx = x + ux * dir * BODY.middle, mz = z + uz * dir * BODY.middle;
    let bad = dir ? this.within(mx, mz, ux, uz, half, wide, enough) : 0;
    if (!dir) for (let e = -1; e <= 1 && bad < enough; e++) bad += this.within(mx + ux * step * e, mz + uz * step * e, ux, uz, PIECE, wide, enough - bad);
    return bad < enough ? bad + this.under(mx, mz, ux, uz, half, t) * 0.5 : bad;
  }
  /* the place looked at in his turn `i`, a little farther out each time */
  private look(f: Falls, n: number, out: Place): void {
    const i = n && 1 + ((n - 1) % (ROOM.tries - 1));   // the second and the third time round he looks to other sides
    out.x = f.x; out.z = f.z; out.yaw = f.yaw;
    if (!i) return;
    const r = ROOM.first + ROOM.step * i, a = (f.lot(n) - 0.5) * 2.9, c = Math.cos(a), s = Math.sin(a), vx = f.outX * c - f.outZ * s, vz = f.outX * s + f.outZ * c;
    out.x += vx * r; out.z += vz * r;
    /* who has walked falls the way he went, or back from it */
    out.yaw = f.dir && r > ROOM.walks ? Math.atan2(vx, -vz) + (f.lot(n + 0.5) - 0.5) * 1.8 : f.yaw + (f.lot(n + 0.5) - 0.5) * 2;
  }
  /** Where he lies: the nearest free place, out from the ranks; where there is none, the least bad of those looked at. */
  lay(f: Falls): Place {
    const best: Place = { x: 0, z: 0, yaw: 0 }, q: Place = { x: 0, z: 0, yaw: 0 };
    let free = false;
    for (let i = 0; i < ROOM.tries * 3 && !free; i++) { this.look(f, i, best); free = this.bad(best.x, best.z, best.yaw, f.dir, f.t, 1e-6) <= 0; }
    if (!free) {
      this.tight++;
      for (let i = 0, least = Infinity; i < ROOM.tries; i++) { this.look(f, i, q); const b = this.bad(q.x, q.z, q.yaw, f.dir, f.t, least); if (b < least) { least = b; best.x = q.x; best.z = q.z; best.yaw = q.yaw; } }
    }
    const [half, wide] = f.dir ? BODY.man : BODY.horse, step = half - PIECE, ux = Math.sin(best.yaw), uz = -Math.cos(best.yaw), mx = best.x + ux * f.dir * BODY.middle, mz = best.z + uz * f.dir * BODY.middle;
    if (f.dir) this.keep(mx, mz, ux, uz, half, wide); else for (let e = -1; e <= 1; e++) this.keep(mx + ux * step * e, mz + uz * step * e, ux, uz, PIECE, wide);
    return best;
  }
}
