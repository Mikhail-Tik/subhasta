/* Кабинет Д. И. Менделеева в казённой квартире здания Двенадцати коллегий (Петербургский университет): 17 февраля (1 марта)
   1869 года — дата листа «Опыт системы элементов, основанной на их атомном весе и химическом сходстве».

   Источники прочитаны 16 декабря 2026 года (заметка data/research/v66/mendeleev-1869.md): аннотации глав М. Кадзи и Н. Брукса (Oxford
   University Press, 2015, 2018) и статей в «Bulletin for the History of Chemistry», «Foundations of Chemistry», «Вестнике РФФИ» — по
   записям Crossref и OpenAlex; начало статьи И. С. Дмитриева (ВИЕТ, 2001, № 1, с. 31—32) — по тексту, проиндексированному OpenAlex;
   записи Метрополитен-музея. Сведения о квартире (1866—1890) и о кабинете, воссозданном в музее по фотографиям, взяты из
   исследовательской базы проекта (astra_phase4, отметка S); при проверке страница музея не перечитана.

   Чего нет. Описи кабинета 1869 года, его обмеров и фотографий того года мы не читали: комната, мебель, окна на Неву — реконструкция,
   и сцена так её и называет. О карточках Менделеев написал сам, но поздно и без даты («Основы химии», англ. изд. 1905, т. II,
   гл. XV, прим. 15a); «пасьянс» именно 17 февраля — версия историка Б. М. Кедрова (1958). «Сон» — рассказ А. А. Иностранцева через полвека. Самого Менделеева в сцене нет: лица именованных людей не рисуются. */

import type { FabricPart, RoomScene, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'S'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the rooms, reconstruction: the study (south, its windows to the Neva) and the anteroom (north) ———— */
const T = 0.8, H = 4.2;                                   // the old walls are thick; the height of the rooms: reconstruction
const X0 = -3.5, X1 = 3.5;                                // inner faces, east-west
const S0 = -2.8, S1 = 2.8;                                // the study, north-south
const A0 = -6.2, A1 = -3.1;                               // the anteroom
const SILL = 0.8, WIN = 2.4;

type Opening = [number, number, 'window' | 'door'];
/** A wall along x (fixed z) or along z (fixed x), cut by its windows and doors. */
function wall(axis: 'x' | 'z', fixed: number, from: number, to: number, thick: number, openings: Opening[]): FabricPart[] {
  const parts: FabricPart[] = [];
  const piece = (a: number, b: number, y0: number, y1: number, material: FabricPart['material'], th = thick, glow?: number) => {
    if (b - a < 0.01 || y1 - y0 < 0.01) return;
    const c = (a + b) / 2, len = b - a;
    parts.push(axis === 'x'
      ? { kind: 'box', at: [c, y0, fixed], size: [len, y1 - y0, th], material, ...(glow ? { glow } : {}) }
      : { kind: 'box', at: [fixed, y0, c], size: [th, y1 - y0, len], material, ...(glow ? { glow } : {}) });
  };
  let cursor = from;
  for (const [c, w, kind] of [...openings].sort((a, b) => a[0] - b[0])) {
    const a = c - w / 2, b = c + w / 2;
    piece(cursor, a, 0, H, 'wallpaper');
    if (kind === 'window') {
      piece(a, b, 0, SILL, 'wallpaper');
      piece(a, b, SILL + WIN, H, 'wallpaper');
      piece(a, b, SILL, SILL + WIN, 'glass', 0.06, 1);
      piece(a - 0.05, b + 0.05, SILL - 0.05, SILL, 'oak', thick + 0.1);
    } else {
      piece(a, b, 2.4, H, 'wallpaper');
      piece(a + 0.45, b, 0, 2.4, 'oak', 0.06);                // the leaf stands half open
    }
    cursor = b;
  }
  piece(cursor, to, 0, H, 'wallpaper');
  return parts;
}

const desk = { x: 0.6, z: 0.9, w: 1.6, d: 0.8, top: 0.76 };
const side = { x: 3.0, z: -0.7, w: 0.6, d: 2.2, top: 0.76 };
const legs = (cx: number, cz: number, w: number, d: number, h: number): FabricPart[] =>
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => ({ kind: 'box' as const, at: [cx + sx! * (w / 2 - 0.05), 0, cz + sz! * (d / 2 - 0.05)] as [number, number, number], size: [0.06, h, 0.06] as [number, number, number], material: 'oak' as const }));

