import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { LEG } from '../src/field3d/room/gait';
import { buildPeople, DRESSES, SEAT } from '../src/field3d/room/people';
import type { Dress, Figure } from '../src/types/sandbox';

/* L-9: the people of the 1:1 scenes are bodies with faces, hands and cloth — closed, light enough, the same at every build */
const person = (dress: Dress, over: Partial<Figure> = {}): Figure => ({ id: dress, space: 'a', dress, pose: 'stand', at: [0, 0], turn: 0, ...over } as Figure);
const all = Object.keys(DRESSES) as Dress[];
const read = (f: Figure) => {
  const p = buildPeople([f])!, g = p.mesh.geometry, at = g.getAttribute('position'), color = g.getAttribute('color'), normal = g.getAttribute('normal'), bone = g.getAttribute('aBone');
  return { p, g, at, color, normal, bone, triangles: (g.index ? g.index.count : at.count) / 3 };
};

describe('the figure of a 1:1 scene', () => {
  it('every dress stands on its soles, is as tall as it is said to be and has no broken vertex', () => {
    for (const dress of all) {
      const { p, at, color, normal, bone } = read(person(dress, { height: 1.7 }));
      let low = 9, crown = 0, bad = 0, wide = 0;
      for (let i = 0; i < at.count; i++) {
        const y = at.getY(i);
        if (!Number.isFinite(at.getX(i) + y + at.getZ(i) + normal.getX(i) + color.getX(i) + color.getY(i) + color.getZ(i)) || color.getX(i) < 0) bad++;
        if (bone.getX(i) >= 11) low = Math.min(low, y);
        if (bone.getX(i) === 1) crown = Math.max(crown, y);
        wide = Math.max(wide, Math.abs(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)) - 1));
      }
      p.dispose();
      expect(bad, dress).toBe(0);
      expect(wide, `${dress}: normals`).toBeLessThan(0.02);
      expect(low, `${dress}: soles`).toBeGreaterThan(-0.005); expect(low, `${dress}: soles`).toBeLessThan(0.02);
      expect(crown, `${dress}: crown`).toBeGreaterThan(1.68); expect(crown, `${dress}: crown`).toBeLessThan(2.3);
    }
  });

  it('a figure stays within its share of the frame', () => {
    for (const dress of all) { const { p, triangles } = read(person(dress)); p.dispose(); expect(triangles, dress).toBeLessThan(17500); }
  });

  it('from afar and in the shadows a light figure stands in: the same man at well under half of the weight', () => {
    for (const dress of ['general-1812', 'fr-guard-grenadier', 'gown-19c', 'rus-prince'] as Dress[]) {
      const p = buildPeople([person(dress)])!, far = p.mesh.children.find((c) => c.name === 'Люди вдали') as typeof p.mesh, box = [p.mesh, far].map((m) => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox!; }) as [THREE.Box3, THREE.Box3];
      expect(far.geometry.index!.count, dress).toBeLessThan(p.mesh.geometry.index!.count * 0.42);
      for (const k of ['x', 'y', 'z'] as const) { expect(Math.abs(box[0].max[k] - box[1].max[k]), `${dress} ${k}`).toBeLessThan(0.03); expect(Math.abs(box[0].min[k] - box[1].min[k]), `${dress} ${k}`).toBeLessThan(0.03); }
      p.dispose();
    }
  });

  it('the head carries a face: the eyes are set in it, the nose stands before the brow', () => {
    const { p, at, bone, color } = read(person('student-18c', { height: 1.7 }));
    let nose = 0, brow = 0, dark = 0;
    for (let i = 0; i < at.count; i++) {
      if (bone.getX(i) !== 1 || Math.abs(at.getX(i)) > 0.006 && Math.abs(at.getX(i)) < 0.02) continue;
      const y = at.getY(i) - 1.585, z = at.getZ(i);
      if (Math.abs(at.getX(i)) <= 0.006) { if (Math.abs(y + 0.026) < 0.012) nose = Math.min(nose, z); if (Math.abs(y - 0.03) < 0.012) brow = Math.min(brow, z); }
      else if (z < -0.07 && Math.abs(y) < 0.012 && color.getX(i) < 0.08) dark++;
    }
    p.dispose();
    expect(nose).toBeLessThan(brow - 0.008); expect(dark).toBeGreaterThan(10);
  });

  it('is built the same every time, and no two neighbours are one man', () => {
    const a = read(person('peasant-19c')), b = read(person('peasant-19c')); expect(Array.from(a.at.array)).toEqual(Array.from(b.at.array)); a.p.dispose(); b.p.dispose();
    const two = buildPeople([person('peasant-19c'), person('peasant-19c')])!, at = two.mesh.geometry.getAttribute('position'), half = at.count / 2; let differ = 0;
    for (let i = 0; i < half; i++) if (Math.abs(at.getX(i) - at.getX(i + half)) + Math.abs(at.getZ(i) - at.getZ(i + half)) > 1e-4) differ++;
    two.dispose(); expect(differ).toBeGreaterThan(500);
  });

  it('one who sits has the soles on the floor and the seat at the height of a bench', () => {
    /* the turns of the shader: the thigh 1.45 forward, the shin 1.5 back */
    const hip = LEG.hip - SEAT, knee = hip - (LEG.hip - LEG.knee) * Math.cos(1.45), sole = knee - LEG.knee * Math.cos(0.05);
    expect(Math.abs(sole)).toBeLessThan(0.02);
    expect(hip - 0.08).toBeGreaterThan(0.42); expect(hip - 0.08).toBeLessThan(0.49);
  });
});
