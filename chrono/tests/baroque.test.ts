import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { blockOutline, broderie, buildFeatures, eavesOf, gothicChurch, roofProfile, Writer } from '../src/field3d/room/baroque';
import { buildFabric } from '../src/field3d/room/fabric';
import { sampleBaroque } from '../src/data/eras/timemachine/_sample-baroque';
import type { FacadeFeature, Feature, RoofFeature } from '../src/types/sandbox';

const CM = 0.01;
const box = (g: THREE.BufferGeometry) => { g.computeBoundingBox(); return g.boundingBox!; };

/** A plain block: two storeys, no order, no rustication; its fine work in a LOD group so that the wall's material holds the wall only. */
const block: FacadeFeature = {
  kind: 'facade', at: [10, 0, -5], length: 40, depth: 16, plinth: 0.7, bay: 3.5,
  storeys: [{ height: 5, window: { width: 1.6, height: 2.6, sill: 1 } }, { height: 6, window: { width: 1.7, height: 3.4, sill: 0.9, pediment: 'alternate', surround: 0.2, keystone: true } }],
  cornice: { height: 1.2, project: 0.8 }, lod: { far: 300 },
};

describe('the baroque kit (field3d/room/baroque.ts)', () => {
  it('builds the same geometry from the same data', () => {
    const a = buildFeatures(sampleBaroque.fabric.features!), b = buildFeatures(sampleBaroque.fabric.features!);
    const sig = (x: ReturnType<typeof buildFeatures>) => ({
      base: [...x.base].map(([m, g]) => [m, g.getAttribute('position').count, box(g).min.toArray().map((v) => v.toFixed(4)), box(g).max.toArray().map((v) => v.toFixed(4))]),
      groups: x.groups.map((g) => [g.name, g.far, [...g.near].map(([m, geo]) => [m, geo.getAttribute('position').count]), [...g.farParts].map(([m, geo]) => [m, geo.getAttribute('position').count])]),
      instanced: x.instanced.map((i) => [i.key, i.matrices.length, i.geometry.getAttribute('position').count, i.box.min.toArray(), i.box.max.toArray()]),
      sky: x.skyline?.getAttribute('position').count,
    });
    expect(sig(a)).toEqual(sig(b));
    /* the colour and the glow channel are data too: the same on every run */
    const pa = a.base.get('stone')!.getAttribute('color').array, pb = b.base.get('stone')!.getAttribute('color').array;
    expect(Array.from(pa.slice(0, 600))).toEqual(Array.from(pb.slice(0, 600)));
  });

  it('keeps a palace, its garden and the skyline well under 60 meshes', () => {
    const fabric = buildFabric(sampleBaroque.fabric, true);
    let meshes = 0, instanced = 0;
    fabric.group.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes++; if ((o as THREE.InstancedMesh).isInstancedMesh) instanced++; });
    expect(meshes).toBeLessThanOrEqual(60);
    expect(instanced).toBeGreaterThan(5);
    expect(fabric.animated).toBe(true);
    fabric.dispose();
  });

  it('gives every face a unit normal and no UVs', () => {
    const built = buildFeatures([block]);
    for (const g of built.base.values()) {
      expect(g.getAttribute('uv')).toBeUndefined();
      const n = g.getAttribute('normal');
      for (let i = 0; i < n.count; i += 97) expect(Math.hypot(n.getX(i), n.getY(i), n.getZ(i))).toBeCloseTo(1, 4);
    }
  });

  it('builds a façade to its measures within a centimetre', () => {
    const wall = buildFeatures([block]).base.get('plaster')!, b = box(wall);
    const H = block.plinth + 5 + 6;
    expect(Math.abs(b.max.x - b.min.x - block.length)).toBeLessThan(CM);
    expect(Math.abs(b.max.z - b.min.z - block.depth)).toBeLessThan(CM);
    expect(Math.abs(b.min.x - (block.at[0] - block.length / 2))).toBeLessThan(CM);
    expect(Math.abs(b.min.z - (block.at[2] - block.depth / 2))).toBeLessThan(CM);
    expect(Math.abs(b.min.y)).toBeLessThan(CM);
    /* the walls stand to the cornice's foot; the block is closed at its eaves, over the cornice */
    expect(eavesOf(block)).toBeCloseTo(H + 1.2, 6);
    expect(Math.abs(b.max.y - eavesOf(block))).toBeLessThan(CM);
    const walls = new THREE.Box3();
    const p = wall.getAttribute('position'), n = wall.getAttribute('normal');
    for (let i = 0; i < p.count; i++) if (Math.abs(n.getY(i)) < 0.5) walls.expandByPoint(new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)));
    expect(Math.abs(walls.max.y - H)).toBeLessThan(CM);
    /* the openings are real: panes stand in the wall's thickness, set back from its face */
    const glass = box(buildFeatures([block]).base.get('glass')!);
    expect(glass.min.z).toBeGreaterThan(block.at[2] - block.depth / 2 + 0.1);
  });

  it('counts the axes of a front and lets a risalit jut by its projection', () => {
    const { edges } = blockOutline(34, 30, 0, [{ side: 'front', offset: 0, width: 20, project: 2.2, axes: 5 }]);
    const face = edges.find((e) => e.kind === 'risalit')!;
    expect(face.len).toBeCloseTo(20, 6);
    expect(face.a[1]).toBeCloseTo(-15 - 2.2, 6);
    expect(edges.filter((e) => e.kind === 'return').every((e) => Math.abs(e.len - 2.2) < 1e-9)).toBe(true);
    const oct = blockOutline(16, 16, 4);
    expect(oct.pts.length).toBe(8);
  });

  it('raises a roof to its height over its eaves', () => {
    for (const shape of ['hipped', 'mansard', 'bell', 'dome', 'ogee'] as const) {
      const roof: RoofFeature = { kind: 'roof', at: [0, 12, 0], length: 30, depth: 20, shape, height: 8, overhang: 0.4, chamfer: shape === 'dome' ? 5 : 0 };
      const g = buildFeatures([roof]).base.get('roof')!, b = box(g);
      expect(Math.abs(b.max.y - 20)).toBeLessThan(CM);
      expect(Math.abs(b.min.y - 12)).toBeLessThan(CM);
      const bulge = shape === 'ogee' ? Math.max(0, -Math.min(...roofProfile(roof).map((p) => p[0])) - 0.4) : 0;
      expect(Math.abs(b.max.x - b.min.x - (30 + 0.8 + 2 * bulge))).toBeLessThan(CM);
    }
  });

  it('builds stairs, basins, obelisks and a spire to their measures', () => {
    const stair = box(buildFeatures([{ kind: 'stair', from: [0, 0, -10], to: [0, -6, -20], width: 8, cheeks: false }]).base.get('stone')!);
    expect(stair.max.y).toBeLessThan(0);
    expect(Math.abs(stair.max.x - stair.min.x - 8)).toBeLessThan(CM);
    const water = box(buildFeatures([{ kind: 'basin', at: [5, -3, 5], shape: 'rect', size: [12, 6], rim: { width: 0.6, height: 0.5 } }]).base.get('water')!);
    expect(Math.abs(water.max.x - water.min.x - 12)).toBeLessThan(CM);
    expect(Math.abs(water.max.z - water.min.z - 6)).toBeLessThan(CM);
    const ob = box(buildFeatures([{ kind: 'obelisk', at: [0, -2, 0], height: 12, base: 1.6 }]).base.get('stone')!);
    expect(Math.abs(ob.max.y - 10)).toBeLessThan(CM);
    const w = new Writer('stone');
    gothicChurch(w, 136.4, [107, 26, 34], 68);
    expect(Math.abs(box(w.geometry()).max.y - 136.4)).toBeLessThan(CM);
  });

  it('places the skyline by bearing at a proxy distance that keeps its angle', () => {
    const sky: Feature = { kind: 'skyline', proxy: 700, items: [{ type: 'gothic', bearing: 90, distance: 2000, tower: 136.4, nave: [107, 26, 34] }] };
    const g = buildFeatures([sky]).skyline!, b = box(g);
    /* due east, 700 m off, and the tower subtends the same angle as at 2 km */
    expect(b.min.x).toBeGreaterThan(650);
    expect(Math.abs(b.max.y / 700 - 136.4 / 2000)).toBeLessThan(1e-4);
    const haze = g.getAttribute('glow');
    expect(haze.getX(0)).toBeGreaterThan(0);
    expect(haze.getX(0)).toBeLessThan(1);
  });

  it('draws box scrolls inside their bed, the same from the same seed', () => {
    const a = broderie(-10, -6, 10, 6, 7), b = broderie(-10, -6, 10, 6, 7);
    expect(a).toEqual(b);
    for (const c of a) for (const [x, z] of c) { expect(Math.abs(x)).toBeLessThanOrEqual(10); expect(Math.abs(z)).toBeLessThanOrEqual(6); }
  });

  it('switches near and far detail by the eye\'s distance, and disposes all it made', () => {
    const fabric = buildFabric({ parts: [], features: [{ ...block, balustrade: true, figures: 'vase' }], measure: { text: '', provenance: [], evidence: 'reconstruction' }, reconstructed: [] }, false);
    const near = fabric.group.children.filter((o) => o.name.endsWith('·stone'));
    const far = fabric.group.children.filter((o) => o.name.endsWith('·far'));
    expect(near.length).toBeGreaterThan(0);
    expect(far.length).toBeGreaterThan(0);
    fabric.update(new THREE.Vector3(10, 2, -40), 0, new THREE.Color());
    expect(near.every((o) => o.visible) && far.every((o) => !o.visible)).toBe(true);
    fabric.update(new THREE.Vector3(10, 2, -900), 0, new THREE.Color());
    expect(near.every((o) => !o.visible) && far.every((o) => o.visible)).toBe(true);
    let disposed = 0, made = 0;
    fabric.group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { made++; m.geometry.addEventListener('dispose', () => disposed++); } });
    fabric.dispose();
    expect(disposed).toBe(made);
  });
});
