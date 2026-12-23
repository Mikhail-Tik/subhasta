/* BOARD L-35: the horse of the 1:1 scenes, standing at rest, facing −z, 1.55 m at the withers. Its body is one form, not a sum of parts:
   the muscles are rounded volumes that run into each other (a smooth union of distances), and the skin is laid on that form — rings of
   points sent out from the horse's own axes until they meet it, with the form's own slope as the normal. So the shoulder passes into
   the breast and the croup into the thigh with no seam. The mane lies on the neck in locks, the tail falls from its dock; the head nods,
   the tail swishes and the ears turn in the vertex shader, by the clock alone. The coat takes its colour from the instance; whether a
   horse has dark points, a blaze or white socks goes by its place. Anatomy after the common proportions of a riding horse (the head a
   little under 0.6 m, the leg to the elbow half the height); the breeds of 1812 are not told apart. */
import * as THREE from 'three';

type V3 = readonly [number, number, number];
/** a volume: a tapering limb from `a` to `b`, or an egg about `a` with the half-axes `e`; `k` — how softly it runs into the rest */
interface Volume { a: V3; b?: V3; r0?: number; r1?: number; flat?: number; e?: V3; k: number }
const limb = (a: V3, b: V3, r0: number, r1: number, k = 0.05, flat = 1): Volume => ({ a, b, r0, r1, k, flat });
const egg = (a: V3, e: V3, k = 0.07): Volume => ({ a, e, k });

/* x is the distance from the middle: both sides are one */
const TRUNK: Volume[] = [
  egg([0, 1.17, -0.16], [0.262, 0.325, 0.5], 0.09), egg([0, 1.145, 0.24], [0.268, 0.285, 0.42], 0.09),
  limb([0, 1.45, -0.44], [0, 1.37, -0.08], 0.07, 0.075, 0.08), limb([0, 1.36, -0.05], [0, 1.4, 0.48], 0.085, 0.11, 0.08),
  egg([0.085, 1.27, 0.57], [0.165, 0.225, 0.29], 0.07), egg([0.18, 1.355, 0.44], [0.05, 0.05, 0.07], 0.06),
  egg([0, 1.12, -0.56], [0.2, 0.25, 0.2], 0.07), egg([0.085, 1.11, -0.67], [0.085, 0.14, 0.08], 0.07),
  limb([0.115, 1.4, -0.42], [0.185, 1.1, -0.62], 0.07, 0.085, 0.05, 0.8), limb([0.185, 1.08, -0.62], [0.17, 0.96, -0.46], 0.082, 0.075, 0.05),
  limb([0.13, 1.08, 0.24], [0.15, 0.965, 0.4], 0.09, 0.06, 0.07, 0.8),
];
const THIGH: Volume[] = [
  limb([0.135, 1.2, 0.56], [0.165, 0.87, 0.48], 0.185, 0.1, 0.06, 0.72), limb([0.095, 1.24, 0.77], [0.135, 0.9, 0.7], 0.12, 0.075, 0.05, 0.85),
];
const NECK: Volume[] = [
  limb([0, 1.26, -0.6], [0, 1.5, -0.82], 0.235, 0.165, 0.07, 0.62), limb([0, 1.5, -0.82], [0, 1.77, -1.0], 0.165, 0.105, 0.05, 0.6),
  limb([0, 1.41, -0.56], [0, 1.82, -0.97], 0.068, 0.055, 0.06, 0.7),
];
const HEAD: Volume[] = [
  egg([0, 1.8, -1.06], [0.082, 0.095, 0.11], 0.04), egg([0.042, 1.685, -1.085], [0.038, 0.095, 0.095], 0.035),
  limb([0, 1.77, -1.15], [0, 1.47, -1.375], 0.078, 0.05, 0.035, 0.82), limb([0, 1.63, -1.13], [0, 1.41, -1.335], 0.058, 0.036, 0.035, 0.8),
  egg([0, 1.43, -1.39], [0.053, 0.058, 0.062], 0.03), egg([0, 1.378, -1.352], [0.03, 0.024, 0.032], 0.02),
  egg([0.066, 1.762, -1.165], [0.026, 0.03, 0.036], 0.02), limb([0.052, 1.7, -1.215], [0.036, 1.58, -1.3], 0.016, 0.012, 0.025), egg([0.036, 1.435, -1.43], [0.018, 0.024, 0.02], 0.015),
];
const FORE: Volume[] = [
  limb([0.17, 0.98, -0.48], [0.158, 0.56, -0.5], 0.082, 0.044, 0.04, 0.86), egg([0.155, 0.495, -0.507], [0.043, 0.06, 0.05], 0.03),
  limb([0.154, 0.46, -0.505], [0.15, 0.19, -0.5], 0.031, 0.028, 0.02), limb([0.153, 0.47, -0.475], [0.15, 0.19, -0.472], 0.019, 0.019, 0.02),
  egg([0.15, 0.163, -0.492], [0.038, 0.043, 0.046], 0.025), limb([0.15, 0.14, -0.5], [0.15, 0.07, -0.548], 0.032, 0.039, 0.025),
];
const HIND: Volume[] = [
  limb([0.165, 0.9, 0.5], [0.15, 0.63, 0.735], 0.105, 0.046, 0.05, 0.78), egg([0.15, 0.585, 0.765], [0.039, 0.07, 0.055], 0.03), limb([0.15, 0.78, 0.74], [0.15, 0.625, 0.81], 0.02, 0.026, 0.03),
  limb([0.15, 0.56, 0.765], [0.146, 0.19, 0.71], 0.036, 0.031, 0.025), limb([0.15, 0.56, 0.802], [0.146, 0.19, 0.74], 0.018, 0.019, 0.02),
  egg([0.146, 0.163, 0.716], [0.039, 0.044, 0.047], 0.025), limb([0.146, 0.14, 0.705], [0.146, 0.07, 0.655], 0.033, 0.04, 0.025),
];

