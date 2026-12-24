/* Распивочная в подвале у Сенной: ещё одно пространство сцены «Петербург Достоевского» (dostoevsky-1866.ts; BOARD H-8). Место из романа,
   а не дом с адресом: такой её описывает «Преступление и наказание», ч. I, гл. I—II.

   Прочитано 24 декабря 2026 года (электронный текст романа): вход «был с тротуара по лестнице вниз, в подвальный этаж»; хозяин
   спускается в главную комнату по ступенькам, в поддёвке и засаленном чёрном атласном жилете, в смазных сапогах с красными отворотами;
   за стойкой мальчишка лет четырнадцати, другой, младше, подаёт; на стойке крошеные огурцы, чёрные сухари и резаная рыба; душно; осталось мало
   народу — мещанин, его товарищ в сибирке с седой бородой, задремавший на лавке, и человек, похожий на отставного чиновника, у своей
   посудинки; потом у входа играет нанятая шарманка и детский голос поёт «Хуторок».
   О питейных заведениях после отмены откупа (1863): Н. Е. Горюшкина (РГПУ), с. 8; В. Л. Степанов, «Питейный вопрос в России на страницах изданий
   Михаила Каткова» (2022), с. 1102—1103. Катков — издатель того самого «Русского вестника», где роман печатался.
   Роман говорит о вечере; час сцены — день: в подвале и днём полутьма. План комнаты, мебель, посуда — наши. */
import type { FabricPart, Figure, RoomItem, RoomSpace, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: Provenance['certainty'] = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
const NOVEL = (chapter: string): Provenance => at('crimev', `ч. I, гл. ${chapter}`);
const BOOK = 'романа Ф. М. Достоевского «Преступление и наказание» (1866)';
const HERO = 'Литературный герой, а не историческое лицо; лицо своё, ни с кого не списано. ';

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: FabricPart['material'], tint?: number, extra: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], material, ...(tint === undefined ? {} : { tint }), ...extra });
const thing = (x: number, z: number, w: number, d: number, y0: number, y1: number, material: FabricPart['material'], tint: number, turn = 0): FabricPart =>
  ({ kind: 'box', at: [x, y0, z], size: [w, y1 - y0, d], material, tint, turn });
const rod = (x: number, y: number, z: number, d: number, h: number, material: FabricPart['material'], tint: number): FabricPart => ({ kind: 'cylinder', at: [x, y, z], size: [d, h, d], material, tint });

/* ———— the cellar, built apart as the garret is: 9.6 × 7.6 m, the ceiling at 2.5 m, walls a brick and a half thick ———— */
const X0 = 184, X1 = 193.6, Z0 = -37, Z1 = -29.4, W = 0.5, H = 2.5;
const DOOR = { x0: 191.3, x1: 192.5 }, BACK = { x0: 184.9, x1: 185.8 }, WINDOWS = [186.2, 188.9];
const LIME = 0xa89a78, SOOT = 0x8a7a5c, DIRT = 0x5a5240, OLD = 0x5e4630, GREASY = 0x4a3524, DARK = 0x3a2a1c;

