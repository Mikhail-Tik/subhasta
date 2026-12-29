import { describe, expect, test } from 'vitest';
import * as T from 'three';
import { AR, drachms, GRAIN, grains, grams, massOf, oxygenFor } from '../src/lomonosov/chemistry';
import { AIR, Trial, WEIGHTS } from '../src/lomonosov/trial';
import { LINES, parts, solved } from '../src/lomonosov/card';
import { BURST } from '../src/lomonosov/vessel';
import { COPPER, type Experiment } from '../src/lomonosov/experiments';
import { DESK, HEARTH, Walk } from '../src/lomonosov/walk';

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

describe('the sealed vessel', () => {
  /** lead against it, twenty minutes and more over the coals, cooled on the stone, back on the pan */
  const fire = (t: Trial, secs = 18): void => { t.vessel.place = 'coals'; run(t, secs); t.vessel.place = 'slab'; run(t, 60); t.vessel.place = 'pan'; run(t, 12); };
  const set = (): Trial => { const t = new Trial(); t.put('slab'); for (const k of t.of.start) t.spots[k] = 'box'; t.lead = 'left'; t.vessel.place = 'pan'; run(t, 12); return t; };
  test('sealed, it weighs after the fire what it weighed before, to the last digit', () => {
    const t = set();
    expect(t.level()).toBe(0); expect(t.note()).toMatchObject({ grains: 0, vessel: 'sealed' });
    fire(t);
    expect(t.vessel.oxygen).toBeGreaterThan(2); expect(t.vessel.gain).toBeCloseTo(0, 9);
    expect(t.level()).toBe(0); expect(t.note()).toMatchObject({ grains: 0, vessel: 'fired' });
  });
  test('the copper stops turning when the oxygen within is gone: some of it stays red', () => {
    const t = set(); fire(t, 19);
    /* reckoned apart: .49 l of air at 16 degrees C holds .49 × 1.2217 × .2314 g of oxygen; twenty grains of copper want five */
    expect(t.vessel.oxygen).toBeCloseTo(.49 * 1.2217 * .2314 / .062209, 2);
    expect(t.vessel.burnt).toBeGreaterThan(.4); expect(t.vessel.burnt).toBeLessThan(.5); expect(t.vessel.pressure).toBeCloseTo(.79, 1);
  });
  test('the tip broken off, the air rushes in and only then it is heavier', () => {
    const t = set(); fire(t); t.snap();
    let rush = 0; for (let i = 0; i < 60 * 6; i++) { t.step(1 / 60, i / 60); rush = Math.max(rush, t.vessel.flow); }
    expect(rush).toBeGreaterThan(.8); expect(t.vessel.pressure).toBeGreaterThan(.98);
    run(t, 20); expect(t.vessel.gain).toBeCloseTo(.49 * .2095 * 1.2217 / .062209, 1);
    expect(t.level()).toBeNull(); t.spots.g2 = 'left'; run(t, 12);
    expect(t.level()).toBe(2); expect(t.note()).toMatchObject({ grains: 2, vessel: 'open' });
  });
  test('opened before the fire it draws nothing in; heated open it takes all it wants', () => {
    const t = set(); t.snap(); run(t, 10);
    expect(Math.abs(t.vessel.gain)).toBeLessThan(1e-6); expect(t.level()).toBe(0);
    t.vessel.place = 'coals'; run(t, 90); t.vessel.place = 'pan'; run(t, 90);
    expect(t.vessel.oxygen).toBeCloseTo(5, 2); expect(t.vessel.gain).toBeCloseTo(5, 1);
  });
  test('left too long it bursts, and another may be sealed', () => {
    const t = set(); t.vessel.place = 'coals';
    let secs = 0; while (t.vessel.place === 'coals' && secs < 60) { t.step(1 / 60, secs); secs += 1 / 60; }
    expect(t.vessel.place).toBe('gone'); expect(secs).toBeGreaterThan(19); expect(secs).toBeLessThan(26); expect(t.vessel.heat).toBeGreaterThanOrEqual(BURST - 1);
    t.renew(); expect(t.vessel.sealed).toBe(true); expect(t.vessel.place).toBe('ring');
  });
  test('hot from the fire it seems lighter', () => { const t = set(); t.vessel.place = 'coals'; run(t, 16); t.vessel.place = 'pan'; expect(t.odds(0)).toBeLessThan(-.8); });
});

