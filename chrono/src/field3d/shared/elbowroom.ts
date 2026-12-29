/* field3d/shared/elbowroom.ts — BOARD L-76: two bodies of troops do not stand on one piece of ground. The records give a unit one point,
   read off a plan to within some hundreds of metres, and often give two units the same one (a corps and a division of it, two
   divisions of one line); its battalions, laid out from that point, came to stand inside another's. Here each battalion, squadron
   or battery is a block of ground with the time it is taken; they take their places one after another, and one whose ground is taken
   goes to the nearest free: aside along its own front, or back behind the others, seldom forward. The unit's point and its minutes are not moved.
   That the troops made room for each other is certain; which of them stood aside, and where, is ours. */

export interface Block { /** its middle */ x: number; z: number; yaw: number; /** half its width along the front, half its depth */ hx: number; hz: number; /** its reach from the middle, and its turn's cosine and sine */ r: number; c: number; s: number }
export const block = (x: number, z: number, yaw: number, hx: number, hz: number): Block => ({ x, z, yaw, hx, hz, r: Math.sqrt(hx * hx + hz * hz), c: Math.cos(yaw), s: Math.sin(yaw) });
/** The block of a body whose place is (x, z), facing `yaw`, that covers x0…x1 along its front and z0…z1 behind it. */
export function blockOf(p: { x: number; z: number; yaw: number }, [x0, x1, z0, z1]: readonly [number, number, number, number]): Block {
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  return block(p.x + c * mx - s * mz, p.z + s * mx + c * mz, p.yaw, (x1 - x0) / 2, (z1 - z0) / 2);
}
/** Whether two blocks come nearer than `gap` metres. */
export function touch(a: Block, b: Block, gap = 0): boolean {
  const dx = b.x - a.x, dz = b.z - a.z, reach = a.r + b.r + gap;
  if (dx * dx + dz * dz > reach * reach) return false;
  const ca = a.c, sa = a.s, cb = b.c, sb = b.s, c = Math.abs(ca * cb + sa * sb), s = Math.abs(ca * sb - sa * cb);
  return Math.abs(dx * ca + dz * sa) <= a.hx + b.hx * c + b.hz * s + gap && Math.abs(-dx * sa + dz * ca) <= a.hz + b.hx * s + b.hz * c + gap
    && Math.abs(dx * cb + dz * sb) <= b.hx + a.hx * c + a.hz * s + gap && Math.abs(-dx * sb + dz * cb) <= b.hz + a.hx * s + a.hz * c + gap;
}

interface Taken extends Block { from: number; to: number; own: unknown; /** the last question it was an answer to */ mark: number }
const CELL = 130, key = (i: number, j: number): number => i * 100003 + j;
/** The ground taken, and when. */
export class Taking {
  private readonly cells = new Map<number, Taken[]>();
  private asked = 0;
  private cover(b: Block, gap: number, each: (k: number) => boolean | void): boolean {
    const r = b.r + gap;
    for (let i = Math.floor((b.x - r) / CELL); i <= Math.floor((b.x + r) / CELL); i++) for (let j = Math.floor((b.z - r) / CELL); j <= Math.floor((b.z + r) / CELL); j++) if (each(key(i, j))) return true;
    return false;
  }
  add(b: Block, from: number, to: number, own: unknown = null): void {
    const t: Taken = { x: b.x, z: b.z, yaw: b.yaw, hx: b.hx, hz: b.hz, r: b.r, c: b.c, s: b.s, from, to, own, mark: 0 };
    this.cover(b, 0, (k) => { const c = this.cells.get(k); if (c) c.push(t); else this.cells.set(k, [t]); });
  }
  /** the ground of `b` is free from one second to another (what `own` itself takes does not count) */
  free(b: Block, from: number, to: number, gap: number, own: unknown = undefined, of?: (own: unknown) => boolean): boolean {
/* (asked for some millions of times while an army is laid out: no closure, the time first) */
    const r = b.r + gap, i1 = Math.floor((b.x + r) / CELL), j0 = Math.floor((b.z - r) / CELL), j1 = Math.floor((b.z + r) / CELL);
    for (let i = Math.floor((b.x - r) / CELL); i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const c = this.cells.get(key(i, j)); if (!c) continue;
      for (let k = 0; k < c.length; k++) { const t = c[k]!; if (t.from < to && t.to > from && (t.own === null || t.own !== own) && (!of || of(t.own)) && touch(b, t, gap)) return false; }
    }
    return true;
  }
  /** what is taken near a block at any second of the time */
  near(b: Block, from: number, to: number, own: unknown = undefined): Block[] {
    const out: Taken[] = [], mark = ++this.asked, r = b.r, i1 = Math.floor((b.x + r) / CELL), j0 = Math.floor((b.z - r) / CELL), j1 = Math.floor((b.z + r) / CELL);
    for (let i = Math.floor((b.x - r) / CELL); i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const c = this.cells.get(key(i, j)); if (!c) continue;
      for (let k = 0; k < c.length; k++) { const t = c[k]!; if (t.mark !== mark && t.from < to && t.to > from && t.own !== own) { t.mark = mark; out.push(t); } }
    }
    return out;
  }
}

