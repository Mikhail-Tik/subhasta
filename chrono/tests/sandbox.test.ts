import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { act, checkScene, eggsFound, emptyState, glow, hourAt, look, questOf, questStep, readState, writeState } from '../src/core/sandbox';
import { bezier, flightPath, spring } from '../src/field3d/room/camera';
import { cityOf, epochsOf } from '../src/data/eras/timemachine';
import { GROUND_ROUTES } from '../src/data/eras';
import { ROOM_SCHEMA_READS, type RoomScene, type Sourced } from '../src/types/sandbox';

const said = (text: string): Sourced => ({ text, evidence: 'confirmed', provenance: [{ sourceId: 'a', citationDetail: 'т. 1, с. 1', certainty: 'V' }] });
const made = (text: string): Sourced => ({ text, evidence: 'reconstruction', basis: 'по аналогии', provenance: [] });

function fixture(): RoomScene {
  const item = (id: string, lens: 'history' | 'society' | 'science' | 'art', action = false) => ({
    id, name: id, shape: 'flasks', space: id === 'g' ? 'yard' : 'lab', at: [0, 0.8, 0] as [number, number, number], lenses: [lens],
    caption: said(`Подпись ${id}`), ...(action ? { action: { verb: 'Зажечь', done: 'Горит', states: 2 } } : {}),
  });
  return {
    schemaVersion: '2.18', id: 'test-1748', place: 'Петербург', title: 'Тест', year: 1748, date: '1748-11-15', hour: 11, lat: 59.94, lng: 30.28,
    calendar: 'julian', dateLine: '1748', lede: said('Вступление'),
    spaces: [
      { id: 'lab', name: 'Лаборатория', kind: 'interior', bounds: [-4, 4, -3, 3], ceiling: 4, eye: [0, 1.7, 2], aim: [0, 1.4, -2], fov: 55, doors: [{ to: 'yard', at: [0, 3], label: 'Во двор' }] },
      { id: 'yard', name: 'Двор', kind: 'yard', bounds: [-20, 20, 3, 30], ceiling: 30, eye: [0, 1.7, 12], aim: [0, 3, 0], fov: 55, doors: [{ to: 'lab', at: [0, 3.5], label: 'В лабораторию' }] },
    ],
    fabric: { parts: [{ kind: 'box', at: [0, 0, 0], size: [8, 4, 6], material: 'plaster' }], measure: said('Мера'), reconstructed: [] },
    items: [item('a', 'history', true), item('b', 'science'), item('c', 'society'), item('d', 'art'), item('e', 'science', true), item('f', 'history'), item('g', 'art')],
    quest: { title: 'Расследование', steps: [
      { prompt: 'Найдите a', need: { looked: 'b' }, reveal: said('Раз') },
      { prompt: 'Зажгите', need: { item: 'a', state: 1 }, reveal: said('Два') },
      { prompt: 'Линза', need: { lens: 'science' }, reveal: said('Три') },
    ], finale: said('Финал') },
    eggs: [{ id: 'x', item: 'c', title: 'Икс', reveal: said('Тайна') }, { id: 'y', item: 'd', title: 'Игрек', reveal: made('Мелочь') }],
    horizon: { then: said('Тогда'), today: { ...said('Сегодня'), asof: '2026-12-16' } },
    sametime: [{ id: 's', date: '1748', place: 'Париж', line: said('Монтескьё') }],
    sound: [{ id: 'fire', space: 'lab', gain: 0.5, note: made('Огонь') }],
    sources: [{ id: 'a', sourceType: 'academic_monograph', authorOrInstitution: 'ИМЛИ РАН', title: 'ФЭБ', url: 'https://feb-web.ru/feb/lomonos/' }],
    gaps: ['Люди не показаны'],
  };
}

