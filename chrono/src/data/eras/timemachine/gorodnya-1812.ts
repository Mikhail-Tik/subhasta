/* Изба ткача в Городне в ночь с 12 (24) на 13 (25) октября 1812 года: ставка Наполеона после боя у Малоярославца, третье место сцены «Малоярославец»
   (maloyaroslavets-1812.ts; BOARD H-28). Та же ночь по другую сторону реки Лужи: здесь решают, пробиваться ли к Калуге.

   По источникам, прочитанным 24 декабря 2026 года в распознанном тексте копий archive.org (страницы по колонтитулам):
   Сегюр («Histoire de Napoléon…», 1826, t. II): «dans une cabane de tisserand, maison de bois, vieille, délabrée, infecte… dans une chambre sale,
   obscure, et partagée en deux par une toile» (p. 120); в одиннадцать вечера вошёл Бессьер: «Elle est inattaquable!» — «O ciel! avez-vous bien vu?
   est-il bien vrai? m'en répondez-vous?»; триста гренадеров остановят там армию; император скрестил руки и опустил голову (p. 121); ночью он
   «se couche, se relève, appelle sans cesse» (p. 121—122).
   Михайловский-Данилевский (ч. 3, 1840, с. 291, по Шамбре): ночью призвал Бертье, Мюрата и Бессьера, сказал, что приход Кутузова «совсем переменил
   положение дел», взялся руками за голову и, опершись локтями на стол, неподвижно смотрел в карту; отпустил маршалов без решения.
   Коленкур («With Napoleon in Russia», New York, 1935): изба у моста в Городне, свита ночевала под открытым небом (p. 171); за час до рассвета:
   «I beat the Russians every time, but that doesn't get me anywhere» (p. 171), «That devil Kutusof will never make a fight of it!» (p. 172); листы
   почтовых станций и слова о вестях из Франции (p. 169).

   План избы, печь, стан, кровать, посуда и место каждой вещи — наша реконструкция: Сегюр говорит только о дереве, ветхости, грязи и холсте. */
