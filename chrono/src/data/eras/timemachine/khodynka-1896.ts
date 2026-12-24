/* Москва, Ходынское поле, рассвет 18 (30) мая 1896 года: часы перед народным гуляньем по случаю коронации Николая II. Всю ночь на
   поле горели костры; к рассвету у буфетов, откуда должны были раздавать царские гостинцы, народ стоит сплошной стеной. Сцена — о
   часах до катастрофы, о подарочном узелке и кружке, о театрах и о том, почему толпа ринулась к буфетам. Давка не изображается:
   только напряжение толпы, а итог — в тексте, с числами по источникам.

   Источники, прочитанные 23 декабря 2026 года по снимкам страниц archive.org (отметка V — слова прочитаны на странице):
   «Коронационный сборник», т. 1 (СПб., 1899) — с. 321–325 и цветная вклейка с толпой у павильона (л. 478 копии); программа
   «Народный праздник по случаю священного коронования…» (М.: хромолитография О. И. Лашкевич, 1896; дозв. цензурою 17 мая) —
   с. 2–4, 12–13, 15 и цветной лист «Ермак видит во сне железную дорогу» (л. 40 копии); иллюстрированное издание «Дни священного
   коронования» (М.: Скоропечатня А. А. Левенсона, 1896) — описание поля, буфетов, театров и ночного лагеря, с. 205–215; очерк
   В. П. Погожева о работах Министерства двора (СПб., 1897), с. 60–61; С. Ю. Витте, «Воспоминания», т. 1 (1923), с. 53–60;
   В. А. Гиляровский, «Мои скитания» (М.: Федерация, 1928), с. 256; брошюра «История царствования Николая II-го», вып. 1
   (М.: Т-во Н. В. Васильева, 1917), с. 31–35 и вклейка (л. 42 копии); дневник Николая II (изд. 1991 по берлинскому 1923 г.),
   с. 127–129, 274; Н. К. Крупская, «Воспоминания» (1926), с. 23, 25; П. М. Быков, «Последние дни Романовых» (1926), с. 115.

   Поле, буфеты, театры и павильон построены как реконструкция и так названы (fabric.reconstructed, gaps): плана гулянья с мерами
   в прочитанном нет, кроме размеров больших театров (с. 210 «Дней…»). Названные люди в сцене не изображены. Насилие не
   изображается. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

const D2R = Math.PI / 180;
const hash = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const r2 = (v: number): number => Math.round(v * 100) / 100;
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

/* ———— the field: x east-ish, z south-ish, −z towards the line of buffets (north: 300°, an assumption, see gaps) ————
   The camp of the night lies on this side of the buffets; beyond them the grounds of the festival: four theatres, the arena with
   its great mast, carousels, swings and stages, and far off the Imperial pavilion with the stands on both sides of it. */
const ZF = -30.9;                       // the buffets' fronts
const BL = 8.6, BD = 5.2, BH = 2.7;   // a buffet: its front, its depth to the back corner, its walls
const STEP = 10;                      // a buffet each ten metres: 1.4 m between them, «по два человека» (с. 207)
const BUFFETS = Array.from({ length: 29 }, (_, i) => -140 + i * STEP);
const FIRE: [number, number] = [-1.6, -4.2];  // the fire by which the things lie
const WOOD = 0x9a8262, WOOD_DARK = 0x6e5a42, TURF = 0x5f6a40;

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: FabricPart['material'], extra: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], material, ...extra });
const cyl = (x: number, y: number, z: number, d: number, h: number, material: FabricPart['material'], tint?: number): FabricPart =>
  ({ kind: 'cylinder', at: [x, y, z], size: [d, h, d], material, ...(tint !== undefined ? { tint } : {}) });

/** a buffet: a booth of boards three-cornered in plan — the front to the crowd with two hatches, two walls meeting behind — a flat
 *  awning over the hatches, the bundles stacked inside, a flagstaff at its back corner (с. 207–208) */
function buffet(x0: number, i: number): FabricPart[] {
  const xc = x0 + BL / 2, side = Math.hypot(BL / 2, BD), t = Math.atan2(BD, BL / 2) / D2R;
  const wall = (cx: number, cz: number, turn: number): FabricPart => ({ kind: 'box', at: [cx, 0, cz], size: [side, BH, 0.12], turn, material: 'board', tint: WOOD });
  const out: FabricPart[] = [
    /* the front: the wall below the hatches, the piers, the board above them */
    box(x0, x0 + BL, 0, 1.05, ZF - 0.12, ZF, 'board', { tint: WOOD }),
    box(x0, x0 + BL, 2.05, BH, ZF - 0.12, ZF, 'board', { tint: WOOD }),
    box(x0, x0 + 0.5, 1.05, 2.05, ZF - 0.12, ZF, 'board', { tint: WOOD }),
    box(xc - 0.25, xc + 0.25, 1.05, 2.05, ZF - 0.12, ZF, 'board', { tint: WOOD }),
    box(x0 + BL - 0.5, x0 + BL, 1.05, 2.05, ZF - 0.12, ZF, 'board', { tint: WOOD }),
    /* the counter boards of the hatches */
    box(x0 + 0.5, xc - 0.25, 1.05, 1.09, ZF - 0.3, ZF + 0.18, 'timber', { tint: WOOD_DARK }),
    box(xc + 0.25, x0 + BL - 0.5, 1.05, 1.09, ZF - 0.3, ZF + 0.18, 'timber', { tint: WOOD_DARK }),
    /* the two walls meeting behind */
    wall(x0 + BL / 4, ZF - BD / 2, t),
    wall(x0 + (3 * BL) / 4, ZF - BD / 2, -t),
    /* the awning over the hatches */
    box(x0 - 0.2, x0 + BL + 0.2, BH, BH + 0.08, ZF - 2.4, ZF + 0.9, 'board', { tint: WOOD_DARK }),
    /* the flagstaff at the back corner and its flag, still furled at dawn: a bundle of cloth about the staff */
    cyl(xc, 0, ZF - BD + 0.35, 0.12, 9.5, 'timber', 0x8a7458),
    cyl(xc, 6.6, ZF - BD + 0.35, 0.22, 2.6, 'cloth', [0xc8c2b4, 0x3a5a8a, 0xa8322a][i % 3]),
  ];
  /* inside, on a long table behind the hatches: the bundles tied in their coloured kerchiefs, stacked (с. 211; Сборник, с. 322) */
  out.push(box(x0 + 0.7, x0 + BL - 0.7, 0, 0.9, ZF - 1.6, ZF - 1.0, 'timber', { tint: WOOD_DARK }));
  for (let k = 0; k < 9; k++) {
    const x = x0 + 0.95 + k * 0.82, h = 0.28 + 0.18 * hash(i * 13.1 + k);
    out.push(box(x - 0.3, x + 0.3, 0.9, 0.9 + h, ZF - 1.58, ZF - 1.02, 'cloth', { tint: [0xb83a2e, 0x2f5a8e, 0xc8a23a, 0x3e7a4a][(k + i) % 4] }));
  }
  return out;
}

/** a theatre of the festival: a tall stage house without a hall (с. 210), its front painted, an orchestra's wing on each side */
function theatre(x: number, z: number, w: number, h: number, d: number, turn: number, tint: number, moorish: boolean): FabricPart[] {
  const c = Math.cos(turn * D2R), s = Math.sin(turn * D2R);
  const put = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c];
  const [wx1, wz1] = put(-w / 2 - 4, 2), [wx2, wz2] = put(w / 2 + 4, 2);
  const out: FabricPart[] = [
    { kind: 'box', at: [x, 0, z], size: [w, h, d], turn, material: 'board', tint },
    { kind: 'box', at: [x, 0, z], size: [w + 0.6, 2.85, d + 0.6], turn, material: 'board', tint: 0x7a5a3a },
    { kind: 'box', at: [wx1, 0, wz1], size: [8, 7, 9], turn, material: 'board', tint, dress: { style: 'plain', floors: 0, roof: 'gable', roofMaterial: 'shingle' } },
    { kind: 'box', at: [wx2, 0, wz2], size: [8, 7, 9], turn, material: 'board', tint, dress: { style: 'plain', floors: 0, roof: 'gable', roofMaterial: 'shingle' } },
  ];
  if (moorish) for (const lx of [-w / 2 + 1.5, w / 2 - 1.5]) {
    const [tx, tz] = put(lx, -d / 2 + 1.5);
    out.push(cyl(tx, h, tz, 3, 4, 'board', tint), { kind: 'dome', at: [tx, h + 4, tz], size: [3.2, 3, 3.2], material: 'copper' });
  } else {
    out.push({ kind: 'gable', at: [x, h, z], size: [w, 7, d], turn, material: 'shingle' });
  }
  return out;
}

