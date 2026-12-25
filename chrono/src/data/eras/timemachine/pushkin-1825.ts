/* Михайловское, 7 (19) ноября 1825 года: день, которым помечен беловой автограф «Бориса Годунова».

   Почему Михайловское, а не Болдино. Для Михайловского есть точный день с документом: «Закончено 7 ноября 1825 г. (дата белового
   автографа)» (ПСС, т. 7, с. 377), письмо Вяземскому «около 7 ноября» с «Трагедия моя кончена» (ПСС, т. 13, № 223, с. 239) и
   свидетель комнаты — И. И. Пущин, январь 1825 года («Записки о Пушкине», с. 92—96). Для Болдина 1830 года исследовательская база
   держит только адрес музея; сайт заповедника «Болдино» отсюда недоступен.

   Источники прочитаны на ФЭБ (ИМЛИ РАН) 16 декабря 2026 года: Пушкин, ПСС (АН СССР; т. 2, кн. 1 — 1947; т. 6 и т. 13 — 1937; т. 7 —
   1948 по титулу ФЭБ); «Летопись жизни и творчества А. С. Пушкина, 1799—1826» М. А. Цявловского (2-е изд., 1991); «Пушкин в
   воспоминаниях современников» (1998, т. 1: Пущин); Черейский, «Пушкин и его окружение» (1989); «Временник Пушкинской комиссии»
   (Голубев, 1941; В. Г., 1937; Бозырев, 1967). Запись музея-заповедника — по исследовательской базе (data/research/astra_phase4).

   Чего документ не даёт, то названо реконструкцией: мера дома, его стороны света, место реки и озёр на нашей карте, погода дня. */

import type { FabricPart, RoomScene, SkylineItem, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the house, 1:1 (reconstruction of the measure; the plan of the rooms after Пущин) ————
   x along the house (schematic east), z across it: −z the river side (Сороть under the bank), +z the yard and the park. */
const W = 20, D = 11, T = 0.22, H = 3.4;                  // outer length, depth, wall, eaves — reconstruction
const X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
const SILL = 0.85, WIN = 1.5;                             // window sill and height — reconstruction
const CORR = 0.6;                                         // the corridor between the study and the nanny's room: z ∈ [−0.6, 0.6]
const XS = 3.6;                                           // the wall between the entrance (сени) and the study
const XW = 1.2;                                           // the wall that closes the west half (зала, inner rooms)

type Opening = [number, number, 'window' | 'door' | 'gap'];
/** A wall along x or z as pieces around its openings: [centre, width, kind] in metres along the wall. A 'door' is a closed door
 *  leaf; a 'gap' an open doorway. */
function wall(axis: 'x' | 'z', fixed: number, from: number, to: number, openings: Opening[], thick = T, height = H): FabricPart[] {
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
    piece(cursor, a, 0, height, 'board');
    if (kind === 'window') {
      piece(a, b, 0, SILL, 'board');
      piece(a, b, SILL + WIN, height, 'board');
      piece(a, b, SILL, SILL + WIN, 'glass', 0.05, 1);
      piece(a - 0.08, b + 0.08, SILL - 0.06, SILL, 'timber', thick + 0.1);            // the sill
      piece(a - 0.1, b + 0.1, SILL + WIN, SILL + WIN + 0.12, 'timber', thick + 0.06);  // the head of the casing
    } else {
      piece(a, b, 2.1, height, 'board');
      if (kind === 'door') piece(a, b, 0, 2.1, 'timber', 0.06);
    }
    cursor = b;
  }
  piece(cursor, to, 0, height, 'board');
  return parts;
}

/* the furniture of the study (Пущин, с. 92: «кровать его с пологом, письменный стол, шкаф с книгами»); their form is ours */
const desk = { x: 6.7, z: 4.52, w: 1.5, d: 0.75, h: 0.76 };
const bed = { x: 9.05, z: 1.95, w: 1.0, d: 2.1 };
const shelf = { x: 7.55, z: 0.95, w: 1.3, d: 0.45, h: 2.1 };
const side = { x: 4.8, z: 1.58, w: 0.8, d: 0.7, h: 0.72 };
const kamin = { x: XS + 0.11 + 0.25, z: 3.0 };            // the fireplace on the study's west wall, its mouth to +x
const table2 = { x: 6.5, z: -3.8, w: 1.2, d: 0.7, h: 0.75 }; // the work table in the nanny's room
const stove = { x: 9.15, z: -4.65, w: 1.0, d: 0.95, h: 2.3 };

const legs = (x: number, z: number, w: number, d: number, h: number, inset = 0.06): FabricPart[] =>
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => ({ kind: 'box' as const, at: [x + sx! * (w / 2 - inset), 0, z + sz! * (d / 2 - inset)] as [number, number, number], size: [0.06, h, 0.06] as [number, number, number], material: 'oak' as const }));

/* the outbuildings restored 1964—1965 (флигель, людская; the амбар «в соответствии со строительной практикой пушкинского времени»:
   Бозырев, с. 76) and the bathhouse now called «домик няни»; places and sizes ours */
const OUT: { id: string; x: number; z: number; w: number; d: number; turn: number; roof: 'shingle' | 'thatch' }[] = [
  { id: 'fligel', x: 24, z: 8, w: 12, d: 7, turn: 0, roof: 'shingle' },      // флигель (дом приказчика)
  { id: 'lyudskaya', x: 26, z: 24, w: 9, d: 6.5, turn: 90, roof: 'shingle' }, // людская изба
  { id: 'ambar', x: -24, z: 14, w: 8, d: 5.5, turn: 0, roof: 'thatch' },     // амбар под соломой
  { id: 'banya', x: -20, z: 2, w: 6, d: 5, turn: 0, roof: 'shingle' },       // «домик няни»
];

const BANK = -52;                                          // the brow of the high bank over the Сороть
const DROP = 8;                                            // the bank's height above the meadow — reconstruction

