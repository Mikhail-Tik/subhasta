/* Великий Новгород, Торговая сторона: Торг, Ярославово дворище и пристань на Волхове. 29 июня (6 июля) 1270 года, Петров день.

   Почему 1270 год. Год выбран по самим находкам, а не по летописи (Новгородская первая летопись при проверке не открылась):
   — мостовая Михайловой улицы у Ярославова дворища: 15-й ярус настелен в 1266 году, 14-й — в 1282-м (НГБ VII, с. 7—8), так что
     в 1270 году по улице ходят по настилу 1266 года;
   — берестяные грамоты № 349 и № 351 лежат в слое «кон. 60-х — 70-х гг. XIII в.», № 377 — «посл. трети XIII в.» (ДНД², с. 491—495);
   — договорная грамота Новгорода 1269 года, дошедшая в немецком тексте (НГБ VII, с. 59—60); Петров двор немецких купцов
     основан в конце XII века (П. В. Лукин, 2024).
   День (Петров день, 29 июня по юлианскому счёту; 6 июля по григорианскому, разница в XIII веке — 7 суток) и час выбраны для света:
   в разгар летней навигации. Это реконструкция.

   Источники — электронные издания с пагинацией печатных: корпус берестяных грамот (gramoty.ru: ИСл РАН и НИУ ВШЭ) с факсимиле
   книги А. А. Зализняка «Древненовгородский диалект» (2004) и томов «Новгородских грамот на бересте» I, II, VII (V: сверено
   по изданию); «Библиотека литературы Древней Руси» ИРЛИ РАН (ПВЛ, V без печатной страницы — она в веб-издании не указана);
   статьи с DOI по аннотациям (S). Музейные каталоги (Госкаталог, Кремль, Эрмитаж, Британский музей) при проверке не открылись:
   печать, слиток, весы и писало — по описаниям в изданиях раскопок и по общему типу предмета, с пометкой.

   План. Начало координат — Торг у западного фасада Никольского собора (около 58,518410° с. ш., 31,284312° в. д., приблизительно);
   x — на восток, z — на юг. Правый (восточный) берег Волхова — x = −105, левый с детинцем — x = −305: ширина реки 200 м —
   допущение. Михайлова улица идёт с запада на восток (НГБ VII, с. 7) — в сцене по z = 100. */

import type { FabricPart, RoomScene, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

type Rect = [number, number, number, number];
const blocks: Rect[] = [];
const blockAt = (x: number, z: number, w: number, d: number, pad = 0.3): Rect => [x - w / 2 - pad, x + w / 2 + pad, z - d / 2 - pad, z + d / 2 + pad];

/** a log house of an estate: a dressed box, gable roof of boards (тёс); its block for walking */
const house = (x: number, z: number, w: number, d: number, h: number, floors = 1, turn = 0): FabricPart => {
  blocks.push(turn % 180 ? blockAt(x, z, d, w) : blockAt(x, z, w, d));
  return { kind: 'box', at: [x, 0, z], size: [w, h, d], turn, material: 'log',
    dress: { style: 'rus-wood', floors, bays: 2, roof: 'gable', roofMaterial: 'shingle' } };
};
const DARK_SLIT = 0x14120f;
/** a round apse under its half dome, its narrow window to the east */
const apse = (x: number, z: number, dia: number, h: number): FabricPart[] => [
  { kind: 'cylinder', at: [x, 0, z], size: [dia, h, dia], material: 'plaster', tint: 0xe9e0d0 }, { kind: 'cylinder', at: [x, h - 0.25, z], size: [dia + 0.3, 0.25, dia + 0.3], material: 'plaster', tint: 0xe9e0d0 },
  { kind: 'dome', at: [x, h, z], size: [dia + 0.24, dia * 0.36, dia + 0.24], material: 'roof' },
  { kind: 'box', at: [x + dia / 2 - 0.02, h * 0.45, z], size: [0.1, h * 0.2, 0.36], material: 'iron', tint: DARK_SLIT },
];
/** a drum on the vaults: eight slits between thin half-columns, an arched eave, the helmet of the dome and its cross */
const drumOf = (x: number, y: number, z: number, d: number, h: number): FabricPart[] => {
  const round = (n: number, r: number, off: number): { x: number; z: number; turn: number }[] => Array.from({ length: n }, (_, i) => { const a = ((i + off) / n) * Math.PI * 2; return { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r, turn: (a * 180) / Math.PI }; });
  return [
    { kind: 'cylinder', at: [x, y, z], size: [d, h, d], material: 'plaster', tint: 0xe9e0d0 }, { kind: 'cylinder', at: [x, y + h - 0.3, z], size: [d + 0.36, 0.3, d + 0.36], material: 'plaster', tint: 0xe9e0d0 },
    ...round(8, d / 2 - 0.02, 0).map((p): FabricPart => ({ kind: 'box', at: [p.x, y + h - d * 0.85, p.z], size: [d * 0.085, d * 0.62, 0.08], turn: p.turn, material: 'iron', tint: DARK_SLIT })),
    ...round(8, d / 2, 0.5).map((p): FabricPart => ({ kind: 'cylinder', at: [p.x, y + 1, p.z], size: [d * 0.05, h - 1.3, d * 0.05], material: 'plaster', tint: 0xe9e0d0 })),
    ...round(16, d / 2 + 0.06, 0).map((p): FabricPart => ({ kind: 'box', at: [p.x, y + h - 0.62, p.z], size: [d * 0.07, 0.34, 0.14], turn: p.turn, material: 'plaster', tint: 0xe9e0d0 })),
    { kind: 'dome', at: [x, y + h, z], size: [d * 1.12, d * 0.72, d * 1.12], material: 'roof' },
    { kind: 'cylinder', at: [x, y + h + d * 0.68, z], size: [0.24, d * 0.12, 0.24], material: 'gilt' },
    { kind: 'box', at: [x, y + h + d * 0.78, z], size: [0.11, d * 0.36, 0.11], material: 'gilt' }, { kind: 'box', at: [x, y + h + d * 0.98, z], size: [0.1, 0.1, d * 0.2], material: 'gilt' },
  ];
};
/** a church of the Torg oriented east: the body (local +z — the west front with its porch), the apse to the east, a drum and a helmet
 *  dome. `l` — length east–west, `w` — width north–south */
const church = (x: number, z: number, l: number, w: number, h: number, drum: number): FabricPart[] => {
  blocks.push(blockAt(x + 1, z, l + 4, w));
  return [
    { kind: 'box', at: [x, 0, z], size: [w, h, l], turn: -90, material: 'plaster', tint: 0xe9e0d0,
      dress: { style: 'rus-early', bays: 4, roofMaterial: 'roof' } },
    ...apse(x + l / 2 + drum * 0.2, z, drum * 1.1, h * 0.72),
    ...drumOf(x - l * 0.08, h, z, drum, 2.2 + drum * 1.05),
  ];
};
/** a fence of pointed logs (частокол) from a to b, `h` high */
const fence = (ax: number, az: number, bx: number, bz: number, h = 2.6, y = 0): FabricPart => {
  const dx = bx - ax, dz = bz - az;
  return { kind: 'palisade', at: [(ax + bx) / 2, y, (az + bz) / 2], size: [Math.hypot(dx, dz), h, 0.32], turn: (-Math.atan2(dz, dx) * 180) / Math.PI, material: 'log' };
};

const CATH = { x: 40, z: -10 }, BRIDGE_Z = -70, BANK = -105, FAR = -305;
/* B-25: a market lane from the eye towards the cathedral — two close rows of stalls facing each other, 12 m apart, with their sellers
   and buyers; s is metres along the lane from the eye, side +1 the row to the north-east, −1 to the south-west */
const EYE = [-92, 34] as const;
const LANE = (() => { const dx = CATH.x - EYE[0], dz = CATH.z - EYE[1], l = Math.hypot(dx, dz); return { dx: dx / l, dz: dz / l, nx: -dz / l, nz: dx / l }; })();
const ROW_TURN = (Math.atan2(LANE.nx, LANE.nz) * 180) / Math.PI;   // the north-east row faces the lane (south-west)
const lane = (s: number, off: number): [number, number] => [EYE[0] + LANE.dx * s + LANE.nx * off, EYE[1] + LANE.dz * s + LANE.nz * off];
const STALL_S = [8, 10.3, 12.6, 14.9, 17.2, 21.8, 24.1, 26.4, 28.7, 31];

/* H-18: the outer rows turn their counters to the middle of the Torg; a feast-day crowd before them, in knots between the rows and by the churches (ours) */
const OUTER: [number, number, number][] = [[-82, 10, 180], [-70, 10, 180], [-58, 10, 180], [-34, 8, 180], [-22, 8, 180], [-82, 44, 0], [-70, 44, 0], [-58, 44, 0], [-34, 46, 0], [-22, 46, 0], [-2, 46, 0], [-4, 8, 180]];
const CARTS: [number, number, number][] = [[-47, 13, 100], [-74, 37, 265], [-13.5, 33, 20], [-93, 16, 200], [10, 30, 130], [-28, -14, 70]];
const inShafts = ([x, z, t]: [number, number, number]): [number, number, number] => [x - Math.sin((t * Math.PI) / 180) * 2.05, z - Math.cos((t * Math.PI) / 180) * 2.05, t];
const CROWD: [number, number, number][] = (() => {
  const wh = (n: number): number => { const v = Math.sin(n * 91.7 + 2.3) * 43758.5453; return v - Math.floor(v); }, D = 180 / Math.PI, out: [number, number, number][] = [];
  /* the ways of those who walk are kept clear */
  const ways: [number, number][][] = [[[-100, 28], [-30, 28]], [[-40, -50], [-12, 20], [-14, 80]], [[-80, 126], [-70, 60], [-60, 4]], [lane(-1, 1.2), lane(40, 1.2)], [lane(-1, -1.6), lane(40, -1.6)]];
  const off = (x: number, z: number): number => Math.min(...ways.flatMap((w) => w.slice(1).map((b, i) => { const [ax, az] = w[i]!, dx = b[0] - ax, dz = b[1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - t * dx, z - az - t * dz); })));
  const put = (x: number, z: number, tx: number, tz: number, k: number): void => { if (off(x, z) > 1.1 && !out.some(([a, b]) => Math.hypot(a - x, b - z) < 0.62)) out.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(Math.atan2(-(tx - x), -(tz - z)) * D + (wh(k) - 0.5) * 36)]); };
  const lived = new Set(['1:8', '1:12.6', '1:17.2', '1:26.4', '-1:10.3', '-1:14.9', '-1:21.8', '-1:28.7']);
  const rows: [number, number, number, boolean][] = [...OUTER.map(([x, z, t]): [number, number, number, boolean] => [x, z, t, false]),
    ...[1, -1].flatMap((side) => STALL_S.map((q): [number, number, number, boolean] => [...lane(q, side * 6), side > 0 ? ROW_TURN : ROW_TURN + 180, lived.has(`${side}:${q}`)]))];
  rows.forEach(([x, z, t, own], i) => {
    const c = Math.cos(t / D), n = Math.sin(t / D), to = (a: number, b: number): [number, number] => [x + a * c + b * n, z - a * n + b * c];
    if (!own) put(...to((wh(i) - 0.5) * 0.7, 0.86), ...to(0, -3), i);
    /* the buyers: one to three, elbow to elbow or a step behind (z < 0 is the counter's front) */
    for (let k = 0, m = own ? 1 : 1 + Math.floor(wh(i + 40) * 2.99); k < m; k++) put(...to(-0.75 + k * 0.78 + 0.2 * wh(i * 3 + k), -1.12 - 0.5 * wh(i * 5 + k)), ...to(0, 0), i * 7 + k);
  });
  /* knots of two to five: news from the river, a bargain, kin met on the feast day */
  for (const [x, z, m] of [[-50, 20, 4], [-38, 33, 3], [-27, 18, 3], [-20, 30, 5], [-66, 33, 3], [-78, 21, 2], [-88, 41, 4], [-6, 26, 3], [4, 16, 4], [-45, 40, 3], [8, 52, 3], [14, 53, 2], [-46, 62, 4], [-52, 74, 2], [18, -4, 4], [22, 2, 3], [20, -19, 2], [-36, -24, 5], [-44, -21, 3], [-30, -29, 3], [-96, -58, 3], [-80, 95, 2], [-9, 58, 3]] as const)
    for (let k = 0; k < m; k++) { const a = (k / m) * Math.PI * 2 + wh(x + z) * 6, d = 0.55 + 0.13 * m; put(x + Math.sin(a) * d, z + Math.cos(a) * d, x, z, x * 3 + k); }
  return out;
})();

