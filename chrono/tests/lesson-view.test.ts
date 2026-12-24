/* A stop's recorded view (lesson/view.ts, U-5): one short string for any of the places, read back as the same view, and a code
   from outside that is not a view is no view. */
import { describe, expect, it } from 'vitest';
import type { RoomSight } from '../src/field3d/shared/sight';
import { readRoute } from '../src/lesson/route';
import { thingCode, thingFrom } from '../src/field3d/things';
import { describeView, globeViewCode, handCode, readHand, readView, viewCode, type StopView, viewsApart } from '../src/lesson/view';

const views: StopView[] = [
  { on: 'globe', view: { lat: 55.5212, lng: 35.8211, km: 420, pitch: 32.5, bearing: 271.3 } },
  { on: 'ground', view: { mode: 'orbit', x: 120.5, z: -340, dist: 900, pitch: 35, bearing: 80.2, lens: 45 } },
  { on: 'ground', view: { mode: 'walk', x: -12.4, z: 55.1, bearing: 12, tilt: -2.5, eye: 1.7, lens: 50 } },
  { on: 'room', view: { mode: 'room', space: 'izba', x: 1.25, y: 1.6, z: -2.4, bearing: 30, tilt: -5, lens: 55 } },
  { on: 'pilot', view: { mode: 'pilot', space: 'street', x: 10, y: 1.7, z: 4.5, bearing: 180, tilt: 2, lens: 50 } },
];

describe('a stop\'s recorded view', () => {
  it('is one short code for each kind of place and reads back as the same view', () => {
    for (const v of views) {
      const code = viewCode(v);
      expect(code.length).toBeLessThan(120);
      expect(readView(code)).toEqual(v);
    }
  });
  it('rounds the globe\'s pose to what the eye tells apart and turns the bearing into 0–360', () => {
    expect(globeViewCode({ lat: 55.521234, lng: 35.82119, km: 420.4, pitch: 32.54, bearing: -90 })).toBe('g,55.5212,35.8212,420,32.5,270');
  });
  it('is no view when it is not one: another letter, a number missing, a pose out of the world, something too long', () => {
    for (const bad of ['x,1,2', 'g,95,10,400,30,0', 'g,55,37,0,30,0', 'g,55,37,400', 'o,1,2,3', 'r,,1,2,3,4,5,6', 'g,1,2,3,4,5;alert(1)', `g,${'1'.repeat(130)}`, 42, null])
      expect(readView(bad)).toBeNull();
  });
  it('is kept on a stop of a route, and a broken one is dropped and said so', () => {
    const at = { kind: 'address', hash: '#ground-fili-1812' };
    const good = readRoute({ title: 'x', era: 'war-1812', stops: [{ at, view: viewCode(views[3]!) }] });
    expect(good.route?.stops[0]?.view).toBe(viewCode(views[3]!));
    const bad = readRoute({ title: 'x', era: 'war-1812', stops: [{ at, view: 'g,999,0,1,1,1' }] });
    expect(bad.route?.stops[0]?.view).toBeUndefined();
    expect(bad.dropped.join(' ')).toMatch(/вид/);
  });
  it('is said in words for the teacher\'s list', () => {
    expect(describeView(views[0]!)).toBe('вид над глобусом, 420 км');
    expect(describeView(views[2]!)).toBe('вид с земли, с места человека');
    expect(describeView(views[3]!)).toBe('вид глаза в сцене');
  });
});

describe('a field\'s thing in hand on a stop (U-7)', () => {
  it('is written and read as the ground\'s own code is (field3d/things.ts), so a link from either reads in the other', () => {
    for (const s of [{ id: 'borodino-musket-1808', hand: false, used: false }, { id: 'borodino-musket-1808', hand: true, used: false }, { id: 'a-b', hand: true, used: true }]) {
      expect(handCode(s)).toBe(thingCode(s));
      expect(readHand(thingCode(s))).toEqual(thingFrom(thingCode(s)));
    }
    for (const bad of ['', 'Bad Id', 'x,h,h', 'x,z', 'x,h,u,h', 7]) expect(readHand(bad)).toEqual(typeof bad === 'string' ? thingFrom(bad) : null);
  });
  it('is kept on a stop, and a broken one is dropped and said so', () => {
    const at = { kind: 'address', hash: '#ground-borodino-d1812-09-07-1000' };
    expect(readRoute({ title: 'x', era: 'war-1812', stops: [{ at, hand: 'borodino-musket-1808,h' }] }).route?.stops[0]?.hand).toBe('borodino-musket-1808,h');
    const bad = readRoute({ title: 'x', era: 'war-1812', stops: [{ at, hand: 'NOT A THING' }] });
    expect(bad.route?.stops[0]?.hand).toBeUndefined();
    expect(bad.dropped.join(' ')).toMatch(/вещь/);
  });
});

describe('U-18: when the eye has left a stop\'s view, so the band offers the way back', () => {
  const room = (over: Partial<RoomSight> = {}): StopView => ({ on: 'room', view: { mode: 'room', space: 'izba', x: 2, y: 1.7, z: -6, bearing: 90, tilt: -5, lens: 50, ...over } });
  it('a few steps and a small turn are the class looking about', () => {
    expect(viewsApart(room(), room({ x: 3, z: -5.5, bearing: 110 }))).toBe(false);
    expect(viewsApart(room({ bearing: 350 }), room({ bearing: 15 }))).toBe(false);
  });
  it('another space, a walk across the room or a turn away has left it', () => {
    expect(viewsApart(room(), room({ space: 'seni' }))).toBe(true);
    expect(viewsApart(room(), room({ x: 5 }))).toBe(true);
    expect(viewsApart(room(), room({ bearing: 140 }))).toBe(true);
    expect(viewsApart(room({ bearing: 350 }), room({ bearing: 40 }))).toBe(true);
  });
  it('on a ground: the walker by metres, the eye over the plan by its distance; a change of the two hands is a leaving', () => {
    const walk = (x: number, b = 0): StopView => ({ on: 'ground', view: { mode: 'walk', x, z: 0, bearing: b, tilt: 0, eye: 1.7, lens: 50 } });
    const orbit = (x: number, dist: number): StopView => ({ on: 'ground', view: { mode: 'orbit', x, z: 0, dist, pitch: 40, bearing: 0, lens: 50 } });
    expect(viewsApart(walk(0), walk(1.5))).toBe(false);
    expect(viewsApart(walk(0), walk(4))).toBe(true);
    expect(viewsApart(orbit(0, 800), orbit(120, 800))).toBe(false);
    expect(viewsApart(orbit(0, 800), orbit(400, 800))).toBe(true);
    expect(viewsApart(orbit(0, 800), orbit(0, 1600))).toBe(true);
    expect(viewsApart(walk(0), orbit(0, 800))).toBe(true);
  });
  it('over the globe: by the ground under the camera, its height and its bearing', () => {
    const g = (lat: number, lng: number, km: number, bearing = 0): StopView => ({ on: 'globe', view: { lat, lng, km, pitch: 30, bearing } });
    expect(viewsApart(g(55, 37, 2000), g(55.5, 37.5, 2100))).toBe(false);
    expect(viewsApart(g(55, 37, 2000), g(48, 2, 2000))).toBe(true);
    expect(viewsApart(g(55, 37, 2000), g(55, 37, 5000))).toBe(true);
    expect(viewsApart(g(55, 37, 2000), g(55, 37, 2000, 90))).toBe(true);
  });
  it('nothing to compare (a film still flying, a place with no view) is not a leaving', () => {
    expect(viewsApart(null, room())).toBe(false);
    expect(viewsApart(room(), null)).toBe(false);
  });
});
