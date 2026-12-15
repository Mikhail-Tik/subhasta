/* core/tactics.ts — «Тактика сверху»: what a battle's records say of its tactics, read off the records and nothing else.

   - A move: an arrow for every pair of a unit's records where the later one is an attack or a withdrawal (the record's own
     state), from the earlier place to the later, timed by the later record. An attack recorded at one place only is a mark at
     that place: where the unit came from, the records do not say. No arrow without a record.
   - The lines of deployment: each side's places when the fighting begins and where its last records leave it, joined along
     the front. Every point of a line is a record.
   - Formations and techniques are named only where the words of a source name them: the quotation in a record's citation, or
     the text of the phase that names the unit's commander — and each keeps that source.
   - The sides' plans and the outcome are phases of the cartridge titled «Замысел …» and «Итог …», with their sources.
   A function of the battle alone: it keeps no state, and the same battle gives the same picture. */
import { battleClock } from './battle';
import type { EraIndex } from './era';
import type { BattlePhase, BattleUnit, Provenance, StrengthFigure, TacticalBattle } from '../types/chronoglobe';

export type TermId = 'column' | 'line' | 'square' | 'skirmish' | 'grand-battery' | 'mass-charge' | 'turning' | 'flank' | 'bayonet';
/** A formation or a technique, as a source names it. */
export interface Term { id: TermId; label: string; kind: 'formation' | 'technique'; words: string; source: Provenance; via: 'record' | 'phase' }
type Record_ = BattleUnit['positions'][number];
export interface Move {
  id: string;
  unit: BattleUnit;
  kind: 'attack' | 'withdrawal';
  /** null: an attack recorded at one place only */
  from: { lat: number; lng: number } | null;
  to: { lat: number; lng: number };
  /** minutes on the battle's clock: when it sets off (the earlier record) and when the later record puts it there */
  start: number; end: number;
  record: Record_;
  /** its number on the plan, in the order of the hours */
  order: number;
  /** the phase it belongs to (an index into `phases`), or -1 */
  phase: number;
  terms: Term[];
}
export interface Stand { unit: BattleUnit; at: { lat: number; lng: number }; minute: number; terms: Term[] }
export interface LinePoint { lat: number; lng: number; unit: BattleUnit; minute: number }
export interface DeployLine { side: string; when: 'start' | 'end'; runs: LinePoint[][] }
export interface SideStory {
  side: string; label: string;
  /** who led it here: the headquarters' records of this side, else the commanders of its largest units */
  chiefs: string[];
  plans: BattlePhase[];
  moves: Move[];
  terms: Term[];
  strengths: (StrengthFigure & { side: string })[];
  losses: (StrengthFigure & { side: string })[];
}
export interface TacticPhase { phase: BattlePhase; minute: number; moves: Move[] }
export interface Tactics {
  battle: TacticalBattle;
  moves: Move[];
  stands: Stand[];
  lines: DeployLine[];
  sides: SideStory[];
  /** the phases of the fighting, in the order of their hours (plans and outcome taken out) */
  phases: TacticPhase[];
  outcome: BattlePhase[];
  /** the first and the last minute anything is recorded at */
  span: [number, number];
}

const PLAN = /^Замысел(?![а-яё])/i, OUTCOME = /^Итог(?![а-яё])/i;
export const isPlanPhase = (p: BattlePhase): boolean => PLAN.test(p.title);
export const isOutcomePhase = (p: BattlePhase): boolean => OUTCOME.test(p.title);

