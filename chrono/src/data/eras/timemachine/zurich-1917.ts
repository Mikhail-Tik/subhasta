/* Цюрих, Шпигельгассе, 14: 2 (15) марта 1917 года, после обеда. В комнату Ульяновых в квартире сапожника Каммерера входит
   польский социал-демократ Бронский: «Вы ничего не знаете?! В России революция!» Ленин и Крупская идут к озеру, где под навесом
   вывешивают газеты, и перечитывают телеграммы. Рамка — Историко-культурный стандарт: «Великая российская революция 1917—1922 гг.»;
   факты, без оценок; даты в двух стилях (в Швейцарии — новый стиль, в России — старый).

   Источники, прочитанные 23 декабря 2026 года по снимкам страниц archive.org (отметка V — слова прочитаны на странице):
   Н. К. Крупская, «Воспоминания о Ленине» (Воспоминания о В. И. Ленине в 10 т. Т. 2. М.: Политиздат, 1989), с. 207—222, 226 —
   фрау Прелог, комната у Каммереров («старый мрачный дом», «двор вонючий»), «интернациональная» квартира у газовой плиты, библиотека
   по часам, колбасная фабрика под окном, шоколад по 15 сантимов, Бронский и газеты у озера, бессонные планы, сборы за два часа;
   В. И. Ленин, Сочинения, 2-е изд., т. 20 (М.: Партиздат, 1932) — письма А. М. Коллонтай 16 и 17 марта (с. 5—7), «Набросок тезисов
   17 марта» (с. 9), «Письма из далека» (с. 13, 30), примечания и хроника редакции (с. 636, 717—718, отметка S); К. Фарнер,
   «Ленинские места в Швейцарии» (пер. с нем. Р. Л. Крестьянинова. М.: Изд-во иностранной литературы, 1958) — Шпигельгассе, 14,
   хозяин Каммерер, дата 15 марта, поезд 15:10 (отметка S) и факсимиле двух бумаг Ленина 1916 года (отметка V); путеводитель
   К. Бедекера по Швейцарии (25-е изд., 1913) — город, трамвай, пароходики, библиотека, Альпы с набережной.

   Чего нет ни в одном прочитанном источнике — мер комнаты, мебели, вида двора и фабрики, облика переулка в 1917 году, места навеса на
   берегу, — то поставлено как реконструкция и так названо (fabric.reconstructed, gaps). Части сцены — комната с кухней, переулок и
   набережная — стоят в одной системе координат, но расстояния между ними сжаты: на деле от Шпигельгассе до озера около 600 м. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

type Op = { c: number; w: number; y0: number; y1: number };
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const cyl = (x: number, y: number, z: number, d: number, h: number, material: FabricPart['material'], tint?: number): FabricPart =>
  ({ kind: 'cylinder', at: [x, y, z], size: [d, h, d], material, ...(tint !== undefined ? { tint } : {}) });

/** a wall along x at z (from x0 to x1), `th` thick, from y0 to y1, with openings cut in it */
function wallX(z: number, x0: number, x1: number, th: number, ops: Op[], material: FabricPart['material'], tint: number | undefined, y0: number, y1: number): FabricPart[] {
  const out: FabricPart[] = [];
  let cur = x0;
  const piece = (a: number, b: number, ya: number, yb: number) => { if (b - a > 0.01 && yb - ya > 0.01) out.push(box((a + b) / 2, ya, z, b - a, yb - ya, th, material, tint)); };
  for (const o of [...ops].sort((p, q) => p.c - q.c)) {
    const a = o.c - o.w / 2, b = o.c + o.w / 2;
    piece(cur, a, y0, y1); piece(a, b, y0, Math.max(y0, o.y0)); piece(a, b, Math.min(y1, o.y1), y1);
    cur = b;
  }
  piece(cur, x1, y0, y1);
  return out;
}
/** a wall along z at x (from z0 to z1) */
function wallZ(x: number, z0: number, z1: number, th: number, ops: Op[], material: FabricPart['material'], tint: number | undefined, y0: number, y1: number): FabricPart[] {
  const out: FabricPart[] = [];
  let cur = z0;
  const piece = (a: number, b: number, ya: number, yb: number) => { if (b - a > 0.01 && yb - ya > 0.01) out.push(box(x, ya, (a + b) / 2, th, yb - ya, b - a, material, tint)); };
  for (const o of [...ops].sort((p, q) => p.c - q.c)) {
    const a = o.c - o.w / 2, b = o.c + o.w / 2;
    piece(cur, a, y0, y1); piece(a, b, y0, Math.max(y0, o.y0)); piece(a, b, Math.min(y1, o.y1), y1);
    cur = b;
  }
  piece(cur, z1, y0, y1);
  return out;
}
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
/** a plain wooden chair, its back away from where the sitter faces */
const chair = (p: [number, number], turn: number, tint = 0x6a4a30): FabricPart[] => {
  const a = (turn * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a), bx = sn * 0.18, bz = c * 0.18;
  const leg = (u: number, v: number) => box(p[0] + u * c + v * sn, 0, p[1] - u * sn + v * c, 0.04, 0.42, 0.04, 'board', tint, undefined, turn);
  return [
    box(p[0], 0.42, p[1], 0.4, 0.04, 0.4, 'board', tint, undefined, turn),
    leg(-0.17, -0.17), leg(0.17, -0.17), leg(-0.17, 0.17), leg(0.17, 0.17),
    box(p[0] + bx, 0.46, p[1] + bz, 0.4, 0.46, 0.03, 'board', tint, undefined, turn),
  ];
};
/** a table on four legs, its top at `h` */
const table = (x: number, z: number, w: number, d: number, h: number, tint: number, cloth?: number): FabricPart[] => [
  box(x, h - 0.04, z, w, 0.04, d, 'board', tint),
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => box(x + sx! * (w / 2 - 0.05), 0, z + sz! * (d / 2 - 0.05), 0.05, h - 0.04, 0.05, 'board', tint)),
  ...(cloth !== undefined ? [box(x, h, z, w + 0.04, 0.005, d + 0.04, 'cloth', cloth)] : []),
];

/* ———— the flat on the second floor of No. 14 («Spiegelgasse 14 II» — Lenin's own address on two papers of 1916, Farner, p. 73—74),
   built apart from the lane, at x ≈ 200: the Ulyanovs' room and, through a door, the shared kitchen with its gas stove. Both look
   north into the yard (Krupskaya, p. 218: the room «выходила во двор»); the floor of the flat is the scene's zero, the yard lies two
   storeys lower. Measures are ours. ———— */
const H = 2.55;                                     // the ceiling of an old house: ours
const RX0 = 197.8, RX1 = 202.2, Z0 = -1.9, Z1 = 1.9; // the room's inner faces
const KX0 = 202.55, KX1 = 206.6;                    // the kitchen's
const T = 0.42;                                     // the outer walls
const G2 = -6.4;                                    // the yard, two storeys down
const WIN = (c: number, w = 1.0): Op => ({ c, w, y0: 0.85, y1: 2.08 });
const DOOR = (c: number, w = 0.82): Op => ({ c, w, y0: 0, y1: 2.02 });
const PAPER = 0xd8ccae, PAPER_K = 0xe2dccb, OAK = 0x5a3e28, PINE = 0x8a6a46;
const TOP = 0.745;                                  // the table's top in the room
const TBL = { x: 200.0, z: -1.3, w: 1.25, d: 0.72 };
const STOVE: [number, number] = [201.72, -1.42];     // the tiled stove in the room's corner
const WASH: [number, number] = [199.22, 1.64];       // the washstand between the bed and the shelf
const GAS = { x: 205.95, z: -1.5 };                  // the gas stove in the kitchen (p. 208)
const KTBL = { x: 204.3, z: 0.75, w: 1.2, d: 0.75 };

/** a window seen from both sides: the glass, the frame and its cross bar, the sill inside */
const windowNorth = (c: number, w = 1.0): FabricPart[] => [
  box(c, 0.85, Z0 - T / 2, w, 1.23, 0.02, 'glass', undefined, 0.45),
  box(c, 0.85 + 0.6, Z0 - T / 2 + 0.02, w, 0.05, 0.04, 'board', 0xe8e2d2),
  box(c, 0.85, Z0 - T / 2 + 0.02, 0.05, 1.23, 0.04, 'board', 0xe8e2d2),
  box(c, 0.8, Z0 - 0.12, w + 0.12, 0.05, 0.26, 'board', 0xe0d8c4),
];

