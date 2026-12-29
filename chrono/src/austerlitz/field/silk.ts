/* austerlitz/field/silk.ts — BOARD AU-3: the silk of the colour as a cloth and not as a picture of one: points held together by threads, pulled by their weight, pressed by the air he
   runs into, nailed along one side to a staff that his arms move. It opens because he runs, and falls when he stands. Two arshins square (142 cm; Viskovatov, part 9, p. 42).
   No chance in it: the same steps give the same silk, so the page, the tests and the recording see one cloth. Metres, seconds; axes: his right, up, ahead. */
import type { V3 } from '../look';

export const SIDE = 1.422, N = 44;
const STEP = 1 / 240, KG = 0.21, ROUNDS = 14;   /* damask with its painted middle: 210 g a square metre is ours */
export interface Hoist { /** where the upper nail is, and the way down the staff */ top: V3; down: V3 }
/** the air by the ground is never even */
const gust = (x: number, y: number, z: number, t: number): number => Math.sin(2.1 * x + 1.3 * t + 0.7 * Math.sin(1.9 * y - 2.3 * t)) * 0.5 + Math.sin(4.3 * z - 3.1 * t + 1.1 * Math.sin(3.1 * x + 1.7 * t)) * 0.3 + Math.sin(7.7 * y + 6.1 * t + z * 5) * 0.2;

