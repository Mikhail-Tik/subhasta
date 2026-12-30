/* Фили, 1 (13) сентября 1812 года: совет в избе крестьянина Михаила Фролова, на котором Кутузов решил оставить Москву без боя и
   сберечь армию.

   Что держит сцену. Дата и восемь участников — по выписке из Журнала военных действий на 1 сентября, как её приводит В. М. Безотосный
   («Совет в Филях», PDF Бородинского музея-заповедника, с. 140—144); спор генералов — по воспоминаниям, которые он цитирует; слова
   Кутузова — только из донесения Александру I 4 (16) сентября. Изба известна по этюду Саврасова, писанному до пожара 1868 года
   (ГТГ, инв. 15100), и по истории музея «Кутузовская изба»; её размеров и внутреннего вида в 1812 году нет ни в одном источнике,
   поэтому изба, печь, красный угол и полати поставлены по общему устройству русской избы (БРЭ, «Русская печь») и названы
   реконструкцией. Картина А. Д. Кившенко (1880, ГРМ; 1882, ГТГ) следует роману Толстого: где сцена берёт у неё рассадку, это
   сказано.

   Исследование — data/research/fili-1812/research.md (21 декабря 2026 года): все факты там прочитаны в научных статьях, музейных
   записях и энциклопедии (отметка S). 22 декабря 2026 года по снимкам страниц archive.org прочитаны два печатных источника (отметка V):
   «Описание Отечественной войны 1812 года» А. И. Михайловского-Данилевского (ч. 2, 1840, с. 285—290 — созыв, состав, спор и решение совета;
   с. 374—375 — донесение Кутузова Александру I) и «Записки» А. П. Ермолова (ч. 1, 1865, с. 210—211 — час созыва и состав совета). */

import { campaignCoats } from './soldiers-1812';
import type { FabricPart, RoomScene, SkylineItem, Sourced, V2 } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';
import { moscowFrom } from './moscow-view-1812';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'S'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the izba, 1:1 (a reconstruction: no measure of the house of 1812 survives) ————
   x east, z south, y up; −z is north. The gable with three windows looks south on the village street; behind the living room (изба)
   are the сени, entered from the yard on the east side by a porch. */
const T = 0.26;                                   // a wall of hewn logs
const X0 = -4, X1 = 4, Z0 = -8, Z1 = 0;           // the living room's outer walls
const SZ = -11.6;                                 // the north wall of the сени
const EAVES = 2.95, CEIL = 2.6;                   // the top of the walls; the board ceiling inside
const SILL = 1.0, WIN = 0.72, DOOR = 1.85;        // the small windows of an izba and its low door
const OVER = 0.24;                                // the log ends left standing out past a corner

type Opening = [number, number, 'window' | 'door' | 'gap'];
/** A wall along x or z as pieces around its openings: [centre, width, kind] in metres along the wall. */
function wall(axis: 'x' | 'z', fixed: number, from: number, to: number, openings: Opening[], material: FabricPart['material'] = 'log', thick = T): FabricPart[] {
  const parts: FabricPart[] = [];
  const piece = (a: number, b: number, y0: number, y1: number, m: FabricPart['material'], th = thick, glow?: number, tint?: number) => {
    if (b - a < 0.01 || y1 - y0 < 0.01) return;
    const c = (a + b) / 2, len = b - a;
    const extra = { ...(glow ? { glow } : {}), ...(tint ? { tint } : {}) };
    parts.push(axis === 'x'
      ? { kind: 'box', at: [c, y0, fixed], size: [len, y1 - y0, th], material: m, ...extra }
      : { kind: 'box', at: [fixed, y0, c], size: [th, y1 - y0, len], material: m, ...extra });
  };
  let cursor = from;
  for (const [c, w, kind] of [...openings].sort((a, b) => a[0] - b[0])) {
    const a = c - w / 2, b = c + w / 2;
    piece(cursor, a, 0, EAVES, material);
    if (kind === 'window') {
      piece(a, b, 0, SILL, material);
      piece(a, b, SILL + WIN, EAVES, material);
      piece(a, b, SILL, SILL + WIN, 'glass', 0.04, 1);
      /* the window casing (наличник): sill, head and the two sides, standing proud of the logs */
      piece(a - 0.1, b + 0.1, SILL - 0.08, SILL, 'timber', thick + 0.1, undefined, 0xa88a66);
      piece(a - 0.1, b + 0.1, SILL + WIN, SILL + WIN + 0.14, 'timber', thick + 0.1, undefined, 0xa88a66);
      piece(a - 0.08, a, SILL, SILL + WIN, 'timber', thick + 0.08, undefined, 0xa88a66);
      piece(b, b + 0.08, SILL, SILL + WIN, 'timber', thick + 0.08, undefined, 0xa88a66);
    } else {
      piece(a, b, DOOR, EAVES, material);
      piece(a, b, 0, 0.12, 'timber', thick + 0.04);                                  // the high threshold
      if (kind === 'door') piece(a, b, 0.12, DOOR, 'timber', 0.06);
    }
    cursor = b;
  }
  piece(cursor, to, 0, EAVES, material);
  return parts;
}

const legs = (x: number, z: number, w: number, d: number, h: number, inset = 0.06): FabricPart[] =>
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => ({ kind: 'box' as const, at: [x + sx! * (w / 2 - inset), 0, z + sz! * (d / 2 - inset)] as [number, number, number], size: [0.07, h, 0.07] as [number, number, number], material: 'oak' as const, tint: 0x7a5a3c }));

/* the furniture: the stove in the north-west corner by the door, the red corner and its table opposite (south-east), benches along
   the walls, the armchair by the stove (after the painting) */
const stove = { x0: -3.74, x1: -1.55, z0: -7.74, z1: -5.6, h: 1.9 };
const table = { x: 2.1, z: -1.85, w: 1.9, d: 1.3, h: 0.78 };
const chair = { x: -0.8, z: -4.7 };
const EYE: [number, number, number] = [2.2, 1.7, -6.4];   // the room's first pose: from the door side across to the windows
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
const chairTurn = facing([chair.x, chair.z], [EYE[0], EYE[2]]);
/** a point in the chair's own axes (x across it, z back) set in the room */
const onChair = (x: number, z: number): [number, number] => {
  const a = (chairTurn * Math.PI) / 180;
  return [chair.x + Math.cos(a) * x + Math.sin(a) * z, chair.z - Math.sin(a) * x + Math.cos(a) * z];
};
const chairBack = onChair(0, 0.28);

/* the village: other izbas along the street (gables to it), their places ours */
const HOUSES: { x: number; z: number; turn: number; roof: 'thatch' | 'shingle' }[] = [
  { x: -40, z: -4, turn: 0, roof: 'thatch' }, { x: -24, z: -4, turn: 0, roof: 'thatch' }, { x: 26, z: -4, turn: 0, roof: 'thatch' },
  { x: 42, z: -4, turn: 0, roof: 'thatch' }, { x: -30, z: 22, turn: 180, roof: 'thatch' }, { x: -12, z: 22, turn: 180, roof: 'thatch' },
  { x: 10, z: 22, turn: 180, roof: 'thatch' }, { x: 30, z: 22, turn: 180, roof: 'thatch' },
];
const OUT: { x: number; z: number; w: number; d: number; turn: number }[] = [
  { x: -11, z: -21, w: 9, d: 5.5, turn: 90 },     // a barn behind the yards
  { x: 15, z: -25, w: 5, d: 4.5, turn: 0 },       // a bathhouse
];

/* ———— the country round the village (L-71): Moscow six kilometres to the east by its bearing, the fields and the woods about, the army's
   bivouac towards the Sparrow Hills — some thirty fires, their places ours ———— */
const HERE: V2 = [55.7395, 37.5137], PLAIN = -2;
const ROUND: SkylineItem[] = [
  { type: 'ground', bearing: [0, 359.9], distance: [300, 30000], base: PLAIN, tint: 0x7c8450 },
  ...moscowFrom(HERE, PLAIN),
  ...Array.from({ length: 30 }, (_, i): SkylineItem => {
    const u = (i * 0.618034) % 1, v = (i * 0.7548777) % 1, distance = 520 + 2100 * v ** 1.2;
    return { type: 'blaze', bearing: 112 + 92 * u, distance, base: PLAIN + distance * 0.004, size: 3 + distance * 0.003, height: 5 + distance * 0.003, wind: 290, lean: 8, seed: i + 1 };
  }),
];

/** the nearest of those fires, on the meadow behind the village: a log at each, two men on it, two or three on their feet, the muskets of
 *  every other fire stacked beside it (all the places ours; the road out of the village and the guns by it are left free) */
const NIGHT_FIRES: [number, number, number][] = [], LOGS: FabricPart[] = [], SEATED: [number, number, number][] = [], ROUND_FIRE: [number, number, number][] = [], STACKS: [number, number, number][] = [];
/** the first of them, inside the fence of the scene, with three living men at it: one sees their faces from the street */
const CAMP: [number, number] = [-27, 30.5];
LOGS.push({ kind: 'box', at: [CAMP[0], 0, CAMP[1] + 2], size: [2.2, 0.42, 0.34], turn: 0, material: 'log', tint: 0x6e5a42 });
for (let i = 0; NIGHT_FIRES.length < 44; i++) {
  const u = (i * 0.618034) % 1, v = (i * 0.7548777) % 1, tidy = (q: number): number => Math.round(q * 100) / 100;
  const z = tidy(43 + 130 * v ** 1.5), x = tidy((u - 0.5) * (120 + z));
  if (Math.abs(x - 3) < 13 || NIGHT_FIRES.some(([a, b]) => Math.hypot(a - x, b - z) < 9 + z * 0.03)) continue;
  const n = NIGHT_FIRES.length, way = n * 2.4, on = (b: number, d: number): [number, number, number] => [tidy(x + Math.sin(b) * d), tidy(z + Math.cos(b) * d), Math.round((b * 180) / Math.PI) % 360];
  NIGHT_FIRES.push([x, z, (n * 41) % 360]);
  const [lx, lz, turn] = on(way, 2.05), [sx, sz] = on(way, 1.93);
  LOGS.push({ kind: 'box', at: [lx, 0, lz], size: [2.2, 0.42, 0.34], turn, material: 'log', tint: 0x6e5a42 });
  for (const s of n % 4 ? [-0.45, 0.5] : [0.1]) SEATED.push([tidy(sx + Math.cos(way) * s), tidy(sz - Math.sin(way) * s), turn + ((n * 17) % 25) - 12]);
  for (let k = 0; k < 2 + (n % 2); k++) ROUND_FIRE.push(on(way + 1.6 + k * 1.35 + 0.3 * v, 1.6 + 0.6 * u));
  if (n % 2) STACKS.push(on(way + 0.95, 4.4));
}

