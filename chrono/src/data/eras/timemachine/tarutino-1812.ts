/* Тарутино, вечер 23 сентября (5 октября) 1812 года: Кутузов ждёт посла Наполеона, и армии велено разложить множество огней.

   Что держит сцену. Михайловский-Данилевский, «Описание Отечественной войны 1812 года», ч. 3 (1840): лагерь на правом берегу Нары
   (с. 19–21); день 23 сентября — «Который теперь час?», огни, каша с мясом и песни, Кутузов впервые в мундире, Лористон в 10½ часов
   вечера (гл. IV, с. 74–80, со слов князя Волконского); жизнь лагеря — полушубки, винная порция, шалаши, музыка по вечерам (гл. VII,
   с. 124–132). Ополчение — по Положению 15 июля 1812 года у Висковатова (ч. 18). «Огни между шатрами» — Жуковский, писавший «Певца во
   стане» «перед сражением при Тарутине, находясь в Московском Ополчении» (Стихотворения, т. 1, 1835, с. 221, 289).

   Исследование — data/research/tarutino-1812/research.md (22 декабря 2026 года). Облик села, его улица и изба Кутузова по источнику
   не установлены: деревня — допущение; где горели огни и сколько их было, не записано: их расстановка наша. Сумерки — 18 ч 20 мин
   (наш расчёт: солнце 5 октября на 55° с. ш. садится около половины шестого); ночь безлунная — новолуние (наш расчёт). */

import { campaignCoats } from './soldiers-1812';
import type { FabricPart, RoomScene, Sourced, SkylineItem } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';
import { KIN_FIRE, MEN_FIRE, atWork } from './tarutino-people-1812';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

const MD = (pages: string) => at('md-1840-3', `ч. 3, с. ${pages}`);
const VOLKONSKY = 'Михайловский-Данилевский, ч. 3, гл. IV — со слов князя П. М. Волконского, бывшего при Кутузове; орфография осовременена.';
/* 2.14: a horse tied beside a cart, facing the way the cart faces (its right side, a little ahead) */
const beside = (cs: [number, number, number][]): [number, number, number][] => cs.map(([x, z, t]) => {
  const a = (t * Math.PI) / 180;
  return [x + Math.cos(a) * 1.5 - Math.sin(a) * 0.6, z - Math.sin(a) * 1.5 - Math.cos(a) * 0.6, t];
});
/* 2.15: Volkonsky's droshky by the izba, facing east along the street; its horse stands in the shafts, 2.05 m ahead of it */
const DROSHKY: [number, number, number] = [-3.0, 18.5, -90];
const inShafts = ([x, z, t]: [number, number, number]): [number, number, number] =>
  [x - Math.sin((t * Math.PI) / 180) * 2.05, z - Math.cos((t * Math.PI) / 180) * 2.05, t];
const TAR_CARTS: [number, number, number][] = [[-9, 30, 20], [7, 34, 160], [-22, 58, 80], [30, 70, 200], [5, -30, 10]];
const VILLAGE = 'Облик Тарутина 1812 года, его улица и изба Кутузова по источнику не установлены: деревня — наше допущение по облику калужской деревни.';

/* ———— the village street (x east, z south, −z north: the Nara behind, the camp's fields ahead) ———— */
const D2R = Math.PI / 180;
const SQ = { x: 11, z: 6, w: 8, d: 7 };                 // Kutuzov's izba, its front to the street (−x)
const TABLE = { x: 6.2, z: 8.6, h: 0.74 };
const FIRE = { x: -4.2, z: 10.2 };
const CHAIR = { x: -38.4, z: 26.6 };                       // B-51: a Voltaire chair at the bivouac fire west of the village (the place: ours)
/* B-55: inside Kutuzov's izba: the room within its log walls, its floor at the plinth's height, the stove in the corner by the door,
   the table in the red corner opposite (the room's plan and everything in it: ours, after the common izba; that Kutuzov received
   the envoy «в избе» — Михайловский-Данилевский, ч. 3, с. 77) */
const IN = { x0: SQ.x - SQ.w / 2 + 0.05, x1: SQ.x + SQ.w / 2 - 0.05, z0: SQ.z - SQ.d / 2 + 0.05, z1: SQ.z + SQ.d / 2 - 0.05 };
const LT = 0.22, FLOOR = 0.35, ICEIL = 2.62;
const DOOR_Z = SQ.z + 1.16;                                 // the door in the street wall, between its windows
const OVEN = { x0: IN.x0 + LT, x1: IN.x0 + LT + 1.98, z0: IN.z1 - LT - 1.48, z1: IN.z1 - LT, h: 1.9 };
const ITABLE = { x: IN.x1 - LT - 1.37, z: IN.z0 + LT + 1.05, w: 1.9, d: 1.2, h: 0.78 };
/* B-58: the field marshal's bed along the back wall, its head by the east bench (the place: ours) */
const BED = { x: IN.x1 - LT - 0.45 - 0.975, z: IN.z1 - LT - 0.02 - 0.425, l: 1.95, w: 0.85 };
/** the room's log lining: pieces round its openings, [centre, width, kind] along the wall; a window sits where the house's own
 *  window is drawn outside (three on each face), so its pane shows through */
type Hole = [number, number, 'window' | 'door'];
function lining(axis: 'x' | 'z', fixed: number, from: number, to: number, holes: Hole[]): FabricPart[] {
  const out: FabricPart[] = [];
  const SILL = 0.995, WIN = 0.864, DOOR_H = 1.82;
  const piece = (a: number, b: number, y0: number, y1: number, m: FabricPart['material'], th = LT, tint?: number) => {
    if (b - a < 0.01 || y1 - y0 < 0.01) return;
    const c = (a + b) / 2, len = b - a, extra = tint ? { tint } : {};
    out.push(axis === 'x' ? { kind: 'box', at: [c, y0, fixed], size: [len, y1 - y0, th], material: m, ...extra }
      : { kind: 'box', at: [fixed, y0, c], size: [th, y1 - y0, len], material: m, ...extra });
  };
  let cur = from;
  for (const [c, w, kind] of [...holes].sort((a, b) => a[0] - b[0])) {
    const a = c - w / 2, b = c + w / 2;
    piece(cur, a, FLOOR, ICEIL, 'log');
    if (kind === 'window') {
      piece(a, b, FLOOR, SILL, 'log'); piece(a, b, SILL + WIN, ICEIL, 'log');
      piece(a - 0.06, b + 0.06, SILL - 0.05, SILL, 'timber', LT + 0.08, 0xa88a66);
    } else {
      piece(a, b, FLOOR + DOOR_H, ICEIL, 'log');
      piece(a, b, FLOOR, FLOOR + 0.12, 'timber', LT + 0.04);
    }
    cur = b;
  }
  piece(cur, to, FLOOR, ICEIL, 'log');
  return out;
}
const izbaInside: FabricPart[] = [
  /* the floor of boards on its joists, the board ceiling under the roof */
  /* its top 1,2 cm over the stone plinth's top face (0,35 m), which would else show through it */
  { kind: 'box', at: [SQ.x, FLOOR - 0.028, SQ.z], size: [IN.x1 - IN.x0 - 2 * LT, 0.04, IN.z1 - IN.z0 - 2 * LT], material: 'board', tint: 0x9a7a58 },
  { kind: 'box', at: [SQ.x, ICEIL, SQ.z], size: [IN.x1 - IN.x0 - 0.02, 0.07, IN.z1 - IN.z0 - 0.02], material: 'board', tint: 0x8a6c50 },
  /* B-58: the first beam a little further from the stove, clear of its chimney */
  ...[SQ.x - 2.6, SQ.x, SQ.x + 2.2].map((x): FabricPart => ({ kind: 'box', at: [x, ICEIL - 0.16, SQ.z], size: [0.18, 0.16, IN.z1 - IN.z0 - 2 * LT], material: 'timber', tint: 0x6e5440 })),
  /* the log walls inside: the street wall (west) with its door and two windows, three windows on each other wall */
  ...lining('z', IN.x0 + LT / 2, IN.z0, IN.z1, [[SQ.z - 2.333, 0.7, 'window'], [SQ.z, 0.7, 'window'], [DOOR_Z, 0.9, 'door'], [SQ.z + 2.333, 0.7, 'window']]),
  ...lining('z', IN.x1 - LT / 2, IN.z0, IN.z1, [[SQ.z - 2.333, 0.7, 'window'], [SQ.z, 0.7, 'window'], [SQ.z + 2.333, 0.7, 'window']]),
  ...lining('x', IN.z0 + LT / 2, IN.x0 + LT, IN.x1 - LT, [[SQ.x - 2.667, 0.8, 'window'], [SQ.x, 0.8, 'window'], [SQ.x + 2.667, 0.8, 'window']]),
  ...lining('x', IN.z1 - LT / 2, IN.x0 + LT, IN.x1 - LT, [[SQ.x - 2.667, 0.8, 'window'], [SQ.x, 0.8, 'window'], [SQ.x + 2.667, 0.8, 'window']]),
  /* the white stove in the corner by the door, its moulded band and the sleeping shelf (полати) over the door */
  { kind: 'box', at: [(OVEN.x0 + OVEN.x1) / 2, FLOOR, (OVEN.z0 + OVEN.z1) / 2], size: [OVEN.x1 - OVEN.x0, OVEN.h, OVEN.z1 - OVEN.z0], material: 'plaster', tint: 0xeee9df },
  { kind: 'box', at: [(OVEN.x0 + OVEN.x1) / 2, FLOOR + 0.8, (OVEN.z0 + OVEN.z1) / 2], size: [OVEN.x1 - OVEN.x0 + 0.05, 0.07, OVEN.z1 - OVEN.z0 + 0.05], material: 'plaster', tint: 0xddd6c8 },
  { kind: 'box', at: [(OVEN.x0 + OVEN.x1) / 2, FLOOR + OVEN.h, (OVEN.z0 + OVEN.z1) / 2], size: [OVEN.x1 - OVEN.x0 + 0.06, 0.06, OVEN.z1 - OVEN.z0 + 0.06], material: 'plaster', tint: 0xddd6c8 },
  { kind: 'box', at: [OVEN.x0 + 0.5, FLOOR + OVEN.h, OVEN.z0 - 0.75], size: [1.0, 0.06, 1.5], material: 'board', tint: 0x8a6a4a },
  /* B-58: «печь с трубой»: the chimney over the stove's front, whitewashed, from the stove's top up through the ceiling */
  { kind: 'box', at: [OVEN.x1 - 0.25, FLOOR + OVEN.h + 0.06, (OVEN.z0 + OVEN.z1) / 2], size: [0.5, ICEIL + 0.03 - (FLOOR + OVEN.h + 0.06), 0.56], material: 'plaster', tint: 0xeee9df },
  /* the table in the red corner, benches (лавки) along the two walls that meet there and under the street windows */
  { kind: 'box', at: [ITABLE.x, FLOOR + ITABLE.h - 0.05, ITABLE.z], size: [ITABLE.w, 0.05, ITABLE.d], material: 'oak', tint: 0x7a5a3e },
  ...([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([sx, sz]): FabricPart => ({ kind: 'box', at: [ITABLE.x + sx * (ITABLE.w / 2 - 0.08), FLOOR, ITABLE.z + sz * (ITABLE.d / 2 - 0.08)], size: [0.07, ITABLE.h - 0.05, 0.07], material: 'oak', tint: 0x6a4a30 })),
  /* B-57: each bench a thick board on its supports, not a solid block: [x, z, length, along x] */
  ...([[SQ.x + 0.6, IN.z0 + LT + 0.2, IN.x1 - IN.x0 - 2 * LT - 1.4, true], [IN.x1 - LT - 0.2, SQ.z + 0.4, IN.z1 - IN.z0 - 2 * LT - 0.8, false],
    [IN.x0 + LT + 0.2, IN.z0 + LT + 1.3, 2.4, false]] as const).flatMap(([x, z, len, alongX]): FabricPart[] => {
    const n = Math.max(2, Math.round(len / 1.5) + 1), parts: FabricPart[] = [
      { kind: 'box', at: [x, FLOOR + 0.39, z], size: alongX ? [len, 0.06, 0.4] : [0.4, 0.06, len], material: 'board', tint: 0x8a6a4a }];
    for (let i = 0; i < n; i++) {
      const u = -len / 2 + 0.12 + (i * (len - 0.24)) / (n - 1);
      parts.push({ kind: 'box', at: alongX ? [x + u, FLOOR, z] : [x, FLOOR, z + u], size: alongX ? [0.07, 0.39, 0.34] : [0.34, 0.39, 0.07], material: 'board', tint: 0x6a4a30 });
    }
    return parts;
  }),
];
const MARKET = { x: 4.6, z: 31.4 };                       // B-46: a sutler's tray by the merchants' cart (the place: ours)                        // the fire with the kettle, on the street's west verge
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

function stream(seed: number): () => number {
  let a = seed;
  return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; };
}

