import * as THREE from 'three';
import { expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { Cover, woodMargin } from '../src/field3d/cover';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { Trees } from '../src/field3d/trees';
import { groundOf, planOf, relief } from './relief';

it('Borodino at 12:04 — the arable strips stop before the outer trunks, even at the low end of the edge noise', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find(b => b.battleId === 'borodino')!;
  const { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  const plan = readPlan(relief(planOf(m.files.ground)), g)!;
  const cover = new Cover(g, { villages: [], works: [] }, plan);
  const trees = new Trees(g, cover, {}, 240), eye = new THREE.Vector3(1120.6, 1.7, -370.1);
  let trunks = 0;
  try {
    trees.update(eye);
    for (let i = 0; i < trees.count; i++) {
      const x = trees.list[4 * i]!, z = trees.list[4 * i + 1]!;
      if (Math.hypot(x - eye.x, z - eye.z) > 26 || trees.list[4 * i + 2]! < 12) continue;
      trunks++;
      const min = cover.at(cover.wood, x, z) - 0.5 * woodMargin.noise - 0.5 / 255;
      expect(min, [x, z].join(', ')).toBeGreaterThanOrEqual(woodMargin.full);
    }
    expect(trunks).toBeGreaterThanOrEqual(15);
    for (let dx = 50; dx <= 80; dx += 5) {
      const open = cover.at(cover.wood, eye.x + dx, eye.z) + 0.5 * woodMargin.noise;
      expect(open).toBeLessThan(0.1);
      expect(open).toBeLessThan(woodMargin.start);
    }
    expect(cover.at(cover.wood, eye.x + 100, eye.z) + 0.5 * woodMargin.noise).toBeLessThan(woodMargin.start);
  } finally { trees.dispose(); cover.dispose(); }
});

it('uploads only live stems after crossing a clearing and returning to the original wood', () => {
  const cols = 128, rows = 72, wood = new Float32Array(cols * rows);
  for (let k = 0; k < wood.length; k++) if (k % cols < 55) wood[k] = 1;
  const empty = new Float32Array(wood.length);
  const cover = { wood, shrub: empty, yard: empty, meadow: empty } as unknown as Cover;
  const g = { cols, rows, x0: 0, z0: 0, dx: 20, dz: 20, waterAt: () => 0 } as unknown as Ground;
  const trees = new Trees(g, cover, {}, 350);
  const move = (x: number) => {
    trees.update(new THREE.Vector3(x, 2, 700));
    const a = trees.mesh.geometry.getAttribute('aTree') as THREE.InstancedBufferAttribute;
    expect(a.updateRanges).toEqual(trees.count ? [{ start: 0, count: trees.count * 4 }] : []);
    return trees.list.slice(0, trees.count * 4);
  };
  try {
    const full = move(560);
    expect(full.length).toBeGreaterThan(4 * 4096);
    const edge = move(1120);
    expect(edge.length).toBeGreaterThan(0);
    expect(edge.length).toBeLessThan(full.length);
    expect(move(1820)).toHaveLength(0);
    expect(move(1120)).toEqual(edge);
    expect(move(560)).toEqual(full);
  } finally { trees.dispose(); }
});
