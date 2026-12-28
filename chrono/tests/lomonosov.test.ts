import { describe, expect, test } from 'vitest';
import { AR, drachms, GRAIN, grains, grams, massOf, oxygenFor } from '../src/lomonosov/chemistry';
import { AIR, Trial } from '../src/lomonosov/trial';
import { LINES } from '../src/lomonosov/card';
import { COPPER, type Experiment } from '../src/lomonosov/experiments';
import { DESK, Walk } from '../src/lomonosov/walk';

const run = (t: Trial, s: number): void => { for (let i = 0; i < s * 60; i++) t.step(1 / 60, i / 60); };
/** what a careful hand does: a hundred grains into the dish */
const charge = (t: Trial, n = 100): void => { while (n - t.copper > 1e-6) { t.scoop(); while (t.spoon > 0 && n - t.copper > 1e-6) t.pour(Math.min(.01, (n - t.copper) / 20), 'dish'); t.empty(); } };
const all = (t: Trial): number => t.cup + t.spoon + t.copper + t.oxygen + t.spilt;

describe('the sum', () => {
  test('2Cu + O₂ = 2CuO to the last digit, by moles apart from the code under test', () => {
    expect(massOf(100, 1)).toBeCloseTo(100 / 64 * 80, 12);
    expect(oxygenFor(100)).toBeCloseTo(100 / 64 / 2 * 32, 12);
    expect(2 * AR.Cu + 2 * AR.O).toBe(2 * (AR.Cu + AR.O));
  });
  test('a hundred grains and today\'s grams', () => {
    expect([grams(100), grams(oxygenFor(100)), grams(massOf(100, 1))]).toEqual(['6,22\u00a0г', '1,56\u00a0г', '7,78\u00a0г']);
    expect(20 * GRAIN * 3 * 8 * 12).toBeCloseTo(358.32, 1);           // the apothecary's pound
    expect([drachms(100), drachms(125), drachms(60), drachms(1), drachms(22)]).toEqual(['1 драхма 40 гран', '2 драхмы 5 гран', '1 драхма', '1 гран', '22 грана']);
    expect(grains(101)).toBe('101\u00a0гран');
  });
});

describe('the experiment', () => {
  test('burnt through, a hundred grains weigh a hundred and twenty-five', () => {
    const t = new Trial();
    charge(t); run(t, 8);
    expect(t.level()).toBe(100);
    t.put('coals'); run(t, 90);
    expect(t.burnt).toBe(1);
    t.put('slab'); run(t, 40); t.put('pan');
    t.spots.g20 = t.spots.g5 = 'left'; run(t, 12);
    expect(t.level()).toBe(125);
    expect(t.load).toBeCloseTo(125, 5);
  });
  test('any amount gains a quarter', () => {
    for (const n of [37, 80, 142]) { const t = new Trial(); charge(t, n); t.put('coals'); run(t, 120); expect(t.load / t.copper).toBeCloseTo(1.25, 6); }
  });
  test('taken out too soon it has gained less, and may go back to the fire', () => {
    const t = new Trial();
    charge(t); t.put('coals'); run(t, 14); t.put('slab'); run(t, 30);
    expect(t.load).toBeGreaterThan(101); expect(t.load).toBeLessThan(122);
    t.put('coals'); run(t, 90);
    expect(t.load).toBeCloseTo(125, 5);
  });
  test('stirred, it burns sooner', () => {
    const a = new Trial(), b = new Trial();
    charge(a); charge(b); a.put('coals'); b.put('coals');
    for (let i = 0; i < 5; i++) { run(a, 4); run(b, 4); b.stir(); }
    expect(b.oxygen).toBeGreaterThan(a.oxygen * 1.1);
  });
  test('hot, it seems lighter; cool, it tells the truth', () => {
    const t = new Trial();
    charge(t); t.put('coals'); run(t, 90); t.put('pan');
    expect(t.lift(0)).toBeGreaterThan(.4);
    run(t, 60);
    expect(t.heat).toBeLessThan(AIR + 5); expect(t.lift(0)).toBe(0);
  });
  test('what is spilt is gone from the pan and found on the table', () => {
    const t = new Trial();
    charge(t); t.put('coals'); run(t, 90);
    const before = all(t), gone = t.jolt('dish', 30);
    expect(gone).toBeCloseTo(30, 9); expect(t.load).toBeCloseTo(95, 5); expect(t.burnt).toBeCloseTo(1, 9);
    expect(all(t)).toBeCloseTo(before, 9);
  });
  test('no metal is made or lost, whatever the hand does', () => {
    const t = new Trial(), start = all(t);
    for (let i = 0; i < 40; i++) { t.scoop(); t.pour(.4, (['dish', 'table', 'cup'] as const)[i % 3]!); if (i % 7 === 0) t.jolt('spoon', 2); if (i % 9 === 0) t.stir(); }
    expect(all(t)).toBeCloseTo(start, 9);
    t.put('coals'); run(t, 30);
    expect(all(t) - t.oxygen).toBeCloseTo(start, 9);                  // only the air has added anything
  });
  test('the pen writes only what the scales agree to', () => {
    const t = new Trial();
    run(t, 3); expect(t.note()).toBeNull();
    charge(t); run(t, 10);
    expect(t.note()).toEqual({ grains: 100, burnt: false, hot: false });
    t.note(); expect(t.notes.length).toBe(1);
  });
  test('one grain is seen, and the beam comes to rest', () => {
    const t = new Trial();
    charge(t, 101); run(t, 14);
    expect(Math.abs(t.tilt)).toBeGreaterThan(.02); expect(t.level()).toBeNull();
    t.spots.g1 = 'left'; run(t, 14);
    expect(t.level()).toBe(101);
  });
});

