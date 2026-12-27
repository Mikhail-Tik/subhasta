import { expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { deckOf } from '../src/field3d/crossing';
import { Footing } from '../src/field3d/footing';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { buildWorks } from '../src/field3d/works';
import { groundOf, planOf, relief } from './relief';

it('Smolensk: a visitor stands on the Dnieper deck, not in the river below it', async () => {
  const m = readGrounds(GROUNDS['war-1812']).find(b => b.battleId === 'smolensk')!;
  const { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  const plan = readPlan(relief(planOf(m.files.ground)), g)!.masonry!;
  const floor = new Footing();
  buildWorks(g, [], [], plan, [], floor);
  const d = deckOf(g, plan.buildings.find(b => b.kind === 'bridge' && b.to)!);
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const x = d.a.x + t * d.len * d.ux, z = d.a.z + t * d.len * d.uz;
    expect(floor.height(x, z, g.heightAt(x, z), 570)).toBeCloseTo(d.top);
  }
  expect(floor.height(21.29, -1040, g.heightAt(21.29, -1040), 570)).toBeCloseTo(d.top);
});

it('a lifted deck disappears at the recorded minute, while its ramps stay on both banks', () => {
  const g = { heightAt: () => 0 }, floor = new Footing();
  const c = { x: 0, z: 0, to: { x: 24, z: 0 }, w: 6 };
  buildWorks(g, [], [], null, [{ ...c, logs: 'left' }], floor);
  buildWorks(g, [], [], null, [{ ...c, logs: 'taken' }], floor, 390);
  expect(floor.height(12, 2.99, 0, 389.9)).toBeCloseTo(0.7);
  expect(floor.height(12, 3.01, 0, 389.9)).toBe(0);
  expect(floor.height(12, 0, 0, 390)).toBe(0);
  for (const x of [-4, 28]) expect(floor.height(x, 0, 0, 400)).toBeCloseTo(0.3);
  expect(floor.height(-8, 0, 0, 389)).toBe(0);
});

it('the visitor can crest an earthwork across cell boundaries, then descend to the field', () => {
  const g = { heightAt: () => 3 }, floor = new Footing();
  buildWorks(g, [{ kind: 'lunette', x: 0, z: 0, yaw: 0, trace: [{ x: -32, z: 0 }, { x: 32, z: 0 }] }], [], null, [], floor);
  for (const x of [-16.01, -16, -15.99, 0, 16]) {
    const height = (z: number) => floor.height(x, z, 3, 720);
    expect(height(0)).toBeGreaterThan(5);
    expect(height(0)).toBeLessThan(5.42);
    for (const side of [-1, 1]) {
      expect(height(2 * side)).toBeGreaterThan(3.6);
      expect(height(2 * side)).toBeLessThan(height(0));
      expect(height(9 * side)).toBe(3);
    }
  }
});

it('planks turn with a skew deck and both ramps, keeping the log rails and piers', () => {
  const g = { heightAt: () => 0 };
  const yaw = Math.atan2(24, -18);
  const mesh = buildWorks(g, [], [], null, [{ x: 0, z: 0, to: { x: -18, z: 24 }, w: 6 }]);
  const kinds = Array.from(mesh.getAttribute('aKind').array);
  const planks = kinds.filter(k => k > 6.5);
  expect(planks).toHaveLength(3 * 12);
  expect(kinds).toContain(1);
  for (const k of planks) expect(k - 10).toBeCloseTo(yaw);
});