const fabric: FabricPart[] = [
  ...LOGS,
  /* the ground: the meadow, the low rise of the Поклонная гора a kilometre to the south-south-west */
  { kind: 'box', at: [0, -0.06, 0], size: [900, 0.05, 900], material: 'grass' },
  { kind: 'mound', at: [-485, 0, 875], size: [900, 18, 700], material: 'grass' },
  { kind: 'mound', at: [320, 0, -420], size: [520, 9, 380], material: 'grass' },
  /* the floors and the ceilings of the room and the сени */
  { kind: 'box', at: [0, -0.02, (Z0 + Z1) / 2], size: [X1 - X0 - 2 * T, 0.04, Z1 - Z0 - 2 * T], material: 'board', tint: 0x9a7a58 },
  { kind: 'box', at: [0, -0.02, (SZ + 0.06 + Z0 + 0.1) / 2], size: [X1 - X0 - 0.12, 0.04, Z0 + 0.1 - SZ - 0.06], material: 'board', tint: 0x8a6a4a },
  { kind: 'box', at: [0, CEIL, (Z0 + Z1) / 2], size: [X1 - X0 - 2 * T, 0.08, Z1 - Z0 - 2 * T], material: 'board', tint: 0x8a6c50 },
  { kind: 'box', at: [0, CEIL, (SZ + Z0) / 2], size: [X1 - X0 - 0.24, 0.06, Z0 - SZ - 0.12], material: 'board', tint: 0x7a5e44 },
  /* the room's log walls: three windows to the street, one to the west, two to the yard; the door from the сени by the stove */
  /* the logs run on past the corners (рубка «в обло», с остатком) */
  ...wall('x', Z1 - T / 2, X0 - OVER, X1 + OVER, [[-2.0, 0.7, 'window'], [0, 0.7, 'window'], [2.0, 0.7, 'window']]),
  ...wall('z', X0 + T / 2, Z0 - OVER, Z1 + OVER, [[-2.2, 0.7, 'window']]),
  ...wall('z', X1 - T / 2, Z0 - OVER, Z1 + OVER, [[-4.6, 0.7, 'window'], [-1.9, 0.7, 'window']]),
  ...wall('x', Z0 + T / 2, X0 - OVER, X1 + OVER, [[-0.95, 0.9, 'gap']]),
  /* the сени: walls of boards, the door to the porch on the east, a small window on the west */
  ...wall('x', SZ + 0.06, X0, X1, [], 'board', 0.12),
  ...wall('z', X0 + 0.06, SZ + 0.12, Z0, [[-9.8, 0.5, 'window']], 'board', 0.12),
  ...wall('z', X1 - 0.06, SZ + 0.12, Z0, [[-9.7, 1.0, 'gap']], 'board', 0.12),
  ...[[X0, SZ], [X1, SZ]].map(([x, z]) => ({ kind: 'box' as const, at: [x!, 0, z!] as [number, number, number], size: [0.16, EAVES, 0.16] as [number, number, number], material: 'timber' as const })),
  /* the roof of тёс over the room and the сени, its gable end filled with boards; the whitewashed chimney through it */
  { kind: 'gable', at: [0, EAVES, (SZ + Z1) / 2], size: [8.9, 3.0, Z1 - SZ + 0.02], material: 'board', tint: 0x8a7a66 },
  { kind: 'gable', at: [0, EAVES, (SZ + Z1) / 2], size: [7.96, 2.68, Z1 - SZ + 0.06], material: 'board', tint: 0x9a7a58 },
  { kind: 'box', at: [-2.45, stove.h, -6.6], size: [0.55, 5.3 - stove.h, 0.55], material: 'plaster', tint: 0xe9e4d8 },
  /* the porch to the yard: a deck, two posts and its own small roof */
  { kind: 'box', at: [4.65, 0, -9.7], size: [1.3, 0.16, 1.7], material: 'board' },
  ...[-10.45, -8.95].map((z) => ({ kind: 'box' as const, at: [5.2, 0.16, z] as [number, number, number], size: [0.13, 2.25, 0.13] as [number, number, number], material: 'timber' as const })),
  { kind: 'gable', at: [4.65, 2.41, -9.7], size: [1.9, 0.7, 1.4], turn: 90, material: 'shingle' },

  /* the stove: a whitewashed block in the corner by the door; the sleeping shelf (полати) from it to the wall over the door, on a beam */
  { kind: 'box', at: [(stove.x0 + stove.x1) / 2, 0, (stove.z0 + stove.z1) / 2], size: [stove.x1 - stove.x0, stove.h, stove.z1 - stove.z0], material: 'plaster', tint: 0xeee9df },
  { kind: 'box', at: [(stove.x0 + stove.x1) / 2, stove.h, (stove.z0 + stove.z1) / 2], size: [stove.x1 - stove.x0 + 0.06, 0.06, stove.z1 - stove.z0 + 0.06], material: 'plaster', tint: 0xddd6c8 },
  { kind: 'box', at: [-0.25, 2.1, -6.99], size: [2.6, 0.06, 1.5], material: 'board', tint: 0x8a6a4a },
  { kind: 'box', at: [-0.25, 1.98, -6.24], size: [2.6, 0.12, 0.12], material: 'timber' },
  /* 2.14: the stove dressed (ours, after the common Russian stove — BRE, «Русская печь»): a moulded band at the height of the шесток,
     three печурки (niches for drying mittens and keeping small things) in its side to the room, the soot over its mouth fading upward on
     the whitewash, a wooden step at its side to climb onto it */
  { kind: 'box', at: [(stove.x0 + stove.x1) / 2, 0.8, (stove.z0 + stove.z1) / 2 + 0.02], size: [stove.x1 - stove.x0 + 0.05, 0.07, stove.z1 - stove.z0 + 0.05], material: 'plaster', tint: 0xddd6c8 },
  { kind: 'box', at: [(stove.x0 + stove.x1) / 2, 0, (stove.z0 + stove.z1) / 2 + 0.02], size: [stove.x1 - stove.x0 + 0.05, 0.12, stove.z1 - stove.z0 + 0.05], material: 'plaster', tint: 0xcfc7b8 },
  ...([[-7.25, 1.12], [-6.55, 1.12], [-6.9, 1.46]] as const).map(([z, y]): FabricPart => ({ kind: 'box', at: [stove.x1 + 0.004, y, z], size: [0.02, 0.17, 0.21], material: 'plaster', tint: 0x4a423a })),
  { kind: 'box', at: [(stove.x0 + stove.x1) / 2 + 0.15, 1.36, stove.z1 + 0.004], size: [0.66, 0.2, 0.012], material: 'plaster', tint: 0x6f675d },
  { kind: 'box', at: [(stove.x0 + stove.x1) / 2 + 0.15, 1.5, stove.z1 + 0.002], size: [0.9, 0.38, 0.012], material: 'plaster', tint: 0xa8a196 },
  { kind: 'box', at: [stove.x1 + 0.2, 0, -6.05], size: [0.38, 0.42, 0.5], material: 'board', tint: 0x7a5a3c },
  /* a shelf (полица) along the west wall over the bench, with what a household keeps on it: clay pots, a jug, a wooden bowl and a
     wooden scoop; ours */
  { kind: 'box', at: [X0 + T + 0.15, 1.82, -4.1], size: [0.3, 0.04, 2.2], material: 'board', tint: 0x7a5a3c },
  ...[-5.0, -3.2].map((z): FabricPart => ({ kind: 'box', at: [X0 + T + 0.08, 1.64, z], size: [0.16, 0.18, 0.05], material: 'board', tint: 0x6a4a2c })),
  ...([[-4.95, 0.24, 0.22], [-4.6, 0.19, 0.17], [-3.95, 0.2, 0.18]] as const).flatMap(([z, d, h]): FabricPart[] => [
    { kind: 'cylinder', at: [X0 + T + 0.15, 1.84, z], size: [d, h, d], material: 'plaster', tint: 0x8e5e3c },
    { kind: 'cylinder', at: [X0 + T + 0.15, 1.84 + h, z], size: [d * 0.78, 0.03, d * 0.78], material: 'plaster', tint: 0x7a4e30 },
  ]),
  { kind: 'cylinder', at: [X0 + T + 0.15, 1.84, -3.55], size: [0.15, 0.2, 0.15], material: 'plaster', tint: 0x6e7a6a },
  { kind: 'cylinder', at: [X0 + T + 0.15, 2.04, -3.55], size: [0.07, 0.08, 0.07], material: 'plaster', tint: 0x6e7a6a },
  { kind: 'cylinder', at: [X0 + T + 0.15, 1.84, -3.2], size: [0.26, 0.07, 0.26], material: 'oak', tint: 0x8a6a42 },
  /* the benches along the walls */
  { kind: 'box', at: [3.54, 0.4, -4.05], size: [0.4, 0.06, 7.1], material: 'board', tint: 0x9a7a58 },
  { kind: 'box', at: [0.84, 0.4, -0.46], size: [5.4, 0.06, 0.4], material: 'board', tint: 0x9a7a58 },
  { kind: 'box', at: [-3.54, 0.4, -2.95], size: [0.4, 0.06, 4.6], material: 'board', tint: 0x9a7a58 },
  ...[-7.2, -5.6, -4.0, -2.4, -0.9].map((z) => ({ kind: 'box' as const, at: [3.54, 0, z] as [number, number, number], size: [0.34, 0.4, 0.06] as [number, number, number], material: 'board' as const, tint: 0x7a5a3c })),
  ...[-1.6, 0, 1.6].map((x) => ({ kind: 'box' as const, at: [x, 0, -0.46] as [number, number, number], size: [0.06, 0.4, 0.34] as [number, number, number], material: 'board' as const, tint: 0x7a5a3c })),
  ...[-4.9, -2.95, -1.0].map((z) => ({ kind: 'box' as const, at: [-3.54, 0, z] as [number, number, number], size: [0.34, 0.4, 0.06] as [number, number, number], material: 'board' as const, tint: 0x7a5a3c })),
  /* the table of the red corner under a homespun cloth */
  { kind: 'box', at: [table.x, table.h - 0.05, table.z], size: [table.w, 0.05, table.d], material: 'oak', tint: 0x6a4a2c },
  { kind: 'box', at: [table.x, table.h - 0.17, table.z], size: [table.w - 0.2, 0.12, table.d - 0.2], material: 'oak', tint: 0x5e4026 },
  ...legs(table.x, table.z, table.w - 0.16, table.d - 0.16, table.h - 0.17),
  { kind: 'box', at: [table.x, table.h, table.z], size: [table.w + 0.04, 0.004, table.d + 0.04], material: 'cloth', tint: 0xe6dfcf },
  /* the armchair by the stove: seat, back, arms */
  { kind: 'box', at: [chair.x, 0, chair.z], size: [0.62, 0.42, 0.6], turn: chairTurn, material: 'oak', tint: 0x5a3a22 },
  { kind: 'box', at: [chairBack[0], 0.42, chairBack[1]], size: [0.62, 0.62, 0.07], turn: chairTurn, material: 'oak', tint: 0x5a3a22 },
  ...[-0.29, 0.29].map((x) => { const [px, pz] = onChair(x, 0.02); return { kind: 'box' as const, at: [px, 0.42, pz] as [number, number, number], size: [0.06, 0.24, 0.52] as [number, number, number], turn: chairTurn, material: 'oak' as const, tint: 0x5a3a22 }; }),
  /* the сени: a bench, a tub of water */
  { kind: 'box', at: [-1.6, 0.42, -11.25], size: [2.6, 0.06, 0.4], material: 'board', tint: 0x8a6a4a },
  ...[-2.7, -0.5].map((x) => ({ kind: 'box' as const, at: [x, 0, -11.25] as [number, number, number], size: [0.06, 0.42, 0.34] as [number, number, number], material: 'board' as const, tint: 0x6a4a30 })),
  { kind: 'cylinder', at: [2.9, 0, -11.0], size: [0.6, 0.62, 0.6], material: 'board', tint: 0x7a5a3c },

  /* the village: the neighbours' izbas, a barn, a bathhouse, all dressed */
  ...HOUSES.map((h) => ({ kind: 'box' as const, at: [h.x, 0, h.z] as [number, number, number], size: [7, 2.8, 8] as [number, number, number], turn: h.turn, material: 'log' as const,
    dress: { style: 'rus-wood' as const, floors: 1, bays: 2, roof: 'gable' as const, roofMaterial: h.roof, porch: false } })),
  ...OUT.map((o) => ({ kind: 'box' as const, at: [o.x, 0, o.z] as [number, number, number], size: [o.w, 2.5, o.d] as [number, number, number], turn: o.turn, material: 'log' as const,
    dress: { style: 'rus-wood' as const, floors: 1, bays: 0, roof: 'gable' as const, roofMaterial: 'thatch' as const, porch: false } })),
];

