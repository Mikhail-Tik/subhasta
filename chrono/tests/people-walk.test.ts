/* How the people of the 1:1 scenes walk, turn and stand (field3d/room/gait.ts, board task L-4): for every walker of every scene, a
   planted foot does not slide, a turn and a stop take their time, the legs reach the ground, and a round closes on itself. */

import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { angle, gaitAt, LEG, placeAt, type Gait, shownAt } from '../src/field3d/room/gait';
import type { Figure } from '../src/types/sandbox';

const scenes = await Promise.all(Object.entries(ROOM_SCENES).map(async ([id, load]) => ({ id, people: (await load()).people ?? [] })));
const goes = (f: Figure) => !!f.path?.length && (f.pose === 'walk' || f.pose === 'carry');
const walkers = scenes.flatMap((s) => s.people.filter(goes).map((f) => [`${s.id}/${f.id}`, f] as const));
const others = scenes.flatMap((s) => s.people.filter((f) => !goes(f) && f.pose !== 'sit' && f.pose !== 'row').map((f) => [`${s.id}/${f.id}`, f] as const));
const HZ = 60, DEG = 180 / Math.PI;

/** the worst of a figure's movement over `seconds`, frame by frame */
function watch(f: Figure, seconds: number) {
  const k = Math.min(1.9, Math.max(1.0, f.height ?? 1.68)) / 1.7, reach = (LEG.hip - LEG.ankle) * k;
  const w = { slide: 0, turn: 0, twist: 0, step: 0, change: 0, stretch: 0, sink: 0, foot: 0, both: 0 };
  let a: Gait = gaitAt(f, 0);
  const grounded = [a.feet[0], a.feet[1]];
  for (let i = 1; i <= seconds * HZ; i++) {
    const b = gaitAt(f, i / HZ);
    w.turn = Math.max(w.turn, Math.abs(angle(a.heading, b.heading)) * HZ * DEG);
    w.step = Math.max(w.step, Math.hypot(b.x - a.x, b.z - a.z) * HZ);
    w.change = Math.max(w.change, Math.abs(b.walking - a.walking) * HZ);
    w.sink = Math.max(w.sink, b.dip);
    w.both = Math.max(w.both, b.feet[0].planted || b.feet[1].planted ? 0 : 1);
    for (const j of [0, 1] as const) {
      const p = b.feet[j], q = a.feet[j], dx = b.ankles[j][0] - (j ? 1 : -1) * LEG.hipX * k, dy = LEG.hip * k - b.dip - b.ankles[j][1], dz = b.ankles[j][2];
      if (p.planted && q.planted) w.slide = Math.max(w.slide, Math.hypot(p.x - grounded[j]!.x, p.z - grounded[j]!.z));
      if (p.planted && !q.planted) grounded[j] = p;
      w.stretch = Math.max(w.stretch, Math.hypot(dx, dy, dz) / reach);
      w.twist = Math.max(w.twist, Math.abs(b.yaws[j]) * DEG);
      w.foot = Math.max(w.foot, Math.hypot(p.x - q.x, p.z - q.z) * HZ);
    }
    a = b;
  }
  return w;
}

describe('the walk of the people in the 1:1 scenes', () => {
  it('finds the walkers of every scene that has them', () => { expect(walkers.length).toBeGreaterThan(40); });
  it.each(walkers)('%s: feet planted, turns and stops eased', (_, f) => {
    const w = watch(f, 60);
    expect(w.slide, 'a planted foot slides, m').toBeLessThan(0.02);
    expect(w.both, 'a walk is never in the air').toBe(0);
    expect(w.turn, 'turning, degrees a second').toBeLessThan(240);
    expect(w.change, 'a start or a stop takes 0.3 s').toBeLessThan(1.5 / 0.3);
    expect(w.step, 'pace, m/s').toBeLessThan(1.5);
    expect(w.foot, 'a swinging foot, m/s').toBeLessThan(6);
    expect(w.stretch, 'the ankle is within the leg’s reach').toBeLessThan(1.0005);
    expect(w.sink, 'the pelvis sinks, m').toBeLessThan(0.1);
    expect(w.twist, 'a foot turned from the body, degrees').toBeLessThan(75);
  });
  it.each(others)('%s: stands on its feet and stirs within ten seconds', (_, f) => {
    const w = watch(f, 40);
    expect(w.slide).toBeLessThan(0.02);
    expect(w.stretch).toBeLessThan(1.0005);
    /* 2.33: one who is out of the room for a part of a story is watched while in it */
    const seen = (t: number): boolean => { for (let u = 0; u <= 10; u += 0.5) if (shownAt(f, t + u) <= 0) return false; return true; };
    const times = Array.from({ length: f.part && shownAt(f, 0) <= 0 ? Math.floor(f.part.round / 10) : 4 }, (_, i) => i * 10).filter(seen);
    expect(times.length, 'in the room for a while').toBeGreaterThan(2);
    for (const t of times) {
      let least = Infinity, most = -Infinity;
      for (let u = 0; u <= 10; u += 0.25) { const g = gaitAt(f, t + u), lean = Math.cos(g.heading) * (g.x - f.at[0]) - Math.sin(g.heading) * (g.z - f.at[1]); least = Math.min(least, lean); most = Math.max(most, lean); }
      expect(most - least, `still at ${t} s, m`).toBeGreaterThan(0.002);
    }
  });
  it('is the same at a second however it is reached, and closes its round', () => {
    for (const [, f] of walkers.slice(0, 12)) {
      const there = gaitAt(f, 1234.5);
      for (let t = 0; t < 5; t += 0.7) gaitAt(f, t);
      expect(gaitAt(f, 1234.5)).toEqual(there);
    }
  });
  it('gives two men of one scene a step of their own', () => {
    const [a, b] = ['a', 'b'].map((id): Figure => ({ id, space: 's', dress: 'roman-tunic', pose: 'walk', at: [0, 0], path: [[40, 0]], note: {} as Figure['note'] }));
    expect(Math.abs(placeAt(a!, 12).x - placeAt(b!, 12).x)).toBeGreaterThan(0.01);
  });
});