/** how far the point is from the form, less than nothing inside it */
function field(list: readonly Volume[], x: number, y: number, z: number): number {
  let d = 9; x = Math.abs(x);
  for (const v of list) {
    let q: number;
    if (v.e) {
      const px = (x - v.a[0]) / v.e[0], py = (y - v.a[1]) / v.e[1], pz = (z - v.a[2]) / v.e[2], n = Math.sqrt(px * px + py * py + pz * pz), gx = px / v.e[0], gy = py / v.e[1], gz = pz / v.e[2];
      q = n < 1e-6 ? -Math.min(...v.e) : (n * (n - 1)) / Math.sqrt(gx * gx + gy * gy + gz * gz);
    } else {
      const b = v.b!, f = v.flat!, bx = (b[0] - v.a[0]) / f, by = b[1] - v.a[1], bz = b[2] - v.a[2], px = (x - v.a[0]) / f, py = y - v.a[1], pz = z - v.a[2];
      const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
      const cx = px - bx * t, cy = py - by * t, cz = pz - bz * t;
      q = Math.sqrt(cx * cx + cy * cy + cz * cz) - (v.r0! + (v.r1! - v.r0!) * t);
    }
    const h = Math.max(0, v.k - Math.abs(d - q)) / v.k;
    d = Math.min(d, q) - h * h * v.k * 0.25;
  }
  return d;
}

const BODY = [...TRUNK, ...NECK], LEG = [...THIGH, ...HIND], FRONT = [...TRUNK, ...FORE], BACK = [...TRUNK, ...LEG], WHOLE = [...BODY, ...THIGH, FORE[0]!], NAPE = [...HEAD, ...NECK];
/** what a vertex is: the coat, the hair of the mane and the tail, a hoof, leather, an eye, an ear */
export const PART = { coat: 0, hair: 1, hoof: 2, leather: 3, eye: 4, ear: 5 } as const;
const COAT = new THREE.Color(0xf2efe9), MUZZLE = new THREE.Color(0x574a42), HAIR = new THREE.Color(0x3a302a), HOOF = new THREE.Color(0x3a332c), STRAP = new THREE.Color(0x3a2a1e), EYE = new THREE.Color(0x120d0a);
const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

