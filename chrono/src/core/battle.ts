/* core/battle.ts — a battle's own clock, and where its units stand at a minute of it.

   One rule for every picture of the field — the plan on the globe and the ground at 1:1 — so the two always agree: a unit
   appears at its first record; between two records it goes in a straight line (the sources say where, not by which way); after
   its last record it stays, and a unit no source has placed for half a day is pale. Minutes count from midnight of the battle's
   first day; a fight on the days before (Shevardino before Borodino) has negative minutes.

   The pace between two records is the drill's, not an average, and it never moves a record: a unit is where its record puts it
   at the record's minute. What is the regulations' and what is ours (data/research/v52/drill_1812.json, with pages):
     · the step: two pieds (0.65 m) heel to heel; the column on the road at 85–90 steps a minute, the quick step at 100 —
       Règlement concernant l'exercice et les manœuvres de l'infanterie du 1er août 1791, pp. 22, 65, 130, 189–190;
     · the horse: the walk 50–55, the trot 100–110, the gallop 160–170 toises a minute — Ordonnance provisoire … des troupes à
       cheval du 20 mai 1788 (ed. 1798), p. 120; the attack at the trot, the gallop after 500–600 paces, «марш! марш!» 80–100
       paces from the enemy — Воинский устав о полевой кавалерийской службе (1797), p. 40;
     · ours (reconstruction): the run over the last 120 m at 3 m/s, the attack column formed 600 m out, two and a half minutes to
       form a column or deploy, the trot begun 600 m out, the charge at 8 m/s, a pace of the cavalry regulation as one arshin.
   A move that is not an attack sets off at once: the battalions form their columns of route, march at the route step and
   deploy where the record puts them. An attack stands until it must set off — route column, a halt to form the attack column
   600 m out, the quick step, the run — and arrives when the record says. Where the records leave less time than the drill
   needs, the formings are dropped first, then the unit goes at the even pace the records ask. */
import { isoToJdn } from './calendar';
import type { BattleUnit, FieldFeature, TacticalBattle } from '../types/chronoglobe';

export const STALE_MINUTES = 720;

/** The drill's numbers (sources in the comment above; `ours` marks a reconstruction). */
export const DRILL = {
  /** the step, m: «deux pieds, à compter d'un talon à l'autre» (1791, p. 22): 2 × 0.3248 m */
  pace: 0.65,
  /** steps a minute: the route step (1791, pp. 130, 189–190: «de quatre-vingt-cinq à quatre-vingt-dix»), the quick step (p. 65) */
  route: 87.5, quick: 100, ordinary: 76,
  /** ours: the run over the last stretch of an attack (m/s, m), where the attack column is formed (m out), a forming (s) */
  run: 3, runLast: 120, formAt: 600, form: 150,
  /** the horse's gaits, m/s: 1788, p. 120 (the middle of each range, 1 toise = 1.949 m); the charge is ours */
  walk: 1.7, trot: 3.41, gallop: 5.36, charge: 8,
  /** metres out: the trot from 600 (ours); the gallop after 550 paces of trot and the charge 90 paces out (1797, p. 40), a pace
   *  taken as one arshin, 0.711 m (ours) */
  trotFrom: 600, gallopFrom: 600 - 391, chargeFrom: 64,
} as const;
export const ROUTE_SPEED = (DRILL.pace * DRILL.route) / 60;
export const QUICK_SPEED = (DRILL.pace * DRILL.quick) / 60;

