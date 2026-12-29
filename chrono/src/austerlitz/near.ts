/* austerlitz/near.ts — BOARD AU-1: the few things at the edge of sight: dry stems by his cheek and the staff of the colour that fell across him. Each is a ribbon along
   a bent line; the shader gives it its width and the blur of a thing nearer than the eye can hold.
   Axes: x to his right, y towards his brow, z the way he looks; metres from the eye. The staff: black for the Apsheron regiment, a gilded head of 5½ vershoks, the silk nailed on with its sleeve,
   white cross and corners of rose and light blue (Viskovatov, part 9, 1900, pp. 42, 44, drawings 1224, 1225, 1228 l; the thickness of 3.5 cm is ours). It stands aslant,
   its foot in the clay by his right shoulder, and its head is over him; in the evening the silk is gone and the staff is left («брошенным подле него древком знамени»). */
export const FLOATS = 14;
type P = readonly [number, number, number];
const seeded = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function near(): { data: Float32Array<ArrayBuffer>; count: number } {
  const out: number[] = [], r = seeded(1805), q = seeded(1797);
  /** a ribbon over points of a curve; `half(u)` its half width */
  const ribbon = (at: (u: number) => P, half: (u: number) => number, n: number, id: number, stuff: (u: number) => [number, number, number, number], high = (u: number): number => u): void => {
    const row = (u: number, s: number): number[] => {
      const p = at(u), q = at(Math.min(1, u + 0.01)), o = at(Math.max(0, u - 0.01)), d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]] as const, l = Math.hypot(...d) || 1;
      return [...p, d[0] / l, d[1] / l, d[2] / l, s, half(u), high(u), id, ...stuff(u)];
    };
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const [u, s] of [[a, -1], [a, 1], [b, 1], [a, -1], [b, 1], [b, -1]] as const) out.push(...row(u, s)); }
  };
  /* the staff goes first, the grass is nearer. In from the lower edge, its head to the right and up. `on(m)` — metres down from the tip */
  const tip: P = [0.915, -0.245, 1.16], foot: P = [0.385, -0.560, 0.80], whole = Math.hypot(tip[0] - foot[0], tip[1] - foot[1], tip[2] - foot[2]), on = (m: number): P => [0, 1, 2].map((k) => tip[k]! + (foot[k]! - tip[k]!) * (m / whole)) as unknown as P, LEAF = 0.140, HEAD = 0.244, END = whole * 1.12;
  /* the silk first, for it hangs behind the staff: from the nails straight down to the ground beside him, in folds that no two share */
  const U = 150, V = 14, folds = Array.from({ length: 9 }, () => ({ f: 22 + 78 * q() ** 1.4, p: 6.3 * q(), v: 0.5 + 0.8 * q() })), down: P = [0.03, -0.225, -0.974], axis = [0, 1, 2].map((k) => (foot[k]! - tip[k]!) / whole) as unknown as P;
  const deep = (m: number, h: number): number => folds.reduce((s, w, i) => s + w.v * Math.sin(w.f * (m * (1 - 0.10 * h) + 0.05 * h * Math.sin(3 * m + i)) + w.p), 0) / 5.2;
  const cloth = (i: number, j: number): number[] => {
    const m = (END - HEAD - 0.002) * (i / U) - 0.003, at = on(HEAD + m), /* it is seen only so far as it is before his eyes */ h = Math.min(0.86, (at[2] - 0.13) / 0.974) * (j / V) ** 1.25, d = deep(m, h) * (0.004 + 0.045 * Math.min(1, h * 2.6)), sag = 0.05 * h * Math.sin(4 * m + 1);
    /* where it leaves the staff it lies back over it, then falls */
    const at3: P = [at[0] + down[0] * h + 0.05 * Math.min(1, h * 6) + d * 0.72 + axis[0] * sag, at[1] + down[1] * h - 0.045 * Math.min(1, h * 6) - d * 0.55 + axis[1] * sag, at[2] + down[2] * h + d * 0.42 + axis[2] * sag];
    /* a fold that turns from the light is darker, where two lie one behind the other darker still */
    const slope = (deep(m + 0.004, h) - deep(m - 0.004, h)) / 0.008 * 0.026, lit = Math.max(0.40, 0.90 + 0.40 * Math.min(1, 0.35 + h * 5) * slope / Math.hypot(1, slope) - 0.24 * Math.max(0, -deep(m, h)));
    return [...at3, 1, 0, 0, j / V, 0, 1 - (HEAD + m) / END, 0, 4, m, h, lit];
  };
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) out.push(...cloth(i + a, j + b));
  /* staff under its sleeve, tube, leaf */
  const down_ = (from: number, to: number, half: number, kind: number, n: number): void => ribbon((u) => on(from + (to - from) * u), () => half, n, 0, (u) => [kind, from + (to - from) * u - LEAF, 0, 0], (u) => 1 - (from + (to - from) * u) / END);
  down_(HEAD - 0.004, END, 0.0175, 1, 24); down_(LEAF - 0.004, HEAD + 0.004, 0.0135, 2, 12);
  ribbon((u) => on(LEAF * (1 - u)), () => 0.041, 16, 0, () => [5, 0, 0, 0]);
  const bend = (a: P, b: P, c: P) => (u: number): P => [0, 1, 2].map((k) => (1 - u) * (1 - u) * a[k]! + 2 * u * (1 - u) * b[k]! + u * u * c[k]!) as unknown as P;
  /* foot of a stem, where it bows, its tip; half width in mm; how it stirs; how far it springs back */
  const blade = (foot: P, bow: P, tip: P, mm: number, shade: number, stirs: number, falls = 0, id = r() * 9): void =>
    ribbon(bend(foot, bow, tip), (u) => mm * 1e-3 * (1 - 0.86 * u ** 1.6), 22, id, () => [0, shade, stirs, falls]);
  /* his left, thin and far between; a few by the right shoulder; none of a height or a lean with another */
  blade([-0.34, -0.24, 0.19], [-0.27, -0.16, 0.27], [-0.155, -0.125, 0.33], 1.5, 0.55, 1);
  blade([-0.33, -0.21, 0.17], [-0.29, -0.11, 0.26], [-0.245, -0.015, 0.37], 1.1, 0.9, 1.2);
  blade([-0.30, -0.26, 0.21], [-0.25, -0.17, 0.27], [-0.235, -0.105, 0.30], 1.9, 0.25, 0.8);
  blade([-0.39, -0.17, 0.20], [-0.33, -0.09, 0.27], [-0.34, 0.035, 0.36], 1.2, 0.7, 1.3);
  blade([-0.22, -0.28, 0.24], [-0.16, -0.19, 0.30], [-0.075, -0.175, 0.33], 1.0, 0.8, 1);
  blade([-0.26, -0.25, 0.23], [-0.20, -0.20, 0.29], [-0.18, -0.150, 0.33], 0.8, 0.4, 1.2);
  blade([0.37, -0.22, 0.22], [0.34, -0.12, 0.30], [0.275, -0.055, 0.39], 1.2, 0.6, 1.1);
  blade([0.40, -0.15, 0.21], [0.37, -0.06, 0.29], [0.385, 0.030, 0.36], 1.0, 0.85, 1.3);
  blade([0.12, -0.28, 0.25], [0.08, -0.21, 0.30], [0.012, -0.185, 0.34], 0.9, 0.5, 1);
  /* the thick of it, at the very edge of sight and all blur */
  for (let i = 0; i < 13; i++) { const x = -0.165 + 0.105 * r(), y = -0.112 + 0.015 * r(), up = 0.030 + 0.050 * r() * (1 - i / 16); blade([x, y, 0.15], [x + 0.012 * (r() - 0.3), y + up * 0.6, 0.165], [x + 0.055 * (r() - 0.25), y + up, 0.18 + 0.02 * r()], 0.7 + 1.0 * r(), r(), 0.7 + 0.5 * r()); }
  for (let i = 0; i < 5; i++) { const x = 0.115 + 0.05 * r(), y = -0.108 + 0.015 * r(), up = 0.026 + 0.04 * r(); blade([x, y, 0.15], [x + 0.01 * (r() - 0.5), y + up * 0.6, 0.165], [x - 0.04 * (r() - 0.3), y + up, 0.18], 0.6 + 0.8 * r(), r(), 0.7 + 0.5 * r()); }
  /* the one that he fell on: with an ear of dry grass; it frees itself (look.ts, stem) */
  const main = bend([-0.33, -0.27, 0.22], [-0.27, -0.12, 0.31], [-0.125, -0.075, 0.40]);
  ribbon(main, (u) => 0.95e-3 * (1 - 0.45 * u), 30, 3.3, () => [0, 0.75, 0.6, -1]);
  for (let i = 0; i < 34; i++) {
    const v0 = i / 33, u = 0.60 + 0.40 * v0 ** 0.92, p = main(u), side = i % 2 ? 1 : -1, long = (0.019 - 0.008 * v0) * (0.7 + 0.6 * r()), a = 0.20 + 0.42 * r();
    const o = main(Math.max(0, u - 0.02)), dx = p[0] - o[0], dy = p[1] - o[1], l = Math.hypot(dx, dy) || 1, ex = dx / l, ey = dy / l, c = Math.cos(a), n = Math.sin(a) * side;
    const q: P = [p[0] + long * (ex * c - ey * n), p[1] + long * (ey * c + ex * n), p[2] + long * 0.5 * (r() - 0.5)], m: P = [(p[0] + q[0]) / 2 - ey * side * 0.0022, (p[1] + q[1]) / 2 + ex * side * 0.0022, (p[2] + q[2]) / 2], tone = 0.35 + 0.6 * r();
    ribbon(bend(p, m, q), (v) => 1.45e-3 * Math.sin(Math.PI * (0.10 + 0.88 * v)) ** 0.8, 6, 3.3, () => [3, tone, 0.6, -1], (v) => u + 0.03 * v);
    /* an awn on some, as thin as a hair */
    if (r() < 0.55) ribbon((v) => [q[0] + v * long * 0.9 * ex, q[1] + v * long * 0.9 * ey, q[2]], () => 0.16e-3, 3, 3.3, () => [3, 0.9, 0.6, -1], () => u + 0.03);
  }
  return { data: new Float32Array(out), count: out.length / FLOATS };
}
