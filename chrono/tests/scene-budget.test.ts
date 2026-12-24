/* Every 1:1 scene within what the engine draws smoothly (D-62, 24 Dec 2026). The bars are the heaviest scenes of that day with room to
   grow (Tarutino 51 people, the Winter Palace of 1914 3011 in its crowd and 3027 things in its streets, Kyiv 466 trees, Pushkin's
   Mikhailovskoe five waters, the Ipatiev house eleven rooms and twenty things to take up). A scene that needs more is not cut to fit:
   measure it first (`node tools/smooth.mjs --set budget`, and `npm run showing` for the 1812 showcase), then raise the bar here with
   the numbers in the commit. What one frame of a scene draws (triangles, draws, programs) is checked by those two in a browser. */
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { throngOf } from '../src/field3d/room/throng';
import { MAX_PEOPLE } from '../src/types/sandbox';

const BUDGET = { people: MAX_PEOPLE, crowd: 4000, streetThings: 4500, trees: 800, waters: 8, spaces: 16, things: 40 };

describe('every 1:1 scene within its budget (D-62)', () => {
  it('keeps its people, its crowd, its streets, its trees, its waters, its rooms and its things within the bars', async () => {
    const over: string[] = [];
    for (const [id, load] of Object.entries(ROOM_SCENES)) {
      const s = await load();
      const n = {
        people: s.people?.length ?? 0,
        crowd: throngOf({ id: s.id, spaces: s.spaces, people: s.people, clutter: s.clutter, date: s.date, lat: s.lat, lng: s.lng }).souls.length,
        streetThings: (s.clutter ?? []).reduce((k, c) => k + (Array.isArray(c.at) ? c.at.length : 1), 0),
        trees: (s.groves ?? []).reduce((k, g) => k + (g.area?.count ?? 0) + (g.at?.length ?? 0), 0),
        waters: (s.water ?? []).length, spaces: s.spaces.length, things: s.items?.length ?? 0,
      };
      for (const [k, v] of Object.entries(n)) if (v > BUDGET[k as keyof typeof BUDGET]) over.push(`${id}: ${k} ${v} > ${BUDGET[k as keyof typeof BUDGET]}`);
    }
    expect(over).toEqual([]);
  }, 120000);
});
