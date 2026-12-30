import { expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { berezina1812 as scene } from '../src/data/eras/timemachine/berezina-1812';
import { inScene } from '../src/field3d/room/people';
import { placeAt } from '../src/field3d/room/gait';

it('Vlastov · see all three instruments beside a clear six-metre approach to the guns', () => {
  const room = scene.spaces.find(r => r.id === 'battery')!;
  const camera = new PerspectiveCamera(room.fov, 16 / 9, 0.05, 100);
  camera.position.set(...room.eye);
  camera.lookAt(...room.aim);
  camera.updateMatrixWorld();
  for (const item of scene.items.filter(i => i.space === room.id)) {
    const p = new Vector3(...item.at);
    expect(camera.position.distanceTo(p), item.id).toBeLessThan(5);
    p.project(camera);
    expect(Math.abs(p.z)).toBeLessThan(1);
    expect(Math.abs(p.x)).toBeLessThan(0.5);
    expect(Math.abs(p.y)).toBeLessThan(0.55);
  }
  const [x, , z] = room.eye, [u, , v] = room.aim;
  const length = Math.hypot(u - x, v - z);
  const dx = (u - x) / length, dz = (v - z) / length;
  const gap = (a: number, b: number) => {
    const t = Math.max(0, Math.min(6, dx * (a - x) + dz * (b - z)));
    return Math.hypot(a - (x + dx * t), b - (z + dz * t));
  };
  for (const { kind, at } of scene.clutter!) for (const [a, b] of at) {
    expect(gap(a, b), kind).toBeGreaterThan(kind === 'cannon' || kind === 'horse' ? 2 : 0.9);
  }
  for (const f of inScene('berezina-1812', scene.people!).filter(f => f.space === room.id)) {
    let nearest = Infinity;
    for (let time = 0; time <= 40; time += 0.25) {
      const p = placeAt(f, time);
      nearest = Math.min(nearest, gap(p.x, p.z));
    }
    expect(nearest, f.id).toBeGreaterThan(0.8);
  }
});
