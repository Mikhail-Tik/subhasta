import { describe, expect, it } from 'vitest';
import { course } from '../src/field3d/courier/course';
import { Guide } from '../src/field3d/courier/guide';
import { Journey } from '../src/field3d/courier/journey';

function run(spare: boolean) {
  const g = new Guide(new Journey(course())), r = g.journey.ride;
  let holding = false, walk = 0, thirsty = 0, refreshed = 1, resumed = false;
  while (g.elapsed < 240 && !g.ended) {
    // Ease the reins before the first soldier, bridge and well.
    const x = r.x;
    const ask = !spare || x < 151 || x > 189 && x < 421 || x > 475 && x < 582 || x > 662;
    if (ask !== holding) {
      if (ask) g.down('ShiftLeft');
      else g.up('ShiftLeft');
      holding = ask;
    }
    g.advance(1 / 30);
    if (r.breathingOut > 0 && r.gait === 1) walk++;
    if (r.water.offered && !r.water.contact) thirsty = Math.max(thirsty, r.exertion);
    if (r.water.offered && r.water.served) refreshed = Math.min(refreshed, r.exertion);
    if (r.water.served && r.gait === 3) resumed = true;
  }
  expect(g.ended && resumed).toBe(true);
  return { time: g.elapsed, walk: walk / 30, drank: thirsty - refreshed };
}

describe('G-13 · keeping the horse fresh', () => {
  it('must walk after a hard gallop, arrives earlier when spared and drinks before galloping again', () => {
    const hard = run(false), paced = run(true);
    expect(hard.walk).toBeGreaterThan(8);
    expect(paced.walk).toBe(0);
    expect(paced.drank).toBeGreaterThan(.25);
    expect(paced.time).toBeLessThan(hard.time);
  }, 30000);
});
