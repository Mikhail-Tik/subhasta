/* Малоярославец, вечер 12 (24) октября 1812 года: город горит, у Калужской заставы бьют пушки Козена, на Калужской дороге стоит
   русская армия — путь Наполеона на Калугу закрыт.

   Что держит сцену. Михайловский-Данилевский, «Описание Отечественной войны 1812 года», ч. 3 (1840), гл. XV «Сражение при
   Малоярославце» (с. 279–293) и план № 61: марш Дохтурова и записка карандашом из Спасского (с. 280–281), утро — город пять раз
   переходит из рук в руки (с. 284), полдень — Наполеон на берегу Лужи видит штыки армии Кутузова (с. 285), после полудня — орудия
   Козена у Калужской заставы (с. 287), Кутузов под ядрами (с. 288), вечер — «вокруг обгорелых труб, посреди пламени» (с. 290),
   тёплая ночь и донесение Государю (с. 292–293). Свидетели с другой стороны: капитан Лабом из штаба IV корпуса (1814, p. 249–253)
   и адъютант Наполеона Сегюр (1826, t. II, p. 121–127). Литературный отклик — Толстой о Дохтурове («Война и мир», т. IV, с. 107).

   Исследование — data/research/maloyaroslavets-1812/research.md (22 декабря 2026 года). Облик заставы, улицы и домов по источнику
   не установлен: застава, дома, кладбище и церкви — допущение по типу уездного города; где стояли орудия Козена и где был Кутузов
   вечером, не записано. Час — 17 ч 30 мин (наш расчёт: солнце садится около 16 ч 35 мин); Луна взойдёт около 20 ч (наш расчёт). */

import { HUT, HUT_CLUTTER, HUT_DOOR, HUT_FABRIC, HUT_ITEMS, HUT_NOTE, HUT_PEOPLE } from './gorodnya-1812';
import { campaignCoats } from './soldiers-1812';
import type { FabricPart, RoomScene, Sourced, SkylineItem } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

const MD = (pages: string) => at('md-1840-3', `ч. 3, с. ${pages}`);
const PLAN = () => at('md-1840-3', 'ч. 3, план № 61 «План сражения при Малоярославце» (вклейка после с. 287)');
const LAB = (pages: string) => at('labaume-1814', `p. ${pages}`);
const TOWN = 'Облик Малоярославца 1812 года, его заставы, улиц и домов по источнику не установлен: дома, застава и кладбище — наше допущение по типу уездного города; что город горел, — Михайловский-Данилевский, ч. 3, с. 287, 290.';

/* ———— the ground (x east of the road, z south: −z runs up the Kaluga road into the town, true bearing 30°) ———— */
const D2R = Math.PI / 180;
const GATE = -34;                                         // the Kaluga gate, where the road enters the town
const CHEST = { x: 3.4, z: -5.4, h: 0.62 };                // an ammunition chest behind the guns: the things on its lid
const CRATE = { x: -6.9, z: -9.0, h: 0.7 };               // a crate by the road where Kutuzov stands
const BIVOUAC = { x: -9.2, z: 27.8 };
const SUMA = { x: BIVOUAC.x + 2.1, z: BIVOUAC.z + 0.9 }; // B-51, B-56: a cartridge box laid on the log by the bivouac fire, off the ground (the place: ours)
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

function stream(seed: number): () => number {
  let a = seed;
  return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; };
}

/* the street beyond the gate: what stands, what burns, what has burned down to its stove (ours: which house is which is not recorded) */
type Lot = 'whole' | 'burning' | 'burnt';
const ROWS: [number, Lot[]][] = [
  [-12.5, ['burnt', 'burning', 'whole', 'burnt', 'burning', 'whole', 'burning', 'whole']],
  [11, ['burning', 'burnt', 'burnt', 'whole', 'burning', 'burnt', 'whole', 'burning']],
];
const LOTS: { x: number; z: number; lot: Lot }[] = ROWS.flatMap(([x, lots]) => lots.map((lot, i) => ({ x, z: -48 - i * 15, lot })));

const SOOT = 0x241e1a, BRICK = 0x6a4a3c;
function house(x: number, z: number, lot: Lot, i: number): FabricPart[] {
  const sx = x < 0 ? 1 : -1;                                 // the stove stands on the street side
  const stove: FabricPart[] = [
    { kind: 'box', at: [x + sx * 1.4, 0, z + 0.8], size: [1.7, 1.8, 1.6], material: 'brick', tint: lot === 'whole' ? 0x8a6a58 : BRICK },
    { kind: 'box', at: [x + sx * 1.4, 1.8, z + 0.8], size: [0.6, lot === 'burnt' ? 3.1 : 2.2, 0.6], material: 'brick', tint: 0x4a3630 },
  ];
  if (lot === 'whole') return [{ kind: 'box', at: [x, 0, z], size: [7, 2.7, 8], material: 'log',
    dress: { style: 'rus-wood', floors: 1, bays: 2, roof: 'gable', roofMaterial: i % 2 ? 'thatch' : 'shingle', porch: false } }];
  if (lot === 'burnt') return [
    ...stove,
    { kind: 'box', at: [x, -0.01, z], size: [7.6, 0.04, 8.6], material: 'earth', tint: 0x2a2622 },
    { kind: 'box', at: [x, 0, z + 4], size: [7, 0.5, 0.3], material: 'log', tint: SOOT },
    { kind: 'box', at: [x - sx * 3.5, 0, z], size: [0.3, 0.35, 8], material: 'log', tint: SOOT },
    { kind: 'box', at: [x + sx * 0.5, 0, z - 4], size: [3.5, 0.7, 0.3], material: 'log', tint: SOOT },
  ];
  return [
    ...stove,
    { kind: 'box', at: [x, 0, z - 4], size: [7, 1.0, 0.3], material: 'log', tint: 0x3a2a1e },
    { kind: 'box', at: [x, 0, z + 4], size: [4.5, 0.8, 0.3], material: 'log', tint: 0x3a2a1e },
    { kind: 'box', at: [x - sx * 3.5, 0, z], size: [0.3, 0.6, 8], material: 'log', tint: 0x3a2a1e },
  ];
}

