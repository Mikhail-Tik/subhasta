/* BOARD L-94: the eye that comes in from the globe goes through nobody. tests/arrival-people looks at the places the data give; here everyone is
   where they are at that second: in the parts of the stories, on their ways, and on the legs that cross a threshold too (at Fili an officer
   waited in the very doorway, 0.05 m from the way in). A slow machine comes down later than the clock says: up to twelve seconds. */
import { expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { bez, planArrival } from '../src/field3d/room/arrival';
import { inScene } from '../src/field3d/room/people';
import { placeAt, shownAt } from '../src/field3d/room/gait';

it('nobody stands in the way in, wherever a story has put them', { timeout: 60000 }, async () => {
  const near = new Map<string, number>();
  for (const [id, load] of Object.entries(ROOM_SCENES)) {
    const s = await load(), plan = planArrival(s, s.spaces[0]!.id), people = inScene(id, s.people ?? []);
    let clock = 0;
    for (const [li, leg] of (plan?.legs ?? []).entries()) {
      const t0 = clock; clock += leg.ms / 1000;
      if (!li) continue;                     // the way down from the sky
      for (let k = 0; k <= 48; k++) {
        const [x, y, z] = bez(leg.path, k / 48);
        for (const f of people) if (y <= (f.height ?? 1.75) + 0.25) for (let late = 0; late <= 12; late += 0.5) {
          const t = t0 + clockOf(k, leg.ms) + late, p = placeAt(f, t);
          /* who is on their feet goes by: they are met on the way, not stood in it */
          if (p.walking > 0.02 && !(f.part && late < 3)) continue;
          const d = Math.hypot(p.x - x, p.z - z);
          if (d < 0.49 && shownAt(f, t) > 0) near.set(`${id}: ${f.id}`, Math.min(d, near.get(`${id}: ${f.id}`) ?? 9));
        }
      }
    }
  }
  expect([...near].map(([who, d]) => `${who}, ${d.toFixed(2)} m`)).toEqual([]);
});
const clockOf = (k: number, ms: number): number => ((k / 48) * ms) / 1000;
