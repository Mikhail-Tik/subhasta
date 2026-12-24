/* Where the lanterns of a town's named streets stand (task L-57): one list for the town, which builds the posts (field3d/city.ts), and for its
   street life, which lights them and walks round them (field3d/life.ts). A post every forty metres, by turns on either side, close to the houses'
   line and off the walkers' way; where a wall, water or a crossing street has the place, the nearest free one. The places are our reconstruction. */
type At = { x: number; z: number };
export interface Post extends At { ux: number; uz: number }
export interface Lit { id: string; line: At[]; width: number }

/** the glass of a post's lantern above the ground, and how far from a post people keep the middle of their way */
export const GLASS = 3.62, CLEAR = 1;
const EVERY = 40, ALONG = [0, 3, -3, 6, -6, 9, -9], OFF = [0.7, 1, 1.3];

/** the distance from a point to a segment, and how far along it the nearest point lies (0…1) */
export const toSegment = (p: At, a: At, b: At): { d: number; u: number } => {
  const dx = b.x - a.x, dz = b.z - a.z, u = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / Math.max(1e-6, dx * dx + dz * dz)));
  return { d: Math.hypot(a.x + dx * u - p.x, a.z + dz * u - p.z), u };
};

/** The posts of the streets; `taken` — a wall or water on the metre round a place. */
export function lampPosts(streets: readonly Lit[], taken: (x: number, z: number) => boolean): Post[] {
  const out: Post[] = [], lit = streets.filter((s) => !s.id.includes('embankment'));
  const box = lit.map((s) => { const r = s.width / 2; return [Math.min(...s.line.map((q) => q.x)) - r, Math.max(...s.line.map((q) => q.x)) + r, Math.min(...s.line.map((q) => q.z)) - r, Math.max(...s.line.map((q) => q.z)) + r]; });
  /* on the roadway or the walkers' way of any street: at a crossing, at a bend */
  const inWay = (p: At): boolean => lit.some((t, i) => { const b = box[i]!; return p.x > b[0]! && p.x < b[1]! && p.z > b[2]! && p.z < b[3]! && t.line.some((q, k) => k > 0 && toSegment(p, t.line[k - 1]!, q).d < t.width / 2 - 1.35); });
  for (const s of lit) {
    let acc = 12, side = 1;
    for (let k = 1; k < s.line.length; k++) {
      const a = s.line[k - 1]!, b = s.line[k]!, L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
      for (; acc < L; acc += EVERY, side = -side) {
        const at = (along: number, off: number): Post => { const o = (s.width / 2 - off) * side, d = Math.min(L, Math.max(0, acc + along)); return { x: a.x + ux * d - uz * o, z: a.z + uz * d + ux * o, ux, uz }; };
        const free = OFF.flatMap((off) => ALONG.map((d) => at(d, off))).find((p) => !taken(p.x, p.z) && !inWay(p));
        const last = at(0, 1.6);
        if (free) out.push(free); else if (!taken(last.x, last.z)) out.push(last);
      }
      acc -= L;
    }
  }
  return out;
}

const standing = new WeakMap<object, readonly Post[]>();
/** the town says where its posts stand (once built), its street life asks */
export const stand = (town: object, posts: readonly Post[]): void => { standing.set(town, posts); };
export const postsOf = (town: object): readonly Post[] => standing.get(town) ?? [];

/** The same way led round the posts on it: a smooth bend of three metres either way, on the side where the way is free. */
export function roundPosts(way: At[], posts: readonly Post[], solid: (x: number, z: number) => boolean): At[] {
  const cum = [0];
  for (let k = 1; k < way.length; k++) cum.push(cum[k - 1]! + Math.hypot(way[k]!.x - way[k - 1]!.x, way[k]!.z - way[k - 1]!.z));
  const len = cum[cum.length - 1]!;
  const on = (s: number): { x: number; z: number; nx: number; nz: number } => {
    let k = 1; while (k < way.length - 1 && cum[k]! < s) k++;
    const a = way[k - 1]!, b = way[k]!, L = cum[k]! - cum[k - 1]! || 1, u = (s - cum[k - 1]!) / L;
    return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, nx: -(b.z - a.z) / L, nz: (b.x - a.x) / L };
  };
  const bends: { s: number; to: number }[] = [], swell = (d: number): number => (Math.abs(d) < 3 ? 0.5 + 0.5 * Math.cos((Math.PI * d) / 3) : 0);
  for (const p of posts) {
    let best = { d: Infinity, s: 0 };
    for (let k = 1; k < way.length; k++) { const q = toSegment(p, way[k - 1]!, way[k]!); if (q.d < best.d) best = { d: q.d, s: cum[k - 1]! + q.u * (cum[k]! - cum[k - 1]!) }; }
    if (best.d >= CLEAR) continue;
    const q = on(best.s), lat = (p.x - q.x) * q.nx + (p.z - q.z) * q.nz;
    const free = (to: number): boolean => [-1.5, 0, 1.5].every((d) => { const r = on(Math.min(len, Math.max(0, best.s + d))), w = to * swell(d); return !solid(r.x + r.nx * w, r.z + r.nz * w); });
    const to = [lat - CLEAR, lat + CLEAR].sort((a, b) => Math.abs(a) - Math.abs(b)).find(free);
    if (to !== undefined) bends.push({ s: best.s, to });
  }
  if (!bends.length) return way;
  const at = [...cum, ...bends.flatMap((b) => [-3, -2, -1, 0, 1, 2, 3].map((d) => b.s + d))].filter((s) => s >= 0 && s <= len).sort((a, b) => a - b).filter((s, i, all) => i === 0 || s - all[i - 1]! > 0.15);
  return at.map((s) => { const q = on(s), w = bends.reduce((m, b) => { const v = b.to * swell(s - b.s); return Math.abs(v) > Math.abs(m) ? v : m; }, 0); return { x: q.x + q.nx * w, z: q.z + q.nz * w }; });
}
