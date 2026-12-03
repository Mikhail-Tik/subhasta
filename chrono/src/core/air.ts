/* core/air.ts — the air of a battle at a minute of it: how thick the fog, the haze, the smoke and the rain are, and which records
   say so. One rule for every picture, a pure function of the battle's clock, so scrubbing to a minute gives the frame that playing
   to it gives (CLAUDE.md, «Детерминизм»).

   A span (schema 2.2, `AtmosphereSpan`) is at full strength between its `from` and `to`; it grows over `rise` minutes before and
   goes over `fall` minutes after, on a smooth curve. Where two spans of one kind overlap, the thicker one counts.

   And the floor fog pools on: a radiation fog fills the valleys and hollows and leaves the heights out. The floor under a point is
   the lowest ground within `radius` metres, smoothed — so the Kolocha's valley fills and the kurgans stand above it. */
import { battleClock } from './battle';
import type { AtmosphereSpan, TacticalBattle } from '../types/chronoglobe';

export interface AirNow {
  fog: number; haze: number; smoke: number; rain: number;
  /** the spans that are in the air at this minute, the thickest first, with how thick each is (0–1) */
  spans: { span: AtmosphereSpan; k: number }[];
}

const smooth = (a: number, b: number, x: number): number => {
  if (b <= a) return x >= b ? 1 : 0;
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function airAt(b: TacticalBattle, minutes: number): AirNow {
  const at = battleClock(b);
  const now: AirNow = { fog: 0, haze: 0, smoke: 0, rain: 0, spans: [] };
  for (const s of b.atmosphere ?? []) {
    const m0 = at(s.from, s.date), m1 = at(s.to, s.date);
    const k = s.strength * smooth(m0 - s.rise, m0, minutes) * (1 - smooth(m1, m1 + s.fall, minutes));
    if (k <= 0.001) continue;
    now[s.kind] = Math.max(now[s.kind], k);
    now.spans.push({ span: s, k });
  }
  now.spans.sort((x, y) => y.k - x.k);
  return now;
}

/** The floor the valley fog lies on, under every cell of a height grid (row-major, `cols` × `rows`, cell `dx` × `dz` metres). */
export function poolFloor(h: Float32Array, cols: number, rows: number, dx: number, dz: number, radius = 1100, soften = 400): Float32Array {
  const rx = Math.max(1, Math.round(radius / dx)), rz = Math.max(1, Math.round(radius / dz));
  const a = new Float32Array(cols * rows), b = new Float32Array(cols * rows);
  /* the lowest ground within the radius: along the rows, then down the columns (a square window: enough for a valley) */
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    let m = Infinity;
    for (let k = Math.max(0, i - rx), e = Math.min(cols - 1, i + rx); k <= e; k++) { const v = h[j * cols + k]!; if (v < m) m = v; }
    a[j * cols + i] = m;
  }
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    let m = Infinity;
    for (let k = Math.max(0, j - rz), e = Math.min(rows - 1, j + rz); k <= e; k++) { const v = a[k * cols + i]!; if (v < m) m = v; }
    b[j * cols + i] = m;
  }
  /* smoothed twice with a running mean, so the fog's top has no steps */
  const sx = Math.max(1, Math.round(soften / dx)), sz = Math.max(1, Math.round(soften / dz));
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      let s = 0, n = 0;
      for (let k = Math.max(0, i - sx), e = Math.min(cols - 1, i + sx); k <= e; k++) { s += b[j * cols + k]!; n++; }
      a[j * cols + i] = s / n;
    }
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      let s = 0, n = 0;
      for (let k = Math.max(0, j - sz), e = Math.min(rows - 1, j + sz); k <= e; k++) { s += a[k * cols + i]!; n++; }
      b[j * cols + i] = s / n;
    }
  }
  return b;
}
