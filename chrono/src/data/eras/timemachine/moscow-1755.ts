/* Открытие Московского университета в здании Главной аптеки у Воскресенских ворот: 26 апреля (7 мая) 1755 года.

   Источники — электронное научное издание «Ломоносов» ФЭБ (ИМЛИ РАН), прочитаны на страницах ФЭБ 16 декабря 2026 года (заметка
   data/research/v66/moscow-university-1755.md): письмо Ломоносова И. И. Шувалову об учреждении университета (ПСС, т. 10, с. 508—514)
   и примечания к нему (с. 832—834); «Проект регламента московских гимназий» (ПСС, т. 9, с. 443—461) и примечания (с. 853—855);
   «Летопись жизни и творчества М. В. Ломоносова» (1961), записи 1754 и 1755 годов; статья «Московский университет» в
   «Ломоносов: Краткий энциклопедический словарь» (1999, с. 111). Облик людей — по записям Метрополитен-музея.

   Что поправлено в задании. Университет открыт 26 апреля 1755 года, и в тот же день — «инавгурация московских гимназий»: гимназии
   к этому дню уже были укомплектованы учениками (ПСС, т. 9, с. 853—854, по «Санктпетербургским ведомостям» 1755 г., № 39) — раньше
   университета они не открывались. Ломоносова в Москве не было: 26 апреля он произносил в Петербурге «Слово похвальное Петру
   Великому» (Летопись, с. 247). Ивановская площадь Кремля для 1755 года нами не подтверждена и в сцену не входит.

   Мер здания Главной аптеки мы не нашли: зал, фасад, кровля и ворота — реконструкция, и сцена так её и называет.

   Схема 2.6 (16 декабря 2026, заметка data/research/v67/streets-upgrade.md): верхний этаж одет фасадом (окна, карниз, вальмовая
   кровля), ворота и стена Китай-города — с зубцами; стена теперь идёт поперёк проездов ворот (прежде она стояла у них на пути);
   за площадью — каменный и два деревянных дома; деревянный настил проезда, телеги, бочки, лотки, поленницы, берёзы и липы, дым
   из труб. Апрель — май: саней нет. Всё это — реконструкция с основанием в заметке каждой строки. */

