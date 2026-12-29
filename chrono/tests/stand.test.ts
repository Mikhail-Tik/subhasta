/* Lane L, L-106: no two trees of a field's wood alike, none set out by a rule, young ones under the canopy, and the same wood at every coming. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { Cover } from '../src/field3d/cover';
import type { Ground } from '../src/field3d/ground';
import { LEAF, SWAY, treeGeometry, TREE_HEIGHT } from '../src/field3d/room/treekit';
import { NearTrees, SHAPES, unitShape } from '../src/field3d/neartrees';
import { LEAN_GLSL, LOW, offAt, ownOf, STAND_GLSL, standOf, STOUT, underOf, bushOf, bushTall, clumpsAt } from '../src/field3d/shared/stand';
import { trunkOf } from '../src/field3d/shared/woods';
import { Trees } from '../src/field3d/trees';

const seeds = Array.from({ length: 500 }, (_, i) => 0.01 + 0.98 * Math.abs(Math.sin(i * 12.9 + 3.1)) % 0.98);
const field = (d: number, n = 60): Trees => {
  const size = n * n, no = new Float32Array(size);
  const cover = { wood: new Float32Array(size).fill(0.9), shrub: no, yard: no, meadow: no } as unknown as Cover;
  return new Trees({ cols: n, rows: n, x0: -d * n / 2, z0: -d * n / 2, dx: d, dz: d, waterAt: () => 0 } as unknown as Ground, cover, {}, 260);
};
const rows = (t: Trees): number[][] => Array.from({ length: t.count }, (_, i) => Array.from(t.list.subarray(i * 4, i * 4 + 4)));

describe('a tree of its own', () => {
  it('has its own lean, bow and stoutness: most stand nearly straight, a few lean, a birch more than a spruce; the foot stays where it is', () => {
    const lean = (k: number): number[] => seeds.map((s) => { const o = ownOf(k + s); return Math.hypot(o.leanX, o.leanZ); }).sort((a, b) => a - b);
    for (const k of [0, 1, 2, 3, 4]) { const l = lean(k); expect(l[250]!).toBeLessThan(0.035); expect(l[490]!).toBeGreaterThan(2.5 * l[250]!); expect(l[499]!).toBeLessThan(0.12); }
    expect(lean(2)[450]!).toBeGreaterThan(2 * lean(0)[450]!);
    const stout = seeds.map((s) => ownOf(1 + s).stout); expect(Math.max(...stout) / Math.min(...stout)).toBeGreaterThan(2); expect(Math.max(...stout)).toBeLessThanOrEqual(STOUT[1]);
    for (const s of seeds) { const o = ownOf(2 + s); expect(Math.hypot(...offAt(o, 0))).toBe(0); const at = offAt(o, 1.3 / 20); expect(Math.hypot(...at) * 20).toBeLessThan(0.35); }
    /* and no two of a thousand pairs are the same */
    const told = new Set(seeds.map((s) => Object.values(ownOf(s)).map((v) => v.toFixed(3)).join())); expect(told.size).toBeGreaterThan(490);
  });
  it('the trunks are cut across, so that they can bend, and are as thick as before', () => {
    SHAPES.forEach((tree, i) => {
      if (tree === 'shrub') return;
      const g = treeGeometry(tree, 'leaf', 6), u = unitShape(g, i, TREE_HEIGHT[tree], new THREE.Color(LEAF[tree][0]).g, SWAY[tree]), p = u.getAttribute('position'), b = u.getAttribute('bend');
      let longest = 0; const levels = new Set<string>();
      for (let k = 0; k < p.count; k += 3) if (b.getZ(k) === 0) { const y = [0, 1, 2].map((e) => p.getY(k + e) * TREE_HEIGHT[tree]); if (Math.max(...y) - Math.min(...y) > 3) longest = Math.max(longest, Math.max(...y) - Math.min(...y)); for (const v of y) if (v < 5) levels.add(v.toFixed(2)); }
      expect(longest, tree).toBeLessThan(4.6); if (TREE_HEIGHT[tree] > 12) expect(levels.size, tree).toBeGreaterThan(4);
      u.computeBoundingBox(); expect(u.boundingBox!.max.y).toBeCloseTo(1, 3);
      g.dispose(); u.dispose();
    });
  });
  it('leans in the round and from afar by one rule, and both know which are young', () => {
    const trees = new Trees({} as never, {} as never, {}), near = new NearTrees(trees, {}), far = trees.mesh.material as THREE.ShaderMaterial, close = near.mesh.material as THREE.ShaderMaterial;
    expect(far.vertexShader).toContain(LEAN_GLSL.trim().split('\n')[0]); expect(close.vertexShader).toContain(STAND_GLSL.trim());
    expect(far.vertexShader).toContain('leanOf(kind, seed)'); expect(close.vertexShader).toContain('trunkOff(kind, s,');
    near.dispose(); trees.dispose();
  });
});