export class Silk {
  readonly at = new Float64Array((N + 1) ** 2 * 3);
  private was = new Float64Array(this.at.length); private push = new Float64Array(this.at.length); private links: { a: Uint32Array; b: Uint32Array; l: Float64Array; k: Float64Array }; private left = 0; t = 0;
  constructor(h: Hoist) {
    const W = N + 1, d = SIDE / N, a: number[] = [], b: number[] = [], l: number[] = [], k: number[] = [];
    const tie = (i: number, j: number, m: number, n: number, stiff: number): void => { if (m < 0 || n < 0 || m > N || n > N) return; a.push(i * W + j); b.push(m * W + n); l.push(Math.hypot(m - i, n - j) * d); k.push(stiff); };
    /* the threads hardly stretch; across them the cloth gives; it bends easily, though not without end */
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { tie(i, j, i + 1, j, 1); tie(i, j, i, j + 1, 1); tie(i, j, i + 1, j + 1, 0.35); tie(i, j, i + 1, j - 1, 0.35); tie(i, j, i + 2, j, 0.035); tie(i, j, i, j + 2, 0.035); }
    this.links = { a: Uint32Array.from(a), b: Uint32Array.from(b), l: Float64Array.from(l), k: Float64Array.from(k) };
    /* it begins hanging, a little gathered, no fold like another */
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const m = i * d, n = j * d, w = Math.sin(i * 0.83 + 0.7 * Math.sin(i * 0.31)) * 0.05 * Math.min(1, j / 8); this.set(i * W + j, h.top[0] + h.down[0] * m * (1 - 0.06 * j / N) + w * 0.3, h.top[1] + h.down[1] * m - n * 0.94, h.top[2] + h.down[2] * m * (1 - 0.06 * j / N) + w); }
    this.was.set(this.at);
  }
  private set(i: number, x: number, y: number, z: number): void { this.at[3 * i] = x; this.at[3 * i + 1] = y; this.at[3 * i + 2] = z; }
  /** goes on by `dt`; `hoist(t)` where the staff is, `air(t)` how the air comes to him who runs, m/s */
  go(dt: number, hoist: (t: number) => Hoist, air: (t: number) => V3): void {
    this.left += dt; while (this.left > STEP * 0.5) { this.left -= STEP; this.t += STEP; this.step(hoist(this.t), air(this.t)); }
  }
  private step(h: Hoist, air: V3): void {
    const { at, was, push } = this, W = N + 1, d = SIDE / N, m = KG * d * d, t = this.t; push.fill(0);
    /* the air presses on every patch across its face, and drags a little along it */
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const p = 3 * (i * W + j), q = p + 3, r = p + 3 * W, s = r + 3;
      const ux = at[s]! - at[p]!, uy = at[s + 1]! - at[p + 1]!, uz = at[s + 2]! - at[p + 2]!, vx = at[r]! - at[q]!, vy = at[r + 1]! - at[q + 1]!, vz = at[r + 2]! - at[q + 2]!;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1, face = l / 2; nx /= l; ny /= l; nz /= l;
      const mx = (at[p]! + at[s]!) / 2, my = (at[p + 1]! + at[s + 1]!) / 2, mz = (at[p + 2]! + at[s + 2]!) / 2, g = gust(mx, my, mz, t), w = Math.hypot(air[0], air[1], air[2]);
      const wx = air[0] + 0.34 * w * g - (at[p]! - was[p]! + at[s]! - was[s]!) / (2 * STEP), wy = air[1] + 0.22 * w * gust(mz, mx, my, t + 3) - (at[p + 1]! - was[p + 1]! + at[s + 1]! - was[s + 1]!) / (2 * STEP), wz = air[2] + 0.22 * w * gust(my, mz, mx, t + 7) - (at[p + 2]! - was[p + 2]! + at[s + 2]! - was[s + 2]!) / (2 * STEP);
      const on = wx * nx + wy * ny + wz * nz, size = Math.hypot(wx, wy, wz), f = 0.635 * face * on * (0.35 * size + Math.abs(on)) * 1.1, drag = 0.03 * face * size;
      const fx = (f * nx + drag * wx) / 4, fy = (f * ny + drag * wy) / 4, fz = (f * nz + drag * wz) / 4;
      for (const c of [p, q, r, s]) { push[c]! += fx; push[c + 1]! += fy; push[c + 2]! += fz; }
    }
    for (let i = 0; i < W * W; i++) for (let c = 0; c < 3; c++) { const e = 3 * i + c, x = at[e]!, v = (x - was[e]!) * 0.9992; was[e] = x; at[e] = x + v + (push[e]! / m + (c === 1 ? -9.81 : 0)) * STEP * STEP; }
    const { a, b, l, k } = this.links;
    for (let n = 0; n < ROUNDS; n++) {
      for (let i = 0; i <= N; i++) { const e = 3 * i * W, s = i * d; at[e] = h.top[0] + h.down[0] * s; at[e + 1] = h.top[1] + h.down[1] * s; at[e + 2] = h.top[2] + h.down[2] * s; }
      for (let i = 0; i < a.length; i++) {
        const p = 3 * a[i]!, q = 3 * b[i]!, x = at[q]! - at[p]!, y = at[q + 1]! - at[p + 1]!, z = at[q + 2]! - at[p + 2]!, long = Math.hypot(x, y, z), rest = l[i]!; if (k[i]! < 0.2 && long >= rest) continue;
        const f = ((long - rest) / (long || 1)) * 0.5 * k[i]!; at[p]! += f * x; at[p + 1]! += f * y; at[p + 2]! += f * z; at[q]! -= f * x; at[q + 1]! -= f * y; at[q + 2]! -= f * z;
      }
    }
    this.apart();
    /* no thread is longer than itself: from its nail nothing goes farther than the silk reaches */
    for (let i = 0; i <= N; i++) { const o = 3 * i * W; for (let j = 1; j <= N; j++) { const e = o + 3 * j, x = at[e]! - at[o]!, y = at[e + 1]! - at[o + 1]!, z = at[e + 2]! - at[o + 2]!, l2 = Math.hypot(x, y, z), most = j * d * 1.012; if (l2 > most) { const f = most / l2; at[e] = at[o]! + x * f; at[e + 1] = at[o + 1]! + y * f; at[e + 2] = at[o + 2]! + z * f; } } }
  }
  /** One part of the silk does not go through another: points that are not neighbours along the threads keep a finger's breadth between them. They are sought by the box of air they are in. */
  private boxes = new Map<number, number[]>();
  private apart(): void {
    const { at, boxes } = this, W = N + 1, B = 0.036, L = 0.030; boxes.clear(); const key = (x: number, y: number, z: number): number => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512);
    for (let i = 0; i < W * W; i++) {
      const p = 3 * i, x = Math.floor(at[p]! / B), y = Math.floor(at[p + 1]! / B), z = Math.floor(at[p + 2]! / B), row = Math.floor(i / W), col = i % W;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const j of boxes.get(key(x + a, y + b, z + c)) ?? []) {
        if (Math.abs(Math.floor(j / W) - row) < 3 && Math.abs((j % W) - col) < 3) continue;
        const q = 3 * j, dx = at[p]! - at[q]!, dy = at[p + 1]! - at[q + 1]!, dz = at[p + 2]! - at[q + 2]!, l = Math.hypot(dx, dy, dz); if (l >= L || l < 1e-6) continue;
        const f = (0.5 * 0.7 * (L - l)) / l, fi = col ? f : 0, fj = j % W ? f : 0; at[p]! += dx * fi; at[p + 1]! += dy * fi; at[p + 2]! += dz * fi; at[q]! -= dx * fj; at[q + 1]! -= dy * fj; at[q + 2]! -= dz * fj;
      }
      const k = key(x, y, z), box = boxes.get(k); if (box) box.push(i); else boxes.set(k, [i]);
    }
  }
}

