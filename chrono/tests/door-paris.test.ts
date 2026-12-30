import { expect, it } from 'vitest';
import { GROUNDS, GROUND_ROUTES } from '../src/data/eras';
import { deckOf } from '../src/field3d/crossing';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { groundOf, planOf, relief } from './relief';

it.each(['paris-1812', 'paris'])('%s · on the footbridge towards the Louvre, the shop still a view', async id => {
  const route = GROUND_ROUTES['war-1812']!.find(r => r.id === id)!;
  const { x, z, bearing } = route.eye!;
  const m = readGrounds(GROUNDS['war-1812']).find(q => q.battleId === id)!;
  const { heights, marks } = await groundOf(m);
  const g = new Ground(m, heights, marks);
  const buildings = readPlan(relief(planOf(m.files.ground)), g)!.masonry!.buildings;
  const bridge = deckOf(g, buildings.find(b => b.name === 'Мост Искусств')!);
  const radians = bearing * Math.PI / 180;
  const dx = Math.sin(radians), dz = -Math.cos(radians);
  const along = dx * bridge.ux + dz * bridge.uz;
  expect(along).toBeLessThan(-0.99); // towards the Louvre end
  for (const step of [-15, 0, 15, 30]) {
    const a = x + step * dx - bridge.a.x, b = z + step * dz - bridge.a.z;
    const distance = a * bridge.ux + b * bridge.uz;
    expect(distance).toBeGreaterThan(0);
    expect(distance).toBeLessThan(bridge.len);
    expect(Math.abs(a * bridge.uz - b * bridge.ux)).toBeLessThan(bridge.half - 1);
    expect(bridge.top).toBeGreaterThan(g.heightAt(x + step * dx, z + step * dz));
  }
  expect(route.views).toContainEqual(expect.objectContaining({ x: 580, z: -174, bearing: 109, tilt: 6 }));
});
