/* field3d/room/figure.ts — the body and the cloth of the people of the 1:1 scenes: the forms people.ts dresses and poses. Every form
   is a surface drawn by a function of two parameters, in metres of a figure 1.7 m tall, feet at y = 0, facing −z; each carries a
   `tint` (three factors a vertex) for what lies in a fold, under an arm or behind a hem, so that the form reads in flat light too.
   The faces are anyone's: the seed shifts a nose, a jaw, a brow by a few millimetres. They are nobody's likeness. */
import * as THREE from 'three';

type P3 = [number, number, number];
const TAU = Math.PI * 2;
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number): number => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const bell = (x: number, at: number, w: number): number => Math.exp(-(((x - at) / w) ** 2));
const own = (n: number): number => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
/** a table of rows [y, …values] read between its rows, eased so that no ring shows */
function read(rows: readonly (readonly number[])[], y: number, k: number): number {
  if (y <= rows[0]![0]!) return rows[0]![k]!;
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1]!, b = rows[i]!;
    if (y <= b[0]!) {
      const h = b[0]! - a[0]!, t = (y - a[0]!) / h;
      const p = rows[i - 2] ?? a, n = rows[i + 1] ?? b;
      const m0 = i > 1 ? (b[k]! - p[k]!) / (b[0]! - p[0]!) : (b[k]! - a[k]!) / h, m1 = i < rows.length - 1 ? (n[k]! - a[k]!) / (n[0]! - a[0]!) : (b[k]! - a[k]!) / h;
      const t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * a[k]! + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * b[k]! + (t3 - t2) * h * m1;
    }
  }
  return rows.at(-1)![k]!;
}