class Skin {
  readonly pos: number[] = []; readonly nrm: number[] = []; readonly col: number[] = []; readonly part: number[] = []; readonly idx: number[] = [];
  put(p: V3, n: V3, c: THREE.Color, part: number, u = 0, v = 0, shade = 1): number {
    this.pos.push(...p); this.nrm.push(...n); this.col.push(c.r * shade, c.g * shade, c.b * shade); this.part.push(part, u, v);
    return this.pos.length / 3 - 1;
  }
  /** rows of `n` vertices each, joined into a sheet; `round` closes every row on itself */
  sheet(first: number, rows: number, n: number, round: boolean, flip = false): void {
    for (let r = 0; r < rows - 1; r++) for (let i = 0; i < (round ? n : n - 1); i++) {
      const a = first + r * n + i, b = first + r * n + ((i + 1) % n), c = a + n, d = b + n;
      this.idx.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
    }
  }
}

/** a point of a smooth line through the given ones, and its direction (both in the plane of x = const) */
function along(line: readonly V3[], t: number): { p: V3; y: number; z: number } {
  const s = Math.min(line.length - 1.0001, Math.max(0, t * (line.length - 1))), i = Math.floor(s), f = s - i;
  const P = (k: number): V3 => line[Math.min(line.length - 1, Math.max(0, k))]!, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
  const at = (k: 0 | 1 | 2): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3);
  const go = (k: 1 | 2): number => 0.5 * (c[k] - a[k] + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f + 3 * (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f);
  const y = go(1), z = go(2), n = Math.hypot(y, z) || 1;
  return { p: [at(0), at(1), at(2)], y: y / n, z: z / n };
}
/** from inside the form outwards until its surface, at most `far` */
function reach(list: readonly Volume[], p: V3, dx: number, dy: number, dz: number, far: number): number {
  let t = 0;
  for (let i = 0; i < 40; i++) {
    const d = field(list, p[0] + dx * t, p[1] + dy * t, p[2] + dz * t);
    if (d > -0.0008) break;
    t += Math.max(0.001, -d * 0.85);
    if (t > far) return far;
  }
  return t;
}
function slope(list: readonly Volume[], x: number, y: number, z: number): V3 {
  const e = 0.007, gx = field(list, x + e, y, z) - field(list, x - e, y, z), gy = field(list, x, y + e, z) - field(list, x, y - e, z), gz = field(list, x, y, z + e) - field(list, x, y, z - e), n = Math.hypot(gx, gy, gz) || 1;
  return [gx / n, gy / n, gz / n];
}

/** the skin of the form about an axis: rings of `seg` points square to it, and at an end where it is `round` a fan of rings that closes over it.
 *  An axis in the middle plane is laid for one half and mirrored; a limb is laid once and put down on both sides */
