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
