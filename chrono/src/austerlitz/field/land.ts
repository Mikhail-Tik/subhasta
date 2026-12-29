/* austerlitz/field/land.ts — BOARD AU-3: the ground he runs over. The measured land of the project (docs/img/relief/field/austerlitz-*.png, Copernicus GLO-30, buildings and woods of
   today taken off) told from one place: the slope above Pratzen where the scene stands, 49.1285° N, 16.7600° E. Axes as in the sky: x north, y up, z east; metres; y 0 is the ground
   under him at the beginning. Fog filled the hollows about nine o'clock (Stutterheim, pp. 86, 97–107), the heights stood clear over it: its level is ours. */
export const PLACE = { lat: 49.1285, lng: 16.7600 } as const;
const SEC_N = 30.887, SEC_E = 30.922 * Math.cos((49.133 * Math.PI) / 180);
/** what the shader reads: heights over the place, row by row from the south, west to east */
export interface Grid { data: Float32Array<ArrayBuffer>; rows: number; cols: number; /** x and z of the first point, and a step north and east */ from: [number, number]; step: [number, number] }
/** a grid of the project's file (rows from the north) laid from the south, in metres over the place */
export function grid(cm: ArrayLike<number>, rows: number, cols: number, north: number, west: number, stepLat: number, stepLng: number, unit: number, over: number): Grid {
  const data = new Float32Array(rows * cols);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) data[r * cols + c] = cm[(rows - 1 - r) * cols + c]! * unit - over;
  return { data, rows, cols, from: [(north - (rows - 1) * stepLat - PLACE.lat) * 3600 * SEC_N, (west - PLACE.lng) * 3600 * SEC_E], step: [stepLat * 3600 * SEC_N, stepLng * 3600 * SEC_E] };
}
/** the smooth ground at a place: a cubic spline through the grid's points, the same as the shader's */
export function height(g: Grid, x: number, z: number): number {
  const r = (x - g.from[0]) / g.step[0], c = (z - g.from[1]) / g.step[1], i = Math.floor(r), j = Math.floor(c), a = r - i, b = c - j;
  const w = (t: number): number[] => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], wr = w(a), wc = w(b); let s = 0;
  for (let m = 0; m < 4; m++) for (let n = 0; n < 4; n++) s += wr[m]! * wc[n]! * g.data[Math.min(g.rows - 1, Math.max(0, i + m - 1)) * g.cols + Math.min(g.cols - 1, Math.max(0, j + n - 1))]!;
  return s;
}
/** the net the land is drawn on: rings that widen with the distance, for the shader to lay on the heights. Pairs of [how far 0..1, which way −1..1] and their triangles */
export function net(rings = 420, rays = 360): { at: Float32Array<ArrayBuffer>; index: Uint32Array<ArrayBuffer> } {
  const at = new Float32Array((rings + 1) * (rays + 1) * 2), index = new Uint32Array(rings * rays * 6); let k = 0;
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= rays; j++) { at[k++] = i / rings; at[k++] = (j / rays) * 2 - 1; }
  k = 0; for (let i = 0; i < rings; i++) for (let j = 0; j < rays; j++) { const a = i * (rays + 1) + j, b = a + rays + 1; index.set([a, a + 1, b, b, a + 1, b + 1], k); k += 6; }
  return { at, index };
}
/** dead grass: roots strewn over a square that goes along with him, [north, east, a hash, another] each */
export const PATCH = 22;
export function roots(n = 220000): Float32Array<ArrayBuffer> {
  let s = 20111805; const r = (): number => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return ((s >>> 8) & 0xffffff) / 0x1000000; }, out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) out.set([r() * PATCH, r() * PATCH, r(), r()], i * 4);
  return out;
}
/** a blade's own points: up along it, −1 or 1 across */
export const BLADE = new Float32Array([0, -1, 0, 1, 0.3, -1, 0.3, 1, 0.62, -1, 0.62, 1, 1, 0]);
