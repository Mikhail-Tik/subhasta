/* A-37: the battery's floor faces up (a grid wound the other way is culled and nothing of it is drawn) and lies on the land's own height */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { batteryStrips } from '../src/field3d/battery-floor';

describe('the battery floor', () => {
  it('faces up and follows the land', () => {
    const land = { heightAt: (x: number, z: number) => 0.3 * Math.sin(x) + 0.1 * z };
    const geo = batteryStrips(land, [{ pts: [{ x: 0, z: 0 }, { x: 6, z: 1 }], width: 4 }], 0);
    const p = geo.getAttribute('position'), idx = geo.getIndex()!, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < idx.count; i += 3) {
      a.fromBufferAttribute(p, idx.getX(i)); b.fromBufferAttribute(p, idx.getX(i + 1)); c.fromBufferAttribute(p, idx.getX(i + 2));
      expect(b.clone().sub(a).cross(c.clone().sub(a)).y).toBeGreaterThan(0);
    }
    for (let i = 0; i < p.count; i++) expect(p.getY(i)).toBeCloseTo(land.heightAt(p.getX(i), p.getZ(i)) + 0.02, 5);
  });
});
