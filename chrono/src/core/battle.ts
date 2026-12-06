/* core/battle.ts — a battle's own clock, and where its units stand at a minute of it.

   One rule for every picture of the field — the plan on the globe and the ground at 1:1 — so the two always agree: a unit
   appears at its first record; between two records it goes in a straight line (the sources say where, not by which way); after
   its last record it stays, and a unit no source has placed for half a day is pale. Minutes count from midnight of the battle's
   first day; a fight on the days before (Shevardino before Borodino) has negative minutes.

   The pace between two records is the drill's, not an average (a reconstruction, said so on the page): a unit that goes into an
   attack stands until it must set off, marches at the ordinary step and covers the last stretch at the run (infantry: 1.05 m/s,
   the last 120 m at 3 m/s; cavalry going into an attack: the walk at 1.8 m/s, then the trot at 3.5 m/s from 600 m out, the
   gallop at 6 m/s from 250 m and the charge at 8 m/s over the last 60 m — the order of the gaits as the drill of the time has
   it, the speeds and distances ours until the regulations are in the package), arriving when the record says;
   any other move sets off at once at the ordinary step and halts on arrival. Where the records leave less time than the drill's
   pace needs, the unit goes at the even pace the records ask. */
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
  /** at this minute: standing, marching, or in the last run of an attack; speed in metres a second */
  pace: 'stand' | 'march' | 'run';
  speed: number;
  /** a horse's gait at this minute (cavalry only): the walk, the trot, the gallop, the charge */
  gait?: HorseGait;
}
export type HorseGait = 'walk' | 'trot' | 'gallop' | 'charge';
/* the charge, stage by stage from the far end: [from how many metres out, metres a second] */
const CHARGE: readonly [number, number, HorseGait][] = [[600, 3.5, 'trot'], [250, 6, 'gallop'], [60, 8, 'charge']];

const M_LAT = 110_540, M_LNG = 111_320;
/** Where along a stretch of `D` metres a unit is after `tau` of its `T` seconds (0..1), its speed (m/s) and its pace. */
export function paceAlong(D: number, T: number, tau: number, attack: boolean, horse: boolean): { f: number; speed: number; pace: UnitAt['pace']; gait?: HorseGait } {
  if (D < 1 || T <= 0) return { f: tau >= T ? 1 : 0, speed: 0, pace: 'stand' };
  if (horse && attack) {
    /* the stretches of the charge that fit in D: the walk up to 600 m out, then trot, gallop, charge */
    const legs: { len: number; v: number; gait: HorseGait }[] = [];
    let rest = D;
    for (let k = 0; k < CHARGE.length; k++) {
      const [from, v, gait] = CHARGE[k]!, to = CHARGE[k + 1]?.[0] ?? 0;
      const len = Math.max(0, Math.min(rest, from) - to);
      if (k === 0 && rest > from) legs.push({ len: rest - from, v: 1.8, gait: 'walk' });
      if (len > 0) legs.push({ len, v, gait });
      rest = Math.min(rest, to);
    }
    const need = legs.reduce((n, l) => n + l.len / l.v, 0);
    if (need < T) {
      let t = tau - (T - need), done = 0;
      if (t <= 0) return { f: 0, speed: 0, pace: 'stand' };
      for (const l of legs) {
        const dt = l.len / l.v;
        if (t < dt) return { f: Math.min(1, (done + t * l.v) / D), speed: l.v, pace: l.v >= 6 ? 'run' : 'march', gait: l.gait };
        t -= dt; done += l.len;
      }
      return { f: 1, speed: 0, pace: 'stand' };
    }
  }
  const v = horse ? 1.8 : 1.05, vr = horse ? 6 : 3, last = attack ? Math.min(D, horse ? 200 : 120) : 0;
  const need = (D - last) / v + last / vr;
  if (need >= T) { const sp = D / T; return { f: Math.min(1, Math.max(0, tau / T)), speed: tau < T ? sp : 0, pace: tau < T && tau >= 0 ? (sp > v * 1.6 ? 'run' : 'march') : 'stand' }; }
  const start = attack ? T - need : 0, t = tau - start;
  if (t <= 0) return { f: 0, speed: 0, pace: 'stand' };
  if (t >= need) return { f: 1, speed: 0, pace: 'stand' };
  const walk = (D - last) / v;
  if (t < walk) return { f: (t * v) / D, speed: v, pace: 'march' };
  return { f: Math.min(1, (D - last + (t - walk) * vr) / D), speed: vr, pace: 'run' };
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
    const moving = !!nb && minutes > a.m && (nb.q.state === 'attacking' || nb.q.state === 'withdrawing' || a.q.state === 'attacking');
    let f = 0, speed = 0, pace: UnitAt['pace'] = 'stand', gait: HorseGait | undefined;
    if (nb) {
      const D = Math.hypot((nb.q.coord.lng - a.q.coord.lng) * M_LNG * Math.cos((a.q.coord.lat * Math.PI) / 180), (nb.q.coord.lat - a.q.coord.lat) * M_LAT);
      const p = paceAlong(D, Math.max(1, nb.m - a.m) * 60, (minutes - a.m) * 60, nb.q.state === 'attacking', u.arm === 'cavalry' || u.arm === 'cossacks');
      f = p.f; speed = p.speed; pace = p.pace; gait = p.gait;
    }
    const lat = nb ? a.q.coord.lat + (nb.q.coord.lat - a.q.coord.lat) * f : a.q.coord.lat;
    const lng = nb ? a.q.coord.lng + (nb.q.coord.lng - a.q.coord.lng) * f : a.q.coord.lng;
    out.push({
      u, lat, lng,
      trail: pos.slice(0, i + 1).map((x) => ({ lat: x.q.coord.lat, lng: x.q.coord.lng })),
      next: moving && nb ? { lat: nb.q.coord.lat, lng: nb.q.coord.lng } : null,
      state: a.q.state, record: a.k, moving, back: nb?.q.state === 'withdrawing',
      stale: !nb && minutes - a.m > STALE_MINUTES,
      pace, speed, ...(gait ? { gait } : {}),
    });
  }
  return out;
}
