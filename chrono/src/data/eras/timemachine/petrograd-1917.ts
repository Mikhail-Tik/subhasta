/* Смольный, Петроград: ночь с 26 на 27 октября (с 8 на 9 ноября) 1917 года, второе заседание II Всероссийского съезда Советов
   рабочих и солдатских депутатов. Рамка — Историко-культурный стандарт: «Великая российская революция 1917—1922 гг.»; факты, без
   лозунгов; даты в двух стилях.

   Источники, прочитанные 16 декабря 2026 года: Полное собрание сочинений В. В. Маяковского в 13 томах (ИМЛИ АН СССР; ФЭБ):
   автобиография «Я сам» (т. 1), поэма «Хорошо!» и академические примечания к ней (т. 8), статья «Умер Александр Блок» (т. 12) —
   по страницам издания; аннотации рецензируемых статей (OpenAlex, Crossref; DOI в записях библиотеки сцены). Президентская
   библиотека, Библиотека Конгресса, Эрмитаж и РНБ при проверке не открылись, поэтому текст декретов по изданию 1917 года не сверен,
   а меры зала взяты приблизительно (fabric.reconstructed, gaps).

   Белоколонный актовый зал Смольного назван залом съезда по статье о музее Смольного (Вопросы музеологии, 2020). Где именно в
   Смольном работал ВРК и как шли коридоры, мы не сверили: коридор — допущение. */

import type { FabricPart, RoomScene, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the hall and the corridor: measures are assumptions (fabric.reconstructed) ———— */
const HX = 19, HZ = 9, HH = 9.5, T = 0.7;                  // the hall: half-length (x), half-width (z), height, wall
const CZ0 = HZ + T, CZ1 = CZ0 + 4.6, CX = 32, CH = 5.2;      // the corridor south of the hall
const COLS = [-15.6, -12.4, -9.2, -6, -2.8, 0.4, 3.6, 6.8, 10, 13.2];
/* B-26: the benches' rows (x of each bench; its seat runs 4.6 m along z on either side of the aisle) and the crowd on them and in the
   side aisles. The living figures (people) keep their seats; a little hash leaves a few places empty */
const BENCH_X = [-14, -12.4, -10.8, -9.2, -7.6, -6, -4.4, -2.8, -1.2, 0.4, 2, 3.6, 5.2, 6.8, 8.4, 10];
const LIVING: [number, number][] = [[-5.95, -1.9], [-4.35, 2.2], [-1.15, -3.4], [2.05, 3.6], [3.65, -2.2], [8.45, 1.6]];
/* B-41: what each of the five delegates on the benches is doing at this minute (ours, after Reed: the vote by cards, the papers, the
   long night) — not one caption for all */
const BENCH_WHO = [
  'Солдат с фронта на скамье. В 22:35 он вместе со всеми поднял мандат за обращение о мире.',
  'Рабочий-делегат слушает оратора, подавшись вперёд: на съезде спорят, кто войдёт в новое правительство.',
  'Делегат в штатском читает газету: свежие листы разносят по рядам пачками.',
  'Солдат сидит, опустив голову: заседание идёт к полуночи, а впереди ещё голосование о земле.',
  'Рабочий записывает в книжечку решения съезда, чтобы рассказать о них на заводе.',
];
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const SITTERS: [number, number, number][] = BENCH_X.flatMap((x) => [-1, 1].flatMap((side) => [0.95, 1.6, 2.25, 2.9, 3.55, 4.2, 4.85]
  .map((d): [number, number, number] => [x + 0.04, side * d, -90 + (hash1(x * 3.1 + side * d) - 0.5) * 16])))
  .filter(([x, z]) => !LIVING.some(([lx, lz]) => Math.abs(lx - x) < 0.5 && Math.abs(lz - z) < 0.5) && hash1(x * 1.7 + z * 2.9) > 0.08);
const STANDERS: [number, number, number][] = [-1, 1].flatMap((side) => Array.from({ length: 36 }, (_, i): [number, number, number] => {
  const x = -16.2 + i * 0.78 + (hash1(i * 5.3 + side) - 0.5) * 0.4, z = side * (7.1 + hash1(i * 2.7 + side * 9) * 1.3);
  return [x, z, -90 + side * (12 + hash1(i + side * 3) * 30)];
}).filter(([x]) => [-12, 0, 12].every((d) => Math.abs(x - d) > 1.3) || side < 0));

const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], glow?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(glow ? { glow } : {}) });

/** a long wall along x at depth z, with windows or doors cut at the given centres */
function wallX(z: number, x0: number, x1: number, height: number, thick: number, cuts: [number, number, 'window' | 'door'][], sill = 1.2, top = 6.8): FabricPart[] {
  const out: FabricPart[] = [];
  let cursor = x0;
  for (const [c, w, kind] of cuts) {
    const a = c - w / 2, b = c + w / 2;
    if (a > cursor) out.push(box((cursor + a) / 2, 0, z, a - cursor, height, thick, 'plaster'));
    if (kind === 'window') {
      out.push(box(c, 0, z, w, sill, thick, 'plaster'), box(c, sill, z, w, top - sill, 0.08, 'glass', 1), box(c, top, z, w, height - top, thick, 'plaster'));
    } else {
      out.push(box(c, 2.7, z, w, height - 2.7, thick, 'plaster'), box(c, 0, z, w, 2.7, 0.1, 'oak'));
    }
    cursor = b;
  }
  if (x1 > cursor) out.push(box((cursor + x1) / 2, 0, z, x1 - cursor, height, thick, 'plaster'));
  return out;
}