/** a carousel: a ring of posts, a cone of striped cloth, a flag on the top */
const carousel = (x: number, z: number, i: number): FabricPart[] => [
  cyl(x, 0, z, 12, 0.5, 'board', 0x8a6a48),
  cyl(x, 0.5, z, 0.5, 6.5, 'timber'),
  { kind: 'cone', at: [x, 4.2, z], size: [13, 4.4, 13], material: 'cloth', tint: [0xc04a3a, 0x3a6aa0, 0xd8c070][i % 3] },
  cyl(x, 8.6, z, 0.08, 3, 'timber'),
];
/** a stage for a choir or a band: a raised floor and a roof on posts */
const stage = (x: number, z: number): FabricPart[] => [
  box(x - 5, x + 5, 0, 1.4, z - 3.5, z + 3.5, 'board', { tint: 0x8a6a48 }),
  ...[[-4.8, -3.3], [4.8, -3.3], [-4.8, 3.3], [4.8, 3.3]].map(([dx, dz]) => cyl(x + dx!, 1.4, z + dz!, 0.25, 3.6, 'timber')),
  { kind: 'gable', at: [x, 5.0, z], size: [11, 1.8, 7.6], material: 'shingle' },
];
/** swings (перекидные качели): two frames and the beam between them */
const swing = (x: number, z: number): FabricPart[] => [
  box(x - 3.2, x - 2.9, 0, 6.5, z - 0.2, z + 0.2, 'timber'),
  box(x + 2.9, x + 3.2, 0, 6.5, z - 0.2, z + 0.2, 'timber'),
  box(x - 3.2, x + 3.2, 6.5, 6.8, z - 0.25, z + 0.25, 'timber'),
  box(x - 1.8, x + 1.8, 2.0, 2.3, z - 0.9, z + 0.9, 'board', { tint: 0xb04a3a, turn: 0 }),
];

/* the Imperial pavilion: two storeys of wood in the old Russian style, a round hall under a dome on top, the flagstaff over it
   (с. 205–206); the stands for the invited and the public along its line, each under an awning (с. 207) */
const PAV = { x: 210, z: -520 };
const pavilion: FabricPart[] = [
  { kind: 'box', at: [PAV.x, 0, PAV.z], size: [44, 9, 20], turn: -12, material: 'board', tint: 0xe8dcc0,
    dress: { style: 'rus-stone', floors: 2, bays: 11, roof: 'flat', plinth: 1.2 } },
  { kind: 'cylinder', at: [PAV.x, 9, PAV.z], size: [14, 6, 14], material: 'board', tint: 0xe8dcc0 },
  { kind: 'dome', at: [PAV.x, 15, PAV.z], size: [15, 8, 15], material: 'copper', tint: 0x6f8a78 },
  cyl(PAV.x, 23, PAV.z, 0.3, 12, 'timber', 0xd8d0c0),
  /* the tented roofs over the wings (the Kolomenskoe palace is named as the model, с. 205) */
  { kind: 'pyramid', at: [PAV.x - 17, 9, PAV.z - 3.6], size: [8, 7, 8], material: 'shingle', tint: 0x8a4a3a },
  { kind: 'pyramid', at: [PAV.x + 17, 9, PAV.z + 3.6], size: [8, 7, 8], material: 'shingle', tint: 0x8a4a3a },
  /* the stands to either side, roofed */
  { kind: 'box', at: [PAV.x - 95, 0, PAV.z - 20], size: [120, 6, 12], turn: -12, material: 'board', tint: 0xcfc4ae },
  { kind: 'box', at: [PAV.x - 95, 8, PAV.z - 20], size: [122, 0.3, 14], turn: -12, material: 'cloth', tint: 0xd8d2c4 },
  { kind: 'box', at: [PAV.x + 95, 0, PAV.z + 20], size: [120, 6, 12], turn: -12, material: 'board', tint: 0xcfc4ae },
  { kind: 'box', at: [PAV.x + 95, 8, PAV.z + 20], size: [122, 0.3, 14], turn: -12, material: 'cloth', tint: 0xd8d2c4 },
];

const fabric: FabricPart[] = [
  /* the field: grass trodden to earth where the camp lay; the buffets' line and the festival's grounds beyond it */
  box(-700, 700, -0.11, -0.06, -900, 700, 'grass', { tint: 0x6f7a4c }),
  box(-160, 160, -0.05, 0, ZF + 0.5, 95, 'earth', { tint: 0x7a6a52 }),
  box(-160, 160, -0.05, 0.004, ZF - 12, ZF + 0.5, 'earth', { tint: 0x6e5e48 }),
  /* the ditch at the field's edge behind the camp, over which the crowds came down onto the field (с. 214): its bank and its bed */
  box(-200, 200, -0.06, -0.02, 96, 104, 'earth', { tint: 0x4a3e30 }),
  { kind: 'mound', at: [0, -0.4, 108], size: [400, 1.3, 7], material: 'earth', tint: 0x6a6046 },
  /* boards laid over old pits, turf on them (Гиляровский, с. 256; брошюра 1917 г., с. 31): three patches on the camp's ground */
  ...([[-38, 44], [27, 62], [58, 30]] as const).flatMap(([x, z]): FabricPart[] => [
    box(x - 1.6, x + 1.6, -0.02, 0.03, z - 1.4, z + 1.4, 'board', { tint: 0x5a4a38 }),
    box(x - 1.2, x + 1.0, 0.03, 0.06, z - 1.0, z + 1.1, 'grass', { tint: TURF }),
  ]),
  /* the line of buffets */
  ...BUFFETS.flatMap((x, i) => buffet(x - BL / 2, i)),
  /* the barrier round the festival's grounds behind the buffets (с. 207) */
  box(-150, 150, 0, 1.1, ZF - 9.1, ZF - 9.0, 'timber', { tint: 0xd8d0c0 }),
  box(-150, 150, 1.1, 1.18, ZF - 9.12, ZF - 8.98, 'timber', { tint: 0xd8d0c0 }),
  ...Array.from({ length: 31 }, (_, i) => box(-150 + i * 10 - 0.08, -150 + i * 10 + 0.08, 0, 1.2, ZF - 9.15, ZF - 8.95, 'timber', { tint: 0xd8d0c0 })),
  /* logs to sit on about the fire by which the things lie */
  { kind: 'box', at: [FIRE[0] + 1.9, 0, FIRE[1] + 0.9], size: [2.4, 0.42, 0.36], turn: 70, material: 'log', tint: 0x6e5a42 },
  { kind: 'box', at: [FIRE[0] - 0.6, 0, FIRE[1] - 2.0], size: [2.2, 0.42, 0.34], turn: 8, material: 'log', tint: 0x6e5a42 },
  { kind: 'box', at: [FIRE[0] - 2.2, 0, FIRE[1] + 1.2], size: [2.0, 0.4, 0.34], turn: -60, material: 'log', tint: 0x6e5a42 },
  /* a crate by the cart of the two who came from the town with tickets for the stands */
  box(11.4, 12.2, 0, 0.62, -5.6, -4.9, 'board', { tint: 0x8a7050 }),

  /* ———— beyond the barrier: the festival's grounds (places and sizes ours, but for the great theatres, с. 210) ———— */
  ...theatre(-150, -330, 25.6, 23.5, 27.7, 20, 0xe9dcc0, true),
  ...theatre(60, -380, 25.6, 23.5, 27.7, -20, 0xd8b88a, false),
  ...theatre(-70, -250, 17, 15.5, 18.5, 10, 0xc8a070, false),
  ...theatre(150, -270, 17, 15.5, 18.5, -10, 0xd4c08e, false),
  /* the arena of the hippodrome in the middle and its great mast for the acrobats, the two rings beside it (с. 208–209) */
  cyl(-40, 0, -440, 60, 1.2, 'board', 0xcfc4ae),
  cyl(-40, 1.2, -440, 0.9, 36, 'timber', 0xd8d0c0),
  cyl(-40, 37.2, -440, 0.4, 4, 'timber', 0xd8d0c0),
  cyl(-75, 0, -440, 15, 0.9, 'board', 0xa8402e),
  cyl(-5, 0, -440, 15, 0.9, 'board', 0xa8402e),
  /* the two masts for climbing for the prizes, nearer the pavilion (с. 210) */
  cyl(40, 0, -300, 0.45, 13, 'timber', 0xd8d0c0),
  cyl(66, 0, -305, 0.45, 13, 'timber', 0xd8d0c0),
  /* carousels, swings and stages scattered on the grounds (с. 210: 10 carousels, 12 swings, 20 stages) */
  ...([[-95, -150], [-20, -170], [70, -160], [130, -190], [-140, -210], [10, -230]] as const).flatMap(([x, z], i) => carousel(x, z, i)),
  ...([[-60, -120], [30, -125], [100, -120], [-120, -140]] as const).flatMap(([x, z]) => swing(x, z)),
  ...([[-110, -100], [-30, -95], [50, -100], [120, -110], [-5, -200], [95, -235]] as const).flatMap(([x, z]) => stage(x, z)),
  ...pavilion,
];