import type { FabricPart, Figure, RoomItem, RoomSpace, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: Provenance['certainty'] = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
const SEG = (p: string): Provenance => at('segur-1826', `t. II, p. ${p}`), CAUL = (p: string): Provenance => at('caulaincourt-1935', `p. ${p}`), MD = (p: string): Provenance => at('md-1840-3', `ч. 3, с. ${p}`);

/* ———— the hut: its north-west corner inside at (GX, GZ); x to the east, z to the south; the floor F over the scene's zero ———— */
const GX = -152, GZ = 146, F = 0.3, W = 6.8, D = 5.8, C = 2.4, T = 0.24;
/** a point of the hut on the scene's floor */
export const hut = (x: number, z: number): [number, number] => [GX + x, GZ + z];
const bx = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: FabricPart['material'], tint?: number, extra: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [GX + (x0 + x1) / 2, y0, GZ + (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], material, ...(tint === undefined ? {} : { tint }), ...extra });
const LOG = 0x5e4836, SOOT = 0x3a2e27, OLD = 0x7a6148;
const TABLE = { x: 4.72, z: 1.22, w: 1.5, d: 0.76, h: 0.76 }, OVEN = { x0: 0.02, x1: 1.75, z0: 4.05, z1: 5.78, h: 1.72 }, CLOTH = { x: 2.62, z: 1.86 }, LOOM = { x: 1.12, z: 1.02 }, BED = { x: 1.18, z: 2.86 };
const DOOR = { x0: 5.15, x1: 6.0, h: 1.78 };
/** a wall of logs with its small windows: along x at z0…z1, or along z; the upper courses black with the smoke of the stove */
type Win = [number, number];
const SILL = 1.0, HEAD = 1.5;
const wall = (along: 'x' | 'z', a: number, b: number, out0: number, out1: number, wins: Win[], door?: Win): FabricPart[] => {
  const out: FabricPart[] = [], piece = (p: number, q: number, y0: number, y1: number): void => {
    if (q - p < 0.01 || y1 - y0 < 0.01) return;
    for (const [lo, hi, tint] of [[0, 1.3, LOG], [1.3, 1.85, 0x4b3a2d], [1.85, 3, SOOT]] as const) { const u = Math.max(y0, lo), v = Math.min(y1, hi); if (v - u > 0.01) out.push(along === 'x' ? bx(p, q, F + u, F + v, out0, out1, 'log', tint) : bx(out0, out1, F + u, F + v, p, q, 'log', tint)); }
  };
  let cur = a;
  for (const [p, q, kind] of [...wins.map(([p, q]) => [p, q, 'w'] as const), ...(door ? [[door[0], door[1], 'd'] as const] : [])].sort((s, t) => s[0] - t[0])) {
    piece(cur, p, 0, C);
    if (kind === 'd') piece(p, q, DOOR.h, C);
    else {
      piece(p, q, 0, SILL); piece(p, q, HEAD, C);
      const m = (out0 + out1) / 2, pane = (g0: number, g1: number, y0: number, y1: number, d: number, mat: FabricPart['material'], tint?: number, extra: Partial<FabricPart> = {}): FabricPart =>
        along === 'x' ? bx(g0, g1, F + y0, F + y1, m - d, m + d, mat, tint, extra) : bx(m - d, m + d, F + y0, F + y1, g0, g1, mat, tint, extra);
      /* four small panes, one of them stopped with a rag */
      out.push(pane(p, q, SILL, HEAD, 0.008, 'glass', undefined, { glow: 0.5 }), pane((p + q) / 2 - 0.02, (p + q) / 2 + 0.02, SILL, HEAD, 0.022, 'timber', OLD), pane(p, q, (SILL + HEAD) / 2 - 0.018, (SILL + HEAD) / 2 + 0.018, 0.022, 'timber', OLD));
      if (p > 4.6) out.push(pane(p + 0.01, (p + q) / 2 - 0.02, SILL + 0.01, (SILL + HEAD) / 2 - 0.02, 0.035, 'cloth', 0x6a5c4a));
      out.push(along === 'x' ? bx(p - 0.05, q + 0.05, F + SILL - 0.04, F + SILL, out0 - 0.03, out1 + 0.05, 'timber', 0x6a5440) : bx(out0 - 0.05, out1 + 0.03, F + SILL - 0.04, F + SILL, p - 0.05, q + 0.05, 'timber', 0x6a5440));
    }
    cur = q;
  }
  piece(cur, b, 0, C);
  return out;
};
/** a bench along a wall: a thick board on its supports */
const bench = (x: number, z: number, len: number, alongX: boolean): FabricPart[] => [alongX ? bx(x - len / 2, x + len / 2, F + 0.41, F + 0.47, z - 0.19, z + 0.19, 'board', 0x6f563e) : bx(x - 0.19, x + 0.19, F + 0.41, F + 0.47, z - len / 2, z + len / 2, 'board', 0x6f563e),
  ...[-1, 0, 1].map((s) => { const u = s * (len / 2 - 0.14); return alongX ? bx(x + u - 0.035, x + u + 0.035, F, F + 0.41, z - 0.16, z + 0.16, 'board', 0x554230) : bx(x - 0.16, x + 0.16, F, F + 0.41, z + u - 0.035, z + u + 0.035, 'board', 0x554230); })];