function skin(k: Skin, list: readonly Volume[], about: readonly Volume[], line: readonly V3[], rings: number, seg: number, far: number, round: readonly [number, number]): void {
  const middle = line[0]![0] === 0, rows: { p: V3; n: V3; c: THREE.Color; u: number; v: number; shade: number }[][] = [];
  const ring = (t: number, tilt: number): void => {
    const { p, y, z } = along(line, t), row: (typeof rows)[number] = [], ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let i = 0; i < seg; i++) {
      if (middle && i > seg / 2) { const m = row[seg - i]!; row.push({ ...m, p: [-m.p[0], m.p[1], m.p[2]], n: [-m.n[0], m.n[1], m.n[2]] }); continue; }
      /* a half begins at the top, goes round by one side and ends below */
      const a = (i / seg) * Math.PI * 2, up = Math.cos(a) * ct, dx = Math.sin(a) * ct, dy = up * -z + y * st, dz = up * y + z * st, r = reach(list, p, dx, dy, dz, !middle && dx < 0 ? Math.min(far, (p[0] - 0.004) / -dx) : far);
      const [x, h, w]: V3 = [p[0] + dx * r, p[1] + dy * r, p[2] + dz * r], n = slope(about, x, h, w);
      const free = (d: number): number => Math.min(1, Math.max(0, field(about, x + n[0] * d, h + n[1] * d, w + n[2] * d) / d)), open = 0.5 * free(0.07) + 0.5 * free(0.2);
      const face = list === HEAD ? step(1.55, 1.43, h) : 0, leg = !middle, c = COAT.clone().lerp(MUZZLE, face * 0.85);
      /* u: a dark point's share (the lower legs); v: where a white mark would be — the blaze down the face, a sock */
      const u = leg ? step(0.66, 0.42, h) : 0, v = leg ? step(0.27, 0.21, h) : list === HEAD ? step(0.034, 0.018, x) * step(1.42, 1.47, h) * step(1.84, 1.78, h) * step(-0.2, -0.5, n[2]) : 0;
      row.push({ p: [x, h, w], n, c, u, v, shade: 0.42 + 0.58 * open });
    }
    rows.push(row);
  };
  for (let i = 0; i < round[0]; i++) ring(0, -(Math.PI / 2) * (1 - i / round[0]));
  for (let i = 0; i < rings; i++) ring(i / (rings - 1), 0);
  for (let i = 1; i <= round[1]; i++) ring(1, (Math.PI / 2) * (i / round[1]));
  for (const side of middle ? [1] : [1, -1]) {
    const first = k.pos.length / 3;
    for (const row of rows) for (const q of row) k.put([side * q.p[0], q.p[1], q.p[2]], [side * q.n[0], q.n[1], q.n[2]], q.c, PART.coat, q.u, q.v, q.shade);
    k.sheet(first, rows.length, seg, true, side < 0);
  }
}

