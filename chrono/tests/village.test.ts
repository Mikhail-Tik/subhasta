/* field3d/village.ts (BOARD L-20): the villages of a field — izbas in two rows along a street, a church in its churchyard. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { church, type Faces, lot, settle, type Village, well } from '../src/field3d/village';

const flat = (): number => 0;
/** a sink that keeps the triangles */
const sink = (): Faces & { t: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] } => {
  const t: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [];
  const tri: Faces['tri'] = (a, b, c) => { t.push([a, b, c]); };
  return { t, tri, quad: (a, b, c, d, rgb, k) => { tri(a, b, c, rgb, k); tri(a, c, d, rgb, k); } };
};
const box = (t: [THREE.Vector3, THREE.Vector3, THREE.Vector3][]): THREE.Box3 => new THREE.Box3().setFromPoints(t.flat());
const V: Village = { x: 100, z: -50, houses: 14, church: true, yaw: 0.7 };

describe('a village of 1812', () => {
  it('keeps its houses off the street and one another, the church in the open between them', () => {
    const s = settle(V, flat);
    expect(s.lots).toHaveLength(14); expect(s.streets).toHaveLength(2); expect(s.wells).toHaveLength(2);
    const to = (p: { x: number; z: number }, a: { x: number; z: number }, b: { x: number; z: number }): number => {
      const ux = b.x - a.x, uz = b.z - a.z, t = Math.min(1, Math.max(0, ((p.x - a.x) * ux + (p.z - a.z) * uz) / (ux * ux + uz * uz)));
      return Math.hypot(p.x - a.x - ux * t, p.z - a.z - uz * t);
    };
    for (const l of s.lots) {
      for (const st of s.streets) for (let k = 1; k < st.length; k++) expect(to(l, st[k - 1]!, st[k]!)).toBeGreaterThan(6);
      expect(Math.hypot(l.x - V.x, l.z - V.z)).toBeGreaterThan(36);
      for (const q of s.lots) if (q !== l) expect(Math.hypot(q.x - l.x, q.z - l.z)).toBeGreaterThan(14);
    }
    expect(settle(V, flat)).toEqual(s);   // the same village every time
  });

  it('builds a house of whole faces turned outwards, within its lot and light', () => {
    for (let n = 0; n < 12; n++) {
      const m = sink(); lot(m, flat, 0, 0, 0, n * 7.3);
      const b = box(m.t);
      expect(m.t.length).toBeLessThan(1800);
      expect(b.min.x).toBeGreaterThan(-1.5); expect(b.max.x).toBeLessThan(44); expect(b.min.z).toBeGreaterThan(-7); expect(b.max.z).toBeLessThan(12.5);
      expect(b.max.y).toBeGreaterThan(4.5); expect(b.max.y).toBeLessThan(8);
      for (const [p, q, r] of m.t) expect(new THREE.Vector3().subVectors(q, p).cross(new THREE.Vector3().subVectors(r, p)).length()).toBeGreaterThan(1e-6);
      /* the izba's street wall (x = 0) looks to the street */
      const front = m.t.filter((t) => t.every((p) => Math.abs(p.x) < 1e-6 && Math.abs(p.z) < 4)).map(([p, q, r]) => new THREE.Vector3().subVectors(q, p).cross(new THREE.Vector3().subVectors(r, p))).filter((c) => c.length() > 3).map((c) => c.x);   // the backs of the casings lie on it too
      expect(front.length).toBeGreaterThan(2); expect(front.every((x) => x < 0)).toBe(true);
    }
  });

  it('raises a church with its altar to the east and its belfry to the west, and a well', () => {
    const m = sink(); church(m, flat, 0, 0);
    const b = box(m.t), high = m.t.flat().filter((p) => p.y > 20);
    expect(b.max.y).toBeGreaterThan(24); expect(b.max.y).toBeLessThan(32);
    expect(m.t.length).toBeLessThan(6000);
    expect(high.some((p) => p.x < -15)).toBe(true); expect(high.some((p) => Math.abs(p.x) < 3)).toBe(true); expect(high.some((p) => p.x > 5)).toBe(false);
    const w = sink(); well(w, flat, 0, 0, 0);
    expect(box(w.t).max.y).toBeGreaterThan(5);
  });
});
