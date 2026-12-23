/* Круглый читальный зал Британского музея, Лондон, 1867 год: год, когда в Гамбурге выходит первый том «Капитала».

   Источники, прочитанные 16 декабря 2026 года: аннотации рецензируемых статей (метаданные OpenAlex и Crossref; DOI в записях
   библиотеки сцены) и записи открытого собрания Метрополитен-музея (их собственные карточки предметов). Страницы Британского музея и
   Библиотеки Конгресса при проверке не открылись (защитная страница Cloudflare, ответ 403), поэтому ни меры купола, ни план зала
   по их изданиям не сверены: зал построен как допущение и так и назван (fabric.measure, fabric.reconstructed, gaps).

   Карл Маркс в сцене не изображён: исследование К. Хиггинса (2017) по переписке, воспоминаниям и архиву музея подтверждает, что он
   работал в зале, но бывал там нерегулярно; «его место» — поздняя легенда, и сцена так её и называет. Текст — по Историко-культурному
   стандарту: факты, без оценок. */

import type { FabricPart, RoomScene, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the round room: every measure here is an assumption (fabric.reconstructed) ———— */
const R = 21.3;            // inner radius at the face of the bookcases (assumed: a dome of about 42.6 m)
const SHELF = 9;           // the bookcases' height, with two galleries
const DRUM = 20;           // the top of the drum with its windows, where the dome's steps begin
const deg = Math.PI / 180;
/** a box on the ring at bearing θ (degrees from north, clockwise), its depth along the radius: turn = 180 − θ (three.js about y) */
const ring = (theta: number, r: number, y: number, tangential: number, height: number, radial: number,
  material: FabricPart['material'], glow?: number): FabricPart =>
  ({ kind: 'box', at: [r * Math.sin(theta * deg), y, -r * Math.cos(theta * deg)], size: [tangential, height, radial], turn: 180 - theta, material, ...(glow ? { glow } : {}) });
const around = (n: number, f: (theta: number, i: number) => FabricPart | FabricPart[]): FabricPart[] =>
  Array.from({ length: n }, (_, i) => f((360 / n) * i, i)).flat();
const chord = (n: number, r: number) => 2 * r * Math.tan(Math.PI / n) + 0.05;

const DESKS = 16, DESK_IN = 8.5, DESK_OUT = 18.5;   // the readers' rows, radiating from the centre
const fabric: FabricPart[] = [
  /* the floor under all */
  { kind: 'box', at: [0, -0.06, 0], size: [2 * R + 6, 0.06, 2 * R + 6], material: 'parquet' },
  /* the bookcases round the wall, the books' backs on their face, two iron galleries */
  ...around(20, (t) => ring(t, R + 0.55, 0, chord(20, R + 0.55), SHELF + 1, 1.1, 'oak')),
  ...around(20, (t) => ring(t, R - 0.12, 0.1, chord(20, R - 0.12), SHELF - 0.2, 0.24, 'books')),
  ...around(20, (t) => [ring(t, R - 0.6, 3.0, chord(20, R - 0.6), 0.12, 0.9, 'iron'), ring(t, R - 0.6, 6.0, chord(20, R - 0.6), 0.12, 0.9, 'iron')]),
  /* the drum: piers and tall windows under the dome */
  ...around(20, (t, i) => i % 2
    ? [ring(t, R + 0.3, SHELF + 1, chord(20, R + 0.3), 1.2, 0.6, 'plaster'), ring(t, R + 0.3, SHELF + 2.2, chord(20, R + 0.3) - 0.4, 6.4, 0.08, 'glass', 1),
      ring(t, R + 0.3, SHELF + 8.6, chord(20, R + 0.3), DRUM - SHELF - 8.6, 0.6, 'plaster')]
    : ring(t, R + 0.3, SHELF + 1, chord(20, R + 0.3), DRUM - SHELF - 1, 0.6, 'plaster')),
  /* the dome in four stepped rings seen from below, and the light at its crown */
  ...[0, 1, 2, 3].flatMap((b) => {
    const outer = R + 0.3 - b * 3.8, inner = outer - 3.8, mid = (outer + inner) / 2;
    return around(16, (t) => ring(t + (b % 2) * 11.25, mid, DRUM + b * 2.5, chord(16, outer), 2.5, 3.8, 'plaster'));
  }),
  { kind: 'cylinder', at: [0, DRUM + 10, 0], size: [R + 0.3 - 4 * 3.8 + 0.6, 0.2, R + 0.3 - 4 * 3.8 + 0.6], material: 'glass', glow: 1 },
  { kind: 'cylinder', at: [0, DRUM + 10.2, 0], size: [16, 1.2, 16], material: 'roof' },
  /* the superintendent's dais in the centre and the two rings of catalogue desks round it */
  { kind: 'cylinder', at: [0, 0, 0], size: [6, 1.2, 6], material: 'oak' },
  { kind: 'cylinder', at: [0, 1.2, 0], size: [3.2, 0.9, 3.2], material: 'oak' },
  ...around(12, (t) => ring(t + 15, 5.0, 0, chord(12, 5.0) - 0.9, 0.9, 0.8, 'oak')),
  ...around(12, (t) => ring(t, 6.8, 0, chord(12, 6.8) - 1.0, 0.9, 0.8, 'oak')),
  /* the readers' rows: a long desk and a low screen down its middle */
  ...around(DESKS, (t) => [
    ring(t, (DESK_IN + DESK_OUT) / 2, 0, 1.5, 0.76, DESK_OUT - DESK_IN, 'oak'),
    ring(t, (DESK_IN + DESK_OUT) / 2, 0.76, 0.06, 0.38, DESK_OUT - DESK_IN - 0.2, 'board'),
  ]),
];

/* where the things stand: the row due south (bearing 180°) runs along +z at x = 0, its top at 0.76 m */
const ROW = 0.76;
/** a reader's place beside the row at bearing θ (degrees), r metres out from the centre, on its left (−1) or right (+1) side, facing it */
const seat = (theta: number, r: number, side: -1 | 1): { at: [number, number]; turn: number } => {
  const c = Math.cos(theta * deg), s = Math.sin(theta * deg);
  return { at: [Math.round((r * s + side * 1.05 * c) * 100) / 100, Math.round((-r * c + side * 1.05 * s) * 100) / 100], turn: Math.round((Math.atan2(side * c, side * s) * 180) / Math.PI) };
};
const READERS = 'Читатели в зале — допущение: зал был полон читателей, но кто сидел в нём 15 октября 1867 года, не записано. Сюртук — по мужскому костюму 1867—1868 годов (The Met, C.I.51.114a–c) и гравюре «Безымянная и одинокая» (The Met, 2013.609.7).';

export const marxLondon: RoomScene = {
  schemaVersion: '2.18',
  id: 'marx-london',
  place: 'Лондон',
  title: 'Читальный зал Британского музея',
  year: 1867,
  date: '1867-10-15',
  hour: 11.5,
  lat: 51.5194,
  lng: -0.1269,
  calendar: 'gregorian',
  dateLine: '1867 год, Лондон',
  lede: yes('Круглый читальный зал Британского музея открыт в 1857 году. Здесь работал Карл Маркс; в 1867 году в Гамбурге вышел первый том его «Капитала».',
    at('reidy', 'аннотация: приглашения на завтрак по случаю открытия 2 мая 1857 г.', 'S'), at('higgins', 'аннотация', 'S'), at('heinrich', 'аннотация', 'S')),
  spaces: [
    { id: 'room', name: 'Читальный зал', kind: 'interior', bounds: [-14.2, 14.2, -14.2, 14.2], ceiling: 19,
      blocks: [[-3.4, 3.4, -3.4, 3.4], [-0.8, 0.8, DESK_IN, DESK_OUT], [-0.8, 0.8, -DESK_OUT, -DESK_IN], [DESK_IN, DESK_OUT, -0.8, 0.8], [-DESK_OUT, -DESK_IN, -0.8, 0.8]],
      eye: [-2.5, 1.7, 12.7], aim: [0, 6, -2], fov: 62, doors: [] },
  ],
  fabric: {
    parts: fabric,
    measure: ours('Круглый зал под куполом, книжные шкафы с галереями по стене, кафедра в центре и ряды столов, расходящиеся лучами, построены по описаниям зала приблизительно: меры купола при проверке по изданию не сверены.',
      'Зал задуман А. Паницци и архитектором С. Смерком (Reidy 1979, аннотация); план и меры в прочитанных источниках не приводятся. Диаметр около 42,6 м и высота около 32 м — общеизвестные цифры, к сверке по изданию Британского музея.',
      at('reidy', 'аннотация: планы зала, предложенные Паницци и Смерком', 'S')),
    reconstructed: [
      'Внутренний диаметр 42,6 м (140 футов) — допущение к сверке; страница Британского музея о зале при проверке не открылась.',
      'Высота: шкафы 9 м с двумя железными галереями, барабан с окнами до 20 м, купол четырьмя ступенями до 30 м; в действительности купол гладкий, ступени — упрощение движка.',
      'Шестнадцать лучей читательских столов, два кольца каталожных столов и кафедра в центре — по общему описанию зала, без плана.',
      'Свет из окон барабана и фонаря купола; было ли в 1867 году газовое или иное искусственное освещение, не сверено, поэтому лампы не показаны.',
      'Паркетный пол и цвет шкафов — допущение. Корешки книг на полках — общий вид переплётов XIX века (кожа, сафьян, коленкор, золото на корешке), не опись справочного фонда.',
      'День 15 октября 1867 года и час (11:30) выбраны для света; документ, который поставил бы Маркса в зал в этот день, не найден.',
    ],
  },
  items: [
    {
      id: 'desk', name: 'Место читателя', shape: 'desk', space: 'room', at: [-3.2, 0, 13.6], turn: 191, feel: 'wood', lenses: ['history', 'society'],
      caption: yes('Маркс здесь работал — это подтверждают его письма, воспоминания и архив музея. Но бывал он в зале нерегулярно.', at('higgins', 'аннотация', 'S')),
      detail: yes('К. Хиггинс (2017) сверил переписку Маркса, воспоминания современников и документы архива Британского музея: посещения были, но с перерывами. Привычная картина «Маркс каждый день в читальне» с фактами расходится.',
        at('higgins', 'аннотация', 'S')),
    },
    {
      id: 'shelves', name: 'Справочные книги', shape: 'books', space: 'room', at: [0.35, ROW, 17.2], feel: 'paper', lenses: ['science', 'society'],
      caption: once('Справочники стоят на открытых полках зала: читатель берёт их сам и сам ставит на место.',
        'Так порядок описан в 1905 году (The Library, с. 304); для 1867 года он по документу не сверен. Печатный список справочных книг зала существовал уже в 1859 году (Notes and Queries, заглавие заметки).',
        at('library1905', 'с. 304: начало статьи', 'S'), at('nq1859', 'заглавие заметки', 'S')),
      detail: yes('По подсчёту журнала The Library (1905), на открытых полках зала около двадцати тысяч томов справочной литературы; остальные книги приносят в зал из хранилища.',
        at('library1905', 'с. 304: начало статьи', 'S')),
      action: { verb: 'Открыть справочник', done: 'Книга открыта', states: 2 },
    },
    {
      id: 'catalogue', name: 'Каталог', shape: 'books', space: 'room', at: [0, 0.9, 6.8], feel: 'paper', lenses: ['science', 'history'],
      caption: yes('Правила каталога и порядок зала — дело Антонио Паницци, с 1856 года главного библиотекаря музея.', at('sardo', 'аннотация', 'S'), at('gambari', 'аннотация', 'S')),
      detail: yes('Паницци приехал в Лондон в 1823 году политическим эмигрантом из Италии. Его новшества в библиотеке Британского музея касались прежде всего управления читальным залом и правил нового печатного каталога.',
        at('gambari', 'аннотация', 'S'), at('sardo', 'аннотация', 'S')),
      action: { verb: 'Открыть том каталога', done: 'Том открыт', states: 2 },
    },
    {
      id: 'register', name: 'Книга подписей', shape: 'manuscript', space: 'room', at: [-1.9, 1.2, 1.9], turn: 225, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('В первый приход читатель расписывается в книге и пишет свой адрес; клерк заносит его имя в реестр читателей.', at('date1994', 'аннотация', 'S')),
      detail: yes('В архиве Британского музея сохранились две серии книг читального зала: «Реестр имён читателей» — по алфавиту и по годам, с датой заявления и номером, и «Подписи читателей» — по дням первого прихода.',
        at('date1994', 'аннотация', 'S')),
      action: { verb: 'Расписаться', done: 'Подпись поставлена', states: 2 },
    },
    {
      id: 'tickets', name: 'Читательские билеты', shape: 'cards', space: 'room', at: [1.9, 1.2, 1.9], turn: 135, feel: 'paper', lenses: ['society'],
      caption: yes('Билет в зал выдают по рекомендации: в реестре записано, кто рекомендовал нового читателя.', at('date1994', 'аннотация: запись 14 ноября 1861 г.', 'S')),
      action: { verb: 'Разложить билеты', done: 'Билеты по порядку', states: 2 },
    },
    {
      id: 'tribune', name: 'New-York Daily Tribune', shape: 'newspaper', space: 'room', at: [0.35, ROW, 10.6], feel: 'paper', lenses: ['history', 'society'],
      caption: yes('С 1851 по 1862 год Маркс — лондонский корреспондент нью-йоркской газеты New-York Daily Tribune.', at('depablo', 'заглавие и аннотация', 'S')),
      action: { verb: 'Развернуть газету', done: 'Газета развёрнута', states: 2 },
    },
    {
      id: 'manuscript', name: 'Рукопись', shape: 'manuscript', space: 'room', at: [-0.35, ROW, 12.2], turn: 180, feel: 'paper', lenses: ['history', 'art'],
      caption: yes('Первый том «Капитала» выходит в 1867 году у Отто Мейснера в Гамбурге. В тот же год Маркс гостит в Ганновере у врача Людвига Кугельмана.',
        at('heinrich', 'аннотация', 'S'), at('wehrhahn', 'аннотация', 'S')),
      action: { verb: 'Перевернуть лист', done: 'Лист перевёрнут', states: 2 },
    },
    {
      id: 'kapital', name: 'Первое издание «Капитала»', shape: 'books', space: 'room', at: [0.35, ROW, 13.6], feel: 'paper', lenses: ['history', 'art'],
      caption: yes('Экземпляры первого издания «Капитала» Маркс сам подарил библиотеке Британского музея.', at('siclovan', 'аннотация к тексту этикеток выставки 2019 г.', 'S')),
      detail: yes('Редкий экземпляр первого издания с уцелевшей временной бумажной обложкой («интерим-брошюрой») оцифровала библиотека TIB в Ганновере.',
        at('wehrhahn', 'аннотация', 'S')),
      action: { verb: 'Открыть книгу', done: 'Книга открыта', states: 2 },
    },
  ],
  quest: {
    title: 'Как попасть в читальный зал',
    steps: [
      { prompt: 'С чего начинается читатель? Найдите книгу подписей на кафедре в центре.', need: { looked: 'register' },
        reveal: yes('Подпись и адрес в день первого прихода, имя в реестре — так музей знает каждого, кто здесь работал.', at('date1994', 'аннотация', 'S')) },
      { prompt: 'Откройте том каталога в кольце столов вокруг кафедры.', need: { item: 'catalogue', state: 1 },
        reveal: yes('Новшества Паницци — порядок читального зала и правила печатного каталога — вызвали его спор с Николасом Харрисом Николасом.', at('sardo', 'аннотация', 'S')) },
      { prompt: 'Откройте первое издание «Капитала» на столе у прохода.', need: { item: 'kapital', state: 1 },
        reveal: yes('В 2019 году Британская библиотека показала дарёные Марксом экземпляры на выставке «Карл и Элеонора — жизнь в читальном зале».', at('siclovan', 'аннотация', 'S')) },
    ],
    finale: yes('Где Маркс работал, решает не легенда, а документ: письма, воспоминания и книги архива музея. Они подтверждают зал — и показывают, что приходил он сюда с перерывами.',
      at('higgins', 'аннотация', 'S')),
  },
  eggs: [
    { id: 'seat', item: 'desk', title: 'Место, которого не было',
      reveal: once('«Место Маркса» — G7 — называют воспоминания и эссе читателей наших дней. Документа, который закрепил бы за ним стол, нет.',
        'Мемуарный очерк Э. Меррифилда (Monthly Review, 2021: «место G-7») и обзор Р. Макдугалла (2014: «предположительно, стол 07»); К. Хиггинс (2017) называет присутствие Маркса в зале непроверенным допущением истории библиотек.',
        at('merrifield', 'аннотация', 'S'), at('mcdougall', 'аннотация', 'S'), at('higgins', 'аннотация', 'S')) },
    { id: 'eliot', item: 'tickets', title: 'Мэриан Эванс получает билет',
      reveal: yes('14 ноября 1861 года клерк записал в реестр Мэриан Эванс Льюис — писательницу Джордж Элиот — и Джорджа Генри Льюиса: адрес — 16, Блэндфорд-сквер.', at('date1994', 'аннотация', 'S')) },
    { id: 'russian', item: 'kapital', title: 'Первый перевод',
      reveal: yes('Примерно за сорок пять лет до 1917 года «Капитал» вышел по-русски и быстро стал в России известнее, чем где-либо ещё.', at('resis', 'с. 219: начало статьи', 'S')) },
  ],
  horizon: {
    then: yes('Зал задуман главным библиотекарем Антонио Паницци и архитектором Сидни Смерком; открытие отметили завтраком 2 мая 1857 года.',
      at('reidy', 'аннотация', 'S')),
    today: {
      ...yes('Читальный зал закрыт; библиотека давно стала Британской библиотекой. В 2019 году она показала подаренные Марксом экземпляры «Капитала», письма Карла и Элеоноры Маркс.',
        at('hahn', 'аннотация: «(now closed) Reading Room»', 'S'), at('siclovan', 'аннотация', 'S')),
      asof: '2023',
    },
  },
  sametime: [
    { id: 'alaska', date: '1867-03-30', place: 'Вашингтон',
      line: yes('18 (30) марта 1867 года подписана конвенция об уступке Соединённым Штатам российских владений в Северной Америке.', at('shilovskiy', 'заглавие и аннотация', 'S')) },
    { id: 'hannover', date: '1867', place: 'Ганновер',
      line: yes('Маркс гостит у врача Людвига Кугельмана; в Гамбурге у Отто Мейснера выходит первый том «Капитала».', at('wehrhahn', 'аннотация', 'S'), at('heinrich', 'аннотация', 'S')) },
    { id: 'maqdala', date: '1867', place: 'Мэкдэла, Абиссиния',
      line: yes('1867—1868: Британский музей отправляет с военной экспедицией сотрудника отдела рукописей Ричарда Холмса; он вывозит из крепости императора Теводроса II рукописи и святыни.', at('cormack', 'аннотация', 'S')) },
    { id: 'alice', date: '1866', place: 'Лондон',
      line: yes('«Алиса в Стране чудес» Льюиса Кэрролла с гравюрами на дереве: издание 1866 года хранит Метрополитен-музей.', at('metalice', '57.621.1')) },
    { id: 'tribune-end', date: '1862', place: 'Лондон — Нью-Йорк',
      line: yes('Кончается одиннадцатилетняя работа Маркса лондонским корреспондентом New-York Daily Tribune.', at('depablo', 'заглавие', 'S')) },
  ],
  sound: [
    { id: 'steps', space: 'room', gain: 0.35, note: ours('Шаги служителей, несущих книги из хранилища.', 'Книги приносят в зал из хранилища (The Library, 1905, с. 304); звук синтезирован.') },
    { id: 'quill', space: 'room', gain: 0.3, note: ours('Скрип перьев по бумаге за столами.', 'Читатели делают выписки; инструмент письма в 1867 году не сверен, звук синтезирован.') },
    { id: 'crowd', space: 'room', gain: 0.15, note: ours('Приглушённый шорох страниц и редкий кашель под куполом.', 'Так зал описывает читатель 1990-х (Э. Меррифилд, Monthly Review, 2021); для 1867 года — допущение.') },
  ],
  people: [
    { id: 'reader', space: 'room', dress: 'frockcoat-19c', pose: 'read', at: [-4.6, 10.1], turn: 100, palette: [0x2e231d, 0x1c1815, 0xe6e0d2], height: 1.75,
      note: ours('Читатель в сюртуке за столом.',
        'Покрой и цвет — по мужскому костюму 1867—1868 годов (The Metropolitan Museum of Art, C.I.51.114a–c, тёмно-коричневое сукно); сюртуки посетителей — по гравюре «Безымянная и одинокая» (Illustrated London News, 1862; The Met, 2013.609.7).',
        at('metsuit', 'C.I.51.114a–c'), at('metosborn', '2013.609.7')) },
    { id: 'reader2', space: 'room', dress: 'frockcoat-19c', pose: 'sit', at: [2.4, -11.0], turn: 280, palette: [0x24201c, 0x3a2e26, 0xe2dccd], height: 1.7,
      note: ours('Другой читатель за дальним рядом.', 'По тем же образцам: костюм C.I.51.114a–c и гравюра 2013.609.7 (The Met).', at('metsuit', 'C.I.51.114a–c'), at('metosborn', '2013.609.7')) },
    { id: 'lady', space: 'room', dress: 'gown-19c', pose: 'read', at: [2.3, 10.6], turn: 250, palette: [0x2a2526, 0xcdbf9c, 0x7a2434], height: 1.63,
      note: ours('Читательница в тёмном платье и шали.',
        'Женщины получали билеты в зал (реестр 14 ноября 1861 г.: Мэриан Эванс Льюис, Date 1994). Платье и шаль — по гравюре «Безымянная и одинокая» (The Met, 2013.609.7); светлый шёлк с бордовой отделкой — по британскому платью 1868 года (The Met, C.I.37.46.33a–d).',
        at('date1994', 'аннотация', 'S'), at('metosborn', '2013.609.7'), at('metdress', 'C.I.37.46.33a–d')) },
    { id: 'attendant', space: 'room', dress: 'frockcoat-19c', pose: 'carry', holds: 'books', at: [-8.31, 5.56], path: [[-8.31, 5.56], [-6.48, 4.33], [-4.33, 6.48], [-5.56, 8.31]], palette: [0x2f2a26, 0x4a3b30, 0xd9d2c2], height: 1.7,
      note: ours('Служитель несёт книги из хранилища к столам.',
        'Книги приносят в зал из хранилища (The Library, 1905); форма служителей не сверена — тёмная куртка по фигуре приказчика на гравюре «Безымянная и одинокая» (The Met, 2013.609.7).',
        at('library1905', 'с. 304', 'S'), at('metosborn', '2013.609.7')) },
    { id: 'superintendent', space: 'room', dress: 'frockcoat-19c', pose: 'stand', at: [0, 3.9], turn: 180, palette: [0x1d1b19, 0x2b2622, 0xece6d8], height: 1.72,
      note: ours('Дежурный у кафедры в центре зала.', 'Кафедра — допущение по общему описанию зала; костюм — по C.I.51.114a–c (The Met).', at('metsuit', 'C.I.51.114a–c')) },
    /* B-2: more readers at the rows, a lady, a second attendant (the places ours) */
    { id: 'reader3', space: 'room', dress: 'frockcoat-19c', pose: 'write', ...seat(67.5, 12.6, 1), palette: [0x262220, 0x3a3029, 0xe6e0d2], height: 1.74,
      note: ours('Читатель пишет выписки.', READERS, at('metsuit', 'C.I.51.114a–c'), at('metosborn', '2013.609.7')) },
    { id: 'reader4', space: 'room', dress: 'frockcoat-19c', pose: 'read', ...seat(67.5, 15.4, -1), palette: [0x2f2a24, 0x1e1b18, 0xe2dccd], height: 1.7,
      note: ours('Читатель с книгой у того же ряда.', READERS, at('metsuit', 'C.I.51.114a–c'), at('metosborn', '2013.609.7')) },
    { id: 'reader5', space: 'room', dress: 'frockcoat-19c', pose: 'write', ...seat(135, 11.2, -1), palette: [0x1f1d1b, 0x2e2925, 0xece6d8], height: 1.78,
      note: ours('Читатель за дальним рядом.', READERS, at('metsuit', 'C.I.51.114a–c'), at('metosborn', '2013.609.7')) },
    { id: 'reader6', space: 'room', dress: 'frockcoat-19c', pose: 'read', ...seat(292.5, 13.8, 1), palette: [0x3a3128, 0x24201c, 0xe6e0d2], height: 1.69,
      note: ours('Пожилой читатель листает том.', READERS, at('metsuit', 'C.I.51.114a–c'), at('metosborn', '2013.609.7')) },
    { id: 'lady2', space: 'room', dress: 'gown-19c', pose: 'write', ...seat(337.5, 12.2, -1), palette: [0x34283a, 0xd6cbb0, 0x5a2a34], height: 1.62,
      note: ours('Читательница делает выписки.', 'Женщины получали билеты в зал (реестр 14 ноября 1861 г.: Мэриан Эванс Льюис, Date 1994); кто сидел в зале в этот день, не записано. Платье — по гравюре «Безымянная и одинокая» (The Met, 2013.609.7) и платью C.I.37.46.33a–d (The Met).',
        at('date1994', 'аннотация', 'S'), at('metosborn', '2013.609.7'), at('metdress', 'C.I.37.46.33a–d')) },
    { id: 'attendant2', space: 'room', dress: 'frockcoat-19c', pose: 'carry', holds: 'books', at: [9.2, -4.4], path: [[9.2, -4.4], [11.6, -6.2], [7.6, -7.4]], palette: [0x2b2724, 0x463a30, 0xd9d2c2], height: 1.73,
      note: ours('Второй служитель с книгами.', 'Книги приносят в зал из хранилища (The Library, 1905); форма служителей не сверена — тёмная куртка по фигуре приказчика на гравюре «Безымянная и одинокая» (The Met, 2013.609.7).',
        at('library1905', 'с. 304', 'S'), at('metosborn', '2013.609.7')) },
  ],
  view: 'city',
  sources: [
    { id: 'higgins', sourceType: 'academic_monograph', authorOrInstitution: 'Colin Higgins',
      title: '‘Seeing “Sights” That Don’t Exist’: Karl Marx in the British Museum Round Reading Room // Library & Information History. 2017. Vol. 33, no. 2. P. 81—96',
      year: 2017, note: 'DOI 10.1080/17583489.2017.1298892; прочитана аннотация (OpenAlex, Crossref), 16.12.2026.' },
    { id: 'reidy', sourceType: 'academic_monograph', authorOrInstitution: 'Denis V. Reidy',
      title: 'Some hitherto unpublished Panizziana from Italy // British Library Journal. 1979',
      year: 1979, note: 'DOI 10.23636/594 (British Library Research Repository); прочитана аннотация (OpenAlex), 16.12.2026; том журнала по изданию не сверен.' },
    { id: 'heinrich', sourceType: 'academic_monograph', authorOrInstitution: 'Michael Heinrich',
      title: '150 Years of Capital — with No End in Sight. Unsystematic Remarks on a Never-ending Story. University of Canterbury Research Repository',
      year: 2017, note: 'DOI 10.26021/311; прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'wehrhahn', sourceType: 'academic_monograph', authorOrInstitution: 'Dawn Wehrhahn',
      title: 'Wiederentdeckt im Bestand Rara: Erstausgabe „Das Kapital“ von Karl Marx und etwas hannoversche Geschichte // Bibliotheksdienst. 2025',
      year: 2025, note: 'DOI 10.1515/bd-2025-0069; прочитана аннотация (OpenAlex), 16.12.2026; перевод редакции.' },
    { id: 'siclovan', sourceType: 'museum_catalog', authorOrInstitution: 'Diana Siclovan; British Library',
      title: 'Karl and Eleanor Marx — Life in the Reading Room (Exhibition label text). British Library Treasures Gallery, 1 May — 5 August 2019',
      year: 2019, note: 'DOI 10.23636/kkhx-0n04 (British Library Research Repository); прочитана аннотация (OpenAlex), 16.12.2026; сами этикетки не открылись.' },
    { id: 'sardo', sourceType: 'academic_monograph', authorOrInstitution: 'Lucia Sardo',
      title: '«At the risk of entering into minute and very uninteresting particulars...»: la querelle tra Antonio Panizzi e Nicholas Harris Nicolas // Bibliothecae.it. 2020. Vol. 9, no. 1. P. 394—416',
      year: 2020, note: 'DOI 10.6092/issn.2283-9364/11032; прочитана аннотация (OpenAlex), 16.12.2026; перевод редакции.' },
    { id: 'gambari', sourceType: 'academic_monograph', authorOrInstitution: 'Stefano Gambari, Mauro Guerrini',
      title: '‘Terrible Panizzi’: Patriotism and Realism of the ‘Prince of Librarians’ // Cataloging & Classification Quarterly. 2018. Vol. 56, no. 5—6. P. 455—486',
      year: 2018, note: 'DOI 10.1080/01639374.2018.1491913; прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'date1994', sourceType: 'academic_monograph', authorOrInstitution: 'Christopher Date',
      title: 'George Eliot and the British Museum Reading Room. George Eliot Fellowship (репозиторий University of Nebraska — Lincoln)',
      year: 1994, note: 'DOI 10.35099/aurora-248; прочитано начало статьи, приведённое как аннотация (OpenAlex), 16.12.2026; автор — по архиву Британского музея (Central Archives). Название журнала по изданию не сверено.' },
    { id: 'library1905', sourceType: 'archival_doc', authorOrInstitution: 'The Library (журнал, Лондон)',
      title: 'A Day’s Work in the Reading Room of the British Museum // The Library. 2nd ser. 1905. Vol. 6, no. 23. P. 304 sq.',
      year: 1905, note: 'DOI 10.1093/library/s2-vi.23.304; прочитано начало статьи (OpenAlex), 16.12.2026.' },
    { id: 'depablo', sourceType: 'academic_monograph', authorOrInstitution: 'Gabriel De-Pablo',
      title: 'Reivindicando a Karl Marx como periodista: recorrido histórico y análisis crítico de su etapa como corresponsal en Londres del New-York Daily Tribune (1851—1862) // Izquierdas. 2025. Vol. 54',
      year: 2025, note: 'DOI 10.4067/s0718-50492025000100208; прочитаны заглавие и аннотация (OpenAlex), 16.12.2026.' },
    { id: 'resis', sourceType: 'academic_monograph', authorOrInstitution: 'Albert Resis',
      title: 'Das Kapital Comes to Russia // Slavic Review. 1970. Vol. 29, no. 2. P. 219—237',
      year: 1970, note: 'DOI 10.2307/2493377; прочитано начало статьи, приведённое как аннотация (Crossref), 16.12.2026; перевод редакции.' },
    { id: 'shilovskiy', sourceType: 'academic_monograph', authorOrInstitution: 'М. В. Шиловский',
      title: 'Почему Россия продала Русскую Америку? (К 150-летию подписания конвенции от 18 (30) марта 1867 г.) // Вестник Томского государственного университета. История. 2017. № 50. С. 24—30',
      year: 2017, note: 'DOI 10.17223/19988613/50/3; прочитаны заглавие и аннотация (OpenAlex), 16.12.2026.' },
    { id: 'cormack', sourceType: 'academic_monograph', authorOrInstitution: 'Zoe Cormack',
      title: 'The British Museum and the Abyssinian Campaign, 1867—8 // History. 2025. Vol. 110, no. 391. P. 326—345',
      year: 2025, note: 'DOI 10.1111/1468-229x.13439; прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'hahn', sourceType: 'academic_monograph', authorOrInstitution: 'Catherine Hahn',
      title: 'Reclaiming History in the British Museum entranceway: imperialism, patronage and female, queer and black legacies // Rethinking History. 2023',
      year: 2023, note: 'DOI 10.1080/13642529.2023.2184966; прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'nq1859', sourceType: 'archival_doc', authorOrInstitution: 'Notes and Queries (журнал, Лондон)',
      title: 'A list of the books of reference in the reading room of the British Museum // Notes and Queries. 2nd ser. 1859. Vol. 8, no. 196. P. 279—280',
      year: 1859, note: 'DOI 10.1093/nq/s2-viii.196.279c; прочитаны только заглавие и выходные данные (Crossref), 16.12.2026.' },
    { id: 'merrifield', sourceType: 'memoir', authorOrInstitution: 'Andy Merrifield',
      title: 'A Commodius Vicus of Recirculation: Encountering Marx and Joyce // Monthly Review. 2021. Vol. 72, no. 10',
      year: 2021, note: 'DOI 10.14452/mr-072-10-2021-03_4; прочитано начало очерка, приведённое как аннотация (OpenAlex), 16.12.2026.' },
    { id: 'mcdougall', sourceType: 'academic_monograph', authorOrInstitution: 'Russell McDougall',
      title: 'The ‘New’ World Literature: A Review Essay. Flinders Academic Commons (Flinders University)',
      year: 2014, note: 'Прочитано начало эссе, приведённое как аннотация (OpenAlex), 16.12.2026.' },
    { id: 'metsuit', sourceType: 'museum_catalog', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Suit. American, 1867—1868. Wool, cotton. C.I.51.114a–c', year: 1868, host: 'museum',
      url: 'https://www.metmuseum.org/art/collection/search/83257', note: 'Запись собрания и снимок (вместе с платьем C.I.37.46.33a–d) просмотрены 16.12.2026.' },
    { id: 'metdress', sourceType: 'museum_catalog', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Dress. British, 1868. Silk. C.I.37.46.33a–d', year: 1868, host: 'museum',
      url: 'https://www.metmuseum.org/art/collection/search/82662', note: 'Запись собрания и снимок просмотрены 16.12.2026.' },
    { id: 'metosborn', sourceType: 'museum_catalog', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: '“Nameless and Friendless”, by Miss Osborn, from “Illustrated London News”, July 12, 1862. Wood engraving. 2013.609.7', year: 1862, host: 'museum',
      url: 'https://www.metmuseum.org/art/collection/search/626348', note: 'Запись собрания и снимок листа просмотрены 16.12.2026.' },
    { id: 'metalice', sourceType: 'museum_catalog', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Lewis Carroll. Alice’s Adventures in Wonderland. 1866. Illustrations: wood engraving. 57.621.1', year: 1866, host: 'museum',
      url: 'https://www.metmuseum.org/art/collection/search/347160', note: 'Запись собрания прочитана 16.12.2026.' },
  ],
  weather: { cover: 0.72, haze: 0.18, wind: { k: 0.25 },
    note: ours('Пасмурный лондонский октябрь.', 'День выбран для света, записи о его погоде нет: облака и дымка даны по времени года.') },
  gaps: [
    'Меры зала не сверены: страницы Британского музея о читальном зале и его архитекторе и снимки Библиотеки Конгресса при проверке не открылись. Зал построен приблизительно.',
    'Сохо и квартира Маркса на Дин-стрит (1850—1856) не показаны: источник с адресом и планом при проверке не прочитан.',
    'Месяц выхода «Капитала» (сентябрь 1867 года) прочитанными источниками не подтверждён — на экране только год.',
    'Освещение зала в 1867 году (газ, электричество с 1879 года?) не сверено, поэтому ламп в сцене нет.',
    'Маркс не изображён: его облик не рисуется, а документа, который поставил бы его в зал в выбранный день, нет.',
    'Первые женщины-читательницы до 1861 года не установлены; сцена опирается на запись 14 ноября 1861 года.',
  ],
};