import type { FabricPart, RoomScene, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the building, reconstruction: a two-storey stone house, the hall of the act on the ground floor ———— */
const T = 0.9, H = 5.0;                                   // wall and the hall's height
const X0 = -8, X1 = 8, Z0 = -5, Z1 = 5;                  // inner faces of the hall
const SILL = 1.1, WIN = 2.3;

type Opening = [number, number, 'window' | 'door'];
function wall(axis: 'x' | 'z', fixed: number, from: number, to: number, openings: Opening[]): FabricPart[] {
  const parts: FabricPart[] = [];
  const piece = (a: number, b: number, y0: number, y1: number, material: FabricPart['material'], th = T, glow?: number) => {
    if (b - a < 0.01 || y1 - y0 < 0.01) return;
    const c = (a + b) / 2, len = b - a;
    parts.push(axis === 'x'
      ? { kind: 'box', at: [c, y0, fixed], size: [len, y1 - y0, th], material, ...(glow ? { glow } : {}) }
      : { kind: 'box', at: [fixed, y0, c], size: [th, y1 - y0, len], material, ...(glow ? { glow } : {}) });
  };
  let cursor = from;
  for (const [c, w, kind] of [...openings].sort((a, b) => a[0] - b[0])) {
    const a = c - w / 2, b = c + w / 2;
    piece(cursor, a, 0, H, 'plaster');
    if (kind === 'window') {
      piece(a, b, 0, SILL, 'plaster');
      piece(a, b, SILL + WIN, H, 'plaster');
      piece(a, b, SILL, SILL + WIN, 'glass', 0.08, 1);
      piece(a - 0.08, b + 0.08, SILL - 0.1, SILL, 'stone', T + 0.14);
    } else {
      piece(a, b, 2.9, H, 'plaster');
      piece(a, a + 0.08, 0, 2.9, 'oak', T + 0.1);
      piece(b - 0.08, b, 0, 2.9, 'oak', T + 0.1);
    }
    cursor = b;
  }
  piece(cursor, to, 0, H, 'plaster');
  return parts;
}

const table = { x: 0, z: -3.9, w: 6.2, d: 1.0, top: 0.8 };
const cabinet = { x: -7.45, z: -2.6, w: 0.9, d: 2.8, top: 0.9 };
const benches = [-1.0, 1.4, 3.6];
const gate = { x: 30, z: 14, w: 8, d: 12 };              // the Resurrection Gate: position and size, reconstruction

const fabric: FabricPart[] = [
  /* the ground before the building: April earth (reconstruction), and the stone plinth */
  { kind: 'box', at: [10, -0.08, 12], size: [110, 0.06, 90], material: 'earth' },
  { kind: 'box', at: [0, -0.4, 0], size: [X1 - X0 + 2 * T + 0.6, 0.4, Z1 - Z0 + 2 * T + 0.6], material: 'stone' },
  { kind: 'box', at: [0, -0.02, 0], size: [X1 - X0, 0.02, Z1 - Z0], material: 'board' },
  /* the walls of the hall: four windows and the door to the square in the south wall, two windows east and west */
  ...wall('x', Z1 + T / 2, X0 - T, X1 + T, [[-5.6, 1.3, 'window'], [-2.8, 1.3, 'window'], [0, 1.8, 'door'], [2.8, 1.3, 'window'], [5.6, 1.3, 'window']]),
  ...wall('x', Z0 - T / 2, X0 - T, X1 + T, [[-4.2, 1.3, 'window'], [4.2, 1.3, 'window']]),
  ...wall('z', X0 - T / 2, Z0, Z1, [[-1.5, 1.3, 'window'], [2.0, 1.3, 'window']]),
  ...wall('z', X1 + T / 2, Z0, Z1, [[-1.5, 1.3, 'window'], [2.0, 1.3, 'window']]),
  /* the ceiling of the hall; the upper storey, dressed (2.6): its windows, cornice and hipped roof (reconstruction) */
  { kind: 'box', at: [0, H, 0], size: [X1 - X0, 0.25, Z1 - Z0], material: 'plaster' },
  { kind: 'box', at: [0, H, 0], size: [X1 - X0 + 2 * T, 4.2, Z1 - Z0 + 2 * T], material: 'plaster',
    dress: { style: 'rus-stone', floors: 1, bays: 5, roof: 'hip', roofMaterial: 'roof', plinth: 0 } },
  /* the long table of the act, under green cloth */
  { kind: 'box', at: [table.x, table.top - 0.05, table.z], size: [table.w, 0.05, table.d], material: 'oak' },
  { kind: 'box', at: [table.x, 0, table.z + 0.02], size: [table.w + 0.06, table.top - 0.05, table.d + 0.06], material: 'cloth' },
  /* the chairs behind it */
  ...[-2.4, -0.8, 0.8, 2.4].map((x) => ({ kind: 'box' as const, at: [x, 0, table.z - 0.85] as [number, number, number], size: [0.55, 1.15, 0.5] as [number, number, number], material: 'oak' as const })),
  /* benches for the students and pupils */
  ...benches.flatMap((z) => [-1, 1].map((side) => ({ kind: 'box' as const, at: [side * 3.6, 0.42, z] as [number, number, number], size: [4.2, 0.06, 0.4] as [number, number, number], material: 'board' as const }))),
  ...benches.flatMap((z) => [-5.4, -1.8, 1.8, 5.4].map((x) => ({ kind: 'box' as const, at: [x, 0, z] as [number, number, number], size: [0.08, 0.42, 0.36] as [number, number, number], material: 'board' as const }))),
  /* the apothecary's cupboard left by the west wall */
  { kind: 'box', at: [cabinet.x, 0, cabinet.z], size: [cabinet.w, cabinet.top, cabinet.d], material: 'oak' },
  { kind: 'box', at: [cabinet.x - 0.2, cabinet.top, cabinet.z], size: [0.45, 1.5, cabinet.d], material: 'oak' },
  /* the Resurrection Gate of Kitay-gorod: two passages between three piers, the gate's body with merlons, two tent towers
     (reconstruction). The passages run along x. */
  ...[-1, 0, 1].map((k) => ({ kind: 'box' as const, at: [gate.x, 0, gate.z + k * 4.6] as [number, number, number], size: [gate.w, 6.5, 2.4] as [number, number, number], material: 'brick' as const })),
  { kind: 'box', at: [gate.x, 6.5, gate.z], size: [gate.w, 3.2, gate.d], material: 'brick', dress: { style: 'rus-stone', floors: 0, roof: 'none', crenels: true } },
  ...[-1, 1].map((k): FabricPart => ({ kind: 'box', at: [gate.x, 9.7, gate.z + k * 4.2], size: [3.2, 5.0, 3.2], material: 'brick', dress: { style: 'rus-stone', floors: 1, bays: 1, roof: 'none' } })),
  ...[-1, 1].map((k) => ({ kind: 'pyramid' as const, at: [gate.x, 14.7, gate.z + k * 4.2] as [number, number, number], size: [3.4, 6.5, 3.4] as [number, number, number], material: 'roof' as const })),
  /* the wall of Kitay-gorod running from the gate both ways, across the passages (2.6: merlons along its top) */
  { kind: 'box', at: [gate.x, 0, gate.z + gate.d / 2 + 20], size: [4.5, 7.0, 40], material: 'brick', dress: { style: 'rus-stone', floors: 0, roof: 'none', crenels: true } },
  { kind: 'box', at: [gate.x, 0, gate.z - gate.d / 2 - 15], size: [4.5, 7.0, 30], material: 'brick', dress: { style: 'rus-stone', floors: 0, roof: 'none', crenels: true } },
  /* houses beyond the square: a stone house and a wooden one (reconstruction) */
  { kind: 'box', at: [-12, 0, 50], size: [20, 9, 11], material: 'plaster', tint: 0xe8d9b0, dress: { style: 'rus-stone', floors: 2, bays: 6, roof: 'hip', roofMaterial: 'roof' } },
  { kind: 'box', at: [12, 0, 51], size: [13, 6.5, 9], material: 'log', dress: { style: 'rus-wood', floors: 1, bays: 4, roof: 'gable', roofMaterial: 'shingle' } },
  { kind: 'box', at: [-34, 0, 30], size: [9, 6, 14], material: 'log', dress: { style: 'rus-wood', floors: 1, bays: 3, roof: 'gable', roofMaterial: 'shingle' } },
];

export const moscow1755: RoomScene = {
  schemaVersion: '2.18',
  id: 'moscow-university-1755',
  place: 'Москва',
  title: 'Главная аптека: открытие университета',
  year: 1755,
  date: '1755-05-07',
  hour: 11,
  lat: 55.7553,
  lng: 37.6178,
  calendar: 'julian',
  dateLine: '26 апреля (7 мая) 1755 года',
  lede: yes('26 апреля (7 мая) 1755 года в здании Главной аптеки у Воскресенских ворот открывается Московский университет. Ломоносов в этот день — в Петербурге.',
    at('kes', 'с. 111', 'S'), at('letopis', 'с. 247')),
  spaces: [
    { id: 'hall', name: 'Зал акта', kind: 'interior', bounds: [X0 + 0.4, X1 - 0.4, Z0 + 0.4, Z1 - 0.4], ceiling: H,
      blocks: [[table.x - table.w / 2, table.x + table.w / 2, table.z - 1.2, table.z + table.d / 2], [cabinet.x - cabinet.w / 2, X0 + 1.1, cabinet.z - cabinet.d / 2, cabinet.z + cabinet.d / 2],
        ...benches.flatMap((z) => [-1, 1].map((side) => [side * 3.6 - 2.1, side * 3.6 + 2.1, z - 0.2, z + 0.2] as [number, number, number, number]))],
      eye: [7.2, 1.7, 4.5], aim: [-1.0, 1.3, -3.9], fov: 60,   /* B-34: a step back from the last bench, the seated student off the lens */ doors: [{ to: 'square', at: [0, Z1 - 0.4], label: 'На площадь' }] },
    { id: 'square', name: 'У Воскресенских ворот', kind: 'street', bounds: [-30, 44, Z1 + T + 0.6, 40], ceiling: 120,
      blocks: [[gate.x - gate.w / 2, gate.x + gate.w / 2, gate.z - gate.d / 2 - 0.2, gate.z + gate.d / 2 + 0.2], [gate.x - 2.3, gate.x + 2.3, gate.z + gate.d / 2, 60],
        [gate.x - 2.3, gate.x + 2.3, -30, gate.z - gate.d / 2], [-38.5, -29.5, 23, 37]],
      eye: [8, 1.7, 26], aim: [0, 4.5, 0], fov: 56, doors: [{ to: 'hall', at: [0, Z1 + T + 0.6], label: 'В здание' }] },
  ],
  fabric: {
    parts: fabric,
    /* B-52: the town round the square, seen in a free flight from 60—100 m — low houses of wood and stone with their yards, and a
       few parish churches over them (a type, not a portrait: their number and places ours; the gap below says so) */
    features: [{ kind: 'skyline', id: 'moscow-1755', items: [
      { type: 'town', bearing: [0, 360], distance: [70, 520], count: 480, seed: 1755, height: [5, 11] },
      { type: 'town', bearing: [0, 360], distance: [520, 1500], count: 700, seed: 1756, height: [5, 12] },
      { type: 'onion-church', bearing: 30, distance: 260, height: 30, width: 12, heads: 5, belfry: 26 },
      { type: 'onion-church', bearing: 115, distance: 420, height: 24, width: 10, heads: 1, belfry: 20 },
      { type: 'onion-church', bearing: 205, distance: 340, height: 27, width: 11, heads: 5, gilt: true, belfry: 24 },
      { type: 'onion-church', bearing: 290, distance: 300, height: 22, width: 9, heads: 1, belfry: 18 },
      { type: 'onion-church', bearing: 330, distance: 700, height: 26, width: 10, heads: 1 },
    ] }],
    measure: ours('Мер здания Главной аптеки мы не нашли. Достоверно место — у Воскресенских ворот, где теперь стоит Исторический музей; зал, фасад и кровля — реконструкция.',
      'Место — по статье «Московский университет» (КЭС, с. 111); обмеров, планов и изображений здания 1755 года мы не читали.',
      at('kes', 'с. 111', 'S')),
    reconstructed: [
      'Здание — двухэтажный каменный дом, зал 16 × 10 м высотой 5 м: размеры и число окон — допущение.',
      'Стол акта под сукном, стулья и скамьи для студентов и гимназистов — по смыслу торжественного акта, не по описанию.',
      'Аптечный шкаф у западной стены, ступка и склянки — память о Главной аптеке: аптечной утвари 1755 года в источниках нет.',
      'Воскресенские ворота (два проезда, две шатровые башни) и стена Китай-города, идущая от ворот в обе стороны поперёк проездов, с зубцами по верху, — по общему облику, без обмеров; их положение относительно аптеки приблизительно.',
      'Наружный вид здания — каменный дом московской традиции: наличники, карниз, вальмовая кровля — допущение: изображений Главной аптеки 1755 года мы не нашли.',
      'Земля площади, деревянный настил проезда через ворота и пасмурный весенний свет — допущение: чем была вымощена площадь в 1755 году, мы не нашли (общая история московского благоустройства — Е. В. и А. Беляевы, 2021, без подробностей по месту); погода 26 апреля 1755 года по записи не найдена.',
      'Дома за площадью (каменный и два деревянных), телеги, бочки, лотки, липы и берёзы — допущение: плана площади 1755 года мы не читали. Поленницы — по регламенту гимназий: дрова велено получать с подмосковной деревни (ПСС, т. 9, с. 447).',
      'Час (11:00) выбран для света: час акта в прочитанных источниках не назван.',
    ],
  },
  items: [
    {
      id: 'decree', name: 'Указ об учреждении университета', shape: 'scroll', space: 'hall', at: [-1.1, table.top, table.z], lenses: ['history', 'society'], feel: 'paper',
      caption: yes('12 января 1755 года, в Татьянин день — именины матери И. И. Шувалова, — Елизавета Петровна подписала указ об учреждении университета.',
        at('kes', 'с. 111', 'S')),
      detail: yes('19 июля 1754 года Сенат рассмотрел и утвердил проект Шувалова. Ломоносов много беседовал с ним об университете и письмом изложил своё мнение о его устройстве.',
        at('kes', 'с. 111', 'S'), at('letopis', 'с. 237')),
      action: { verb: 'Развернуть указ', done: 'Указ развёрнут', states: 2 },
    },
    {
      id: 'letter', name: 'Письмо Ломоносова Шувалову', shape: 'manuscript', space: 'hall', at: [1.0, table.top, table.z], lenses: ['history', 'art'], feel: 'paper',
      caption: yes('«При Университете необходимо должна быть Гимназия, без которой Университет, как пашня без семян». — Ломоносов, 1754.',
        at('pss10', 'т. 10, с. 514')),
      detail: yes('В письме — не меньше двенадцати профессоров на трёх факультетах. В проекте, поданном в Сенат, их стало десять, а к предметам прибавилась геральдика.',
        at('pss10', 'т. 10, с. 513—514; примечания, с. 833—834')),
    },
    {
      id: 'books', name: 'Латинская грамматика', shape: 'books', space: 'hall', at: [-2.4, table.top, table.z + 0.1], turn: 20, lenses: ['art', 'society'], feel: 'paper',
      caption: yes('В первом латинском классе — «Латинская грамматика» с российским переводом, напечатанная при Академии наук: так в регламенте Ломоносова.',
        at('pss9', 'т. 9, с. 458')),
      detail: yes('В августе 1755 года речь Н. Н. Поповского «в начатии философских лекций» напечатана в «Ежемесячных сочинениях» с поправками Ломоносова.',
        at('letopis', 'с. 249, примеч. 7')),
      action: { verb: 'Открыть книгу', done: 'Книга открыта', states: 2 },
    },
    {
      id: 'candle', name: 'Свеча', shape: 'candle', space: 'hall', at: [2.5, table.top, table.z], lenses: ['society'], feel: 'metal',
      caption: yes('На свечи, бумагу, перья, чернила и самые нужные книги — 3 руб. 60 коп. на школьника за два года, по регламенту Ломоносова.',
        at('pss9', 'т. 9, с. 449')),
      action: { verb: 'Зажечь свечу', done: 'Свеча горит', states: 2 },
    },
    {
      id: 'inkwell', name: 'Чернильница', shape: 'inkwell', space: 'hall', at: [0.1, table.top, table.z - 0.15], lenses: ['art', 'society'], feel: 'glass',
      caption: yes('«Науки благороднейшими человеческими упражнениями справедливо почитаются и не терпят порабощения» — первые слова регламента гимназий.',
        at('pss9', 'т. 9, с. 443')),
    },
    {
      id: 'desk', name: 'Школьный стол', shape: 'desk', space: 'hall', at: [-6.4, 0, 3.4], turn: 180, lenses: ['society'], feel: 'wood',
      caption: yes('Урок отвечают наизусть в первый час, до прихода учителя: старший школьник отмечает, кто знает, и кладёт таблицу учителю на стол.',
        at('pss9', 'т. 9, с. 452')),
    },
    {
      id: 'mortar', name: 'Аптечная ступка', shape: 'mortar', space: 'hall', at: [cabinet.x + 0.1, cabinet.top, cabinet.z - 0.7], lenses: ['science', 'history'], feel: 'metal',
      caption: ours('Аптеки здесь уже нет: здание отдали университету и отремонтировали. Ступка — память о Главной аптеке, не предмет описи.',
        'КЭС, с. 111: здание «Главной аптеки» отведено университету, в нём произведён ремонт. Аптечной утвари 1755 года в прочитанных источниках нет — ступка наше допущение.',
        at('kes', 'с. 111', 'S')),
      action: { verb: 'Растолочь', done: 'Пестик в работе', states: 2 },
    },
    {
      id: 'flasks', name: 'Склянки', shape: 'flasks', space: 'hall', at: [cabinet.x + 0.1, cabinet.top, cabinet.z + 0.6], turn: 90, lenses: ['science'], feel: 'glass',
      caption: yes('В медицинском факультете — профессора химии, натуральной истории и анатомии: так предлагал Ломоносов в письме Шувалову.',
        at('pss10', 'т. 10, с. 514')),
    },
  ],
  quest: {
    title: 'Пашня и семена',
    steps: [
      { prompt: 'Найдите на столе письмо Ломоносова Шувалову.', need: { looked: 'letter' },
        reveal: yes('Письмо написано не позднее первой половины июля 1754 года: части его почти дословно вошли в проект, поданный в Сенат 19 июля.',
          at('pss10', 'т. 10, примечания, с. 832—833')) },
      { prompt: 'Разверните указ.', need: { item: 'decree', state: 1 },
        reveal: yes('12 января 1755 года сумму на содержание университета и гимназий увеличили с 10 000 до 15 000 рублей.',
          at('pss9', 'т. 9, примечания, с. 853')) },
      { prompt: 'Включите линзу «Обществознание»: кого принимают в гимназии?', need: { lens: 'society' },
        reveal: yes('Гимназий две: для дворян и для разночинцев. Крепостного примут, только если помещик даст ему вольную, — Ломоносов раздельному обучению не сочувствовал.',
          at('pss9', 'т. 9, с. 443—444; примечания, с. 854')) },
    ],
    finale: yes('26 апреля (7 мая) 1755 года, в день открытия, гимназии уже были укомплектованы учениками, — писали «Санктпетербургские ведомости» 16 мая.',
      at('pss9', 'т. 9, примечания, с. 853—854')),
  },
  eggs: [
    { id: 'twenty', item: 'desk', title: 'Ученик двадцати лет',
      reveal: yes('В черновике регламента Ломоносов разрешал принять ученика «лет около двадцати»: сам он поступил в Славяно-греко-латинскую академию на двадцатом году.',
        at('pss9', 'т. 9, примечания, с. 854')) },
    { id: 'plaque', item: 'mortar', title: 'Доска не на той стороне',
      reveal: yes('Мемориальная доска об университете на Историческом музее обращена к Манежной площади, «что неверно», — отмечает словарь «Ломоносов» 1999 года.',
        at('kes', 'с. 111', 'S')) },
    { id: 'rewards', item: 'inkwell', title: 'Не только линейка',
      reveal: yes('В регламенте Ломоносова не только наказания — линейка-ферула, хлеб и вода, — но и шкала наград: у других авторов того времени её нет.',
        at('pss9', 'т. 9, с. 460; примечания, с. 854—855')) },
  ],
  horizon: {
    then: yes('Под университет отвели здание Главной аптеки: ремонт, книги для библиотеки, набор студентов и гимназистов. Первыми профессорами стали ученики Ломоносова Поповский и Барсов.',
      at('kes', 'с. 111', 'S')),
    today: {
      ...yes('На месте Главной аптеки стоит здание Исторического музея. С 1940 года университет носит имя М. В. Ломоносова.', at('kes', 'с. 111', 'S')),
      asof: '1999',
    },
    vector: {
      forecast: yes('«Сначала можно проняться теми, сколько найдутся. Со временем комплет наберется»: план университета, писал Ломоносов, должен служить «во все будущие роды».',
        at('pss10', 'т. 10, с. 513')),
      outcome: yes('Многие кафедры проекта долго оставались вакантными; а из университета XVIII века вышли Фонвизин, Новиков, Баженов, Аничков, Десницкий.',
        at('pss10', 'т. 10, примечания, с. 833'), at('kes', 'с. 111', 'S')),
    },
  },
  sametime: [
    { id: 'peter-word', date: '1755-04-26', place: 'Петербург, Академия наук',
      line: yes('В тот же день Ломоносов произносит в публичном собрании Академии «Слово похвальное Петру Великому».', at('letopis', 'с. 247')) },
    { id: 'monthly', date: '1755-01-13', place: 'Петербург, Академия наук',
      line: yes('Академическое собрание одобряет название нового журнала: «Ежемесячные сочинения к пользе и увеселению служащие».', at('letopis', 'с. 244')) },
    { id: 'amsterdam', date: '1755-05', place: 'Амстердам',
      line: yes('В журнале Формея «Nouvelle Bibliothèque Germanique» по-французски выходит статья Ломоносова об обязанностях журналистов.', at('letopis', 'с. 247')) },
    { id: 'euler', date: '1755-05-18', place: 'Петербург — Берлин',
      line: yes('Журнал «Le Caméléon Littéraire» печатает письмо Эйлера из Берлина к Ломоносову.', at('letopis', 'с. 248')) },
    { id: 'popovsky', date: '1755-08', place: 'Москва — Петербург',
      line: yes('Ломоносов правит речь Поповского «в начатии философских лекций» при Московском университете.', at('letopis', 'с. 249')) },
  ],
  sound: [
    { id: 'crowd', space: 'hall', gain: 0.5, note: ours('Гул собравшихся перед актом.', 'Торжественное открытие 26 апреля 1755 года (КЭС, с. 111); число гостей неизвестно, звук синтезирован.') },
    { id: 'steps', space: 'hall', gain: 0.35, note: ours('Шаги по дощатому полу.', 'Пол — допущение (см. «Реконструировано»); звук синтезирован.') },
    { id: 'quill', space: 'hall', gain: 0.25, note: ours('Скрип пера за столом акта.', 'Перья и чернила названы в регламенте (ПСС, т. 9, с. 449); звук синтезирован.') },
    { id: 'bells', space: 'square', gain: 0.45, note: ours('Далёкий колокольный звон над Китай-городом.', 'Звон в день акта источниками не описан; звук синтезирован.') },
    { id: 'wind', space: 'square', gain: 0.3, note: ours('Весенний ветер на площади.', 'Погода дня не найдена; звук синтезирован.') },
  ],
  people: [
    { id: 'professor', space: 'hall', dress: 'kaftan-18c', pose: 'talk', at: [0.2, -2.9], turn: 180, palette: [0x2f2a3a, 0xd6c58d, 0x957a43], height: 1.72,
      note: ours('Профессор говорит речь у стола акта.',
        'Кафтан, камзол и штаны — по британскому костюму ок. 1760 года (The Metropolitan Museum of Art, 1996.117a–c); цвет сукна приглушён. Кто говорил и в каком платье, мы не изображаем.',
        at('metsuit1760', '1996.117a–c', 'S')) },
    { id: 'curator', space: 'hall', dress: 'kaftan-18c', pose: 'stand', at: [-3.2, -3.0], turn: 160, palette: [0x9e8e6b, 0xb0a17e, 0x725b3a], height: 1.75,
      note: ours('Знатный гость в шёлковом кафтане.',
        'Покрой — по французскому кафтану ок. 1750 года (The Metropolitan Museum of Art, 11.51.2); лицо и имя не изображаются.',
        at('metcoat1750', '11.51.2', 'S')) },
    { id: 'student-a', space: 'hall', dress: 'student-18c', pose: 'read', at: [-3.4, 0.4], turn: 0, palette: [0x5a4a3a, 0xd9cfbd, 0x2b2420], height: 1.7,
      note: ours('Студент слушает акт со своей тетрадью.',
        'Простой суконный кафтан по крою кафтана ок. 1750 года (The Metropolitan Museum of Art, 11.51.2); платье студентов 1755 года по документу нами не сверено.',
        at('metcoat1750', '11.51.2', 'S')) },
    { id: 'student-b', space: 'hall', dress: 'student-18c', pose: 'stand', at: [3.6, 0.6], turn: 10, palette: [0x3d4a3a, 0xd9cfbd, 0x2b2420], height: 1.68,
      note: ours('Второй студент стоит у скамьи.',
        'То же основание, что у первого студента (The Metropolitan Museum of Art, 11.51.2).', at('metcoat1750', '11.51.2', 'S')) },
    { id: 'pupil', space: 'hall', dress: 'student-18c', pose: 'sit', at: [-4.6, 3.9], turn: 0, palette: [0x6b5a48, 0xe3dbce, 0x2b2420], height: 1.55,
      note: ours('Гимназист на скамье.',
        'К 26 апреля гимназии были укомплектованы учениками (ПСС, т. 9, с. 853—854); платье — допущение по кафтану ок. 1750 года (The Metropolitan Museum of Art, 11.51.2).',
        at('pss9', 'т. 9, примечания, с. 853—854'), at('metcoat1750', '11.51.2', 'S')) },
    { id: 'watchman', space: 'square', dress: 'peasant-18c', pose: 'stand', at: [2.2, Z1 + T + 1.4], turn: 180, palette: [0xc79463, 0xe0b785, 0x7f4e2a], height: 1.7,
      note: ours('Сторож у дверей.',
        'Сторожа названы в регламенте гимназий (ПСС, т. 9, с. 447); одежда — по гравюре Ж.-Б. Лепренса «Русская пляска» (The Metropolitan Museum of Art, 22.64.1(59)) и русской кукле конца XVIII века (2009.300.1718).',
        at('pss9', 'т. 9, с. 447'), at('metleprince', '22.64.1(59)', 'S'), at('metdoll', '2009.300.1718', 'S')) },
    { id: 'carter', space: 'square', dress: 'peasant-18c', pose: 'carry', at: [-18, 20], path: [[-18, 20], [12, 20], [12, 30], [-18, 30]], palette: [0x7f4e2a, 0xe0b785, 0xc79463], height: 1.68,
      note: ours('Работник несёт дрова через площадь.',
        'Дрова для университета и гимназий регламент велит получать с подмосковной деревни (ПСС, т. 9, с. 447); одежда — по гравюре Ж.-Б. Лепренса (The Metropolitan Museum of Art, 22.64.1(59)).',
        at('pss9', 'т. 9, с. 447'), at('metleprince', '22.64.1(59)', 'S')) },
    /* B-2: more of the act's listeners and a passer-by (places ours) */
    { id: 'student-c', space: 'hall', dress: 'student-18c', pose: 'sit', at: [4.8, 3.9], turn: 0, palette: [0x4a4234, 0xe3dbce, 0x2b2420], height: 1.68,
      note: ours('Студент на скамье слушает речь.', 'То же основание, что у первых студентов: простой суконный кафтан по крою кафтана ок. 1750 года (The Metropolitan Museum of Art, 11.51.2); кто сидел на скамьях, не записано.', at('metcoat1750', '11.51.2', 'S')) },
    { id: 'pupil-b', space: 'hall', dress: 'student-18c', pose: 'sit', at: [-2.4, 3.9], turn: 0, palette: [0x5e4e3e, 0xe3dbce, 0x2b2420], height: 1.52,
      note: ours('Второй гимназист.', 'К 26 апреля гимназии были укомплектованы учениками (ПСС, т. 9, с. 853—854); платье — допущение по кафтану ок. 1750 года (The Met, 11.51.2).',
        at('pss9', 'т. 9, примечания, с. 853—854'), at('metcoat1750', '11.51.2', 'S')) },
    { id: 'guest-b', space: 'hall', dress: 'kaftan-18c', pose: 'stand', at: [3.4, -3.1], turn: 200, palette: [0x3a4a5a, 0xcfc3a0, 0x957a43], height: 1.7,
      note: ours('Гость акта в суконном кафтане.', 'Покрой — по британскому костюму ок. 1760 года (The Metropolitan Museum of Art, 1996.117a–c); кто из гостей стоял у стола, не записано.', at('metsuit1760', '1996.117a–c', 'S')) },
  ],
  view: 'city',
  /* 2.6: the road through the gate, the trees, the things about the square, the smoke of the chimneys */
  roads: [
    { line: [[-30, gate.z], [gate.x + 40, gate.z]], width: 9, surface: 'timber',
      note: ours('Проезд через Воскресенские ворота, мощённый брёвнами.', 'Деревянный настил — допущение по общей истории московского благоустройства XIV—XIX веков (Е. В. Беляева, А. Беляев, 2021); чем был вымощен этот проезд в 1755 году, мы не нашли.',
        at('belyaev2021b', '№ 4, с. 99—109, аннотация', 'S')) },
    { line: [[0, Z1 + T + 0.6], [0, gate.z]], width: 3, surface: 'timber',
      note: ours('Мостки от дверей к проезду.', 'То же основание, что у проезда через ворота.', at('belyaev2021b', 'аннотация', 'S')) },
  ],
  groves: [
    { tree: 'birch', at: [[-26, 18], [-22, 26], [38, 34]],
      note: ours('Берёзы у площади.', 'Деревья у Воскресенских ворот в 1755 году нами не найдены ни на плане, ни в описании; берёза — допущение.') },
    { tree: 'lime', at: [[-20, 43], [-4, 43.5], [6, 44]],
      note: ours('Липы перед домами за площадью.', 'Как у берёз: вид и места деревьев — допущение.') },
  ],
  clutter: [
    { kind: 'cart', at: [[-14, 11, 80], [18, 27, 200]],
      note: ours('Телеги на площади.', 'Припасы, дрова и работников университету и гимназиям регламент велит получать с подмосковной деревни (ПСС, т. 9, с. 447); телеги, их вид и места — допущение.',
        at('pss9', 'т. 9, с. 447')) },
    { kind: 'barrel', at: [[-20, 8.5], [-19.2, 8.9], [-20.4, 9.6], [24, 24]],
      note: ours('Бочки у стены и у ворот.', 'Бочки — допущение: убранство площади в день акта источниками не описано.') },
    { kind: 'stall', at: [[-24, 36, 180], [-14, 37, 180], [-4, 37.5, 180]],
      stall: { goods: ['bread', 'crocks', 'greens'], roof: 'planks' },
      note: ours('Торговые лотки у ворот.', 'Торговля у Воскресенских ворот в 1755 году нами не подтверждена; лотки — допущение.') },
    { kind: 'woodpile', at: [[-26, 8, 90], [10, 8.2, 0]],
      note: ours('Поленницы у здания.', 'Дрова для университета и гимназий велено получать с подмосковной деревни (ПСС, т. 9, с. 447); поленницы и их места — допущение.',
        at('pss9', 'т. 9, с. 447')) },
  ],
  smoke: [[-4, H + 7.5, 0], [4, H + 7.5, 0], [-12, 13, 50], [12, 9.5, 51], [-34, 9, 30]],
  sources: [
    { id: 'pss9', sourceType: 'archival_doc', host: 'academic_edition', authorOrInstitution: 'М. В. Ломоносов; примечания Н. М. Раскина и др.',
      title: 'Полное собрание сочинений. Т. 9: Служебные документы, 1742—1765. М.; Л.: Изд-во АН СССР', year: 1955,
      url: 'https://feb-web.ru/feb/lomonos/texts/lo0/lo9/lo9-443-.htm', note: 'Документ 288 «Проект регламента московских гимназий» (с. 443—461); примечания — https://feb-web.ru/feb/lomonos/texts/lo0/lo9/lo9-651-.htm (с. 853—855).' },
    { id: 'pss10', sourceType: 'archival_doc', host: 'academic_edition', authorOrInstitution: 'М. В. Ломоносов',
      title: 'Полное собрание сочинений. Т. 10: Служебные документы. Письма, 1734—1765. М.; Л.: Изд-во АН СССР', year: 1957,
      url: 'https://feb-web.ru/feb/lomonos/texts/lo0/loa/loa-508-.htm', note: 'Письмо 45 И. И. Шувалову, июнь — июль 1754 г. (с. 508—514); примечания — https://feb-web.ru/feb/lomonos/texts/lo0/loa/loa-607-.htm (с. 832—834). В заголовках ФЭБ год тома — 1952.' },
    { id: 'letopis', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'АН СССР, Институт истории естествознания и техники',
      title: 'Летопись жизни и творчества М. В. Ломоносова. М.; Л.: Изд-во АН СССР', year: 1961,
      url: 'https://feb-web.ru/feb/lomonos/lel-abc/lel-243-.htm', note: '1755 год — с. 243—252; 1754 год — https://feb-web.ru/feb/lomonos/lel-abc/lel-227-.htm.' },
    { id: 'kes', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Сост. Э. П. Карпеев',
      title: 'Ломоносов: Краткий энциклопедический словарь. СПб.: Наука. Статья «Московский университет»', year: 1999,
      url: 'https://feb-web.ru/feb/lomonos/kes-abc/kes/kes-1111.htm' },
    { id: 'belyaev2021b', sourceType: 'academic_monograph', authorOrInstitution: 'Е. В. Беляева, А. Беляев',
      title: 'Об истории городского благоустройства и инженерных сетей Москвы. Часть 2. Благоустройство и инженерные сети XVIII — начала XX веков // Academia. Архитектура и строительство. 2021. № 4. С. 99—109', year: 2021,
      note: 'DOI 10.22337/2077-9038-2021-4-99-109; прочитана аннотация (OpenAlex), выходные данные — Crossref. Часть 1 (XIV—XVII вв.) — DOI 10.22337/2077-9038-2021-3-115-124, № 3, с. 115—124.' },
    { id: 'metsuit1760', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art, Costume Institute',
      title: 'Suit, ca. 1760. British. Wool, gilt metal. Acc. no. 1996.117a–c', url: 'https://www.metmuseum.org/art/collection/search/79048' },
    { id: 'metcoat1750', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art, Costume Institute',
      title: 'Coat, ca. 1750. French. Silk. Acc. no. 11.51.2', url: 'https://www.metmuseum.org/art/collection/search/98263' },
    { id: 'metleprince', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Jean-Baptiste Le Prince. The Russian Dance (La Danse Russe), in Oeuvres de Jean-Baptiste Le Prince, 1782. Etching and aquatint. Acc. no. 22.64.1(59)',
      url: 'https://www.metmuseum.org/art/collection/search/697983' },
    { id: 'metdoll', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art, Costume Institute',
      title: 'Doll, late 18th century. Russian. Silk, linen, metal, pearls, cotton, wood. Acc. no. 2009.300.1718', url: 'https://www.metmuseum.org/art/collection/search/156463' },
  ],
  weather: { cover: 0.3, snow: false,
    note: ours('Ясный весенний день — наше допущение.', 'Погоды 26 апреля 1755 года в Москве мы не нашли (см. пробелы); что снег сошёл, — по дате.') },
  gaps: [
    'Мер, планов и изображений здания Главной аптеки 1755 года мы не нашли: зал, фасад, кровля, Воскресенские ворота и стена Китай-города — реконструкция.',
    'Ивановская площадь Кремля для 1755 года нами не подтверждена и в сцену не вошла.',
    'Ход торжественного акта (кто и в каком порядке говорил, музыка, молебен) по документу дня не прочитан; КЭС называет латинскую речь Поповского «О содержании, важности и круге философии» — её текста мы не видели.',
    'Указ 12 января 1755 года показан свёрнутым листом условно: подлинника и его публикации (ПСЗ) мы не читали.',
    'Платье студентов, гимназистов и сторожей 1755 года по документу не сверено: фигуры одеты по европейским и русским предметам Метрополитен-музея.',
    'Погода 26 апреля 1755 года в Москве не найдена.',
    'Неглинной у стен Кремля и моста через неё у Воскресенских ворот в сцене нет: источника о них для 1755 года мы не прочитали.',
    'Ломоносова в сцене нет: в день открытия он был в Петербурге.',
    'Город вокруг площади, его дома и приходские церкви — реконструкция, тип, а не портрет: их число, места и высоты наши (B-52). Кремля в сцене нет: его вид от этой площади в 1755 году мы по источнику не сверяли.',
  ],
};
