/* Почтовая станция в Торжке, вечер 28 августа (9 сентября) 1812 года: гонец с рапортом о Бородине меняет лошадей (BOARD F-45;
   слово автора проекта 28 декабря 2026 года о гонце). Сцена — про род места и про расспросы (story/courier/asking.ts), не про
   уцелевший дом.

   Что стоит на источнике (data/research/v98/courier_road.json):
   · рапорт Кутузова Александру I от 27 августа 1812 г., его чтение в Невском монастыре 30 августа и печать в «Северной почте» № 70
     без строк об отступлении за Можайск — М. И. Богданович, т. 2, с. 229–230 (как в картридже 1812 года, отметка S);
   · почтовая станция глазами проезжего — А. С. Пушкин, «Станционный смотритель» (1830), ПСС в 10 т., т. 6, с. 88–90 (ФЭБ, V):
     смотритель четырнадцатого класса, курьерская тройка, колокольчик, фельдъегерь с подорожной, книга, картинки о блудном сыне,
     горшки с бальзамином, кровать с пёстрой занавеской, перегородка, самовар. Это повесть 1830 года о станции другой губернии в
     1816 году: свидетель рода места («упоминается»), а не Торжка 1812 года.

   Чего источники не дают и что здесь наше: что гонец останавливался в Торжке и когда; вид двора и дома; люди, их платье и слова;
   число лошадей; погода. Всё это помечено реконструкцией, с основанием. */
import type { FabricPart, Figure, RoomItem, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: Provenance['certainty'] = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
const PU = (p: string): Provenance => at('pushkin6', `т. 6, с. ${p}`);
const BG = at('bogdanovich2', 'т. 2, с. 229–230 (рапорт от 27 августа 1812 г.; «Северная почта», 1812, № 70)', 'S');
const TALE = 'Повесть 1830 года о станции другой губернии в 1816 году: свидетель рода места, а не Торжка 1812 года.';

/* ———— the house: its north-west corner inside at (HX, HZ); x to the east, z to the south; the floor F over the yard ———— */
const HX = -3.6, HZ = -11.4, F = 0.32, W = 7.2, D = 5.6, C = 2.5, T = 0.24;
const room = (x: number, z: number): [number, number] => [HX + x, HZ + z];
const on = (x: number, z: number, y = 0): [number, number, number] => [HX + x, F + y, HZ + z];
const bx = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: FabricPart['material'], tint?: number, extra: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [HX + (x0 + x1) / 2, y0, HZ + (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], material, ...(tint === undefined ? {} : { tint }), ...extra });
/** a box of the yard, in the scene's own metres */
const yd = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: FabricPart['material'], tint?: number): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], material, ...(tint === undefined ? {} : { tint }) });
const LOG = 0x6a5238, LOG_DARK = 0x54402c, BOARD = 0x7a6248, OLD = 0x8a7458;
const TABLE = { x: 2.3, z: 3.9, w: 1.5, d: 0.8, h: 0.76 }, OVEN = { x0: 0.02, x1: 1.75, z0: 0.02, z1: 1.95, h: 1.75 }, SIDE = { x: 2.55, z: 0.45 }, BED = { x: 6.1, z: 1.0 };
const DOOR = { x0: 3.25, x1: 4.15, h: 1.9 }, SILL = 0.9, HEAD = 1.75;
type Win = [number, number];
/** a wall of logs along x (at z0…z1) or along z, with its windows and a door: glass in a pale frame of four panes */
const wall = (along: 'x' | 'z', a: number, b: number, o0: number, o1: number, wins: Win[], door?: Win): FabricPart[] => {
  const out: FabricPart[] = [], piece = (p: number, q: number, y0: number, y1: number): void => {
    if (q - p < 0.01 || y1 - y0 < 0.01) return;
    out.push(along === 'x' ? bx(p, q, F + y0, F + y1, o0, o1, 'log', LOG) : bx(o0, o1, F + y0, F + y1, p, q, 'log', LOG));
  };
  let cur = a;
  for (const [p, q, kind] of [...wins.map(([p, q]) => [p, q, 'w'] as const), ...(door ? [[door[0], door[1], 'd'] as const] : [])].sort((s, t) => s[0] - t[0])) {
    piece(cur, p, 0, C);
    if (kind === 'd') piece(p, q, DOOR.h, C);
    else {
      piece(p, q, 0, SILL); piece(p, q, HEAD, C);
      const m = (o0 + o1) / 2, pane = (g0: number, g1: number, y0: number, y1: number, d: number, mat: FabricPart['material'], tint?: number, extra: Partial<FabricPart> = {}): FabricPart =>
        along === 'x' ? bx(g0, g1, F + y0, F + y1, m - d, m + d, mat, tint, extra) : bx(m - d, m + d, F + y0, F + y1, g0, g1, mat, tint, extra);
      out.push(pane(p, q, SILL, HEAD, 0.008, 'glass', undefined, { glow: 0.35 }), pane((p + q) / 2 - 0.02, (p + q) / 2 + 0.02, SILL, HEAD, 0.024, 'timber', 0xcfc6b2),
        pane(p, q, (SILL + HEAD) / 2 - 0.018, (SILL + HEAD) / 2 + 0.018, 0.024, 'timber', 0xcfc6b2), pane(p - 0.06, q + 0.06, SILL - 0.05, SILL, 0.16, 'timber', 0xcfc6b2), pane(p - 0.06, q + 0.06, HEAD, HEAD + 0.05, 0.15, 'timber', 0xcfc6b2));
    }
    cur = q;
  }
  piece(cur, b, 0, C);
  return out;
};
/** a pot of balsam on a sill: the clay, the green, a touch of red */
const balsam = (x: number, z: number): FabricPart[] => [
  { kind: 'cylinder', at: [HX + x, F + SILL, HZ + z], size: [0.14, 0.12, 0.14], material: 'tile', tint: 0x9a5a3a },
  { kind: 'dome', at: [HX + x, F + SILL + 0.12, HZ + z], size: [0.24, 0.2, 0.24], material: 'foliage', tint: 0x4f7a3c },
  { kind: 'dome', at: [HX + x + 0.04, F + SILL + 0.27, HZ + z], size: [0.07, 0.05, 0.07], material: 'cloth', tint: 0xb8423a },
];
const leg = (x: number, z: number, h: number, t = 0.035): FabricPart => bx(x - t, x + t, F, F + h, z - t, z + t, 'oak', 0x523d2b);

