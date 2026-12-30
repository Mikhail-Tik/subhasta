/* H-4: Tarutino, the evening of 23 September (5 October) 1812 — what everyone in the camp is busy with, and those whom the sources saw there
   beside the soldiers: mothers and wives with gifts from home, a merchant's clerk, a storekeeper with felt boots, the singers of a company,
   a poet of the militia.

   What was read, page by page (scans of the Internet Archive): Михайловский-Данилевский, «Описание Отечественной войны 1812 года», ч. 3
   (1840), гл. IV, с. 74–80 (the evening itself, in Prince Volkonsky's words) and гл. V, с. 124–128 (the life of the camp in its three
   weeks). Ф. Н. Глинка, «Письма русского офицера», 30 September, с. 84. В. А. Жуковский, т. 1 (1835), с. 221, 289.
   The historian tells of the camp as a whole: that a thing happened on this very evening is our guess, and each card says so. */

import type { Doing, Figure, Sourced, Wears } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
const MD = (pages: string): Provenance => at('md-1840-3', `ч. 3, с. ${pages}`);
const GL = (): Provenance => at('glinka-1990', 'с. 84');

const EVENING = 'Вечер 23 сентября — Михайловский-Данилевский, ч. 3, со слов князя Волконского.';
const CAMP = 'Михайловский-Данилевский говорит о лагере за все три недели; что это было в этот вечер и на этом месте, — наше допущение.';
const NOBODY = 'Фигура эпохи, не портрет: лицо своё, ни с кого не списано. ';
const facing = (from: [number, number], to: [number, number]): number => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

/** where the fire with the kettle burns, the droshky's near side, the sutler's tray and the table stand (tarutino-1812.ts) */
const FIRE: [number, number] = [-4.2, 10.2], TRAY: [number, number] = [4.6, 31.4], ROAD_SOUTH: [number, number] = [1, 40];

interface Day { does: Doing[]; wears?: Wears }

