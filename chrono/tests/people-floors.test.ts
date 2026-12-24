/* H-41: everyone stands on the floor of the room they are in: a scene may give a figure's `depth` itself (measured from the scene's zero) or leave
   it to the floor of its space, and never both at once (the people of sixteen scenes had stood a storey off). */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { onTheirFloors } from '../src/field3d/room/people';

describe('the people of every scene', () => {
  it('stand on the floor of their space, on a step or a tier of it at most', async () => {
    const off: string[] = [];
    let upstairs = 0;
    for (const [id, read] of Object.entries(ROOM_SCENES)) {
      const scene = await read(), floors = new Map(scene.spaces.map((s) => [s.id, s.floor ?? 0]));
      for (const f of onTheirFloors(scene).people ?? []) {
        const floor = floors.get(f.space)!, feet = -(f.depth ?? 0);
        if (floor) upstairs++;
        if (floor && Math.abs(feet - floor) > 1) off.push(`${id}/${f.id}: ${feet} on a floor at ${floor}`);
      }
    }
    expect(off).toEqual([]);
    expect(upstairs).toBeGreaterThan(100);
  }, 60000);
});