const table = (x: number, z: number, w: number, d: number, turn = 0): FabricPart[] => {
  const c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180);
  return [thing(x, z, w, d, 0.72, 0.765, 'timber', GREASY, turn), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => { const dx = a * (w / 2 - 0.1), dz = b * (d / 2 - 0.1); return thing(x + dx * c + dz * s, z - dx * s + dz * c, 0.075, 0.075, 0, 0.72, 'timber', DARK, turn); }))];
};
const bench = (x: number, z: number, long: number, turn = 0): FabricPart[] => {
  const c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180), foot = long / 2 - 0.2;
  return [thing(x, z, long, 0.32, 0.41, 0.455, 'timber', OLD, turn), ...[-1, 1].map((k) => thing(x + k * foot * c, z - k * foot * s, 0.06, 0.28, 0, 0.41, 'timber', DARK, turn))];
};
const stool = (x: number, z: number): FabricPart[] => [rod(x, 0.41, z, 0.32, 0.045, 'timber', OLD), ...[0, 1, 2].map((i) => rod(x + 0.1 * Math.cos(i * 2.1), 0, z + 0.1 * Math.sin(i * 2.1), 0.04, 0.41, 'timber', DARK))];
/** a square shtof of green glass, a round bottle, a small thick glass, a beer glass */
const shtof = (x: number, y: number, z: number, h = 0.24, turn = 0, tint = 0x3c5a40): FabricPart[] => [thing(x, z, 0.085, 0.085, y, y + h * 0.7, 'plaster', tint, turn), rod(x, y + h * 0.7, z, 0.036, h * 0.3, 'plaster', tint)];
const bottle = (x: number, y: number, z: number, tint: number): FabricPart[] => [rod(x, y, z, 0.078, 0.19, 'plaster', tint), rod(x, y + 0.19, z, 0.03, 0.09, 'plaster', tint)];
const charka = (x: number, y: number, z: number): FabricPart => rod(x, y, z, 0.042, 0.06, 'ice', 0x8d9c92);
const beer = (x: number, y: number, z: number, left = 0.05): FabricPart[] => [rod(x, y, z, 0.08, 0.014, 'ice', 0x8d9c92), rod(x, y + 0.014, z, 0.07, left + 0.03, 'plaster', 0x7a4a14), rod(x, y + left + 0.044, z, 0.072, 0.014, 'plaster', 0xd8c9a0)];
/** a keg on its side, its bottom to the room (z) */
const keg = (x: number, z: number, y: number, d: number, l: number): FabricPart[] => [{ kind: 'cylinder', at: [x, y + d / 2, z + l / 2], size: [d, l, d], material: 'timber', tint: 0x6a4c30, roll: 90, turn: -90 }];

const CORNER: [number, number] = [185.35, -30.55], OFFICIAL: [number, number] = [187.35, -32.0], TOWN: [number, number] = [189.7, -30.75], LEFT: [number, number] = [187.2, -34.1];
const COUNTER = { x0: 187.7, x1: 192.7, z0: -35.85, z1: -35.25, h: 1.06 };

const wallWithWindows = (): FabricPart[] => {
  const out: FabricPart[] = [];
  let x = X0;
  for (const w of WINDOWS) {
    out.push(box(x, w - 0.42, 0, H, Z1, Z1 + W, 'plaster', LIME), box(w - 0.42, w + 0.42, 0, 1.62, Z1, Z1 + W, 'plaster', LIME), box(w - 0.42, w + 0.42, 2.22, H, Z1, Z1 + W, 'plaster', LIME),
      box(w - 0.42, w + 0.42, 1.62, 2.22, Z1 + 0.34, Z1 + 0.37, 'glass', undefined, { glow: 0.85 }), box(w - 0.025, w + 0.025, 1.62, 2.22, Z1 + 0.31, Z1 + 0.35, 'timber', DARK), box(w - 0.42, w + 0.42, 1.9, 1.94, Z1 + 0.31, Z1 + 0.35, 'timber', DARK),
      ...[-0.24, 0.24].map((d) => rod(w + d, 1.62, Z1 + 0.42, 0.018, 0.6, 'iron', 0x2a2826)), box(w - 0.46, w + 0.46, 1.58, 1.62, Z1 - 0.05, Z1 + 0.34, 'timber', OLD));
    x = w + 0.42;
  }
  out.push(box(x, DOOR.x0, 0, H, Z1, Z1 + W, 'plaster', LIME), box(DOOR.x1, X1, 0, H, Z1, Z1 + W, 'plaster', LIME), box(DOOR.x0, DOOR.x1, 2.12, H, Z1, Z1 + W, 'plaster', LIME));
  return out;
};

