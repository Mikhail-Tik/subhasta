/* BOARD L-107: what has fallen in the woods of a field — where it lies, and that no body of troops has it under its feet */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { Cover } from '../src/field3d/cover';
import { Deadwood, deadShape } from '../src/field3d/deadwood';
import type { Ground } from '../src/field3d/ground';
import type { Block } from '../src/field3d/shared/elbowroom';
import { BROKEN, deadOf, standOf, STUMP, THROWN } from '../src/field3d/shared/stand';
import { Trees } from '../src/field3d/trees';

const cols = 60, rows = 60, d = 26, wood = new Float32Array(cols * rows).fill(0.9), empty = new Float32Array(cols * rows);
const land = { cols, rows, x0: -d * 30, z0: -d * 30, dx: d, dz: d, waterAt: (x: number) => (Math.abs(x) < 6 ? 1 : 0) } as unknown as Ground;
const cover = { wood, shrub: empty, yard: empty, meadow: empty, at: () => 0, inOrchard: () => true } as unknown as Cover;

describe('L-107: fallen trees and stumps', () => {
  const cells = Array.from({ length: 900 }, (_, k) => { const cx = (k % 30) * d, cz = Math.floor(k / 30) * d, places = standOf(k, 16, cx, cz, d, d); return { places, dead: deadOf(k, 16, places, cx, cz, d, d) }; });
  it('lie between the living, most thrown one way, by the cell alone', () => {
    const all = cells.flatMap((c) => c.dead), thrown = all.filter((q) => q.what === THROWN), broken = all.filter((q) => q.what === BROKEN), stumps = all.filter((q) => q.what === STUMP);
    expect(thrown.length).toBeGreaterThan(100); expect(broken.length).toBeGreaterThan(80); expect(stumps.length).toBeGreaterThan(400);
    for (const { places, dead } of cells) for (const q of dead) for (const p of places) {
      const s = Math.sin(q.yaw), c = -Math.cos(q.yaw), u = Math.min(q.long, Math.max(0, (p.x - q.x) * s + (p.z - q.z) * c));
      expect(Math.hypot(p.x - q.x - s * u, p.z - q.z - c * u)).toBeGreaterThan(0.54);
    }
    for (const q of thrown) expect(Math.sin(q.yaw)).toBeGreaterThan(0.75);   // from the west to the east
    for (const q of all) { expect(q.r).toBeGreaterThan(0.08); expect(q.r).toBeLessThan(0.3); if (q.what !== STUMP) expect(q.long).toBeGreaterThan(5); }
    const again = standOf(77, 16, 0, 0, d, d); expect(deadOf(77, 16, again, 0, 0, d, d)).toEqual(deadOf(77, 16, standOf(77, 16, 0, 0, d, d), 0, 0, d, d));
    expect(deadOf(5, 3, again, 0, 0, d, d)).toEqual([]);
  });
  it('none in the water, none where troops stand or pass', () => {
    const t = new Trees(land, cover, {}, 200), free = t.fallenRound(40, 0, 120);
    expect(free.length).toBeGreaterThan(40);
    for (const q of free) for (const u of [0, 0.5, 1]) expect(Math.abs(q.x + Math.sin(q.yaw) * q.long * u)).toBeGreaterThanOrEqual(6);
    /* a line of troops along z = 0, thirty metres deep: what touches it is not there, the rest is the same */
    t.trodden = (b: Block) => Math.abs(b.z) < 15 + b.r;
    const left = t.fallenRound(40, 0, 120);
    expect(left.length).toBeLessThan(free.length); expect(left.every((q) => free.some((p) => p.x === q.x && p.z === q.z))).toBe(true);
    for (const q of left) expect(Math.abs(q.z)).toBeGreaterThan(14);
    /* listed from two sides, a place has the same */
    const near = (R: { x: number; z: number }[]): string[] => R.filter((q) => Math.hypot(q.x - 60, q.z) < 40).map((q) => `${q.x},${q.z}`).sort();
    expect(near(t.fallenRound(90, 10, 120))).toEqual(near(t.fallenRound(30, -10, 120)));
    t.dispose();
  });
  it('is one draw of few triangles, listed for the square of twelve metres the eye is in', () => {
    const g = deadShape(); expect(g.getIndex()!.count / 3).toBeLessThan(900);
    const t = new Trees(land, cover, {}, 200), w = new Deadwood(t, {});
    w.update(new THREE.Vector3(40, 2, 0), 76); const n = w.count, at = w.mesh.geometry.getAttribute('aAt') as THREE.InstancedBufferAttribute, first = Array.from(at.array.slice(0, 4 * n));
    expect(n).toBeGreaterThan(15); expect(n).toBeLessThan(90);
    w.update(new THREE.Vector3(200, 2, 90), 76); w.update(new THREE.Vector3(40, 2, 0), 76);
    expect(w.count).toBe(n); expect(Array.from((w.mesh.geometry.getAttribute('aAt') as THREE.InstancedBufferAttribute).array.slice(0, 4 * n))).toEqual(first);
    w.dispose(); t.dispose(); g.dispose();
  });
});