const PEOPLE = 'Лицо, рост и приметы — по портрету эпохи (см. «Облик +»). Мундир — генеральский по листу Висковатова (ч. 10, рис. 1307): тёмно-зелёный, красный воротник с золотом, эполеты, шарф, белые лосины, ботфорты; ордена не показаны. ';
const UNIFORM = () => at('viskovatov-10', 'рис. 1307 «Штаб-офицер и генерал гренадерских полков, 1807–1811»');
const GRENADIER = 'Фигура эпохи, не портрет. Шинель, кивер с гренадой и султаном, белые перевязи, ранец и ружьё со штыком — по листу Висковатова «Гренадер, 1809» (ч. 10, рис. 1314); красный воротник — по указу 1 ноября 1807 года (с. 209). Что на шинели воротник того же цвета, что на мундире, и что у избы стоял караул, — наши допущения. ';
const RESTING = 'Фигура эпохи, не портрет. Ружьё, ранец и перевязи сложены рядом; у кого на голове фуражная шапка, вынул её из ранца. Кто стоял биваком у самой деревни и о чём говорили у огня, источники не говорят.';
const PACK = () => [at('viskovatov-10', 'рис. 1314 «Гренадер, 1809»; с. 211 (что лежит в ранце)'), at('volkonsky', 'с. 142')];
const SOLDIER = () => [at('viskovatov-10', 'рис. 1314 «Гренадер, 1809»'), at('viskovatov-10', 'с. 209 (указ 1 ноября 1807 г.), с. 211 (гренада, 1808)', 'V')];
/* 2.14: a horse tied beside a cart, facing the way the cart faces (its right side, a little ahead) */
const beside = (cs: [number, number, number][]): [number, number, number][] => cs.map(([x, z, t]) => {
  const a = (t * Math.PI) / 180;
  return [x + Math.cos(a) * 1.5 - Math.sin(a) * 0.6, z - Math.sin(a) * 1.5 - Math.cos(a) * 0.6, t];
});
const FILI_CARTS: [number, number, number][] = [[-24, 10.2, 92], [-31, 11, 86], [30, 10, 95], [17, 12.6, 80], [-46, 9.6, 90]];
const VILLAGE = 'Допущение по облику подмосковной деревни: описания Филей 1812 года и плана деревни мы не нашли.';

