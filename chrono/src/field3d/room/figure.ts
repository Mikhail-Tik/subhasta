/* field3d/room/figure.ts — the body and the cloth of the people of the 1:1 scenes: the forms people.ts dresses and poses. Every form
   is a surface drawn by a function of two parameters, in metres of a figure 1.7 m tall, feet at y = 0, facing −z; each carries a
   `tint` (three factors a vertex) for what lies in a fold, under an arm or behind a hem, so that the form reads in flat light too.
   The faces are anyone's: the seed shifts a nose, a jaw, a brow by a few millimetres. They are nobody's likeness. */
import * as THREE from 'three';
import { BROW, HAIR_CAP, RIBBON } from './cloth';

type P3 = [number, number, number];
const TAU = Math.PI * 2;
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number): number => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/* past four widths a bell is nothing (under a millionth): most points of a head are past most of its bells */
const bell = (x: number, at: number, w: number): number => { const d = (x - at) / w, q = d * d; return q > 14 ? 0 : Math.exp(-q); };
/** two bells at once, over the height and across */
const both = (x: number, at: number, w: number, y: number, to: number, v: number): number => { const d = (x - at) / w, e = (y - to) / v, q = d * d + e * e; return q > 14 ? 0 : Math.exp(-q); };
const own = (n: number): number => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
/** a table of rows [y, …values] read between its rows, eased so that no ring shows */
export function read(rows: readonly (readonly number[])[], y: number, k: number): number {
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
  const was = detail; detail = was * share;
  try { return make(); } finally { detail = was; }
}
/** the share of the full detail that forms are made at now (1 near by, less far off and for the shadows) */
export const detailNow = (): number => detail;
export function surface(nu0: number, nv0: number, f: (u: number, v: number) => P3, tint: (u: number, v: number) => number | P3 = () => 1,
  o: { open?: boolean; keep?: (u: number, v: number) => boolean; least?: number; around?: number; thin?: (u: number, v: number) => number } = {}): THREE.BufferGeometry {
  const nu = Math.min(nu0, Math.max(o.around ?? 6, Math.round(nu0 * detail))), nv = Math.min(nv0, Math.max(o.least ?? 3, Math.round(nv0 * detail)));
  const cols = o.open ? nu + 1 : nu, n = cols * (nv + 1), pos = new Float32Array(3 * n), col = new Float32Array(3 * n), nm = new Float32Array(3 * n), idx = new (n > 65535 ? Uint32Array : Uint16Array)(6 * nu * nv);
  for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i < cols; i++, k += 3) {
    const u = i / nu, v = j / nv, t = tint(u, v), p = f(u, v);
    pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2];
    if (typeof t === 'number') col[k] = col[k + 1] = col[k + 2] = t; else { col[k] = t[0]; col[k + 1] = t[1]; col[k + 2] = t[2]; }
  }
  let e = 0;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    if (o.keep && !o.keep((i + 0.5) / nu, (j + 0.5) / nv)) continue;
    const a = j * cols + i, b = j * cols + ((i + 1) % cols), c = a + cols, d = b + cols;
    idx[e] = a; idx[e + 1] = idx[e + 4] = c; idx[e + 2] = idx[e + 3] = b; idx[e + 5] = d; e += 6;
  }
  const index = e < idx.length ? idx.slice(0, e) : idx;
  /* the normals, each the sum of its triangles by their area */
  for (let i = 0; i < e; i += 3) {
    const a = 3 * index[i]!, b = 3 * index[i + 1]!, c = 3 * index[i + 2]!;
    const x1 = pos[c]! - pos[b]!, y1 = pos[c + 1]! - pos[b + 1]!, z1 = pos[c + 2]! - pos[b + 2]!, x2 = pos[a]! - pos[b]!, y2 = pos[a + 1]! - pos[b + 1]!, z2 = pos[a + 2]! - pos[b + 2]!;
    const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2;
    nm[a]! += x; nm[a + 1]! += y; nm[a + 2]! += z; nm[b]! += x; nm[b + 1]! += y; nm[b + 2]! += z; nm[c]! += x; nm[c + 1]! += y; nm[c + 2]! += z;
  }
  for (let k = 0; k < nm.length; k += 3) { const l = Math.sqrt(nm[k]! * nm[k]! + nm[k + 1]! * nm[k + 1]! + nm[k + 2]! * nm[k + 2]!) || 1; nm[k]! /= l; nm[k + 1]! /= l; nm[k + 2]! /= l; }
  outward(pos, nm, index, cols, nv);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nm, 3));
  g.setAttribute('tint', new THREE.BufferAttribute(col, 3));
  /* L-62: how thin the hair grows at each point, 0 … 1 (none): near by the sheet ends there in strands (cloth.ts) */
  if (o.thin && detail >= 1) { const thin = new Float32Array(n); for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i < cols; i++) thin[k++] = Math.max(0, o.thin(i / nu, j / nv)); g.setAttribute('thin', new THREE.BufferAttribute(thin, 1)); }
  g.setIndex(new THREE.BufferAttribute(index, 1));
  return g;
}
/** A form drawn from its top down winds the other way: turned, so that every normal looks out of it (a shadow is asked for a little way
 *  along the normal, and one that looked in would shade its own cloth). */
function outward(pos: Float32Array, nm: Float32Array, idx: Uint16Array | Uint32Array, cols: number, nv: number): void {
  let out = 0;
  for (let j = 0; j <= nv; j++) {
    let x = 0, y = 0, z = 0;
    const from = 3 * j * cols, to = from + 3 * cols;
    for (let k = from; k < to; k += 3) { x += pos[k]!; y += pos[k + 1]!; z += pos[k + 2]!; }
    x /= cols; y /= cols; z /= cols;
    for (let k = from; k < to; k += 3) out += (pos[k]! - x) * nm[k]! + (pos[k + 1]! - y) * nm[k + 1]! + (pos[k + 2]! - z) * nm[k + 2]!;
  }
  if (out >= 0) return;
  for (let i = 0; i < idx.length; i += 3) { const b = idx[i + 1]!; idx[i + 1] = idx[i + 2]!; idx[i + 2] = b; }
  for (let k = 0; k < nm.length; k++) nm[k] = -nm[k]!;
}
/** the angle of u about the body: 0 at the figure's right (+x), a quarter turn on at the back (+z), so −z is the front */
const round = (u: number): [number, number] => [Math.cos(u * TAU), Math.sin(u * TAU)];
/** a point of a squarish oval: n = 2 an ellipse, more a box with round corners */
const oval = (c: number, s: number, w: number, d: number, n: number): [number, number] =>
  [w * Math.sign(c) * Math.abs(c) ** (2 / n), d * Math.sign(s) * Math.abs(s) ** (2 / n)];

/* ———— the trunk ———— */

/** height, half the breadth, how deep the front and the back stand from the axis: a man's coat, a woman's dress */
export const MAN: readonly (readonly number[])[] = [
  [0.80, 0.125, 0.07, 0.078], [0.845, 0.15, 0.084, 0.094], [0.935, 0.153, 0.088, 0.097], [1.0, 0.141, 0.082, 0.084], [1.08, 0.149, 0.087, 0.088],
  [1.17, 0.166, 0.094, 0.098], [1.27, 0.182, 0.101, 0.106], [1.33, 0.192, 0.099, 0.104], [1.37, 0.189, 0.09, 0.096], [1.4, 0.172, 0.079, 0.087],
  [1.425, 0.134, 0.066, 0.076], [1.45, 0.076, 0.054, 0.062], [1.465, 0.055, 0.047, 0.053]];