/* ———— the crowd: at the buffets a wall of people pressed together; behind it the camp of the night about its fires ———— */
const KEEP: [number, number, number][] = [[FIRE[0], FIRE[1], 4.0], [6, 6, 3.2], [11.5, -4.5, 3.2], [15.5, -8.5, 3.6], [-14, -6, 2.4], [20, -9, 2.4], [-11, 2, 2.0]];
const clear = (x: number, z: number) => KEEP.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r);
/* the wall at the buffets: the nearer rows thick, all facing the hatches (Сборник, с. 324: «сплошной стеной у буфетов») */
const WALL: [number, number, number, number][] = [];
for (let i = 0; i < 4000 && WALL.length < 2300; i++) {
  const u = hash(i + 0.17), x = (u < 0.75 ? -90 + 180 * (u / 0.75) : -145 + 290 * hash(i + 6.6)), depth = Math.pow(hash(i + 3.71), 1.9) * 19, z = ZF + 0.8 + depth;
  if (!clear(x, z) || (depth > 12 && hash(i + 9.3) < 0.5) || (Math.abs(x - 4) < 3 && z > -12) || Math.abs(x) < 1.7 || (Math.abs(x) < 5 && z < ZF + 4.6)) continue;
  const near = BUFFETS.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
  WALL.push([r2(x), r2(z), Math.round(facing([x, z], [near, ZF]) + (hash(i + 5.5) - 0.5) * 24), 0]);
}
/* the camp: people sitting on the ground about the fires, in their own circles (Дни, с. 211: «около каждого костра — свой лагерь») */
const FIRES: [number, number][] = [[3.4, -1.6], [-11.5, -11.8], [14.5, -16.5], [-24, -3]];
for (let i = 0; FIRES.length < 34 && i < 200; i++) {
  const x = -140 + 280 * hash(i * 1.9 + 0.3), z = (i % 3 ? -11 + 120 * Math.pow(hash(i * 2.3 + 0.7), 0.9) : -11 + 16 * hash(i * 2.3 + 0.7));
  if (!clear(x, z) || FIRES.some(([fx, fz]) => Math.hypot(fx - x, fz - z) < 11)) continue;
  FIRES.push([r2(x), r2(z)]);
}
const RING: [number, number, number, number][] = FIRES.flatMap(([fx, fz], f) => Array.from({ length: 7 + Math.floor(hash(f + 0.2) * 7) }, (_, k): [number, number, number, number] => {
  const a = (k / 10) * 2 * Math.PI + hash(f * 3.3 + k) * 0.5, r = 1.7 + hash(f + k * 1.7) * 1.4;
  const x = fx + Math.sin(a) * r, z = fz + Math.cos(a) * r;
  return [r2(x), r2(z), Math.round(facing([x, z], [fx, fz])), -0.36];
}).filter(([x, z]) => clear(x, z)));
/* and standing between the fires: new crowds coming in, others walking about (с. 211, 214) */
const ABOUT: [number, number, number, number][] = [];
for (let i = 0; i < 900 && ABOUT.length < 260; i++) {
  const x = -150 + 300 * hash(i * 0.77 + 11.1), z = -10 + 124 * hash(i * 1.31 + 4.4);
  if (!clear(x, z) || FIRES.some(([fx, fz]) => Math.hypot(fx - x, fz - z) < 3.4)) continue;
  ABOUT.push([r2(x), r2(z), Math.round(facing([x, z], [x * 0.6, ZF]) + (hash(i + 2.1) - 0.5) * 70), 0]);
}

const WALL_NOTE = '«Коронационный сборник»: ещё задолго до назначенного для раздачи часа народ «стоял сплошной стеной у буфетов и неудержимо теснился вперёд» (т. 1, с. 324). Сколько рядов и как стояли, источник не пишет: расстановка наша.';
const CAMP_NOTE = '«Дни священного коронования»: «По всему полю — костры, дым которых низко вьётся по земле, около каждого костра — свой лагерь. Кто лежит, кто сидит на корточках…» (с. 211). Число костров и людей у них — наше.';
const CROWD_HEADS = ' Толпа одета так же, как ближайшие к ней живые фигуры сцены: картузы, платки, непокрытые головы; «море картузов» — по «Дням…», с. 211; кто в чём стоял — наше.';

const clutter: Scatter[] = [
  { kind: 'stander', at: WALL, note: once('Стена людей у буфетов.', WALL_NOTE + CROWD_HEADS, at('koronatsionny-sbornik-1899', 'т. 1, с. 324'), at('dni-1896', 'с. 211')) },
  { kind: 'sitter', at: RING, note: once('Ночной лагерь у костров.', CAMP_NOTE + CROWD_HEADS, at('dni-1896', 'с. 211')) },
  { kind: 'stander', at: ABOUT, note: once('Новые толпы идут на поле.', '«А со всех сторон прибывали новые и новые толпы… Приходила новая тысяча, спускалась через ров на поле» (Дни…, с. 214). Расстановка наша.' + CROWD_HEADS, at('dni-1896', 'с. 214')) },
  { kind: 'campfire', at: [...FIRES.map(([x, z], i): [number, number, number] => [x, z, (i * 47) % 360]), [FIRE[0], FIRE[1], 30]], scale: 0.8,
    note: once('Костры ночного лагеря догорают на рассвете.', CAMP_NOTE + ' На рассвете, «точно умирая, бледнели огоньки костров» (с. 211, 214).', at('dni-1896', 'с. 211, 214')) },
  { kind: 'cart', at: [[15.5, -8.5, 200], [-42, 70, 120], [44, 84, 260], [-96, 40, 80], [92, 52, 300], [-66, 96, 30]],
    note: once('Телеги с кладью.', '«В стороне вереницей стоят телеги с кладью — товарами, припасёнными для продажи во время праздника» (Дни…, с. 211); брошюра 1917 г.: «из далёких деревень потянулись к Москве крестьянские телеги» (с. 34). Места наши.', at('dni-1896', 'с. 211'), at('vasiliev-1917', 'с. 34')) },
  { kind: 'horse', at: [[17.4, -6.6, 200], [-40.1, 72.2, 120], [46.5, 84.6, 260], [-93.6, 40.6, 80], [94.0, 50.9, 300]],
    note: ours('Лошади у телег.', 'Наше допущение, как и места телег.') },
  { kind: 'stall', at: [[-19, -2, 15], [26, -2, -10], [-60, 20, 40], [70, 12, -30]],
    stall: { goods: ['gingerbread'], roof: 'canvas' },
    note: once('Лотки квасников и пряничников.', '«Между идущими то тут, то здесь мелькали тележки продавцов кваса, пряников, орехов» (Дни…, с. 211). Вид лотков — наш.', at('dni-1896', 'с. 211')) },
  { kind: 'barrel', at: [[-20.5, -0.6, 0], [-18, -0.4, 50], [27.6, -0.4, 0]],
    note: ours('Бочонки квасников.', 'Наше допущение по «тележкам продавцов кваса» (Дни…, с. 211).', at('dni-1896', 'с. 211')) },
  { kind: 'sack', at: [[12.9, -6.6, 30], [-44.2, 68.4, 0], [42.4, 82.8, 80]],
    note: ours('Мешки с припасом.', '«Все-таки предстояло провести ночь в ожидании праздника — запасались провизией» (Дни…, с. 211); мешки — наше допущение.', at('dni-1896', 'с. 211')) },
];

/* who is in the scene: none of them is a person named in the sources; their dress follows the coloured plate of the crowd before the
   pavilion in the «Коронационный сборник» (л. 478: kerchiefs red, blue, yellow, white; caps; peasant coats) and the walk to the field
   in «Дни священного коронования» (с. 211) */
const PLATE = 'Одежда — по цветной вклейке «Коронационного сборника» с толпой у павильона (т. 1, л. 478 копии: платки красные, синие, жёлтые, белые; картузы, армяки) и описанию в «Днях…» (с. 211). ';
const PLATE_AT = () => at('koronatsionny-sbornik-1899', 'т. 1, цветная вклейка после с. 324 (л. 478 копии)');

