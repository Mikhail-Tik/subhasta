/* Химическая лаборатория М. В. Ломоносова на 2-й линии Васильевского острова: январская треть 1752 года, когда здесь набирают
   первый мозаичный образ.

   Источники — электронное научное издание «Ломоносов» ФЭБ (ИМЛИ РАН): Полное собрание сочинений (АН СССР, т. 2, 8, 9, 10),
   «Летопись жизни и творчества М. В. Ломоносова» (1961) и «Ломоносов: Краткий энциклопедический словарь» (1999). Каждая строка
   прочитана на странице ФЭБ; две цитаты и мера проекта 1745 года сверены повторно 16 декабря 2026 года.

   Почему 1752 год, а не «открытие 1748 года»: дня открытия в документах нет (здание заложено 3 августа 1748 года, 12 октября
   доведено «к окончанию», посуда пришла в 1749 году). А смальта на скамье требует 1752 года: «цветов мозаичных составов»
   Ломоносов ищет по рапорту 1752 года, и в январскую треть 1752 года набрано 120 квадратных дюймов первого образа (ПСС, т. 9,
   с. 58—59). День внутри января — февраля выбран для света: он реконструкция, и сцена так его и называет.

   Мера здания: 6,5 × 5 сажен, 14,04 × 10,8 м — по раскопкам 1988 года (КЭС, с. 215); планировка — по «Разрезу и плану» 1748 года
   (ПСС, т. 9, с. 41): зал A с очагом B посередине, справа две комнаты C и D. Высоты стен, кровли и трубы сняты с того же разреза
   пропорционально ширине; это реконструкция, и сцена так её и называет. */

