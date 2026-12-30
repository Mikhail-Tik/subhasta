import { expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { berezina1812 as scene } from '../src/data/eras/timemachine/berezina-1812';
import { inScene } from '../src/field3d/room/people';
import { placeAt } from '../src/field3d/room/gait';

const bank = scene.spaces.find(s => s.id === 'bank')!;

it('Studyanka · see the iron cramp on the box beside the way onto the bridge', () => {
  const cam = new PerspectiveCamera(bank.fov, 16 / 9, 0.05, 100);
  cam.position.set(...bank.eye);
  cam.lookAt(...bank.aim);
  cam.updateMatrixWorld();
  const iron = new Vector3(...scene.items.find(i => i.id === 'crampon')!.at);
  expect(cam.position.distanceTo(iron)).toBeLessThan(4);
  iron.project(cam);
  expect(Math.abs(iron.x)).toBeLessThan(0.8);
  expect(Math.abs(iron.y)).toBeLessThan(0.6);
  expect(Math.abs(iron.z)).toBeLessThan(1);
});

it('Studyanka · the first two metres stay on shore, clear of guards and the crowd', () => {
  const [x, , z] = bank.eye, [u, , v] = bank.aim;
  const length = Math.hypot(u - x, v - z);
  // Perpendicular distance to the segment, with both endpoints included.
  const gap = (px: number, pz: number) => {
    const t = Math.max(0, Math.min(2, ((px - x) * (u - x) + (pz - z) * (v - z)) / length));
    return Math.hypot(px - x - t * (u - x) / length, pz - z - t * (v - z) / length);
  };
  for (let i = 0; i <= 20; i++) {
    const a = x + (u - x) * i / (10 * length), b = z + (v - z) * i / (10 * length);
    for (const [x0, x1, z0, z1] of bank.blocks!) {
      expect(Math.hypot(Math.max(0, x0 - a, a - x1), Math.max(0, z0 - b, b - z1))).toBeGreaterThan(0.4);
    }
  }
  for (const { kind, at } of scene.clutter!) for (const [a, b] of at) {
    expect(gap(a, b), kind).toBeGreaterThan(kind === 'cart' || kind === 'horse' ? 1.3 : 0.6);
  }
  for (const f of inScene('berezina-1812', scene.people!).filter(f => f.space === bank.id)) {
    let nearest = Infinity;
    for (let time = 0; time <= 40; time += 0.25) {
      const p = placeAt(f, time);
      nearest = Math.min(nearest, gap(p.x, p.z));
    }
    expect(nearest, f.id).toBeGreaterThan(0.57);
  }
});
