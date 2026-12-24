/* field3d/room/sculpt.ts — a smooth body from a few rounded limbs: the distance to capsules of two radii, blended where they meet,
   and the skin of it taken on a grid (surface nets). For statues: a bronze has no seams between an arm and a shoulder. */

import * as THREE from 'three';

export type P3 = readonly [number, number, number];
/** a limb from a to b, its radius going from ra to rb, flattened along z by `flat` (1 — round) */
export interface Limb { a: P3; b: P3; ra: number; rb: number; flat?: number }

function limbDistance(l: Limb, x: number, y: number, z: number): number {
  const f = l.flat ?? 1, bx = l.b[0] - l.a[0], by = l.b[1] - l.a[1], bz = l.b[2] - l.a[2];
  const px = x - l.a[0], py = y - l.a[1], pz = z - l.a[2], d = bx * bx + by * by + bz * bz;
  const t = d > 0 ? Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / d)) : 0;
  return Math.hypot(px - bx * t, py - by * t, (pz - bz * t) / f) - (l.ra + (l.rb - l.ra) * t);
}
/** the blended distance: exponential union, `k` — how wide the limbs flow into one another, metres */
export const bodyDistance = (limbs: readonly Limb[], k: number) => (x: number, y: number, z: number): number => {
  let s = 0;
  for (const l of limbs) { const d = limbDistance(l, x, y, z); if (d < 8 * k) s += Math.exp(-d / k); }
  return s > 0 ? -k * Math.log(s) : 8 * k;
};