/** The battle's clock: a record's minute from its time and (optional) date. */
export function battleClock(b: TacticalBattle): (time: string, date?: string) => number {
  const day0 = isoToJdn(b.date.start);
  return (time, date) => (date ? isoToJdn(date) - day0 : 0) * 1440 + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

/** Whether a place of the field is there at this minute of its clock (schema 2.9 `gone`: a bridge taken up). */
export const standsAt = (b: TacticalBattle, f: FieldFeature, minutes: number): boolean => !f.gone || minutes < battleClock(b)(f.gone.time, f.gone.date);
/** The card's line about it. The hour is the editors' reading of the source (`gone.timeLabel` says how), so it is told as an
 *  approximate one. */
export const goneLine = (b: TacticalBattle, f: FieldFeature, minutes: number): string =>
  !f.gone ? '' : standsAt(b, f, minutes) ? `Стоит примерно до ${f.gone.time}` : `Примерно с ${f.gone.time} — ${f.gone.what}`;

/** What a unit is doing on its way between two records: standing before an attack, forming its columns, marching by the road,
 *  forming the attack column, the quick step, the run, deploying where it arrives, standing after; `even`: the records leave no
 *  time for the drill, it goes at their pace. A horse's gait is in `gait`. */
export type Stage = 'wait' | 'form' | 'route' | 'regroup' | 'approach' | 'run' | 'deploy' | 'halt' | 'even';
export type HorseGait = 'walk' | 'trot' | 'gallop' | 'charge';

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
  /** the drill's stage, seconds into it and its length (Infinity after the last record) */
  stage: Stage;
  stageAt: number; stageLength: number;
  /** the leg it is on: where from and where to (the next record, also when it waits to set off), the minutes of its two
   *  records, its length in metres and the metres covered so far */
  from: { lat: number; lng: number }; to: { lat: number; lng: number } | null;
  legFrom: number; legTo: number; legLength: number; walked: number;
  /** the state of the record it is going to (the attack it waits for, the withdrawal), when there is one */
  toState: BattleUnit['positions'][number]['state'] | null;
}

interface Leg { stage: Stage; t: number; len: number; v: number; gait?: HorseGait }
/** The stages of a stretch of `D` metres in `T` seconds, in order from its first record (their times sum to `T`). */
export function legPlan(D: number, T: number, attack: boolean, horse: boolean): Leg[] {
  if (D < 1 || T <= 0) return [{ stage: 'halt', t: Math.max(0, T), len: 0, v: 0 }];
  const fit = (legs: Leg[], lead: Stage | null): Leg[] | null => {
    const need = legs.reduce((n, l) => n + l.t, 0);
    if (need > T + 1e-9) return null;
    return lead === 'wait' ? [{ stage: 'wait', t: T - need, len: 0, v: 0 }, ...legs] : [...legs, { stage: 'halt', t: T - need, len: 0, v: 0 }];
  };
  const go = (stage: Stage, len: number, v: number, gait?: HorseGait): Leg => ({ stage, t: len / v, len, v, ...(gait ? { gait } : {}) });
  const pause = (stage: Stage): Leg => ({ stage, t: DRILL.form, len: 0, v: 0 });
  let plans: Leg[][];
  if (horse) {
    if (attack) {
      /* from the far end: the walk up to 600 m out, then the trot, the gallop, the charge — whatever of them fits in D */
      const legs: Leg[] = [];
      const marks: [number, number, HorseGait][] = [[DRILL.trotFrom, DRILL.trot, 'trot'], [DRILL.gallopFrom, DRILL.gallop, 'gallop'], [DRILL.chargeFrom, DRILL.charge, 'charge']];
      if (D > DRILL.trotFrom) legs.push(go('route', D - DRILL.trotFrom, DRILL.walk, 'walk'));
      marks.forEach(([from, v, gait], k) => {
        const to = marks[k + 1]?.[0] ?? 0, len = Math.max(0, Math.min(D, from) - to);
        if (len > 0) legs.push(go(gait === 'charge' ? 'run' : 'approach', len, v, gait));
      });
      plans = [legs];
      const p = fit(legs, 'wait');
      if (p) return p;
    } else {
      const p = fit([go('route', D, DRILL.walk, 'walk')], null);
      if (p) return p;
    }
  } else if (attack) {
    const run = Math.min(D, DRILL.runLast), far = D - run;
    /* a stretch of road shorter than 100 m is not worth forming the columns of route for: the quick step covers it */
    let route = Math.max(0, far - (DRILL.formAt - DRILL.runLast));
    if (route < 100) route = 0;
    const near = far - route;
    const moves: Leg[] = [...(route > 0 ? [go('route', route, ROUTE_SPEED)] : []), ...(near > 0 ? [go('approach', near, QUICK_SPEED)] : []), go('run', run, DRILL.run)];
    /* with time: the columns of route formed, the march, a halt to form the attack column; else the march alone */
    plans = [
      route > 0 ? [pause('form'), moves[0]!, pause('regroup'), ...moves.slice(1)] : [pause('form'), ...moves],
      moves,
    ];
    for (const legs of plans) { const p = fit(legs, 'wait'); if (p) return p; }
  } else {
    plans = [[pause('form'), go('route', D, ROUTE_SPEED), pause('deploy')], [go('route', D, ROUTE_SPEED)]];
    for (const legs of plans) { const p = fit(legs, null); if (p) return p; }
  }
  /* the records ask for more than the drill: the even pace they ask */
  const v = D / T;
  return [{ stage: 'even', t: T, len: D, v, ...(horse ? { gait: v >= DRILL.gallop ? 'gallop' : v >= DRILL.trot ? 'trot' : 'walk' } as const : {}) }];
}