const fabric: FabricPart[] = [
  /* the ground of the Trade Side, the far (Sofia) bank, the river's bed; sand along the water */
  { kind: 'box', at: [150, -3, 0], size: [510, 3, 1600], material: 'earth' },
  { kind: 'box', at: [-555, -3, 0], size: [500, 3, 1600], material: 'grass' },
  { kind: 'box', at: [-205, -4.5, 0], size: [200, 1.5, 1600], material: 'sand' },
  { kind: 'box', at: [-99, -0.02, 30], size: [12, 0.03, 340], material: 'sand' },

  /* St Nicholas Cathedral of Yaroslav's Court: the body, three apses to the east, one drum with its helmet (see gaps: the top of 1270
     is not established), a gilt cross */
  { kind: 'box', at: [CATH.x, 0, CATH.z], size: [16, 15, 23], turn: -90, material: 'plaster', tint: 0xe9e0d0, dress: { style: 'rus-early', bays: 4, roofMaterial: 'roof' } },
  ...apse(CATH.x + 12, CATH.z, 7.4, 12.4), ...apse(CATH.x + 11.6, CATH.z - 5.6, 4.4, 9.4), ...apse(CATH.x + 11.6, CATH.z + 5.6, 4.4, 9.4),
  ...drumOf(CATH.x - 2, 15, CATH.z, 7, 9.6),

  /* the churches of the Torg: St John the Baptist on Opoki (the merchants' church, its scales) and St Paraskeva */
  ...church(20, 62, 14, 10, 12, 4.5),
  ...church(-40, 70, 12, 10, 11, 4),

  /* the veche: a board platform (степень) and a frame with the bell — where exactly, nobody knows (see gaps) */
  { kind: 'box', at: [-40, 0, -30], size: [7, 1.4, 5], material: 'board' },
  { kind: 'box', at: [-40, 0, -26.9], size: [2.4, 0.7, 1.2], material: 'board' },
  { kind: 'box', at: [-47, 0, -31], size: [0.3, 5.2, 0.3], material: 'timber' },
  { kind: 'box', at: [-47, 0, -26], size: [0.3, 5.2, 0.3], material: 'timber' },
  { kind: 'box', at: [-47, 5.2, -28.5], size: [0.35, 0.35, 5.6], material: 'timber' },

  /* counters: by St John's (the scales and the silver), on the jetty (the board with the route) */
  { kind: 'box', at: [6, 0, 60], size: [2.2, 0.9, 0.9], material: 'board' },
  { kind: 'box', at: [-112, 0, 30], size: [1.3, 0.8, 1.0], material: 'board' },

  /* the jetty of the Trade Side: a deck on piles over the water */
  { kind: 'box', at: [-118, -0.3, 35], size: [28, 0.3, 26], material: 'board' },
  ...[-128, -120, -112].flatMap((x) => [23, 35, 47].map((z): FabricPart => ({ kind: 'cylinder', at: [x, -3, z], size: [0.4, 2.7, 0.4], material: 'log' }))),

  /* the Great Bridge to the Detinets: a deck of boards on log cribs in the river, rails on both sides */
  { kind: 'box', at: [(BANK + FAR) / 2, -0.25, BRIDGE_Z], size: [204, 0.35, 6], material: 'board' },
  { kind: 'box', at: [(BANK + FAR) / 2, 0.1, BRIDGE_Z - 2.9], size: [204, 1.0, 0.16], material: 'timber' },
  { kind: 'box', at: [(BANK + FAR) / 2, 0.1, BRIDGE_Z + 2.9], size: [204, 1.0, 0.16], material: 'timber' },
  ...[-122, -141, -160, -179, -198, -217, -236, -255, -274, -293].map((x): FabricPart => ({ kind: 'box', at: [x, -3.2, BRIDGE_Z], size: [4, 2.95, 8], material: 'log' })),

  /* the Detinets on the left bank: a rampart with a wall of logs, towers with tent roofs, the gate tower at the bridge */
  { kind: 'box', at: [-335, 0, -70], size: [30, 6, 900], material: 'earth' },
  fence(-325, -520, -325, 380, 4.5, 6),
  ...[-250, BRIDGE_Z, 110].map((z): FabricPart => ({ kind: 'box', at: [-325, 6, z], size: [9, 9, 9], material: 'log',
    dress: { style: 'rus-wood', floors: 0, roof: 'tent', roofMaterial: 'shingle', crenels: true } })),

  /* St Sophia in the Detinets, seen across the river: the body and five drums with their helmets */
  { kind: 'box', at: [-500, 0, -433], size: [30, 20, 32], turn: -90, material: 'plaster', tint: 0xeeeae0,
    dress: { style: 'rus-stone', floors: 2, bays: 5, roof: 'hip', roofMaterial: 'shingle' } },
  { kind: 'cylinder', at: [-502, 20, -433], size: [8, 8, 8], material: 'plaster', tint: 0xeeeae0 },
  { kind: 'dome', at: [-502, 28, -433], size: [8.8, 7, 8.8], material: 'roof' },
  ...[[-509, -441], [-495, -441], [-509, -425], [-495, -425]].flatMap(([x, z]): FabricPart[] => [
    { kind: 'cylinder', at: [x!, 20, z!], size: [4.6, 5.4, 4.6], material: 'plaster', tint: 0xeeeae0 },
    { kind: 'dome', at: [x!, 25.4, z!], size: [5, 4.2, 5], material: 'roof' },
  ]),

  /* the German (St Peter's) yard north-east of the Torg: a fence, the stone church of St Peter that kept the goods, two houses */
  fence(75, -115, 115, -115, 3.4), fence(115, -115, 115, -75, 3.4), fence(115, -75, 75, -75, 3.4), fence(75, -75, 75, -103, 3.4),
  { kind: 'box', at: [96, 0, -100], size: [9, 10, 14], turn: -90, material: 'limestone',
    dress: { style: 'plain', floors: 0, roof: 'gable', roofMaterial: 'shingle' } },
  house(86, -84, 8, 6, 5, 2), house(106, -84, 7, 6, 4.2, 1),

  /* the Gothic yard south of Yaroslav's Court on the Volkhov bank: a fence, a stone church, houses */
  fence(-98, 128, -56, 128, 3.2), fence(-56, 128, -56, 168, 3.2), fence(-56, 168, -98, 168, 3.2),
  { kind: 'box', at: [-80, 0, 150], size: [8, 9, 12], turn: -90, material: 'limestone',
    dress: { style: 'plain', floors: 0, roof: 'gable', roofMaterial: 'shingle' } },
  house(-66, 140, 7, 6, 4.5, 1), house(-66, 158, 7, 6, 4.5, 1),

  /* the estates along Mikhailova Street (z = 100): log houses behind fences, both sides */
  ...[-82, -62, -42, -16, 6, 56, 78, 102, 126, 146].map((x, i) => house(x, 84, 6 + (i % 3), 6, 3.6 + (i % 2) * 1.6, 1 + (i % 2))),
  ...[-90, -66, -42, -16, 10, 34, 60, 86, 110, 136].map((x, i) => house(x, 116, 6 + ((i + 1) % 3), 6, 3.6 + ((i + 1) % 2) * 1.6, 1 + ((i + 1) % 2))),
  fence(-100, 93, -80, 93, 2.2), fence(-71, 93, 22, 93, 2.2), fence(38, 93, 160, 93, 2.2), fence(-100, 107, -82, 107, 2.2), fence(-73, 107, 160, 107, 2.2),
  /* more estates round the Torg and behind the cathedral */
  house(72, -34, 7, 6, 5, 2), house(76, 12, 6, 6, 3.8), house(104, -40, 7, 7, 5, 2), house(112, 22, 6, 6, 3.8), house(134, -8, 7, 6, 4.2),
  house(-72, -112, 7, 6, 4.5, 2), house(-44, -116, 6, 6, 3.8), house(-14, -122, 7, 6, 5, 2), house(18, -126, 6, 6, 3.8),

  /* the house on Mikhailova Street where the letters lie: walls of logs, a door to the street, a window, a stove, table, bench, chest */
  { kind: 'box', at: [30, 0, 85.15], size: [6, 3, 0.3], material: 'log' },
  { kind: 'box', at: [27.15, 0, 88], size: [0.3, 3, 6], material: 'log' },
  { kind: 'box', at: [32.85, 0, 88], size: [0.3, 3, 6], material: 'log' },
  { kind: 'box', at: [28.25, 0, 90.85], size: [2.5, 3, 0.3], material: 'log' },
  { kind: 'box', at: [31.75, 0, 90.85], size: [2.5, 3, 0.3], material: 'log' },
  { kind: 'box', at: [30, 2.0, 90.85], size: [1.0, 1.0, 0.3], material: 'log' },
  { kind: 'box', at: [30, 0, 88], size: [5.4, 0.05, 5.4], material: 'board' },
  { kind: 'gable', at: [30, 3, 88], size: [6.8, 2.2, 6.8], material: 'shingle' },
  { kind: 'box', at: [32.87, 1.3, 87.4], size: [0.32, 0.42, 0.62], material: 'glass', glow: 0.55 },
  { kind: 'box', at: [29.3, 0, 86.4], size: [1.6, 0.78, 0.8], material: 'oak' },
  { kind: 'box', at: [29.3, 0, 85.65], size: [1.8, 0.45, 0.36], material: 'board' },
  { kind: 'box', at: [32, 0, 89.6], size: [0.9, 0.6, 0.6], material: 'oak' },
  { kind: 'box', at: [28.0, 0, 89.8], size: [1.2, 1.25, 1.2], material: 'mudbrick' },
];
blocks.push(blockAt(CATH.x + 2, CATH.z, 28, 16), blockAt(96, -100, 14, 9), [-43.8, -36.2, -32.8, -26], [-47.4, -46.6, -31.4, -25.6], [4.6, 7.4, 59.3, 60.7], [26.8, 33.2, 84.8, 91.2]);