export const RASP_FABRIC: FabricPart[] = [
  /* the shell */
  box(X0 - W, X1 + W, -0.08, 0.025, Z0 - W, Z1 + W, 'board', 0x5c4c38), box(X0 - W, X1 + W, H, H + 0.3, Z0 - W, Z1 + W + 3, 'plaster', 0x8f8266),
  box(X0 - W, X0, 0, H, Z0 - W, Z1 + W, 'plaster', LIME), box(X1, X1 + W, 0, H, Z0 - W, Z1 + W, 'plaster', LIME),
  box(X0, BACK.x0, 0, H, Z0 - W, Z0, 'plaster', LIME), box(BACK.x1, X1, 0, H, Z0 - W, Z0, 'plaster', LIME), box(BACK.x0, BACK.x1, 2.3, H, Z0 - W, Z0, 'plaster', LIME),
  ...wallWithWindows(),
  /* the foot of the walls, dark and shiny with shoulders and damp */
  box(X0, X0 + 0.02, 0, 1.15, Z0, Z1, 'plaster', DIRT), box(X1 - 0.02, X1, 0, 1.15, Z0, Z1, 'plaster', DIRT), box(BACK.x1, X1, 0, 1.15, Z0, Z0 + 0.02, 'plaster', DIRT), box(X0, DOOR.x0, 0, 1.15, Z1 - 0.02, Z1, 'plaster', DIRT),
  /* two beams under the ceiling, a post of brick between the tables */
  ...[187.0, 190.4].map((x) => box(x - 0.13, x + 0.13, H - 0.22, H, Z0, Z1, 'timber', SOOT)), box(190.22, 190.58, 0, H - 0.22, -33.38, -33.02, 'plaster', LIME), box(190.2, 190.6, 0, 1.2, -33.4, -33.0, 'plaster', DIRT), box(190.16, 190.64, H - 0.32, H - 0.22, -33.44, -32.96, 'timber', DARK),
  /* the stairs up to the pavement: six steps in a shaft, its door open to the day at the top */
  ...Array.from({ length: 6 }, (_, i) => box(DOOR.x0, DOOR.x1, 0, 0.19 * (i + 1), Z1 + 0.28 + i * 0.32, Z1 + 0.28 + (i + 1) * 0.32, 'stone', 0x8a8272)),
  box(DOOR.x0 - 0.3, DOOR.x0, 0, H + 1.2, Z1 + W, Z1 + 3.4, 'plaster', SOOT), box(DOOR.x1, DOOR.x1 + 0.3, 0, H + 1.2, Z1 + W, Z1 + 3.4, 'plaster', SOOT), box(DOOR.x0, DOOR.x1, 1.14, H, Z1 + 2.5, Z1 + 2.55, 'glass', undefined, { glow: 1 }),
  box(DOOR.x0 - 0.08, DOOR.x0, 0, 2.12, Z1 - 0.03, Z1 + 0.02, 'timber', DARK), box(DOOR.x1, DOOR.x1 + 0.08, 0, 2.12, Z1 - 0.03, Z1 + 0.02, 'timber', DARK), rod(DOOR.x0 + 0.05, 0.2, Z1 + 0.42, 0.035, 1.0, 'iron', 0x34302c),
  /* three steps to the owner's own rooms, the doorway, a chintz curtain half drawn */
  ...[0, 1, 2].map((i) => box(BACK.x0 - 0.05, BACK.x1 + 0.05, 0, 0.18 * (i + 1), Z0 + 0.6 - i * 0.3, Z0 + 0.9 - i * 0.3, 'board', 0x6a543c)),
  box(BACK.x0, BACK.x1, 0.54, 2.3, Z0 - W - 0.06, Z0 - W, 'plaster', 0x4a3c2c), box(BACK.x0, BACK.x0 + 0.36, 0.56, 2.26, Z0 - 0.28, Z0 - 0.24, 'cloth', 0x7a3a34), box(BACK.x0, BACK.x1, 2.24, 2.3, Z0 - 0.3, Z0 - 0.22, 'timber', DARK),

  /* ———— the counter: boards sheeted with worn tin, the shelves behind it, kegs on their cradle, the measures on their hooks ———— */
  box(COUNTER.x0, COUNTER.x1, 0, COUNTER.h - 0.04, COUNTER.z0, COUNTER.z1, 'board', 0x5a4028), box(COUNTER.x0 - 0.05, COUNTER.x1 + 0.05, COUNTER.h - 0.04, COUNTER.h, COUNTER.z0 - 0.05, COUNTER.z1 + 0.06, 'iron', 0x74726a),
  ...[1.25, 1.68, 2.1].map((y) => box(188.2, 192.4, y - 0.035, y, Z0 + 0.02, Z0 + 0.3, 'timber', OLD)), ...[188.2, 190.3, 192.4].map((x) => box(x - 0.025, x + 0.025, 0.9, 2.28, Z0 + 0.02, Z0 + 0.3, 'timber', DARK)),
  ...Array.from({ length: 13 }, (_, i) => shtof(188.36 + i * 0.145, 1.25, Z0 + 0.15 + (i % 2) * 0.05, 0.25, (i * 13) % 9 - 4, [0x3c5a40, 0x46543a, 0x2f4a3c][i % 3]!)).flat(),
  ...Array.from({ length: 12 }, (_, i) => bottle(190.48 + i * 0.155, 1.25, Z0 + 0.16 + (i % 3) * 0.03, [0x5a2a22, 0x7a5a26, 0x3a4a34, 0x6a3a4a][i % 4]!)).flat(),
  ...Array.from({ length: 24 }, (_, i) => charka(188.36 + (i % 12) * 0.075 + (i > 11 ? 1.0 : 0), 1.68, Z0 + 0.12 + (i % 2) * 0.07)), ...Array.from({ length: 6 }, (_, i) => rod(190.6 + i * 0.28, 1.68, Z0 + 0.16, 0.17, 0.12 + (i % 3) * 0.05, 'plaster', [0x8a5a3a, 0x4a3a2c][i % 2]!)),
  ...Array.from({ length: 9 }, (_, i) => bottle(188.5 + i * 0.44, 2.1, Z0 + 0.15, [0x3c5a40, 0x4a4a3a][i % 2]!)).flat(),
  ...[192.75, 193.25].flatMap((x) => keg(x, -36.55, 0.38, 0.44, 0.7)), box(192.45, 193.55, 0.26, 0.4, -36.85, -36.25, 'timber', DARK), rod(192.75, 0.46, -36.13, 0.03, 0.12, 'bronze', 0x9a7a3a),
  ...[0, 1, 2].map((i) => rod(193.42 - i * 0.14, 1.36 - i * 0.02, Z0 + 0.12, 0.09 - i * 0.018, 0.12 - i * 0.02, 'copper', 0x9a5a3a)),
  /* on it: a candle burning by day, the tray of glasses, a rag, a wet ring or two */
  rod(188.1, COUNTER.h, -35.6, 0.1, 0.02, 'bronze', 0x8a6a34), rod(188.1, COUNTER.h + 0.02, -35.6, 0.026, 0.11, 'plaster', 0xe0d4b4), rod(188.1, COUNTER.h + 0.13, -35.6, 0.012, 0.03, 'gilt', 0xffd080),
  box(190.9, 191.35, COUNTER.h, COUNTER.h + 0.015, -35.75, -35.42, 'iron', 0x4a4a46), ...[0, 1, 2, 3, 4].map((i) => charka(190.98 + (i % 3) * 0.13, COUNTER.h + 0.015, -35.66 + Math.floor(i / 3) * 0.13)), thing(191.75, -35.5, 0.26, 0.16, COUNTER.h, COUNTER.h + 0.018, 'cloth', 0x8a7f68, 24),
  ...beer(189.1, COUNTER.h, -35.5, 0.09),

  /* ———— the sticky table in the dark corner: an empty bench, a glass of beer just set down (the visitor's place) ———— */
  ...table(...CORNER, 1.15, 0.68), ...bench(CORNER[0], CORNER[1] + 0.72, 1.3), ...beer(CORNER[0] + 0.18, 0.765, CORNER[1] + 0.08, 0.1), ...bottle(CORNER[0] + 0.36, 0.765, CORNER[1] - 0.08, 0x3a2a1c),
  /* the official's table, across from it */
  ...table(...OFFICIAL, 1.0, 0.66, 8), ...bench(OFFICIAL[0] + 0.08, OFFICIAL[1] - 0.66, 1.2, 8), ...stool(OFFICIAL[0] - 0.3, OFFICIAL[1] + 0.62),
  /* the townsman's table and the long bench under the window where his friend sleeps */
  ...table(...TOWN, 1.3, 0.7), ...bench(TOWN[0], -29.85, 2.5), ...stool(TOWN[0] + 0.1, TOWN[1] - 0.62), ...shtof(TOWN[0] - 0.25, 0.765, TOWN[1] + 0.05), charka(TOWN[0] + 0.05, 0.765, TOWN[1] - 0.15), charka(TOWN[0] + 0.3, 0.765, TOWN[1] + 0.12), thing(TOWN[0] - 0.02, TOWN[1] + 0.2, 0.16, 0.09, 0.765, 0.8, 'plaster', 0x3a2418, 20),
  /* the table the company of five has just left: glasses, crusts, a stool on its side */
  ...table(...LEFT, 1.5, 0.75, -4), ...bench(LEFT[0], LEFT[1] - 0.72, 1.6, -3), ...stool(LEFT[0] + 0.5, LEFT[1] + 0.75), ...[0, 1, 2, 3, 4].map((i) => charka(LEFT[0] - 0.55 + i * 0.26, 0.765, LEFT[1] + 0.12 * Math.sin(i * 2.6))), ...shtof(LEFT[0] + 0.1, 0.765, LEFT[1] - 0.12, 0.3), ...shtof(LEFT[0] - 0.3, 0.765, LEFT[1] + 0.2, 0.24, 30),
  { kind: 'cylinder', at: [LEFT[0] - 0.35, 0.16, LEFT[1] + 0.85], size: [0.32, 0.045, 0.32], material: 'timber', tint: OLD, roll: 90, turn: 20 }, ...[[0.4, 0.05, 0.3], [-0.5, -0.2, 0.2], [0.55, 0.22, 0.26]].map(([dx, dz, s]) => thing(LEFT[0] + dx!, LEFT[1] + dz!, 0.09 * (0.7 + s!), 0.06, 0.765, 0.785, 'plaster', 0x2e2016, s! * 200)),
  /* an upturned barrel by the post with one more glass on it */
  rod(191.1, 0, -33.3, 0.56, 0.82, 'timber', 0x6a4c30), rod(191.1, 0.2, -33.3, 0.585, 0.045, 'iron', 0x2e2b28), rod(191.1, 0.6, -33.3, 0.585, 0.045, 'iron', 0x2e2b28), charka(191.0, 0.82, -33.2),
  /* the icon in its corner, blackened, its lamp out */
  box(X0 + 0.03, X0 + 0.3, 1.86, 1.89, Z0 + 0.04, Z0 + 0.3, 'timber', DARK), box(X0 + 0.05, X0 + 0.27, 1.89, 2.17, Z0 + 0.05, Z0 + 0.08, 'gilt', 0x6a5228), box(X0 + 0.085, X0 + 0.235, 1.93, 2.13, Z0 + 0.08, Z0 + 0.085, 'plaster', 0x3a2a20),

  /* ———— outside, on the front of the corner house by the lane: the doorway down, its lintel and its board ———— */
  box(-7.85, -4.15, 0, 3.3, 12.98, 13.22, 'plaster', 0xa3946c), box(-7.85, -4.15, 0, 0.5, 13.2, 13.28, 'stone', 0x8f8878), box(-6.86, -5.14, 0.02, 2.3, 13.2, 13.29, 'stone', 0x8f8878), box(-6.7, -5.3, 0, 2.15, 13.27, 13.3, 'plaster', 0x16120e), box(-7.95, -4.05, 3.3, 3.4, 12.98, 13.34, 'stone', 0x8f8878), ...[0, 1].map((i) => box(-6.7, -5.3, 0, 0.1 - i * 0.06, 13.3 + i * 0.3, 13.6 + i * 0.3, 'stone', 0x7a7466)),
  box(-7.55, -4.45, 2.62, 3.12, 13.2, 13.28, 'board', 0x2c4a3a), { kind: 'lettering', words: 'РАСПИВОЧНО И НА ВЫНОСЪ', bold: 0.12, at: [-6, 2.75, 13.286], size: [2.85, 0.25, 0.01], turn: 180, material: 'plaster', tint: 0xe6dcc0 },
];