const flat: FabricPart[] = [
  /* floors of worn boards, the ceilings, the papered walls of the room and the plain distemper of the kitchen */
  box((RX0 + RX1) / 2, -0.05, 0, RX1 - RX0, 0.05, Z1 - Z0, 'board', 0x7a5c3e),
  box((KX0 + KX1) / 2, -0.05, 0, KX1 - KX0, 0.05, Z1 - Z0, 'tile', 0x9a7a62),
  box((RX0 + KX1) / 2, H, 0, KX1 - RX0 + 2 * T, 0.06, Z1 - Z0 + 2 * T, 'plaster', 0xe6e0d0),
  /* the north wall to the yard, with the room's window and the kitchen's */
  ...wallX(Z0 - T / 2, RX0 - T, KX1 + T, T, [WIN(200.0), WIN(204.5, 0.9)], 'plaster', 0xcfc6b2, 0, H),
  ...windowNorth(200.0), ...windowNorth(204.5, 0.9),
  /* the south wall (to the stair and the next flats), the west and east walls, the partition with its door */
  ...wallX(Z1 + T / 2, RX0 - T, KX1 + T, T, [DOOR(205.7)], 'plaster', 0xcfc6b2, 0, H),
  ...wallZ(RX0 - T / 2, Z0 - T, Z1 + T, T, [], 'plaster', 0xcfc6b2, 0, H),
  ...wallZ(KX1 + T / 2, Z0 - T, Z1 + T, T, [], 'plaster', 0xcfc6b2, 0, H),
  ...wallZ((RX1 + KX0) / 2, Z0, Z1, KX0 - RX1, [DOOR(0.75)], 'plaster', 0xcfc6b2, 0, H),
  /* the room's paper and the kitchen's wash, a skirting */
  ...wallX(Z0 + 0.01, RX0, RX1, 0.02, [WIN(200.0)], 'plaster', PAPER, 0, H - 0.02),
  ...wallX(Z1 - 0.01, RX0, RX1, 0.02, [], 'plaster', PAPER, 0, H - 0.02),
  ...wallZ(RX0 + 0.01, Z0, Z1, 0.02, [], 'plaster', PAPER, 0, H - 0.02),
  ...wallZ(RX1 - 0.01, Z0, Z1, 0.02, [DOOR(0.75)], 'plaster', PAPER, 0, H - 0.02),
  /* a painted band at the height of a dado, darker below it */
  ...[[Z0 + 0.025, 'x'], [Z1 - 0.025, 'x']].map(([zz]) => box((RX0 + RX1) / 2, 0.11, zz as number, RX1 - RX0, 0.7, 0.012, 'plaster', 0xa89a7c)),
  box(RX0 + 0.025, 0.11, 0, 0.012, 0.7, Z1 - Z0, 'plaster', 0xa89a7c),
  ...wallX(Z0 + 0.01, KX0, KX1, 0.02, [WIN(204.5, 0.9)], 'plaster', PAPER_K, 0, H - 0.02),
  ...wallX(Z1 - 0.01, KX0, KX1, 0.02, [DOOR(205.7)], 'plaster', PAPER_K, 0, H - 0.02),
  box((RX0 + RX1) / 2, 0, Z0 + 0.03, RX1 - RX0, 0.11, 0.02, 'board', 0x4a3424),
  box((RX0 + RX1) / 2, 0, Z1 - 0.03, RX1 - RX0, 0.11, 0.02, 'board', 0x4a3424),
  /* the doors themselves, standing open */
  box(RX1 + 0.05, 0, 0.75 + 0.41 + 0.38, 0.04, 2.0, 0.76, 'board', OAK, undefined, 0),
  box(205.7 + 0.41 + 0.36, 0, Z1 - 0.05, 0.74, 2.0, 0.04, 'board', OAK),

  /* ——— the room: the table under the window with its two chairs, the iron bed by the west wall, a shelf of books, the tiled stove in
     the corner, a washstand by the door ——— */
  ...table(TBL.x, TBL.z, TBL.w, TBL.d, TOP, PINE, 0x6a5444),
  ...chair([199.55, -0.72], facing([199.55, -0.72], [199.55, -1.3])),
  ...chair([200.6, -0.7], facing([200.6, -0.7], [200.6, -1.3])),
  box(198.35, 0, 0.75, 0.92, 0.42, 1.95, 'iron', 0x2c2c2e),
  box(198.35, 0.42, 0.75, 0.9, 0.12, 1.92, 'cloth', 0x7a7468),
  box(198.35, 0.54, 1.5, 0.6, 0.1, 0.32, 'cloth', 0xece8de),
  box(198.35, 0.42, 1.72, 0.92, 0.55, 0.04, 'iron', 0x2c2c2e),
  box(198.35, 0.42, -0.22, 0.92, 0.35, 0.04, 'iron', 0x2c2c2e),
  /* the shelf on the south wall: boards and backs of books */
  box(200.15, 0, Z1 - 0.17, 1.05, 1.55, 0.3, 'board', OAK),
  ...[0.32, 0.72, 1.12].map((y) => box(200.15, y, Z1 - 0.19, 0.95, 0.32, 0.24, 'books')),
  /* the stove of glazed tiles, round, in the north-east corner */
  cyl(STOVE[0], 0, STOVE[1], 0.66, 1.95, 'tile', 0x4f6a5a),
  cyl(STOVE[0], 1.95, STOVE[1], 0.74, 0.1, 'tile', 0x45604f),
  /* the washstand: a small table, a basin and a jug */
  box(WASH[0], 0, WASH[1], 0.55, 0.78, 0.42, 'board', PINE),
  cyl(WASH[0], 0.78, WASH[1], 0.4, 0.09, 'plaster', 0xf2efe8),
  cyl(WASH[0] + 0.15, 0.78, WASH[1] + 0.1, 0.13, 0.26, 'plaster', 0xeae6dc),

  /* ——— the kitchen: the gas stove with its burners and a pot, a dresser, a table, the cobbler's low bench ——— */
  box(GAS.x, 0, GAS.z, 0.9, 0.82, 0.6, 'iron', 0x2a2a2c),
  ...[[-0.22, -0.12], [0.22, -0.12], [-0.22, 0.14], [0.22, 0.14]].map(([dx, dz]) => cyl(GAS.x + dx!, 0.82, GAS.z + dz!, 0.17, 0.02, 'iron', 0x18181a)),
  cyl(GAS.x - 0.22, 0.84, GAS.z - 0.12, 0.26, 0.2, 'copper'),
  box(GAS.x + 0.1, 1.2, Z0 + 0.05, 0.4, 0.5, 0.04, 'iron', 0x444446),
  box(203.1, 0, Z0 + 0.25, 1.0, 0.9, 0.45, 'board', 0x7a6a52),
  box(203.1, 0.9, Z0 + 0.2, 1.0, 0.9, 0.3, 'board', 0x7a6a52),
  ...[0.28, 0.56].map((y) => box(203.1, 0.9 + y, Z0 + 0.2, 0.92, 0.02, 0.28, 'board', 0x6a5a44)),
  ...table(KTBL.x, KTBL.z, KTBL.w, KTBL.d, 0.76, 0xa08864),
  ...chair([203.55, 0.75], facing([203.55, 0.75], [KTBL.x, KTBL.z])),
  box(205.95, 0, 1.15, 0.55, 0.32, 0.4, 'board', 0x5a4632),
  box(206.3, 0, 0.6, 0.3, 0.55, 0.3, 'board', 0x5a4632),

  /* ——— the house's back to the yard: its two lower storeys, the storey above and its roof; the yard's walls; the sausage factory
     across the yard (Krupskaya, p. 218) with its chimney ——— */
  box(202.2, G2, -0.3, 11.8, -G2 - 0.06, 4.3, 'plaster', 0xbdb39c),
  box(202.2, G2, Z0 - T - 0.02, 11.8, 0.6, 0.02, 'stone', 0x8a8478),
  ...[198.9, 202.3, 205.6].flatMap((x) => [0.9 + G2, 3.9 + G2].map((y) => box(x, y, Z0 - T - 0.02, 0.85, 1.25, 0.03, 'glass', undefined, 0.08))),
  box(202.2, H + 0.06, -0.3, 11.8, 2.6, 4.3, 'plaster', 0xbdb39c),
  ...[198.9, 202.3, 205.6].map((x) => box(x, H + 0.8, Z0 - T - 0.02, 0.8, 1.15, 0.03, 'glass', undefined, 0.08)),
  { kind: 'gable', at: [202.2, H + 2.66, -0.3], size: [12.4, 3.6, 4.9], turn: 90, material: 'roof', tint: 0x7a4a36 },
  box(201.0, G2 - 0.06, -6.4, 15, 0.06, 8.6, 'cobble', 0x6a665e),
  box(193.6, G2, -6.4, 0.6, 12.5, 8.6, 'plaster', 0xa8a08c),
  box(208.6, G2, -6.4, 0.6, 11.5, 8.6, 'plaster', 0xb2a890),
  { kind: 'box', at: [201.0, G2, -13.2], size: [16, 10.5, 5], material: 'brick', tint: 0x8c5a46,
    dress: { style: 'plain', floors: 3, bays: 5, roof: 'gable', roofMaterial: 'roof' } },
  cyl(206.2, G2 + 10.5, -12.2, 0.9, 6.5, 'brick', 0x7a4a3a),
  box(199.5, G2, -10.6, 1.6, 2.2, 0.06, 'board', 0x3a3028),
];

/* ———— Spiegelgasse at the origin: «кривая мрачная уличка», which links the Grossmünster and the Limmat with the Neumarkt (Farner,
   p. 68), «в узком переулочке» (Krupskaya, p. 208). x east, z south; the lane runs east—west and bends a little. ———— */
