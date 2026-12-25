import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { checkScene } from '../src/core/sandbox';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { FAIR } from '../src/field3d/room/atmosphere';
import { buildFalls, northernWinter, weatherLine, weatherOf } from '../src/field3d/room/weather';
import { windOf } from '../src/field3d/room/wind';
import { openAir } from '../src/field3d/shared/daylight';
import type { RoomScene, SceneWeather } from '../src/types/sandbox';

/* L-3: the weather of a 1:1 scene (schema 2.18) */
const note = { text: 'Проверка.', provenance: [], evidence: 'reconstruction' as const, basis: 'проверка' };
const day = (weather?: SceneWeather, over: Partial<RoomScene> = {}) => ({ id: 'x', date: '1812-09-17', lat: 55.8, weather, ...over }) as RoomScene;
const scenes = async (): Promise<RoomScene[]> => Promise.all(Object.values(ROOM_SCENES).map((load) => load()));
const bright = (c: THREE.Color): number => 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;

describe('a scene without a record', () => {
  it('has the fair sky and the light wind the engine always gave it, and snow in a northern winter; and says that it is ours', () => {
    const summer = weatherOf(day()), winter = weatherOf(day(undefined, { date: '1752-02-26' }));
    expect(summer).toMatchObject({ cover: FAIR, grey: 0, sun: 1, window: 1, haze: 0, falls: null, wet: 0, snow: false }); expect(summer.wind).toEqual(windOf('x'));
    expect(winter.snow).toBe(true); expect(winter.falls?.kind).toBe('snow');
    expect(northernWinter({ date: '-000781-12-04', lat: 40 })).toBe(false); expect(northernWinter({ date: '1905-01-22', lat: 59.9 })).toBe(true);
    for (const s of [day(), day(undefined, { date: '1752-02-26' })]) { const line = weatherLine(s); expect(line.evidence).toBe('reconstruction'); expect(line.basis).toMatch(/нет/); }
  });
});

describe('a record', () => {
  it('greys the day by its clouds: less sun, a dimmer window, the same light as the fields have', () => {
    let last = 2;
    for (const cover of [0, 0.34, 0.6, 0.8, 1]) { const w = weatherOf(day({ cover, note })); expect(w.sun).toBeLessThanOrEqual(last); last = w.sun; }
    expect(last).toBeLessThan(0.3); expect(weatherOf(day({ cover: 0.1, note })).sun).toBe(1);
    const up = new THREE.Vector3(0, Math.sin(0.6), Math.cos(0.6));
    expect(bright(openAir(up, false, 0.45).sun)).toBeLessThan(0.5 * bright(openAir(up).sun)); expect(openAir(up, false, 0).sky).toEqual(openAir(up).sky);
  });
  it('turns the wind to the bearing it blows from, in the scene’s own axes, and gives it its strength', () => {
    const north = weatherOf(day({ cover: 0.3, wind: { k: 0.4, from: 0 }, note })).wind; expect(north[0]).toBeCloseTo(0, 6); expect(north[1]).toBeCloseTo(1, 6);
    const west = weatherOf(day({ cover: 0.3, wind: { k: 0.8, from: 270 }, note })).wind; expect(west[0]).toBeCloseTo(2, 6); expect(west[1]).toBeCloseTo(0, 6);
    const turned = weatherOf(day({ cover: 0.3, wind: { k: 0.4, from: 90 }, note }, { north: 90 })).wind; expect(turned[0]).toBeCloseTo(0, 6); expect(turned[1]).toBeCloseTo(1, 6);
  });
  it('only rain wets the ground; mist and rain bring the haze nearer', () => {
    const rain = weatherOf(day({ cover: 0.9, falls: { kind: 'rain', k: 0.7 }, note })), snow = weatherOf(day({ cover: 0.9, falls: { kind: 'snow', k: 0.7 }, note }));
    expect(rain.wet).toBeGreaterThan(0.7); expect(snow.wet).toBe(0); expect(rain.haze).toBeGreaterThan(0.1); expect(snow.haze).toBe(0);
  });
});