export const HUT_FABRIC: FabricPart[] = [
  /* the floor of old boards, the smoked ceiling on its beams, the thatch over it */
  bx(-T, W + T, 0, F - 0.03, -T, D + T, 'log', 0x4a3a2c), bx(0, W, F - 0.03, F + 0.012, 0, D, 'board', 0x6b533c),
  bx(-T, W + T, F + C, F + C + 0.07, -T, D + T, 'board', 0x33291f), ...[1.35, 3.4, 5.5].map((x) => bx(x - 0.1, x + 0.1, F + C - 0.18, F + C, 0, D, 'timber', 0x2f251d)),
  { kind: 'gable', at: [GX + W / 2, F + C + 0.07, GZ + D / 2], size: [W + 1.3, 2.3, D + 1.4], material: 'thatch', tint: 0x7a6a4c },
  ...wall('x', -T, W + T, -T, 0, [[3.45, 3.98], [4.9, 5.43]]), ...wall('x', -T, W + T, D, D + T, [], [DOOR.x0, DOOR.x1]), ...wall('z', 0, D, W, W + T, [[1.0, 1.5], [3.0, 3.5]]), ...wall('z', 0, D, -T, 0, [[0.9, 1.4]]),
  /* the low door stands open on the night: its leaf turned in, the high threshold */
  bx(DOOR.x0, DOOR.x1, F, F + 0.13, D - 0.02, D + T + 0.02, 'timber', 0x4d3c2d), bx(DOOR.x1 + 0.01, DOOR.x1 + 0.06, F + 0.14, F + DOOR.h, D - 0.86, D - 0.02, 'timber', 0x5a4633), bx(DOOR.x1, DOOR.x1 + 0.075, F + 0.4, F + 0.5, D - 0.84, D - 0.04, 'timber', 0x443426), bx(DOOR.x1, DOOR.x1 + 0.075, F + 1.3, F + 1.4, D - 0.84, D - 0.04, 'timber', 0x443426),
  /* a stove without a chimney's splendour: clay, whitewashed once, black over the mouth; the sleeping boards beside it under the ceiling */
  bx(OVEN.x0, OVEN.x1, F, F + 0.5, OVEN.z0, OVEN.z1, 'timber', 0x4a3a2c), bx(OVEN.x0, OVEN.x1, F + 0.5, F + OVEN.h, OVEN.z0, OVEN.z1, 'plaster', 0xd9cfbd), bx(OVEN.x0, OVEN.x1 + 0.05, F + 0.5, F + 0.56, OVEN.z0 - 0.05, OVEN.z1, 'plaster', 0xc4b8a2), bx(OVEN.x0, OVEN.x1 + 0.04, F + OVEN.h, F + OVEN.h + 0.05, OVEN.z0 - 0.04, OVEN.z1, 'plaster', 0x9c8e78),
  bx(0.35, 0.9, F + OVEN.h + 0.05, F + C, 4.5, 5.05, 'plaster', 0x7d6f5c),
  /* the table of the house under the windows, benches about the red corner */
  bx(TABLE.x - TABLE.w / 2, TABLE.x + TABLE.w / 2, F + TABLE.h - 0.05, F + TABLE.h, TABLE.z - TABLE.d / 2, TABLE.z + TABLE.d / 2, 'oak', 0x6b5039),
  ...([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([a, b]) => bx(TABLE.x + a * (TABLE.w / 2 - 0.1) - 0.035, TABLE.x + a * (TABLE.w / 2 - 0.1) + 0.035, F, F + TABLE.h - 0.05, TABLE.z + b * (TABLE.d / 2 - 0.09) - 0.035, TABLE.z + b * (TABLE.d / 2 - 0.09) + 0.035, 'oak', 0x523d2b)),
  /* H-46: a block of a stool at the table's near side: Ségur (t. II, p. 128) has the emperor sit at the table of this hut; its make is ours */
  bx(4.42, 4.78, F, F + 0.44, 1.98, 2.3, 'timber', 0x6a5238),
  ...bench(4.75, 0.24, 3.6, true), ...bench(W - 0.24, 3.0, 3.4, false),
  /* the shelf of the red corner with a dark board on it; a shelf for the crocks by the stove */
  bx(W - 0.42, W, F + 1.72, F + 1.75, 0, 0.42, 'board', 0x5a4633), bx(W - 0.3, W - 0.02, F + 1.75, F + 2.06, 0.02, 0.05, 'oak', 0x3a2a1e), bx(W - 0.26, W - 0.06, F + 1.79, F + 2.02, 0.05, 0.056, 'timber', 0x6a4a22),
  bx(2.1, 3.7, F + 1.45, F + 1.48, D - 0.26, D, 'board', 0x5a4633),
];

export const HUT: RoomSpace = {
  id: 'gorodnya', name: 'Изба ткача в Городне', kind: 'interior', floor: F, ceiling: F + C - 0.05, bounds: [GX + 0.3, GX + W - 0.3, GZ + 0.3, GZ + D - 0.35],
  blocks: [[GX, GX + OVEN.x1 + 0.52, GZ + OVEN.z0 - 0.1, GZ + D], [GX + TABLE.x - TABLE.w / 2, GX + TABLE.x + TABLE.w / 2, GZ + TABLE.z - TABLE.d / 2, GZ + TABLE.z + TABLE.d / 2], [GX + 2.95, GX + 6.55, GZ, GZ + 0.45], [GX + W - 0.45, GX + W, GZ + 1.3, GZ + 4.7],
    [GX + 0.35, GX + 1.9, GZ + 0.2, GZ + 1.85], [GX + BED.x - 0.95, GX + BED.x + 0.95, GZ + BED.z - 0.44, GZ + BED.z + 0.44], [GX + CLOTH.x - 0.08, GX + CLOTH.x + 0.08, GZ + 0.1, GZ + 3.6], [GX + DOOR.x1, GX + DOOR.x1 + 0.1, GZ + D - 0.9, GZ + D]],
  /* U-19 (25 Dec): the entry a step towards the middle of the room, so that a turn of the head does not stop at a wall an arm away (the repeat walk, shots/investor-walk/after/) */
  /* Z-9, A-40. Допущение. От порога справа от Бессьера виден холст,
     который можно отдёрнуть, и освещённая карта. Шаг ведёт между ними. */
  eye: [GX + 5.18, F + 1.7, GZ + 3.95], aim: [GX + 3.30, F + 1.12, GZ + 1.64], fov: 62,
  gloom: { light: 0.12, smoke: 0x2a221b, reach: 16 },
  lamps: { color: 0xffb46a, level: 0.62, at: [[GX + TABLE.x + 0.5, F + TABLE.h + 0.32, GZ + TABLE.z - 0.12], [GX + 3.62, F + 1.72, GZ + D - 0.2], [GX + 0.62, F + 1.55, GZ + 3.3]] },
  about: { title: 'Изба, где решали судьбу похода', place: 'Городня под Малоярославцем', when: 'ночь на 13 (25) октября 1812 года, одиннадцать вечера', hour: 23,
    quest: { title: 'Ночь решения', steps: [
      { prompt: 'Почему он не спит? Откиньте одеяло на походной кровати.', need: { item: 'got-bed', state: 1 },
        reveal: once('Бессьер вернулся с разведки: русских не сбить. Император молчит, ложится, встаёт и снова зовёт к себе.', 'Сегюр, т. II, с. 120—122, пересказ редакции.', SEG('120–122')) },
      { prompt: 'Какая дорога остаётся? Покажите её на карте.', need: { item: 'got-map', state: 1 },
        reveal: once('Назад, к Можайску и Смоленску. По ней летом прошли обе армии: ни хлеба, ни сена.', 'Смоленскую дорогу «голодной, разорённой» называет Михайловский-Данилевский, ч. 3, с. 299; слова о хлебе и сене — редакции.', MD('299')) },
      { prompt: 'Что будет утром? Переверните шляпу императора.', need: { item: 'got-hat', state: 1 },
        reveal: once('Он поедет смотреть поле сам, и на свиту вылетят казаки. До плена останется несколько шагов.', 'Сегюр, т. II, с. 123—124; Коленкур, p. 172—173. «Несколько шагов» — слова редакции.', SEG('123–124'), CAUL('172–173')) },
    ], finale: once('14 (26) октября он прикажет отступать к Можайску, по разорённой дороге.', 'Приказ об отступлении — Михайловский-Данилевский, ч. 3, гл. XVI, с. 294.', MD('294')) },
    person: { name: 'Наполеон', life: 'император французов, 43 года' },
    lede: once('Та же ночь за рекой. Ставка Наполеона — ветхая изба ткача, разгороженная холстом. Бой выигран, а дорога на Калугу закрыта: пробиваться или отступать?',
      'Изба — Сегюр, т. II, с. 120: «une cabane de tisserand… vieille, délabrée, infecte», комната «partagée en deux par une toile», где «le sort de l’armée et de l’Europe allait se décider»; перевод редакции. План избы и вещи — наша реконструкция.', SEG('120')) },
  doors: [{ to: 'gate', at: hut(5.55, 5.1), label: 'За реку, к русским у Калужской заставы' }],
};
/** the way there from the Russian side: the road by which the guns were heard over the river */
export const HUT_DOOR: RoomSpace['doors'][number] = { to: 'gorodnya', at: [9.5, 21.5], label: 'Той же ночью за рекой: изба, где Наполеон' };

const on = (x: number, z: number, y = 0): [number, number, number] => [GX + x, F + y, GZ + z];
export const HUT_ITEMS: RoomItem[] = [
  { id: 'got-map', name: 'Карта на столе', shape: 'mal-karta', space: 'gorodnya', at: on(TABLE.x - 0.12, TABLE.z + 0.02, TABLE.h + 0.003), turn: 180, feel: 'paper', lenses: ['history', 'science'],
    caption: once('Он взялся руками за голову, опёрся локтями на стол и долго, неподвижно смотрел в карту. Маршалы переглядывались и ждали.', 'Михайловский-Данилевский, ч. 3, с. 291, по истории Шамбре (сноска).', MD('291')),
    detail: once('Дорог три: пробиваться к Калуге, свернуть на Медынь или вернуться к Можайску по местам, которые армия уже разорила.', 'Каким путём идти к Смоленску, если неприятель ушёл, обсуждали всю ночь — Коленкур, p. 171; приказ отступать к Можайску отдан 14 (26) октября — Михайловский-Данилевский, ч. 3, с. 294. Карта на столе — упрощённая схема редакции.', CAUL('171'), MD('294')),
    action: { verb: 'Показать дорогу отступления', done: 'На Можайск, по разорённой дороге', states: 2 } },
  { id: 'got-loom', name: 'Ткацкий стан', shape: 'mal-krosna', space: 'gorodnya', at: on(LOOM.x, LOOM.z), turn: 90, feel: 'wood', lenses: ['society', 'science'],
    caption: once('Хозяин избы ткал холст. Этой ночью в его доме решали судьбу армии и Европы.', '«Cabane de tisserand… le sort de l’armée et de l’Europe allait se décider» — Сегюр, т. II, с. 120, перевод редакции. Сам стан в книге не описан: он наш, по типу крестьянских кросен.', SEG('120')),
    detail: ours('За день на таком стане ткали несколько аршин холста. Где хозяин и что стало с его домом, источники молчат.', 'Наше допущение по общему устройству горизонтального стана: рама, навои, нитченки, бёрдо, подножки. О хозяине избы в прочитанном ни слова.', SEG('120')),
    action: { verb: 'Нажать подножку', done: 'Нити разошлись: зев открыт', states: 2 } },
  { id: 'got-cloth', name: 'Холст поперёк избы', shape: 'mal-holst', space: 'gorodnya', at: on(CLOTH.x, CLOTH.z), turn: 90, feel: 'cloth', lenses: ['society'],
    caption: once('Грязную тёмную комнату разделили холстом: по одну сторону стол, по другую постель императора.', '«Une chambre sale, obscure, et partagée en deux par une toile» — Сегюр, т. II, с. 120, перевод редакции; что по какую сторону стояло, он не говорит.', SEG('120')),
    detail: once('Почти вся свита ночует под открытым небом: другой крыши рядом нет.', 'Коленкур, p. 171, пересказ редакции.', CAUL('171')),
    action: { verb: 'Отдёрнуть холст', done: 'За ним постель и стан', states: 2 } },
  { id: 'got-bed', name: 'Походная кровать', shape: 'pal-bed', space: 'gorodnya', at: on(BED.x, BED.z), turn: 90, feel: 'metal', lenses: ['history', 'society'],
    caption: once('Всю ночь он ложится, встаёт и зовёт к себе. Ни слова о беде: её видно только по тому, как он мечется.', 'Сегюр, т. II, с. 121—122, перевод редакции.', SEG('121–122')),
    detail: once('Та же железная кровать, что стояла у него в каждом походе.', 'Констан, первый камердинер, t. V, p. 97: «son lit de fer, comme dans tous les châteaux où il couchait en campagne», перевод редакции; что её внесли и в эту избу, — наше допущение.', at('constant-1830', 't. V, p. 97')),
    action: { verb: 'Откинуть одеяло', done: 'Снова встал', states: 2 } },
  { id: 'got-post', name: 'Лист почтовой станции', shape: 'petr-letter', space: 'gorodnya', at: on(TABLE.x + 0.5, TABLE.z + 0.2, TABLE.h + 0.002), turn: 205, feel: 'paper', lenses: ['history', 'society'],
    caption: once('Казаки и крестьяне перехватывают курьеров. «Мы останемся без вестей из Франции, но хуже, что Франция останется без вестей о нас».', 'Слова Наполеона 21 октября — Коленкур, p. 169, перевод редакции с английского издания.', CAUL('169')),
    detail: once('Начальники станций пишут на листе, что видели вокруг. Эти листы император читает раньше всех писем.', 'Коленкур, p. 169, пересказ редакции; лист на столе — наш.', CAUL('169')),
    action: { verb: 'Сложить лист', done: 'Сложен', states: 2 } },
  { id: 'got-pots', name: 'Полка с горшками', shape: 'mal-gorshki', space: 'gorodnya', at: on(2.9, D - 0.14), turn: 0, feel: 'clay', lenses: ['society'],
    caption: ours('Горшки, кринка, миска с ложками, ухваты. Большой горшок пуст: в селе ночует целая армия.', 'Посуда крестьянской избы — реконструкция, вещи обычные для подмосковной деревни; что стояло у этого ткача, источники не говорят.', SEG('120')),
    detail: once('Если Калуга закрыта, останется дорога на Смоленск, «голодная, разорённая»: летом по ней уже прошли обе армии.', 'Слова о дороге — Михайловский-Данилевский, ч. 3, с. 299: «кроме голодной, разорённой Смоленской дороги»; остальное — пересказ редакции.', MD('299')),
    action: { verb: 'Снять крышку', done: 'Пусто', states: 2 } },
  { id: 'got-pech', name: 'Печь', shape: 'fili-pech', space: 'gorodnya', at: on(OVEN.x1 + 0.01, (OVEN.z0 + OVEN.z1) / 2), turn: -90, feel: 'clay', lenses: ['society', 'science'],
    caption: ours('Глиняная печь занимает четверть избы: греет, кормит, на ней спят. Этой ночью около неё греются маршалы.', 'Устройство печи — по статье БРЭ «Русская печь»; печь этой избы не описана, она наша, как и маршалы возле неё.', at('bre-pech', 'статья'), SEG('120')),
    action: { verb: 'Отставить заслонку', done: 'В устье тлеют угли', states: 2 } },
  { id: 'got-hat', name: 'Шляпа императора', shape: 'mal-shlyapa', space: 'gorodnya', at: on(6.0, 0.24, 0.472), turn: 160, feel: 'cloth', lenses: ['history'],
    caption: once('До рассвета он берёт шляпу и велит подать лошадей. Его уговаривают подождать; через полчаса он всё же едет.', 'Коленкур, p. 172, пересказ редакции.', CAUL('172')),
    detail: once('В версте от избы на него вылетят казаки Платова. Рапп схватит его лошадь под уздцы, он обнажит шпагу.', 'Сегюр, т. II, с. 123—124; Коленкур, p. 172—173. Коленкур пишет: три четверти мили от ставки.', SEG('123–124'), CAUL('172–173')),
    action: { verb: 'Перевернуть', done: 'Серый шёлк внутри', states: 2 } },
];

export const HUT_CLUTTER: Scatter[] = [];

const NOBODY = 'Портрета фигуре не дали: лицо ни с кого не списано. ';
export const HUT_PEOPLE: Figure[] = [
  { id: 'napoleon', space: 'gorodnya', dress: 'fr-guard-chasseur', pose: 'stand', at: hut(4.6, 1.94), turn: 0, height: 1.69, wears: { hat: 'bare' },
    note: once('Наполеон над картой. Победа не дала ему дороги на Калугу.', 'Карта и молчание — Михайловский-Данилевский, ч. 3, с. 291, по Шамбре; изба — Сегюр, т. II, с. 120. Лицо, рост и приметы — по портретам эпохи (см. «Облик +»); мундир — тот же, что в других сценах похода.', MD('291'), SEG('120')),
    does: [{ act: 'read', holds: 'none', mind: '«Прибытие Кутузова на Калужскую дорогу совсем переменило положение дел».', note: once('Опёрся на стол и не сводит глаз с карты.', 'Слова и поза — Михайловский-Данилевский, ч. 3, с. 291, по Шамбре; что руками он держался за голову, фигура не показывает.', MD('291')) }] },
  { id: 'berthier', space: 'gorodnya', dress: 'fr-general', pose: 'stand', at: hut(5.88, 1.86), turn: 62, height: 1.7, wears: { hat: 'bare' },
    note: once('Бертье, начальник штаба: ждёт, что скажет император.', 'Ночью в избу призвали Бертье, Мюрата и Бессьера — Михайловский-Данилевский, ч. 3, с. 291. Лицо — по портрету (см. «Облик +»); мундир — общий тип французского генерала.', MD('291')),
    does: [{ act: 'wait', for: 18, with: 'napoleon', note: once('Молчит и переглядывается с другими.', '«Маршалы с удивлением смотрели друг на друга» — Михайловский-Данилевский, ч. 3, с. 291.', MD('291')) }, { act: 'write', holds: 'pen', for: 14, note: once('Пишет приказы: этой ночью рассылали донесения и распоряжения.', 'Коленкур, p. 171, пересказ редакции.', CAUL('171')) }] },
  { id: 'bessieres', space: 'gorodnya', dress: 'fr-general', pose: 'stand', at: hut(4.62, 4.9), turn: 0, height: 1.77, years: 44, wears: { hat: 'bare' },
    note: once('Маршал Бессьер. Он только что объехал русскую позицию.', NOBODY + 'Сегюр, т. II, с. 120—121: вошёл в одиннадцать вечера.', SEG('120–121')) },
  { id: 'caulaincourt', space: 'gorodnya', dress: 'fr-general', pose: 'stand', at: hut(2.6, 4.35), turn: -60, height: 1.79, years: 38, wears: { hat: 'bare' },
    note: once('Коленкур, обер-шталмейстер. Он запомнит и запишет, что говорил император этой ночью.', NOBODY + 'Мемуары Коленкура, p. 171—172: за ним посылали несколько раз.', CAUL('171–172')) },
  { id: 'got-guard', space: 'gorodnya', dress: 'fr-guard-grenadier', pose: 'stand', at: hut(6.05, 4.62), turn: 78, height: 1.8,
    note: ours('Гренадер гвардии у двери.', NOBODY + 'Батальон гвардии стоял в трёхстах шагах от избы — Коленкур, p. 175—176; часовой внутри — наше допущение. Мундир — как у гвардейцев в других сценах похода.', CAUL('175–176')),
    does: [{ act: 'stand-guard', note: ours('Стоит у двери и слышит каждое слово.', 'Наше допущение.', CAUL('175–176')) }] },
];
export const HUT_NOTE = 'Изба в Городне: план, печь, стан, кровать, посуда и место каждой вещи — наша реконструкция; Сегюр пишет о ветхой деревянной избе ткача, грязной тёмной комнате и холсте, который делил её надвое. Стоит она в стороне от сцены, а не на своём месте: до Городни несколько вёрст.';