test('a mistaken number can be taken apart, and its parts make it up', () => {
  const t = new Trial(); charge(t); run(t, 10); t.note();
  t.put('coals'); run(t, 14); t.jolt('dish', 8); t.put('pan'); run(t, 9);
  const near = Math.round(t.load - t.lift(0)); t.spots.g60 = 'box'; t.spots.g40 = 'box';
  let left = near; for (const [k, w] of [['g60', 60], ['g40', 40], ['g30', 30], ['g20', 20], ['g10', 10], ['g5', 5], ['g4', 4], ['g3', 3], ['g2', 2], ['g1', 1]] as const) if (left >= w) { t.spots[k] = 'left'; left -= w; }
  for (let i = 0; i < 60 * 20 && t.level() === null; i++) t.step(1 / 60, i / 60);
  const e = t.note()!, s = e.sum!;
  expect(s.metal + s.came - s.fell - s.hid).toBeGreaterThan(e.grains - 1.2); expect(s.metal + s.came - s.fell - s.hid).toBeLessThan(e.grains + 1.2);
  expect(parts(t.notes)[0]).toMatch(/меди было 100, в огне прибыло .*просыпалось 8,0/);
  expect(parts([])).toEqual([]);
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
      expect(inside(w)).toBe(false); expect(w.body.x).toBeGreaterThan(-.42); expect(w.body.x).toBeLessThan(8.74); expect(w.body.y).toBeGreaterThan(-7.55); expect(w.body.y).toBeLessThan(.92);
    }
  });
});

test('what is ours is called ours, and nobody is said to have discovered the law', () => {
  const all = LINES.join(' ');
  expect(all).toMatch(/реконструкция/); expect(all).toMatch(/Т\. 10, с\. 392/); expect(all).toMatch(/Медь взяли мы/);
  expect(all).not.toMatch(/закон сохранения|открыл/i);
  expect(all).toMatch(/Вскрывал ли он их, в отчёте не сказано/); expect(all).toMatch(/Свист описали другие/);
});

