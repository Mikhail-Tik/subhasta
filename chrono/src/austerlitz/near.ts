/* austerlitz/near.ts — BOARD AU-1: the few things at the edge of sight: dry stems by his cheek and the staff of the colour that fell across him. Each is a ribbon along
   a bent line; the shader gives it its width and the blur of a thing nearer than the eye can hold.
   Axes: x to his right, y towards his brow, z the way he looks; metres from the eye. The staff: black for the Apsheron regiment, brass on its foot, 3.5 cm across
   (Viskovatov, part 9, 1900, pp. 42 and 44; its thickness is ours). */
export const FLOATS = 14;
type P = readonly [number, number, number];
const seeded = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function near(): { data: Float32Array<ArrayBuffer>; count: number } {
  const out: number[] = [], r = seeded(1805);
  /** a ribbon over points of a curve; `half(u)` its half width */
  const ribbon = (at: (u: number) => P, half: (u: number) => number, n: number, id: number, stuff: (u: number) => [number, number, number, number], high = (u: number): number => u): void => {
    const row = (u: number, s: number): number[] => {
      const p = at(u), q = at(Math.min(1, u + 0.01)), o = at(Math.max(0, u - 0.01)), d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]] as const, l = Math.hypot(...d) || 1;
      return [...p, d[0] / l, d[1] / l, d[2] / l, s, half(u), high(u), id, ...stuff(u)];
    };
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const [u, s] of [[a, -1], [a, 1], [b, 1], [a, -1], [b, 1], [b, -1]] as const) out.push(...row(u, s)); }
  };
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
  /* the staff, across the lower right corner: it lies on his shoulder and rises with his breath; its brass foot is up in the air */
  const a: P = [0.62, -0.50, 0.42], b: P = [0.245, -0.205, 0.60], on = (u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  ribbon((u) => on(u * 0.80), () => 0.0175, 12, 0, () => [1, 0, 0, 0]);
  /* the foot, 9 cm: a collar, a long taper, a blunt end with the clay of the field on it */
  ribbon((u) => on(0.79 + u * 0.21), (u) => (u < 0.05 ? 0.0202 : u < 0.09 ? 0.0186 : u < 0.13 ? 0.0198 : u < 0.9 ? 0.0190 - 0.0075 * (u - 0.13) : 0.01322 * Math.sqrt(Math.max(0, 1 - ((u - 0.9) / 0.1) ** 2))), 60, 0, (u) => [2, u, 0, 0]);
  return { data: new Float32Array(out), count: out.length / FLOATS };
}
