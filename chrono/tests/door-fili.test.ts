import { expect, it } from 'vitest';
import { fili1812 } from '../src/data/eras/timemachine/fili-1812';
import { doorStepped } from '../src/field3d/shared/threshold';

for (const [from, to] of [['street', 'seni'], ['seni', 'izba']] as const) {
  it(`Fili · straight ahead from ${from} reaches ${to} through the opening`, () => {
    const room = fili1812.spaces.find(s => s.id === from)!;
    const [x, , z] = room.eye, [ax, , az] = room.aim;
    const heading = Math.atan2(x - ax, z - az);
    const dx = -Math.sin(heading), dz = -Math.cos(heading);
    const door = room.doors.find(d => d.to === to)!;
    // The eye ray bisects the log wall in the opening, not through the jamb.
    if (from === 'seni') expect(Math.abs(x + dx * (-8 - z) / dz - door.at[0])).toBeLessThan(0.2);
    else expect(Math.abs(z + dz * (4 - x) / dx - door.at[1])).toBeLessThan(0.25);

    for (let step = 0; step <= 90; step++) {
      const p = { x: x + dx * step / 10, z: z + dz * step / 10 };
      for (const [a, b, c, d] of room.blocks ?? []) {
        expect(p.x > a && p.x < b && p.z > c && p.z < d).toBe(false);
      }
      for (const f of fili1812.people!) if (f.space === from && !f.path?.length) {
        expect(Math.hypot(f.at[0] - p.x, f.at[1] - p.z), f.id).toBeGreaterThan(0.55);
      }
      const i = doorStepped(room.doors, p, heading, 0);
      if (i >= 0) {
        expect(room.doors[i]!.to).toBe(to);
        return;
      }
    }
    throw new Error('The first nine metres miss the door');
  });
}
