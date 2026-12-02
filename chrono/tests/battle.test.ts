/* A battle's clock: the plan and the ground read units by the same rule. */
import { describe, expect, it } from 'vitest';
import { battleClock, STALE_MINUTES, unitsAt } from '../src/core/battle';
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
    const mid = unitsAt(b, 9 * 60).find((x) => x.u.id === 'a')!;
    expect(mid.lat).toBeCloseTo(55.51, 9); expect(mid.lng).toBeCloseTo(35.82, 9);
    expect(mid.moving).toBe(true); expect(mid.next).toEqual({ lat: 55.52, lng: 35.84 });
    const after = unitsAt(b, 11 * 60).find((x) => x.u.id === 'a')!;
    expect(after.lat).toBe(55.52); expect(after.next).toBeNull(); expect(after.state).toBe('attacking');
  });
  it('pales a unit no record has placed for half a day', () => {
    const e = unitsAt(b, 8 * 60).find((x) => x.u.id === 'e')!;
    expect(e.stale).toBe(8 * 60 - (-2 * 1440 + 780) > STALE_MINUTES);
  });
});
