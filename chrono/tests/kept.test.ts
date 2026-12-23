/* «Только наращиваем» (the author's rule, 23 Dec 2026): nothing a place shows is ever taken away — no thing to pick up, no point to
   touch, no detail. The inventory beside this test (tests/kept.json) lists what every place has: each 1:1 scene of the time machine
   its things and secrets by id and its people, its clutter, trees, waters, roads and smokes by count; the globe its finds by id; the
   scenes after paintings and the paintings by id; the cartridge its scenes, voices, events, people, questions and battles. The test
   is red when anything listed is gone or a count fell. What is new passes, and

     KEPT_ADD=1 npx vitest run tests/kept.test.ts

   writes it into the inventory: that run only adds (a thing that is gone stays listed, and the test stays red). An entry may leave the
   inventory only with the author's own word, written in its commit; never to make the check green (AGENTS.md). */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CARTRIDGES } from '../src/data/eras';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import type { RoomScene } from '../src/types/sandbox';
import { relief } from './relief';

/** what a place has: lists of ids (each must stay) and counts (none may fall) */
type Held = Record<string, string[] | number>;
type Inventory = Record<string, Held>;

const FILE = join(__dirname, 'kept.json');
const placed = (list: { at?: unknown[] }[] | undefined): number => (list ?? []).reduce((n, x) => n + (Array.isArray(x.at) ? x.at.length : 1), 0);

async function inventoryNow(): Promise<Inventory> {
  const out: Inventory = {};
  /* the 1:1 scenes of the time machine */
  for (const [id, load] of Object.entries(ROOM_SCENES)) {
    const s: RoomScene = await load();
    out[`scene ${id}`] = {
      spaces: s.spaces.map((x) => x.id),
      items: s.items.map((x) => x.id),
      eggs: s.eggs.map((x) => x.id),
      people: (s.people ?? []).length,
      clutter: placed(s.clutter),
      groves: (s.groves ?? []).reduce((n, g) => n + (g.at?.length ?? 0) + (g.area?.count ?? 0), 0),
      water: (s.water ?? []).length,
      roads: (s.roads ?? []).length,
      smoke: (s.smoke ?? []).length,
      sametime: s.sametime.length,
      sound: s.sound.length,
    };
  }
  /* the globe's finds, the scenes after paintings, the paintings of the chapters and scenes */
  const finds = relief('field/1812-finds.json') as { finds: { id: string }[] };
  out['globe finds'] = { finds: finds.finds.map((f) => f.id) };
  const scenes = relief('field/scenes-war-1812.json') as { scenes: { id: string; people?: unknown[]; groups?: unknown[] }[] };
  for (const s of scenes.scenes) out[`painting scene ${s.id}`] = { people: (s.people ?? []).length, groups: (s.groups ?? []).length };
  const pictures = relief('field/pictures-war-1812.json') as { chapters: Record<string, { key: string }[]>; beats: Record<string, { key: string }[]> };
  for (const part of ['chapters', 'beats'] as const) for (const [k, list] of Object.entries(pictures[part] ?? {})) out[`pictures ${part} ${k}`] = { pictures: list.map((p) => p.key) };
  /* the cartridges */
  for (const [era, raw] of Object.entries(CARTRIDGES)) {
    const c = raw as {
      chapters: { id: string; narrativeBeats: unknown[]; quizzes?: unknown[] }[]; synchrony?: { id: string }[]; chronicle?: { id: string }[];
      people?: { id: string }[]; battles?: { id: string }[]; artworks?: { id: string }[];
    };
    for (const ch of c.chapters) out[`${era} chapter ${ch.id}`] = { scenes: ch.narrativeBeats.length, questions: (ch.quizzes ?? []).length };
    out[`${era} records`] = {
      voices: (c.synchrony ?? []).map((x) => x.id), events: (c.chronicle ?? []).map((x) => x.id), people: (c.people ?? []).map((x) => x.id),
      battles: (c.battles ?? []).map((x) => x.id), artworks: (c.artworks ?? []).map((x) => x.id),
    };
  }
  return out;
}

/** what of `was` is missing from `now`: ids gone, counts fallen */
export function lost(was: Inventory, now: Inventory): string[] {
  const out: string[] = [];
  for (const [place, held] of Object.entries(was)) {
    const here = now[place];
    if (!here) { out.push(`${place}: the place is gone`); continue; }
    for (const [what, v] of Object.entries(held)) {
      const n = here[what];
      if (Array.isArray(v)) {
        const has = new Set(Array.isArray(n) ? n : []);
        const gone = v.filter((id) => !has.has(id));
        if (gone.length) out.push(`${place}: ${what} gone — ${gone.join(', ')}`);
      } else if (typeof n !== 'number' || n < v) out.push(`${place}: ${what} ${v} → ${typeof n === 'number' ? n : 'none'}`);
    }
  }
  return out;
}
/** the inventory grown by what is new: lists gain new ids, counts rise; nothing is taken out */
export function grown(was: Inventory, now: Inventory): Inventory {
  const out: Inventory = JSON.parse(JSON.stringify(was)) as Inventory;
  for (const [place, held] of Object.entries(now)) {
    const into = (out[place] ??= {});
    for (const [what, v] of Object.entries(held)) {
      const w = into[what];
      if (Array.isArray(v)) into[what] = [...(Array.isArray(w) ? w : []), ...v.filter((id) => !(Array.isArray(w) && w.includes(id)))];
      else into[what] = Math.max(typeof w === 'number' ? w : 0, v);
    }
  }
  return out;
}

describe('«только наращиваем»: nothing a place shows is taken away', () => {
  it('the inventory\'s own rules: a thing gone or a count fallen is caught; adding never takes out', () => {
    const was: Inventory = { 'scene a': { items: ['cup', 'pen'], people: 3 } };
    expect(lost(was, { 'scene a': { items: ['cup', 'pen', 'lamp'], people: 4 } })).toEqual([]);
    expect(lost(was, { 'scene a': { items: ['cup'], people: 3 } })).toEqual(['scene a: items gone — pen']);
    expect(lost(was, { 'scene a': { items: ['cup', 'pen'], people: 2 } })).toEqual(['scene a: people 3 → 2']);
    expect(lost(was, {})).toEqual(['scene a: the place is gone']);
    expect(grown(was, { 'scene a': { items: ['cup'], people: 1 }, 'scene b': { items: ['x'] } }))
      .toEqual({ 'scene a': { items: ['cup', 'pen'], people: 3 }, 'scene b': { items: ['x'] } });
  });

  it('every place keeps all it had: things, points and details only grow', async () => {
    const was = JSON.parse(readFileSync(FILE, 'utf8')) as Inventory;
    const now = await inventoryNow();
    if (process.env.KEPT_ADD) writeFileSync(FILE, JSON.stringify(grown(was, now), null, 1) + '\n');
    expect(lost(was, now)).toEqual([]);
  }, 60000);
});