const LANE_W = 4.2;
const lane = (x: number) => (x < 0 ? 0 : x * 0.045);  // the lane's middle: straight to the west, drifting south to the east
type House = [number, number, number, number, number];   // x0, x1, floors, setback, tint
const NORTH: House[] = [[-48, -40, 4, 0.3, 0xd9cfb8], [-40, -33, 5, 0, 0xc8b89a], [-33, -26, 4, 0.5, 0xe4dccb], [-26, -19, 4, 0.1, 0xcdbfa2],
  [-19, -11, 5, 0.4, 0xd6c6a6], [-11, -3.2, 4, 0, 0xc9bda6], [-3.2, 3.6, 4, 1.1, 0xd8d0bc], [3.6, 10, 4, 0.6, 0xc2b294],
  [10, 17, 5, 0.1, 0xdccfb2], [17, 25, 4, 0.4, 0xd0c4ac], [25, 33, 4, 0, 0xc6b698], [33, 42, 5, 0.3, 0xdad2be]];
const SOUTH: House[] = [[-48, -41, 5, 0.2, 0xcdbfa2], [-41, -34, 4, 0.5, 0xdcd2bc], [-34, -27, 4, 0, 0xc4b69a], [-27, -19, 5, 0.3, 0xd8ccb0],
  [-19, -12, 4, 0.1, 0xe0d6c0], [9, 16, 4, 0.4, 0xc0b092], [16, 24, 5, 0.1, 0xd6cab0], [24, 32, 4, 0.5, 0xcabca0], [32, 42, 4, 0.2, 0xded4c0]];
/* opposite No. 14 the lane widens into a little square with a fountain (ours: the plan of the quarter in 1917 is not read); its far
   side, three storeys */
const SQ = { x0: -12, x1: 9, z1: 15 };
const SQUARE_SIDE: House[] = [[-12, -5, 3, 0, 0xd2c6aa], [-5, 2, 3, 0.4, 0xdbd0ba], [2, 9, 3, 0.2, 0xc8ba9c]];
const FLOOR_H = 3.15;
const house = ([x0, x1, floors, back, tint]: House, side: 1 | -1): FabricPart => {
  const mid = (x0 + x1) / 2, face = lane(mid) + side * (LANE_W / 2 + back), depth = 11;
  return { kind: 'box', at: [mid, 0, face + side * depth / 2], size: [x1 - x0 - 0.05, floors * FLOOR_H, depth], material: 'plaster', tint,
    dress: { style: 'plain', floors, bays: Math.max(2, Math.round((x1 - x0) / 2.6)), roof: 'gable', roofMaterial: 'tile', plinth: 0.35 } };
};
const street: FabricPart[] = [
  box(-3, -0.08, 0, 100, 0.08, 40, 'cobble', 0x7a746a),
  ...NORTH.map((h) => house(h, -1)),
  ...SOUTH.map((h) => house(h, 1)),
  ...SQUARE_SIDE.map(([x0, x1, floors, back, tint]): FabricPart => ({ kind: 'box', at: [(x0 + x1) / 2, 0, SQ.z1 + back + 5], size: [x1 - x0 - 0.05, floors * FLOOR_H, 10],
    material: 'plaster', tint, dress: { style: 'plain', floors, bays: Math.max(2, Math.round((x1 - x0) / 2.6)), roof: 'gable', roofMaterial: 'tile', plinth: 0.35 } })),
  /* the fountain's basin and its column (Zurich's old town is full of them: ours, not read for this square) */
  cyl(-2.5, 0, 8.5, 2.6, 0.7, 'stone', 0x9a9486),
  cyl(-2.5, 0.7, 8.5, 2.3, 0.02, 'water'),
  cyl(-2.5, 0, 8.5, 0.45, 2.2, 'stone', 0x8a8478),
  cyl(-2.5, 2.2, 8.5, 0.7, 0.3, 'stone', 0x8a8478),
  /* the door of No. 14 and its step */
  box(0.6, 0, -(LANE_W / 2 + 1.1) + 0.02, 1.0, 2.1, 0.06, 'board', 0x4a3424),
  box(0.6, 0, -(LANE_W / 2 + 1.1) + 0.35, 1.3, 0.14, 0.6, 'stone', 0x8a8478),
  /* a gutter of stone down the lane's middle */
  box(-3, 0, 0, 90, 0.012, 0.35, 'stone', 0x6a665e),
];

/* ———— the lake front at z ≈ 300: a quay of the 1880s, its promenade with limes, a light roof on posts where the papers are put up
   «тотчас по выходе» (Krupskaya, p. 221), the lake beyond. Where on the shore the roof stood she does not say: ours ———— */
const QZ = 300;                                       // the quay's edge over the water
const NB = { x: -2, z: 292.5, w: 8.4 };               // the newspaper board under its roof, its face to the north
const quay: FabricPart[] = [
  box(0, -0.08, 292.8, 400, 0.08, 13.6, 'gravel', 0x9c9482),
  box(0, -0.06, 272.5, 400, 0.06, 27, 'cobble', 0x6e6a62),
  box(0, 0, 285.9, 400, 0.14, 0.3, 'stone', 0x8a8478),
  box(0, -2.2, QZ - 0.35, 400, 2.2, 0.7, 'stone', 0x9a9486),
  box(0, 0, QZ - 0.2, 400, 0.12, 0.4, 'stone', 0xa8a294),
  /* the row of houses behind the quay road: five storeys of the 1880s—1900s */
  ...[[-150, -96, 5, 0xd8ccb0], [-96, -52, 5, 0xe0d6c0], [-52, -12, 6, 0xcdbfa2], [-12, 34, 5, 0xd6cab0], [34, 80, 5, 0xc8ba9c], [80, 150, 6, 0xdcd2bc]]
    .map(([x0, x1, f, tint]): FabricPart => ({ kind: 'box', at: [(x0! + x1!) / 2, 0, 250], size: [x1! - x0! - 1, f! * 3.8, 18], material: 'plaster', tint: tint!,
      dress: { style: 'tenement', floors: f!, bays: Math.round((x1! - x0!) / 3.4), roof: 'hip', roofMaterial: 'roof', plinth: 0.6 } })),
  /* the shelter: four posts, a roof of boards, the board with the papers (white sheets) */
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => box(NB.x + sx! * (NB.w / 2 + 0.2), 0, NB.z + 0.6 + sz! * 0.9, 0.14, 2.75, 0.14, 'timber', 0x4a3a2a)),
  box(NB.x, 2.75, NB.z + 0.6, NB.w + 1.0, 0.12, 2.6, 'board', 0x5a4632),
  { kind: 'gable', at: [NB.x, 2.87, NB.z + 0.6], size: [2.9, 0.55, NB.w + 1.2], turn: 90, material: 'roof', tint: 0x6a6a66 },
  box(NB.x, 0.7, NB.z + 1.3, NB.w, 1.55, 0.08, 'board', 0x6a5440),
  ...[-3.4, -2.1, -0.8, 0.5, 1.8, 3.1].flatMap((dx, i) => [
    box(NB.x + dx, 1.05 + (i % 2) * 0.05, NB.z + 1.25, 0.9, 1.05, 0.01, 'paper', 0xf1ede2),
  ]),
  box(NB.x, 2.3, NB.z + 1.25, NB.w, 0.2, 0.02, 'board', 0x2a2420),
  /* a landing stage for the little steamers («Dampfschwalben», every quarter of an hour in 1913 — Baedeker, p. 47; whether they ran
     in the war's March, it does not say) */
  box(46, -0.7, QZ + 6, 3.0, 0.7, 12, 'timber', 0x5a4a38),
];

const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
/* the still readers at the board: two or three rows, facing it (south), a gap where the living figures stand */
const READERS: [number, number, number, number][] = Array.from({ length: 16 }, (_, i): [number, number, number, number] => {
  const x = NB.x - 4.2 + (i % 8) * 1.1 + (hash1(i + 0.7) - 0.5) * 0.4, z = NB.z + 0.55 - Math.floor(i / 8) * 0.85 - hash1(i * 3.1) * 0.25;
  return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, 180 + Math.round((hash1(i + 9.1) - 0.5) * 40), 0];
}).filter(([x, z]) => !(Math.abs(x - (NB.x - 1.4)) < 0.6 && z > NB.z) && !(Math.abs(x - (NB.x + 2.0)) < 0.6 && z > NB.z));