/* B-41: what each seller and buyer of the lane is doing (ours) */
const SELLER_WHO = ['Купец за прилавком торгуется с покупательницей.', 'Торговка перебирает яблоки в корзине.', 'Купец стоит у своей лавки и ждёт покупателя.', 'Торговец выкладывает на прилавок кочаны капусты.', 'Торговец пересыпает лук из мешка в корзину.', 'Торговка зазывает прохожих к своему ряду.', 'Купец взвешивает товар на весах.', 'Торговец стоит в конце ряда, сложив руки.'];
const BUYER_WHO = ['Покупательница приценивается к яблокам.', 'Немецкий купец приценивается в ряду.', 'Покупатель спорит о цене.', 'Покупательница уходит с полной корзиной.'];

export const novgorod: RoomScene = {
  schemaVersion: '2.18',
  id: 'novgorod-1270',
  place: 'Великий Новгород',
  title: 'Торг и Ярославово дворище',
  year: 1270,
  date: '1270-07-06',
  hour: 11,
  lat: 58.51841,
  lng: 31.284312,
  calendar: 'julian',
  dateLine: '29 июня (6 июля) 1270 года, Петров день',
  lede: yes('1270 год, Новгород. Торг на правом берегу Волхова и Ярославово дворище, где собирается вече, — одно пространство. У реки — дворы немецких и готландских купцов.',
    at('lukin2024', 'аннотация главы, с. 49—64', 'S'), at('ngb7', 'с. 8')),
  spaces: [
    { id: 'torg', name: 'Торг и Ярославово дворище', kind: 'street', bounds: [-104, 150, -150, 140], ceiling: 90,
      blocks: [...blocks],
      eye: [-92, 1.7, 34], aim: [CATH.x, 13, CATH.z], fov: 56,
      doors: [{ to: 'pier', at: [-102, 38], label: 'На пристань' }, { to: 'izba', at: [30, 92.2], label: 'В дом на Михайловой улице' }] },
    { id: 'pier', name: 'Пристань на Волхове', kind: 'yard', bounds: [-131, -98, 22.5, 47.5], ceiling: 60,
      blocks: [[-112.9, -111.1, 29.2, 30.8]],
      eye: [-130, 1.7, 46.5], aim: [-210, 3, BRIDGE_Z], fov: 52,
      doors: [{ to: 'torg', at: [-100, 38], label: 'На Торг' }] },
    { id: 'izba', name: 'Дом на Михайловой улице', kind: 'interior', bounds: [27.6, 32.4, 85.6, 90.4], ceiling: 2.7,
      blocks: [[28.4, 30.2, 85.9, 86.9], [31.5, 32.5, 89.25, 89.95], [27.35, 28.65, 89.15, 90.45]],
      eye: [31.9, 1.7, 90.1], aim: [28.8, 0.8, 86.4], fov: 64,
      doors: [{ to: 'torg', at: [30, 90.2], label: 'На улицу' }] },
  ],
  fabric: {
    parts: fabric,
    measure: yes('Михайлова улица у Ярославова дворища — 27 ярусов мостовых в слое до 8,3 м; 15-й ярус настелен в 1266 году. На Холопьей улице — 25 ярусов на глубине от 1,3 до 6,2 м.',
      at('ngb7', 'с. 7—8'), at('ngb1', 'с. 5, 64')),
    reconstructed: [
      'План Торга, места собора, церквей, веча, Петрова и Готского дворов и моста — приблизительные, по общему описанию (Лукин, 2024; НГБ VII, с. 8): обмерного плана при проверке не прочитали.',
      'Никольский собор: размеры (23 × 16 м, высота стен 15 м до закомар), одна глава, побелка; кровля прямо по закомарам, узкие окна-щели, лопатки и уступчатый портал взяты по общему типу каменных храмов домонгольского времени — допущение. Роспись XII века на известковой штукатурке — по Е. Я. Зубавичус (2026) и Е. Ю. Терещенко и др. (2025).',
      'Церкви Иоанна на Опоках и Параскевы Пятницы названы на Торгу у П. В. Лукина (2024); их облик, размеры и места — допущение.',
      'Ширина Волхова у Торга (200 м) и Великий мост на клетях-ряжах с перилами — допущение; мост у Торга существует с 970-х годов (А. Е. Мусин, 2020).',
      'Детинец показан валом со стеной из брёвен и башнями; Софийский собор с пятью главами — по общему облику, при проверке по изданию не сверен.',
      'Дома усадеб — срубы под тёсом, заборы-частоколы, печь в доме — допущение по общему типу новгородской усадьбы; срубы и мостовые как таковые известны по раскопкам (НГБ I, с. 63—64).',
      'Петров двор поставлен к северо-востоку от Торга, Готский — к югу от Ярославова дворища на берегу (НГБ VII, с. 8); церкви дворов — каменные объёмы без деталей, допущение.',
      'День и час (Петров день, 29 июня (6 июля) 1270 года, 11:00) выбраны для света летней навигации.',
    ],
  },
  items: [
    {
      id: 'bark-377', name: 'Грамота № 377', shape: 'nov-bark-377', space: 'izba', at: [29.0, 0.78, 86.45], turn: 8,
      lenses: ['art', 'society'], feel: 'paper',
      caption: yes('«Пойди за меня — я тебя хочу, а ты меня; а на то свидетель Игнат Моисеев». Брачное предложение, последняя треть XIII века.',
        at('dnd2', 'В 23, с. 494—495'), at('gramoty', 'грамота № 377')),
      detail: yes('По изданию 2004 года: «ѿ микити ка ан[и] поиди за мьне ѧзъ тьбе хоцю а тꙑ мене…» — «От Микиты к Анне…» (перевод А. А. Зализняка). В базе сайта теперь читается «к Малании».',
        at('dnd2', 'В 23, с. 494—495'), at('gramoty', 'грамота № 377: чтение, перевод, место хранения')),
      action: { verb: 'Развернуть бересту', done: 'Береста развёрнута', states: 2 },
    },
    {
      id: 'bark-351', name: 'Грамота № 351', shape: 'nov-bark-351', space: 'izba', at: [29.65, 0.78, 86.3], turn: -6,
      lenses: ['society', 'history'], feel: 'paper',
      caption: yes('«…и товар весь цел, не беспокойся, Степан». Купцу пишут, что его люди дошли и товар цел. Конец 1260-х — 1270-е годы.',
        at('dnd2', 'В 20, с. 492'), at('gramoty', 'грамота № 351')),
      detail: yes('«…ꙋши[л]а и бьлꙑна сто(ро)вь добрь. и товарь вохь. кьль бес пецали бꙋди степан[ь]…» — «Душила (?) и Белына живы-здоровы, и товар весь цел…». По А. А. Зализняку — письмо купцу: люди, с которыми он послал товар, дошли благополучно.',
        at('dnd2', 'В 20, с. 492')),
      action: { verb: 'Развернуть бересту', done: 'Береста развёрнута', states: 2 },
    },
    {
      id: 'bark-349', name: 'Грамота № 349', shape: 'nov-bark-349', space: 'izba', at: [32.0, 0.6, 89.6], turn: 15,
      lenses: ['society', 'history'], feel: 'paper',
      caption: yes('Счёт: «за соль 5 кун и гривна, за рыбу семница», ниже — «9 гривен без пяти кун». Конец 1260-х — 1270-е годы.',
        at('dnd2', 'В 19, с. 491'), at('gramoty', 'грамота № 349')),
      detail: yes('«…“Парома” 18 кун в стену (т. е. в казну [?]). За соль 5 кун и гривна. За рыбу семница. За рыбьи внутренности 5 кун». По А. А. Зализняку, грамота связана с добычей и переработкой рыбы; «паром» — вероятно, плата за переправу.',
        at('dnd2', 'В 19, с. 491')),
      action: { verb: 'Развернуть бересту', done: 'Береста развёрнута', states: 2 },
    },
    {
      id: 'pisalo', name: 'Писало', shape: 'nov-pisalo', space: 'izba', at: [29.95, 0.78, 86.6], turn: 20,
      lenses: ['science', 'society'], feel: 'wood',
      caption: yes('Писало: костяной стержень, острый книзу, с ушком, чтобы носить на поясе. Им не пишут, а выдавливают буквы на бересте.',
        at('ngb1', 'с. 8'), at('dnd2', 'с. 17')),
      detail: yes('А. В. Арциховский понял по самим буквам, что их наносили костью: железо слишком остро, дерево — недостаточно. Такое писало нашли в 1951 году на Неревском раскопе, в слое XIV века. Наше — писало того же вида.',
        at('ngb1', 'с. 8')),
      action: { verb: 'Взять писало', done: 'Писало в руке', states: 2 },
    },
    {
      id: 'seal', name: 'Вислая печать', shape: 'nov-seal', space: 'izba', at: [28.7, 0.78, 86.65], turn: -12,
      lenses: ['history'], feel: 'metal',
      caption: yes('Свинцовая вислая печать: её подвешивали к грамоте на шнуре. Две одинаковые «Калистовы печати тиуна новгородского» — начала XIII века.',
        at('ngb2', 'с. 9')),
      detail: ours('Крест и строки надписи на нашей печати — общий тип: изображения печати тиуна Калиста в прочитанном издании не описаны.',
        'НГБ II, с. 9 (находки печатей по ярусам Неревского раскопа 1952 года); рисунок поля — допущение.', at('ngb2', 'с. 9')),
      action: { verb: 'Перевернуть печать', done: 'Печать перевёрнута', states: 2 },
    },
    {
      id: 'grivna', name: 'Серебряная гривна', shape: 'nov-grivna', space: 'torg', at: [6.7, 0.9, 59.8], turn: 10,
      lenses: ['history', 'society'], feel: 'metal',
      caption: yes('Слиток серебра — гривна. На Торгу считают на гривны и куны; на соль, рыбу, переправу пишут счёт на бересте.',
        at('shtalenkov2019', 'аннотация, с. 151—163', 'S'), at('dnd2', 'В 19, с. 491')),
      detail: ours('Длинный слиток с бугристым верхом и надсечкой для пробы — общий тип; его размер (17 см) — допущение. Обмерной записи музея при проверке не получили.',
        'Классификация серебряных платёжных слитков-гривен IX—XV вв. (И. Штальенков, 2019, аннотация); музейные каталоги недоступны.', at('shtalenkov2019', 'аннотация', 'S')),
      action: { verb: 'Перевернуть слиток', done: 'Слиток перевёрнут', states: 2 },
    },
    {
      id: 'scales', name: 'Весы Торга', shape: 'nov-scales', space: 'torg', at: [5.6, 0.9, 60.1], turn: 90,
      lenses: ['society', 'science'], feel: 'metal',
      caption: yes('Эталонные весы — «мерила» — хранятся у церкви Иоанна на Опоках: по ним проверяют вес товара, проданного на Торгу.',
        at('lukin2024', 'аннотация главы, с. 49—64', 'S')),
      detail: ours('Облик весов — коромысло на стойке и две чаши — наш. Церковь Иоанна на Опоках, по П. В. Лукину, — храм купеческого объединения.',
        'П. В. Лукин, 2024 (аннотация): мерила у церкви Иоанна Предтечи на Опоках; форма весов — допущение.', at('lukin2024', 'аннотация', 'S')),
      action: { verb: 'Положить гирю', done: 'Товар взвешен', states: 2 },
    },
    {
      id: 'route', name: 'Путь «из варяг в греки»', shape: 'nov-route', space: 'pier', at: [-112, 0.8, 30], turn: 90,
      lenses: ['art', 'science', 'history'], feel: 'wood',
      caption: yes('Летописец описывает путь из варяг в греки: из Варяжского моря по Неве и Волхову в Ильмень, по Ловати, волоком — в Днепр. Карту рисуем мы.',
        at('bldr-pvl', 'ПВЛ, вводная часть, перед примеч. 26—28 (подлинник и перевод)')),
      detail: yes('По «Повести временных лет», по Ловати входят в великое озеро Ильмень; из него вытекает Волхов и впадает в великое озеро Нево, а устье того озера выходит в Варяжское море.',
        at('bldr-pvl', 'ПВЛ, вводная часть, перед примеч. 26')),
      action: { verb: 'Провести путь', done: 'Путь проведён', states: 2 },
    },
    {
      id: 'log', name: 'Бревно мостовой', shape: 'nov-log', space: 'torg', at: [44.6, 0, 98.6], turn: 70,
      lenses: ['science', 'history'], feel: 'wood',
      caption: yes('Бревно мостовой Михайловой улицы. Её 15-й ярус настелен в 1266 году, 14-й — в 1282-м: год скажут кольца дерева.',
        at('ngb7', 'с. 7—8')),
      detail: yes('По схеме Б. А. Колчина 28 ярусов мостовых Неревского конца датированы по кольцам от 953 до 1462 года: 13-й ярус — 1268 год, 12-й — 1281-й.',
        at('ngb7', 'с. 5')),
      action: { verb: 'Посчитать кольца', done: 'Кольца отсчитаны', states: 2 },
    },
  ],
  quest: {
    title: 'Письмо на бересте',
    steps: [
      { prompt: 'Войдите в дом на Михайловой улице и возьмите в руки писало.', need: { looked: 'pisalo' },
        reveal: yes('Буквы на бересте выдавливали писалом. Из 1043 грамот, найденных к концу 2003 года, чернилами написаны только две — № 13 и № 496.',
          at('dnd2', 'с. 15, 17')) },
      { prompt: 'Разверните грамоту № 377.', need: { item: 'bark-377', state: 1 },
        reveal: yes('Микита обращается прямо к девушке, а не к её родителям — это поражает исследователей. «Хотеть» здесь значит «быть согласным на брак».',
          at('dnd2', 'В 23, с. 495')) },
      { prompt: 'Включите линзу «Наука и окружающий мир».', need: { lens: 'science' },
        reveal: yes('Грамоту датируют по мостовым: год рубки брёвен даёт дендрохронология. Грамота между двумя настилами датируется с точностью до 10—15 лет.',
          at('dnd2', 'с. 18'), at('ngb7', 'с. 5')) },
    ],
    finale: yes('Настил Михайловой улицы под вашими ногами положен в 1266 году. Новый ляжет поверх в 1282-м, а раскопки 1970 года вскроют оба — и ещё 25 ярусов.',
      at('ngb7', 'с. 7—8')),
  },
  eggs: [
    { id: 'semnitsa', item: 'grivna', title: 'Что такое семница',
      reveal: yes('В грамоте № 349 рыбу оплачивают «семницей». По А. А. Зализняку, это денежная единица — возможно, седьмая часть гривны.',
        at('dnd2', 'В 19, с. 491')) },
    { id: 'neva', item: 'route', title: 'Нева — проток',
      reveal: yes('Летописец считал Неву протоком, по которому озеро Нево (Ладожское) уходит в Варяжское (Балтийское) море.',
        at('bldr-pvl', 'ПВЛ, примеч. 26 О. В. Творогова')) },
    { id: 'twins', item: 'seal', title: 'Две одинаковые печати',
      reveal: yes('«Калистову печать тиуна» нашли в 13-м ярусе Неревского раскопа, а точно такую же — в 14-м, этажом ниже.',
        at('ngb2', 'с. 9')) },
  ],
  horizon: {
    then: yes('1270 год. Город снова растёт после спада первой половины XIII века; годом раньше заключён договор, дошедший в немецком тексте.',
      at('petrov2020', 'аннотация, с. 134—151', 'S'), at('ngb7', 'с. 59—60')),
    today: {
      ...yes('Торг и Ярославово дворище — на правом берегу Волхова. В Никольском соборе на стенах сохранились фрагменты росписи XII века. Грамоты № 349 и № 351 хранит Новгородский музей-заповедник, № 377 — Исторический музей в Москве.',
        at('lukin2024', 'аннотация', 'S'), at('zubavichus2026', 'аннотация, с. 362—381', 'S'),
        at('gramoty', 'грамоты № 349, 351, 377: место хранения')),
      asof: '2026-12-16',
    },
  },
  sametime: [
    { id: 'dokonchanie', date: '1264', place: 'Новгород',
      line: yes('Старейшее дошедшее новгородское докончание открывается словами: «Благословение от владыки, поклон от посадника Михаила и от тысяцкого Кондрата…»',
        at('ngb7', 'с. 59 (по изд.: Грамоты Великого Новгорода и Пскова. 1949. С. 9, № 1)', 'S')) },
    { id: 'treaty', date: '1269', place: 'Новгород',
      line: yes('Договор Новгорода 1269 года дошёл в немецком тексте: после посадника и тысяцкого в нём названы oldermannen — старосты.',
        at('ngb7', 'с. 59—60', 'S')) },
    { id: 'tunis', date: '1270', place: 'Тунис',
      line: yes('Летом 1270 года Людовик IX Святой ведёт крестовый поход на Тунис и умирает от болезни при осаде города.',
        at('jordan2019', 'аннотация главы, с. 141—148', 'S'), at('garnier2023', 'аннотация', 'S')) },
    { id: 'riga', date: '1255', place: 'Рига',
      line: yes('С 1255 года Рига — центр архиепископства; крупные города Ливонии и Пруссии входят в Ганзу.',
        at('ozola2024', 'аннотация, с. 356—380', 'S')) },
  ],
  sound: [
    { id: 'crowd', space: 'torg', gain: 0.55, note: ours('Гул Торга: торг, споры, зазывалы.', 'Торг — место торговли и споров (П. В. Лукин, 2024); голоса синтезированы.', at('lukin2024', 'аннотация', 'S')) },
    { id: 'water', space: 'pier', gain: 0.55, note: ours('Волхов у пристани, плеск вёсел.', 'Волхов — главный водный путь города (Е. Тянина, 2022); звук синтезирован.', at('tianina2022', 'аннотация', 'S')) },
    { id: 'bells', space: '*', gain: 0.18, note: ours('Редкий звон с Ярославова дворища.', 'Колокол веча в прочитанных источниках не описан; звон синтезирован.') },
    { id: 'steps', space: 'torg', gain: 0.35, note: ours('Шаги по деревянному настилу.', 'Деревянные мостовые — по раскопкам (НГБ VII, с. 7—8); звук синтезирован.', at('ngb7', 'с. 7—8')) },
    { id: 'wind', space: '*', gain: 0.22, note: ours('Летний ветер с реки.', 'Записи погоды на этот день нет; звук синтезирован.') },
  ],
  people: [
    { id: 'merchant-talk', space: 'torg', dress: 'novgorod-merchant', pose: 'talk', at: [-50, 25], turn: -90, palette: [0x6b2e24, 0xd9c9a4, 0x8a6a2e], height: 1.72,
      note: ours('Новгородский купец торгуется с немцем.', 'Торг как место встречи новгородцев и иноземцев — П. В. Лукин (2022, 2024); одежда — общий тип, иконографией при проверке не сверена.', at('lukin2022', 'аннотация', 'S')) },
    { id: 'hanse-talk', space: 'torg', dress: 'hanse-merchant', pose: 'talk', at: [-47.2, 25], turn: 90, palette: [0x2f3b52, 0xcfc4ab, 0x6d4a2a], height: 1.74,
      note: ours('Немецкий купец с Петрова двора.', 'Немецкие купцы держали в Новгороде Петров двор (П. В. Лукин, 2024); одежда — общий тип, не сверена.', at('lukin2024', 'аннотация', 'S')) },
    { id: 'merchant-scales', space: 'torg', dress: 'novgorod-merchant', pose: 'stand', at: [4.3, 60.2], turn: -90, palette: [0x3e4a2c, 0xd4c39c, 0x7a3b22],
      note: ours('Купец у весов Иоанна на Опоках.', 'Мерила у церкви Иоанна на Опоках (П. В. Лукин, 2024); фигура и одежда — допущение.', at('lukin2024', 'аннотация', 'S')) },
    { id: 'merchant-walk', space: 'torg', dress: 'novgorod-merchant', pose: 'walk', at: [-100, -62], path: [[-100, -62], [-40, -50], [-12, 20], [-14, 80]], palette: [0x5a2a3c, 0xdccfae, 0x9a7a3a],
      note: ours('Купец идёт с моста на Торг.', 'Мост и Торг — одно пространство города (А. Е. Мусин, 2020; П. В. Лукин, 2024); маршрут и одежда — допущение.', at('musin2020', 'аннотация', 'S')) },
    { id: 'hanse-walk', space: 'torg', dress: 'hanse-merchant', pose: 'walk', at: [-80, 126], path: [[-80, 126], [-70, 60], [-60, 4]], palette: [0x4a3f2a, 0xd6cdb4, 0x2c3a4a],
      note: ours('Купец из Готского двора идёт на Торг.', 'Готский двор на берегу Волхова к югу от Ярославова дворища (НГБ VII, с. 8); одежда — допущение.', at('ngb7', 'с. 8')) },
    { id: 'carrier-pier', space: 'pier', dress: 'rus-man', pose: 'carry', at: [-124, 40], path: [[-124, 40], [-101, 41]], palette: [0x8a7a5a, 0xcfc2a0, 0x5a4630],
      note: ours('Носильщик с мешком с пристани.', 'Пристань и разгрузка — допущение; Волхов как торговый путь — Е. Тянина (2022).', at('tianina2022', 'аннотация', 'S')) },
    { id: 'carrier-torg', space: 'torg', dress: 'rus-man', pose: 'carry', at: [-100, 28], path: [[-100, 28], [-62, 28], [-30, 28]], palette: [0x7a6a4c, 0xd2c6a6, 0x4a3a28],
      note: ours('Носильщик несёт товар к рядам.', 'Торговые ряды на Торгу (П. В. Лукин, 2024); фигура — допущение.', at('lukin2024', 'аннотация', 'S')) },
    { id: 'woman-walk', space: 'torg', dress: 'rus-woman', pose: 'walk', at: [-60, 101], path: [[-60, 101], [20, 100.5], [92, 101]], palette: [0x9a3a2a, 0xe6dcc4, 0x3a5a7a], height: 1.62,
      note: ours('Горожанка идёт по Михайловой улице.', 'Улица и её настил — НГБ VII, с. 7—8; одежда — общий тип, не сверена.', at('ngb7', 'с. 7—8')) },
    { id: 'woman-stall', space: 'torg', dress: 'rus-woman', pose: 'stand', at: [-30, 12], turn: 0, palette: [0x5a6a3a, 0xe3d8bf, 0x8a2a2a], height: 1.6,
      note: ours('Покупательница у ряда.', 'Торговые ряды — П. В. Лукин (2024); фигура — допущение.', at('lukin2024', 'аннотация', 'S')) },
    /* B-25: the sellers behind their counters in the lane's two rows, the buyers before them, a water-carrier and a woman with
       firewood walking down the lane */
    ...([[1, 8, 'novgorod-merchant', 'talk'], [1, 12.6, 'rus-woman', 'work'], [1, 17.2, 'novgorod-merchant', 'stand'], [1, 26.4, 'rus-man', 'work'],
      [-1, 10.3, 'rus-man', 'work'], [-1, 14.9, 'rus-woman', 'talk'], [-1, 21.8, 'novgorod-merchant', 'work'], [-1, 28.7, 'rus-man', 'stand']] as const)
      .map(([side, s, dress, pose], i) => ({ id: `seller-${i + 1}`, space: 'torg', dress, pose, at: lane(s, side * 6.85), turn: side > 0 ? ROW_TURN : ROW_TURN + 180,
        height: dress === 'rus-woman' ? 1.6 : 1.68 + (i % 3) * 0.04,
        palette: ([[0x6a3a2a, 0xd8ccae, 0x8a6a2e], [0x7a5a3a, 0xe0d6bc, 0x9a2e22], [0x3e4a3a, 0xd2c4a0, 0x7a3a22], [0x5a4a36, 0xcfc2a0, 0x4a3a28]] as const)[i % 4] as [number, number, number],
        note: ours(SELLER_WHO[i]!, 'Торговые ряды на Торгу — П. В. Лукин (2024); кто чем торговал у этих лавок и одежда — допущение, иконографией не сверено.', at('lukin2024', 'аннотация', 'S')) })),
    ...([[1, 8, 'rus-woman', 'talk'], [1, 17.2, 'hanse-merchant', 'talk'], [-1, 14.9, 'rus-man', 'talk'], [-1, 21.8, 'rus-woman', 'carry']] as const)
      .map(([side, s, dress, pose], i) => ({ id: `buyer-${i + 1}`, space: 'torg', dress, pose, at: lane(s, side * 4.75), turn: side > 0 ? ROW_TURN + 180 : ROW_TURN,
        height: dress === 'rus-woman' ? 1.58 + i * 0.01 : 1.72, ...(pose === 'carry' ? { holds: 'basket' as const } : {}),
        palette: ([[0x8a3a2a, 0xe6dcc4, 0x3a5a7a], [0x2f3b52, 0xcfc4ab, 0x6d4a2a], [0x6a5a40, 0xcbbf9e, 0x4a3a2a], [0x4a6a5a, 0xe3d8bf, 0x8a2a2a]] as const)[i] as [number, number, number],
        note: ours(dress === 'hanse-merchant' ? 'Немецкий купец приценивается в ряду.' : BUYER_WHO[i]!, 'Торг как место встречи новгородцев и иноземцев — П. В. Лукин (2022, 2024); фигура и одежда — допущение.', at('lukin2022', 'аннотация', 'S')) })),
    { id: 'water-carrier', space: 'torg', dress: 'rus-man', pose: 'walk', holds: 'buckets', at: lane(30, 1.2), path: [lane(6, 1.2)], palette: [0x7a6a50, 0xd0c4a2, 0x3a2e20], height: 1.7,
      note: ours('Водонос с вёдрами на коромысле идёт рядом.', 'Город стоит на Волхове (Е. Тянина, 2022); водонос и его путь — допущение.', at('tianina2022', 'аннотация', 'S')) },
    { id: 'firewood', space: 'torg', dress: 'rus-woman', pose: 'carry', holds: 'firewood', at: lane(9, -1.6), path: [lane(33, -1.6)], palette: [0x5a4a6a, 0xe2d8c0, 0x8a3a2a], height: 1.6,
      note: ours('Горожанка несёт дрова с Торга.', 'Торговые ряды — П. В. Лукин (2024); фигура — допущение.', at('lukin2024', 'аннотация', 'S')) },
    { id: 'paver', space: 'torg', dress: 'rus-man', pose: 'work', at: [46.8, 99.2], turn: 90, palette: [0x6a5a40, 0xcbbf9e, 0x4a3a2a],
      note: ours('Работник чинит настил улицы.', 'Улицу перемащивали каждые 10—30 лет (НГБ VII, с. 7—8); работа в этот день — допущение.', at('ngb7', 'с. 7—8')) },
    { id: 'rower-1', space: 'pier', dress: 'rus-man', pose: 'row', at: [-127, 20.6], turn: -90, depth: 0.9, palette: [0x7a6a50, 0xd0c4a2, 0x3a2e20],
      note: ours('Гребец в лодке у пристани.', 'Лодки на Волхове — допущение по значению реки как пути (Е. Тянина, 2022).', at('tianina2022', 'аннотация', 'S')) },
    { id: 'rower-2', space: 'pier', dress: 'rus-man', pose: 'row', at: [-125, 49.4], turn: 90, depth: 0.9, palette: [0x5c5040, 0xc8bc9c, 0x6a3020],
      note: ours('Гребец подводит лодку к причалу.', 'Как у первого гребца: допущение по Е. Тяниной (2022).', at('tianina2022', 'аннотация', 'S')) },
    { id: 'scribe', space: 'izba', dress: 'rus-man', pose: 'write', at: [29.3, 85.85], turn: 180, palette: [0x4a5a6a, 0xd8ccae, 0x6a4a2a],
      note: ours('Хозяин дома выдавливает письмо на бересте.', 'Частные письма на бересте писали сами горожане (А. А. Зализняк, ДНД², В 23); дом и человек — допущение.', at('dnd2', 'В 20, В 23')) },
    { id: 'priest', space: 'torg', dress: 'byzantine-clergy', pose: 'pray', at: [24.5, -10], turn: -90, palette: [0x2a2a30, 0xd8d0c0, 0xb89a4a],
      note: ours('Священник у западных дверей Никольского собора.', 'Собор и его роспись XII века — Е. Я. Зубавичус (2026); облачение — общий тип, не сверен.', at('zubavichus2026', 'аннотация', 'S')) },
  ],
  view: 'river',
  water: [
    { id: 'volkhov', kind: 'river', bounds: [FAR, BANK, -900, 900], level: -1, flow: [0, 0.3], shores: ['e', 'w'], tint: 0x4d5f5a,
      note: ours('Волхов течёт из Ильменя на север, в озеро Нево; ширина у Торга (200 м) и скорость течения — наши.', 'Направление — ПВЛ («из негоже озера потечеть Волховъ и втечеть въ озеро великое Нево»); ширина и скорость — допущение.',
        at('bldr-pvl', 'ПВЛ, вводная часть, перед примеч. 26')) },
  ],
  groves: [
    { tree: 'birch', at: [[60, 76], [92, 74], [-30, 124], [120, 126], [140, 76], [-88, 76]], height: 15,
      note: ours('Берёзы во дворах усадеб.', 'Береста — главный писчий материал города (ДНД², с. 16—17); деревья во дворах — допущение.', at('dnd2', 'с. 16—17')) },
    { tree: 'willow', at: [[-106, 70], [-107, 96], [-106, 118], [-302, 40], [-300, -160], [-303, 160]], height: 9,
      note: ours('Ивы по берегам Волхова.', 'Растительность берега — допущение.') },
    { tree: 'reed', area: { bounds: [-110, -104, 60, 130], count: 60, seed: 7 },
      note: ours('Тростник у кромки воды.', 'Растительность берега — допущение.') },
    { tree: 'shrub', at: [[-90, 92], [70, 108], [130, 92], [-20, 108]], height: 1.6,
      note: ours('Кусты у заборов.', 'Допущение.') },
  ],
  clutter: [
    { kind: 'stall', at: OUTER,
      stall: { goods: ['fish', 'crocks', 'greens', 'furs', 'bread', 'fish', 'cloth', 'greens', 'crocks', 'furs', 'bread'], roof: 'planks' },
      note: ours('Торговые ряды.', 'На Торгу — торговая инфраструктура, лавки (П. В. Лукин, 2024). Хлеб, мясо и рыбу «по търгу» летопись называет под 1228 годом (Е. М. Райчинец, 2026, с. 107), соль и рыбу — счёт на бересте № 349. Остальной товар, число и вид лавок — допущение.', at('lukin2024', 'аннотация', 'S'), at('raychinets2026', 'с. 107'), at('dnd2', 'В 19, с. 491')) },
    { kind: 'stall', at: [1, -1].flatMap((side) => STALL_S.map((s): [number, number, number] => [...lane(s, side * 6), side > 0 ? ROW_TURN : ROW_TURN + 180])),
      stall: { goods: ['bread', 'fish', 'greens', 'furs', 'crocks', 'cloth', 'fish'], roof: 'planks' },
      note: ours('Сомкнутый ряд лавок у входа на Торг.', 'Торговые ряды на Торгу — П. В. Лукин (2024); хлеб и рыба на торгу — летопись под 1228 годом (Е. М. Райчинец, 2026, с. 107). Число рядов, их вид, место и остальной товар — допущение.', at('lukin2024', 'аннотация', 'S'), at('raychinets2026', 'с. 107')) },
    { kind: 'stander', at: CROWD,
      note: ours('Горожане и приезжие на Торгу в Петров день.', 'На Торгу сходились новгородцы и иноземцы (П. В. Лукин, 2022, 2024). Сколько людей было на нём в праздник, кто где стоял и как был одет, источники не говорят: число, места и одежда — допущение по фигурам сцены.', at('lukin2022', 'аннотация', 'S'), at('lukin2024', 'аннотация', 'S')) },
    { kind: 'cart', at: CARTS,
      note: ours('Телеги с товаром.', 'Товар на Торг везли и рекой, и по улицам; телеги, их вид и места — допущение.') },
    { kind: 'horse', at: CARTS.map(inShafts),
      note: ours('Лошади в оглоблях.', 'Масти, упряжь и места — допущение.') },
    { kind: 'boat', at: [[-127, 20.6, 90, -0.95], [-125, 49.4, 90, -0.95], [-150, 8, 10, -0.95], [-140, 74, 170, -0.95], [-176, -40, 0, -0.95]],
      note: ours('Речные лодки у пристани.', 'Волхов — путь из Ильменя к Ладоге (ПВЛ; Е. Тянина, 2022); тип лодок — допущение. Морских коггов у пристани нет (см. «Чего нет»).', at('tianina2022', 'аннотация', 'S')) },
    { kind: 'jetty', at: [[-110, 74, 90], [-110, 112, 90]],
      note: ours('Мостки для лодок.', 'Допущение.') },
    { kind: 'barrel', at: [[-68, 11.2], [-32, 9.2], [-31.2, 9.6], [-56, 42.8], [-20, 44.8], [-19.3, 45.3], [0, 44.6], [-104, 28], [-103, 31], [-106, 44], [-16, 36], [-79.6, 10.4], [92, -92], [-72, 134]],
      note: ours('Бочки с солью и рыбой.', 'Соль и рыба в счёте на бересте № 349 (ДНД², В 19); бочки — допущение.', at('dnd2', 'В 19, с. 491')) },
    { kind: 'sack', at: [[-46.2, 15.2], [-45.4, 15.6], [-45.9, 16.3], [-73.4, 35], [-72.6, 34.8], [-12.2, 34.6], [-11.8, 35.4], [-91.8, 18], [-108, 34], [-107, 35.5], [-101, 42], [-64, 40], [-52, 12]],
      note: ours('Мешки с товаром.', 'Допущение.') },
    { kind: 'crate', at: [[-115, 38], [-116, 36.5], [-28, 42], [100, -96]],
      note: ours('Короба с товаром.', 'Допущение.') },
    { kind: 'woodpile', at: [[-6, 78], [72, 78], [118, 122], [-80, 122]],
      note: ours('Поленницы у домов.', 'Допущение.') },
    { kind: 'fence', at: [[-46, -36, 0], [-34, -36, 0]],
      note: ours('Ограда у помоста веча.', 'Допущение.') },
    { kind: 'bell', at: [[-47, -28.5, 0, 3.4]],
      note: ours('Колокол на раме у помоста.', 'Вече на Ярославовом дворище — П. В. Лукин (2024); вечевой колокол в прочитанных источниках не описан, его вид и место — допущение.', at('lukin2024', 'аннотация', 'S')) },
  ],
  roads: [
    { line: [[-104, 100], [160, 100]], width: 4.2, surface: 'timber', ruts: false,
      note: yes('Михайлова улица: с запада на восток у Ярославова дворища, деревянный настил.', at('ngb7', 'с. 7')) },
    { line: [[-104, -66], [-60, -58], [-24, -40], [-12, 0], [-12, 96]], width: 5, surface: 'timber',
      note: ours('Мостовая с Великого моста через Торг.', 'Мост у Торга с 970-х годов (А. Е. Мусин, 2020); направление улицы — допущение.', at('musin2020', 'аннотация', 'S')) },
    { line: [[-62, 46], [-76, 126]], width: 3, surface: 'timber',
      note: ours('Проулок к Готскому двору.', 'Готский двор к югу от Ярославова дворища (НГБ VII, с. 8); проулок — допущение.', at('ngb7', 'с. 8')) },
    { line: [[22, -30], [70, -108]], width: 3, surface: 'timber',
      note: ours('Проулок к Петрову двору.', 'Петров двор у Торга (П. В. Лукин, 2024); место и проулок — допущение.', at('lukin2024', 'аннотация', 'S')) },
  ],
  smoke: [[-62, 6.5, 84], [78, 6.2, 84], [-42, 5.8, 116], [104, 7, -40], [28.2, 4.2, 89.8]],
  sources: [
    { id: 'gramoty', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Институт славяноведения РАН; НИУ «Высшая школа экономики»',
      title: 'Древнерусские берестяные грамоты: корпус (тексты, переводы, датировки, место хранения)', year: 2023,
      url: 'https://gramoty.ru/birchbark/document/list/',
      note: 'Карточки грамот № 349, 351, 377: gramoty.ru/birchbark/document/show/novgorod/<номер>/. Прочитаны 16 декабря 2026 г.' },
    { id: 'raychinets2026', sourceType: 'academic_monograph', authorOrInstitution: 'Е. М. Райчинец',
      title: 'Поездки иноземцев в Новгород и социально-экономическое положение города в XII–XIII веках // Вестник ТвГУ. Серия «История». 2026. № 2 (78). С. 99–113', year: 2026,
      note: 'Прочитано 24.12.2026 в репозитории Тверского университета (eprints.tversu.ru, № 15646): с. 107 — летопись под 1228 годом о ценах на торгу («и хлЬбъ, и мяса, и рыбы»).' },
    { id: 'dnd2', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. А. Зализняк',
      title: 'Древненовгородский диалект. 2-е изд., перераб. с учётом материала находок 1995—2003 гг. М.: Языки славянской культуры, 2004. 872 с.', year: 2004,
      url: 'https://gramoty.ru/birchbark/library/book/53/',
      note: 'Факсимиле на gramoty.ru: глава 1 (с. 11—37) и статьи В 19, В 20, В 23 (с. 491—495).' },
    { id: 'ngb1', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. В. Арциховский, М. Н. Тихомиров',
      title: 'Новгородские грамоты на бересте (из раскопок 1951 г.). М.: Изд-во АН СССР, 1953', year: 1953,
      url: 'https://gramoty.ru/birchbark/library/book/92/' },
    { id: 'ngb2', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. В. Арциховский',
      title: 'Новгородские грамоты на бересте (из раскопок 1952 г.). М.: Изд-во АН СССР, 1954', year: 1954,
      url: 'https://gramoty.ru/birchbark/library/book/93/' },
    { id: 'ngb7', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. В. Арциховский, В. Л. Янин',
      title: 'Новгородские грамоты на бересте (из раскопок 1962—1976 гг.). М.: Наука, 1978', year: 1978,
      url: 'https://gramoty.ru/birchbark/library/book/98/' },
    { id: 'bldr-pvl', sourceType: 'literary_work', host: 'academic_edition', authorOrInstitution: 'Институт русской литературы (Пушкинский Дом) РАН',
      title: 'Повесть временных лет / подгот. текста, пер. и коммент. О. В. Творогова // Библиотека литературы Древней Руси. Т. 1: XI—XII века. СПб.: Наука, 1997', year: 1997,
      url: 'https://lib.pushkinskijdom.ru/Default.aspx?tabid=4869',
      note: 'Электронная публикация ИРЛИ РАН; текст по Ипатьевскому списку. Страницы печатного тома в веб-издании не обозначены: место дано по примечаниям 26—28.' },
    { id: 'lukin2024', sourceType: 'academic_monograph', authorOrInstitution: 'P. V. Lukin',
      title: 'The Marketplace (Torg) in Medieval Novgorod as a Space of Commerce and Action. London: Routledge, 2024. P. 49—64', year: 2024,
      note: 'DOI 10.4324/9781003194606-4; прочитана аннотация (OpenAlex).' },
    { id: 'lukin2022', sourceType: 'academic_monograph', authorOrInstitution: 'P. V. Lukin',
      title: 'German Merchants in Novgorod: Hospitality and Hostility, Twelfth—Fifteenth Centuries. Cham: Springer, 2022. P. 117—142', year: 2022,
      note: 'DOI 10.1007/978-3-030-98527-1_5; прочитана аннотация (OpenAlex).' },
    { id: 'musin2020', sourceType: 'academic_monograph', authorOrInstitution: 'А. Е. Мусин',
      title: 'Рюриково городище, Ярославово дворище и Великий Новгород // Археологические вести. 2020. Вып. 28. С. 45—75', year: 2020,
      note: 'DOI 10.31600/1817-6976-2020-28-45-75; прочитана аннотация (Crossref).' },
    { id: 'petrov2020', sourceType: 'academic_monograph', authorOrInstitution: 'М. И. Петров, О. Н. Тарабардина',
      title: 'Новгород в X—XIV вв.: эволюция городской территории // Археологические вести. 2020. Вып. 28. С. 134—151', year: 2020,
      note: 'DOI 10.31600/1817-6976-2020-28-134-151; прочитана аннотация (OpenAlex).' },
    { id: 'zubavichus2026', sourceType: 'academic_monograph', authorOrInstitution: 'Е. Я. Зубавичус',
      title: 'Пигменты и подготовительные слои стенописи XII в. новгородского Николо-Дворищенского собора // Краткие сообщения Института археологии. 2026. Вып. 282. С. 362—381', year: 2026,
      note: 'DOI 10.25681/iaras.0130-2620.282.362-381; прочитана аннотация (Crossref).' },
    { id: 'tereschenko2025', sourceType: 'academic_monograph', authorOrInstitution: 'E. Yu. Tereschenko et al.',
      title: 'Pigments and Binders in the Paint Layers of Wall Paintings of Pre-Mongolian Cathedrals of Veliky Novgorod // Nanobiotechnology Reports. 2025. Vol. 20, no. 5. P. 620—632', year: 2025,
      note: 'DOI 10.1134/s2635167625601263; прочитана аннотация (OpenAlex).' },
    { id: 'tianina2022', sourceType: 'academic_monograph', authorOrInstitution: 'E. Tianina',
      title: 'Inhabitants of the Holy River of Novgorod: the Volkhov in the Historic, Cultural and Mythological Tradition of Medieval Novgorod // Culture Crossroads. 2022. Vol. 5. P. 122—131', year: 2022,
      note: 'DOI 10.55877/cc.vol5.221; прочитана аннотация (Crossref).' },
    { id: 'shtalenkov2019', sourceType: 'academic_monograph', authorOrInstitution: 'I. Shtalenkov',
      title: 'Podstawowe typy srebrnych grzywien w Europie Wschodniej w IX—XV w. // Wiadomości Numizmatyczne. 2019. S. 151—163', year: 2019,
      note: 'DOI 10.24425/wn.2019.131219; прочитана аннотация (OpenAlex).' },
    { id: 'jordan2019', sourceType: 'academic_monograph', authorOrInstitution: 'W. C. Jordan',
      title: 'The Last Crusade // The Apple of His Eye: Converts from Islam in the Reign of Louis IX. Princeton: Princeton University Press, 2019. P. 141—148', year: 2019,
      note: 'DOI 10.23943/princeton/9780691190112.003.0005; прочитана аннотация (OpenAlex); название книги и страницы — по Crossref.' },
    { id: 'garnier2023', sourceType: 'academic_monograph', authorOrInstitution: 'S. Garnier',
      title: 'Did the Virtuosity of the Pen Compensate for the Shortfall of the Sword? Remembering the Eighth Crusade against Tunis (1270) // Religions. 2023. Vol. 14, no. 8. Art. 1011', year: 2023,
      note: 'DOI 10.3390/rel14081011; прочитана аннотация (OpenAlex).' },
    { id: 'ozola2024', sourceType: 'academic_monograph', authorOrInstitution: 'S. Ozola',
      title: 'The New Urban Concept of Hanseatic Cities of the Riga Archbishopric in the 13th—14th Centuries // Society. Integration. Education. 2024. Vol. 2. P. 356—380', year: 2024,
      note: 'DOI 10.17770/sie2024vol2.7893; прочитана аннотация (OpenAlex).' },
  ],
  weather: { cover: 0.35, wind: { k: 0.35 },
    note: ours('Летний день, лёгкие облака, ветер с реки.', 'Записи погоды на этот день нет: небо и ветер — наше допущение.') },
  gaps: [
    'Новгородская первая летопись при проверке не открылась (её издания на разрешённых узлах нет): закладка Никольского собора в 1113 году и события веча 1270 года на экран не вынесены.',
    'Каким был верх Никольского собора в 1270 году — одна глава или пять, — прочитанные источники не говорят; показана одна глава, как допущение.',
    '«Белокаменный» собор — не подтверждено: в прочитанных работах сказано только, что штукатурка росписи сделана из извести ильменских известняков. Стены показаны побелёнными — допущение.',
    'Морских ганзейских коггов у пристани нет: ни один прочитанный источник не говорит, на каких судах товары немцев приходили к Торгу. У пристани — речные лодки.',
    'Где точно стоял помост веча, неизвестно: по П. В. Лукину, Торг и Ярославово дворище были одним пространством. Помост и колокол поставлены нами.',
    'Все три грамоты найдены на Неревском раскопе, на Софийской стороне; в дом на Торговой стороне их положили мы.',
    'Печатей посадника или владыки XIII века в прочитанных томах нет: посадничья печать в НГБ II — конца XIV века, владычные — XV века. Показан тип печати тиуна начала XIII века.',
    'Музейные записи гривны, печати и писала (Госкаталог, Музеи Кремля, Эрмитаж, Британский музей) при проверке не открылись; облик этих вещей — общий тип.',
    'Страница печатного тома БЛДР в веб-издании ИРЛИ не указана, на ФЭБ «Повести» нет: летопись не цитируется, её сообщения пересказаны; место дано по примечаниям О. В. Творогова.',
    'Одежда людей иконографией эпохи при проверке не сверена: общий тип движка.',
  ],
};