describe('the sandbox of a 1:1 scene', () => {
  it('writes its state into the address and reads it back the same', () => {
    const scene = fixture();
    let s = emptyState(scene);
    expect(writeState(scene, s)).toBe('#ground-test-1748');
    s = act(scene, s, 'a');
    s = look(look(s, 'b'), 'c');
    s = { ...s, lens: 'science', space: 'yard', hour: 14.5, horizon: 'today' };
    const hash = writeState(scene, s);
    expect(hash).toBe('#ground-test-1748~s=yard&l=science&z=today&h=14.5&a=a.1&k=b,c');
    expect(readState(scene, hash)).toEqual(s);
    expect(readState(scene, '#ground-test-1748~s=nowhere&l=magic&a=zz.4,a.9&k=q&h=99')).toEqual(emptyState(scene));
  });
  it('cycles an action and drops it when it comes back to the start', () => {
    const scene = fixture();
    const on = act(scene, emptyState(scene), 'a');
    expect(on.acts).toEqual({ a: 1 });
    expect(act(scene, on, 'a').acts).toEqual({});
    expect(act(scene, on, 'b')).toBe(on);
  });
  it('takes the quest in order and finds the eggs by looking', () => {
    const scene = fixture();
    let s = emptyState(scene);
    expect(questStep(scene, s)).toBe(0);
    s = { ...act(scene, s, 'a'), lens: 'science' };
    expect(questStep(scene, s)).toBe(0); // the first step was not taken: the others wait
    s = look(s, 'b');
    expect(questStep(scene, s)).toBe(3);
    expect(eggsFound(scene, s)).toEqual([]);
    expect(eggsFound(scene, look(s, 'c')).map(e => e.id)).toEqual(['x']);
  });
  it('lights its own lens fully, the others faintly, and nothing without a lens', () => {
    const [a] = fixture().items;
    expect([glow(a!, ''), glow(a!, 'history'), glow(a!, 'art')]).toEqual([0, 1, 0.25]);
  });
  it('passes the package check, and refuses U in a release, a banned host, a long caption, the years after 2022', () => {
    const scene = fixture();
    expect(checkScene(scene, 'release')).toEqual([]);
    scene.items[0]!.caption.provenance[0] = { sourceId: 'a', citationDetail: 'с. 2', certainty: 'U' };
    expect(checkScene(scene, 'draft').map(i => i.level)).toEqual(['warning']);
    expect(checkScene(scene, 'release').map(i => i.level)).toEqual(['error']);
    const bad = fixture();
    bad.sources.push({ id: 'w', sourceType: 'academic_monograph', authorOrInstitution: 'x', title: 'y', url: 'https://ru.wikipedia.org/wiki/X' });
    bad.items[1]!.caption = { ...said('я'.repeat(141)) };
    bad.sametime.push({ id: 'late', date: '2024', place: 'Москва', line: said('после рамки') });
    bad.items.splice(5);
    const messages = checkScene(bad, 'release').map(i => i.message).join(' | ');
    expect(messages).toMatch(/запрещённый узел/);
    expect(messages).toMatch(/141 знаков/);
    expect(messages).toMatch(/вне рамки проекта/);
    expect(messages).toMatch(/предметов 5/);
  });
});

describe('the eye of a 1:1 scene', () => {
  it('settles on a critically damped spring without overshoot', () => {
    let x = 0; const v = { v: 0 }; let peak = 0;
    for (let i = 0; i < 240; i++) { x = spring(x, v, 1, 8, 1 / 60); peak = Math.max(peak, x); }
    expect(peak).toBeLessThanOrEqual(1 + 1e-9);
    expect(x).toBeCloseTo(1, 4);
  });
  it('flies on a curve that rises in its middle and stays under the ceiling', () => {
    const from = new Vector3(0, 1.7, 0), to = new Vector3(12, 1.7, 0);
    const [a, b, c, d] = flightPath(from, to, 3.2);
    const mid = bezier(a, b, c, d, 0.5, new Vector3());
    expect(mid.y).toBeGreaterThan(1.7);
    for (let u = 0; u <= 1; u += 0.05) expect(bezier(a, b, c, d, u, new Vector3()).y).toBeLessThanOrEqual(2.85 + 1e-9);
    expect(bezier(a, b, c, d, 0, new Vector3()).equals(from)).toBe(true);
    expect(bezier(a, b, c, d, 1, new Vector3()).distanceTo(to)).toBeLessThan(1e-9);
  });
});

describe('the time machine', () => {
  it('lists a city’s years oldest first, one stop a year', () => {
    const routes = GROUND_ROUTES['war-1812']!;
    expect(epochsOf(routes, 'petersburg').map(r => r.year)).toEqual([...new Set(routes.filter(r => r.place && cityOf(r.place) === 'Петербург').map(r => r.year))].sort());
    expect(epochsOf(routes, 'paris-1812').map(r => r.year)).toEqual([1789, 1812, 1814]);
    expect(epochsOf(routes, 'borodino')).toHaveLength(1);
    expect(epochsOf(routes, 'nowhere')).toEqual([]);
  });
});

