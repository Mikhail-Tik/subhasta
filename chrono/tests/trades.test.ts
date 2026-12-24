/* tests/trades.test.ts — H-13: a market stall of its own trade and a tent of its own cut: whole numbers, on the ground, of a sane size
   and weight; and no scene of the globe keeps the one striped stall or the striped pavilion for its age by oversight. */
import { describe, expect, it } from 'vitest';
import type * as THREE from 'three';
import { buildClutter } from '../src/field3d/room/streets';
import { stallGeometry, tentGeometry } from '../src/field3d/room/trades';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import type { Goods, StallRoof, TentCut } from '../src/types/sandbox';

const GOODS: Goods[] = ['fish', 'crocks', 'furs', 'greens', 'bronze', 'fruit', 'cloth', 'thread', 'bread', 'gingerbread', 'relics', 'garments', 'books'];
const ROOFS: StallRoof[] = ['planks', 'canvas', 'open'];
const CUTS: TentCut[] = ['army', 'booth', 'plain'];

describe('the trades of a market', () => {
  it('stand on the ground, fit their place and stay light', () => {
    for (const goods of GOODS) for (const roof of ROOFS) {
      const g = stallGeometry(goods, roof), p = g.getAttribute('position');
      g.computeBoundingBox();
      const b = g.boundingBox!, where = `${goods}/${roof}`;
      expect(Array.from(p.array).every(Number.isFinite), where).toBe(true);
      expect(b.min.y, where).toBeGreaterThan(-0.06); expect(b.max.y, where).toBeLessThan(2.9);
      expect(Math.max(-b.min.x, b.max.x), where).toBeLessThan(1.35); expect(b.min.z, where).toBeGreaterThan(-1.05); expect(b.max.z, where).toBeLessThan(0.95);
      expect(p.count / 3, where).toBeLessThan(13000);
      g.dispose();
    }
  });
  it('tents of an army, of a market, of a camp are whole', () => {
    for (const cut of CUTS) {
      const g = tentGeometry(cut);
      g.computeBoundingBox();
      expect(Array.from(g.getAttribute('position').array).every(Number.isFinite), cut).toBe(true);
      expect(g.boundingBox!.max.y, cut).toBeGreaterThan(2); expect(g.boundingBox!.max.y, cut).toBeLessThan(4.6); expect(g.boundingBox!.min.y, cut).toBeGreaterThan(-0.1);
      g.dispose();
    }
  });
  it('every stall and tent of the scenes names its own trade or cut', async () => {
    const plain: string[] = [];
    for (const id of Object.keys(ROOM_SCENES)) for (const c of (await ROOM_SCENES[id as keyof typeof ROOM_SCENES]!()).clutter ?? []) if ((c.kind === 'stall' && !c.stall) || (c.kind === 'tent' && !c.tent)) plain.push(`${id} ${c.kind}`);
    expect(plain).toEqual([]);
  });
});

describe('a great market', () => {
  it('shows the goods of the stalls near the eye, the others in lumps, and every stall once', () => {
    const at = Array.from({ length: 90 }, (_, i): [number, number, number] => [(i % 10) * 6, Math.floor(i / 10) * 9, 0]);
    const c = buildClutter([{ kind: 'stall', at, stall: { goods: ['relics', 'books', 'bread'], roof: 'canvas' }, note: { text: '', provenance: [], evidence: 'reconstruction' } }])!;
    const meshes = c.group.children as THREE.InstancedMesh[], tris = () => meshes.reduce((n, m) => n + (m.visible ? (m.count * (m.geometry.index ?? m.geometry.getAttribute('position')).count) / 3 : 0), 0);
    for (const eye of [{ x: 0, z: 0 }, { x: 27, z: 36 }, { x: 300, z: 0 }]) {
      c.update(1, eye);
      expect(meshes.reduce((n, m) => n + m.count, 0)).toBe(90);
      expect(tris()).toBeLessThan(260000);
    }
    expect(meshes.filter((m) => m.count)).toHaveLength(1);
    c.dispose();
  });
});
