/* The globe's flights (globe/flight.ts): the dive down to a place at 1:1 and the rise out of it are curves — eased, lifted in the
   middle of a long hop, without a jump at either end (CLAUDE.md §3; task F-5). */
import { describe, expect, it } from 'vitest';
import type { Pose } from '../src/core/frame';
import { EARTH_KM, angleBetween, llToVec } from '../src/core/math';
import { RISE_FROM_KM, diveAt, lowOver, springStep, diveStep, SLOW_FRAME } from '../src/globe/flight';

const km = (a: Pose, b: Pose): number => angleBetween(llToVec(a.lat, a.lng), llToVec(b.lat, b.lng)) * EARTH_KM;
/* the film's camera over the theatre of 1812, and three places it dives to */
const film: Pose = { lat: 54.5, lng: 33, distance: 1500, pitch: 20, bearing: 0, fov: 35 };
const over = (lat: number, lng: number): Pose => ({ lat, lng, distance: 3, pitch: 64, bearing: 0, fov: 35 });
const borodino = over(55.51, 35.82), paris = over(48.853, 2.368), moscow = over(55.752, 37.608);
/* a dive drawn at 60 frames a second for 2,8 s */
const FRAMES = 168;
const flown = (from: Pose, to: Pose): Pose[] => Array.from({ length: FRAMES + 1 }, (_, i) => diveAt(from, to, i / FRAMES));

describe('the dive to a place', () => {
  it('begins at the pose drawn and ends over the place', () => {
    for (const to of [borodino, paris, moscow]) {
      const a = diveAt(film, to, 0), z = diveAt(film, to, 1);
      expect(km(a, film)).toBeLessThan(0.001);
      expect(a.distance).toBeCloseTo(film.distance, 6);
      expect(a.pitch).toBeCloseTo(film.pitch, 6);
      expect(km(z, to)).toBeLessThan(0.001);
      expect(z.distance).toBeCloseTo(to.distance, 6);
      expect(z.pitch).toBeCloseTo(to.pitch, 6);
    }
  });

  it('rises in the middle of a long hop and only comes down on a short one', () => {
    /* across Europe: the camera climbs above where it began before it comes down */
    const far = flown(film, paris), top = Math.max(...far.map((p) => p.distance));
    expect(km(film, paris)).toBeGreaterThan(2000);
    expect(top).toBeGreaterThan(film.distance * 1.05);
    const at = far.findIndex((p) => p.distance === top) / FRAMES;
    expect(at).toBeGreaterThan(0.1);
    expect(at).toBeLessThan(0.6);
    /* the lower it starts against the way to go, the more it has to climb: from 300 km it goes up to twice that */
    const low = flown({ ...film, distance: 300 }, paris);
    expect(Math.max(...low.map((p) => p.distance))).toBeGreaterThan(300 * 1.8);
    /* a place under the camera already: no climb worth the name, the height falls all the way */
    const near = flown({ ...film, lat: borodino.lat, lng: borodino.lng }, borodino);
    for (let i = 1; i < near.length; i++) expect(near[i]!.distance).toBeLessThanOrEqual(near[i - 1]!.distance + 1e-9);
  });

  it('is eased at both ends: it starts and stops without a step', () => {
    for (const to of [borodino, paris]) {
      const p = flown(film, to), way = km(film, to);
      /* the first and the last frame move the camera over the ground by a tiny share of the way */
      expect(km(p[0]!, p[1]!)).toBeLessThan(way * 0.0005);
      expect(km(p[FRAMES - 1]!, p[FRAMES]!)).toBeLessThan(way * 0.0005);
      /* and change its height by under one per cent */
      expect(Math.abs(Math.log(p[1]!.distance / p[0]!.distance))).toBeLessThan(0.01);
      expect(Math.abs(Math.log(p[FRAMES]!.distance / p[FRAMES - 1]!.distance))).toBeLessThan(0.01);
      /* the tilt does not move at all in the first third, then comes down smoothly */
      expect(p[Math.floor(FRAMES * 0.3)]!.pitch).toBeCloseTo(film.pitch, 6);
    }
  });

  it('never jumps: no frame moves the camera by more than a small share of the way or of its height', () => {
    for (const to of [borodino, paris, moscow]) {
      const p = flown(film, to), way = km(film, to);
      let step = 0, ratio = 0, turn = 0;
      for (let i = 1; i < p.length; i++) {
        step = Math.max(step, km(p[i - 1]!, p[i]!));
        ratio = Math.max(ratio, Math.abs(Math.log(p[i]!.distance / p[i - 1]!.distance)));
        turn = Math.max(turn, Math.abs(p[i]!.pitch - p[i - 1]!.pitch));
      }
      expect(step).toBeLessThan(way * 0.015);
      expect(ratio).toBeLessThan(0.09);
      expect(turn).toBeLessThan(1);
    }
  });

  it('is a function of its place on the way alone: the same frame whenever it is asked for', () => {
    const a = diveAt(film, paris, 0.42), b = diveAt(film, paris, 0.42, { ...film });
    expect(b).toEqual(a);
  });
});