describe('copper and sand: how much copper was there', () => {
  const weigh = (t: Trial, n: number): void => { for (const k of Object.keys(t.spots) as (keyof typeof t.spots)[]) t.spots[k] = 'box'; let left = n; for (const k of Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]) if (WEIGHTS[k] <= left) { t.spots[k] = 'left'; left -= WEIGHTS[k]; } expect(left).toBe(0); };
  const round = (t: Trial, copper: number, secs = 90): void => {
    t.bring(copper); t.put('pan'); weigh(t, 100); run(t, 12); expect(t.note()).toMatchObject({ grains: 100, mix: 'raw' });
    t.put('coals'); run(t, secs); t.put('slab'); run(t, 60); t.put('pan'); weigh(t, Math.round(t.load)); run(t, 14); expect(t.note()).toMatchObject({ mix: 'fired', hot: false });
    t.put('slab');
  };
  test('every dish comes out in whole grains, and four times the gain is the copper', () => {
    for (const c of COPPER.mixed) { const t = new Trial(); round(t, c); expect(t.ofMix('fired')!.grains - 100).toBe(c / 4); expect(t.sand).toBe(100 - c); }
  });
  test('the answer is weights laid on the pan; nothing says beforehand that it is wrong', () => {
    const t = new Trial(); round(t, 72);
    expect(t.asking).toBe(true); weigh(t, 90); expect(t.answer).toBe(90);
    expect(t.note()).toMatchObject({ grains: 90, mix: 'answer' }); expect(t.asking).toBe(false); expect(t.answer).toBeNull();
    round(t, 84); weigh(t, 84); expect(t.note()).toMatchObject({ grains: 84, mix: 'answer' });
  });
  test('worked out only after the answer, by the viewer\'s own numbers', () => {
    const t = new Trial(); round(t, 72);
    expect(solved(t.notes).join()).not.toMatch(/72|18/);
    weigh(t, 72); t.note();
    const s = solved(t.notes).join('\n');
    /* reckoned apart: 118 - 100 = 18 of oxygen, 18 / 16 = 1.125 parts, 1.125 * 64 = 72 */
    for (const x of ['118 − 100 = 18', '18 · 4 = 72', '72 %', '11,8 г', '0,05625 моль', '0,1125 моль', '7,2 г']) expect(s).toContain(x);
    expect(1.8 / 32).toBeCloseTo(.05625, 9); expect(2 * .05625 * 64).toBeCloseTo(7.2, 9);
  });
  test('taken out too soon it gives an honest wrong answer', () => {
    const t = new Trial(); round(t, 72, 14);
    expect(t.ofMix('fired')!.grains).toBeLessThan(118);
  });
  test('the vessel of the exam: 6.4 g of copper, 2.24 l of oxygen, which is more than it needs', () => {
    const cu = 6.4 / 64, o2 = 2.24 / 22.4, oxide = cu * 80, left = (o2 - cu / 2) * 32;
    expect(left).toBeGreaterThan(0);                                  // short of oxygen, hot copper would make red Cu₂O of the black
    expect(oxide).toBeCloseTo(8, 9); expect(left).toBeCloseTo(1.6, 9); expect(oxide + left).toBeCloseTo(6.4 + o2 * 32, 9);
  });
  test('copper added or spilt: the number is not blamed on the viewer', () => {
    for (const how of ['added', 'spilt'] as const) {
      const t = new Trial(); t.bring(72); if (how === 'added') { t.scoop(); t.pour(5, 'dish'); } else t.jolt('dish', 20);
      const w = Math.round(t.load); t.put('pan'); weigh(t, w); run(t, 14); expect(t.note()).toMatchObject({ mix: 'raw' });
      t.put('coals'); run(t, 90); t.put('slab'); run(t, 60); t.put('pan'); weigh(t, Math.round(t.load)); run(t, 14);
      expect(t.note()).toMatchObject({ mix: 'fired' });
      t.put('slab'); weigh(t, 72); expect(t.note()).toMatchObject({ touched: how, of: 72 });
      expect(solved(t.notes)[0]).toMatch(how === 'added' ? /подсыпали/ : /просыпалась/); expect(solved(t.notes).join()).toContain('72 %');
    }
  });
  test('the opened vessel takes its tip along: the next thing on the pan weighs only itself', () => {
    const t = new Trial(); t.put('slab'); t.vessel.place = 'pan'; t.snap(); t.vessel.place = 'ring'; t.bring(72); t.put('pan'); weigh(t, 100); run(t, 14);
    expect(t.level()).toBe(100);
  });
  test('topped up before the fire, the gain is counted from the last weighing', () => {
    const t = new Trial(); charge(t, 60); weigh(t, 60); run(t, 12); t.note(); charge(t, 100); weigh(t, 100); run(t, 12); t.note();
    expect(t.first()!.grains).toBe(100);
  });
});

