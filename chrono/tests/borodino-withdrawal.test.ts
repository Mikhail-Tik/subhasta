/* The withdrawal at Borodino (BOARD L-81): after the flèches fell nobody of the 2nd army is left standing on them; the corps go back by the hours and to
   the places of their sources; and, on every field, who holds a place holds it till the withdrawal and does not leave it in the first minute. */
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { battleClock, DRILL, holds, legPlan, metres, unitsAt } from '../src/core/battle';

const ix = loadEra(era1812), b = ix.battles.get('borodino')!;
const place = (id: string): { lat: number; lng: number } => b.features.find((f) => f.id === id)!.point!;
const of = (minutes: number, id: string): { lat: number; lng: number } => unitsAt(b, minutes).find((x) => x.u.id === id)!;

describe('the withdrawal at Borodino', () => {
  it('leaves no Russian unit on the flèches after noon', () => {
    const fleches = ['fleches', 'fleche-south', 'fleche-redan'].map(place);
    for (let m = 12 * 60; m <= 20 * 60; m += 10) for (const x of unitsAt(b, m)) if (x.u.side === 'russia' && !x.stale) for (const f of fleches) expect(metres(x, f), `${x.u.id} ${m}`).toBeGreaterThan(400);
  });
  it('takes the infantry behind the Goritsky ravine and Tuchkov\'s wing a verst back by the evening', () => {
    expect(metres(of(16 * 60 + 5, 'ru-7-corps'), place('kurgan-battery'))).toBeGreaterThan(800);        // 400 sazhen
    for (const id of ['ru-2-corps', 'ru-3-corps', 'ru-1-gren-div']) expect(of(17 * 60, id).lng, id).toBeGreaterThan(place('utitsa').lng + 0.03);
    /* the guard stands behind the ravine at Semyonovskoye all the afternoon */
    for (let m = 11 * 60; m <= 17 * 60; m += 30) expect(metres(of(m, 'ru-guard-inf'), place('semenovskoye')), `${m}`).toBeLessThan(800);
    /* the 3rd corps goes after the 2nd, not with it */
    expect(metres(of(15 * 60 + 40, 'ru-3-corps'), of(12 * 60, 'ru-3-corps'))).toBeLessThan(1);
  });
  it('says of its own guess that it is one', () => {
    const q = b.units.find((u) => u.id === 'ru-moscow-militia')!.positions.at(-1)!;
    expect(q.state).toBe('withdrawing'); expect(q.evidence).toBe('reconstruction'); expect(q.provenance.citationDetail).toContain('наше допущение');
  });
});

describe('who holds a place', () => {
  it('waits, then goes so as to be there by the hour; a withdrawal under way goes on at once', () => {
    expect(holds('defending', 'withdrawing')).toBe(true); expect(holds('withdrawing', 'withdrawing')).toBe(false); expect(holds('defending', 'attacking')).toBe(false);
    expect(holds('reserve', 'defending')).toBe(true); expect(holds('reserve', 'reserve')).toBe(false); expect(holds('deployed', 'defending')).toBe(false);      // L-93
    const plan = legPlan(1000, 36000, false, false, false, true);
    expect(plan.map((l) => l.stage)).toEqual(['wait', 'form', 'route', 'deploy']); expect(plan.reduce((n, l) => n + l.t, 0)).toBeCloseTo(36000, 6);
    expect(legPlan(1000, 36000, false, true, false, true).map((l) => l.stage)).toEqual(['wait', 'route']);
    expect(legPlan(1000, 36000, false, false).map((l) => l.stage)).toEqual(['form', 'route', 'deploy', 'halt']);
  });
  it('is found at it on every field till it has to go', () => {
    let seen = 0;
    for (const f of ix.battles.values()) {
      const at = battleClock(f);
      for (const u of f.units) {
        const p = u.positions.map((q) => ({ q, m: at(q.time, q.date) })).sort((x, y) => x.m - y.m);
        p.forEach((a, i) => {
          const c = p[i + 1];
          if (!c || !holds(a.q.state, c.q.state)) return;
          const D = metres(a.q.coord, c.q.coord), go = c.m - (D * 1.7) / 60 / DRILL.pace - 10;       // the way, with a bridge's bend and the forming up
          if (D < 100 || go < a.m + 5) return;
          const now = unitsAt(f, a.m + (go - a.m) / 2).find((x) => x.u === u)!;
          seen++; expect(metres(now, a.q.coord), `${f.id} ${u.id}`).toBeLessThan(1); expect(now.moving).toBe(false); expect(now.next).toBeNull();
        });
      }
    }
    expect(seen).toBeGreaterThan(30);
  });
});