import type { FabricPart, RoomScene, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';
import { QUARTER_GROVES, QUARTER_PARTS, QUARTER_SMOKE } from './lomonosov-quarter';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the building, 1:1 ———— */
const W = 14.04, D = 10.8, T = 0.6, H = 5.4;            // outer length (x), width (z), wall, eaves
const X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
const PART = 2.93;                                        // the wall between the hall A and the rooms C, D (from the 1748 plan)
const SILL = 1.15, WIN = 1.75;                            // window sill and height: reconstruction from the section

/** A wall along x or z as pieces around its openings: [centre, width, kind] in metres along the wall. */
function wall(axis: 'x' | 'z', fixed: number, from: number, to: number, openings: [number, number, 'window' | 'door'][]): FabricPart[] {
  const parts: FabricPart[] = [];
  const piece = (a: number, b: number, y0: number, y1: number, material: FabricPart['material'], thick = T, glow?: number) => {
    if (b - a < 0.01 || y1 - y0 < 0.01) return;
    const c = (a + b) / 2, len = b - a;
    parts.push(axis === 'x'
      ? { kind: 'box', at: [c, y0, fixed], size: [len, y1 - y0, thick], material, ...(glow ? { glow } : {}) }
      : { kind: 'box', at: [fixed, y0, c], size: [thick, y1 - y0, len], material, ...(glow ? { glow } : {}) });
  };
  let cursor = from;
  for (const [c, w, kind] of [...openings].sort((a, b) => a[0] - b[0])) {
    const a = c - w / 2, b = c + w / 2;
    piece(cursor, a, 0, H, 'plaster');
    if (kind === 'window') {
      piece(a, b, 0, SILL, 'plaster');
      piece(a, b, SILL + WIN, H, 'plaster');
      piece(a, b, SILL, SILL + WIN, 'glass', 0.06, 1);
      piece(a - 0.06, b + 0.06, SILL - 0.08, SILL, 'stone', T + 0.12);
    } else {
      piece(a, b, 2.4, H, 'plaster');
      piece(a, b, 0, 2.4, 'timber', 0.1);
    }
    cursor = b;
  }
  piece(cursor, to, 0, H, 'plaster');
  return parts;
}

const hearth = { x: -1.9, z: 0, w: 4.27, d: 3.2 };       // 2 × 1½ sazhens, the project of March 1745
const fabric: FabricPart[] = [
  /* the plinth and the floor (clay underfoot: reconstruction) */
  { kind: 'box', at: [0, -0.35, 0], size: [W + 0.5, 0.35, D + 0.5], material: 'stone' },
  { kind: 'box', at: [0, -0.02, 0], size: [W - 0.4, 0.02, D - 0.4], material: 'brick' },
  /* outer walls: three windows a side in the hall, one in each room; the door to the yard in the south wall. LAB-7: the windows of the
     table's wall stand where they light it: the hall is one room with the table's (src/lomonosov, tools/lomonosov/bench.py) */
  ...wall('x', Z0 + T / 2, X0, X1, [[-4.12, 1.1, 'window'], [-1.39, 1.1, 'window'], [0.96, 1.1, 'window'], [5.0, 1.1, 'window']]),
  ...wall('x', Z1 - T / 2, X0, X1, [[-5.2, 1.1, 'window'], [-3.4, 1.3, 'door'], [1.3, 1.1, 'window'], [5.0, 1.1, 'window']]),
  ...wall('z', X0 + T / 2, Z0 + T, Z1 - T, [[-2.4, 1.1, 'window'], [2.4, 1.1, 'window']]),
  ...wall('z', X1 - T / 2, Z0 + T, Z1 - T, [[-2.7, 1.0, 'window'], [2.7, 1.0, 'window']]),
  /* the wall between the hall and the two rooms, and the wall between the rooms */
  { kind: 'box', at: [PART, 0, 0], size: [0.45, H, D - 2 * T], material: 'plaster' },
  { kind: 'box', at: [(PART + X1) / 2, 0, 0], size: [X1 - PART - T, H, 0.35], material: 'plaster' },
  /* the ceiling under the roof (the section draws the trusses above the eaves) */
  { kind: 'box', at: [0, H - 0.2, 0], size: [W - 2 * T, 0.2, D - 2 * T], material: 'plaster' },
  /* the roof, ridge across the section (along z), iron sheet: reconstruction */
  { kind: 'gable', at: [0, H, 0], size: [W + 0.8, 2.4, D + 0.6], material: 'roof' },
  /* the hood over the hearth on four thick iron rods, and its chimney through the ridge to 10.2 m */
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => ({ kind: 'cylinder' as const, at: [hearth.x + sx! * (hearth.w / 2 - 0.08), 0.85, hearth.z + sz! * (hearth.d / 2 - 0.08)] as [number, number, number], size: [0.09, 2.35, 0.09] as [number, number, number], material: 'iron' as const })),
  { kind: 'box', at: [hearth.x, 3.2, hearth.z], size: [hearth.w + 0.3, 0.25, hearth.d + 0.3], material: 'brick' },
  { kind: 'pyramid', at: [hearth.x, 3.45, hearth.z], size: [hearth.w + 0.3, 1.75, hearth.d + 0.3], material: 'plaster' },
  { kind: 'box', at: [hearth.x, 5.1, hearth.z], size: [1.1, 5.1, 1.1], material: 'brick' },
  { kind: 'box', at: [hearth.x, 10.1, hearth.z], size: [1.35, 0.18, 1.35], material: 'stone' },
  /* the second pine table and a bench of three arshins (the order of 15 October 1748) */
  { kind: 'box', at: [0.9, 0.73, 3.95], size: [1.78, 0.05, 0.89], material: 'board' },
  ...[[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]].map(([dx, dz]) => ({ kind: 'box' as const, at: [0.9 + dx!, 0, 3.95 + dz!] as [number, number, number], size: [0.07, 0.73, 0.07] as [number, number, number], material: 'board' as const })),
  { kind: 'box', at: [-5.5, 0.42, 4.25], size: [2.13, 0.06, 0.4], material: 'board' },
  { kind: 'box', at: [-6.4, 0, 4.25], size: [0.08, 0.42, 0.36], material: 'board' }, { kind: 'box', at: [-4.6, 0, 4.25], size: [0.08, 0.42, 0.36], material: 'board' },
  /* the coal box without a lid, three arshins long, five quarters high */
  { kind: 'box', at: [-6.0, 0, -1.6], size: [0.89, 0.89, 2.13], material: 'board' },
  { kind: 'box', at: [-6.0, 0.86, -1.6], size: [0.75, 0.04, 1.95], material: 'iron' },
  /* the yard of the Bonov house: snow, the house on its stone footing, the garden's beds, the fence */
  { kind: 'box', at: [0, -0.06, 0], size: [96, 0.05, 80], material: 'snow' },
  { kind: 'box', at: [-6, -0.02, 22], size: [36.98, 0.9, 17.07], material: 'stone' },
  { kind: 'box', at: [-6, 0.88, 22], size: [36.98, 4.2, 17.07], material: 'timber' },
  { kind: 'gable', at: [-6, 5.08, 22], size: [17.6, 3.6, 37.6], turn: 90, material: 'roof' },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ kind: 'box' as const, at: [16 + (i % 3) * 5.2, -0.02, -14 + Math.floor(i / 3) * 6] as [number, number, number], size: [3.6, 0.32, 4.2] as [number, number, number], material: 'earth' as const })),
  { kind: 'box', at: [0, 0, -30], size: [96, 2.1, 0.12], material: 'timber' },
  { kind: 'box', at: [47.9, 0, 0], size: [0.12, 2.1, 60], material: 'timber' },
  { kind: 'box', at: [-47.9, 0, 0], size: [0.12, 2.1, 60], material: 'timber' },
  ...QUARTER_PARTS,
];

