/* The walk in from the door to a 1:1 scene's first pose goes round the columns of its rooms (board A-21): flying into the
   Constituent Assembly the eye brushed a column of the colonnade between the halls. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { bez, planArrival, postsOf } from '../src/field3d/room/arrival';

describe('the walk in keeps clear of columns', () => {
  it('in every scene, no leg after the landing that stays inside a room passes within 0.3 m of a column', async () => {
    const near: string[] = [];
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const s = await load(); const plan = planArrival(s, s.spaces[0]!.id); if (!plan) continue;
      const rooms = s.spaces.filter((r) => r.kind === 'interior');
      const posts = postsOf(s, rooms);
      const through = new Set(plan.crossings.map((c) => c.at));
      plan.legs.forEach((leg, li) => {
        if (li === 0 || through.has(li)) return;
        for (let k = 2; k <= 46; k++) {
          const [x, y, z] = bez(leg.path, k / 48);
          for (const p of posts) {
            if (y > (p.height ?? 3)) continue;
            const gap = Math.hypot(x - p.at[0], z - p.at[1]) - ((p as unknown as { clear: number }).clear ?? 0) - 0.25;
            if (gap < 0.3) near.push(`${id}: ${p.id}, ${gap.toFixed(2)} m`);
          }
        }
      });
    }
    expect([...new Set(near.map((n) => n.split(',')[0]))]).toEqual([]);
  });
});

describe('the walk in keeps inside its rooms', () => {
  it('in every scene, a leg after the landing that stays in a room never leaves that room (no wall is crossed)', async () => {
    const out: string[] = [];
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const s = await load(); const plan = planArrival(s, s.spaces[0]!.id); if (!plan) continue;
      const through = new Set(plan.crossings.map((c) => c.at));
      plan.legs.forEach((leg, li) => {
        if (li === 0 || through.has(li)) return;
        const [a, , , d] = leg.path;
        const room = s.spaces.find((r) => [a, d].every((p) => p[0] >= r.bounds[0] - 0.6 && p[0] <= r.bounds[1] + 0.6 && p[2] >= r.bounds[2] - 0.6 && p[2] <= r.bounds[3] + 0.6));
        if (!room || room.kind !== 'interior') return;
        for (let k = 1; k < 48; k++) {
          const [x, , z] = bez(leg.path, k / 48);
          if (x < room.bounds[0] - 0.6 || x > room.bounds[1] + 0.6 || z < room.bounds[2] - 0.6 || z > room.bounds[3] + 0.6) { out.push(`${id} leg ${li}`); break; }
        }
      });
    }
    expect(out).toEqual([]);
  });
});