const L = 'А-Яа-яЁё';
const TERMS: { id: TermId; label: string; kind: Term['kind']; re: RegExp }[] = [
  { id: 'column', label: 'колонны', kind: 'formation', re: new RegExp(`(?<![${L}])колонн|colonnes?`, 'i') },
  { id: 'line', label: 'линия', kind: 'formation', re: /разв[её]рнут[а-яёъ]* (?:фронт|лини|стро)|в (?:одну|две|три|дв[ѣе]) лини|в линию|линиею|en ligne|en bataille/i },
  { id: 'square', label: 'каре', kind: 'formation', re: new RegExp(`(?<![${L}])каре(?![${L}])|carr[ée]s?(?![a-zé])`, 'i') },
  { id: 'skirmish', label: 'рассыпной строй', kind: 'formation', re: new RegExp(`рассыпн|раз?сыпа[а-яё]* въ? стр[еѣ]лк|застр[еѣ]льщи|цеп[ьи]ю? стрелк|(?<![${L}])стрелк(?:и|ов|ами)(?![${L}])|tirailleur`, 'i') },
  { id: 'grand-battery', label: 'большая батарея', kind: 'technique', re: /больш[а-яё]+ батаре|grande batterie|батаре[а-яё]+ (?:из|в) \d+ оруд/i },
  { id: 'mass-charge', label: 'атака конницы массой', kind: 'technique', re: /масс(?:ой|ою|ами|ы) (?:конниц|кавалер)|(?:конниц|кавалер)[а-яё]* масс|en masse/i },
  { id: 'turning', label: 'обход', kind: 'technique', re: new RegExp(`(?<![${L}])обход|(?<![${L}])обойти|(?<![${L}])обош[её]л`, 'i') },
  { id: 'flank', label: 'удар во фланг', kind: 'technique', re: new RegExp(`во фланг|в тыл(?![${L}])`, 'i') },
  { id: 'bayonet', label: 'штыковой удар', kind: 'technique', re: new RegExp(`(?<![${L}])штык`, 'i') },
];

/** The words a citation quotes: what stands between «…» (or “…”, "…"). */
export function quoted(detail: string): string[] {
  const out: string[] = [];
  for (const m of detail.matchAll(/«([^»]+)»|“([^”]+)”|"([^"]+)"/g)) out.push((m[1] ?? m[2] ?? m[3])!);
  return out;
}
const around = (s: string, i: number, n: number): string => {
  const a = Math.max(0, i - 44), b = Math.min(s.length, i + n + 44);
  return `${a > 0 ? '…' : ''}${s.slice(a, b).trim()}${b < s.length ? '…' : ''}`;
};
function termsIn(text: string, source: Provenance, via: Term['via']): Term[] {
  const out: Term[] = [];
  for (const t of TERMS) {
    const m = t.re.exec(text);
    if (m) out.push({ id: t.id, label: t.label, kind: t.kind, words: around(text, m.index, m[0].length), source, via });
  }
  return out;
}
const termsOfRecord = (q: Record_): Term[] => quoted(q.provenance.citationDetail).flatMap((w) => termsIn(w, q.provenance, 'record'));

/** A surname in any of its cases: «Кутузов» finds «Кутузова», «Ней» finds «Нея», «Раевский» finds «Раевского». */
export function nameRe(word: string): RegExp | null {
  const w = word.replace(new RegExp(`[^${L}-]`, 'g'), '').split('-')[0] ?? '';
  if (w.length < 3) return null;
  if (w.length <= 4) return new RegExp(`(?<![${L}])${w.replace(/й$/, '(?:й|я|ю|е|ем)')}(?:а|у|ом|е)?(?![${L}])`);
  const stem = w.replace(/(?:ий|ый|ой)$/, '').replace(/[аеёиоуыэюяйь]+$/, '');
  return new RegExp(`(?<![${L}])${stem.length >= 4 ? stem : w}[а-яё]{0,3}(?![${L}])`);
}
/** The surnames a unit's record carries: its commanders' last words. */
function surnames(u: BattleUnit): string[] {
  const out: string[] = [];
  for (const part of (u.commander ?? '').split(/[;,—]|\sс\s/)) {
    const w = part.trim().split(/\s+/).filter((x) => new RegExp(`^[А-ЯЁ][${L}-]{2,}$`).test(x));
    if (w.length) out.push(w[w.length - 1]!);
  }
  return out;
}

const KM_LAT = 110.57;
const RANK: Record<BattleUnit['level'], number> = { army: 0, corps: 1, division: 2, detachment: 3, brigade: 4, regiment: 5, battery: 6 };