export const RASP_SPACE: RoomSpace = {
  id: 'raspivochnaya', name: 'Распивочная из романа', kind: 'interior', bounds: [X0 + 0.3, X1 - 0.3, Z0 + 0.3, Z1 - 0.25], ceiling: H - 0.05,
  blocks: [[COUNTER.x0, X1, Z0, COUNTER.z1 + 0.05], [CORNER[0] - 0.65, CORNER[0] + 0.65, CORNER[1] - 0.4, Z1], [OFFICIAL[0] - 0.6, OFFICIAL[0] + 0.65, OFFICIAL[1] - 0.95, OFFICIAL[1] + 0.4], [TOWN[0] - 1.25, TOWN[0] + 1.25, TOWN[1] - 0.4, Z1],
    [LEFT[0] - 0.8, LEFT[0] + 0.8, LEFT[1] - 0.95, LEFT[1] + 0.42], [190.8, 191.4, -33.6, -33.0], [190.15, 190.65, -33.45, -32.95], [BACK.x0 - 0.1, BACK.x1 + 0.1, Z0, Z0 + 0.95]],
  eye: [184.75, 1.7, -32.1], aim: [189.6, 1.05, -33.0], fov: 66,
  doors: [{ to: 'street', at: [191.9, -29.95], label: 'Наверх, на улицу' }],
};
export const RASP_DOOR: RoomSpace['doors'][number] = { to: 'raspivochnaya', at: [-6, 13.9], label: 'Вниз, в распивочную из романа' };

