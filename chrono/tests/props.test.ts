import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { SHAPES, FEEL, readingFace } from '../src/field3d/room/props';

/** the hearth is a built platform, not a thing to take up: 4.27 m by the 1745 plan */
const BUILT: Record<string, number> = { hearth: 4.3, 'mal-holst': 3.6 };

describe('the things of a 1:1 scene', () => {
  for (const [name, build] of Object.entries(SHAPES)) {
    it(`${name} builds in both states, finite, within 3 m, under 8 000 triangles`, () => {
      for (const state of [0, 1]) {
        const g = build(state), pos = g.getAttribute('position');
        expect(pos.count).toBeGreaterThan(0);
        expect(g.getAttribute('color').count).toBe(pos.count);
        expect(g.getAttribute('glow').count).toBe(pos.count);
        for (let i = 0; i < pos.array.length; i++) expect(Number.isFinite(pos.array[i])).toBe(true);
        g.computeBoundingBox();
        const size = g.boundingBox!.getSize(new THREE.Vector3());
        expect(Math.max(size.x, size.y, size.z)).toBeLessThanOrEqual(BUILT[name] ?? 3);
        expect(g.boundingBox!.min.y).toBeGreaterThan(-0.02);
        const tris = g.index ? g.index.count / 3 : pos.count / 3;
        expect(tris).toBeLessThan(8000);
        g.dispose();
      }
    });
  }
  it('every shape has a feel', () => {
    for (const name of Object.keys(SHAPES)) expect(FEEL[name]).toBeDefined();
  });
});

describe('a flat thing in the hand faces the eye', () => {
  it('a sheet lying on a desk: its thin side is up, its long side the longer edge', () => {
    const f = readingFace(new THREE.BoxGeometry(0.21, 0.004, 0.3))!;
    expect(f).not.toBeNull();
    expect(f.thin.toArray()).toEqual([0, 1, 0]);
    expect(f.long.toArray()).toEqual([0, 0, 1]);
    expect(f.length).toBeCloseTo(0.3, 6);
    /* the three axes are a right-handed frame: across × long = thin */
    expect(new THREE.Vector3().crossVectors(f.across, f.long).toArray().map((x) => Math.round(x) + 0)).toEqual([0, 1, 0]);
  });
  it('a thing that is not flat keeps its own pose', () => {
    expect(readingFace(new THREE.BoxGeometry(0.2, 0.18, 0.22))).toBeNull();
  });
});