const clutter: Scatter[] = [
  { kind: 'stander', at: READERS,
    note: once('Люди у навеса читают свежие телеграммы.', 'Крупская: на берегу «под навесом вывешивались все газеты тотчас по выходе»; «Перечитали телеграммы несколько раз» (Воспоминания, 1989, с. 221). Кто ещё стоял у навеса и сколько их было, она не пишет: толпа, её число и одежда — наши.',
      at('krup1989', 'с. 221')) },
  { kind: 'lantern', at: [[-30, 287.6, 0, 0], [-10, 287.6, 0, 0], [12, 287.6, 0, 0], [32, 287.6, 0, 0], [-20, 298.6, 0, 0], [22, 298.6, 0, 0]],
    note: ours('Фонари на набережной.', 'Набережные Бюркли «с приятными променадами» — Бедекер (1913, с. 49); число, места и вид фонарей — наши.', at('baedeker1913', 'p. 49')) },
  { kind: 'bench', at: [[-34, 297.4, 180, 0], [-16, 297.4, 180, 0], [16, 297.4, 180, 0], [30, 297.4, 180, 0]],
    note: ours('Скамьи лицом к озеру.', 'Облик променада наш; Бедекер хвалит вид на озеро и Альпы с набережных (1913, с. 48—49).', at('baedeker1913', 'p. 48—49')) },
  { kind: 'boat', at: [[-22, 304, 80, -1.1], [-12, 306.5, 100, -1.1], [8, 305, 85, -1.1], [52, 303, 20, -1.1]],
    note: yes('Лодки у набережной: «гребные лодки — от 60 сантимов до 1 франка 60 сантимов в час».', at('baedeker1913', 'p. 47')) },
  { kind: 'lantern', at: [[-36, -2.35, 0, 1.6], [-14, 2.45, 0, 1.6], [2.6, -2.35, 0, 1.6], [21, 2.6, 0, 1.6]],
    note: ours('Фонари на стенах переулка.', 'Освещения Шпигельгассе в 1917 году мы не нашли: настенные фонари — наше допущение.') },
  { kind: 'barrel', at: [[-21.5, -2.5, 20, 0], [-20.9, -2.7, 0, 0], [12.4, 2.9, 0, 0]],
    note: ours('Бочки у дверей лавок.', 'Мелочь улицы старого города, наше допущение.') },
  { kind: 'crate', at: [[7.6, 2.8, 10, 0], [196.2, -8.4, 0, G2], [197.0, -8.9, 20, G2]],
    note: ours('Ящики у дверей и во дворе фабрики.', 'Колбасная фабрика выходила во двор (Крупская, Воспоминания, 1989, с. 218); как выглядел двор, она не пишет — ящики наши.', at('krup1989', 'с. 218')) },
  { kind: 'cart', at: [[-28, 1.2, 75, 0]], scale: 0.7,
    note: ours('Ручная тележка в переулке.', 'Повозка в узком переулке — наше допущение.') },
];

const QUAY_DRESS = 'Пальто, костюмы и платья — общий облик городской одежды 1910-х годов, не сверенный по фотографиям Цюриха 1917 года. ';
const NAMELESS = 'Лицо своё, ни с кого не списано. ';