describe('the table is one, the experiments are data', () => {
  test('another metal is another object, not another program', () => {
    /* tin takes two atoms of oxygen: Sn + O₂ = SnO₂, 119 becomes 151 */
    const tin: Experiment = { ...COPPER, id: 'tin', matter: { ...COPPER.matter, ar: 119, takes: 2 } }, t = new Trial(tin);
    charge(t, 119); t.put('coals'); run(t, 120);
    expect(t.load).toBeCloseTo(151, 3);
  });
  test('nothing said on the way calls the viewer wrong or tells the answer', () => {
    const all = Object.values(COPPER.say).join(' ');
    expect(all).not.toMatch(/ошиб|неверн|неправильн|правильн|молодец|кислород|воздух|закон/i);
    expect(COPPER.say.more).toMatch(/Откуда лишнее\?$/);
  });
});

describe('walking about', () => {
  const inside = (w: Walk): boolean => w.body.x > -.70 && w.body.x < .40 && w.body.y > -1.98 && w.body.y < -.10;
  test('from the far shelves back to the table he goes round it, and stands to his work', () => {
    const w = new Walk();
    w.walkTo(1.2, -5.4, null);
    for (let i = 0; i < 60 * 14; i++) { w.step(1 / 60, i / 60); expect(inside(w)).toBe(false); }
    expect(w.reached).toBe(true); expect(w.body.y).toBeLessThan(-5);
    w.walkTo(DESK.x, DESK.z, 'desk');
    for (let i = 0; i < 60 * 14; i++) { w.step(1 / 60, i / 60); expect(inside(w)).toBe(false); }
    expect(w.reached).toBe(true); expect(Math.hypot(w.body.x - DESK.x, w.body.y - DESK.z)).toBeLessThan(.12);
    expect(Math.abs(Math.atan2(Math.sin(w.yaw), Math.cos(w.yaw)))).toBeLessThan(.03);
  });
  test('wherever the keys push him he stays in the hall and out of the furniture', () => {
    const w = new Walk(), keys = ['KeyW', 'KeyA', 'KeyD', 'KeyS'];
    let n = 5;
    for (let i = 0; i < 60 * 60; i++) {
      if (i % 45 === 0) { w.keys.clear(); n = n * 48271 % 2147483647; w.keys.add(keys[n % 4]!); w.look((n % 100 - 50) / 40, 0); }
      w.step(1 / 60, i / 60);
      expect(inside(w)).toBe(false); expect(w.body.x).toBeGreaterThan(-.42); expect(w.body.x).toBeLessThan(7.7); expect(w.body.y).toBeGreaterThan(-6.72); expect(w.body.y).toBeLessThan(2.02);
    }
  });
});

test('what is ours is called ours, and nobody is said to have discovered the law', () => {
  const all = LINES.join(' ');
  expect(all).toMatch(/реконструкция/); expect(all).toMatch(/Т\. 10, с\. 392/); expect(all).toMatch(/Медь взяли мы/);
  expect(all).not.toMatch(/закон сохранения|открыл/i);
});