const fabric: FabricPart[] = [
  { kind: 'box', at: [0, -0.06, 0], size: [900, 0.05, 900], material: 'grass', tint: 0x5d5a44 },
  /* the trodden ground about the battery */
  { kind: 'box', at: [0, -0.02, -6], size: [34, 0.03, 40], material: 'earth', tint: 0x4a4034 },
  ...LOTS.flatMap((l, i) => house(l.x, l.z, l.lot, i)),
  /* the Kaluga gate: two whitewashed pillars; the barrier pole thrown down; the guard's box */
  ...[-5.4, 5.4].flatMap((x): FabricPart[] => [
    { kind: 'box', at: [x, 0, GATE], size: [0.9, 3.4, 0.9], material: 'plaster', tint: 0xa8a294 },
    { kind: 'box', at: [x, 3.4, GATE], size: [1.1, 0.22, 1.1], material: 'plaster', tint: 0x98927f },
    { kind: 'box', at: [x, 3.62, GATE], size: [0.55, 0.5, 0.55], material: 'plaster', tint: 0x98927f },
    /* A-27: a pillar of a town's gate, not a post: its plinth, a sunk panel on each face, a band under the cap, a rounded knob on the top
       (ours, after the common whitewashed gate pillars of a district town) */
    { kind: 'box', at: [x, 0, GATE], size: [1.06, 0.45, 1.06], material: 'plaster', tint: 0x9a9486 },
    { kind: 'box', at: [x, 0.45, GATE], size: [0.98, 0.06, 0.98], material: 'plaster', tint: 0x948e80 },
    { kind: 'box', at: [x, 3.22, GATE], size: [0.98, 0.1, 0.98], material: 'plaster', tint: 0x948e80 },
    ...([[0, 0.456], [0, -0.456], [0.456, 0], [-0.456, 0]] as const).map(([dx, dz]): FabricPart => ({ kind: 'box', at: [x + dx, 0.85, GATE + dz], size: [dx ? 0.012 : 0.56, 2.05, dz ? 0.012 : 0.56], material: 'plaster', tint: 0x8c867a })),
    { kind: 'box', at: [x, 4.12, GATE], size: [0.66, 0.08, 0.66], material: 'plaster', tint: 0x8c867a },
    { kind: 'cylinder', at: [x, 4.2, GATE], size: [0.24, 0.08, 0.24], material: 'plaster', tint: 0x98927f },
    { kind: 'cylinder', at: [x, 4.28, GATE], size: [0.44, 0.16, 0.44], material: 'plaster', tint: 0xa8a294 },
    { kind: 'dome', at: [x, 4.44, GATE], size: [0.44, 0.22, 0.44], material: 'plaster', tint: 0xa8a294 },
  ]),
  /* the pole thrown down across the road, painted in black and white bands (ours, after the common state barrier), and the forked post
     it rested on when the road was shut */
  ...Array.from({ length: 14 }, (_, i): FabricPart => {
    const a = (14 * Math.PI) / 180, s = -3.4 + 0.486 * (i + 0.5);
    return { kind: 'box', at: [1.6 + Math.cos(a) * s, 0, GATE + 2.2 - Math.sin(a) * s], size: [0.486, 0.14, 0.14], turn: 14, material: 'board', tint: i % 2 ? 0x1f1d1b : 0xd8d0c0 };
  }),
  { kind: 'box', at: [4.4, 0, GATE], size: [0.18, 1.05, 0.18], material: 'board', tint: 0x4a3e30 },
  ...[-0.09, 0.09].map((dx): FabricPart => ({ kind: 'box', at: [4.4 + dx, 1.05, GATE], size: [0.07, 0.22, 0.12], material: 'board', tint: 0x4a3e30 })),
  { kind: 'box', at: [7.8, 0, GATE - 1.6], size: [1.3, 2.4, 1.3], material: 'board', tint: 0x7a6a54 },
  { kind: 'box', at: [7.8, 2.4, GATE - 1.6], size: [1.6, 0.16, 1.6], material: 'board', tint: 0x5a4a3a },
  /* the churchyard wall west of the gate (Labaume: riflemen behind the wall of a cemetery; where it stood, ours) */
  ...([[[-40, -64], [-19, -64]], [[-40, -30], [-32, -30]], [[-27, -30], [-19, -30]], [[-19, -64], [-19, -47]], [[-19, -42], [-19, -30]], [[-40, -64], [-40, -30]]] as [[number, number], [number, number]][])
    .map(([[ax, az], [bx, bz]]): FabricPart => ({ kind: 'box', at: [(ax + bx) / 2, 0, (az + bz) / 2], size: [Math.max(0.5, Math.abs(bx - ax)), 1.3, Math.max(0.5, Math.abs(bz - az))], material: 'plaster', tint: 0x7e786a })),
  /* the ammunition chest behind the guns, a crate by Kutuzov */
  { kind: 'box', at: [CHEST.x, 0, CHEST.z], size: [1.5, CHEST.h, 0.72], material: 'board', tint: 0x3f4b33 },
  { kind: 'box', at: [CHEST.x, CHEST.h - 0.03, CHEST.z], size: [1.56, 0.04, 0.78], material: 'board', tint: 0x36412c },
  /* A-27: the chest is a thing of the artillery park, not a crate: iron bands across it and round its corners, iron handles at its ends,
     the planks of its sides, two skids under it (ours, after the common ammunition chest) */
  ...[-0.55, 0, 0.55].map((dx): FabricPart => ({ kind: 'box', at: [CHEST.x + dx, 0.06, CHEST.z], size: [0.06, CHEST.h - 0.06, 0.74], material: 'iron', tint: 0x2a2a28 })),
  ...[-1, 1].flatMap((sx): FabricPart[] => [-1, 1].map((sz): FabricPart => ({ kind: 'box', at: [CHEST.x + sx * 0.73, 0.06, CHEST.z + sz * 0.34], size: [0.06, CHEST.h - 0.07, 0.06], material: 'iron', tint: 0x2a2a28 }))),
  ...[-1, 1].map((sx): FabricPart => ({ kind: 'cylinder', at: [CHEST.x + sx * 0.77, CHEST.h * 0.62 - 0.09, CHEST.z], size: [0.18, 0.03, 0.18], roll: 90, material: 'iron', tint: 0x2a2a28 })),
  ...[0.2, 0.4].map((y): FabricPart => ({ kind: 'box', at: [CHEST.x, y, CHEST.z + 0.362], size: [1.48, 0.012, 0.01], material: 'board', tint: 0x2c3524 })),
  ...[-1, 1].map((sz): FabricPart => ({ kind: 'box', at: [CHEST.x, 0, CHEST.z + sz * 0.26], size: [1.62, 0.06, 0.1], material: 'board', tint: 0x4a3a28 })),
  { kind: 'box', at: [CRATE.x, 0, CRATE.z], size: [0.8, CRATE.h, 0.6], material: 'board', tint: 0x6a5a44 },
  /* A-27: the crate's battens at its corners and across its lid, the seams of its planks */
  ...[-1, 1].flatMap((sx): FabricPart[] => [-1, 1].map((sz): FabricPart => ({ kind: 'box', at: [CRATE.x + sx * 0.38, 0, CRATE.z + sz * 0.28], size: [0.06, CRATE.h + 0.01, 0.06], material: 'board', tint: 0x54462f }))),
  ...[-0.25, 0.25].map((dx): FabricPart => ({ kind: 'box', at: [CRATE.x + dx, CRATE.h, CRATE.z], size: [0.07, 0.02, 0.62], material: 'board', tint: 0x54462f })),
  ...[0.24, 0.47].map((y): FabricPart => ({ kind: 'box', at: [CRATE.x, y, CRATE.z + 0.302], size: [0.72, 0.01, 0.008], material: 'board', tint: 0x3e3426 })),
  /* logs about the bivouac fire */
  { kind: 'box', at: [BIVOUAC.x + 2.1, 0, BIVOUAC.z + 0.2], size: [0.34, 0.4, 2.0], material: 'log', tint: 0x6e5a42 },
];

/* ———— the town afire beyond the near street, the French on the heights over the Luzha, the Russian army behind (bearings true) ———— */
const BASE = -1;
const townFires: SkylineItem[] = [], frenchFires: SkylineItem[] = [], russianFires: SkylineItem[] = [];
{
  const R = stream(1210);
  for (let i = 0; i < 36; i++) {
    const d = 260 + Math.pow(R(), 0.8) * 760;
    townFires.push({ type: 'blaze', bearing: 350 + 85 * R(), distance: d, base: BASE + 3 + 5 * R(), size: 6 + 7 * R() + d * 0.004, height: 12 + 16 * R(), wind: 30, lean: 16, seed: i + 1 });
  }
  for (let i = 0; i < 80; i++) {
    const d = 1500 + 1100 * R();
    frenchFires.push({ type: 'blaze', bearing: 318 + 110 * R(), distance: d, base: BASE + (d - 1400) * 0.025, size: 3 + d * 0.002 + 2 * R(), height: 4 + 3 * R(), wind: 30, lean: 8, seed: 200 + i });
  }
  for (let i = 0; i < 90; i++) {
    const d = 480 + Math.pow(R(), 0.7) * 2200;
    russianFires.push({ type: 'blaze', bearing: 135 + 150 * R(), distance: d, base: BASE + d * 0.004, size: 3 + d * 0.003 + 2 * R(), height: 4 + 3 * R(), wind: 30, lean: 8, seed: 400 + i });
  }
}
const SKY: SkylineItem[] = [
  { type: 'ground', bearing: [0, 359.9], distance: [300, 30000], base: BASE, tint: 0x4a4a3a },
  { type: 'town', bearing: [345, 80], distance: [260, 1050], base: BASE, count: 150, seed: 5, height: [4, 8] },
  { type: 'onion-church', bearing: 22, distance: 560, base: BASE + 3, height: 24, width: 10, heads: 5, belfry: 30 },
  { type: 'onion-church', bearing: 58, distance: 900, base: BASE + 5, height: 20, width: 8, heads: 1 },
  /* B-64: by plan № 61 as the core lane reads it (B-60): the church with two houses over the ravine where the road comes up from the
     bridge into the town (Bogdanovich, vol. 3, p. 33; on the plan not marked, its place by the text), and by the bridge an enclosure with
     a cross that the plan draws and does not name; four villages at their places on the sheet. Bearings and distances from the gate */
  { type: 'onion-church', bearing: 31, distance: 1170, base: BASE - 4, height: 22, width: 9, heads: 1, belfry: 26 },
  { type: 'onion-church', bearing: 33, distance: 1520, base: BASE - 10, height: 26, width: 11, heads: 5 },
  { type: 'town', bearing: [136, 141], distance: [1900, 2000], base: BASE + 6, count: 14, seed: 61, height: [4, 6] },
  { type: 'town', bearing: [218, 223], distance: [2060, 2160], base: BASE + 4, count: 14, seed: 62, height: [4, 6] },
  { type: 'town', bearing: [267, 271], distance: [2300, 2400], base: BASE + 2, count: 12, seed: 63, height: [4, 6] },
  { type: 'town', bearing: [11, 14], distance: [3680, 3780], base: BASE + 20, count: 12, seed: 64, height: [4, 6] },
  ...townFires,
  /* the high left bank of the Luzha over the town, where Napoleon stood his guard and Davout's divisions */
  { type: 'hills', bearing: [305, 95], distance: 2700, base: BASE, height: [30, 48], seed: 3 },
  ...frenchFires,
  /* the plain and the woods about the Russian position */
  { type: 'hills', bearing: [95, 305], distance: 4200, base: BASE, height: [12, 24], seed: 9 },
  ...russianFires,
];

