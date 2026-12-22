/* core/pauses.ts — the questions between the scenes, made from the cartridge's own records.

   Four kinds, each read from records that already carry a source — nothing is written for the game:

     who-where     «кто где был в этот день»    a stop of a person's route that covers the scene's day (blitz-duel);
     whose-words   «чьи это слова»               an excerpt of the grid with its edition and page, and who wrote it (archive-detective);
     on-the-map    «покажи на карте»             the place of a chronicle event already passed (geo-sniper);
     which-first   «что произошло раньше»        two dated events of the chronicle already passed (blitz-duel);
     commander     «ваше решение»                the chapter's own question (the cartridge's `chapters[].quizzes`, «Ставка главнокомандующего»
                                                 in 1812): a decision its scenes record, the right answer what was decided. The chapter's
                                                 questions take its last gaps in their order, the last at the chapter's end.

   A question is a `GlobeQuizChallenge` of the schema as it is: the game needs no new field. The generator is a function of the
   cartridge alone — its dice are seeded by the cartridge's id and the scene's number — so the same film asks the same questions.
   An answer never invents: right or wrong, the card shows what the record says, with its source. A question asks only about what
   the film has already shown (a day or a chapter not after the scene it follows). Nothing here knows of 1812. */
import type { ChronicleEvent, GlobeQuizChallenge, PersonStop, Provenance, QuizOption, QuizType, SynchronyNode } from '../types/chronoglobe';
import { formatDual, formatDualDay, isoToJdn, jdnToIso } from './calendar';
import type { EraIndex } from './era';
import { type EntityRef, PLACE_KM, entityOf, fnv, linksOf } from './links';
import { distanceKm } from './math';

export type PauseKind = 'who-where' | 'whose-words' | 'on-the-map' | 'which-first' | 'which-stop' | 'on-the-field' | 'whose-eyes' | 'commander';
export const PAUSE_NAME: Record<PauseKind, string> = {
  'who-where': 'Кто где был', 'whose-words': 'Чьи это слова', 'on-the-map': 'Покажи на карте', 'which-first': 'Что было раньше',
  'which-stop': 'Что было раньше', 'on-the-field': 'Найди на поле', 'whose-eyes': 'Чьими глазами', commander: 'Ваше решение',
};
/** The mechanics' names on the screen when the cartridge gives none (the schema's defaults). */
export const QUIZ_NAME: Record<QuizType, string> = {
  'geo-sniper': 'Гео-снайпер', 'commander-choice': 'Точка поворота', 'archive-detective': 'Детектив архивов', 'blitz-duel': 'Блиц-дуэль', 'artwork-detail': 'Деталь полотна',
};

export interface Pause {
  id: string;
  kind: PauseKind;
  /** The mechanic's name on the screen: the cartridge's `quizLabels`, or the default. */
  mechanic: string;
  /** The scene it follows (an index into the film's scenes) and whether the next scene opens another chapter. */
  afterBeat: number;
  chapterEnd: boolean;
  /** Where on the timeline it comes up: the moment the film leaves the scene. */
  t: number;
  quiz: GlobeQuizChallenge;
  /** A question of a battlefield (core/fieldpauses.ts): the battle, and its place in that field's own order. */
  field?: string; order?: number;
  /** A verbatim excerpt the question shows (whose-words). */
  quote?: string;
  /** What really happened, as the record says it, and the record's sources: shown after any answer. */
  answer: { text: string; provenance: Provenance[] };
  /** Where «Связи» can take the reader from the answer. */
  about: EntityRef;
}

