/* A battle's clock: the plan and the ground read units by the same rule. */
import { describe, expect, it } from 'vitest';
import { battleClock, paceAlong, STALE_MINUTES, unitsAt } from '../src/core/battle';
import type { TacticalBattle } from '../src/types/chronoglobe';

const prov = { sourceId: 's', citationDetail: 'p. 1', certainty: 'S' as const };
const b = {
  id: 'b', name: 'B', chapterId: 'c', date: { start: '1812-09-07', precision: 'day' }, centre: { lat: 55.5, lng: 35.8 }, extentKm: 8,
  features: [], phases: [], hq: [], strengths: [], losses: [], method: '', provenance: [],
  units: [
    { id: 'a', side: 'x', name: 'A', level: 'corps', arm: 'infantry', positions: [
      { time: '08:00', coord: { lat: 55.5, lng: 35.8 }, state: 'deployed', placed: '', provenance: prov },
      { time: '10:00', coord: { lat: 55.52, lng: 35.84 }, state: 'attacking', placed: '', provenance: prov },
    ] },
    { id: 'e', side: 'y', name: 'E', level: 'division', arm: 'cavalry', positions: [
      { time: '13:00', date: '1812-09-05', coord: { lat: 55.49, lng: 35.78 }, state: 'defending', placed: '', provenance: prov },
    ] },
  ],
} as unknown as TacticalBattle;

describe('battle clock', () => {
  it('counts minutes from midnight of the first day, earlier days below zero', () => {
    const at = battleClock(b);
    expect(at('05:30')).toBe(330);
    expect(at('13:00', '1812-09-05')).toBe(-2 * 1440 + 780);
  });
  it('shows a unit from its first record, in a straight line between records, then where it was last', () => {
    expect(unitsAt(b, 7 * 60).map((x) => x.u.id)).toEqual(['e']);
    /* 3.35 km to go in two hours: it waits, marches at the ordinary step, runs the last 120 m and arrives at 10:00 */
    const wait = unitsAt(b, 9 * 60).find((x) => x.u.id === 'a')!;
    expect(wait.lat).toBe(55.5); expect(wait.pace).toBe('stand');
    expect(wait.moving).toBe(true); expect(wait.next).toEqual({ lat: 55.52, lng: 35.84 });
    const march = unitsAt(b, 9.5 * 60).find((x) => x.u.id === 'a')!;
    expect(march.pace).toBe('march'); expect(march.speed).toBeCloseTo(1.05, 6);
    /* still on the straight line between the two records */
    expect((march.lat - 55.5) / 0.02).toBeCloseTo((march.lng - 35.8) / 0.04, 9);
    const run = unitsAt(b, 10 * 60 - 0.5).find((x) => x.u.id === 'a')!;
    expect(run.pace).toBe('run'); expect(run.speed).toBe(3);
    const after = unitsAt(b, 11 * 60).find((x) => x.u.id === 'a')!;
    expect(after.lat).toBe(55.52); expect(after.next).toBeNull(); expect(after.state).toBe('attacking'); expect(after.pace).toBe('stand');
  });
  it('goes at the even pace the records ask when the drill\'s pace would be late', () => {
    const p = paceAlong(1000, 300, 150, true, false);
    expect(p.f).toBeCloseTo(0.5, 9); expect(p.pace).toBe('run');
    expect(paceAlong(1000, 3000, 0, false, false)).toEqual({ f: 0, speed: 0, pace: 'stand' });
    expect(paceAlong(1000, 3000, 100, false, false).pace).toBe('march');
  });
  it('takes cavalry into an attack through the walk, the trot, the gallop and the charge, arriving on time', () => {
    const D = 1000, T = 900, seen: string[] = [];
    let last = -1;
    for (let t = 0; t <= T; t += 1) {
      const p = paceAlong(D, T, t, true, true);
      if (p.gait && seen[seen.length - 1] !== p.gait) seen.push(p.gait);
      expect(p.f).toBeGreaterThanOrEqual(last - 1e-9); last = p.f;
    }
    expect(seen).toEqual(['walk', 'trot', 'gallop', 'charge']);
    expect(paceAlong(D, T, T - 1, true, true).speed).toBe(8);
    expect(paceAlong(D, T, T, true, true).f).toBe(1);
    /* a short dash starts at the gallop: no walk and no trot it has no room for */
    expect(paceAlong(200, 600, 600 - 5, true, true).gait).toBe('charge');
    expect(paceAlong(200, 600, 600 - 20, true, true).gait).toBe('gallop');
  });
  it('pales a unit no record has placed for half a day', () => {
    const e = unitsAt(b, 8 * 60).find((x) => x.u.id === 'e')!;
    expect(e.stale).toBe(8 * 60 - (-2 * 1440 + 780) > STALE_MINUTES);
  });
});
