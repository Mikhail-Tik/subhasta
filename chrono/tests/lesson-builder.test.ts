/* A teacher's own routes (lesson/store.ts) and the catalog the builder offers (lesson/catalog.ts): the catalog is read from the
   registries, so a place added to the page is a stop the same day. */
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import type { SceneFile } from '../src/core/scenes';
import { GROUND_ROUTES } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { describeLook, describePlace, filmGroups, paintingGroup, placeGroup } from '../src/lesson/catalog';
import { filmBeat, placeOfAddress } from '../src/lesson/host';
import { readRoute, type LessonRoute } from '../src/lesson/route';
import { routeStore, STORE_KEY } from '../src/lesson/store';
import { relief } from './relief';

const ix = loadEra(era1812);
const routes = GROUND_ROUTES['war-1812'];

function memoryStorage(refuse = false): Pick<Storage, 'getItem' | 'setItem'> & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => { if (refuse) throw new Error('full'); data.set(k, v); } };
}
const route = (id: string, title = 'Урок'): LessonRoute => ({ format: 1, id, title, era: 'war-1812', stops: [{ id: 's1', title: 'Фили', at: { kind: 'address', hash: '#ground-fili-1812' } }] });

describe('a teacher\'s own routes, kept in the browser', () => {
  it('are put, read, changed and taken away, newest first', () => {
    const st = memoryStorage(), store = routeStore(st);
    store.put(route('my-a')); store.put(route('my-b'));
    expect(store.list().map((r) => r.id)).toEqual(['my-b', 'my-a']);
    store.put({ ...route('my-a'), title: 'Другой' });
    expect(store.get('my-a')?.title).toBe('Другой');
    expect(store.list().map((r) => r.id)).toEqual(['my-b', 'my-a']);
    store.remove('my-b');
    expect(store.list().map((r) => r.id)).toEqual(['my-a']);
    expect(JSON.parse(st.data.get(STORE_KEY)!)).toHaveLength(1);
  });
  it('read a broken record as no route, and a damaged list as an empty one', () => {
    const st = memoryStorage();
    st.data.set(STORE_KEY, JSON.stringify([route('my-a'), { format: 1, id: 'x' }, 'junk']));
    expect(routeStore(st).list().map((r) => r.id)).toEqual(['my-a']);
    st.data.set(STORE_KEY, '{not json');
    expect(routeStore(st).list()).toEqual([]);
  });
  it('are kept for the visit when the browser refuses to store them (a private window, a full storage)', () => {
    const store = routeStore(memoryStorage(true));
    store.put(route('my-a'));
    expect(store.list().map((r) => r.id)).toEqual(['my-a']);
    const none = routeStore(null);
    none.put(route('my-b'));
    expect(none.get('my-b')?.id).toBe('my-b');
  });
  it('get an id of latin letters from a Russian title, marked as the teacher\'s and never taken twice', () => {
    const store = routeStore(memoryStorage());
    expect(store.freeId('Бородино за урок')).toBe('my-borodino-za-urok');
    store.put(route('my-borodino-za-urok'));
    expect(store.freeId('Бородино за урок')).toBe('my-borodino-za-urok-2');
    expect(store.freeId('!!!')).toBe('my-route-1');
    expect(store.freeId('my-route', ['my-route-1'])).toBe('my-route-2');
    expect(readRoute(route(store.freeId('Щит и меч'))).route?.id).toBe('my-shchit-i-mech');
  });
});

describe('the builder\'s catalog', () => {
  it('offers every scene of the film, chapter by chapter, each a stop that comes back to that scene', () => {
    const groups = filmGroups(ix);
    expect(groups.map((g) => g.id)).toEqual(ix.chapters.map((c) => `film-${c.id}`));
    expect(groups.reduce((n, g) => n + g.items.length, 0)).toBe(ix.beats.length);
    for (const g of groups) for (const it of g.items) {
      if (it.at.kind !== 'film') throw new Error('a film stop');
      const b = filmBeat(ix, it.at)!;
      expect(b.beatInChapter).toBe(it.at.beat);
    }
  });
  it('offers every place of the switcher at 1:1, in the order of the years, without its secondary doors', () => {
    const g = placeGroup(routes, ix);
    expect(g.items.length).toBe(routes.filter((r) => !r.secondary).length);
    for (const it of g.items) {
      if (it.at.kind !== 'address') throw new Error('an address');
      expect(placeOfAddress(it.at.hash, ix, routes).what).toMatch(/^(scene|field)$/);
    }
    const years = g.items.map((it) => Number(/^(\d+)( до)?/.exec(it.note)![1]) * (it.note.includes('до н.') ? -1 : 1));
    expect([...years].sort((a, b) => a - b)).toEqual(years);
  });
  it('offers the scenes after paintings by their own addresses', () => {
    const f = relief('field/scenes-war-1812.json') as SceneFile;
    const g = paintingGroup(f.scenes);
    expect(g.items.map((i) => i.at)).toEqual(f.scenes.map((s) => ({ kind: 'address', hash: `#scene-${s.id}` })));
  });
});

describe('a stop in words for the teacher\'s list', () => {
  it('names the film\'s scene, the ground\'s hour and eyes, a 1:1 scene and a painting', () => {
    expect(describePlace({ kind: 'film', chapter: 'borodino', beat: 0, date: '1812-08-29' }, ix, routes)).toMatch(/^Фильм · глава «.+», сцена 1 «.+»$/);
    expect(describePlace({ kind: 'address', hash: '#ground-borodino-d1812-09-07-1000-kutuzov' }, ix, routes)).toMatch(/^На земле 1:1 · .+, 10:00 · глазами: .+$/);
    expect(describePlace({ kind: 'address', hash: '#ground-fili-1812~ward' }, ix, routes)).toBe(`Сцена 1:1 · ${routes.find((r) => r.id === 'fili-1812')!.title} (с тем, что в ней сделано)`);
    expect(describePlace({ kind: 'address', hash: '#scene-moscow-after-fire' }, ix, routes)).toBe('Сцена по картине · moscow-after-fire');
    expect(describePlace({ kind: 'film', chapter: 'nowhere' }, ix, routes)).toMatch(/нет/);
  });
  it('names each kind of detail', () => {
    expect(describeLook({ kind: 'hour', label: 'x', time: '10:30' })).toBe('час 10:30');
    expect(describeLook({ kind: 'sheet', label: 'x', sheet: 'hours' })).toBe('«Часы боя»');
    expect(describeLook({ kind: 'thing', label: 'x', id: 'map' })).toBe('вещь в руки');
  });
});