/** Where along a stretch of `D` metres a unit is after `tau` of its `T` seconds (0..1), its speed (m/s), its pace and its stage. */
export function paceAlong(D: number, T: number, tau: number, attack: boolean, horse: boolean): { f: number; speed: number; pace: UnitAt['pace']; gait?: HorseGait; stage: Stage; stageAt: number; stageLength: number } {
  const plan = legPlan(D, T, attack, horse);
  let t = Math.max(0, tau), done = 0;
  for (let k = 0; k < plan.length; k++) {
    const l = plan[k]!;
    if (t < l.t || k === plan.length - 1) {
      const at = Math.min(t, l.t), f = D >= 1 ? Math.min(1, (done + at * l.v) / D) : tau >= T ? 1 : 0;
      const moving = l.v > 0 && at < l.t && tau >= 0;
      const fast = l.stage === 'run' || (l.stage === 'even' && l.v > (horse ? DRILL.walk : ROUTE_SPEED) * 1.6) || (horse && l.v >= DRILL.gallop);
      return {
        f: tau >= T ? (D >= 1 ? 1 : f) : f, speed: moving ? l.v : 0, pace: moving ? (fast ? 'run' : 'march') : 'stand',
        ...(moving && l.gait ? { gait: l.gait } : {}), stage: tau >= T && l.stage !== 'halt' ? 'halt' : l.stage, stageAt: at, stageLength: l.t,
      };
    }
    t -= l.t; done += l.len;
  }
  return { f: 1, speed: 0, pace: 'stand', stage: 'halt', stageAt: 0, stageLength: 0 };
}

const M_LAT = 110_540, M_LNG = 111_320;
/** The length of a leg between two records, m: the one measure the plan and the ground both use for the drill's timing. */
export const metres = (a: { lat: number; lng: number }, b: { lat: number; lng: number }): number =>
  Math.hypot((b.lng - a.lng) * M_LNG * Math.cos((a.lat * Math.PI) / 180), (b.lat - a.lat) * M_LAT);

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
    const horse = u.arm === 'cavalry' || u.arm === 'cossacks';
    let f = 0, speed = 0, pace: UnitAt['pace'] = 'stand', gait: HorseGait | undefined, D = 0;
    let stage: Stage = 'halt', stageAt = (minutes - a.m) * 60, stageLength = Infinity;
    if (nb) {
      D = metres(a.q.coord, nb.q.coord);
      const p = paceAlong(D, Math.max(1, nb.m - a.m) * 60, (minutes - a.m) * 60, nb.q.state === 'attacking', horse);
      f = p.f; speed = p.speed; pace = p.pace; gait = p.gait; stage = p.stage; stageAt = p.stageAt; stageLength = p.stageLength;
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
      stage, stageAt, stageLength,
      from: { lat: a.q.coord.lat, lng: a.q.coord.lng }, to: nb ? { lat: nb.q.coord.lat, lng: nb.q.coord.lng } : null,
      legFrom: a.m, legTo: nb ? nb.m : Infinity, legLength: D, walked: D * f, toState: nb ? nb.q.state : null,
    });
  }
  return out;
}