/* (ours) how far a body may go to be clear of another, and by what steps; a metre back costs a little more than one aside, a metre forward —
   towards the enemy — four times as much */
const ASIDE = 720, BACK = 540, AHEAD = 60, STEP = 12;
const PLACES: readonly (readonly [number, number])[] = (() => {
  const out: [number, number, number][] = [];
  for (let u = -ASIDE; u <= ASIDE; u += STEP) for (let v = -AHEAD; v <= BACK; v += STEP) if (u || v) out.push([u, v, Math.hypot(u, v < 0 ? v * 4 : v * 1.25)]);
  return out.sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0]).map(([u, v]) => [u, v] as const);
})();
/** Clear ground between two bodies side by side, m (ours): a man can pass, and the eye sees two bodies. */
export const CLEAR = 3;
/** L-80: and between an attacker who has stopped and the enemy, m (ours): well inside a musket's reach, well outside a bayonet's. */
export const FOE = 90;
/** The least shift that brings a body to free ground at all the places it takes one after another without leaving them (a change of front, of
 *  formation), the enemy (`foe`) kept at his distance: (0, 0) where it stands on it already; null where none is near. */
export function standAside(taking: Taking, at: readonly { b: Block; from: number; to: number }[], own: unknown, may: (dx: number, dz: number) => boolean, foe?: (own: unknown) => boolean, /** L-117: what else the place must be */ must?: (dx: number, dz: number) => boolean): readonly [number, number] | null {
  const free = (dx: number, dz: number): boolean => at.every((q) => { const b = dx || dz ? { ...q.b, x: q.b.x + dx, z: q.b.z + dz } : q.b; return taking.free(b, q.from, q.to, CLEAR, own) && (!foe || taking.free(b, q.from, q.to, FOE, own, foe)); }) && (!must || must(dx, dz));
  if (free(0, 0)) return [0, 0];
  const { c, s } = at[0]!.b;
  for (const [u, v] of PLACES) {
    const dx = c * u - s * v, dz = s * u + c * v;
    if (free(dx, dz) && may(dx, dz)) return [dx, dz];
  }
  return null;
}

/* ───────── going round ─────────
   A body on its way from one place to another goes straight where the ground is free, and otherwise round by the least: it bears to one
   side and comes back, as a battalion does by the oblique step or by a change of direction. The way is found along and across at once:
   at each of its stages the body may stand at one of a row of places to the left and the right, and from stage to stage it bears off by a
   third of a right angle at the most. The whole way is a function of the share already gone, so the field can be wound to any second. */
