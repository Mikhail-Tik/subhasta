/* A room's ceiling is counted from the scene's zero, as the engine reads it (camera.ts, breath.ts): in every 1:1 scene the first eye of a
   room is under its ceiling, and there is room for a person between its floor and it. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';

describe('the rooms of the 1:1 scenes', () => {
  it('have their first eye between the floor and the ceiling', async () => {
    const wrong: string[] = [];
    for (const load of Object.values(ROOM_SCENES)) {
      const s = await load();
      for (const r of s.spaces) if (r.kind === 'interior' && !(r.ceiling > r.eye[1] + 0.25 && r.ceiling > (r.floor ?? 0) + 1.9)) wrong.push(`${s.id}/${r.id}: eye ${r.eye[1]}, floor ${r.floor ?? 0}, ceiling ${r.ceiling}`);
    }
    expect(wrong).toEqual([]);
  });
});