const fabric: FabricPart[] = [
  /* the ground: the terrace of the estate, the slope of the bank (a prism lying along x), the meadow of the Сороть below */
  { kind: 'box', at: [0, -0.06, 50], size: [360, 0.05, 210], material: 'grass' },
  { kind: 'gable', at: [0, -DROP, BANK - 3], size: [44, DROP, 360], turn: 90, material: 'grass' },
  { kind: 'box', at: [0, -DROP - 0.06, -260], size: [720, 0.05, 420], material: 'grass' },
  /* the hills beyond the river stand in the far country (VIEW), where the relief has them */
  /* the island of the park pond (Голубев, с. 388) */
  { kind: 'mound', at: [58, -0.2, 72], size: [9, 1.4, 7], material: 'grass' },

  /* the house: a stone footing and a тёс roof (Голубев's reasoning about the house, с. 388), a board floor, walls of boards over logs */
  ...[[0, Z0 - 0.05, W + 0.3, 0.32], [0, Z1 + 0.05, W + 0.3, 0.32]].map(([x, z, w, d]) => ({ kind: 'box' as const, at: [x!, 0, z!] as [number, number, number], size: [w!, 0.42, d!] as [number, number, number], material: 'stone' as const })),
  ...[[X0 - 0.05, 0], [X1 + 0.05, 0]].map(([x, z]) => ({ kind: 'box' as const, at: [x!, 0, z!] as [number, number, number], size: [0.32, 0.42, D + 0.3] as [number, number, number], material: 'stone' as const })),
  { kind: 'box', at: [0, -0.02, 0], size: [W - 0.3, 0.02, D - 0.3], material: 'parquet', tint: 0x8a6a48 },
  /* outer walls. South (the yard): three windows of the west half, the door from the porch, the study's window «на двор». North
     (the river): the windows of the west half, the pantry, the nanny's two. */
  ...wall('x', Z1 - T / 2, X0, X1, [[-8, 1.0, 'window'], [-5, 1.0, 'window'], [-2, 1.0, 'window'], [2.4, 1.1, 'door'], [6.7, 1.0, 'window']]),
  ...wall('x', Z0 + T / 2, X0, X1, [[-8, 1.0, 'window'], [-5, 1.0, 'window'], [-2, 1.0, 'window'], [2.4, 0.8, 'window'], [5.4, 1.0, 'window'], [8.0, 1.0, 'window']]),
  ...wall('z', X0 + T / 2, Z0 + T, Z1 - T, [[-2.5, 1.0, 'window'], [2.5, 1.0, 'window']]),
  ...wall('z', X1 - T / 2, Z0 + T, Z1 - T, [[-3.0, 1.0, 'window'], [3.6, 1.0, 'window']]),
  /* inner walls: the corridor «прямо из коридора» to the study, «против его двери — дверь в комнату няни» (Пущин, с. 92) */
  ...wall('x', CORR, XW, X1 - T, [[2.4, 1.0, 'gap'], [4.4, 0.9, 'gap']], 0.14, H - 0.2),
  ...wall('x', -CORR, XW, X1 - T, [[2.4, 0.9, 'door'], [4.4, 0.9, 'gap']], 0.14, H - 0.2),
  ...wall('z', XS, CORR, Z1 - T, [], 0.22, H - 0.2),
  ...wall('z', XS, Z0 + T, -CORR, [], 0.22, H - 0.2),
  ...wall('z', XW, Z0 + T, Z1 - T, [[0, 0.9, 'door']], 0.22, H - 0.2),
  /* the ceiling, the roof of тёс along the house (after Голубев's reasoning, с. 388), three chimneys */
  { kind: 'box', at: [0, H - 0.2, 0], size: [W - 2 * T, 0.2, D - 2 * T], material: 'plaster' },
  { kind: 'gable', at: [0, H, 0], size: [D + 1.0, 2.6, W + 1.0], turn: 90, material: 'shingle' },
  { kind: 'box', at: [kamin.x - 0.1, H - 0.2, kamin.z], size: [0.7, 3.6, 0.7], material: 'brick' },
  { kind: 'box', at: [stove.x - 0.2, H - 0.2, stove.z + 0.2], size: [0.6, 3.5, 0.6], material: 'brick' },
  { kind: 'box', at: [-4, H - 0.2, 0], size: [0.7, 3.6, 0.7], material: 'brick' },
  /* the porch to the yard: a plank deck, two posts and a small gable over it */
  { kind: 'box', at: [2.4, 0, Z1 + 0.75], size: [2.2, 0.16, 1.3], material: 'board' },
  ...[1.5, 3.3].map((x) => ({ kind: 'box' as const, at: [x, 0.16, Z1 + 1.3] as [number, number, number], size: [0.14, 2.3, 0.14] as [number, number, number], material: 'timber' as const })),
  { kind: 'gable', at: [2.4, 2.46, Z1 + 0.75], size: [2.5, 0.9, 1.6], material: 'shingle' },

  /* the study: the writing table by the window, the bed with its canopy, the bookcase, a side table */
  { kind: 'box', at: [desk.x, desk.h - 0.04, desk.z], size: [desk.w, 0.04, desk.d], material: 'oak', tint: 0x6a4a2c },
  { kind: 'box', at: [desk.x, desk.h - 0.2, desk.z], size: [desk.w - 0.1, 0.16, desk.d - 0.1], material: 'oak', tint: 0x5e4026 },
  ...legs(desk.x, desk.z, desk.w, desk.d, desk.h - 0.04),
  { kind: 'box', at: [desk.x, 0, desk.z - 0.75], size: [0.45, 0.46, 0.45], material: 'oak', tint: 0x5a3a22 },          // the chair
  { kind: 'box', at: [desk.x, 0.46, desk.z - 0.97], size: [0.45, 0.5, 0.05], material: 'oak', tint: 0x5a3a22 },
  { kind: 'box', at: [bed.x, 0, bed.z], size: [bed.w, 0.5, bed.d], material: 'cloth', tint: 0xe6e0d0 },
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => ({ kind: 'box' as const, at: [bed.x + sx! * (bed.w / 2 - 0.04), 0, bed.z + sz! * (bed.d / 2 - 0.04)] as [number, number, number], size: [0.07, 2.25, 0.07] as [number, number, number], material: 'oak' as const })),
  { kind: 'box', at: [bed.x, 2.2, bed.z], size: [bed.w + 0.1, 0.05, bed.d + 0.1], material: 'cloth', tint: 0x8a7a5a },   // the canopy
  /* B-21: the bed made (a pillow at the head, a wool blanket), a valance round the tester, and the curtain on the room's side gathered
     in folds to the foot, so the bed shows («кровать его с пологом», Пущин, с. 92; the form ours) */
  { kind: 'box', at: [bed.x, 0.5, bed.z - bed.d / 2 + 0.28], size: [bed.w - 0.2, 0.14, 0.4], material: 'cloth', tint: 0xf1ede3 },
  { kind: 'box', at: [bed.x, 0.5, bed.z + 0.22], size: [bed.w - 0.06, 0.05, bed.d - 0.55], material: 'cloth', tint: 0x6e5646 },
  { kind: 'box', at: [bed.x - bed.w / 2 + 0.02, 0.18, bed.z + 0.22], size: [0.03, 0.36, bed.d - 0.55], material: 'cloth', tint: 0x6e5646 },
  ...[-1, 1].map((s): FabricPart => ({ kind: 'box', at: [bed.x + s * (bed.w / 2 + 0.05), 1.92, bed.z], size: [0.03, 0.28, bed.d + 0.1], material: 'cloth', tint: 0x8a7a5a })),
  ...[-1, 1].map((s): FabricPart => ({ kind: 'box', at: [bed.x, 1.92, bed.z + s * (bed.d / 2 + 0.05)], size: [bed.w + 0.13, 0.28, 0.03], material: 'cloth', tint: 0x8a7a5a })),
  ...Array.from({ length: 9 }, (_, i): FabricPart => ({ kind: 'box', at: [bed.x - bed.w / 2 - 0.03 - (i % 2) * 0.045, 0.03, bed.z + 0.02 + i * 0.12],
    size: [0.04, 1.89, 0.13], material: 'cloth', tint: i % 2 ? 0x85765a : 0x9a8a68 })),
  { kind: 'box', at: [shelf.x, 0, shelf.z], size: [shelf.w, shelf.h, shelf.d], material: 'oak', tint: 0x5b3a24 },
  /* B-32: the books' backs on four shelves (rows of 35 cm from 0.35 m, as the material's own) — not pages of handwriting */
  { kind: 'box', at: [shelf.x, 0.35, shelf.z + shelf.d / 2 + 0.01], size: [shelf.w - 0.1, 1.4, 0.03], material: 'books' },
  { kind: 'box', at: [side.x, side.h - 0.03, side.z], size: [side.w, 0.03, side.d], material: 'oak', tint: 0x6a4a2c },
  ...legs(side.x, side.z, side.w, side.d, side.h - 0.03),
  /* the nanny's room: the work table, benches, the stove */
  { kind: 'box', at: [table2.x, table2.h - 0.04, table2.z], size: [table2.w, 0.04, table2.d], material: 'oak', tint: 0x7a5a3a },
  ...legs(table2.x, table2.z, table2.w, table2.d, table2.h - 0.04),
  { kind: 'box', at: [table2.x, 0.42, table2.z - 0.62], size: [1.4, 0.05, 0.32], material: 'board' },
  { kind: 'box', at: [7.2, 0.42, -5.0], size: [2.0, 0.05, 0.32], material: 'board' },
  { kind: 'box', at: [stove.x, 0, stove.z], size: [stove.w, stove.h, stove.d], material: 'plaster', tint: 0xeee9df },
  { kind: 'box', at: [stove.x, stove.h, stove.z], size: [stove.w + 0.08, 0.1, stove.d + 0.08], material: 'plaster', tint: 0xddd6c8 },

  /* the outbuildings, dressed */
  ...OUT.map((o) => ({ kind: 'box' as const, at: [o.x, 0, o.z] as [number, number, number], size: [o.w, 2.8, o.d] as [number, number, number], turn: o.turn, material: 'log' as const,
    dress: { style: 'rus-wood' as const, floors: 1, bays: o.id === 'ambar' ? 0 : 3, roof: 'gable' as const, roofMaterial: o.roof, porch: o.id !== 'ambar' } })),
];