export const fili1812: RoomScene = {
  schemaVersion: '2.18',
  id: 'fili-1812',
  place: 'Фили',
  title: 'Фили: оставить Москву, сберечь армию',
  year: 1812,
  date: '1812-09-13',
  hour: 17.75,
  lat: 55.7395,
  lng: 37.5137,
  north: 0,
  calendar: 'julian',
  dateLine: '1 (13) сентября 1812 года, вечер',
  person: { name: 'Михаил Илларионович Кутузов', life: 'главнокомандующий русскими армиями' },
  lede: once('1 (13) сентября 1812 года, деревня Фили под Москвой. В избе крестьянина Михаила Фролова Кутузов собрал генералов: дать бой у стен Москвы или отступить?',
    'Дата и совет — по журналу военных действий на 1 сентября (Безотосный, с. 140); имя хозяина — по музею-панораме и статье Безотосного, документа 1812 года с этим именем мы не видели.',
    at('bezotosny', 'с. 140—141'), at('panorama-history', 'история музея')),
  spaces: [
    { id: 'izba', name: 'Изба Фролова', kind: 'interior', bounds: [X0 + T + 0.24, X1 - T - 0.24, Z0 + T + 0.24, Z1 - T - 0.2], ceiling: CEIL,
      blocks: [[stove.x0, stove.x1 + 0.05, stove.z0, stove.z1 + 0.05], [stove.x1, stove.x1 + 0.42, -6.33, -5.77], [table.x - table.w / 2 - 0.05, table.x + table.w / 2 + 0.05, table.z - table.d / 2 - 0.05, table.z + table.d / 2 + 0.05],
        [3.3, X1, Z0, Z1], [-2.0, X1, -0.7, Z1], [X0, -3.3, -5.3, -0.6], [chair.x - 0.42, chair.x + 0.42, chair.z - 0.42, chair.z + 0.42]],
      eye: EYE, aim: [-0.4, 1.05, -1.8], fov: 62,
      doors: [{ to: 'seni', at: [-0.95, -7.3], label: 'В сени' }] },
    { id: 'seni', name: 'Сени', kind: 'interior', bounds: [X0 + 0.4, X1 - 0.4, SZ + 0.4, Z0 - 0.35], ceiling: CEIL - 0.05,
      blocks: [[-2.95, -0.25, SZ, -11.0], [2.55, 3.25, -11.35, -10.65]],
      /* U-19 (25 Dec): the entry a step towards the middle of the room, so that a turn of the head does not stop at a wall an arm away (the repeat walk, shots/investor-walk/after/) */
      /* Z-9. Допущение. В створе открытой двери виден совет, чуть левее печи. */
      eye: [-1.32, 1.7, -10], aim: [-0.16, 1.02, -4.2], fov: 62,
      doors: [{ to: 'izba', at: [-0.95, -8.6], label: 'В избу' }, { to: 'street', at: [3.3, -9.7], label: 'На крыльцо, на улицу' }] },
    { id: 'street', name: 'Улица деревни Фили', kind: 'street', bounds: [-60, 60, -36, 40], ceiling: 60,
      blocks: [[X0 - 0.3, X1 + 0.3, SZ - 0.3, Z1 + 0.3],
        ...HOUSES.map((h): [number, number, number, number] => [h.x - 3.8, h.x + 3.8, h.z - 4.3, h.z + 4.3]),
        ...OUT.map((o): [number, number, number, number] => { const [hw, hd] = o.turn === 90 ? [o.d / 2, o.w / 2] : [o.w / 2, o.d / 2]; return [o.x - hw - 0.3, o.x + hw + 0.3, o.z - hd - 0.3, o.z + hd + 0.3]; })],
      /* Вход виден с улицы, часовой остаётся сбоку. Точка осмотра — допущение. */
      eye: [12, 1.7, -12.9], aim: [3.95, 1.38, -9.74], fov: 58,
      doors: [{ to: 'seni', at: [4.6, -9.7], label: 'На крыльцо — в избу' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'moscow-from-fili-1812', proxy: 720, visibility: 14000, items: ROUND }],
    measure: once('«Самая большая крестьянская изба» деревни, «не примечательная своей архитектурой»: так пишет Третьяковская галерея по этюду Саврасова, сделанному до пожара 1868 года.',
      'Запись ГТГ об этюде А. К. Саврасова «Кутузовская изба в Филях» (не позднее 1867 года, инв. 15100); самого этюда мы не видели. Плана, размеров и описания комнат избы 1812 года нет.',
      at('tretyakov-savrasov', 'запись ГТГ, инв. 15100')),
    reconstructed: [
      'Размер избы (8 × 8 м, с сенями 11,6 м в длину), высота стен (2,95 м) и кровли (3 м), число и места окон, крыльцо сбоку — наше допущение: обмеров нет, этюда Саврасова мы не видели.',
      'Печь «по-белому», с трубой, у двери в северо-западном углу, красный угол напротив, полати над входом — по общему устройству избы (БРЭ, «Русская печь»), не по описанию дома Фролова.',
      'Стол, лавки и кресло — их облик и места наши; кресло Кутузова у печи — по картине Кившенко, которая следует роману Толстого.',
      'Пояс печи, печурки, копоть над устьем, приступок, полица с горшками, кувшином и миской — по общему устройству избы, не по описанию дома Фролова.',
      'Соседние избы и их кровли, амбар, баня, колодец, сады и улица — схема подмосковной деревни: плана Филей 1812 года мы не знаем.',
      'Москва на востоке поставлена по пеленгу и расстоянию от деревни: до Кремля 6,6 км. Координаты приблизительные, по справочнику не сверены; Кремль и Новодевичий монастырь — схема, прочие церкви и дома — тип, их места наши. Видел ли её кто из участников совета прямо с деревенской улицы, источники не говорят.',
      'Поля и перелески вокруг деревни наши: плана местности 1812 года у сцены нет. Что армия отошла «на Поклонную гору к Филям», записал в дневнике Волконский (с. 142); где горели её костры, он не пишет: огни и люди за деревней и дымы бивака дальше, к Воробьёвым горам, поставлены нами.',
      'Поклонная гора стоит приблизительно, в километре к юго-юго-западу (азимут 209°), по координатам исследовательской базы, которые не сверены по справочнику; её высота наша.',
      'Час — закат, без четверти шесть по местному солнечному времени, между двумя версиями начала совета; ясный тихий вечер — по записям следующего дня, 2 (14) сентября.',
    ],
  },
  items: [
    {
      id: 'map', name: 'Карта окрестностей Москвы', shape: 'fili-map', space: 'izba', at: [table.x + 0.15, table.h + 0.004, table.z - 0.05], lenses: ['history', 'science'], feel: 'paper',
      caption: once('Беннигсен выбрал позицию между Филями и Воробьёвыми горами, у самых стен Москвы. На совете решали: драться здесь или уходить.',
        'Позиция Беннигсена — по порталу «История.РФ» (РВИО). Какой картой пользовались в избе, не записано: на столе наша схема — Москва-река, Камер-Коллежский вал, Смоленская дорога; открытые карты окрестностей XVIII века есть во Французской национальной библиотеке (карта Махаева).',
        at('histrf', 'статья «Совет в Филях»'), at('bnf-makhaev', 'GE DD-2987 (3044 B)')),
      detail: once('После совета Кутузов приказал: обозам тотчас идти на Рязанскую дорогу, за ними, после полуночи, — артиллерии, потом пехоте и коннице.',
        'Приказ — по Михайловскому-Данилевскому (ч. 2, 1840, с. 292), орфография осовременена. Перед тем, оставшись один, Кутузов ходил по избе; на вопрос офицера, двадцать лет бывшего при нём, «Где же мы остановимся?» он ударил по столу: «…доведу я проклятых французов… до того, что они будут есть лошадиное мясо!» (с. 291—292); хроника Фонда Наполеона, не называя источника, даёт свои часы: артиллерия в 11 часов ночи, пехота в 3 часа утра. Рязанскую дорогу Кутузов назвал на совете (там же, с. 290); путь — по БРЭ и дневнику Волконского.',
        at('fn-chrono', '13—14 septembre'), at('md-1840', 'ч. 2, с. 290, 292', 'V'), at('bre-1812', 'статья'), at('volkonsky', 'с. 143')),
      action: { verb: 'Провести путь отступления', done: 'Через Москву — на Рязанскую дорогу', states: 2 },
    },
    {
      id: 'journal', name: 'Журнал военных действий', shape: 'fili-journal', space: 'izba', at: [table.x - 0.55, table.h + 0.004, table.z + 0.22], turn: 12, lenses: ['history'], feel: 'paper',
      caption: yes('Решение, от которого зависела Москва, — и ни строчки протокола. Журнал военных действий на 1 сентября называет лишь восемь фамилий.',
        at('bezotosny', 'с. 140'), at('md-1840', 'ч. 2, с. 286', 'V'), at('rm-kivshenko', 'запись музея о картине')),
      detail: yes('Кутузов, Беннигсен, Барклай де Толли, Дохтуров, Коновницын, Остерман-Толстой, Ермолов, Толь. Раевского и Уварова журнал не называет — их называют Ермолов в «Записках» и Михайловский-Данилевский.',
        at('bezotosny', 'с. 140—141'), at('ermolov-1865', 'ч. 1, с. 211', 'V'), at('md-1840', 'ч. 2, с. 285', 'V')),
      action: { verb: 'Раскрыть журнал', done: 'Запись на 1 сентября', states: 2 },
    },
    {
      id: 'candles', name: 'Свечи', shape: 'fili-candles', space: 'izba', at: [table.x + 0.62, table.h + 0.004, table.z + 0.42], lenses: ['science', 'society'], feel: 'metal',
      caption: ours('Свечей у совета никто не описал. Но совет «продолжался долго», и двери избы отворились «во мраке вечера».',
        'Михайловский-Данилевский, ч. 2 (1840), с. 290, по снимку страницы. Созвать генералов велели «часу в пятом» (там же, с. 285), по «Запискам» Ермолова — «к восьми часам вечера» (ч. 1, 1865, с. 210). Свечи, подсвечники и их число — наше допущение.',
        at('md-1840', 'ч. 2, с. 285, 290', 'V'), at('ermolov-1865', 'ч. 1, с. 210', 'V'), at('bezotosny', 'с. 142')),
      detail: once('«В ночной темноте трудно различать войска, скрытые в глубоких рвах», — так Барклай, по Михайловскому-Данилевскому, отвечал Беннигсену, звавшему в атаку.',
        'Официальная история 1840 года пересказывает спор по донесениям участников: протокола совета не вели (там же, с. 286). Цитата — в современной орфографии.',
        at('md-1840', 'ч. 2, с. 288', 'V')),
      action: { verb: 'Зажечь свечи', done: 'Свечи горят', states: 2 },
    },
    {
      id: 'icons', name: 'Красный угол', shape: 'fili-icons', space: 'izba', at: [X1 - T - 0.22, 1.72, Z1 - T - 0.22], turn: 45, lenses: ['art', 'society'], feel: 'wood',
      caption: ours('Красный угол — напротив печи: иконы, семейные ценности, почётное место за столом. Здесь стоит и стол совета.',
        'Устройство избы — по статье БРЭ «Русская печь»; иконы избы Фролова не описаны, их вид наш.', at('bre-pech', 'статья')),
      detail: once('Сегодня музей «Кутузовская изба» встречает гостей «крестьянским домом с образами в красном углу, с настоящей русской печкой».',
        'Пресс-релиз музея-панорамы (2025): так музей ставит экспозицию; на чём она основана, не сказано.', at('panorama-press', 'пресс-релиз 2025 года')),
      action: { verb: 'Затеплить лампаду', done: 'Лампада теплится', states: 2 },
    },
    {
      id: 'pech', name: 'Русская печь', shape: 'fili-pech', space: 'izba', at: [(stove.x0 + stove.x1) / 2 + 0.15, 0, stove.z1 + 0.01], turn: 180, lenses: ['society', 'science', 'art'], feel: 'clay',
      caption: ours('Печь ставили ближе к двери, в угол. На её верху, «лежанке», спали старики и дети, к стене под потолком настилали полати.',
        'По статье БРЭ «Русская печь»; печь избы Фролова не описана: «белая», с трубой, — наше допущение для самой большой избы деревни.', at('bre-pech', 'статья')),
      detail: yes('«Уже с 19 в. печи „по-чёрному“ считались атрибутом бедности и „некультурности“», — пишет энциклопедия: у «белой» печи дым уходит в трубу.',
        at('bre-pech', 'статья')),
      action: { verb: 'Открыть заслонку', done: 'В устье — угли', states: 2 },
    },
    {
      id: 'musket', name: 'Ружьё образца 1808 года', shape: 'fili-musket', space: 'seni', at: [-1.65, 0.484, -11.22], lenses: ['history', 'science'], feel: 'metal',
      caption: yes('Со штыком ружьё выше солдата: 189 см. Пехотное ружьё образца 1808 года, калибр 17,78 мм, без штыка — 4,4 кг.',
        at('pink', 'статья; по Федорову (1911)')),
      detail: yes('В 1812 году Тульский оружейный завод вместе с частными фабрикантами сделал около 127 000 ружей; переделывали и трофейные.',
        at('pink', 'статья; по Бескровному (1973)')),
      action: { verb: 'Примкнуть штык', done: 'Штык примкнут', states: 2 },
    },
    {
      id: 'kiver', name: 'Кивер гренадера', shape: 'fili-kiver', space: 'seni', at: [-0.6, 0.481, -11.25], turn: 160, lenses: ['history', 'art'], feel: 'cloth',
      caption: yes('С 1 января 1812 года кивера новой формы: ниже прежних, расширенные кверху, с вогнутыми боками и медной чешуёй на ремнях.',
        at('viskovatov-10', 'с. 218', 'V')),
      detail: yes('У гренадер спереди медная граната «о трёх огнях», шнуры у рядовых совсем белые, репеёк в первой гренадерской роте красный.',
        at('viskovatov-10', 'с. 211, 213, 216', 'V')),
      action: { verb: 'Вставить султан', done: 'Чёрный волосяной султан, 9½ вершков', states: 2 },
    },
    {
      /* B-56: off the floor, onto the bench under the greatcoat roll on its peg, its back to the wall */
      id: 'ranets', name: 'Ранец солдата', shape: 'fili-ranets', space: 'seni', at: [-2.66, 0.481, -11.22], turn: 180, lenses: ['society', 'history'], feel: 'cloth',
      caption: yes('По положению 1808 года в ранце — две рубахи, портянки, фуражная шапка, 12 кремней, щётки, вакса и сухари на три дня.',
        at('viskovatov-10', 'с. 211', 'V')),
      detail: yes('С манеркой и летними панталонами ранец весил 25 фунтов, около 10 кг. Ранцы чёрные кожаные, на двух белых лосиных ремнях.',
        at('viskovatov-10', 'с. 210—211', 'V')),
      action: { verb: 'Развязать ранец', done: 'Всё, что несёт солдат', states: 2 },
    },
    {
      id: 'skatka', name: 'Шинель скаткой', shape: 'fili-skatka', space: 'seni', at: [-2.75, 0.7, -11.5], turn: 180, lenses: ['history', 'society'], feel: 'cloth',
      caption: yes('Шинель солдаты скатывают и носят через левое плечо, а концы связывают у правого бока белым ремнём.',
        at('viskovatov-10', 'с. 211', 'V')),
      detail: yes('Так велено 14 июля 1808 года. Ширину скатки, 3½ вершка, около 15 см, назначили 20 апреля 1809 года.',
        at('viskovatov-10', 'с. 211, 213', 'V')),
      action: { verb: 'Раскатать шинель', done: 'Шинель висит на колышке', states: 2 },
    },
    {
      id: 'bicorne', name: 'Офицерская двууголка', shape: 'fili-bicorne', space: 'izba', at: [X0 + T + 0.2, 0.46, -1.7], turn: 90, lenses: ['history', 'art'], feel: 'cloth',
      caption: yes('Двууголка сменила громоздкую треуголку. Правее центра — чёрная шёлковая кокарда, над ней — султан из чёрных петушиных перьев.',
        at('smolensk-hat', 'запись музея')),
      detail: yes('Такую шляпу полковника Е. А. Реада, участника Бородинского сражения, хранит Смоленский исторический музей: 24 × 53 × 17 см, кожа, ткань, металл.',
        at('smolensk-hat', 'запись музея')),
    },
    {
      id: 'afisha', name: 'Афиша Ростопчина', shape: 'fili-afisha', space: 'izba', at: [X0 + T + 0.2, 0.46, -3.3], turn: 86, lenses: ['history', 'society'], feel: 'paper',
      caption: yes('Ростопчин 31 августа обещал москвичам: «Я завтра рано еду к светлейшему князю, чтобы с ним переговорить, действовать…»',
        at('rostopchin', '№ XVI, с. 48', 'V')),
      detail: once('Волконский записал 1 сентября: армия уходит, «не дав под Москвою ни единого сражения, что обещали жителям».',
        'Дневник Д. М. Волконского (1990, с. 143), одно прочтение электронной копии; что листок лежал в избе, — наше допущение.', at('volkonsky', 'с. 143')),
      action: { verb: 'Сложить листок', done: 'Листок сложен', states: 2 },
    },
    {
      id: 'order', name: 'Повеление калужскому губернатору', shape: 'fili-order', space: 'izba', at: [table.x + 0.72, table.h + 0.004, table.z - 0.38], turn: 80,
      lenses: ['history', 'society'], feel: 'paper',
      caption: once('Отход на Рязань Кутузов готовил заранее: ещё 29 августа он велел калужскому губернатору слать транспорты на Рязанскую дорогу.',
        'Записки А. П. Ермолова (1865), с. 210: «…и 29-го числа Августа им подписано повеление Калужскому Губернатору о направлении транспортов с продовольствием из Калуги на Рязанскую дорогу»; орфография осовременена. Самого документа мы не видели: лист на столе наш.',
        at('ermolov-1865', 'с. 210', 'V')),
      detail: once('«Распорядись продовольствием», — велел Кутузов Ланскому после совета. «Но куда мы идём?» — «На Рязанскую дорогу». — «Трудно подвезти туда запасы: они все около Калуги».',
        'Михайловский-Данилевский, ч. 2, с. 292, орфография осовременена. Ермолов считал: «Не у преддверия Москвы можно было помышлять о бое», на укрепления не хватало времени (Записки, с. 210); путь из Москвы — слова Кутузова на совете (Михайловский-Данилевский, ч. 2, с. 290).',
        at('md-1840', 'ч. 2, с. 290, 292', 'V'), at('ermolov-1865', 'с. 210', 'V')),
      action: { verb: 'Сложить пакет', done: 'Пакет запечатан', states: 2 },
    },
  ],
  quest: {
    title: 'Решение в Филях',
    steps: [
      { prompt: 'Кто сидел за этим столом? Раскройте журнал военных действий.', need: { item: 'journal', state: 1 },
        reveal: yes('Журнал на 1 сентября называет восьмерых: Кутузова, Беннигсена, Барклая де Толли, Дохтурова, Коновницына, Остермана-Толстого, Ермолова и Толя.',
          at('bezotosny', 'с. 140')) },
      { prompt: 'Почему нельзя драться здесь? Проведите по карте путь армии.', need: { item: 'map', state: 1 },
        reveal: yes('Д. М. Волконский в тот же вечер: «…на Поклонной горе драться нельзя, а неприятель послал в обход на Москву. Барклай предложил первой, чтобы отступить всей армии по Резанской дороге через Москву».',
          at('volkonsky', 'запись о 1 сентября, с. 143')) },
      { prompt: 'Совет затянулся. Зажгите свечи.', need: { item: 'candles', state: 1 },
        reveal: yes('Голоса разделились почти поровну, с перевесом за сражение. Кутузов решил иначе: Москву оставить, армию сберечь.',
          at('bezotosny', 'с. 143 (по Тотфалушину, 1991)'), at('md-1840', 'ч. 2, с. 288: с Беннигсеном — Дохтуров, Уваров, Коновницын, Ермолов; с Барклаем — Остерман и Толь', 'V'), at('bre-kutuzov', 'статья')) },
    ],
    finale: once('«С потерею Москвы не потеряна Россия… Знаю, что ответственность обрушится на меня, но жертвую собою для блага Отечества». Встав со стула, Кутузов прибавил: «Приказываю отступать».',
      'Так заключение совета передаёт официальная история А. И. Михайловского-Данилевского (1840), служившего в 1812 году при Кутузове; в списке совета его нет, протокола не вели (с. 285—286), спор записан по донесениям и запискам участников. Цитата сокращена, орфография современная.',
      at('md-1840', 'ч. 2, с. 290', 'V')),
  },
  eggs: [
    { id: 'malasha', item: 'pech', title: 'Малаша на печи',
      reveal: once('В «Войне и мире» совет видит с печи шестилетняя Малаша. Это персонаж романа: настоящей девочки источники не знают.',
        'Только роман Л. Н. Толстого и картина А. Д. Кившенко, которая ему следует; Третьяковская галерея называет Малашу «вымышленным персонажем».',
        at('tretyakov-kivshenko', 'запись ГТГ, инв. 1777')) },
    { id: 'barclay', item: 'icons', title: 'Барклай в красном углу',
      reveal: once('На картине Кившенко Барклай сидит в красном углу «в соответствии с текстом Толстого». Рассадку совета документы не записали.',
        'Запись ГТГ о повторении 1882 года (инв. 1777); первый вариант 1880 года — в Русском музее (Ж-4176). Плана рассадки нет ни в журнале, ни в прочитанных воспоминаниях.',
        at('tretyakov-kivshenko', 'запись ГТГ, инв. 1777'), at('rm-kivshenko', 'Ж-4176')) },
    { id: 'ostermann', item: 'map', title: '«Может ли он удостоверить в успехе?»',
      reveal: once('Остерман-Толстой спросил Беннигсена, может ли тот «удостоверить в успехе» атаки. Волконский тем же вечером: «Остерман неожиданно был того же мнения противу Бенигсена и многих».',
        'Спор — по четырём рассказам участников, которые сводит Безотосный (с. 143, сноска 17); слова — пересказ. Запись Волконского — дневник 1 сентября, с чужих слов.',
        at('bezotosny', 'с. 143'), at('volkonsky', 'с. 143')) },
  ],
  horizon: {
    then: yes('После Бородина армия отходит к Москве. 1 (13) сентября в Филях Кутузов решает оставить город без боя и сохранить армию.',
      at('bezotosny', 'с. 140, 144'), at('bre-kutuzov', 'статья')),
    today: {
      ...yes('Изба сгорела в июне 1868 года. В 1887 году её воссоздали по проекту архитектора Д. М. Струкова; теперь «Кутузовская изба» на Кутузовском проспекте, 38, — филиал музея-панорамы «Бородинская битва».',
        at('tretyakov-savrasov', 'запись ГТГ, инв. 15100'), at('panorama-history', 'хронология: 1887'), at('panorama-press', 'пресс-релиз 2025 года'), at('histrf', 'статья «Совет в Филях»')),
      asof: '2026-12-21',
    },
    vector: {
      forecast: yes('«…вступление неприятеля в Москву не есть еще покорение России», — Кутузов Александру I, 4 (16) сентября 1812 года, через три дня после совета.',
        at('md-1840', 'ч. 2, с. 374—375: текст донесения, привезённого полковником Мишо', 'V'), at('kutuzov-report', 'дата — Безотосный, с. 144, сноска 22')),
      outcome: yes('7 (19) октября 1812 года Наполеон во главе основных сил Великой армии оставил Москву.',
        at('panorama-maloyaroslavets', 'раздел «…Где остановилось завоевание мира…»', 'V')),
    },
  },
  sametime: [
    { id: 'rostopchin', date: '1812-09-13', place: 'Днём, у Кутузова',
      line: once('Днём Ростопчин сказал Ермолову: «Если без боя оставите вы Москву, то вслед за собою увидите её пылающую!»',
        'Записки А. П. Ермолова (1865), с. 209 — слова Ростопчина в пересказе Ермолова; орфография осовременена.', at('ermolov-1865', 'с. 209', 'V')) },
    { id: 'mozhaisk', date: '1812-09-12', place: 'Можайск',
      line: once('Наполеон стоит в Можайске до 31 августа (12 сентября); его бюллетень помечен «Mojaïsk, 12 septembre 1812».',
        'Хроника Фонда Наполеона.', at('fn-chrono', '12 septembre')) },
    { id: 'davydov', date: '1812-09-13', place: 'Смоленская губерния, тыл неприятеля',
      line: once('В эти дни Денис Давыдов в тылу французов: «В каждом селении ворота были заперты; при них стояли стар и млад с вилами, кольями, топорами…»',
        'Д. В. Давыдов, «Дневник партизанских действий 1812 года»; записки обработаны автором после войны, день дан приблизительно.', at('davydov', 'с. 162')) },
    { id: 'firemen', date: '1812-09-14', place: 'Москва',
      line: once('В ночь на 2 (14) сентября Ростопчин выводит из Москвы пожарную команду — больше двух тысяч человек.',
        'Хроника Фонда Наполеона; документа, на котором она основана, хроника не называет.', at('fn-chrono', 'nuit du 13-14 septembre')) },
    { id: 'moscow', date: '1812-09-14', place: 'Москва',
      line: yes('«Итак, 2-го город без полицыи, наполнен мародерами, кои все начали грабить…» — Волконский о Москве наутро после совета.',
        at('volkonsky', 'запись о 2 сентября, с. 143')) },
    { id: 'hill', date: '1812-09-14', place: 'Холм у моста через Москву-реку',
      line: once('2 (14) сентября около двух часов дня штаб IV корпуса с высокого холма у реки видит Москву: «тысячу золочёных и круглых колоколен».',
        'Э. Лабом, «Relation circonstanciée de la campagne de Russie» (1814), один очевидец, перевод редакции: «l\'état-major, vers les deux heures, s\'établit sur une haute colline, d\'où nous aperçûmes, par un temps superbe, un millier de clochers dorés et arrondis» — пока IV корпус строил мост через Москву-реку; это не Поклонная гора.', at('labaume', 'p. 178')) },
  ],
  sound: [
    { id: 'wind', space: '*', gain: 0.35, note: ours('Тихий вечерний ветер над деревней, глуше за стенами.', 'Ясный тихий вечер — по записям следующего дня (Лабом); суточной записи погоды на 1 (13) сентября нет, звук синтезирован.') },
    { id: 'crowd', space: 'street', gain: 0.3, note: ours('Гул армейского бивака за деревней.', '«Отступают все войска на Поклонную гору к Филям» (дневник Волконского, 1 сентября); звук синтезирован.', at('volkonsky', 'с. 142')) },
    { id: 'crowd', space: 'izba', gain: 0.18, note: ours('Негромкие голоса совета.', 'О чём спорили, известно по воспоминаниям (Безотосный, с. 142—143); слов не разобрать, звук синтезирован.', at('bezotosny', 'с. 142—143')) },
    { id: 'steps', space: 'street', gain: 0.35, note: ours('Шаги по сухой земле улицы.', 'Сухая погода — по записям 2 (14) сентября; звук синтезирован.') },
  ],
  sources: [
    { id: 'bezotosny', sourceType: 'academic_monograph', host: 'museum', authorOrInstitution: 'В. М. Безотосный; Государственный Бородинский военно-исторический музей-заповедник',
      title: 'Совет в Филях (статья; выходные данные сборника в файле не напечатаны)', url: 'https://www.borodino.ru/wp-content/uploads/2021/12/13-Bezotosnyj.pdf',
      note: 'Выписка из Журнала военных действий на 1 сентября — с. 140; ссылки статьи: Кутузов. Сб. документов, т. IV, ч. 1 (1954), с. 220—221; Записки А. П. Ермолова (1991), с. 200—205; Беннигсен, Письма (1912), с. 79—82; Тотфалушин (1991), с. 105.' },
    { id: 'kutuzov-report', sourceType: 'archival_doc', host: 'museum', authorOrInstitution: 'М. И. Кутузов', year: 1812,
      title: 'Донесение Александру I из д. Жилино, 4 (16) сентября 1812 г. — цит. по статье В. М. Безотосного «Совет в Филях»',
      url: 'https://www.borodino.ru/wp-content/uploads/2021/12/13-Bezotosnyj.pdf',
      note: 'Сноска 22 статьи: Бумаги, относящиеся до Отечественной войны 1812 года, собранные и изданные П. И. Щукиным. Ч. I. М., 1897. С. 95. Издание документов при проверке не открывалось.' },
    { id: 'volkonsky', sourceType: 'memoir', host: 'library', authorOrInstitution: 'Д. М. Волконский', year: 1990,
      title: 'Дневник. 1812—1814 гг. // 1812 год… Военные дневники / Сост. А. Г. Тартаковский. М.: Советская Россия, 1990',
      note: 'Прочитано в электронной копии издания с отметками его страниц; узел копии не в белом списке, поэтому ссылка не ставится. С печатным экземпляром не сверено.' },
    { id: 'histrf', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Российское военно-историческое общество, портал «История.РФ»',
      title: 'Краткий курс истории. Совет в Филях', url: 'https://history.ru/read/articles/kratkii-kurs-istorii-soviet-v-filiakh' },
    { id: 'bre-kutuzov', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Большая российская энциклопедия',
      title: 'Кутузов Михаил Илларионович', url: 'https://bigenc.ru/c/kutuzov-mikhail-illarionovich-081731' },
    { id: 'bre-1812', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Большая российская энциклопедия',
      title: 'Отечественная война 1812', url: 'https://bigenc.ru/c/otechestvennaia-voina-1812-30a318' },
    { id: 'bre-pech', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Большая российская энциклопедия',
      title: 'Русская печь', url: 'https://bigenc.ru/c/russkaia-pech-bfcc41' },
    { id: 'fn-chrono', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Fondation Napoléon (H. Davey-Wright; trad. I. Delage)', year: 2012,
      title: '1812 La Campagne de Russie : 2 : De Borodino à Moscou (chronologie)',
      url: 'https://www.napoleon.org/histoire-des-2-empires/chronologies/1812-la-campagne-de-russie-2-de-borodino-a-moscou/' },
    { id: 'panorama-history', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Музей-панорама «Бородинская битва»',
      title: 'История музея: хронология «Кутузовской избы» (1883, 1886, 1887, 1912, 1953, 2012)', url: 'https://www.1812panorama.ru/museum/history' },
    { id: 'panorama-press', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Музей-панорама «Бородинская битва»', year: 2025,
      title: 'Музей «Кутузовская изба». Изба Военного Совета. Начало XIX века. Пресс-релиз', url: 'http://1812panorama.ru/sites/default/files/KI-press-2025.pdf' },
    { id: 'panorama-class', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Музей-панорама «Бородинская битва»',
      title: 'Кутузовская изба. Всякий дом хозяином держится (музейное занятие)', url: 'http://1812panorama.ru/visitors/museum-classes/kutuzovskaya-izba-vsyakiy-dom-hozyainom-derzhitsya' },
    { id: 'panorama-maloyaroslavets', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Музей-панорама «Бородинская битва»',
      title: '1812 год на карте Российской Империи: виртуальная выставка (© 2011). Раздел «…Где остановилось завоевание мира…» (Малоярославец)',
      url: 'https://www.1812panorama.ru/virtual/maloiarosl.html', note: 'Прочитано двумя запросами для исследовательской базы (v40); числа и даты совпали.' },
    { id: 'tretyakov-savrasov', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Государственная Третьяковская галерея', year: 1867,
      title: 'А. К. Саврасов. Кутузовская изба в Филях. Этюд, 1860-е. Картон, масло, 16,5 × 10,7. Инв. 15100',
      note: 'Прочитано в приложении галереи «Моя Третьяковка»; его узел не в белом списке, поэтому ссылка не ставится. Изображения этюда мы не видели.' },
    { id: 'tretyakov-kivshenko', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Государственная Третьяковская галерея', year: 1882,
      title: 'А. Д. Кившенко. Военный совет в Филях в 1812 году. 1882. Холст, масло, 66,2 × 120,5. Инв. 1777',
      note: 'Прочитано в приложении галереи «Моя Третьяковка»; его узел не в белом списке, поэтому ссылка не ставится. Изображения в открытой лицензии нет.' },
    { id: 'rm-kivshenko', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Государственный Русский музей', year: 1880,
      title: 'А. Д. Кившенко. Военный совет в Филях в 1812 году. 1880. Холст, масло, 79,2 × 164. Ж-4176',
      url: 'https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-4176/index.php?lang=ru' },
    { id: 'smolensk-hat', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Смоленский исторический музей (портал «Культура.РФ», «Артефакт»)',
      title: 'Шляпа офицерская Е. А. Реада. Первая четверть XIX века', url: 'https://ar.culture.ru/ru/subject/shlyapa-oficerskaya-e-a-reada' },
    { id: 'pink', sourceType: 'academic_monograph', host: 'museum', authorOrInstitution: 'И. Б. Пинк; Государственный Бородинский военно-исторический музей-заповедник',
      title: 'Сборные ружья тульского производства (статья)', url: 'https://www.borodino.ru/wp-content/uploads/2017/08/31_Pink.pdf',
      note: 'Страниц в файле нет. Ссылки статьи: Федоров В. Г. Вооружение русской армии за XIX столетие. СПб., 1911; Бескровный Л. Г. Русская армия и флот в XIX в. М., 1973. С. 279.' },
    { id: 'viskovatov-10', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. В. Висковатов; литографии А. И. Вильборга', year: 1900,
      title: 'Историческое описание одежды и вооружения российских войск. Изд. 2-е. Ч. 10. СПб., 1900', url: 'https://archive.org/details/istoricheskoeopisanieodezhdyivooruzhenij12',
      note: 'Текст с. 196—211 сверен для исследовательской базы (запись a-v-viskovatov-e1832d); листы 1307 и 1314 — по снимкам справочного пакета data/research/refs/1812. С. 210—218 (ранец, кивер 1812 года) прочитаны по снимкам страниц, лист = страница + 3 (B-47, data/research/v91/viskovatov_kit_1812.json).' },
    { id: 'rostopchin', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Ф. В. Ростопчин; ред. В. И. Саитов', year: 1889,
      title: 'Ростопчинские афиши 1812 года. СПб., 1889', url: 'https://archive.org/details/rostopchinskieafishi1812goda66',
      note: 'Афиша № XVI от 31 августа 1812 года; сверено по изображению страницы для исследовательской базы (v54).' },
    { id: 'davydov', sourceType: 'memoir', host: 'library', authorOrInstitution: 'Д. В. Давыдов', year: 1982,
      title: 'Дневник партизанских действий 1812 года // Давыдов Д. В. Военные записки. М.: Воениздат, 1982',
      note: 'Прочитано в электронной копии издания с отметками его страниц; узел копии не в белом списке, поэтому ссылка не ставится.' },
    { id: 'md-1840', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. И. Михайловский-Данилевский', year: 1840,
      title: 'Описание Отечественной войны 1812 года, по высочайшему повелению сочиненное. Ч. 2. СПб., 1840',
      url: 'https://archive.org/details/opisanieotechestvennojvojny1812godapovy10',
      note: 'Официальная история по документам; автор служил при Кутузове в 1812 году. С. 285—290 и 374—375 прочитаны по снимкам страниц (лист = страница + 11). Цитаты — в современной орфографии.' },
    { id: 'ermolov-1865', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'А. П. Ермолов', year: 1865,
      title: 'Записки Алексея Петровича Ермолова. Ч. 1: 1801—1812 гг. М., 1865',
      url: 'https://archive.org/details/zapiskialeksejapetrovichaermolovach141',
      note: 'Ермолов — участник совета. С. 208—211 прочитаны по снимкам страниц (лист = страница + 3). Цитаты — в современной орфографии.' },
    { id: 'labaume', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Eugène Labaume', year: 1814,
      title: 'Relation circonstanciée de la campagne de Russie. Paris, 1814', url: 'https://archive.org/details/relationcircons00laba' },
    { id: 'bnf-makhaev', sourceType: 'map_dataset', host: 'library', authorOrInstitution: 'Bibliothèque nationale de France',
      title: '[Carte des environs de Moscou] / [par M. Makhaev]. XVIIIe siècle. GE DD-2987 (3044 B)', url: 'https://gallica.bnf.fr/ark:/12148/btv1b53039368f' },
  ],
  view: 'garden',
  groves: [
    { tree: 'birch', at: [[-9, -1.2], [11.5, -1.6], [-17, 1.5], [18, 1.2], [-21, 17], [21, 16.5], [-36, 15], [38, 16]], height: 15,
      note: ours('Берёзы у изб.', VILLAGE) },
    { tree: 'apple', area: { bounds: [-52, 52, -36, -15], count: 34, seed: 1812 }, height: 5,
      note: ours('Сады за избами.', VILLAGE) },
    { tree: 'willow', at: [[-48, 30], [-20, 34], [46, 31]], height: 9,
      note: ours('Ракиты у огородов.', VILLAGE) },
    { tree: 'pine', area: { bounds: [-320, 320, -320, -150], count: 110, seed: 913 }, height: 24,
      note: ours('Лес на север, к излучине Москвы-реки.', 'Москва-река огибает Фили с севера (общая география); лес и его густота в 1812 году — допущение.') },
  ],
  clutter: [
    { kind: 'cart', at: FILI_CARTS,
      note: ours('Обозные телеги на улице.', 'Армия стояла у Филей: «отступают все войска на Поклонную гору к Филям» (дневник Волконского, 1 сентября); телеги и их места — допущение.', at('volkonsky', 'с. 142')) },
    { kind: 'cannon', at: [[-3, 33, 190], [3, 34, 175], [19, 33.5, 185]],
      note: ours('Орудия за деревней.', 'Артиллерии Кутузов велел идти после полуночи, вслед за обозами (Михайловский-Данилевский, ч. 2, с. 292); хроника Фонда Наполеона, без своего источника, называет 11 часов вечера. Где стояли батареи, не известно.', at('md-1840', 'ч. 2, с. 292', 'V'), at('fn-chrono', '13 septembre')) },
    { kind: 'campfire', at: [[CAMP[0], CAMP[1], 30], ...NIGHT_FIRES],
      note: ours('Огни бивака за деревней.', 'Армия стояла у Филей: «отступают все войска на Поклонную гору к Филям» (дневник Волконского, 1 сентября). Где горели её огни, он не пишет: их места, люди у них и их число — наши.', at('volkonsky', 'с. 142')) },
    { kind: 'sitter', as: 'camp-1', at: SEATED.filter((_, i) => i % 3 > 0),
      note: ours('Солдаты сидят у огня: решают без них, а идти им.', 'Армия стояла у Филей: «отступают все войска на Поклонную гору к Филям» (дневник Волконского, 1 сентября). Где горели её огни, он не пишет: их места, люди у них и их число — наши.', at('volkonsky', 'с. 142')) },
    { kind: 'stander', as: 'camp-3', at: ROUND_FIRE.filter((_, i) => i % 2 > 0),
      note: ours('Солдаты греются у огня и ждут приказа.', 'Армия стояла у Филей: «отступают все войска на Поклонную гору к Филям» (дневник Волконского, 1 сентября). Где горели её огни, он не пишет: их места, люди у них и их число — наши.', at('volkonsky', 'с. 142')) },
    { kind: 'sitter', as: 'camp-3', at: SEATED.filter((_, i) => i % 3 === 0),
      note: ours('Солдаты сидят у огня: решают без них, а идти им.', 'Армия стояла у Филей: «отступают все войска на Поклонную гору к Филям» (дневник Волконского, 1 сентября). Где горели её огни, он не пишет: их места, люди у них и их число — наши.', at('volkonsky', 'с. 142')) },
    { kind: 'stander', as: 'camp-1', at: ROUND_FIRE.filter((_, i) => i % 2 === 0),
      note: ours('Солдаты греются у огня и ждут приказа.', 'Армия стояла у Филей: «отступают все войска на Поклонную гору к Филям» (дневник Волконского, 1 сентября). Где горели её огни, он не пишет: их места, люди у них и их число — наши.', at('volkonsky', 'с. 142')) },
    { kind: 'arms-stack', at: [[CAMP[0] + 3.4, CAMP[1] + 1.4, 40], ...STACKS],
      note: ours('Ружья составлены у огней.', 'Наше допущение: на отдыхе ружья составляли, прислонив одно к другому. Ружьё со штыком — по листу Висковатова «Гренадер, 1809».', at('viskovatov-10', 'рис. 1314 «Гренадер, 1809»')) },
    { kind: 'horse', at: beside(FILI_CARTS),
      note: ours('Обозные лошади у телег.', 'Армия стояла у Филей (дневник Волконского, по базе картриджа); лошади, их масть и места — наши.') },
    { kind: 'horse', at: [[-9.6, 2.5, -6], [-12.4, 2.7, 7], [-15.1, 2.4, -3]],
      note: ours('Верховые лошади генералов у изгороди.', 'Генералы съезжались на совет в избу Фролова; на чём приехал каждый, источники не говорят: лошади у изгороди — наши.') },
    { kind: 'well', at: [[-12, 14.2, 0]], note: ours('Колодец на улице.', VILLAGE) },
    { kind: 'woodpile', at: [[5.6, -3.4, 90], [-5.5, -6.2, 90], [23, -10, 0]], note: ours('Поленницы у изб.', VILLAGE) },
    { kind: 'barrel', at: [[5.2, -11.6, 0], [-4.8, -10.9, 0], [21.5, 1.8, 0]], note: ours('Бочки у сеней.', VILLAGE) },
    { kind: 'haystack', at: [[-26, -30, 0], [8, -33, 0], [34, -29, 0]], note: ours('Стога за дворами: покос убран к сентябрю.', VILLAGE) },
    { kind: 'fence', at: [[8, 0.6, 0], [14, 0.6, 0], [20, 0.6, 0], [-9, 0.6, 0], [-15, 0.6, 0], [-31, 0.6, 0], [-6.6, 18, 0], [21, 18, 0], [-21, 18, 0]],
      note: ours('Изгороди дворов.', VILLAGE) },
  ],
  roads: [
    { line: [[-120, 9], [-40, 8.6], [0, 9], [40, 9.4], [120, 9]], width: 8, surface: 'dirt', ruts: true,
      note: ours('Деревенская улица.', VILLAGE) },
    { line: [[7.8, 5], [7, -1], [6.2, -9.7]], width: 1.8, surface: 'dirt',
      note: ours('Тропа от улицы к крыльцу.', VILLAGE) },
    { line: [[0, 13], [-2, 40], [-40, 160], [-240, 520], [-420, 800]], width: 5, surface: 'dirt', ruts: true,
      note: ours('Дорога от деревни к Поклонной горе.', 'Направление — по положению горы в километре к юго-юго-западу (координаты исследовательской базы, не сверены); путь — допущение.') },
  ],
  smoke: [[-2.45, 5.5, -6.6]],
  people: campaignCoats([
    { id: 'kutuzov', space: 'izba', dress: 'general-1812', pose: 'sit', at: [chair.x, chair.z], turn: chairTurn, height: 1.7,
      note: ours('Кутузов в кресле у печи. Барклай говорил первым, потом Кутузов велел высказаться всем, «начиная с младшего в чине».', PEOPLE + 'Кутузов — без эполет и с шарфом через плечо, как его описал К. Ф. Толь (см. «Облик +»). Порядок речей — А. П. Ермолов, Записки, ч. 1 (1865), с. 211 (по изданию; цитата в современной орфографии). Кресло у печи — так на картине Кившенко, которая следует роману Толстого; где Кутузов сидел, документы не говорят.', at('tretyakov-kivshenko', 'запись ГТГ, инв. 1777'), at('ermolov-1865', 'ч. 1, с. 211', 'V'), UNIFORM()) },
    { id: 'bennigsen', space: 'izba', dress: 'general-1812', pose: 'talk', at: [0.6, -3.1], turn: facing([0.6, -3.1], [chair.x, chair.z]), height: 1.76,
      note: once('Беннигсен: «Стыдно оставить столицу без выстрела».', PEOPLE + 'Слова — по Михайловскому-Данилевскому (ч. 2, 1840), который пересказывает спор по донесениям и запискам участников: протокола не вели (с. 286). Цитата в современной орфографии. Беннигсен предлагал ночью собрать силы и идти на центр Наполеона (там же, с. 287—288); место и поза наши.',
        at('md-1840', 'ч. 2, с. 287', 'V'), at('bezotosny', 'с. 142'), UNIFORM()) },
    { id: 'barclay', space: 'izba', dress: 'general-1812', pose: 'sit', at: [3.42, -0.62], turn: 45, height: 1.78,
      note: once('Барклай де Толли: «Горестно оставить столицу, но… овладение Москвою приготовит гибель Наполеону».', PEOPLE + 'Слова — по Михайловскому-Данилевскому (ч. 2, 1840), который пересказывает спор по донесениям и запискам участников: протокола не вели (с. 286). Цитата в современной орфографии. В красный угол его сажает картина Кившенко «в соответствии с текстом Толстого».',
        at('md-1840', 'ч. 2, с. 286', 'V'), at('bezotosny', 'с. 142'), at('tretyakov-kivshenko', 'запись ГТГ, инв. 1777'), UNIFORM()) },
    { id: 'ermolov', space: 'izba', dress: 'general-1812', pose: 'stand', at: [0.95, -1.75], turn: -90, height: 1.8,
      note: once('Ермолов у стола. Он раскритиковал позицию, но голос подал за бой: «Не решился я, как офицер, не довольно еще известный, страшась обвинения соотечественников, дать согласие на оставление Москвы».', PEOPLE + 'Назван в журнале на 1 сентября (Безотосный, с. 140); его объяснение — по Безотосному (с. 143), который цитирует «Записки» Ермолова (с. 204), и по самим «Запискам» (1865, с. 212): поздний рассказ самого участника. У Кившенко он встал, опершись руками на стол (запись ГТГ).', at('bezotosny', 'с. 140, 143'), at('tretyakov-kivshenko', 'запись ГТГ, инв. 1777'), UNIFORM()) },
    { id: 'toll', space: 'izba', dress: 'general-1812', pose: 'read', at: [-0.2, -2.6], turn: facing([-0.2, -2.6], [table.x, table.z]), height: 1.7,
      note: once('Толь склонился над бумагами у стола. На совете он был за отступление — вместе с Барклаем и Остерманом.', PEOPLE + 'Назван в журнале на 1 сентября (Безотосный, с. 140); кто к кому примкнул — Михайловский-Данилевский, ч. 2 (1840), с. 288, по донесениям участников: протокола не вели (с. 286). Поза наша.', at('bezotosny', 'с. 140'), at('md-1840', 'ч. 2, с. 288', 'V'), UNIFORM()) },
    { id: 'konovnitsyn', space: 'izba', dress: 'general-1812', pose: 'sit', at: [-0.6, -0.5], turn: facing([-0.6, -0.5], [chair.x, chair.z]), height: 1.72,
      note: once('Коновницын на лавке у окна: «Я не подавал голоса к сдаче Москвы и в военном совете предложил идти на неприятеля».', PEOPLE + 'Его слова Михайловскому-Данилевскому в 1813 году (журнал 1813 года, с. 314) — по Безотосному, с. 144. Назван в журнале (Безотосный, с. 140); у Кившенко — «на лавке у окна, ближе к Кутузову» (запись ГТГ).', at('bezotosny', 'с. 140, 144'), at('tretyakov-kivshenko', 'запись ГТГ, инв. 1777'), UNIFORM()) },
    { id: 'raevsky', space: 'izba', dress: 'general-1812', pose: 'sit', at: [0.2, -0.5], turn: -8, height: 1.72,
      note: once('Раевский: «Россия не в Москве, среди сынов она… Мое мнение: оставить Москву без сражения, но я говорю как солдат».', PEOPLE + 'Слова — по Михайловскому-Данилевскому (ч. 2, 1840), который пересказывает спор по донесениям и запискам участников: протокола не вели (с. 286). Цитата в современной орфографии. Раевский приехал к концу совещания; слова — «из записок Раевского» (с. 289). В журнале его нет; называет его и Ермолов («Записки», ч. 1, с. 211: «приехавший из арьергарда»).',
        at('md-1840', 'ч. 2, с. 285, 289', 'V'), at('ermolov-1865', 'ч. 1, с. 211', 'V'), at('bezotosny', 'с. 140—141'), UNIFORM()) },
    { id: 'ostermann', space: 'izba', dress: 'general-1812', pose: 'sit', at: [1.0, -0.5], turn: -20, height: 1.74,
      note: once('Остерман-Толстой: «Москва не составляет России… для спасения его [Отечества] главный предмет есть сохранение армии».', PEOPLE + 'Слова — по Михайловскому-Данилевскому (ч. 2, 1840), который пересказывает спор по донесениям и запискам участников: протокола не вели (с. 286). Цитата в современной орфографии. Назван в журнале (Безотосный, с. 140); спорил с Беннигсеном (с. 143).',
        at('md-1840', 'ч. 2, с. 289', 'V'), at('bezotosny', 'с. 140, 143'), UNIFORM()) },
    { id: 'dokhturov', space: 'izba', dress: 'general-1812', pose: 'sit', at: [3.48, -2.3], turn: 90, height: 1.68,
      note: once('Дохтуров подал голос за Беннигсена: принять бой у стен Москвы.', PEOPLE + 'Назван в журнале на 1 сентября (Безотосный, с. 140); кто к кому примкнул — Михайловский-Данилевский, ч. 2 (1840), с. 288, по донесениям участников. Место наше.', at('bezotosny', 'с. 140'), at('md-1840', 'ч. 2, с. 288', 'V'), UNIFORM()) },
    { id: 'uvarov', space: 'izba', dress: 'general-1812', pose: 'sit', at: [1.85, -0.5], turn: -15, height: 1.8,
      note: once('Генерал-адъютант Уваров — тоже за бой у Москвы, вместе с Беннигсеном.', PEOPLE + 'Чин — Ермолов, «Записки», ч. 1, с. 211; голос — Михайловский-Данилевский, ч. 2, с. 288. В журнале его нет; называют Ермолов («Записки», ч. 1, с. 211) и Михайловский-Данилевский (ч. 2, с. 285).', at('bezotosny', 'с. 140—141'), at('ermolov-1865', 'ч. 1, с. 211', 'V'), at('md-1840', 'ч. 2, с. 285, 288', 'V'), UNIFORM()) },
    /* B-58: Kaisarov, whom only the official history calls to the council; his face is not yet a likeness (lane P) */
    { id: 'kaisarov', space: 'izba', dress: 'general-1812', pose: 'stand', at: [-1.45, -3.95], turn: facing([-1.45, -3.95], [table.x, table.z]), height: 1.74,
      note: once('Кайсаров стоит у кресла главнокомандующего: его тоже созвали на совет.',
        'Михайловский-Данилевский (ч. 2, 1840, с. 285, по снимку страницы): в пятом часу Кутузов велел созвать «Беннигсена, Барклая де Толли, Дохтурова, Уварова, графа Остермана, Раевского, Коновницына, Ермолова, Кайсарова и Толя». Журнал военных действий на 1 сентября и «Записки» Ермолова (ч. 1, с. 211) Кайсарова не называют. Его место у кресла — наше. Лицо — фигура эпохи, не портрет: записи его облика ещё нет.',
        at('md-1840', 'ч. 2, с. 285', 'V'), at('ermolov-1865', 'ч. 1, с. 211', 'V'), at('bezotosny', 'с. 140')) },
    { id: 'sentry', space: 'street', dress: 'grenadier-1812', pose: 'stand', at: [5.95, -8.1], turn: facing([5.95, -8.1], [12, 2]), height: 1.65,
      note: ours('Часовой у крыльца главной квартиры.', GRENADIER + 'Кто стоял у избы 1 сентября, источники не говорят.', ...SOLDIER()) },
    { id: 'patrol', space: 'street', dress: 'grenadier-1812', pose: 'walk', at: [-30, 9.1], path: [[-30, 9.1], [30, 9.3]], height: 1.68,
      note: ours('Гренадер идёт по улице, ружьё на плече.', GRENADIER + 'Войска стояли на позиции перед Москвой; кто шёл через Фили в тот вечер, не известно.', ...SOLDIER()) },
    /* Z-9. Возраст — допущение по Целорунго, табл. 54 (data/research/armies-1812, § 1). */
    { id: 'pair-1', space: 'street', dress: 'grenadier-1812', pose: 'talk', at: [3.4, 4.9], turn: facing([3.4, 4.9], [4.37, 4.4]), height: 1.59, years: 41,
      note: ours('Двое гренадеров перед избой гадают, будет ли бой у Москвы.', GRENADIER + 'Сцена и разговор наши.', ...SOLDIER()) },
    { id: 'pair-2', space: 'street', dress: 'grenadier-1812', pose: 'stand', at: [3.85, 4.1], turn: facing([3.85, 4.1], [3.92, 5.2]), height: 1.74, years: 22,
      note: ours('Гренадер слушает товарища и поглядывает на окна избы, где идёт совет.', GRENADIER + 'Сцена наша.', ...SOLDIER()) },
    /* L-71: three men off duty at the nearest fire of the bivouac: their muskets stand stacked beside them */
    { id: 'camp-1', space: 'street', dress: 'grenadier-1812', pose: 'sit', at: [CAMP[0] - 0.45, CAMP[1] + 1.88], turn: -8, height: 1.71, wears: { kit: 'off', hat: 'forage' },
      does: [
        { act: 'warm', at: CAMP, for: 16, mind: 'Уж не под самой ли Москвой станем?', note: ours('Греет руки у огня и ждёт приказа.', RESTING, ...PACK()) },
        { act: 'talk', with: 'camp-2', for: 12, note: ours('Говорит с товарищем: будет ли завтра бой.', RESTING, ...PACK()) }],
      note: ours('Солдат у бивачного огня.', RESTING, ...PACK()) },
    { id: 'camp-2', space: 'street', dress: 'grenadier-1812', pose: 'sit', at: [CAMP[0] + 0.5, CAMP[1] + 1.88], turn: 10, height: 1.75, wears: { kit: 'off', hat: 'bare' },
      does: [
        { act: 'mend', for: 24, note: ours('Чинит рукав при свете огня.', RESTING, ...PACK()) },
        { act: 'listen', with: 'camp-1', for: 12, note: ours('Слушает товарища.', RESTING, ...PACK()) }],
      note: ours('Солдат чинит одежду у огня.', RESTING, ...PACK()) },
    { id: 'camp-3', space: 'street', dress: 'grenadier-1812', pose: 'stand', at: [CAMP[0] - 1.9, CAMP[1] - 0.2], turn: facing([CAMP[0] - 1.9, CAMP[1] - 0.2], CAMP), height: 1.73, wears: { kit: 'off' },
      does: [
        { act: 'look-out', at: [0, 0], for: 14, goal: 'Там, в избе, решают, быть ли сражению.', note: ours('Смотрит на избу, где собрались генералы.', RESTING, ...PACK()) },
        { act: 'warm', at: CAMP, for: 14, note: ours('Греет руки.', RESTING, ...PACK()) }],
      note: ours('Солдат стоит у огня и поглядывает на избу Фролова.', RESTING, ...PACK()) },
    { id: 'host', space: 'street', dress: 'peasant-19c', pose: 'stand', at: [9.6, 2.6], turn: 40, palette: [0xd8ccb0, 0x5a5048, 0xa03a2a], height: 1.72,
      note: ours('Хозяин избы у ворот: в его доме генералы решают, оставить ли Москву.', 'Фигура эпохи, не портрет. Имя хозяина — Михаил Савостьянов Фролов — дают музей-панорама и статья Безотосного; документа 1812 года мы не видели. Что он стоял у ворот, — допущение.',
        at('panorama-history', 'история музея'), at('bezotosny', 'с. 141')) },
    { id: 'woman', space: 'street', dress: 'rus-woman', pose: 'walk', holds: 'buckets', at: [-12, 12.9], path: [[-12, 12.9], [1.5, 6.6], [8.2, 2.4]], palette: [0x8a3a2a, 0xe2d8c0, 0xd8cfb8], height: 1.6,
      note: ours('Женщина несёт воду от колодца.', 'Фигура эпохи, не портрет. «К 1812 году семья Михаила Фролова была самой большой в деревне» — так говорит музейное занятие; сама сцена — допущение.', at('panorama-class', 'занятие «Всякий дом хозяином держится»')) },
  ]),
  weather: { cover: 0.15, wind: { k: 0.2 },
    note: ours('Ясный тихий вечер.', 'Лабом записал ясный день 2 (14) сентября, назавтра; о самом вечере 1 (13) сентября прочитанные очевидцы молчат.') },
  gaps: [
    'Кутузов и генералы совета — по портретам эпохи: черты лица, рост, причёски и приметы (см. «Облик +»). Хозяин избы, его семья и солдаты — фигуры эпохи, не портреты: лица у всех разные и ни с кого не списаны.',
    'Генералы одеты по одному листу Висковатова (генерал гренадерских полков, 1807–1811): у каждого из них был свой мундир, а на совете могли быть и в сюртуках; орденов, шитья по родам войск и изменений покроя 1812 года фигуры не показывают.',
    'Гренадеры носят кивер образца 1809 года по листу Висковатова. Кивера новой формы велено носить с 1 января 1812 года (Висковатов, там же, с. 218, — как у кивера в сенях), но получили ли их эти полки к сентябрю, не известно.',
    'Изба сгорела в 1868 году; нынешняя — воссоздание 1887 года по проекту Д. М. Струкова. Наша изба — ещё одна реконструкция: плана, обмеров и описания комнат 1812 года нет.',
    'Час совета источники называют по-разному: по Михайловскому-Данилевскому, генералов велели созвать «часу в пятом» (1840, ч. 2, с. 285), по «Запискам» Ермолова — «к восьми часам вечера» (1865, ч. 1, с. 210); Беннигсена «ждали долго». Наш закат стоит между ними.',
    'Протокола совета нет. Где кто сидел и что говорил, известно по поздним воспоминаниям; рассадка в сцене — по картине Кившенко, которая сама следует роману Толстого.',
    'Слова Кутузова на совете, и «Приказываю отступать» в их числе, печатает официальная история Михайловского-Данилевского (1840, ч. 2, с. 290), записанная по донесениям и запискам участников без протокола: в сцене они с пометкой «упоминается». Документ эпохи с его словами — донесение Александру I 4 (16) сентября. Фразы «Оставив Москву, мы сохраним армию…» мы в источнике не нашли и в сцену не выносим.',
    'Малаша — персонаж романа «Война и мир»: настоящей девочки на печи источники не знают.',
    'Карта, журнал, свечи, ружьё, шляпа и афиша — предметы эпохи, поставленные нами: что лежало в избе, никто не описал.',
    'Погоды на 1 (13) сентября не записал ни один из прочитанных очевидцев: ясный тихий вечер дан по записи Лабома о 2 (14) сентября.',
    'Точка на глобусе приблизительна: место нынешней «Кутузовской избы» (Кутузовский проспект, 38) по координатам исследовательской базы, не сверенным по справочнику.',
    'Изображения картины Кившенко в открытой лицензии мы не нашли, разрешений музеев нет — поэтому кнопки «Открыть картину» здесь нет.',
  ],
};
