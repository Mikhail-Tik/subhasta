/* The men of a line who stand under fire and wait (BOARD L-104): they look after a ball that has gone by, pray, cross themselves, turn to a neighbour; most stand
   still, and nobody does it by the row. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HOLD, restAt } from '../src/field3d/shared/hold';
import type { Pass } from '../src/field3d/shared/startle';
import { PASSES } from '../src/field3d/shared/startle';
import { CROSS, hotOf, overShoulder, PRAYS, SEEN_OFF, SEES_OFF, seesOff, TALKS, waits, WAITS_GLSL } from '../src/field3d/shared/underfire';

const table = JSON.parse(readFileSync(join(__dirname, '..', '..', 'data', 'research', 'armies-1812', 'demography.json'), 'utf8')).line_under_fire_share as Record<string, number>;
const seeds = Array.from({ length: 400 }, (_, i) => (i * 0.6180339 + 0.013) % 1), T0 = 40_000;
/* the front looks north; the ball comes from there and goes by to the south */
const ball: Pass = { x: 0, z: -150, t: T0, dx: 0, dz: 1, v: 200, l: 300 };

describe('the look after a ball', () => {
  it('goes to the side it passed, after it has passed, no farther than a head turns, and comes back before the ball is forgotten', () => {
    let looked = 0, jerk = 0;
    for (const x of [-6, 6]) for (const seed of seeds) {
      const passed = T0 + 150 / ball.v; let was = 0, most = 0;
      for (let t = T0; t < T0 + ball.l / ball.v + PASSES.after; t += 1 / 60) {
        const l = seesOff(x, 0, 0, seed, t, [ball]);
        if (t < passed && l.k > 0) throw new Error('before it has passed');
        if (l.turn * x > 0 || Math.abs(l.turn) > SEES_OFF.turn) throw new Error('to the wrong side');
        jerk = Math.max(jerk, Math.abs(l.turn - was)); was = l.turn; most = Math.max(most, l.k);
      }
      expect(was).toBe(0); if (most > 0.9) looked++;
    }
    expect(looked / 800).toBeGreaterThan(0.5); expect(looked / 800).toBeLessThan(0.75); expect(jerk).toBeLessThan(0.09); expect(SEEN_OFF).toBeLessThan(PASSES.after);
  });
  it('fewer of those who stand off its way, none far off, none where no ball flies', () => {
    const share = (x: number): number => seeds.filter((s) => seesOff(x, 0, 0, s, T0 + 0.75 + 0.05 + 0.3 + 0.4 + 0.1, [ball]).k > 0.5).length / seeds.length;
    expect(share(34)).toBeGreaterThan(0.12); expect(share(34)).toBeLessThan(share(4) * 0.7); expect(share(SEES_OFF.near[1])).toBe(0);
    for (const s of seeds) expect(seesOff(3, 0, 0, s, T0 + 1.5, [])).toEqual({ turn: 0, k: 0 });
  });
});

describe('who waits under fire', () => {
  /* a rank of 200 pairs through an hour */
  const at = (i: number, t: number, signs = true): ReturnType<typeof waits> => waits(t, seeds[i]!, (Math.floor(i / 2) * 0.7548 + 0.11) % 1, i % 2 === 0, signs);
  it('prays or crosses himself, or turns to a neighbour, as many of a hundred as the table says', () => {
    let pray = 0, sign = 0, turned = 0, n = 0;
    for (let t = T0; t < T0 + 3600; t += 7.3) for (let i = 0; i < seeds.length; i++) { const w = at(i, t); n++; if (w.cross >= 0 && w.cross < CROSS.down) sign++; else if (w.bow > 0.1) pray++; if (Math.abs(w.turn) > 0.3) turned++; }
    expect((pray + sign) / n).toBeGreaterThan(table.whisper_or_cross! * 0.65); expect((pray + sign) / n).toBeLessThan(table.whisper_or_cross! * 1.15);
    expect(turned / n).toBeGreaterThan(table.look_at_neighbour_or_officer! * 0.5); expect(turned / n).toBeLessThan(table.look_at_neighbour_or_officer! * 1.2);
    expect(sign / n).toBeGreaterThan(0.01); expect(sign / n).toBeLessThan(0.035);
  });
  it('a pair turns to one another, the second a moment after the first; some are not answered; nothing jerks', () => {
    let both = 0, alone = 0, jerk = 0;
    for (let i = 0; i < 200; i += 2) { let l0 = at(i, T0).turn, r0 = at(i + 1, T0).turn; for (let t = T0; t < T0 + 240; t += 1 / 20) {
      const l = at(i, t).turn, r = at(i + 1, t).turn;
      if (l < 0 || r > 0) throw new Error('turned from his neighbour');
      jerk = Math.max(jerk, Math.abs(l - l0), Math.abs(r - r0)); l0 = l; r0 = r;
      if (l > 0.6 && r < -0.6) both++; else if ((l > 0.6) !== (r < -0.6)) alone++;
    } }
    expect(both).toBeGreaterThan(300); expect(alone).toBeGreaterThan(300); expect(jerk).toBeLessThan(0.22); expect(TALKS.turn).toBeLessThan(1.2);
  });
  it('no Russian, or one whose right hand holds the musket, does not sign himself; nor does he shift his hold meanwhile; the sign is over before its spell', () => {
    for (let i = 0; i < 100; i++) for (let t = T0; t < T0 + 300; t += 0.9) if (at(i, t, false).cross >= 0) throw new Error('signs');
    for (let i = 0; i < 400; i++) for (let t = T0; t < T0 + 300; t += 0.9) { const c = at(i, t).cross; if (c >= 0 && c < CROSS.down) { const h = restAt(t, seeds[i]!); if ((h.k < 1 && h.from !== h.to) || (h.to !== HOLD.muzzle && h.to !== HOLD.crook)) throw new Error('with a full hand'); } }
    expect(CROSS.down).toBeLessThan(PRAYS.from);
  });
  it('who goes back step by step looks over his shoulder now and then, not all at once', () => {
    const now = seeds.map((s) => Math.abs(overShoulder(T0 + 17, s)) > 0.8).filter(Boolean).length / seeds.length;
    expect(now).toBeGreaterThan(0.12); expect(now).toBeLessThan(0.35);
  });
  it('only a line under fire: a line far from the enemy stands as before', () => {
    expect(hotOf(0.22)).toBe(0); expect(hotOf(0.64)).toBe(1);
    expect(WAITS_GLSL).toContain('vec3 waits(float seed, float pair, bool right, bool signs)');
  });
});