export const zurich1917: RoomScene = {
  schemaVersion: '2.18',
  id: 'zurich-1917',
  place: 'Цюрих',
  title: 'Цюрих, Шпигельгассе: весть о революции',
  year: 1917,
  date: '1917-03-15',
  hour: 12.85,
  lat: 47.3722,
  lng: 8.5442,
  north: 0,
  calendar: 'gregorian',
  dateLine: '2 (15) марта 1917 года, после обеда',
  person: { name: 'В. И. Ленин', life: 'в эмиграции, в Цюрихе — с февраля 1916 года' },
  lede: yes('Цюрих, 15 марта 1917 года. Ленин уже собрался в библиотеку, когда вошёл Бронский: «Вы ничего не знаете?! В России революция!»',
    at('krup1989', 'с. 220'), at('farner1958', 'с. 94', 'S')),
  spaces: [
    { id: 'room', name: 'Комната Ульяновых', kind: 'interior', bounds: [RX0 + 0.3, RX1 - 0.3, Z0 + 0.3, Z1 - 0.3], ceiling: H - 0.05,
      blocks: [[TBL.x - TBL.w / 2 - 0.05, TBL.x + TBL.w / 2 + 0.05, Z0, TBL.z + TBL.d / 2 + 0.05], [RX0, 198.85, -0.3, Z1],
        [199.6, 200.7, Z1 - 0.35, Z1], [STOVE[0] - 0.4, RX1, Z0, STOVE[1] + 0.4], [198.9, 199.55, WASH[1] - 0.25, Z1]],
      eye: [201.3, 1.7, 1.38], aim: [199.7, 1.32, -0.75], fov: 68,
      doors: [{ to: 'kitchen', at: [RX1 - 0.3, 0.75], label: 'На кухню' }] },
    { id: 'kitchen', name: 'Кухня Каммереров', kind: 'interior', bounds: [KX0 + 0.3, KX1 - 0.3, Z0 + 0.3, Z1 - 0.3], ceiling: H - 0.05,
      blocks: [[GAS.x - 0.5, KX1, Z0, GAS.z + 0.35], [202.55, 203.65, Z0, Z0 + 0.5], [KTBL.x - KTBL.w / 2 - 0.05, KTBL.x + KTBL.w / 2 + 0.05, KTBL.z - KTBL.d / 2 - 0.05, KTBL.z + KTBL.d / 2 + 0.05]],
      eye: [203.0, 1.7, 1.5], aim: [205.6, 1.2, -1.2], fov: 66,
      doors: [{ to: 'room', at: [KX0 + 0.3, 0.75], label: 'В комнату Ульяновых' }, { to: 'lane', at: [205.7, Z1 - 0.3], label: 'Вниз, на Шпигельгассе' }] },
    { id: 'lane', name: 'Шпигельгассе', kind: 'street', bounds: [-44, 40, -LANE_W / 2 + 0.3, SQ.z1 - 0.4], ceiling: 30,
      blocks: [...SOUTH.map(([x0, x1, , back]): [number, number, number, number] => [x0, x1, lane((x0 + x1) / 2) + LANE_W / 2 + back - 0.1, SQ.z1 + 1]),
        [-3.9, -1.1, 7.1, 9.9]],
      eye: [-9.5, 1.7, 1.2], aim: [2.0, 2.6, -1.2], fov: 62,
      doors: [{ to: 'kitchen', at: [0.6, -LANE_W / 2 - 0.3], label: 'В дом № 14, наверх' }, { to: 'quay', at: [-43, 0], label: 'К озеру' }] },
    { id: 'quay', name: 'Набережная озера', kind: 'street', bounds: [-60, 60, 268, QZ - 0.6], ceiling: 40,
      blocks: [[NB.x - NB.w / 2 - 0.4, NB.x + NB.w / 2 + 0.4, NB.z + 1.15, NB.z + 1.55], [42, 50, QZ - 0.6, QZ + 12]],
      eye: [-1.2, 1.7, 285.0], aim: [-2.0, 1.3, 293.2], fov: 62,
      doors: [{ to: 'lane', at: [-30, 268.5], label: 'В старый город, на Шпигельгассе' }] },
  ],
  fabric: {
    parts: [...flat, ...street, ...quay],
    features: [{ kind: 'skyline', id: 'zurich', items: [
      /* the Grossmünster's two towers over the roofs of the old town, south of the lane (Farner, p. 68; Baedeker, p. 49—50) */
      { type: 'gothic', bearing: 192, distance: 250, tower: 62, nave: [55, 22, 26], northTower: 62 },
      { type: 'blocks', bearing: [225, 320], distance: [60, 260], count: 26, height: [11, 18], seed: 31 },
      { type: 'blocks', bearing: [40, 140], distance: [60, 240], count: 22, height: [11, 17], seed: 47 },
      { type: 'hills', bearing: [235, 275], distance: 4300, height: [380, 470], seed: 5 },
    ] }],
    measure: ours('Комната — «не очень целесообразная»: старый мрачный дом «стройки чуть ли не XVI века», окно во двор, на двор выходит колбасная фабрика.',
      'Крупская, Воспоминания (1989), с. 208, 218; адрес «Spiegelgasse 14 II» — на двух бумагах Ленина 1916 года (факсимиле у К. Фарнера, 1958, с. 73—74). Обмеров комнаты, кухни и двора нет: размеры, мебель и расстановка — наши.',
      at('krup1989', 'с. 208, 218'), at('farner1958doc', 'с. 73—74')),
    reconstructed: [
      'Комната 4,4 × 3,8 м с потолком 2,55 м и кухня рядом с ней — наше допущение: Крупская пишет только, что квартира была на четыре семьи и что комната «выходила во двор» (с. 208, 218); второй этаж — по адресу «14 II» на бумагах Ленина (Фарнер, с. 73—74).',
      'Мебель — стол под окном, два стула, железная кровать, полка с книгами, кафельная печь, умывальник — наша, по облику бедной меблированной комнаты 1910-х годов; описи вещей в прочитанных источниках нет.',
      'Газовая плита на кухне — по Крупской («около газовой плиты собрался целый женский интернационал», с. 208); её вид, буфет, стол и скамья сапожника — наши.',
      'Двор, его стены и колбасная фабрика за ним с трубой — схема: Крупская называет только фабрику и «невыносимую вонь» (с. 218); вида фабрики никто не описал.',
      'Шпигельгассе — «кривая мрачная уличка» (Фарнер, с. 68), «узкий переулочек» (Крупская, с. 208); ширина, изгиб, высоты и цвет домов — наши. Фарнер пишет, что к 1958 году одну сторону улицы снесли (с. 68, примеч.); на его снимке дома — с ставнями и эркером (с. 69).',
      'Набережная с липами, навес на столбах, доска с газетами и ряд домов за дорогой — наши: Крупская пишет только «на берегу под навесом» (с. 221). Расстояние от переулка до озера в сцене сжато (на деле около 600 м).',
      'Башни Гросмюнстера над крышами — по Бедекеру (романский собор XI—XIII вв., верхние ярусы башен готические, шлемы 1799 года, с. 49—50); высота 62 м, направление и расстояние — наши, по карте не сверены. Движок рисует башни шпилями, а не шлемами.',
      'Холмы на западе — Ютлиберг, «самая северная точка» цепи Альбис (Бедекер, с. 48); высота и направление наши.',
    ],
  },
  items: [
    {
      id: 'extrablatt', name: 'Экстренный выпуск', shape: 'newspaper', space: 'quay', at: [NB.x - 1.4, 1.27, NB.z + 0.97], turn: 4, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Телеграммы из Петрограда вышли экстренным выпуском. Ленин и Крупская перечитали их здесь, у озера, несколько раз.',
        at('krup1989', 'с. 220—221')),
      detail: once('Какая газета дала первый выпуск, Крупская не пишет. Партийную газету Цюриха, «Volksrecht» («Право народа»), редактировал Нобс, друг Ленина.',
        'Крупская: телеграммы «в вышедших экстренным выпуском», газеты под навесом на берегу (с. 220—221); «Volksrecht» и Нобс — с. 210—211. Название и вид листа в руках у читателя под навесом — наши.',
        at('krup1989', 'с. 210—211, 220—221')),
      action: { verb: 'Развернуть выпуск', done: '«В России действительно была революция»', states: 2 },
    },
    {
      id: 'volksrecht', name: '«Volksrecht»', shape: 'newspaper', space: 'quay', at: [-16, 0.476, 297.4], turn: 170, feel: 'paper', lenses: ['society', 'art'],
      caption: yes('«Volksrecht» — газета цюрихских социал-демократов. Её редактор Нобс вспоминал, как Ленин садился на собраниях в первых рядах.',
        at('krup1989', 'с. 210—211'), at('farner1958', 'с. 92', 'S')),
      detail: yes('«Ленин был одним из самых внимательных слушателей». Весной 1917 года «Volksrecht» напечатала краткий пересказ его доклада о задачах партии в русской революции.',
        at('farner1958', 'с. 92', 'S'), at('farner1958doc', 'с. 107')),
    },
    {
      id: 'tetradi', name: 'Тетради с выписками', shape: 'mal-notebook', space: 'room', at: [TBL.x - 0.35, TOP, TBL.z + 0.08], turn: -10, feel: 'paper', lenses: ['history', 'science'],
      caption: yes('Для книги об империализме Ленин сделал «очень много выписок» — о колониях, Европе, Америке. Крупская переводила ему с английского.',
        at('krup1989', 'с. 211')),
      detail: yes('Выписав абзац Энгельса, он пишет «крупнейшими буквами»: «((абстрактное на первый план, конкретное затушевать!!)) Nota Bene! прелесть! главное взято! NB».',
        at('krup1989', 'с. 218')),
      action: { verb: 'Сложить тетради', done: 'Пора в библиотеку', states: 2 },
    },
    {
      id: 'knigi', name: 'Книги из библиотеки', shape: 'books', space: 'room', at: [TBL.x + 0.38, TOP, TBL.z - 0.04], turn: 12, feel: 'paper', lenses: ['art', 'history'],
      caption: yes('Ленин уходил в библиотеку ровно к девяти, сидел до двенадцати, после обеда возвращался туда до шести.',
        at('krup1989', 'с. 218')),
      detail: yes('От Шпигельгассе — несколько минут до Центральной библиотеки, библиотеки Музейного общества и читального зала социально-политической литературы.',
        at('farner1958', 'с. 77', 'S')),
    },
    {
      id: 'trebovanie', name: 'Требование в библиотеку', shape: 'smolny-card', space: 'room', at: [TBL.x + 0.05, TOP, TBL.z + 0.2], turn: 6, feel: 'paper', lenses: ['society', 'art'],
      caption: yes('«Ich Ulianow Wladimir. Wohnung: Spiegelgasse 14 II» — 2 декабря 1916 года он взял на четыре недели «Jugend-Internationale», № 1—5.',
        at('farner1958doc', 'с. 74')),
      detail: yes('Бланк читального зала социально-политической литературы — нынешнего Социального архива. Журнал молодёжного Интернационала Ленин читал, потому что сам выступал перед молодёжью.',
        at('farner1958doc', 'с. 74'), at('farner1958', 'с. 77, 92', 'S')),
    },
    {
      id: 'proshenie', name: 'Прошение в полицию', shape: 'tol-letter', space: 'room', at: [200.15, 1.47, Z1 - 0.2], turn: 180, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('28 декабря 1916 года Ленин просит полицию Цюриха продлить ему вид на жительство — до 31 декабря 1917 года.',
        at('farner1958doc', 'с. 73')),
      detail: yes('Залог — сто франков — внесён в городскую кассу. Подпись: «Hochachtungsvoll Wladimir Ulianow», адрес — «Spiegelgasse 14 II». Наверху — штамп полиции.',
        at('farner1958doc', 'с. 73')),
      action: { verb: 'Развернуть прошение', done: '«…bis zum 31 Dez 1917»', states: 2 },
    },
    {
      id: 'pismo', name: 'Письмо в Стокгольм', shape: 'petr-letter', space: 'room', at: [TBL.x + 0.12, TOP, TBL.z - 0.18], turn: -4, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Назавтра пришли вторые телеграммы, и Ленин пишет Коллонтай в Стокгольм: «Ни за что снова по типу второго Интернационала!»',
        at('krup1989', 'с. 221'), at('lenin1932', 'с. 5—6')),
      detail: yes('«Неделя кровавых битв рабочих и Милюков + Гучков + Керенский у власти!!» — письмо от 16 марта. Главное теперь, пишет он, печать и организация рабочих.',
        at('lenin1932', 'с. 5 (л. 16 копии)')),
      action: { verb: 'Раскрыть письмо', done: '«Сейчас получили вторые… телеграммы»', states: 2 },
    },
    {
      id: 'chasy', name: 'Карманные часы', shape: 'pokl-watch', space: 'room', at: [TBL.x - 0.5, TOP, TBL.z - 0.2], turn: 25, feel: 'metal', lenses: ['science', 'society'],
      caption: once('Домой Ленин приходил «ровно в 12 часов 10 минут»: с двенадцати до часу библиотека закрыта. Сейчас около часу — пора назад.',
        'Распорядок — Крупская, Воспоминания (1989), с. 218. Часы на столе — наши: были ли у Ленина карманные часы в Цюрихе, она не пишет.',
        at('krup1989', 'с. 218')),
      detail: ours('Швейцария жила по среднеевропейскому времени, на час впереди Гринвича; Петроград — ещё на час с лишним впереди.',
        'Справочная деталь редакции: пояса времени 1917 года по прочитанным источникам не сверены.'),
      action: { verb: 'Открыть крышку', done: 'Без десяти час', states: 2 },
    },
    {
      id: 'posuda', name: 'Вымытая посуда', shape: 'bowl', space: 'room', at: [WASH[0], 0.87, WASH[1]], turn: 0, feel: 'clay', lenses: ['society', 'science'],
      caption: yes('Крупская только что убрала посуду. Готовить дёшево и сытно её научила хозяйка, фрау Каммерер.',
        at('krup1989', 'с. 208—209, 220')),
      detail: yes('Швейцария просила граждан два дня в неделю не есть мяса. «Какой же рабочий человек станет есть мясо в „постные“ дни, разве буржуй какой?» — удивилась хозяйка.',
        at('krup1989', 'с. 209')),
    },
    {
      id: 'moneta', name: 'Десять сантимов', shape: 'coin', space: 'kitchen', at: [KTBL.x + 0.25, 0.765, KTBL.z - 0.1], turn: 0, feel: 'metal', lenses: ['society', 'science'],
      caption: yes('Трамвай по Цюриху стоил 10—20 сантимов, канатная дорога на Цюрихберг — 10. По четвергам Ульяновы уходили с книгами на Цюрихберг.',
        at('baedeker1913', 'p. 46—47'), at('krup1989', 'с. 218')),
      detail: yes('Жили «потихоньку»: Ленин искал литературный заработок, Крупская стала секретарём бюро эмигрантских касс — «заработок полумифический».',
        at('krup1989', 'с. 210, 219')),
    },
    {
      id: 'bilet', name: 'Билет — через три недели', shape: 'smolny-ticket', space: 'room', at: [198.35, 0.55, 0.35], turn: 30, feel: 'paper', lenses: ['history', 'society'],
      caption: once('В апреле придёт письмо из Берна: «Поедем с первым поездом». До поезда — два часа: вернуть книги, расплатиться, сжечь письма.',
        'Крупская, Воспоминания (1989), с. 226; билет на кровати — наш: какой он был, никто не описал.',
        at('krup1989', 'с. 226')),
      detail: yes('Платтен брался дать всем билеты «по ценам нормального тарифа». Поезд с эмигрантами ушёл из Цюриха «ровно в десять минут четвертого».',
        at('lenin1932', 'с. 605'), at('farner1958', 'с. 103', 'S')),
      action: { verb: 'Перевернуть билет', done: 'Цюрих — Шафгаузен — Германия', states: 2 },
    },
  ],
  quest: {
    title: 'Как в Цюрих пришла революция',
    steps: [
      { prompt: 'Ильич собирается в библиотеку. Сложите его тетради с выписками на столе у окна.', need: { item: 'tetradi', state: 1 },
        reveal: yes('«Однажды, когда Ильич уже собрался после обеда уходить в библиотеку, а я кончила убирать посуду, пришел Бронский…»', at('krup1989', 'с. 220')) },
      { prompt: 'Бронский ушёл. Идите к озеру и разверните экстренный выпуск под навесом.', need: { item: 'extrablatt', state: 1 },
        reveal: yes('«Перечитали телеграммы несколько раз. В России действительно была революция. Усиленно заработала мысль Ильича».', at('krup1989', 'с. 221')) },
      { prompt: 'Наутро пришли новые телеграммы. Раскройте письмо в Стокгольм.', need: { item: 'pismo', state: 1 },
        reveal: yes('«Сейчас получили вторые правительственные телеграммы о революции 1 (14) III в Питере», — пишет Ленин 16 марта.', at('lenin1932', 'с. 5 (л. 16 копии)')) },
    ],
    finale: yes('«Сон пропал у Ильича с того момента, когда пришли вести о революции… Можно перелететь на аэроплане». Легальных путей в Россию не было.',
      at('krup1989', 'с. 221')),
  },
  eggs: [
    { id: 'koshka', item: 'posuda', title: 'Квартира на четыре семьи',
      reveal: yes('В двух комнатах — хозяева, в одной — жена немецкого солдата-булочника с детьми, в другой — итальянец, в третьей — австрийские актёры «с изумительной рыжей кошкой».',
        at('krup1989', 'с. 208')) },
    { id: 'shokolad', item: 'moneta', title: 'Шоколад по 15 сантимов',
      reveal: yes('По четвергам, когда библиотека закрывалась, Ленин покупал «две голубые плитки шоколада с калеными орехами по 15 сантимов», и они уходили с книгами на Цюрихберг.',
        at('krup1989', 'с. 218—219')) },
    { id: 'shved', item: 'bilet', title: 'Паспорт немого шведа',
      reveal: yes('Ночами думали достать паспорт шведа. Может, немого? «Заснешь, увидишь во сне меньшевиков и станешь ругаться… Вот и пропадет вся конспирация», — смеялась Крупская.',
        at('krup1989', 'с. 221—222')) },
  ],
  horizon: {
    then: yes('Цюрих в 1913 году — самый большой город Швейцарии, 201 420 жителей, по обоим берегам быстрой зелёной Лиммат. Главное его ремесло — шёлк.',
      at('baedeker1913', 'p. 48')),
    today: {
      ...yes('Дом № 14 стоит; на нём доска: здесь жил Ленин с 21 февраля 1916 по 2 апреля 1917 года. Одну сторону переулка снесли, чтобы его расширить.',
        at('farner1958', 'с. 68, примеч.; с. 71', 'S')),
      asof: '1958',
    },
    vector: {
      forecast: yes('В январе 1917 года Ленин сказал цюрихской молодёжи: «Мы, старики, может быть, не доживем до решающих битв этой грядущей революции».',
        at('krup1989', 'с. 220')),
      outcome: yes('Через месяц, в апреле, Ленин и его товарищи уедут через Германию, а 3 (16) апреля поздно вечером будут на Финляндском вокзале в Петрограде.',
        at('lenin1932', 'с. 718', 'S'), at('farner1958', 'с. 103', 'S')),
    },
  },
  sametime: [
    { id: 'petrograd', date: '1917-03-14', place: 'Петроград',
      line: yes('1 (14) марта в Петрограде по соглашению с Советом рабочих и солдатских депутатов складывается Временное правительство князя Львова.', at('lenin1932', 'с. 636 (примеч. редакции)', 'S')) },
    { id: 'stockholm', date: '1917-03-16', place: 'Стокгольм',
      line: yes('Коллонтай в Стокгольме просит директив; Ленин отвечает: «Вширь! Новые слои поднять!»', at('krup1989', 'с. 221')) },
    { id: 'skudno', date: '1917-03-17', place: 'Цюрих',
      line: yes('«Сведения, имеющиеся в данный момент, 17 марта 1917, в Цюрихе из России так скудны…» — Ленин не знает даже, отрёкся ли царь.', at('lenin1932', 'с. 9')) },
    { id: 'chauxdefonds', date: '1917-03-18', place: 'Шо-де-Фон',
      line: yes('В день памяти Парижской коммуны Ленин читает реферат в Шо-де-Фоне, рабочем городе часовщиков: как не повторить ошибок Коммуны.', at('krup1989', 'с. 222'), at('farner1958', 'с. 101', 'S')) },
    { id: 'bern', date: '1917-03-19', place: 'Швейцария',
      line: yes('Совещание эмигрантских групп: Мартов предлагает добиться пропуска через Германию в обмен на интернированных немцев.', at('krup1989', 'с. 222'), at('lenin1932', 'с. 717', 'S')) },
    { id: 'izdaleka', date: '1917-03-20', place: 'Цюрих',
      line: yes('Ленин пишет первое из «Писем из далека»: «Первая революция, порожденная всемирной империалистской войной, разразилась».', at('lenin1932', 'с. 13, 30')) },
    { id: 'dada', date: '1917', place: 'Цюрих',
      line: yes('В военном Цюрихе тех лет печатают манифесты и памфлеты, выступает кабаре «Дада» — «чтобы низвергнуть мир европейского обывателя».', at('farner1958', 'с. 68', 'S')) },
  ],
  sound: [
    { id: 'clock', space: 'room', gain: 0.14, note: ours('Тиканье часов в комнате.', 'Распорядок «ровно в 12 часов 10 минут» (Крупская, Воспоминания, 1989, с. 218); звук синтезирован.', at('krup1989', 'с. 218')) },
    { id: 'steps', space: 'lane', gain: 0.22, note: ours('Шаги по булыжнику переулка.', 'Мощение Шпигельгассе в 1917 году не описано; звук синтезирован.') },
    { id: 'bells', space: 'lane', gain: 0.12, note: ours('Далёкий колокол Гросмюнстера.', 'Собор в двух шагах: переулок связывает Гросмюнстер с Новым рынком (Фарнер, 1958, с. 68). Звонил ли он в этот час, неизвестно; звук синтезирован.', at('farner1958', 'с. 68', 'S')) },
    { id: 'crowd', space: 'quay', gain: 0.2, note: once('Говор у навеса с газетами.', 'Крупская: газеты под навесом, телеграммы перечитывали несколько раз (с. 221); что говорили вокруг, она не пишет; звук синтезирован.', at('krup1989', 'с. 221')) },
    { id: 'water', space: 'quay', gain: 0.24, note: ours('Плеск озера о стенку набережной.', 'Набережная — по Бедекеру (1913, с. 49); звук синтезирован.', at('baedeker1913', 'p. 49')) },
  ],
  people: [
    /* the room */
    { id: 'lenin', space: 'room', dress: 'suit-1917', pose: 'stand', at: [200.95, -0.5], turn: facing([200.95, -0.5], [201.45, 0.4]), palette: [0x2c2a28, 0x262422, 0xe2ded4], height: 1.65,
      note: yes('Ленин уже собрался после обеда в библиотеку — и слышит новость от Бронского. Облик — по снимкам (см. «Облик +»); костюм упрощён.',
        at('krup1989', 'с. 220')) },
    { id: 'krupskaya', space: 'room', dress: 'dress-1917', pose: 'stand', at: [199.35, 1.0], turn: facing([199.35, 1.0], [201.45, 0.4]), palette: [0x3a3a42, 0x2e2e34, 0xdcd6c8], height: 1.66, wears: { hat: 'bare' },
      note: yes('Н. К. Крупская только что убрала посуду: «я кончила убирать посуду». ' + NAMELESS + 'Тёмное платье — облик 1910-х годов, не сверенный по снимку.',
        at('krup1989', 'с. 220')) },
    { id: 'bronsky', space: 'room', dress: 'suit-1917', pose: 'talk', at: [201.45, 0.4], turn: facing([201.45, 0.4], [200.95, -0.5]), palette: [0x4a4038, 0x3a3430, 0xe6e2d8], height: 1.74,
      note: yes('М. Г. Бронский, польский социал-демократ, с 1907 года в Швейцарии: «Вы ничего не знаете?! В России революция!» ' + NAMELESS,
        at('krup1989', 'с. 211, 220'), at('lenin1932', 'с. 682 (указатель имён)', 'S')) },
    /* the kitchen */
    { id: 'frau-kammerer', space: 'kitchen', dress: 'dress-1917', pose: 'work', at: [205.65, -0.9], turn: facing([205.65, -0.9], [GAS.x, GAS.z]), palette: [0x5a4a3a, 0x4a3c30, 0xe8e2d2], height: 1.62,
      note: yes('Луиза Каммерер, хозяйка. Это она у газовой плиты воскликнула: «Солдатам нужно обратить оружие против своих правительств!» ' + NAMELESS,
        at('krup1989', 'с. 208 и указатель имён')) },
    { id: 'kammerer', space: 'kitchen', dress: 'worker-1917', pose: 'work', at: [205.95, 0.6], turn: facing([205.95, 0.6], [205.95, 1.15]), palette: [0x3a342c, 0x2e2a26, 0xd8d0c0], height: 1.7,
      note: once('Титус Каммерер, сапожник, хозяин квартиры. ' + NAMELESS,
        'Сапожник Каммерер и его рабочая семья — Крупская (с. 208 и указатель имён); то, что он чинит обувь дома, на кухне, — наше допущение.',
        at('krup1989', 'с. 208'), at('farner1958', 'с. 68', 'S')) },
    { id: 'baker-wife', space: 'kitchen', dress: 'dress-1917', pose: 'stand', holds: 'infant', at: [203.25, -0.55], turn: facing([203.25, -0.55], [205.6, -0.9]), palette: [0x6a5444, 0x584638, 0xe4ddd0], height: 1.64,
      note: once('Жена немецкого солдата-булочника с ребёнком. ' + NAMELESS,
        'Крупская: в одной из комнат — «жена немецкого солдата-булочника с детьми» (с. 208); была ли она на кухне в эту минуту, не записано.',
        at('krup1989', 'с. 208')) },
    { id: 'italian', space: 'kitchen', dress: 'suit-1917', pose: 'talk', at: [204.95, 1.4], turn: facing([204.95, 1.4], [203.25, -0.55]), palette: [0x5a5048, 0x403a34, 0xd6cfc0], height: 1.69,
      note: once('Жилец-итальянец. ' + NAMELESS,
        'Крупская: «в другой — какой-то итальянец» (с. 208); его облик и занятие неизвестны.',
        at('krup1989', 'с. 208')) },
    /* the lane */
    { id: 'frau-prelog', space: 'lane', dress: 'dress-1917', pose: 'walk', holds: 'basket', at: [-30, 0.9], path: [[-30, 0.9], [-4, 0.7], [14, 1.4]], palette: [0x4a3a3e, 0x3a2e30, 0xe0d8c8], height: 1.6,
      note: once('Фрау Прелог, бывшая повариха из Вены: у неё Ульяновы первое время столовались. ' + NAMELESS,
        'Крупская: «встречаясь на улице с фрау Прелог, Ильич всегда ее дружески приветствовал. А встречались мы с ней хронически» (с. 207—208). Шла ли она по переулку в эту минуту — наше допущение.',
        at('krup1989', 'с. 207—208')) },
    { id: 'actor', space: 'lane', dress: 'suit-1917', pose: 'talk', at: [3.4, -1.25], turn: facing([3.4, -1.25], [4.4, -0.6]), palette: [0x6a5e50, 0x3e3832, 0xece6da], height: 1.78,
      note: once('Австрийский актёр, сосед по квартире. ' + NAMELESS,
        'Крупская: «в третьей — австрийские актеры» (с. 208); у дверей дома мы ставим их сами.',
        at('krup1989', 'с. 208')) },
    { id: 'actress', space: 'lane', dress: 'dress-1917', pose: 'talk', at: [4.4, -0.6], turn: facing([4.4, -0.6], [3.4, -1.25]), palette: [0x7a3e3a, 0x5a2e2c, 0xeae2d6], height: 1.63,
      note: once('Австрийская актриса, соседка. ' + NAMELESS,
        'Крупская: «австрийские актеры с изумительной рыжей кошкой» (с. 208); место и минута — наши.',
        at('krup1989', 'с. 208')) },
    { id: 'newsboy', space: 'lane', dress: 'worker-1917', pose: 'walk', holds: 'bundle', at: [36, 1.6], path: [[36, 1.6], [12, 0.9], [-20, 0.3], [-40, 0.2]], palette: [0x4a4a46, 0x3a3a36, 0xd8d2c4], height: 1.52,
      note: ours('Мальчишка с пачкой экстренного выпуска.', 'Экстренный выпуск с телеграммами — Крупская (с. 220); кто и как его разносил, она не пишет: разносчик — наш.', at('krup1989', 'с. 220')) },
    { id: 'swiss-soldier', space: 'lane', dress: 'greatcoat-1917', pose: 'walk', at: [-40, -0.6], path: [[-40, -0.6], [-12, -0.9], [20, 0.4], [38, 1.2]], palette: [0x5a6068, 0x4a5058, 0x2a2622], height: 1.76,
      note: once('Швейцарский солдат-ополченец в отпуску.', 'Крупская: «в Швейцарии не постоянное войско, а милиция» (с. 214). Шинель — общий облик 1917 года; швейцарская форма не сверена.', at('krup1989', 'с. 214')) },
    { id: 'porter', space: 'lane', dress: 'worker-1917', pose: 'carry', holds: 'sack', at: [22, 1.0], path: [[22, 1.0], [-6, 0.4], [-36, -0.2]], palette: [0x5a5044, 0x463e34, 0xc8c0ae], height: 1.73,
      note: ours('Рабочий несёт мешок через старый город.', 'Цюрих — «один из самых деловых промышленных городов страны» (Бедекер, 1913, с. 48); фигура наша.', at('baedeker1913', 'p. 48')) },
    /* the quay */
    { id: 'reader-coat', space: 'quay', dress: 'suit-1917', pose: 'read', at: [NB.x - 1.4, NB.z + 0.65], turn: 180, palette: [0x3a3c40, 0x2c2e32, 0xe8e4da], height: 1.76,
      note: once(QUAY_DRESS + NAMELESS + 'Читает телеграммы из России.', 'Газеты под навесом на берегу — Крупская (с. 221); кто стоял у навеса, неизвестно.', at('krup1989', 'с. 221')) },
    { id: 'reader-student', space: 'quay', dress: 'suit-1917', pose: 'read', at: [NB.x + 2.0, NB.z + 0.6], turn: 186, palette: [0x2a3a4a, 0x22303c, 0xeeeae0], height: 1.81,
      note: once(QUAY_DRESS + NAMELESS + 'Студент из эмигрантов.', 'В Цюрихе «было много иностранной революционно настроенной молодежи» (Крупская, с. 207); у навеса он — по нашему допущению.', at('krup1989', 'с. 207, 221')) },
    { id: 'reader-woman', space: 'quay', dress: 'dress-1917', pose: 'read', at: [NB.x + 3.4, NB.z + 0.2], turn: 196, palette: [0x5e4a5a, 0x4a3a48, 0xe6dfd2], height: 1.62,
      note: once(QUAY_DRESS + NAMELESS + 'Читает газету через плечо соседа.', 'Газеты под навесом — Крупская (с. 221); фигура наша.', at('krup1989', 'с. 221')) },
    { id: 'worker-quay', space: 'quay', dress: 'worker-1917', pose: 'stand', at: [NB.x - 3.9, NB.z - 0.6], turn: 160, palette: [0x4e4840, 0x3a362f, 0xd2cab8], height: 1.7,
      note: once(QUAY_DRESS + NAMELESS + 'Рабочий из эмигрантской группы.', 'Большинство цюрихских товарищей «работало на заводах» (Крупская, с. 210); у навеса — наше допущение.', at('krup1989', 'с. 210')) },
    { id: 'soldier-quay', space: 'quay', dress: 'greatcoat-1917', pose: 'read', at: [NB.x + 0.4, NB.z - 0.35], turn: 176, palette: [0x58606a, 0x485058, 0x2a2622], height: 1.79,
      note: once('Швейцарский ополченец читает телеграммы. ' + NAMELESS, 'Милиция вместо постоянного войска — Крупская (с. 214); форма не сверена.', at('krup1989', 'с. 214')) },
    { id: 'lady-walk', space: 'quay', dress: 'dress-1917', pose: 'walk', at: [-48, 294], path: [[-48, 294], [-10, 295.5], [30, 294.5], [52, 293]], palette: [0x2e3440, 0x262a34, 0xe8e2d6], height: 1.67,
      note: ours(QUAY_DRESS + NAMELESS + 'Гуляет по набережной.', 'Набережные с «приятными променадами» — Бедекер (1913, с. 49).', at('baedeker1913', 'p. 49')) },
    { id: 'gentleman-walk', space: 'quay', dress: 'suit-1917', pose: 'walk', at: [50, 289], path: [[50, 289], [14, 288.6], [-24, 289.4], [-52, 290]], palette: [0x5a5a5e, 0x48484c, 0xe4e0d6], height: 1.74,
      note: ours(QUAY_DRESS + NAMELESS + 'Господин спешит вдоль набережной.', 'Облик городской улицы 1910-х годов, наше допущение.') },
    { id: 'nanny', space: 'quay', dress: 'dress-1917', pose: 'carry', holds: 'infant', at: [24, 297.2], path: [[24, 297.2], [-6, 297.6], [-40, 297.2]], palette: [0x6a6a5a, 0x5a5a4a, 0xf0ece2], height: 1.6,
      note: ours(QUAY_DRESS + NAMELESS + 'Женщина с ребёнком у воды.', 'Фигура набережной, наше допущение.') },
    { id: 'boatman', space: 'quay', dress: 'worker-1917', pose: 'work', at: [44.2, 297.6], turn: facing([44.2, 297.6], [46, 300]), palette: [0x3a4450, 0x2e3640, 0xd0c8b6], height: 1.75,
      note: once('Лодочник у пристани. ' + NAMELESS, 'Лодки внаём — Бедекер (1913, с. 47): лодочник «1 франк в час». Фигура наша.', at('baedeker1913', 'p. 47')) },
  ],
  view: 'city',
  clutter,
  water: [
    { id: 'lake', kind: 'sea', bounds: [-1500, 1500, QZ + 0.3, 2600], level: -1.1, shores: ['n'], tint: 0x4a6a6a,
      note: yes('Цюрихское озеро: «светлое, бледно-зелёное», берега в деревнях, садах и виноградниках.', at('baedeker1913', 'p. 48')) },
  ],
  groves: [
    { tree: 'lime', at: [[-42, 288.2], [-30, 288.2], [-18, 288.2], [-6, 288.2], [18, 288.2], [30, 288.2], [42, 288.2]],
      note: ours('Липы вдоль набережной, ещё без листьев.', 'Деревья набережной — наше допущение; «аллея лип» на Высоком променаде — Бедекер (1913, с. 50).', at('baedeker1913', 'p. 50')) },
  ],
  skyline: [
    { label: 'Гларниш', bearing: 140, distanceKm: 54, heightM: 2500, spread: 9, snow: true,
      note: once('Гларниш за озером, в снегу.', 'Бедекер перечисляет Альпы, видные из Цюриха: «слева гребень Гларниша», потом Тёди и Клариден (1913, с. 48). Пеленг, расстояние и высоту над озером посчитали мы по приблизительным координатам; снег в марте — допущение.', at('baedeker1913', 'p. 48')) },
    { label: 'Тёди', bearing: 156, distanceKm: 70, heightM: 3200, spread: 7, snow: true,
      note: once('Тёди — самая высокая вершина группы.', 'Бедекер: «Тёди (самая высокая в группе)» (1913, с. 48). Пеленг, расстояние и высота наши, приблизительные.', at('baedeker1913', 'p. 48')) },
  ],
  smoke: [[206.2, G2 + 17.2, -12.2]],
  sources: [
    { id: 'krup1989', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. К. Крупская',
      title: 'Воспоминания о Ленине // Воспоминания о Владимире Ильиче Ленине: В 10 т. Т. 2. М.: Политиздат, 1989', year: 1989,
      url: 'https://archive.org/details/B-001-032-141-ALL',
      note: 'Очевидец: жена Ленина, жила с ним на Шпигельгассе. Главы «Цюрих 1916 г.», «Последние месяцы в эмиграции», «Февральская революция. Отъезд в Россию». Страницы — по колонтитулу; с. 208, 218, 220, 221 сверены по снимкам листов 211, 221, 223, 224 (23.12.2026: в распознанном тексте «Вронский», на листе — «Бронский»); остальные — по распознанному тексту. Сноски «Ред.» — комментарий издания.' },
    { id: 'lenin1932', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'В. И. Ленин; Институт Ленина при ЦК ВКП(б) (примечания и хроника)',
      title: 'Сочинения. Изд. 2-е, испр. и доп. Т. 20: 1917. М.: Партиздат, 1932', year: 1932,
      url: 'https://archive.org/details/leninvisochinenijav30tomahizd2e11',
      note: 'Письма А. М. Коллонтай 16 и 17 марта 1917 г. (с. 5—7; л. 16 сверен по снимку), «Набросок тезисов 17 марта» (с. 9; л. 20 сверен по снимку), «Письма из далека» (с. 13, 30 — по записи исследовательской базы, data/research/v90/raw/H.json), условия Платтена (с. 605). Примечания, указатель имён и хроника жизни Ленина (с. 636, 682, 717—718) — от редакции, отметка S. Прочитано 23.12.2026.' },
    { id: 'farner1958', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'К. Фарнер (Konrad Farner)',
      title: 'Ленинские места в Швейцарии / пер. с нем. Р. Л. Крестьянинова. М.: Изд-во иностранной литературы, 1958', year: 1958,
      url: 'https://archive.org/details/leninskiye_mesta_v_shveytsarii',
      note: 'Книга швейцарского историка искусства к 40-летию Октября; пересказ по Крупской, Нобсу и рассказу самого Т. Каммерера, дата 15 марта, поезд 15:10. Отметка S. Страницы — по колонтитулу (с. 68—103), прочитаны 23.12.2026 по распознанному тексту.' },
    { id: 'farner1958doc', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'В. И. Ульянов (Ленин); полиция г. Цюриха; читальный зал социально-политической литературы',
      title: 'Заявление в полицейское управление Цюриха 28 декабря 1916 г.; требование в библиотеку 2 декабря 1916 г.; «Volksrecht», 1917 (факсимиле) // К. Фарнер. Ленинские места в Швейцарии. М., 1958. С. 73, 74, 107',
      year: 1958, url: 'https://archive.org/details/leninskiye_mesta_v_shveytsarii',
      note: 'Рукописные бумаги Ленина в факсимиле; текст разобран редакцией по снимкам листов 76 и 77 (23.12.2026): «Ich habe die Ehre zu ersuchen meine Aufenthaltsbewilligung verlängern (bis zum 31 Dez 1917) zu wollen… Barkaution, einhundert (100) Frs.»; «Ich Ulianow Wladimir, Wohnung: Spiegelgasse 14 II, habe am 2. XII 1916 für vier Wochen… Jugend-Internationale Nr 1—5». Перевод редакции. Снимок «Volksrecht» (с. 107) — только подпись под ним.' },
    { id: 'baedeker1913', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'K. Baedeker',
      title: 'Switzerland and the Adjacent Portions of Italy, Savoy and Tyrol. Handbook for Travellers. 25th ed. Leipzig: Karl Baedeker, 1913', year: 1913,
      url: 'https://archive.org/details/switzerlandadjac00baed',
      note: 'Путеводитель эпохи: Цюрих — трамвай и канатная дорога (p. 46—47), пароходики и лодки (p. 47), город, озеро, Альпы (p. 48), набережные, Гросмюнстер, библиотека в Вассеркирхе (p. 49—50). Прочитано 23.12.2026 по распознанному тексту; цитаты — в переводе редакции.' },
  ],
  weather: { cover: 0.4,
    note: ours('Мартовский день, Альпы за озером в снегу — по дате.', 'Погоды 15 марта 1917 года в Цюрихе прочитанные источники не записали.') },
  gaps: [
    'Ленин — по снимкам Bain News Service (Библиотека Конгресса): облик из полосы «Портреты» (см. «Облик +»). Лица Крупской, Бронского, Каммереров, фрау Прелог, соседей и людей на набережной свои, ни с кого не списаны: их записей в полосе «Портреты» пока нет.',
    'Дата: Крупская не называет дня; 15 марта — у К. Фарнера (1958, с. 94). Хроника редакции т. 20 Сочинений (1932, с. 717) пишет «середина (начало) марта». Письмо Коллонтай с «вторыми» телеграммами датировано 16 марта (т. 20, с. 5), а Крупская ставит его «на другой день» — значит, весть пришла 15-го; час «после обеда» — у неё же.',
    'Какая газета первой дала телеграммы и где на берегу стоял навес, в прочитанных источниках нет. Экстренный выпуск на доске — без названия и без текста.',
    'Мемориальная доска на доме (по Фарнеру, с. 71) называет срок «по 2 апреля 1917 года», хотя поезд ушёл позже: по примечанию к Крупской (с. 226), Каммереры в последние дни сняли квартиру в новом доме, и Ульяновы прожили там «лишь пару дней». День отъезда из Цюриха у Фарнера (с. 103) и в хронике т. 20 (с. 718) не совпадает; в сцене — «в апреле».',
    'Рассказ самого Т. Каммерера о прощании (Фарнер, с. 103) — свидетельство апреля 1917 года, а не 15 марта; в сцену он не вошёл, кроме имени хозяина.',
    'Комната, кухня, двор, фабрика, переулок и набережная построены по словам Крупской и Фарнера; меры, мебель и цвета — допущение. Плана дома № 14 мы не читали.',
    'Цены 1917 года на хлеб, мясо и комнату в Цюрихе не найдены: в сцене — только цены путеводителя 1913 года (трамвай, лодки) и шоколад по 15 сантимов у Крупской.',
    'Экстренный выпуск — в руках у читателя под навесом: фигура держит лист плашмя, как книгу; развернуть газету в руках она не умеет. Кто стоял у навеса, неизвестно (Крупская, с. 221).',
  ],
};
