/* field3d/shared/around.ts — BOARD L-75: a body of troops among the houses of a town. The records give a unit one point, and its battalions are laid out
   from it: in Smolensk one man in twenty came to stand inside a house. A body met an obstacle file by file: the files that ran up against it broke off and
   went on behind it. So here: every file counts its places over open ground only, and a house across it is stepped over. Nobody comes to stand on
   another, the ranks keep their order, the record's point and minute are not moved. Whose file it was is ours (a reconstruction).
   For one place where a part stands it is a row of a texture: for every half metre of its front the first two stretches of its depth that are built
   over. The figures' shader and the page (crowd.ts manAt()) read the same row. */
import * as THREE from 'three';

/** a part at rest: its place and its front (the same turn as UnitPose.yaw) */
export interface Rest { x: number; z: number; yaw: number }
/** how wide the front is cut into files, m (in open order twice that), and how many a row holds; how many rows */
export const LAT = 512, ROWS = 256, FILE = 0.5;
/* (ours) a man's half-breadth and a horse's half-length clear of a wall; how far behind its place a body may be stretched; the step along a file; the coarse look */
const MAN = 0.45, HORSE = 1.4, MORE = 40, DZ = 0.5, COARSE = 2, NONE = 1e4;
export const stepOf = (form: string): number => (form === 'open' ? 2 * FILE : FILE);

export type Kind = 'foot' | 'horse' | 'gun';
interface Row { key: string; used: number; /** the farthest anybody is moved, m */ most: number }

export class Around {
  readonly data = new Float32Array(LAT * ROWS * 4);
  readonly texture = new THREE.DataTexture(this.data, LAT, ROWS, THREE.RGBAFormat, THREE.FloatType);
  private readonly rows: (Row | null)[] = Array.from({ length: ROWS }, () => null);
  /** by a part's place and form: its row and one, 0 where nothing stands in its way */
  private readonly known = new Map<string, number>();
  private tick = 0;
  /** rows reckoned so far (a measure for the budget of a frame) */
  made = 0;
  constructor(private readonly built: (x: number, z: number) => boolean) { this.texture.minFilter = this.texture.magFilter = THREE.NearestFilter; }
  frame(): void { this.tick++; }

  /** The row of a part at rest there, and one more; 0 — it stands clear. `box` is the ground of its form (extentOf). −1: not reckoned yet, and `now` does not allow it. */
  rowOf(rest: Rest, form: string, kind: Kind, box: readonly [number, number, number, number], now: boolean, guns: { files: number; spacing: number } | null = null): number {
    const key = `${rest.x.toFixed(2)},${rest.z.toFixed(2)},${rest.yaw.toFixed(4)},${form === 'open' ? 1 : form === 'team' ? 2 : 0}${kind}`, had = this.known.get(key);
    if (had !== undefined && (!had || this.rows[had - 1]?.key === key)) { if (had) this.rows[had - 1]!.used = this.tick; return had; }
    if (!now) return -1;
    this.made++;
    const step = stepOf(form), cuts = form === 'team' ? this.teams(rest, box, guns ?? { files: 1, spacing: 0 }) : this.files(rest, step, kind, box);
    if (!cuts) { this.known.set(key, 0); return 0; }
    let at = 0;
    for (let r = 0; r < ROWS; r++) { const q = this.rows[r]; if (!q) { at = r; break; } if (q.used < (this.rows[at]?.used ?? Infinity)) at = r; }
    this.rows[at] = { key, used: this.tick, most: cuts.most };
    this.data.set(cuts.row, at * LAT * 4); this.texture.needsUpdate = true;
    this.known.set(key, at + 1);
    return at + 1;
  }
  most(row: number): number { return row > 0 ? this.rows[row - 1]?.most ?? 0 : 0; }

