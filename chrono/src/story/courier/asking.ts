/* story/courier/asking.ts — the courier is asked, and can answer only with what he has seen (board F-45). No test, no boxes
   to tick: a man at a post station asks what any man would ask of an officer riding from the army; the rider answers with
   one of the things he has seen (story/courier/facts.ts) or keeps silent. An answer that is not to the point is asked about
   once more; a second such answer the asker takes his own way — and what he made of it is heard again as a rumour.
   History does not turn on it: the horses are put to and the packet rides on.

   Every word of the askers is OURS — a reconstruction of the kind of place (ASKING_BASIS), never a quotation; their lines state
   no fact of their own. What the rider says stands on the cartridge. */
import { answerTo, type Memory, tell } from './memory';

export interface Question {
  id: string;
  ask: string;
  /** what the rider may say to this very question, each line made of one thing he has seen (`fact`): a line is his to say only
   *  when he has seen it. The lines are ours; none says more than its fact does. */
  replies: readonly { fact: string; say: string }[];
  /** the facts that answer it */
  wants: readonly string[];
  /** how the asker takes each of them */
  takes: Readonly<Record<string, string>>;
  /** asked once more, after an answer beside the point */
  again: string;
  /** after a second such answer: what he makes of it, and how it is heard from him afterwards */
  mis: { heard: string; rumour: string };
  /** to silence */
  silent: string;
}
export interface Asker { id: string; who: string; questions: readonly Question[] }
export const ASKING_BASIS = 'Расспросы — реконструкция: слова людей станции сочинены редакцией по роду места, это не цитаты, и своих фактов они не сообщают. Ответы гонца стоят на источниках пакета.';

export interface Option { fact: string | null; label: string }
export type Turn = { kind: 'ask'; question: Question; again: boolean; line: string; options: Option[] } | { kind: 'done' };

const second = (q: Question): string => `${q.id}2`;
const apt = (q: Question, fact: string | null): boolean => fact === null || q.wants.includes(fact);

/** What the asker says now: his next open question (asked afresh, or once more), with what the rider may answer — the things
 *  he has seen, and silence. */
export function turn(a: Asker, m: Memory): Turn {
  for (const q of a.questions) {
    const first = answerTo(m, a.id, q.id);
    const again = !!first && !apt(q, first.fact);
    if (first && (!again || answerTo(m, a.id, second(q)))) continue;
    /* his possible lines are those of this question whose fact he has seen — and silence */
    const lines = q.replies.filter((r) => m.seen.includes(r.fact)).map((r) => ({ fact: r.fact, label: r.say }));
    return { kind: 'ask', question: q, again, line: again ? q.again : q.ask, options: [...lines, { fact: null, label: 'Промолчать' }] };
  }
  return { kind: 'done' };
}

export interface Reply { memory: Memory; line: string; exact: boolean; mis: boolean }
/** The rider answers the asker's open question. */
export function answer(a: Asker, m: Memory, fact: string | null): Reply | null {
  const t = turn(a, m);
  if (t.kind !== 'ask' || (fact !== null && !t.options.some((o) => o.fact === fact))) return null;
  const q = t.question, memory = tell(m, a.id, t.again ? second(q) : q.id, fact);
  if (fact === null) return { memory, line: q.silent, exact: false, mis: false };
  if (q.wants.includes(fact)) return { memory, line: q.takes[fact] ?? q.silent, exact: true, mis: false };
  return t.again ? { memory, line: q.mis.heard, exact: false, mis: true } : { memory, line: q.again, exact: false, mis: false };
}

/** What is now said about the station that the rider never said: the askers' own readings of his answers. */
export function rumours(askers: readonly Asker[], m: Memory): { from: string; text: string }[] {
  const out: { from: string; text: string }[] = [];
  for (const a of askers) for (const q of a.questions) {
    const first = answerTo(m, a.id, q.id), again = answerTo(m, a.id, second(q));
    if (first && !apt(q, first.fact) && again && !apt(q, again.fact)) out.push({ from: a.id, text: q.mis.rumour });
  }
  return out;
}

/** The people of the post station at Torzhok (the scene's figures carry the same ids). Each asks about his own business: the
 *  stationmaster must enter the packet in his book and wants the news; the traveller wants to know where the army goes — his road
 *  lies that way; the driver has heard a rumour of Bagration. */
