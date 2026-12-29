import { expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { tarutino1812 as camp } from '../src/data/eras/timemachine/tarutino-1812';
import { doorStepped } from '../src/field3d/shared/threshold';
import { inScene } from '../src/field3d/room/people';
import { placeAt, shownAt } from '../src/field3d/room/gait';

for (const [name, item] of [['street', 'watch'], ['izba', 'report']] as const) {
  const room = camp.spaces.find(r => r.id === name)!;
  const target = camp.items.find(i => i.id === item)!;
  it(`Tarutino · ${item} lies within the central part of the frame and within four and a half metres`, () => {
    const camera = new PerspectiveCamera(room.fov, 16 / 9, 0.05, 100);
    camera.position.set(...room.eye);
    camera.lookAt(...room.aim);
    camera.updateMatrixWorld();
    const p = new Vector3(...target.at);
    expect(camera.position.distanceTo(p)).toBeLessThan(4.5);
    p.project(camera);
    expect(Math.abs(p.z)).toBeLessThan(1);
    expect(Math.abs(p.x)).toBeLessThan(0.55);
    expect(Math.abs(p.y)).toBeLessThan(0.55);
  });

  it(`Tarutino · steady first two metres towards the ${item}, no involuntary doorway`, () => {
    const [x, , z] = room.eye, [u, , v] = room.aim;
    const heading = Math.atan2(x - u, z - v);
    const men = inScene('tarutino-1812', camp.people!).filter(f => f.space === name);
    const barrel = camp.clutter!.find(c => c.kind === 'barrel')!.at[0]!;
    for (let i = 0; i <= 20; i++) {
      const a = x - Math.sin(heading) * i / 10, b = z - Math.cos(heading) * i / 10;
      expect(doorStepped(room.doors, { x: a, z: b }, heading, 0)).toBe(-1);
      for (const [x0, x1, z0, z1] of room.blocks ?? []) expect(a > x0 && a < x1 && b > z0 && b < z1).toBe(false);
      if (name === 'street') expect(Math.hypot(a - barrel[0], b - barrel[1])).toBeGreaterThan(0.8);
      for (const f of men) {
        let nearest = Infinity;
        for (let t = 0; t <= 40; t += 0.25) {
          const p = placeAt(f, t);
          if (shownAt(f, t) > 0) nearest = Math.min(nearest, Math.hypot(a - p.x, b - p.z));
        }
        expect(nearest, f.id).toBeGreaterThan(0.5);
      }
    }
  });
}
