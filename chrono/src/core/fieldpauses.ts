/* core/fieldpauses.ts — the questions asked on a battlefield: «найди на поле» and «чьими глазами».

   Like the film's questions (core/pauses.ts), each is made from records the cartridge already holds and is a question of the
   schema as it is; the dice are seeded by the cartridge's id and the battle's. Two kinds:

     on-the-field  «найди на поле»   a feature of the field with its own point (a redoubt, a village, a bridge): the viewer shows
                                     it on the plan or on the ground at 1:1; the answer gives the record of how the point was placed;
     whose-eyes    «чьими глазами»   a headquarters of the battle's clock and the field's features: which of them the measured
                                     relief hides from that post. The verdict is the line of sight over the relief
                                     (field3d/sight.ts), handed in as `see` — so it exists only where the ground is measured. Woods
                                     are not counted here (the question says so): a hidden place is hidden by the land alone.

   Nothing is invented: a wrong choice shows the same reading of the relief and the post's own record. */
import type { BattleHq, FieldFeature, GlobeQuizChallenge, QuizOption, TacticalBattle } from '../types/chronoglobe';
import type { EraIndex } from './era';
import { fnv } from './links';
import { type Pause, QUIZ_NAME } from './pauses';

/** A line of sight between two places of the field, eye and target heights above the ground in metres. */
export type See = (eye: { lat: number; lng: number; above: number }, target: { lat: number; lng: number; above: number }) => { visible: boolean; blocker: 'relief' | 'wood' | null; where: string; hiddenAt: string } | null;

function dice(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffle<T>(list: T[], rnd: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}
const NAMED: FieldFeature['kind'][] = ['redoubt', 'fleche', 'battery', 'village', 'town', 'bridge', 'height'];
const named = (b: TacticalBattle): FieldFeature[] => b.features.filter((f) => f.point && NAMED.includes(f.kind) && f.provenance.certainty !== 'U' && !f.gone && !(f.kind === 'bridge' && f.what));   // what stands only till an hour is no place to look for at any hour, and a ford (L-123) leaves nothing on the ground to find
const firstSentence = (s: string, max = 200): string => { const m = /^.*?(?:(?:\p{Ll}{3}|[\d»)])\.|[!?…])(?=\s+[\p{Lu}«]|\s*$)/u.exec(s); const t = (m ? m[0] : s).trim(); return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t; };

/** «Найди на поле»: up to `max` features of a battle, in an order the seed decides. */
export function fieldPausesOf(ix: EraIndex, battleId: string, max = 6): Pause[] {
  const b = ix.battles.get(battleId);
  if (!b) return [];
  const rnd = dice(fnv(`${ix.pkg.eraId}:${b.id}:on-the-field`));
  const mechanic = ix.pkg.quizLabels?.['geo-sniper'] ?? QUIZ_NAME['geo-sniper'];
  return shuffle(named(b), rnd).slice(0, max).map((f, i): Pause => {
    const truth = `${f.name}: ${firstSentence(f.placed)}`;
    return {
      id: `field-${b.id}-${f.id}`, kind: 'on-the-field', mechanic, afterBeat: -1, chapterEnd: false, t: -1, field: b.id, order: i,
      about: { kind: 'battle', id: b.id }, answer: { text: truth, provenance: [f.provenance] },
      quiz: {
        id: `field-${b.id}-${f.id}`, type: 'geo-sniper', timeLimitSec: 40, points: 1000, question: `Найдите на поле: ${f.name}`,
        targetCoord: { lat: f.point!.lat, lng: f.point!.lng }, toleranceKm: Math.max(0.3, b.extentKm * 0.05), revealLabel: f.name,
        explanation: truth, curiosityFact: truth, provenance: [f.provenance],
      },
    };
  });
}

/** «Чьими глазами»: one question for each post of the battle's clock from which the relief hides some named places and leaves
    others open. `eyeAbove`: how high the eyes of that post are (the lesson's perspective, or a man on foot). */
export function eyesPausesOf(ix: EraIndex, battleId: string, see: See, eyeAbove: (h: BattleHq) => number = () => 1.7): Pause[] {
  const b = ix.battles.get(battleId);
  if (!b) return [];
  const mechanic = ix.pkg.quizLabels?.['blitz-duel'] ?? QUIZ_NAME['blitz-duel'];
  const out: Pause[] = [], asked = new Set<string>();
  b.hq.forEach((h, i) => {
    if (asked.has(h.who) || h.provenance.certainty === 'U') return;
    const rnd = dice(fnv(`${ix.pkg.eraId}:${b.id}:whose-eyes:${i}`));
    const eye = { lat: h.coord.lat, lng: h.coord.lng, above: eyeAbove(h) };
    const read = named(b).map((f) => ({ f, s: see(eye, { lat: f.point!.lat, lng: f.point!.lng, above: 3 }) })).filter((x) => x.s !== null) as { f: FieldFeature; s: NonNullable<ReturnType<See>> }[];
    /* a place a few steps from the post is no question */
    const far = read.filter((x) => !/^\d+ м/.test(x.s.where) || Number(/^(\d+)/.exec(x.s.where)![1]) > 300);
    const hidden = shuffle(far.filter((x) => !x.s.visible && x.s.blocker === 'relief'), rnd), open = shuffle(far.filter((x) => x.s.visible), rnd);
    let right: typeof far[number], wrong: typeof far, question: string, truth: string;
    /* the post in a breath: who, and the place up to its first colon or bracket; the whole record is in the answer's source */
    const post = `${h.who} — ${h.place.split(/[:(]/)[0]!.trim()}`;
    if (hidden.length >= 1 && open.length >= 2) {
      right = hidden[0]!; wrong = open.slice(0, 3);
      question = `Чьими глазами: ${post}. Что отсюда закрывает рельеф?`;
      truth = `${right.f.name} (${right.s.where}) закрыт складкой земли в ${right.s.hiddenAt} от поста. Над остальными линия взгляда идёт поверх рельефа: ${wrong.map((x) => `${x.f.name} — ${x.s.where}`).join('; ')}. Леса не учтены.`;
    } else if (open.length >= 1 && hidden.length >= 2) {
      right = open[0]!; wrong = hidden.slice(0, 3);
      question = `Чьими глазами: ${post}. Что отсюда открыто поверх рельефа?`;
      truth = `${right.f.name} (${right.s.where}): линия взгляда идёт поверх рельефа. Остальное закрыто складками земли: ${wrong.map((x) => `${x.f.name} — ${x.s.where}`).join('; ')}. Леса не учтены.`;
    } else return;
    asked.add(h.who);
    const id = `eyes-${b.id}-${i}`;
    const options: QuizOption[] = shuffle([{ text: right.f.name, isCorrect: true }, ...wrong.map((x) => ({ text: x.f.name, isCorrect: false }))], rnd)
      .map((o, k) => ({ id: `${id}-${k + 1}`, text: o.text, isCorrect: o.isCorrect, ...(o.isCorrect ? {} : { consequenceCaption: truth }) }));
    const provenance = [h.provenance, right.f.provenance];
    const quiz: GlobeQuizChallenge = { id, type: 'blitz-duel', timeLimitSec: 30, points: 1000, question, options, explanation: truth, curiosityFact: h.placed, provenance };
    out.push({ id, kind: 'whose-eyes', mechanic, afterBeat: -1, chapterEnd: false, t: -1, field: b.id, order: out.length, about: h.personId ? { kind: 'person', id: h.personId } : { kind: 'battle', id: b.id }, answer: { text: truth, provenance }, quiz });
  });
  return out;
}