export const WOMAN: readonly (readonly number[])[] = [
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
export function trunk(y0: number, y1: number, seed: number, woman = false, pad = 0): THREE.BufferGeometry {
  const fold = (u: number, y: number): number => Math.sin(u * TAU * 7 + seed * 9 + y * 31) * bell(y, 1.03, 0.05) + 0.55 * Math.sin(u * TAU * 5 - y * 47 + seed * 5) * bell(y, 1.2, 0.09);
  return surface(26, y1 - y0 > 0.3 ? 20 : 8, (u, v) => {
    const y = y0 + (y1 - y0) * v, [c, s] = round(u), end = v === 0 || (v === 1 && y1 > 1.44) ? 0.001 : 1;
    const [x, z] = trunkAt(y, c, s, 0.0022 * fold(u, y) + pad * smooth(1.455, 1.39, y), woman);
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
export function strapOn(side: number, w: number, yc = 1.182, tilt = 0.243, tint?: (v: number) => number | P3, rows = 1, lift = 0, lie = false): THREE.BufferGeometry {
  const off = (y: number): number => 0.01 + lift + 0.024 * smooth(1.015, 0.96, y) + 0.008 * smooth(1.3, 1.4, y);
  const plain = (a: number): THREE.Vector3 => {
    const y = yc + tilt * Math.cos(a), [x, z] = trunkAt(y, side * Math.cos(a), Math.sin(a) * 0.8, lie ? 0 : off(y));
    return new THREE.Vector3(x, y, z);
  };
  /* (P-20, lie) a broad sash lies on the cloth. Over the shoulder it goes from the front to the back in one sweep, the way cloth falls over it,
     and not round the end of the trunk's narrow top (there the band bent in its own plane and its stripes opened into a fan); it lies in
     the trunk's surface (set square to the side of the trunk alone it stood up off the shoulder in a horn), and its edges are laid on it.
     How far a point is through the trunk's section at its height, 1 on the cloth: */
  const N = (x: number, y: number, z: number): number => Math.abs(x / read(MAN, y, 1)) ** 2.25 + Math.abs(z / read(MAN, y, z < 0 ? 2 : 3)) ** 2.25;
  const normal = (q: THREE.Vector3): THREE.Vector3 => {
    const e = 0.001;
    return new THREE.Vector3(N(q.x + e, q.y, q.z) - N(q.x - e, q.y, q.z), N(q.x, q.y + e, q.z) - N(q.x, q.y - e, q.z), N(q.x, q.y, q.z + e) - N(q.x, q.y, q.z - e)).normalize();
  };
  /* the cloth under a point, along `dir` from it (bisection: inside the trunk N < 1) */
  const onto = (q: THREE.Vector3, dir: THREE.Vector3, reach: number): THREE.Vector3 => {
    let lo = -reach, hi = reach;
    for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2, r = q.clone().addScaledVector(dir, m); if (N(r.x, r.y, r.z) < 1) lo = m; else hi = m; }
    return q.clone().addScaledVector(dir, (lo + hi) / 2);
  };
  /* over the shoulder the way is cast from a point inside the trunk: rays that turn from high on the chest, up over the shoulder nearer its point
     than the neck, to the back, each meeting the cloth; so it crosses the shoulder in one sweep and bends only a little in its own
     plane, where the trunk's section at a height turns tight round the shoulder's narrow top */
  const A = 1.35, C0 = new THREE.Vector3(side * 0.05, 1.27, 0), over = new THREE.Vector3(side * 0.62, 1, 0).normalize();
  const cast = (d: THREE.Vector3): THREE.Vector3 => onto(C0.clone().addScaledVector(d, 0.2), d, 0.2);
  const mid = (u: number): THREE.Vector3 => {
    const a = u * TAU;
    if (!lie) return plain(a);
    const al = a > Math.PI ? a - TAU : a, k = smooth(A, A * 0.45, Math.abs(al));
    let q = plain(a);
    if (k > 0) {
      /* from where it comes up the chest, through `over` half way, to where it goes down the back */
      const t = (al + A) / (2 * A), df = plain(-A).sub(C0).normalize(), db = plain(A).sub(C0).normalize(), c = over.clone().multiplyScalar(2).addScaledVector(df, -0.5).addScaledVector(db, -0.5);
      const sweep = df.multiplyScalar((1 - t) ** 2).addScaledVector(c, 2 * t * (1 - t)).addScaledVector(db, t * t).normalize();
      q = cast(q.sub(C0).normalize().lerp(sweep, k).normalize());
    }
    return q.addScaledVector(normal(q), off(q.y));
  };
  /* P-10: a scarf of stripes along it takes rows across its width, each row its tint */
  return surface(64, rows, (u, v) => {
    const p = mid(u), t = mid(u + 0.004).sub(mid(u - 0.004)).normalize(), out = lie ? normal(p) : new THREE.Vector3(p.x, 0, p.z * 2.6).normalize();
    p.addScaledVector(new THREE.Vector3().crossVectors(t, out).normalize(), (v - 0.5) * w);
    if (lie) {
      /* the edges laid down on the cloth where it rounds away under them */
      const h = off(p.y), n = normal(p), s0 = onto(p.clone().addScaledVector(n, -h), n, 0.03);
      p.copy(s0.addScaledVector(normal(s0), h));
    }
    return [p.x, p.y, p.z];
  }, tint ? (_u, v) => tint(v) : undefined, rows > 1 ? { least: rows } : {});
}

/** H-50: a stiff strap that lies on the shoulder from `x0` by the collar to `x1` over the arm, `w` wide: it follows the slope of the trunk
 *  (a flat board cut through the cloth, and its corners stood out of the coat). `up` metres over the cloth, its edges turned down to it. */
export function shoulderStrap(side: number, x0: number, x1: number, w: number, up = 0.008, woman = false): THREE.BufferGeometry {
  const t = woman ? WOMAN : MAN, top = (x: number, z: number): number => {
    for (let y = 1.468; y > 1.3; y -= 0.001) { const a = read(t, y, 1), d = read(t, y, z < 0 ? 2 : 3); if ((Math.abs(x) / a) ** 2.25 + (Math.abs(z) / d) ** 2.25 <= 1) return y; }
    return 1.3;
  };
  return surface(12, 6, (u, v) => {
    const q = 2 * v - 1, end = Math.max(0, 1 - 5 * u) ** 2, x = x0 + (x1 - x0) * u + 0.35 * w * end * Math.abs(q) ** 2 * 0.5, z = -side * q * w * 0.5;
    return [side * x, top(x, z) + up * (1 - Math.abs(q) ** 6) * (1 - 0.8 * end * Math.abs(q)) + 0.0015, z];
  }, undefined, { open: true, least: 4, around: 6 });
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

/** A strip of cloth that hangs over a skirt (a sash's end, a ribbon): from y0 to y1 at `x`, w broad, its face where `z(y)` says. */
export function strip(x: number, y0: number, y1: number, w: number, z: (y: number) => number, lean: number, seed: number): THREE.BufferGeometry {
  return surface(8, 8, (u, v) => {
    const [c, s] = round(u), y = y0 + (y1 - y0) * v, wave = 0.006 * Math.sin(v * 5 + seed) * v, half = (w / 2) * (0.62 + 0.38 * smooth(0, 0.35, v));
    return [x + lean * v + c * half, y, z(y) + s * 0.005 + wave + 0.004 * Math.sin(c * 4 + seed)];
  }, (u, v) => (0.8 + 0.2 * smooth(0, 0.2, v)) * (1 + 0.12 * Math.sin(u * 19 + seed)));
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
  }, { least: o.cap0 || o.cap1 ? 7 : 3 });
}

/* the way of an arm at rest, from inside the shoulder over its round and down to the wrist: nodes 0 … 5, the elbow the fourth */
const ARM_WAY = (side: number, out: number): THREE.CatmullRomCurve3 => new THREE.CatmullRomCurve3(([[-0.095, 1.368, 0.004], [-0.042, 1.369, 0.002], [0.0025, 1.336, 0], [0.0175, 1.262, 0.002], [0.035, 1.085, 0.01], [0.045, 0.83, -0.005]] as const)
  .map(([x, y, z]) => new THREE.Vector3(side * (out + x), y, z)), false, 'catmullrom', 0.5);
/** node, half breadth, half depth: an arm in its sleeve; a bare arm, the calf of the forearm and the narrow wrist */
const SLEEVE: readonly (readonly number[])[] = [[0, 0.034, 0.046], [1, 0.0435, 0.06], [2, 0.0495, 0.0635], [3, 0.0495, 0.059], [3.5, 0.0485, 0.0545], [4, 0.0465, 0.0495], [4.3, 0.047, 0.05], [4.7, 0.0415, 0.0435], [5, 0.0385, 0.0405]];
const BARE: readonly (readonly number[])[] = [[0, 0.034, 0.044], [1, 0.043, 0.054], [2, 0.0475, 0.0565], [3, 0.0445, 0.052], [3.5, 0.0425, 0.0465], [4, 0.036, 0.039], [4.25, 0.0395, 0.042], [4.6, 0.033, 0.036], [5, 0.0235, 0.0295]];
/** The arm as one piece of cloth, or bare, from node `from` to `to`: over the shoulder, gathered at the elbow, open at its end with the
 *  edge turned in. `k` its fulness; `flare` how much wider it opens at the end. */
export function armOf(side: number, out: number, o: { from?: number; to?: number; k?: number; bare?: boolean; seed?: number; crease?: number; flare?: number; end?: boolean } = {}): THREE.BufferGeometry {
  const way = ARM_WAY(side, out), from = o.from ?? 0, to = o.to ?? 5, k = o.k ?? 1, rows = o.bare ? BARE : SLEEVE, seed = o.seed ?? 0, much = o.crease ?? (o.bare ? 0 : 1);
  /* the rings crowd over the shoulder and at the elbow */
  const marks = [0, 0.7, 1.3, 1.9, 2.5, 3.1, 3.5, 3.75, 3.9, 4.02, 4.14, 4.3, 4.65, 5].filter((t) => t > from + 0.05 && t < to - 0.05), at = [from, ...marks, to], n = at.length - 1, turnIn = o.end ?? !o.bare;
  const crease = (u: number, t: number): number => much * (0.18 + 1.2 * bell(t, 4, 0.32) + 0.8 * bell(t, 3, 0.35) + 0.5 * bell(t, 4.95, 0.2)) * Math.sin(t * 17 + 1.7 * Math.sin(u * TAU + seed) + seed * 7);
  const node = (v: number): number => { const x = v * n, i = Math.min(n - 1, Math.floor(x)); return at[i]! + (at[i + 1]! - at[i]!) * (x - i); };
  const rings = n + (turnIn ? 1 : 0);
  return surface(o.bare ? 12 : 14, rings, (u, v) => {
    const over = turnIn && v > n / rings + 1e-6, t = turnIn ? node(Math.min(1, (v * rings) / n)) : node(v), c = way.getPoint(t / 5), d = way.getTangent(t / 5), [a, b] = round(u);
    /* across the arm in the plane of the shoulders, and along the way the figure faces */
    const nx = -d.y, ny = d.x, l = Math.hypot(nx, ny) || 1, e = 0.0032 * crease(u, t), wide = 1 + (o.flare ?? 0) * smooth(to - 0.9, to, t);
    const r1 = (read(rows, t, 1) * k * wide + e) * (over ? 0.82 : 1), r2 = (read(rows, t, 2) * k * wide + e) * (over ? 0.82 : 1);
    return [c.x + a * r1 * nx / l, c.y + a * r1 * ny / l + (over ? 0.006 : 0), c.z + b * r2];
  }, (u, v) => {
    const over = turnIn && v > n / rings + 1e-6, t = turnIn ? node(Math.min(1, (v * rings) / n)) : node(v), [a] = round(u);
    return over ? 0.4 : (1 + 0.15 * crease(u, t)) * (1 - 0.26 * Math.max(0, -a * side) * smooth(1.6, 2.8, t));
  });
}

/* a leg from the hip to the ankle, its rings level: height, half breadth, how deep the front and the back stand from the middle of the bone */
const LEGS = {
  trousers: [[0.07, 0.0545, 0.06, 0.062], [0.095, 0.0535, 0.062, 0.061], [0.14, 0.0515, 0.0545, 0.061], [0.24, 0.0535, 0.0525, 0.066], [0.34, 0.056, 0.0535, 0.0715], [0.42, 0.0555, 0.057, 0.065], [0.485, 0.0565, 0.063, 0.061], [0.56, 0.0605, 0.065, 0.067], [0.67, 0.0695, 0.074, 0.0785], [0.78, 0.0775, 0.081, 0.0885], [0.86, 0.079, 0.079, 0.087], [0.935, 0.07, 0.066, 0.072]],
  stockings: [[0.07, 0.034, 0.041, 0.041], [0.11, 0.0325, 0.035, 0.039], [0.17, 0.0365, 0.0365, 0.0475], [0.25, 0.0455, 0.0415, 0.06], [0.33, 0.0525, 0.0455, 0.0685], [0.4, 0.051, 0.0485, 0.0615], [0.45, 0.049, 0.053, 0.053], [0.485, 0.051, 0.056, 0.052], [0.53, 0.0525, 0.057, 0.055]],
  boots: [[0.07, 0.042, 0.056, 0.05], [0.1, 0.0425, 0.05, 0.05], [0.17, 0.0455, 0.048, 0.054], [0.26, 0.0525, 0.0525, 0.066], [0.34, 0.0575, 0.0555, 0.072], [0.4, 0.056, 0.0565, 0.068], [0.45, 0.053, 0.0575, 0.058], [0.485, 0.0525, 0.058, 0.055], [0.53, 0.0525, 0.057, 0.055]],
  bare: [[0.07, 0.034, 0.041, 0.041], [0.11, 0.0325, 0.035, 0.039], [0.17, 0.0365, 0.0365, 0.0475], [0.25, 0.0455, 0.0415, 0.06], [0.33, 0.0525, 0.0455, 0.0685], [0.4, 0.051, 0.0485, 0.0615], [0.45, 0.049, 0.054, 0.053], [0.49, 0.051, 0.058, 0.052], [0.56, 0.055, 0.06, 0.06], [0.67, 0.064, 0.069, 0.073], [0.78, 0.073, 0.077, 0.084], [0.86, 0.079, 0.08, 0.091], [0.935, 0.078, 0.072, 0.084]],
} as const satisfies Record<string, readonly (readonly number[])[]>;
export type LegIn = keyof typeof LEGS;
/** where the middle of the leg stands at a height: the hip's, the knee's and the ankle's distance from the middle of the body */
const legX = (y: number): number => (y > 0.485 ? 0.0846 + (0.092 - 0.0846) * Math.min(1, (y - 0.485) / 0.4) : 0.0782 + (0.0846 - 0.0782) * ((y - 0.075) / 0.41));
export function legOf(side: number, what: LegIn, y1: number, y0: number, o: { k?: number; seed?: number; crease?: number } = {}): THREE.BufferGeometry {
  const rows = LEGS[what], k = o.k ?? 1, seed = o.seed ?? 0, much = o.crease ?? (what === 'trousers' ? 1 : what === 'boots' ? 0.7 : 0);
  const at = [y1, ...[0.9, 0.84, 0.76, 0.67, 0.59, 0.545, 0.515, 0.485, 0.455, 0.42, 0.37, 0.3, 0.22, 0.15, 0.105].filter((y) => y < y1 - 0.012 && y > y0 + 0.012), y0], n = at.length - 1;
  const height = (v: number): number => { const x = v * n, i = Math.min(n - 1, Math.floor(x)); return at[i]! + (at[i + 1]! - at[i]!) * (x - i); };
  const crease = (u: number, y: number): number => much * (0.25 + 0.9 * bell(y, 0.485, 0.08) + 0.9 * bell(y, 0.11, 0.07) + 0.5 * bell(y, 0.86, 0.06)) * Math.sin(y * 62 + 1.8 * Math.sin(u * TAU + seed) + seed * 7);
  return surface(what === 'trousers' || what === 'bare' ? 14 : 12, n, (u, v) => {
    const y = height(v), [c, s] = round(u), e = 0.0032 * crease(u, y);
    return [side * legX(y) + c * (read(rows, y, 1) * k + e), y, 0.004 + s * (read(rows, y, s < 0 ? 2 : 3) * k + e)];
  }, (u, v) => { const y = height(v), [c] = round(u); return (1 + 0.15 * crease(u, y)) * (1 - 0.3 * Math.max(0, -c * side) * (0.5 + 0.5 * smooth(0.4, 0.8, y))); });
}

/** A hand at the wrist `w`, hanging, its palm to the thigh and the thumb in front; `curl` 0 open … 1 closed on a shaft. The palm, the
 *  four fingers, the thumb. */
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

/** A bare foot: heel, instep, ball, and the five toes on the ground; `x` its middle. */
export function bareFoot(x: number, side: number): THREE.BufferGeometry[] {
  const rows = [[-0.118, 0.026, 0.002, 0.02, 0.003], [-0.1, 0.04, 0, 0.031, 0.004], [-0.07, 0.043, 0, 0.044, 0.004], [-0.03, 0.036, 0.004, 0.066, 0.001], [0.01, 0.031, 0.005, 0.088, 0], [0.04, 0.03, 0, 0.082, 0], [0.058, 0.021, 0.004, 0.056, 0], [0.064, 0.005, 0.014, 0.034, 0]];
  const out = [surface(14, 14, (u, v) => {
    const z = -0.118 + 0.182 * (0.5 - 0.5 * Math.cos(v * Math.PI)), [c, s] = round(u), lo = read(rows, z, 2), hi = read(rows, z, 3), [a, b] = oval(c, s, read(rows, z, 1), (hi - lo) / 2, s < 0 ? 3 : 2.1);
    return [x + side * read(rows, z, 4) + a, (lo + hi) / 2 + b, z];
  }, (u, v) => (Math.sin(u * TAU) < -0.6 ? 0.55 : 0.9 + 0.1 * v))];
  /* the great toe on the inner side, each next one shorter and drawn back */
  for (const [a, z, r, l] of [[-0.027, -0.127, 0.0125, 0.026], [-0.006, -0.13, 0.0092, 0.023], [0.0105, -0.124, 0.0086, 0.021], [0.0255, -0.115, 0.008, 0.019], [0.038, -0.103, 0.0076, 0.017]] as const)
    out.push(surface(8, 6, (u, v) => { const [c, s] = round(u), q = v * Math.PI, m = Math.sin(q) ** 0.7; return [x + side * (a + 0.003) + c * r * m, r * 0.92 + s * r * 0.9 * m, z - l * Math.cos(q)]; }, () => 0.94));
  return out;
}

/* ———— the head ———— */

/** height from the middle of the head, half breadth, the front, the back */
const SKULL: readonly (readonly number[])[] = [
  [-0.114, 0.012, -0.066, -0.03], [-0.108, 0.026, -0.08, -0.006], [-0.095, 0.04, -0.088, 0.018], [-0.075, 0.052, -0.089, 0.04], [-0.05, 0.06, -0.0885, 0.058], [-0.025, 0.066, -0.0885, 0.07],
  [0, 0.071, -0.088, 0.083], [0.03, 0.0755, -0.092, 0.093], [0.06, 0.074, -0.086, 0.094], [0.085, 0.063, -0.068, 0.082], [0.103, 0.041, -0.041, 0.055], [0.112, 0.016, -0.014, 0.024], [0.114, 0.002, 0.002, 0.008]];
export interface Face { jaw: number; nose: number; brow: number; long: number;
  /** 0..1: the folds and the bags of years; the fullness of cheeks and chin */
  old?: number; full?: number;
  /* a person's own (likeness.ts and the traits of the nameless, P-1/P-3); each is neutral where left out */
  /** the breadth of the skull and the face (1); cheekbones that stand out, flesh at the jaw's corners, a double chin (0..1) */
  wide?: number; cheek?: number; jowl?: number; chin2?: number;
  /** the chin forward (+) or drawn back (−), −1..1 */
  chin?: number;
  /** the nose: its length (1); the bridge concave (−1) … straight (0) … with a hump (1); the breadth of its wings (1); a round tip (0..1) */
  noseLen?: number; hook?: number; noseW?: number; bulb?: number;
  /** the lips' fullness and the mouth's breadth (1) */
  lips?: number; mouth?: number;
  /** the eyes: how far apart (1), how large (1); heavy upper lids (0..1); how far each is closed, [right, left] (0..1) */
  eyeGap?: number; eyeSize?: number; lid?: number; squint?: readonly [number, number];
  /** the brows higher (+) or lower (−) (−1..1) and their thickness (1); a high round forehead (0..1); the ears' size (1) */
  browH?: number; browThick?: number; forehead?: number; ears?: number;
  /** the scars of a bullet through the head (Kutuzov: the left temple and by the right eye), 0..1 */
  scar?: number;
  /** P-20: the skin evener than its years, as the lifetime plates of a known face show it (0..1): fainter brown spots and lines */
  even?: number;
  /** P-8: the brows' inner ends raised (+, a worried look) or drawn down (−, a frown), −1..1; one brow higher than the other, −1..1 */
  browSlant?: number; browAsym?: number;
  /** P-17, near by: a day's or a few days' stubble (0..1); how rough the skin is — its pores, freckles and pocks as painted, 1; an old cut
   *  healed white (0: none, 1: across a cheek, 2: through a brow) */
  stubble?: number; rough?: number; nick?: number;
  /** P-17: the pocks of the smallpox, as a clerk wrote «рябой» (skin.ts draws them) */
  pocks?: boolean;
  /** P-17: the brows' arch (1), their length (1), how far their outer ends fall (1), and how much heavier their inner ends are (0..1) */
  browArch?: number; browLen?: number; browTail?: number; browHead?: number;
  /** P-17: where the eyes look, turned from straight ahead: to a side and up or down (radians) */
  gaze?: readonly [number, number];
  /** P-17: what the face shows at this minute (faces.ts `FEELINGS`): by what the person does in the scene (people.ts `feelingOf`) */
  feel?: Feeling;
  /** P-17 (Z-8): the face's build, one of faces.ts `BUILDS` by its index; how lean (0..1); the nose as the clerks of 1812 named it
   *  (medium, sharp, straight, long, wide, other): peoples.ts; each drawn from the seed where left out */
  build?: number; lean?: number; noseKind?: string }
/** P-17: the feelings a face near by can show: waiting, fear, weariness, anger, a laugh, pain, prayer, boredom, or calm */
export type Feeling = 'calm' | 'wait' | 'fear' | 'tired' | 'anger' | 'laugh' | 'pain' | 'prayer' | 'bored';
/** one face among many, by a figure's seed: millimetres, no one's likeness */
export const faceOf = (seed: number, old = 0, full = 0): Face => ({ jaw: 0.92 + 0.16 * own(seed + 1.1), nose: 0.76 + 0.58 * own(seed + 2.3), brow: 0.6 + 0.9 * own(seed + 3.7), long: 0.955 + 0.09 * own(seed + 5.9), old, full });
/** The traits of someone without a portrait: each its own draw from the figure's seed, wide enough that no two of a crowd are alike, and
 *  each within what one meets on a street (P-3). */
export function traitsOf(seed: number, old = 0, full = 0): Face {
  const r = (k: number): number => own(seed * 1.618 + k * 7.13), sym = (k: number): number => 2 * r(k) - 1;
  /* P-8: the ranges as wide as a street shows them, so that two of a crowd differ at a glance: the breadth and the length of the face,
     the jaw, the nose, the mouth, the eyes; the lids and the brows give each face its own look, and no face is quite the same on both sides */
  return { ...faceOf(seed, old, full), long: 0.93 + 0.13 * r(32), jaw: 0.87 + 0.25 * r(33), wide: 0.91 + 0.17 * r(11), cheek: r(12) ** 1.6 * 0.8,
    jowl: old * r(13) * 0.7, chin2: full * r(14) * 0.6, chin: 0.75 * sym(15),
    noseLen: 0.85 + 0.32 * r(16), hook: r(17) < 0.7 ? 0.55 * sym(18) : 0.3 + 0.6 * r(18), noseW: 0.82 + 0.4 * r(19), bulb: r(20) ** 2 * 0.85, lips: 0.72 + 0.56 * r(21),
    mouth: 0.86 + 0.28 * r(22), eyeGap: 0.93 + 0.15 * r(23), eyeSize: 0.86 + 0.26 * r(24), lid: Math.min(0.95, r(25) ** 1.5 * 0.62 + 0.3 * old), browH: 0.85 * sym(26),
    browThick: 0.65 + 0.8 * r(27), forehead: r(28) * 0.75, ears: 0.88 + 0.26 * r(29), squint: [0.12 * r(30) ** 2, 0.12 * r(31) ** 2],
    browSlant: 0.9 * sym(34), browAsym: 0.6 * sym(35) * r(36),
    stubble: r(37) < 0.5 ? 0.35 + 0.6 * r(38) : 0, rough: 0.5 + 1.1 * r(39) ** 0.8, nick: r(40) > 0.86 ? 1 + Math.floor(2 * r(41)) : 0,
    browArch: 0.3 + 1.4 * r(42), browLen: 0.86 + 0.22 * r(43), browTail: 0.4 + 1.8 * r(44), browHead: r(45), gaze: [0.5 * (r(46) - 0.5), -0.05 + 0.17 * r(47)] };
}

/** a point of the head (or `off` metres over it) at a height and a direction about it */
export function headAt(y: number, c: number, s: number, face: Face, off = 0): P3 {
  const full = face.full ?? 0, jowl = face.jowl ?? 0;
  const w = (read(SKULL, y, 1) * (y < 0 ? 1 + (face.jaw - 1) * smooth(0, -0.07, y) : 1)) * (face.wide ?? 1) + 0.0065 * full * bell(y, -0.058, 0.032)
    + 0.007 * jowl * bell(y, -0.08, 0.022) + 0.004 * (face.cheek ?? 0) * bell(y, -0.008, 0.016) * smooth(0.2, -0.4, s) + off;
  const f = read(SKULL, y, 2) - off, b = read(SKULL, y, 3) + off, mid = (f + b) / 2;
  let [x, z] = oval(c, s, w, (b - f) / 2, s < 0 ? 2.4 : 2.05);
  z += mid;
  if (s < 0) {
    const ax = Math.abs(x), eg = face.eyeGap ?? 1, bh = 0.004 * (face.browH ?? 0), L = face.noseLen ?? 1, nw = face.noseW ?? 1, hook = face.hook ?? 0;
    const lp = face.lips ?? 1, mw = face.mouth ?? 1;
    /* the brow ridge and the root of the nose under it, the sockets, the cheekbones, the forehead's dome */
    z -= 0.005 * face.brow * both(y, 0.021 + bh, 0.008, ax, 0.027 * eg, 0.022) - 0.002 * both(y, 0.011 + bh, 0.006, ax, 0, 0.01);
    /* the sockets: flat at the bottom, as wide as the eye, so that the whole almond shows between the lids */
    const sx = (ax - 0.031 * eg) / 0.0135, sy = (y - 0.003 - 0.4 * bh) / 0.0085;
    z += 0.0085 / (1 + sx ** 4) / (1 + sy ** 4) + 0.003 * both(y, 0.004 + 0.4 * bh, 0.013, ax, 0.031 * eg, 0.02);
    z -= (0.002 + 0.0045 * (face.cheek ?? 0)) * both(y, -0.011, 0.012, ax, 0.048, 0.013) + 0.003 * both(y, -0.028, 0.016, ax, 0.043, 0.016);
    z -= 0.0045 * (face.forehead ?? 0) * both(y, 0.06, 0.024, ax, 0, 0.05);
    /* the muzzle: the mouth stands forward of the eyes */
    z -= 0.006 * both(y, -0.056, 0.02, ax, 0, 0.028);
    /* the nose: its bridge from the brow down to the tip, longer or shorter; a hump on the bridge, the wings and a round tip */
    const top = 0.016, down = clamp01((top - y) / (0.046 * L));
    const ridge = (0.0045 + 0.0205 * down ** 1.25 + 0.0036 * hook * bell(down, 0.45, 0.17) * (hook > 0 ? 1 : 0.7)) * face.nose * smooth(0.026, 0.008, y) * smooth(top - 0.0535 * L, top - 0.047 * L, y);
    z -= ridge * bell(ax, 0, (0.0078 + 0.005 * down) * nw);
    const tip = top - 0.046 * L;
    z -= 0.0045 * face.nose * both(y, tip + 0.003, 0.0055, ax, 0.0135 * nw, 0.0046) + 0.0045 * (face.bulb ?? 0) * face.nose * both(y, tip + 0.002, 0.0065, ax, 0, 0.009 * nw);
    /* the lips over the line of the mouth; the chin and the hollow above it */
    z -= ((0.004 * bell(y, -0.0535, 0.0042) + 0.0036 * bell(y, -0.0635, 0.0046)) * lp * bell(ax, 0, 0.02 * mw) - 0.003 * both(y, -0.0585, 0.0024, ax, 0, 0.023 * mw));
    z -= (0.005 + 0.006 * (face.chin ?? 0)) * both(y, -0.094, 0.011, ax, 0, 0.02);
    z += 0.0035 * both(y, -0.077, 0.006, ax, 0, 0.02);
    z -= 0.007 * full * both(y, -0.104, 0.012, ax, 0, 0.04) + 0.0055 * full * both(y, -0.043, 0.022, ax, 0.04, 0.019);
    /* jowls hang at the jaw's corners; a double chin fills the angle under the jaw */
    z -= 0.0045 * jowl * both(y, -0.082, 0.016, ax, 0.042, 0.016) + 0.013 * (face.chin2 ?? 0) * smooth(-0.094, -0.114, y) * bell(ax, 0, 0.05);
    /* the scar's dent: by the outer corner of the right eye (the side +x) */
    z += 0.0016 * (face.scar ?? 0) * both(y, 0.0, 0.006, x, 0.05 * eg, 0.006);
  }
  return [x, y * face.long - 0.006 * (face.chin2 ?? 0) * smooth(-0.098, -0.114, y) * smooth(0.2, -0.6, s), z];
}
/** where the front of the face stands (z) at a point of it, x across and y up (before the face's length) */
export function frontZ(face: Face, x: number, y: number): number {
  let lo = -Math.PI / 2, hi = 0;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (headAt(y, Math.cos(m), Math.sin(m), face)[0] < Math.abs(x)) lo = m; else hi = m; }
  const m = (lo + hi) / 2;
  return headAt(y, Math.cos(m), Math.sin(m), face)[2];
}
/** the rings of a head: close together at the eyes, the nose and the mouth, so that the lips and the lids are drawn, not smudged —
 *  even steps of g(y) = y + 1.7·w·tanh((y − m)/w), m between the eyes and the mouth, read back by halving (and kept once read) */
const RING_M = -0.03, RING_W = 0.036, ringG = (y: number): number => y + 1.7 * RING_W * Math.tanh((y - RING_M) / RING_W);
const RINGS = new Map<number, number>();
const headY = (v: number): number => {
  const kept = RINGS.get(v);
  if (kept !== undefined) return kept;
  const g0 = ringG(-0.114), g1 = ringG(0.114), want = g0 + (g1 - g0) * v;
  let lo = -0.114, hi = 0.114;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (ringG(m) < want) lo = m; else hi = m; }
  const y = v <= 0 ? -0.114 : v >= 1 ? 0.114 : (lo + hi) / 2;
  RINGS.set(v, y);
  return y;
};

