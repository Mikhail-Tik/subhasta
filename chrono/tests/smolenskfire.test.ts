/* BOARD L-30: the records say Smolensk burns from the afternoon of 5 (17) August and that by the morning 350 of its 2250 houses stood;
   on the ground nothing burned. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import { seatAt } from '../src/field3d/blaze';
import { City } from '../src/field3d/city';
import { airUniforms } from '../src/field3d/common';
import { fireGlow } from '../src/field3d/citycut';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { groundOf, planOf, relief } from './relief';

const m = readGrounds(GROUNDS['war-1812']).find((x) => x.battleId === 'smolensk')!;
const { heights, marks } = await groundOf(m);
const g = new Ground(m, heights, marks);
const plan = readPlan(relief(planOf(m.files.ground)), g)!;
const at = (day: number, h: number): number => (day - 16) * 1440 + h * 60;      // minutes from 4 (16) August

describe('the fire of Smolensk', () => {
  it('takes its hours from the records: nothing before the bombardment of the 5th, the town through the night, out by the afternoon of the 6th', () => {
    expect(plan.blazes.length).toBeGreaterThan(20);
    for (const min of [at(16, 9), at(16, 19), at(17, 12), at(17, 14)]) expect(fireGlow(plan.blazes, min).k, `${min}`).toBe(0);
    expect(fireGlow(plan.blazes, at(18, 1)).k).toBeGreaterThan(0.8);
    expect(plan.blazes.every((q) => seatAt(q, at(18, 16) * 60) === 0)).toBe(true);
  });
  it('stands its smoke straight up: the night was without a breath of wind (Bogdanovich, p. 268)', () => {
    for (const q of plan.blazes) expect(q.drift).toEqual([0, 0]);
  });
  it('leaves about one house of six standing in the town (350 of 2250)', () => {
    const city = new City(g, plan.city!, plan.masonry, new THREE.MeshBasicMaterial(), airUniforms(), plan.blazes);
    const houses = city.stats.wooden + city.stats.stone + city.stats.manors, share = city.roofs.length / houses;
    expect(houses).toBeGreaterThan(100);
    expect(share).toBeGreaterThan(0.74); expect(share).toBeLessThan(0.94);
    /* the last of them has caught before the last defenders leave (4 in the morning) */
    expect(Math.max(...city.roofs.map((r) => r.burn))).toBeLessThan(at(18, 4));
  });
});