const PEOPLE_BASIS = 'Платье — допущение по общему облику служителей и учащихся Академии середины XVIII века (кафтан, камзол, короткие штаны, чулки; у работных людей — кафтан с кушаком); иконография конкретных лиц не сверена, лица не изображены.';

export const lomonosov1752: RoomScene = {
  schemaVersion: '2.18',
  id: 'lomonosov-lab-1752',
  place: 'Петербург',
  title: 'Химическая лаборатория Ломоносова',
  year: 1752,
  date: '1752-02-26',
  hour: 11.5,
  lat: 59.941,
  lng: 30.281,
  calendar: 'julian',
  dateLine: 'январская треть 1752 года',
  person: { name: 'Михаил Васильевич Ломоносов', life: 'профессор химии с 1745 года' },
  lede: yes('Лабораторию Академии, которой Ломоносов добивался с 1742 года, достроили осенью 1748-го. Зимой 1752 года здесь набирают первый мозаичный образ.',
    at('letopis', 'с. 64, 125'), at('pss9', 'т. 9, с. 40, 59')),
  spaces: [
    { id: 'hall', name: 'Лаборатория', kind: 'interior', bounds: [X0 + T + 0.35, PART - 0.6, Z0 + T + 0.35, Z1 - T - 0.35], ceiling: H - 0.2,
      blocks: [[hearth.x - hearth.w / 2, hearth.x + hearth.w / 2, hearth.z - hearth.d / 2, hearth.z + hearth.d / 2], [-6.45, -5.55, -2.7, -0.5],
        /* the table with the experiment, the second table, the bench, the barrel, the mortar on its stump, the bench with crucibles */
        [-5.0, -3.43, -4.8, -3.85], [0.02, 1.8, 3.5, 4.4], [-6.42, -4.22, 4.04, 4.8], [-2.55, -1.93, 4.05, 4.8], [-6.42, -5.82, -3.42, -2.94], [-3.0, -1.48, -4.8, -4.28], [-6.42, -5.8, -0.2, 1.6]],
      eye: [-4.95, 1.7, -0.35], aim: [-4.25, 0.95, -4.15], fov: 62,
      /* the author's word of 28 Dec: one lost one's way here. The table by the window is before the eyes at once; the hall lies behind and beside */
      seat: { work: 'lomonosov', label: 'Сесть за стол Ломоносова', note: 'весы, медь и огонь: опыт 1756 года', mark: [-4.4, 1.62, -4.15],
        eye: [-5.49, 1.42, -4.02], aim: [-4.655, 0.87, -4.02], fov: 58, light: { at: [-4.75, 2.5, -4.1], level: 16 },
        /* the glass of 1752 (LAB-9): before the forge on the hearth's front edge */
        also: { work: 'lomonosov-1752', label: 'Встать к огню', note: 'стекло из меди и золота: опыт 1752 года', mark: [-3.3, 1.55, -1.2],
          eye: [-3.14, 1.5, -1.915], aim: [-3.14, 0.87, -1.265], fov: 58 } }, doors: [{ to: 'yard', at: [-3.4, Z1 - T - 0.4], label: 'Во двор' }] },
    { id: 'yard', name: 'Двор', kind: 'yard', bounds: [-44, 44, -27, 12.6], ceiling: 30,
      blocks: [[X0 - 0.25, X1 + 0.25, Z0 - 0.25, Z1 + 0.25]],
      eye: [-9.5, 1.7, 9.8], aim: [-1.9, 4.2, 0], fov: 54, doors: [{ to: 'hall', at: [-3.4, Z1 + 0.6], label: 'В лабораторию' }] },
  ],
  fabric: {
    parts: fabric,
    measure: yes('Здание 6,5 × 5 сажен (14,04 × 10,8 м) по раскопкам 1988 года; зал с очагом посередине и две комнаты — по «Разрезу и плану» 1748 года. Очаг 2 × 1½ сажени, кожух на четырёх толстых железных прутьях — по проекту 1745 года.',
      at('kes', 'с. 215', 'S'), at('pss9', 'т. 9, с. 41: «Разрез и план Химической лаборатории (1748 г.)», Архив АН'), at('pss9', 'т. 9, с. 16')),
    reconstructed: [
      'Высоты стен (5,4 м), кровли (2,4 м) и трубы (10,2 м) сняты с разреза 1748 года пропорционально ширине здания.',
      'Число и места окон, дверь во двор и железная кровля — по листу 1748 года приблизительно.',
      'Своды: лабораторию просили строить «из кирпича со сводами» (ПСС, т. 9, с. 28), в 1811—1812 годах их разобрали (КЭС, с. 216). Форма свода — допущение. Из чего был пол, в прочитанном нами не названо: глиняные плитки — допущение.',
      'К августу 1752 года лабораторию перестроили (ПСС, т. 9, с. 668—669, прим. 28). Что в ней изменилось, мы не прочитали, поэтому стены, очаг и столы 1752 года те же, что в 1756-м; место Клементьева у очага появляется только в 1756-м.',
      'Печи на очаге — атанор, перегонная печь, самодув, песчаная и водяная бани — взяты из легенды плана октября 1745 года; сколько печей стояло в построенной лаборатории, не установлено.',
      'Кладка печей в перевязку, копоть над устьями, железные дверцы, обручи атанора, кочерга и клещи у очага нарисованы по обычаю печного дела; документа об их виде нет.',
      'Двор, Бонов дом (17 сажен с аршином по линии, 8 сажен во двор) и грядки Ботанического сада расставлены приблизительно; стороны света не сверены.',
      'Соседние дворы, 2-я и 3-я линии, сад за 1-й линией, дымы и следы на снегу — реконструкция; Кунсткамера, Коллегии, дворец Меншикова, шпили Петропавловского собора и Адмиралтейства поставлены по нынешней карте.',
      'Снег — допущение по климату Петербурга зимой: суточной записи погоды нет, поэтому температура не указана.',
      'День и час внутри январской трети 1752 года (15 (26) февраля, 11:30) выбраны для света; документ называет только треть года.',
    ],
  },
  items: [
    {
      id: 'hearth', name: 'Очаг', shape: 'hearth', space: 'hall', at: [hearth.x, 0, hearth.z], lenses: ['science', 'history'],
      caption: yes('Очаг посреди зала под кожухом на четырёх железных прутьях: так Ломоносов задумал его в проекте 1745 года.', at('pss9', 'т. 9, с. 16')),
      detail: yes('6 октября 1748 года Ломоносов затребовал на лабораторию 5 сажен дров и 10 четвертей угля, а ещё сторожа. 31 мая 1749 года получено «сто четвертей» угля.',
        at('letopis', 'с. 129; 1749 — с. 144')),
      action: { verb: 'Разжечь очаг', done: 'Очаг горит', states: 2 },
    },
    {
      id: 'balance', name: 'Пробирные весы', shape: 'balance', space: 'hall', at: [-4.57, 0.77, -4.22], lenses: ['science'],
      caption: yes('Пробирные весы «за стеклами» стоят в росписи 1748 года — того, без чего лаборатория не начнёт работы.', at('pss9', 'т. 9, с. 34—38')),
      detail: yes('По той же росписи — ещё большие весы до 10 фунтов и малые до полуфунта; гири клеймёные: 10, 5, 3 и 1 фунт.', at('pss9', 'т. 9, с. 36')),
      action: { verb: 'Положить навеску', done: 'Чаша опустилась', states: 2 },
    },
    {
      id: 'retort', name: 'Реторта', shape: 'retort', space: 'hall', at: [-3.77, 0.77, -4.63], turn: 180, lenses: ['science'],
      caption: yes('Пятьдесят стеклянных реторт и тридцать глиняных — так записано в росписи посуды 1748 года.', at('pss9', 'т. 9, с. 34—38')),
    },
    {
      id: 'crucible', name: 'Тигель', shape: 'crucible', space: 'hall', at: [-0.9, 0.87, 1.05], lenses: ['science'],
      caption: yes('Серые гессенские и чёрные тигли из росписи 1748 года: в них плавят пробы стекла.', at('pss9', 'т. 9, с. 34—38')),
      action: { verb: 'Поставить в огонь', done: 'Тигель в огне', states: 2 },
    },
    {
      id: 'mortar', name: 'Ступка', shape: 'mortar', space: 'hall', at: [-6.06, 0.5, -3.18], lenses: ['science'],
      caption: yes('Ступки тоже в росписи 1748 года: прежде чем плавить, материал толкут и развешивают.', at('pss9', 'т. 9, с. 34—38')),
    },
    {
      id: 'thermometer', name: 'Термометр', shape: 'thermometer', space: 'hall', at: [-6.37, 1.25, 1.2], turn: 90, lenses: ['science'],
      caption: yes('Десять маленьких ртутных термометров и пирометр заказаны для лаборатории по росписи 1748 года.', at('pss9', 'т. 9, с. 34—38')),
      detail: yes('В 1749 году Рихман передал Ломоносову для лаборатории воздушный насос.', at('letopis', 'с. 143')),
    },
    {
      id: 'bellows', name: 'Мехи', shape: 'bellows', space: 'hall', at: [-1.94, 0.88, -1.38], turn: 90, lenses: ['society', 'history'],
      caption: yes('Трое мехов, молотки, зубила, клещи и песочные часы Ломоносов просил для лаборатории 26 октября 1748 года.', at('letopis', 'с. 132')),
      action: { verb: 'Раздуть', done: 'Мехи дышат', states: 2 },
    },
    {
      id: 'table', name: 'Стол', shape: 'table', space: 'hall', at: [-4.35, 0, -4.27], lenses: ['society'],
      caption: yes('Два сосновых стола с ящиками, десять четвертей на пять, заказаны 15 октября 1748 года, вместе со скамьями и ящиком для угля.', at('pss9', 'т. 9, с. 43')),
    },
    {
      id: 'journal', name: 'Лабораторный журнал', shape: 'manuscript', space: 'hall', at: [-5.05, 0.77, -4.4], lenses: ['history', 'art'],
      caption: yes('«…без лаборатории принужден только однем чтением химических книг и теориею довольствоваться…» — Ломоносов, 1745.', at('pss9', 'т. 9, с. 15')),
      detail: yes('Пробы мозаичных составов хранились при лаборатории в особом покое под номерами, записанными в химическом журнале: так Ломоносов отчитывается в рапорте 25 августа 1752 года.',
        at('pss9', 'т. 9, с. 58—59')),
      action: { verb: 'Записать опыт', done: 'Запись сделана', states: 2 },
    },
    {
      id: 'smalt', name: 'Смальта', shape: 'smalt', space: 'hall', at: [-5.1, 0.48, 4.27], lenses: ['art', 'science'],
      caption: yes('С 1752 года Ломоносов ищет здесь «цветов мозаичных составов» — непрозрачное цветное стекло для мозаики.', at('pss9', 'т. 9, с. 58—59')),
      detail: ours('Оттенки на подносе подобраны по смальте мозаик Ломоносова приблизительно; составов по журналу мы не воспроизводим.',
        'Порядок поиска «цветов» описан в рапорте 1752 года (ПСС, т. 9, с. 58—59); цвета и форма кусочков — допущение.'),
      action: { verb: 'Разложить по цветам', done: 'Палитра разложена', states: 2 },
    },
  ],
  quest: {
    title: 'Огонь, который не гаснет',
    steps: [
      { prompt: 'Где учёный записывает каждый опыт? Найдите книгу на столе у окна.', need: { looked: 'journal' },
        reveal: yes('Пробы хранятся «под номерами» лабораторного журнала: опыт без записи для Ломоносова не опыт.', at('pss9', 'т. 9, с. 58—59')) },
      { prompt: 'Разожгите очаг посреди зала.', need: { item: 'hearth', state: 1 },
        reveal: yes('В представлении 25 октября 1745 года Ломоносов просил и дом профессора строить каменным: огонь в лаборатории придётся держать и ночью.', at('pss9', 'т. 9, с. 20—23')) },
      { prompt: 'Разложите смальту по цветам, как перед набором мозаики.', need: { item: 'smalt', state: 1 },
        reveal: yes('Первый мозаичный образ 1752 года: рама из зелёной меди, 2 фута на 19 дюймов; в январскую треть 1752 года набрано 120 квадратных дюймов, оставалось около 180.', at('pss9', 'т. 9, с. 59'), at('pss10', 'т. 10, с. 384')) },
    ],
    finale: once('«Больше четырех тысяч опытов» для мозаичных составов — так Ломоносов сам писал в 1764 году, развешивая материалы и ставя их в печь своими руками.',
      'Росписи сочинениям и другим трудам Ломоносова (не позднее 19 января 1764 г.); другим документом число не подтверждено.', at('pss10', 'т. 10, с. 396')),
  },
  eggs: [
    { id: 'glass-verse', item: 'smalt', title: 'Стекло в стихах',
      reveal: yes('Химия и поэзия у Ломоносова об одном: «Неправо о вещах те думают, Шувалов, Которые Стекло чтут ниже Минералов…» — «Письмо о пользе Стекла», 1752.', at('pss8', 'т. 8, с. 508')) },
    { id: 'caravan', item: 'journal', title: 'Обоз, которого нет в документах',
      reveal: once('Рыбный обоз 1730 года известен только по «Путешествиям академика Ивана Лепехина» 1805 года. Паспорт 7 декабря 1730 года и показания 1734 года об обозе молчат.',
        '«Путешествия академика Ивана Лепехина», ч. IV, СПб., 1805, с. 300 — по ссылке Летописи; сам текст 1805 года нами не прочитан.',
        at('letopis', 'с. 22, сноска 18'), at('pss10', 'т. 10, с. 322—323')) },
    { id: 'hands', item: 'hearth', title: 'Руки и очи',
      reveal: yes('«Химия руками, математика очами физическими по справедливости назваться может» — «Слово о пользе химии», 6 сентября 1751 года.', at('pss2', 'т. 2, с. 354')) },
  ],
  horizon: {
    then: yes('Здание заложено 3 августа 1748 года и 12 октября доведено «к окончанию»; посуда пришла в 1749 году. В январскую треть 1752 года набрано 120 квадратных дюймов первого мозаичного образа.',
      at('letopis', 'с. 125, 137'), at('pss9', 'т. 9, с. 40, 59')),
    today: {
      ...yes('В 1793 году лабораторию продали академику Озерецковскому, в 1811—1812 годах перестроили в жилой дом, стены разобрали в конце Великой Отечественной войны. Фундаменты открыли раскопки 1988 года. Адрес участка — 2-я линия, 43.',
        at('kes', 'с. 26, 215—216', 'S')),
      asof: '1999',
    },
    vector: {
      forecast: yes('В рапорте 25 августа 1752 года Ломоносов пишет, что кроме физико-химических опытов ищет «цветов мозаичных составов».', at('pss9', 'т. 9, с. 58—59')),
      outcome: yes('15 марта 1753 года ему отвели 211 душ в Копорском уезде под фабрику в Усть-Рудице; в 1755 году мозаики набирают уже там, а не в лаборатории.',
        at('pss9', 'т. 9, с. 684—685'), at('kes', 'с. 204', 'S')),
    },
  },
  sametime: [
    { id: 'chemistry-word', date: '1751-09-06', place: 'Петербург, Академия наук',
      line: yes('В публичном собрании Академии Ломоносов говорит «Слово о пользе химии»: «Широко распростирает химия руки свои в дела человеческие…»', at('pss2', 'т. 2, с. 345, 362')) },
    { id: 'glass-letter', date: '1752', place: 'Петербург',
      line: yes('Ломоносов пишет стихами «Письмо о пользе Стекла» И. И. Шувалову.', at('pss8', 'т. 8, с. 508')) },
    { id: 'lectures', date: '1752—1753', place: 'Петербург, лаборатория',
      line: yes('В помещении лаборатории Ломоносов читает студентам Академического университета курс физической химии.', at('kes', 'с. 215', 'S')) },
    { id: 'report', date: '1752-08-25', place: 'Петербург, лаборатория',
      line: yes('Рапорт Ломоносова: кроме физико-химических опытов он ищет «цветов мозаичных составов»; пробы хранятся под номерами журнала.', at('pss9', 'т. 9, с. 58—59')) },
    { id: 'factory', date: '1753-03-15', place: 'Копорский уезд',
      line: yes('Ломоносову отведено 211 душ под фабрику в Усть-Рудице, в 24 верстах от Ораниенбаума.', at('pss9', 'т. 9, с. 684—685')) },
  ],
  sound: [
    { id: 'fire', space: 'hall', gain: 0.7, note: ours('Треск угля и гул тяги в очаге.', 'Очаг с самодувами по плану 1745 года (ПСС, т. 9, с. 654—655); звук синтезирован.') },
    { id: 'bellows', space: 'hall', gain: 0.45, note: ours('Дыхание мехов при разожжённом очаге.', 'Мехи затребованы 26 октября 1748 года (Летопись, с. 132); звук синтезирован.') },
    { id: 'quill', space: 'hall', gain: 0.35, note: ours('Скрип пера по журналу.', 'Лабораторный журнал упомянут в рапорте 1752 года (ПСС, т. 9, с. 58—59); звук синтезирован.') },
    { id: 'glass', space: 'hall', gain: 0.3, note: ours('Звон стекла о стекло.', 'Реторты и колбы по росписи 1748 года (ПСС, т. 9, с. 34—38); звук синтезирован.') },
    { id: 'wind', space: '*', gain: 0.4, note: ours('Ветер с Невы во дворе, глуше за стенами.', 'Январь на Васильевском острове; суточной записи погоды нет.') },
    { id: 'steps', space: 'yard', gain: 0.5, note: ours('Шаги по снегу во дворе.', 'Снег — допущение по климату (см. «Реконструировано»).') },
  ],
  sources: [
    { id: 'pss2', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'М. В. Ломоносов',
      title: 'Полное собрание сочинений. Т. 2: Труды по физике и химии, 1747—1752. М.; Л.: Изд-во АН СССР', year: 1951,
      url: 'https://feb-web.ru/feb/lomonos/texts/lo0/lo2/lo2-345-.htm' },
    { id: 'pss8', sourceType: 'literary_work', host: 'academic_edition', authorOrInstitution: 'М. В. Ломоносов',
      title: 'Полное собрание сочинений. Т. 8: Поэзия, ораторская проза, надписи, 1732—1764. М.; Л.: Изд-во АН СССР', year: 1959,
      url: 'https://feb-web.ru/feb/lomonos/texts/lo0/lo8/lo8-508-.htm' },
    { id: 'pss9', sourceType: 'archival_doc', host: 'academic_edition', authorOrInstitution: 'М. В. Ломоносов; примечания Н. М. Раскина и др.',
      title: 'Полное собрание сочинений. Т. 9: Служебные документы, 1742—1765. М.; Л.: Изд-во АН СССР', year: 1955,
      url: 'https://feb-web.ru/feb/lomonos/texts/lo0/lo9/lo9-0142.htm' },
    { id: 'pss10', sourceType: 'archival_doc', host: 'academic_edition', authorOrInstitution: 'М. В. Ломоносов',
      title: 'Полное собрание сочинений. Т. 10: Служебные документы. Письма, 1734—1765. М.; Л.: Изд-во АН СССР', year: 1957,
      url: 'https://feb-web.ru/feb/lomonos/texts/lo0/loa/loa-322-.htm', note: 'В заголовках страниц ФЭБ год тома указан как 1952; на титуле — 1957.' },
    { id: 'letopis', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'АН СССР, Институт истории естествознания и техники',
      title: 'Летопись жизни и творчества М. В. Ломоносова. М.; Л.: Изд-во АН СССР', year: 1961,
      url: 'https://feb-web.ru/feb/lomonos/lel-abc/lel-114-.htm', note: 'Записи Летописи несут архивные ссылки; составители по титулу не сверены.' },
    { id: 'kes', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Сост. Э. П. Карпеев',
      title: 'Ломоносов: Краткий энциклопедический словарь. СПб.: Наука', year: 1999,
      url: 'https://feb-web.ru/feb/lomonos/kes-abc/kes/kes-2134.htm' },
  ],
  view: 'garden',
  people: [
    { id: 'stoker', space: 'hall', dress: 'peasant-18c', pose: 'work', at: [-1.9, 2.15], turn: 0,
      note: ours('Работник у очага подкладывает уголь.', 'Сторожа и уголь для лаборатории Ломоносов затребовал 6 октября 1748 года (Летопись, с. 129). ' + PEOPLE_BASIS, at('letopis', 'с. 129')) },
    { id: 'scribe', space: 'hall', dress: 'kaftan-18c', pose: 'work', at: [-3.12, -4.05], turn: 270, palette: [0x4a3a30, 0x7a6440, 0xeae6dc],
      note: ours('Помощник записывает пробу в журнал.', 'Пробы записывались «под номерами» в химический журнал (ПСС, т. 9, с. 58—59). ' + PEOPLE_BASIS, at('pss9', 'т. 9, с. 58—59')) },
    { id: 'student', space: 'hall', dress: 'student-18c', pose: 'read', at: [0.9, 3.2], turn: 180,
      note: ours('Студент Академического университета у стола.', 'В 1752—1753 годах в помещении лаборатории Ломоносов читал студентам курс физической химии (КЭС, с. 215). ' + PEOPLE_BASIS, at('kes', 'с. 215', 'S')) },
    { id: 'student-2', space: 'hall', dress: 'student-18c', pose: 'talk', at: [1.6, 2.6], turn: 230, palette: [0x4b3a2e, 0x6b5a3a, 0xd8d2c4], height: 1.64,
      note: ours('Второй студент спрашивает о пробе.', 'Курс физической химии студентам в лаборатории, 1752—1753 (КЭС, с. 215). ' + PEOPLE_BASIS, at('kes', 'с. 215', 'S')) },
    { id: 'carrier', space: 'yard', dress: 'peasant-18c', pose: 'carry', at: [-20, 9.4], path: [[-6.5, 9.4], [-3.9, 7.0]], palette: [0x5e5244, 0x7d705c, 0x8a3a2a],
      note: ours('Во двор несут уголь к лаборатории.', '«Сто четвертей» угля получено 31 мая 1749 года (Летопись, с. 144). ' + PEOPLE_BASIS, at('letopis', 'с. 144')) },
    /* B-2: the rest of the class, the watchman and the cart in the yard (how many students came is not recorded: ours) */
    { id: 'student-3', space: 'hall', dress: 'student-18c', pose: 'write', at: [-0.2, 3.3], turn: 160, palette: [0x3f4a3a, 0x6b5a3a, 0xd8d2c4], height: 1.68,
      note: ours('Студент записывает за профессором.', 'Курс физической химии студентам в лаборатории, 1752—1753 (КЭС, с. 215); сколько их было, мы не нашли. ' + PEOPLE_BASIS, at('kes', 'с. 215', 'S')) },
    { id: 'student-4', space: 'hall', dress: 'student-18c', pose: 'stand', at: [2.3, 3.4], turn: 200, palette: [0x55463a, 0x6b5a3a, 0xd8d2c4], height: 1.71,
      note: ours('Студент смотрит на пробу.', 'Курс физической химии студентам в лаборатории, 1752—1753 (КЭС, с. 215). ' + PEOPLE_BASIS, at('kes', 'с. 215', 'S')) },
    { id: 'watchman', space: 'yard', dress: 'peasant-18c', pose: 'stand', at: [-9.2, 6.8], turn: 120, palette: [0x6a5a48, 0x7d705c, 0x8a3a2a], height: 1.72,
      note: ours('Сторож у входа во двор.', 'Сторожа для лаборатории Ломоносов затребовал 6 октября 1748 года (Летопись, с. 129); его место — допущение. ' + PEOPLE_BASIS, at('letopis', 'с. 129')) },
    { id: 'carter', space: 'yard', dress: 'peasant-18c', pose: 'work', at: [-14.6, 10.4], turn: 90, palette: [0x5a4c3e, 0x7a6c58, 0x8a3a2a], height: 1.7,
      note: ours('Работник разгружает воз с углём.', '«Сто четвертей» угля получено 31 мая 1749 года (Летопись, с. 144); воз и работник — допущение. ' + PEOPLE_BASIS, at('letopis', 'с. 144')) },
  ],
  weather: { cover: 0.6, falls: { kind: 'snow', k: 0.5 }, wind: { k: 0.45 }, snow: true,
    note: ours('Зима, редкий снег, ветер с Невы.', 'Суточной записи погоды нет: снег и ветер даны по климату Петербурга.') },
  groves: QUARTER_GROVES,
  smoke: [[hearth.x, 10.4, hearth.z], ...QUARTER_SMOKE],
  gaps: [
    'Соседние дома, сараи, заборы, деревья и дымы вокруг двора — наша реконструкция: плана этих участков мы не нашли. По источникам известно, что сад лежал между 1-й и 2-й линиями, а Боновы дома стояли по 2-й; башня Кунсткамеры после пожара 1747 года ещё не восстановлена.',
    'Лица не изображены: облик Ломоносова и его помощников в 1752 году по иконографии не сверен; фигуры в зале — люди эпохи, не портреты.',
    'Синхрония пока только петербургская и академическая: мировые события 1751—1753 годов войдут, когда будут сверены по источникам.',
    'Москва Ломоносова — 1731 год (Спасские школы) и 1755 год (университет в здании Главной аптеки у Воскресенских ворот, не на Моховой) — следующие сцены машины времени.',
  ],
};