/** The head about its own middle: the skin with the redness of cheeks and lips, the brows in the hair's colour (`skin`, `hair`: linear). */
export function head(face: Face, skin: THREE.Color, hair: THREE.Color, fine = false): THREE.BufferGeometry {
  /* the front has twice the columns of the back */
  const turn = (u: number): number => { const a = u * 2; return a < 1 ? 0.5 + a * 0.5 + 0.052 * Math.sin(a * TAU) : (a - 1) * 0.5; };
  return surface(fine ? 50 : 38, fine ? 42 : 32, (u, v) => { const [c, s] = round(turn(u)); return headAt(headY(v), c, s, face); }, (u, v) => {
    const y = headY(v), [c, s] = round(turn(u)), [x] = headAt(y, c, s, face), ax = Math.abs(x), front = s < 0 ? 1 : 0;
    const r = new THREE.Color().copy(skin), mul = (m: P3, k: number): void => { r.r *= 1 + (m[0] - 1) * k; r.g *= 1 + (m[1] - 1) * k; r.b *= 1 + (m[2] - 1) * k; };
    mul([1.03, 0.82, 0.78], front * 0.8 * both(y, -0.03, 0.02, ax, 0.046, 0.02));
    mul([1.02, 0.84, 0.8], front * 0.8 * both(y, -0.03, 0.008, ax, 0, 0.013));
    mul([0.9, 0.62, 0.6], front * 0.85 * smooth(0.0225, 0.012, ax) * Math.max(bell(y, -0.0538, 0.0032), bell(y, -0.0628, 0.0036)));
    mul([0.5, 0.34, 0.33], front * smooth(0.0245, 0.019, ax) * bell(y, -0.0585, 0.0022));
    mul([0.62, 0.52, 0.5], front * both(y, 0.004, 0.0105, ax, 0.031, 0.0145));
    mul([0.7, 0.62, 0.6], front * both(y, -0.039, 0.0035, ax, 0.004, 0.012));
    mul([0.72, 0.64, 0.62], smooth(-0.085, -0.108, y));
    if (face.old) {
      /* from the wings of the nose to the corners of the mouth; under the eyes; a paler skin */
      mul([0.74, 0.62, 0.58], front * 0.75 * face.old * bell(ax, 0.017 + Math.max(0, -0.034 - y) * 0.42, 0.004) * smooth(-0.03, -0.038, y) * smooth(-0.074, -0.062, y));
      mul([0.78, 0.66, 0.66], front * 0.6 * face.old * both(y, -0.0125, 0.004, ax, 0.031, 0.013));
      mul([0.98, 1.05, 1.08], 0.5 * face.old);
      /* P-8: the lines across the brow and at the outer corners of the eyes */
      mul([0.8, 0.7, 0.67], front * 0.6 * face.old * (bell(y, 0.043, 0.003) + 0.8 * bell(y, 0.058, 0.003)) * smooth(0.054, 0.03, ax));
      mul([0.82, 0.72, 0.7], front * 0.5 * face.old * bell(ax, 0.06 * (face.eyeGap ?? 1), 0.006) * bell(y, 0.002, 0.006));
    }
    /* the scars of a bullet: by the right eye's outer corner and at the left temple */
    if (face.scar) {
      mul([1.06, 0.82, 0.8], face.scar * front * both(y, 0.001, 0.0045, x, 0.05 * (face.eyeGap ?? 1), 0.0055));
      mul([1.05, 0.84, 0.82], face.scar * both(y, 0.02, 0.006, x, -0.066, 0.006) * smooth(0.4, -0.2, s));
    }
    const bt = face.browThick ?? 1, bh = 0.004 * (face.browH ?? 0), eg = face.eyeGap ?? 1;
    const b = Math.min(1, front * (0.25 + 0.15 * bt) * bell(y, 0.0205 + bh + 0.004 * bell(ax, 0.034 * eg, 0.012), 0.0026 + 0.0014 * bt) * smooth(0.012 * eg - 0.002, 0.018 * eg - 0.002, ax) * smooth(0.055 * eg, 0.043 * eg, ax));
    r.lerp(hair, b);
    return [r.r, r.g, r.b];
  });
}

/** where an eye's middle is: in its socket, as deep as the face there lets it show */
export function eyeAt(face: Face, side: number): THREE.Vector3 {
  const eg = face.eyeGap ?? 1, y = 0.003 + 0.0016 * (face.browH ?? 0), x = side * 0.031 * eg;
  /* the eye's front stands a little before the lower rim of its socket; the brow above overhangs it */
  return new THREE.Vector3(x, y * face.long, frontZ(face, x, y - 0.014) - 0.0015 + 0.00706 * (face.eyeSize ?? 1));
}
/** The eyes in their sockets: [the white, the iris], for each side; a narrowed eye is a lower almond with its iris half under the lid. */
export function eyes(face: Face): { white: THREE.BufferGeometry[]; iris: THREE.BufferGeometry[] } {
  const white: THREE.BufferGeometry[] = [], iris: THREE.BufferGeometry[] = [], es = face.eyeSize ?? 1;
  for (const side of [-1, 1]) {
    /* an almond between the lids, not a ball */
    const sq = face.squint?.[side > 0 ? 0 : 1] ?? 0, at = eyeAt(face, side);
    white.push(new THREE.SphereGeometry(0.0098 * es, 10, 6).scale(1.1, 0.52 * (1 - 0.45 * sq), 0.72).translate(at.x, at.y, at.z));
    iris.push(new THREE.SphereGeometry(0.0049 * es, 8, 5).scale(1, 0.98 * (1 - 0.3 * sq), 0.5).translate(at.x - side * 0.0006, at.y + 0.0004 + 0.0012 * sq, at.z - 0.0058 * es));
  }
  return { white, iris };
}
/** The brows: a band of short hair over each socket, thick or thin, straight or arched, in the hair's colour (darker than grey hair). */
export function brows(face: Face, seed: number): THREE.BufferGeometry[] {
  const eg = face.eyeGap ?? 1, bt = face.browThick ?? 1, bh = 0.004 * (face.browH ?? 0), out: THREE.BufferGeometry[] = [];
  /* L-62: near by a brow is of hairs lying aslant (cloth.ts), densest along its middle: the sheet is broader by what thins out at its edges */
  const hairs = detail >= 1, broad = hairs ? 1.75 : 1;
  for (const side of [-1, 1]) out.push(surface(hairs ? 14 : 10, hairs ? 4 : 2, (u, v) => {
    /* from the nose's root out to the temple: higher in its middle third, thinning at the ends */
    /* (P-16: out past the eye's outer corner, as a brow is: ending short of it, it read as drawn on) */
    /* (P-17: arched or straight, long or short, the outer end falling or level, the inner end heavier: one brow drawn for all read as
       one mould) */
    const x = side * (0.012 + 0.047 * (face.browLen ?? 1) * u) * eg, arch = 0.0035 * (face.browArch ?? 1) * Math.sin(Math.PI * Math.min(1, u * 1.25));
    const w = (0.0016 + 0.0021 * bt) * (1 - 0.6 * u ** 2) * (0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, u * 3))) * (1 + 0.55 * (face.browHead ?? 0) * (1 - u) ** 2);
    /* P-8: the inner end raised or drawn down; one brow a little higher than the other */
    const y = 0.0205 + bh + arch - 0.002 * (face.browTail ?? 1) * u ** 1.3 + 0.0024 * (face.browSlant ?? 0) * (1 - u) ** 1.5 + side * 0.0011 * (face.browAsym ?? 0) + (v - 0.5) * 2 * w * broad;
    let lo = -Math.PI / 2, hi = 0;
    for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (headAt(y, Math.cos(m), Math.sin(m), face)[0] < Math.abs(x)) lo = m; else hi = m; }
    /* (P-20: a thick brow lies on the skin, not over it in a brush: it stands off by no more than a fine one's, and thins to its edges
       sooner, its hairs ending at different lengths along them) */
    const m = (lo + hi) / 2, p = headAt(y, side * Math.cos(m), Math.sin(m), face, 0.0006 + 0.0012 * Math.min(bt, 1.2) * Math.sin(Math.PI * v));
    return p;
  }, (u, v) => 0.8 + 0.3 * Math.sin(u * 40 + v * 3 + seed), { open: true, thin: (u, v) => BROW + Math.min(1, Math.max(0.12 + 0.88 * Math.abs(2 * v - 1) ** (bt > 1.2 ? 1.25 : 1.8) * (bt > 1.2 ? 0.85 + 0.3 * own(seed * 3.3 + side * 1.7 + Math.round(u * 40)) : 1), 1 - smooth(0, bt > 1.2 ? 0.16 : 0.1, u), smooth(bt > 1.2 ? 0.74 : 0.8, 1, u))) }));
  return out;
}
/** The mouth drawn, not only painted: the dark parting of the lips and the red of the upper and the lower lip, laid on the face just
 *  above its skin, so that the mouth reads sharp from a few metres. [the parting, the upper lip, the lower lip] */