/** the cloth as it is drawn: three patches to every one of the sum, bent smoothly through its points. [place, normal, down the staff, away from it, how deep in a fold] each point */
export const FINE = 3, SILK_FLOATS = 9, ROW = N * FINE + 1;
export function drawn(s: Silk): Float32Array<ArrayBuffer> {
  const W = N + 1, P = new Float64Array(ROW * ROW * 3), out = new Float32Array(ROW * ROW * SILK_FLOATS), w = (t: number): number[] => [((2 - t) * t - 1) * t / 2, ((3 * t - 5) * t * t + 2) / 2, ((4 - 3 * t) * t + 1) * t / 2, (t - 1) * t * t / 2];
  const line = (i: number): [number, number[]] => { const a = Math.min(N - 1, Math.floor(i / FINE)); return [a, w(i / FINE - a)]; };
  const get = (i: number, j: number, c: number): number => { const I = i < 0 ? 0 : i > N ? N : i, J = j < 0 ? 0 : j > N ? N : j, v = s.at[3 * (I * W + J) + c]!; /* beyond the edge it goes on straight */
    if (I === i && J === j) return v; const m = 2 * I - i, n = 2 * J - j; return 2 * v - s.at[3 * (m * W + n) + c]!; };
  const half = new Float64Array(ROW * W * 3);
  for (let i = 0; i < ROW; i++) { const [a, k] = line(i); for (let j = 0; j < W; j++) for (let c = 0; c < 3; c++) half[3 * (i * W + j) + c] = k[0]! * get(a - 1, j, c) + k[1]! * get(a, j, c) + k[2]! * get(a + 1, j, c) + k[3]! * get(a + 2, j, c); }
  const at = (i: number, j: number, c: number): number => { const J = j < 0 ? 0 : j > N ? N : j, v = half[3 * (i * W + J) + c]!; return J === j ? v : 2 * v - half[3 * (i * W + 2 * J - j) + c]!; };
  for (let j = 0; j < ROW; j++) { const [a, k] = line(j); for (let i = 0; i < ROW; i++) for (let c = 0; c < 3; c++) P[3 * (i * ROW + j) + c] = k[0]! * at(i, a - 1, c) + k[1]! * at(i, a, c) + k[2]! * at(i, a + 1, c) + k[3]! * at(i, a + 2, c); }
  for (let i = 0; i < ROW; i++) for (let j = 0; j < ROW; j++) {
    const e = 3 * (i * ROW + j), i0 = 3 * (Math.max(0, i - 1) * ROW + j), i1 = 3 * (Math.min(ROW - 1, i + 1) * ROW + j), j0 = 3 * (i * ROW + Math.max(0, j - 1)), j1 = 3 * (i * ROW + Math.min(ROW - 1, j + 1));
    const ux = P[i1]! - P[i0]!, uy = P[i1 + 1]! - P[i0 + 1]!, uz = P[i1 + 2]! - P[i0 + 2]!, vx = P[j1]! - P[j0]!, vy = P[j1 + 1]! - P[j0 + 1]!, vz = P[j1 + 2]! - P[j0 + 2]!, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
    /* how far it bows: before the mean of its neighbours or behind it */
    const q = 5, a = 3 * (Math.max(0, i - q) * ROW + j), b = 3 * (Math.min(ROW - 1, i + q) * ROW + j), c = 3 * (i * ROW + Math.max(0, j - q)), d = 3 * (i * ROW + Math.min(ROW - 1, j + q)); let bow = 0;
    for (let k = 0; k < 3; k++) bow += (P[a + k]! + P[b + k]! + P[c + k]! + P[d + k]! - 4 * P[e + k]!) * [nx, ny, nz][k]! / l;
    out.set([P[e]!, P[e + 1]!, P[e + 2]!, nx / l, ny / l, nz / l, (i / (ROW - 1)) * SIDE, (j / (ROW - 1)) * SIDE, bow], (i * ROW + j) * SILK_FLOATS);
  }
  return out;
}
export function weave(): Uint32Array<ArrayBuffer> { const n = ROW - 1, out = new Uint32Array(n * n * 6); let k = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * ROW + j, b = a + ROW; out.set([a, a + 1, b, b, a + 1, b + 1], k); k += 6; } return out; }