export interface Bend { /** how far to the right of the straight way (to the left: less than nought) at even shares of it, m */ v: Float64Array; /** the metres gone by then */ s: Float64Array; len: number; straight: number; /** the same way as a line the men follow one after another (a row of Army.ways), for a column */ way?: number }
const SHARES = 64;
/** (ours) how far aside a body may go, m, and how much it bears off for a metre forward */
export const MOST_ASIDE = 420;
const BEAR = { body: 0.4, file: 0.6 } as const;
function bendOf(straight: number, knots: readonly number[]): Bend {
  const K = knots.length - 1, raw = new Float64Array(SHARES + 1), v = new Float64Array(SHARES + 1), s = new Float64Array(SHARES + 1);
  for (let i = 0; i <= SHARES; i++) { const x = (i / SHARES) * K, k = Math.min(K - 1, Math.floor(x)); raw[i] = knots[k]! + (knots[k + 1]! - knots[k]!) * (x - k); }
  /* the corners taken round */
  const w = Math.max(3, Math.round((SHARES / K) * 1.2), Math.round((SHARES * 12) / straight));
  for (let pass = 0; pass < 2; pass++) { for (let i = 0; i <= SHARES; i++) { const r = Math.min(w, i, SHARES - i); let q = 0; for (let j = -r; j <= r; j++) q += raw[i + j]!; v[i] = q / (2 * r + 1); } raw.set(v); }
  /* it sets off and comes in on the straight way's own heading */
  for (let i = 0; i <= SHARES; i++) { const x = Math.min(1, Math.min(i, SHARES - i) / Math.min(SHARES * 0.4, 3.5 * w)); v[i]! *= x * x * (3 - 2 * x); }
  for (let i = 1; i <= SHARES; i++) s[i] = s[i - 1]! + Math.sqrt((straight / SHARES) ** 2 + (v[i]! - v[i - 1]!) ** 2);
  return { v, s, len: s[SHARES]!, straight };
}
/** Where a body is that has gone the share g of the straight way: `v` metres to the right of it, turned from it by `turn`, `gone` metres in all, going `more` times as fast. */
export function onBend(q: Bend, g: number): { v: number; turn: number; gone: number; more: number } {
  const x = Math.min(1, Math.max(0, g)) * SHARES, i = Math.min(SHARES - 1, Math.floor(x)), f = x - i, d = straightStep(q), slope = (k: number): number => (q.v[Math.min(SHARES, k + 1)]! - q.v[Math.max(0, k - 1)]!) / ((Math.min(SHARES, k + 1) - Math.max(0, k - 1)) * d);
  const t = slope(i) * (1 - f) + slope(i + 1) * f;
  return { v: q.v[i]! + (q.v[i + 1]! - q.v[i]!) * f, turn: Math.atan(t), gone: q.s[i]! + (q.s[i + 1]! - q.s[i]!) * f, more: Math.sqrt(1 + t * t) };
}
const straightStep = (q: Bend): number => q.straight / SHARES;
/** The way as a line of turns, a point to every `step` metres. */
export function turnsOf(q: Bend | null, x: number, z: number, dx: number, dz: number, step = 16): { x: number; z: number }[] {
  const L = Math.hypot(dx, dz), n = q ? Math.max(2, Math.min(90, Math.ceil(L / step))) : 1;
  return Array.from({ length: n + 1 }, (_, i) => { const v = q ? onBend(q, i / n).v : 0; return { x: x + (dx * i) / n - (dz / L) * v, z: z + (dz * i) / n + (dx / L) * v }; });
}
/** (ours) the rows of places tried, how far apart and how far out, m: for a whole body, and for a column that winds between bodies */
const ROWS = { body: [[10, 100], [21, MOST_ASIDE]], file: [[4, 80], [12, 300]] } as const;
/** The way round. `hits(j, v, turn)` says what stands in the way of the body at the moment j of its way (`share[j]` gone), v metres
 *  to the right; null for the straight way, where that is free or no other is freer. */
export function goRound(straight: number, share: readonly number[], hits: (j: number, v: number, turn: number) => number, kind: 'body' | 'file' = 'body'): { way: Bend | null; left: number } {
  let plain = 0;
  for (let j = 0; j < share.length; j++) plain += hits(j, 0, 0);
  if (!plain || straight < 60) return { way: null, left: plain };
  const bear = BEAR[kind];
  let best: Bend | null = null, least = plain;
  for (const [step, far] of ROWS[kind]) {
    const K = Math.max(4, Math.min(48, Math.floor((straight * bear) / step))), most = Math.max(1, Math.floor(((straight / K) * bear) / step + 1e-6)), W = Math.floor(Math.min(far, straight * 0.4) / step), n = 2 * W + 1;
    const at: number[][] = Array.from({ length: K + 1 }, () => []);
    share.forEach((g, j) => at[Math.round(g * K)]!.push(j));
    let cost = new Float64Array(n).fill(Infinity); cost[W] = 0;
    const back: Int16Array[] = [];
    for (let k = 1; k <= K; k++) {
      const next = new Float64Array(n).fill(Infinity), from = new Int16Array(n);
      for (let c = 0; c < n; c++) {
        /* from every place one can come back in the stages that are left */
        if (Math.abs(c - W) > (K - k) * most) continue;
        for (let q = Math.max(0, c - most); q <= Math.min(n - 1, c + most); q++) { const w = cost[q]! + Math.abs(c - q) * step * 0.0006 + (c === q ? 0 : 0.002); if (w < next[c]! - 1e-12) { next[c] = w; from[c] = q; } }
        if (next[c] === Infinity) continue;
        const v = (c - W) * step;
        let h = Math.abs(v) * 0.00004;
        for (const j of at[k]!) h += hits(j, v, 0);
        next[c]! += h;
      }
      back.push(from); cost = next;
    }
    const knots = [0];
    for (let k = K, c = W; k > 0; k--) { c = back[k - 1]![c]!; knots.push((c - W) * step); }
    const way = bendOf(straight, knots.reverse());
    let sum = 0;
    for (let j = 0; j < share.length && sum < least; j++) { const p = onBend(way, share[j]!); sum += hits(j, p.v, p.turn); }
    if (sum < least) { least = sum; best = way; }
    if (!least) break;
  }
  return { way: best, left: least };
}