/** how far the lower lip goes down in a mouth wide open (m) */
export const LIP_DROP = 0.017;
export function mouth(face: Face): THREE.BufferGeometry[] {
  const mw = face.mouth ?? 1, lp = face.lips ?? 1, half = 0.0205 * mw;
  const on = (x: number, y: number, off: number): P3 => {
    let lo = -Math.PI / 2, hi = 0;
    for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (headAt(y, Math.cos(m), Math.sin(m), face)[0] < Math.abs(x)) lo = m; else hi = m; }
    const m = (lo + hi) / 2, p = headAt(y, Math.cos(m), Math.sin(m), face, off);
    return [Math.sign(x) * Math.abs(p[0]), p[1], p[2]];
  };
  /* t: 1 in the middle of the mouth, 0 at its corners */
  const t = (u: number): number => 1 - (2 * u - 1) ** 2;
  const line = surface(12, 1, (u, v) => {
    const x = (u - 0.5) * 2 * half, k = t(u), y = -0.0586 + 0.0012 * (1 - k) + (v - 0.5) * (0.0007 + 0.0007 * k);
    return on(x || 1e-5, y, 0.0011);
  }, () => 1, { open: true });
  const upper = surface(12, 1, (u, v) => {
    const x = (u - 0.5) * 2 * half * 0.94, k = t(u), bow = 0.0007 * bell(u, 0.5, 0.07);
    const y = -0.0583 + 0.0012 * (1 - k) + v * ((0.0028 + 0.0012 * lp) * (0.35 + 0.65 * Math.sqrt(k)) - bow);
    return on(x || 1e-5, y, 0.0008);
  }, () => 1, { open: true });
  const lower = surface(12, 1, (u, v) => {
    const x = (u - 0.5) * 2 * half * 0.86, k = t(u);
    const y = -0.0589 + 0.0012 * (1 - k) - v * (0.0036 + 0.0016 * lp) * (0.3 + 0.7 * Math.sqrt(k));
    return on(x || 1e-5, y, 0.0008);
  }, () => 1, { open: true });
  /* V-8: an open mouth: the lower lip goes down, the more the nearer its middle, and the dark between the lips is drawn out after it */
  const opens = (g: THREE.BufferGeometry, wide: number, share: (row: number) => number): THREE.BufferGeometry => {
    const at = g.getAttribute('position'), cols = 1 + Array.from({ length: at.count }, (_, i) => i).findIndex((i) => i + 1 < at.count && at.getX(i + 1) < at.getX(i)), rows = at.count / cols;
    g.userData.lip = Float32Array.from({ length: at.count }, (_, i) => share(Math.floor(i / cols) / (rows - 1)) * Math.sqrt(Math.max(0, 1 - (at.getX(i) / (half * wide)) ** 2)));
    /* the face falls back under the lip and comes out again at the chin: how far a point goes in or out on its way down */
    g.userData.lipZ = Float32Array.from({ length: at.count }, (_, i) => { const x = at.getX(i) || 1e-5, y = at.getY(i); return on(x, y - LIP_DROP * g.userData.lip[i], 0.0019)[2] - on(x, y, 0.0011)[2]; });
    return g;
  };
  return [opens(line, 1.01, (v) => 1 - v), upper, opens(lower, 1.01, () => 1)];
}
/** The upper lids over the eyes: a skin laid on the eye's own almond from its top down to the lashes; how far it comes down is the
 *  face's (heavy lids, years, a narrowed eye). The lashes are the dark line at its edge. */
export function lids(face: Face): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [], es = face.eyeSize ?? 1;
  for (const side of [-1, 1]) {
    const sq = face.squint?.[side > 0 ? 0 : 1] ?? 0, cover = Math.min(0.9, 0.1 + 0.2 * (face.lid ?? 0) + 0.08 * (face.old ?? 0) + 0.55 * sq), at = eyeAt(face, side);
    const a = 0.0098 * 1.1 * es * 1.05, b = 0.0098 * 0.52 * es * (1 - 0.45 * sq) * 1.1, c = 0.0098 * 0.72 * es * 1.08, edge = b * (1 - 2 * cover);
    out.push(surface(8, 4, (u, v) => {
      const x = a * (2 * u - 1) * 0.98, r = Math.sqrt(Math.max(0.0001, 1 - (x / a) ** 2)), end = Math.acos(THREE.MathUtils.clamp(edge / (b * r) - 0.08 * side * (2 * u - 1) * 0, -1, 1));
      const al = -0.5 + (end + 0.5) * v;
      return [at.x + x, at.y + b * r * Math.cos(al), at.z - c * r * Math.sin(al)];
    }, (_u, v) => (v > 0.82 ? 0.34 : 0.86 - 0.12 * v), { open: true }));
  }
  return out;
}

export function ear(side: number, face: Face): THREE.BufferGeometry {
  const k = face.ears ?? 1;
  return surface(8, 6, (u, v) => {
    const a = v * Math.PI, [c, s] = round(u), r = Math.sin(a), y = Math.cos(a);
    return [side * (0.0715 * (face.wide ?? 1) + k * (0.011 * Math.abs(c) * r * (0.65 + 0.35 * y) + 0.006 * smooth(-0.4, 1, y) + 0.05 * Math.max(0, 0.0155 * s * r))), (-0.006 + 0.0275 * y * k) * face.long, 0.012 + k * (0.0155 * s * r * (0.8 + 0.25 * y) + 0.003 * y)];
  }, (u, v) => 0.86 + 0.14 * Math.abs(Math.cos(u * TAU + v * 5)));
}

export type HairCut = 'short' | 'long' | 'bun' | 'wig';
/** A head of hair beyond its cut (all neutral at 0): the whiskers before the ears (`burn`, their breadth `burnW`); how far the line has
 *  gone back from the brow (`bald`) and up from the temples (`temple`); a bald crown with a fringe of hair round the sides and the back
 *  (`crown`, 1 — bare to above the ears); a lock combed forward over the brow (`fringe`); curls (`curl`) and a full head (`volume`);
 *  the hair over the ears and down the nape to the collar (`nape`, 0..1); the parting on the left (+) or the right (−) (`part`). */
export interface HairStyle { burn?: number; burnW?: number; bald?: number; temple?: number; crown?: number; fringe?: number; curl?: number; volume?: number; nape?: number; part?: number;
  /** P-20: rolled curls laid along the sides above the ears, two one over the other, as older officers wore them about 1800 (Kutuzov on
   *  Cardelli's profile), 0..1; a head of thick curls standing off it in lumps, not a smooth cap (Bagration's), 0..1 */
  rolls?: number; curly?: number;
  /** P-20: near by, curls of their own laid on the hair at the temples, over and behind the ears and low at the back, swept back, each
   *  a little lock rolled on itself (Vendramini's Kutuzov after Saint-Aubin, 1813), 0..1 their size */
  curls?: number;
  /** P-20: near by, combed hair laid over the cap in ribbons of strands (0..1 their breadth): back from a high bare brow over the crown in
   *  soft short waves, fuller at the temples and behind the ears, never over the ear (Kutuzov's) */
  strands?: number;
  /** P-20: the hair over the brow brushed up and back off it (0..1), not combed forward: the brow left bare and high, the hair standing up
   *  from its line and laid back over the crown (Kutuzov on Hopwood's and Cardelli's plates); the hair fuller over and behind the ears (0..1) */
  back?: number; sides?: number;
  /** a woman's way: the hair laid smooth over the ears (0..1), parted in the middle (0..1) */
  ears?: number; centre?: number;
  /** S-9: how a woman's hair is put up: a knot at the nape (as before), brushed up into a knot on the crown, a coil at the back of the head,
   *  a plait laid round it, or a girl's plait down the back; its size (1) */
  knot?: 'nape' | 'high' | 'coil' | 'coronet' | 'plait'; knotK?: number }
/** a rope of hair wound into a ring, two strands twisted: its radius and thickness, upright and facing back (+z) */
function ringlet(r: number, t: number, turns: number): THREE.BufferGeometry {
  const g = new THREE.TorusGeometry(r, t, Math.max(5, Math.round(8 * detail)), Math.max(10, Math.round(36 * detail))), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), q = Math.hypot(x, y) - r, b = Math.atan2(p.getZ(i), q), k = 1 + 0.16 * Math.sin(a * turns + 2 * b);
    p.setXYZ(i, Math.cos(a) * (r + q * k), Math.sin(a) * (r + q * k), p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}
/** the hair put up, or the plait, behind the head's own middle */
function knotOf(o: HairStyle): THREE.BufferGeometry[] {
  const k = o.knotK ?? 1, seg = (n: number): number => Math.max(6, Math.round(n * detail)), ball = (r: number): THREE.BufferGeometry => new THREE.SphereGeometry(r, seg(14), seg(10));
  switch (o.knot) {
    case 'high': return [ringlet(0.027 * k, 0.0165 * k, 9).rotateX(Math.PI / 2 - 0.5).translate(0, 0.116, 0.046), ball(0.022 * k).translate(0, 0.121, 0.049)];
    case 'coil': return [ringlet(0.034 * k, 0.0145 * k, 11).rotateX(0.12).translate(0, 0.03, 0.113), ringlet(0.013 * k, 0.012 * k, 5).rotateX(0.12).translate(0, 0.03, 0.12)];
    case 'coronet': return [ringlet(0.074, 0.0155 * k, 19).rotateX(Math.PI / 2 - 0.3).translate(0, 0.093, 0.01)];
    case 'plait': return Array.from({ length: 11 }, (_, i) => { const u = i / 10, r = (0.0175 - 0.007 * u) * k; return ball(r).scale(1.15, 1.15, 0.85).rotateZ(i % 2 ? 0.5 : -0.5).translate((i % 2 ? 1 : -1) * 0.0055 * (1 - 0.4 * u), -0.045 - 0.3 * u, 0.098 + 0.036 * smooth(0, 0.45, u)); });
    default: return [ball(0.042 * k).scale(1.1, 0.9, 0.85).translate(0, 0.012, 0.118)];
  }
}
/** The line of the hair by the direction about the head (c, s as `round` gives them: s < 0 to the face): high over the brow, down past
 *  the ears, low at the nape; the height in the head's frame where the hair begins. P-16: also for the detailed head's skin under it. */
/** P-16: the direction about the head (c, s as `round` gives them) of a point in the head's frame, as `headAt` lays the skull out at its height */
export function headDir(x: number, y: number, z: number, face: Face): [number, number] {
  const w = read(SKULL, y, 1) * (face.wide ?? 1), f = read(SKULL, y, 2), b = read(SKULL, y, 3), cx = x / Math.max(1e-4, w), sz = (z - (f + b) / 2) / Math.max(1e-4, (b - f) / 2), l = Math.hypot(cx, sz) || 1;
  return [cx / l, sz / l];
}
/** P-16: 1 over the ear, about the direction (c, s as `round` gives them), 0 away from it */
export const aroundEar = (c: number, s: number): number => Math.exp(-(Math.abs((s - 0.19) / 0.21) ** 3)) * smooth(0.78, 0.95, Math.sqrt(c * c + 0.006));
export function hairLine(cut: HairCut, seed: number, o: HairStyle = {}): (c: number, s: number) => number {
  /* (P-16: on a brow gone far back the lock comes down by little: drawn down as far, it stood alone on the bare brow, an island) */
  const fringe = (o.fringe ?? 0) * Math.max(0.1, 1 - 1.5 * (o.bald ?? 0)), nape = (cut === 'long' ? -0.105 : -0.062) - 0.06 * (o.nape ?? 0), crown = o.crown ?? 0;
  return (c: number, s: number): number => {
    /* P-8: |c| rounded at the middle of the brow, so that no term of the line breaks there into a V */
    const front = smooth(0.35, -0.9, s), back = smooth(-0.05, 0.35, s), whisker = o.burn ?? 0, bw = o.burnW ?? 0, ac = Math.sqrt(c * c + 0.006);
    /* P-8: the hair comes down before the ear in a curve, not a square notch under the temple */
    const burn = cut === 'short' || whisker > 0 ? ((cut === 'short' ? 0.03 : 0) + 0.05 * whisker) * Math.exp(-(Math.abs((s + 0.14 + 0.1 * whisker + 0.08 * bw) / (0.14 + 0.07 * whisker + 0.09 * bw)) ** 2.4)) * smooth(0.5 - 0.15 * bw, 0.9 - 0.1 * bw, ac) : 0;
    /* a lock forward over the brow: its ends uneven */
    const lock = fringe * (0.015 + 0.0025 * Math.sin(c * 31 + seed * 3) + 0.0015 * Math.sin(c * 57 + seed)) * Math.exp(-((c / 0.6) ** 2)) * front;
    const smoothLine = 1 - Math.min(1, o.centre ?? 0);
    const base = 0.012 + (0.05 + (0.012 * bell(ac, 0.68, 0.15) - 0.003 * Math.sin(c * 9 + seed)) * smoothLine + (1 - smoothLine) * (0.008 - 0.03 * ac ** 2)) * front + (nape - 0.012) * back - burn
      /* (P-16: the temples go back in a wide curve: a narrow bay left the hair over the brow a sharp triangle) */
      + (o.bald ?? 0) * (0.028 + 0.01 * bell(ac, 0.5, 0.35)) * front + 0.02 * (o.temple ?? 0) * (0.6 * bell(ac, 0.58, 0.26) + 0.3 * bell(ac, 0, 0.35)) * front
      - lock - 0.03 * (o.nape ?? 0) * bell(s, 0.05, 0.4) * smooth(0.55, 0.85, ac)
      /* round a bald crown the hair is left low over the ears and brought forward over the temples */
      - crown * 0.042 * front * smooth(0.5, 0.8, ac)
      /* laid over the ears: the line comes down past them at the sides */
      - (o.ears ?? 0) * 0.05 * smooth(0.5, 0.85, ac) * smooth(-0.35, 0.05, s) * smooth(0.75, 0.3, s)
      /* P-16: a short cut comes down to the ear's top, close to it, and down again behind it: laid on over the ear the hair let the ear's
         root and its rim through in teeth of skin, and cut round it a finger high it left a bare wedge (what of an ear is under the hair goes
         under it: heads.ts) */
      + (cut === 'short' ? 1 - Math.min(1, 2 * (o.ears ?? 0)) : 0) * 0.012 * aroundEar(c, s);
    /* (and where the hair goes back the line is uneven, a few millimetres up and down, not a lock left standing in a wedge; P-16: less so
       where it has gone far back, near the crown, where the band of hair left is narrow and a dip of the line stood in it as a lone patch
       on the bare brow) */
    return base + Math.min(1, (o.bald ?? 0) + (o.temple ?? 0)) * (0.0022 * Math.sin(c * 19 + seed * 1.3) + 0.0014 * Math.sin(c * 37 + seed * 2.1)) * front * (0.25 + 0.75 * smooth(0.094, 0.074, base));
  };
}
/** The hair over the skull: thick on the crown, thinning to nothing at its line — the brow, the temples, before the ears, the nape. */
/** P-11: the locks at the line of a known face's hair (see the end of hairOf) */
const LOCKS = false;
/** (P-20, combed: the combed hair of a key person's own: its ribbons of strands, and the cap's strands combed the same way; made only for
 *  the detailed head (people.ts fineLater), which is a mesh of its own: their own coordinates on the painted skin's sheet would not merge
 *  with the crowd's bodies, which have none) */