/** The silver band tied under the head, its two ends hanging with their tassels (drawings 1224, 1225): heavy at the end, so they swing behind his steps and the air hardly lifts them. */
const KNOTS = 12, ENDS = [0.80, 0.71] as const;
export class Band {
  private at = ENDS.map(() => new Float64Array((KNOTS + 1) * 3)); private was: Float64Array[]; private left = 0; t = 0;
  constructor(h: Hoist) { this.at.forEach((p, e) => { for (let i = 0; i <= KNOTS; i++) p.set([h.top[0] + 0.03 * e, h.top[1] - (ENDS[e]! * i) / KNOTS, h.top[2] - 0.03], 3 * i); }); this.was = this.at.map((p) => p.slice()); }
  /** `silk`, if told, is a thing the ends lie against and do not go through */
  go(dt: number, hoist: (t: number) => Hoist, air: (t: number) => V3, silk?: Silk): void {
    this.left += dt; while (this.left > STEP * 0.5) { this.left -= STEP; this.t += STEP; const h = hoist(this.t), w = air(this.t);
      this.at.forEach((p, e) => { const o = this.was[e]!, d = ENDS[e]! / KNOTS;
        for (let i = 1; i <= KNOTS; i++) for (let c = 0; c < 3; c++) { const k = 3 * i + c, x = p[k]!, v = (x - o[k]!) * 0.9985, light = i > KNOTS - 3 ? 0.25 : 1; o[k] = x; p[k] = x + v + ((w[c]! - v / STEP) * 0.9 * light + (c === 1 ? -9.81 : 0) + 0.8 * light * gust(p[0]!, i * 0.2, e * 3, this.t + c)) * STEP * STEP; }
        for (let n = 0; n < 24; n++) { p[0] = h.top[0] + 0.012 * (e ? 1 : -1); p[1] = h.top[1]; p[2] = h.top[2] - 0.024; for (let i = 0; i < KNOTS; i++) { const a = 3 * i, b = a + 3, x = p[b]! - p[a]!, y = p[b + 1]! - p[a + 1]!, z = p[b + 2]! - p[a + 2]!, l = Math.hypot(x, y, z) || 1, f = (l - d) / l, m = i ? 0.5 : 0, q = 1 - m; p[a]! += x * f * m; p[a + 1]! += y * f * m; p[a + 2]! += z * f * m; p[b]! -= x * f * q; p[b + 1]! -= y * f * q; p[b + 2]! -= z * f * q; } }
        if (silk) for (let i = 2; i <= KNOTS; i++) { const k = 3 * i, s = silk.at; let near = 0.0016 * (i > KNOTS - 3 ? 1.6 : 1), at = -1; for (let j = 0; j < s.length; j += 6) { const x = p[k]! - s[j]!, y = p[k + 1]! - s[j + 1]!, z = p[k + 2]! - s[j + 2]!, l = x * x + y * y + z * z; if (l < near) { near = l; at = j; } }
          if (at >= 0) { const l = Math.sqrt(near) || 1e-4, f = (0.042 - l) / l; if (f > 0) for (let c = 0; c < 3; c++) p[k + c]! += (p[k + c]! - s[at + c]!) * f * 0.6; } } }); }
  }
  /** strips that face him, in the silk's own form of a point: [place, normal, across 0..1, down the drawing 0..1, 0] */
  drawn(): Float32Array<ArrayBuffer> {
    const out: number[] = [], R = 40, wide_ = 0.0395;
    this.at.forEach((p, e) => { const row = (i: number, s: number): number[] => { const u = i / R, k = u * KNOTS, a = Math.min(KNOTS - 1, Math.floor(k)), f = k - a, m = [0, 1, 2].map((c) => p[3 * a + c]! * (1 - f) + p[3 * a + 3 + c]! * f), far = (1 - u) * ENDS[e]!, turn = 0.5 * Math.sin(3 * u + e * 2 + this.t * 0.8) * (1 - u * 0.5) + (e ? 0.3 : -0.25);
      /* the plain band goes on above the piece that the drawing shows */
      const v = far < 0.215 ? 1 - far / 0.27 : 0.02 + 0.18 * (((far - 0.215) * 7) % 1), w = wide_; return [m[0]! + s * w * Math.cos(turn), m[1]!, m[2]! + s * w * Math.sin(turn), Math.sin(turn), 0, -Math.cos(turn), (s + 1) / 2, v, 0]; };
      for (let i = 0; i < R; i++) for (const [a, s] of [[0, -1], [0, 1], [1, 1], [0, -1], [1, 1], [1, -1]] as const) out.push(...row(i + a, s)); });
    return new Float32Array(out);
  }
}