let built: THREE.BufferGeometry | null = null;
/** The horse's geometry (built once, copied for each scene): position, normal, colour and `aHorse` — the part and its two shares. */
export function horseGeometry(): THREE.BufferGeometry {
  if (built) return built.clone();
  const k = new Skin();
  /* the trunk and the neck: from the dock along the back's middle to the poll */
  const spine: V3[] = [[0, 1.24, 0.6], [0, 1.21, 0.45], [0, 1.18, 0.2], [0, 1.19, -0.18], [0, 1.24, -0.5], [0, 1.4, -0.72], [0, 1.58, -0.87], [0, 1.77, -1.0]];
  skin(k, BODY, WHOLE, spine, 30, 22, 0.6, [6, 3]);
  skin(k, HEAD, NAPE, [[0, 1.8, -1.03], [0, 1.72, -1.12], [0, 1.57, -1.235], [0, 1.44, -1.36]], 14, 16, 0.2, [3, 5]);
  skin(k, FORE, FRONT, [[0.17, 0.96, -0.48], [0.162, 0.72, -0.49], [0.155, 0.5, -0.502], [0.152, 0.34, -0.492], [0.15, 0.165, -0.49], [0.15, 0.06, -0.55]], 17, 10, 0.12, [0, 0]);
  skin(k, LEG, BACK, [[0.12, 1.22, 0.6], [0.14, 1.04, 0.58], [0.155, 0.88, 0.56], [0.158, 0.75, 0.63], [0.15, 0.6, 0.76], [0.148, 0.4, 0.745], [0.146, 0.165, 0.715], [0.146, 0.06, 0.65]], 24, 12, 0.24, [0, 0]);
  for (const side of [1, -1]) {
    /* the hoofs: a wall that widens to the ground */
    for (const [x, z] of [[0.15, -0.557], [0.146, 0.648]] as const) {
      const first = k.pos.length / 3, N = 10, wall: [number, number, number][] = [[0.092, 0.038, 0.016], [0.082, 0.047, 0.006], [0, 0.058, -0.012]];
      for (const [y, r, dz] of wall) for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, c = Math.sin(a), s = Math.cos(a); k.put([side * (x + c * r), y, z + dz - s * r * 1.12], [side * c, 0.25, -s], HOOF, PART.hoof, 0, 0, 0.8 + 0.4 * y / 0.09); }
      k.sheet(first, wall.length, N, true, side > 0);
    }
    /* the ears: a leaf rolled about its own hollow, turned a little out */
    {
      const first = k.pos.length / 3, rows = 5, n = 6;
      for (let r = 0; r < rows; r++) {
        const t = r / (rows - 1), w = 0.034 * Math.sqrt(Math.max(0, 1 - t)) * (0.75 + 0.9 * t * (1 - t)) + 0.0015, y = 1.865 + 0.135 * t, z = -1.035 - 0.012 * t + 0.02 * t * t;
        for (let i = 0; i < n; i++) { const a = -2.3 + (4.6 * i) / (n - 1), c = Math.sin(a), s = Math.cos(a); k.put([side * (0.045 + 0.018 * t + c * w), y, z + s * w * 0.9], [side * c, 0.1, s], COAT, PART.ear, t, 0, i === 0 || i === n - 1 ? 0.8 : 0.95); }
      }
      k.sheet(first, rows, n, false, side > 0);
    }
    /* the eye in its socket, the nostril */
    for (const [at, size, part] of [[[0.079, 1.758, -1.172], [0.015, 0.017, 0.021], PART.eye], [[0.043, 1.44, -1.436], [0.01, 0.019, 0.011], PART.leather]] as const) {
      const first = k.pos.length / 3, rows = 5, n = 7;
      for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
        const a = (r / (rows - 1)) * Math.PI, b = (i / n) * Math.PI * 2, q: V3 = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
        k.put([side * (at[0] + q[0] * size[0]), at[1] + q[1] * size[1], at[2] + q[2] * size[2]], [side * q[0], q[1], q[2]], EYE, part);
      }
      k.sheet(first, rows, n, true, side < 0);
    }
  }
  /* the mane: a sheet laid over the crest to the right side, its lower edge in locks */
  {
    const first = k.pos.length / 3, cols = 38, rows = 6, crest: V3[] = [[0, 1.34, -0.62], [0, 1.5, -0.8], [0, 1.66, -0.93], [0, 1.8, -1.02]];
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
      const t = i / (cols - 1), { p, y, z } = along(crest, t), lock = 0.75 * Math.abs(Math.sin(i * 0.55 + 0.7 * Math.sin(i * 0.31))) ** 0.7 + 0.25 * Math.sin(i * 0.17 + 1) ** 2, len = (1.15 + 0.62 * lock) * step(-0.06, 0.16, t), a = -0.42 + (r / (rows - 1)) * (len + 0.2);
      const dx = Math.sin(a), up = Math.cos(a), dy = up * -z, dz = up * y, far = reach(BODY, p, dx, dy, dz, 0.5), off = 0.014 + 0.016 * Math.sin((r / (rows - 1)) * Math.PI * 0.85), q: V3 = [p[0] + dx * (far + off), p[1] + dy * (far + off) - 0.02 * (r / (rows - 1)), p[2] + dz * (far + off)];
      const n = slope(BODY, ...q); k.put(q, n, HAIR, PART.hair, i / 5, r / (rows - 1), 0.7 + 0.45 * lock);
    }
    k.sheet(first, rows, cols, false, true);
  }
  /* the forelock between the ears, down the brow */
  {
    const first = k.pos.length / 3, rows = 4, n = 5;
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const t = r / (rows - 1), x = (i / (n - 1) - 0.5) * 0.075 * (1 - 0.75 * t) + 0.008 * t; k.put([x, 1.9 - 0.15 * t, -1.06 - 0.155 * t ** 0.8 - 0.012 * (1 - (x * 26) ** 2)], [x * 8, 0.4, -0.9], HAIR, PART.hair, i / 4, t, 0.9); }
    k.sheet(first, rows, n, false, false);
  }
  /* the tail: the dock and the hair about it, gathered into locks, thin at the end */
  {
    const first = k.pos.length / 3, rows = 14, n = 12, fall: V3[] = [[0, 1.37, 0.84], [0, 1.33, 0.96], [0, 1.12, 1.03], [0, 0.84, 1.05], [0, 0.58, 1.04], [0, 0.36, 1.0]];
    for (let r = 0; r < rows; r++) {
      const t = r / (rows - 1), { p, y, z } = along(fall, t), w = 0.03 + 0.052 * step(0.05, 0.55, t) - 0.078 * step(0.6, 1, t);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, lock = 1 + 0.2 * step(0.15, 0.5, t) * Math.sin(a * 4 + t * 2.2), dx = Math.sin(a), up = Math.cos(a), q: V3 = [p[0] + dx * w * lock, p[1] + up * -z * w * lock * 0.8, p[2] + up * y * w * lock * 0.8];
        k.put(q, [dx, up * -z, up * y], HAIR, PART.hair, (i / n) * 5, t, 0.8 + 0.5 * (lock - 1) + 0.15 * t);
      }
    }
    k.sheet(first, rows, n, true, false);
  }
  /* the halter: the noseband, the headpiece behind the ears, a cheek strap on each side — a strap lies on the head it is cut for */
  const strap = (points: V3[], out: V3[], width: V3, round: boolean): void => {
    const first = k.pos.length / 3;
    for (const w of [-0.5, 0.5]) points.forEach((p, i) => k.put([p[0] + out[i]![0] * 0.006 + width[0] * w, p[1] + out[i]![1] * 0.006 + width[1] * w, p[2] + out[i]![2] * 0.006 + width[2] * w], out[i]!, STRAP, PART.leather));
    k.sheet(first, 2, points.length, round, false);
  };
  const loop = (t: number, line: readonly V3[], wide: number): void => {
    const { p, y, z } = along(line, t), pts: V3[] = [], out: V3[] = [];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, dx = Math.sin(a), up = Math.cos(a), far = reach(HEAD, p, dx, up * -z, up * y, 0.2); pts.push([p[0] + dx * far, p[1] + up * -z * far, p[2] + up * y * far]); out.push([dx, up * -z, up * y]); }
    strap(pts, out, [0, y * wide, z * wide], true);
  };
  const face: V3[] = [[0, 1.8, -1.03], [0, 1.72, -1.12], [0, 1.57, -1.235], [0, 1.43, -1.37]];
  loop(0.7, face, 0.026); loop(0.1, face, 0.024);
  for (const side of [1, -1]) {
    const pts: V3[] = [], out: V3[] = [];
    for (let i = 0; i < 6; i++) { const { p } = along(face, 0.1 + 0.12 * i), far = reach(HEAD, p, 1, 0, 0, 0.2); pts.push([side * far, p[1], p[2]]); out.push([side, 0, 0]); }
    strap(pts, out, [0, 0.016, 0.024], false);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(k.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(k.nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(k.col, 3)); g.setAttribute('aHorse', new THREE.Float32BufferAttribute(k.part, 3));
  /* like every thing of a street it says how much of it gives light: nothing */
  g.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(k.pos.length / 3), 1));
  g.setIndex(k.idx);
  built = g;
  return g.clone();
}