export function hairOf(cut: HairCut, face: Face, seed: number, o: HairStyle = {}, fine = false, toSkin?: P3, combed = false): THREE.BufferGeometry[] {
  const vol = o.volume ?? 0, curl = o.curl ?? 0, crown = o.crown ?? 0, fringe = (o.fringe ?? 0) * (1 - 0.6 * (o.bald ?? 0));
  const thick = ((cut === 'wig' ? 0.017 : cut === 'short' ? 0.0105 : 0.013) + 0.014 * vol) * (1 - 0.45 * crown);
  /* the line of the hair by the direction about the head: high over the brow, down past the ears, low at the nape */
  const line0 = hairLine(cut, seed, o);
  /* the top of the hair: the crown, or round a bald one the fringe left at the sides and the back, brought up over the temples */
  /* P-14: round a bald crown the fringe's upper edge is uneven, a few millimetres up and down, not cut along a ruler */
  const top = (c: number, s: number): number => crown ? 0.42 * topBand + Math.min(0.114 - 0.42 * topBand, 0.114 - crown * (0.114 - 0.026 - 0.03 * smooth(-0.2, 0.8, s)) + crown * 0.006 * smooth(0.1, -0.62, s) * smooth(0.55, 0.85, Math.abs(c))
    + crown * (0.0028 * Math.sin(c * 19 + s * 7 + seed * 2) + 0.0016 * Math.sin(c * 43 - s * 11 + seed))) : 0.114;
  /* L-62: near by the hair grows thinner over a band at its line and ends in strands (cloth.ts), a finger's breadth at the nape and less at
     the brow; the sheet reaches a little past the line, so that the eye finds the line where it was */
  /* P-16: where the hair goes back over the brow it thins over two fingers, not one; over the ear a short cut ends close and neat */
  const strands = detail >= 1 && cut !== 'wig', band = (c: number, s: number): number => strands ? (0.011 + 0.004 * (o.temple ?? 0)) + 0.012 * Math.min(1, (o.bald ?? 0) * 1.4) * smooth(0.35, -0.9, s)
    + (cut === 'short' ? 0.02 : 0.007) * smooth(-0.1, 0.6, s) * (1 - (cut === 'short' ? 0.75 * aroundEar(c, s) : 0)) : 0;
  const line = (c: number, s: number): number => line0(c, s) - 0.42 * band(c, s), topBand = crown && strands ? 0.012 : 0;
  /** the hair's height above its line at the direction t, across the line and not only up it */
  const across = (t: number, up: number, edge: (c: number, s: number) => number): number => { const e = 0.006, [c1, s1] = round(t - e), [c3, s3] = round(t + e), run = (edge(c3, s3) - edge(c1, s1)) / (2 * e * TAU * 0.088); return up / Math.sqrt(1 + run * run); };
  /* with fewer sides the skull's flats would come through the hair's: there it stands a little farther off, with rows enough for the back of the head */
  const lift = (crown ? 0.006 : 0.011) * (1 - detail);
  /* L-62: the rings lie close at the line and close again on the crown, so that the top of the head is round and not a lid */
  const rise = (v: number): number => Math.sin((Math.PI / 2) * v ** 1.3);
  const strand = (a: number, y: number): number => Math.sin(a * 7 + seed * 5 + 1.6 * Math.sin(y * 34 + a * 2)) * 0.6 + Math.sin(a * 13 - y * 26 + seed) * 0.4;
  const curls = (a: number, y: number): number => Math.sin(a * 11 + seed * 3 + Math.sin(y * 70 + a * 5) * 2.2) * Math.sin(y * 95 + a * 4 + seed);
  /* P-20: the rolls over the ears, and the lumps of a curly head (each in the hair's own thickness, so that the hair's line stays where it is) */
  const rolls = o.rolls ?? 0, curly = o.curly ?? 0;
  const rollAt = (c: number, s: number, y: number): number => rolls === 0 ? 0 : rolls * 0.0085 * smooth(0.5, 0.8, Math.abs(c)) * smooth(-0.6, -0.25, s) * smooth(0.75, 0.45, s)
    * Math.abs(Math.sin(Math.PI * (y - 0.012 - 0.004 * s) / 0.019)) ** 0.7 * smooth(0.01, 0.016, y) * smooth(0.054, 0.047, y);
  /* P-20: brushed up and back: the hair stands up off the brow a finger behind its line, highest over the middle of the brow, and lies down
     again over the crown; fuller over and behind the ears, where the hair is left thick round the head */
  const upAt = (c: number, s: number, y: number, low: number): number => back === 0 ? 0 : back * 0.0045 * bell(c, 0, 0.85) * smooth(0.25, -0.55, s)
    * smooth(low + 0.004, low + 0.022, y) * smooth(low + 0.07, low + 0.03, y);
  /* (P-20, second look: fuller at the temple and low on the back of the head, close to the skull over the ear: not a cap standing out
     over the temple and hanging over the ear) */
  const sideAt = (c: number, s: number, y: number): number => sides === 0 ? 0 : sides * 0.009 * (smooth(0.55, 0.85, Math.abs(c)) * bell(s, -0.3, 0.28) * bell(y, 0.05, 0.028)
    + 0.8 * bell(s, 0.95, 0.4) * bell(y, 0.025, 0.035));
  const lumpAt = (a: number, y: number): number => curly === 0 ? 0 : curly * 0.0055 * Math.max(0, 0.4 + 0.6 * Math.sin(a * 7 + seed * 2 + 1.5 * Math.sin(y * 45 + a)) * Math.sin(y * 85 + a * 2 + seed)) ** 1.3;
  /* a known face gets a finer line of hair, so that its brow and temples read without steps */
  /* P-8: more columns round the head, and twice as many over the face as over the back (as the head's own skin has them), so that
     the line at the brow, the temples and before the ears runs without steps */
  const hairTurn = (u: number): number => { const a = u * 2; return a < 1 ? 0.5 + a * 0.5 + 0.052 * Math.sin(a * TAU) : (a - 1) * 0.5; };
  /* H-22: the hair closes over the top of the head: seen from above once a hat is off */
  /* (P-16: the crown a dome, not a lid with a point on it: the hair stands up there by less, its last rings draw together slowly, and to a
     height between the thick hair's and the thin's, so that neither a lock nor a bald brow's thin hair is drawn up into a point) */
  const RISE = 0.45, over = headAt(0.114, 0, 1, face, thick * 0.8), under = headAt(0.114, 0, -1, face, thick * 0.8);
  /* P-16: a lock combed forward from a crown of hair over a brow gone back (Toll's, Napoleon's, Alexander's) */
  const back = o.back ?? 0, sides = o.sides ?? 0;
  const lockHead = crown ? 0 : Math.min(1, 5 * (o.fringe ?? 0)) * Math.min(1, 2.5 * (o.bald ?? 0));
  /* (P-20: and the hair brushed back from a brow gone back covers the crown as the lock's does, so that no bare patch shows on the top;
     but it rises from its line as hair does, thin first: made thick at once, as a lock is, it stood up off the brow in a cliff with a dark
     crease in it) */
  const domeHead = crown ? 0 : Math.max(lockHead, Math.min(1, 2 * back));
  let whorl: P3 = [0, over[1] + 0.5 * RISE * thick - 0.0032, (over[2] + under[2]) / 2];
  /* P-20: near by, combed hair (strands) lies in short waves: crests across its way back, every one and a half to two centimetres,
     a millimetre high, not in a row (Vendramini's and Cardelli's Kutuzov); by (c, s, y), so that a ribbon laid on it follows it */
  const waved = (o.strands ?? 0) > 0 && fine && strands;
  const waveAt = (c: number, s: number, y: number): number => !waved ? 0 : (o.strands ?? 0) * 0.0011
    * Math.sin(s * 0.09 * Math.sqrt(Math.max(0, 1 - ((y - 0.03) / 0.1) ** 2)) * 380 + 1.7 * Math.sin(y * 140 + c * 3 + seed) + seed * 2.3);
  const sheetAt = (u: number, v: number): P3 => {
    const t = hairTurn(u), [c, s] = round(t), low = line(c, s), hi = top(c, s), y = low < hi - 0.003 ? low + (hi - low) * rise(v) : hi - 0.003 * (1 - v);
    /* (P-16: a bearing where no hair grows meets the crown's whorl under the skin, not over it: drawn up to it from under the skin of a
       bald brow, it stood out over the crown as a point) */
    if (v >= 1 && !crown) return low < hi - 0.003 ? whorl : [whorl[0], whorl[1] - 0.5 * RISE * thick - 0.004, whorl[2]];
    /* thick on the crown, thinning to nothing at its lines; where there is no hair the surface lies under the skin */
    /* P-8: the hair comes out of the skin over a wider band, so that its edge lies close to the skin and is not a cliff */
    /* (P-16: and stands off the skin only where it has grown thick: thin hair standing off it was seen through at the head's outline, and
       against a dark room read as black holes at the temples and the crown) */
    /* (only over the brow, the temples and a bald crown: at the nape and behind the ears the thin hair stands off as before, else it lay
       under the nape's skin and the hair came out of it with a blunt edge, like a helmet's, stepped at the sides) */
    /* (P-16: where a lock is combed forward from the crown over a brow gone back, the hair there is the crown's own, thick soon after its
       line: thin up to the top, it went in under the dome's skin as the rings drew together, and the lock stood alone on the bare brow) */
    const lockUp = lockHead * bell(c, 0, 0.45) * smooth(0.3, -0.6, s), span = hi - low;
    const kA = low + 0.75 * band(c, s) * (1 - smooth(0.05, 0.4, s)), kB = kA + 0.03 - 0.012 * fringe * bell(c, 0, 0.4);
    const k0 = Math.min(kA, kA + (low + 0.12 * span - kA) * lockUp), k1 = Math.min(kB, kB + (low + 0.5 * span - kB) * lockUp);
    const k = low < hi - 0.003 ? smooth(k0 - 0.002, k1, y) ** 1.3 * (crown ? smooth(hi + 0.004, hi - 0.018, y) : 1) : 0;
    /* the parting thins the hair along its line, but does not cut a notch into the hairline over the brow */
    const parted = (1 - 0.55 * Math.abs(o.part ?? 0) * bell(c, 0.32 * Math.sign(o.part ?? 1), 0.035) * smooth(0, 0.06, y) * smooth(0.3, -0.2, s) * smooth(low + 0.01, low + 0.035, y))
      * (1 - 0.6 * (o.centre ?? 0) * bell(c, 0, 0.03) * smooth(0.02, 0.07, y) * smooth(0.3, -0.2, s));
    /* P-8: where hair grows its first row lies just over the skin, so the line of the hair is the surface's own smooth edge and not
       the jagged meeting of two meshes; where none grows the surface lies under the skin */
    /* (P-16: about and behind an ear that is shown the hair lies close to the skull, below a finger over the ear's top, so that the ear
       stands whole over it and the hair goes on behind it, as short hair lies there) */
    const flat = (o.ears ?? 0) < 0.5 ? 1 - 0.7 * aroundEar(c, s) * smooth(0.036, 0.014, y) : 1;
    const p = headAt(y, c, s, face, (low < hi - 0.003 ? 0.0005 : -0.002) + lift * k * flat + (thick * k * (1 + 0.06 * strand(t * TAU, y) * smooth(low + 0.004, low + 0.03, y)) + 0.0045 * curl * k * curls(t * TAU, y) * smooth(low + 0.004, low + 0.03, y) + k * (rollAt(c, s, y) + upAt(c, s, y, low) + sideAt(c, s, y) + waveAt(c, s, y) * smooth(low + 0.006, low + 0.025, y) + lumpAt(t * TAU, y) * smooth(low + 0.005, low + 0.02, y))) * (0.8 + 0.2 * Math.max(0, y / 0.1)) * parted * flat);
    /* a lock combed forward stands a little off the brow */
    const fwd = fringe * bell(c, 0, 0.4) * smooth(0.1, -0.7, s) * smooth(0.075, 0.03, y) * 0.004 * k;
    /* S-9: over a whole crown the last ring draws together into a point, else a coin of bare skin is seen from above */
    const shut = crown || low >= hi - 0.003 ? 0 : smooth(0.096, 0.1125, y) ** 1.6;
    /* (P-16: the hair stands up off the crown only where it is thick: at the edge of a bay going back nearly to the crown it stood 7 mm off
       the skin, and its dark underside was seen there from the front) */
    /* (P-16: and where the crown is hair over a brow gone back, the rings drawn together keep to the dome: drawn straight in, the brow's
       side of them went in under the skin, and behind the lock combed forward the bare skin of the top was seen) */
    const r0 = Math.hypot(p[0], p[2] - 0.006), dome = domeHead * r0 * r0 * (1 - (1 - 0.93 * shut) ** 2) / 0.4;
    return [p[0] * (1 - 0.93 * shut), p[1] + RISE * thick * smooth(0.06, 0.112, y) * (1 - crown) * (k + (0.5 - k) * shut) - (0.0024 + 0.0065 * Math.min(1, o.bald ?? 0) * (1 - domeHead)) * shut + dome, p[2] - fwd + 0.93 * (0.006 - p[2]) * shut];
  };
  /* (P-16: and round a bald brow the crown goes in under the skin, so that the top of the head is its own round skin: there the scalp of
     the near head lies over our skull, and the rings drawn together came out through it as a white point; not where a lock is combed
     forward from the crown: there the skin lies on our skull under the crown's hair, heads.ts) */
  /* (P-16: the whorl is where the last rings come to, on average, and a hair below them: set over the thick hair's height, it stood up
     over a crown of thin hair round a bald brow as a white point) */
  if (!crown) {
    let n = 0, wx = 0, wy = 0, wz = 0;
    for (let i = 0; i < 64; i++) {
      const u = (i + 0.5) / 64, [c, s] = round(hairTurn(u));
      if (line(c, s) >= top(c, s) - 0.003) continue;
      const q = sheetAt(u, 0.999); wx += q[0]; wy += q[1]; wz += q[2]; n++;
    }
    if (n) whorl = [wx / n, wy / n - 0.0006, wz / n];
  }
  const out = [surface(fine ? 60 : 44, fine ? 20 : 11, sheetAt,
  /* P-8: at its very line the hair is thinner and the skin shows through it: a little lighter there, not a dark rim */
  (u, v) => {
    /* H-10: locks are a little lighter or darker (the strands themselves are the stuff's, cloth.ts); at its line the hair thins and the skin comes
       through — a cropped nape fades upwards over two fingers, a brow in a few millimetres — so that no edge of a helmet is seen */
    const a = hairTurn(u) * TAU, w = (0.93 + 0.07 * strand(a, v * 0.1) + 0.1 * curl * curls(a, v * 0.1)) * (0.88 + 0.12 * v), s = Math.sin(a), short = cut === 'short' ? smooth(-0.1, 0.5, s) : 0;
    /* P-14: no edge like a helmet's or a cut wedge: the skin comes through wider where the line goes up at the temples, at the fringe's
       upper edge round a bald crown, and all over where the band of hair runs out to nothing at the temples */
    const t2 = hairTurn(u), [c2, s2] = round(t2), breadth = top(c2, s2) - line(c2, s2), ac2 = Math.sqrt(c2 * c2 + 0.006), temples = Math.min(1, (o.temple ?? 0) + (o.bald ?? 0) + crown) * bell(ac2, 0.6, 0.24) * smooth(-0.1, 0.4, s2);
    const fLow = 1 - smooth(0, 0.07 + 0.13 * short + 0.1 * temples, v), fTop = crown ? smooth(0.84, 1, v) * (0.75 + 0.25 * Math.sin(a * 29 + seed * 5)) : 0, fThin = crown ? smooth(0.032, 0.006, breadth) : 0;
    const f = toSkin && cut !== 'wig' ? (0.8 + 0.2 * Math.sin(a * 37 + seed * 9)) * Math.max(fLow, fTop, fThin) * (strands ? 0.4 : 1) : 0;
    return f ? [w + (toSkin![0] - w) * f, w + (toSkin![1] - w) * f, w + (toSkin![2] - w) * f] : w;
  }, { least: crown ? 11 : 7, around: crown ? 36 : 6, ...(strands ? { thin: (u: number, v: number): number => {
    const t = hairTurn(u), [c, s] = round(t), low = line(c, s), hi = top(c, s);
    if (low >= hi - 0.003) return 1;
    const y = low + (hi - low) * rise(v), d = across(t, y - low, line), e = crown ? across(t, hi - y, top) : 1;
    /* the whole band runs out at the temples: thinner there all over */
    return Math.max(1 - smooth(0, band(c, s), d), crown ? 1 - smooth(0, topBand, e) : 0, smooth(0.02, 0.004, hi - low));
  } } : {}) })];
  if (cut === 'bun') out.push(...knotOf(o));
  /* P-11: near by, a known face's hair ends in locks, not in the edge of a cap: at the temples, before the ears and over the brow each
     lock lies on the hair and runs out past its edge by a few millimetres, the way the hair is combed (down, and forward where it is
     brought forward), and curls where the hair curls */
  /* (off for now: laid over the hair a lock stood off it in a sliver and showed its dark underside; drawn at the edge only they still read as tufts) */
  if (LOCKS && fine && detail >= 1 && cut !== 'wig') {
    const N = 130, fwd = 0.25 + 0.9 * crown + 0.6 * fringe, step = 0.0015;
    const inHair = (y: number, a: number): boolean => { const c = Math.cos(a), sn = Math.sin(a); return y > line(c, sn) && y < top(c, sn) - 0.002; };
    for (let i = 0; i < N; i++) {
      const r1 = own(seed * 3.1 + i * 1.37), r2 = own(seed * 1.7 + i * 2.91), r3 = own(seed * 0.7 + i * 4.13);
      const t0 = (i + 0.5 + 0.8 * (r1 - 0.5)) / N, [c0, s0] = round(hairTurn(t0)), low = line(c0, s0), hi = top(c0, s0);
      /* the front half, and all round a fringe left about a bald crown, which comes out under a cap behind too */
      if (low >= hi - 0.006 || (s0 > 0.3 && !crown)) continue;
      /* the way the hair goes from here: down, and to the face as it is brought forward; a curl turns it about */
      const a0 = Math.atan2(s0, c0), toFront = Math.sign(-Math.PI / 2 - a0 || 1) * (Math.abs(a0 + Math.PI / 2) > 0.15 ? 1 : 0), phase = r1 * TAU;
      const path: [number, number][] = [];
      let y = low + (hi - low) * (0.15 + 0.35 * r2), a = a0, out_ = -1;
      /* behind, round a bald crown, the hair comes out under a cap longer, in thick locks over the collar */
      const further = 0.0012 + 0.0022 * r3 + 0.003 * fringe + 0.004 * crown * smooth(0.1, 0.6, s0);
      for (let k = 0; k < 60 && (out_ < 0 || (k - out_) * step < further); k++) {
        path.push([y, a]);
        const turn = curl * 1.3 * Math.sin(k * 0.55 + phase), d = Math.hypot(1, fwd), dy = (Math.cos(turn) - fwd * toFront * Math.sin(turn) * 0) / d, da = (fwd * toFront * Math.cos(turn) + Math.sin(turn)) / d;
        y -= step * dy * (0.75 + 0.5 * r3); a += (step * da) / 0.075;
        if (out_ < 0 && !inHair(y, a)) out_ = k;
      }
      if (out_ < 0 || path.length < 4) continue;
      /* only the end of the lock is drawn: from a few millimetres inside the hair's edge, where the hair is thin and lies on the skin, out
         past it; laid over the full hair a lock stood off it in a sliver and showed its dark underside */
      const keep = path.slice(Math.max(0, out_ - Math.round((0.003 + 0.004 * curl) / step))), n = keep.length - 1, half = 0.0026 + 0.002 * r2;
      if (n < 2) continue;
      out.push(surface(1, 10, (u, v) => {
        const j = v * n, j0 = Math.min(n - 1, Math.floor(j)), f = j - j0, py = keep[j0]![0] + (keep[j0 + 1]![0] - keep[j0]![0]) * f, pa = keep[j0]![1] + (keep[j0 + 1]![1] - keep[j0]![1]) * f;
        /* as thick as the hair under it is there (thinner to the top of a fringe left about a bald crown), just over it */
        const c = Math.cos(pa), sn = Math.sin(pa), lo = line(c, sn), up = top(c, sn), kk = smooth(lo - 0.002, lo + 0.03, py) ** 1.3 * (crown ? smooth(up + 0.004, up - 0.018, py) : 1);
        /* a lock is a band of hair, not a spike: it narrows only a little to its rounded end */
        const w = (half * (1 - 0.35 * v ** 2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.85) / 0.15) ** 2)) * (u - 0.5) * 2) / 0.075;
        return headAt(py, Math.cos(pa + w), Math.sin(pa + w), face, 0.0009 + lift * kk + thick * kk * 1.06 + 0.0014 * curl * (1 - v));
      /* coloured as the hair's own edge is: where a lock runs out past the line it thins and the skin shows through it */
      }, (_u, v) => {
        const w = 0.9 + 0.12 * r2, f = toSkin ? 0.5 * smooth(0.55, 1, v) : 0;
        return f ? [w + (toSkin![0] - w) * f, w + (toSkin![1] - w) * f, w + (toSkin![2] - w) * f] : w;
      }, { open: true }));
    }
  }
  /* P-20: a head of curls: lumps of curled hair on the hair itself, in three rows from the temple back past the ear and lower toward the
     nape, each turned back and a little up, as the hair is swept back; lumpy, with a groove wound round it, lighter where it faces up */
  const curlK = o.curls ?? 0;
  if (curlK > 0 && fine && cut !== 'wig') {
    const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = (a: P3): P3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    for (const side of [-1, 1]) for (let row = 0; row < 4; row++) for (let j = 0; j < 12; j++) {
      const r1 = own(seed * 2.3 + side * 5.1 + row * 3.7 + j * 1.9), r2 = own(seed * 4.1 + side * 1.3 + row * 7.3 + j * 2.7), r3 = own(seed * 0.9 + side * 3.3 + row * 1.1 + j * 5.3);
      const a = ((54 + j * 10.5 + (row % 2) * 5 + 6 * (r1 - 0.5)) * Math.PI) / 180, c = side * Math.sin(a), s = -Math.cos(a);
      const y = 0.014 + row * 0.0135 + 0.005 * (r2 - 0.5) - 0.01 * smooth(1.6, 2.8, a);
      if (y < line(c, s) + 0.005 || y > top(c, s) - 0.01) continue;
      const P = headAt(y, c, s, face, thick * 0.55), n = unit(sub(headAt(y, c, s, face, thick + 0.01), headAt(y, c, s, face, thick)));
      const a2 = a + 0.05, fwdB = unit(sub(headAt(y, side * Math.sin(a2), -Math.cos(a2), face, thick), headAt(y, c, s, face, thick)));
      const up0 = unit(cross(n, fwdB)), up = up0[1] < 0 ? ([-up0[0], -up0[1], -up0[2]] as P3) : up0;
      const b = unit([fwdB[0] + 0.4 * up[0], fwdB[1] + 0.4 * up[1], fwdB[2] + 0.4 * up[2]]), u2 = unit(cross(n, b)), uu = u2[1] < 0 ? ([-u2[0], -u2[1], -u2[2]] as P3) : u2;
      const k = curlK * (0.85 + 0.3 * r3) * (1 - 0.12 * row / 3), Rb = 0.016 * k, Ru = 0.0115 * k, Rn = 0.0085 * k, ph = r1 * TAU;
      out.push(surface(14, 9, (u, v) => {
        const th = v * Math.PI, fi = u * TAU, m = 1 + 0.07 * Math.sin(4 * fi + 2 * th + ph) + 0.06 * Math.sin(3 * fi + 5 * th + 2 * ph) + 0.03 * Math.sin(8 * fi - 3 * th);
        const dx = Math.sin(th) * Math.cos(fi) * Rb * m, dy = Math.sin(th) * Math.sin(fi) * Ru * m, dz = Math.cos(th) * Rn * m;
        return [P[0] + dx * b[0] + dy * uu[0] + dz * n[0], P[1] + dx * b[1] + dy * uu[1] + dz * n[1], P[2] + dx * b[2] + dy * uu[2] + dz * n[2]];
      }, (u, v) => (0.82 + 0.07 * Math.sin(3 * u * TAU + 5 * v * Math.PI + ph)) * (0.85 + 0.15 * smooth(1, 0.2, v))));
    }
  }
  /* P-20: combed hair laid over the cap as ribbons: each a thin sheet a finger wide lying a millimetre over the hair, of separate strands
     near by (cloth.ts, code RIBBON: the strands run along the ribbon, the way it is combed), sparse at its edges and its ends so that
     the cap and the next ribbon show through it; in soft short waves. The brow is left high and bare, the hair going back from its
     line over the crown, fuller at the temples and behind the ears, never over the ear (Kutuzov on Vendramini's, Hopwood's and Cardelli's
     plates). They take the place of round locks, which near by read as cut paper and broken stone */
  const ribK = o.strands ?? 0;
  if (ribK > 0 && fine && strands && combed) {
    /* the cap's own height over the skin at (c, s, y), as sheetAt lays it (without its parting and curls), for a ribbon laid on it */
    const capOff = (c: number, s: number, y: number): number => {
      const low = line(c, s), hi = top(c, s);
      if (!(low < hi - 0.003)) return -0.002;
      const t = Math.atan2(s, c) / TAU, lockUp = lockHead * bell(c, 0, 0.45) * smooth(0.3, -0.6, s), span = hi - low;
      const kA = low + 0.75 * band(c, s) * (1 - smooth(0.05, 0.4, s)), kB = kA + 0.03 - 0.012 * fringe * bell(c, 0, 0.4);
      const k0 = Math.min(kA, kA + (low + 0.12 * span - kA) * lockUp), k1 = Math.min(kB, kB + (low + 0.5 * span - kB) * lockUp);
      const k = smooth(k0 - 0.002, k1, y) ** 1.3 * (crown ? smooth(hi + 0.004, hi - 0.018, y) : 1);
      const flat = (o.ears ?? 0) < 0.5 ? 1 - 0.7 * aroundEar(c, s) * smooth(0.036, 0.014, y) : 1;
      return 0.0005 + lift * k * flat + (thick * k * (1 + 0.06 * strand(t * TAU, y) * smooth(low + 0.004, low + 0.03, y)) + k * (rollAt(c, s, y) + upAt(c, s, y, low) + sideAt(c, s, y) + waveAt(c, s, y) * smooth(low + 0.006, low + 0.025, y)))
        * (0.8 + 0.2 * Math.max(0, y / 0.1)) * flat;
    };
    /* a ribbon along a path mid(v) = [a about the head from the front, y up it] of length len (m), 2·w0 wide; dense: how thick its hair
       is in its middle (0 … 1, none) */
    const ribbon = (k: number, mid: (v: number) => [number, number], len: number, side: number, w0: number, dense: number): void => {
      const r1 = own(seed * 1.9 + k * 3.7), r2 = own(seed * 5.3 + k * 1.3), ph = r1 * TAU, amp = 0.0006 + 0.0005 * r2;
      const g = surface(4, 18, (u, v) => {
        const [a, y] = mid(v), [a2, y2] = mid(Math.min(1, v + 0.02)), [a3, y3] = mid(Math.max(0, v - 0.02)), da = (a2 - a3) * 0.085, dy = y2 - y3, l = Math.hypot(da, dy) || 1;
        const across = (2 * u - 1) * w0 * (0.75 + 0.25 * Math.sin(Math.PI * Math.min(1, 0.15 + v))), aa = a - (dy / l) * across / 0.085, yy = y + (da / l) * across;
        const c = side * Math.sin(aa), sn = -Math.cos(aa);
        /* (laid a millimetre over the cap, a little higher in its middle, in short waves along it) */
        const up = 0.0009 + 0.0005 * (1 - (2 * u - 1) ** 2) + amp * (0.5 + 0.5 * Math.sin(ph * 1.7 + v * TAU * 2.2)) * Math.sin(Math.PI * v);
        return headAt(yy, c, sn, face, capOff(c, sn, yy) + up);
      }, (u) => (0.9 + 0.08 * Math.sin(u * 7 + ph)) * (0.94 + 0.08 * r2), { open: true, least: 18, around: 4,
        thin: (u, v) => RIBBON + Math.min(0.999, Math.max(dense + (1 - dense) * Math.abs(2 * u - 1) ** 1.6, 1 - smooth(0, 0.18, v), smooth(0.7 + 0.15 * r1, 1, v))) });
      /* its own place across and along it, in metres, for its strands to run along it (cloth.ts); no skin painted on it (skinW.x 0) */
      const n = g.getAttribute('position').count, cols = 5, rows = n / cols, uv = new Float32Array(2 * n), w = new Float32Array(2 * n);
      for (let i = 0; i < n; i++) { uv[2 * i] = ((i % cols) / (cols - 1) * 2 - 1) * w0; uv[2 * i + 1] = Math.floor(i / cols) / (rows - 1) * len; w[2 * i + 1] = k % 23; }
      g.setAttribute('skinUv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('skinW', new THREE.BufferAttribute(w, 2)); g.userData.skinUv = true;
      out.push(g);
    };
    /* a lock from (a0, y0) to (a1, y1), swaying a little across its way (its short waves are in its strands, cloth.ts) */
    const lock = (k: number, a0: number, a1: number, y0: number, y1: number, side: number, w0: number, dense: number): void => {
      const ph = own(seed * 7.7 + k * 2.9) * TAU, len = Math.hypot((a1 - a0) * 0.085, y1 - y0), sway = (0.0012 + 0.0008 * own(seed + k * 4.1)) / 0.085;
      ribbon(k, (v) => [a0 + (a1 - a0) * v + sway * Math.sin(ph + v * 4.4), y0 + (y1 - y0) * v], len, side, w0, dense);
    };
    const D = Math.PI / 180;
    let k = 0;
    for (const side of [-1, 1]) {
      /* over the top: short hair back from the brow's thin line, in two rows that end apart, a little out to the side as they go */
      for (let row = 0; row < 2; row++) for (let j = 0; j < 7; j++) {
        const q = own(seed + side * 2.1 + j + row * 9), a = (3 + j * 7.5 + 3 * q + row * 3) * D, c = side * Math.sin(a), sn = -Math.cos(a), lo = line(c, sn), hi = Math.min(top(c, sn), 0.097);
        if (lo > hi - 0.03) continue;
        const y0 = row === 0 ? lo + 0.005 + 0.004 * q : lo + 0.022 + 0.008 * q, y1 = row === 0 ? Math.min(hi, y0 + 0.028 + 0.01 * q) : hi - 0.004 * q;
        if (y1 < y0 + 0.012) continue;
        lock(k++, a, a + (3 + 2 * j + 3 * q) * D, y0, y1, side, (0.0058 + 0.0016 * q) * ribK, 0.44 + 0.1 * q);
      }
      /* (none at the temples: there the cap is fuller, its strands back; laid over it, ribbons stood out in a dark smear over the ear) */
    }
    /* the cap's own strands run the way the ribbons are combed, back from the brow (cloth.ts RIBBON, by a place on lines of the same
       angle about the head's line front to back: HAIR_CAP tells the shader so, which waves them shorter and steeper on the sides and behind
       the ears); else on the side its strands, down, crossed the ribbons' */
    {
      const cap = out[0]!, pos = cap.getAttribute('position') as THREE.BufferAttribute, thin = cap.getAttribute('thin') as THREE.BufferAttribute | undefined, n = pos.count;
      /* (the crown rounded where the cap's rings close: they met there in a little cone, a sharp tooth on the head's line and a star of
         creases seen from above; a dome laid through the rings two and four centimetres out, its light falling as on a dome) */
      const nm = cap.getAttribute('normal') as THREE.BufferAttribute | undefined;
      let top = 0;
      for (let i = 1; i < n; i++) if (pos.getY(i) > pos.getY(top)) top = i;
      const px = pos.getX(top), pz = pos.getZ(top), R = 0.022, ring = (r0: number): number => {
        let sum = 0, cnt = 0;
        for (let i = 0; i < n; i++) { const r = Math.hypot(pos.getX(i) - px, pos.getZ(i) - pz); if (Math.abs(r - r0) < 0.15 * R && pos.getY(i) > pos.getY(top) - 0.05) { sum += pos.getY(i); cnt++; } }
        return cnt ? sum / cnt : pos.getY(top);
      };
      const y1 = ring(R), y2 = ring(2 * R), bend = Math.max(0, (y1 - y2) / (3 * R * R)), apex = y1 + bend * R * R;
      for (let i = 0; i < n; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), r = Math.hypot(x - px, z - pz), k = smooth(R, 0.3 * R, r);
        if (k <= 0 || y < apex - 0.03) continue;
        const yy = y + (apex - bend * r * r - y) * k;
        pos.setY(i, yy);
        if (nm) {
          const d = new THREE.Vector3(2 * bend * (x - px), 1, 2 * bend * (z - pz)).normalize(), o2 = new THREE.Vector3(nm.getX(i), nm.getY(i), nm.getZ(i));
          if (o2.y < 0) d.negate();
          o2.lerp(d, k).normalize(); nm.setXYZ(i, o2.x, o2.y, o2.z);
        }
      }
      if (thin) {
        const uv = new Float32Array(2 * n), w = new Float32Array(2 * n);
        for (let i = 0; i < n; i++) {
          const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), f = Math.atan2(x, y - 0.03);
          uv[2 * i] = 0.085 * f; uv[2 * i + 1] = z; w[2 * i + 1] = HAIR_CAP;
          thin.setX(i, RIBBON + Math.min(0.999, thin.getX(i)));
        }
        cap.setAttribute('skinUv', new THREE.BufferAttribute(uv, 2)); cap.setAttribute('skinW', new THREE.BufferAttribute(w, 2)); cap.userData.skinUv = true;
      }
    }
  }
  return out;
}