describe('the wood', () => {
  it('is not set out by a rule: the nearest neighbour is about as far as in a random scatter, never in the same place, and no tree is given up', () => {
    for (const d of [12, 20, 26]) {
      const t = field(d); t.update(new THREE.Vector3(0, 2, 0));
      const P = rows(t).filter((r) => r[2]! > 0 && Math.hypot(r[0]!, r[1]!) < 200), n = Math.round(d * d / 42);
      expect(P.length / ((Math.PI * 200 * 200) / (d * d))).toBeCloseTo(n, -0.3);
      const near = P.filter((p) => Math.hypot(p[0]!, p[1]!) < 185).map((p) => { let m = Infinity; for (const q of P) if (q !== p) m = Math.min(m, Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!)); return m; });
      const index = near.reduce((a, b) => a + b, 0) / near.length / (0.5 / Math.sqrt(P.length / (Math.PI * 200 * 200)));
      expect(index, String(d)).toBeGreaterThan(0.85); expect(index, String(d)).toBeLessThan(1.12);
      expect(near.filter((v) => v < 0.5).length / near.length).toBeLessThan(0.02);
      t.dispose();
    }
  });
  it('has its kinds in patches and in the old shares', () => {
    const t = field(20, 120); t.setRadius(1000); t.update(new THREE.Vector3(0, 2, 0));
    const P = rows(t).filter((r) => r[2]! > 0), share = [0, 1, 2, 3, 4].map((k) => P.filter((r) => Math.floor(r[3]!) === k).length / P.length);
    [0.34, 0.12, 0.34, 0.1, 0.1].forEach((v, k) => expect(Math.abs(share[k]! - v), String(k)).toBeLessThan(0.05));
    let same = 0, all = 0; const some = P.filter((r) => Math.hypot(r[0]!, r[1]!) < 160);
    for (const p of some) for (const q of some) if (p !== q && Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!) < 6) { all++; if (Math.floor(p[3]!) === Math.floor(q[3]!)) same++; }
    expect(same / all).toBeGreaterThan(0.4);
    t.dispose();
  });
  it('has young trees and bushes under it round the eye, the same however the eye came; none stands so far that it would spring up', () => {
    const a = field(20, 90), b = field(20, 90), eye = new THREE.Vector3(150, 2, -140);
    a.update(eye); for (const x of [-420, -280, 0, 20]) b.update(new THREE.Vector3(x, 2, x / 2)); b.update(eye);
    expect(rows(b)).toEqual(rows(a));
    const low = rows(a).filter((r) => r[2]! < 0), tall = rows(a).filter((r) => r[2]! > 0 && Math.hypot(r[0]! - 140, r[1]! + 140) < LOW.cells);
    expect(low.length).toBeGreaterThan(tall.length * 0.3); expect(low.length).toBeLessThan(tall.length * 0.9);
    expect(Math.min(...low.map((r) => r[2]!))).toBeGreaterThanOrEqual(-LOW.tall);
    /* the eye goes 70 m to either side before the next listing (99 m to a corner), and a cell's own half-breadth: whatever can be seen is listed */
    expect(LOW.cells).toBeGreaterThanOrEqual(LOW.gone + 99);
    a.dispose(); b.dispose();
  });
  it('gives a cell its trees by its own number, inside it; a man goes round a young spruce, through a bush he pushes', () => {
    for (let k = 0; k < 400; k++) {
      const n = 3 + (k % 14), P = standOf(k, n, 100, 50, 20, 24); expect(P.length).toBe(n); expect(standOf(k, n, 100, 50, 20, 24)).toEqual(P);
      for (const p of P) { expect(Math.abs(p.x - 100)).toBeLessThanOrEqual(10); expect(Math.abs(p.z - 50)).toBeLessThanOrEqual(12); expect(p.lot).toBeGreaterThanOrEqual(0); expect(p.lot).toBeLessThan(1); }
      for (const u of underOf(k, n, k * 20, 50, 20, 24)) { expect(Math.abs(u.x - k * 20)).toBeLessThanOrEqual(10); expect(u.height).toBeGreaterThan(0.8); }
    }
    expect(trunkOf(-3, 0.4)).toBeCloseTo(0.3, 6); expect(trunkOf(-2, 5.4)).toBe(0);
  });
});

describe('L-107: the scrub of an open slope', () => {
  const fall = (n: number, i0 = 0): { x: number; z: number; out: number }[] => Array.from({ length: n }, (_, i) => i + i0).flatMap((k) => {
    const cx = (k % 20) * 26, cz = Math.floor(k / 20) * 31; clumpsAt(cx, cz, 26, 31);
    return Array.from({ length: 5 }, (_, t) => bushOf(k, t, cx + (((k * 7 + t * 13) % 23) / 23 - 0.5) * 26, cz + (((k * 5 + t * 17) % 29) / 29 - 0.5) * 31));
  });
  const nearest = (P: { x: number; z: number }[]): number => { const d = P.map((p) => Math.min(...P.filter((q) => q !== p).map((q) => Math.hypot(p.x - q.x, p.z - q.z)))); return d.reduce((a, b) => a + b, 0) / d.length; };
  it('stands in thickets with grass between them, some bushes by themselves', () => {
    const P = fall(400), even = 0.5 * Math.sqrt((26 * 31) / 5);
    expect(P.length).toBe(2000);
    expect(nearest(P) / even).toBeLessThan(0.62);
    /* grass: of the squares of twelve metres more than half are bare, where an even scatter leaves four in ten */
    const taken = new Set(P.map((p) => `${Math.floor(p.x / 12)},${Math.floor(p.z / 12)}`));
    expect(taken.size / ((20 * 26 * 20 * 31) / 144)).toBeLessThan(0.45);
    const alone = P.filter((p) => P.every((q) => q === p || Math.hypot(p.x - q.x, p.z - q.z) > 7)).length;
    expect(alone).toBeGreaterThan(60);
  });
  it('is the same whatever cells were asked for before, and is highest in its middle', () => {
    const all = fall(60), late = fall(20, 40);
    expect(late).toEqual(all.slice(200));
    expect(bushTall({ x: 0, z: 0, out: 0 }, 0.5)).toBeGreaterThan(1.8 * bushTall({ x: 0, z: 0, out: 1 }, 0.5));
    for (const p of all) { const h = bushTall(p, 0.5); expect(h).toBeGreaterThan(1.1); expect(h).toBeLessThan(5.31 / 1.2); }
  });
});