/** The horse's material: the coat's shine and its markings by the horse's place, the strands of the mane, and the movement — a nod about the
 *  withers, a swishing tail, a turning ear, each horse on its own beat — as a function of the clock `uT`. */
export function horseMaterial(uT: { value: number }): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.3 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uT });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aHorse; varying vec3 vHorse; varying vec3 vHide; varying float vOwn; uniform float uT;\nfloat hOwn(float s) { return fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898 + s, 78.233 - s))) * 43758.5453); }')
      .replace('#include <color_vertex>', /* glsl */ `
        vHorse = aHorse; vHide = position; vOwn = hOwn(1.7);
        vColor = vec4(color, 1.);
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb *= instanceColor.rgb;
        #endif
        #ifdef USE_INSTANCING_COLOR
          /* a grey's mane and tail are often grey too */
          if (aHorse.x > .5 && aHorse.x < 1.5) vColor.rgb = mix(vColor.rgb, instanceColor.rgb * .55, smoothstep(.2, .3, dot(instanceColor.rgb, vec3(.333))) * step(.3, hOwn(4.7)));
        #endif
        if (aHorse.x < .5) {
          vColor.rgb = mix(vColor.rgb, vec3(.022, .018, .016), aHorse.y * (hOwn(3.1) < .62 ? .92 : .25));
          vColor.rgb = mix(vColor.rgb, vec3(.62, .59, .55), aHorse.z * (position.y > 1. ? step(hOwn(5.3), .45) : step(hOwn(8.9), .28) * step(.3, fract(hOwn(8.9) * 9. + sign(position.x) * .31 + sign(position.z) * .17))));
        }`)
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        float ph = dot(instanceMatrix[3].xz, vec2(1.3, 2.9));
        if (aHorse.x > 4.5) {
          /* an ear turns back for a moment and comes to the front again */
          float e = smoothstep(.72, .95, sin(uT * .83 + ph * 1.7 + step(0., position.x) * 2.1));
          transformed.z += .035 * aHorse.y * e; transformed.x += sign(position.x) * .02 * aHorse.y * e;
        }
        float w = smoothstep(-0.55, -0.95, position.z) * smoothstep(1.12, 1.45, position.y - (position.z + .6) * .5);
        float a = w * (0.07 * sin(uT * 0.55 + ph) + 0.035 * sin(uT * 1.7 + ph * 1.9) - 0.03);
        vec2 p = transformed.yz - vec2(1.36, -0.58);
        transformed.yz = vec2(1.36, -0.58) + vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
        if (aHorse.x > .5 && aHorse.x < 1.5 && position.z > .8) {
          float tw = clamp(1.4 - position.y, 0., 1.1), beat = uT * 1.4 + ph;
          transformed.x += tw * .2 * sin(beat - tw * .9) * (.6 + .4 * sin(uT * .31 + ph * .7));
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        varying vec3 vHorse; varying vec3 vHide; varying float vOwn;
        float hHash(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
        float hNoise(vec3 p) {
          vec3 i = floor(p), f = p - i; f *= f * (3. - 2. * f);
          return mix(mix(mix(hHash(i), hHash(i + vec3(1., 0., 0.)), f.x), mix(hHash(i + vec3(0., 1., 0.)), hHash(i + vec3(1., 1., 0.)), f.x), f.y),
            mix(mix(hHash(i + vec3(0., 0., 1.)), hHash(i + vec3(1., 0., 1.)), f.x), mix(hHash(i + vec3(0., 1., 1.)), hHash(i + vec3(1.)), f.x), f.y), f.z);
        }`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        if (vHorse.x < .5) {
          /* the lie of the hair, and the dapples of a light coat over the barrel and the croup */
          float lie = hNoise(vHide * vec3(60., 90., 22.)) - .5, pale = smoothstep(.12, .35, dot(diffuseColor.rgb, vec3(.333)));
          float dapple = smoothstep(.35, .7, hNoise(vHide * 17. + vOwn * 9.)) - .5;
          diffuseColor.rgb *= 1. + .1 * lie + .16 * pale * step(.4, vOwn) * dapple * smoothstep(.75, 1.05, vHide.y) * smoothstep(-.7, -.4, vHide.z);
        } else if (vHorse.x < 1.5) {
          float s = sin(vHorse.y * 44. + 2.5 * sin(vHorse.z * 5. + vHorse.y * 3.)) * (1. - smoothstep(.15, .6, fwidth(vHorse.y) * 7.));
          diffuseColor.rgb *= 1. + .3 * s;
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vHorse.x < .5 ? .5 : vHorse.x < 1.5 ? .58 : vHorse.x < 2.5 ? .5 : vHorse.x < 3.5 ? .45 : vHorse.x < 4.5 ? .06 : .6;');
  };
  material.customProgramCacheKey = () => 'room-horse';
  return material;
}