/** The shape of a beard: how far round the jaw it goes (`span`, 1 — ear to ear), how thick it stands (1), cheeks shaved with the chin
 *  (`chops`: the whiskers grown down to the moustache, as Alexander II wore them), a point at the chin (0..1), its spread below (0..1). */
export interface BeardStyle { span?: number; thick?: number; chops?: boolean; point?: number; spread?: number }
/** A beard along the jaw, `len` metres below the chin, and the moustache that joins it; or the moustache alone. */
export function beardOf(face: Face, len: number, seed: number, o: BeardStyle = {}, tash: TashStyle = {}): THREE.BufferGeometry[] {
  const strand = (a: number, y: number): number => Math.sin(a * 27 + seed * 3 + y * 60) * 0.5 + Math.sin(a * 15 - y * 90) * 0.5, out = [moustacheOf(face, tash.k ?? 1, seed, tash)];
  const span = o.span ?? 1, th = o.thick ?? 1, point = o.point ?? 0, spread = o.spread ?? 0;
  if (len > 0) out.push(surface(34, 14, (u, v) => {
    /* round the front half of the jaw, ear to ear */
    const a = Math.PI * (1.5 + (u - 0.5) * 0.96 * span), c = Math.cos(a), s = Math.sin(a), mid = Math.abs(c), top = -0.07 + 0.072 * smooth(0.5, 0.97, mid) + 0.012 * bell(mid, 0.45, 0.16);
    const bottom = o.chops ? -0.07 - 0.012 * (1 - mid) : -0.1125, y = top + (bottom - top) * Math.min(1, v * 1.25), k = Math.sin(Math.min(1, v * 1.6) * Math.PI / 2) * smooth(1.02, 0.86, mid) * (o.chops ? 1 - 0.6 * smooth(0.7, 1, v) : 1), p = headAt(y, c, s, face, 0.0012 + 0.0155 * th * k * (1 + 0.16 * strand(a, v)));
    const drop = smooth(0.55, 1, v) * len * (1 - 0.75 * mid ** 1.5) * (1 - point * 0.6 * smooth(0, 0.5, mid)), wide = 1 + spread * 0.5 * smooth(0.5, 1, v);
    /* whiskers keep to the cheek down to the jaw: no gathering under the chin */
    if (o.chops) return [p[0], p[1] - drop * 0.4, p[2]];
    return [p[0] * (1 - (0.35 - 0.3 * spread) * smooth(0.75, 1, v) - 0.4 * point * smooth(0.6, 1, v)) * wide, p[1] - drop, p[2] + 0.02 * smooth(0.8, 1, v) - spread * 0.012 * smooth(0.6, 1, v)];
  }, (u, v) => 0.85 + 0.2 * strand(u * 3, v), { open: true, ...(o.chops ? { keep: (u: number) => Math.abs(u - 0.5) > 0.2 } : {}),
    /* L-62: it thins out over the cheek and before the ear, and its lower end is of single hairs */
    thin: (u, v) => Math.max(1 - smooth(0, 0.16, v), 1 - smooth(0, 0.05, Math.min(u, 1 - u)), 0.85 * smooth(0.8, 1, v), o.chops ? 1 - smooth(0.2, 0.26, Math.abs(u - 0.5)) : 0) }));
  return out;
}
/** A moustache's breadth (`k`, 1), how far its ends hang down past the mouth (`droop`), how thick it is (1). */
export interface TashStyle { k?: number; droop?: number; thick?: number; fall?: number }
/* (P-16: it thins out to nothing at its upper and lower edges too: three quarters thin there, it ended in a cut edge, a strip of hair) */
/* (P-17: it grows from under the nose, and its thickness takes it down toward the mouth: a thin one is clipped short over the lip, a
   thick one hangs over it; drawn about its middle, a thin one began some millimetres under the nose and lay on the lip as a strip) */