/* ———— those who were in the scene already ———— */
const DAY: Record<string, Day> = {
  kutuzov: { does: [
    { act: 'talk', with: 'officer-1', for: 20, goal: 'Лористона он примет в избе, один на один, в половине одиннадцатого.', mind: 'Выиграть время: «сколько можно долее держать французов в бездействии».',
      says: '«Господа! …прошу вас ни о чём другом не говорить с ними, кроме о дожде и погоде».',
      note: once('Наставляет офицеров перед приездом посла.', EVENING, MD('75, 77')) },
    { act: 'look-out', at: ROAD_SOUTH, for: 10, note: ours('Смотрит на огни, которые велел разложить.', 'Огни — с. 76; что он на них смотрел, — наше.', MD('76')) },
  ] },
  orderly: { does: [
    { act: 'sweep', holds: 'broom', for: 16, goal: 'Чтобы к половине одиннадцатого изба была готова.', note: ours('Метёт пол в избе перед приездом посла.', 'Что Кутузов принял посла в избе, — с. 77; кто её прибирал, источник не говорит.', MD('77')) },
    { act: 'make', holds: 'none', for: 14, note: ours('Поправляет свечи и скамьи у стола.', 'Наше допущение: какой свет и какая мебель были в избе, источник не говорит.', MD('77')) },
  ] },
  'officer-1': { does: [{ act: 'listen', with: 'kutuzov', goal: 'Будет при избе, когда приедет посол.', note: once('Слушает наказ: с французами — о погоде.', EVENING, MD('77')) }] },
  'officer-2': { does: [
    { act: 'argue', with: 'officer-3', for: 12, mind: 'Неужто будут говорить о мире?', note: ours('Вполголоса спорит с соседом: зачем едет посол.', 'Что в лагере гадали о посольстве, — с. 77; о запрете говорить о мире Кутузов скажет Лористону позже, в избе (с. 80), а офицер его ещё не знает. Сам спор — наш.', MD('77, 80')) },
    { act: 'listen', with: 'kutuzov', for: 14, note: once('Слушает Кутузова.', EVENING, MD('77')) },
  ] },
  'officer-3': { does: [
    { act: 'look-out', at: [0.6, -20], for: 12, goal: 'Ждёт дрожек с аванпостов.', note: ours('Смотрит на дорогу: оттуда привезут Лористона.', 'Посол приехал на дрожках с князем Волконским мимо биваков — с. 76—77; что его высматривали, — наше.', MD('76–77')) },
    { act: 'listen', with: 'officer-2', for: 12, note: ours('Слушает соседа.', EVENING, MD('77')) },
  ] },
  'sentry-1': { does: [{ act: 'stand-guard', goal: 'Пропустить в избу посла, и никого больше.',
    note: once('Стоит на часах у дверей фельдмаршала.', 'Часовые у дверей фельдмаршала — с. 127: им присылали деньги из Казанского женского монастыря. Лористона Кутузов принял одного (с. 77).', MD('77, 127')) }] },
  'sentry-2': { does: [{ act: 'stand-guard', note: once('Стоит на часах у избы.', 'Часовые у дверей фельдмаршала — с. 127.', MD('127')) }] },
  cook: { does: [
    { act: 'stoke', holds: 'poker', at: FIRE, for: 16, goal: 'К приезду посла каша должна быть с мясом и песни — громкие.', note: once('Мешает кашу с мясом и подгребает угли.', 'Кашу с мясом велено варить всем (с. 77); этот кашевар — собирательный.', MD('77')) },
    { act: 'eat', holds: 'spoon', for: 7, note: ours('Пробует, посолена ли.', 'Наше допущение.', MD('77')) },
  ] },
  'militia-1': { does: [
    { act: 'warm', at: FIRE, for: 14, mind: 'Если враг просит мира, стало быть, ему худо.', note: once('Греет руки и толкует, зачем зажгли столько огней.', 'Солдаты «догадывались», что неприятель просит мира, — с. 77.', MD('77')) },
    { act: 'talk', with: 'militia-2', for: 12, note: ours('Говорит с соседом.', 'Наше допущение.', MD('77')) },
  ] },
  'militia-2': { does: [
    { act: 'eat', holds: 'spoon', for: 16, note: once('Ест кашу.', 'С. 77.', MD('77')) },
    { act: 'listen', with: 'militia-1', for: 10, note: ours('Слушает соседа.', 'Наше допущение.', MD('77')) },
  ] },
  'militia-3': { does: [
    { act: 'smoke', holds: 'pipe', for: 18, note: ours('Курит трубку.', 'Московское ополчение собрано из крестьян по манифесту и Положению 15 июля; трубка — наше допущение.', at('viskovatov-18', 'отд. «Временное внутреннее ополчение 1812 года»')) },
    { act: 'look-out', with: 'zhukovsky', for: 8, note: ours('Косится на барина с листом: что он там пишет?', 'Наше допущение.', at('zhukovsky-1835', 'т. 1, с. 289')) },
  ] },
  'militia-4': { does: [
    { act: 'talk', at: FIRE, for: 20, mind: 'Все верят: Кутузов держит Наполеона в Москве, «как лютого зверя в западне».', note: once('Рассказывает, что говорят о Кутузове.', 'Молва — с. 127; записана не дословно от солдата, а как общее мнение. Рассказчик — собирательный.', MD('127')) },
  ] },
  'militia-5': { does: [
    { act: 'warm', at: FIRE, for: 16, goal: 'Завтра с утра ученье: стрельба в цель.', note: ours('Греется после дня на ученье.', 'Дни проходили в обучении молодых солдат и рекрутов, «особенно стрельбе в цель», — с. 126; что учили и его, — наше.', MD('126')) },
    { act: 'listen', with: 'militia-4', for: 12, note: ours('Слушает рассказ.', 'Наше допущение.', MD('126–127')) },
  ] },
  wood: { does: [{ act: 'carry', goal: 'К дальним огням: их велено зажечь «множество».', note: once('Несёт дрова.', 'Огни — с. 76; кто носил дрова, не записано.', MD('76')) }] },
  water: { does: [{ act: 'walk', goal: 'С Нары — к котлам.', note: ours('Несёт воду на коромысле.', 'Наше допущение: котлам нужна вода, Нара рядом (с. 19).', MD('19')) }] },
  coachman: { does: [{ act: 'wait', holds: 'cap', goal: 'Ночью везти посла назад, к аванпостам.', note: ours('Ждёт у головы лошади.', 'Дрожки — с. 76—77; кучер — наше допущение.', MD('76–77')) }] },
  'peasant-1': { does: [
    { act: 'talk', with: 'militia-6', for: 14, goal: 'Приехал из соседней губернии узнать, жив ли сын.', note: once('Расспрашивает о своих.', '«Приезжали крестьяне в лагерь, узнавать об участи своих родственников» — с. 126. Что он ищет сына, — наше.', MD('126')) },
    { act: 'listen', with: 'militia-6', for: 10, note: ours('Слушает ответ.', CAMP, MD('126')) },
  ] },
  'militia-6': { does: [
    { act: 'listen', with: 'peasant-1', for: 14, note: ours('Слушает, какого полка сын.', CAMP, MD('126')) },
    { act: 'point', at: [-20, 50], for: 10, note: ours('Показывает, где стоит тот полк.', CAMP, MD('126')) },
  ] },
  'camp-1-1': { does: [{ act: 'warm', at: [-24, 40], note: once('Греется у огня.', EVENING, MD('76')) }] },
  'camp-1-2': { does: [{ act: 'eat', holds: 'spoon', note: once('Ест кашу с мясом.', EVENING, MD('77')) }] },
  'camp-1-3': { does: [{ act: 'stoke', holds: 'poker', at: [-24, 40], note: once('Раздувает огонь.', EVENING, MD('76')) }] },
  'camp-1-4': { does: [{ act: 'doze', note: ours('Задремал у костра.', 'Наше допущение: за спиной у армии четыре месяца на биваках (с. 126).', MD('126')) }] },
  'camp-2-1': { does: [{ act: 'stoke', holds: 'poker', at: [26, 46], note: once('Варит кашу с мясом.', EVENING, MD('77')) }] },
  'camp-2-2': { does: [{ act: 'mend', note: ours('Чинит амуницию: приказано «пересмотреть оружие».', 'Приказ 22 сентября — с. 21; «амуничные вещи были исправлены» — с. 125.', MD('21, 125')) }] },
  'camp-2-3': { does: [{ act: 'drink', holds: 'charka', note: once('Пьёт винную порцию.', 'Три раза в неделю, а в дурную погоду ежедневно, — с. 125; что сегодня её день, — наше.', MD('125')) }] },
  'camp-2-4': { does: [{ act: 'count', holds: 'coins', mind: 'Пять рублей — за Бородино.', note: once('Пересчитывает наградные.', 'Нижним чинам роздали по 5 рублей на человека за Бородино — с. 125; день выдачи не назван.', MD('125')) }] },
};

