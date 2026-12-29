/* field3d/village.ts (BOARD L-20): the villages of a field — izbas in two rows along a street, a church in its churchyard. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { church, type Faces, lot, settle, type Village, well } from '../src/field3d/village';
import { buildRoads } from '../src/field3d/works';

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

  it('L-112: stands as it grew: the street bends, yards wall to wall or with a waste plot between, none inside another, as long as before', () => {
    const slope = (x: number, z: number): number => x * 0.01 + z * 0.02;
    let near = 0, wide = 0, back = 0, close = 0, bent = 0; const turns: number[] = [];
    for (let n = 0; n < 40; n++) {
      const v: Village = { x: n * 137 - 2000, z: n * 211 - 900, houses: 8 + (n % 5) * 3, church: n % 3 === 0, ...(n % 2 ? { yaw: n * 0.37 } : {}) }, s = settle(v, slope), per = Math.ceil(v.houses / 2);
      expect(s.lots).toHaveLength(v.houses); expect(s.wells).toHaveLength(Math.floor(v.houses / 7));
      const deep = v.houses <= 20 ? 41 : 19, on = (l: { x: number; z: number; yaw: number }, a: number, b: number) => ({ x: l.x + Math.cos(l.yaw) * a - Math.sin(l.yaw) * b, z: l.z + Math.sin(l.yaw) * a + Math.cos(l.yaw) * b });
      const within = (l: { x: number; z: number; yaw: number }, p: { x: number; z: number }): boolean => { const dx = p.x - l.x, dz = p.z - l.z, a = Math.cos(l.yaw) * dx + Math.sin(l.yaw) * dz, b = Math.cos(l.yaw) * dz - Math.sin(l.yaw) * dx; return a > -1 && a < deep && b > -4 && b < 12; };
      for (const l of s.lots) for (const q of s.lots) if (l !== q) for (let a = 0; a <= deep; a += 4) for (let b = -4; b <= 12; b += 4) expect(within(q, on(l, a, b))).toBe(false);
      /* the ruts are clear before every house, and none is far from them */
      const run = s.streets.flat();
      for (const l of s.lots) { const d = Math.min(...run.map((p) => Math.hypot(p.x - l.x, p.z - l.z))); expect(d).toBeGreaterThan(6.5); expect(d).toBeLessThan(24); if (d < 9.8) close++; if (d > 12.5) back++; }
      for (const row of [s.lots.slice(0, per), s.lots.slice(per)]) for (let i = 1; i < row.length; i++) {
        const g = Math.hypot(row[i]!.x - row[i - 1]!.x, row[i]!.z - row[i - 1]!.z); if (g < 20) near++; if (g > 30 && g < 70) wide++;
        turns.push(Math.abs(Math.atan2(Math.sin(row[i]!.yaw - row[i - 1]!.yaw), Math.cos(row[i]!.yaw - row[i - 1]!.yaw))));
      }
      const far = Math.max(...s.lots.map((l) => Math.hypot(l.x - v.x, l.z - v.z))); expect(far).toBeLessThan(((per - 1) / 2) * 24 + (v.church ? 45 : 0) + 24);
      const st = s.streets[0]!, a = st[0]!, z = st[st.length - 1]!, L = Math.hypot(z.x - a.x, z.z - a.z), off = Math.max(...st.map((p) => Math.abs((p.x - a.x) * (z.z - a.z) - (p.z - a.z) * (z.x - a.x)) / L)); if (off > 2) bent++;
      expect(settle(v, slope)).toEqual(s);
    }
    expect(near).toBeGreaterThan(60); expect(wide).toBeGreaterThan(40); expect(close).toBeGreaterThan(60); expect(back).toBeGreaterThan(40); expect(bent).toBeGreaterThan(24);
    expect(turns.filter((t) => t > 0.06).length).toBeGreaterThan(turns.length * 0.3);
  });

  it('builds a house of whole faces turned outwards, within its lot and light', () => {
    for (let n = 0; n < 12; n++) {
      const m = sink(); lot(m, flat, 0, 0, 0, n * 7.3);
      const b = box(m.t);
      /* L-108: with its beds, its woven fence, its firewood; a cart or logs may lie before the fence, well short of the ruts */
      expect(m.t.length).toBeLessThan(3300);
      expect(b.min.x).toBeGreaterThan(-3.6); expect(b.max.x).toBeLessThan(44); expect(b.min.z).toBeGreaterThan(-7); expect(b.max.z).toBeLessThan(12.8);
      expect(b.max.y).toBeGreaterThan(4.5); expect(b.max.y).toBeLessThan(8);
      for (const [p, q, r] of m.t) expect(new THREE.Vector3().subVectors(q, p).cross(new THREE.Vector3().subVectors(r, p)).length()).toBeGreaterThan(1e-6);
      /* the izba's street wall (x = 0) looks to the street */
      const front = m.t.filter((t) => t.every((p) => Math.abs(p.x) < 1e-6 && Math.abs(p.z) < 4)).map(([p, q, r]) => new THREE.Vector3().subVectors(q, p).cross(new THREE.Vector3().subVectors(r, p))).filter((c) => c.length() > 3).map((c) => c.x);   // the backs of the casings lie on it too
      expect(front.length).toBeGreaterThan(2); expect(front.every((x) => x < 0)).toBe(true);
    }
  });

  it('L-108: every yard has its own things: beds within the fence, a fence of woven rods with no gap, a bank under the windows', () => {
    const told = new Set<string>(), has = { cabbage: 0, wood: 0, street: 0 };
    for (let n = 0; n < 14; n++) {
      const by = new Map<number, THREE.Vector3[]>(), put = (k: number, P: THREE.Vector3[]): void => { by.set(k, [...(by.get(k) ?? []), ...P]); };
      lot({ tri: (a, b, c, _, k) => put(k, [a, b, c]), quad: (a, b, c, d, _, k) => put(k, [a, b, c, a, c, d]) }, flat, 0, 0, 0, n * 7.3);
      const woven = by.get(1.25)!, fence = new THREE.Box3().setFromPoints(woven);
      /* two runs of fence round the garden, woven from stake to stake */
      expect(fence.max.x).toBeGreaterThan(28); expect(fence.max.z).toBeGreaterThan(11);
      const far = woven.filter((p) => p.y < 0 && p.z > 11).map((p) => p.x).sort((a, b) => a - b); for (let i = 1; i < far.length; i++) expect(far[i]! - far[i - 1]!).toBeLessThan(1.3);
      const tops = woven.filter((p) => p.y > 0.3).map((p) => p.y); expect(Math.max(...tops)).toBeLessThan(1.15); expect(Math.max(...tops) - Math.min(...tops)).toBeGreaterThan(0.15);
      /* the beds lie behind the yard, within the fence */
      const soil = by.get(3)!.filter((p) => p.x > 16 && p.y > 0.1 && p.y < 0.2); expect(soil.length).toBeGreaterThan(20);
      for (const p of soil) { expect(p.x).toBeLessThan(fence.max.x - 4); expect(p.z).toBeGreaterThan(fence.min.z); expect(p.z).toBeLessThan(fence.max.z); }
      /* the bank of earth along the street wall is lower than the window sills */
      const bank = by.get(3)!.filter((p) => p.x < 0.1 && p.y > 0.1); expect(bank.length).toBeGreaterThan(0); for (const p of bank) expect(p.y).toBeLessThan(0.55);
      has.cabbage += by.get(4)!.some((p) => p.x > 16) ? 1 : 0; has.street += by.get(1)!.some((p) => p.x < -1.2 && p.y < 1.2 && p.z > 5) ? 1 : 0; has.wood += by.get(1)!.length;
      told.add(`${woven.length} ${soil.length} ${by.get(1)!.length} ${by.get(4)!.length}`);
    }
    expect(told.size).toBeGreaterThan(11); expect(has.cabbage).toBeGreaterThan(8); expect(has.street).toBeGreaterThan(4); expect(has.street).toBeLessThan(14);
    /* and the same yard at every coming */
    const a = sink(), b = sink(); lot(a, flat, 3, 4, 0.4, 22); lot(b, flat, 3, 4, 0.4, 22); expect(b.t).toEqual(a.t);
  });

  it('L-108: a street bends in one piece and runs out into the grass at its ends', () => {
    const s = settle(V, flat), geo = buildRoads({ heightAt: flat }, s.streets.map((pts) => ({ pts, width: 5 }))), p = geo.getAttribute('position'), wear = geo.getAttribute('aWear');
    /* six corners a length: a−, b+, b−, a−, a+, b+; the far edge of one is the near edge of the next */
    let bends = 0, ends = 0;
    for (let k = 0; k + 6 < p.count; k += 6) {
      if (wear.getX(k + 1) === -2) { ends++; continue; }
      for (const [far, near] of [[1, 10], [2, 6]] as const) { expect(p.getX(k + far)).toBe(p.getX(k + near)); expect(p.getZ(k + far)).toBe(p.getZ(k + near)); }
      bends++;
    }
    expect(bends).toBeGreaterThan(20); expect(ends).toBe(s.streets.length - 1);
    expect(wear.getX(0)).toBe(-2); expect(wear.getX(p.count - 1)).toBe(-2); expect([...wear.array].filter((w) => w === -1).length).toBeGreaterThan(p.count / 2);
    /* a road off the plan is drawn to its very end, and a sharp turn does not throw its corner far out */
    const sharp = buildRoads({ heightAt: flat }, [{ pts: [{ x: 0, z: 0 }, { x: 30, z: 0 }, { x: 4, z: 9 }], width: 8 }]), q = sharp.getAttribute('position');
    expect([...sharp.getAttribute('aWear').array].every((w) => w === -1)).toBe(true);
    for (let k = 0; k < q.count; k++) expect(q.getX(k)).toBeLessThan(30 + 6.1);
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
