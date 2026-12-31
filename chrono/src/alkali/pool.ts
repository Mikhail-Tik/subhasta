/* The water of the dish as a height over a round floor: the wave equation on a grid, a finger, a drop and a running ball push it.
   Nothing of the page in it (tests/alkali.test.ts). Metres and seconds; the dish is centred at zero. */
export const N = 128;
export class Pool {
  readonly h = new Float32Array(N * N);
  readonly stir = new Float32Array(N * N);
  private readonly v = new Float32Array(N * N);
  private readonly wet = new Uint8Array(N * N);
  readonly cell: number;
  private left = 0;
  /** how lively the surface is, for the picture to rest when nothing moves */
  stirred = 0;
  constructor(readonly radius: number, private readonly speed = .21) {
    this.cell = 2 * radius / (N - 5);
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) if (Math.hypot(this.at(i), this.at(j)) <= radius) this.wet[j * N + i] = 1;
  }
  private at(i: number): number { return (i - (N - 1) / 2) * this.cell; }
  private index(x: number): number { return x / this.cell + (N - 1) / 2; }
  /** a push of the given height (m) and width (m); the water it displaces rises around it */
  push(x: number, y: number, height: number, width: number): void {
    const a = this.index(x), b = this.index(y), k = width / this.cell, r = Math.ceil(k * 2.6);
    for (let j = Math.max(1, Math.floor(b - r)); j <= Math.min(N - 2, b + r); j++) for (let i = Math.max(1, Math.floor(a - r)); i <= Math.min(N - 2, a + r); i++) {
      const c = j * N + i; if (!this.wet[c]) continue;
      const d = ((i - a) ** 2 + (j - b) ** 2) / (k * k);
      this.h[c]! += height * (1 - d) * Math.exp(-d);
    }
  }
  /** a trace of what has passed: tiny bubbles, warmed and salted water */
  mark(x: number, y: number, much: number, width: number): void {
    const a = this.index(x), b = this.index(y), k = width / this.cell, r = Math.ceil(k * 2);
    for (let j = Math.max(1, Math.floor(b - r)); j <= Math.min(N - 2, b + r); j++) for (let i = Math.max(1, Math.floor(a - r)); i <= Math.min(N - 2, a + r); i++) {
      const c = j * N + i; if (this.wet[c]) this.stir[c] = Math.min(1, this.stir[c]! + much * Math.exp(-((i - a) ** 2 + (j - b) ** 2) / (k * k)));
    }
  }
  private read(f: Float32Array, x: number, y: number): number {
    const a = Math.min(N - 2.001, Math.max(1, this.index(x))), b = Math.min(N - 2.001, Math.max(1, this.index(y))), i = Math.floor(a), j = Math.floor(b), u = a - i, w = b - j, c = j * N + i;
    return (f[c]! * (1 - u) + f[c + 1]! * u) * (1 - w) + (f[c + N]! * (1 - u) + f[c + N + 1]! * u) * w;
  }
  height(x: number, y: number): number { return this.read(this.h, x, y); }
  slope(x: number, y: number): [number, number] {
    const e = this.cell * 1.5;
    return [(this.height(x + e, y) - this.height(x - e, y)) / (2 * e), (this.height(x, y + e) - this.height(x, y - e)) / (2 * e)];
  }
  step(dt: number): void {
    const s = 1 / 300, { h, v, wet } = this, k = (this.speed / this.cell) ** 2 * s;
    this.left = Math.min(.05, this.left + dt);
    while (this.left >= s) {
      this.left -= s; let most = 0;
      for (let j = 1; j < N - 1; j++) for (let c = j * N + 1, e = j * N + N - 1; c < e; c++) {
        if (!wet[c]) continue;
        const q = h[c]!, l = wet[c - 1] ? h[c - 1]! : q, r = wet[c + 1] ? h[c + 1]! : q, u = wet[c - N] ? h[c - N]! : q, d = wet[c + N] ? h[c + N]! : q;
        /* the wall gives the wave back, and the water tires of it soon: a dish of standing waves is not a dish of water */
        v[c] = (v[c]! + k * (l + r + u + d - 4 * q)) * .9915;
      }
      for (let c = N; c < N * (N - 1); c++) if (wet[c]) { h[c] = (h[c]! + v[c]! * s) * .9994; const a = Math.abs(h[c]!); if (a > most) most = a; }
      this.stirred = most;
    }
    const fade = Math.exp(-dt / 2.6);
    for (let c = 0; c < N * N; c++) this.stir[c]! *= fade;
  }
}