/** who steps aside for the poet on the log */
const PLACE: Record<string, [number, number]> = { 'militia-4': [-4.7, 8.1] };

/* ———— those whom the sources saw in the camp beside the soldiers ———— */
const SON: [number, number] = [5.5, 22.3], MOTHER: [number, number] = [5.5, 21.72];
/** H-17: the two fires of the meadow behind the headquarters' izba at which the living sit: one by the mother and her son, one farther off (ours) */
export const KIN_FIRE = [10.2, 20.6] as const, MEN_FIRE = [22.4, 25.2] as const;
const BUYER: [number, number] = [3.55, 31.9], CLERK: [number, number] = [5.45, 30.9];
const SELLER: [number, number] = [-2.2, 35.2], TAKER: [number, number] = [-1.2, 35.9];
const STORE: [number, number] = [-6.2, 32.9], SHOD: [number, number] = [-5.2, 32.4];
const DEPUTY: [number, number] = [0.9, 14.6], MERCHANT: [number, number] = [-0.1, 15.3], OLD: [number, number] = [3.4, 9.2];
const SOLDIER = NOBODY + 'Шинель, перевязи и ранец — по листу Висковатова «Гренадер, 1809» (ч. 10, рис. 1314). ';
const SOLDIER_AT = (): Provenance => at('viskovatov-10', 'рис. 1314 «Гренадер, 1809»');
const MILITIA_AT = (): Provenance => at('viskovatov-18', 'отд. «Временное внутреннее ополчение 1812 года», а) Московское ополчение; рис. 2527, 2528');
const WOMAN = NOBODY + 'Сарафан, платок и свита — крестьянское платье по общему типу. ';