const fabric: FabricPart[] = [
  /* the stone under the floor, and the parquet of both rooms */
  { kind: 'box', at: [0, -0.4, -1.7], size: [X1 - X0 + 2 * T + 1, 0.4, S1 - A0 + 2 * T + 1], material: 'stone' },
  { kind: 'box', at: [0, -0.02, 0], size: [X1 - X0, 0.02, S1 - S0], material: 'parquet' },
  { kind: 'box', at: [0, -0.02, (A0 + A1) / 2], size: [X1 - X0, 0.02, A1 - A0], material: 'parquet' },
  /* the outer walls: two windows of the study to the south (the Neva side), one of the anteroom to the east */
  ...wall('x', S1 + T / 2, X0 - T, X1 + T, T, [[-1.6, 1.3, 'window'], [1.6, 1.3, 'window']]),
  ...wall('x', A0 - T / 2, X0 - T, X1 + T, T, []),
  ...wall('z', X0 - T / 2, A0, S1, T, []),
  ...wall('z', X1 + T / 2, A0, S1, T, [[-4.6, 1.2, 'window']]),
  /* the partition between the study and the anteroom, its door at the west end */
  ...wall('x', (S0 + A1) / 2, X0, X1, S0 - A1, [[-2.4, 1.0, 'door']]),
  /* the ceilings, plaster */
  { kind: 'box', at: [0, H, 0], size: [X1 - X0, 0.15, S1 - S0], material: 'plaster' },
  { kind: 'box', at: [0, H, (A0 + A1) / 2], size: [X1 - X0, 0.15, A1 - A0], material: 'plaster' },
  /* the writing desk: oak top on two pedestals of drawers */
  { kind: 'box', at: [desk.x, desk.top - 0.04, desk.z], size: [desk.w, 0.04, desk.d], material: 'oak' },
  { kind: 'box', at: [desk.x - 0.55, 0, desk.z], size: [0.45, desk.top - 0.04, desk.d - 0.06], material: 'oak' },
  { kind: 'box', at: [desk.x + 0.55, 0, desk.z], size: [0.45, desk.top - 0.04, desk.d - 0.06], material: 'oak' },
  { kind: 'box', at: [desk.x, desk.top - 0.035, desk.z], size: [desk.w - 0.2, 0.006, desk.d - 0.2], material: 'cloth' },
  /* the chair at the desk */
  { kind: 'box', at: [desk.x, 0.44, desk.z - 0.75], size: [0.48, 0.05, 0.46], material: 'oak' },
  ...legs(desk.x, desk.z - 0.75, 0.48, 0.46, 0.44),
  { kind: 'box', at: [desk.x, 0.49, desk.z - 0.97], size: [0.48, 0.5, 0.04], material: 'oak' },
  /* the side table by the east wall, for the balance and the phials */
  { kind: 'box', at: [side.x, side.top - 0.04, side.z], size: [side.w, 0.04, side.d], material: 'board' },
  ...legs(side.x, side.z, side.w, side.d, side.top - 0.04),
  /* the bookcase by the west wall: a low cupboard, shelves above, rows of spines */
  { kind: 'box', at: [-3.2, 0, 1.4], size: [0.55, 0.9, 1.9], material: 'oak' },
  { kind: 'box', at: [-3.32, 0.9, 1.4], size: [0.32, 1.6, 1.9], material: 'oak' },
  /* B-32: the books' backs on four shelves (rows of 35 cm from 1.05 m, as the material's own) — not pages of handwriting */
  { kind: 'box', at: [-3.2, 1.05, 1.4], size: [0.04, 1.4, 1.8], material: 'books' },
  /* the tiled stove in the north-east corner */
  { kind: 'box', at: [3.0, 0, -2.35], size: [1.0, 2.9, 0.9], material: 'tile' },
  { kind: 'box', at: [3.0, 2.9, -2.35], size: [1.1, 0.15, 1.0], material: 'tile' },
  { kind: 'box', at: [2.48, 0.35, -2.35], size: [0.04, 0.35, 0.3], material: 'iron' },
  /* the anteroom: a coat rack and a bench */
  { kind: 'box', at: [2.8, 0, -5.9], size: [1.2, 0.45, 0.4], material: 'oak' },
  { kind: 'box', at: [-3.35, 1.6, -5.0], size: [0.1, 0.12, 1.4], material: 'oak' },
  { kind: 'box', at: [-3.3, 1.0, -5.0], size: [0.08, 0.7, 0.5], material: 'cloth' },
];

