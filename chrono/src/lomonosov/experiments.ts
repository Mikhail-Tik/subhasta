import { AR } from './chemistry';
import type { Weight } from './trial';

/* An experiment told as data. The table, the hands, the scales, the glass and the fire (things.ts, hands.ts, trial.ts, finish.ts) are
   the same for all; what is burnt, how it burns and what is said stands here. Another one is another object of this kind: iron, tin or
   lead by their own numbers. Every number of `matter` needs a source or the word that it is ours. */
export interface Experiment {
  id: string;
  matter: {
    /** relative atomic mass, and how many atoms of oxygen one atom takes when it burns through */
    ar: number; takes: number;
    /** degrees C from which it turns in the air, and how fast (a share in a second of the viewer's clock; ours) */
    kindle: number; pace: number;
    /** the colour fresh, half turned and burnt through, linear light */
    look: [[number, number, number], [number, number, number], [number, number, number]];
    name: string; filings: string; dish: string;
  };
  /** the metal in the sealed vessel, grains, and how fast its thin layer turns */
  vessel: { metal: number; pace: number };
  /** dishes of copper and sand, a hundred grains each: grains of copper in them, one after another */
  mixed: number[];
  /** the weights that stand on the left pan at the start */
  start: Weight[];
  say: Record<'start' | 'pour' | 'level' | 'fire' | 'turned' | 'unwritten' | 'same' | 'other' | 'again' | 'more' | 'dull' | 'less' | 'even'
    | 'beside' | 'closed' | 'scales' | 'heating' | 'partly' | 'cool' | 'steady' | 'tip' | 'rush' | 'gained' | 'burst' | 'another'
    | 'calls' | 'mixed' | 'sand' | 'now' | 'ask' | 'right' | 'wrong' | 'added' | 'spilt' | 'exam', string>;
}

export const COPPER: Experiment = {
  id: 'copper',
  matter: {
    ar: AR.Cu, takes: 1, kindle: 330, pace: .19,
    look: [[.72, .27, .13], [.20, .055, .035], [.018, .016, .017]],
    name: 'медь', filings: 'медные опилки', dish: 'чашка с медью',
  },
  vessel: { metal: 20, pace: 1.15 },
  mixed: [72, 84, 60, 76, 88, 64],
  start: ['g60', 'g40'],
  say: {
    start: 'На левой чаше сто гран. Сколько меди их уравновесит?',
    pour: 'Сыпьте, пока весы не станут ровно.',
    level: 'Стоят ровно. Запишите вес в журнал.',
    fire: 'А что будет с медью в огне?',
    turned: 'Блеска больше нет.',
    unwritten: 'Сколько её было до огня, в журнале не записано.',
    same: 'Та же медь. Тот же ли вес?',
    other: 'Та же медь. Весы стоят не так, как раньше.',
    again: 'Снова ровно. Запишите и это.',
    more: 'Была медь, стал чёрный порошок. И он тяжелее. Откуда лишнее?',
    dull: 'Медь потемнела. И она тяжелее. Откуда лишнее?',
    less: 'Стало меньше, чем было. Куда делось?',
    even: 'Сколько было, столько и стало.',
    beside: 'Рядом та же медь, запаянная в стекле.',
    closed: 'Та же медь, но горлышко заплавлено. Войти сюда нечему.',
    scales: 'Свинец отлит под вес сосуда. Стоят ровно.',
    heating: 'Огонь снаружи. Медь внутри.',
    partly: 'Часть меди почернела. Дальше не идёт.',
    cool: 'Медь горела. Стал ли сосуд тяжелее?',
    steady: 'Медь почернела, а весы стоят, как стояли.',
    tip: 'Горлышко можно надломить.',
    rush: 'Что-то вошло со свистом.',
    gained: 'Прибыло только сейчас, у открытого горлышка. Так откуда лишнее?',
    burst: 'Сосуд разорвало.',
    another: 'Клементьев заплавил другой.',
    calls: 'Клементьев у очага что-то смешивает.',
    mixed: 'Клементьев смешал медь с песком и не говорит, чего сколько.',
    sand: 'Песок в огне не изменится. А медь?',
    now: 'Сколько в чашке теперь?',
    ask: 'Сколько же здесь было меди? Положите столько гирь на левую чашу и запишите.',
    right: 'У Клементьева записано столько же. Песок вы не отделяли, медь выдал вес.',
    wrong: 'У Клементьева записано {n}.',
    added: 'У Клементьева записано {n}, но вы подсыпали меди из плошки.',
    spilt: 'У Клементьева записано {n}, но часть просыпалась.',
    exam: 'Похожие задачи бывают на экзамене. Разбор: «Что здесь известно».',
  },
};