export const NEWCOMERS: Figure[] = [
  /* a mother has found her son */
  { id: 'mother', space: 'street', dress: 'rus-woman', pose: 'stand', at: MOTHER, turn: facing(MOTHER, SON), height: 1.57, palette: [0x6a4a3a, 0xd6ccb6, 0x7a2e26], wears: { hat: 'kerchief', hatColor: 0x8a3428 },
    note: once('Мать нашла сына.', WOMAN + '«Жены и матери приходили с гостинцами отыскивать мужей и сыновей. Бывали радостные встречи» — Михайловский-Данилевский, ч. 3, с. 126. ' + CAMP, MD('126')),
    does: [{ act: 'embrace', with: 'son', goal: 'Пришла с гостинцами отыскать сына.', note: once('Обнимает сына.', 'С. 126.', MD('126')) }] },
  { id: 'son', space: 'street', dress: 'militia-1812', pose: 'talk', at: SON, turn: facing(SON, MOTHER), height: 1.66, palette: [0x7d786a, 0x6e695e, 0x8a3a2a], wears: { hat: 'bare' },
    note: once('Ополченец, которого нашла мать.', NOBODY + 'С. 126. ' + CAMP, MD('126'), MILITIA_AT()),
    does: [{ act: 'embrace', with: 'mother', note: once('Обнимает мать.', 'С. 126.', MD('126')) }] },
  /* H-17: the fire by which she found him, and those who sit at it */
  { id: 'kin-1', space: 'street', dress: 'militia-1812', pose: 'sit', at: [KIN_FIRE[0] + 2, KIN_FIRE[1] - 0.3], turn: 90, height: 1.7, palette: [0x9a8466, 0x6e695e, 0x6a4a2a],
    note: ours('Ополченец из той же дружины.', NOBODY + CAMP, MILITIA_AT(), MD('126')),
    does: [{ act: 'look-out', with: 'son', for: 14, note: ours('Смотрит, как мать обнимает его товарища.', 'Наше допущение при встречах, о которых пишет источник (с. 126).', MD('126')) },
      { act: 'eat', holds: 'spoon', for: 12, note: once('Ест кашу.', 'Кашу с мясом велено варить — с. 77.', MD('77')) }] },
  { id: 'kin-2', space: 'street', dress: 'grenadier-1812', pose: 'sit', at: [KIN_FIRE[0] + 2, KIN_FIRE[1] + 0.65], turn: 95, height: 1.74,
    note: ours('Солдат чинит амуницию у огня.', SOLDIER + CAMP, SOLDIER_AT(), MD('125')),
    does: [{ act: 'mend', goal: 'К смотру всё должно быть исправно.', note: once('Чинит ремень.', '«Амуничные вещи были исправлены» — с. 125; чей ремень и кто чинил, не записано.', MD('125')) }] },
  { id: 'kin-3', space: 'street', dress: 'grenadier-1812', pose: 'stand', at: [KIN_FIRE[0] + 0.3, KIN_FIRE[1] - 1.45], turn: facing([KIN_FIRE[0] + 0.3, KIN_FIRE[1] - 1.45], [KIN_FIRE[0], KIN_FIRE[1]]), height: 1.64,
    note: ours('Солдат смотрит за огнём.', SOLDIER + EVENING, SOLDIER_AT(), MD('76')),
    does: [{ act: 'stoke', holds: 'poker', at: [KIN_FIRE[0], KIN_FIRE[1]], for: 14, goal: 'Огней велено зажечь «множество», и чтобы горели.', note: once('Подгребает угли.', EVENING, MD('76')) },
      { act: 'warm', at: [KIN_FIRE[0], KIN_FIRE[1]], for: 10, note: ours('Греет руки.', 'Наше допущение.', MD('76')) }] },
  { id: 'kin-4', space: 'street', dress: 'militia-1812', pose: 'stand', at: [KIN_FIRE[0] - 1.1, KIN_FIRE[1] + 1.25], turn: facing([KIN_FIRE[0] - 1.1, KIN_FIRE[1] + 1.25], [KIN_FIRE[0], KIN_FIRE[1]]), height: 1.6, palette: [0x7d786a, 0x5e5448, 0x7a3a2a],
    note: ours('Ополченец, к которому никто не пришёл.', NOBODY + CAMP, MILITIA_AT(), MD('126')),
    does: [{ act: 'warm', at: [KIN_FIRE[0], KIN_FIRE[1]], for: 16, note: ours('Стоит у огня.', 'Наше допущение.', MD('76, 126')) },
      { act: 'look-out', with: 'mother', for: 10, note: ours('Оглядывается на чужую мать.', 'Встречи с родными — с. 126; этот человек и его взгляд — наше.', MD('126')) }] },
  ...([['militia-1812', 'sit', -0.5, 2.0, 1.72, 'Ополченец.', { act: 'smoke', holds: 'pipe', note: ours('Курит трубку.', 'Наше допущение.', MD('126')) }],
    ['militia-1812', 'sit', 0.45, 2.0, 1.66, 'Ополченец.', { act: 'listen', with: 'men-3', note: ours('Слушает рассказ.', 'Наше допущение.', MD('126–127')) }],
    ['grenadier-1812', 'stand', -1.35, -0.6, 1.75, 'Солдат.', { act: 'talk', at: [MEN_FIRE[0], MEN_FIRE[1] + 1.8], note: once('Рассказывает: в Москве французам нечего есть.', 'Глинка записал 30 сентября, что солдаты продают на рынках Тарутина отнятое у французов, — с. 84; о чём говорили у этого огня, не записано.', GL()) }],
  ] as const).map(([dress, pose, dx, dz, height, who, doing], i): Figure => ({
    id: `men-${i + 1}`, space: 'street', dress, pose, at: [MEN_FIRE[0] + dx, MEN_FIRE[1] + dz], turn: facing([MEN_FIRE[0] + dx, MEN_FIRE[1] + dz], [MEN_FIRE[0], MEN_FIRE[1]]), height,
    ...(dress === 'militia-1812' ? { palette: [[0x8a7a5e, 0x6e695e, 0x8a3a2a], [0x6f6a5c, 0x5e5448, 0x5a4630]][i] as [number, number, number] } : {}),
    note: ours(who + ' У огня на лугу за избой главной квартиры.', (dress === 'militia-1812' ? NOBODY : SOLDIER) + CAMP, dress === 'militia-1812' ? MILITIA_AT() : SOLDIER_AT(), MD('126')),
    does: [{ ...doing } as Doing] })),
  /* a wife has been told */
  { id: 'widow', space: 'street', dress: 'rus-woman', pose: 'stand', at: [6.3, 26.0], turn: 60, height: 1.6, palette: [0x4a4642, 0xcfc4ae, 0x3a3430], wears: { hat: 'kerchief', hatColor: 0x3e3a38 },
    note: once('Жена солдата. Она опоздала.', WOMAN + '«…или проливались слёзы о падших за родину» — Михайловский-Данилевский, ч. 3, с. 126. ' + CAMP, MD('126')),
    does: [{ act: 'weep', goal: 'Пришла с гостинцами отыскать мужа.', note: once('Плачет: ей сказали, что муж убит.', 'С. 126.', MD('126')) }] },
  { id: 'comrade', space: 'street', dress: 'grenadier-1812', pose: 'stand', at: [5.25, 26.4], turn: facing([5.25, 26.4], [6.3, 26.0]), height: 1.71, wears: { hat: 'bare' },
    note: ours('Солдат той же роты.', SOLDIER + CAMP, SOLDIER_AT(), MD('126')),
    does: [{ act: 'wait', holds: 'cap', with: 'widow', note: ours('Стоит рядом, сняв фуражку.', CAMP, MD('126')) }] },
  /* the merchant's clerk at his tray, and a soldier with money for Borodino */
  { id: 'clerk', space: 'street', dress: 'peasant-19c', pose: 'talk', at: CLERK, turn: facing(CLERK, TRAY), height: 1.72, palette: [0x2e3440, 0xd8ccb0, 0x8a3a2a], wears: { coat: 'poddyovka', color: 0x2e3a4a, hat: 'cap', sash: 0x8a2e26, feet: 'boots' },
    note: once('Приказчик купеческого общества.', NOBODY + '«Отправляя в Тарутино приказчиков с запасами, хозяева приказывали продавать товар за самую умеренную цену» — Михайловский-Данилевский, ч. 3, с. 125—126. Поддёвка — по общему типу. ' + CAMP, MD('125–126')),
    does: [{ act: 'sell', with: 'buyer', goal: 'Распродаст воз — и назад за новым.', mind: 'Хозяин велел не дорожиться.', note: once('Торгует вином, овощами и плодами.', 'С. 125—126; товар — с. 125 и Глинка, с. 84. Обратная дорога — наше.', MD('125–126'), GL()) }] },
  { id: 'buyer', space: 'street', dress: 'grenadier-1812', pose: 'stand', at: BUYER, turn: facing(BUYER, TRAY), height: 1.64,
    note: ours('Солдат у лотка с наградными деньгами.', SOLDIER + 'По 5 рублей за Бородино — с. 125; что он тратит их здесь, — наше.', SOLDIER_AT(), MD('125')),
    does: [{ act: 'buy', holds: 'coins', with: 'clerk', note: once('Приценивается к арбузу.', 'Арбузы и виноград на тарутинском рынке — Глинка, с. 84.', GL()) }] },
  /* the camp's market: a watch out of a Frenchman's pocket */
  { id: 'seller', space: 'street', dress: 'grenadier-1812', pose: 'talk', at: SELLER, turn: facing(SELLER, TAKER), height: 1.75,
    note: once('Солдат продаёт отнятое у французов.', SOLDIER + '«На площадях и рынках тарутинских солдаты продают отнятые у французов вещи: серебро, платье, часы, перстни» — Ф. Н. Глинка, 30 сентября, через неделю после вечера сцены.', SOLDIER_AT(), GL()),
    does: [{ act: 'hand', holds: 'watch', with: 'taker', note: once('Предлагает часы.', 'Глинка, с. 84.', GL()) }] },
  { id: 'taker', space: 'street', dress: 'militia-1812', pose: 'stand', at: TAKER, turn: facing(TAKER, SELLER), height: 1.59, palette: [0x9a8466, 0x6e695e, 0x6a4a2a],
    note: ours('Ополченец торгуется.', NOBODY + 'Покупатель — собирательный. ', MILITIA_AT(), GL()),
    does: [{ act: 'argue', with: 'seller', for: 12, note: ours('Торгуется: больно дорого.', 'Наше допущение.', GL()) }, { act: 'listen', with: 'seller', for: 8, note: ours('Слушает, идут ли часы.', 'Наше допущение.', GL()) }] },
  /* winter is coming: felt boots from the cart */
  { id: 'store', space: 'street', dress: 'grenadier-1812', pose: 'talk', at: STORE, turn: facing(STORE, SHOD), height: 1.69, wears: { hat: 'bare' },
    note: once('Каптенармус раздаёт с воза валенки и полушубки.', SOLDIER + '«Людей снабдили сапогами, валенками, полушубками» — Михайловский-Данилевский, ч. 3, с. 125. Кто раздавал, не сказано. ' + CAMP, SOLDIER_AT(), MD('125')),
    does: [{ act: 'write', holds: 'pen', for: 12, note: ours('Отмечает в списке, кому выдано.', 'Наше допущение.', MD('125')) }, { act: 'hand', holds: 'valenki', with: 'shod', for: 10, goal: 'Раздать до темноты.', note: once('Выдаёт валенки.', 'С. 125.', MD('125')) }] },
  { id: 'shod', space: 'street', dress: 'militia-1812', pose: 'stand', at: SHOD, turn: facing(SHOD, STORE), height: 1.62, palette: [0x6a5a48, 0x5e5448, 0x7a3a2a], wears: { coat: 'tulup', hat: 'lamb', feet: 'valenki', sash: 0x7a3a2a },
    note: once('Получил полушубок и валенки.', NOBODY + 'Овчины заготовляли с августа в пяти губерниях — с. 125. ' + CAMP, MD('125'), MILITIA_AT()),
    does: [{ act: 'dress', note: once('Запахивает новый полушубок.', 'С. 125.', MD('125')) }] },
  /* the singers: ordered to be heard on the road from the outposts */
  ...([[-6.0, 5.6, 0x5a3a26], [-5.3, 4.8, 0x7a5a36], [-4.4, 4.6, 0x3a2a20]] as const).map(([x, z], i): Figure => ({
    id: `singer-${i + 1}`, space: 'street', dress: 'grenadier-1812', pose: 'stand', at: [x, z], turn: facing([x, z], [-4.4, 6.2]), height: [1.58, 1.75, 1.67][i]!, ...(i === 1 ? { wears: { hat: 'bare' as const } } : {}),
    note: once(i === 1 ? 'Запевала роты.' : 'Ротный песенник.', SOLDIER + 'Людям велено «петь песни, сопровождаемые музыкою» — Михайловский-Данилевский, ч. 3, с. 77. Что пели, не записано.', SOLDIER_AT(), MD('77')),
    does: [{ act: 'sing', goal: 'Петь до приезда посла, чтобы слышал.', note: once(i === 1 ? 'Запевает.' : 'Подхватывает.', EVENING, MD('77')) }] })),
  /* the poet of the militia: the sheet on the log is his */
  { id: 'zhukovsky', space: 'street', dress: 'tailcoat-1820s', pose: 'sit', at: [FIRE[0] - 2.2, FIRE[1] - 1.12], turn: -90, height: 1.78, palette: [0x6e695e, 0x4a4640, 0xe6e0d2], wears: { coat: 'overcoat', color: 0x77725f, hat: 'forage', hatColor: 0x6e695e },
    note: once('В. А. Жуковский, поэт, в Московском ополчении. Ему 29 лет.', '«Автор писал эти стихи после отдачи Москвы, перед сражением при Тарутине, находясь в Московском Ополчении» — его примечание (т. 1, 1835, с. 289). У какого огня и в какой вечер он писал, неизвестно: место наше. Лицо пока собирательное.', at('zhukovsky-1835', 'т. 1, с. 221, 289')),
    does: [{ act: 'write', holds: 'pen', for: 20, goal: 'Вставит в стихи Кутузова, Ермолова, Раевского, Платова.', says: '«На поле бранном тишина; / Огни между шатрами…»', note: once('Пишет «Певца во стане русских воинов».', 'Т. 1, с. 221 и 289; что лист писался именно здесь, — наше.', at('zhukovsky-1835', 'т. 1, с. 221, 289')) },
      { act: 'look-out', at: [-2, 30], for: 9, note: ours('Смотрит на огни.', 'Огни — первая строка его стихов и строка источника о том же вечере (с. 76).', at('zhukovsky-1835', 'т. 1, с. 221'), MD('76')) }] },
  /* H-22: those whom the provinces sent to the field marshal, and an old man with a sabre too heavy for him */
  { id: 'deputy-noble', space: 'street', dress: 'frockcoat-19c', pose: 'stand', at: DEPUTY, turn: facing(DEPUTY, [3.2, 13.6]), height: 1.8, years: 46, palette: [0x2f4034, 0x8a8068, 0xe8e2d4], wears: { hat: 'tophat', hatColor: 0xcdc6b4, feet: 'boots' },
    note: once('Посланец губернского дворянства.', NOBODY + '«Из губерний являлись к нему от дворянского и купеческого сословий нарочные» — Михайловский-Данилевский, ч. 3, с. 127. Зелёное платье и белая шляпа — как у Пьера Безухова (Толстой); губерния не названа. ' + CAMP, MD('127')),
    does: [{ act: 'wait', with: 'officer-1', for: 16, goal: 'Дождётся приёма и спросит, что нужнее армии: сукно, хлеб или люди.', note: once('Ждёт, когда его позовут к фельдмаршалу.', 'С. 127; ожидание у избы наше.', MD('127')) },
      { act: 'talk', with: 'deputy-merchant', for: 12, says: '«Требуйте, Светлейший Князь, требуйте!»', note: once('Повторяет вполголоса, что скажет Кутузову.', 'Слова нарочных — с. 127; что он их повторял заранее, — наше.', MD('127')) }] },
  { id: 'deputy-merchant', space: 'street', dress: 'peasant-19c', pose: 'stand', at: MERCHANT, turn: facing(MERCHANT, DEPUTY), height: 1.7, years: 58, palette: [0x24303e, 0xd8ccb0, 0x3a2a22], wears: { coat: 'poddyovka', color: 0x24303e, hat: 'cap', hatColor: 0x20242a, sash: 0x6a2a24, feet: 'boots' },
    note: once('Посланец купцов того же города.', NOBODY + 'Нарочные «от дворянского и купеческого сословий» — Михайловский-Данилевский, ч. 3, с. 127. Долгополое платье — по общему типу. ' + CAMP, MD('127')),
    does: [{ act: 'listen', with: 'deputy-noble', for: 12, goal: 'Вернётся домой и скажет обществу, сколько собирать.', note: ours('Слушает и кивает.', 'Наше допущение: источник говорит, что приезжали, но не как ждали.', MD('127')) },
      { act: 'look-out', at: TRAY, for: 11, note: ours('Приглядывается к чужому товару у лотка.', 'Обозы купеческих обществ — с. 125—126; его любопытство наше.', MD('125–126')) }] },
  { id: 'old-noble', space: 'street', dress: 'militia-1812', pose: 'stand', at: OLD, turn: facing(OLD, [5.3, 11.6]), height: 1.66, years: 70, palette: [0x6e695e, 0x5e594e, 0x8a3a2a], wears: { sabre: true, feet: 'boots' },
    note: once('Дворянин семидесяти лет, вступил в ополчение.', NOBODY + '«Один 70-тилетний дворянин, вступивший в ополчение и представленный Князю Кутузову в Тарутине» — Михайловский-Данилевский, ч. 3, с. 112. Имени источник не даёт; платье ополченское, по Висковатову. ' + CAMP, MD('112'), MILITIA_AT()),
    does: [{ act: 'wait', with: 'kutuzov', for: 18, goal: 'Ждёт, когда его представят Кутузову.', says: '«Не сниму её, прежде чем не побываем в Париже!»', note: once('Стоит, хотя сабля тянет его к земле.', '«…указывая на свою саблю, под тяжестью коей, казалось, он изнемогал» — с. 112.', MD('112')) }] },
  /* a boy who wants a pistol */
  { id: 'boy', space: 'street', dress: 'peasant-19c', pose: 'stand', at: [4.4, 4.4], turn: facing([4.4, 4.4], [6.4, 3.2]), height: 1.36, palette: [0xcfc4ae, 0x5a5048, 0xa03a2a], wears: { hat: 'cap' },
    note: once('Мальчик лет одиннадцати.', NOBODY + 'К Кутузову приходили дети «лет 10, 12-ти»: «не быв в состоянии, по слабости возраста, владеть ружьём, они обыкновенно просили фельдмаршала, называя его „дедушкою“, снабжать их пистолетами» (с. 128). Это было в Леташевке, куда главная квартира перейдёт через три дня; здесь он стоит по нашему допущению.', MD('128')),
    does: [{ act: 'look-out', with: 'sentry-1', goal: 'Попросит у «дедушки» пистолет: ружья ему не поднять.', note: once('Не сводит глаз с ружья часового.', 'С. 128; часовой и этот вечер — наше.', MD('128')) }] },
];

/** soldiers and militia off duty: their arms stand stacked by the fires, their packs are off, a forage cap in place of the kiver */
const ON_DUTY: ReadonlySet<string> = new Set(['sentry-1', 'sentry-2']);
const offDuty = (f: Figure): Figure => (f.dress === 'grenadier-1812' || f.dress === 'militia-1812') && !ON_DUTY.has(f.id)
  ? { ...f, wears: { ...(f.dress === 'grenadier-1812' ? { hat: 'forage' as const } : {}), ...f.wears, kit: 'off' },
    note: { ...f.note, ...('basis' in f.note ? { basis: `${f.note.basis} Вне строя: ружьё или пика, ранец и перевязи сняты${f.dress === 'grenadier-1812' ? ', вместо кивера фуражная шапка' : ''} — наше допущение.` } : {}) } } : f;
/** The camp of the scene, each at a doing, and those whom the sources add to it. Nobody who stood there is left out. */
export const atWork = (people: Figure[]): Figure[] => [...people.map((f) => (DAY[f.id] ? { ...f, ...DAY[f.id], ...(PLACE[f.id] ? { at: PLACE[f.id] } : {}) } : f)), ...NEWCOMERS].map(offDuty);