const fabric: FabricPart[] = [
  /* the ground under all, and the floors */
  box(0, -0.12, 4, 90, 0.06, 50, 'earth'),
  box(0, -0.06, 0, 2 * HX, 0.06, 2 * HZ, 'parquet'),
  box(0, -0.06, (CZ0 + CZ1) / 2, 2 * CX, 0.06, CZ1 - CZ0, 'parquet'),
  /* the hall: windows to the north, doors to the corridor in the south wall, end walls */
  ...wallX(-HZ - T / 2, -HX - T, HX + T, HH, T, [-15, -9, -3, 3, 9, 15].map((c) => [c, 2.2, 'window'] as [number, number, 'window'])),
  ...wallX(HZ + T / 2, -HX - T, HX + T, HH, T, [[-12, 2.0, 'door'], [0, 2.4, 'door'], [12, 2.0, 'door']]),
  box(-HX - T / 2, 0, 0, T, HH, 2 * HZ, 'plaster'), box(HX + T / 2, 0, 0, T, HH, 2 * HZ, 'plaster'),
  box(0, HH, 0, 2 * HX + 2 * T, 0.4, 2 * HZ + 2 * T, 'plaster'),
  /* the white columns in two rows and the entablature they carry */
  ...COLS.flatMap((x) => [-6.4, 6.4].map((z) => ({ kind: 'cylinder' as const, at: [x, 0, z] as [number, number, number], size: [0.8, 7.9, 0.8] as [number, number, number], material: 'marble' as const }))),
  ...[-6.4, 6.4].map((z) => box(-1.2, 7.9, z, 31, 0.9, 1.1, 'marble')),
  /* the presidium's stage at the east end and the delegates' benches in rows */
  box(HX - 3.2, 0, 0, 6.4, 0.9, 2 * HZ - 1, 'board'),
  ...[-14, -12.4, -10.8, -9.2, -7.6, -6, -4.4, -2.8, -1.2, 0.4, 2, 3.6, 5.2, 6.8, 8.4, 10].flatMap((x) => [
    box(x, 0, -2.9, 0.45, 0.45, 4.6, 'oak'), box(x - 0.2, 0.45, -2.9, 0.06, 0.5, 4.6, 'oak'),
    box(x, 0, 2.9, 0.45, 0.45, 4.6, 'oak'), box(x - 0.2, 0.45, 2.9, 0.06, 0.5, 4.6, 'oak'),
  ]),
  /* the corridor: the hall's wall on the north, windows to the yard on the south, its ceiling, the rooms' doors */
  ...wallX(CZ1 + T / 2, -CX, CX, CH, T, [-26, -18, -10, -2, 6, 14, 22].map((c) => [c, 1.8, 'window'] as [number, number, 'window']), 1.0, 4.2),
  box(0, CH, (CZ0 + CZ1) / 2, 2 * CX, 0.3, CZ1 - CZ0 + 2 * T, 'plaster'),
  box(-CX - T / 2, 0, (CZ0 + CZ1) / 2, T, CH, CZ1 - CZ0, 'plaster'), box(CX + T / 2, 0, (CZ0 + CZ1) / 2, T, CH, CZ1 - CZ0, 'plaster'),
  ...wallX(CZ0 - 0.05, -CX, -HX - T, CH, 0.1, [[-26, 1.6, 'door']]),
  ...wallX(CZ0 - 0.05, HX + T, CX, CH, 0.1, [[26, 1.6, 'door']]),
  /* the table by the corridor's window where the telephone stands */
  box(-22, 0, CZ1 - 0.9, 1.6, 0.76, 0.8, 'oak'),
  /* B-44: two tall many-branched light standards on either side of the stage (Reed 1919, p. 34): a bronze pole on its foot; the
     branches and lamps at its top are a small chandelier of the hall's kind set on the pole (clutter); their make is ours */
  ...[-5.4, 5.4].flatMap((z) => [
    box(13.3, 0.9, z, 0.6, 0.18, 0.6, 'bronze'),
    { kind: 'cylinder' as const, at: [13.3, 1.08, z] as [number, number, number], size: [0.16, 3.0, 0.16] as [number, number, number], material: 'bronze' as const },
  ]),
  /* H-43: the reading stand at the stage's edge (Reed 1919, p. 126: «gripping the edge of the reading stand») and the presidium's chairs; their make and place are ours */
  box(13.2, 0.9, -1.9, 0.34, 1.06, 0.5, 'oak'), box(13.22, 1.96, -1.9, 0.5, 0.04, 0.62, 'oak'), box(13.0, 1.98, -1.9, 0.04, 0.05, 0.62, 'oak'), box(13.2, 0.9, -1.9, 0.46, 0.08, 0.6, 'oak'),
  ...[-1.35, 1.55].flatMap((z) => [box(15.5, 0.9, z, 0.44, 0.45, 0.44, 'oak'), box(15.72, 1.35, z, 0.05, 0.5, 0.44, 'oak')]),
  /* B-43: a long table of the parties' literature for sale (Reed 1919, p. 33), heaped with pamphlets */
  box(3.2, 0, CZ1 - 0.85, 4.4, 0.8, 0.8, 'oak'),
  ...[[1.4, 0.06], [3.6, 0.1], [4.6, 0.05], [5.0, 0.08]].map(([x, h]) => box(x!, 0.8, CZ1 - 0.85, 0.36, h!, 0.5, 'paper')),
];

