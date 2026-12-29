/* data/stories/command-borodino-1812.ts — BOARD F-44, a draft: the viewer commands as Count М. С. Воронцов. The first of three orders (chrono/briefs/
   voroncov.md, §2): hold the fire or give the volley.

   A DRAFT, to try whether commanding is worth the playing; not in the menus, entered by the address `?count` alone. What it stands on:

   · The column is the field's own: Ney's corps comes at the northern lunette from 07:53, at the quick step (the roster after Земцов и Попов, 2023: about
     eight the division of Разу breaks into the northern lunette and is thrown out at once). Nothing of it is changed by the order.
   · How far a musket tells: sure to 150 m, of effect to 200–250 m, beyond that very uncertain — the sheet of the Musée de l'Armée on the musket of
     1777, Inv. M 459 (checked; field3d/musket.ts). Said of the French musket; taken for the Russian one by us.
   · The words of command — «Товьсь!», «Кладьсь!», «Пли!», «Жай!» — are the regulations' of 1811 as the sources lane reports them (Столетие Военного
     министерства, т. 4, ч. 1, с. 224 и 226). The page is not in the research base and was not read here: they are set as a reconstruction, and say so.
   · Who commanded the battalion is not found: he has no name. What he says to the count, and the count's own words, are ours, short, and marked.

   What is ours, and wrong by the count's own note. The battalion stands in line a hundred and fifty metres to the right of the northern lunette —
   the nearest ground where none of his own skirmishers stand before its front, and a column of Ney's still comes at it — the count behind its left
   flank; the minute is 07:56:50. His note (Бескровный, 1947, с. 365, by the sources lane) has him «лично в центре» at «почти 8 часов утра», seeing the redoubt on
   his left lost. So the place and the minute of this draft are not his: it stands here because only here does the field show a column that comes.
   The finished order goes where his note puts him. How many men a battalion had is not stated on the screen: 350 are drawn (Богданович's 2,100 in six
   battalions, т. 2, с. 159, by the sources lane; not in the base).

   The men of the battalion are the field's own figures (field3d/crowd.ts), with the field's own drill of a volley (shared/hold.ts): muskets to the
   shoulder, the aim, the shot, the loading — the order only sets the second. The two officers are people of the 1:1 scenes. */
import type { Doing, Figure } from '../../types/sandbox';
import type { Vignette } from '../../field3d/vignettes';
import { ours } from './tell';

export const SOURCES = [
  { id: 'mus-e-de-l-arm-e-paris-0b5a51', title: 'Musée de l’Armée (Париж). Лист пехотного ружья образца 1777 года, Inv. M 459', url: 'https://www.musee-armee.fr/',
    note: 'Дальность точного и действительного огня. Сверено (data/research/v96/musket_1812.json).' },
] as const;

/** the post the draft is reckoned from (the private's place at the northern lunette: data/stories/ranks-borodino-1812.ts POSTS), and where the count
 *  stands from it, metres to the east and to the south */
export const FROM_POST = 'north-lunette', COUNT_AT: [number, number] = [59.3, -159.9];
/** the minute of the day it begins at, the bearing the column comes from (the battalion's front), the count's eye (he is 1,80 m by his card of
 *  likeness, field3d/room/likeness.ts) */
export const MINUTE = 7 * 60 + 56 + 50 / 60, FRONT = 294, EYE = 1.69;
/** the battalion: so many men in three ranks, its left flank so far to the count's right and ahead of him, m */
export const BATTALION = { men: 350, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, right: 3, ahead: 6 } as const;
/** an order takes this long to become a volley, s: the commander's turn and word; then the field's own drill — the muskets come to the shoulder, are
 *  held there, are levelled at `present` and fired at `fire` (shared/hold.ts VOLLEY_AT, crowd.ts) */