describe('the way to the table', () => {
  test('words over a seat stay in the picture: over it when it is seen, else at the edge on its side', async () => {
    const { wordsAt } = await import('../src/field3d/room/seat');
    expect(wordsAt(0, 0, true)).toEqual({ x: .5, y: .5, aside: false });
    expect(wordsAt(1.6, .1, true)).toMatchObject({ x: .9, aside: true });
    expect(wordsAt(-3, 0, true)).toMatchObject({ x: .1, aside: true });
    /* behind the back the projection is turned over */
    expect(wordsAt(.4, 0, false)).toMatchObject({ x: .1, aside: true });
    for (const x of [-9, -.5, 0, .9, 9]) for (const y of [-9, 0, 9]) for (const f of [true, false]) { const p = wordsAt(x, y, f); expect(Math.min(p.x, 1 - p.x)).toBeGreaterThan(.05); expect(Math.min(p.y, 1 - p.y)).toBeGreaterThan(.1); }
  });
  test('the hall of 1752 opens before its table, nothing between, and the seat is at the table', async () => {
    const { lomonosov1752: s } = await import('../src/data/eras/timemachine/lomonosov-1752');
    const hall = s.spaces[0]!, seat = hall.seat!, table = s.items.find((i) => i.id === 'table')!;
    expect(seat.work).toBe('lomonosov');
    const d = Math.hypot(hall.eye[0] - table.at[0], hall.eye[2] - table.at[2]);
    expect(d).toBeGreaterThan(2.5); expect(d).toBeLessThan(4.5);
    /* nobody of the hall stands on the line of the first view */
    for (const p of s.people!.filter((q) => q.space === 'hall')) {
      const ax = table.at[0] - hall.eye[0], az = table.at[2] - hall.eye[2], u = Math.max(0, Math.min(1, ((p.at[0] - hall.eye[0]) * ax + (p.at[1] - hall.eye[2]) * az) / (d * d)));
      expect(Math.hypot(p.at[0] - hall.eye[0] - ax * u, p.at[1] - hall.eye[2] - az * u)).toBeGreaterThan(.7);
    }
    expect(Math.hypot(seat.eye[0] - table.at[0], seat.eye[2] - table.at[2])).toBeLessThan(1.4);
    const [x0, x1, z0, z1] = hall.bounds;
    for (const e of [hall.eye, seat.eye]) { expect(e[0]).toBeGreaterThan(x0); expect(e[0]).toBeLessThan(x1); expect(e[2]).toBeGreaterThan(z0); expect(e[2]).toBeLessThan(z1); }
  });
  test('the hall of 1752 and the room of the table are one room: what stands in the way in the one stands there in the other', async () => {
    const { lomonosov1752: s } = await import('../src/data/eras/timemachine/lomonosov-1752'), { toLab } = await import('../src/lomonosov/hall');
    const hall = s.spaces[0]!, w = new Walk(), V = T.Vector3;
    for (const [x0, x1, z0, z1] of hall.blocks!) {
      const c = toLab(new V((x0! + x1!) / 2, 0, (z0! + z1!) / 2)), p = new T.Vector2(c.x, c.z);
      w.free(p);
      expect(Math.hypot(p.x - c.x, p.y - c.z)).toBeGreaterThan(.05);
    }
    /* nobody of 1752 stands in the furniture of the common room, and what the room shows itself is one of the scene's own things */
    for (const f of s.people!.filter((q) => q.space === 'hall')) { const c = toLab(new V(f.at[0], 0, f.at[1])), p = new T.Vector2(c.x, c.z); w.free(p); expect(Math.hypot(p.x - c.x, p.y - c.z)).toBeLessThan(.25); }
    /* the eyes of the seat are the eyes at the table, turned with the room */
    const e = toLab(new V(...hall.seat!.eye)), a = toLab(new V(...hall.seat!.aim)).sub(e);
    expect(Math.hypot(e.x - DESK.x, e.z - DESK.z)).toBeLessThan(.2);
    expect(Math.abs(Math.atan2(-a.x, -a.z))).toBeLessThan(.1);
  });
  test('the hearth of 1752: its eyes are the eyes of the forge, and the hall lets them stand there', async () => {
    const { lomonosov1752: s } = await import('../src/data/eras/timemachine/lomonosov-1752'), { toLab } = await import('../src/lomonosov/hall'), { pushOut } = await import('../src/field3d/room/camera');
    const hall = s.spaces[0]!, at = hall.seat!.also!, V = T.Vector3, e = toLab(new V(...at.eye)), a = toLab(new V(...at.aim)).sub(e);
    expect(e.distanceTo(new V(HEARTH.x, HEARTH.high, HEARTH.z))).toBeLessThan(.02);
    expect(Math.abs(Math.atan2(-a.x, -a.z) - HEARTH.yaw)).toBeLessThan(.02); expect(Math.abs(Math.asin(a.y / a.length()) - HEARTH.pitch)).toBeLessThan(.03);
    expect(pushOut(at.eye[0], at.eye[2], hall.blocks)).toEqual([at.eye[0], at.eye[2]]);
    const w = new Walk(HEARTH), p = w.body.clone(); w.free(p); expect(p.distanceTo(w.body)).toBeLessThan(.02);
    expect(w.seated() && w.atTable()).toBe(true);
    /* from behind the hearth one word brings the viewer back to the fire */
    for (const [x, z] of [[7.2, -3], [4.2, -6.4], [1.2, -5.5], [6.5, .4]] as const) {
      const q = new Walk(HEARTH); q.body.set(x, z); q.yaw = 1; q.walkTo(HEARTH.x, HEARTH.z, 'desk');
      for (let i = 0; i < 60 * 22; i++) q.step(1 / 60, i / 60, true);
      expect(q.seated(), `${x} ${z}`).toBe(true);
    }
  });
  test('from the far end of the hall one word brings the eyes back to the table', () => {
    const w = new Walk();
    expect(w.seated()).toBe(true);
    w.body.set(1.2, -5.5); w.yaw = 2.6;
    expect(w.seated()).toBe(false);
    w.walkTo(DESK.x, DESK.z, 'desk');
    expect(w.homing).toBe(true);
    for (let i = 0; i < 60 * 14; i++) w.step(1 / 60, i / 60, true);
    expect(w.seated()).toBe(true); expect(w.homing).toBe(false);
  });
});