/** The skin: one vertex a cell that the surface crosses, at the mean of its crossings; normals from the distance itself. */
export function skin(dist: (x: number, y: number, z: number) => number, box: THREE.Box3, step: number): THREE.BufferGeometry {
  const s = box.getSize(new THREE.Vector3()), nx = Math.ceil(s.x / step) + 1, ny = Math.ceil(s.y / step) + 1, nz = Math.ceil(s.z / step) + 1;
  const o = box.min, v = new Float32Array(nx * ny * nz), at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[at(i, j, k)] = dist(o.x + i * step, o.y + j * step, o.z + k * step);
  const cell = new Int32Array(nx * ny * nz).fill(-1), pos: number[] = [], nor: number[] = [], idx: number[] = [];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]] as const;
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] as const;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, x = 0, y = 0, z = 0;
    for (const [a, b] of E) {
      const p = C[a]!, q = C[b]!, va = v[at(i + p[0], j + p[1], k + p[2])]!, vb = v[at(i + q[0], j + q[1], k + q[2])]!;
      if (va < 0 === vb < 0) continue;
      const t = va / (va - vb); n++;
      x += p[0] + (q[0] - p[0]) * t; y += p[1] + (q[1] - p[1]) * t; z += p[2] + (q[2] - p[2]) * t;
    }
    if (!n) continue;
    const X = o.x + (i + x / n) * step, Y = o.y + (j + y / n) * step, Z = o.z + (k + z / n) * step, e = step * 0.5;
    const g = new THREE.Vector3(dist(X + e, Y, Z) - dist(X - e, Y, Z), dist(X, Y + e, Z) - dist(X, Y - e, Z), dist(X, Y, Z + e) - dist(X, Y, Z - e)).normalize();
    cell[at(i, j, k)] = pos.length / 3; pos.push(X, Y, Z); nor.push(g.x, g.y, g.z);
  }
  /* a quad across every grid edge that the surface cuts, turned outwards */
  const quad = (a: number, b: number, c: number, d: number, out: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (out) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const h = v[at(i, j, k)]! < 0;
    if (h !== v[at(i + 1, j, k)]! < 0) quad(cell[at(i, j - 1, k - 1)]!, cell[at(i, j, k - 1)]!, cell[at(i, j, k)]!, cell[at(i, j - 1, k)]!, h);
    if (h !== v[at(i, j + 1, k)]! < 0) quad(cell[at(i - 1, j, k - 1)]!, cell[at(i - 1, j, k)]!, cell[at(i, j, k)]!, cell[at(i, j, k - 1)]!, h);
    if (h !== v[at(i, j, k + 1)]! < 0) quad(cell[at(i - 1, j - 1, k)]!, cell[at(i, j - 1, k)]!, cell[at(i, j, k)]!, cell[at(i - 1, j, k)]!, h);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/** A standing woman, draped to the feet, for a corner of a hall: `pose` 0 — her hands gather the cloth at her sides, 1 — a garland
 *  held before her, 2 — an apple in each lowered hand, 3 — one hand raised to the shoulder. A type of the time's bronzes, 1.6 m;
 *  no particular statue is copied. */
export function standingBronze(pose: 0 | 1 | 2 | 3, step = 0.027): THREE.BufferGeometry {
  const L: Limb[] = [
    { a: [0, 1.5, -0.022], b: [0, 1.565, -0.004], ra: 0.054, rb: 0.07 }, { a: [0, 1.545, 0.05], b: [0, 1.6, 0.03], ra: 0.06, rb: 0.062 },      // the head, the knot of hair
    { a: [0, 1.32, 0.012], b: [0, 1.46, 0.004], ra: 0.05, rb: 0.042 }, { a: [-0.15, 1.27, 0], b: [0.15, 1.27, 0], ra: 0.06, rb: 0.06 },       // the neck, the shoulders
    { a: [0, 1.05, 0], b: [0, 1.22, 0], ra: 0.125, rb: 0.14, flat: 0.72 }, { a: [-0.06, 1.16, -0.075], b: [0.06, 1.16, -0.075], ra: 0.055, rb: 0.055 },
    { a: [-0.07, 0.84, 0.01], b: [0.07, 0.84, 0.01], ra: 0.135, rb: 0.135, flat: 0.86 },                                                 // the hips
    { a: [-0.075, 0.78, 0], b: [-0.08, 0.42, -0.02], ra: 0.105, rb: 0.075 }, { a: [0.075, 0.78, 0], b: [0.09, 0.42, -0.045], ra: 0.105, rb: 0.075 },
    { a: [-0.08, 0.42, -0.01], b: [-0.08, 0.12, 0.02], ra: 0.078, rb: 0.062 }, { a: [0.09, 0.42, -0.035], b: [0.1, 0.12, 0.0], ra: 0.078, rb: 0.062 },
    { a: [-0.08, 0.07, 0.0], b: [-0.09, 0.05, -0.13], ra: 0.038, rb: 0.03 }, { a: [0.1, 0.07, -0.02], b: [0.12, 0.05, -0.15], ra: 0.038, rb: 0.03 },
    { a: [0, 0.8, 0.02], b: [0, 0.1, 0.03], ra: 0.11, rb: 0.13, flat: 0.7 }, { a: [-0.12, 0.7, 0.01], b: [-0.16, 0.08, 0.03], ra: 0.03, rb: 0.035 }, { a: [0.12, 0.7, 0.01], b: [0.17, 0.08, 0.02], ra: 0.03, rb: 0.035 },
  ];
  const arm = (s: number, e: P3, h: P3) => L.push({ a: [s * 0.18, 1.25, 0], b: e, ra: 0.05, rb: 0.04 }, { a: e, b: h, ra: 0.04, rb: 0.03 }, { a: h, b: [h[0], h[1] - 0.04, h[2] - 0.02], ra: 0.032, rb: 0.026 });
  if (pose === 0) { arm(-1, [-0.25, 1.0, 0.02], [-0.2, 0.78, -0.06]); arm(1, [0.25, 1.0, 0.02], [0.21, 0.78, -0.05]); }
  else if (pose === 1) {
    arm(-1, [-0.24, 1.02, -0.02], [-0.15, 0.94, -0.19]); arm(1, [0.24, 1.02, -0.02], [0.15, 0.94, -0.19]);
    for (let i = 0; i < 8; i++) { const t = i / 7, x = -0.15 + 0.3 * t, y = 0.9 - 0.2 * Math.sin(Math.PI * t); L.push({ a: [x, y, -0.2], b: [x + 0.012, y - 0.01, -0.2], ra: 0.03, rb: 0.026 }); }
  } else if (pose === 2) {
    arm(-1, [-0.25, 1.01, 0.0], [-0.24, 0.86, -0.16]); arm(1, [0.25, 1.01, 0.0], [0.24, 0.86, -0.16]);
    for (const s of [-1, 1]) L.push({ a: [s * 0.24, 0.88, -0.2], b: [s * 0.24, 0.885, -0.2], ra: 0.043, rb: 0.043 });
  } else { arm(-1, [-0.25, 1.0, 0.03], [-0.2, 0.77, -0.04]); arm(1, [0.27, 1.12, -0.1], [0.14, 1.3, -0.12]); }
  /* the plinth cast with her */
  const body = bodyDistance(L, 0.02), d = (x: number, y: number, z: number) => Math.min(Math.max(body(x, y, z), -y), Math.max(Math.hypot(x, z + 0.02) - 0.25, Math.abs(y - 0.02) - 0.025));
  return skin(d, new THREE.Box3(new THREE.Vector3(-0.38, -0.08, -0.32), new THREE.Vector3(0.38, 1.75, 0.28)), step);
}
