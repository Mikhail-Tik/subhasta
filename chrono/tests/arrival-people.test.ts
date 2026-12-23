/* The eye walking in from the door to a 1:1 scene's first pose never goes through a person (board A-17): in Pskov 1917 it went
   through the footman, 0.15 m from his middle. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { around, bez, planArrival, PERSON_CLEAR, type P3 } from '../src/field3d/room/arrival';
import type { Figure } from '../src/types/sandbox';

describe('the walk in keeps clear of people', () => {
  it('bends a leg round a person standing on it, and leaves its ends where they were', () => {
    const leg: [P3, P3, P3, P3] = [[0, 1.6, 0], [1, 1.6, 0], [2, 1.6, 0], [3, 1.6, 0]];
    const man = { id: 'm', space: 'r', pose: 'stand', at: [1.5, 0.05], height: 1.8 } as unknown as Figure;
    const bent = around(leg, [man]);
    expect(bent[0]).toEqual(leg[0]);
    expect(bent[3]).toEqual(leg[3]);
    for (let k = 2; k <= 46; k++) { const [x, , z] = bez(bent, k / 48); expect(Math.hypot(x - 1.5, z - 0.05)).toBeGreaterThan(PERSON_CLEAR - 0.05); }
  });
  it('in every scene, no leg after the landing that stays inside a room passes through someone standing or sitting', async () => {
    const near: string[] = [];
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const s = await load(); const plan = planArrival(s, s.spaces[0]!.id); if (!plan) continue;
      const through = new Set(plan.crossings.map((c) => c.at));
      plan.legs.forEach((leg, li) => {
        if (li === 0 || through.has(li)) return;
        for (let k = 2; k <= 46; k++) {
          const [x, y, z] = bez(leg.path, k / 48);
          for (const f of s.people ?? []) {
            if (f.path?.length || y > (f.height ?? 1.75) + 0.25) continue;
            const d = Math.hypot(x - f.at[0], z - f.at[1]);
            if (d < 0.5) near.push(`${id}: ${f.id}, ${d.toFixed(2)} m`);
          }
        }
      });
    }
    expect([...new Set(near)]).toEqual([]);
  });
});