export const TORZHOK: readonly Asker[] = [
  { id: 'torzhok-master', who: 'Станционный смотритель', questions: [
    { id: 'who', ask: 'От кого пакет, ваше благородие? Мне в книгу вписать.', wants: ['commander'],
      replies: [
        { fact: 'commander', say: 'От главнокомандующего, князя Кутузова.' },
        { fact: 'first-army', say: 'Из армии. Первой армией командует Барклай-де-Толли.' },
        { fact: 'sealed', say: 'Государю. А что в нём — не знаю: запечатан.' },
      ],
      takes: { commander: 'От главнокомандующего, князя Кутузова… Так и пишу. Курьерские сейчас будут.' },
      again: 'Виноват, ваше благородие: мне бы — от кого пакет. Кто над войском?',
      mis: { heard: 'Не сказываете… Запишу: «от армии». Курьерские сейчас будут.', rumour: 'Смотритель говорит: офицер и сам не знает, кто нынче над войском.' },
      silent: 'Слушаю-с. Запишу: «по казённой надобности».' },
    { id: 'battle', ask: 'А что же там было, под Можайском? Правда ли — большое дело?', wants: ['all-day', 'losses', 'batteries'],
      replies: [
        { fact: 'all-day', say: 'Большое. Сражение было общее и шло до самой ночи.' },
        { fact: 'losses', say: 'Большое. Потеря с обеих сторон велика.' },
        { fact: 'batteries', say: 'Такое, что батареи переходили из рук в руки.' },
        { fact: 'commander', say: 'Командовал сам князь Кутузов.' },
        { fact: 'sealed', say: 'Всё в пакете, а пакет запечатан.' },
      ],
      takes: { 'all-day': 'До самой ночи… Господи помилуй.', losses: 'Велика, говорите… Царство небесное, кому выпало.', batteries: 'Из рук в руки… Стало быть, стояли насмерть.' },
      again: 'Я не про то, ваше благородие. Само дело — было? Каково оно было?',
      mis: { heard: 'Ну, слава Богу. Стало быть, наша взяла.', rumour: 'Смотритель сказывал: под Можайском наша взяла.' },
      silent: 'Понимаю-с. Служба.' },
  ] },
  { id: 'torzhok-traveller', who: 'Проезжий, ждёт лошадей', questions: [
    { id: 'whither', ask: 'Позвольте спросить, господин офицер: куда же теперь армия? Мне самому в ту сторону.', wants: ['retreat'],
      replies: [
        { fact: 'retreat', say: 'Отходит за Можайск.' },
        { fact: 'commander', say: 'Куда поведёт князь Кутузов.' },
        { fact: 'all-day', say: 'Сражались до самой ночи — а куда теперь, не скажу.' },
        { fact: 'fleches', say: 'На левом крыле флеши остались за неприятелем.' },
      ],
      takes: { retreat: 'За Можайск… Отходят, стало быть. А от Можайска до Москвы — рукой подать.' },
      again: 'Нет, вы скажите прямо: вперёд идут или назад?',
      mis: { heard: 'Вперёд, значит. Ну, с Богом, с Богом.', rumour: 'Проезжий уверяет: армия пошла вперёд.' },
      silent: 'Не смею настаивать.' },
  ] },
  { id: 'torzhok-driver', who: 'Ямщик', questions: [
    { id: 'bagration', ask: 'Ваше благородие, а про князя Багратиона что слышно? Жив ли?', wants: ['left-wing'],
      replies: [
        { fact: 'left-wing', say: 'Тяжело ранен. Он командовал левым крылом.' },
        { fact: 'losses', say: 'Про князя не скажу. Потеря с обеих сторон велика.' },
        { fact: 'commander', say: 'Про князя не скажу. Командует Кутузов: от него пакет.' },
        { fact: 'sealed', say: 'Если о нём писано, то в пакете, а пакет запечатан.' },
      ],
      takes: { 'left-wing': 'Ранен, тяжело… Дай ему Бог. Садитесь, ваше благородие, тройка готова.' },
      again: 'Так жив ли князь-то, ваше благородие?',
      mis: { heard: 'Молчите… Убит, значит. Царство небесное.', rumour: 'Ямщик божится: Багратиона убило.' },
      silent: 'Ну, не моего ума дело. Тройка готова.' },
  ] },
];
