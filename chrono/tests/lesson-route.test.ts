/* The format of a lesson's route (lesson/route.ts, lesson/pack.ts; board U-0): read tolerantly, packed into a link and back. */
import { describe, expect, it } from 'vitest';
import { LIMITS, clip, isStopAddress, plannedMinutes, readRoute, slug, stopsWord, type LessonRoute } from '../src/lesson/route';
import { fromBase32, packRoute, packedAddress, readLessonAddress, toBase32, unpackRoute } from '../src/lesson/pack';

const sample: LessonRoute = {
  format: 1, id: 'borodino-day', title: 'Бородино: один день', era: 'war-1812', author: 'Учитель', grade: '8 класс', minutes: 40,
  about: 'Поле, сцена совета и пожар: что видели люди в тот же час.',
  stops: [
    { id: 'film', title: 'Глава «Бородино»', at: { kind: 'film', chapter: 'borodino', beat: 2, date: '1812-09-07' }, say: 'Найдите на карте Смоленскую дорогу.',
      look: [{ kind: 'page', label: 'Кутузов', ref: { kind: 'person', id: 'kutuzov' } }, { kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'ground', title: 'Флеши в 10 утра', at: { kind: 'address', hash: '#ground-borodino-d1812-09-07-1000-kutuzov' }, note: 'Спросить про овраг.\n\nПотом — Шевардино.',
      look: [{ kind: 'view', label: 'Глазами солдата', hash: '#ground-borodino-d1812-09-07-1000-soldier' }, { kind: 'hour', label: 'Полдень', time: '12:00' }] },
    { id: 'fili', title: 'Совет в Филях', at: { kind: 'address', hash: '#ground-fili-1812~k=map' }, look: [{ kind: 'thing', label: 'Карта', id: 'map' }], run: true, minutes: 8 },
    { id: 'over', title: 'Над Москвой', at: { kind: 'globe', lat: 55.75, lng: 37.62, km: 220, tilt: 38, chapter: 'moscow' } },
  ],
};

describe('reading a route', () => {
  it('keeps every field of a well-made route as it is', () => {
    const { route, dropped } = readRoute(JSON.parse(JSON.stringify(sample)));
    expect(dropped).toEqual([]);
    expect(route).toEqual(sample);
  });
  it('drops what it cannot open, says what, and keeps the rest', () => {
    const raw = { ...sample, stops: [
      ...sample.stops,
      { title: 'Ссылка наружу', at: { kind: 'address', hash: 'https://example.com/' } },
      { title: 'Маршрут в маршруте', at: { kind: 'address', hash: '#lesson-borodino-day' } },
      { title: 'Деталь без подписи', at: { kind: 'film', chapter: 'moscow' }, look: [{ kind: 'page', ref: { kind: 'person', id: 'kutuzov' } }, { kind: 'teleport', label: 'Куда-то' }] },
      'not a stop',
    ] };
    const { route, dropped } = readRoute(raw);
    expect(route!.stops.map((s) => s.title)).toEqual([...sample.stops.map((s) => s.title), 'Деталь без подписи']);
    expect(route!.stops.at(-1)!.look).toBeUndefined();
    expect(dropped.length).toBe(5);
    expect(dropped.join(' ')).toContain('адрес места не читается');
  });
  it('opens nothing without a title, an era or a stop', () => {
    expect(readRoute({ ...sample, title: '  ' }).route).toBeNull();
    expect(readRoute({ ...sample, era: 'War 1812!' }).route).toBeNull();
    expect(readRoute({ ...sample, stops: [] }).route).toBeNull();
    expect(readRoute('route').route).toBeNull();
    expect(readRoute(null).dropped).toEqual(['это не маршрут урока']);
  });
  it('cuts long words to the room the screen has, gives every stop its own id', () => {
    const long = 'Очень '.repeat(200);
    const { route } = readRoute({ ...sample, title: long, stops: [{ ...sample.stops[0], id: 'same', say: long }, { ...sample.stops[1], id: 'same' }] });
    expect(route!.title.length).toBeLessThanOrEqual(LIMITS.title);
    expect(route!.title.endsWith('…')).toBe(true);
    expect(route!.stops[0]!.say!.length).toBeLessThanOrEqual(LIMITS.say);
    expect(new Set(route!.stops.map((s) => s.id)).size).toBe(2);
  });
  it('reads a newer format as far as it understands and says so', () => {
    const { route, dropped } = readRoute({ ...sample, format: 2, extra: { anything: true } });
    expect(route!.stops.length).toBe(4);
    expect(dropped[0]).toMatch(/более новой версией/);
  });
  it('keeps the notes’ paragraphs, folds other white space, takes out control characters', () => {
    expect(clip('  a \t b\n\n\n\nc\u0007 ', 100, true)).toBe('a b\n\nc');
    expect(clip('a\nb', 100)).toBe('a b');
    expect(slug('Бородино 1812', 'r')).toBe('borodino-1812');
    expect(slug('Щит и ёлка', 'r')).toBe('shchit-i-elka');
    expect(slug('!!!', 'r')).toBe('r');
  });
  it('takes the page’s own forms of address, and no other', () => {
    for (const h of ['#borodino', '#ground-fili-1812~s=yard&a=lamp.1&k=map,cup&h=14.5', '#ground-borodino-d1812-09-07-1000-kutuzov', '#plan-borodino-1000',
      '#scene-raevsky-battery', '#p-kutuzov', '#w-id--with', '#links-person-kutuzov', '#read-tilsit']) expect(isStopAddress(h)).toBe(true);
    for (const h of ['borodino', '#', '#lesson-x', 'javascript:alert(1)', '#a b', '#<script>', '#' + 'a'.repeat(LIMITS.address)]) expect(isStopAddress(h)).toBe(false);
  });
  it('counts the plan and words it in Russian', () => {
    expect(plannedMinutes(sample)).toBe(40);
    expect(plannedMinutes({ ...sample, minutes: undefined } as LessonRoute)).toBe(8);
    expect([1, 2, 5, 11, 21, 22, 25, 112].map(stopsWord)).toEqual(['1\u00a0остановка', '2\u00a0остановки', '5\u00a0остановок', '11\u00a0остановок',
      '21\u00a0остановка', '22\u00a0остановки', '25\u00a0остановок', '112\u00a0остановок']);
  });
});

describe('a route in a link', () => {
  it('base32 goes there and back for every length', () => {
    for (let n = 0; n < 40; n++) {
      const b = Uint8Array.from({ length: n }, (_, i) => (i * 37 + n * 11) & 255);
      const s = toBase32(b);
      expect(s).toMatch(/^[a-z2-7]*$/);
      expect([...fromBase32(s)]).toEqual([...b]);
    }
  });
  it('packs a route into letters and digits only and reads the same route back', async () => {
    const code = await packRoute(sample);
    expect(code).toMatch(/^z[a-z2-7]+$/);
    const hash = packedAddress(code);
    expect(hash).toMatch(/^#lesson-x-[a-z0-9-]+$/);
    const addr = readLessonAddress(hash);
    expect(addr).toEqual({ code });
    expect(readRoute(await unpackRoute(code)).route).toEqual(sample);
    /* deflated, a route of four stops with Russian words is a link a messenger carries */
    expect(code.length).toBeLessThan(1600);
  });
  it('reads the long form a browser without a compressor writes', async () => {
    const raw = 'r' + toBase32(new TextEncoder().encode(JSON.stringify(sample)));
    expect(readRoute(await unpackRoute(raw)).route).toEqual(sample);
  });
  it('a cut or foreign code is refused, not half-read', async () => {
    const code = await packRoute(sample);
    await expect(unpackRoute(code.slice(0, code.length / 2))).rejects.toThrow();
    await expect(unpackRoute('q' + code.slice(1))).rejects.toThrow();
    await expect(unpackRoute('rabc1')).rejects.toThrow();
  });
  it('tells the page’s own routes from packed ones and from every other address', () => {
    expect(readLessonAddress('#lesson-borodino-day')).toEqual({ id: 'borodino-day' });
    expect(readLessonAddress('#lesson-x-zabc')).toEqual({ code: 'zabc' });
    expect(readLessonAddress('#lesson-x-q123')).toBeNull();
    expect(readLessonAddress('#lesson-')).toBeNull();
    expect(readLessonAddress('#borodino')).toBeNull();
  });
});
