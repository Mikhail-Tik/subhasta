/* core/battle.ts — a battle's own clock, and where its units stand at a minute of it.

   One rule for every picture of the field — the plan on the globe and the ground at 1:1 — so the two always agree: a unit
   appears at its first record; between two records it goes in a straight line, at an even pace (the sources say where, not by
   which way); after its last record it stays, and a unit no source has placed for half a day is pale. Minutes count from
   midnight of the battle's first day; a fight on the days before (Shevardino before Borodino) has negative minutes. */
import { isoToJdn } from './calendar';
import type { BattleUnit, TacticalBattle } from '../types/chronoglobe';

export const STALE_MINUTES = 720;

/** The battle's clock: a record's minute from its time and (optional) date. */
export function battleClock(b: TacticalBattle): (time: string, date?: string) => number {
  const day0 = isoToJdn(b.date.start);
  return (time, date) => (date ? isoToJdn(date) - day0 : 0) * 1440 + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

export interface UnitAt {
  u: BattleUnit;
  lat: number; lng: number;
  /** the records already passed, oldest first (the road it came by) */
  trail: { lat: number; lng: number }[];
  /** the next record, while the unit is on its way to it */
  next: { lat: number; lng: number } | null;
  /** the record it stands by: its state and its index */
  state: BattleUnit['positions'][number]['state'];
  record: number;
  moving: boolean; back: boolean; stale: boolean;
}

export function unitsAt(b: TacticalBattle, minutes: number): UnitAt[] {
  const at = battleClock(b);
  const out: UnitAt[] = [];
  for (const u of b.units) {
    const pos = u.positions.map((q, k) => ({ m: at(q.time, q.date), q, k })).sort((x, y) => x.m - y.m);
    if (!pos.length || minutes < pos[0]!.m) continue;
    let i = 0;
    while (i < pos.length - 1 && pos[i + 1]!.m <= minutes) i++;
    const a = pos[i]!, nb = pos[i + 1];
    const f = nb ? Math.min(1, (minutes - a.m) / Math.max(1, nb.m - a.m)) : 0;
    const lat = nb ? a.q.coord.lat + (nb.q.coord.lat - a.q.coord.lat) * f : a.q.coord.lat;
    const lng = nb ? a.q.coord.lng + (nb.q.coord.lng - a.q.coord.lng) * f : a.q.coord.lng;
    const moving = !!nb && f > 0 && (nb.q.state === 'attacking' || nb.q.state === 'withdrawing' || a.q.state === 'attacking');
    out.push({
      u, lat, lng,
      trail: pos.slice(0, i + 1).map((x) => ({ lat: x.q.coord.lat, lng: x.q.coord.lng })),
      next: moving && nb ? { lat: nb.q.coord.lat, lng: nb.q.coord.lng } : null,
      state: a.q.state, record: a.k, moving, back: nb?.q.state === 'withdrawing',
      stale: !nb && minutes - a.m > STALE_MINUTES,
    });
  }
  return out;
}