/** A surface: `f(u, v)` over nu × nv quads, u closed on itself unless `open`; `tint(u, v)` a factor or three; `keep` drops quads. */
let detail = 1;
/** Makes forms at a share of their full detail (1): the same shapes with fewer sides, for a figure seen from afar and for shadows. */
export function atDetail<T>(share: number, make: () => T): T {
  const was = detail; detail = share;
  try { return make(); } finally { detail = was; }
}
export function surface(nu0: number, nv0: number, f: (u: number, v: number) => P3, tint: (u: number, v: number) => number | P3 = () => 1,
  o: { open?: boolean; keep?: (u: number, v: number) => boolean } = {}): THREE.BufferGeometry {
  const nu = Math.min(nu0, Math.max(6, Math.round(nu0 * detail))), nv = Math.min(nv0, Math.max(3, Math.round(nv0 * detail)));
  const pos: number[] = [], col: number[] = [], idx: number[] = [], cols = o.open ? nu + 1 : nu;
  for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) {
    const u = i / nu, v = j / nv, t = tint(u, v);
    pos.push(...f(u, v)); col.push(...(typeof t === 'number' ? [t, t, t] : t));
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    if (o.keep && !o.keep((i + 0.5) / nu, (j + 0.5) / nv)) continue;
    const a = j * cols + i, b = j * cols + ((i + 1) % cols), c = a + cols, d = b + cols;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('tint', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** the angle of u about the body: 0 at the figure's right (+x), a quarter turn on at the back (+z), so −z is the front */
const round = (u: number): [number, number] => [Math.cos(u * TAU), Math.sin(u * TAU)];
/** a point of a squarish oval: n = 2 an ellipse, more a box with round corners */
const oval = (c: number, s: number, w: number, d: number, n: number): [number, number] =>
  [w * Math.sign(c) * Math.abs(c) ** (2 / n), d * Math.sign(s) * Math.abs(s) ** (2 / n)];

/* ———— the trunk ———— */

/** height, half the breadth, how deep the front and the back stand from the axis: a man's coat, a woman's dress */
const MAN: readonly (readonly number[])[] = [
  [0.80, 0.125, 0.07, 0.078], [0.845, 0.15, 0.084, 0.094], [0.935, 0.153, 0.088, 0.097], [1.0, 0.141, 0.082, 0.084], [1.08, 0.149, 0.087, 0.088],
  [1.17, 0.166, 0.094, 0.098], [1.27, 0.182, 0.101, 0.106], [1.33, 0.192, 0.099, 0.104], [1.37, 0.188, 0.09, 0.096], [1.4, 0.169, 0.079, 0.086],
  [1.425, 0.127, 0.066, 0.074], [1.45, 0.076, 0.054, 0.062], [1.465, 0.055, 0.047, 0.053]];
const WOMAN: readonly (readonly number[])[] = [
  [0.80, 0.1, 0.06, 0.066], [0.845, 0.146, 0.084, 0.096], [0.935, 0.156, 0.09, 0.104], [1.0, 0.128, 0.077, 0.082], [1.05, 0.12, 0.073, 0.076],
  [1.15, 0.136, 0.089, 0.082], [1.235, 0.152, 0.113, 0.09], [1.3, 0.161, 0.1, 0.092], [1.35, 0.166, 0.084, 0.086], [1.385, 0.152, 0.073, 0.077],
  [1.415, 0.11, 0.06, 0.068], [1.445, 0.064, 0.05, 0.057], [1.465, 0.05, 0.043, 0.049]];

/** Where the cloth lies on the trunk at a height, in the direction (c, s) about its axis, `off` metres out. */
export function trunkAt(y: number, c: number, s: number, off = 0, woman = false): [number, number] {
  const t = woman ? WOMAN : MAN, l = Math.hypot(c, s) || 1;
  return oval(c / l, s / l, read(t, y, 1) + off, read(t, y, s < 0 ? 2 : 3) + off, 2.25);
}
/** how deep the front stands at a height */
export const frontAt = (y: number, woman = false): number => read(woman ? WOMAN : MAN, y, 2);

/** The trunk in its cloth from y0 to y1: the chest, the shoulders sloping to the neck, drawn in at the waist; creases at the waist. */
export function trunk(y0: number, y1: number, seed: number, woman = false): THREE.BufferGeometry {
  const fold = (u: number, y: number): number => Math.sin(u * TAU * 7 + seed * 9 + y * 31) * bell(y, 1.03, 0.05) + 0.7 * Math.sin(u * TAU * 5 - y * 47 + seed * 5) * bell(y, 1.2, 0.09);
  return surface(26, y1 - y0 > 0.3 ? 20 : 8, (u, v) => {
    const y = y0 + (y1 - y0) * v, [c, s] = round(u), end = v === 0 || (v === 1 && y1 > 1.44) ? 0.001 : 1;
    const [x, z] = trunkAt(y, c, s, 0.0022 * fold(u, y), woman);
    return [x * end, y, z * end];
  }, (u, v) => {
    const y = y0 + (y1 - y0) * v, [c, s] = round(u);
    /* under the arms, at the small of the back, under the chin */
    return (1 - 0.34 * Math.abs(c) ** 3 * bell(y, 1.18, 0.16)) * (1 + 0.09 * fold(u, y)) * (1 - 0.3 * smooth(1.42, 1.46, y)) * (1 - 0.16 * (s > 0 ? s : 0) * bell(y, 1.02, 0.07));
  });
}

/** A band about the trunk at a height — a belt, a sash — h metres broad and t thick. */
export function band(y: number, h: number, t: number, seed: number, woman = false, soft = 0): THREE.BufferGeometry {
  return surface(32, 5, (u, v) => {
    const [c, s] = round(u), k = Math.sin(v * Math.PI), yy = y + (v - 0.5) * h, [x, z] = trunkAt(yy, c, s, -0.002 + t * k ** 0.4 + soft * 0.003 * Math.sin(v * 16 + u * 13 + seed), woman);
    return [x, yy, z];
  }, (u, v) => (0.72 + 0.28 * Math.sin(v * Math.PI)) * (1 + soft * 0.14 * Math.sin(v * 16 + u * 13 + seed)));
}

/** A strap on the trunk: high at `side` (±1) near the neck, low at the other hip, w broad. */
export function strapOn(side: number, w: number, yc = 1.18, tilt = 0.232): THREE.BufferGeometry {
  const mid = (u: number): THREE.Vector3 => {
    const a = u * TAU, y = yc + tilt * Math.cos(a), [x, z] = trunkAt(y, side * Math.cos(a), Math.sin(a) * 0.8, 0.009 + 0.024 * smooth(1.015, 0.96, y));
    return new THREE.Vector3(x, y, z);
  };
  return surface(64, 1, (u, v) => {
    const p = mid(u), t = mid(u + 0.004).sub(mid(u - 0.004)).normalize(), out = new THREE.Vector3(p.x, 0, p.z * 2.6).normalize();
    p.addScaledVector(new THREE.Vector3().crossVectors(t, out).normalize(), (v - 0.5) * w);
    return [p.x, p.y, p.z];
  });
}

/* ———— cloth below the waist ———— */

/** The skirt of a coat or a dress from `top` to `hem`: its folds deepen towards the hem. `span` is the part of the turn it covers, the
 *  gap in front (a tailcoat); 1 is a closed skirt. */
export function skirt(top: number, hem: number, rTop: number, rBot: number, depth: number, span: number, seed: number, folds: number): THREE.BufferGeometry {
  const a0 = -Math.PI / 2 + Math.PI * (1 - span), turn = TAU * span;
  const fold = (a: number, v: number): number => Math.sin(a * folds + seed * 6.3 + 0.5 * Math.sin(v * 3 + seed)) * 0.62 + Math.sin(a * (folds * 1.7 | 0) + seed * 11 + v * 1.4) * 0.38;
  return surface(span < 1 ? 40 : 52, 9, (u, v) => {
    const a = a0 + u * turn, k = 1 - v, r = rTop + (rBot - rTop) * k ** 0.85, f = fold(a, k) * k * (0.007 + 0.055 * Math.max(0, rBot - 0.13));
    /* a cut edge turns in a little */
    const edge = span < 1 ? 0.008 * (bell(u, 0, 0.03) + bell(u, 1, 0.03)) * k : 0;
    const [x, z] = oval(Math.cos(a), Math.sin(a), r + f - edge, (r + f) * (0.6 + (depth - 0.6) * k ** 0.6) - edge, 2.12);
    return [x, top + (hem - top) * k + 0.004 * k * Math.sin(a * 3 + seed), z + 0.005];
  }, (u, v) => { const k = 1 - v; return (1 + 0.34 * fold(a0 + u * turn, k) * k ** 0.6) * (0.82 + 0.18 * smooth(0, 0.16, k)); }, { open: span < 1 });
}

/* ———— limbs: the rest pose hangs them straight down, so their rings lie level ———— */

/** the share of a limb's rings that round off an end */
const CAP = 0.29;
/** A limb down the line a → b: rows [part of the way, half breadth, half depth, forward shift]; round caps where `cap` asks. */
export function limbOf(a: P3, b: P3, rows: readonly (readonly number[])[], o: { cap0?: boolean; cap1?: boolean; crease?: (v: number) => number; seed?: number; inner?: number; seg?: number; rings?: number } = {}): THREE.BufferGeometry {
  const len = a[1] - b[1], r0 = rows[0]![1]!, r1 = rows.at(-1)![1]!, rings = o.rings ?? (o.cap0 || o.cap1 ? 14 : 11), seed = o.seed ?? 0;
  const from = o.cap0 ? -r0 / len : 0, to = 1 + (o.cap1 ? r1 / len : 0);
  const crease = (u: number, v: number): number => (o.crease ? o.crease(v) * Math.sin(v * 46 + 1.7 * Math.sin(u * TAU + seed) + seed * 7) : 0);
  /* the rings crowd in the caps, or a cap would be a cone */
  const at = (v: number): number => o.cap0 && v < CAP ? from * Math.cos((v / CAP) * Math.PI / 2) : o.cap1 && v > 1 - CAP ? 1 + (to - 1) * Math.sin(((v - 1 + CAP) / CAP) * Math.PI / 2)
    : (v - (o.cap0 ? CAP : 0)) / ((o.cap1 ? 1 - CAP : 1) - (o.cap0 ? CAP : 0));
  return surface(o.seg ?? 12, rings, (u, v) => {
    const t = at(v), k = clamp01(t), [c, s] = round(u);
    const q = t < 0 ? Math.sqrt(Math.max(0, 1 - (t / from) ** 2)) : t > 1 ? Math.sqrt(Math.max(0, 1 - ((t - 1) / (to - 1)) ** 2)) : 1, e = 0.0034 * crease(u, k);
    return [a[0] + (b[0] - a[0]) * t + c * (read(rows, k, 1) * q + e * q), a[1] - len * t, a[2] + (b[2] - a[2]) * t + read(rows, k, 3) + s * (read(rows, k, 2) * q + e * q)];
  }, (u, v) => {
    const k = clamp01(at(v)), [c] = round(u);
    return (1 + 0.16 * crease(u, k)) * (1 - 0.26 * Math.max(0, -c * (o.inner ?? 0)));
  });
}

/** A hand at the wrist `w`, hanging, its palm to the thigh and the thumb in front; `curl` 0 open … 1 closed on a shaft. */
export function hand(w: P3, side: number, curl: number): THREE.BufferGeometry[] {
  const inn = -side, out: THREE.BufferGeometry[] = [];
  out.push(surface(10, 6, (u, v) => {
    const [c, s] = round(u), k = Math.sin(Math.min(1, v * 1.02) * Math.PI * 0.5) ** 0.7, wd = 0.021 + 0.018 * smooth(0, 0.55, v) - 0.006 * smooth(0.8, 1, v), th = 0.0165 - 0.004 * v, e = v === 1 ? 0.2 : 1;
    return [w[0] + c * th * e + inn * 0.004 * v, w[1] + 0.012 - 0.1 * v * (0.9 + 0.1 * k), w[2] - 0.002 + s * wd * e];
  }, (_u, v) => 1 - 0.08 * v));
  /* a finger: three bones, each bent further than the last towards the palm */
  const finger = (at: P3, len: number, r: number, dir: P3, bend: number): void => {
    const pts = [new THREE.Vector3(...at)], d = new THREE.Vector3(...dir).normalize(), axis = new THREE.Vector3(0, 0, inn);
    for (const part of [0.45, 0.32, 0.23]) { d.applyAxisAngle(axis, bend); pts.push(pts.at(-1)!.clone().addScaledVector(d, len * part)); }
    const line = new THREE.CatmullRomCurve3(pts);
    out.push(surface(6, 6, (u, v) => {
      const p = line.getPoint(v), t = line.getTangent(v), a = new THREE.Vector3(0, 0, 1).cross(t).normalize(), b = t.clone().cross(a), [c, s] = round(u), q = r * (1 - 0.22 * v) * (v === 1 ? 0.25 : v > 0.8 ? 0.85 : 1);
      p.addScaledVector(a, c * q).addScaledVector(b, s * q);
      return [p.x, p.y, p.z];
    }, (_u, v) => 0.97 - 0.1 * bell(v, 0.05, 0.12)));
  };
  const y = w[1] - 0.083;
  [[-0.0275, 0.071, 0.0088], [-0.0095, 0.079, 0.0092], [0.0085, 0.073, 0.0088], [0.025, 0.058, 0.0078]].forEach(([z, len, r], i) =>
    finger([w[0] + inn * 0.004, y + (i === 3 ? 0.006 : i === 0 ? 0.003 : 0), w[2] - 0.002 + z!], len!, r!, [0, -1, z! * 1.6], 0.13 + 0.04 * i + 1.05 * curl));
  finger([w[0] + inn * 0.004, w[1] - 0.025, w[2] - 0.021], 0.062, 0.0105, [inn * (0.18 + 0.5 * curl), -0.8, -0.62 + 0.45 * curl], 0.08 + 0.45 * curl);
  return out;
}

/** A shoe or the foot of a boot: heel, waist, ball and toe over a flat sole; `x` its middle. */
export function shoe(x: number, side: number): THREE.BufferGeometry {
  /* along the foot: z, half breadth, the sole's height, the top's height, the shift outward */
  const rows = [[-0.166, 0.004, 0.01, 0.016, 0.004], [-0.158, 0.02, 0.004, 0.028, 0.004], [-0.135, 0.034, 0.001, 0.038, 0.004], [-0.1, 0.043, 0, 0.047, 0.004], [-0.06, 0.041, 0, 0.063, 0.003],
    [-0.02, 0.035, 0.001, 0.088, 0.001], [0.02, 0.034, 0, 0.1, 0], [0.05, 0.031, 0, 0.09, 0], [0.066, 0.02, 0.002, 0.066, 0], [0.071, 0.004, 0.012, 0.04, 0]];
  return surface(14, 16, (u, v) => {
    const z = -0.166 + 0.237 * (0.5 - 0.5 * Math.cos(v * Math.PI)), [c, s] = round(u), lo = read(rows, z, 2), hi = read(rows, z, 3), [a, b] = oval(c, s, read(rows, z, 1), (hi - lo) / 2, s < 0 ? 3.6 : 2.1);
    return [x + side * read(rows, z, 4) + a, (lo + hi) / 2 + b, z];
  }, (u) => (Math.sin(u * TAU) < -0.75 ? 0.55 : 1));
}

/* ———— the head ———— */

/** height from the middle of the head, half breadth, the front, the back */
const SKULL: readonly (readonly number[])[] = [
  [-0.114, 0.012, -0.066, -0.03], [-0.108, 0.026, -0.08, -0.006], [-0.095, 0.04, -0.088, 0.018], [-0.075, 0.052, -0.089, 0.04], [-0.05, 0.06, -0.0885, 0.058], [-0.025, 0.066, -0.0885, 0.07],
  [0, 0.071, -0.088, 0.083], [0.03, 0.0755, -0.092, 0.093], [0.06, 0.074, -0.086, 0.094], [0.085, 0.063, -0.068, 0.082], [0.103, 0.041, -0.041, 0.055], [0.112, 0.016, -0.014, 0.024], [0.114, 0.002, 0.002, 0.008]];
export interface Face { jaw: number; nose: number; brow: number; long: number;
  /** 0..1: the folds and the bags of years; the fullness of cheeks and chin */
  old?: number; full?: number }
/** one face among many, by a figure's seed: millimetres, no one's likeness */
export const faceOf = (seed: number, old = 0, full = 0): Face => ({ jaw: 0.92 + 0.16 * own(seed + 1.1), nose: 0.76 + 0.58 * own(seed + 2.3), brow: 0.6 + 0.9 * own(seed + 3.7), long: 0.955 + 0.09 * own(seed + 5.9), old, full });

/** a point of the head (or `off` metres over it) at a height and a direction about it */
function headAt(y: number, c: number, s: number, face: Face, off = 0): P3 {
  const w = (read(SKULL, y, 1) * (y < 0 ? 1 + (face.jaw - 1) * smooth(0, -0.07, y) : 1)) + 0.0065 * (face.full ?? 0) * bell(y, -0.058, 0.032) + off, f = read(SKULL, y, 2) - off, b = read(SKULL, y, 3) + off, mid = (f + b) / 2;
  let [x, z] = oval(c, s, w, (b - f) / 2, s < 0 ? 2.25 : 2.05);
  z += mid;
  if (s < 0) {
    const ax = Math.abs(x);
    /* the brow, the sockets under it, the cheekbones, the nose, the lips, the chin */
    z -= 0.0035 * face.brow * bell(y, 0.022, 0.009) * bell(ax, 0.028, 0.024) + 0.003 * bell(y, -0.028, 0.016) * bell(ax, 0.043, 0.016);
    z += 0.0085 * bell(y, 0.004, 0.0105) * bell(ax, 0.031, 0.0135);
    const down = clamp01((0.016 - y) / 0.046), ridge = (0.004 + 0.0185 * down ** 1.25) * face.nose * smooth(0.026, 0.008, y) * smooth(-0.0375, -0.031, y);
    z -= ridge * bell(ax, 0, 0.0082 + 0.0052 * down);
    z -= (0.0034 * bell(y, -0.0535, 0.0042) + 0.003 * bell(y, -0.0635, 0.0046)) * bell(ax, 0, 0.02) - 0.0026 * bell(y, -0.0585, 0.0024) * bell(ax, 0, 0.023);
    z -= 0.0045 * bell(y, -0.092, 0.012) * bell(ax, 0, 0.017);
    z += 0.003 * bell(y, -0.076, 0.006) * bell(ax, 0, 0.02);
    z -= 0.007 * (face.full ?? 0) * bell(y, -0.104, 0.012) * bell(ax, 0, 0.04) + 0.003 * (face.full ?? 0) * bell(y, -0.045, 0.02) * bell(ax, 0.036, 0.014);
  }
  return [x, y * face.long, z];
}
/** the rings of a head: close together at the eyes, the nose and the mouth */
const headY = (v: number): number => -0.114 + 0.228 * (0.5 - 0.5 * Math.cos(v * Math.PI) + 0.045 * Math.sin(v * TAU));

/** The head about its own middle: the skin with the redness of cheeks and lips, the brows in the hair's colour (`skin`, `hair`: linear). */
export function head(face: Face, skin: THREE.Color, hair: THREE.Color): THREE.BufferGeometry {
  /* the front has twice the columns of the back */
  const turn = (u: number): number => { const a = u * 2; return a < 1 ? 0.5 + a * 0.5 + 0.052 * Math.sin(a * TAU) : (a - 1) * 0.5; };
  return surface(38, 32, (u, v) => { const [c, s] = round(turn(u)); return headAt(headY(v), c, s, face); }, (u, v) => {
    const y = headY(v), [c, s] = round(turn(u)), [x] = headAt(y, c, s, face), ax = Math.abs(x), front = s < 0 ? 1 : 0;
    const r = new THREE.Color().copy(skin), mul = (m: P3, k: number): void => { r.r *= 1 + (m[0] - 1) * k; r.g *= 1 + (m[1] - 1) * k; r.b *= 1 + (m[2] - 1) * k; };
    mul([1.03, 0.82, 0.78], front * 0.8 * bell(y, -0.03, 0.02) * bell(ax, 0.046, 0.02));
    mul([1.02, 0.84, 0.8], front * 0.8 * bell(y, -0.03, 0.008) * bell(ax, 0, 0.013));
    mul([0.9, 0.62, 0.6], front * 0.85 * smooth(0.0225, 0.012, ax) * Math.max(bell(y, -0.0538, 0.0032), bell(y, -0.0628, 0.0036)));
    mul([0.5, 0.34, 0.33], front * smooth(0.0245, 0.019, ax) * bell(y, -0.0585, 0.0022));
    mul([0.62, 0.52, 0.5], front * bell(y, 0.004, 0.0105) * bell(ax, 0.031, 0.0145));
    mul([0.7, 0.62, 0.6], front * bell(y, -0.039, 0.0035) * bell(ax, 0.004, 0.012));
    mul([0.72, 0.64, 0.62], smooth(-0.085, -0.108, y));
    if (face.old) {
      /* from the wings of the nose to the corners of the mouth; under the eyes; a paler skin */
      mul([0.74, 0.62, 0.58], front * 0.75 * face.old * bell(ax, 0.017 + Math.max(0, -0.034 - y) * 0.42, 0.004) * smooth(-0.03, -0.038, y) * smooth(-0.074, -0.062, y));
      mul([0.78, 0.66, 0.66], front * 0.6 * face.old * bell(y, -0.0125, 0.004) * bell(ax, 0.031, 0.013));
      mul([0.98, 1.05, 1.08], 0.5 * face.old);
    }
    const b = front * 0.85 * bell(y, 0.0205 + 0.004 * bell(ax, 0.034, 0.012), 0.0036) * smooth(0.012, 0.018, ax) * smooth(0.053, 0.043, ax);
    r.lerp(hair, b);
    return [r.r, r.g, r.b];
  });
}

/** The eyes in their sockets: [the white, the iris], for each side. */
export function eyes(face: Face): { white: THREE.BufferGeometry[]; iris: THREE.BufferGeometry[] } {
  const white: THREE.BufferGeometry[] = [], iris: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    /* an almond between the lids, not a ball */
    const at = new THREE.Vector3(side * 0.031, 0.003 * face.long, -0.0755);
    white.push(new THREE.SphereGeometry(0.0098, 10, 6).scale(1.1, 0.52, 0.72).translate(at.x, at.y, at.z));
    iris.push(new THREE.SphereGeometry(0.0049, 8, 5).scale(1, 0.98, 0.5).translate(at.x - side * 0.0006, at.y + 0.0004, at.z - 0.0058));
  }
  return { white, iris };
}

export function ear(side: number, face: Face): THREE.BufferGeometry {
  return surface(8, 6, (u, v) => {
    const a = v * Math.PI, [c, s] = round(u), r = Math.sin(a), y = Math.cos(a);
    return [side * (0.0715 + 0.011 * Math.abs(c) * r * (0.65 + 0.35 * y) + 0.006 * smooth(-0.4, 1, y) + 0.05 * Math.max(0, 0.0155 * s * r)), (-0.006 + 0.0275 * y) * face.long, 0.012 + 0.0155 * s * r * (0.8 + 0.25 * y) + 0.003 * y];
  }, (u, v) => 0.86 + 0.14 * Math.abs(Math.cos(u * TAU + v * 5)));
}

export type HairCut = 'short' | 'long' | 'bun' | 'wig';
/** The hair over the skull: thick on the crown, thinning to nothing at its line — the brow, the temples, before the ears, the nape.
 *  `burn` (0..1): the whiskers before the ears, down to the jaw; `bald`: how far the line has gone back from the brow. */
export function hairOf(cut: HairCut, face: Face, seed: number, o: { burn?: number; bald?: number } = {}): THREE.BufferGeometry[] {
  const thick = cut === 'wig' ? 0.017 : cut === 'short' ? 0.0105 : 0.013, nape = cut === 'long' ? -0.105 : -0.062;
  /* the line of the hair by the direction about the head: high over the brow, down past the ears, low at the nape */
  const line = (c: number, s: number): number => {
    const front = smooth(0.1, -0.62, s), back = smooth(-0.05, 0.35, s), whisker = o.burn ?? 0, burn = cut === 'short' ? (0.03 + 0.042 * whisker) * bell(s, -0.12 - 0.1 * whisker, 0.13 + 0.05 * whisker) * smooth(0.6, 0.9, Math.abs(c)) : 0;
    return 0.012 + (0.05 + 0.012 * bell(Math.abs(c), 0.62, 0.2) - 0.004 * Math.sin(c * 9 + seed)) * front + (nape - 0.012) * back - burn
      + (o.bald ?? 0) * (0.02 + 0.026 * bell(Math.abs(c), 0.5, 0.3)) * front;
  };
  const strand = (a: number, y: number): number => Math.sin(a * 23 + seed * 5 + 2 * Math.sin(y * 40 + a * 3)) * 0.6 + Math.sin(a * 41 - y * 30 + seed) * 0.4;
  const out = [surface(34, 14, (u, v) => {
    const [c, s] = round(u), low = line(c, s), y = low + (0.114 - low) * (1 - (1 - v) ** 1.6), k = smooth(low - 0.001, low + 0.03, y);
    const p = headAt(y, c, s, face, -0.0015 + thick * k * (1 + 0.14 * strand(u * TAU, y)) * (0.8 + 0.2 * Math.max(0, y / 0.1)));
    return [p[0], p[1] + 0.7 * thick * smooth(0.06, 0.112, y), p[2]];
  }, (u, v) => (0.86 + 0.24 * strand(u * TAU, v * 0.1)) * (0.8 + 0.2 * v))];
  if (cut === 'bun') out.push(new THREE.SphereGeometry(0.042, 14, 10).scale(1.1, 0.9, 0.85).translate(0, 0.012, 0.118));
  return out;
}

/** A beard along the jaw, `len` metres below the chin, and the moustache that joins it; or the moustache alone. */
export function beardOf(face: Face, len: number, seed: number): THREE.BufferGeometry[] {
  const strand = (a: number, y: number): number => Math.sin(a * 27 + seed * 3 + y * 60) * 0.5 + Math.sin(a * 15 - y * 90) * 0.5, out = [moustacheOf(face, 1, seed)];
  if (len > 0) out.push(surface(34, 14, (u, v) => {
    /* round the front half of the jaw, ear to ear */
    const a = Math.PI * (1.02 + 0.96 * u), c = Math.cos(a), s = Math.sin(a), mid = Math.abs(c), top = -0.07 + 0.072 * smooth(0.5, 0.97, mid) + 0.012 * bell(mid, 0.45, 0.16);
    const y = top + (-0.1125 - top) * Math.min(1, v * 1.25), k = Math.sin(Math.min(1, v * 1.6) * Math.PI / 2) * smooth(1.02, 0.86, mid), p = headAt(y, c, s, face, -0.001 + 0.0155 * k * (1 + 0.16 * strand(a, v)));
    const drop = smooth(0.55, 1, v) * len * (1 - 0.75 * mid ** 1.5);
    return [p[0] * (1 - 0.35 * smooth(0.75, 1, v)), p[1] - drop, p[2] + 0.02 * smooth(0.8, 1, v)];
  }, (u, v) => 0.85 + 0.2 * strand(u * 3, v), { open: true }));
  return out;
}
export function moustacheOf(face: Face, k: number, seed: number): THREE.BufferGeometry {
  return surface(20, 6, (u, v) => {
    const x = (u * 2 - 1) * 0.034 * k, y = -0.0455 - 0.012 * (Math.abs(u * 2 - 1)) ** 1.6 + (v - 0.5) * 0.013 * (1 - 0.75 * (u * 2 - 1) ** 2), q = x / (0.0605 * face.jaw), c = q, s = -Math.sqrt(Math.max(0.04, 1 - q * q));
    const p = headAt(y, c, s, face, 0.006 * Math.sin(v * Math.PI));
    return p;
  }, (u, v) => 0.9 + 0.16 * Math.sin(u * 50 + v * 3 + seed), { open: true });
}

/* ———— the heavy things of a soldier ———— */

/** A soft box w × h × d about the origin: a knapsack, a pouch; `fur` roughens it. */
export function softBox(w: number, h: number, d: number, fur = 0, seed = 0): THREE.BufferGeometry {
  return surface(fur ? 28 : 16, fur ? 14 : 8, (u, v) => {
    const [c, s] = round(u), y = Math.sin((v - 0.5) * Math.PI), q = Math.max(0.001, (1 - Math.abs(y) ** 7) ** (1 / 7)), [x, z] = oval(c, s, w / 2, d / 2, 6), n = fur * Math.sin(u * 190 + v * 57 + seed) * Math.sin(v * 83 - u * 40);
    return [x * q * (1 + n), (Math.sign(y) * Math.abs(y) ** 0.75 * h) / 2, z * q * (1 + 2 * n)];
  }, (u, v) => (fur ? 1 + 6 * fur * Math.sin(u * 230 + v * 91 + seed) * Math.sin(v * 120 - u * 60) : 1) * (0.86 + 0.14 * Math.sin(v * Math.PI)));
}

/** A tall fur cap about the head's middle: narrow at the brow, full above, its crown round; `h` metres tall. */
export function furCap(h: number, r0: number, r1: number, seed: number): THREE.BufferGeometry {
  /* tufts at random, each vertex its own */
  const tuft = (u: number, v: number): number => 2 * own(Math.round((u % 1) * 36) * 7.31 + Math.round(v * 20) * 13.17 + seed) - 1;
  return surface(36, 20, (u, v) => {
    const [c, s] = round(u), k = Math.min(1, v / 0.74), r = v < 0.74 ? r0 + (r1 - r0) * smooth(0, 1, k) : r1 * Math.cos(((v - 0.74) / 0.26) * Math.PI / 2), y = v < 0.74 ? k * h * 0.76 : h * 0.76 + h * 0.24 * Math.sin(((v - 0.74) / 0.26) * Math.PI / 2);
    const q = Math.max(0.0005, r + 0.0045 * tuft(u, v) * Math.min(1, r / 0.05));
    return [c * q * 0.94, y - 0.004 * own(u * 91 + v * 17), s * q * 1.05 - 0.035 * (y / h) ** 1.5];
  }, (u, v) => 1.05 + 0.6 * tuft(u, v));
}

/** The cocked hat with two brims turned up, its points along x (`turn` 0) — worn across — or fore and aft. */
export function bicorne(turn: number): THREE.BufferGeometry[] {
  const half = 0.235, out: THREE.BufferGeometry[] = [];
  /* the crown the brims hide, and the brims: two leaves that meet at the points, the hinder one taller */
  out.push(surface(20, 8, (u, v) => { const [c, s] = round(u), a = v * Math.PI / 2; return [c * 0.094 * Math.cos(a), 0.02 + 0.1 * Math.sin(a), s * 0.108 * Math.cos(a)]; }));
  for (const side of [-1, 1]) out.push(surface(30, 8, (u, v) => {
    const x = (u * 2 - 1) * half, k = Math.max(0, 1 - (x / half) ** 2), h = (side > 0 ? 0.172 : 0.142) * k ** 0.62 + 0.012, low = 0.012 - 0.022 * (1 - k) ** 1.4;
    return [x, low + h * v, side * (0.112 * k ** 0.62 * (1 - 0.34 * v * v) + 0.0025) + 0.002];
  }, (u, v) => (0.8 + 0.5 * bell(v, 1, 0.08)) * (1 + 0.1 * Math.sin(u * 17)), { open: true }));
  return out.map((g) => g.rotateY(turn));
}

/* ———— cloth over the head, the shoulders and the whole figure ———— */

/** A cloth over the head about its middle — a kerchief, a bonnet, a hood: it frames the face, passes the ears and falls to the nape. */
export function veilOf(face: Face, thick: number, brow: number, cheek: number, nape: number, seed: number): THREE.BufferGeometry {
  return surface(34, 16, (u, v) => {
    const [c, s] = round(u), front = smooth(0.05, -0.6, s), back = smooth(-0.3, 0.5, s), low = cheek + (brow - cheek) * front + (nape - cheek) * back, y = low + (0.114 - low) * (1 - (1 - v) ** 1.5);
    const k = smooth(low - 0.004, low + 0.02, y), p = headAt(Math.max(y, -0.05), c, s, face, 0.004 + thick * k + 0.002 * Math.sin(u * 44 + v * 9 + seed) * (1 - v));
    /* below the jaw it hangs from the ears to the neck */
    return [p[0], y, p[2]];
  }, (u, v) => (0.88 + 0.1 * Math.sin(u * 44 + v * 9 + seed)) * (0.8 + 0.2 * smooth(0, 0.3, v)));
}

/** A cloth on the shoulders, its lower edge at `low(a)` metres, open between the angles about the front: a shawl, a cloak. */
export function mantle(low: (a: number) => number, a0: number, a1: number, out: number, seed: number): THREE.BufferGeometry {
  return surface(36, 16, (u, v) => {
    const a = a0 + (a1 - a0) * u, c = Math.cos(a), s = Math.sin(a), y1 = low(a), y = 1.452 + (y1 - 1.452) * v, d = 1.452 - y, fold = Math.sin(a * 9 + seed * 5 + 0.6 * Math.sin(v * 4)) * smooth(0.05, 0.7, d);
    /* from the neck over the arms, then straight down and a little outward */
    const w = 0.068 + 0.212 * smooth(-0.02, 0.115, d) + out * d, dep = 0.058 + 0.075 * smooth(-0.02, 0.15, d) + out * 0.9 * d, [x, z] = oval(c, s, w + 0.014 * fold, dep + 0.014 * fold, 2.1);
    return [x, y, z + 0.008];
  }, (u, v) => (1 + 0.24 * Math.sin((a0 + (a1 - a0) * u) * 9 + seed * 5 + 0.6 * Math.sin(v * 4)) * smooth(0.05, 0.5, v)) * (0.9 + 0.1 * v), { open: true });
}

/** The toga: wound from the left shoulder under the right arm and down to the shins, its folds running aslant. */
export function toga(seed: number): THREE.BufferGeometry {
  const fold = (a: number, y: number): number => Math.sin(a * 6 + y * 17 + seed) * 0.6 + Math.sin(a * 11 + y * 29 + seed * 2) * 0.4;
  return surface(44, 22, (u, v) => {
    const a = u * TAU, c = Math.cos(a), s = Math.sin(a), left = 0.5 - 0.5 * c, top = 1.07 + 0.375 * smooth(0.35, 0.95, left), y = top + (0.24 - top) * v, k = smooth(1.2, 0.5, y);
    const [w, d] = y > 0.95 ? [read(MAN, y, 1), read(MAN, y, s < 0 ? 2 : 3)] : [0.152 + 0.1 * (0.95 - y), 0.095 + 0.12 * (0.95 - y)], [x, z] = oval(c, s, w + 0.026 + 0.05 * left * smooth(1.45, 1.2, y) * smooth(0.4, 1.0, y) + 0.012 * fold(a, y) * (0.5 + k), d + 0.024 + 0.012 * fold(a, y) * (0.5 + k), 2.15);
    return [x, y, z];
  }, (u, v) => 0.92 + 0.26 * fold(u * TAU, 1.3 - v) * (0.5 + 0.5 * v));
}

/** A panel hanging before the figure from `y0` to `y1`, `w` broad — an apron, a stole — `z(y)` its distance in front. */
export function panel(w: number, y0: number, y1: number, z: (y: number) => number, seed: number, bend = 0.5): THREE.BufferGeometry {
  return surface(10, 14, (u, v) => {
    const y = y0 + (y1 - y0) * v, x = (u - 0.5) * w * (1 + 0.12 * v), k = (x / 0.2) ** 2;
    return [x, y, -(z(y) * Math.max(0.2, 1 - k) ** bend + 0.004 * Math.sin(u * 14 + seed + v * 2) * v)];
  }, (u, v) => 1 + 0.12 * Math.sin(u * 14 + seed + v * 2) * v, { open: true });
}

/** A band about the neck, h high, leaning out a little at the foot: a collar, a neckcloth. */
export function neckband(y: number, h: number, r: number, t = 0.006): THREE.BufferGeometry {
  return surface(22, 5, (u, v) => {
    const [c, s] = round(u), k = r + 0.006 * (1 - v) + t * Math.sin(v * Math.PI) ** 0.5;
    return [c * k, y + h * v + 0.006 * s * v, s * k * 0.95 + 0.004];
  }, (_u, v) => 0.8 + 0.2 * Math.sin(v * Math.PI));
}

/** A soft cap with a peak: the band about the brow, the crown fuller than the band, `h` high; `out` how far the crown overhangs. */
export function peaked(h: number, out: number, seed: number, peak = true): THREE.BufferGeometry[] {
  const crown = surface(30, 12, (u, v) => {
    const [c, s] = round(u), k = Math.min(1, v / 0.3), t = clamp01((v - 0.3) / 0.7), r = v <= 0.3 ? 1 : (1 + (out / 0.09) * Math.sin(Math.min(1, t * 2.2) * Math.PI / 2)) * Math.cos(Math.max(0, t - 0.3) / 0.7 * Math.PI / 2);
    const y = 0.046 + (v <= 0.3 ? 0.028 * k : 0.028 + h * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2)) + 0.003 * Math.sin(u * 25 + seed) * t * (1 - t) * 4;
    return [c * 0.092 * Math.max(0.002, r), y - 0.012 * s * -1 * t, 0.002 + s * 0.108 * Math.max(0.002, r)];
  }, (_u, v) => (v < 0.3 ? 0.78 : 1) * (0.88 + 0.12 * Math.min(1, v * 2)));
  if (!peak) return [crown];
  /* the peak: a leaf bent about the brow */
  return [crown, surface(16, 4, (u, v) => { const a = -Math.PI / 2 + (u - 0.5) * 2.1, c = Math.cos(a), s = Math.sin(a), q = 1 + 0.42 * v * Math.cos((u - 0.5) * Math.PI) ** 0.6; return [c * 0.093 * q, 0.05 - 0.02 * v, 0.002 + s * 0.109 * q]; }, () => 0.7, { open: true })];
}

/** The stiff top of a tall boot: high before the knee, cut low behind it so that the leg can bend. */
export function bootTop(x: number, z: number, knee: number, bent = false): THREE.BufferGeometry {
  return surface(20, 7, (u, v) => {
    const [c, s] = round(u), top = bent ? knee - 0.022 - 0.05 * s : knee + 0.02 - 0.062 * s, low = knee - 0.085, y = low + (top - low) * v, k = 0.0595 + 0.013 * smooth(0, 0.6, v);
    return [x + c * k, y, z + s * k * 1.05 + 0.006 * (1 - v)];
  }, (_u, v) => 0.9 + 0.25 * v);
}