describe('what falls', () => {
  it('is one draw, none on a dry day, a function of the second alone, and nothing falls under a roof', () => {
    expect(buildFalls(weatherOf(day()), [])).toBeNull();
    for (const kind of ['rain', 'snow', 'rime'] as const) {
      const rooms = [{ kind: 'interior', bounds: [-3, 4, -5, 6], ceiling: 3.1 }] as unknown as RoomScene['spaces'];
      const f = buildFalls(weatherOf(day({ cover: 0.9, falls: { kind, k: 0.5 }, note })), rooms)!, again = buildFalls(weatherOf(day({ cover: 0.9, falls: { kind, k: 0.5 }, note })), rooms)!;
      const of = (x: typeof f) => (x.mesh as THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>);
      expect(of(f).children.length).toBe(0); expect(of(f).geometry.getAttribute('position').array).toEqual(of(again).geometry.getAttribute('position').array);
      f.update(new THREE.Vector3(1, 2, 3), 12, 1); again.update(new THREE.Vector3(9, 9, 9), 99, 0); again.update(new THREE.Vector3(1, 2, 3), 12, 1);
      expect(of(f).material.uniforms.uT!.value).toBe(of(again).material.uniforms.uT!.value); expect(of(f).material.uniforms.uEye!.value).toEqual(of(again).material.uniforms.uEye!.value);
      expect(of(f).material.uniforms.uRooms!.value[0]).toEqual(new THREE.Vector4(-3, 4, -5, 6)); expect(of(f).material.uniforms.uCeil!.value[0]).toBe(3.1);
      f.dispose(); again.dispose();
    }
  });
});

describe('the scenes', () => {
  it('a line on the day stands in every scene that has a record, and passes the package’s check', async () => {
    let own = 0;
    for (const s of await scenes()) {
      if (!s.weather) continue;
      own++; expect(['2.18', '2.19', '2.20', '2.21', '2.22', '2.23', '2.24', '2.25', '2.26', '2.27', '2.28', '2.29', '2.30', '2.31', '2.32', '2.33', '2.34', '2.35', '2.36'], s.id).toContain(s.schemaVersion); expect(s.weather.note.text.length, s.id).toBeLessThan(110);
      expect(checkScene(s, 'draft').filter((i) => i.where === 'weather'), s.id).toEqual([]);
    }
    expect(own).toBeGreaterThanOrEqual(20);
  });
  it('the days an eyewitness describes are as he saw them', async () => {
    const by = new Map((await scenes()).map((s) => [s.id, s])), of = (id: string) => by.get(id)!.weather!;
    /* Labaume, p. 221: rain in torrents on 17–20 September; Ségur and Labaume: two o'clock on the 14th, clear; January 1905: frost and sun, no snowfall */
    expect(of('petrovsky-1812').falls?.kind).toBe('rain'); expect(by.get('petrovsky-1812')!.sound.some((l) => l.id === 'rain')).toBe(true);
    expect(of('poklonnaya-1812').cover).toBeLessThan(0.2); expect(of('poklonnaya-1812').falls).toBeUndefined();
    const january = [...by.values()].find((s) => s.date === '1905-01-22')!.weather!; expect(january.falls?.kind).not.toBe('snow'); expect(january.snow).toBe(true); expect(january.cover).toBeLessThan(0.2);
  });
  it('a wrong record is refused', async () => {
    const s = [...(await scenes())].find((x) => x.weather)!, bad = (w: Partial<SceneWeather>, over: Partial<RoomScene> = {}) => checkScene({ ...s, weather: { ...s.weather!, falls: undefined, ...w }, ...over }, 'draft').filter((i) => i.where === 'weather').length;
    expect(bad({})).toBe(0); expect(bad({ cover: 1.2 })).toBe(1); expect(bad({ cover: 0.1, falls: { kind: 'rain', k: 0.5 } })).toBe(1); expect(bad({ wind: { k: 0.3, from: 400 } })).toBe(1);
    expect(bad({}, { schemaVersion: '2.17' })).toBe(1); expect(bad({ note: { text: 'Дождь.', provenance: [], evidence: 'confirmed' } })).toBe(1);
  });
});