export function moustacheOf(face: Face, k: number, seed: number, o: TashStyle = {}): THREE.BufferGeometry {
  const droop = o.droop ?? 0, th = o.thick ?? 1;
  return surface(20, 6, (u, v) => {
    const e = Math.abs(u * 2 - 1), x = (u * 2 - 1) * 0.034 * k, tall = 0.013 * (1 - 0.75 * (u * 2 - 1) ** 2);
    const y = -0.0455 - (o.fall ?? 0.012) * e ** 1.6 - 0.02 * droop * e ** 2.2 + 0.5 * tall - (1 - v) * tall * th, q = x / (0.0605 * face.jaw), c = q, s = -Math.sqrt(Math.max(0.04, 1 - q * q));
    const p = headAt(y, c, s, face, 0.006 * th * Math.sin(v * Math.PI));
    return p;
  }, (u, v) => 0.9 + 0.16 * Math.sin(u * 50 + v * 3 + seed), { open: true, thin: (u, v) => Math.max(Math.abs(2 * v - 1) ** 2.5, 1 - smooth(0, 0.12, Math.min(u, 1 - u))) });
}

/** A pince-nez on the bridge of the nose: two oval rims of thin metal and the spring between them. */
export function pinceNez(face: Face): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [], r = eyeAt(face, 1), l = eyeAt(face, -1), z = Math.min(r.z, l.z) - 0.012;
  for (const e of [r, l]) out.push(new THREE.TorusGeometry(0.0145, 0.0011, 4, 18).scale(1.12, 0.92, 1).translate(e.x, e.y, z));
  out.push(new THREE.TorusGeometry(0.0062, 0.0009, 4, 8, Math.PI).translate(0, r.y + 0.004, z - 0.002));
  return out;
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
    /* below the jaw it hangs from the ears to the neck; at the crown it closes */
    const t = Math.min(1, v / 0.16), shut = Math.sin((t * Math.PI) / 2);
    /* over the crown the cloth lies on the hair, a finger above the skull, and closes at the very top (seen when the head is bowed) */
    const top = v > 0.999 ? 0 : 1, lift = (0.008 + thick) * smooth(0.06, 0.112, y);
    return [p[0] * shut * top, y + lift + (0.006 + 0.4 * thick) * (1 - t) ** 2, p[2] * shut * top + 0.008 * (1 - shut)];
  }, (u, v) => (0.88 + 0.1 * Math.sin(u * 44 + v * 9 + seed)) * (0.8 + 0.2 * smooth(0, 0.3, v)));
}

/** A kerchief folded in a triangle and tied under the chin, about the middle of the head: the cloth over the crown, its two sides drawn in
 *  along the jaw to the knot, the point (`pad` further out over a thick coat) that lies between the shoulder blades, the knot and its two ends. */
export function kerchief(face: Face, seed: number, pad = 0): THREE.BufferGeometry[] {
  const out = [veilOf(face, 0.012, 0.05, -0.085, -0.115, seed)], ply = (x: number): number => Math.sin(x + seed);
  for (const side of [-1, 1]) out.push(surface(16, 8, (u, v) => {
    /* u: from the brow, where it comes out from under the cloth of the crown, down along the cheek to the knot; v: from the face's edge back to the nape.
       It lies on the head as far as the jaw, then the two sides are drawn together */
    const q = side > 0 ? u : 1 - u, a = 0.8 + 0.42 * smooth(0, 0.5, q) - 0.3 * smooth(0.55, 0.8, q) + (1.15 - 0.2 * q) * v, y = 0.052 - 0.194 * q - (0.012 + 0.02 * q) * v, k = smooth(-0.05, -0.14, y);
    const lies = 0.0075 + 0.0115 * smooth(0.02, 0.2, q) + 0.005 * Math.sin(v * Math.PI) * q + 0.002 * ply(v * 12 + q * 5) * smooth(0.15, 0.5, q);
    const on = headAt(Math.max(y, -0.062), side * Math.sin(a), -Math.cos(a), face, lies), to: P3 = [side * (0.013 + 0.046 * smooth(0, 1, v)), -0.141 - 0.012 * v + 0.05 * (1 - q), -0.083 + 0.13 * v];
    const slack = 0.007 * Math.sin(v * Math.PI) * k;
    return [on[0] + (to[0] - on[0]) * k + side * slack, y + (to[1] - y) * k, on[2] + (to[2] - on[2]) * k];
  }, (u, v) => 0.84 + 0.12 * ply(v * 12 + (side > 0 ? u : 1 - u) * 5) + 0.06 * smooth(0, 0.2, v), { open: true }));
  const back = [[-0.01, 0.119], [-0.07, 0.112], [-0.12, 0.105], [-0.155, 0.112 + 0.6 * pad], [-0.19, 0.134 + pad], [-0.25, 0.163 + pad], [-0.32, 0.179 + pad], [-0.4, 0.183 + pad]] as const;
  const lies = (y: number): number => { let i = 1; while (i < back.length - 1 && back[i]![0]! > y) i++; const [y0, z0] = back[i - 1]!, [y1, z1] = back[i]!; return z0! + (z1! - z0!) * smooth(0, 1, (y0! - y) / (y0! - y1!)); };
  /* P-17: the cloth's folds on the back, fanning from where the two sides are drawn round the neck to the knot: a ridge and a hollow
     each, deepest a hand below the nape, gone at the point; a soft roll where the cloth turns from the head onto the back; and the
     hem, a rolled edge a little thicker and darker, along the triangle's two sides (smooth, it read as plaster from behind) */
  const fold = (x: number, v: number): number => Math.sin(Math.atan2(x * (1.1 - 0.6 * v), v + 0.32) * 5 + 1.3 * ply(v * 5) + seed) * smooth(0.06, 0.4, v) * (1 - smooth(0.7, 0.98, v));
  out.push(surface(12, 12, (u, v) => {
    /* round the back of the head and the neck between the two sides, then flat on the back */
    const x = u * 2 - 1, half = 0.15 * (1 - smooth(0.5, 1, v) ** 1.15) + 0.002, flat = smooth(0.34, 0.6, v), a = x * 1.42, y = -0.02 - 0.35 * v - 0.03 * x * x * (1 - v), z = lies(y);
    /* (P-17: and up to the nape it lies under the cloth of the crown, coming out from under its edge: round the neck there it stood
       off the head, and from behind the corner's top read as a collar on the head) */
    /* (round the neck it is drawn in to the neck, the sides pulled forward to the knot: as wide as the head there, it stood on the
       shoulders as a column) */
    const under = 1 - smooth(0.14, 0.34, v), ring = (0.92 + 0.08 * smooth(0, 0.16, v)) * (1 - 0.1 * under), neck = 1 - 0.2 * bell(v, 0.22, 0.13);
    const wide = (0.09 - 0.012 * smooth(0, 0.35, v)) * ring * neck, ripple = 0.0015 * ply(x * 13 + v * 7);
    const drape = 0.008 * fold(x, v) + 0.0035 * bell(v, 0.12, 0.05) * (1 - 0.5 * x * x) + 0.0025 * smooth(0.86, 0.97, Math.abs(x)) * smooth(0.25, 0.4, v) + ripple;
    return [wide * Math.sin(a) + (x * half - wide * Math.sin(a)) * flat, y, (0.012 + (z * ring - 0.012) * Math.cos(a)) * (1 - flat) + (z - 0.014 * x * x) * flat + drape];
  }, (u, v) => { const x = u * 2 - 1; return (0.88 + 0.13 * fold(x, v) + 0.03 * ply(x * 13 + v * 7)) * (1 - 0.18 * smooth(0.88, 0.97, Math.abs(x)) * smooth(0.25, 0.4, v)); }, { open: true }));
  /* the corner on the back goes with the shoulders, not with the head */
  out[out.length - 1]!.userData.falls = true;
  /* the knot and its ends */
  out.push(surface(8, 4, (u, v) => { const [c, s] = round(u), a = v * Math.PI, r = Math.sin(a); return [0.019 * c * r, -0.142 + 0.0125 * Math.cos(a), -0.083 + 0.0125 * s * r]; }));
  for (const side of [-1, 1]) out.push(surface(6, 4, (u, v) => {
    const x = u * 2 - 1, w = 0.006 + 0.017 * smooth(0, 0.6, v);
    return [side * (0.006 + 0.03 * v) + x * w, -0.146 - 0.078 * v + side * x * 0.012 * v, -0.086 - 0.026 * Math.sin(Math.min(1, v * 1.3) * 1.57) + 0.004 * x * x];
  }, (u, v) => 0.84 + 0.2 * Math.abs(u - 0.5) + 0.05 * v, { open: true }));
  return out;
}

/** The throat covered by the cloth of the head: from under the jaw down to the collar, in slack folds. About the middle of the head. */
export function wimple(seed: number): THREE.BufferGeometry {
  return surface(24, 6, (u, v) => {
    const [c, s] = round(u), fore = smooth(0.2, -0.8, s), top = -0.06 - 0.056 * fore, y = top + (-0.165 - top) * v, slack = 0.0035 * Math.sin(v * 15 + 2.4 * Math.abs(c) + seed) * smooth(0, 0.25, v);
    const w = 0.081 - 0.012 * fore + 0.026 * v * v + slack, d = 0.09 - 0.016 * fore + 0.012 * v * v + slack;
    return [c * w, y, 0.012 + s * d];
  }, (u, v) => 0.84 + 0.16 * Math.sin(v * 15 + 2.4 * Math.abs(Math.cos(u * TAU)) + seed));
}

/** A cloth on the shoulders, its lower edge at `low(a)` metres, open between the angles about the front: a shawl, a cloak. */
export function mantle(low: (a: number) => number, a0: number, a1: number, out: number, seed: number, slant = 0): THREE.BufferGeometry {
  return surface(36, 16, (u, v) => {
    const b0 = a0 + slant * smooth(0.08, 0.6, v), a = b0 + (a1 - b0) * u, c = Math.cos(a), s = Math.sin(a), y1 = low(a), y = 1.452 + (y1 - 1.452) * v, d = 1.452 - y, fold = Math.sin(a * 9 + seed * 5 + 0.6 * Math.sin(v * 4)) * smooth(0.05, 0.7, d);
    /* from the neck over the arms, then straight down and a little outward */
    const w = 0.068 + 0.212 * smooth(-0.02, 0.115, d) + out * d, dep = 0.058 + 0.075 * smooth(-0.02, 0.15, d) + out * 0.9 * d, [x, z] = oval(c, s, w + 0.014 * fold, dep + 0.014 * fold, 2.1);
    return [x, y, z + 0.008];
  }, (u, v) => (1 + 0.24 * Math.sin((a0 + (a1 - a0) * u) * 9 + seed * 5 + 0.6 * Math.sin(v * 4)) * smooth(0.05, 0.5, v)) * (0.9 + 0.1 * v), { open: true });
}

