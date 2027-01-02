import { describe, expect, it } from 'vitest';
import { course } from '../src/field3d/courier/course';
import { Guide } from '../src/field3d/courier/guide';
import { Journey } from '../src/field3d/courier/journey';
import { town } from '../src/field3d/courier/way';

function mounted() {
  const guide = new Guide(new Journey(course()));
  guide.act();
  guide.advance(2.2);
  return guide;
}

describe('G-13 · hold to gallop', () => {
  it('starts with a trot and lets the first pass through camp respond to the reins', () => {
    const g = mounted(), r = g.journey.ride;
    expect(g.runHint).toBe(true);
    g.advance(2.2);
    expect(r.gait).toBe(2);
    g.down('MouseRun');
    expect(g.runHint).toBe(false);
    g.advance(.62);
    expect(r.gait).toBe(3);
    g.down('Space');
    g.advance(1);
    expect(r.speed).toBe(0);
    g.up('MouseRun');
    g.up('Space');
    g.advance(1);
    expect(r.speed).toBe(0);
    g.act();
    g.advance(13);
    expect(r.x).toBeGreaterThan(25);
    expect(r.gait).toBe(2);
    expect(g.runHint).toBe(false);
  });

  it('releases either accelerator and hands back the previous gait without a second prompt', () => {
    for (const input of ['ShiftLeft', 'ShiftRight', 'MouseRun']) {
      const g = mounted(), r = g.journey.ride;
      g.advance(13);
      expect(g.runHint).toBe(false);
      expect(r.gait).toBe(2);
      const before = r.speed;
      g.down(input);
      g.advance(1.6);
      expect(r.speed).toBeGreaterThan(before + 2.5);
      expect(r.gait).toBe(3);
      g.up(input);
      g.advance(1.6);
      expect(r.gait).toBe(2);
      expect(r.speed).toBeLessThan(before + .5);
    }
  });

  it('opens the file before the rider reaches it and collects on wood, by water and in town', () => {
    const g = mounted(), r = g.journey.ride;
    g.down('MouseRun');
    let moved = false, stopped = false, tooFast = false;
    const seen = new Set<string>();
    while (!g.ended && g.elapsed < 240) {
      g.advance(1 / 30);
      if (r.blocked) stopped = true;
      if (r.x > 16 && r.x < 170 && r.gait === 3 && r.passage.motion.some(m => m.side < -.35)) moved = true;
      const site = r.surface === 'wood' ? 'bridge' : r.water.here ? 'well' : r.x > 984 ? 'street' : '';
      if (site) {
        seen.add(site);
        if (r.gait === 3) tooFast = true;
      }
    }
    expect(moved).toBe(true);
    expect(seen).toEqual(new Set(['bridge','well','street']));
    expect(tooFast || stopped).toBe(false);
    expect(r.water.served).toBe(true);
    expect(r.x).toBeGreaterThan(town - .05);
    expect(g.ended).toBe(true);
    expect(g.elapsed).toBeGreaterThan(180);
  }, 20000);
});