/* the fires of the Russian bivouacs in the fields behind the battery (places ours) */
const NEAR: [number, number, number][] = [], MID: [number, number, number][] = [], FAR: [number, number, number][] = [];
{
  const R = stream(24);
  while (NEAR.length < 40) {
    const x = -190 + 380 * R(), z = 32 + 200 * Math.pow(R(), 0.9);
    if (Math.abs(x) < 9) continue;
    NEAR.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(360 * R())]);
  }
  while (MID.length < 60) {
    const a = (105 + 150 * R()) * D2R, r = 175 + 125 * R();
    MID.push([Math.round(Math.sin(a) * r), Math.round(-Math.cos(a) * r), Math.round(360 * R())]);
  }
  while (FAR.length < 80) {
    const a = (100 + 160 * R()) * D2R, r = 305 + 130 * R();
    FAR.push([Math.round(Math.sin(a) * r), Math.round(-Math.cos(a) * r), Math.round(360 * R())]);
  }
}
const BURNING = LOTS.filter((l) => l.lot === 'burning'), BURNT = LOTS.filter((l) => l.lot === 'burnt');
/* B-64: the men about the near fires of the bivouacs, where the field stood empty: two on the ground or on their packs, one to three on
   their feet, their faces to the fire, and their muskets stacked by it (the bivouacs «в ружейном выстреле» — с. 292; the men, their
   number and places ours). Only the fires within reach of the eye get men: farther off a fire is all one sees */
const SEATED: [number, number, number][] = [], ROUND: [number, number, number][] = [], STACKS: [number, number, number][] = [];
/* B-64: and the fires of the bivouac itself round the place where the eye stands, off the road (ours) */
const BIV: [number, number, number][] = [[-30, 24, 40], [-36, 40, 110], [-26, 52, 200], [-12, 58, 300], [14, 50, 20], [18, 34, 140], [-44, 30, 250],
  [-50, 50, 330], [-20, 74, 70], [12, 86, 160], [28, 62, 210], [-60, 70, 280], [34, 40, 10], [-8, 96, 90]];
{
  const R = stream(97), deg = 180 / Math.PI, tidy = (v: number): number => Math.round(v * 100) / 100;
  for (const [x, z] of [...NEAR.filter(([x, z]) => Math.hypot(x + 9, z - 28) < 150), ...BIV]) {
    const a = R() * Math.PI * 2, on = (b: number, d: number): [number, number, number] => [tidy(x + Math.sin(b) * d), tidy(z + Math.cos(b) * d), Math.round(b * deg)];
    for (let i = 0, n = 2 + Math.floor(R() * 1.99); i < n; i++) SEATED.push(on(a + i * 0.9, 1.6));
    for (let i = 0, n = 1 + Math.floor(R() * 2.99); i < n; i++) ROUND.push(on(a + 2.4 + i * 0.8 + R() * 0.4, 1.8 + 0.6 * R()));
    STACKS.push([tidy(x + Math.sin(a + 4.4) * 3.2), tidy(z + Math.cos(a + 4.4) * 3.2), Math.round(R() * 360)]);
  }
}
/* B-64: the wagons of the army behind the bivouacs (ours: the army had come all night from Tarutino, с. 286) */
const MAL_CARTS: [number, number, number][] = [[-48, 62, 30], [-56, 68, 20], [-64, 61, 40], [36, 74, 160], [44, 80, 150]];
/* the spyglass looks at the heights of the left bank: true bearing 0°, about 2 km (the scene's −z is 30° true) */
const HEIGHTS: [number, number, number] = [Math.sin(-30 * D2R) * 2100, 30, -Math.cos(-30 * D2R) * 2100];

const FIGURE = 'Фигура эпохи, не портрет: лицо своё, ни с кого не списано. ';
const KNOWN = 'Лицо, рост и приметы — по портрету эпохи (см. «Облик +»). ';
const GENERAL = FIGURE + 'Генеральский мундир — по листу Висковатова (ч. 10, рис. 1307). ';
const GENERAL_AT = () => at('viskovatov-10', 'рис. 1307 «Штаб-офицер и генерал гренадерских полков, 1807–1811»');
const SOLDIER = FIGURE + 'Шинель, кивер, перевязи, ранец и ружьё — по листу Висковатова «Гренадер, 1809» (ч. 10, рис. 1314). ';
const SOLDIER_AT = () => at('viskovatov-10', 'рис. 1314 «Гренадер, 1809»');
/* B-41: what each of the two men at each gun is doing (ours): the one who stands, the one at work */
/* B-41: what each of the staff, of the column and of the men at the fire is doing (ours) */
const STAFF_WHO = ['Офицер штаба упрашивает Кутузова уйти из-под выстрелов.', 'Генерал смотрит на город, откуда доносится пальба.', 'Адъютант ждёт приказа, чтобы скакать к войскам.'];
const COLUMN_WHO = ['Солдат 8-го корпуса идёт в город сменить уставших за день.', 'Солдат шагает в колонне, ружьё на плече.', 'Солдат идёт в город на ночь: его полк сменит тех, кто дрался с утра.', 'Солдат на ходу поправляет ремень сумки.', 'Унтер-офицер ведёт свой ряд к заставе.', 'Солдат оглядывается на тех, кто возвращается из города.', 'Солдат идёт молча: впереди улицы, где весь день дрались.', 'Солдат в хвосте колонны прибавляет шагу.'];
const BIVOUAC_WHO = ['Солдат греет руки у бивачного огня.', 'Солдат помешивает кашу в котелке.', 'Солдат сушит у огня мокрые портянки.', 'Солдат стоит у огня и слушает пальбу у города.'];
const GUNNER_WHO = [['Канонир смотрит на город: до одиннадцати утра он пять раз переходил из рук в руки.', 'Канонир прочищает ствол банником после выстрела.'], ['Канонир следит, куда легло ядро.', 'Канонир подносит к орудию заряд.'], ['Канонир ждёт команды полковника Козена.', 'Канонир наводит орудие, подправляя клин под казёнником.'], ['Канонир вытирает с лица пороховую копоть.', 'Канонир подаёт к запалу пальник.']];
const GUNNER = FIGURE + 'Мундир, кивер с белым султаном, чакчиры с красными лампасами, перевязь и сабля — по листу Висковатова «Канонир Гвардейской Конной Артиллерии, 1812–1814» (ч. 16, рис. 2189; с. 19). ';
const GUNNER_AT = () => at('viskovatov-16', 'с. 19; рис. 2189 «Канонир Гвардейской Конной Артиллерии, 1812–1814»');