  /** how much farther back a man of a file has his place, m; and whether he has room to go round it */
  back(row: number, step: number, x: number, z: number): number {
    if (row <= 0) return 0;
    const o = ((row - 1) * LAT + Math.min(LAT - 1, Math.max(0, Math.floor(x / step) + LAT / 2))) * 4, d = this.data;
    let q = z;
    if (q >= d[o]!) q += d[o + 1]! - d[o]!;
    if (q >= d[o + 2]!) q += d[o + 3]! - d[o + 2]!;
    return q - z;
  }

  private solid(r: Rest, c: number, s: number, u: number, z: number): boolean { return this.built(r.x + c * u - s * z, r.z + s * u + c * z); }

  private files(r: Rest, step: number, kind: Kind, [x0, x1, , z1]: readonly [number, number, number, number]): { row: Float32Array; most: number } | null {
    const c = Math.cos(r.yaw), s = Math.sin(r.yaw), from = Math.max(-LAT / 2 + 1, Math.floor((x0 - 1) / step)), to = Math.min(LAT / 2 - 2, Math.ceil((x1 + 1) / step)), deep = z1 + MORE, Z0 = -4;
    /* a coarse look first: most of the ground about a body is open */
    const nu = Math.ceil(((to - from + 1) * step) / COARSE) + 1, nz = Math.ceil((deep - Z0) / COARSE) + 1, rough = new Uint8Array(nu * nz);
    let any = false;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nz; j++) if (this.solid(r, c, s, from * step + i * COARSE, Z0 + j * COARSE)) { any = true; for (let a = Math.max(0, i - 1); a <= Math.min(nu - 1, i + 1); a++) for (let b = Math.max(0, j - 1); b <= Math.min(nz - 1, j + 1); b++) rough[a * nz + b] = 1; }
    if (!any) return null;
    const m = Math.ceil((deep - Z0) / DZ), n = to - from + 1, map = new Uint8Array(n * m);
    for (let i = 0; i < n; i++) { const u = (from + i + 0.5) * step, a = Math.min(nu - 1, Math.round((u - from * step) / COARSE)); for (let j = 0; j < m; j++) if (rough[a * nz + Math.min(nz - 1, Math.round((j * DZ) / COARSE))] && this.solid(r, c, s, u, Z0 + j * DZ)) map[i * m + j] = 1; }
    const row = new Float32Array(LAT * 4).fill(NONE), clear = kind === 'horse' ? HORSE : MAN, wide = Math.max(1, Math.round((kind === 'horse' ? 0.6 : MAN) / step)), open = step > FILE;
    let most = 0, cut = false;
    const own: number[] = [];
    for (let i = 0; i < n; i++) {
      /* the stretches built over, a man's breadth on either side taken with them */
      own.length = 0;
      for (let j = 0, on = false; j <= m; j++) {
        let hit = false;
        if (j < m) for (let k = Math.max(0, i - wide); k <= Math.min(n - 1, i + wide) && !hit; k++) hit = map[k * m + j] === 1;
        const z = Z0 + j * DZ;
        if (hit && !on) { if (own.length && z - DZ / 2 - clear - own.at(-1)! < 0.8) own.pop(); else own.push(z - DZ / 2 - clear); on = true; } else if (!hit && on) { own.push(z - DZ / 2 + clear); on = false; }
      }
      if (own.length % 2) own.push(deep);
      /* what lies in front of the first rank is no hindrance; what the first rank itself stands in moves the whole file, its officer with it */
      while (own.length && own[1]! < -0.15) own.splice(0, 2);
      if (!own.length || own[0]! > z1 + MORE / 2) { if (open && this.near(map, n, m, i, Math.round(4 / step), Z0, z1)) row[(from + i + LAT / 2) * 4 + 2] = NONE - 1000; continue; }
      const o = (from + i + LAT / 2) * 4;
      if (own[0]! <= 0.1) { row[o] = -NONE; row[o + 1] = -NONE + own[1]! + 0.15; } else { row[o] = own[0]!; row[o + 1] = own[1]!; }
      if (own.length > 2) { row[o + 2] = own[2]!; row[o + 3] = own[3]!; }
      if (own[0]! < z1 + 0.2) { cut = true; most = Math.max(most, row[o + 1]! - row[o]! + (own.length > 2 ? own[3]! - own[2]! : 0)); }
    }
    return cut || open ? { row, most } : null;
  }
  /* a wall within a skirmisher's round: he keeps to his place */
  private near(map: Uint8Array, n: number, m: number, i: number, reach: number, Z0: number, z1: number): boolean {
    for (let k = Math.max(0, i - reach); k <= Math.min(n - 1, i + reach); k++) for (let j = 0; j < Math.min(m, (z1 + 4 - Z0) / DZ); j++) if (map[k * m + j]) return true;
    return false;
  }

  /** where a man lies who fell on ground that is built over: the nearest clear ground, at the foot of the wall; null — he lies clear */
  lying(f: { x: number; z: number; yaw: number }): { x: number; z: number } | null {
    const s = Math.sin(f.yaw), c = Math.cos(f.yaw), taken = (x: number, z: number): boolean => [-0.9, 0, 0.9].some((d) => this.built(x + s * d, z - c * d));
    if (!taken(f.x, f.z)) return null;
    for (let q = 0.5; q <= 24; q += 0.5) for (let i = 0; i < 16; i++) { const a = f.yaw + (i * Math.PI) / 8, x = f.x + Math.sin(a) * q, z = f.z - Math.cos(a) * q; if (!taken(x, z)) return { x, z }; }
    return null;
  }

  /* a limber with its four horses goes as one: to the nearest clear ground farther behind its gun */
  private teams(r: Rest, [, , z0, z1]: readonly [number, number, number, number], guns: { files: number; spacing: number }): { row: Float32Array; most: number } | null {
    const c = Math.cos(r.yaw), s = Math.sin(r.yaw), row = new Float32Array(LAT * 4).fill(NONE);
    let most = 0;
    const clear = (u: number, d: number): boolean => { for (let z = z0 + d - 1.5; z <= z1 + d + 1.5; z += 1) for (const e of [-1.3, 0, 1.3]) if (this.solid(r, c, s, u + e, z)) return false; return true; };
    for (let g = 0; g < guns.files; g++) {
      const u = (g - (guns.files - 1) * 0.5) * guns.spacing;
      if (clear(u, 0)) continue;
      let by = 0;
      for (let d = 1; d <= MORE && !by; d++) if (clear(u, d)) by = d;
      if (!by) continue;
      most = Math.max(most, by);
      for (let i = Math.floor((u - 1.2) / FILE); i <= Math.floor((u + 1.2) / FILE); i++) { const o = (i + LAT / 2) * 4; if (o >= 0 && o < row.length) { row[o] = -NONE; row[o + 1] = -NONE + by; } }
    }
    return most ? { row, most } : null;
  }
  dispose(): void { this.texture.dispose(); }
}

/** the same for the figures' shader: x — how much farther back, y — 1 where a skirmisher has room to go round his place */
export const AROUND_GLSL = /* glsl */ `
uniform highp sampler2D uAround;
vec2 aroundOf(float row, float form, vec2 a) {
  if (row < 0.5) return vec2(0.0, 1.0);
  float step_ = abs(form - 3.0) < 0.5 ? ${(2 * FILE).toFixed(1)} : ${FILE.toFixed(1)};
  vec4 q = texelFetch(uAround, ivec2(clamp(int(floor(a.x / step_)) + ${LAT / 2}, 0, ${LAT - 1}), int(row + 0.5) - 1), 0);
  float z = a.y;
  if (z >= q.x) z += q.y - q.x;
  if (z >= q.z) z += q.w - q.z;
  return vec2(z - a.y, q.x > ${(NONE - 1).toFixed(1)} && q.z > ${(NONE - 1).toFixed(1)} ? 1.0 : 0.0);
}
`;