export const CHAIN = { word: 1.5, ready: 4.2, present: 16.2, fire: 17.4, loaded: 17.4 + 19 } as const;
/** the sheet's distances, m (field3d/musket.ts SURE, EFFECTIVE) */
export const SURE = 150, EFFECTIVE = 250;
/** before the front: how far ahead of the battalion its fire is reckoned to tell (the enemy nearest within it is «до неприятеля»; one of his own
 *  within it and the volley is not given), m; and how many of the enemy's nearest a volley brings down, by the sheet's three distances — OURS: no
 *  source here gives the share of balls that tell. They are of those the day's reckoning of losses was to take anyway (field3d/army.ts `strike`). */
export const BEFORE = 330, FALL = { luck: 1, effect: 6, sure: 30 } as const;
export const fallsAt = (far: number): number => (far > EFFECTIVE ? FALL.luck : far > SURE ? FALL.effect : FALL.sure);
/** the courses of the officers' story, each from a second of its own: waiting for the word; the volley; the fire held */
export const COURSE = { wait: 0, volley: 100, hold: 200 } as const;
/** when he asks, and how long the draft runs, s */
export const ASKS = 4.2, RUNS = 40;

const f = (FRONT * Math.PI) / 180, AHEAD: [number, number] = [Math.sin(f), -Math.cos(f)], RIGHT: [number, number] = [Math.cos(f), Math.sin(f)];
/** a spot of the count's frame (m to his right, m ahead of him) in metres to the east and to the south of him */
export const spot = (right: number, ahead: number): [number, number] => [RIGHT[0] * right + AHEAD[0] * ahead, RIGHT[1] * right + AHEAD[1] * ahead];

const WORDS = 'Слова команд — устава 1811 года, как их сообщил поток источников (Столетие Военного министерства, т. 4, ч. 1, с. 224 и 226). Страница в базе не записана и здесь не сверена: реконструкция.';
const HIS = 'Кто командовал батальоном, не найдено: человек без имени. Что он говорит графу, не записано: слова наши. Мундир нарисован как у гвардейской конной артиллерии: пехотного офицерского мундира у фигур пока нет.';
const PLACE = 'Место и минута — допущение черновика. По записке самого Воронцова он «почти в 8 часов утра» был «лично в центре»; здесь он правее северного люнета, потому что только здесь поле показывает идущую колонну, а перед фронтом нет своих.';
/** what the commander answers when his own men stand before the front */
export const FRIENDS = { text: '«Свои перед фронтом, ваше сиятельство!»', for: 4 } as const;
const field = spot(0, 300), line = spot(BATTALION.right + 30, BATTALION.ahead);
/* where each stands, and the count's face as each sees it: a point far behind him on the line from the man through him, so that the eyes are level
   (a spot is looked at near the ground) */
const KOMBAT: [number, number] = [2.1, 1.1], ADJUTANT: [number, number] = [-1.3, -1.5];
const me = spot(-KOMBAT[0] * 8.5, -KOMBAT[1] * 8.5), his = spot(-ADJUTANT[0] * 8, -ADJUTANT[1] * 8);
const say = (text: string, what: string, basis: string, to?: [number, number]): Doing => ({ act: 'talk', ...(to ? { at: to } : {}), note: ours(what, basis), for: Math.max(1.6, 0.9 + 0.07 * text.length) });

const officer = (id: string, at: [number, number], height: number, years: number, text: string): Figure =>
  ({ id, space: 'field', dress: 'guard-horse-officer-1812', pose: 'stand', at, turn: FRONT, height, years, note: ours(text, HIS + ' ' + PLACE) });

/** What is said, by whom, at which second of which course: shown at the side of the screen whether he is in the look or not. `kind`: a word of command
 *  (the regulations'), or a phrase of ours. */