describe('the time machine’s scenes', async () => {
  it('the glass on the Poklonnaya Gora looks at the Kremlin, 7 km off at about 73°, and the check refuses a glass that cannot be raised', async () => {
    const { poklonnaya1812 } = await import('../src/data/eras/timemachine/poklonnaya-1812');
    const glass = poklonnaya1812.items.find(i => i.sight)!;
    const [x, , z] = glass.sight!.at;
    expect(Math.hypot(x, z)).toBeGreaterThan(7000);
    expect(Math.hypot(x, z)).toBeLessThan(7500);
    expect((Math.atan2(x, -z) * 180) / Math.PI).toBeCloseTo(73, 0);
    const broken = { ...poklonnaya1812, items: poklonnaya1812.items.map(i => i.sight ? { ...i, action: undefined } : i) };
    expect(checkScene(broken, 'release').some(e => e.level === 'error')).toBe(true);
  });
  const { ROOM_SCENES } = await import('../src/data/eras/timemachine');
  const { SHAPES } = await import('../src/field3d/room/props');
  for (const [id, load] of Object.entries(ROOM_SCENES)) {
    it(`${id}: passes the package check as a release, with a route, known shapes and its items within reach`, async () => {
      const scene = await load();
      expect(scene.id).toBe(id);
      expect(checkScene(scene, 'release')).toEqual([]);
      const route = GROUND_ROUTES['war-1812']!.find(r => r.id === id)!;
      expect(route).toMatchObject({ engine: 'room', year: scene.year });
      /* the same city, though a scene may call it by its name of the day (Петроград in 1917) */
      expect(cityOf(route.place!)).toBe(cityOf(scene.place));
      /* the diamond on the globe stands where the scene does, and the scene is of the approved schema */
      expect(route.at![0]).toBeCloseTo(scene.lat, 3);
      expect(route.at![1]).toBeCloseTo(scene.lng, 3);
      expect(ROOM_SCHEMA_READS).toContain(scene.schemaVersion);
      for (const item of scene.items) expect(Object.keys(SHAPES)).toContain(item.shape);
      for (const n of [0, 1]) for (const item of scene.items) expect(SHAPES[item.shape]!(n).getAttribute('position').count).toBeGreaterThan(0);
      /* the doors lead to each other's spaces and stand within reach of where one walks */
      for (const s of scene.spaces) for (const d of s.doors) {
        const [x0, x1, z0, z1] = s.bounds;
        expect(d.at[0] >= x0 - 1 && d.at[0] <= x1 + 1 && d.at[1] >= z0 - 1 && d.at[1] <= z1 + 1).toBe(true);
      }
      /* H-23: a house that is a place of its own says where one is, in a line that rests on the scene's sources */
      for (const s of scene.spaces) if (s.about) {
        expect(s.about.title).not.toBe(scene.title);
        expect(s.about.lede.text.length).toBeLessThanOrEqual(200);
        for (const p of s.about.lede.provenance) expect(scene.sources.map((q) => q.id)).toContain(p.sourceId);
      }
      /* the eye height of every space's first pose is the walker's 1.7 m */
      for (const s of scene.spaces) expect(s.eye[1] - (s.floor ?? 0)).toBeCloseTo(1.7, 6);
    });
  }
});

