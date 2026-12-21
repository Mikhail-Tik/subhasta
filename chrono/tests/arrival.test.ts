/* The arrival from the globe into every 1:1 scene (field3d/room/arrival.ts): the eye comes down out of the sky onto a place one
   can stand on, never through a building, and a scene that opens in a room is entered through its own door. */

import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { bez, clear, descent, inside, planArrival, volumesOf } from '../src/field3d/room/arrival';
import type { RoomScene } from '../src/types/sandbox';

const scenes: [string, RoomScene][] = await Promise.all(Object.entries(ROOM_SCENES).map(async ([id, load]) => [id, await load()] as [string, RoomScene]));

describe('arrival from the globe', () => {
  it('a descent ends where it lands and starts at its height', () => {
    const p = descent([3, 1.7, -4], Math.PI / 2, 60);
    expect(bez(p, 1)).toEqual([3, 1.7, -4]);
    expect(bez(p, 0)[1]).toBeCloseTo(61.7, 6);
    /* from the east (bearing 90°): the start lies east of the landing place */
    expect(bez(p, 0)[0]).toBeGreaterThan(40);
    /* it falls all the way: never climbs on the way down */
    let y = Infinity;
    for (let i = 0; i <= 40; i++) { const h = bez(p, i / 40)[1]; expect(h).toBeLessThanOrEqual(y + 1e-9); y = h; }
  });

  it('a volume stops a path through it and not one over it', () => {
    const house = { x: 0, z: -20, hw: 6, hd: 6, y0: 0, y1: 12, turn: 0 };
    expect(inside(house, 0, 5, -20)).toBe(true);
    expect(inside(house, 0, 30, -20)).toBe(false);
    /* coming down from the north (bearing 0°) at about 45°: over a 12 m house 26–38 m away, but not through a tower 8 m behind */
    const far = { ...house, z: -32 }, tower = { x: 0, z: -8, hw: 2, hd: 2, y0: 0, y1: 14, turn: 0 };
    expect(clear(descent([0, 1.7, 0], 0, 60), [far])).toBe(true);
    expect(clear(descent([0, 1.7, 0], 0, 60), [tower])).toBe(false);
    /* the same tower turned 45° about its middle still stands in the way */
    expect(clear(descent([0, 1.7, 0], 0, 60), [{ ...tower, turn: 45 }])).toBe(false);
  });

  for (const [id, scene] of scenes) {
    it(`${id}: comes down onto its ground clear of its buildings`, () => {
      const plan = planArrival(scene, scene.spaces[0]!.id);
      if (!plan) {
        /* only a scene of rooms alone has no sky to come down from */
        expect(scene.spaces.every((s) => s.kind === 'interior')).toBe(true);
        return;
      }
      const land = scene.spaces.find((s) => s.id === plan.land)!;
      expect(land.kind).not.toBe('interior');
      const sky = plan.legs[0]!;
      const end = bez(sky.path, 1);
      /* the landing place is in the yard or street, at the walker's eye */
      expect(end[0]).toBeGreaterThanOrEqual(land.bounds[0] - 1e-6);
      expect(end[0]).toBeLessThanOrEqual(land.bounds[1] + 1e-6);
      expect(end[2]).toBeGreaterThanOrEqual(land.bounds[2] - 1e-6);
      expect(end[2]).toBeLessThanOrEqual(land.bounds[3] + 1e-6);
      expect(end[1]).toBeCloseTo((land.floor ?? 0) + 1.7, 5);
      expect(plan.height).toBeGreaterThanOrEqual(36);
      /* never through a building on the way down */
      expect(clear(sky.path, volumesOf(scene))).toBe(true);
      if (scene.spaces[0]!.kind === 'interior') {
        /* in at the room's own door, ending at the room's first pose */
        expect(plan.then).toBe(scene.spaces[0]!.id);
        const last = plan.legs.at(-1)!;
        expect(bez(last.path, 1)).toEqual(scene.spaces[0]!.eye);
        /* each threshold crossed ends inside its room, the last one in the room the scene opens in */
        expect(plan.crossings.at(-1)!.space).toBe(scene.spaces[0]!.id);
        for (const c of plan.crossings) {
          const room = scene.spaces.find((s) => s.id === c.space)!, at = bez(plan.legs[c.at]!.path, 1);
          expect(at[0]).toBeGreaterThanOrEqual(room.bounds[0] - 0.5);
          expect(at[0]).toBeLessThanOrEqual(room.bounds[1] + 0.5);
          expect(at[2]).toBeGreaterThanOrEqual(room.bounds[2] - 0.5);
          expect(at[2]).toBeLessThanOrEqual(room.bounds[3] + 0.5);
        }
      } else {
        expect(plan.then).toBeNull();
        expect(end).toEqual(scene.spaces[0]!.eye);
      }
    });
  }
});