describe('the rise out of a place', () => {
  /* the spring at 60 frames a second, with the stage's own time constant */
  const k = 1 - Math.exp(-(1 / 60) / 0.55);

  it('starts low over the place, with the heading and the lens of the last picture', () => {
    const low = lowOver(55.51, 35.82, { ...film, bearing: 40, fov: 30 });
    expect(low.distance).toBe(RISE_FROM_KM);
    expect([low.lat, low.lng, low.bearing, low.fov]).toEqual([55.51, 35.82, 40, 30]);
    expect(lowOver(55.51, 35.82, null).fov).toBe(35);
    /* towards a battle's plan, which lies lower than that: from well under the plan, never under the least the globe comes to */
    expect(lowOver(55.51, 35.82, film, 13).distance).toBeCloseTo(3.9, 6);
    expect(lowOver(55.51, 35.82, film, 6).distance).toBe(3);
    expect(lowOver(55.51, 35.82, film, 900).distance).toBe(RISE_FROM_KM);
  });

  it('goes up over the place without a step and comes to rest at the height asked for', () => {
    const c = lowOver(55.51, 35.82, film), want: Pose = { ...c, distance: 900, pitch: 30 };
    let before = c.distance, most = 0;
    for (let i = 0; i < 60 * 5; i++) {
      springStep(c, want, k, false);
      expect(c.distance).toBeGreaterThan(before);
      expect(c.distance).toBeLessThanOrEqual(900);
      most = Math.max(most, Math.log(c.distance / before));
      before = c.distance;
    }
    /* each frame lifts the camera by at most a ninth of its height (the first frame; less and less after it) */
    expect(most).toBeLessThan(0.115);
    expect(c.distance).toBeGreaterThan(895);
    expect(c.pitch).toBeCloseTo(30, 1);
    expect(km(c, want)).toBeLessThan(0.001);
  });

  it('back to the film\'s line: up from the field and across to where the film has the camera', () => {
    const c = lowOver(borodino.lat, borodino.lng, film);
    let before = c.distance;
    for (let i = 0; i < 60 * 8; i++) {
      springStep(c, film, k, true);
      /* up all the way: the camera never dips back towards the field and never shoots over the film's height */
      expect(c.distance).toBeGreaterThanOrEqual(before);
      expect(c.distance).toBeLessThanOrEqual(film.distance + 1e-6);
      before = c.distance;
    }
    expect(km(c, film)).toBeLessThan(0.5);
    expect(Math.abs(Math.log(c.distance / film.distance))).toBeLessThan(0.01);
    expect(c.pitch).toBeCloseTo(film.pitch, 0);
  });

  it('a flight over a long way lifts in the middle; a short one does not', () => {
    const from: Pose = { lat: 55.75, lng: 37.6, distance: 220, pitch: 38, bearing: 0, fov: 35 }, to: Pose = { ...from, lat: 48.85, lng: 2.35 };
    const c = { ...from };
    let top = 0;
    for (let i = 0; i < 60 * 8; i++) { springStep(c, to, k, true); top = Math.max(top, c.distance); }
    expect(top).toBeGreaterThan(from.distance * 2);
    expect(c.distance).toBeCloseTo(220, 0);
    const d = { ...from }, close: Pose = { ...from, lat: 55.76 };
    let high = 0;
    for (let i = 0; i < 60 * 4; i++) { springStep(d, close, k, true); high = Math.max(high, d.distance); }
    expect(high).toBeLessThan(from.distance * 1.01);
  });
});

describe('a dive on a computer without a graphics card', () => {
  /* the frames a dive of 2.8 s takes when every frame takes `real` seconds, as globe/stage.ts counts them */
  const frames = (real: number): number => {
    let t = 0, slow = 0, n = 0;
    while (t < 2.8 && n < 1000) { slow = real > SLOW_FRAME ? slow + 1 : 0; t += diveStep(Math.min(0.1, real), real, slow); n++; }
    return n;
  };
  it('one late frame counts a tenth of a second, as before', () => {
    expect(diveStep(0.1, 1.4, 1)).toBe(0.1);
    expect(diveStep(0.016, 0.016, 0)).toBe(0.016);
  });
  it('smooth frames are counted as they come', () => { expect(frames(1 / 60)).toBeGreaterThan(160); expect(frames(0.05)).toBeGreaterThan(54); });
  it('slow frames all the way: under ten of them, not thirty', () => { expect(frames(2)).toBeLessThan(10); expect(frames(0.4)).toBeLessThan(10); });
  it('frames of two seconds (no graphics card): the dive takes four of them, not eight (D-71)', () => { expect(frames(2)).toBeLessThanOrEqual(4); });
});