export const mendeleev1869: RoomScene = {
  schemaVersion: '2.18',
  id: 'mendeleev-1869',
  place: 'Петербург',
  title: 'Кабинет Менделеева',
  year: 1869,
  date: '1869-03-01',
  hour: 13,
  lat: 59.9415,
  lng: 30.2995,
  calendar: 'julian',
  dateLine: '17 февраля (1 марта) 1869 года',
  person: { name: 'Дмитрий Иванович Менделеев', life: 'профессор Петербургского университета' },
  lede: yes('Здание Двенадцати коллегий, казённая квартира профессора Менделеева. На листе, помеченном 17 февраля 1869 года, элементы выстраиваются в систему.',
    at('mflat', 'казённая квартира в здании Двенадцати коллегий, 1866—1890'), at('kajibrooks', 'аннотация главы: дата первой таблицы')),
  spaces: [
    { id: 'study', name: 'Кабинет', kind: 'interior', bounds: [X0 + 0.35, X1 - 0.35, S0 + 0.3, S1 - 0.35], ceiling: H,
      blocks: [[desk.x - desk.w / 2, desk.x + desk.w / 2, desk.z - desk.d / 2 - 0.55, desk.z + desk.d / 2], [side.x - 0.4, X1, side.z - side.d / 2, side.z + side.d / 2],
        [2.45, X1, S0, -1.85], [X0, -2.9, 0.4, 2.4]],
      eye: [-2.2, 1.7, -1.9], aim: [0.6, 1.0, 1.0], fov: 58, doors: [{ to: 'hall', at: [-2.4, S0 + 0.3], label: 'В переднюю' }] },
    { id: 'hall', name: 'Передняя', kind: 'interior', bounds: [X0 + 0.35, X1 - 0.35, A0 + 0.35, A1 - 0.3], ceiling: H,
      blocks: [[2.2, X1, A0, -5.65]],
      eye: [2.4, 1.7, -4.4], aim: [-2.4, 1.4, -3.0], fov: 58, doors: [{ to: 'study', at: [-2.4, A1 - 0.3], label: 'В кабинет' }] },
  ],
  fabric: {
    parts: fabric,
    measure: ours('Мер кабинета 1869 года мы не нашли. Достоверно место: казённая квартира в здании Двенадцати коллегий; комната, мебель и окна — реконструкция.',
      'Квартира и годы жизни в ней (1866—1890) — по странице Музея-архива Д. И. Менделеева СПбГУ в исследовательской базе проекта; кабинет в музее воссоздан по архивным фотографиям, год которых нами не установлен.',
      at('mflat', 'казённая квартира; кабинет воссоздан по архивным фотографиям')),
    reconstructed: [
      'Кабинет 7 × 5,6 м и передняя 7 × 3,1 м, высота 4,2 м, стены 0,8 м — допущение для здания XVIII века; обмеров квартиры мы не читали.',
      'Окна кабинета на юг, к Неве, — допущение: музей-архив стоит у южного конца здания (Менделеевская линия, 2), но куда смотрели окна кабинета в 1869 году, не установлено.',
      'Письменный стол, кресло, книжный шкаф, боковой стол и изразцовая печь — по общему облику петербургского кабинета 1860-х годов, не по описи.',
      'Обои, паркет и цвет сукна на столе — допущение.',
      'Час (13:00) выбран для света; погода 17 февраля 1869 года по дневной записи нами не найдена, поэтому температуры сцена не называет, а снег за окнами — допущение по времени года.',
    ],
  },
  items: [
    {
      id: 'sheet', name: 'Лист «Опыт системы элементов»', shape: 'manuscript', space: 'study', at: [0.35, desk.top, 0.85], lenses: ['history', 'science'], feel: 'paper',
      caption: yes('Лист «Опыт системы элементов, основанной на их атомном весе и химическом сходстве» помечен 17 февраля (1 марта) 1869 года.',
        at('kajibrooks', 'аннотация главы: An Attempt at a System of the Elements…, dated February 17, 1869')),
      detail: yes('Бумаги, связанные с первой таблицей, историк Б. М. Кедров нашёл в Музее Менделеева в конце 1940-х годов; его книга «День одного великого открытия» вышла в 1958 году.',
        at('kaji2018', 'аннотация главы')),
      action: { verb: 'Поставить дату', done: 'Лист датирован', states: 2 },
    },
    {
      id: 'cards', name: 'Карточки элементов', shape: 'cards', space: 'study', at: [1.0, desk.top, 1.0], lenses: ['science', 'art'], feel: 'paper',
      caption: once('О карточках Менделеев написал сам: на каждой элемент, его атомный вес и главные свойства. Дня он не назвал, а раскладка за один день — версия историка Б. М. Кедрова (1958), её оспаривают.',
        'Слова Менделеева поздние: они есть в английском издании «Основ химии» 1905 года (т. II, гл. XV, прим. 15a, с. 30—31), а в изданиях 1891 и 1897 годов их нет. Сами карточки не найдены. Раскладка именно 17 февраля — реконструкция Б. М. Кедрова («День одного великого открытия», 1958) по изложению И. С. Дмитриева (ВИЕТ, 2001, № 1, с. 31—32) и М. Кадзи (2018).',
        at('principles1905', 'vol. II, ch. XV, note 15a, p. 30—31', 'V'), at('dmitriev2001', 'с. 31—32'), at('kaji2018', 'аннотация главы')),
      detail: yes('Сомнения в выводах Кедрова высказал в 1970-х годах А. А. Макареня; в 1990 году Д. Н. Трифонов разобрал версию Кедрова целиком и предложил свою.',
        at('dmitriev2001', 'с. 32'), at('kaji2018', 'аннотация главы')),
      action: { verb: 'Разложить карточки', done: 'Карточки в таблице', states: 2 },
    },
    {
      id: 'journal', name: 'Журнал Русского химического общества', shape: 'books', space: 'study', at: [-0.05, desk.top, 1.1], turn: 15, lenses: ['history', 'society'], feel: 'paper',
      caption: yes('Статья «Соотношение свойств с атомным весом элементов» вышла в мае 1869 года, в сдвоенном выпуске первого тома журнала общества.',
        at('kajibrooks', 'аннотация главы: Paper I, the second/third combined issue of the first volume, May')),
      action: { verb: 'Открыть журнал', done: 'Журнал открыт', states: 2 },
    },
    {
      id: 'textbook', name: '«Основы химии»', shape: 'books', space: 'study', at: [-3.2, 0.9, 1.6], turn: 90, lenses: ['science', 'history'], feel: 'paper',
      caption: yes('«Основы химии» — учебник Менделеева. По М. Кадзи, понятие об элементе, выработанное в этой книге, помогло открыть закон.',
        at('kaji2002', 'аннотация статьи')),
    },
    {
      id: 'phials', name: 'Склянки с простыми телами', shape: 'flasks', space: 'study', at: [side.x, side.top, -1.45], turn: 90, lenses: ['science'], feel: 'glass',
      caption: yes('Элемент Менделеев понимал как устойчивую ступень вещества, не обязательно опираясь на умозрительную гипотезу атома.',
        at('kaji2002', 'аннотация статьи')),
    },
    {
      id: 'balance', name: 'Весы', shape: 'balance', space: 'study', at: [side.x, side.top, -0.35], turn: 90, lenses: ['science', 'society'], feel: 'metal',
      caption: ours('Система стоит на атомных весах, а их находят взвешиванием. Весы на этом столе — наше допущение: описи кабинета мы не нашли.',
        'Название листа — «основанной на их атомном весе» (Kaji, Brooks 2015); весы в кабинете 1869 года — допущение.',
        at('kajibrooks', 'аннотация главы')),
      action: { verb: 'Положить навеску', done: 'Чаша опустилась', states: 2 },
    },
    {
      id: 'barometer', name: 'Барометр', shape: 'barometer', space: 'study', at: [X0 + 0.05, 1.1, -1.0], turn: 90, lenses: ['science'], feel: 'glass',
      caption: ours('Барометр на стене — допущение для кабинета химика. Был ли он здесь в 1869 году, наши источники не говорят.',
        'Барометры названы в задании автора проекта; ни описи кабинета, ни фотографии 1869 года мы не прочитали.'),
    },
    {
      id: 'inkwell', name: 'Чернильница', shape: 'inkwell', space: 'study', at: [1.25, desk.top, 0.62], lenses: ['history', 'art'], feel: 'glass',
      caption: yes('Кедров восстанавливал день открытия по наброскам, письмам и рукописям самого Менделеева.',
        at('dmitriev2001', 'с. 32')),
    },
  ],
  quest: {
    title: 'Пасьянс или работа мысли',
    steps: [
      { prompt: 'Найдите на столе лист с датой.', need: { looked: 'sheet' },
        reveal: yes('17 февраля по старому стилю — 1 марта по новому. Бумаги этого дня хранит Музей-архив Менделеева в университете.',
          at('kajibrooks', 'аннотация главы'), at('kaji2018', 'аннотация главы'), at('dmitriev2001', 'с. 32: Музей-архив Д. И. Менделеева Санкт-Петербургского университета')) },
      { prompt: 'Разложите карточки элементов.', need: { item: 'cards', state: 1 },
        reveal: yes('И. С. Дмитриев (2001), вслед за Д. Н. Трифоновым (1990), спорит с Кедровым: закон — итог напряжённой работы мысли, а не удачной раскладки карточек.',
          at('dmitriev2001', 'с. 31—32')) },
      { prompt: 'Включите линзу «Наука»: что умеет система, кроме порядка?', need: { lens: 'science' },
        reveal: yes('Система не только упорядочивает известное: в 1871 году Менделеев подробно описал по ней свойства трёх ещё не открытых элементов.',
          at('stewart2018', 'аннотация статьи')) },
    ],
    finale: yes('6 (18) марта 1869 года доклад Менделеева в Русском химическом обществе прочитал Н. А. Меншуткин: автор в эти дни объезжал сыроварни.',
      at('kajibrooks', 'аннотация главы')),
  },
  eggs: [
    { id: 'nap', item: 'cards', title: 'Сон, которого нет в документах',
      reveal: once('Таблица, увиденная во сне, — легенда. Её записал геолог А. А. Иностранцев через полвека, а сам Менделеев о сне не упоминал. У Кедрова «инсайт во время дневного сна» — реконструкция историка.',
        'Рассказ Иностранцева (Воспоминания, писаны в 1919 году; СПб., 1998, с. 144) известен нам по И. С. Дмитриеву (2019, с. 20—21); версия Б. М. Кедрова (1958) — по его же статье (ВИЕТ, 2001, № 1, с. 32).',
        at('dmitriev2019', 'с. 20—21'), at('dmitriev2001', 'с. 32')) },
    { id: 'tabled', item: 'journal', title: 'Доклад отложили',
      reveal: yes('На заседании 6 марта члены общества решили доклад не обсуждать и отложили его до следующего собрания.',
        at('kajibrooks', 'аннотация главы')) },
    { id: 'icon', item: 'sheet', title: 'Таблица как образ',
      reveal: yes('Таблицу узнают во всём мире, и она стала символом науки, пишет химик Мартин Поляков; её рисуют на сотни ладов.',
        at('poliakoff2019', 'аннотация статьи')) },
  ],
  horizon: {
    then: yes('В ноябре 1868 года министерство народного просвещения утвердило устав Русского химического общества; Менделеев — среди учредителей.',
      at('tsivadze2019', 'аннотация статьи')),
    today: {
      ...yes('Квартира, где семья Менделеевых жила с 1866 по 1890 год, — Музей-архив Д. И. Менделеева СПбГУ. 2019 год ООН объявила Международным годом периодической таблицы.',
        at('mflat', 'казённая квартира, 1866—1890; музей-архив'), at('tsivadze2019', 'аннотация статьи')),
      asof: '2019',
    },
    vector: {
      forecast: yes('В 1871 году Менделеев подробно предсказал свойства трёх неизвестных элементов; ещё одиннадцать предсказаний он дал без развёрнутых описаний.',
        at('stewart2018', 'аннотация статьи')),
      outcome: yes('Три элемента нашли: галлий — в 1875, скандий — в 1879, германий — в 1886 году. Итог удач и промахов историки сводят в пользу Менделеева.',
        at('rodgers2019', 'аннотация главы'), at('stewart2018', 'аннотация статьи')),
    },
  },
  sametime: [
    { id: 'society', date: '1868-11', place: 'Петербург',
      line: yes('Утверждён устав Русского химического общества; Менделеев — один из его учредителей.', at('tsivadze2019', 'аннотация статьи')) },
    { id: 'paper', date: '1869-05', place: 'Петербург',
      line: yes('В журнале общества напечатана первая статья Менделеева о системе элементов.', at('kajibrooks', 'аннотация главы')) },
    { id: 'volumes', date: '1869-08', place: 'Москва, II съезд русских естествоиспытателей',
      line: yes('Менделеев читает доклад «Об атомных объёмах простых тел»: регулярности объёмов подкрепляют новый закон.', at('girolami2019', 'аннотация статьи')) },
    { id: 'suez', date: '1869', place: 'Суэц',
      line: yes('Суэцкий канал завершён. Бронзовая медаль Э. Тротена в честь этого события хранится в Метрополитен-музее.', at('metsuez', '07.279.2')) },
  ],
  sound: [
    { id: 'quill', space: 'study', gain: 0.4, note: ours('Скрип пера по листу.', 'Наброски и рукописи Менделеева (Дмитриев 2001, с. 32); звук синтезирован.') },
    { id: 'clock', space: 'study', gain: 0.3, note: ours('Ход часов в тихой комнате.', 'Часы в кабинете — допущение; звук синтезирован.') },
    { id: 'fire', space: 'study', gain: 0.25, note: ours('Потрескивание дров в изразцовой печи.', 'Печь — допущение для петербургской квартиры в феврале; звук синтезирован.') },
    { id: 'wind', space: '*', gain: 0.3, note: ours('Ветер с Невы за двойными рамами.', 'Окна к Неве — допущение (см. «Реконструировано»); погода дня не найдена.') },
    { id: 'steps', space: 'hall', gain: 0.4, note: ours('Шаги прислуги по паркету передней.', 'Прислуга в квартире профессора — допущение; звук синтезирован.') },
  ],
  people: [
    { id: 'student', space: 'study', dress: 'frockcoat-19c', pose: 'read', at: [-1.4, 2.0], turn: 160, palette: [0x2b2b27, 0x1a1a18, 0xe2dccd], height: 1.74,
      note: ours('Студент в сюртуке читает у окна.',
        'Покрой и цвет — по двубортному шерстяному костюму ок. 1863 года (The Metropolitan Museum of Art, 1983.7.1a–c); фотографии петербургских студентов 1860-х годов нами не сверены.',
        at('metsuit1863', '1983.7.1a–c')) },
    { id: 'stoker', space: 'study', dress: 'worker-19c', pose: 'work', at: [2.1, -2.15], turn: 90, palette: [0xe3c9a9, 0x6b5a48, 0xbd573f], height: 1.68,
      note: ours('Прислуга подкладывает дрова в печь.',
        'Фартук небелёного льна с красной вышивкой — по русскому фартуку 1830—1870 годов (The Metropolitan Museum of Art, 2009.300.2718); работа у печи — допущение.',
        at('metapron', '2009.300.2718')) },
    { id: 'servant', space: 'hall', dress: 'worker-19c', pose: 'carry', at: [1.6, -4.6], path: [[1.6, -4.6], [-1.8, -4.6], [-1.8, -3.8]],
      palette: [0x6b5a48, 0xe3c9a9, 0xbd573f], height: 1.7,
      note: ours('Слуга несёт в кабинет почту и газеты.',
        'Одежда — по русскому фартуку 1830—1870 годов (The Metropolitan Museum of Art, 2009.300.2718); кто служил в квартире в 1869 году, не установлено.',
        at('metapron', '2009.300.2718')) },
  ],
  view: 'river',
  sources: [
    { id: 'kajibrooks', sourceType: 'academic_monograph', authorOrInstitution: 'Masanori Kaji, Nathan Brooks',
      title: 'The Early Response to Mendeleev’s Periodic System in Russia // Early Responses to the Periodic System / ed. M. Kaji, H. Kragh, G. Palló. Oxford: Oxford University Press',
      year: 2015, note: 'DOI 10.1093/oso/9780190200077.003.0009; прочитана аннотация главы (Crossref, OpenAlex), 16.12.2026.' },
    { id: 'principles1905', sourceType: 'academic_monograph', authorOrInstitution: 'D. Mendeléeff', title: 'The Principles of Chemistry. 3rd English edition, translated from the Russian (7th edition). Vol. II. London: Longmans, Green, and Co.', year: 1905,
      note: 'Прочитано примечание 15a к гл. XV, с. 30—31, по скану, декабрь 2026.',
      url: 'https://archive.org/details/ThePrinciplesOfChemistryAnAttemptTowardsTheChemicalConceptionOfAether' },
    { id: 'dmitriev2019', sourceType: 'academic_monograph', authorOrInstitution: 'И. С. Дмитриев', title: 'Менделеев: путь к закону. С. 5—23', year: 2019, note: 'Прочитано по тексту, извлечённому из файла.', url: 'http://org321-5.chem.msu.ru/rus/sirius/mendeleev-stamps.pdf' },
    { id: 'kaji2018', sourceType: 'academic_monograph', authorOrInstitution: 'Masanori Kaji',
      title: 'The Origin of Mendeleev’s Discovery of the Periodic System // Mendeleev to Oganesson / ed. E. Scerri, G. Restrepo. Oxford: Oxford University Press',
      year: 2018, note: 'DOI 10.1093/oso/9780190668532.003.0015; прочитана аннотация главы (Crossref), 16.12.2026.' },
    { id: 'kaji2002', sourceType: 'academic_monograph', authorOrInstitution: 'Masanori Kaji',
      title: 'D. I. Mendeleev’s Concept of Chemical Elements and The Principles of Chemistry // Bulletin for the History of Chemistry. Vol. 27, no. 1. P. 4—16',
      year: 2002, note: 'DOI 10.70359/bhc2002v027p004; прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'dmitriev2001', sourceType: 'academic_monograph', authorOrInstitution: 'И. С. Дмитриев',
      title: 'Научное открытие in statu nascendi: Периодический закон Д. И. Менделеева // Вопросы истории естествознания и техники. 2001. № 1. С. 31—82',
      year: 2001, note: 'Прочитано начало статьи (с. 31—32) по тексту, проиндексированному OpenAlex (W1528712384), 16.12.2026.' },
    { id: 'tsivadze2019', sourceType: 'academic_monograph', authorOrInstitution: 'А. Ю. Цивадзе',
      title: 'Periodic Law, Mendeleev Society and Mendeleev Congresses // Вестник РФФИ. 2019. № 1 (101). С. 17—24',
      year: 2019, note: 'DOI 10.22204/2410-4639-2019-101-01-17-24; прочитана аннотация (Crossref), 16.12.2026.' },
    { id: 'poliakoff2019', sourceType: 'academic_monograph', authorOrInstitution: 'Martyn Poliakoff',
      title: 'The Periodic Table: Icon and Inspiration // Вестник РФФИ. 2019. № 1 (101). С. 25—38',
      year: 2019, note: 'DOI 10.22204/2410-4639-2019-101-01-25-38; прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'stewart2018', sourceType: 'academic_monograph', authorOrInstitution: 'Philip J. Stewart',
      title: 'Mendeleev’s Predictions: Success and Failure // Foundations of Chemistry. 2019. Vol. 21, no. 1. P. 3—9',
      year: 2018, note: 'DOI 10.1007/s10698-018-9312-0 (опубликована в сети 5 апреля 2018 г.); прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'rodgers2019', sourceType: 'academic_monograph', authorOrInstitution: 'Glen E. Rodgers',
      title: 'Mendeleev’s and Our Path to the Periodic Table: Mendeleev, Meyer, and Winkler // Traveling with the Atom: A Scientific Guide to Europe and Beyond. Cambridge: Royal Society of Chemistry. P. 447—473',
      year: 2019, note: 'DOI 10.1039/9781788015288-00447; прочитана аннотация главы (OpenAlex), 16.12.2026.' },
    { id: 'girolami2019', sourceType: 'academic_monograph', authorOrInstitution: 'Gregory S. Girolami, Vera V. Mainz',
      title: 'Mendeleev, Meyer, and Atomic Volumes: An Introduction to an English Translation of Mendeleev’s 1869 Article // Bulletin for the History of Chemistry. Vol. 44, no. 2. P. 100—108',
      year: 2019, note: 'DOI 10.70359/bhc2019v044p100; прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'mflat', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Санкт-Петербургский государственный университет, Музей-архив Д. И. Менделеева',
      title: 'Обзорная экскурсия по Музею-архиву Д. И. Менделеева (страница университета)',
      url: 'https://ex.spbu.ru/ekskursii/tpost/rmiz98cld1-obzornaya-ekskursiya-po-muzeyu-arhivu-d',
      note: 'Сведение из исследовательской базы проекта (data/research/astra_phase4/science.json, science-src-mflat, отметка S, страница открыта при сборке базы); 16 декабря 2026 г. узел из облака недоступен.' },
    { id: 'metsuez', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'E. Trotin. Complimentary Medal of Victor Emanuel, King of Italy, on the Completion of the Suez Canal, 1869. Bronze, diam. 52 mm. Acc. no. 07.279.2',
      url: 'https://www.metmuseum.org/art/collection/search/190550' },
    { id: 'metsuit1863', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art, Costume Institute',
      title: 'Suit, ca. 1863. American. Wool, silk. Acc. no. 1983.7.1a–c', url: 'https://www.metmuseum.org/art/collection/search/91983' },
    { id: 'metapron', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art, Costume Institute',
      title: 'Apron, 1830—70. Russian. Linen. Acc. no. 2009.300.2718', url: 'https://www.metmuseum.org/art/collection/search/157576' },
  ],
  weather: { cover: 0.7, falls: { kind: 'snow', k: 0.45 }, wind: { k: 0.4 }, snow: true,
    note: ours('Конец зимы: за окнами снег.', 'Записи о погоде 17 февраля (1 марта) 1869 года мы не нашли: снег дан по времени года в Петербурге.') },
  gaps: [
    'Опись кабинета 1869 года, его обмеры и фотографии того года нами не прочитаны: комната, мебель, барометр, весы и окна на Неву — реконструкция. По каким фотографиям какого года музей воссоздал кабинет, не установлено.',
    'Самого листа (факсимиле) мы не видели: перечень элементов и их атомные веса на карточках не воспроизводятся, карточки показаны без надписей.',
    'Слова Менделеева о карточках прочитаны в английском издании 1905 года, русского текста этого примечания мы не нашли. Воспоминаний Иностранцева о «сне» мы не читали, только их пересказ; обе истории даны с меткой «упоминается».',
    'Страница Президентской библиотеки о сдаче рукописи в набор (prlib.ru) при проверке не загрузилась; формула «сдана в набор» на экран не вынесена.',
    'Погода 17 февраля 1869 года по дневной записи не найдена — сцена не называет температуры, а снег за окнами — наше допущение по времени года.',
    'Учебник «Основы химии» показан как книга на полке: какие выпуски вышли к февралю 1869 года, по прочитанным источникам не уточнено.',
    'Химическая лаборатория университета и заседание Русского химического общества 6 (18) марта не показаны.',
  ],
};