export const maloyaroslavets1812: RoomScene = {
  schemaVersion: '2.31',
  id: 'maloyaroslavets-1812',
  place: 'Малоярославец',
  title: 'Малоярославец: у Калужской заставы',
  year: 1812,
  date: '1812-10-24',
  hour: 17.5,
  lat: 55.006,
  lng: 36.455,
  north: 30,
  calendar: 'julian',
  dateLine: '12 (24) октября 1812 года, вечер',
  person: { name: 'Д. С. Дохтуров', life: 'генерал от инфантерии, командир 6-го пехотного корпуса' },
  lede: yes('12 (24) октября 1812 года. С пяти часов тёмного утра Малоярославец переходит из рук в руки, к вечеру город горит. Русская армия стоит на Калужской дороге: путь Наполеону на Калугу закрыт.',
    MD('284–290'), LAB('249–251')),
  spaces: [
    { id: 'gate', name: 'У Калужской заставы', kind: 'street', bounds: [-40, 40, -100, 60], ceiling: 30,
      blocks: [
        [CHEST.x - 0.8, CHEST.x + 0.8, CHEST.z - 0.45, CHEST.z + 0.45],
        [CRATE.x - 0.45, CRATE.x + 0.45, CRATE.z - 0.35, CRATE.z + 0.35],
        [BIVOUAC.x - 0.9, BIVOUAC.x + 0.9, BIVOUAC.z - 0.9, BIVOUAC.z + 0.9],
        ...([[-10, -13], [-5, -14], [4.6, -14], [9.8, -13]] as [number, number][]).map(([x, z]): [number, number, number, number] => [x - 0.95, x + 0.95, z - 1.0, z + 2.8]),
        ...[-5.4, 5.4].map((x): [number, number, number, number] => [x - 0.5, x + 0.5, GATE - 0.5, GATE + 0.5]),
        [7.1, 8.5, GATE - 2.3, GATE - 0.9],
        ...LOTS.filter((l) => l.z > -96).map((l): [number, number, number, number] => [l.x - 3.7, l.x + 3.7, l.z - 4.2, l.z + 4.2]),
        [-40, -18.5, -64.5, -63.5], [-40, -31.5, -30.5, -29.5], [-27.5, -18.5, -30.5, -29.5], [-19.5, -18.5, -64.5, -46.5], [-19.5, -18.5, -42.5, -29.5],
      ],
      eye: [1.4, 1.7, 1.5], aim: [-1.2, 3.0, -110], fov: 58, doors: [{ to: 'bivouac', at: [-6, 21.5], label: 'К биваку у дороги' }, HUT_DOOR] },
    /* B-51: the bivouac by the road, the grenadiers about their fire (the bench and the note-book stay with the gate's things) */
    { id: 'bivouac', name: 'Бивак у дороги', kind: 'yard', bounds: [-20, 2, 18, 40], ceiling: 30,
      blocks: [[BIVOUAC.x - 0.9, BIVOUAC.x + 0.9, BIVOUAC.z - 0.9, BIVOUAC.z + 0.9], [BIVOUAC.x - 1.0, BIVOUAC.x + 1.0, BIVOUAC.z - 2.6, BIVOUAC.z - 2.0]],
      eye: [-4.5, 1.7, 33], aim: [-9.6, 0.8, 27.6], fov: 58, doors: [{ to: 'gate', at: [-6, 20.2], label: 'К Калужской заставе' }] },
    /* H-28: the same night on the other side of the river */
    HUT,
  ],
  fabric: {
    parts: [...fabric, ...HUT_FABRIC],
    features: [{ kind: 'skyline', id: 'maloyaroslavets-1812', proxy: 720, visibility: 4500, items: SKY }],
    measure: yes('Малоярославец — небольшой уездный город Калужской губернии на правом берегу реки Лужи; Лужа обходит его с севера.', MD('279'), PLAN()),
    reconstructed: [
      HUT_NOTE,
      TOWN,
      'По плану № 61 в прочтении потока «Ядро 1812» (data/research/v53): от заставы церковь над оврагом у въезда с моста — в 1,2 км на пеленге 31° (Богданович, т. 3, с. 33; на плане не помечена), ограда с крестом у моста — в 1,5 км (на плане без подписи; Черноостровский монастырь источники сцены не называют), деревни Марьино, Немцово, Терентьево и Малечкино — по их точкам на листе; облик всех их наш, привязка плана — с погрешностью до 1 км.',
      'Люди у ближних бивачных огней, ружья в козлах и обозные телеги за биваками — наши: бивак «в ружейном выстреле от Малоярославца» — Михайловский-Данилевский, ч. 3, с. 292.',
      'Шлагбаум заставы в чёрно-белую полосу и его упор — наше допущение по типу казённых шлагбаумов; о шлагбауме Калужской заставы документа нет.',
      'Какие дома стоят, какие горят и от каких остались одни печи, — наше распределение: «перестрелка… длилась вокруг обгорелых труб, посреди пламени, пожиравшего уцелевшие домы» (с. 290).',
      'Пожар города вдали, церкви, кладбище у заставы — наши: стена кладбища, из-за которой стреляли по генералу Дельзону, — у Лабома (p. 249), где она стояла, не сказано.',
      'Орудия Козена у Калужской заставы — по Михайловскому-Данилевскому (с. 287); их места и наводка наши. Зарядный ящик и ящик у Кутузова — наши.',
      'Огни французских биваков на высотах левого берега и русских — в полях за батареей расставлены нами по плану № 61.',
      'Час — 17 ч 30 мин: наш расчёт по солнцу 24 октября на широте города (закат около 16 ч 35 мин). Луна взойдёт около 20 ч над городом — тоже наш расчёт.',
      'Поля, перелески и холмы за городом и батареей — наши: план № 61 даёт город и позиции, дальше плана местности у сцены нет; они нигде не заслоняют того, что показано по источникам.',
    ],
  },
  items: [
    {
      id: 'canister', name: 'Картечный заряд', shape: 'mal-canister', space: 'gate', at: [CHEST.x - 0.45, CHEST.h + 0.004, CHEST.z - 0.08], turn: 0,
      lenses: ['science', 'history'], feel: 'metal',
      caption: yes('Полковник Козен велел зарядить 4 орудия картечью и подскакал с ними к Калужской заставе. До конца боя враг не мог из неё показаться.', MD('287')),
      detail: ours('Картечь — жестяной стакан с чугунными пулями на деревянном поддоне: выстрел в упор разлетается, как огромная дробь.',
        'Устройство картечного заряда в прочитанных источниках не описано: стакан, пули и поддон — по типу полевой артиллерии начала XIX века, наше допущение.'),
      action: { verb: 'Снять крышку', done: 'Картечь внутри', states: 2 },
    },
    {
      id: 'linstock', name: 'Пальник', shape: 'mal-linstock', space: 'gate', at: [CHEST.x + 0.05, CHEST.h + 0.004, CHEST.z + 0.22], turn: 4,
      lenses: ['science', 'history'], feel: 'wood',
      caption: ours('Пальник — древко с железной головкой, в ней тлеет фитиль. Им поджигали порох в запале орудия.',
        'Пальник и фитиль — по типу полевой артиллерии эпохи; в прочитанных источниках сцены не описаны.'),
      detail: yes('Наши батареи, особенно стоявшие влево от города, сильно поражали неприятеля, когда он переходил мост через Лужу.', MD('284–285')),
      action: { verb: 'Зажечь фитиль', done: 'Фитиль тлеет', states: 2 },
    },
    {
      id: 'spyglass', name: 'Подзорная труба', shape: 'pokl-spyglass', space: 'gate', at: [CHEST.x + 0.48, CHEST.h + 0.004, CHEST.z - 0.12], turn: 70,
      lenses: ['history', 'science'], feel: 'metal',
      caption: yes('Кутузов не уходил из-под выстрелов: хотел своими глазами понять намерения Наполеона — «дело шло об обороте всего похода».', MD('288')),
      detail: yes('На высотах левого берега Лужи Наполеон расставил гвардию, конницу и дивизии Даву; одна батарея била под его личным распоряжением.', MD('288–289')),
      action: { verb: 'Посмотреть в трубу', done: 'Левый берег в трубе', states: 2 },
      sight: { at: HEIGHTS, fov: 6, label: 'Высоты левого берега Лужи · около 2 км', from: [2.6, 0.4] },
    },
    {
      id: 'note', name: 'Записка карандашом', shape: 'mal-note', space: 'gate', at: [CHEST.x - 0.1, CHEST.h + 0.004, CHEST.z - 0.14], turn: -14,
      lenses: ['history', 'art'], feel: 'paper',
      caption: yes('Дохтуров писал Кутузову карандашом из Спасского: обыватели разрушили плотины на Протве, войскам не перейти без моста.', MD('280–281')),
      detail: yes('Толстой о нём: «тот самый скромный, маленький Дохтуров»; о нём «почти ни слова», и это умолчание «доказывает его достоинства».',
        at('tolstoy-1912-4', 'т. IV, ч. 2, гл. XV, с. 107')),
      action: { verb: 'Развернуть записку', done: 'Записка прочитана', states: 2 },
    },
    {
      id: 'ball', name: 'Ядро', shape: 'mal-ball', space: 'gate', at: [-1.6, 0, -3.0], turn: 0,
      lenses: ['history', 'science'], feel: 'metal',
      caption: yes('Корпуса строились на Калужской дороге под ядрами, перелетавшими через Кутузова; вокруг него свистели пули.', MD('288')),
      detail: yes('У Калужской заставы Козен едва мог выстроить орудия: на земле «грудами» лежали мёртвые и раненые.', MD('287')),
    },
    {
      id: 'bayonet', name: 'Штык', shape: 'mal-bayonet', space: 'gate', at: [-1.2, 0, -8.4], turn: 32,
      lenses: ['history', 'society'], feel: 'metal',
      caption: yes('Софийский и Либавский полки несколько раз без выстрелов кидались в штыки. До 11 часов утра город пять раз переходил из рук в руки.', MD('284')),
      detail: once('Француз Лабом пишет: генерал Дельзон, защищая заставу города, упал с пулей во лбу — стрелки били из-за стены кладбища.',
        'Э. Лабом, капитан штаба IV корпуса, участник боя: Relation circonstanciée… (1814), p. 249, перевод редакции. Гибель Дельзона — и у Михайловского-Данилевского (ч. 3, с. 284); про стену кладбища — только у Лабома.',
        LAB('249'), MD('284')),
    },
    {
      id: 'plan', name: 'План сражения', shape: 'mal-plan', space: 'gate', at: [CRATE.x + 0.02, CRATE.h + 0.004, CRATE.z - 0.04], turn: -8,
      lenses: ['science', 'history'], feel: 'paper',
      caption: yes('Город стоит на правом берегу Лужи, на плато над рекой. Отсюда новая дорога ведёт в Калугу — туда и шёл Наполеон из Москвы.', MD('279, 288'), LAB('248'), PLAN()),
      detail: ours('Лист — наша схема по плану № 61: Лужа с мостом под городом, овраг и церковь над ним, четыре дороги, деревни, две армии.',
        'План № 61 «План сражения при Малоярославце» — вклейка в скане ч. 3 (после с. 287). Линии листа поставлены по точкам скана, как их прочёл поток «Ядро 1812» (data/research/v53, 7,82 м на точку, север вверх — допущение); мост на козлах, овраг и церковь — по Богдановичу (т. 3, с. 33, 36), на плане их нет. Схема на ящике наша, не копия.', PLAN()),
      action: { verb: 'Провести путь', done: 'Назад, на Смоленскую дорогу', states: 2 },
    },
    {
      id: 'report', name: 'Донесение Государю', shape: 'tar-letter', space: 'gate', at: [CRATE.x - 0.18, CRATE.h + 0.006, CRATE.z + 0.16], turn: 12,
      lenses: ['history', 'society'], feel: 'paper',
      caption: yes('Кутузов — Государю: «Завтра, полагаю, должно быть генеральное сражение, без которого я ни под каким видом Наполеона в Калугу не пущу».', MD('293')),
      detail: yes('А в Калуге, за 58 вёрст, жители от старца до младенца стояли у огней на высоких берегах Оки, готовые бежать и ничего не оставить врагу.', MD('293')),
      action: { verb: 'Развернуть донесение', done: 'Донесение прочитано', states: 2 },
    },
    {
      id: 'bench', name: 'Скамейка', shape: 'mal-bench', space: 'gate', at: [BIVOUAC.x, 0, BIVOUAC.z - 2.3], turn: 0,
      lenses: ['society', 'science'], feel: 'wood',
      caption: yes('Утром на привале, в 5 верстах от города, Кутузов «сел посреди колонн на скамейку». Армия шла всю ночь из Тарутина.', MD('286')),
      detail: yes('Солдатам казалось, что их ведут назад. На рассвете они услышали гул выстрелов и, к неизъяснимой радости, поняли: идут к бою.', MD('286')),
    },
    {
      id: 'notebook', name: 'Записная книжка', shape: 'mal-notebook', space: 'gate', at: [BIVOUAC.x + 2.1, 0.402, BIVOUAC.z - 0.5], turn: 84,
      lenses: ['history', 'art'], feel: 'paper',
      caption: once('«В глазах наших сгорел и разрушился Малый Ярославец», — напишет поручик Ф. Н. Глинка из авангарда Милорадовича.',
        'Ф. Н. Глинка, «Письма русского офицера», письмо 23 октября 1812 г. из Вязьмы (М., 1990), с. 88. Книжка на бревне — наша.',
        at('glinka-1990', 'с. 88')),
      detail: once('Милорадович, «сделав в этот день с кавалериею 50 верст», поспел к самому разгару боя. Кутузов «обнимал его и называл крылатым».',
        'Ф. Н. Глинка, там же, с. 88. О своих записях он пишет: опишу подробно, «если останусь жив и записная книжка моя уцелеет». Слова Кутузова у Михайловского-Данилевского (ч. 3, с. 288—289): «Ты ходишь скорее, чем летают Ангелы».',
        at('glinka-1990', 'с. 88'), MD('288–289')),
      action: { verb: 'Раскрыть книжку', done: 'Набросок горящего города', states: 2 },
    },
    {
      id: 'suma', name: 'Патронная сума', shape: 'mal-suma-log', space: 'bivouac', at: [SUMA.x, 0.402, SUMA.z], turn: 180, lenses: ['history', 'science'], feel: 'cloth',
      caption: yes('Сума гренадера — из чёрной глянцевой кожи, на крышке медная граната «о трёх огнях»: так велено с 14 июля 1808 года.',
        at('viskovatov-10', 'с. 211')),
      detail: yes('Крышка — 5¾ вершка в длину и 4¼ в ширину, около 26 на 19 см. Такие же гранаты — на киверах гренадерских рот.',
        at('viskovatov-10', 'с. 211')),
      action: { verb: 'Открыть суму', done: 'Патроны на месте', states: 2 },
    },
    ...HUT_ITEMS,
  ],
  quest: {
    title: 'Путь на Калугу',
    steps: [
      { prompt: 'Ночью Дохтуров спешит к городу. Разверните его записку: что его задержало?', need: { item: 'note', state: 1 },
        reveal: yes('У Спасского плотины на Протве были разрушены. Мосты строили больше 6 часов; в 2 часа ночи корпус переправился и до рассвета был у города.', MD('280–281')) },
      { prompt: 'Полдень. Наполеон стоит на левом берегу Лужи. Наведите трубу на Наполеона: что видит он?', need: { item: 'spyglass', state: 1 },
        reveal: yes('«Из-за пыльных облаков… блеснули штыки и ружейные стволы»: Кутузов подоспел заградить Наполеону путь в Калугу.', MD('285')) },
      { prompt: 'Вечер, город в огне. Проведите на плане путь, который остаётся Наполеону.', need: { item: 'plan', state: 1 },
        reveal: yes('Путь на Калугу закрыт, остаётся только назад: 14 (26) октября Наполеон прикажет отступать к Можайску.',
          at('bre-gordienko', 'с. 670', 'S'), at('md-1840-3', 'ч. 3, гл. XVI, с. 294 (заглавие главы)')) },
    ],
    finale: once('Ночью в Городне Наполеон сказал маршалам: «Прибытие Кутузова на Калужскую дорогу совсем переменило положение дел».',
      'Михайловский-Данилевский, ч. 3, с. 291, по истории Шамбре (сноска); слова Наполеона в пересказе.', MD('291')),
  },
  eggs: [
    { id: 'gear', item: 'note', title: '«Маленькая шестерня»',
      reveal: yes('Толстой сравнил Дохтурова с той «маленькой передаточной шестернёй, которая неслышно вертится» и есть «одна из существеннейших частей машины».',
        at('tolstoy-1912-4', 'т. IV, ч. 2, гл. XV, с. 107')) },
    { id: 'scythe', item: 'spyglass', title: '«Старик, скиф»',
      reveal: once('Сегюр пишет: узнав, что позиция русских неприступна, Наполеон опустил голову. «Кутузов, старик, скиф, его опередил!»',
        'Ф.-П. де Сегюр, адъютант Наполеона: Histoire de Napoléon… (1826), t. II, p. 121, перевод редакции; Сегюр передаёт мысли императора.', at('segur-1826', 't. II, p. 121')) },
    { id: 'warm', item: 'bench', title: '«Ночь была тёплая»',
      reveal: yes('«Ночь была тёплая», — подчёркивает Михайловский-Данилевский: победы над врагом начались задолго до стужи, а не благодаря одним морозам.', MD('292')) },
  ],
  horizon: {
    then: yes('11 (23) октября армия выступила из Тарутина, и «совсем опустел Тарутинский лагерь». Наполеон, вышедший из Москвы 7 (19) октября, был только в Боровске.',
      MD('274–275, 282')),
    today: {
      ...once('Раздел о Малоярославце музей-панорама «Бородинская битва» назвал «Где остановилось завоевание мира» — почти словами Сегюра.',
        'Название раздела — виртуальная выставка музея-панорамы (© 2011), по записи исследовательской базы от 30 ноября 2026 года; страница при проверке не перечитывалась. Созвучие с Сегюром (t. II, p. 127) — наше наблюдение.',
        at('panorama-malo', 'раздел «Где остановилось завоевание мира»', 'S'), at('segur-1826', 't. II, p. 127')),
      asof: '2026-12-22',
    },
    vector: {
      forecast: once('Сегюр запомнит это поле как то, «где остановилось завоевание мира, где разбились двадцать лет побед».',
        'Ф.-П. де Сегюр, адъютант Наполеона: Histoire de Napoléon… (1826), t. II, p. 127, перевод редакции.', at('segur-1826', 't. II, p. 127')),
      outcome: yes('14 (26) октября Наполеон приказал отступать к Можайску: армии пришлось идти по разорённой ею же старой Смоленской дороге.',
        at('bre-gordienko', 'с. 670', 'S'), at('md-1840-3', 'ч. 3, гл. XVI, с. 294 (заглавие главы)')),
    },
  },
  sametime: [
    { id: 'kaluga', date: '1812-10-24', place: 'Калуга',
      line: yes('Калужане от старца до младенца стоят у огней на высоких берегах Оки; казённые запасы перевозят за реку, раненых отправили в Белёв и Одоев.', MD('293')) },
    { id: 'gorodnya', date: '1812-10-24', place: 'Городня',
      line: once('Поздно вечером Наполеон вернулся в Городню, в 10 верстах. Ночью он молча смотрел в карту, взявшись руками за голову.',
        'Михайловский-Данилевский, ч. 3, с. 291, по истории Шамбре (сноска).', MD('291')) },
    /* B-54: the morning after, on the road from Gorodnya, by two witnesses */
    { id: 'hourra', date: '1812-10-25', place: 'Городня',
      line: yes('Наутро казаки Платова чуть не захватили Наполеона на дороге к Малоярославцу: их «ура» сперва приняли за крики «Да здравствует император!»',
        at('segur-1826', 't. II, p. 123'), at('bourgogne-1910', 'p. 59')) },
    { id: 'moscow', date: '1812-10-23', place: 'Москва',
      line: yes('Адъютант Милорадовича Киселёв с казаками вошёл в Москву вскоре после ухода Мортье: связь армии со столицей восстановлена после шести недель.', MD('274–275')) },
  ],
  sound: [
    { id: 'fire', space: '*', gain: 0.35, note: once('Треск пожара.', 'Город горит — Михайловский-Данилевский, ч. 3, с. 287, 290; звук синтезирован.', MD('287, 290')) },
    { id: 'crowd', space: '*', gain: 0.22, note: ours('Голоса у батареи и у биваков.', 'Наше допущение; звук синтезирован.') },
    { id: 'wind', space: '*', gain: 0.12, note: ours('Слабый ветер.', '«Ночь была тёплая» (с. 292); ветер в источниках не записан; звук синтезирован.', MD('292')) },
  ],
  sources: [
    { id: 'bourgogne-1910', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Adrien Bourgogne', year: 1910,
      title: 'Mémoires du sergent Bourgogne (1812—1813), publiés d\'après le manuscrit original par Paul Cottin et Maurice Hénault. 6e éd. Paris: Hachette, 1910 (гл. III)',
      url: 'https://archive.org/details/bub_gal_ark_12148_bpt6k292243',
      note: 'А. Бургонь (1785—1867) — сержант императорской гвардии в походе 1812 года; воспоминания написаны после войны и изданы по рукописи. Скан экземпляра Национальной библиотеки Франции (Gallica, ark:/12148/bpt6k292243). С. 59 сверена по снимку листа 73 (лист = страница + 14). Цитаты — в переводе редакции.' },
    { id: 'glinka-1990', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Ф. Н. Глинка', year: 1990,
      title: 'Письма русского офицера / сост., вступ. ст. и примеч. Г. А. Галина. М.: Правда, 1990 (письма 1812 года)',
      url: 'https://archive.org/details/B-001-038-828-ALL',
      note: 'Ф. Н. Глинка (1786—1880) — поручик, с 1 октября 1812 года в авангарде Милорадовича; «Письма русского офицера» впервые изданы в 1815—1816 гг. Страницы с. 87—88 прочитаны по снимкам страниц (лист = страница + 1).' },
    { id: 'md-1840-3', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. И. Михайловский-Данилевский', year: 1840,
      title: 'Описание Отечественной войны 1812 года, по высочайшему повелению сочиненное. Ч. 3. СПб., 1840 (гл. XIV–XVI; план № 61)',
      url: 'https://archive.org/details/opisanieotechestvennojvojny1812godapovy97',
      note: 'Страницы сверены по колонтитулам на изображениях листов скана. Цитаты — в современной орфографии.' },
    { id: 'labaume-1814', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Eugène Labaume', year: 1814,
      title: 'Relation circonstanciée de la campagne de Russie. Paris: C. L. F. Panckoucke, 1814 (кн. VI «Malo-Jaroslavetz»)',
      url: 'https://archive.org/details/relationcircons00laba',
      note: 'Лабом — капитан-географ штаба IV корпуса, который бился в Малоярославце. Цитаты — в переводе редакции.' },
    { id: 'segur-1826', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Philippe-Paul de Ségur', year: 1826,
      title: 'Histoire de Napoléon et de la grande-armée pendant l\'année 1812. T. II. Paris: Baudouin frères, 1826 (кн. IX, гл. III–IV)',
      url: 'https://archive.org/details/histoiredenapo02sg',
      note: 'Сегюр — адъютант Наполеона в походе; книга написана после войны. Цитаты — в переводе редакции.' },
    { id: 'tolstoy-1912-4', sourceType: 'literary_work', host: 'facsimile', authorOrInstitution: 'Л. Н. Толстой', year: 1912,
      title: 'Война и мир. Т. IV. М.: изд. Т-ва И. Д. Сытина, под ред. П. И. Бирюкова, 1912 (ч. 2, гл. XV)',
      url: 'https://archive.org/details/tolstoi_lev_voina_i_mir_tom_4', note: 'Цитаты — в современной орфографии.' },
    { id: 'bre-gordienko', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Д. В. Гордиенко; Большая российская энциклопедия',
      title: 'Малоярославецкое сражение 1812. БРЭ, т. 18. М., 2011, с. 670 (электронная версия)', url: 'https://old.bigenc.ru/military_science/text/2169946',
      note: 'По записи исследовательской базы (прочитано 30 ноября 2026 года); при проверке не перечитывалось.' },
    { id: 'panorama-malo', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Музей-панорама «Бородинская битва»; тексты выставки — Л. В. Митрошенкова',
      title: '1812 год на карте Российской Империи: виртуальная выставка. Раздел «Где остановилось завоевание мира» (© 2011)', url: 'https://www.1812panorama.ru/virtual/maloiarosl.html' },
    { id: 'viskovatov-10', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. В. Висковатов', year: 1900,
      title: 'Историческое описание одежды и вооружения российских войск. Изд. 2-е. Ч. 10. СПб., 1900', url: 'https://archive.org/details/istoricheskoeopisanieodezhdyivooruzhenij12' },
    { id: 'viskovatov-16', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. В. Висковатов', year: 1901,
      title: 'Историческое описание одежды и вооружения российских войск. Изд. 2-е. Ч. 16. СПб., 1901 (отд. XLII «Гвардейская Конная Артиллерия», с. 15–21)', url: 'https://archive.org/details/istoricheskoeopisanieodezhdyivooruzhenij16' },
    { id: 'bre-pech', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Большая российская энциклопедия',
      title: 'Русская печь', url: 'https://bigenc.ru/c/russkaia-pech-bfcc41' },
    { id: 'caulaincourt-1935', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Armand de Caulaincourt', year: 1935,
      title: 'With Napoleon in Russia: The Memoirs of General de Caulaincourt, Duke of Vicenza. New York: William Morrow, 1935',
      url: 'https://archive.org/details/in.ernet.dli.2015.58850', note: 'Коленкур — обер-шталмейстер Наполеона, до 1811 года посол в Петербурге. Пересказ редакции по английскому изданию.' },
    { id: 'constant-1830', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Louis Constant Wairy', year: 1830,
      title: 'Mémoires de Constant, premier valet de chambre de l\'empereur, sur la vie privée de Napoléon. T. V. Paris: Ladvocat, 1830',
      url: 'https://archive.org/details/mmoiresdeconst05wairuoft', note: 'Констан Вери — первый камердинер Наполеона. Записки обработаны издателем: историки берут их с осторожностью. Цитаты — в переводе редакции.' },
  ],
  view: 'street',
  roads: [
    { line: [[0, 420], [0, 120], [0.4, 0], [0, -50], [-1, -120], [-2, -200]], width: 9, surface: 'dirt', ruts: true,
      note: yes('Новая Калужская дорога: на ней выстроились пришедшие из Тарутина корпуса.', MD('288'), PLAN()) },
  ],
  groves: [
    { tree: 'pine', area: { bounds: [-520, -220, 60, 520], count: 120, seed: 51 }, height: 22,
      note: ours('Лес к западу от дороги.', 'Леса вокруг поля показаны на плане № 61; деревья и места наши.', PLAN()) },
    { tree: 'spruce', area: { bounds: [220, 560, 80, 520], count: 110, seed: 53 }, height: 22,
      note: ours('Лес к востоку.', 'Леса вокруг поля показаны на плане № 61; деревья и места наши.', PLAN()) },
  ],
  clutter: [
    { kind: 'cannon', at: [[-10, -13, 2], [-5, -14, -2], [4.6, -14, 1], [9.8, -13, -3]],
      note: once('Четыре орудия у Калужской заставы.', 'Козен «приказал… зарядить на месте 4 орудия картечами, подскакал с ними к Калужской заставе» — Михайловский-Данилевский, ч. 3, с. 287. Их места и вид — наши.', MD('287')) },
    { kind: 'cartwheel', at: [[-3.4, -23, 70], [6.2, -27.5, 20], [-12, -5, 110]],
      note: ours('Разбитые колёса на дороге у заставы.', 'Наше допущение: у заставы шёл бой весь день (Михайловский-Данилевский, ч. 3, с. 284–290).', MD('284–290')) },
    { kind: 'crate', at: [[-7.4, -10.6, 15], [7.2, -10.2, -10], [-12.6, -10.8, 40]],
      note: ours('Ящики с зарядами у орудий.', 'Наше допущение.') },
    { kind: 'cart', at: [[-8.5, 10, 182], [8.2, 11, 176]],
      note: ours('Повозки с зарядами за батареей.', 'Наше допущение; зарядные ящики конной артиллерии в источниках сцены не описаны.') },
    { kind: 'horse', at: [[-14.2, -7.4, 176], [-15.6, -7.0, 184], [-14.6, -3.9, 170], [-16.0, -3.6, 188], [13.4, -7.6, 182], [14.8, -7.2, 174], [13.8, -4.1, 190], [15.2, -3.8, 178]],
      note: once('Упряжки конной артиллерии позади орудий.', 'Козен «подскакал» с орудиями к Калужской заставе — Михайловский-Данилевский, ч. 3, с. 287: орудия пришли на конях. Сколько было упряжек и где они стояли, не записано — места наши.', MD('287')) },
    { kind: 'horse', at: [[-6.6, 12.6, 176], [10.1, 13.4, 172]],
      note: ours('Лошади у повозок с зарядами.', 'Наше допущение.') },
    { kind: 'campfire', at: BURNING.flatMap((l, i) => [[l.x - 1.8, l.z - 1.2, (i * 53) % 360], [l.x + 1.5, l.z - 1.8, (i * 97) % 360], [l.x - 0.3, l.z + 1.9, (i * 31) % 360], [l.x + 0.9, l.z + 0.4, (i * 71) % 360]]), scale: 1.6,
      note: once('Горящие дома.', '«…посреди пламени, пожиравшего уцелевшие домы» — Михайловский-Данилевский, ч. 3, с. 290; «среди разлившегося по всем улицам пламени» — с. 287. Какие дома горят, — наше.', MD('287, 290')) },
    { kind: 'campfire', at: BURNT.map((l, i) => [l.x - (l.x < 0 ? -0.8 : 0.8), l.z - 0.6, (i * 71) % 360]), scale: 1.4,
      note: once('Тлеющие пепелища.', '«…вокруг обгорелых труб» — Михайловский-Данилевский, ч. 3, с. 290. Какие дома сгорели, — наше.', MD('290')) },
    { kind: 'campfire', at: [[BIVOUAC.x, BIVOUAC.z, 20], ...NEAR, ...BIV],
      note: once('Огни биваков.', 'Кутузов «расположился на биваках в ружейном выстреле от Малоярославца» — Михайловский-Данилевский, ч. 3, с. 292. Места огней наши.', MD('292')) },
    { kind: 'sitter', at: SEATED,
      note: ours('Солдаты у бивачного огня.', SOLDIER + 'Армия стояла на биваках «в ружейном выстреле от Малоярославца» (Михайловский-Данилевский, ч. 3, с. 292), шла всю ночь из Тарутина (с. 286); люди у огней, их число и места наши.', MD('286, 292'), SOLDIER_AT()) },
    { kind: 'stander', at: ROUND,
      note: ours('Солдаты греются у огня.', SOLDIER + 'Бивак — Михайловский-Данилевский, ч. 3, с. 292; люди, их число и места наши.', MD('292'), SOLDIER_AT()) },
    { kind: 'arms-stack', at: STACKS,
      note: ours('Ружья составлены у огня.', 'Наше допущение: на биваке ружья составляли, прислонив одно к другому. Ружьё со штыком — по листу Висковатова «Гренадер, 1809».', SOLDIER_AT()) },
    { kind: 'cart', at: MAL_CARTS,
      note: ours('Обозные телеги за биваками.', 'Наше допущение: армия шла всю ночь из Тарутина (Михайловский-Данилевский, ч. 3, с. 286), с нею шли повозки; места наши.', MD('286')) },
    { kind: 'campfire', at: MID, scale: 2,
      note: ours('Огни биваков в полях.', 'Армия стояла на новой Калужской дороге (с. 288); места огней наши, дальние нарисованы крупнее, чтобы читались издали.', MD('288')) },
    { kind: 'campfire', at: FAR, scale: 3.4,
      note: ours('Дальние огни армии.', 'Места огней наши; нарисованы крупнее, чтобы читались издали.', MD('288')) },
    { kind: 'cross', at: [[-26, -38, 0], [-32, -40, 0], [-35, -46, 0], [-28, -50, 0], [-24, -55, 0], [-33, -58, 0], [-37, -36, 0]], scale: 0.55,
      note: ours('Кресты кладбища.', 'Стена кладбища у заставы — у Лабома (p. 249); само кладбище, кресты и их места наши.', LAB('249')) },
    { kind: 'fence', at: [[-12.5, -55.5, 90], [-12.5, -70.5, 90], [11, -55.5, 90], [11, -85.5, 90], [-17, -78, 0], [15, -100, 0]],
      note: ours('Плетни между дворами.', TOWN) },
    ...HUT_CLUTTER,
  ],
  smoke: [
    ...BURNING.map((l): [number, number, number] => [l.x, 2.6, l.z]),
    ...BURNT.map((l): [number, number, number] => [l.x, 1.0, l.z]),
    [-10, 1.4, -15.5], [4.6, 1.4, -16.5],
  ],
  people: campaignCoats([
    { id: 'kutuzov', space: 'gate', dress: 'general-1812', pose: 'stand', at: [-4.4, -6.6], turn: facing([-4.4, -6.6], [-2, -60]), height: 1.68,
      note: once('Кутузов на Калужской дороге смотрит на город.', KNOWN + 'Генеральский мундир — по листу Висковатова (ч. 10, рис. 1307). Кутузов — без эполет и с шарфом через плечо, в белой фуражке, как его описал К. Ф. Толь (см. «Облик +»). «Ни в одном из сражений… Князь Кутузов не оставался так долго под выстрелами неприятельскими, как в Малоярославце» — Михайловский-Данилевский, ч. 3, с. 288; где он стоял вечером, не записано.', GENERAL_AT(), MD('288')) },
    ...([[-6.0, -5.4, 'talk'], [-3.0, -5.0, 'stand'], [-7.6, -7.2, 'stand']] as [number, number, 'talk' | 'stand'][]).map(([x, z, pose], i) => ({
      id: `staff-${i + 1}`, space: 'gate', dress: 'general-1812' as const, pose, at: [x, z] as [number, number],
      turn: i === 0 ? facing([x, z], [-4.4, -6.6]) : facing([x, z], [-2, -60]), height: 1.72 + i * 0.03,
      note: ours(STAFF_WHO[i]!, GENERAL + '«Тщетно упрашивали его удалиться из-под выстрелов» (с. 288); кто был рядом вечером, не записано; чем занят каждый — наше допущение.', GENERAL_AT(), MD('288')) })),
    { id: 'kozen', space: 'gate', dress: 'guard-horse-officer-1812', pose: 'talk', at: [-2.4, -11.6], turn: facing([-2.4, -11.6], [0, -54]), height: 1.76,
      note: once('Полковник Козен у своих орудий.', FIGURE + 'Мундир офицера гвардейской конной артиллерии — по листу Висковатова «Обер-офицер Гвардейской Конной Артиллерии, 1812–1824» (ч. 16, рис. 2190); полковничьих отличий на этом листе нет. Козен у заставы — Михайловский-Данилевский, ч. 3, с. 287; его место наше.', at('viskovatov-16', 'с. 18–19; рис. 2190 «Обер-офицер Гвардейской Конной Артиллерии, 1812–1824»'), MD('287')) },
    /* the gunners: two at each gun */
    ...([[-10, -13], [-5, -14], [4.6, -14], [9.8, -13]] as [number, number][]).flatMap(([gx, gz], g) => [0, 1].map((k) => {
      const x = gx + (k ? 0.95 : -0.95), z = gz + (k ? 1.6 : 0.4);
      return { id: `gunner-${g + 1}-${k + 1}`, space: 'gate', dress: 'guard-horse-gunner-1812' as const, pose: (k ? 'work' : 'stand') as 'work' | 'stand',
        at: [x, z] as [number, number], turn: k ? facing([x, z], [gx, gz]) : facing([x, z], [gx, -54]), height: 1.7 + ((g + k) % 3) * 0.04,
        note: ours(GUNNER_WHO[g]![k]!, GUNNER + 'Что делает каждый номер расчёта — наше допущение. Орудия у заставы — Михайловский-Данилевский, ч. 3, с. 287; что при них стояли канониры гвардейской конной артиллерии, которой командовал Козен, — наше допущение; что город пять раз переходил из рук в руки — он же, с. 284.', GUNNER_AT(), MD('287'), MD('284')) };
    })),
    /* Borozdin's corps goes into the town to relieve the tired troops; men come back out of it */
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
      const x = (k % 2 ? -0.5 : -2.3) + (k % 4 < 2 ? 0 : -0.4), z0 = 36 + k * 2.6;
      return { id: `column-${k + 1}`, space: 'gate', dress: 'grenadier-1812' as const, pose: 'walk' as const, at: [x, z0] as [number, number],
        path: [[x, -70]] as [number, number][], turn: 0, height: [1.76, 1.59, 1.71, 1.65, 1.79, 1.67, 1.72, 1.63][k]!,
        note: once(COLUMN_WHO[k]!, SOLDIER + 'Чем занят каждый в колонне — наше допущение. ' + '8-й корпус Бороздина пошёл «с поручением сменить утомленные сражением войски и остаться на ночь в городе» — Михайловский-Данилевский, ч. 3, с. 290. Их путь наш.', SOLDIER_AT(), MD('290')) };
    }),
    /* soldiers at the bivouac fire */
    /* Z-9. Возраст — допущение по Целорунго, табл. 54 (data/research/armies-1812, § 1). */
    ...[0, 1, 2, 3].map((k) => {
      const a = (k / 4) * Math.PI * 2 + 0.6, x = BIVOUAC.x + Math.cos(a) * 1.5, z = BIVOUAC.z + Math.sin(a) * 1.5;
      return { id: `bivouac-${k + 1}`, space: 'gate', dress: 'grenadier-1812' as const, pose: (k === 3 ? 'stand' : 'sit') as 'stand' | 'sit',
        at: [x, z] as [number, number], turn: facing([x, z], [BIVOUAC.x, BIVOUAC.z]), height: 1.66 + k * 0.03,
        ...(k === 3 ? { years: 42 } : k === 0 ? { years: 25 } : {}),
        note: ours(BIVOUAC_WHO[k]!, SOLDIER + 'Биваки «в ружейном выстреле от Малоярославца» — Михайловский-Данилевский, ч. 3, с. 292; эти люди, их огонь и дела — наши.', SOLDIER_AT(), MD('292')) };
    }),
    /* two men carry rounds from the carts to the guns */
    ...([[7.4, 8.4, -8.8], [-8.45, 7.4, -9.4]] as [number, number, number][]).map(([x, z, z1], k) => ({
      id: `carrier-${k + 1}`, space: 'gate', dress: 'guard-horse-gunner-1812' as const, pose: 'walk' as const, at: [x, z] as [number, number],
      path: [[x, z1]] as [number, number][], turn: 0, height: 1.72,
      note: ours(k ? 'Второй канонир спешит с зарядом к орудиям у заставы.' : 'Канонир несёт заряд от повозки к орудиям.', GUNNER + 'Наше допущение.', GUNNER_AT()) })),
    ...HUT_PEOPLE,
  ]),
  weather: { cover: 0.4, wind: { k: 0.2 },
    note: once('Тёплый вечер без мороза.', 'Михайловский-Данилевский, ч. 3, с. 292: «Ночь была теплая»; облака и слабый ветер — наше допущение.', MD('292')) },
  gaps: [
    'Кутузов — по портрету эпохи и запискам К. Ф. Толя (см. «Облик +»). Генералы штаба, Козен, канониры и солдаты — фигуры эпохи, не портреты: лица у всех разные и ни с кого не списаны.',
    'Облик Малоярославца 1812 года, Калужской заставы, улиц, домов и церквей по источнику не установлен; всё это — допущение по типу уездного города.',
    'Мёртвых и раненых, лежавших у заставы «грудами» (с. 287), сцена не показывает; двое раненых у бивачного огня — наши.',
    'Канониры и Козен одеты по листам Висковатова (ч. 16, рис. 2189, 2190); как они были одеты в походе вечером 12 октября, источники сцены не говорят.',
    'Орудие, картечный заряд, пальник и штык — по типу эпохи: их устройство в прочитанных источниках не описано.',
    'План № 61 мы видели в скане, но на ящике лежит наша упрощённая схема, не копия плана.',
    'Сколько раз за день город переходил из рук в руки, источники считают по-разному: у Михайловского-Данилевского — пять раз до 11 часов утра и «в 6-й раз» днём (с. 284, 286), в энциклопедии — 8 раз по официальным данным.',
  ],
};