/* ———— the view from the bank (L-73). «Здесь вижу двух озер лазурные равнины… За ними ряд холмов и нивы полосаты, Вдали рассыпанные хаты…
   Овины дымные и мельницы крилаты» («Деревня», т. 2, кн. 1, с. 89); «По брегам отлогим Рассеяны деревни — там за ними Скривилась мельница»
   («…Вновь я посетил», т. 3, кн. 1, с. 399—400). Where the water and the hills are is read off the relief (AWS Terrain Tiles, zoom 13, 10 m to
   a pixel, the house at 57,0603° N 28,9207° E, 76 m over the sea, the river under it at 62): the lake lies flat at 61 m to the north-east,
   530 to 2200 m off; the ridge beyond the meadow is 95—103 m high, 1,6—3 km to the north and the north-west. The villages and the mill are the
   poet's; their places, the river's bends and the woods are ours ———— */
const LOW = -DROP, WATER = 0x3a4648;
/** the lake by its sectors: bearings and the two shores, metres; its near bay is the pond `kuchane` of the scene */
const LAKE: [number, number, number, number][] = [[17, 22, 520, 760], [22, 27, 480, 950], [27, 32, 340, 1250], [32, 37, 300, 1800], [37, 42, 300, 2160], [42, 47, 300, 2190], [47, 52, 300, 2180], [52, 57, 330, 2090], [57, 62, 800, 1950], [62, 66, 1300, 1800]];
const VIEW: SkylineItem[] = [
  { type: 'ground', bearing: [270, 88], distance: [300, 30000], base: LOW, tint: 0x6f7648 },
  { type: 'ground', bearing: [88, 270], distance: [300, 30000], base: 0, tint: 0x6f7648 },
  ...LAKE.map(([a, b, near, far]): SkylineItem => ({ type: 'ground', bearing: [a, b], distance: [near, far], base: LOW, tint: WATER })),
  /* the river before it comes under the bank and after */
  { type: 'ground', bearing: [65, 70.6], distance: [300, 1560], base: LOW, tint: WATER },
  { type: 'ground', bearing: [289.8, 294], distance: [300, 1020], base: LOW, tint: WATER },
  /* the row of hills */
  { type: 'hills', bearing: [324, 10], distance: 1950, base: LOW, height: [28, 41], seed: 5 },
  { type: 'hills', bearing: [276, 330], distance: 2500, base: LOW, height: [24, 34], seed: 9 },
  { type: 'hills', bearing: [44, 82], distance: 2700, base: LOW, height: [14, 30], seed: 14 },
  { type: 'hills', bearing: [350, 50], distance: 4300, base: LOW, height: [18, 32], seed: 21 },
  /* the villages on the shores, a few roofs each */
  { type: 'town', bearing: [343, 350], distance: [800, 900], base: LOW, count: 11, seed: 31, height: [4, 6] },
  { type: 'town', bearing: [8, 15], distance: [690, 780], base: LOW, count: 9, seed: 32, height: [4, 6] },
  { type: 'town', bearing: [303, 308], distance: [1050, 1150], base: LOW, count: 8, seed: 33, height: [4, 6] },
  { type: 'town', bearing: [60, 64], distance: [2010, 2130], base: LOW, count: 12, seed: 34, height: [4, 6] },
];
/** a post mill 13 m high to the cap, `d` metres off at a bearing, drawn as near as the far country is (country.ts) and as much smaller */
function mill(bearing: number, d: number): FabricPart[] {
  const r = (bearing * Math.PI) / 180, D = 300 + (d - 300) * ((720 * 1.2 - 300) / 30000) - 0.8, k = D / d, x = Math.sin(r) * D, z = -Math.cos(r) * D;
  const near = (o: number): [number, number] => [x - Math.sin(r) * o, z + Math.cos(r) * o];
  const box = (y: number, w: number, h: number, t: number, off: number, tint: number, side = 0): FabricPart => { const [X, Z] = near(off * k); return { kind: 'box', at: [X + Math.cos(r) * side * k, (LOW + y) * k, Z + Math.sin(r) * side * k], size: [w * k, h * k, t * k], turn: -bearing, material: 'timber', tint }; };
  return [box(-1, 3.4, 4, 3.4, 0, 0x5a5046), box(3, 5.2, 7.6, 5.2, 0, 0x6a5e50),
    { kind: 'gable', at: [x, (LOW + 10.6) * k, z], size: [5.8 * k, 2.6 * k, 5.8 * k], turn: -bearing, material: 'timber', tint: 0x564c42 },
    /* the sails at rest, a cross: two whips and the cloths on one side of each */
    box(1.6, 0.5, 16, 0.4, 3.2, 0x4c443a), box(9.35, 16, 0.5, 0.4, 3.2, 0x4c443a),
    box(11.2, 1.9, 6.2, 0.2, 3.1, 0xb8ae98, 1.1), box(1.8, 1.9, 6.2, 0.2, 3.1, 0xb8ae98, -1.1), box(9.8, 6.2, 1.9, 0.2, 3.1, 0xb8ae98, -5), box(7.5, 6.2, 1.9, 0.2, 3.1, 0xb8ae98, 5)];
}
fabric.push(...mill(353.4, 930));

const PEOPLE_BASIS = 'Фигура эпохи, не портрет: лица не изображены. ';
const BANK_BASIS = 'Дом стоял одним фасадом на берег Сороти, другим к парку (Голубев, 1941, с. 388). Высота берега, ширина реки, место озёр на нашей карте и стороны света — схема.';