/* the izbas on both sides of the old Kaluga road (Kutuzov's the last on the east side, facing the camp) */
/* the village lies along the river behind the eye (north); south of it the camp's fields open (ours) */
const WEST = [-92, -74, -56, -38, -20, -2, 16];
const EAST = [-92, -74, -56, -38, -20];
const izba = (x: number, z: number, roof: 'thatch' | 'shingle', w = 7, d = 8): FabricPart => ({ kind: 'box', at: [x, 0, z], size: [w, 2.7, d], material: 'log',
  dress: { style: 'rus-wood', floors: 1, bays: 2, roof: 'gable', roofMaterial: roof, porch: false } });

const logBench = (x: number, z: number, turn: number): FabricPart => ({ kind: 'box', at: [x, 0, z], size: [2.2, 0.42, 0.34], turn, material: 'log', tint: 0x6e5a42 });

const fabric: FabricPart[] = [
  { kind: 'box', at: [0, -0.06, 0], size: [900, 0.05, 900], material: 'grass', tint: 0x6f7552 },
  ...WEST.map((z, i) => izba(-11.5, z, i % 3 ? 'thatch' : 'shingle')),
  ...EAST.map((z, i) => izba(11.5, z, i % 2 ? 'thatch' : 'shingle')),
  /* the izba where Kutuzov waits for the envoy: a little larger, its steps to the street */
  { kind: 'box', at: [SQ.x, 0, SQ.z], size: [SQ.w, 2.9, SQ.d], material: 'log',
    /* B-55: open — its courses break at the windows, so from the room inside the panes look out on the camp */
    dress: { style: 'rus-wood', floors: 1, bays: 3, roof: 'gable', roofMaterial: 'shingle', porch: false, open: true } },
  { kind: 'box', at: [SQ.x - SQ.w / 2 - 0.6, 0, SQ.z + 1.6], size: [1.2, 0.22, 1.4], material: 'board', tint: 0x7a6248 },
  { kind: 'box', at: [SQ.x - SQ.w / 2 - 0.35, 0.22, SQ.z + 1.6], size: [0.7, 0.2, 1.3], material: 'board', tint: 0x7a6248 },
  /* B-55: the door at the head of the steps, and the room inside */
  { kind: 'box', at: [SQ.x - SQ.w / 2 - 0.15, FLOOR, DOOR_Z], size: [0.07, 1.82, 0.92], material: 'timber', tint: 0x5a4632 },
  { kind: 'box', at: [SQ.x - SQ.w / 2 - 0.17, FLOOR + 1.82, DOOR_Z], size: [0.1, 0.12, 1.12], material: 'timber', tint: 0xa88a66 },
  ...izbaInside,
  /* a table brought out to the street, and a bench */
  { kind: 'box', at: [TABLE.x, TABLE.h - 0.04, TABLE.z], size: [1.2, 0.04, 0.75], turn: 8, material: 'timber' },
  ...([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sz]): FabricPart => {
    const c = Math.cos(8 * D2R), s = Math.sin(8 * D2R), lx = sx * 0.54, lz = sz * 0.33;
    return { kind: 'box', at: [TABLE.x + lx * c + lz * s, 0, TABLE.z - lx * s + lz * c], size: [0.05, TABLE.h - 0.04, 0.05], material: 'timber' };
  }),
  { kind: 'box', at: [TABLE.x + 0.15, 0.4, TABLE.z + 0.75], size: [1.4, 0.05, 0.3], turn: 8, material: 'board', tint: 0x7a6248 },
  ...[-0.55, 0.55].map((x): FabricPart => ({ kind: 'box', at: [TABLE.x + 0.15 + x, 0, TABLE.z + 0.75], size: [0.06, 0.4, 0.26], material: 'board', tint: 0x6a5238 })),
  /* logs to sit on about the fire */
  logBench(FIRE.x, FIRE.z + 2.0, 0),
  logBench(FIRE.x - 2.2, FIRE.z - 0.2, 90),
];

/* ———— the camp about the village: fires by the hundred, a few to the north across the Nara (ours: where they burned is not recorded) ———— */
const BASE = -2;
const fires: SkylineItem[] = [];
{
  const R = stream(1812);
  for (let i = 0; i < 300; i++) {
    /* most of the camp lies south of the village in four lines (с. 20); a little east and west along the river */
    const south = R() < 0.82;
    const b = south ? 105 + 150 * R() : (R() < 0.5 ? 60 + 40 * R() : 262 + 40 * R());
    const d = 320 + Math.pow(R(), 0.7) * (south ? 2600 : 1400);
    /* a fire far off is a point of light: its size grows with the distance so that it still reads (ours) */
    fires.push({ type: 'blaze', bearing: b, distance: d, base: BASE + d * 0.004, size: 4 + d * 0.004 + 2 * R(), height: 5 + d * 0.002 + 3 * R(), wind: 290, lean: 12, seed: i + 1 });
  }
}
const CAMP: SkylineItem[] = [
  { type: 'ground', bearing: [0, 359.9], distance: [300, 30000], base: BASE, tint: 0x5c6146 },
  ...fires,
  /* the forest edge far off: low, the country is a plain of fields and woods */
  { type: 'hills', bearing: [300, 70], distance: 3200, base: BASE, height: [14, 22], seed: 7 },
  { type: 'hills', bearing: [150, 230], distance: 5200, base: BASE, height: [12, 20], seed: 11 },
  { type: 'hills', bearing: [70, 150], distance: 4200, base: BASE, height: [12, 20], seed: 13 },
  { type: 'hills', bearing: [230, 300], distance: 4600, base: BASE, height: [12, 22], seed: 17 },
];

/* the near fires, the shelters by them, carts and hay (the places ours) */
const NEAR: [number, number][] = [];
{
  const R = stream(23);
  while (NEAR.length < 46) {
    const x = -160 + 320 * R(), z = 30 + 220 * Math.pow(R(), 0.9);
    if (Math.abs(x) < 7 && z < 90) continue;
    if (Math.abs(x + 24) < 5 && Math.abs(z - 40) < 5) continue;
    if (Math.abs(x - 26) < 5 && Math.abs(z - 46) < 5) continue;
    NEAR.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
  }
  for (const [x, z] of [[-30, -8], [-36, 26], [-46, -40], [32, -14], [40, 14], [48, -44], [-24, 40], [26, 46]] as const) NEAR.push([x, z]);
}
/* H-17: the bivouac on the meadow behind the headquarters' izba, by the first of its fires a mother has found her son */
const MEADOW: [number, number][] = [[KIN_FIRE[0], KIN_FIRE[1]], [21.8, 13.4], [MEN_FIRE[0], MEN_FIRE[1]], [15.4, 32.4], [31.5, 21.5]];
/** the men about the fires where no living figure sits: two on a log, two or three on their feet, their faces to the fire (ours) */
const LOGS: [number, number, number][] = [], SEATED: [number, number, number][] = [], ROUND: [number, number, number][] = [];
{
  const R = stream(59), deg = 180 / Math.PI, tidy = (v: number): number => Math.round(v * 100) / 100;
  const lived: readonly (readonly [number, number])[] = [[-24, 40], [26, 46], KIN_FIRE, MEN_FIRE];
  for (const [x, z] of [...NEAR, ...MEADOW]) {
    if (lived.some(([a, b]) => a === x && b === z)) continue;
    /* the log lies away from the fire's shelter; those who stand are to the log's either side */
    const a = R() * Math.PI * 2, on = (b: number, d: number): [number, number, number] => [tidy(x + Math.sin(b) * d), tidy(z + Math.cos(b) * d), Math.round(b * deg)];
    const [lx, lz] = on(a, 2.0);
    LOGS.push([lx, lz, Math.round(a * deg)]);
    for (const s of R() < 0.3 ? [0.1] : [-0.42, 0.46]) SEATED.push([tidy(lx + Math.cos(a) * s), tidy(lz - Math.sin(a) * s), Math.round(a * deg + (R() - 0.5) * 30)]);
    for (let i = 0, n = 1 + Math.floor(R() * 2.99); i < n; i++) ROUND.push(on(a + 1.5 + i * (3.4 / Math.max(1, n)) + R() * 0.5, 1.5 + 0.7 * R()));
  }
}
/* the fires farther off in the fields, drawn larger so that they read at a distance (ours) */
const MID: [number, number, number][] = [], FAR: [number, number, number][] = [];
{
  const R = stream(31);
  while (MID.length < 70) {
    const a = (100 + 160 * R()) * D2R, r = 170 + 130 * R();
    if (Math.abs(Math.sin(a) * r) > 232) continue;
    MID.push([Math.round(Math.sin(a) * r), Math.round(-Math.cos(a) * r), Math.round(360 * R())]);
  }
  while (FAR.length < 110) {
    const a = (95 + 170 * R()) * D2R, r = 300 + 135 * R();
    if (Math.abs(Math.sin(a) * r) > 232) continue;
    FAR.push([Math.round(Math.sin(a) * r), Math.round(-Math.cos(a) * r), Math.round(360 * R())]);
  }
}
const SHELTERS = NEAR.map(([x, z], i): [number, number, number] => [x + 4.2 * Math.cos(i * 1.7), z + 4.2 * Math.sin(i * 1.7), (i * 67) % 360]);
/* B-64: the lines of the camp go on west and north-west of the bivouac, where the field stood empty: fires, shelters and the men about
   them (the camp in four lines of corps — Михайловский-Данилевский, ч. 3, с. 17—18; the places ours). Their men are drawn by the same
   rule as the others', from a stream of their own, so the earlier fires keep their men where they were */