export const RASP_ITEMS: RoomItem[] = [
  { id: 'polushtof', fiction: BOOK, name: 'Последний полуштоф', shape: 'rasp-polushtof', space: 'raspivochnaya', at: [OFFICIAL[0] - 0.05, 0.765, OFFICIAL[1] + 0.1], turn: 10, feel: 'metal', lenses: ['society', 'art'],
    caption: once('Полуштоф куплен на тридцать копеек. Их вынесла дочь, Соня.', HERO + '«Тридцать копеек вынесла, своими руками, последние», — говорит Мармеладов. Посуда и её вид — наши.', NOVEL('II')),
    detail: once('Первое жалованье, 23 рубля 40 копеек, он принёс домой целиком. Через неделю вынул из сундука остаток и пять ночей ночевал на сенных барках. Новый вицмундир остался в распивочной у Египетского моста.', 'Пересказ рассказа Мармеладова.', NOVEL('II')),
    action: { verb: 'Налить', done: 'Налито до края', states: 2 } },
  { id: 'zakuska', fiction: BOOK, name: 'Закуска на стойке', shape: 'rasp-zakuska', space: 'raspivochnaya', at: [189.75, COUNTER.h, -35.52], turn: 180, feel: 'wood', lenses: ['society'],
    caption: once('Крошеные огурцы, чёрные сухари и рыба, нарезанная кусочками.', 'Так в романе; тарелки — наши.', NOVEL('II')),
    detail: once('Пахнет дурно, и душно так, «что было даже нестерпимо сидеть».', 'Слова романа о комнате.', NOVEL('II')) },
  { id: 'sharmanka', fiction: BOOK, name: 'Нанятая шарманка', shape: 'rasp-sharmanka', space: 'raspivochnaya', at: [192.75, 0, -31.35], turn: 60, feel: 'wood', lenses: ['art', 'society'],
    caption: once('Шарманку нанимают на вечер. Под неё детский голос поёт «Хуторок».', 'В романе шарманка слышна у входа, когда приходит компания пьяных; здесь её уже внесли. Вид инструмента — наш.', NOVEL('II')),
    detail: once('Певице семь лет. Слушают её те же, кто смеётся над чужим рассказом.', '«…детский, надтреснутый семилетний голосок»; кто поёт — девочка или мальчик, роман не говорит.', NOVEL('II')),
    action: { verb: 'Повернуть ручку', done: 'Ручка повёрнута', states: 2 } },
  { id: 'patent', name: 'Патент в рамке', shape: 'rasp-patent', space: 'raspivochnaya', at: [187.95, 1.42, Z0 + 0.02], turn: 180, feel: 'paper', lenses: ['history', 'society'],
    caption: yes('С 1863 года казна не сдаёт водку на откуп, а берёт с неё акциз. Торговать может всякий, кто взял патент.', at('goryushkina', 'с. 8', 'S'), at('stepanov2022', 'с. 1102', 'S')),
    detail: yes('За первый год в великорусских губерниях открылось 25 753 питейных заведения. В 1864 году одно приходилось на 254 жителя. Об этом спорил в своих изданиях Михаил Катков — тот самый, кто печатает этот роман.', at('goryushkina', 'с. 8'), at('stepanov2022', 'с. 1101—1103')) },
];

