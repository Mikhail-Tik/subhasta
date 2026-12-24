/* The far and the plain of a crowd posed in a worker (field3d/room/farm.ts, D-56): the worker builds its company from a copy of the
   scene's people, as structured cloning gives it, and must write the very moments the page would have written. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { CELL } from '../src/field3d/room/company';
import { companyOf } from '../src/field3d/room/throng';
import { farmOf } from '../src/field3d/room/farm';

describe('the crowd posed in a worker', () => {
  it('writes from a copy of the scene the same far moments as the page, in every scene with a crowd', async () => {
    let crowds = 0;
    for (const load of Object.values(ROOM_SCENES)) {
      const s = await load(), d = { id: s.id, spaces: s.spaces, people: s.people, clutter: s.clutter, date: s.date, lat: s.lat, lng: s.lng };
      const page = companyOf(d), copy = companyOf(structuredClone(d));
      if (!page.souls.length) continue;
      crowds++;
      const a = new Float32Array(CELL), b = new Float32Array(CELL), n = page.souls.length;
      for (const i of [0, Math.floor(n / 3), Math.floor((2 * n) / 3), n - 1]) for (const t of [0, 3.1, 77.7, 401.25]) {
        page.write(i, t, a, 0); copy.write(i, t, b, 0);
        expect([...b], `${s.id} soul ${i} at ${t}`).toEqual([...a]);
      }
    }
    expect(crowds).toBeGreaterThan(10);
  }, 120000);

  it('is not there without a worker: the book writes everyone itself, as before', () => {
    expect(farmOf({ id: 'x', spaces: [], people: [], clutter: [], date: '1812-09-07', lat: 0, lng: 0 } as never)).toBeNull();
  });
});
