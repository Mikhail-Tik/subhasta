import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { GROUND_ROUTES } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { CONTROLS } from '../src/field3d/shared/keys';
import { filmBeat, filmPlace, goStop, groundBookmark, placeOfAddress, showLook, stopWhen, type LessonHost } from '../src/lesson/host';
import { LESSON_KEYS, lessonAct } from '../src/lesson/keys';
import type { LessonStop } from '../src/lesson/route';

const ix = loadEra(era1812);
const routes = GROUND_ROUTES['war-1812'];

/* A page that only writes down what it is asked to do: the lesson's acts are the page's, so the test reads which ones it asks. */
function fakeHost(over: Partial<LessonHost> = {}): { host: LessonHost; calls: string[] } {
  const calls: string[] = [];
  const host: LessonHost = {
    era: 'war-1812', ix, routes,
    film: (t) => calls.push(`film ${t.toFixed(4)}`),
    overGlobe: (lat, lng, km, tilt, t) => calls.push(`globe ${lat} ${lng} ${km} ${tilt ?? ''} ${t === undefined ? '' : t.toFixed(3)}`),
    open: (h) => calls.push(`open ${h}`),
    address: () => '#roots',
    eyes: () => false,
    page: (r) => calls.push(`page ${r.kind} ${r.id}`),
    glance: (lat, lng) => calls.push(`glance ${lat} ${lng}`),
    follow: (p) => calls.push(`follow ${p}`),
    take: (id) => { calls.push(`take ${id}`); return true; },
    minutes: (m) => { calls.push(`minutes ${m}`); return true; },
    sheet: (s) => calls.push(`sheet ${s}`),
    hold: (on) => calls.push(`hold ${on}`),
    held: () => null,
    placeKey: () => '',
    here: () => ({ hash: '#roots', beat: null, title: '' }),
    projector: () => false,
    closeSheet: () => calls.push('close'),
    openSheet: () => calls.push('sheet lessons'),
    shortLessons: () => calls.push('short'),
    view: () => null,
    see: () => false,
    hand: () => null,
    showHand: () => false,
    door: () => null,
    arriving: () => false,
    prepare: () => undefined,
    enter: () => false,
    ...over,
  };
  return { host, calls };
}

describe('a stop on the film: the scene found again by its day', () => {
  const ci = ix.chapters.findIndex((c) => c.id === 'borodino');
  const beats = ix.beats.filter((b) => b.chapterIndex === ci);
  it('takes the scene by its number when it is still on the stop\'s day', () => {
    const b = beats[2]!, date = filmPlace(b).date!;
    expect(filmBeat(ix, { chapter: 'borodino', beat: 2, date })).toBe(b);
  });
  it('finds the scene by its day when the chapter\'s scenes moved (a scene added before it)', () => {
    const b = beats[3]!, date = filmPlace(b).date!;
    const found = filmBeat(ix, { chapter: 'borodino', beat: 0, date })!;
    expect(filmPlace(found).date).toBe(date);
  });
  it('falls back to the chapter\'s first scene, and to nothing for a chapter the cartridge has not', () => {
    expect(filmBeat(ix, { chapter: 'borodino' })).toBe(beats[0]);
    expect(filmBeat(ix, { chapter: 'no-such-chapter', beat: 0 })).toBeNull();
  });
  it('writes the scene the page shows as a stop that comes back to it', () => {
    for (const b of beats) expect(filmBeat(ix, filmPlace(b))).toBe(b);
  });
});

describe('the page\'s own acts for a stop', () => {
  it('flies the film to the stop\'s scene; a chapter\'s address is the film at its start', () => {
    const { host, calls } = fakeHost();
    const b = filmBeat(ix, { chapter: 'neman', beat: 0 })!;
    goStop(host, { kind: 'film', chapter: 'neman', beat: 0 });
    goStop(host, { kind: 'address', hash: '#borodino' });
    expect(calls).toEqual([`film ${b.t.toFixed(4)}`, `film ${ix.chapters.find((c) => c.id === 'borodino')!.timelineStart.toFixed(4)}`]);
  });
  it('opens a place by its address, as a link does', () => {
    const { host, calls } = fakeHost();
    goStop(host, { kind: 'address', hash: '#ground-fili-1812' });
    expect(calls).toEqual(['open #ground-fili-1812']);
  });
  it('changes the hour and the eyes in place on the ground already open, and builds no new ground', () => {
    const asked: string[] = [];
    const { host, calls } = fakeHost({ eyes: (b, m, id) => { asked.push(`${b} ${m} ${id}`); return true; } });
    goStop(host, { kind: 'address', hash: '#ground-borodino-d1812-09-07-1000-kutuzov' });
    expect(asked).toEqual(['borodino 600 kutuzov']);
    expect(calls).toEqual([]);
  });
  it('leaves an address the page is opening already (a reload) to the page', () => {
    const { host, calls } = fakeHost({ address: () => '#ground-fili-1812', placeKey: () => '' });
    goStop(host, { kind: 'address', hash: '#ground-fili-1812' });
    expect(calls).toEqual([]);
  });
  it('puts the free camera over a point on the stop\'s day', () => {
    const { host, calls } = fakeHost();
    goStop(host, { kind: 'globe', lat: 55.5, lng: 35.8, km: 400, tilt: 30, date: '1812-09-07' });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatch(/^globe 55\.5 35\.8 400 30 0\.\d{3}$/);
  });
  it('shows each kind of detail by one act of the page', () => {
    const { host, calls } = fakeHost();
    showLook(host, { kind: 'page', label: 'Кутузов', ref: { kind: 'person', id: 'kutuzov' } });
    showLook(host, { kind: 'point', label: 'Мост', lat: 54.3, lng: 28.4 });
    showLook(host, { kind: 'follow', label: 'За Барклаем', person: 'barclay' });
    showLook(host, { kind: 'thing', label: 'Карта', id: 'map' });
    showLook(host, { kind: 'hour', label: 'Полдень', time: '12:30' });
    showLook(host, { kind: 'sheet', label: 'Часы', sheet: 'hours' });
    showLook(host, { kind: 'view', label: 'Глазами Наполеона', hash: '#ground-fili-1812~ward' });
    expect(calls).toEqual(['page person kutuzov', 'glance 54.3 28.4', 'follow barclay', 'take map', 'minutes 750', 'sheet hours', 'open #ground-fili-1812~ward']);
  });
});

