/* Our ready lesson routes (lesson/routes/): every stop and every detail lands on something the cartridge and the switcher hold
   today. A scene renamed, a chapter's scenes moved, a pair of eyes taken off a ground, a thing taken out of a room — this fails
   and names the stop, so a route never leads a class to an empty place. */
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import type { SceneFile } from '../src/core/scenes';
import { CARTRIDGES, GROUND_ROUTES } from '../src/data/eras';
import lessons from '../src/data/eras/1812/lessons.generated.json';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { filmBeat, filmPlace, groundBookmark, placeOfAddress } from '../src/lesson/host';
import { ownAddress, packRoute, packedAddress, readLessonAddress, unpackRoute } from '../src/lesson/pack';
import { LIMITS, SHEETS, isStopAddress, readRoute, type LessonRoute, type StopLook } from '../src/lesson/route';
import { LESSON_ROUTES } from '../src/lesson/routes';
import { readView } from '../src/lesson/view';
import { readState } from '../src/core/sandbox';
import { planArrival } from '../src/field3d/room/arrival';
import { RELIEF, relief } from './relief';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function suite(era: string, least: number): void {
  const ix = loadEra(CARTRIDGES[era] as Parameters<typeof loadEra>[0]);
  const routes = GROUND_ROUTES[era] ?? [];
  /* our ready routes, and the drafts beside them (chrono/lessons/drafts): held to the same checks before the author takes one in */
  const drafts = readdirSync(join(__dirname, '..', 'lessons', 'drafts')).filter((f) => f.endsWith('.lesson.json'))
    .map((f) => readRoute(JSON.parse(readFileSync(join(__dirname, '..', 'lessons', 'drafts', f), 'utf8'))).route)
    .filter((r): r is LessonRoute => !!r && r.era === era);
  const ours = [...(LESSON_ROUTES[era] ?? []), ...drafts];
  const pictureFile = `field/scenes-${era}.json`;
  const pictures = new Set(existsSync(join(RELIEF, pictureFile)) ? (relief(pictureFile) as SceneFile).scenes.map((s) => s.id) : []);
  type GroundLessonJson = { kind: string; battleId?: string; perspectives?: { id: string }[] };
  const eyesOf = (battle: string): string[] =>
    (((lessons as unknown as { lessons: GroundLessonJson[] }).lessons).find((l) => l.kind === 'ground' && l.battleId === battle)?.perspectives ?? []).map((p) => p.id);
  const people = new Set([...ix.people.keys(), ...ix.roster.keys()]);

  /** The room scene a stop's address opens, if it is one of the time machine's 1:1 scenes. */
  function roomOf(hash: string): string | null {
    const p = placeOfAddress(hash, ix, routes);
    return p.what === 'scene' && p.id in ROOM_SCENES ? p.id : null;
  }
  async function thingsOf(room: string): Promise<Set<string>> {
    const s = await ROOM_SCENES[room]!();
    return new Set(s.items.map((i) => i.id));
  }
  function checkAddress(hash: string, where: string): void {
    expect(isStopAddress(hash), where).toBe(true);
    const p = placeOfAddress(hash, ix, routes);
    expect(p.what, `${where}: ${hash} opens nothing the page knows`).not.toBe('other');
    if (p.what === 'picture') expect(pictures.has(p.id), `${where}: no scene after a painting «${p.id}»`).toBe(true);
    if (p.what === 'field') expect(ix.fields.has(p.id), `${where}: no battle «${p.id}»`).toBe(true);
    const g = groundBookmark(hash.split('~')[0]!, ix);
    if (g) {
      const b = ix.fields.get(g.battle)!;
      const days = Math.round((Date.parse(b.date.end ?? b.date.start) - Date.parse(b.date.start)) / 864e5) + 1;
      expect(g.minute, `${where}: ${hash} outside the battle's days`).toBeLessThan(days * 1440);
      if (g.eyes) expect(eyesOf(g.battle), `${where}: the ground of «${g.battle}» has no eyes «${g.eyes}»`).toContain(g.eyes);
    }
  }

  describe(`our ready lesson routes of ${era}`, () => {
    it('are there, each read back as it is written (no field dropped, nothing past its limit)', () => {
      expect(ours.length).toBeGreaterThanOrEqual(least);
      for (const r of ours) {
        const back = readRoute(JSON.parse(JSON.stringify(r)));
        expect(back.dropped, r.id).toEqual([]);
        expect(back.route, r.id).toEqual(r);
        expect(r.era).toBe(era);
        expect(r.stops.length).toBeLessThanOrEqual(LIMITS.stops);
      }
    });
    it('have their own ids, and stops with their own ids in each route', () => {
      const ids = ours.map((r) => r.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id.startsWith('my-'), `«my-» is a teacher's own: ${id}`).toBe(false);
      for (const r of ours) {
        const s = r.stops.map((x) => x.id);
        expect(new Set(s).size, r.id).toBe(s.length);
      }
    });
    it('give every stop a task or a question for the class (a route adds no facts: its lines ask, the places answer)', () => {
      for (const r of ours) for (const s of r.stops) {
        expect(s.say?.length ?? 0, `${r.id}/${s.id}`).toBeGreaterThan(20);
        expect(/[?]|Найдите|Покажите|Назовите|Проследите|Сравните|Посмотрите|Возьмите|Откройте/u.test(s.say ?? ''), `${r.id}/${s.id}: «${s.say}»`).toBe(true);
      }
    });

    it('land each film stop on the very scene its number names, on its day (not on a fallback)', () => {
      for (const r of ours) for (const s of r.stops) {
        if (s.at.kind !== 'film') continue;
        const where = `${r.id}/${s.id}`;
        const b = filmBeat(ix, s.at);
        expect(b, `${where}: no chapter «${s.at.chapter}»`).not.toBeNull();
        expect(filmPlace(b!), where).toEqual({ kind: 'film', chapter: s.at.chapter, beat: s.at.beat, date: s.at.date });
      }
    });

    it('open by each address a place the page holds: the switcher\'s scene, a battle with these eyes, a painting\'s scene', () => {
      for (const r of ours) for (const s of r.stops) {
        if (s.at.kind === 'address') checkAddress(s.at.hash, `${r.id}/${s.id}`);
        for (const l of s.look ?? []) if (l.kind === 'view') checkAddress(l.hash, `${r.id}/${s.id} «${l.label}»`);
      }
    });

    it('point each detail at what exists: a person\'s page or road, a sheet of the page, an hour, a thing of the room on the screen', async () => {
      const things = new Map<string, Set<string>>();
      for (const r of ours) for (const s of r.stops) {
        const where = `${r.id}/${s.id}`;
        const room = s.at.kind === 'address' ? roomOf(s.at.hash) : null;
        for (const l of (s.look ?? []) as StopLook[]) {
          const tag = `${where} «${l.label}»`;
          switch (l.kind) {
            case 'page': if (l.ref.kind === 'person') expect(people.has(l.ref.id), tag).toBe(true); break;
            case 'follow': expect(ix.people.has(l.person), tag).toBe(true); break;
            case 'sheet': expect(SHEETS).toContain(l.sheet); break;
            case 'hour': expect(l.time, tag).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/); break;
            case 'thing': {
              const field = s.at.kind === 'address' ? placeOfAddress(s.at.hash, ix, routes) : null;
              if (field?.what === 'field') { expect((ix.pkg.fieldThings ?? []).some((x) => x.id === l.id && x.battleId === field.id), `${tag}: no «${l.id}» on ${field.id}`).toBe(true); break; }
              expect(room, `${tag}: a thing on a stop that is no 1:1 room or field`).not.toBeNull();
              if (!things.has(room!)) things.set(room!, await thingsOf(room!));
              expect(things.get(room!)!.has(l.id), `${tag}: no «${l.id}» in ${room}`).toBe(true);
              break;
            }
            case 'point': expect(Math.abs(l.lat)).toBeLessThanOrEqual(90); break;
            case 'view': break;
          }
        }
      }
    });

    it('keep a field\'s thing in hand only for a thing that lies on that field', () => {
      for (const r of ours) for (const s of r.stops) {
        if (!s.hand) continue;
        const p = s.at.kind === 'address' ? placeOfAddress(s.at.hash, ix, routes) : null;
        const id = s.hand.split(',')[0];
        expect(p?.what, `${r.id}/${s.id}`).toBe('field');
        expect((ix.pkg.fieldThings ?? []).some((x) => x.id === id && x.battleId === p!.id), `${r.id}/${s.id}: no «${id}»`).toBe(true);
      }
    });

    it('take no detail away from a place: a route adds buttons over the place and none of its own things are left out', async () => {
      /* Mikhail's rule (AGENTS.md): nothing a place holds is taken off. A route's things are a few the teacher points at; the room
         keeps all its others in reach. Here: every room a route visits still has more things than the route names. */
      for (const r of ours) for (const s of r.stops) {
        const room = s.at.kind === 'address' ? roomOf(s.at.hash) : null;
        if (!room) continue;
        const named = (s.look ?? []).filter((l) => l.kind === 'thing').length;
        expect((await thingsOf(room)).size, `${r.id}/${s.id}`).toBeGreaterThan(named);
      }
    });

    /* U-17: a scene flies the class in from the sky, comes down before its door and walks in to the space its address names
       (F-32, field3d/room/arrival.ts). That space — or the stop's recorded view's — holds what the stop's question is about,
       or has the door into the space that does: the class opens on the thing or one step from it, never across the scene. */
    it('open each 1:1 scene in the space of the stop\'s things, or at the door into it', async () => {
      for (const r of ours) for (const s of r.stops) {
        const room = s.at.kind === 'address' ? roomOf(s.at.hash) : null;
        if (!room) continue;
        const data = await ROOM_SCENES[room]!();
        const v = s.view ? readView(s.view) : null;
        const opens = v?.on === 'room' ? v.view.space : readState(data, s.at.kind === 'address' ? s.at.hash : '').space;
        const spaceOf = (id: string): string | undefined => data.items.find((i) => i.id === id)?.space;
        const wanted = (s.look ?? []).flatMap((l) => (l.kind === 'thing' ? [spaceOf(l.id)] : [])).filter((x): x is string => !!x);
        if (!wanted.length) continue;
        const here = data.spaces.find((x) => x.id === opens)!;
        const reached = wanted.includes(opens) || here.doors.some((d) => wanted.includes(d.to));
        expect(reached, `${r.id}/${s.id}: opens in «${opens}», its things are in ${[...new Set(wanted)].join(', ')}`).toBe(true);
        /* a room of a scene that has a street or a yard is walked into from it; a scene all of rooms opens in its room */
        const outside = data.spaces.some((x) => x.kind !== 'interior');
        expect(planArrival(data, opens) !== null || here.kind !== 'interior' || !outside, `${r.id}/${s.id}: no way in from out of doors to «${opens}»`).toBe(true);
      }
    });

    it('pass as a link of a modest length, and each comes back from its own short address', async () => {
      for (const r of ours) {
        expect(readLessonAddress(ownAddress(r.id))).toEqual({ id: r.id });
        const code = await packRoute(r as LessonRoute);
        const hash = packedAddress(code);
        expect(hash.length, r.id).toBeLessThan(6000);
        expect(readLessonAddress(hash)).toEqual({ code });
        expect(readRoute(await unpackRoute(code)).route, r.id).toEqual(r);
      }
    });
  });
}

suite('war-1812', 5);
suite('revolution-1917', 3);
