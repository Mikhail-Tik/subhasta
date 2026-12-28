import * as THREE from 'three';
import { Crowd } from '../src/field3d/crowd';
import { describe, expect, it } from 'vitest';
import { B, Builder, P, WORN, manHead, manTrunk, type Detail } from '../src/field3d/geometry';

describe('L-85 · soldier silhouette', () => {
  for (const detail of ['far', 'near', 'hero'] as Detail[]) {
    it(`joins the jaw to the coat in the ${detail} mesh`, () => {
      const b = new Builder();
      manTrunk(b, detail);
      manHead(b, detail);
      const heights = (bone: number, part: number) => b.bone.flatMap((v, i) =>
        v === bone && b.part[i] === part ? [b.pos[3 * i + 1]!] : []);
      const neck = heights(B.head, P.skin);
      expect(Math.min(...neck)).toBeLessThan(Math.max(...heights(B.torso, P.coat)));
      // A solid neck at the narrowest height, not just the tip of a chin.
      const sides: number[] = [];
      for (let i = 0; i < b.idx.length; i += 3) {
        const tri = b.idx.slice(i, i + 3);
        if (!tri.every((v) => b.bone[v] === B.head && b.part[v] === P.skin)) continue;
        const ys = tri.map((v) => b.pos[v * 3 + 1]!);
        if (Math.min(...ys) < 1.49 && Math.max(...ys) > 1.49) sides.push(...tri.map((v) => b.pos[v * 3]!));
      }
      expect(Math.max(...sides) - Math.min(...sides)).toBeGreaterThan(0.08);
    });
  }
  it('carries two straps on the same part as the pack in the cheap mesh', () => {
    const b = new Builder();
    manTrunk(b, 'far');
    for (const side of [-1, 1]) {
      const k = b.part.flatMap((part, i) => part === P.belts && side * b.pos[3 * i]! > 0 ? [i] : []);
      expect(k.every((i) => b.worn[i] === WORN.pack && b.bone[i] === B.torso)).toBe(true);
      expect(Math.max(...k.map((v) => b.pos[3 * v + 1]!))).toBeGreaterThan(1.43);
      const z = k.map((v) => b.pos[3 * v + 2]!);
      expect(Math.min(...z)).toBeLessThan(0);
      expect(Math.max(...z)).toBeGreaterThan(0.22);
    }
    const without = new Builder();
    manTrunk(without, 'far', undefined, { pack: false });
    expect(without.worn).not.toContain(WORN.pack);
  });
});


it('L-85 · still shows close figures in dense ranks within the smallest profile', () => {
  const h = new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType);
  const crowd = new Crowd(h, new THREE.Vector4(-100, -100, 200, 200), 1024, 16);
  const row = crowd.add({ id: 'ranks', name: 'ranks', kind: 'foot', palette: 0, headgear: 'shako', men: 300,
    files: 100, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 50, stride: 1 });
  crowd.set(row, { x: 0, z: 0, yaw: 0, form: 'line', gait: 'halt', odometer: 0, alive: 1 });
  const camera = new THREE.PerspectiveCamera();
  crowd.budget.near = 70;
  crowd.budget.mid = 320;
  for (const x of [0, 2, 4, 0]) {
    camera.position.set(x, 1.7, 2);
    crowd.update(camera, 0);
    expect(crowd.drawn.near).toBeGreaterThan(0);
    expect(crowd.drawn.near).toBeLessThanOrEqual(70);
    expect(crowd.drawn.mid).toBeGreaterThan(0);
  }
  crowd.dispose();
  h.dispose();
});