export const RASP_PEOPLE: Figure[] = [
  { id: 'rasp-chinovnik', space: 'raspivochnaya', fiction: BOOK, dress: 'frockcoat-19c', pose: 'sit', at: [OFFICIAL[0] + 0.08, OFFICIAL[1] - 0.62], turn: 172, palette: [0x1e1c1a, 0x3a362e, 0xb8ae94], height: 1.73,
    note: once('Мармеладов, отставной чиновник. Сейчас он заговорит с вами.', HERO + 'По роману ему за пятьдесят, он плотный, с проседью и большой лысиной, лицо отёкшее, давно не бритое. ' + 'В романе он один сидит за своей посудинкой, а потом рассказывает свою жизнь незнакомцу за липким столиком.', NOVEL('I—II')),
    does: [{ act: 'drink', holds: 'glass', for: 14, note: once('Изредка отпивает.', 'Так в романе.', NOVEL('I')) },
      { act: 'talk', for: 18, goal: 'Рассказать кому-нибудь всю жизнь: дома его ждут пятый день.', mind: '«Понимаете ли вы, милостивый государь, что значит, когда уже некуда больше идти?»', says: '«Бедность не порок, это истина».', note: once('Говорит сам с собой и ищет глазами собеседника.', 'Слова — из его рассказа.', NOVEL('II')) }] },
  { id: 'rasp-owner', space: 'raspivochnaya', fiction: BOOK, dress: 'peasant-19c', pose: 'stand', at: [186.45, -35.75], turn: 215, palette: [0x24262c, 0x1e1c1c, 0x8a2a22], height: 1.78, wears: { coat: 'poddyovka', color: 0x24262c, hat: 'bare', feet: 'boots' },
    note: once('Хозяин: поддёвка, засаленный чёрный жилет, лицо «как будто смазано маслом».', HERO + 'Красных отворотов на сапогах фигура не передаёт.', NOVEL('II')),
    does: [{ act: 'look-out', for: 16, goal: 'Спустился послушать «забавника».', says: '«Да чего тебя жалеть-то?»', note: once('Стоит у ступенек, зевает и слушает.', 'Так в романе.', NOVEL('II')) }] },
  { id: 'rasp-boy', space: 'raspivochnaya', fiction: BOOK, dress: 'worker-19c', pose: 'stand', at: [190.1, -36.25], turn: 180, palette: [0x5a4a3c, 0x4a4440, 0xb8ae98], height: 1.46, wears: { hat: 'bare' },
    note: once('Мальчишка лет четырнадцати за стойкой.', HERO, NOVEL('II')),
    does: [{ act: 'make', holds: 'none', for: 16, goal: 'Стоять до ночи: заведение запирают поздно.', note: ours('Перетирает стаканчики.', 'В романе он просто стоит за стойкой; дело — наше.', NOVEL('II')) }, { act: 'listen', for: 9, note: ours('Слушает и ухмыляется.', 'В романе мальчишки за стойкой хихикают над рассказом.', NOVEL('II')) }] },
  { id: 'rasp-boy-2', space: 'raspivochnaya', fiction: BOOK, dress: 'peasant-19c', pose: 'stand', at: [188.9, -33.9], turn: 75, palette: [0xa8967a, 0x4a4038, 0x7a3a2a], height: 1.36, wears: { hat: 'bare' },
    note: once('Второй мальчик, младше: подаёт, если что спросят.', HERO, NOVEL('II')), does: [{ act: 'wait', holds: 'tray', goal: 'Убрать со стола, где сидели пятеро.', note: once('Ждёт, что спросят.', 'Так в романе; поднос — наш.', NOVEL('II')) }] },
  { id: 'rasp-meshchanin', space: 'raspivochnaya', fiction: BOOK, dress: 'worker-19c', pose: 'sit', at: [TOWN[0] + 0.1, TOWN[1] - 0.62], turn: 180, palette: [0x3a3630, 0x3a332c, 0xb8ae98], height: 1.7, wears: { hat: 'cap' },
    note: once('Мещанин за пивом: хмелен, но немного.', HERO, NOVEL('I')), does: [{ act: 'listen', with: 'rasp-sibirka', for: 15, note: once('Косится на приятеля молча и даже враждебно.', 'Так в романе.', NOVEL('I')) }, { act: 'drink', holds: 'glass', for: 10, note: once('Пьёт.', 'Так в романе.', NOVEL('I')) }] },
  { id: 'rasp-sibirka', space: 'raspivochnaya', fiction: BOOK, dress: 'peasant-19c', pose: 'sit', at: [TOWN[0] - 0.75, -29.85], turn: 0, palette: [0x4a4c54, 0x3a3630, 0x6a4a3a], height: 1.79, wears: { coat: 'poddyovka', color: 0x4a4c54, hat: 'cap', feet: 'boots' },
    note: once('Его товарищ в сибирке, большой, с седой бородой, задремал на лавке.', HERO + 'Седину бороды фигура передаёт не точно.', NOVEL('I')), does: [{ act: 'doze', for: 22, note: once('Дремлет, а вдруг подхватывается и поёт обрывок куплета.', 'Так в романе.', NOVEL('I')) }, { act: 'sing', for: 6, note: once('Поёт, не просыпаясь до конца.', 'Так в романе.', NOVEL('I')) }] },
  { id: 'rasp-sharmanshchik', space: 'raspivochnaya', fiction: BOOK, dress: 'worker-19c', pose: 'stand', at: [193.05, -31.75], turn: 60, palette: [0x4a4a3c, 0x3a3630, 0xb0a68e], height: 1.69, wears: { coat: 'overcoat', color: 0x4a4438, hat: 'cap' },
    note: once('Шарманщик, нанятый на вечер.', HERO + 'Роман называет шарманку, но не человека при ней.', NOVEL('II')), does: [{ act: 'play', holds: 'none', goal: 'Обойдёт за вечер ещё три-четыре двора.', note: ours('Крутит ручку.', 'Шарманка — в романе; его путь — наше допущение.', NOVEL('II')) }] },
  { id: 'rasp-devochka', space: 'raspivochnaya', fiction: BOOK, dress: 'dress-1917', pose: 'stand', at: [192.05, -31.0], turn: 70, palette: [0x6a5a4c, 0xa89a80, 0x7a4a3a], height: 1.16, wears: { hat: 'kerchief' },
    note: once('Ребёнок лет семи поёт под шарманку.', HERO + 'Роман говорит о голосе; что это девочка, — наше.', NOVEL('II')), does: [{ act: 'sing', goal: 'Споёт — и пойдёт по столам за копейками.', note: once('Поёт «Хуторок».', 'Песня названа в романе; кто собирает деньги, — наше.', NOVEL('II')) }] },
];
export const RASP_NOTE = 'Распивочная построена отдельно от улицы, на уровне земли (движок не копает подвалов): комната 9,6 × 7,6 м, потолок 2,5 м, стойка, пять столов, шкалики и бочонки — наши. По роману: вход с тротуара вниз, ступеньки к хозяину, стойка с огурцами, сухарями и рыбой, тёмный угол с липким столиком. Место входа, слова вывески («Распивочно и на вынос» — обычная формула торговли, Горюшкина, с. 8) и её вид — наши.';