const LINES_W: [number, number][] = [[-62, -12], [-74, 4], [-88, -20], [-96, 10], [-70, 22], [-110, -6], [-124, 16], [-58, -30], [-84, 34], [-102, -34], [-118, 40], [-66, 44]];
const LINE_SHELTERS = LINES_W.map(([x, z], i): [number, number, number] => [Math.round((x + 4.2 * Math.cos(i * 1.3 + 0.5)) * 10) / 10, Math.round((z + 4.2 * Math.sin(i * 1.3 + 0.5)) * 10) / 10, (i * 53) % 360]);
{
  const R = stream(83), deg = 180 / Math.PI, tidy = (v: number): number => Math.round(v * 100) / 100;
  for (const [x, z] of LINES_W) {
    const a = R() * Math.PI * 2, on = (b: number, d: number): [number, number, number] => [tidy(x + Math.sin(b) * d), tidy(z + Math.cos(b) * d), Math.round(b * deg)];
    const [lx, lz] = on(a, 2.0);
    LOGS.push([lx, lz, Math.round(a * deg)]);
    for (const s of R() < 0.3 ? [0.1] : [-0.42, 0.46]) SEATED.push([tidy(lx + Math.cos(a) * s), tidy(lz - Math.sin(a) * s), Math.round(a * deg + (R() - 0.5) * 30)]);
    for (let i = 0, n = 1 + Math.floor(R() * 2.99); i < n; i++) ROUND.push(on(a + 1.5 + i * (3.4 / Math.max(1, n)) + R() * 0.5, 1.5 + 0.7 * R()));
  }
}
/* B-64: the reserve artillery behind the last line of the camp: «…а за ними резервная артиллерия» (там же, с. 17—18); how many guns
   and where their park stood is not said: two rows of guns, ours */
const PARK: [number, number, number][] = [64, 72].flatMap((z) => Array.from({ length: 8 }, (_, i): [number, number, number] => [-70 - i * 7.5, z, 180]));

const FIGURE = 'Фигура эпохи, не портрет: лицо своё, ни с кого не списано. ';
const KNOWN = 'Лицо, рост и приметы — по портрету эпохи (см. «Облик +»). ';
const GENERAL = FIGURE + 'Генеральский мундир — по листу Висковатова (ч. 10, рис. 1307). ';
const GENERAL_AT = () => at('viskovatov-10', 'рис. 1307 «Штаб-офицер и генерал гренадерских полков, 1807–1811»');
const SOLDIER = FIGURE + 'Шинель, кивер, перевязи, ранец и ружьё — по листу Висковатова «Гренадер, 1809» (ч. 10, рис. 1314). ';
const SOLDIER_AT = () => at('viskovatov-10', 'рис. 1314 «Гренадер, 1809»');
const MILITIA = FIGURE + 'Серый кафтан из крестьянского сукна до колен, кушак, суконная шапка с медным крестом, полушубок, скатанный сверху мешка за спиной, пика — по Положению о Московской военной силе 15 июля 1812 года и листам 2527–2528 у Висковатова (ч. 18). Пику ополченец держит стоя и на ходу, а сидя у огня, в разговоре и за работой кладёт её. Что эти ополченцы были у этого огня, — наше допущение. ';
const MILITIA_AT = () => at('viskovatov-18', 'отд. «Временное внутреннее ополчение 1812 года», а) Московское ополчение; рис. 2527, 2528');
/* the militia «были одеты… весьма разнообразно»: grey kaftans, armyaks, sheepskins (Viskovatov, part 18) */
const KAFTAN: [number, number, number] = [0x7d786a, 0x6e695e, 0x8a3a2a];
const ARMYAK: [number, number, number] = [0x6a5a48, 0x5e5448, 0x7a3a2a];
const TULUP: [number, number, number] = [0x9a8466, 0x6e695e, 0x6a4a2a];

/* B-41: what each officer and each man at the far fires is doing (ours) */
const OFFICER_WHO = ['Офицер главной квартиры слушает Кутузова: с французами — только «о дожде и погоде».', 'Генерал кивает, запоминая наказ главнокомандующего.', 'Офицер оглядывается на дорогу, откуда ждут французского посланца.'];
const MILITIA_WHO = ['Ополченец в сером кафтане греется у огня.', 'Ополченец сидит у костра, медный крест на шапке блестит в огне.', 'Ополченец в полушубке подбрасывает в огонь дрова.', 'Ополченец сидит, завернувшись в полушубок: их выдали в лагере.'];
const SOLDIER_WHO = ['Солдат варит кашу с мясом: так велено по всей армии.', 'Солдат сидит у огня: армии велено разложить множество огней.', 'Солдат стоит у костра с котелком в руке.', 'Солдат сушит у огня отсыревшую шинель.'];

