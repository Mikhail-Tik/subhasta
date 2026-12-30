import { expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { maloyaroslavets1812 } from '../src/data/eras/timemachine/maloyaroslavets-1812';
import { petrovsky1812 } from '../src/data/eras/timemachine/petrovsky-1812';
import { bez, planArrival } from '../src/field3d/room/arrival';
import { inScene } from '../src/field3d/room/people';
import { placeAt, shownAt } from '../src/field3d/room/gait';

for (const [id, scene, space, targets] of [
  ['petrovsky-1812', petrovsky1812, 'gostinaya', ['pal-bed', 'pal-murat']],
  ['maloyaroslavets-1812', maloyaroslavets1812, 'gorodnya', ['got-cloth', 'got-map']],
] as const) {
  const room = scene.spaces.find(s => s.id === space)!;
  it(`${space} · both ways into the story fit in the initial view at 1920×1080`, () => {
    const eye = new PerspectiveCamera(room.fov, 16 / 9, 0.02, 100);
    eye.position.set(...room.eye);
    eye.lookAt(...room.aim);
    eye.updateMatrixWorld();
    for (const target of targets) {
      const item = scene.items.find(t => t.id === target)!;
      const p = new Vector3(...item.at).project(eye);
      expect(p.z, target).toBeGreaterThan(-1);
      expect(p.z, target).toBeLessThan(1);
      expect(Math.abs(p.x), target).toBeLessThan(0.84);
      expect(Math.abs(p.y), target).toBeLessThan(0.83);
    }
  });

  it(`${space} · free approach from the inner threshold and two more metres ahead`, () => {
    const plan = planArrival(scene, space)!;
    const people = inScene(id, scene.people!).filter(f => f.space === space);
    const [x, , z] = room.eye, [ax, , az] = room.aim;
    const len = Math.hypot(ax - x, az - z);
    // ArrivalPlan.at is the leg ENDING at the threshold. The yard and stairs
    // have a different floor and walls. Include the threshold itself (k = 0).
    const crossing = plan.crossings.find(c => c.space === space)!;
    const door = crossing.at + 1;
    const [x0, y0, z0] = plan.legs[crossing.at]!.path[3];
    expect([x0, z0]).toEqual(room.doors.find(d => d.to === plan.land)!.at);
    expect(y0).toBeCloseTo((room.floor ?? 0) + 1.7);
    expect(plan.legs[door]!.path[0]).toEqual([x0, y0, z0]);
    let time = plan.legs.slice(0, door).reduce((sum, leg) => sum + leg.ms / 1000, 0);
    const check = (px: number, pz: number, now: number) => {
      // Check in the plane of the floor. The floor upstairs is already above
      // everyone's height, and adding another 30 cm in the hut missed Bessières.
      for (const f of people) for (let late = 0; late <= 30; late += 0.5) {
        const p = placeAt(f, now + late);
        if (shownAt(f, now + late) > 0) {
          expect(Math.hypot(p.x - px, p.z - pz), f.id).toBeGreaterThan(0.5);
        }
      }
      for (const [a, b, c, d] of room.blocks ?? []) {
        expect(px > a && px < b && pz > c && pz < d, 'wall or furniture').toBe(false);
      }
    };
    for (const leg of plan.legs.slice(door)) {
      for (let k = 0; k <= 48; k++) {
        const [px, , pz] = bez(leg.path, k / 48);
        check(px, pz, time + leg.ms * k / 48000);
      }
      time += leg.ms / 1000;
    }
    for (let k = 0; k <= 20; k++) check(x + (ax - x) * k / (10 * len), z + (az - z) * k / (10 * len), time + k / 10);
  });
}
