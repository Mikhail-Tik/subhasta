/* BOARD L-35, L-36: a living body as one form. The muscles are rounded volumes that run into each other (a smooth union of distances), and the
   skin is laid on that form: rings of points sent out from the body's own axes until they meet it, with the form's own slope as the normal.
   So the shoulder passes into the breast and the croup into the thigh with no seam. Used by the horse of the 1:1 scenes (room/horse.ts) and
   of the fields (field3d/geometry.ts). */
export type V3 = readonly [number, number, number];
/** a volume: a tapering limb from `a` to `b`, or an egg about `a` with the half-axes `e`; `k` — how softly it runs into the rest */
export interface Volume { a: V3; b?: V3; r0?: number; r1?: number; flat?: number; e?: V3; k: number }
export const limb = (a: V3, b: V3, r0: number, r1: number, k = 0.05, flat = 1): Volume => ({ a, b, r0, r1, k, flat });
export const egg = (a: V3, e: V3, k = 0.07): Volume => ({ a, e, k });

export const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };


/** how far the point is from the form, less than nothing inside it */
export function field(list: readonly Volume[], x: number, y: number, z: number): number {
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

/** a point of a smooth line through the given ones, and its direction (both in the plane of x = const) */
export function along(line: readonly V3[], t: number): { p: V3; y: number; z: number } {
  const s = Math.min(line.length - 1.0001, Math.max(0, t * (line.length - 1))), i = Math.floor(s), f = s - i;
  const P = (k: number): V3 => line[Math.min(line.length - 1, Math.max(0, k))]!, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
  const at = (k: 0 | 1 | 2): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3);
  const go = (k: 1 | 2): number => 0.5 * (c[k] - a[k] + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f + 3 * (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f);
  const y = go(1), z = go(2), n = Math.hypot(y, z) || 1;
  return { p: [at(0), at(1), at(2)], y: y / n, z: z / n };
}
/** from inside the form outwards until its surface, at most `far` */
export function reach(list: readonly Volume[], p: V3, dx: number, dy: number, dz: number, far: number): number {
  let t = 0, inside = 0;
  const at = (q: number): number => field(list, p[0] + dx * q, p[1] + dy * q, p[2] + dz * q);
  for (let i = 0; i < 40; i++) {
    const d = at(t);
    if (d > 0.0015) {
      /* stepped over it: near the middle of a long egg the way out seems longer than it is; the skin lies between the last two steps */
      for (let k = 0, hi = t; k < 9; k++) { t = (inside + hi) / 2; if (at(t) > 0) hi = t; else inside = t; }
      return Math.min(far, inside);
    }
    if (d > -0.0008) break;
    inside = t; t += Math.max(0.001, -d * 0.85);
    if (t > far) { if (at(far) > 0.0015) { t = far; continue; } return far; }
  }
  return t;
}
/** which way the form faces at a point; `e` — how finely it is felt */
export function slope(list: readonly Volume[], x: number, y: number, z: number, e = 0.007): V3 {
  const gx = field(list, x + e, y, z) - field(list, x - e, y, z), gy = field(list, x, y + e, z) - field(list, x, y - e, z), gz = field(list, x, y, z + e) - field(list, x, y, z - e), n = Math.hypot(gx, gy, gz) || 1;
  return [gx / n, gy / n, gz / n];
}


/** a point of the skin: where it is and the form's slope there */
export interface Spot { p: V3; n: V3 }
/** The skin of the form `list` about an axis: `count` rings of `seg` points square to it, and at an end where it is `round` a fan of rings that
 *  closes over it (`count` as a list: where along the axis each ring stands); the normals are of the form `about`. An axis in the middle plane is laid for one half and mirrored; that of a limb (x > 0)
 *  never crosses the middle. A ring begins at the top, goes round by one side (x > 0) and ends below. */
export function rings(list: readonly Volume[], about: readonly Volume[], line: readonly V3[], count: number | readonly number[], seg: number, far: number, round: readonly [number, number]): Spot[][] {
  const middle = line[0]![0] === 0, rows: Spot[][] = [];
  const ring = (t: number, tilt: number): void => {
    const { p, y, z } = along(line, t), row: Spot[] = [], ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let i = 0; i < seg; i++) {
      if (middle && i > seg / 2) { const m = row[seg - i]!; row.push({ p: [-m.p[0], m.p[1], m.p[2]], n: [-m.n[0], m.n[1], m.n[2]] }); continue; }
      const a = (i / seg) * Math.PI * 2, up = Math.cos(a) * ct, dx = Math.sin(a) * ct, dy = up * -z + y * st, dz = up * y + z * st, r = reach(list, p, dx, dy, dz, !middle && dx < 0 ? Math.min(far, (p[0] - 0.004) / -dx) : far);
      const q: V3 = [p[0] + dx * r, p[1] + dy * r, p[2] + dz * r];
      row.push({ p: q, n: slope(about, ...q) });
    }
    rows.push(row);
  };
  for (let i = 0; i < round[0]; i++) ring(0, -(Math.PI / 2) * (1 - i / round[0]));
  for (let i = 0; i < (typeof count === 'number' ? count : count.length); i++) ring(typeof count === 'number' ? i / (count - 1) : count[i]!, 0);
  for (let i = 1; i <= round[1]; i++) ring(1, (Math.PI / 2) * (i / round[1]));
  return rows;
}
/** a closed loop round the form, square to its axis at `t`: where a strap lies, and which way is out */
export function loop(list: readonly Volume[], line: readonly V3[], t: number, seg: number, far: number): { at: V3[]; out: V3[]; along: V3 } {
  const { p, y, z } = along(line, t), at: V3[] = [], out: V3[] = [];
  for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2, dx = Math.sin(a), up = Math.cos(a), r = reach(list, p, dx, up * -z, up * y, far); at.push([p[0] + dx * r, p[1] + up * -z * r, p[2] + up * y * r]); out.push([dx, up * -z, up * y]); }
  return { at, out, along: [0, y, z] };
}