export interface Said { course: keyof typeof COURSE; t: number; for: number; who: 'kombat' | 'count'; text: string; kind: 'command' | 'ours'; basis: string }
export const SAID: readonly Said[] = [
  { course: 'wait', t: ASKS, for: 60, who: 'kombat', text: '«Прикажете стрелять, ваше сиятельство?»', kind: 'ours', basis: HIS },
  { course: 'volley', t: 0, for: 2.2, who: 'count', text: '— Залп.', kind: 'ours', basis: 'Слова графа не записаны: наши.' },
  { course: 'volley', t: 0.5, for: 1.6, who: 'kombat', text: '«Слушаю!»', kind: 'ours', basis: HIS },
  { course: 'volley', t: CHAIN.word, for: 3.4, who: 'kombat', text: '«Батальон — товьсь!»', kind: 'command', basis: WORDS },
  { course: 'volley', t: CHAIN.present - 0.5, for: 1.5, who: 'kombat', text: '«Кладьсь!»', kind: 'command', basis: WORDS },
  { course: 'volley', t: CHAIN.fire - 0.15, for: 1.6, who: 'kombat', text: '«Пли!»', kind: 'command', basis: WORDS },
  { course: 'volley', t: CHAIN.fire + 2.2, for: 2.4, who: 'kombat', text: '«Жай!»', kind: 'command', basis: WORDS },
  { course: 'hold', t: 0, for: 2.2, who: 'count', text: '— Ждать.', kind: 'ours', basis: 'Слова графа не записаны: наши.' },
  { course: 'hold', t: 0.5, for: 1.6, who: 'kombat', text: '«Слушаю!»', kind: 'ours', basis: HIS },
  { course: 'hold', t: CHAIN.word, for: 3.6, who: 'kombat', text: '«Без команды не стрелять!»', kind: 'ours',
    basis: 'Слова наши. Правило — «Наставление господам пехотным офицерам в день сражения»: стрелять только по знаку или команде командира (Столетие Военного министерства, т. 4, ч. 1, с. 230, по сообщению потока источников; не сверено).' },
];

const W = COURSE.wait, V = COURSE.volley, H = COURSE.hold;
export const VIGNETTE: Vignette = {
  id: 'count/borodino/order-1', at: { lat: 0, lng: 0 }, from: 0, to: 24 * 60,
  people: [
    officer('kombat', spot(...KOMBAT), 1.74, 36, 'Командир батальона сводных гренадер. Ждёт слова графа.'),
    officer('adjutant', spot(...ADJUTANT), 1.76, 24, 'Адъютант графа. Его час придёт со вторым приказом.'),
  ],
  tales: { stories: [
    { id: 'order', round: 100000,
      tells: ours('Колонна идёт на люнет. Батальон стоит с ружьём у ноги и ждёт слова.', PLACE),
      cast: {
        kombat: { steps: [
          /* waiting: he watches the column, turns to the count and asks, and waits for the word with his eyes on him */
          { t: W, face: field, does: { act: 'look-out', at: field, note: ours('Смотрит на колонну.', HIS) } },
          { t: W + ASKS, face: me, does: say('«Прикажете стрелять, ваше сиятельство?»', 'Спрашивает графа, стрелять ли.', HIS, me) },
          { t: W + ASKS + 3.6, face: me, does: { act: 'listen', at: me, note: ours('Ждёт слова. Смотрит графу в лицо.', HIS) } },
          /* the volley: «Слушаю!», the turn to the battalion and the word, the muskets come up, «Кладьсь!», «Пли!», «Жай!»; then he looks into the smoke */
          { t: V, face: me, does: { act: 'nod', note: ours('«Слушаю!»', HIS) } },
          { t: V + CHAIN.word, face: line, does: { act: 'signal', at: line, note: ours('Повернулся к батальону: «Батальон — товьсь!»', WORDS) } },
          { t: V + CHAIN.word + 3.6, face: line, does: { act: 'look-out', at: line, note: ours('Ждёт, пока ружья лягут на плечо по всей линии.', HIS) } },
          { t: V + CHAIN.present - 0.6, face: line, does: { act: 'signal', at: line, note: ours('«Кладьсь!» — и «Пли!»', WORDS) } },
          { t: V + CHAIN.fire + 1.6, face: line, does: { act: 'shout', at: line, note: ours('«Жай!» Батальон заряжает.', WORDS) } },
          { t: V + CHAIN.fire + 5, face: field, does: { act: 'look-out', at: field, note: ours('Смотрит в дым.', HIS) } },
          { t: V + CHAIN.fire + 13, face: me, does: { act: 'listen', at: me, note: ours('Обернулся к графу.', HIS) } },
          /* the fire held: «Слушаю!», the word to the battalion, and he watches the column come */
          { t: H, face: me, does: { act: 'nod', note: ours('«Слушаю!»', HIS) } },
          { t: H + CHAIN.word, face: line, does: { act: 'shout', at: line, note: ours('Батальону: без команды не стрелять.', HIS) } },
          { t: H + CHAIN.word + 3.8, face: field, does: { act: 'look-out', at: field, note: ours('Смотрит, как идёт колонна.', HIS) } },
          { t: H + 26, face: me, does: { act: 'listen', at: me, note: ours('Глянул на графа: ждёт.', HIS) } }] },
        adjutant: { steps: [
          { t: W, face: field, does: { act: 'look-out', at: field, note: ours('Смотрит туда же, куда граф.', HIS) } },
          { t: W + ASKS + 1, face: his, does: { act: 'wait', at: his, note: ours('Ждёт, что скажет граф.', HIS) } },
          { t: V, face: line, does: { act: 'look-out', at: line, note: ours('Смотрит на батальон.', HIS) } },
          { t: V + CHAIN.fire + 0.15, does: { act: 'flinch', note: ours('Вздрогнул от залпа.', HIS) } },
          { t: V + CHAIN.fire + 1.6, face: field, does: { act: 'look-out', at: field, note: ours('Смотрит в дым.', HIS) } },
          { t: H, face: his, does: { act: 'wait', at: his, note: ours('Ждёт.', HIS) } },
          { t: H + 4, face: field, does: { act: 'look-out', at: field, note: ours('Смотрит на колонну.', HIS) } }] },
      } },
  ] },
};