export const pushkin1825: RoomScene = {
  schemaVersion: '2.31',
  id: 'pushkin-mikhailovskoe-1825',
  place: 'Михайловское',
  title: 'Михайловское: «Трагедия моя кончена»',
  year: 1825,
  date: '1825-11-19',
  hour: 14.75,
  lat: 57.0603,
  lng: 28.9207,
  calendar: 'julian',
  dateLine: '7 (19) ноября 1825 года',
  person: { name: 'Александр Сергеевич Пушкин', life: 'поэт; в ссылке в Михайловском с 9 августа 1824 года' },
  lede: yes('7 (19) ноября 1825 года, Михайловское, второй год ссылки. Под последней сценой «Бориса Годунова» Пушкин ставит дату: трагедия, начатая в декабре 1824-го, кончена.',
    at('pss7', 'т. 7, с. 377'), at('letopis', 'с. 449, 572', 'S')),
  spaces: [
    { id: 'study', name: 'Комната Пушкина', kind: 'interior', bounds: [XS + 0.25, X1 - T - 0.18, CORR + 0.2, Z1 - T - 0.18], ceiling: H - 0.2,
      blocks: [[kamin.x - 0.3, kamin.x + 0.3, kamin.z - 0.7, kamin.z + 0.7], [desk.x - desk.w / 2, desk.x + desk.w / 2, desk.z - desk.d / 2, Z1],
        [bed.x - bed.w / 2, X1, bed.z - bed.d / 2, bed.z + bed.d / 2], [shelf.x - shelf.w / 2, shelf.x + shelf.w / 2, CORR, shelf.z + shelf.d / 2],
        [side.x - side.w / 2, side.x + side.w / 2, side.z - side.d / 2, side.z + side.d / 2]],
      eye: [4.25, 1.7, 1.05], aim: [7.4, 1.05, 4.9], fov: 58,
      doors: [{ to: 'nanny', at: [4.4, 0.95], label: 'Через коридор — к няне' }, { to: 'yard', at: [3.95, 1.2], label: 'На крыльцо, во двор' }] },
    { id: 'nanny', name: 'Комната няни', kind: 'interior', bounds: [XS + 0.25, X1 - T - 0.18, Z0 + T + 0.18, -CORR - 0.2], ceiling: H - 0.2,
      blocks: [[table2.x - table2.w / 2, table2.x + table2.w / 2, table2.z - table2.d / 2 - 0.4, table2.z + table2.d / 2], [6.2, 8.2, Z0, -4.8],
        [stove.x - stove.w / 2, X1, Z0, stove.z + stove.d / 2]],
      eye: [4.2, 1.7, -1.05], aim: [7.6, 1.0, -4.2], fov: 58,
      doors: [{ to: 'study', at: [4.4, -0.95], label: 'Через коридор — в кабинет' }, { to: 'yard', at: [3.95, -1.2], label: 'Во двор' }] },
    { id: 'yard', name: 'Двор, парк и берег Сороти', kind: 'yard', bounds: [-75, 75, BANK, 112], ceiling: 45,
      blocks: [[X0 - 0.3, X1 + 0.3, Z0 - 0.3, Z1 + 1.45], ...OUT.map((o): [number, number, number, number] => {
        const [hw, hd] = o.turn === 90 ? [o.d / 2, o.w / 2] : [o.w / 2, o.d / 2];
        return [o.x - hw - 0.3, o.x + hw + 0.3, o.z - hd - 0.3, o.z + hd + 0.3];
      })],
      eye: [4, 1.7, -50.5], aim: [26, -1.2, -130], fov: 52,
      doors: [{ to: 'study', at: [2.4, 7.4], label: 'В дом — в кабинет' }, { to: 'nanny', at: [3.6, 7.4], label: 'В дом — к няне' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'mikhailovskoe-view', proxy: 720, visibility: 6500, items: VIEW }],
    measure: once('Ветхий барский дом одним фасадом к Сороти, другим к парку, перед ним — круглый сквер. Комната Пушкина у крыльца, окном во двор; напротив через коридор — комната няни.',
      'Голубев (1941) описывает дом по рисунку Иванова 1837 года и рассказам Языкова и Пущина о его ветхости; каменный фундамент и тесовая крыша — его рассуждение о сроке службы такого дома, не обмер. План комнат — по одному очевидцу, И. И. Пущину (январь 1825 года).',
      at('golubev', 'с. 388', 'S'), at('pushchin', 'с. 92')),
    reconstructed: [
      'Длина дома (20 м), ширина (11 м), высота стен (3,4 м) и кровли (2,6 м) — наше допущение: обмеров дома пушкинского времени нет, литографию Иванова 1837 года мы не видели.',
      'Число и места окон, двускатная кровля, три трубы, крыльцо, перегородки западной половины — допущение; план комнаты Пушкина и комнаты няни — по Пущину (с. 92).',
      'Мебель кабинета названа у Пущина («кровать его с пологом, письменный стол, шкаф с книгами»), но её форма и места — наши.',
      'Камин в кабинете — по стихотворению «19 октября» (1825): «Пылай, камин, в моей пустынной келье»; его форма наша. Печь в комнате няни — допущение по словам Пущина о печах (с. 96).',
      'Флигель, людская, амбар и баня («домик няни») стоят приблизительно; высота обрыва над Соротью (8 м; по рельефу дом стоит на 14 м выше реки), русло реки, озеро Маленец и ближний залив озера Кучаново — схема.',
      'Даль за рекой: берега озера Кучаново и гряда холмов стоят по рельефу (AWS Terrain Tiles, 10 м на точку) — озеро от 530 м до 2,2 км к северо-востоку, холмы на 33—41 м выше реки в 1,6—3 км к северу и северо-западу. Деревни на берегах, полосы нив и мельница — по стихам Пушкина («Деревня»; «…Вновь я посетил»); где именно они стояли, поля и перелески — наши.',
      'День 7 (19) ноября выбран по дате беловика; час (без четверти три пополудни) и погода — допущение: суточной записи погоды нет, поэтому температура не указана.',
    ],
  },
  items: [
    {
      id: 'fair-copy', name: 'Беловик «Бориса Годунова»', shape: 'pushkin-fair-copy', space: 'study', at: [6.68, desk.h, 4.5], lenses: ['art', 'history'], feel: 'paper',
      caption: yes('«Комедия о царе Борисе и о Гришке Отрепьеве. 1825» — так озаглавлен беловик. Под последней сценой — дата: 7 ноября 1825 года.',
        at('pss7', 'т. 7, с. 290 (заглавие беловика), с. 377 (дата)')),
      detail: yes('Беловой автограф поступил в Публичную библиотеку в Ленинграде (ныне Российская национальная библиотека) от П. В. Жуковского. Трагедия начата в декабре 1824 года; книга вышла 22—23 декабря 1830 года.',
        at('pss7', 'т. 7, с. 377')),
      action: { verb: 'Открыть последний лист', done: 'Последний лист: дата', states: 2 },
    },
    {
      id: 'notebook', name: 'Рабочая тетрадь', shape: 'pushkin-notebook', space: 'study', at: [9.0, 0.5, 2.4], turn: 200, lenses: ['art'], feel: 'paper',
      caption: yes('Черновики «Онегина» и рисунки на полях: на л. 53 — шаржированный автопортрет, на л. 60 об. — головы лошадей.',
        at('letopis', 'с. 498, 510', 'S')),
      detail: yes('Тетрадь Пушкинского Дома № 835: черновики четвёртой главы «Евгения Онегина» начала 1825 года. Летом 1825-го Пушкин оставляет её для «Онегина», а «Годунова» пишет в другой, «михайловской» тетради.',
        at('letopis', 'с. 498, 510, 545', 'S')),
      action: { verb: 'Перевернуть лист', done: 'Лист 60 об.: головы лошадей', states: 2 },
    },
    {
      id: 'quills', name: 'Огрызки перьев', shape: 'pushkin-quills', space: 'study', at: [7.07, desk.h, 4.3], lenses: ['society', 'art'], feel: 'paper',
      caption: once('«Всюду валялись обкусанные, обожженные кусочки перьев» — так Пущин запомнил эту комнату в январе 1825 года.',
        'Один очевидец: И. И. Пущин, «Записки о Пушкине», писаны «через тридцать три года» после встречи, то есть в 1858 году.', at('pushchin', 'с. 92')),
      detail: once('«Он всегда с самого Лицея писал оглодками, которые едва можно было держать в пальцах».',
        'Один очевидец: И. И. Пущин, лицейский товарищ, «Записки о Пушкине».', at('pushchin', 'с. 92')),
      action: { verb: 'Очинить перо', done: 'Новое перо очинено', states: 2 },
    },
    {
      id: 'inkwell', name: 'Чернильница', shape: 'inkwell', space: 'study', at: [7.05, desk.h, 4.74], lenses: ['society'], feel: 'glass',
      caption: ours('Чернильница с песочницей — наша реконструкция: какой прибор стоял на этом столе, никто не записал.',
        'Пущин называет письменный стол и перья, но не прибор (с. 92); форма чернильницы — наше допущение.', at('pushchin', 'с. 92')),
      action: { verb: 'Обмакнуть перо', done: 'Перо в чернилах', states: 2 },
    },
    {
      id: 'candle', name: 'Свеча', shape: 'candle', space: 'study', at: [6.42, desk.h, 4.8], lenses: ['science'], feel: 'metal',
      caption: ours('Ноябрьский день на Псковщине короток: к четырём часам в комнате уже нужна свеча. Подсвечник — наша реконструкция.',
        'Широта около 57° и 19 ноября по новому стилю: светлого времени около семи с половиной часов (расчёт по положению солнца); подсвечника в описаниях комнаты нет.'),
      detail: yes('Жестяную лампу, при которой, по воспоминанию сына, Пушкин работал в Михайловском, музей датирует 1830-ми годами: в ссылке 1824—1826 годов её здесь не было.',
        at('moika', 'Всероссийский музей А. С. Пушкина, КП-8112', 'S')),
      action: { verb: 'Зажечь свечу', done: 'Свеча горит', states: 2 },
    },
    {
      id: 'karamzin', name: '«История государства Российского»', shape: 'pushkin-karamzin', space: 'study', at: [side.x - 0.05, side.h, side.z - 0.15], lenses: ['history'], feel: 'paper',
      caption: yes('«Что за чудо эти 2 последние тома Карамзина! какая жизнь!» — пишет Пушкин Жуковскому 17 августа 1825 года.',
        at('pss13', 'т. 13, № 206, с. 211')),
      detail: yes('Трагедию Пушкин решает посвятить Карамзину; посвящение есть только в первом издании (оно вышло в конце декабря 1830 года), в рукописях его нет.',
        at('letopis', 'с. 553', 'S'), at('pss7', 'т. 7, с. 290, 377')),
      action: { verb: 'Раскрыть том', done: 'Том раскрыт', states: 2 },
    },
    {
      id: 'menaion', name: 'Четьи-Минеи', shape: 'pushkin-menaion', space: 'study', at: [6.15, desk.h, 4.45], lenses: ['history', 'society'], feel: 'paper',
      caption: yes('«Я напрасно искал Василия Блаженного в Чет.<ьих> М.<инеях> — а мне бы очень нужно»: юродивого для трагедии Пушкин ищет в житиях.',
        at('pss13', 'т. 13, № 206, с. 212')),
      action: { verb: 'Раскрыть', done: 'Книга раскрыта', states: 2 },
    },
    {
      id: 'letter', name: 'Письмо Вяземскому', shape: 'pushkin-letter', space: 'study', at: [7.3, desk.h, 4.58], turn: 8, lenses: ['art', 'society'], feel: 'paper',
      caption: yes('Около 7 ноября — письмо князю Вяземскому в Москву: шуточные стихи, а за ними главное: «Трагедия моя кончена».',
        at('pss13', 'т. 13, № 223, с. 239')),
      detail: yes('«Юродивый мой, малой презабавный»; и тут же: «никак не мог упрятать всех моих ушей под колпак юродивого. Торчат!»',
        at('pss13', 'т. 13, № 223, с. 239—240')),
      action: { verb: 'Сложить и запечатать', done: 'Письмо запечатано', states: 2 },
    },
    {
      id: 'kamin', name: 'Камин', shape: 'pushkin-kamin', space: 'study', at: [kamin.x, 0, kamin.z], turn: -90, lenses: ['science', 'art'], feel: 'stone',
      caption: once('«Пылай, камин, в моей пустынной келье» — Пушкин пишет это здесь в октябре 1825 года, к лицейской годовщине.',
        'Стихотворение «19 октября» (1825) — литературный текст; каким был камин в комнате, документы не говорят, форма наша.',
        at('pss2', 'т. 2, кн. 1, с. 424'), at('letopis', 'с. 568', 'S')),
      detail: once('«Роняет лес багряный свой убор, Сребрит мороз увянувшее поле»: так начинается «19 октября» — осень Михайловского за три недели до нашего дня.',
        'Литературный текст, датирован 10—20 октября 1825 года (Летопись, с. 568).', at('pss2', 'т. 2, кн. 1, с. 424'), at('letopis', 'с. 568', 'S')),
      action: { verb: 'Разжечь камин', done: 'Камин горит', states: 2 },
    },
    {
      id: 'pyaltsy', name: 'Пяльцы и чулок', shape: 'pushkin-pyaltsy', space: 'nanny', at: [table2.x - 0.15, table2.h, table2.z], lenses: ['society', 'art'], feel: 'cloth',
      caption: once('Напротив кабинета — комната няни, «где стояло множество пяльцев»; сама няня ходила среди швей «с чулком в руках».',
        'Один очевидец: И. И. Пущин, январь 1825 года («Записки о Пушкине», 1858).', at('pushchin', 'с. 92, 95')),
      detail: yes('Арина Родионовна Яковлева (1758—1828), вольная с 1799 года, вынянчила Ольгу, Александра и Льва Пушкиных. Её сказки Пушкин записывает в ноябре 1824 года.',
        at('chereisky', 'с. 524', 'S'), at('letopis', 'с. 470', 'S')),
    },
  ],
  quest: {
    title: 'Как работал Пушкин',
    steps: [
      { prompt: 'Чем пишет поэт? Возьмите со стола то, что осталось от его перьев.', need: { looked: 'quills' },
        reveal: once('Пушкин пишет «оглодками»: кусочки перьев, «которые едва можно было держать в пальцах», валяются по всей комнате.',
          'Один очевидец: И. И. Пущин, «Записки о Пушкине».', at('pushchin', 'с. 92')) },
      { prompt: 'Из чего сложена трагедия? Раскройте Карамзина.', need: { item: 'karamzin', state: 1 },
        reveal: yes('«…трагедия моя идет, и думаю к зиме ее кончить; в следствии чего, читаю только Карамзина да летописи» — Жуковскому, 17 августа 1825 года.',
          at('pss13', 'т. 13, № 206, с. 211')) },
      { prompt: 'Откройте беловик на последнем листе.', need: { item: 'fair-copy', state: 1 },
        reveal: yes('«Трагедия моя кончена; я перечел ее в слух, один, и бил в ладоши и кричал, ай-да Пушкин…» — Вяземскому, около 7 ноября 1825 года.',
          at('pss13', 'т. 13, № 223, с. 239')) },
    ],
    finale: yes('«Я написал трагедию и ею очень доволен; но страшно в свет выдать — робкий вкус наш не стерпит истинного романтизма», — Бестужеву, 30 ноября. Книга выйдет через пять лет.',
      at('pss13', 'т. 13, № 228, с. 244—245'), at('pss7', 'т. 7, с. 377')),
  },
  eggs: [
    { id: 'voronich', item: 'fair-copy', title: 'В лето 7333',
      reveal: yes('Летом Пушкин дразнит Вяземского заглавием: «…Писал раб божий Алекс. сын Сергеев Пушкин в лето 7333 на городище Ворониче». 7333 год от сотворения мира — это 1825-й.',
        at('pss7', 'т. 7, с. 290 (по письму Вяземскому 13 июля 1825 года)')) },
    { id: 'ducks', item: 'notebook', title: 'Стадо диких уток',
      reveal: once('Через полтора месяца он напишет об этом в «Онегине»: стихи читаются «только старой няни», трагедия — соседу «в углу», а над озером — «стаду диких уток».',
        'Литературный текст: «Евгений Онегин», гл. IV, строфа XXXV; строфы XXXI—XLII писаны 20—31 декабря 1825 года (Летопись, с. 580).',
        at('pss6', 'т. 6, с. 88'), at('letopis', 'с. 580', 'S')) },
    { id: 'abbot', item: 'menaion', title: 'Житие для настоятеля',
      reveal: once('Когда к крыльцу подъехал настоятель Святогорского монастыря, Пушкин «торопливо раскрыл лежавшую на столе Четью-Минею»: монаху поручен надзор за ссыльным.',
        'Один очевидец: И. И. Пущин, январь 1825 года.', at('pushchin', 'с. 91, 95—96')) },
  ],
  horizon: {
    then: yes('Пушкин в Михайловском с 9 августа 1824 года: ссылка под надзором. 7 ноября 1825 года — дата под беловым автографом «Бориса Годунова».',
      at('letopis', 'с. 449, 572', 'S'), at('pss7', 'т. 7, с. 377')),
    today: {
      ...yes('Михайловское — в Пушкинском заповеднике с 1922 года. Дом, где писался «Годунов», не сохранился: в 1936—1937 годах на его фундаменте построили музей по новому проекту, к 1949 году дом восстановили вновь, в 1964—1965-м — флигель, людскую и амбар.',
        at('reserve', 'История заповедника 1922—1949 годов; кабинет', 'S'), at('golubev', 'с. 390, сноска 2', 'S'), at('bozyrev', 'с. 76', 'S')),
      asof: '2026-12-16',
    },
    vector: {
      forecast: yes('«…страшно в свет выдать — робкий вкус наш не стерпит истинного романтизма», — Пушкин Бестужеву, 30 ноября 1825 года.',
        at('pss13', 'т. 13, № 228, с. 244—245')),
      outcome: yes('«Борис Годунов» вышел из печати 22—23 декабря 1830 года, через пять лет после беловика.', at('pss7', 'т. 7, с. 377')),
    },
  },
  sametime: [
    { id: 'erie', date: '1825-11-04', place: 'Нью-Йорк',
      line: yes('23 октября (4 ноября) 1825 года Нью-Йорк празднует окончание канала Эри: город рассылает приглашения на торжество.',
        at('met-erie', 'The Met, 54.90.1623', 'S')) },
    { id: 'paris', date: '1825-11', place: 'Париж',
      line: yes('Осенью 1825 года «Revue Britannique» перепечатывает статью Джона Бауринга о русской литературе: «Пушкин чрезвычайно своеобразен».',
        at('letopis', 'с. 568', 'S')) },
    { id: 'warsaw', date: '1825-11-15', place: 'Варшава',
      line: yes('3 (15) ноября «Biblioteka Polska» пишет, что поэма «Цыганы», ещё не изданная, приводит в восторг знатоков русской литературы.',
        at('letopis', 'с. 571', 'S')) },
    { id: 'taganrog', date: '1825-12-01', place: 'Таганрог',
      line: yes('19 ноября (1 декабря) 1825 года в 10 часов 50 минут утра умирает Александр I. В Петербург весть придёт 27 ноября.',
        at('letopis', 'с. 573, 575', 'S')) },
    { id: 'senate', date: '1825-12-26', place: 'Петербург, Сенатская площадь (остановка машины времени «Петербург 1825»)',
      line: yes('14 (26) декабря 1825 года войска, отказавшиеся присягать Николаю I, выстраиваются в каре на Сенатской площади. Среди восставших — Пущин, Кюхельбекер, Рылеев.',
        at('letopis', 'с. 580', 'S')) },
  ],
  sound: [
    { id: 'wind', space: '*', gain: 0.55, note: ours('Ноябрьский ветер над Соротью, глуше за стенами.', 'Осень «19 октября» (ПСС, т. 2, кн. 1, с. 424); суточной записи погоды нет, звук синтезирован.') },
    { id: 'fire', space: 'study', gain: 0.5, note: ours('Треск берёзовых поленьев в камине, когда он разожжён.', '«Пылай, камин…» (ПСС, т. 2, кн. 1, с. 424); дрова — допущение, звук синтезирован.') },
    { id: 'quill', space: 'study', gain: 0.4, note: ours('Скрип пера по бумаге.', 'Перья — по Пущину (с. 92); звук синтезирован.') },
    { id: 'steps', space: 'yard', gain: 0.4, note: ours('Шаги по мёрзлой земле и опавшим листьям.', '«Сребрит мороз увянувшее поле» — середина октября 1825 года; звук синтезирован.') },
    { id: 'water', space: 'yard', gain: 0.25, note: ours('Сороть под обрывом.', BANK_BASIS) },
    { id: 'bells', space: 'yard', gain: 0.15, note: ours('Далёкий колокол Святогорского монастыря.', 'Монастырь «в четырех верстах от Михайловского» (Пущин, с. 91); слышен ли он в усадьбе, не проверено, звук синтезирован.') },
  ],
  sources: [
    { id: 'pss2', sourceType: 'literary_work', host: 'academic_edition', authorOrInstitution: 'А. С. Пушкин',
      title: 'Полное собрание сочинений. Т. 2, кн. 1: Стихотворения, 1817—1825. М.; Л.: Изд-во АН СССР', year: 1947,
      url: 'https://feb-web.ru/feb/pushkin/texts/push17/vol02/y21-424-.htm' },
    { id: 'pss3', sourceType: 'literary_work', host: 'academic_edition', authorOrInstitution: 'А. С. Пушкин',
      title: 'Полное собрание сочинений. Т. 3, кн. 1: Стихотворения, 1826—1836. Сказки. М.; Л.: Изд-во АН СССР', year: 1948,
      url: 'https://feb-web.ru/feb/pushkin/texts/push17/vol03/y03-399-.htm' },
    { id: 'pss6', sourceType: 'literary_work', host: 'academic_edition', authorOrInstitution: 'А. С. Пушкин',
      title: 'Полное собрание сочинений. Т. 6: Евгений Онегин. М.; Л.: Изд-во АН СССР', year: 1937,
      url: 'https://feb-web.ru/feb/pushkin/texts/push17/vol06/y062001-.htm' },
    { id: 'pss7', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'А. С. Пушкин; ред. тома Д. П. Якубович и др.',
      title: 'Полное собрание сочинений. Т. 7: Драматические произведения. М.; Л.: Изд-во АН СССР', year: 1948,
      url: 'https://feb-web.ru/feb/pushkin/texts/push17/vol07/y072375-.htm',
      note: 'Год — по титулу на ФЭБ; первый выпуск тома — 1935. Примечания «Источники текста» к «Борису Годунову» — с. 377; варианты заглавия — с. 290.' },
    { id: 'pss13', sourceType: 'memoir', host: 'academic_edition', authorOrInstitution: 'А. С. Пушкин',
      title: 'Полное собрание сочинений. Т. 13: Переписка, 1815—1827. М.; Л.: Изд-во АН СССР', year: 1937,
      url: 'https://feb-web.ru/feb/pushkin/texts/push17/vol13/y132239-.htm', note: 'Письма № 206 (с. 211—212), № 223 (с. 239—240), № 228 (с. 244—245).' },
    { id: 'letopis', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Сост. М. А. Цявловский; отв. ред. Я. Л. Левкович',
      title: 'Летопись жизни и творчества А. С. Пушкина, 1799—1826. 2-е изд., испр. и доп. Л.: Наука', year: 1991,
      url: 'https://feb-web.ru/feb/pushkin/l91-abc/l91-489-.htm', note: 'Записи несут ссылки на рукописи Пушкинского Дома (ПД) и на издания.' },
    { id: 'pushchin', sourceType: 'memoir', host: 'academic_edition', authorOrInstitution: 'И. И. Пущин',
      title: 'Записки о Пушкине // Пушкин в воспоминаниях современников. 3-е изд. Т. 1. СПб.: Академический проект', year: 1998,
      url: 'https://feb-web.ru/feb/pushkin/critics/vs1/vs1-060-.htm', note: 'Приезд в Михайловское 11 января 1825 года — с. 91—97; записки писаны в 1858 году.' },
    { id: 'chereisky', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Л. А. Черейский',
      title: 'Пушкин и его окружение. 2-е изд., доп. и перераб. Л.: Наука', year: 1989,
      url: 'https://feb-web.ru/feb/pushkin/chr-abc/chr/chr-5241.htm' },
    { id: 'golubev', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'В. З. Голубев',
      title: 'Из истории Пушкинского заповедника // Пушкин: Временник Пушкинской комиссии. Вып. 6. М.; Л.: Изд-во АН СССР', year: 1941,
      url: 'https://feb-web.ru/feb/pushkin/serial/v41/v41-382-.htm' },
    { id: 'bozyrev', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'В. С. Бозырев',
      title: 'Пушкинский заповедник Псковской области в 1964—1965 гг. // Временник Пушкинской комиссии, 1964. Л.: Наука', year: 1967,
      url: 'https://feb-web.ru/feb/pushkin/serial/v67/v67-076-.htm' },
    { id: 'reserve', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Государственный музей-заповедник А. С. Пушкина «Михайловское»',
      title: 'Музей-усадьба «Михайловское»: история заповедника в 1922—1949 годах; кабинет А. С. Пушкина; перечень мемориальных вещей',
      note: 'Прочитано по записи исследовательской базы (data/research/astra_phase4/regions.json, region-src-desk; страница pushkinland.ru/2018/reserve/res1.php). Узел заповедника не в белом списке и отсюда недоступен, поэтому ссылка не ставится.' },
    { id: 'moika', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Всероссийский музей А. С. Пушкина',
      title: 'Музей-квартира А. С. Пушкина: реликвии. Лампа, КП-8112',
      note: 'Прочитано по записи исследовательской базы (data/research/astra_phase4/museum_catalogue.json, venue-item-pushkin-lamp; страница museumpushkin.ru). Узел музея не в белом списке, поэтому ссылка не ставится.' },
    { id: 'met-erie', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Invitation to a Celebration of the Completion of the Erie Canal, November 4, 1825. Corporation of the City of New York. Acc. 54.90.1623', year: 1825,
      url: 'https://www.metmuseum.org/art/collection/search/889451' },
  ],
  view: 'garden',
  water: [
    { id: 'sorot', kind: 'river', bounds: [-380, 380, -128, -100], level: -DROP + 0.04, flow: [300, 0.3], shores: ['n', 's'], tint: 0x3e4a4c,
      note: ours('Сороть под высоким берегом усадьбы.', BANK_BASIS, at('golubev', 'с. 388', 'S')) },
    { id: 'malenets', kind: 'pond', bounds: [-300, -190, -96, -70], level: -DROP + 0.04, shores: ['n', 's', 'e', 'w'], tint: 0x3a4648,
      note: ours('Озеро Маленец.', 'Дорога Пущина спускалась «к озеру Маленец» (Голубев, с. 390); размер и место на нашей карте — схема.', at('golubev', 'с. 390', 'S')) },
    { id: 'kuchane', kind: 'pond', bounds: [160, 330, -300, -200], level: -DROP + 0.04, shores: ['n', 's', 'e', 'w'], tint: 0x3a4648,
      note: once('Озеро Кучаново, позже Петровское. «Здесь вижу двух озер лазурные равнины… За ними ряд холмов и нивы полосаты, Вдали рассыпанные хаты», — писал Пушкин в «Деревне». А через десять лет после ссылки узнал отсюда и мельницу: «Скривилась мельница, насилу крылья Ворочая при ветре».',
        'Озеро Кучаново на планах 1786 года; «впоследствии также стало называться Петровским озером» (Голубев, с. 382 и сноска 3 к ней). Что видно со двора — по стихам одного человека. Берега дальше 300 м и холмы — по рельефу; ближний залив, места деревень и мельницы — наши.',
        at('golubev', 'с. 382 и сноска 3', 'S'), at('pss2', 'т. 2, кн. 1, с. 89'), at('pss3', 'т. 3, кн. 1, с. 399—400')) },
    { id: 'park-pond', kind: 'pond', bounds: [46, 70, 60, 84], level: -0.02, shores: ['n', 's', 'e', 'w'], tint: 0x34403a,
      note: ours('Большой пруд в парке с островком посередине.', 'Большой пруд в правой части парка, остров с каналом вокруг него (Голубев, с. 388); в 1869 году Семевский видел пруд высохшим; остров найден и восстановлен в 1936 году (с. 388—389; с. 392, сноска 1). Размер — схема.', at('golubev', 'с. 388—389; с. 392, сноска 1', 'S')) },
    { id: 'spruce-ponds', kind: 'pond', bounds: [8, 16, 62, 78], level: -0.02, shores: ['n', 's', 'e', 'w'], tint: 0x34403a,
      note: ours('Прямоугольный пруд у Еловой аллеи.', '«Были выкопаны два прямоугольных пруда по сторонам Еловой аллеи» (Голубев, с. 388); второй — по ту сторону аллеи, за краем нашей карты; размер — схема.', at('golubev', 'с. 388', 'S')) },
  ],
  groves: [
    { tree: 'spruce', at: [...Array.from({ length: 11 }, (_, i): [number, number] => [-4.5, 44 + i * 6.2]), ...Array.from({ length: 11 }, (_, i): [number, number] => [4.5, 44 + i * 6.2])], height: 24,
      note: ours('Еловая аллея от дома в глубину парка.', 'Еловая аллея названа у Голубева (с. 388); число и шаг деревьев — допущение.', at('golubev', 'с. 388', 'S')) },
    { tree: 'lime', at: [...Array.from({ length: 10 }, (_, i): [number, number] => [32, 30 + i * 7.5]), ...Array.from({ length: 10 }, (_, i): [number, number] => [38, 30 + i * 7.5])], height: 18,
      note: ours('Липовая аллея.', 'Липовая аллея Михайловского парка (Голубев, с. 388); место на нашей карте — схема.', at('golubev', 'с. 388', 'S')) },
    { tree: 'birch', at: [...Array.from({ length: 10 }, (_, i): [number, number] => [-32, 30 + i * 7]), ...Array.from({ length: 10 }, (_, i): [number, number] => [-38, 30 + i * 7]),
      [-14, 18], [-9, 30], [11, 34], [15, 17], [-30, -20], [-44, -36], [40, -30]], height: 20,
      note: ours('Берёзовые аллеи в левой части парка и берёзы у дома.', '«На перекрестке березовых аллей в левой части парка была построена беседка» (Голубев, с. 388); места — схема.', at('golubev', 'с. 388', 'S')) },
    { tree: 'pine', area: { bounds: [-180, 180, 114, 200], count: 140, seed: 1825 }, height: 26,
      note: ours('Сосновый лес вокруг усадьбы.', '«В пушкинское время вокруг Михайловского был сосновый лес» (Голубев, с. 390); густота — допущение.', at('golubev', 'с. 390', 'S')) },
    { tree: 'pine', area: { bounds: [-180, -82, -46, 110], count: 70, seed: 1107 }, height: 25,
      note: ours('Сосны по краю парка.', 'По Голубеву, с. 390; густота — допущение.', at('golubev', 'с. 390', 'S')) },
    { tree: 'willow', at: Array.from({ length: 16 }, (_, i): [number, number] => [-330 + i * 44 + (i % 3) * 7, i % 2 ? -96 : -132]), height: 9, y: -DROP,
      note: ours('Ивы по берегам Сороти.', 'Допущение по облику северо-западных речных лугов; документа о прибрежных деревьях 1825 года нет.') },
  ],
  clutter: [
    { kind: 'woodpile', at: [[4.8, 7.8, 0], [19, 15, 90], [-16, 20, 0]],
      note: ours('Поленницы у крыльца и у людской.', 'Печи топились дровами: Пущин о печах, которые велела затопить няня (с. 96); места — допущение.', at('pushchin', 'с. 96')) },
    { kind: 'cart', at: [[-17, 24, 30], [30, 14, 120]],
      note: ours('Телеги во дворе.', 'Допущение по хозяйству усадьбы.') },
    { kind: 'barrel', at: [[-19, 12.5, 0], [-18.6, 13.6, 0], [21.6, 12.4, 0]],
      note: ours('Бочки у амбара и флигеля.', 'Допущение по хозяйству усадьбы.') },
    { kind: 'bench', at: [[35, 104, 0], [-35, 104, 0]],
      note: once('Скамья в конце Липовой аллеи, где, по рассказу, любил читать Пушкин.', 'Предание: управляющий Громов (с 1855 года) — Богданову, Богданов — Голубеву (Голубев, с. 388); других свидетельств нет.', at('golubev', 'с. 388', 'S')) },
    { kind: 'fence', at: [[-30, 40, 0], [-24, 40, 0], [-18, 40, 0], [18, 40, 0], [24, 40, 0], [30, 40, 0], [-44, 2, 90], [-44, 8, 90], [44, 2, 90], [44, 8, 90]],
      note: ours('Изгородь хозяйственного двора.', 'Допущение.') },
    { kind: 'haystack', at: [[-120, -160, 0, -DROP], [-60, -170, 0, -DROP], [40, -150, 0, -DROP], [110, -175, 0, -DROP], [-200, -150, 0, -DROP]],
      note: ours('Стога на заречных лугах.', 'Допущение по сельскому году: покос убран к ноябрю.') },
    { kind: 'boat', at: [[-40, -99, 80, -DROP + 0.04]],
      note: ours('Лодка у берега Сороти.', 'Допущение.') },
  ],
  roads: [
    { line: [[0, 41], [0, 112]], width: 4, surface: 'dirt',
      note: ours('Еловая аллея.', 'Еловая аллея — центральная ось парка, обращённая через круглый сквер к центру барского дома (Голубев, с. 383, 388); ширина — допущение.', at('golubev', 'с. 383, 388', 'S')) },
    { line: Array.from({ length: 25 }, (_, i): [number, number] => [15 * Math.sin((i / 24) * Math.PI * 2), 26 - 15 * Math.cos((i / 24) * Math.PI * 2)]), width: 3, surface: 'dirt',
      note: ours('Дорожка вокруг круглого сквера перед домом.', '«Между парком и домом был устроен сквер в форме большого круга» (Голубев, с. 388); его поперечник — допущение.', at('golubev', 'с. 388', 'S')) },
    { line: [[2.4, 6.9], [2.4, 11]], width: 2.4, surface: 'dirt',
      note: ours('От крыльца к скверу.', 'Допущение.') },
    { line: [[15, 26], [40, 30], [75, 40]], width: 3, surface: 'dirt', ruts: true,
      note: ours('Зимняя дорожка в Тригорское.', '«Возле зимней дорожки из Михайловского в Тригорское» (Голубев, с. 389); направление — схема.', at('golubev', 'с. 389', 'S')) },
  ],
  smoke: [[kamin.x - 0.1, H + 3.5, kamin.z], [stove.x - 0.2, H + 3.4, stove.z + 0.2], [-4, H + 3.5, 0], [26, 6.4, 24]],
  people: [
    { id: 'poet', space: 'study', dress: 'tailcoat-1820s', pose: 'write', at: [desk.x - 0.05, desk.z - 0.72], turn: 180, palette: [0x2b2a2c, 0x5a5048, 0xece6d8], height: 1.66,
      note: ours('Пушкин за столом дописывает последнюю сцену «Бориса Годунова»: «Трагедия моя кончена… ай-да Пушкин…»', PEOPLE_BASIS + 'Дата под последней сценой беловика — ПСС, т. 7, с. 377; слова — письмо Вяземскому около 7 ноября 1825 года (ПСС, т. 13, № 223, с. 239). Как он был одет 7 ноября, не известно: Пущин в январе застал его «в одной рубашке» (с. 92); фрак 1820-х — общий облик эпохи.', at('pushchin', 'с. 92'), at('pss7', 'т. 7, с. 377'), at('pss13', 'т. 13, № 223, с. 239')) },
    { id: 'nanny', space: 'nanny', dress: 'rus-woman', pose: 'work', at: [5.5, -3.0], turn: 120, palette: [0x3a3440, 0xe2d8c0, 0x7a2a2a], height: 1.56,
      note: once('Арина Родионовна с чулком в руках ходит среди швей, как её застал Пущин.', PEOPLE_BASIS + 'В комнате напротив кабинета «с чулком в руках» её видел Пущин в январе 1825 года (с. 92, 95); Летопись: 9 августа 1824 года Пушкин застаёт её в Михайловском (с. 449). Что она здесь 7 ноября 1825 года — наше допущение; платье (рубаха, сарафан, платок) — по общему облику крестьянок, ближайший покрой схемы.',
        at('pushchin', 'с. 92, 95'), at('letopis', 'с. 449', 'S')) },
    { id: 'seamstress-1', space: 'nanny', dress: 'rus-woman', pose: 'sit', at: [6.4, -4.55], turn: 0, palette: [0x6a2a2a, 0xe6dcc8, 0x3a4a6a], height: 1.6,
      note: ours('Швея сидит за пяльцами: в комнате няни их «множество».', PEOPLE_BASIS + 'Швей в комнате няни видел Пущин в январе 1825 года (с. 95); их число и работа в ноябре — допущение.', at('pushchin', 'с. 95')) },
    { id: 'seamstress-2', space: 'nanny', dress: 'rus-woman', pose: 'work', at: [7.6, -4.6], turn: 10, palette: [0x3a5a4a, 0xe6dcc8, 0x8a3a2a], height: 1.58,
      note: ours('Вторая швея наклонилась над шитьём у окна.', PEOPLE_BASIS + 'По Пущину (с. 95); что она делает — допущение.', at('pushchin', 'с. 95')) },
    { id: 'stoker', space: 'yard', dress: 'peasant-19c', pose: 'carry', at: [5.2, 8.4], path: [[5.2, 8.4], [16, 15], [5.2, 8.4], [3.2, 7.4]], palette: [0xcfc2a4, 0x4e463e, 0x8a3a2a], height: 1.7,
      note: ours('Дворовый носит дрова: печи по ноябрю топят, как велела няня.', PEOPLE_BASIS + 'Пущин о печах, которые велела топить няня (с. 96); всё остальное — допущение.', at('pushchin', 'с. 96')) },
    { id: 'coachman', space: 'yard', dress: 'peasant-19c', pose: 'walk', at: [-12, 26], path: [[-12, 26], [0, 39], [12, 26], [0, 13]], palette: [0x4a4038, 0x3a342e, 0x7a2a22], height: 1.72,
      note: ours('Кучер Пётр обходит сквер: на своих лошадях он привёз Пушкина в ссылку.', PEOPLE_BASIS + 'Из Опочки Пушкин выехал в Михайловское «на своих лошадях с кучером Петром» (Летопись, с. 449); «езжу верьхом» — брату, ноябрь 1824 года (ПСС, т. 13, с. 121). Что кучер здесь 7 ноября 1825 года — допущение.',
        at('letopis', 'с. 449', 'S'), at('pss13', 'т. 13, № 115, с. 121')) },
    { id: 'water-carrier', space: 'yard', dress: 'rus-woman', pose: 'carry', at: [-30, -50], path: [[-30, -50], [-16, -20], [-13, -7]], palette: [0x5a3a3a, 0xded2bc, 0x6a6a3a], height: 1.6,
      note: ours('Дворовая с вёдрами идёт от берега.', PEOPLE_BASIS + 'Откуда в усадьбе брали воду, не установлено; допущение.') },
    { id: 'barn-man', space: 'yard', dress: 'peasant-19c', pose: 'work', at: [-24, 18.2], turn: 0, palette: [0xd6caae, 0x5a5048, 0x9a3a2a], height: 1.68,
      note: ours('Работник чинит дверь амбара под соломенной крышей.', PEOPLE_BASIS + 'Амбар «деревянный, крытый соломой» восстановлен в 1964—1965 годах по строительной практике пушкинского времени (Бозырев, с. 76); работник — допущение.', at('bozyrev', 'с. 76', 'S')) },
    { id: 'herdsman', space: 'yard', dress: 'peasant-19c', pose: 'stand', at: [-44, -50.5], turn: 10, palette: [0x8a7a60, 0x4a4038, 0x6a2a22], height: 1.7,
      note: ours('Крестьянин на краю обрыва над Соротью.', PEOPLE_BASIS + BANK_BASIS, at('golubev', 'с. 388', 'S')) },
  ],
  weather: { cover: 0.78, falls: { kind: 'snow', k: 0.3 }, wind: { k: 0.5 }, snow: false,
    note: ours('Поздняя осень, первый снег, ветер над Соротью.', 'Суточной записи на 7 (19) ноября 1825 года нет: осень — по «19 октября» (ПСС, т. 2, кн. 1, с. 424), редкий снег — по времени года.') },
  gaps: [
    'Лица не изображены: Пушкин, Арина Родионовна, кучер Пётр — фигуры эпохи, не портреты.',
    'Дома, где писался «Борис Годунов», нет. Нынешний дом-музей — восстановление 1949 года на старом фундаменте; наш дом — ещё одна реконструкция: его размеры и окна не по обмерам, литографию Иванова 1837 года мы не видели.',
    'Когда и как погибли прежние постройки Михайловского, мы по доступным изданиям не подтвердили: сайт заповедника отсюда недоступен. В сцену это не вынесено.',
    'Беловик «Бориса Годунова» хранится не в Пушкинском Доме, а в Российской национальной библиотеке (бывшая Публичная). Листы на столе и в тетради — схема письма, не копия: факсимиле мы не видели.',
    '«Домик няни» — позднее имя бани у дома. По Пущину, комната няни была в самом доме, напротив комнаты Пушкина. Была ли Арина Родионовна няней Александра с младенчества, источники расходятся: Павлищева называет прежде неё другую няню, Ульяну.',
    'Грачей и других птиц в сцене не слышно: в звуковой схеме сцен нет слоя птиц.',
    'Суточной записи погоды на 7 (19) ноября 1825 года нет: поздняя осень дана по «19 октября», написанному тремя неделями раньше, а голые деревья — по обычному сроку листопада на этой широте; температура не указана.',
  ],
};