/** Mulberry32: a small generator with a seed, so that the dice are a function of the cartridge. */
function dice(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = <T>(list: T[], rnd: () => number): T => list[Math.floor(rnd() * list.length)]!;
function shuffle<T>(list: T[], rnd: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}
const flat = (s: string): string => s.replace(/[  ]/g, ' ').trim();
/** A speaker as the grid writes him, without the post after the comma or the note in brackets. */
const speakerName = (s: string): string => flat(s).replace(/\s*[,(].*$/, '');
/** A person's name as a page prints it: initials and a family name, or a name and a numeral («Александр I»). */
const PERSONAL = /^(?:\p{Lu}\.\s?(?:-?\p{Lu}\.\s?)?\p{Lu}\p{Ll}+(?:[- ]\p{Lu}\p{Ll}+)*|\p{Lu}\p{Ll}+ [IVX]+)$/u;
const cut = (s: string, max: number): string => { if (s.length <= max) return s; const c = s.slice(0, max); return `${c.slice(0, Math.max(c.lastIndexOf(' '), max - 30)).replace(/[\s,;:—–-]+$/, '')}…`; };
const options = (right: string, wrong: string[], truth: string, rnd: () => number, id: string): QuizOption[] =>
  shuffle([{ text: right, isCorrect: true }, ...wrong.map((text) => ({ text, isCorrect: false }))], rnd)
    .map((o, i) => ({ id: `${id}-${i + 1}`, text: o.text, isCorrect: o.isCorrect, ...(o.isCorrect ? {} : { consequenceCaption: truth }) }));

const cached = new WeakMap<EraIndex, Pause[]>();

/** The questions of a film, one for the gap after each scene but the last, in the film's order. */
export function pausesOf(ix: EraIndex): Pause[] {
  const hit = cached.get(ix);
  if (hit) return hit;
  const pkg = ix.pkg, out: Pause[] = [];
  const mechanic = (type: QuizType): string => pkg.quizLabels?.[type] ?? QUIZ_NAME[type];
  const used = new Set<string>();
  const KINDS: PauseKind[] = ['who-where', 'whose-words', 'on-the-map', 'which-first', 'which-stop'];
  const stops = [...ix.people.values()].flatMap((p) => (p.stops ?? []).map((s) => ({ p, s })));
  const placeNames = [...new Map(stops.map((x) => [flat(x.s.place.name), x.s.place])).values()];
  const speakers = [...new Set(pkg.synchrony.map((n) => (n.excerpt?.speaker ? speakerName(n.excerpt.speaker) : '')).filter((s) => PERSONAL.test(s)))];
  const dated = (e: ChronicleEvent): boolean => e.date.precision === 'day' || e.date.precision === 'hour';
  const dateOf = (e: { date: { start: string; end?: string } }): string => formatDual(e.date.start, e.date.end, ' г.', ix.dual);
  /* the chapters' own questions take each chapter's last gaps, in their order: the last after the chapter's last scene (the film's
     last chapter has no gap after its last scene, so there its last question comes one scene earlier) */
  const own = new Map<number, { quiz: GlobeQuizChallenge; chapter: string }>();
  ix.chapters.forEach((c, ci) => {
    const gaps = ix.beats.filter((b) => b.chapterIndex === ci && b.index < ix.beats.length - 1).map((b) => b.index);
    const take = (c.quizzes ?? []).slice(-gaps.length || undefined).slice(0, gaps.length);
    take.forEach((quiz, j) => own.set(gaps[gaps.length - take.length + j]!, { quiz, chapter: c.id }));
  });

  for (let i = 0; i < ix.beats.length - 1; i++) {
    const beat = ix.beats[i]!, next = ix.beats[i + 1]!;
    const day = Math.floor(beat.day), iso = jdnToIso(day), id = `pause-${beat.chapter.id}-${beat.beatInChapter + 1}`;
    const base = { id, timeLimitSec: 20, points: 1000 };
    const mine = own.get(i);
    if (mine) {
      /* the question as the chapter writes it, under the pause's own ids: the answer is what was decided, and every wrong choice
         shows the same — the real course, never another history */
      const q = mine.quiz, quiz = { ...q, id, ...('options' in q ? { options: q.options.map((o, k) => ({ ...o, id: `${id}-${k + 1}` })) } : {}) } as GlobeQuizChallenge;
      out.push({
        id, kind: 'commander', mechanic: mechanic(q.type), afterBeat: i, chapterEnd: next.chapterIndex !== beat.chapterIndex, t: next.t - (next.t - beat.t) * beat.travel,
        quiz, answer: { text: q.explanation, provenance: q.provenance }, about: { kind: 'chapter', id: mine.chapter },
      });
      continue;
    }

    const make: Partial<Record<PauseKind, (rnd: () => number) => Omit<Pause, 'id' | 'mechanic' | 'afterBeat' | 'chapterEnd' | 't'> | null>> & Record<'who-where' | 'whose-words' | 'on-the-map' | 'which-first', (rnd: () => number) => Omit<Pause, 'id' | 'mechanic' | 'afterBeat' | 'chapterEnd' | 't'> | null> = {
      'who-where': (rnd) => {
        /* the day lies inside the stop's own dates: not on the road, not in the days a record leaves blank */
        const here = stops.filter(({ p, s }) => !used.has(`p:${p.id}`) && isoToJdn(s.from) <= day && day <= isoToJdn(s.to ?? s.from) && s.provenance.certainty !== 'U');
        if (!here.length) return null;
        const { p, s } = pick(here, rnd);
        const same = (a: PersonStop['place'], b: PersonStop['place']): boolean => flat(a.name) === flat(b.name) || distanceKm(a.coord, b.coord) < Math.max(40, PLACE_KM);
        const wrong = shuffle(placeNames.filter((x) => !same(x, s.place)), rnd).reduce<PersonStop['place'][]>((acc, x) => (acc.length < 3 && !acc.some((y) => same(x, y)) ? [...acc, x] : acc), []);
        if (wrong.length < 2) return null;
        const truth = `${p.short} — ${s.place.name}: ${s.what}.`.replace(/\.\.$/, '.');
        const others = here.filter((x) => x.p.id !== p.id && distanceKm(x.s.place.coord, s.place.coord) <= PLACE_KM).map((x) => x.p.short);
        used.add(`p:${p.id}`);
        return {
          kind: 'who-where', about: { kind: 'person', id: p.id }, answer: { text: truth, provenance: [s.provenance] },
          quiz: {
            ...base, type: 'blitz-duel', question: `${formatDualDay(iso, ' г.', ix.dual)} Где в этот день ${p.short}?`,
            options: options(s.place.name, wrong.map((x) => x.name), truth, rnd, id), explanation: truth,
            curiosityFact: others.length ? `В те же дни здесь: ${others.slice(0, 4).join(', ')}.` : `Запись маршрута: ${formatDual(s.from, s.to, ' г.', ix.dual)}`,
            provenance: [s.provenance],
          },
        };
      },
      'whose-words': (rnd) => {
        const fits = (n: SynchronyNode): boolean => {
          const ex = n.excerpt;
          if (!ex?.speaker || ex.lang !== 'ru' || n.provenance.certainty === 'U' || used.has(`n:${n.id}`)) return false;
          const who = speakerName(ex.speaker), family = who.split(' ').pop() ?? who;
          /* the words must not name their author, and the film must have reached their chapter */
          return PERSONAL.test(who) && !ex.text.includes(family) && ix.chapters.findIndex((c) => c.id === n.chapterId) <= beat.chapterIndex;
        };
        const mine = pkg.synchrony.filter((n) => fits(n) && n.chapterId === beat.chapter.id);
        const pool = mine.length ? mine : pkg.synchrony.filter(fits);
        if (!pool.length) return null;
        const n = pick(pool, rnd), who = speakerName(n.excerpt!.speaker!);
        const wrong = shuffle(speakers.filter((s) => s !== who), rnd).slice(0, 3);
        if (wrong.length < 2) return null;
        const src = ix.provenance(n.provenance);
        const truth = `${who}. ${n.headline}. ${n.context}`;
        used.add(`n:${n.id}`);
        return {
          kind: 'whose-words', about: { kind: 'node', id: n.id }, quote: cut(n.excerpt!.text, 230), answer: { text: truth, provenance: [n.provenance] },
          quiz: {
            ...base, type: 'archive-detective', nodeId: n.id, question: 'Чьи это слова?', options: options(who, wrong, truth, rnd, id), explanation: truth,
            curiosityFact: `${src.title}, ${src.citation_detail}`, provenance: [n.provenance],
          },
        };
      },
      'on-the-map': (rnd) => {
        const past = ix.chronicle.filter((e) => e.place && dated(e) && isoToJdn(e.date.start) <= day && e.provenance.certainty !== 'U' && !used.has(`e:${e.id}`));
        /* the nearest in time first: the film has just been there */
        const recent = past.filter((e) => day - isoToJdn(e.date.start) <= 45);
        const pool = recent.length ? recent : past;
        if (!pool.length) return null;
        const e = pick(pool, rnd), truth = `${e.title} — ${e.place!.name}, ${dateOf(e)} ${cut(e.text, 220)}`;
        used.add(`e:${e.id}`);
        return {
          kind: 'on-the-map', about: { kind: 'event', id: e.id }, answer: { text: truth, provenance: [e.provenance] },
          quiz: {
            ...base, type: 'geo-sniper', timeLimitSec: 30, question: `Покажите на карте: ${e.title}, ${dateOf(e)}`, targetCoord: { lat: e.place!.coord.lat, lng: e.place!.coord.lng },
            toleranceKm: 60, revealLabel: e.place!.name, explanation: truth, curiosityFact: cut(e.text, 220), provenance: [e.provenance],
          },
        };
      },
      'which-first': (rnd) => {
        const past = ix.chronicle.filter((e) => dated(e) && isoToJdn(e.date.end ?? e.date.start) <= day && e.provenance.certainty !== 'U');
        const fresh = past.filter((e) => !used.has(`e:${e.id}`));
        if (fresh.length < 1 || past.length < 2) return null;
        const a = pick(fresh, rnd);
        const others = past.filter((e) => e.id !== a.id && Math.abs(isoToJdn(e.date.start) - isoToJdn(a.date.start)) >= 2 && e.title !== a.title);
        if (!others.length) return null;
        const b = pick(others, rnd);
        const [first, second] = isoToJdn(a.date.start) < isoToJdn(b.date.start) ? [a, b] : [b, a];
        const truth = `Сначала — ${first.title}: ${dateOf(first)} Потом — ${second.title}: ${dateOf(second)}`;
        used.add(`e:${a.id}`); used.add(`e:${b.id}`);
        return {
          kind: 'which-first', about: { kind: 'event', id: first.id }, answer: { text: truth, provenance: [first.provenance, second.provenance] },
          quiz: {
            ...base, type: 'blitz-duel', timeLimitSec: 15, question: 'Что произошло раньше?', options: options(first.title, [second.title], truth, rnd, id), explanation: truth,
            curiosityFact: cut(first.text, 220), provenance: [first.provenance, second.provenance],
          },
        };
      },
    };

    /* «что было раньше» по связям: two dated stops of one person's route, both already passed (the ties `stayed` of core/links.ts) */
    const whichStop = (rnd: () => number): Omit<Pause, 'id' | 'mechanic' | 'afterBeat' | 'chapterEnd' | 't'> | null => {
      const people = [...ix.people.values()].filter((p) => !used.has(`s:${p.id}`));
      const fit = people.map((p) => ({ p, ties: linksOf(ix, { kind: 'person', id: p.id }, { only: ['stayed'] }).flatMap((l) => [l.basis, ...l.more].map((b) => ({ b, to: l.to })))
        .filter((x) => x.b.from !== undefined && (x.b.to ?? x.b.from) <= day && x.b.provenance[0]!.certainty !== 'U') })).filter((x) => x.ties.length >= 2);
      if (!fit.length) return null;
      const { p, ties } = pick(fit, rnd);
      const a = pick(ties, rnd), others = ties.filter((x) => x.to.id !== a.to.id && Math.abs(x.b.from! - a.b.from!) >= 2);
      if (!others.length) return null;
      const b = pick(others, rnd), [first, second] = a.b.from! < b.b.from! ? [a, b] : [b, a];
      const name = (x: typeof a): string => entityOf(ix, x.to)?.title ?? x.to.id;
      const when = (x: typeof a): string => formatDual(jdnToIso(x.b.from!), x.b.to !== undefined && x.b.to !== x.b.from ? jdnToIso(x.b.to) : undefined, ' г.', ix.dual);
      if (name(first) === name(second)) return null;
      const truth = `${p.short}. Сначала — ${name(first)}: ${when(first)} ${first.b.note ?? ''}. Потом — ${name(second)}: ${when(second)} ${second.b.note ?? ''}.`.replace(/\s+\./g, '.').replace(/\.\.+/g, '.');
      used.add(`s:${p.id}`);
      return {
        kind: 'which-stop', about: { kind: 'person', id: p.id }, answer: { text: truth, provenance: [first.b.provenance[0]!, second.b.provenance[0]!] },
        quiz: {
          ...base, type: 'blitz-duel', timeLimitSec: 15, question: `${p.short}: какая остановка в пути была раньше?`, options: options(name(first), [name(second)], truth, rnd, id), explanation: truth,
          curiosityFact: `Записи маршрута: ${first.b.record}, ${second.b.record}`, provenance: [first.b.provenance[0]!, second.b.provenance[0]!],
        },
      };
    };
    make['which-stop'] = whichStop;
    /* the kinds take turns scene by scene; a kind with nothing to ask at this moment gives its turn to the next */
    for (let k = 0; k < KINDS.length; k++) {
      const kind = KINDS[(i + k) % KINDS.length]!;
      const made = make[kind]!(dice(fnv(`${pkg.eraId}:${id}:${kind}`)));
      if (!made) continue;
      out.push({ id, mechanic: mechanic(made.quiz.type), afterBeat: i, chapterEnd: next.chapterIndex !== beat.chapterIndex, t: next.t - (next.t - beat.t) * beat.travel, ...made });
      break;
    }
  }
  cached.set(ix, out);
  return out;
}

/** The question that waits in a stretch of the timeline the film has just played through (from, to], if any. */
export function pauseBetween(list: Pause[], from: number, to: number, only: (p: Pause) => boolean = () => true): Pause | null {
  if (to <= from) return null;
  return list.find((p) => p.t > from && p.t <= to && only(p)) ?? null;
}

/** A team game at one screen: the teams answer in turn; a right answer in time is worth more, a run of right answers more still. */
export interface Score { points: number[]; streak: number[]; turn: number }
export const newScore = (teams: number): Score => ({ points: Array.from({ length: teams }, () => 0), streak: Array.from({ length: teams }, () => 0), turn: 0 });
/** The points of an answer: the base for a right one, up to half as much again for speed, a tenth more for each answer of a run (up to five). */
export function award(score: Score, base: number, right: boolean, secondsLeft: number, limit: number): Score {
  const t = score.turn, points = [...score.points], streak = [...score.streak];
  if (right) {
    const run = Math.min(5, streak[t]!);
    points[t] = points[t]! + Math.round(base * (1 + 0.5 * Math.max(0, Math.min(1, secondsLeft / limit))) * (1 + 0.1 * run));
    streak[t] = streak[t]! + 1;
  } else streak[t] = 0;
  return { points, streak, turn: (t + 1) % points.length };
}
/** A touch on the map against a target: the distance, and whether it is within the question's tolerance. */
export function judgeTouch(q: Extract<GlobeQuizChallenge, { type: 'geo-sniper' }>, at: { lat: number; lng: number }): { km: number; right: boolean } {
  const km = distanceKm(at, { lat: q.targetCoord.lat, lng: q.targetCoord.lng });
  return { km, right: km <= q.toleranceKm };
}