/** What the foot of the screen says after a volley given at `far` metres from the column, by the sheet's distances. */
export function volleyLine(far: number): string {
  const m = Math.round(far / 5) * 5;
  return far > EFFECTIVE ? `Залп на ${m} м. Дальше двухсот пятидесяти пуля ложится как придётся: у неприятеля почти никто не упал.`
    : far > SURE ? `Залп на ${m} м: огонь действительный, но не верный. В голове колонны падают немногие.`
      : `Залп на ${m} м, на верный выстрел: голова колонны ложится.`;
}
export const LINES = {
  sees: 'Колонна Нея идёт на вас скорым шагом.',
  friends: 'Перед фронтом свои. По своим не стреляют: залп не дан.',
  smoke: 'Дым. Колонны не видно. Батальон заряжает.',
  holds: (far: number): string => `Батальон стоит. До неприятеля ${Math.round(far / 5) * 5} м; верный выстрел — со ста пятидесяти.`,
  ends: 'Черновик первого приказа кончается здесь. Около восьми колонны Нея дойдут до северного люнета и будут выбиты: этого приказ не меняет.',
} as const;
/** what the knowledge layer of the draft says, in this order */
export const BASIS: readonly string[] = [
  'Черновик. ' + PLACE,
  'Дальность огня — по листу Музея армии (Париж) о ружье образца 1777 года, Inv. M 459: точный до 150 м, действительный до 200–250 м, дальше очень неточный. Для русского ружья принято редакцией.',
  WORDS,
  'Колонна — корпус Нея, как его ведёт поле (по Земцову и Попову, 2023): около восьми дивизия Разу врывается на северный люнет и сразу выбита. Приказ зрителя этого не меняет.',
  'Сколько секунд идёт приказ: батальонный поворачивается и командует; дальше — строевой приём поля (ружьё к плечу, прицел, выстрел, заряжание). Сами секунды — допущение.',
  'Сколько падает от залпа — допущение: источника на долю попаданий у нас нет. Падают те, кому по реконструкции потерь предстояло выбыть в этот день: потери дня не меняются.',
  'По своим не стреляют: если перед фронтом батальона стоят свои, залп не даётся.',
  HIS,
  'Звук — реконструкция из шумов: барабана и голосов в нём нет.',
];