export function readTactics(b: TacticalBattle, ix?: Pick<EraIndex, 'people' | 'pkg'>): Tactics {
  const at = battleClock(b);
  const all = b.phases.map((phase) => ({ phase, minute: at(phase.time, phase.date) })).sort((x, y) => x.minute - y.minute);
  const phases: TacticPhase[] = all.filter((x) => !isPlanPhase(x.phase) && !isOutcomePhase(x.phase)).map((x) => ({ ...x, moves: [] }));
  const names = b.units.map((u) => ({ u, re: surnames(u).map((n) => nameRe(n)).filter((r): r is RegExp => !!r) }));
  const namesUnit = (u: BattleUnit, text: string): boolean => names.find((n) => n.u === u)!.re.some((r) => r.test(text));

  /* the moves */
  const moves: Move[] = [], stands: Stand[] = [];
  for (const u of b.units) {
    const pos = u.positions.map((q) => ({ q, m: at(q.time, q.date) })).sort((x, y) => x.m - y.m);
    pos.forEach((p, k) => {
      const prev = pos[k - 1], q = p.q, own = termsOfRecord(q);
      const far = prev ? Math.hypot((q.coord.lat - prev.q.coord.lat) * KM_LAT, (q.coord.lng - prev.q.coord.lng) * KM_LAT * Math.cos((q.coord.lat * Math.PI) / 180)) : 0;
      if (q.state === 'attacking' || (q.state === 'withdrawing' && prev && far > 0.05)) {
        moves.push({ id: `${u.id}#${k}`, unit: u, kind: q.state === 'attacking' ? 'attack' : 'withdrawal', from: prev && far > 0.05 ? prev.q.coord : null, to: q.coord,
          start: prev && far > 0.05 ? prev.m : p.m, end: p.m, record: q, order: 0, phase: -1, terms: own });
      } else if (own.length) stands.push({ unit: u, at: q.coord, minute: p.m, terms: own });
    });
  }
  moves.sort((x, y) => x.end - y.end || x.start - y.start || RANK[x.unit.level] - RANK[y.unit.level] || (x.unit.id < y.unit.id ? -1 : 1));
  moves.forEach((mv, i) => {
    mv.order = i + 1;
    /* its phase: one that names the unit's commander while it moves; else the last phase begun by the time it arrives */
    let best = -1;
    phases.forEach((p, k) => { if (p.minute >= mv.start - 15 && p.minute <= mv.end + 45 && namesUnit(mv.unit, `${p.phase.title} ${p.phase.text}`) && (best < 0 || Math.abs(p.minute - mv.end) < Math.abs(phases[best]!.minute - mv.end))) best = k; });
    const named = best >= 0;
    if (!named) phases.forEach((p, k) => { if (p.minute <= mv.end + 5) best = k; });
    if (best < 0 && phases.length) best = 0;
    mv.phase = best;
    if (best >= 0) {
      phases[best]!.moves.push(mv);
      if (named) {
        const p = phases[best]!.phase;
        for (const t of termsIn(`${p.title}. ${p.text}`, p.provenance, 'phase')) if (!mv.terms.some((o) => o.id === t.id)) mv.terms.push(t);
      }
    }
  });

  /* the sides, in the cartridge's order */
  const present = [...new Set(b.units.map((u) => u.side))];
  const factions = ix?.pkg.factions ?? [];
  const order = present.sort((x, y) => factions.findIndex((f) => f.id === x) - factions.findIndex((f) => f.id === y));
  const sideOfPerson = (id?: string): string | undefined => (id ? ix?.people.get(id)?.side : undefined);
  /** whose plan a title names: a commander of a side (its headquarters, its units, the people of the cartridge), else a word for the side */
  const sideOfTitle = (title: string): string | undefined => {
    for (const q of b.hq) { const s = sideOfPerson(q.personId), r = nameRe(q.who.split(/\s+/).pop() ?? ''); if (s && r?.test(title)) return s; }
    for (const n of names) if (n.re.some((r) => r.test(title))) return n.u.side;
    for (const p of ix?.people.values() ?? []) { const r = nameRe(p.short.split(/\s+/).filter((w) => !/\.$/.test(w)).pop() ?? ''); if (r?.test(title) && present.includes(p.side)) return p.side; }
    const role = /русск|российск/i.test(title) ? 'home' : /француз|неприятел|Великой армии/i.test(title) ? 'enemy' : '';
    return factions.find((f) => f.role === role && present.includes(f.id))?.id;
  };
  const plans = all.filter((x) => isPlanPhase(x.phase)).map((x) => ({ phase: x.phase, side: sideOfTitle(x.phase.title) }));
  const sides: SideStory[] = order.map((side) => {
    const mine = moves.filter((m) => m.unit.side === side);
    const terms: Term[] = [];
    for (const t of [...mine.flatMap((m) => m.terms), ...stands.filter((s) => s.unit.side === side).flatMap((s) => s.terms)]) if (!terms.some((o) => o.id === t.id)) terms.push(t);
    const hq = [...new Set(b.hq.filter((q) => sideOfPerson(q.personId) === side).map((q) => q.who))];
    const top = Math.min(...b.units.filter((u) => u.side === side).map((u) => RANK[u.level]));
    const chiefs = hq.length ? hq : [...new Set(b.units.filter((u) => u.side === side && RANK[u.level] === top && u.commander).map((u) => u.commander!))].slice(0, 3);
    return { side, label: factions.find((f) => f.id === side)?.label ?? side, chiefs, plans: plans.filter((p) => p.side === side).map((p) => p.phase), moves: mine, terms,
      strengths: b.strengths.filter((s) => s.side === side), losses: b.losses.filter((s) => s.side === side) };
  });

  /* the lines of deployment */
  const recs = b.units.map((u) => ({ u, pos: u.positions.map((q) => ({ q, m: at(q.time, q.date) })).sort((x, y) => x.m - y.m) })).filter((x) => x.pos.length);
  const minutes = recs.flatMap((x) => x.pos.map((p) => p.m));
  const span: [number, number] = minutes.length ? [Math.min(...minutes), Math.max(...minutes)] : [0, 0];
  const t0 = moves.length ? Math.min(...moves.map((m) => m.end)) : span[0];
  const centre = (side: string): [number, number] | null => {
    const pts = recs.filter((x) => x.u.side === side).map((x) => x.pos[0]!.q.coord);
    return pts.length ? [pts.reduce((s, p) => s + p.lat, 0) / pts.length, pts.reduce((s, p) => s + p.lng, 0) / pts.length] : null;
  };
  const lines: DeployLine[] = [];
  for (const side of order) {
    const own = centre(side), foe = order.filter((s) => s !== side).map(centre).find((c) => !!c);
    if (!own || !foe) continue;
    const k = Math.cos((own[0] * Math.PI) / 180);
    const dx = (foe[1] - own[1]) * k, dy = foe[0] - own[0], n = Math.hypot(dx, dy) || 1;
    const along = (p: LinePoint): number => ((p.lng - own[1]) * k * -dy + (p.lat - own[0]) * dx) / n * KM_LAT;   // kilometres along the front
    const join = (pts: LinePoint[], when: DeployLine['when']): void => {
      pts.sort((x, y) => along(x) - along(y));
      const runs: LinePoint[][] = [];
      for (const p of pts) {
        const run = runs[runs.length - 1], last = run?.[run.length - 1];
        if (run && last && along(p) - along(last) <= 3) run.push(p); else runs.push([p]);
      }
      const ok = runs.filter((r) => r.length >= 2);
      if (ok.length) lines.push({ side, when, runs: ok });
    };
    const mine = recs.filter((x) => x.u.side === side);
    join(mine.filter((x) => x.pos[0]!.m <= t0 + 60).map((x) => ({ ...x.pos[0]!.q.coord, unit: x.u, minute: x.pos[0]!.m })), 'start');
    /* the end: the last record of each unit that is recorded after the first hour of the fighting and has moved or stood on */
    join(mine.filter((x) => x.pos.length > 1 && x.pos[x.pos.length - 1]!.m > t0 + 60).map((x) => { const l = x.pos[x.pos.length - 1]!; return { ...l.q.coord, unit: x.u, minute: l.m }; }), 'end');
  }
  return { battle: b, moves, stands, lines, sides, phases, outcome: all.filter((x) => isOutcomePhase(x.phase)).map((x) => x.phase), span };
}

/** The phase the clock stands in: the last one begun by this minute (an index into `phases`), or -1 before the first. */
export function phaseAt(t: Tactics, minutes: number): number {
  let k = -1;
  t.phases.forEach((p, i) => { if (p.minute <= minutes) k = i; });
  return k;
}