export const khodynka1896: RoomScene = {
  schemaVersion: '2.31',
  id: 'khodynka-1896',
  place: 'Москва',
  title: 'Ходынское поле: перед гуляньем',
  year: 1896,
  date: '1896-05-30',
  hour: 4.7,
  lat: 55.7895,
  lng: 37.534,
  north: 300,
  calendar: 'julian',
  dateLine: '18 (30) мая 1896 года, рассвет',
  lede: yes('Ходынское поле, рассвет 18 (30) мая 1896 года. Всю ночь у костров ждали царских гостинцев — узелок и кружку с гербами. У буфетов народ уже стоит стеной.',
    at('dni-1896', 'с. 211, 214'), at('koronatsionny-sbornik-1899', 'т. 1, с. 322–324')),
  spaces: [
    { id: 'pole', name: 'Ходынское поле, ночной лагерь', kind: 'yard', bounds: [-70, 70, -29.6, 70], ceiling: 60,
      blocks: [[FIRE[0] - 0.9, FIRE[0] + 0.9, FIRE[1] - 0.9, FIRE[1] + 0.9], [11.0, 12.6, -6.0, -4.5], [13.2, 19.6, -11.4, -4.6]],
      eye: [6.2, 1.7, 6.4], aim: [-3.5, 2.6, -40], fov: 56, doors: [] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'moscow-1896', items: [
      { type: 'ground', bearing: [0, 359.9], distance: [800, 20000], base: -0.08, tint: 0x66704a },
      /* Moscow to the south-east, its churches and the Ivan the Great bell tower on the skyline (ours: what one saw from here) */
      { type: 'town', bearing: [95, 175], distance: [2500, 7000], base: -0.08, count: 120, seed: 1896, height: [6, 14] },
      { type: 'onion-church', bearing: 128, distance: 4200, base: -0.08, height: 34, width: 14, heads: 5, gilt: false },
      { type: 'onion-church', bearing: 150, distance: 5200, base: -0.08, height: 28, width: 12, heads: 1 },
      { type: 'bell-tower', bearing: 136, distance: 7400, base: -0.08, height: 81, width: 12 },
      { type: 'onion-church', bearing: 140, distance: 7800, base: -0.08, height: 90, width: 40, heads: 5, gilt: true },
      /* the woods of the Petrovsky park and the villages beyond the field */
      { type: 'hills', bearing: [350, 70], distance: 1600, base: -0.08, height: [12, 20], seed: 5 },
      { type: 'hills', bearing: [210, 300], distance: 2600, base: -0.08, height: [10, 18], seed: 9 },
      /* the fires of the camp across the rest of the field, dying in the dawn */
      ...Array.from({ length: 90 }, (_, i) => ({ type: 'blaze' as const, bearing: (60 + 200 * hash(i + 0.5)) % 360, distance: 180 + 420 * hash(i + 7.1), base: -0.08,
        size: 1.2 + 1.5 * hash(i + 3.3), height: 3 + 3 * hash(i + 1.1), wind: 250, lean: 20, seed: i + 1 })),
    ] }],
    measure: once('Ходынское поле — «огромное поле», налево от Петровского шоссе, между скаковым и беговым полями и лагерями; постройки гулянья заняли «не менее квадратной версты». Большие театры — 12 саженей по фасаду, 13 в глубину, 11 в высоту.',
      'Размеры театров и площадь — «Дни священного коронования», с. 205, 210; остальные меры поля, места буфетов, театров и павильона в прочитанном не даны: они наши.',
      at('dni-1896', 'с. 205, 210')),
    reconstructed: [
      'Стороны света наши: линия буфетов поставлена от Ваганьковского кладбища ко второму въезду в Петровский парк, как пишет брошюра 1917 г. (с. 35), толпа — со стороны города; −z сцены смотрит на 300°.',
      'Буфеты — треугольные в плане будки из досок с промежутками, «через которые одновременно должны были проходить по два человека», с флагштоком на каждой (Дни…, с. 207–208); их длина, высота, окна раздачи, навес и узелки внутри — наши. На рассвете флаги ещё свёрнуты.',
      'Театры: два больших по мерам «Дней…» (с. 210) — 12 × 13 саженей, 11 саженей в высоту, — и два малых в две трети; один из больших — «в мавританском» стиле (там же). Их места на поле, цвет и крыши — наши.',
      'Ипподром с двумя аренами по 7 саженей и «колоссальной мачтой», две мачты для лазанья на призы, карусели, качели и эстрады есть в «Днях…» (с. 208–210) и в программе (с. 2–3); их высоты, места и число на снимке наши.',
      'Императорский павильон — двухэтажный, «в древнерусском стиле», с круглой гостиной под куполом и флагштоком наверху (Дни…, с. 205–206); его размеры и облик крыш — наши, как и трибуны по сторонам.',
      'Ров у края поля и доски на старых ямах — по Гиляровскому (рвы и колодцы, оставшиеся от выставки 1882 года, с. 256) и брошюре 1917 г. (колодцы, покрытые досками и дёрном, с. 31); где именно они были и какие, мы не знаем.',
      'Расстояния сжаты: поле в версту и больше, павильон поставлен в 550 м от лагеря, Москва на горизонте — допущение.',
      'Рассвет, без четверти пять утра, выбран для света: в «Днях…» лагерь «постепенно освещался лучами восходящего солнца» (с. 211); часа по часам там нет.',
    ],
  },
  items: [
    {
      id: 'uzelok', name: 'Узелок с царскими гостинцами', shape: 'petr-bundle', space: 'pole', at: [-2.1, 1.09, ZF - 0.05], turn: 10, feel: 'cloth', lenses: ['society', 'history'],
      caption: yes('Гостинцы завязывали в цветной платок с Кремлём и гербами: фунтовая сайка, полфунта колбасы, сласти с орехами, вяземский пряник и кружка.',
        at('narodny-prazdnik-1896', 'с. 3–4'), at('koronatsionny-sbornik-1899', 'т. 1, с. 322')),
      detail: yes('Мешок сластей и орехов весил ¾ фунта, пряник — «большой вяземский». Угощение рассчитали на 400 000 человек; по окраинам поля поставили 100 буфетов и ещё 5 — для ближних деревень.',
        at('narodny-prazdnik-1896', 'с. 3'), at('dni-1896', 'с. 207–208, 211'), at('pogozhev-1897', 'с. 60')),
      action: { verb: 'Развязать узелок', done: 'Сайка, колбаса, сласти, пряник, кружка', states: 2 },
    },
    {
      id: 'kruzhka', name: 'Коронационная кружка', shape: 'smolny-tincup', space: 'pole', at: [2.0, 1.09, ZF + 0.08], turn: 20, feel: 'metal', lenses: ['art', 'science'],
      caption: yes('Эмалированная кружка в два стакана: по белому полю голубой и коричневый узор, вензеля под короной, год коронации и герб.',
        at('koronatsionny-sbornik-1899', 'т. 1, с. 322–323')),
      detail: once('Брошюра 1917 года пишет, что белые кружки «даже заказали во Франции», и что пиво из бочек можно было черпать «только что полученною в подарок от царя кружкой». Пиво и мёд, по «Дням…», шли из кранов 28 навесов.',
        'О Франции — только брошюра 1917 г. без имени автора (с. 31, 33); в «Коронационном сборнике» (с. 322–323) и «Днях…» (с. 208) об этом нет.',
        at('vasiliev-1917', 'с. 31, 33'), at('dni-1896', 'с. 208')),
      action: { verb: 'Налить мёду', done: 'Пиво и мёд — из кранов', states: 2 },
    },
    {
      id: 'programma', name: 'Программа народного праздника', shape: 'smolny-pamphlet', space: 'pole', at: [FIRE[0] - 0.4, 0.42, FIRE[1] - 2.0], turn: -10, feel: 'paper', lenses: ['art', 'history'],
      caption: yes('Книжечку с программой гулянья раздавали народу. На обложке — иллюминированный Кремль, в конце — государственный герб.',
        at('dni-1896', 'с. 211')),
      detail: yes('В программе — четыре театра: «Руслан и Людмила», «Конёк-Горбунок», «Ермак Тимофеевич» и клоун Дуров с дрессированными зверями; цирк братьев Никитиных — 45 номеров, 100 артистов, 100 лошадей; канатоходец с кипящим самоваром на канате.',
        at('narodny-prazdnik-1896', 'с. 2, 6–13')),
      action: { verb: 'Открыть программу', done: 'Театры, цирк, призы', states: 2 },
    },
    {
      id: 'chasy', name: 'Приз: серебряные часы', shape: 'pokl-watch', space: 'pole', at: [FIRE[0] + 1.68, 0.42, FIRE[1] + 1.51], turn: 70, feel: 'metal', lenses: ['society', 'science'],
      caption: yes('За лазанье на мачту и бег давали призы по жребию: 50 серебряных часов с портретами царя и царицы, гармоники, кумачовые рубахи.',
        at('narodny-prazdnik-1896', 'с. 12')),
      detail: once('Всего 200 призов: 50 часов с цепочками и серебряными жетонами «В память коронационного гулянья», 100 гармоник, 50 костюмов — рубаха, плисовые шаровары, опояска и шапка с павлиньими перьями.',
        'Список призов — программа, с. 12, и «Дни…», с. 210, слово в слово. Часы лежат у костра ради сцены: их выдавали у мачт, а не в лагере.',
        at('narodny-prazdnik-1896', 'с. 12'), at('dni-1896', 'с. 210')),
      action: { verb: 'Открыть крышку', done: 'Портреты на крышке', states: 2 },
    },
    {
      id: 'bilet', name: 'Билет на трибуны', shape: 'smolny-ticket', space: 'pole', at: [11.8, 0.62, -5.05], turn: 15, feel: 'paper', lenses: ['society', 'history'],
      caption: once('Билеты на трибуны у павильона брали нарасхват и задолго: у каждой стороны — 4300 мест для публики.',
        'Слова — «Дни…», с. 207; как выглядел билет, мы не видели: билет наш.',
        at('dni-1896', 'с. 207')),
      detail: yes('По сторонам павильона — две трибуны под навесом, по 400 мест для приглашённых и высших чинов; дальше — ложи и амфитеатр для публики. Народ шёл на поле только с двух сторон: от города и от деревень.',
        at('dni-1896', 'с. 207')),
    },
    {
      id: 'zhurnal', name: 'Выпуск «Дней священного коронования»', shape: 'newspaper', space: 'pole', at: [11.75, 0.62, -5.4], turn: -20, feel: 'paper', lenses: ['history', 'art'],
      caption: yes('Иллюстрированные «Дни священного коронования» выходят выпусками: в них опишут поле, театры, гостинцы и «полумиллионную толпу».',
        at('dni-1896', 'с. 205–214')),
      detail: once('Выпуск с началом описания гулянья дозволен цензурой 22 мая. В рассказе о празднике (с. 205–214) о давке не сказано ни слова: к 11 часам на поле «не менее 600 000», а за день — «не менее 800 000».',
        'Цензурная помета — с. 208; о давке на с. 205–215 мы не нашли ни слова, прочитав их по снимку и распознанному тексту. Числа гостей — «Дни…», с. 214.',
        at('dni-1896', 'с. 208, 214')),
      action: { verb: 'Развернуть выпуск', done: 'Описание гулянья', states: 2 },
    },
    {
      id: 'lotok', name: 'Лоток с пряниками', shape: 'dost-tray', space: 'pole', at: [-13.6, 0, -5.75], turn: 180, feel: 'wood', lenses: ['society', 'science'],
      caption: yes('Среди идущих на поле — тележки продавцов кваса, пряников и орехов: ночь предстоит долгая, все запаслись провизией.',
        at('dni-1896', 'с. 211')),
      detail: ours('На лотке калачи и пряники, как у разносчиков в сценах XIX века; что продавали в ту ночь и почём, источник не пишет.',
        'Модель — лоток разносчика из сцены «Петербург Достоевского»; товар назван по «Дням…» (с. 211), цен в прочитанном нет.',
        at('dni-1896', 'с. 211')),
    },
    {
      id: 'koster', name: 'Костёр ночного лагеря', shape: 'tar-campfire', space: 'pole', at: [FIRE[0], 0, FIRE[1]], feel: 'wood', lenses: ['society', 'art'],
      caption: yes('Народ шёл на поле с вечера. Ночью по всему полю — костры, у каждого свой лагерь: играют на гармони, поют «За речкой, за рекою…».',
        at('dni-1896', 'с. 211'), at('koronatsionny-sbornik-1899', 'т. 1, с. 324')),
      detail: yes('С шести вечера народ шёл по Тверской «в одиночку, семьями, компаниями, целыми артелями». «Над всем лагерем облаком висит обычный лагерный шум, в котором заметно преобладает дребезжание гармоник».',
        at('dni-1896', 'с. 211')),
      action: { verb: 'Подбросить хворосту', done: 'Костёр разгорелся', states: 2 },
    },
    {
      id: 'flag', name: 'Флаг над буфетом', shape: 'banner', space: 'pole', at: [0, BH + 0.08, ZF + 0.5], turn: 180, feel: 'cloth', lenses: ['history', 'art'],
      caption: yes('Над каждым буфетом — флагшток: в день гулянья на нём подняли флаг. Сейчас буфеты закрыты, раздача ещё не началась.',
        at('dni-1896', 'с. 208'), at('koronatsionny-sbornik-1899', 'т. 1, с. 324')),
      detail: once('Буфеты-павильоны были треугольными, с промежутками: по замыслу каждый подходит к палатке, получает подарок и проходит дальше узким проходом. Брошюра 1917 года называет эту стену с узкими проходами «ужасной ловушкой».',
        'Устройство — «Дни…», с. 207, и брошюра 1917 г., с. 31; оценка «ловушкой» — брошюра, с. 35 (поздний обличительный пересказ без имени автора). Цвет флагов — наш.',
        at('dni-1896', 'с. 207'), at('vasiliev-1917', 'с. 31, 35')),
      action: { verb: 'Развернуть флаг', done: 'Флаг поднят', states: 2 },
    },
  ],
  quest: {
    title: 'Часы до гулянья',
    steps: [
      { prompt: 'Чего ждут люди? Развяжите узелок у костра.', need: { item: 'uzelok', state: 1 },
        reveal: yes('Сайка, колбаса, сласти с орехами, вяземский пряник и эмалированная кружка с вензелями — всё в цветном платке. Говорили, что будут разыгрывать даже коров.',
          at('narodny-prazdnik-1896', 'с. 3–4'), at('vasiliev-1917', 'с. 34')) },
      { prompt: 'Сколько их? Разверните выпуск «Дней священного коронования».', need: { item: 'zhurnal', state: 1 },
        reveal: yes('Угощение рассчитали на 400 000 человек. А к 11 часам на поле было, по «Дням…», не менее 600 000.',
          at('pogozhev-1897', 'с. 60'), at('dni-1896', 'с. 214')) },
      { prompt: 'Почему все теснятся к буфетам? Посмотрите на флаг над ними.', need: { looked: 'flag' },
        reveal: yes('Задолго до назначенного часа народ стоял сплошной стеной у буфетов «и неудержимо теснился вперёд». Пройти между будками можно было только по двое.',
          at('koronatsionny-sbornik-1899', 'т. 1, с. 324'), at('dni-1896', 'с. 207')) },
    ],
    finale: yes('У буфетов началась давка. По Витте, убито и искалечено «около двух тысяч человек». Праздник не отменили: в 2 часа 5 минут дня над павильоном взвился штандарт.',
      at('witte-1923', 'т. 1, с. 53–55'), at('koronatsionny-sbornik-1899', 'т. 1, с. 324–325')),
  },
  eggs: [
    { id: 'li-hongzhang', item: 'zhurnal', title: 'Совет Ли Хунчжана',
      reveal: yes('Китайский сановник Ли Хунчжан спросил Витте, неужели о несчастье доложат царю: сам он, когда в его области умирали десятки тысяч, писал богдыхану, что всё благополучно. «Ну, всё-таки мы ушли далее Китая», — подумал Витте.',
        at('witte-1923', 'т. 1, с. 54–55')) },
    { id: 'ermak-dream', item: 'programma', title: 'Сон Ермака',
      reveal: yes('В театре «Ермака Тимофеевича» есть картина: Ермак засыпает в снежной тайге и видит во сне будущую Сибирь — город, пароходы и мост, по которому мчится поезд.',
        at('narodny-prazdnik-1896', 'цветной лист «Ермак видит во сне железную дорогу» (л. 40 копии)'), at('dni-1896', 'с. 211')) },
    { id: 'mat-khodynki', item: 'koster', title: '«Мать Ходынки»',
      reveal: once('Гиляровский: после Всероссийской выставки 1882 года на Ходынке «остались глубокие рвы, колодцы и рытвины, создавшие через много лет ужасы Ходынской катастрофы».',
        'Гиляровский («Мои скитания», 1928, с. 256); брошюра 1917 г. (с. 31) называет другую выставку — французскую — и пишет о колодцах, прикрытых гнилыми досками и дёрном.',
        at('gilyarovsky-1928', 'с. 256'), at('vasiliev-1917', 'с. 31')) },
  ],
  horizon: {
    then: yes('Ходынское поле — огромное поле налево от Петровского шоссе. Постройки для гулянья ставили с февраля; они заняли не менее квадратной версты.',
      at('dni-1896', 'с. 205')),
    today: {
      ...once('Через двадцать один год царский павильон ещё стоял: в 1917 году в нём помещался «мирный клуб общества лыжников».',
        'Только брошюра 1917 г. (с. 33); что стало с павильоном потом, в прочитанном нет.',
        at('vasiliev-1917', 'с. 33')),
      asof: '1917',
    },
    vector: {
      forecast: once('В революцию 1905–1907 годов поэт К. Бальмонт предрекал: «Кто начал царствовать Ходынкой, / Тот кончит, встав на эшафот!»',
        'Строки приведены в послесловии к изданию дневника Николая II 1991 года (с. 274); подлинного издания стихотворения мы не читали.',
        at('nicholas-diary-1991', 'с. 274', 'S')),
      outcome: yes('В ночь на 17 июля 1918 года в Екатеринбурге расстреляны Николай, его жена, сын, четыре дочери и четверо приближённых.',
        at('bykov1926', 'с. 115')),
    },
  },
  sametime: [
    { id: 'petrovsky', date: '1896-05-30', place: 'Москва, Петровский дворец',
      line: yes('В 2 часа 40 минут царь и царица приезжают с поля во двор Петровского дворца: под четырьмя палатками накрыто на 820 человек — волостных старшин со всей империи.',
        at('dni-1896', 'с. 215')) },
    { id: 'montebello', date: '1896-05-30', place: 'Москва, французское посольство',
      line: yes('Вечером — бал у французского посла Монтебелло: его не отменили. Первый контрданс царь танцует с графиней Монтебелло, но скоро уезжает.',
        at('witte-1923', 'т. 1, с. 58–59')) },
    { id: 'fireworks', date: '1896-05-30', place: 'Москва, Воробьёвы горы',
      line: yes('После гулянья на Воробьёвых горах — большой фейерверк: 50 номеров, а в заключение — вензель их величеств из 10 тысяч огней.',
        at('narodny-prazdnik-1896', 'с. 4, 15')) },
    { id: 'kremlin-lights', date: '1896-05', place: 'Москва, Кремль',
      line: yes('Три вечера, 14–16 мая, горит иллюминация Кремля: 188 989 огней — электрических, газовых и свечных, и 11 прожекторов.',
        at('pogozhev-1897', 'с. 61')) },
    { id: 'treaty', date: '1896', place: 'Москва',
      line: yes('В те же месяцы секретным договором с Китаем Россия получает право провести железную дорогу через Монголию и Маньчжурию до Владивостока.',
        at('witte-1923', 'т. 1, с. 60')) },
    { id: 'predvarilka', date: '1896', place: 'Петербург, Дом предварительного заключения',
      line: yes('Арестованный Владимир Ульянов пишет товарищам на волю письма молоком между строк книг; Крупская проявляет их, опуская полоски в горячий чай.',
        at('krupskaya-1926', 'с. 23')) },
    { id: 'strike', date: '1896', place: 'Петербург',
      line: yes('В том же году в Петербурге бастуют ткачи; стачка, вспоминает Крупская, «прошла под влиянием социал-демократов и многим вскружила голову».',
        at('krupskaya-1926', 'с. 25')) },
  ],
  sound: [
    { id: 'crowd', space: 'pole', gain: 0.3, note: once('Гул лагеря и гармоники.', '«Обычный лагерный шум, в котором заметно преобладает дребезжание гармоник» (Дни…, с. 211); звук синтезирован: гул множества голосов, из которого слов не разобрать.', at('dni-1896', 'с. 211')) },
    { id: 'fire', space: 'pole', gain: 0.2, note: once('Треск догорающих костров.', 'Костры по всему полю (Дни…, с. 211); звук синтезирован.', at('dni-1896', 'с. 211')) },
    { id: 'steps', space: 'pole', gain: 0.16, note: once('Шаги новых толп.', '«Со всех сторон прибывали новые и новые толпы» (Дни…, с. 214); звук синтезирован.', at('dni-1896', 'с. 214')) },
    { id: 'wind', space: 'pole', gain: 0.12, note: ours('Утренний ветер над полем.', 'Погоды утра 18 мая в прочитанном нет; звук синтезирован.') },
  ],
  /* V-1: the song at the fire. The witness names one song and its first line only; no page we could open has its tune, and we do not
     make one up. What is sung is a soldiers' song «занесена из Москвы», taken down by phonograph with its leader and its chorus in
     three voices; the notes are in data/research/v93/kama.json, the singing is made by tools/sing.py */
  song: {
    title: '«Как по Каме, по реке»', dir: 'khodynka-1896',
    note: once('Очевидец слышал здесь другую песню, «За речкой, за рекою, барышня гуляла». От неё осталась одна строка: напева мы не нашли и сочинять не стали. Поэтому поют солдатскую «Как по Каме»: к ней есть ноты, и её пели солдаты в Москве.',
      'Линёва записала эту песню на фонограф от братьев Захаровых, ножевщиков из села Дьякова Муромского уезда: «Типичная солдатская песня… занесена из Москвы Иваном Захаровым» (рус. текст, с. XXXV), который «служил в солдатах в Москве» (с. XXXII). Что её пели на Ходынке, источника нет.',
      at('dni-1896', 'с. 211'), at('lineva-1905', '№ 19, с. 67–70; рус. текст, с. XXXII, XXXV')),
    how: ours('Запевала начинает «полным голосом», хор подхватывает на три голоса: так в нотах. Гармонь тульская, с дребезжанием, которое отметил очевидец; у дальних костров играют «Камаринскую».',
      'Ноты и слова — по изданию Линёвой. Голоса синтезированы (никому из людей того времени не подражают), партия гармони, строй и вид её — наши: в нотах только голоса. Тульские гармонисты названы в программе гулянья (с. 14); «дребезжание гармоник» — «Дни…», с. 211. «Камаринская» — по записи от владимирских рожечников (Линёва, № 23, с. 78), на гармонь переложена нами. Дальше солдаты в песне бранят Аракчеева (куплеты 8–20): здесь звучат первые четыре куплета.',
      at('lineva-1905', '№ 19, с. 67–70; № 23, с. 78'), at('narodny-prazdnik-1896', 'с. 14'), at('dni-1896', 'с. 211')),
    rest: 26,
    sings: { tenor: ['tenor', 'choir'], slushatelnitsa: ['choir'], starik: ['choir'] },
    players: [
      { part: 'garmon', who: 'garmonist', gain: 1.15, reach: 4 },
      { part: 'tenor', who: 'tenor', gain: 1.5, reach: 5 },
      { part: 'men', who: 'starik', gain: 1.0, reach: 4.5 },
      { part: 'women', who: 'slushatelnitsa', gain: 0.75, reach: 4.5 },
      /* «у всех ближайших костров сразу оживляются»: the same song from the two fires near by, as the sound comes over the field */
      { part: 'men', at: [FIRES[0]![0], 1.2, FIRES[0]![1]], gain: 0.7, reach: 4.5, late: true },
      { part: 'women', at: [FIRES[1]![0], 1.2, FIRES[1]![1]], gain: 0.8, reach: 5, late: true },
      { part: 'men', at: [FIRES[1]![0] - 1.5, 1.2, FIRES[1]![1] + 1], gain: 0.7, reach: 5, late: true },
      /* other garmons over the camp, between the rounds of the song */
      { part: 'dance', at: [27, 1, 24], gain: 1.1, reach: 6, late: true, plays: 'rest' },
      { part: 'dance2', at: [-33, 1, 31], gain: 0.8, reach: 6, late: true, plays: 'rest' },
      /* the murmur: the wall of people at the buffets, the camp to either side */
      { part: 'murmur', at: [0, 1.5, ZF + 9], gain: 0.5, reach: 11, plays: 'always' },
      { part: 'murmur', at: [-34, 1.3, 16], gain: 0.32, reach: 10, plays: 'always' },
      { part: 'murmur', at: [36, 1.3, 20], gain: 0.32, reach: 10, plays: 'always' },
    ],
  },
  recordings: [
    { id: 'denechek-1922', title: '«Последний нынешний денёчек»', where: 'Нью-Йорк, 18 мая 1922 года', who: 'Московский мужской квартет, тенор С. Сашко, с гармоникой',
      file: 'khodynka-1896/denechek-1922.mp3', seconds: 151,
      note: once('Это не Ходынка: студия, спустя 26 лет, за океаном. Но это настоящие голоса, поющие по-русски под гармонику.',
        'Карточка Библиотеки Конгресса: «Male vocal quartet, with accordion», Victor 73532, матрица B-26368/2. Какая гармоника, в карточке не сказано.', at('loc-jukebox-61953', 'item 61953')),
      rights: 'Library of Congress, National Jukebox. Запись издана более ста лет назад и в США находится в общественном достоянии.' },
  ],
  people: [
    /* the fire by which the things lie: a harmonist and his listeners */
    { id: 'garmonist', space: 'pole', dress: 'peasant-19c', pose: 'sit', at: [FIRE[0] + 1.75, FIRE[1] + 0.95], turn: facing([FIRE[0] + 1.75, FIRE[1] + 0.95], FIRE), palette: [0xc8b89a, 0x4a4038, 0xa83a2a], height: 1.72,
      note: once('Гармонист у костра.', PLATE + '«Кто играет на гармони и мурлычет песню» (Дни…, с. 211). Гармонь считаем тульской: «Тульские гармонисты (10 человек)» названы в программе этого гулянья (с. 14).', at('dni-1896', 'с. 211'), at('narodny-prazdnik-1896', 'с. 14'), PLATE_AT()) },
    { id: 'slushatelnitsa', space: 'pole', dress: 'rus-woman', pose: 'sit', at: [FIRE[0] - 0.6, FIRE[1] - 2.0], turn: facing([FIRE[0] - 0.6, FIRE[1] - 2.0], FIRE), palette: [0xe0d6c0, 0xb83a2e, 0xc8a23a], height: 1.6,
      note: once('Крестьянка в красном платке слушает песню.', PLATE + 'Сарафан и платок — облик модели.', PLATE_AT()) },
    { id: 'starik', space: 'pole', dress: 'peasant-18c', pose: 'sit', at: [FIRE[0] - 2.2, FIRE[1] + 1.2], turn: facing([FIRE[0] - 2.2, FIRE[1] + 1.2], FIRE), palette: [0x6a5a48, 0x8b7f6a, 0x6a4a2a], height: 1.7,
      note: ours('Старик в армяке греется у огня.', PLATE + 'Армяк до икр — модель крестьянского кафтана; кто сидел у этого костра, не записано.', PLATE_AT()) },
    { id: 'tenor', space: 'pole', dress: 'worker-19c', pose: 'talk', at: [FIRE[0] - 3.0, FIRE[1] - 1.0], turn: facing([FIRE[0] - 3.0, FIRE[1] - 1.0], FIRE), palette: [0x3a3330, 0x4a4440, 0x6a5a48], height: 1.76,
      note: once('Певец затягивает песню.', '«Чей-то звучный, мягкий тенор затянул полным голосом „За речкой, за рекою, барышня гуляла“, — у всех ближайших костров сразу оживляются» (Дни…, с. 211). Кто пел — неизвестно.', at('dni-1896', 'с. 211')) },
    /* boys running from fire to fire */
    { id: 'malchishka-1', space: 'pole', dress: 'worker-19c', pose: 'walk', at: [-8, -9], path: [[-8, -9], [3, -7], [8, -11], [-2, -10.5]], palette: [0x5a4a3a, 0x4a4038, 0x5a4a3a], height: 1.56,
      note: once('Мальчишка бегает от костра к костру.', '«Мальчишки перебегают от костра к костру» (Дни…, с. 211); одежда — наше допущение.', at('dni-1896', 'с. 211')) },
    { id: 'malchishka-2', space: 'pole', dress: 'peasant-19c', pose: 'walk', at: [2, 2], path: [[2, 2], [-6, -1.5], [-12, 1]], palette: [0xd8ccb0, 0x5a5048, 0x3a5a8a], height: 1.55,
      note: once('Второй мальчишка — за ним.', '«Мальчишки перебегают от костра к костру» (Дни…, с. 211); одежда — наше допущение.', at('dni-1896', 'с. 211')) },
    /* the women from the Presnya, in their bright kerchiefs, walking to the buffets */
    ...([[0xb83a2e, 1.6], [0x2f5a8e, 1.63], [0xd0a83a, 1.58], [0x3e7a4a, 1.62], [0xb83a2e, 1.66]] as const).map(([kerchief, h], i) => ({
      id: `presnya-${i + 1}`, space: 'pole', dress: 'dress-1917' as const, pose: 'walk' as const, at: [r2(30 + i * 1.1), r2(40 + (i % 2) * 1.2)] as [number, number],
      path: [[r2(30 + i * 1.1), r2(40 + (i % 2) * 1.2)], [r2(18 + i * 1.2), r2(4 + (i % 3) * 0.9)], [r2(8 + i * 1.3), r2(-14 + (i % 2) * 1.1)]] as [number, number][],
      palette: [[0x3a3634, 0x8a7a64, kerchief], [0x2c2a30, 0xc8bca6, kerchief], [0x4a3a2e, 0x9a8a70, kerchief], [0x34343c, 0xb8ad98, kerchief], [0x52463a, 0xd8d0c0, kerchief]][i] as [number, number, number],
      height: h,
      note: once(i === 4 ? 'Фабричная с Пресни догоняет своих.' : 'Фабричные с Пресни идут к буфетам.', '«Вот со стороны Пресни показалась толпа женщин. Их более трёхсот. Синее, красное, жёлтое, зелёное, коричневое, но, главным образом, красное…»; «вероятно, с какой-нибудь фабрики» (Дни…, с. 211). Их пятеро здесь — наше.',
        at('dni-1896', 'с. 211')),
    })),
    /* two from the Khitrovka, bareheaded and barefoot */
    ...([[-30, 50, 0x5a5048], [-28.8, 51.3, 0x6a5a48]] as const).map(([x, z, c], i) => ({
      id: `khitrovets-${i + 1}`, space: 'pole', dress: 'peasant-19c' as const, pose: 'walk' as const, at: [x, z] as [number, number],
      path: [[x, z], [x + 14, z - 30], [x + 26, z - 52]] as [number, number][], palette: [c, 0x3a3430, 0x4a4038] as [number, number, number], height: [1.7, 1.66][i]!, wears: { hat: 'bare' as const, feet: 'bare' as const },
      note: once('Хитровец идёт налегке.', '«Первый план заняла компания хитровцев. Они уже совсем налегке — без шапок и без сапог» (Дни…, с. 211). Лицо и рубаха — наши.', at('dni-1896', 'с. 211')) })),
    /* soldiers come to look how the people settle */
    { id: 'soldat-1', space: 'pole', dress: 'greatcoat-1917', pose: 'stand', at: [21, -1], turn: facing([21, -1], [6, -10]), palette: [0x5e5c50, 0x3a3a34, 0x2a2622], height: 1.78,
      note: once('Солдат забрёл посмотреть на лагерь.', '«В разных местах мелькают стройные фигуры солдат, забредших сюда посмотреть, как устраивается народ» (Дни…, с. 211). Шинель и фуражка — модель 1917 года, не форма 1896 г.', at('dni-1896', 'с. 211')) },
    { id: 'soldat-2', space: 'pole', dress: 'greatcoat-1917', pose: 'talk', at: [22.1, -1.8], turn: facing([22.1, -1.8], [21, -1]), palette: [0x5e5c50, 0x3a3a34, 0x2a2622], height: 1.74,
      note: once('Его товарищ.', '«Стройные фигуры солдат» (Дни…, с. 211); форма — модель 1917 года.', at('dni-1896', 'с. 211')) },
    /* a mounted policeman's horse and the policeman by it */
    { id: 'gorodovoy', space: 'pole', dress: 'greatcoat-1917', pose: 'stand', at: [36, -6], turn: facing([36, -6], [20, -22]), palette: [0x1a1a1c, 0x161618, 0x2f6a3c], height: 1.82,
      note: once('Конный полицейский спешился у лошади.', 'Брошюра 1917 г.: «кое-где на поле были расставлены конные полицейские», а главные силы полиции оттянуты «к парадной стороне Ходынки» (с. 34–35). Чёрная шинель — модель.', at('vasiliev-1917', 'с. 34–35')) },
    /* a family come with their bundles */
    { id: 'mat', space: 'pole', dress: 'dress-1917', pose: 'carry', holds: 'infant', at: [-9, 1.5], turn: facing([-9, 1.5], [-6, -14]), palette: [0x3e3428, 0x9a8a70, 0xe8e0d0], height: 1.6,
      note: once('Мать с младенцем.', '«Тут были мужчины, женщины, дети, старики» (Дни…, с. 211). Ребёнок на руках — наше.', at('dni-1896', 'с. 211')) },
    { id: 'otets', space: 'pole', dress: 'peasant-19c', pose: 'carry', holds: 'bundle', at: [-7.9, 2.1], turn: facing([-7.9, 2.1], [-5, -14]), palette: [0xd8ccb0, 0x5a5048, 0xa03a2a], height: 1.74,
      note: once('Отец с узлом провизии.', '«Почти у каждого в руках узелок» (Дни…, с. 211).', at('dni-1896', 'с. 211')) },
    { id: 'molyashchayasya', space: 'pole', dress: 'rus-woman', pose: 'pray', at: [-11, 2], turn: facing([-11, 2], [-11, -30]), palette: [0xd8cfb8, 0x4a5a6a, 0xe8e0d0], height: 1.58,
      note: once('Старуха крестится.', 'Брошюра 1917 г. со слов очевидца-иностранца: к полю шли, «истово крестясь» (с. 34).', at('vasiliev-1917', 'с. 34')) },
    /* the sellers */
    { id: 'pryanichnik', space: 'pole', dress: 'worker-19c', pose: 'work', at: [-13.6, -5.2], turn: facing([-13.6, -5.2], [-13.6, -6.4]), palette: [0xe6dfcf, 0x4a4440, 0xe8e2d4], height: 1.7,
      note: once('Пряничник у своего лотка.', '«Тележки продавцов кваса, пряников, орехов» (Дни…, с. 211); белый фартук — облик модели.', at('dni-1896', 'с. 211')) },
    { id: 'kvasnik', space: 'pole', dress: 'worker-19c', pose: 'carry', holds: 'jar', at: [-17.0, -8.6], turn: facing([-17.0, -8.6], [-8, -14]), palette: [0x8a7656, 0x4a4038, 0xd8d0c0], height: 1.72,
      note: once('Квасник с кувшином.', '«Продавцов кваса» (Дни…, с. 211); кувшин вместо бочонка — наше.', at('dni-1896', 'с. 211')) },
    /* the two from the town with tickets for the stands */
    { id: 'baryshnya', space: 'pole', dress: 'gown-19c', pose: 'talk', at: [10.2, -3.4], turn: facing([10.2, -3.4], [11.0, -2.3]), palette: [0xd8cfc0, 0x6a5a4a, 0xe8d8b0], height: 1.64,
      note: once('Дама в соломенной шляпке.', '«Изредка, среди этого моря, виднелся котелок или дамская соломенная шляпка, а вот — мелькнул даже цилиндр» (Дни…, с. 211). Что у них билеты на трибуны — наше.', at('dni-1896', 'с. 211')) },
    { id: 'gospodin', space: 'pole', dress: 'frockcoat-19c', pose: 'talk', at: [11.0, -2.3], turn: facing([11.0, -2.3], [10.2, -3.4]), palette: [0x2a2c30, 0x3a3a3e, 0xe8e4da], height: 1.8,
      note: once('Господин в сюртуке и цилиндре.', '«Котелок… а вот — мелькнул даже цилиндр» (Дни…, с. 211). Кто он, не сказано.', at('dni-1896', 'с. 211')) },
    /* the front of the wall at the buffets: pressed together, waiting */
    ...([[-4.4, -27.4, 'peasant-19c', 0xd8ccb0, 1.75], [-3.2, -26.6, 'dress-1917', 0x2a2a30, 1.6], [-2.3, -27.9, 'worker-19c', 0x3a3330, 1.72],
      [2.4, -27.7, 'rus-woman', 0xe0d6c0, 1.58], [3.3, -26.8, 'peasant-18c', 0x6a5a48, 1.7], [4.5, -27.6, 'blouse-1880s', 0xc8c0ae, 1.68]] as const)
      .map(([x, z, dress, c, h], i) => ({
        id: `u-bufeta-${i + 1}`, space: 'pole', dress, pose: (i % 3 === 1 ? 'talk' : 'stand') as 'talk' | 'stand', at: [x, z] as [number, number],
        turn: Math.round(facing([x, z], [i < 3 ? -2 : 2, ZF])), palette: [c, [0x4a4038, 0xb83a2e, 0x4a4440, 0x2f5a8e, 0x8b7f6a, 0x4a4640][i]!, [0xa83a2a, 0xc8a23a, 0x6a5a48, 0xc8a23a, 0x6a4a2a, 0x3a3028][i]!] as [number, number, number],
        height: h,
        note: once(['Стоит у самой будки с рассвета.', 'Соседка торопит: «скоро начнут».', 'Ждёт, не отходя от окна раздачи.', 'Крестьянка в синем платке протиснулась вперёд.', 'Старик держится за край навеса.', 'Сзади напирают — он упирается.'][i]!,
          PLATE + WALL_NOTE, at('koronatsionny-sbornik-1899', 'т. 1, с. 324'), PLATE_AT()),
      })),
    /* inside the buffets, behind the hatches: the men who will give out the bundles */
    { id: 'razdatchik-1', space: 'pole', dress: 'worker-19c', pose: 'work', at: [-2.0, -31.6], turn: 0, palette: [0xe6dfcf, 0x4a4440, 0xe8e2d4], height: 1.74,
      note: once('Раздатчик за окном буфета.', 'Из буфетов раздавали «увязанные в платки угощения и кружки» (Дни…, с. 207). Кто раздавал и как был одет, источник не пишет: фартук — облик модели.', at('dni-1896', 'с. 207')) },
    { id: 'razdatchik-2', space: 'pole', dress: 'worker-19c', pose: 'work', at: [2.2, -31.6], turn: 0, palette: [0xe6dfcf, 0x3a3330, 0xe8e2d4], height: 1.7,
      note: once('Второй раздатчик раскладывает узелки.', 'Буфеты, «откуда должны были раздавать народу подарки» (брошюра 1917 г., с. 31); облик наш.', at('vasiliev-1917', 'с. 31')) },
  ],
  view: 'steppe',
  clutter,
  smoke: [[FIRE[0], 0.6, FIRE[1]], ...FIRES.slice(0, 14).map(([x, z]): [number, number, number] => [x, 0.5, z])],
  sources: [
    { id: 'lineva-1905', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Е. Э. Линёва',
      title: 'Великорусские песни в народной гармонизации (The Peasant Songs of Great Russia). Записаны Е. Линёвой. СПб.: Имп. Академия наук, 1905', year: 1905,
      url: 'https://archive.org/details/peasantsongsofgr00line',
      note: 'Песни записаны на фонограф и переложены на ноты со всеми голосами. № 19 (изобр. n194–n197) и № 23 (n205) прочитаны и переписаны по снимкам страниц; рус. текст, с. XXXII и XXXV (n109, n112), — по распознанному тексту. Прочитано 24.12.2026.' },
    { id: 'loc-jukebox-61953', sourceType: 'museum_catalog', host: 'library', authorOrInstitution: 'Library of Congress, National Jukebox',
      title: 'Posledny nyneschny denechek. Moscow Male Quartet; S. Sashko, tenor. Victor 73532 (New York, 18 May 1922)', year: 1922,
      url: 'https://www.loc.gov/item/jukebox-61953/', note: 'Карточка записи и сама запись. Прочитано 24.12.2026.' },
    { id: 'koronatsionny-sbornik-1899', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Министерство императорского двора (ред. В. С. Кривенко)',
      title: 'Коронационный сборник. Т. 1. СПб.: Экспедиция заготовления государственных бумаг, 1899', year: 1899,
      url: 'https://archive.org/details/koronatsionnyjsbornikt19',
      note: 'Официальное описание коронации с рисунками Н. Самокиша и Е. Самокиш-Судковской. С. 321–324 (изобр. n474–477) и 325 (n480) сверены по снимкам; цветная вклейка с толпой у павильона — изобр. n478 (взята только как основание одежды фигур; само изображение в сцену не входит). Прочитано 23.12.2026.' },
    { id: 'narodny-prazdnik-1896', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Особое установление по устройству коронационных народных зрелищ и празднеств (под ред. антрепренёра В. Л. Форкатти)',
      title: 'Народный праздник по случаю священного коронования их императорских величеств… Описание и рисунки увеселений на празднике. М.: Изд. хромолитографии О. И. Лашкевич и К°, 1896', year: 1896,
      url: 'https://archive.org/details/01006537391',
      note: 'Программа гулянья, дозволена цензурою в Москве 17 мая 1896 г. (с. 2). С. 3–4 (изобр. n12–13) и 12 (n21) сверены по снимкам; с. 2, 6–13, 15 — по распознанному тексту; цветной лист «Ермак видит во сне железную дорогу» без номера страницы — изобр. n40. Прочитано 23.12.2026.' },
    { id: 'dni-1896', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Ред. и изд. А. А. Левенсон',
      title: 'Дни священного коронования [императора Николая Александровича и императрицы Александры Феодоровны]. М.: Т-во Скоропечатни А. А. Левенсон, 1896', year: 1896,
      url: 'https://archive.org/details/dnisvjaschennogokoronovanijaimperatoran36',
      note: 'Иллюстрированное издание выпусками (XXV–XXVII о народном празднике); цензурная помета «Москва, 22 мая 1896 года» — с. 208. С. 211 и 214 (изобр. n205, n207) сверены по снимкам; с. 205–210, 215 (n199–204, n208) — по распознанному тексту; с. 212–213 (n206) — разворот с рисунком, текста нет. Дореформенная орфография осовременена. Прочитано 23.12.2026.' },
    { id: 'pogozhev-1897', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'В. П. Погожев',
      title: 'Работы Министерства императорского двора по приготовлениям и по устройству торжеств священного коронования их императорских величеств в 1896 году: [очерк]. СПб., 1897', year: 1897,
      url: 'https://archive.org/details/pogozhevvprabotyministerstvaimperators42',
      note: 'Официальный очерк. С. 60 (изобр. n63) сверена по снимку; с. 61 (n64) — по распознанному тексту. Прочитано 23.12.2026.' },
    { id: 'witte-1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'С. Ю. Витте',
      title: 'Воспоминания. Царствование Николая II. Т. 1. М.; Пг.: Государственное издательство, 1923', year: 1923,
      url: 'https://archive.org/details/vospominanijat1tsarstvovanienikolajai96',
      note: 'Министр финансов, очевидец: в день Ходынки приехал на поле и вечером был на балу у Монтебелло. С. 53–60 (изобр. n104–n111) прочитаны по распознанному тексту; с. 53 и 54 сверены по снимкам при записи исследовательской базы (data/research/v90/raw/G.json). Прочитано 23.12.2026.' },
    { id: 'vasiliev-1917', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Т-во Н. В. Васильева (автор не назван)',
      title: 'История царствования Николая II-го. Вып. 1. М.: Т-во Н. В. Васильева, 1917', year: 1917,
      url: 'https://archive.org/details/istorijatsarstvovanijanikolajaiigovyp21',
      note: 'Популярная обличительная брошюра 1917 г., не очевидец: её сведения о колодцах, кружках «из Франции» и стене буфетов стоят как «упоминается». На вклейке (изобр. n42) подпись: на поле «погибло до восьми тысяч человек» — число иное, чем у Витте; на экран не вынесено. С. 31 и 33 (изобр. n40, n44) сверены по снимкам; с. 34–35 (n45–n46) — по распознанному тексту. Прочитано 23.12.2026.' },
    { id: 'gilyarovsky-1928', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. А. Гиляровский',
      title: 'Мои скитания: Повесть бродяжной жизни. М.: Федерация, 1928', year: 1928,
      url: 'https://archive.org/details/giliarovski-v.-a.-moi-skitania-1928',
      note: 'Репортёр «Московского листка», очевидец выставки 1882 г. С. 256 (лист 259 копии файла «Мои скитания» 1928) сверена по снимку. Своего очерка о Ходынке 1896 г. в этой книге нет. Прочитано 23.12.2026.' },
    { id: 'nicholas-diary-1991', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Николай II',
      title: 'Дневник императора Николая II. 1890–1906 гг. М.: Полистар, 1991 (по изд.: Берлин: Слово, 1923)', year: 1991,
      url: 'https://archive.org/details/B-001-052-663-ALL',
      note: 'Файл B-001-052-663-06-photo. Записи 22 апреля и 5 мая 1896 г. — с. 127–128 (по распознанному тексту); записи 18 мая в издании нет — редакция пишет о Ходынке сама (с. 129: «по официальным данным, 2000 человек»). Послесловие 1991 г. со строками Бальмонта — с. 274, сверена по снимку листа 275. Прочитано 23.12.2026.' },
    { id: 'krupskaya-1926', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. К. Крупская',
      title: 'Воспоминания. М.; Л.: Государственное издательство, 1926', year: 1926,
      url: 'https://archive.org/details/vospominanija49',
      note: 'С. 23 и 25 (изобр. n26, n28) прочитаны по распознанному тексту; колонтитулы «1894—1898 23» и «25» на листах. Прочитано 23.12.2026.' },
    { id: 'bykov1926', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'П. М. Быков',
      title: 'Последние дни Романовых / под ред. и с предисл. А. Таняева. Свердловск: Уралкнига, 1926', year: 1926,
      url: 'https://archive.org/details/posledniedniromanovyh80',
      note: 'Советская версия событий, изданная в Свердловске. С. 115 — по записи сцены «Дом особого назначения» и исследовательской базы (data/research/v90/raw/F.json), сверенной по снимку листа.' },
  ],
  weather: { cover: 0.18, haze: 0.1, wind: { k: 0.15 },
    note: once('Рассвет, солнце встаёт над полем.', '«Дни…», с. 211: лагерь «постепенно освещался лучами восходящего солнца»; утренняя дымка и слабый ветер — наше допущение.', at('dni-1896', 'с. 211')) },
  gaps: [
    'Напева песни «За речкой, за рекою, барышня гуляла», которую очевидец слышал у костров (Дни…, с. 211), мы не нашли: её нет ни у Соболевского, ни у Шейна, ни у Линёвой в открытых копиях. В сцене звучит другая песня, и карточка песни говорит об этом прямо.',
    'Звукозаписи Ходынского поля 1896 года нет. Всё, что слышно в сцене, — реконструкция; старая запись 1922 года звучит только по нажатию и подписана местом и годом.',
    'Сколько людей погибло, источники говорят по-разному: Витте — «убито и искалечено около двух тысяч» (с. 53, 58); редакция издания дневника 1923/1991 г. — «по официальным данным, 2000 человек» погибло (с. 129); брошюра 1917 г. — «до восьми тысяч» (вклейка, л. 42). Официального отчёта о числе жертв мы не нашли; на экране — только слова Витте.',
    'Давка не изображается: сцена кончается на рассвете, до раздачи. Что было дальше, сказано только в финале квеста, словами источников.',
    'Почему толпа ринулась к буфетам, источники объясняют по-разному: «Коронационный сборник» — народ «неудержимо теснился вперёд» задолго до раздачи (с. 324); брошюра 1917 г. — слухи о подарках, провалившиеся колодцы, узкие проходы и раздатчики, бросавшие узелки в толпу (с. 31, 34–35). Мы не выбираем одно объяснение.',
    'Газеты «Московские ведомости» за 18 мая 1896 г. в открытых копиях мы не нашли; вместо неё — выпуск «Дней священного коронования».',
    'Коронационного рубля в прочитанных источниках о гулянье нет: предмета нет; вместо него — призовые часы с жетоном по программе.',
    'Очерка В. А. Гиляровского о Ходынке 1896 г. в изданиях до 1930 г. на archive.org мы не нашли: в «Моих скитаниях» (1928) — только о выставке 1882 г. и её рвах. Рассказ Л. Н. Толстого «Ходынка» (1910) в русском издании мы не открыли.',
    'Облик буфетов, театров, павильона и их места на поле — реконструкция по описаниям (см. fabric.reconstructed); планов и фотографий с правами мы не нашли (pictures.json: «Коронация 1896 г. и Ходынка: на loc.gov фотографий с правами нет»).',
    'Фигуры — не портреты: Николай II, Витте и другие названные лица в сцене не изображены.',
    'Флаг-предмет стоит на навесе центрального буфета, над окошками: настоящий флаг поднимали на флагшток у заднего угла буфета («Дни…», с. 208), а туда, за линию буфетов, зритель не дойдёт. Флагшток с полотнищем у каждого буфета стоит в каркасе.',
    'Лоток разносчика стоит на своих складных козлах перед пряничником: держать лоток на ремне фигура не умеет.',
  ],
};
