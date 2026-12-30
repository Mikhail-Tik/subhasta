import { PerspectiveCamera, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { poklonnaya1812 } from '../src/data/eras/timemachine/poklonnaya-1812';
import { placeAt } from '../src/field3d/room/gait';

it('Poklonnaya · the abandoned spade is ahead, clear of the timbers, the earthwork and the patrol', () => {
  const scene = poklonnaya1812;
  const r = scene.spaces.find(s => s.id === 'redoubt')!;
  const spade = new Vector3(...scene.items.find(t => t.id === 'spade')!.at);
  const camera = new PerspectiveCamera(r.fov, 16 / 9, 0.02, 100);
  camera.position.set(...r.eye);
  camera.lookAt(...r.aim);
  camera.updateMatrixWorld();
  const p = spade.clone().project(camera);
  expect(Math.abs(p.x)).toBeLessThan(0.32);
  expect(Math.abs(p.y)).toBeLessThan(0.74);
  expect(Math.abs(p.z)).toBeLessThan(1);
  expect(camera.position.distanceTo(spade)).toBeLessThan(4.5);
  const men = scene.people!.filter(f => f.space === r.id);
  const timbers = scene.fabric.parts.filter(f => f.kind === 'box' && f.at[0] < -34 && f.at[0] > -36 && f.at[2] < -3 && f.at[2] > -6);
  expect(timbers.length).toBeGreaterThanOrEqual(3);
  const step = new Vector3(...r.aim).sub(camera.position);
  step.y = 0;
  for (let i = 0; i <= 30; i++) {
    const { x, z } = camera.position.clone().addScaledVector(step, i / (10 * step.length()));
    for (const [a, b, c, d] of r.blocks ?? []) expect(x > a && x < b && z > c && z < d).toBe(false);
    for (const beam of timbers) {
      expect(Math.hypot(x - beam.at[0], z - beam.at[2])).toBeGreaterThan(Math.hypot(beam.size[0], beam.size[2]) / 2);
    }
    for (const f of men) for (let t = 0; t <= 30; t += 0.5) {
      const q = placeAt(f, t);
      expect(Math.hypot(x - q.x, z - q.z)).toBeGreaterThan(0.6);
    }
  }
});