const fabric: FabricPart[] = [
  /* the land about the station, the trodden earth of the yard and of the road before its gate */
  yd(-90, 90, -0.4, -0.02, -90, 90, 'grass', 0x6d7a4a), yd(-16.6, 16.6, -0.4, 0, -5.6, 14.6, 'earth', 0x7a6a52), yd(-90, 90, -0.4, -0.005, 15.4, 22.5, 'earth', 0x74654f), yd(-2.3, 2.3, -0.4, -0.004, 14.6, 15.4, 'earth', 0x7a6a52),
  /* the footing of logs, the floor of boards, the ceiling on its beams, the roof of shingles */
  bx(-T, W + T, 0, F - 0.03, -T, D + T, 'log', LOG_DARK), bx(0, W, F - 0.03, F + 0.012, 0, D, 'board', BOARD),
  bx(-T, W + T, F + C, F + C + 0.07, -T, D + T, 'board', 0x6a5640), ...[1.8, 3.6, 5.4].map((x) => bx(x - 0.1, x + 0.1, F + C - 0.18, F + C, 0, D, 'timber', 0x5a4632)),
  { kind: 'gable', at: [HX + W / 2, F + C + 0.07, HZ + D / 2], size: [W + 1.3, 2.4, D + 1.5], material: 'shingle', tint: 0x6e6252 },
  ...wall('x', -T, W + T, -T, 0, [[3.1, 3.9]]), ...wall('x', -T, W + T, D, D + T, [[1.0, 1.8], [5.3, 6.1]], [DOOR.x0, DOOR.x1]), ...wall('z', 0, D, W, W + T, [[3.4, 4.2]]), ...wall('z', 0, D, -T, 0, []),
  /* the door stands open on the yard: its leaf turned in, the threshold */
  bx(DOOR.x0, DOOR.x1, F, F + 0.1, D - 0.02, D + T + 0.02, 'timber', 0x5a4633), bx(DOOR.x1 + 0.01, DOOR.x1 + 0.06, F + 0.1, F + DOOR.h, D - 0.9, D - 0.02, 'board', 0x6a5238),
  /* the stove, whitewashed, its mouth to the room, the pipe through the ceiling */
  bx(OVEN.x0, OVEN.x1, F, F + 0.35, OVEN.z0, OVEN.z1, 'brick', 0x8a5a44), bx(OVEN.x0, OVEN.x1, F + 0.35, F + OVEN.h, OVEN.z0, OVEN.z1, 'plaster', 0xe2d9c8),
  bx(OVEN.x0, OVEN.x1 + 0.05, F + OVEN.h, F + OVEN.h + 0.06, OVEN.z0, OVEN.z1 + 0.05, 'plaster', 0xcfc4ae), bx(0.5, 1.05, F + OVEN.h + 0.06, F + C, 0.5, 1.05, 'plaster', 0xd6ccb8),
  bx(OVEN.x1 - 0.01, OVEN.x1 + 0.012, F + 0.55, F + 1.0, 0.65, 1.3, 'iron', 0x16120f),
  /* the partition of boards and the bright curtain before the bed (Pushkin: «из-за перегородки», «кровать с пёстрой занавескою») */
  bx(4.85, 4.9, F, F + 2.0, 0, 2.3, 'board', OLD), bx(4.85, 4.9, F + 2.0, F + 2.04, 0, 2.3, 'timber', 0x5a4632),
  bx(5.85, W, F + 0.25, F + 1.95, 2.28, 2.31, 'cloth', 0xb5523a), bx(5.85, W, F + 1.4, F + 1.52, 2.275, 2.315, 'cloth', 0xd9b24a), bx(5.85, W, F + 0.8, F + 0.9, 2.275, 2.315, 'cloth', 0x3f6a4a), bx(4.9, W, F + 1.95, F + 1.98, 2.27, 2.32, 'timber', 0x5a4632),
  /* the table by the windows on the yard, a bench along the wall, a stool; a small table for the samovar by the stove */
  bx(TABLE.x - TABLE.w / 2, TABLE.x + TABLE.w / 2, F + TABLE.h - 0.05, F + TABLE.h, TABLE.z - TABLE.d / 2, TABLE.z + TABLE.d / 2, 'oak', 0x6b5039),
  ...([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([a, b]) => leg(TABLE.x + a * (TABLE.w / 2 - 0.1), TABLE.z + b * (TABLE.d / 2 - 0.09), TABLE.h - 0.05)),
  bx(0.4, 3.0, F + 0.42, F + 0.47, D - 0.36, D - 0.04, 'board', 0x6f563e), ...[0.55, 1.7, 2.85].map((x) => bx(x - 0.03, x + 0.03, F, F + 0.42, D - 0.34, D - 0.06, 'timber', 0x5a4632)),
  bx(4.9, 6.9, F + 0.42, F + 0.47, D - 0.36, D - 0.04, 'board', 0x6f563e), ...[5.05, 5.9, 6.75].map((x) => bx(x - 0.03, x + 0.03, F, F + 0.42, D - 0.34, D - 0.06, 'timber', 0x5a4632)),
  bx(0.62, 0.98, F, F + 0.44, 3.72, 4.06, 'timber', 0x6a5238),
  bx(SIDE.x - 0.3, SIDE.x + 0.3, F + 0.66, F + 0.7, SIDE.z - 0.28, SIDE.z + 0.28, 'oak', 0x6b5039), ...([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([a, b]) => leg(SIDE.x + a * 0.25, SIDE.z + b * 0.22, 0.66, 0.025)),
  /* the shelf of the icons in the corner by the door, with its lamp */
  bx(W - 0.42, W, F + 1.78, F + 1.81, D - 0.42, D, 'board', 0x5a4633),
  /* balsam on the sills (Pushkin: «горшки с бальзамином») */
  ...balsam(1.25, D + 0.02), ...balsam(1.6, D + 0.02), ...balsam(5.7, D + 0.02), ...balsam(W + 0.02, 3.8),
  /* the porch before the door: a landing, two steps, two posts, a roof of boards */
  yd(HX + DOOR.x0 - 0.5, HX + DOOR.x1 + 0.5, 0, F - 0.02, HZ + D + T, HZ + D + T + 1.3, 'board', BOARD), yd(HX + DOOR.x0 - 0.3, HX + DOOR.x1 + 0.3, 0, F * 0.62, HZ + D + T + 1.3, HZ + D + T + 1.6, 'board', 0x6f563e),
  yd(HX + DOOR.x0 - 0.3, HX + DOOR.x1 + 0.3, 0, F * 0.3, HZ + D + T + 1.6, HZ + D + T + 1.9, 'board', 0x6a5238),
  ...[HX + DOOR.x0 - 0.42, HX + DOOR.x1 + 0.42].map((x) => yd(x - 0.07, x + 0.07, F, F + 2.25, HZ + D + T + 1.12, HZ + D + T + 1.26, 'timber', 0x5a4632)),
  yd(HX + DOOR.x0 - 0.65, HX + DOOR.x1 + 0.65, F + 2.25, F + 2.33, HZ + D + T - 0.02, HZ + D + T + 1.45, 'shingle', 0x6e6252),
  /* the yard: a fence of upright boards on three sides with the gate to the road in the south; the shed for the horses on the east */
  yd(-16.6, -16.5, 0, 1.7, -5.4, 14.6, 'board', 0x6a5a46), yd(16.5, 16.6, 0, 1.7, -5.4, 14.6, 'board', 0x6a5a46), yd(-16.6, -2.4, 0, 1.7, 14.5, 14.6, 'board', 0x6a5a46), yd(2.4, 16.6, 0, 1.7, 14.5, 14.6, 'board', 0x6a5a46),
  ...[-2.4, 2.4].map((x) => yd(x - 0.14, x + 0.14, 0, 2.5, 14.41, 14.69, 'timber', 0x4a3a2a)), yd(-2.6, 2.6, 2.5, 2.68, 14.43, 14.67, 'timber', 0x4a3a2a),
  ...[[9.2, -3.2], [15.6, -3.2], [9.2, 3.4], [15.6, 3.4], [9.2, 0.1], [15.6, 0.1]].map(([x, z]) => yd(x! - 0.09, x! + 0.09, 0, 2.5, z! - 0.09, z! + 0.09, 'timber', 0x5a4632)),
  yd(8.8, 16.0, 2.5, 2.62, -3.7, 3.9, 'shingle', 0x6e6252), yd(15.9, 16.0, 0, 2.5, -3.2, 3.4, 'board', 0x6a5a46), yd(9.2, 15.9, 0, 2.5, -3.3, -3.2, 'board', 0x6a5a46),
  /* the rail for the horses that have come in, and the trough */
  ...[5.2, 8.0].map((x) => yd(x - 0.07, x + 0.07, 0, 1.05, 6.93, 7.07, 'timber', 0x5a4632)), yd(5.1, 8.1, 0.98, 1.08, 6.95, 7.05, 'timber', 0x5a4632),
  yd(10.2, 12.4, 0.25, 0.3, 5.0, 5.6, 'board', 0x5a4633), yd(10.2, 12.4, 0.3, 0.62, 5.0, 5.06, 'board', 0x5a4633), yd(10.2, 12.4, 0.3, 0.62, 5.54, 5.6, 'board', 0x5a4633), yd(10.2, 10.26, 0.3, 0.62, 5.0, 5.6, 'board', 0x5a4633), yd(12.34, 12.4, 0.3, 0.62, 5.0, 5.6, 'board', 0x5a4633),
  yd(10.26, 12.34, 0.3, 0.52, 5.06, 5.54, 'water'), ...[10.5, 12.1].map((x) => yd(x - 0.06, x + 0.06, 0, 0.25, 5.1, 5.5, 'timber', 0x5a4632)),
];

const TROIKA: [number, number, number][] = [[-1.15, 6.6, 180], [0, 6.2, 180], [1.15, 6.6, 180]];
const clutter: Scatter[] = [
  { kind: 'cart', at: [[0, 3.6, 180]], note: once('Повозка под курьерскую тройку.', `«…отдаёт ему две последние тройки, в том числе курьерскую» — Пушкин, т. 6, с. 88. ${TALE} Вид повозки — допущение.`, PU('88')) },
  { kind: 'horse', at: TROIKA, note: ours('Свежая тройка: её закладывают гонцу.', 'Число и масть лошадей — допущение редакции.') },
  { kind: 'horse', at: [[6.0, 7.9, 0], [7.2, 7.9, 0]], note: ours('Лошади, на которых гонец приехал, остывают у коновязи.', 'Допущение редакции.') },
  { kind: 'horse', at: [[11.2, -1.6, 270], [13.4, -1.6, 270], [11.2, 1.6, 270]], note: ours('Лошади под навесом.', 'Допущение редакции: сколько лошадей держала станция в Торжке, источники пакета не говорят.') },
  { kind: 'well', at: [[-9.5, 3.5]], note: ours('Колодец.', 'Допущение редакции.') },
  { kind: 'woodpile', at: [[-8.6, -7.2, 90]], note: ours('Поленница у дома.', 'Допущение редакции.') },
  { kind: 'haystack', at: [[13.2, 10.6]], note: ours('Сено для лошадей.', 'Допущение редакции.') },
  { kind: 'lantern', at: [[HX + DOOR.x1 + 0.9, HZ + D + T + 1.0]], note: ours('Фонарь у крыльца.', 'Допущение редакции.') },
  { kind: 'barrel', at: [[-6.2, -4.6], [9.6, 4.4]], note: ours('Бочки.', 'Допущение редакции.') },
];

const PEOPLE_BASIS = 'Человек, его платье и занятие — допущение редакции: людей этой станции источники пакета не называют.';
const people: Figure[] = [
  { id: 'torzhok-master', space: 'room', dress: 'frockcoat-19c', pose: 'work', at: room(1.16, 3.9), turn: -90, years: 50, palette: [0x3c5a40, 0x2a2622, 0xd8d0c0],
    note: once('Станционный смотритель вписывает проезжего в книгу. Его можно расспросить — и он расспросит вас.', `«Сущий мученик четырнадцатого класса»; «принялся переписывать мою подорожную»; «длинный зелёный сертук» — Пушкин, т. 6, с. 88, 90. ${TALE} ${PEOPLE_BASIS}`, PU('88'), PU('90')) },
  { id: 'torzhok-traveller', space: 'room', dress: 'frockcoat-19c', pose: 'stand', at: room(5.7, 4.55), turn: -70, years: 40, palette: [0x5a4634, 0x3a3028, 0xcfc6b4],
    note: once('Проезжий ждёт лошадей: курьеру их дают первому.', `«…но если не случится лошадей?..» — Пушкин, т. 6, с. 88. ${TALE} ${PEOPLE_BASIS}`, PU('88')) },
  { id: 'torzhok-driver', space: 'yard', dress: 'peasant-19c', pose: 'work', at: [2.1, 6.9], turn: 160, years: 35,
    note: ours('Ямщик закладывает курьерскую тройку.', `Курьерская тройка — Пушкин, т. 6, с. 88. ${PEOPLE_BASIS}`, PU('88')) },
  { id: 'torzhok-groom', space: 'yard', dress: 'peasant-19c', pose: 'carry', holds: 'buckets', at: [-9.0, 4.4], turn: 90, years: 17, path: [[-9.0, 4.4], [-2.0, 6.4], [9.6, 5.9], [-2.0, 6.4]],
    note: ours('Парень носит воду от колодца к колоде.', PEOPLE_BASIS) },
];

const items: RoomItem[] = [
  { id: 'podorozhnaya', name: 'Подорожная', shape: 'tar-letter', space: 'room', at: on(TABLE.x + 0.45, TABLE.z + 0.14, TABLE.h + 0.003), turn: 200, feel: 'paper', lenses: ['history', 'society'],
    caption: once('Подорожная — лист, по которому дают лошадей. Курьеру — первому: «фельдъегерь бросает ему на стол свою подорожную!..»', TALE, PU('89')),
    detail: once('Рассказчик повести едет «на перекладных» и платит «прогоны за две лошади»: лошадей меняют от станции к станции.', TALE, PU('89')),
    action: { verb: 'Подать смотрителю', done: 'Подорожная у смотрителя: он переписывает её в книгу.', states: 2 } },
  { id: 'book', name: 'Книга смотрителя', shape: 'fili-journal', space: 'room', at: on(TABLE.x - 0.42, TABLE.z + 0.0, TABLE.h + 0.003), turn: 90, feel: 'paper', lenses: ['society'],
    caption: once('В книгу смотритель вписывает каждого проезжего: «принялся переписывать мою подорожную».', TALE, PU('90')),
    action: { verb: 'Раскрыть', done: 'Книга раскрыта на сегодняшнем дне.', states: 2 } },
  { id: 'packet', name: 'Пакет государю', shape: 'torzhok-packet', space: 'room', at: on(TABLE.x + 0.3, TABLE.z - 0.18, TABLE.h + 0.003), turn: 168, feel: 'paper', lenses: ['history'],
    caption: yes('В пакете — рапорт Кутузова Александру I о Бородине, писанный 27 августа. Через два дня, 30 августа, его прочтут в Невском монастыре.', BG),
    detail: ours('Пакет запечатан: гонец везёт, но не читает.', 'Что гонец не читал рапорта — допущение редакции; пять печатей и шнур — схема.') },
  { id: 'candles', name: 'Свеча на столе', shape: 'fili-candles', space: 'room', at: on(TABLE.x - 0.05, TABLE.z - 0.26, TABLE.h + 0.003), feel: 'metal', lenses: ['society'],
    caption: ours('Вечер: на столе горит сальная свеча.', 'Допущение редакции по часу сцены.') },
  { id: 'samovar', name: 'Самовар', shape: 'torzhok-samovar', space: 'room', at: on(SIDE.x, SIDE.z, 0.7), turn: 180, feel: 'metal', lenses: ['society'],
    caption: once('Проезжему первым делом — чаю: «поставь самовар да сходи за сливками».', TALE, PU('90')) },
  { id: 'kartinki', name: 'Картинки на стене', shape: 'torzhok-kartinki', space: 'room', at: on(0.012, 3.9, 1.25), turn: 90, feel: 'paper', lenses: ['art', 'society'], seen: [1, 0],
    caption: once('Четыре картинки — «история блудного сына»: от отцовского благословения до возвращения домой.', TALE, PU('90')) },
  { id: 'icons', name: 'Образа в углу', shape: 'fili-icons', space: 'room', at: on(W - 0.2, D - 0.2, 1.82), turn: 225, feel: 'wood', lenses: ['society'],
    caption: ours('Красный угол с образами и лампадой.', 'Допущение редакции по обычаю дома.') },
  { id: 'postel', name: 'Кровать за занавеской', shape: 'tar-postel', space: 'room', at: on(BED.x, BED.z), turn: 90, feel: 'cloth', lenses: ['society'],
    caption: once('Смотритель живёт тут же: за перегородкой — «кровать с пёстрой занавескою».', TALE, PU('90')) },
  { id: 'gorshki', name: 'Полка с посудой', shape: 'mal-gorshki', space: 'room', at: on(2.4, 0.14), turn: 180, feel: 'clay', lenses: ['society'],
    caption: ours('Полка с горшками и мисками у печи.', 'Допущение редакции.') },
  { id: 'bell', name: 'Дуга с колокольчиком', shape: 'torzhok-bell', space: 'yard', at: [3.4, 0, 5.2], turn: 30, feel: 'metal', lenses: ['society', 'science'],
    caption: once('Колокольчик под дугой слышен издали: по нему на станции узнают, что едут. «Чрез пять минут — колокольчик!..»', TALE, PU('89')),
    action: { verb: 'Качнуть', done: 'Колокольчик звякнул.', states: 2 } },
];

export const torzhok1812: RoomScene = {
  schemaVersion: '2.36',
  id: 'torzhok-1812',
  place: 'Торжок',
  title: 'Почтовая станция: гонец с рапортом о Бородине',
  year: 1812,
  date: '1812-09-09',
  hour: 18.4,
  lat: 57.041,
  lng: 34.96,
  calendar: 'julian',
  dateLine: '28 августа (9 сентября) 1812 года, вечер',
  lede: ours('Вторые сутки в дороге. В пакете — рапорт о Бородине, Петербург ещё далеко. Пока закладывают свежую тройку, вас расспросят: что там, под Можайском?',
    'Остановка гонца в Торжке и её час — реконструкция: путь его источники не описывают. Рапорт 27 августа прочитан в Петербурге 30 августа (Богданович, т. 2, с. 229–230); Торжок лежит на почтовой дороге из Москвы в Петербург.', BG),
  spaces: [
    { id: 'yard', name: 'Двор почтовой станции', kind: 'yard', bounds: [-16.2, 16.2, -5.1, 14.2], ceiling: 30,
      blocks: [[HX + DOOR.x0 - 0.5, HX + DOOR.x1 + 0.5, HZ + D + T, HZ + D + T + 1.9], [-0.9, 0.9, 1.9, 5.0], [-1.7, 1.7, 5.4, 7.6], [9.1, 15.9, -3.3, 3.5], [5.0, 8.2, 6.8, 8.6], [10.1, 12.5, 4.9, 5.7], [-10.4, -8.6, 2.6, 4.4], [-9.4, -7.8, -7.9, -6.5], [11.9, 14.5, 9.3, 11.9]],
      eye: [-3.4, 1.7, 11.6], aim: [0.6, 1.4, 3.0], fov: 58, doors: [{ to: 'room', at: [HX + (DOOR.x0 + DOOR.x1) / 2, HZ + D + T + 0.75], label: 'В дом, к смотрителю' }] },
    { id: 'room', name: 'Комната смотрителя', kind: 'interior', floor: F, ceiling: F + C - 0.05, bounds: [HX + 0.3, HX + W - 0.3, HZ + 0.3, HZ + D - 0.38],
      blocks: [[HX, HX + OVEN.x1 + 0.3, HZ, HZ + OVEN.z1 + 0.3], [HX + TABLE.x - TABLE.w / 2, HX + TABLE.x + TABLE.w / 2, HZ + TABLE.z - TABLE.d / 2, HZ + TABLE.z + TABLE.d / 2], [HX + SIDE.x - 0.34, HX + SIDE.x + 0.34, HZ, HZ + SIDE.z + 0.32],
        [HX + 4.8, HX + W, HZ, HZ + 2.34], [HX + 0.3, HX + 3.0, HZ + D - 0.45, HZ + D], [HX + 4.9, HX + W, HZ + D - 0.45, HZ + D], [HX + 0.6, HX + 1.0, HZ + 3.7, HZ + 4.08]],
      eye: [HX + 4.5, F + 1.7, HZ + 4.35], aim: [HX + 1.4, F + 1.35, HZ + 3.9], fov: 62,
      lamps: { color: 0xffb46a, level: 0.7, at: [[HX + TABLE.x - 0.05, F + TABLE.h + 0.3, HZ + TABLE.z - 0.26], [HX + W - 0.24, F + 1.72, HZ + D - 0.24], [HX + OVEN.x1 + 0.2, F + 0.8, HZ + 1.0]] },
      doors: [{ to: 'yard', at: room((DOOR.x0 + DOOR.x1) / 2, D - 0.6), label: 'Во двор, к лошадям' }] },
  ],
  fabric: {
    parts: fabric,
    measure: ours('Дом в один сруб с комнатой смотрителя, двор с навесом для лошадей и воротами на дорогу.', 'Вида почтовой станции в Торжке в 1812 году источники пакета не дают: дом, двор и все размеры — допущение редакции по роду места.'),
    reconstructed: [
      'Дом, двор, навес, колодец, ворота и забор, их размеры и взаимное место — допущение: документа о здании станции нет.',
      'Комната: печь, стол, лавки, столик для самовара, красный угол — по обычаю дома; перегородка, кровать с пёстрой занавеской, картинки и горшки с бальзамином взяты из повести Пушкина (т. 6, с. 90), где они в доме другого смотрителя.',
      'Картинки «история блудного сына» нарисованы схемой: какими были листы, повесть не показывает.',
      'Час сцены (около половины седьмого вечера) и свет выбраны редакцией; суточной записи погоды в Торжке нет.',
    ],
  },
  items,
  quest: {
    title: 'Курьерские!',
    steps: [
      { prompt: 'Без подорожной лошадей не дадут. Подайте её смотрителю.', need: { item: 'podorozhnaya', state: 1 },
        reveal: once('Курьеру — первому: смотритель отдаёт «последние тройки, в том числе курьерскую», и остальным остаётся ждать.', TALE, PU('88')) },
      { prompt: 'Куда он вас записывает? Раскройте книгу на столе.', need: { item: 'book', state: 1 },
        reveal: once('Смотритель — чиновник последнего, четырнадцатого класса: «покою ни днём, ни ночью».', TALE, PU('88')) },
      { prompt: 'Что вы везёте? Взгляните на пакет.', need: { looked: 'packet' },
        reveal: yes('Рапорт Кутузова государю: «Сражение было общее и продолжалось до самой ночи; потеря с обеих сторон велика».', BG) },
    ],
    finale: yes('30 августа рапорт прочтут в Невском монастыре, а «Северная почта» напечатает его без строк об отступлении за Можайск. Петербург будет праздновать победу.', BG),
  },
  eggs: [
    { id: 'verses', item: 'kartinki', title: 'Немецкие стихи', reveal: once('«Под каждой картинкой прочёл я приличные немецкие стихи».', TALE, PU('90')) },
    { id: 'class', item: 'book', title: 'Диктатор почтовой станции', reveal: once('«Какова должность сего диктатора, как называет его шутливо князь Вяземский? Не настоящая ли каторга?»', TALE, PU('88')) },
    { id: 'gazette', item: 'packet', title: 'Чего не напечатают', reveal: yes('В газете рапорт выйдет без строк об отступлении за Можайск.', BG) },
  ],
  horizon: {
    then: ours('Рапорт выехал с поля 27 августа и был прочитан в Петербурге 30 августа. Торжок на этом пути — вечер второго дня.', 'Расчёт редакции по двум датам рапорта (Богданович, т. 2, с. 229–230); сама остановка — реконструкция.', BG),
    today: { ...ours('Какой дом в Торжке служил почтовой станцией в 1812 году, источники пакета не говорят. Сцена показывает род места, а не уцелевшее здание.', 'Источника о здании станции нет.'), asof: '2022' },
    vector: {
      forecast: yes('В рапорте 27 августа сказано: урон неприятеля «должен весьма наш превосходить».', BG),
      outcome: yes('Рапорт напечатан без строк об отступлении за Можайск; Петербург праздновал победу.', BG),
    },
  },
  sametime: [
    { id: 'report', date: '1812-09-08', place: 'Бородино', line: yes('27 августа (8 сентября). Кутузов пишет Александру I: «Сражение было общее и продолжалось до самой ночи».', BG) },
    { id: 'nevsky', date: '1812-09-11', place: 'Санкт-Петербург, Невский монастырь', line: yes('30 августа (11 сентября). Рапорт о Бородине читают в Невском монастыре.', BG) },
    { id: 'gazette', date: '1812-09-12', place: 'Санкт-Петербург', line: yes('31 августа (12 сентября). «Северная почта» № 70 печатает рапорт — без строк об отступлении за Можайск.', BG) },
  ],
  sound: [
    { id: 'wind', space: 'yard', gain: 0.35, note: ours('Вечерний ветер во дворе.', 'Суточной записи погоды в Торжке нет; звук синтезирован.') },
    { id: 'steps', space: 'yard', gain: 0.4, note: ours('Шаги по утоптанному двору.', 'Звук синтезирован.') },
    { id: 'fire', space: 'room', gain: 0.4, note: ours('Треск дров в печи.', 'Печь — допущение редакции; звук синтезирован.') },
    { id: 'quill', space: 'room', gain: 0.3, note: once('Скрип пера: смотритель переписывает подорожную.', `Пушкин, т. 6, с. 90. ${TALE} Звук синтезирован.`, PU('90')) },
  ],
  sources: [
    { id: 'pushkin6', sourceType: 'literary_work', host: 'academic_edition', authorOrInstitution: 'А. С. Пушкин',
      title: 'Станционный смотритель // Полное собрание сочинений: в 10 т. Т. 6: Художественная проза. Л.: Наука, 1978. С. 88–98', year: 1978,
      url: 'https://feb-web.ru/feb/pushkin/texts/push10/v06/d06-088.htm' },
    { id: 'bogdanovich2', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'М. И. Богданович',
      title: 'История Отечественной войны 1812 года, по достоверным источникам. Т. 2. СПб., 1859', year: 1859,
      url: 'https://archive.org/details/istorijaotechestvennojvojny1812godapodo72' },
  ],
  view: 'street',
  people,
  clutter,
  weather: { cover: 0.35, wind: { k: 0.25 }, note: ours('Ясный прохладный вечер конца августа.', 'Суточной записи погоды в Торжке нет: вечер дан по времени года.') },
  gaps: [
    'Останавливался ли гонец с рапортом в Торжке и в котором часу — источники пакета не говорят; сцена показывает род места.',
    'Имя гонца, имя смотрителя, вид станции и число лошадей неизвестны.',
    'Слова людей станции сочинены редакцией по роду места: это не цитаты.',
    'Лица — люди эпохи, не портреты.',
  ],
};