describe('people and the air of a 1:1 scene (schema 2.5)', async () => {
  const { placeAt, DRESSES } = await import('../src/field3d/room/people');
  const { shaftsOf, summitAngle, buildSkyline } = await import('../src/field3d/room/atmosphere');
  it('walks a figure round its loop and back, the same at the same second', () => {
    const fig = { id: 'w', space: 'yard', dress: 'roman-tunic' as const, pose: 'walk' as const, at: [0, 0] as [number, number], path: [[10, 0]] as [number, number][],
      note: made('прохожий') };
    const a = placeAt(fig, 3.2), b = placeAt(fig, 3.2);
    expect(a).toEqual(b);
    for (let t = 0; t < 40; t += 0.37) { const p = placeAt(fig, t); expect(p.x).toBeGreaterThanOrEqual(-1e-9); expect(p.x).toBeLessThanOrEqual(10 + 1e-9); expect(p.z).toBe(0); }
    const still = placeAt({ ...fig, pose: 'stand' }, 9);
    expect(still).toMatchObject({ x: 0, z: 0, walking: 0 });
    expect(Object.keys(DRESSES).length).toBeGreaterThanOrEqual(17);
  });
  it('throws shafts only through the panes that face the sun, and none at night', () => {
    const pane = (out: number) => ({ centre: new Vector3(0, 2, 0), out: new Vector3(0, 0, out), along: new Vector3(1, 0, 0), width: 1, height: 1.6 });
    const sun = new Vector3(0, 0.3, 1).normalize();
    expect(shaftsOf([pane(1), pane(-1)], sun).corners).toHaveLength(1);
    expect(shaftsOf([pane(1)], new Vector3(0, -0.1, 1)).corners).toHaveLength(0);
    const [c] = shaftsOf([pane(1)], sun).corners;
    expect(c![4]!.z).toBeLessThan(c![0]!.z);     // the light goes into the room, away from the sun
  });
  it('sees Ararat from Erebuni at about four degrees', () => {
    expect(summitAngle(5137 - 1000, 53)).toBeGreaterThan(3.8);
    expect(summitAngle(5137 - 1000, 53)).toBeLessThan(4.4);
  });
  it('lays the snow of a far mountain only over its snowline, the rock below it one colour (no white streaks down the slope)', () => {
    const sky = buildSkyline([{ label: 'Масис', bearing: 200, distanceKm: 53, heightM: 4077, spread: 15, snow: true, note: made('гора') }])!;
    const pos = sky.mesh.geometry.getAttribute('position'), col = sky.mesh.geometry.getAttribute('color');
    let top = 0;
    for (let i = 0; i < pos.count; i++) top = Math.max(top, pos.getY(i));
    let rock = Infinity, snow = 0, low = 0, white = 0;
    for (let i = 0; i < pos.count; i++) { rock = Math.min(rock, col.getX(i)); snow = Math.max(snow, col.getX(i)); }
    expect(snow - rock).toBeGreaterThan(0.3);
    /* the colour the triangle paints at its middle, against the height of that middle: white never reaches the lower half */
    for (let i = 0; i < pos.count; i += 3) {
      const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3, c = (col.getX(i) + col.getX(i + 1) + col.getX(i + 2)) / 3;
      if (y < top * 0.5) { low++; expect(c - rock).toBeLessThan(0.02); }
      if (c > rock + 0.3) white++;
    }
    expect(low).toBeGreaterThan(30);
    expect(white).toBeGreaterThan(10);
    sky.dispose();
  });
  it('refuses a figure outside its space and a scene of another schema in a release', () => {
    const scene = fixture();
    scene.people = [{ id: 'p', space: 'lab', dress: 'kaftan-18c', pose: 'stand', at: [40, 0], note: made('сторож') }];
    delete scene.schemaVersion;
    const messages = checkScene(scene, 'release').map(i => i.message).join(' | ');
    expect(messages).toMatch(/вне своего пространства/);
    expect(messages).toMatch(/схема сцены/);
  });

  it('a house one goes into has its own investigation, hour and person: nothing of the square is asked or named in it', async () => {
    const { ROOM_SCENES } = await import('../src/data/eras/timemachine');
    let own = 0;
    for (const load of Object.values(ROOM_SCENES)) {
      const scene = await load();
      for (const s of scene.spaces) {
        if (!s.about) { expect(questOf(scene, s.id)).toBe(scene.quest); expect(hourAt(scene, s.id)).toBe(scene.hour); continue; }
        own++;
        const q = questOf(scene, s.id), things = scene.items.filter((i) => i.space === s.id).map((i) => i.id);
        const asks = (step: (typeof q.steps)[number]): string => ('item' in step.need ? step.need.item : 'looked' in step.need ? step.need.looked : '');
        /* the scene's own investigation leads into this house (the garret over the Sennaya): it is asked here too */
        if (scene.quest.steps.some((step) => things.includes(asks(step)))) continue;
        /* a room of one great house (the pavilion of the Tauride palace) may go on with the investigation that leads through its other rooms */
        if (!s.about.quest) {
          const inside = new Set(scene.quest.steps.map((step) => scene.spaces.find((x) => x.id === scene.items.find((i) => i.id === asks(step))?.space)).filter((x) => x?.kind === 'interior'));
          expect(inside.size, s.id).toBeGreaterThanOrEqual(2); continue;
        }
        expect(q, s.id).not.toBe(scene.quest);
        for (const step of q.steps) {
          const id = asks(step);
          expect(things, `${s.id}: ${step.prompt}`).toContain(id);
          expect(step.reveal.provenance.length, s.id).toBeGreaterThan(0); expect(step.reveal.text.length, s.id).toBeLessThanOrEqual(150);
        }
        /* the scene names a person: the house names its own, unless it is the same one's */
        if (scene.person && scene.person.name !== 'Наполеон I') expect(s.about.person?.name, s.id).toBeTruthy();
      }
    }
    expect(own).toBeGreaterThanOrEqual(5);
  });
});
