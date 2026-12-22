/* field3d/river.ts — the bed of a town's river, out of the relief's marks (BOARD L-18, B-9).

   The relief marks water by the cell, 27 × 31 m, and its heights are as coarse: a river two cells broad is a stair, one cell
   broad — a dotted line, and a smooth sheet of water laid over such heights meets them along a saw. So the river is read once,
   as a field over the grid:

   · `share`, 0..1 — how much of the water is here. A broad river is its own marks, blurred. Where the marks are a cell or three
     across, the blur would lose them: there a band is laid along the river's axis (the marks' local middle), as broad as the marks
     are and never narrower than a cell and a half. The water's edge is where the share falls to EDGE;
   · `level` — the water's surface: the median of its own heights near by, smoothed, so the river's slope stays and the noise goes.

   And the land is fitted to it (`fitBanks`): near the edge the heights are cut, or raised by under half a metre, to cross the level
   exactly where the share does; under the water they go a little lower. Beyond a cell or two from the water nothing is touched.
   The bed and the banks between the survey's points are reconstruction; the river's course and its level are the survey's. */
import type { Ground } from './ground';

export interface River { share: Float32Array; level: Float32Array }
type Grid = Pick<Ground, 'cols' | 'rows' | 'h' | 'marks'>;

/** the share at the water's edge, and how far the sheet stands over the level it was measured at, metres */
export const EDGE = 0.45, LIFT = 0.3;
/** a cell whose blurred share is under this is of a narrow river (three cells across at most) */
const NARROW = 0.6;
/** the band's fall a cell away from its edge, and the land's rise (metres) for a whole share */
const FALL = 0.25, RISE = 12, DEEP = 1.2;

function blur(src: Float32Array, cols: number, rows: number): Float32Array {
  const out = new Float32Array(src.length);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    let s = 0, c = 0;
    for (let jj = Math.max(0, j - 2); jj <= Math.min(rows - 1, j + 2); jj++) for (let ii = Math.max(0, i - 2); ii <= Math.min(cols - 1, i + 2); ii++) { s += src[jj * cols + ii]!; c++; }
    out[j * cols + i] = s / c;
  }
  return out;
}

export function riverOf(g: Grid): River | null {
  const { cols, rows } = g, n = cols * rows, wet = new Float32Array(n), cells: number[] = [];
  for (let k = 0; k < n; k++) if (g.marks[k]! & 4) { wet[k] = 1; cells.push(k); }
  if (!cells.length) return null;
  const share = blur(blur(wet, cols, rows), cols, rows);
  /* the axis of a narrow river: each cell's local middle, and half the breadth there, in cells */
  const axis = new Map<number, { x: number; z: number; half: number }>();
  for (const k of cells) {
    if (share[k]! >= NARROW) continue;
    const i = k % cols, j = (k / cols) | 0;
    let x = 0, z = 0, near = 0, all = 0;
    for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= cols || jj >= rows || !wet[jj * cols + ii]) continue;
      all++;
      if (Math.abs(di) < 3 && Math.abs(dj) < 3) { x += ii; z += jj; near++; }
    }
    axis.set(k, { x: x / near, z: z / near, half: Math.min(1.6, Math.max(0.8, all / 14)) });
  }
  /* a band from middle to middle, over a gap of one cell too */
  for (const [k, a] of axis) for (let dj = 0; dj <= 2; dj++) for (let di = dj ? -2 : 0; di <= 2; di++) {
    const i = (k % cols) + di, b = i < 0 || i >= cols ? undefined : axis.get(k + dj * cols + di);
    if (!b) continue;
    const ux = b.x - a.x, uz = b.z - a.z, L2 = ux * ux + uz * uz, half = Math.min(a.half, b.half);
    const i0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - 4)), i1 = Math.min(cols - 1, Math.ceil(Math.max(a.x, b.x) + 4));
    const j0 = Math.max(0, Math.floor(Math.min(a.z, b.z) - 4)), j1 = Math.min(rows - 1, Math.ceil(Math.max(a.z, b.z) + 4));
    for (let jj = j0; jj <= j1; jj++) for (let ii = i0; ii <= i1; ii++) {
      const t = L2 > 0 ? Math.min(1, Math.max(0, ((ii - a.x) * ux + (jj - a.z) * uz) / L2)) : 0;
      const s = EDGE + (half - Math.hypot(ii - a.x - ux * t, jj - a.z - uz * t)) * FALL, q = jj * cols + ii;
      if (s > share[q]!) share[q] = Math.min(1, s);
    }
  }
  /* the level: the median of the water's heights within three cells, then smoothed over the water and its banks */
  let level: Float32Array = new Float32Array(n).fill(NaN);
  const buf: number[] = [], here: number[] = [];
  for (let k = 0; k < n; k++) {
    if (share[k]! < 0.05) continue;
    const i = k % cols, j = (k / cols) | 0;
    for (let r = 3; r <= 5 && Number.isNaN(level[k]!); r++) {
      buf.length = 0;
      for (let jj = Math.max(0, j - r); jj <= Math.min(rows - 1, j + r); jj++) for (let ii = Math.max(0, i - r); ii <= Math.min(cols - 1, i + r); ii++) if (wet[jj * cols + ii]) buf.push(g.h[jj * cols + ii]!);
      if (buf.length) { buf.sort((a, b) => a - b); level[k] = buf[buf.length >> 1]!; here.push(k); }
    }
  }
  for (let pass = 0; pass < 2; pass++) {
    const next = level.slice();
    for (const k of here) {
      const i = k % cols, j = (k / cols) | 0;
      let s = 0, c = 0;
      for (let jj = Math.max(0, j - 2); jj <= Math.min(rows - 1, j + 2); jj++) for (let ii = Math.max(0, i - 2); ii <= Math.min(cols - 1, i + 2); ii++) { const v = level[jj * cols + ii]!; if (!Number.isNaN(v)) { s += v; c++; } }
      next[k] = s / c;
    }
    level = next;
  }
  return { share, level };
}

/** Fits the heights to the river: they cross its surface where the share is EDGE. Returns how many points moved. */
export function fitBanks(h: Float32Array, r: River): number {
  let moved = 0;
  for (let k = 0; k < h.length; k++) {
    const s = r.share[k]!, L = r.level[k]!;
    if (s < 0.1 || Number.isNaN(L)) continue;
    const top = L + LIFT, over = EDGE - s, was = h[k]!;
    let v = Math.min(was, top + Math.max(-DEEP, over * RISE) + Math.max(0, 0.25 - s) * 80);
    if (over > 0) v = Math.max(v, top + Math.min(over, 0.15) * 3);
    if (v !== was) { h[k] = v; moved++; }
  }
  return moved;
}