export const petrograd1917: RoomScene = {
  schemaVersion: '2.35',
  id: 'petrograd-1917',
  /* the city's name from August 1914 to January 1924 (board A-16) */
  place: 'Петроград',
  title: 'Смольный: ночь II съезда Советов',
  year: 1917,
  date: '1917-11-08',
  hour: 23,
  lat: 59.9464,
  lng: 30.3964,
  calendar: 'julian',
  dateLine: 'ночь с 26 на 27 октября (с 8 на 9 ноября) 1917 года',
  lede: yes('Великая российская революция. Петроград, Смольный: в белоколонном зале заседает II Всероссийский съезд Советов. Этой ночью он примет Декрет о земле.',
    at('bogdanova', 'заглавие', 'S'), at('amosova', 'аннотация', 'S'), at('lutsky', 'начало статьи', 'S')),
  spaces: [
    { id: 'hall', name: 'Актовый зал', kind: 'interior', bounds: [-HX + 0.6, HX - 0.6, -HZ + 0.6, HZ - 0.6], ceiling: HH - 0.3,
      /* the benches, and the stage before which one stops */
      blocks: [[HX - 6.7, HX, -HZ, HZ], [-14.3, 10.3, -5.3, -0.5], [-14.3, 10.3, 0.5, 5.3]],
      eye: [-17.4, 1.7, 0], aim: [8, 2.6, 0], fov: 60,
      doors: [{ to: 'corridor', at: [0, HZ - 0.7], label: 'В коридор' }] },
    { id: 'corridor', name: 'Коридор', kind: 'interior', bounds: [-CX + 0.6, CX - 0.6, CZ0 + 0.5, CZ1 - 0.5], ceiling: CH - 0.2,
      eye: [-28, 1.7, (CZ0 + CZ1) / 2], aim: [6, 1.7, (CZ0 + CZ1) / 2], fov: 58,
      doors: [{ to: 'hall', at: [0, CZ0 + 0.5], label: 'В зал' }] },
  ],
  fabric: {
    parts: fabric,
    measure: ours('Белоколонный актовый зал, где осенью 1917 года заседал II съезд Советов, и коридор при нём построены приблизительно: обмеров при проверке не прочитано.',
      'Зал назван по статье о музее Смольного (Вопросы музеологии, 2020, аннотация). Размеры, число колонн, окна и коридор — допущение.',
      at('amosova', 'аннотация', 'S')),
    reconstructed: [
      'Зал 38 × 18 м и высотой 9,5 м, два ряда по десять белых колонн, шесть окон на север — допущение; обмерный план Смольного не прочитан.',
      'Сцена президиума у восточной стены, скамьи рядами и три электрические люстры — допущение. Лица, причёски и одежда каждого в толпе на скамьях и в проходах — допущение.',
      'Коридор вдоль южной стены зала (64 × 4,6 м), его окна и двери комнат — допущение; где в здании работал Военно-революционный комитет, не сверено.',
      'Час (23:00 по петроградскому времени) выбран внутри «ночи с 26 на 27 октября», названной в источнике; точного часа принятия декретов прочитанные источники не дают.',
      'Погода не показана: суточной записи за 26 октября (8 ноября) 1917 года не найдено. Ветер в звуке — по строке поэмы, без цифр.',
      'Лист с декретами показан газетным листом; в какой газете и в какой день они напечатаны, не сверено.',
    ],
  },
  items: [
    {
      id: 'decree-land', name: 'Декрет о земле', shape: 'manuscript', space: 'hall', at: [14.4, 1.71, -0.5], turn: 90, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Декрет о земле принят на втором заседании съезда, в ночь с 26 на 27 октября 1917 года.', at('lutsky', 'начало статьи', 'S')),
      detail: yes('Статья 1: «Помещичья собственность на землю отменяется немедленно без всякого выкупа». В статью 4 вошёл крестьянский наказ о земле. Составил декрет В. И. Ленин.',
        at('lutsky', 'начало статьи (цитата декрета по статье)', 'S')),
      action: { verb: 'Огласить', done: 'Декрет оглашён', states: 2 },
    },
    {
      id: 'decrees', name: 'Первые декреты', shape: 'newspaper', space: 'hall', at: [14.4, 1.71, 0.5], turn: 90, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Первые декреты II съезда Советов — о мире, о земле и о власти Советов.', at('kallin', 'аннотация', 'S')),
      detail: yes('Во Франции к Декрету о мире и новой власти отнеслись с недоверием — так это видно по документам французской военной миссии в России.',
        at('babintsev', 'аннотация', 'S')),
      action: { verb: 'Развернуть лист', done: 'Лист развёрнут', states: 2 },
    },
    {
      id: 'presidium', name: 'Стол президиума', shape: 'table', space: 'hall', at: [14.4, 0.9, 0], turn: 90, feel: 'wood', lenses: ['society'],
      caption: yes('Съезд создал новое правительство — Совет народных комиссаров.', at('kallin', 'аннотация', 'S')),
      detail: yes('О составе первого советского правительства на съезде спорили большевики и лидеры других партий.', at('panin', 'аннотация', 'S')),
    },
    {
      id: 'inkwell', name: 'Чернильница', shape: 'inkwell', space: 'hall', at: [14.6, 1.71, 0], feel: 'glass', lenses: ['history'],
      caption: yes('Текст Декрета о земле составил В. И. Ленин; в него вошёл крестьянский наказ.', at('lutsky', 'начало статьи', 'S')),
    },
    {
      id: 'chair', name: 'Скамья делегатов', shape: 'chair', space: 'hall', at: [-15.4, 0, 3.6], turn: 90, feel: 'wood', lenses: ['society', 'history'],
      caption: yes('ВЦИК II созыва: с ноября 1917 года до июля 1918-го в его президиуме вместе работали большевики и левые эсеры.', at('kontsevoy', 'аннотация', 'S')),
    },
    {
      id: 'telephone', name: 'Телефон', shape: 'telephone', space: 'corridor', at: [-22, 0.76, CZ1 - 0.9], feel: 'metal', lenses: ['science', 'history'],
      caption: yes('Члену Военно-революционного комитета М. М. Лашевичу поручено с рабочими отрядами занять почту, телеграф и телефон.', at('mayak8n', 'т. 8, с. 443', 'S')),
      action: { verb: 'Снять трубку', done: 'Трубка снята', states: 2 },
    },
    {
      id: 'map', name: 'Карта Петрограда', shape: 'map', space: 'corridor', at: [-21.4, 0.76, CZ1 - 0.9], feel: 'paper', lenses: ['art', 'science'],
      caption: once('«…да перед картой Антонов с Подвойским втыкают в места атак флажки» — так Смольный в ту ночь видит поэма «Хорошо!» (1927).',
        'Поэма В. В. Маяковского; по примечаниям академического издания, о штурме он писал по воспоминаниям участников, прежде всего Н. И. Подвойского (ПСС, т. 8, с. 444).',
        at('mayak8', 'т. 8, с. 255', 'S'), at('mayak8n', 'т. 8, с. 444', 'S')),
      detail: yes('В. А. Антонов-Овсеенко и Н. И. Подвойский — члены Военно-революционного комитета Петроградского совета; они командовали отрядами, штурмовавшими Зимний дворец.',
        at('mayak8n', 'т. 8, с. 444', 'S')),
      action: { verb: 'Развернуть карту', done: 'Карта развёрнута', states: 2 },
    },
    {
      id: 'notebook', name: 'Записная книжка поэта', shape: 'books', space: 'corridor', at: [-22.55, 0.76, CZ1 - 0.75], feel: 'paper', lenses: ['art'],
      caption: once('«Моя революция. Пошел в Смольный. Работал. Все, что приходилось» — Маяковский об октябре 1917 года.',
        'Автобиография «Я сам» (ПСС, т. 1, с. 25) — свидетельство самого поэта; другим документом его работа в Смольном нами не подтверждена.',
        at('mayak1', 'т. 1, с. 25', 'S')),
      action: { verb: 'Открыть книжку', done: 'Книжка открыта', states: 2 },
    },
    /* B-43: things of the night after John Reed, an eyewitness (Ten Days that Shook the World, 1919): the card of a vote, the refectory's
       tea and ticket, a stamp for small change, a pamphlet, a rifle among the delegates, the empty frame of the dais, a bundle of papers,
       the sign of the corridors. Only added: the things above stay as they were */
    {
      id: 'mandate', name: 'Мандат делегата', shape: 'smolny-card', space: 'hall', at: [-12.4, 0.45, -0.72], turn: 90, feel: 'paper', lenses: ['history', 'society'],
      caption: once('Голосовали мандатами: в 22:35 Каменев попросил поднять карточки тех, кто «за» обращение о мире. Принято единогласно.',
        'Американский журналист Джон Рид, очевидец съезда: «It was exactly 10:35 when Kameniev asked all in favour of the proclamation to hold up their cards… Unanimous» — Ten Days that Shook the World (1919), p. 132, перевод редакции. Вид мандата — наш.',
        at('reed1919', 'p. 132')),
      detail: once('В два часа ночи так же голосовали Декрет о земле: против — один делегат, крестьянские депутаты не помнили себя от радости.',
        'Американский журналист Джон Рид, очевидец съезда: «At two o’clock the Land Decree was put to vote, with only one against and the peasant delegates wild with joy» — p. 137, перевод редакции.',
        at('reed1919', 'p. 137')),
      action: { verb: 'Поднять мандат', done: 'Мандат поднят', states: 2 },
    },
    {
      id: 'rifle', name: 'Винтовка со штыком', shape: 'smolny-rifle', space: 'hall', at: [-15.6, 0, -5.62], feel: 'metal', lenses: ['history'],
      caption: once('В зале штыки — у стен и между делегатами: Военно-революционный комитет вооружал всех против наступавшего Керенского.',
        'Американский журналист Джон Рид, очевидец съезда: «There were bayonets at the edges of the room, bayonets pricking up among the delegates; the Military Revolutionary Committee was arming everybody» — p. 139, перевод редакции. Образец винтовки (трёхлинейка со штыком) — наше допущение.',
        at('reed1919', 'p. 139')),
    },
    {
      id: 'frame', name: 'Пустая рама', shape: 'smolny-frame', space: 'hall', at: [18.93, 1.35, 0], turn: 90, feel: 'wood', lenses: ['history', 'art'],
      caption: once('Позади сцены — золочёная рама, из которой вырезан императорский портрет. В этом бальном зале прежде бывали великие княжны.',
        'Американский журналист Джон Рид, очевидец съезда: «at one end a dais… and a gold frame behind, from which the Imperial portrait had been cut. Here on festal occasions… a setting for Grand Duchesses» — p. 34, перевод редакции. Размер и резьба рамы — наши.',
        at('reed1919', 'p. 34')),
      detail: once('Смольный институт до революции — знаменитое училище для дочерей русской знати под покровительством императрицы. Теперь в его белых классах — комитеты Советов и партий.',
        'Американский журналист Джон Рид, очевидец съезда: «Under the old regime a famous convent-school for the daughters of the Russian nobility, patronised by the Tsarina herself, the Institute had been taken over by the revolutionary organisations» — p. 32, перевод редакции.',
        at('reed1919', 'p. 32')),
    },
    {
      id: 'tea', name: 'Жестяная кружка', shape: 'smolny-tincup', space: 'corridor', at: [-22.65, 0.76, CZ1 - 1.15], feel: 'metal', lenses: ['society'],
      caption: once('Внизу, в столовой Смольного, чай в жестяной кружке стоил пять копеек; к щам и каше давали ложку из корзины.',
        'Американский журналист Джон Рид, очевидец съезда: «Five kopeks paid for tea in a tin cup. From a basket one grabbed a greasy wooden spoon» — p. 33, перевод редакции. Вид кружки — наш.',
        at('reed1919', 'p. 33')),
      detail: once('Наверху был буфет для ЦИК — туда ходили все: хлеб, густо намазанный маслом, и бесконечные стаканы чаю.',
        'Американский журналист Джон Рид, очевидец съезда: «Upstairs was another eating-place, reserved for the Tsay-ee-kah — though every one went there. Here could be had bread thickly buttered and endless glasses of tea» — p. 33, перевод редакции.',
        at('reed1919', 'p. 33')),
      action: { verb: 'Налить чаю', done: 'Чай налит', states: 2 },
    },
    {
      id: 'ticket', name: 'Талон на обед', shape: 'smolny-ticket', space: 'corridor', at: [-22.2, 0.76, CZ1 - 0.6], turn: 12, feel: 'paper', lenses: ['society'],
      caption: once('Талон на обед в столовой Смольного — два рубля: щи, мясо, каша, ломти чёрного хлеба. В очереди стояла тысяча человек.',
        'Американский журналист Джон Рид, очевидец съезда: «For two rubles I bought a ticket entitling me to dinner, and stood in line with a thousand others… cabbage soup, hunks of meat and piles of kasha, slabs of black bread» — p. 33, перевод редакции. Вид талона — наш.',
        at('reed1919', 'p. 33')),
    },
    {
      id: 'pamphlet', name: 'Брошюра Ленина', shape: 'smolny-pamphlet', space: 'corridor', at: [2.2, 0.8, CZ1 - 0.85], turn: -8, feel: 'paper', lenses: ['history', 'society'],
      caption: once('Брошюру Ленина о том, удержат ли большевики власть, Джон Рид купил на Невском за день до восстания.',
        'Американский журналист Джон Рид, очевидец съезда: «I bought a pamphlet by Lenin, “Will the Bolsheviki be Able to Hold the Power?”» — p. 59, перевод редакции; русское заглавие брошюры по изданию 1917 года не сверено, поэтому не приводится. Обложка — наша.',
        at('reed1919', 'p. 59')),
      detail: once('На лестничных площадках Смольного стояли длинные столы, заваленные брошюрами и литературой разных партий, — их продавали.',
        'Американский журналист Джон Рид, очевидец съезда: «Long tables stood at the head of the stairs on every floor, and on the landings, heaped with pamphlets and the literature of the different political parties, for sale» — p. 33, перевод редакции.',
        at('reed1919', 'p. 33')),
      action: { verb: 'Раскрыть брошюру', done: 'Брошюра раскрыта', states: 2 },
    },
    {
      id: 'stamp', name: 'Марка вместо мелочи', shape: 'smolny-stamp', space: 'corridor', at: [2.75, 0.8, CZ1 - 0.75], turn: 20, feel: 'paper', lenses: ['society', 'history'],
      caption: once('Разменной монеты не было: за брошюру Рид заплатил почтовой маркой — марки ходили вместо мелочи.',
        'Американский журналист Джон Рид, очевидец съезда: «paying for it with one of the stamps which did duty for small change» — p. 59, перевод редакции. Рисунок и цвет марки — наши.',
        at('reed1919', 'p. 59')),
    },
    {
      id: 'bundle', name: 'Пачка газет', shape: 'smolny-bundle', space: 'corridor', at: [5.2, 0, CZ1 - 0.75], turn: 6, feel: 'paper', lenses: ['history', 'society'],
      caption: once('По коридорам спешат солдаты и рабочие, согнувшись под огромными пачками газет и прокламаций; сапоги гремят по полу.',
        'Американский журналист Джон Рид, очевидец съезда: «thronged with hurrying shapes of soldiers and workmen, some bent under the weight of huge bundles of newspapers, proclamations… The sound of their heavy boots made a deep and incessant thunder on the wooden floor» — pp. 32–33, перевод редакции.',
        at('reed1919', 'pp. 32—33')),
      detail: once('«Рабочий и солдат» — газета Петроградского совета, орган большевиков. Накануне съезда она звала делегатов не верить слухам, будто съезда не будет.',
        'Американский журналист Джон Рид, очевидец съезда: «Rabotchi i Soldat (Worker and Soldier), organ of the Bolshevik Petrograd Soviet» — p. 23; призыв к делегатам — pp. 34—35, перевод редакции.',
        at('reed1919', 'p. 23'), at('reed1919', 'pp. 34—35')),
      action: { verb: 'Развязать пачку', done: 'Пачка развязана', states: 2 },
    },
    {
      id: 'plaque', name: 'Табличка класса', shape: 'smolny-plaque', space: 'corridor', at: [-26, 1.55, CZ0 + 0.07], turn: 180, feel: 'metal', lenses: ['history', 'society'],
      caption: once('На дверях ещё висят эмалевые таблички Института с номерами классов, а над ними от руки — вывески комитетов: ЦИК, Петроградского совета.',
        'Американский журналист Джон Рид, очевидец съезда: «on their doors enamelled plaques still informing the passerby that within was “Ladies’ Class-room Number 4” or “Teachers’ Bureau”; but over these hung crudely-lettered signs… “Central Committee of the Petrograd Soviet” and “Tsay-ee-kah”» — Ten Days that Shook the World (1919), p. 32, перевод редакции; надписи на табличках по-русски источник не приводит. Вид таблички и вывески — наш.',
        at('reed1919', 'p. 32')),
      detail: once('В Смольном больше сотни огромных комнат, белых и пустых. В бывших классах — комитеты партий, профсоюзов, фабрично-заводских комитетов и армии.',
        'Дж. Рид: «Within were more than a hundred huge rooms, white and bare… “Union of Socialist Soldiers,” “Central Committee of the All-Russian Trade Unions,” “Factory-Shop Committees,” “Central Army Committee”» — p. 32, перевод редакции.',
        at('reed1919', 'p. 32')),
    },
    {
      id: 'sign', name: 'Объявление на стене', shape: 'smolny-sign', space: 'corridor', at: [9.5, 1.25, CZ0 + 0.06], turn: 180, feel: 'paper', lenses: ['society', 'art'],
      caption: once('«Товарищи, для вашего-же здоровья, соблюдайте чистоту» — такие листы висели в Смольном повсюду.',
        'Американский журналист Джон Рид, очевидец съезда: лист напечатан в его книге по-русски (p. 33): «Signs were posted up everywhere». Размер листа — наш.',
        at('reed1919', 'p. 33')),
    },
  ],
  quest: {
    title: 'Ночь, когда меняется власть',
    steps: [
      { prompt: 'С чего начинают — с оружия или со связи? Найдите телефон в коридоре.', need: { looked: 'telephone' },
        reveal: yes('Почта, телеграф и телефон: их занятие ВРК поручил М. М. Лашевичу во главе рабочих отрядов.', at('mayak8n', 'т. 8, с. 443', 'S')) },
      { prompt: 'Разверните карту Петрограда рядом с телефоном.', need: { item: 'map', state: 1 },
        reveal: yes('24 октября В. И. Ленин, переодетый и загримированный, пришёл в Смольный, где помещались Военно-революционный комитет и штаб восстания.', at('mayak8n', 'т. 8, с. 444', 'S')) },
      { prompt: 'Вернитесь в зал и огласите Декрет о земле.', need: { item: 'decree-land', state: 1 },
        reveal: yes('«Помещичья собственность на землю отменяется немедленно без всякого выкупа» — статья 1 декрета, принятого в ночь с 26 на 27 октября.', at('lutsky', 'начало статьи', 'S')) },
    ],
    finale: yes('II съезд Советов принял декреты о мире, о земле и о власти Советов и образовал Совет народных комиссаров.', at('kallin', 'аннотация', 'S')),
  },
  eggs: [
    { id: 'blok', item: 'notebook', title: '«Хорошо» и «сожгли»',
      reveal: once('У костра перед Зимним Маяковский встретил Блока. «Нравится?» — «Хорошо», — сказал Блок и прибавил: «У меня в деревне библиотеку сожгли».',
        'Статья В. В. Маяковского «Умер Александр Блок» (1921), ПСС, т. 12, с. 21; второго свидетеля разговора нет.',
        at('mayak12', 'т. 12, с. 21', 'S')) },
    { id: 'anthem', item: 'decrees', title: '«Это есть»',
      reveal: once('«А в Смольном толпа… Впервые вместо: — и это будет… — пели: — и это есть наш последний…» — Маяковский, «Хорошо!».',
        'Поэма 1927 года (ПСС, т. 8, с. 262) — художественный текст, не протокол.', at('mayak8', 'т. 8, с. 262', 'S')) },
    { id: 'coats', item: 'map', title: 'Бушлаты, шинели, тулупы',
      reveal: once('«А в двери — бушлаты, шинели, тулупы…» — так поэма одевает тех, кто в ту ночь вошёл в Зимний.',
        '«Хорошо!», ПСС, т. 8, с. 261 — художественный текст; по нему одеты люди сцены.', at('mayak8', 'т. 8, с. 261', 'S')) },
  ],
  horizon: {
    then: yes('До революции здесь Смольный институт благородных девиц; осенью 1917 года — Военно-революционный комитет и штаб восстания.',
      at('amosova', 'аннотация', 'S'), at('mayak8n', 'т. 8, с. 444', 'S')),
    today: {
      ...yes('Сегодня в Смольном — администрация Санкт-Петербурга и музей: кабинет В. И. Ленина, белоколонный зал II съезда Советов, экспозиция о Смольном институте; с 2019 года — бункер под садом.',
        at('amosova', 'аннотация', 'S')),
      asof: '2020',
    },
  },
  sametime: [
    { id: 'winter-palace', date: '1917-10-25', place: 'Петроград, Зимний дворец',
      line: yes('25—26 октября (7—8 ноября): Зимний взят, министры Временного правительства арестованы. Последнее заседание вёл министр А. И. Коновалов.',
        at('konivets', 'аннотация', 'S'), at('kallin', 'аннотация', 'S'), at('mayak8n', 'т. 8, с. 445', 'S')) },
    { id: 'aurora', date: '1917-10-24', place: 'Петроград, Нева',
      line: yes('24 октября (6 ноября) по приказу ВРК команда крейсера «Аврора» привела корабль к Николаевскому мосту.', at('mayak8n', 'т. 8, с. 444—445', 'S')) },
    { id: 'junkers', date: '1917-10-29', place: 'Петроград',
      line: yes('29 октября (11 ноября) — восстание юнкеров в Петрограде.', at('plekhanov', 'заглавие', 'S')) },
    { id: 'blok-commission', date: '1917', place: 'Петроград, Зимний дворец',
      line: yes('Между Февралём и Октябрём в Зимнем работала Чрезвычайная следственная комиссия; среди тех, кто трудился здесь, — поэт Александр Блок.', at('konivets', 'аннотация', 'S')) },
    { id: 'mayakovsky', date: '1917-10', place: 'Петроград, Смольный',
      line: once('Маяковский: «Принимать или не принимать? Такого вопроса для меня… не было. Моя революция. Пошел в Смольный».', 'Автобиография «Я сам», ПСС, т. 1, с. 25.', at('mayak1', 'т. 1, с. 25', 'S')) },
  ],
  sound: [
    { id: 'crowd', space: 'hall', gain: 0.55, note: ours('Гул переполненного зала, голоса с мест.', 'Съезд заседает ночью (Луцкий 1947); «А в Смольном толпа» — «Хорошо!», т. 8, с. 262. Звук синтезирован.') },
    { id: 'steps', space: 'corridor', gain: 0.5, note: ours('Сапоги по паркету коридора.', 'Шинели и бушлаты — по «Хорошо!» (т. 8, с. 261); паркет — допущение. Звук синтезирован.') },
    { id: 'wind', space: '*', gain: 0.3, note: ours('Ветер за окнами.', '«Дул, как всегда, октябрь ветрами» — «Хорошо!», т. 8, с. 254; суточной записи погоды нет. Звук синтезирован.') },
  ],
  /* B-26: the hall full — the crowd on the benches and in the side aisles (still figures, one draw each), the electric chandeliers */
  clutter: [
    { kind: 'sitter', at: SITTERS,
      note: ours('Делегаты и гости съезда на скамьях.', 'Зал переполнен: «А в Смольном толпа» (Маяковский, «Хорошо!», ПСС, т. 8, с. 262); заседание шло ночью (Луцкий 1947); одежда — «бушлаты, шинели, тулупы» (т. 8, с. 261). Число, места, цвет одежды и волос, фуражки и папахи — допущение; толпа одета так же, как ближайшие к ней живые фигуры.', at('mayak8', 'т. 8, с. 261—262', 'S'), at('lutsky', 'начало статьи', 'S')) },
    { kind: 'stander', at: STANDERS,
      note: ours('Стоят в проходах вдоль колонн.', 'Мест на всех не хватало: «А в Смольном толпа» (Маяковский, «Хорошо!», ПСС, т. 8, с. 262). Число и места стоящих, их фуражки и папахи — допущение; одеты они так же, как ближайшие к ним живые фигуры.', at('mayak8', 'т. 8, с. 262', 'S')) },
    /* B-44: the heads of the two light standards by the stage — branches and lamps on the top of each pole (fabric) */
    { kind: 'chandelier', at: [[13.3, -5.4, 0, 3.95], [13.3, 5.4, 0, 3.95]], scale: 0.5,
      note: once('Высокие многоламповые светильники по сторонам сцены.', 'Дж. Рид, очевидец: «at one end a dais, flanked with two tall many-branched light standards» — Ten Days that Shook the World (1919), p. 34, перевод редакции. Их рисунок, высота и число ламп — наши.', at('reed1919', 'p. 34')) },
    { kind: 'chandelier', at: [[-11, 0, 0, 6.2], [-1, 0, 0, 6.2], [9, 0, 0, 6.2]],
      note: once('Электрические люстры зала, белые, в сотнях ламп.', 'Дж. Рид, очевидец: «A lofty white room lighted by glazed-white chandeliers holding hundreds of ornate electric bulbs, and divided by two rows of massive columns» — Ten Days that Shook the World (1919), p. 34, перевод редакции. Заседание шло ночью (Луцкий 1947). Число люстр и их рисунок — наши: фотографии зала 1917 года в пакете сцены нет.', at('reed1919', 'p. 34'), at('lutsky', 'начало статьи', 'S')) },
  ],
  people: [
    { id: 'soldier', space: 'hall', dress: 'greatcoat-1917', pose: 'talk', at: [-17.2, -5.4], turn: 60, palette: [0x6b6a5c, 0x4d4a3c, 0x3a3328], height: 1.74,
      note: ours('Делегат-солдат в шинели у колонны спорит с соседом. С фронта и из казарм на съезд приехали, как увидел очевидец, «рослые бородатые солдаты».', 'Одежда — по строке «бушлаты, шинели, тулупы» (Маяковский, «Хорошо!», ПСС, т. 8, с. 261); «burly, bearded soldiers, workmen in black blouses, a few long-haired peasants» — Дж. Рид, очевидец съезда, Ten Days that Shook the World (1919), p. 34, перевод редакции. Сам этот солдат, его место и цвет сукна — допущение.', at('mayak8', 'т. 8, с. 261', 'S'), at('reed1919', 'p. 34')) },
    { id: 'sailor', space: 'corridor', dress: 'sailor-1917', pose: 'walk', at: [-26, (CZ0 + CZ1) / 2], path: [[-26, (CZ0 + CZ1) / 2], [-4, (CZ0 + CZ1) / 2 - 0.6], [14, (CZ0 + CZ1) / 2]],
      palette: [0x1b1e26, 0xe8e6df, 0x2a2f3c], height: 1.76,
      note: ours('Матрос в бушлате спешит по коридору; сапоги гремят по деревянному полу. Матросы «Авроры» — среди тех, кто брал Зимний.', 'По строке «бушлаты, шинели, тулупы» («Хорошо!», т. 8, с. 261); команда «Авроры» — в примечаниях (т. 8, с. 444—445); «The sound of their heavy boots made a deep and incessant thunder on the wooden floor» — Дж. Рид, очевидец съезда, p. 33, перевод редакции. Цвет — допущение.', at('mayak8', 'т. 8, с. 261', 'S'), at('mayak8n', 'т. 8, с. 444', 'S'), at('reed1919', 'p. 33')) },
    { id: 'worker', space: 'corridor', dress: 'worker-1917', pose: 'stand', at: [-20.6, CZ1 - 1.2], turn: 200, palette: [0x3a3128, 0x5a5048, 0x8a2a22], height: 1.7,
      note: ours('Рабочий из отряда Военно-революционного комитета ждёт у телефона: такие отряды занимали почту, телеграф и телефон. На рукаве — красная повязка.', 'Рабочие отряды, посланные занять почту, телеграф и телефон (т. 8, с. 443); одежда — по строке о «тулупах» («Хорошо!», т. 8, с. 261) и «workmen in black blouses» — Дж. Рид, очевидец съезда, p. 34, перевод редакции; повязка и цвет — допущение.', at('mayak8n', 'т. 8, с. 443', 'S'), at('mayak8', 'т. 8, с. 261', 'S'), at('reed1919', 'p. 34')) },
    { id: 'delegate', space: 'hall', dress: 'suit-1917', pose: 'read', at: [11.6, 2.2], turn: 270, palette: [0x2a2a2c, 0x4a3a30, 0xdedad0], height: 1.72,
      note: ours('Делегат в штатском у сцены перечитывает текст декрета о земле: его поставят на голосование в два часа ночи.', 'Делегаты в штатском — допущение; партийный состав съезда изучен (Панин 2014), но одежда по иконографии нами не сверена. «At two o’clock the Land Decree was put to vote» — Дж. Рид, очевидец съезда, p. 137, перевод редакции.', at('panin2', 'аннотация', 'S'), at('reed1919', 'p. 137')) },
    { id: 'delegate2', space: 'hall', dress: 'greatcoat-1917', pose: 'sit', at: [-5.95, -1.9], turn: -90, palette: [0x5f5e52, 0x4a4638, 0x30291f], height: 1.7,
      note: ours('Солдат-делегат на скамье слушает оратора. Зал не топлен, воздух густ от табачного дыма.', 'Как у первого солдата: «шинели» — «Хорошо!», т. 8, с. 261; «The air was thick with cigarette smoke, and human breathing, and the smell of coarse clothes and sweat» — Дж. Рид, очевидец съезда, p. 139, «There was no heat in the hall» — p. 86, перевод редакции. Цвет — допущение.', at('mayak8', 'т. 8, с. 261', 'S'), at('reed1919', 'p. 139'), at('reed1919', 'p. 86')) },
    /* B-2: more delegates on the benches and people along the walls (all ours: who sat where is not recorded) */
    ...([[-4.35, 2.2, 'greatcoat-1917'], [-1.15, -3.4, 'worker-1917'], [2.05, 3.6, 'suit-1917'], [3.65, -2.2, 'greatcoat-1917'], [8.45, 1.6, 'worker-1917']] as [number, number, 'greatcoat-1917' | 'worker-1917' | 'suit-1917'][])
      .map(([x, z, dress], i) => ({ id: `bench-${i + 1}`, space: 'hall', dress, pose: (i === 2 ? 'read' : 'sit') as 'read' | 'sit', at: [x, z] as [number, number], turn: -90, height: 1.68 + (i % 3) * 0.04,
        palette: (dress === 'greatcoat-1917' ? [0x66655a, 0x4a4638, 0x30291f] : dress === 'worker-1917' ? [0x332c25, 0x554b42, 0x8a2a22] : [0x2a2a2c, 0x4a3a30, 0xdedad0]) as [number, number, number],
        note: ours(BENCH_WHO[i]!, 'Одежда — по строке «бушлаты, шинели, тулупы» (Маяковский, «Хорошо!», ПСС, т. 8, с. 261); делегаты в штатском — допущение (Панин 2014 изучил партийный состав съезда, не одежду). Голосовали, поднимая мандаты (Дж. Рид, Ten Days that Shook the World, 1919, p. 132, перевод редакции); о составе правительства спорили (Панин 2014, аннотация); свежие газеты разносили пачками (pp. 32—33). Что делает каждый, места и цвета — допущение.',
          at('mayak8', 'т. 8, с. 261', 'S'), at('reed1919', 'p. 132'), at('panin', 'аннотация', 'S')) })),
    { id: 'sailor2', space: 'hall', dress: 'sailor-1917', pose: 'stand', at: [-9.2, 7.6], turn: 180, palette: [0x1b1e26, 0xe8e6df, 0x2a2f3c], height: 1.78,
      note: ours('Матрос у стены зала: мест не хватает, и сотни людей стоят часами, не уходя.', 'По строке «бушлаты, шинели, тулупы» («Хорошо!», т. 8, с. 261); «hundreds of newcomers filtered in, filling the great room solid with stern-faced soldiers and workmen who stood for hours and hours» — Дж. Рид, очевидец съезда, p. 139, перевод редакции. Цвет и место — допущение.', at('mayak8', 'т. 8, с. 261', 'S'), at('reed1919', 'p. 139')) },
  ],
  view: 'city',
  sources: [
    { id: 'reed1919', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Джон Рид (John Reed)', year: 1919,
      title: 'Ten Days that Shook the World. New York: Boni and Liveright, 1919', url: 'https://archive.org/details/B-001-003-825',
      note: 'Американский журналист, очевидец заседаний II съезда Советов в Смольном. Страницы сверены по снимку издания 1919 года (Google, archive.org), 23.12.2026; цитаты — в переводе редакции, оригинал — в основании каждой строки.' },
    { id: 'mayak1', sourceType: 'memoir', host: 'academic_edition', authorOrInstitution: 'В. В. Маяковский',
      title: 'Я сам // Полное собрание сочинений: В 13 т. Т. 1. М.: Гос. изд-во худож. лит., 1955. Подготовка текста и примечания В. А. Катаняна',
      year: 1955, url: 'https://feb-web.ru/feb/mayakovsky/texts/ms0/ms1/ms1-007-.htm', note: 'Вычитка C-30 24.12.2026 не смогла открыть страницу (сайт закрыт для нашей сети): дословность повторно не сверена: ссылки, не сверенные по снимку, понижены до S (U не проходит проверку выпуска) — сверить при доступе.' },
    { id: 'mayak8', sourceType: 'literary_work', host: 'academic_edition', authorOrInstitution: 'В. В. Маяковский',
      title: 'Хорошо! Октябрьская поэма (1927) // Полное собрание сочинений: В 13 т. Т. 8. М.: Гос. изд-во худож. лит., 1958',
      year: 1958, url: 'https://feb-web.ru/feb/mayakovsky/texts/ms0/ms8/ms8-233-.htm', note: 'Вычитка C-30 24.12.2026 не смогла открыть страницу (сайт закрыт для нашей сети): дословность повторно не сверена: ссылки, не сверенные по снимку, понижены до S (U не проходит проверку выпуска) — сверить при доступе.' },
    { id: 'mayak8n', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'ИМЛИ АН СССР',
      title: 'Примечания к поэме «Хорошо!» // В. В. Маяковский. Полное собрание сочинений: В 13 т. Т. 8. М.: Гос. изд-во худож. лит., 1958. С. 439—446',
      year: 1958, url: 'https://feb-web.ru/feb/mayakovsky/texts/ms0/ms8/ms8-415-.htm', note: 'Вычитка C-30 24.12.2026 не смогла открыть страницу (сайт закрыт для нашей сети): дословность повторно не сверена: ссылки, не сверенные по снимку, понижены до S (U не проходит проверку выпуска) — сверить при доступе.' },
    { id: 'mayak12', sourceType: 'memoir', host: 'academic_edition', authorOrInstitution: 'В. В. Маяковский',
      title: 'Умер Александр Блок (1921) // Полное собрание сочинений: В 13 т. Т. 12. М.: Гос. изд-во худож. лит., 1959',
      year: 1959, url: 'https://feb-web.ru/feb/mayakovsky/texts/ms0/msc/msc-021-.htm', note: 'Вычитка C-30 24.12.2026 не смогла открыть страницу (сайт закрыт для нашей сети): дословность повторно не сверена: ссылки, не сверенные по снимку, понижены до S (U не проходит проверку выпуска) — сверить при доступе.' },
    { id: 'lutsky', sourceType: 'academic_monograph', authorOrInstitution: 'Е. Луцкий',
      title: 'Борьба вокруг декрета «О земле» (ноябрь — декабрь 1917 г.) // Вопросы истории. 1947',
      year: 1947, note: 'Прочитан начальный абзац статьи, приведённый как аннотация (OpenAlex), 16.12.2026; номер журнала не сверен. Оценочные формулы статьи 1947 года на экран не перенесены.' },
    { id: 'kallin', sourceType: 'academic_monograph', authorOrInstitution: 'И. В. Каллин, В. И. Соколова',
      title: 'How it was: results and lessons of the main events of 1917 in the history of Russia // Исторический поиск. 2022. Т. 3, № 2. С. 5—19',
      year: 2022, note: 'DOI 10.47026/2712-9454-2022-3-2-5-19; прочитана английская аннотация (OpenAlex), 16.12.2026; перевод редакции.' },
    { id: 'amosova', sourceType: 'academic_monograph', authorOrInstitution: 'А. А. Амосова, Т. М. Конышева',
      title: '«Объект „Павильон“»: переэкспозиция в бункере в Смольном к 75-летию Победы // Вопросы музеологии. 2020. Т. 11, № 2. С. 219—238',
      year: 2020, note: 'DOI 10.21638/11701/spbu27.2020.207; прочитана английская аннотация (OpenAlex), 16.12.2026; русское заглавие дано в переводе редакции.' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; прочитаны заглавие и аннотация (OpenAlex), 16.12.2026.' },
    { id: 'kontsevoy', sourceType: 'academic_monograph', authorOrInstitution: 'И. А. Концевой',
      title: 'Опыт двухпартийности: большевики и левые эсеры в Президиуме ВЦИК II—IV созывов // Вестник Томского государственного университета. История. 2017. № 45',
      year: 2017, note: 'DOI 10.17223/19988613/45/4; прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'panin', sourceType: 'academic_monograph', authorOrInstitution: 'Е. В. Панин',
      title: 'Discussions about creation of 1st Soviet government at II All-Russian Congress of Soviets // Известия МГТУ «МАМИ». 2014',
      year: 2014, note: 'DOI 10.17816/2074-0530-67425; прочитана аннотация (OpenAlex), 16.12.2026; перевод редакции.' },
    { id: 'panin2', sourceType: 'academic_monograph', authorOrInstitution: 'Е. В. Панин',
      title: 'Party composition of the II Congress of Soviets // Известия МГТУ «МАМИ». 2014',
      year: 2014, note: 'DOI 10.17816/2074-0530-67411; прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'babintsev', sourceType: 'academic_monograph', authorOrInstitution: 'В. А. Бабинцев, Ю. М. Галкина, В. П. Бабинцев',
      title: 'Декрет о мире и его последствия в восприятии сотрудников французской военной миссии в России. Электронный научный архив УрФУ',
      year: 2016, note: 'Прочитана аннотация (OpenAlex), 16.12.2026.' },
    { id: 'plekhanov', sourceType: 'academic_monograph', authorOrInstitution: 'А. А. Плеханов',
      title: '«Господа юнкера, с кем вы были вчера?» (Восстание юнкеров в Петрограде 29 октября 1917 г. глазами участников и очевидцев) // Вопросы национальных и федеративных отношений. 2021',
      year: 2021, note: 'DOI 10.35775/psi.2021.67.2.003; прочитано заглавие (OpenAlex), 16.12.2026.' },
    { id: 'konivets', sourceType: 'academic_monograph', authorOrInstitution: 'А. В. Конивец',
      title: 'The Winter Palace and the Hermitage from the Extraordinary Commission of Inquiry to the Bolshevik Assault // Известия Уральского федерального университета. Сер. 2. 2018. Т. 20, № 2 (175). С. 137—154',
      year: 2018, note: 'DOI 10.15826/izv2.2018.20.2.031; прочитана английская аннотация (OpenAlex), 16.12.2026; перевод редакции.' },
  ],
  weather: { cover: 0.88, falls: { kind: 'snow', k: 0.4 }, wind: { k: 0.65 }, snow: false,
    note: ours('Ветреная осенняя ночь, редкий снег.', '«Дул, как всегда, октябрь ветрами» — В. Маяковский, «Хорошо!», т. 8, с. 254 (поэма 1927 года); облака и снег — наше допущение, суточной записи нет.') },
  gaps: [
    'Горки (1918—1922) не показаны: источник о доме и его комнатах при проверке не прочитан.',
    'Текст декретов по изданию 1917 года (Президентская библиотека, «Известия») не сверен: сайт библиотеки не открылся. Статья 1 Декрета о земле приведена по статье Е. Луцкого (1947).',
    'Точный час принятия Декрета о мире и Декрета о земле прочитанными источниками не установлен; на экране — «ночь с 26 на 27 октября».',
    'Погода 25—27 октября 1917 года не дана: суточной записи не найдено.',
    'Обмерный план Смольного не прочитан: зал и коридор построены приблизительно.',
    'Люди одеты по строкам поэмы Маяковского, а не по снимкам: фотографии Петрограда 1917 года (Библиотека Конгресса) при проверке не открылись.',
    'Зимний дворец, «Аврора» и улицы Петрограда в эту сцену не входят — они в синхронии.',
  ],
};