export const tarutino1812: RoomScene = {
  schemaVersion: '2.36',
  id: 'tarutino-1812',
  place: 'Тарутино',
  title: 'Тарутино: огни для посла',
  year: 1812,
  date: '1812-10-05',
  hour: 18.33,
  lat: 55.1636,
  lng: 36.9686,
  north: 0,
  calendar: 'julian',
  dateLine: '23 сентября (5 октября) 1812 года, вечер',
  person: { name: 'М. И. Кутузов', life: 'главнокомандующий русскими армиями' },
  lede: once('23 сентября (5 октября) 1812 года. К Кутузову едет посол Наполеона. Армии велено разложить множество огней: казалось, что в лагере стоит 200 тысяч.',
    VOLKONSKY, MD('74–77')),
  spaces: [
    { id: 'street', name: 'Улица Тарутина', kind: 'street', bounds: [-30, 30, -40, 50], ceiling: 30,
      blocks: [
        [SQ.x - SQ.w / 2 - 1.2, SQ.x + SQ.w / 2, SQ.z - SQ.d / 2, SQ.z + SQ.d / 2],
        [TABLE.x - 0.75, TABLE.x + 0.95, TABLE.z - 0.55, TABLE.z + 1.0],
        [FIRE.x - 0.9, FIRE.x + 0.9, FIRE.z - 0.9, FIRE.z + 0.9],
        [MARKET.x - 0.5, MARKET.x + 0.5, MARKET.z - 0.32, MARKET.z + 0.32],
        ...WEST.filter((z) => z > -45 && z < 50).map((z): [number, number, number, number] => [-15.5, -7.5, z - 4.5, z + 4.5]),
        ...EAST.filter((z) => z > -45 && z < 50).map((z): [number, number, number, number] => [7.5, 15.5, z - 4.5, z + 4.5]),
      ],
      /* Z-9. Допущение. Со стороны дороги видны часы у освещённого окна.
         Шаг проходит между бочонком у крыльца и солдатом, который несёт дрова. */
      eye: [3.18, 1.7, 5.55], aim: [5.05, 1.05, 10.55], fov: 56, doors: [{ to: 'bivouac', at: [-28.6, 27], label: 'К биваку за деревней' }, { to: 'izba', at: [SQ.x - SQ.w / 2 - 2.2, DOOR_Z], label: 'В избу Кутузова' }] },
    /* B-51: the bivouac fire west of the village, with its shelters (the fire and the shelters as in `clutter`: the places ours) */
    { id: 'bivouac', name: 'Бивак за деревней', kind: 'yard', bounds: [-50, -28, 12, 42], ceiling: 30,
      blocks: [[-36.9, -35.1, 25.1, 26.9], [-42.6, -39.3, 30.1, 33.3], [-38.5, -35.3, 20.3, 23.5], [CHAIR.x - 0.4, CHAIR.x + 0.4, CHAIR.z - 0.4, CHAIR.z + 0.4]],
      eye: [-31, 1.7, 29.5], aim: [-37, 0.7, 26.2], fov: 58, doors: [{ to: 'street', at: [-29.4, 27], label: 'На улицу Тарутина' }] },
    /* B-55: inside Kutuzov's izba, where he will receive the envoy at 10½ in the evening (the room and its things: ours) */
    { id: 'izba', name: 'Изба Кутузова', kind: 'interior', floor: FLOOR,
      bounds: [IN.x0 + LT + 0.2, IN.x1 - LT - 0.2, IN.z0 + LT + 0.2, IN.z1 - LT - 0.2], ceiling: ICEIL,     // from the scene's zero, as the engine counts an interior's ceiling (winter-palace-1914: HF + HH)
      blocks: [
        [OVEN.x0, OVEN.x1 + 0.1, OVEN.z0 - 0.1, OVEN.z1],
        [ITABLE.x - ITABLE.w / 2 - 0.1, ITABLE.x + ITABLE.w / 2 + 0.1, ITABLE.z - ITABLE.d / 2 - 0.1, ITABLE.z + ITABLE.d / 2 + 0.1],
        [BED.x - BED.l / 2 - 0.1, BED.x + BED.l / 2 + 0.05, BED.z - BED.w / 2 - 0.1, BED.z + BED.w / 2],
      ],
      /* B-59: from the door the eye looks along the room, not into the red corner alone: the table and the icons on the left, the
         bed ahead on the right, the orderly at the stove at the right edge */
      /* U-19 (25 Dec): the entry a step towards the middle of the room, so that a turn of the head does not stop at a wall an arm away (the repeat walk, shots/investor-walk/after/) */
      eye: [IN.x0 + LT + 2.2, FLOOR + 1.7, DOOR_Z - 2.0], aim: [IN.x1 - 0.5, FLOOR + 0.81, DOOR_Z - 1.58], fov: 62,
      doors: [{ to: 'street', at: [IN.x0 + LT + 1.0, DOOR_Z - 0.55], label: 'На крыльцо, на улицу' }] },
  ],
  fabric: {
    parts: [...fabric, ...LOGS.map(([x, z, turn]) => logBench(x, z, turn)), logBench(KIN_FIRE[0] + 2, KIN_FIRE[1] + 0.2, 90), logBench(MEN_FIRE[0], MEN_FIRE[1] + 2, 0)],
    features: [{ kind: 'skyline', id: 'tarutino-camp-1812', proxy: 720, visibility: 5200, items: CAMP }],
    measure: yes('Глубина Нары у Тарутина — один аршин, ширина — 20 сажен; крутые берега обороняют фронт армии.', MD('19')),
    reconstructed: [
      VILLAGE,
      'Изба Кутузова изнутри — наша: что он принял Лористона «в избе», сказано у Михайловского-Данилевского (ч. 3, с. 77); бревенчатые стены, печь у двери, красный угол, стол, лавки и полати — по общему устройству избы (БРЭ, «Русская печь»), их места и размеры наши. Изба стоит в Тарутине, куда, по тому же автору, везли посла (с. 77); через три дня после прихода армии главная квартира перешла в Леташевку (с. 17, 20—21), так что в этот вечер она могла быть уже там. Постель, дети и весть Болговского — уже леташевские, и карточки вещей говорят об этом.',
      'Стол на улице, скамьи и бревна у огня — наши. Кутузов «вышел на улицу» к окружавшим его — так у Михайловского-Данилевского (с. 77); где он стоял, не записано.',
      'Огни биваков расставлены нами: источник говорит «множество огней» и что «казалось, в лагере стояло 200 или более тысяч человек» (с. 76); число и места огней не записаны.',
      'Час — 18 ч 20 мин, «когда совсем смерклось» (с. 76): наш расчёт по солнцу 5 октября на широте Тарутина. Ночь безлунная — новолуние, по нашему расчёту.',
      'Нара за спиной — в 150 м; её крутые берега не вылеплены.',
      'Поля, перелески и холмы за лагерем — наши: план № 48 даёт только лагерь, деревни и леса у Нары; дальше плана местности у сцены нет, и они нигде не заслоняют того, что показано по источникам.',
    ],
  },
  items: [
    {
      id: 'watch', name: 'Карманные часы', shape: 'pokl-watch', space: 'street', at: [TABLE.x - 0.35, TABLE.h + 0.004, TABLE.z - 0.12], turn: -20,
      lenses: ['history', 'science'], feel: 'metal',
      caption: once('Утром Кутузов спросил: «Который теперь час?» — «10 часов». — «Я спросил об этом для того, что должно выиграть время».',
        VOLKONSKY, MD('74–75')),
      detail: once('«…и сколько можно долее держать французов в бездействии. Обыкновенно атакуют они не ранее полудня, когда отобедают».',
        VOLKONSKY + ' Часы на столе — наши.', MD('75')),
      action: { verb: 'Открыть крышку', done: 'Выиграть время', states: 2 },
    },
    {
      id: 'kettle', name: 'Костёр с котлом', shape: 'tar-campfire', space: 'street', at: [FIRE.x, 0, FIRE.z], turn: 0,
      lenses: ['society', 'science'], feel: 'metal',
      caption: once('«Людям велено было варить кашу с мясом и петь песни, сопровождаемые музыкою». Солдаты догадывались: враг просит мира.',
        VOLKONSKY, MD('77')),
      detail: once('Винную порцию давали три раза в неделю, а в дурную погоду — ежедневно; вино, овощи, плоды везли обозами купцы.',
        'Михайловский-Данилевский, ч. 3, гл. VII, с. 125. Котёл, треногу и костёр мы построили по типу.', MD('125')),
      action: { verb: 'Разложить огонь', done: 'Огонь горит', states: 2 },
    },
    {
      id: 'nagaika', name: 'Нагайка', shape: 'tar-nagaika', space: 'street', at: [TABLE.x + 0.4, TABLE.h + 0.004, TABLE.z + 0.18], turn: 15,
      lenses: ['history', 'society'], feel: 'cloth',
      caption: once('Нагайку через плечо, вместе с портупеей, Кутузов обычно носил поверх сюртука. В этот вечер, ожидая посла, он «принарядился».',
        VOLKONSKY, MD('77')),
      detail: once('В Леташевке, куда главная квартира перешла через три дня после прихода в лагерь, дети 10—12 лет звали его «дедушкою» и просили пистолетов.',
        'Михайловский-Данилевский, ч. 3, с. 21 (переезд в Леташевку) и с. 128.', MD('21, 128')),
    },
    {
      id: 'plan', name: 'План лагеря при Тарутине', shape: 'tar-plan', space: 'street', at: [TABLE.x + 0.05, TABLE.h + 0.004, TABLE.z + 0.02], turn: 8,
      lenses: ['science', 'history'], feel: 'paper',
      caption: yes('Лагерь стоит на правом берегу Нары. Отсюда армия закрывает дороги на Тулу с её оружейным заводом и на Калугу.', MD('19')),
      detail: ours('Аршин — 0,71 м, сажень — 2,13 м: Нара здесь глубиной по пояс и шириной около 43 м. Вдоль фронта — укрепления, в лесу — засеки.',
        'Глубина, ширина и укрепления — Михайловский-Данилевский, ч. 3, с. 19; перевод мер наш (1 сажень = 3 аршина = 2,1336 м). Лист перерисован нами по плану № 48 «План лагеря при Тарутине» (атлас к ч. 3, к с. 19).',
        MD('19'), MD('19, план № 48')),
      action: { verb: 'Провести дороги', done: 'Тула и Калуга закрыты', states: 2 },
    },
    {
      id: 'dividers', name: 'Циркуль', shape: 'tar-dividers', space: 'street', at: [TABLE.x + 0.12, TABLE.h + 0.012, TABLE.z - 0.18], turn: 60,
      lenses: ['science'], feel: 'metal',
      caption: yes('«Дорога к Можайску, Вязьме и Дорогобужу ближе от Тарутина, нежели от Москвы»: армия грозит пути Наполеона.', MD('20')),
      detail: yes('Пойди Наполеон из Москвы на Тулу, он открыл бы своё правое крыло, а путь к Москве отдал бы во власть Кутузова.', MD('19–20')),
      action: { verb: 'Развести ножки', done: 'Измерено', states: 2 },
    },
    {
      id: 'letter', name: 'Письмо Наполеона', shape: 'tar-letter', space: 'street', at: [TABLE.x - 0.3, TABLE.h + 0.004, TABLE.z + 0.2], turn: -12,
      lenses: ['history', 'society'], feel: 'paper',
      caption: yes('«Посылаю к вам одного из моих генерал-адъютантов для переговоров с вами о многих важных предметах». Москва, 21 сентября (3 октября).',
        MD('79')),
      detail: once('Лористон спросит Кутузова: «Эта необычайная, неслыханная война — неужели ей длиться вечно?»',
        'Слова Лористона — в донесении Кутузова Государю, приведены по-французски; Михайловский-Данилевский, ч. 3, с. 78; перевод редакции.', MD('78')),
      action: { verb: 'Распечатать', done: 'Письмо прочитано', states: 2 },
    },
    {
      id: 'polushubok', name: 'Полушубок', shape: 'tar-polushubok', space: 'street', at: [FIRE.x - 0.7, 0.42, FIRE.z + 2.0], turn: 0,
      lenses: ['society', 'science'], feel: 'cloth',
      caption: yes('Зима близко: в лагере раздают полушубки, валенки и сапоги. Овчины с августа заготовляли в пяти южных губерниях.', MD('125')),
      detail: yes('Кафтан ополченца шили так широко, чтобы под него надеть овчинный полушубок, а полушубок носили скатанным поверх ранца.',
        at('viskovatov-18', 'отд. «Временное внутреннее ополчение 1812 года», Положение 15 июля 1812 г.')),
      action: { verb: 'Развернуть', done: 'Полушубок развёрнут', states: 2 },
    },
    {
      id: 'cap', name: 'Шапка ополченца', shape: 'tar-cap', space: 'street', at: [FIRE.x + 0.75, 0.42, FIRE.z + 2.0], turn: 180,
      lenses: ['art', 'history'], feel: 'cloth',
      caption: yes('На шапке ополченца — медный крест и вензель государя, «во знамение: „За Веру и Царя“».',
        at('viskovatov-18', 'отд. «Временное внутреннее ополчение 1812 года», Положение 15 июля 1812 г.; рис. 2527, 2528')),
      detail: yes('На деле ополченцы были одеты «весьма разнообразно»: в серые кафтаны, армяки, тулупы; пешим казакам дали пики, иным — топоры.',
        at('viskovatov-18', 'отд. «Временное внутреннее ополчение 1812 года», а) Московское ополчение')),
    },
    {
      id: 'verses', name: 'Лист со стихами', shape: 'tar-verses', space: 'street', at: [FIRE.x - 2.2, 0.42, FIRE.z - 0.6], turn: 90,
      lenses: ['art'], feel: 'paper',
      caption: yes('«На поле бранном тишина; / Огни между шатрами» — так начинается «Певец во стане русских воинов» В. А. Жуковского.',
        at('zhukovsky-1835', 'т. 1, с. 221')),
      detail: yes('Жуковский писал эти стихи «после отдачи Москвы, перед сражением при Тарутине, находясь в Московском Ополчении».',
        at('zhukovsky-1835', 'т. 1, примечания, с. 289')),
      action: { verb: 'Развернуть лист', done: 'Певец во стане', states: 2 },
    },
    {
      id: 'market', name: 'Лоток маркитанта', shape: 'tar-market', space: 'street', at: [MARKET.x, 0, MARKET.z], turn: 70,
      lenses: ['society', 'history'], feel: 'wood',
      caption: once('«Здесь сверх необходимых жизненных припасов можно покупать арбузы, виноград и даже ананасы!» — пишет о лагере Ф. Н. Глинка.',
        'Ф. Н. Глинка, «Письма русского офицера», письмо 30 сентября 1812 г. (М., 1990), с. 84. Глинка приехал в лагерь 29 сентября, через шесть дней после вечера сцены; лоток и его место — наши.',
        at('glinka-1990', 'с. 84')),
      detail: once('«…тогда как французы едят одну пареную рожь и, как говорят, даже конское мясо!» Солдаты продают отнятые у французов «серебро, платье, часы, перстни».',
        'Ф. Н. Глинка, там же, с. 84: в лагере, «которого граждане — солдаты, а дома — шалаши и землянки», есть «улицы, площади и рынки»; «Маркитанты торгуют винами и водкою».',
        at('glinka-1990', 'с. 84')),
      action: { verb: 'Разрезать арбуз', done: 'Арбуз с тарутинского рынка', states: 2 },
    },
    /* Z-10. The regulation and the working model are the same as at Fili (B-47).
       The place is a reconstruction, off the line walked towards the fire. */
    {
      id: 'ranets', name: 'Солдатский ранец', shape: 'fili-ranets', space: 'bivouac',
      at: [-33.73, 0, 28.24], turn: 48, seen: [62, 50], lenses: ['society', 'history'], feel: 'cloth',
      caption: yes('Две рубахи, портянки, двенадцать кремней и сухари на три дня. Что ещё брал солдат в поход?',
        at('viskovatov-10', 'с. 211')),
      detail: ours('В ранце полагалось нести и фуражную шапку, щётки и ваксу. Ранец у этого костра — реконструкция.',
        'Укладка по положению 1808 года. Кто и где оставил ранец, неизвестно.', at('viskovatov-10', 'с. 210–211')),
      action: { verb: 'Развязать ранец', done: 'Ранец развязан', states: 2 },
    },
    {
      id: 'chair', name: 'Вольтерово кресло', shape: 'tar-chair', space: 'bivouac', at: [CHAIR.x, 0, CHAIR.z], turn: -76, lenses: ['society', 'art'], feel: 'wood',
      caption: once('«На биваках у казаков сгорают диваны, вольтеровы кресла, шифоньерки…» — запишет Ф. Н. Глинка под Тарутином.',
        'Один очевидец, и через шестнадцать дней после вечера сцены, уже после Тарутинского сражения: письмо 9 октября по старому стилю с дачи Кусовникова близ Тарутина, из авангарда Милорадовича. Кресло у этого костра — наше допущение.',
        at('glinka-1990', 'с. 87')),
      detail: once('Дежурство авангарда стоит в огромном каменном доме: он «был некогда убран богатою рукою. Теперь всё изломано и разорено».',
        'Ф. Н. Глинка, письмо 9 октября 1812 г.', at('glinka-1990', 'с. 87')),
      action: { verb: 'Отломать ножку', done: 'Красное дерево в огне', states: 2 },
    },
    /* B-55: inside Kutuzov's izba */
    {
      id: 'report', name: 'Донесение государю', shape: 'tar-report', space: 'izba', at: [ITABLE.x - 0.15, FLOOR + ITABLE.h + 0.004, ITABLE.z + 0.12], turn: 90,
      lenses: ['history', 'society'], feel: 'paper',
      caption: yes('«Народ почитает настоящую войну как бы за нашествие татар», — напишет Кутузов государю после разговора с Лористоном.', MD('78')),
      detail: once('Донесение помечено: из Тарутина, 23 сентября, и «писано рукою князя Волконского». Послу Кутузов обещал одно: донести о желании Наполеона государю.',
        'Михайловский-Данилевский, ч. 3, с. 78 и 80 с подстрочным примечанием (сверено по снимкам листов 85 и 87); орфография осовременена. Лист, перо и чернильница — наши.',
        MD('78'), MD('80')),
      action: { verb: 'Запечатать', done: 'Пакет государю', states: 2 },
    },
    {
      id: 'izba-candles', name: 'Свечи', shape: 'fili-candles', space: 'izba', at: [ITABLE.x + 0.62, FLOOR + ITABLE.h + 0.004, ITABLE.z - 0.38], turn: 0,
      lenses: ['history', 'science'], feel: 'metal',
      caption: once('Здесь Кутузов проговорит с Лористоном ровно 50 минут, а потом позовёт князя Волконского и при после повторит ему всё сказанное.',
        VOLKONSKY + ' Ч. 3, с. 80 (сверено по снимку листа 87). Свечи — наши: какой свет был в избе, не сказано.', MD('80')),
      detail: once('«Вы спрашиваете, зачем народ нападает на ваши войска? Народом я не начальствую и не могу воспрепятствовать вооружению его».',
        'Слова Кутузова Лористону — Михайловский-Данилевский, ч. 3, с. 80; орфография осовременена.', MD('80')),
      action: { verb: 'Зажечь свечи', done: 'Свечи горят', states: 2 },
    },
    {
      id: 'army-order', name: 'Приказ по армиям', shape: 'fili-order', space: 'izba', at: [SQ.x - 0.6, FLOOR + 0.454, IN.z0 + LT + 0.2], turn: 8,
      lenses: ['history', 'society'], feel: 'paper',
      caption: once('«Приготовиться к делу, пересмотреть оружие, помнить, что вся Европа и любезное Отечество на нас взирают». Приказ 22 сентября.',
        'Михайловский-Данилевский, ч. 3, с. 21, приказ № 31 (сверено по снимку листа 28); орфография осовременена. Этот лист на лавке — наш.', MD('21')),
      detail: once('В Тарутине Кутузова встретили депутаты от калужских граждан с хлебом и солью. Он ответил им: «город Калуга есть и будет в совершенной безопасности».',
        'Михайловский-Данилевский, ч. 3, с. 21, по письму Кутузова градскому главе; орфография осовременена.', MD('21')),
      action: { verb: 'Сложить приказ', done: 'Приказ сложен', states: 2 },
    },
    {
      id: 'izba-icons', name: 'Красный угол', shape: 'fili-icons', space: 'izba', at: [IN.x1 - LT - 0.22, FLOOR + 1.72, IN.z0 + LT + 0.22], turn: 135,
      lenses: ['art', 'society'], feel: 'wood',
      caption: ours('Красный угол напротив печи: иконы, рушник, лампада и стол. Почётное место избы — здесь сядет гость.',
        'Устройство избы — по статье БРЭ «Русская печь»; эта изба в Тарутине не описана, её иконы и убранство наши.', at('bre-pech', 'статья')),
      detail: once('22 сентября Кутузов велел отслужить в лагере молебствие; приказ того дня начинался словами: «Да всесильная десница Божия… поможет нам преодолеть врага нашего».',
        'Михайловский-Данилевский, ч. 3, с. 21; орфография осовременена.', MD('21')),
      action: { verb: 'Затеплить лампаду', done: 'Лампада теплится', states: 2 },
    },
    {
      /* B-58: the stove alight (tar-pech): the orderly feeds it for the night; its fire lights the room (the engine's fire light) */
      id: 'izba-pech', name: 'Русская печь', shape: 'tar-pech', space: 'izba', at: [OVEN.x1 + 0.01, FLOOR, (OVEN.z0 + OVEN.z1) / 2], turn: -90,
      lenses: ['society', 'science'], feel: 'clay',
      caption: ours('Белая печь с трубой — в углу у двери; на ней и на полатях спят. В этот вечер крестьянская изба — главная квартира армии.',
        'По статье БРЭ «Русская печь»; печь этой избы не описана, она наша. Главная квартира стояла сперва в самом Тарутине, а через три дня перешла в Леташевку (Михайловский-Данилевский, ч. 3, с. 20—21). Армия вошла в лагерь 20 сентября (с. 17, сверено по снимку страницы), так что 23-го главная квартира могла быть уже в Леташевке; изба стоит в Тарутине, потому что посла, по тому же автору, везли «мимо биваков в Тарутино» (с. 77). Огонь в устье в этот час — тоже наш: денщик топит к ночи.',
        at('bre-pech', 'статья'), MD('20–21'), MD('17'), MD('77')),
      action: { verb: 'Закрыть заслонку', done: 'Дрова прогорели — устье закрыто, тепло до утра', states: 2 },
    },
    {
      /* B-58: the bed on which Bolgovsky found him in the night of 11 (23) October, in his coat: the same izba at Letashevka */
      id: 'postel', name: 'Постель фельдмаршала', shape: 'tar-postel', space: 'izba', at: [BED.x, FLOOR, BED.z], turn: 0,
      lenses: ['history', 'society'], feel: 'cloth',
      caption: once('Позже, в Леташевке, 11 (23) октября: «Фельдмаршал сидел на постели, в сюртуке, потому что на войне никогда по ночам не раздевался».',
        'Михайловский-Данилевский, ч. 3, с. 272, по запискам Болговского (сверено по снимку страницы). Это было не здесь и не в этот вечер: в избе Кутузова в Леташевке, куда главная квартира перешла из Тарутина (с. 20—21), в ночь на 11 (23) октября, когда Болговской привёз донесение Дохтурова из Аристова от 10 октября: Наполеон оставил Москву. Постель в этой избе — наша; что «на войне никогда по ночам не раздевался», — его привычка, и она про этот вечер тоже. Кровать и её убор — наши: в записках сказано только «на постели».',
        MD('272')),
      detail: once('В ту октябрьскую ночь, выслушав Болговского, Кутузов «захлипал от слёз» и, обратясь к образу Спасителя, сказал: «Боже, Создатель мой! наконец ты внял молитве нашей, и с сей минуты Россия спасена».',
        'Михайловский-Данилевский, ч. 3, с. 272, с примечанием «Из Записок Болговского»; орфография осовременена.', MD('272')),
      action: { verb: 'Отвернуть одеяло', done: 'Постель постлана на ночь', states: 2 },
    },
    {
      /* B-58: the copy of the Kursk icon of the Sign that the citizens of Kursk presented to him, hung beside the red corner */
      id: 'kursk-icon', name: 'Курская икона Знамения', shape: 'tar-znamenie', space: 'izba', at: [IN.x1 - LT - 0.02, FLOOR + 1.42, SQ.z - 1.38], turn: 90,
      lenses: ['art', 'history'], feel: 'wood',
      caption: once('Граждане Курска поднесли Кутузову список с чудотворной иконы Знамения Божией Матери, «некогда защитившей город их от врагов Отечества».',
        'Михайловский-Данилевский, ч. 3, с. 127 (сверено по снимку страницы): поднесли «по общему приговору»; когда поднесли и где икона стояла, не сказано. Письмо — наше, по типу «Знамение»: Богоматерь с воздетыми руками, на груди — Младенец в круге.',
        MD('127')),
      detail: once('«Духовные присылали ему в благословение образа и извещали о молитвах, возсылаемых ими об успехе его предначинаний».',
        'Михайловский-Данилевский, ч. 3, с. 127; орфография осовременена.', MD('127')),
    },
    {
      /* B-58: the crosses he gave to the peasant warriors who came to him, in a box on the table */
      id: 'crosses', name: 'Знаки отличия Военного ордена', shape: 'tar-crosses', space: 'izba', at: [ITABLE.x - 0.6, FLOOR + ITABLE.h + 0.004, ITABLE.z - 0.25], turn: 10,
      lenses: ['history', 'society'], feel: 'metal',
      caption: once('В тарутинские недели «часто приходили к нему воины-крестьяне, и были награждаемы им знаками отличия Военного ордена».',
        'Михайловский-Данилевский, ч. 3, с. 128 (сверено по снимку страницы), и дальше: «ибо он старался всеми средствами поддерживать и распространять народную войну»; орфография осовременена. Шкатулка и облик знаков — наши: серебряный крест с кругом посередине на ленте орденских цветов, по общему облику знака 1807 года.',
        MD('128')),
      detail: once('Уже в Леташевке, куда перешла главная квартира: «В избе его, в Леташевке, встречались и дети, лет 10, 12-ти»: не в силах владеть ружьём, они просили фельдмаршала, «называя его „дедушкою“», дать им пистолеты.',
        'Михайловский-Данилевский, ч. 3, с. 128; когда именно, не сказано — в недели тарутинской стоянки; орфография осовременена.', MD('128')),
      action: { verb: 'Закрыть шкатулку', done: 'Шкатулка закрыта', states: 2 },
    },
    {
      /* B-57: the coat he took off to put on his uniform for the envoy, left folded on the bench under the street windows */
      id: 'surtuk', name: 'Сюртук Кутузова', shape: 'tar-surtuk', space: 'izba', at: [IN.x0 + LT + 0.2, FLOOR + 0.452, IN.z0 + LT + 1.0], turn: 90,
      lenses: ['history', 'society'], feel: 'cloth',
      caption: once('Обычно Кутузов ходил в сюртуке, с нагайкой и портупеей через плечо. Готовясь принять посла Наполеона, он впервые надел мундир.',
        'А. И. Михайловский-Данилевский, ч. 3, с. 77; сюртук на лавке, его покрой и сукно — наши.', MD('77')),
      detail: once('Лористон приехал в половине одиннадцатого вечера, без единого француза. Кутузов пригласил его в избу и остался с ним вдвоём.',
        'Михайловский-Данилевский, ч. 3, с. 77: «Въ 10½ часовъ вечера пріѣхалъ Лористонъ».', MD('77')),
      action: { verb: 'Развернуть', done: 'Сюртук развёрнут', states: 2 },
    },
  ],
  quest: {
    title: 'Посол Наполеона',
    steps: [
      { prompt: 'Утром Кутузову принесли письмо о после. Откройте часы: зачем он спросил время?', need: { item: 'watch', state: 1 },
        reveal: once('Чтобы выиграть время: пусть французы ждут, а день пройдёт. Князь Волконский поехал к аванпостам навстречу Лористону.',
          VOLKONSKY, MD('75')) },
      { prompt: 'Посла звали к ночи. Разложите огонь.', need: { item: 'kettle', state: 1 },
        reveal: once('«Армии велено было разложить множество огней. Казалось, что в лагере стояло 200 или более тысяч человек». Полки переводили с места на место.',
          VOLKONSKY, MD('76–77')) },
      { prompt: 'Что везёт Лористон? Распечатайте письмо Наполеона.', need: { item: 'letter', state: 1 },
        reveal: once('Наполеон хочет мира. Кутузов отвечает: «Государь запретил мне даже произносить слова: мир и перемирие».',
          'Михайловский-Данилевский, ч. 3, с. 79—80: эти слова Кутузов сказал самому Лористону в конце разговора, при князе Волконском, которого позвал в избу; о письме и разговоре он донёс Государю.', MD('79–80')) },
    ],
    finale: once('В 10½ часов вечера Лористон приехал один. Кутузов сказал ему: «Может быть, вас ожидают ещё большие несчастья со стороны народа».',
      VOLKONSKY, MD('77, 80')),
  },
  eggs: [
    { id: 'weather', item: 'nagaika', title: '«О дожде и погоде»',
      reveal: once('Кутузов вышел на улицу: «Господа! может быть, с Лористоном приедут французские офицеры; прошу вас ни о чём другом не говорить с ними, кроме о дожде и погоде».',
        VOLKONSKY, MD('77')) },
    { id: 'climate', item: 'polushubok', title: '«Ваш климат суров»',
      reveal: once('На аванпостах Мюрат спросил: «Долго ли длиться войне?» — «Не мы начинали войну», — ответил Милорадович. — «Как неаполитанский король, я нахожу, что ваш климат суров».',
        VOLKONSKY, MD('76')) },
    { id: 'moon', item: 'verses', title: '«Здесь светит нам луна»',
      reveal: ours('В стихах Жуковского над станом светит луна. А в вечер 23 сентября (5 октября) было новолуние: лагерь освещали только огни.',
        'Строка — «Певец во стане», 1835, с. 221; фаза Луны — наш расчёт по среднему синодическому месяцу (возраст ≈ 29 суток).',
        at('zhukovsky-1835', 'т. 1, с. 221')) },
  ],
  horizon: {
    then: yes('Оставив Москву, армия свернула с Рязанской дороги на Калужскую и 21 сентября (3 октября) вступила в Тарутинский лагерь.',
      at('md-1840-3', 'ч. 3, с. 21–22 (гл. VI «…движения с Рязанской дороги на Калужскую»), с. 74 («Только два дня минуло…»)')),
    today: {
      ...once('Тарутино и Винково, где 6 (18) октября 1812 года был разбит авангард Мюрата, сегодня — сёла Жуковского района Калужской области.',
        'Административная принадлежность — по записям исследовательской базы о Тарутинском марш-манёвре (В. Н. Земцов; портал «История.РФ»); страницы при проверке не перечитывались.',
        at('zemtsov-tarutino', 'с. 18–19', 'S'), at('histrf-tarutino', 'статья «Тарутинский маневр»', 'S')),
      asof: '2026-12-22',
    },
    vector: {
      forecast: once('«Разбить может меня Наполеон, но обмануть — никогда!» — говорил Кутузов в Тарутине.',
        'Михайловский-Данилевский, ч. 3, с. 129: «это его собственные слова».', MD('129')),
      outcome: yes('6 (18) октября на рассвете Кутузов напал на авангард Мюрата. Узнав об этом, Наполеон велел войскам тотчас выступать из Москвы.',
        MD('217')),
    },
  },
  sametime: [
    { id: 'moscow', date: '1812-10-05', place: 'Москва',
      line: once('Наполеон ждёт: Лористон предложит перемирие и попросит согласия ехать в Петербург; ответ должен прийти от государя.',
        'Михайловский-Данилевский, ч. 3, с. 80, по донесению Кутузова.', MD('80')) },
    { id: 'don', date: '1812-10-11', place: 'Дон — Тарутино',
      line: yes('26 донских полков, 15 002 человека, идут на помощь армии по 60 вёрст в сутки; первые пять придут в Тарутино 29 сентября (11 октября).',
        MD('131–132')) },
    { id: 'daughter', date: '1812-10-13', place: 'Леташевка',
      line: yes('Через неделю Кутузов напишет дочери: «Мы стоим на одном месте и с Наполеоном смотрим друг на друга; каждый выжидает время».',
        at('md-1840-3', 'ч. 3, с. 129–130 (письмо П. М. Толстой, 1 октября)')) },
    /* B-54: Moscow in the same days, by three French witnesses */
    { id: 'kremlin-works', date: '1812-10-05', place: 'Москва, Кремль',
      line: once('В это утро в Кремле, где гвардия укрепляет стены, рядом с сержантом Бургонем кирпич от взорванной мины убивает полковника инженеров.',
        'А. Бургонь (изд. 1910 г.), с. 53, перевод редакции: 2 октября Наполеон велел вооружить Кремль, 3-го и 4-го гвардию водили на работы, «le lendemain au matin» погиб полковник.',
        at('bourgogne-1910', 'p. 53')) },
    { id: 'reviews', date: '1812-10-05', place: 'Москва',
      line: once('Пока ждут ответа из Петербурга, Наполеон каждый день смотрит войска. Дни ясные, и москвичи, привыкшие к снегу в октябре, дивятся им.',
        'Э. Лабом, 1814, с. 234, перевод редакции; о днях после поездки Лористона к Кутузову.', at('labaume-1814', 'p. 234')) },
    { id: 'petersburg-plan', date: '1812-10-03', place: 'Москва, Кремль',
      line: once('3 октября, после ночи тревоги, Наполеон читает маршалам новый план: «сжечь остатки Москвы» и идти через Тверь на Петербург. Они молчат.',
        'Ф.-П. де Сегюр, т. II, с. 75, перевод редакции («Il faut brûler les restes de Moscou; marcher par Twer sur Pétersbourg»).', at('segur-1826', 't. II, p. 75')) },
  ],
  sound: [
    { id: 'crowd', space: '*', gain: 0.3, note: once('Голоса лагеря, песни.', '«…петь песни, сопровождаемые музыкою» — Михайловский-Данилевский, ч. 3, с. 77; звук синтезирован.', MD('77')) },
    { id: 'fire', space: 'street', gain: 0.25, note: ours('Треск костра.', 'Огни — Михайловский-Данилевский, ч. 3, с. 76; звук синтезирован.', MD('76')) },
    { id: 'wind', space: '*', gain: 0.2, note: ours('Слабый ветер.', 'Погода вечера 23 сентября в прочитанных источниках не записана; звук синтезирован.') },
  ],
  sources: [
    { id: 'bre-pech', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Большая российская энциклопедия',
      title: 'Русская печь', url: 'https://bigenc.ru/c/russkaia-pech-bfcc41' },
    { id: 'segur-1826', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Philippe-Paul de Ségur', year: 1826,
      title: 'Histoire de Napoléon et de la grande-armée pendant l\'année 1812. T. II. Paris: Baudouin frères, 1826 (кн. VIII, гл. IX)',
      url: 'https://archive.org/details/histoiredenapo02sg',
      note: 'Сегюр — адъютант Наполеона в походе; книга написана после войны. Цитаты — в переводе редакции.' },
    { id: 'labaume-1814', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Eugène Labaume', year: 1814,
      title: 'Relation circonstanciée de la campagne de Russie. Paris: C. L. F. Panckoucke, 1814 (кн. VI)',
      url: 'https://archive.org/details/relationcircons00laba',
      note: 'Лабом — капитан-географ штаба IV корпуса. С. 234 сверена по снимку листа 247 (лист = страница + 13). Цитаты — в переводе редакции.' },
    { id: 'bourgogne-1910', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Adrien Bourgogne', year: 1910,
      title: 'Mémoires du sergent Bourgogne (1812—1813), publiés d\'après le manuscrit original par Paul Cottin et Maurice Hénault. 6e éd. Paris: Hachette, 1910 (гл. II)',
      url: 'https://archive.org/details/bub_gal_ark_12148_bpt6k292243',
      note: 'А. Бургонь (1785—1867) — сержант императорской гвардии в походе 1812 года; воспоминания написаны после войны и изданы по рукописи. Скан экземпляра Национальной библиотеки Франции (Gallica, ark:/12148/bpt6k292243). С. 53 сверена по снимку листа 67 (лист = страница + 14). Цитаты — в переводе редакции.' },
    { id: 'glinka-1990', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Ф. Н. Глинка', year: 1990,
      title: 'Письма русского офицера / сост., вступ. ст. и примеч. Г. А. Галина. М.: Правда, 1990 (письма 1812 года)',
      url: 'https://archive.org/details/B-001-038-828-ALL',
      note: 'Ф. Н. Глинка (1786—1880) — поручик, с 1 октября 1812 года в авангарде Милорадовича; «Письма русского офицера» впервые изданы в 1815—1816 гг. Страницы с. 84 и 87 прочитаны по снимкам страниц (лист = страница + 1).' },
    { id: 'md-1840-3', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. И. Михайловский-Данилевский', year: 1840,
      title: 'Описание Отечественной войны 1812 года, по высочайшему повелению сочиненное. Ч. 3. СПб., 1840 (гл. I, IV, VII, XII)',
      url: 'https://archive.org/details/opisanieotechestvennojvojny1812godapovy97',
      note: 'Страницы сверены по колонтитулам на изображениях листов скана. Цитаты — в современной орфографии. Рассказ о 23 сентября — со слов князя Волконского.' },
    { id: 'radozhitsky-1835-1', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'И. Т. Радожицкий', year: 1835,
      title: 'Походные записки артиллериста, с 1812 по 1816 год. Ч. 1. М., 1835 (гл. «От Тарутина до Малого-Ярославца»)',
      url: 'https://archive.org/details/pohodnyezapiskiartilleristas1812po1816go34',
      note: 'И. Т. Радожицкий был в этом лагере офицером артиллерии. Страницы 196—197 прочитаны по тексту скана, номера сверены по колонтитулам соседних страниц. Цитаты — в современной орфографии.' },
    { id: 'viskovatov-18', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. В. Висковатов', year: 1901,
      title: 'Историческое описание одежды и вооружения российских войск. Изд. 2-е. Ч. 18. СПб., 1901 (отд. «Временное внутреннее ополчение 1812 года»)',
      url: 'https://archive.org/details/istoricheskoeopisanieodezhdyivooruzhenij31',
      note: 'Номера страниц текста в скане не распознаются: места указаны по отделу и номерам рисунков.' },
    { id: 'viskovatov-10', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. В. Висковатов', year: 1900,
      title: 'Историческое описание одежды и вооружения российских войск. Изд. 2-е. Ч. 10. СПб., 1900', url: 'https://archive.org/details/istoricheskoeopisanieodezhdyivooruzhenij12' },
    { id: 'zhukovsky-1835', sourceType: 'literary_work', host: 'facsimile', authorOrInstitution: 'В. А. Жуковский', year: 1835,
      title: 'Стихотворения В. Жуковского. Т. 1. СПб., 1835: «Певец во стане русских воинов»; примечания к первому тому',
      url: 'https://archive.org/details/StihotvorenijaVZhukovskogoT1Orleansk67', note: 'Строки даны в современной орфографии.' },
    { id: 'zemtsov-tarutino', sourceType: 'academic_monograph', host: 'museum', authorOrInstitution: 'В. Н. Земцов; Государственный Бородинский военно-исторический музей-заповедник',
      title: 'Тарутинский марш-маневр М. И. Кутузова (по французским документам) (доклад; выходные данные сборника в файле не показаны)',
      url: 'https://www.borodino.ru/wp-content/uploads/2017/08/13_Zemtsov.pdf' },
    { id: 'histrf-tarutino', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Российское военно-историческое общество, портал «История.РФ»',
      title: 'Тарутинский маневр (статья портала; автор и дата не указаны)', url: 'https://history.ru/read/articles/tarutinskii-manievr' },
  ],
  view: 'garden',
  water: [
    { id: 'nara', kind: 'river', bounds: [-700, 700, -196, -153], level: -0.04, flow: [100, 0.25], shores: ['n', 's'],
      note: yes('Нара: глубина у Тарутина — аршин, ширина — 20 сажен; лагерь на её правом берегу.', MD('19')) },
  ],
  roads: [
    { line: [[1.5, -150], [0.6, -60], [0, 0], [0.8, 60], [3, 140], [8, 260]], width: 7, surface: 'dirt', ruts: true,
      note: yes('Старая Калужская дорога: село на ней в равном расстоянии от Москвы и Калуги.', MD('19')) },
  ],
  groves: [
    { tree: 'pine', area: { bounds: [-560, -240, -140, 320], count: 140, seed: 41 }, height: 24,
      note: once('Лес на левом крыле лагеря.', 'Левое крыло «упиравшееся в лес» и засеки — Михайловский-Данилевский, ч. 3, с. 19; Кутузов: позиция «окружена большею частию обширнейшими лесами» (с. 129). Деревья и места наши.', MD('19, 129')) },
    { tree: 'birch', area: { bounds: [240, 560, -140, 300], count: 120, seed: 43 }, height: 19,
      note: once('Лес на правом крыле.', 'Позиция «окружена большею частию обширнейшими лесами» — Михайловский-Данилевский, ч. 3, с. 129; деревья и места наши.', MD('129')) },
    { tree: 'spruce', area: { bounds: [-520, 520, -480, -230], count: 160, seed: 47 }, height: 22,
      note: ours('Лес за Нарой.', 'Наше допущение; в лесах — неприятельские пути, которые велено было подслушивать ночью (Михайловский-Данилевский, ч. 3, с. 129).', MD('129')) },
    { tree: 'birch', at: [[-18, -12], [18, 20], [-19, 30], [20, -30], [-6, -48]], height: 15, note: ours('Берёзы у изб.', VILLAGE) },
    /* The irregular edge of the clearing beyond the two shelters. Append to
       the groves so none of the existing seeded stands is shuffled. */
    { tree: 'pine', at: [[-61.8, 26.4, 7.5], [-63.4, 27.3, 4.6]],
      note: ours('Сосны за шалашом.', 'Реконструкция. Где на лугу стояли отдельные деревья, неизвестно.') },
    { tree: 'spruce', at: [[-55.1, 0.6, 5.4], [-58.7, 1.7, 8.1]],
      note: ours('Две ели у поляны.', 'Реконструкция растительности бивака.') },
    { tree: 'birch', at: [[-59.3, 4.8, 3.7]],
      note: ours('Молодая берёза на опушке.', 'Реконструкция растительности бивака.') },
    { tree: 'shrub', at: [[-44.5, 28.7, 0.28], [-45.1, 28, 0.54], [-45.7, 27.2, 0.34], [-46.9, 26.8, 0.23],
      [-49.6, 24, 0.36], [-50.6, 23.6, 0.67], [-51.2, 24.1, 0.41], [-48, 13.8, 0.37], [-49.2, 12.9, 0.59],
      [-49.3, 12.2, 0.31], [-45, 9.7, 0.81], [-44.2, 9.5, 0.38], [-43.5, 8.5, 0.52]],
      note: ours('Кусты по краю поляны.', 'Реконструкция растительности бивака.') },
  ],
  clutter: [
    { kind: 'campfire', at: [...NEAR, ...MEADOW, ...LINES_W].map(([x, z], i) => [x, z, (i * 41) % 360]),
      note: once('Огни биваков.', '«Армии велено было разложить множество огней» (Михайловский-Данилевский, ч. 3, с. 76); «по вечерам… зажигались огни биваков» (с. 126). Места огней наши.', MD('76, 126')) },
    { kind: 'campfire', at: MID, scale: 2,
      note: once('Огни биваков в полях.', '«Армии велено было разложить множество огней» — Михайловский-Данилевский, ч. 3, с. 76. Места наши; дальние огни нарисованы крупнее, чтобы читались издали.', MD('76')) },
    { kind: 'campfire', at: FAR, scale: 3.4,
      note: once('Дальние огни лагеря.', '«Казалось, что в лагере стояло 200 или более тысяч человек» — Михайловский-Данилевский, ч. 3, с. 76. Места наши; огни нарисованы крупнее, чтобы читались издали.', MD('76')) },
    { kind: 'shalash', at: [...SHELTERS, ...LINE_SHELTERS, [14.6, 23.6, 215], [16.4, 16.6, 120], [24.6, 9.6, 200], [27.4, 27.4, 75], [21.6, 32.6, 290], [19.4, 36.4, 20], [36, 24.4, 250]],
      note: once('Шалаши.', '«Простые шалаши, сначала наметанные наскоро, становились обширнее» — Михайловский-Данилевский, ч. 3, с. 126; шалаш — и на листе 2528 у Висковатова (ч. 18). Места наши.',
        MD('126'), at('viskovatov-18', 'рис. 2528')) },
    { kind: 'sitter', at: SEATED,
      note: once('Солдаты и ополченцы у огней.', SOLDIER + 'Огней велено было разложить «множество», варить кашу с мясом, петь (Михайловский-Данилевский, ч. 3, с. 76—77). Сколько людей сидело у каждого огня и как, не записано: места и позы наши.', MD('76–77')) },
    { kind: 'stander', at: ROUND,
      note: once('Солдаты и ополченцы греются у огней.', SOLDIER + 'Огни и каша — Михайловский-Данилевский, ч. 3, с. 76—77; места и позы наши.', MD('76–77')) },
    { kind: 'cannon', at: PARK,
      note: once('Резервная артиллерия.', 'Корпуса стали в лагере в четыре линии, «а за ними резервная артиллерия» — Михайловский-Данилевский, ч. 3, с. 17—18; сколько было орудий и где стоял их парк, не сказано: два ряда орудий и их место наши.', MD('17–18')) },
    { kind: 'cart', at: TAR_CARTS, note: ours('Обозные телеги.', 'Наше допущение; обозы купцов с вином, овощами, плодами — Михайловский-Данилевский, ч. 3, с. 125.', MD('125')) },
    { kind: 'arms-stack', at: [[-6.9, 13.4, 20], [-7.0, 3.2, 140], [6.4, 28.6, 75], [-26.6, 42.4, 10], [-21.6, 42.8, 200], [28.4, 48.6, 80], [23.4, 47.6, 300], [-28.5, -10.5, 30], [30, -17, 120], [12.4, 17.6, 60], [25.2, 24.2, 15], [19.6, 11.4, 100]],
      note: ours('Ружья составлены у огней.', 'Наше допущение: на отдыхе ружья составляли, прислонив одно к другому, ранцы клали рядом. Ружьё со штыком и ранец — по листу Висковатова «Гренадер, 1809» (ч. 10, рис. 1314); места наши.', at('viskovatov-10', 'рис. 1314 «Гренадер, 1809»')) },
    /* H-49: the shops among the bivouacs */
    { kind: 'stall', at: [[9.6, 38.6, -8], [13.0, 38.9, 3], [16.4, 39.8, 14]], stall: { goods: ['bread', 'garments', 'thread'], roof: 'canvas' },
      note: once('Лавки среди биваков.', '«Среди биваков открылись у нас лавки с разными потребностями для военных людей, завелась торговля» — Радожицкий, ч. 1, с. 196—197: он служил в артиллерии и стоял в этом лагере. Чем именно торговали и где стояли лавки — наше.', at('radozhitsky-1835-1', 'ч. 1, с. 196—197')) },
    { kind: 'stander', at: [[9.1, 36.9, 172], [10.2, 36.6, 200], [12.6, 37.1, 178], [15.4, 37.9, 188], [16.3, 37.6, 205]],
      note: ours('Солдаты и ополченцы у лавок.', 'Радожицкий, ч. 1, с. 196—197: лавки были «для военных людей», и нижним чинам только что выдали по пять рублей за Бородино. Места и позы наши.', at('radozhitsky-1835-1', 'ч. 1, с. 196—197')) },
    { kind: 'stander', as: 'clerk', at: [[9.6, 39.33, -8], [14.42, 38.78, 15], [15.0, 40.05, 0]],
      note: ours('Торговцы при своих лавках.', 'Наше допущение: у лавок были хозяева; вино и плоды в лагерь слали купеческие общества (Михайловский-Данилевский, ч. 3, с. 125), торговлю среди биваков видел Радожицкий (ч. 1, с. 196—197). Одеты по приказчику у телеги.', at('radozhitsky-1835-1', 'ч. 1, с. 196—197'), MD('125')) },
    { kind: 'haystack', at: [[-26, 20], [27, -6], [-34, -30]], note: ours('Стога.', VILLAGE) },
    { kind: 'woodpile', at: [[-8.2, 21, 90], [7.8, -13, 90], [-8.2, -14, 90]], note: ours('Поленницы у изб.', VILLAGE) },
    { kind: 'fence', at: [[-15.2, 6, 90], [-15.2, 9, 90], [-15.2, 12, 90], [15.2, -10, 90], [15.2, -7, 90], [-15.2, -26, 90], [15.2, -26, 90]], note: ours('Плетни.', VILLAGE) },
    { kind: 'horse', at: beside(TAR_CARTS),
      note: ours('Обозные лошади у телег.', 'Наше допущение: лагерь армии с обозами (Михайловский-Данилевский, ч. 3, гл. IV); лошади и их места наши.') },
    { kind: 'horse', at: [[-4.6, 25.0, 272], [-4.4, 27.4, 265], [-4.7, 29.8, 278]],
      note: ours('Лошади у избы главной квартиры.', 'Лористон «отправился с Князем Волконским на дрожках» и приехал в 10½ часов вечера — Михайловский-Данилевский, ч. 3, с. 76—77. Эти лошади и их места наши.', MD('76–77')) },
    { kind: 'droshky', at: [DROSHKY],
      note: once('Дрожки, на которых князь Волконский привёз Лористона.', 'Лористон «отправился с Князем Волконским на дрожках» мимо биваков и приехал в 10½ часов вечера — Михайловский-Данилевский, ч. 3, с. 76—77, со слов князя Волконского. Облик — общий тип открытых дрожек начала XIX века (длинное сиденье на дрогах, оглобли с дугой), наше допущение: каких именно дрожек, источник не говорит; место наше.', MD('76–77')) },
    { kind: 'horse', at: [inShafts(DROSHKY)],
      note: ours('Лошадь в оглоблях дрожек.', 'Дрожки — Михайловский-Данилевский, ч. 3, с. 76—77; одна лошадь в оглоблях с дугой — общий тип упряжки, масть и место наши.', MD('76–77')) },
    { kind: 'well', at: [[-6.5, -26, 30]], note: ours('Колодец с журавлём.', VILLAGE) },
    { kind: 'barrel', at: [[TABLE.x - 1.2, TABLE.z - 1.6, 0], [-7.6, 16.4, 0]], note: ours('Бочонки.', 'Наше допущение; вино везли в лагерь обозами (Михайловский-Данилевский, ч. 3, с. 125).', MD('125')) },
  ],
  /* B-27: no smoke over the cold kettle — the first step of the quest is to lay its fire (the smoke by the item's state is lane L's) */
  smoke: [...[...NEAR.slice(0, 14), ...MEADOW].map(([x, z]): [number, number, number] => [x, 0.9, z]), [-11.5, 4.6, 16], [11.5, 4.6, -20]],
  /* H-4: what each is busy with, and those the sources add (mothers, a clerk, singers, the poet): tarutino-people-1812.ts */
  people: campaignCoats(atWork([
    /* B-55: an orderly makes the izba ready for the envoy (ours) */
    /* B-57: not in the middle of the room but at the stove by the door, his back to the wall, feeding it for the night */
    { id: 'orderly', space: 'izba', dress: 'grenadier-1812', pose: 'work', at: [OVEN.x1 + 0.7, OVEN.z0 + 0.25], turn: facing([OVEN.x1 + 0.7, OVEN.z0 + 0.25], [OVEN.x1, (OVEN.z0 + OVEN.z1) / 2]), height: 1.71,
      note: ours('Денщик подкладывает дрова в печь: к ночи изба прогреется, посла примут здесь.', FIGURE + 'Что Кутузов принял Лористона «в избе», — Михайловский-Данилевский, ч. 3, с. 77; денщик и его дело — наше допущение. Мундир — по листу Висковатова (ч. 10, рис. 1314).',
        MD('77'), SOLDIER_AT()) },
    { id: 'kutuzov', space: 'street', dress: 'general-1812', pose: 'talk', at: [5.3, 11.6], turn: facing([5.3, 11.6], [3.2, 13.6]), height: 1.68,
      note: once('Кутузов в мундире на улице: «прошу вас ни о чём другом не говорить с ними, кроме о дожде и погоде».',
        KNOWN + 'Генеральский мундир — по листу Висковатова (ч. 10, рис. 1307). Что он «впервые надел мундир» и «вышел на улицу», — Михайловский-Данилевский, ч. 3, с. 77, со слов князя Волконского; где он стоял, не записано.', GENERAL_AT(), MD('77')) },
    ...([[3.2, 13.6], [2.8, 11.9], [4.0, 14.6]] as [number, number][]).map(([x, z], i) => ({
      id: `officer-${i + 1}`, space: 'street', dress: 'general-1812' as const, pose: (i === 1 ? 'talk' : 'stand') as 'talk' | 'stand', at: [x, z] as [number, number],
      turn: facing([x, z], [5.3, 11.6]), height: 1.72 + i * 0.04,
      note: ours(OFFICER_WHO[i]!, GENERAL + 'Кто был среди «окружавших его», источник не называет; чем занят каждый — наше допущение. Слова Кутузова — Михайловский-Данилевский, ч. 3, с. 77.', GENERAL_AT(), MD('77')) })),
    /* Z-9. Возраст — допущение по Целорунго, табл. 54 (data/research/armies-1812, § 1). */
    ...([[6.4, 3.2], [6.4, 13.4]] as [number, number][]).map(([x, z], i) => ({
      id: `sentry-${i + 1}`, space: 'street', dress: 'grenadier-1812' as const, pose: 'stand' as const, at: [x, z] as [number, number], turn: i ? 128 : 86, height: i ? 1.76 : 1.61, years: i ? 24 : 37,
      note: ours(i ? 'Часовой у избы главнокомандующего смотрит вдоль улицы на лагерь.' : 'Часовой у дверей избы главнокомандующего: к Кутузову ждут французского посла.', SOLDIER + 'Часовые у дверей фельдмаршала — у Михайловского-Данилевского (ч. 3, с. 127); их места наши.', SOLDIER_AT(), MD('127')) })),
    /* the militia at the fire with the kettle */
    { id: 'cook', space: 'street', dress: 'militia-1812', pose: 'work', at: [FIRE.x + 1.0, FIRE.z - 0.5], turn: facing([FIRE.x + 1.0, FIRE.z - 0.5], [FIRE.x, FIRE.z]), height: 1.7, palette: KAFTAN,
      note: ours('Ополченец мешает кашу с мясом в солдатском котле.', MILITIA, MILITIA_AT(), MD('77')) },
    { id: 'militia-1', space: 'street', dress: 'militia-1812', pose: 'sit', at: [FIRE.x - 0.4, FIRE.z + 1.88], turn: -10, height: 1.68, palette: ARMYAK,
      note: ours('Ополченец в армяке у огня.', MILITIA, MILITIA_AT()) },
    { id: 'militia-2', space: 'street', dress: 'militia-1812', pose: 'sit', at: [FIRE.x + 0.4, FIRE.z + 1.88], turn: 14, height: 1.74, palette: KAFTAN,
      note: ours('Ополченец у огня.', MILITIA, MILITIA_AT()) },
    { id: 'militia-3', space: 'street', dress: 'militia-1812', pose: 'sit', at: [FIRE.x - 2.08, FIRE.z + 0.4], turn: -84, height: 1.7, palette: TULUP,
      note: ours('Ополченец в тулупе у огня.', MILITIA, MILITIA_AT()) },
    { id: 'militia-4', space: 'street', dress: 'militia-1812', pose: 'talk', at: [FIRE.x - 1.6, FIRE.z - 1.6], turn: facing([FIRE.x - 1.6, FIRE.z - 1.6], [FIRE.x, FIRE.z]), height: 1.59, palette: KAFTAN,
      note: ours('Ополченец рассказывает у огня.', MILITIA, MILITIA_AT()) },
    { id: 'militia-5', space: 'street', dress: 'militia-1812', pose: 'stand', at: [FIRE.x + 1.8, FIRE.z + 1.2], turn: facing([FIRE.x + 1.8, FIRE.z + 1.2], [FIRE.x, FIRE.z]), height: 1.69, palette: ARMYAK,
      note: ours('Ополченец греется у огня.', MILITIA, MILITIA_AT()) },
    /* soldiers about the street: firewood and water for the kettles */
    { id: 'wood', space: 'street', dress: 'grenadier-1812', pose: 'carry', holds: 'firewood', at: [2.2, -30], path: [[2.2, -30], [2.0, 34]], height: 1.72,
      note: ours('Солдат несёт дрова к огням.', SOLDIER + 'Огни велено было разложить к ночи (с. 76); кто носил дрова, не записано.', SOLDIER_AT(), MD('76')) },
    { id: 'water', space: 'street', dress: 'grenadier-1812', pose: 'walk', holds: 'buckets', at: [-1.2, -36], path: [[-1.2, -36], [-1.0, 30]], height: 1.7,
      note: ours('Солдат несёт воду с Нары.', SOLDIER + 'Наше допущение.', SOLDIER_AT()) },
    /* the coachman of the droshky at his horse's head */
    { id: 'coachman', space: 'street', dress: 'peasant-19c', pose: 'stand', at: [0.75, 17.75], turn: facing([0.75, 17.75], [0.4, 18.5]), height: 1.69, palette: [0x3a3a40, 0x5a5048, 0x8a3a2a],
      note: ours('Кучер у дрожек ждёт у головы лошади.', FIGURE + 'Кучера источник не называет: он, его кафтан и место — наше допущение при дрожках, о которых пишет Михайловский-Данилевский (ч. 3, с. 76—77).', MD('76–77')) },
    /* peasants come to ask after their kin */
    { id: 'peasant-1', space: 'street', dress: 'peasant-19c', pose: 'talk', at: [1.2, 24.5], turn: facing([1.2, 24.5], [2.6, 23.4]), height: 1.7, palette: [0x8a7a62, 0x5a5048, 0xa03a2a],
      note: once('Крестьянин из соседней губернии спрашивает об участи своих.', FIGURE + '«Из соседних губерний приезжали крестьяне в лагерь, узнавать об участи своих родственников» — Михайловский-Данилевский, ч. 3, с. 126. Этот вечер и место — наши.', MD('126')) },
    { id: 'militia-6', space: 'street', dress: 'militia-1812', pose: 'talk', at: [2.6, 23.4], turn: facing([2.6, 23.4], [1.2, 24.5]), height: 1.58, palette: KAFTAN,
      note: ours('Ополченец отвечает крестьянину.', MILITIA, MILITIA_AT()) },
    /* the far fires: militia and soldiers about them */
    ...([[-24, 40], [26, 46]] as [number, number][]).flatMap(([cx, cz], g) => [0, 1, 2, 3].map((k) => {
      const a = (k / 4) * Math.PI * 2 + g, x = cx + Math.cos(a) * 1.5, z = cz + Math.sin(a) * 1.5;
      return { id: `camp-${g + 1}-${k + 1}`, space: 'street', dress: (g ? 'grenadier-1812' : 'militia-1812') as 'grenadier-1812' | 'militia-1812',
        pose: (k % 2 ? 'sit' : 'stand') as 'sit' | 'stand', at: [x, z] as [number, number], turn: facing([x, z], [cx, cz]), height: (g ? [1.59, 1.69, 1.72, 1.75] : [1.63, 1.69, 1.58, 1.75])[k]!,
        ...(g === 0 ? { palette: k === 2 ? TULUP : KAFTAN } : {}),
        note: ours(g ? SOLDIER_WHO[k]! : MILITIA_WHO[k]!, (g ? SOLDIER : MILITIA) + ' Чем занят каждый у огня — наше допущение; «Армии велено было разложить множество огней… варить кашу с мясом» — Михайловский-Данилевский, ч. 3, с. 76—77; «Людей снабдили сапогами, валенками, полушубками» — там же, с. 125.', (g ? SOLDIER_AT() : MILITIA_AT()), MD('76'), MD('125')) };
    })),
  ])),
  weather: { cover: 0.35, wind: { k: 0.22 },
    note: ours('Тихий осенний вечер, лёгкие облака.', 'Погоды вечера 23 сентября (5 октября) прочитанные источники не записали; Кутузов велел офицерам говорить с французами только о ней.') },
  gaps: [
    'Кутузов — по портрету эпохи (см. «Облик +»). Генералы, солдаты, ополченцы и крестьяне — фигуры эпохи, не портреты: лица у всех разные и ни с кого не списаны.',
    'Облик Тарутина 1812 года, его улица и изба Кутузова по источнику не установлены; Лористона Кутузов принимал «в избе» (с. 77), а через три дня главная квартира перешла в Леташевку (с. 21).',
    'Огни биваков и шалаши расставлены нами: число и места не записаны.',
    'Пешего воина Московского ополчения (рис. 2526) в скане нет: фигура ополченца собрана по тексту Положения 15 июля 1812 года и листам 2527–2528. Вензеля под крестом на шапке нет: он мельче, чем видно с шага.',
    'Лист на столе перерисован нами по плану № 48 (атлас к ч. 3, к с. 19) без штриховки холмов, номеров корпусов и надписей; дорога на Тулу уходит за край плана — её линия наша.',
    'Сколько длился разговор Кутузова с Лористоном, в скане читается неуверенно — в сцену не вынесено.',
    'Дрожки, на которых Волконский вёз Лористона мимо биваков (с. 76—77), — общий тип открытых дрожек начала XIX века: изображения именно этих дрожек нет, где они стояли, не записано.',
  ],
};