describe('a field\'s dated bookmark', () => {
  it('reads the battle, the minute from its first day and the eyes', () => {
    expect(groundBookmark('#ground-borodino-d1812-09-07-1000-napoleon', ix)).toEqual({ battle: 'borodino', minute: 600, eyes: 'napoleon' });
    expect(groundBookmark('#ground-borodino-d1812-09-07-1600', ix)).toEqual({ battle: 'borodino', minute: 960, eyes: '' });
  });
  it('is not a bookmark for a scene, a broken hour or a battle the cartridge has not', () => {
    expect(groundBookmark('#ground-fili-1812', ix)).toBeNull();
    expect(groundBookmark('#ground-borodino-d1812-09-07-2500', ix)).toBeNull();
    expect(groundBookmark('#ground-nowhere-d1812-09-07-1000', ix)).toBeNull();
  });
});

describe('what a stop\'s address opens and its day', () => {
  it('names a 1:1 scene by the switcher and a field by the cartridge', () => {
    expect(placeOfAddress('#ground-fili-1812', ix, routes)).toMatchObject({ what: 'scene', id: 'fili-1812', year: 1812 });
    expect(placeOfAddress('#ground-fili-1812~ward', ix, routes)).toMatchObject({ what: 'scene', id: 'fili-1812' });
    const f = placeOfAddress('#ground-borodino-d1812-09-07-1000-kutuzov', ix, routes);
    expect(f).toMatchObject({ what: 'field', id: 'borodino', date: '1812-09-07' });
    expect(f.title).toBe(ix.fields.get('borodino')!.name);
  });
  it('names the film, the plan, a picture\'s scene, a chapter and a page of the reading room', () => {
    expect(placeOfAddress('#borodino', ix, routes).what).toBe('chapter');
    expect(placeOfAddress('#plan-borodino', ix, routes).what).toBe('plan');
    expect(placeOfAddress('#film-borodino', ix, routes).what).toBe('film');
    expect(placeOfAddress('#scene-moscow-after-fire', ix, routes)).toMatchObject({ what: 'picture', id: 'moscow-after-fire' });
    expect(placeOfAddress('#p-kutuzov', ix, routes).what).toBe('page');
  });
  it('writes the day in both styles for Russia in 1812 and the year alone for a scene', () => {
    const at = (place: LessonStop['at']): LessonStop => ({ id: 's', title: 't', at: place });
    expect(stopWhen(at({ kind: 'address', hash: '#ground-borodino-d1812-09-07-1000' }), ix, routes)).toBe(ix.dual ? '26 августа (7 сентября) 1812 г.' : '7 сентября 1812 г.');
    expect(stopWhen(at({ kind: 'address', hash: '#ground-fili-1812' }), ix, routes)).toBe('1812\u00a0г.');
    expect(stopWhen(at({ kind: 'address', hash: '#p-kutuzov' }), ix, routes)).toBe('');
  });
});

describe('the lesson\'s keys', () => {
  it('give each act one or two keys and no key twice', () => {
    const codes = LESSON_KEYS.flatMap((k) => [...k.codes]);
    expect(new Set(codes).size).toBe(codes.length);
    for (const k of LESSON_KEYS) for (const c of k.codes) expect(lessonAct(c)).toBe(k.act);
    expect(lessonAct('KeyQ')).toBeNull();
  });
  it('take from the ground no key of its own but the phases, which a stop replaces, and Esc, taken only to put the pointer, the spotlight or the list away (LESSONS.md)', () => {
    const ground = new Set(CONTROLS.flatMap((c) => [...(c.codes ?? [])]));
    const shared = LESSON_KEYS.flatMap((k) => [...k.codes]).filter((c) => ground.has(c));
    expect(shared.sort()).toEqual(['Escape', 'PageDown', 'PageUp']);
  });
  it('leave the walk, the flight and the pick-up keys alone (WASD, arrows, Space, E, F)', () => {
    for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyE', 'KeyF']) expect(lessonAct(c)).toBeNull();
  });
});