/** The leg wrapped in linen from the ankle to under the knee, the cord of the bast shoe wound crosswise about it: the wraps, the cord. */
export function wraps(side: number, seed: number): THREE.BufferGeometry[] {
  const rows = [[0.06, 0.043, 0.05, 0.05], [0.12, 0.041, 0.045, 0.048], [0.2, 0.048, 0.047, 0.06], [0.3, 0.056, 0.052, 0.072], [0.37, 0.055, 0.054, 0.068], [0.4, 0.05, 0.05, 0.06]], at = (a: number, y: number, off: number): P3 => {
    const c = Math.cos(a), s = Math.sin(a); return [side * legX(y) + c * (read(rows, y, 1) + off), y, 0.004 + s * (read(rows, y, s < 0 ? 2 : 3) + off)]; };
  const cloth = surface(14, 16, (u, v) => at(u * TAU, 0.4 - 0.34 * v, 0.0025 * Math.sin((0.4 - 0.34 * v) * 150 + u * TAU + seed)), (u, v) => 0.9 + 0.12 * Math.sin((0.4 - 0.34 * v) * 150 + u * TAU + seed));
  const cord = (turn: number): THREE.BufferGeometry => surface(5, 44, (u, v) => { const y = 0.09 + 0.29 * v, p = at(turn * (v * TAU * 2.5) + (turn > 0 ? 0 : Math.PI), y, 0.004 + 0.003 * Math.cos(u * TAU)); return [p[0], p[1] + 0.004 * Math.sin(u * TAU), p[2]]; });
  return [cloth, cord(1), cord(-1)];
}

/** A round hat on the crown: a low band of curled lamb rising to its flat top; a bowler with its curled brim. Its foot is at the brow. */
export function lambCap(h: number, seed: number): THREE.BufferGeometry {
  return surface(26, 9, (u, v) => {
    const [c, s] = round(u), y = v < 0.7 ? (v / 0.7) * h : h + 0.006 * Math.sin(((v - 0.7) / 0.3) * Math.PI / 2), r = v < 0.7 ? 1.06 + 0.07 * Math.sin((v / 0.7) * Math.PI) : 1.06 * Math.cos(((v - 0.7) / 0.3) * Math.PI / 2) + 0.002, w = 0.0022 * Math.sin(u * 61 + v * 37 + seed);
    return [c * (0.094 * r + w), y - 0.01 * Math.max(0, -s) * (v < 0.7 ? 1 - v / 0.7 : 0), 0.004 + s * (0.112 * r + w)];
  }, (u, v) => 0.82 + 0.22 * Math.abs(Math.sin(u * 61 + v * 37 + seed)));
}
/** The tall cap of grey cloth of the Moscow militia (Viskovatov, part 18, plates 2527 and 2528): upright, as high as the face from brow to chin, hardly wider
 *  at the top; cloth without a stiffener, so its edge is round, its sides give a little and its top sinks. Its foot is at the brow. */
export function clothCap(h: number, seed: number): THREE.BufferGeometry {
  return surface(30, 15, (u, v) => {
    const [c, s] = round(u), wall = Math.min(1, v / 0.68), a = Math.max(0, (v - 0.68) / 0.32), edge = Math.min(1, a / 0.45), lid = Math.max(0, (a - 0.45) / 0.55);
    const give = 0.0032 * Math.sin(u * TAU * 2 + seed) * Math.sin(wall * 5 + seed * 1.7) + 0.0022 * Math.sin(wall * 11 + u * TAU * 3 + seed);
    const r = 1 + 0.07 * wall - 0.13 * (1 - Math.cos(edge * Math.PI / 2)) - 0.93 * lid, y = wall * (h - 0.014) + 0.014 * Math.sin(edge * Math.PI / 2) - 0.007 * lid + 0.005 * c * wall;
    return [c * (0.1 * r + give * (1 - lid)), y - 0.012 * Math.max(0, -s) * (1 - wall), 0.004 + s * (0.117 * r + give * (1 - lid))];
  }, (u, v) => 0.86 + 0.1 * Math.sin(u * 83 + v * 47 + seed) + (v < 0.06 ? -0.16 : 0));
}
export function bowler(): THREE.BufferGeometry[] {
  const crown = surface(26, 9, (u, v) => { const [c, s] = round(u), a = clamp01((v - 0.25) / 0.75) * Math.PI / 2, r = v < 0.25 ? 1 : Math.cos(a) ** 0.62 + 0.002, y = v < 0.25 ? v * 0.16 : 0.04 + 0.085 * Math.sin(a); return [c * 0.096 * r, y, 0.004 + s * 0.114 * r]; });
  const brim = surface(30, 5, (u, v) => { const [c, s] = round(u), k = v <= 0.5 ? v * 2 : 2 - v * 2, out = 0.045 * k; return [c * (0.093 + out), 0.002 + 0.02 * k * k * Math.abs(c) - 0.006 * k * Math.abs(s) + (v > 0.5 ? -0.004 : 0.004), 0.004 + s * (0.11 + out)]; });
  const ribbon = surface(26, 2, (u, v) => { const [c, s] = round(u); return [c * 0.0985, 0.004 + 0.026 * v, 0.004 + s * 0.1165]; });
  return [crown, brim, ribbon];
}

/** A lady's wide hat of about 1905–1914 (H-41): a broad brim that dips and lifts as it goes round, a shallow soft crown, a gathered band, and at the left side
 *  either a curled ostrich plume or a cluster of cloth flowers. Worn on hair put up, a little to one side. [the straw, the band, the trimming…] */
export function wideHat(seed: number, plume: boolean): THREE.BufferGeometry[] {
  const h = (k: number): number => { const x = Math.sin(seed * 3.17 + k * 12.9) * 43758.5; return x - Math.floor(x); }, wave = (a: number): number => 0.016 * Math.sin(a * 2 + 6 * h(1)) + 0.009 * Math.sin(a * 3 + 6 * h(2)), R = 0.115 + 0.03 * h(3);
  const crown = surface(28, 9, (u, v) => { const [c, s] = round(u), side = v < 0.55, t = side ? v / 0.55 : (v - 0.55) / 0.45, r = side ? 1 + 0.06 * t : 1.06 * Math.cos(t * Math.PI / 2) ** 0.7 + 0.002, y = side ? 0.055 * t : 0.055 + 0.028 * Math.sin(t * Math.PI / 2) - 0.012 * (1 - Math.cos(t * Math.PI / 2)); return [c * 0.104 * r, y, 0.004 + s * 0.12 * r]; });
  const brim = surface(44, 8, (u, v) => { const [c, s] = round(u), k = v <= 0.5 ? v * 2 : 2 - v * 2, out = R * k; return [c * (0.1 + out), 0.004 + k * k * wave(u * TAU) - 0.012 * k * k + (v > 0.5 ? -0.0035 : 0.0035), 0.004 + s * (0.116 + out)]; });
  const band = surface(30, 4, (u, v) => { const [c, s] = round(u), fold = 0.0025 * Math.sin(u * TAU * 9 + v * 4); return [c * (0.107 + fold), 0.004 + 0.034 * v, 0.004 + s * (0.123 + fold)]; });
  const trim: THREE.BufferGeometry[] = [];
  if (plume) for (let k = 0; k < 13; k++) { const t = k / 12, a = 2.5 + 2.3 * t, r = 0.118 + 0.05 * Math.sin(t * Math.PI), size = 0.036 * (0.55 + 0.75 * Math.sin((0.12 + 0.8 * t) * Math.PI)); trim.push(new THREE.SphereGeometry(size, 9, 7).scale(0.62, 0.8, 1.35).rotateX(0.5 * Math.sin(k * 2.1)).rotateY(-a).translate(Math.cos(a) * r, 0.055 + 0.022 * Math.sin(t * Math.PI * 1.2) - 0.02 * t * t, 0.004 + Math.sin(a) * r)); }
  else for (let k = 0; k < 9; k++) { const a = 2.2 + 0.34 * k + 0.2 * h(20 + k), r = 0.13 + 0.012 * (k % 2); trim.push(new THREE.SphereGeometry(0.019 + 0.007 * h(30 + k), 8, 6).scale(1, 0.75, 1).translate(Math.cos(a) * r, 0.026 + 0.012 * h(40 + k), 0.004 + Math.sin(a) * r)); }
  return [crown, brim, band, ...trim].map((g) => g.rotateZ(-0.06).rotateX(-0.05));
}

/** A top hat (H-22): an oval crown drawn in at the waist and flaring to a flat top with a soft edge, a brim curled up at the sides and dipping in
 *  front and behind, a ribbon. `tall` the crown's height (m), `flare` how much broader the top is than the waist, `worn` dents of an old one. */
export function topHat(tall: number, flare: number, worn: number, seed: number): THREE.BufferGeometry[] {
  const dent = (u: number, y: number): number => 1 - 0.05 * worn * (0.5 + 0.5 * Math.sin(u * 13 + seed)) * Math.sin(y * 40 + seed * 2 + u * 9);
  const crown = surface(30, 14, (u, v) => {
    const [c, s] = round(u), side = v < 0.72, t = side ? v / 0.72 : 1, w = 1 - 0.05 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 1.5) + flare * t * t, a = side ? 0 : (v - 0.72) / 0.28;
    const edge = a < 0.3 ? 1 - 0.05 * (1 - Math.cos(a / 0.3 * Math.PI / 2)) : 0.95 * (1 - (a - 0.3) / 0.7) + 0.001, y = side ? tall * t * 0.965 : a < 0.3 ? tall * (0.965 + 0.035 * Math.sin(a / 0.3 * Math.PI / 2)) : tall * (1 - 0.012 * (a - 0.3));
    const k = w * edge * dent(u * TAU, y);
    return [c * 0.096 * k, y, 0.004 + s * 0.114 * k];
  });
  const brim = surface(34, 6, (u, v) => { const [c, s] = round(u), k = v <= 0.5 ? v * 2 : 2 - v * 2, out = 0.05 * k; return [c * (0.093 + out), 0.002 + 0.034 * k * k * c * c - 0.012 * k * s * s + (v > 0.5 ? -0.0035 : 0.0035), 0.004 + s * (0.11 + out)]; });
  const ribbon = surface(28, 2, (u, v) => { const [c, s] = round(u); return [c * 0.0985, 0.004 + 0.03 * v, 0.004 + s * 0.1165]; });
  return [crown, brim, ribbon];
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

/** A strip of linen wound three times about the brow, each turn a little askew over the last, its end tucked in over the ear; the last piece is
 *  the stain that came through (schema 2.30, `Wears.bound`). At the height of a cap's band, clear of the hair. */
export function bandage(seed: number): THREE.BufferGeometry[] {
  const lean = Math.sin(seed) > 0 ? 1 : -1, turn = (tilt: number, back: number, out: number, y0: number, from = 0, span = 1): THREE.BufferGeometry => surface(Math.max(8, Math.round(34 * span)), 5, (u, v) => {
    const [c, s] = round(from + u * span), r = 1 + out + 0.035 * Math.sin(v * Math.PI) ** 0.5 + 0.006 * Math.sin(u * 40 + seed) * v;
    return [c * 0.0935 * r, y0 + 0.034 * (v - 0.5) + tilt * lean * c * 0.09 + back * s * 0.1, 0.002 + s * 0.1095 * r];
  }, (_u, v) => 0.8 + 0.2 * Math.sin(v * Math.PI), { open: true });
  return [turn(0.1, 0.12, 0.03, 0.062), turn(-0.12, 0.05, 0.055, 0.076), turn(0.03, -0.05, 0.075, 0.048), turn(0.03, -0.05, 0.085, 0.05, lean > 0 ? 0.62 : 0.8, 0.07)];
}

/** H-31: a coat worn open on a white waistcoat (the undress coat of the chasseurs of the Guard as Napoleon wore it): the breast turned back in two lapels
 *  from the collar, below them the edges fall away to the hips, between them the waistcoat to under the waist with its two points and its row of buttons.
 *  `waistcoat`, `edges` (the turned lapels and the rolled edges, of the coat's cloth), `piping` along the lapels, `buttons` on the waistcoat and the lapels (their
 *  places and size). It lies on the trunk (`trunkAt`), so a stout body carries it too. */
export function openCoat(seed: number): { waistcoat: THREE.BufferGeometry; edges: THREE.BufferGeometry[]; piping: THREE.BufferGeometry[]; buttons: P3[] } {
  const TOP = 1.425, LOW = 0.905;
  /* half the breadth of the opening, as an angle from the middle of the breast: hooked at the collar, a hand broad at the breast, two hands at the waist */
  const half = (y: number): number => 0.1 + 0.3 * smooth(1.41, 1.3, y) + 0.34 * smooth(1.28, 1.02, y) + 0.24 * smooth(1.04, 0.92, y);
  const on = (a: number, y: number, off: number): P3 => { const yy = Math.max(y, 0.93), [x, z] = trunkAt(yy, Math.sin(a), -Math.cos(a), off); return [x, y, z - 0.03 * Math.max(0, 0.93 - y)]; };
  const wrinkle = (a: number, y: number): number => Math.sin(y * 46 + 5 * Math.abs(a) + seed) * bell(y, 1.03, 0.06) + 0.6 * Math.sin(a * 14 + y * 21 + seed * 3) * bell(y, 1.18, 0.1);
  const waistcoat = surface(18, 22, (u, v) => {
    const k = u * 2 - 1, foot = LOW - 0.028 * bell(Math.abs(k), 0.42, 0.3) + 0.03 * smooth(0.1, 0, Math.abs(k)), y = foot + (TOP - foot) * v, a = k * (half(y) + 0.09);
    return on(a, y, 0.0045 + 0.0018 * wrinkle(a, y) + 0.004 * smooth(0.96, 0.91, y) + 0.007 * bell(y, 1.0, 0.045));
  }, (u, v) => { const k = u * 2 - 1, y = LOW + (TOP - LOW) * v; return (0.93 + 0.08 * wrinkle(k, y)) * (1 - 0.26 * smooth(0.7, 1, Math.abs(k))) * (1 - 0.14 * bell(k, 0.05, 0.05)); }, { open: true });
  const edges: THREE.BufferGeometry[] = [], piping: THREE.BufferGeometry[] = [], buttons: P3[] = [];
  /* the lapel's outer edge: a point near the shoulder, drawn in to nothing at the waist */
  const lap = (y: number): number => half(y) + 0.06 + 0.36 * smooth(1.05, 1.36, y) * (1 - smooth(1.385, 1.42, y) * 0.55);
  for (const side of [-1, 1]) {
    edges.push(surface(8, 20, (u, v) => {
      const y = 1.03 + (1.418 - 1.03) * v, q = side > 0 ? u : 1 - u, a = half(y) + (lap(y) - half(y)) * q;
      return on(side * a, y, 0.009 + 0.006 * Math.sin(Math.min(1, q * 1.15) * Math.PI) ** 0.5 + 0.0012 * wrinkle(a, y));
    }, (u, _v) => { const q = side > 0 ? u : 1 - u; return 1.12 - 0.3 * smooth(0.16, 0, q) - 0.16 * smooth(0.9, 1, q); }, { open: true }));
    /* the rolled edge of the coat from the breast to the hip */
    edges.push(surface(7, 18, (u, v) => {
      const y = 0.93 + (1.4 - 0.93) * v, [c, s] = round(side > 0 ? u : 1 - u), a = half(y), p = on(side * (a + 0.05 * c), y, 0.008 + 0.0065 * s);
      return p;
    }, (u) => 0.9 + 0.2 * Math.sin(u * TAU)));
    piping.push(surface(5, 20, (u, v) => {
      const y = 1.04 + (1.414 - 1.04) * v, [c, s] = round(side > 0 ? u : 1 - u);
      return on(side * (lap(y) + 0.016 * c), y, 0.0105 + 0.0028 * s);
    }));
    for (let i = 0; i < 6; i++) { const y = 1.105 + i * 0.052; buttons.push(on(side * (lap(y) - 0.075), y, 0.0165)); }
  }
  for (let i = 0; i < 9; i++) buttons.push(on(0.035, 0.955 + i * 0.05, 0.0075));
  return { waistcoat, edges, piping, buttons };
}

/** The stiff top of a tall boot: high before the knee, cut low behind it so that the leg can bend. */
export function bootTop(x: number, z: number, knee: number, bent = false): THREE.BufferGeometry {
  return surface(20, 7, (u, v) => {
    const [c, s] = round(u), top = bent ? knee - 0.022 - 0.05 * s : knee + 0.02 - 0.062 * s, low = knee - 0.085, y = low + (top - low) * v, k = 0.0595 + 0.013 * smooth(0, 0.6, v);
    return [x + c * k, y, z + s * k * 1.05 + 0.006 * (1 - v)];
  }, (_u, v) => 0.9 + 0.25 * v);
}
