/* Екатеринбург, вечер 14 июля 1918 года: верхний этаж дома Н. Н. Ипатьева на углу Вознесенского проспекта и Вознесенского
   переулка — «дом особого назначения», где под стражей живут Николай II, Александра Фёдоровна, их пятеро детей, доктор Е. С. Боткин
   и четверо слуг. Утром в гостиной отслужили обедницу — последнюю службу в доме. Рамка — Историко-культурный стандарт: «Великая
   российская революция 1917—1922 гг.»; факты, без оценок. Сцена — о последних днях семьи и о следствии: что нашли в доме
   следователи в августе 1918 и в апреле 1919 года. Насилие не изображается и не описывается.

   Источники, прочитанные 23 декабря 2026 года по распознанному тексту и снимкам страниц archive.org (V — слова прочитаны на странице):
   Н. А. Соколов, «Убийство царской семьи» (Берлин: Слово, 1925) — дом и сад (с. 117—120), стража (с. 119—125), режим дня (с. 130—131),
   провизия из монастыря (с. 139), службы 20 мая (2 июня) и 1 (14) июля в показании протоиерея И. Сторожева (с. 143—148), опись
   верхнего этажа следователя А. П. Наметкина (с. 149—166), показания Белоградского и Малиновского (с. 167), вещи и книги семьи
   (с. 192—193, 281—282); сверены по снимкам листов 176, 198, 223, 226, 335. П. М. Быков, «Последние дни Романовых» (Свердловск, 1926) —
   советская версия, голос другой стороны (с. 104, 112, 115). К. Бедекер, «Russia» (1914), с. 260 — Екатеринбург. Л. Д. Троцкий,
   «Моя жизнь», т. 2 (1930), с. 124. Записи исследовательской базы: data/research/v90/raw/F.json (глава 9-yekaterinburg).

   Чего нет в прочитанных источниках — обмеров дома, плана комнат (чертежи Соколова не прочитаны), цвета фасада, улиц и соседних
   домов — то поставлено как реконструкция и так названо (fabric.reconstructed, gaps). Лица названных людей не рисуются. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the house, 1:1 (a reconstruction: no measure of the house was read) ————
   x east (towards the Voznesensky prospekt), z south (towards the Voznesensky lane), y up; −z is north (an assumption). The upper
   floor, where the family lived, is the scene's zero; the ground lies 1.8 m lower: the lower floor is half sunk on the prospekt's side
   (Sokolov, p. 117; Bykov, p. 104). */
const G = -1.8;                                   // the ground of the yard, the garden and the street
const H = 4.0;                                    // the ceiling of the upper floor
const XW = 9, ZW = 7;                             // the house's half length (along the prospekt's cross street) and half depth
const T = 0.6;                                    // the outer walls
const IX = XW - T, IZ = ZW - T;                   // the rooms' inner faces: x = ±8.4, z = ±6.4
const MIDZ = 1.0;                                 // the wall between the north row of rooms and the south row
const DX = -2.7;                                  // dining room | drawing room
const ARCH = 1.0;                                 // drawing room | hall: the arch
const EX = 5.18;                                  // hall | the entrance rooms and the commandant's
const SX1 = -4.5, SX2 = 0.0;                      // Demidova's room | the Grand Duchesses' | the parents' room
const SILL = 0.85, TOP = 2.85, WW = 1.2, TRANSOM = 2.35;
const PLASTER = 0xe4ddcc, FENCE = 0xa89a80, FENCE2 = 0x9c8e74;

type Op = { c: number; w: number; y0: number; y1: number };
const win = (c: number): Op => ({ c, w: WW, y0: SILL, y1: TOP });
const door = (c: number, w = 0.9, y1 = 2.35): Op => ({ c, w, y0: 0, y1 });

const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const cyl = (x: number, y: number, z: number, d: number, h: number, material: FabricPart['material'], tint?: number): FabricPart =>
  ({ kind: 'cylinder', at: [x, y, z], size: [d, h, d], material, ...(tint !== undefined ? { tint } : {}) });

/** a wall along x at z (from x0 to x1), `th` thick, from y0 to y1, with openings cut in it */
function wallX(z: number, x0: number, x1: number, th: number, ops: Op[], material: FabricPart['material'], tint?: number, y0 = 0, y1 = H): FabricPart[] {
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
function wallZ(x: number, z0: number, z1: number, th: number, ops: Op[], material: FabricPart['material'], tint?: number, y0 = 0, y1 = H): FabricPart[] {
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

/* the openings: the windows of the upper floor on its four sides (five on the lane: two Demidova's, one the Grand Duchesses', two the
   parents'; two more of the parents' on the prospekt — Sokolov, p. 118), the doors between the rooms */
const N_WIN = [-5.2, -1.95, 0.25, 2.2, 4.1, 6.4, 7.7];       // north: the dining room, the drawing room, the hall, the entrance rooms
const N_DOOR = -7.0;                                         // the dining room's balcony door, shuttered (p. 157)
const S_WIN = [-7.4, -5.6, -2.3, 4.6, 6.9];
const E_WIN = [-5.4, -3.6, 2.8, 5.1];                        // the commandant's room (to the Ascension church), the parents' room
const E_DOOR = -1.9;                                         // the front door from the prospekt
const OPS_MID = [door(-7.8, 0.8), door(-3.3), door(0.45, 0.7)];   // Demidova → dining room; dining room → the Grand Duchesses; drawing room → the parents
const OPS_DX = [door(-2.6, 1.4, 2.6)];
const OPS_EX = [door(-1.6, 1.2, 2.6)];
const OPS_SX = [door(1.9, 0.85)];

/** a window seen from both sides: the frames, the glass, and the white paint on the outer frames up to the transom (p. 164) */
function windowX(c: number, zFace: number, out: 1 | -1, grille = false): FabricPart[] {
  const parts: FabricPart[] = [
    box(c, SILL, zFace + out * 0.05, WW, TOP - SILL, 0.02, 'glass', undefined, 0.35),
    box(c, SILL, zFace + out * 0.12, WW - 0.06, TRANSOM - SILL, 0.015, 'plaster', 0xf1eee4),
    box(c, SILL - 0.06, zFace - out * 0.4, WW + 0.16, 0.06, 0.3, 'board', 0xe9e4d6),
    box(c, TRANSOM, zFace + out * 0.06, WW, 0.05, 0.05, 'board', 0xe9e4d6),
    box(c, TOP, zFace + out * 0.36, WW + 0.3, 0.14, 0.08, 'plaster', 0xd6cfbd),
    box(c, SILL - 0.12, zFace + out * 0.36, WW + 0.2, 0.1, 0.1, 'plaster', 0xd6cfbd),
  ];
  if (grille) for (let i = 0; i < 5; i++) parts.push(box(c - WW / 2 + 0.12 + i * 0.24, SILL, zFace + out * 0.34, 0.025, TOP - SILL, 0.025, 'iron', 0x2a2a2c));
  return parts;
}
function windowZ(c: number, xFace: number, out: 1 | -1, grille = false): FabricPart[] {
  const parts: FabricPart[] = [
    box(xFace + out * 0.05, SILL, c, 0.02, TOP - SILL, WW, 'glass', undefined, 0.35),
    box(xFace + out * 0.12, SILL, c, 0.015, TRANSOM - SILL, WW - 0.06, 'plaster', 0xf1eee4),
    box(xFace - out * 0.4, SILL - 0.06, c, 0.3, 0.06, WW + 0.16, 'board', 0xe9e4d6),
    box(xFace + out * 0.06, TRANSOM, c, 0.05, 0.05, WW, 'board', 0xe9e4d6),
    box(xFace + out * 0.36, TOP, c, 0.08, 0.14, WW + 0.3, 'plaster', 0xd6cfbd),
    box(xFace + out * 0.36, SILL - 0.12, c, 0.1, 0.1, WW + 0.2, 'plaster', 0xd6cfbd),
  ];
  if (grille) for (let i = 0; i < 5; i++) parts.push(box(xFace + out * 0.34, SILL, c - WW / 2 + 0.12 + i * 0.24, 0.025, TOP - SILL, 0.025, 'iron', 0x2a2a2c));
  return parts;
}

/** a room's own skin: the wallpaper on its four walls (with the same openings as the walls), its floor and its ceiling */
function room(x0: number, x1: number, z0: number, z1: number, o: {
  paper: number; mat?: FabricPart['material']; floor: FabricPart['material']; floorTint?: number; ceil: FabricPart['material']; ceilTint?: number;
  n?: Op[]; s?: Op[]; w?: Op[]; e?: Op[]; frieze?: number;
}): FabricPart[] {
  const d = 0.015;
  const out: FabricPart[] = [
    box((x0 + x1) / 2, -0.04, (z0 + z1) / 2, x1 - x0, 0.04, z1 - z0, o.floor, o.floorTint),
    box((x0 + x1) / 2, H - 0.02, (z0 + z1) / 2, x1 - x0, 0.03, z1 - z0, o.ceil, o.ceilTint),
    ...wallX(z0 + d, x0, x1, 0.02, o.n ?? [], o.mat ?? 'wallpaper', o.paper, 0, H - 0.04),
    ...wallX(z1 - d, x0, x1, 0.02, o.s ?? [], o.mat ?? 'wallpaper', o.paper, 0, H - 0.04),
    ...wallZ(x0 + d, z0, z1, 0.02, o.w ?? [], o.mat ?? 'wallpaper', o.paper, 0, H - 0.04),
    ...wallZ(x1 - d, z0, z1, 0.02, o.e ?? [], o.mat ?? 'wallpaper', o.paper, 0, H - 0.04),
  ];
  /* the skirting, and the frieze or the gilt baguette under the cornice */
  for (const [zz, a, b] of [[z0 + 0.03, x0, x1], [z1 - 0.03, x0, x1]] as const) {
    out.push(box((a + b) / 2, 0, zz, b - a, 0.12, 0.03, 'oak', 0x4a3020));
    out.push(box((a + b) / 2, H - 0.32, zz, b - a, 0.3, 0.025, 'wallpaper', o.frieze ?? 0xb8a060));
  }
  for (const [xx, a, b] of [[x0 + 0.03, z0, z1], [x1 - 0.03, z0, z1]] as const) {
    out.push(box(xx, 0, (a + b) / 2, 0.03, 0.12, b - a, 'oak', 0x4a3020));
    out.push(box(xx, H - 0.32, (a + b) / 2, 0.025, 0.3, b - a, 'wallpaper', o.frieze ?? 0xb8a060));
  }
  return out;
}
const pick = (xs: number[], lo: number, hi: number, f: (c: number) => Op = win) => xs.filter((c) => c > lo && c < hi).map(f);

/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
/** a chair with a woven seat and back, its back away from where the sitter faces */
const chair = (p: [number, number], turn: number, tint = 0x8a6a40, seat: FabricPart['material'] = 'thatch'): FabricPart[] => {
  const a = (turn * Math.PI) / 180, bx = Math.sin(a) * 0.21, bz = Math.cos(a) * 0.21;
  return [
    box(p[0], 0, p[1], 0.44, 0.44, 0.44, 'oak', tint, undefined, turn),
    box(p[0], 0.44, p[1], 0.42, 0.03, 0.42, seat, 0xc8a868, undefined, turn),
    box(p[0] + bx, 0.47, p[1] + bz, 0.44, 0.5, 0.04, seat, 0xc8a868, undefined, turn),
  ];
};
/** a soft armchair */
const armchair = (p: [number, number], turn: number, tint: number): FabricPart[] => {
  const a = (turn * Math.PI) / 180, bx = Math.sin(a) * 0.3, bz = Math.cos(a) * 0.3;
  return [
    box(p[0], 0, p[1], 0.7, 0.44, 0.66, 'cloth', tint, undefined, turn),
    box(p[0] + bx, 0.44, p[1] + bz, 0.7, 0.5, 0.12, 'cloth', tint, undefined, turn),
    ...[-1, 1].map((s) => box(p[0] + Math.cos(a) * s * 0.31, 0.44, p[1] - Math.sin(a) * s * 0.31, 0.1, 0.22, 0.6, 'cloth', tint, undefined, turn)),
  ];
};
/** a table on four legs, its top at `h` */
const table = (x: number, z: number, w: number, d: number, h: number, material: FabricPart['material'], tint: number, cloth?: number): FabricPart[] => [
  box(x, h - 0.04, z, w, 0.04, d, material, tint),
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => box(x + sx! * (w / 2 - 0.06), 0, z + sz! * (d / 2 - 0.06), 0.06, h - 0.04, 0.06, material, tint)),
  ...(cloth !== undefined ? [box(x, h, z, w + 0.04, 0.005, d + 0.04, 'cloth', cloth)] : []),
];
/** a painting in its frame on a wall facing +z (sz = 1) or −z (sz = −1) */
const pictureX = (x: number, y: number, z: number, w: number, h: number, sz: 1 | -1, frame: number, canvas: number): FabricPart[] => [
  box(x, y - 0.08, z + sz * 0.03, w + 0.16, h + 0.16, 0.05, frame === 0x1a1614 ? 'board' : 'gilt', frame),
  box(x, y, z + sz * 0.06, w, h, 0.01, 'fresco', canvas),
];
const pictureZ = (x: number, y: number, z: number, w: number, h: number, sx: 1 | -1, frame: number, canvas: number): FabricPart[] => [
  box(x + sx * 0.03, y - 0.08, z, 0.05, h + 0.16, w + 0.16, frame === 0x1a1614 ? 'board' : 'gilt', frame),
  box(x + sx * 0.06, y, z, 0.01, h, w, 'fresco', canvas),
];
/** a folding camp bed (a frame of wood, canvas, a pillow and a blanket) */
const cot = (x: number, z: number, turn = 0, blanket = 0x8a8478): FabricPart[] => [
  box(x, 0, z, 0.76, 0.42, 1.9, 'timber', 0x6a5640, undefined, turn),
  box(x, 0.42, z, 0.74, 0.08, 1.88, 'cloth', blanket, undefined, turn),
  box(x + Math.sin((turn * Math.PI) / 180) * 0.75, 0.5, z + Math.cos((turn * Math.PI) / 180) * 0.75, 0.5, 0.1, 0.3, 'cloth', 0xeeeae0, undefined, turn),
];
/** a three-wheeled invalid chair (кресло-каталка) */
const wheelchair = (x: number, z: number, turn: number): FabricPart[] => {
  const a = (turn * Math.PI) / 180, fx = -Math.sin(a), fz = -Math.cos(a);
  return [
    box(x, 0.32, z, 0.6, 0.12, 0.6, 'cloth', 0x3a3a3c, undefined, turn),
    box(x - fx * 0.28, 0.44, z - fz * 0.28, 0.6, 0.62, 0.08, 'cloth', 0x3a3a3c, undefined, turn),
    /* the two big wheels at the sides (drawn as dark side plates: the engine turns a part only about the vertical), the push bar, the footrest, the small front wheel */
    ...[-1, 1].map((s) => box(x + Math.cos(a) * s * 0.33, 0.02, z - Math.sin(a) * s * 0.33, 0.04, 0.6, 0.6, 'iron', 0x2a2a2c, undefined, turn)),
    box(x - fx * 0.42, 0.8, z - fz * 0.42, 0.5, 0.04, 0.04, 'iron', 0x2a2a2c, undefined, turn),
    box(x + fx * 0.38, 0.12, z + fz * 0.38, 0.4, 0.03, 0.22, 'iron', 0x2a2a2c, undefined, turn),
    cyl(x + fx * 0.45, 0, z + fz * 0.45, 0.12, 0.12, 'iron', 0x222224),
  ];
};
/** a tiled stove in a corner, round, its fire door shut (two in the Grand Duchesses' room, painted pink — p. 162) */
const stove = (x: number, z: number, tint: number): FabricPart[] => [cyl(x, 0, z, 0.68, 2.9, 'tile', tint), cyl(x, 2.9, z, 0.76, 0.12, 'tile', tint)];

/* ———— the rooms ———— */
const KN = { x: (SX1 + SX2) / 2, z: (MIDZ + IZ) / 2 };       // the Grand Duchesses' room's middle
const DIN = { x: (-IX + DX) / 2, z: (-IZ + MIDZ) / 2 };       // the dining room's middle
const DTAB = { x: DIN.x + 0.2, z: DIN.z - 0.2 };
const BUF = -5.7;                                             // the buffet along the dining room's south wall, «слева от входа»
/* a dozen chairs round the dining table (p. 156): four on each long side, two at each end */
const DCHAIRS: [number, number][] = [
  ...[-1.05, -0.35, 0.35, 1.05].flatMap((dz): [number, number][] => [[DTAB.x - 0.92, DTAB.z + dz], [DTAB.x + 0.92, DTAB.z + dz]]),
  [DTAB.x - 0.3, DTAB.z - 1.85], [DTAB.x + 0.3, DTAB.z - 1.85], [DTAB.x - 0.3, DTAB.z + 1.85], [DTAB.x + 0.3, DTAB.z + 1.85],
];
const ARCHWAY: Op = { c: (-IZ + 1.4 + MIDZ - 1.5) / 2, w: (MIDZ - 1.5) - (-IZ + 1.4), y0: 0, y1: 3.25 };
const SERVICE: [number, number] = [-2.0, -5.65];              // the table of the service in the drawing room's front corner (p. 144)
const ALEXEI: [number, number] = [-0.45, -3.35];              // Alexei's wheeled chair (p. 147)
const KTAB: [number, number] = [-0.5, 3.0];                   // the table by the Grand Duchesses' east wall (p. 163)
const KROUND: [number, number] = [-2.6, 5.5];                 // a small round table by their window (ours)
const STAND: [number, number] = [-1.2, 1.4];                  // the high black flower stand with three books (p. 163)
const PDESK: [number, number] = [7.95, 3.95];                 // the parents' writing desk between the windows (p. 164)

const fabric: FabricPart[] = [
  /* the ground: the yard paved with stone slabs (p. 117), the garden, the street */
  box(0, G - 0.12, 0, 600, 0.06, 600, 'earth', 0x6a6048),
  box(3, G - 0.06, -11.5, 24, 0.05, 9, 'stone', 0x8a8478),
  box(-17, G - 0.07, -1.5, 13.5, 0.04, 27.5, 'grass', 0x5a6e3a),

  /* the house: the outer walls from the ground to the cornice, the windows of the upper floor, the front door on the prospekt */
  ...wallX(-ZW + T / 2, -XW, XW, T, [...N_WIN.map(win), door(N_DOOR, 1.1, 2.7)], 'plaster', PLASTER, G, H + 0.35),
  ...wallX(ZW - T / 2, -XW, XW, T, S_WIN.map(win), 'plaster', PLASTER, G, H + 0.35),
  ...wallZ(XW - T / 2, -ZW + T, ZW - T, T, [...E_WIN.map(win), { c: E_DOOR, w: 1.5, y0: G + 0.5, y1: 1.1 }], 'plaster', PLASTER, G, H + 0.35),
  ...wallZ(-XW + T / 2, -ZW + T, ZW - T, T, [], 'plaster', PLASTER, G, H + 0.35),
  ...N_WIN.flatMap((c) => windowX(c, -ZW + T / 2, -1)),
  ...S_WIN.flatMap((c) => windowX(c, ZW - T / 2, 1)),
  ...E_WIN.flatMap((c, i) => windowZ(c, XW - T / 2, 1, i === 3)),
  /* the lower floor's small windows on the yard and the garden */
  ...[-6, -2, 3, 7].map((x) => box(x, G + 0.55, -ZW - 0.01, 0.9, 0.8, 0.02, 'glass', undefined, 0.08)),
  ...[-4.5, 0, 4.5].map((z) => box(-XW - 0.01, G + 0.55, z, 0.02, 0.8, 0.9, 'glass', undefined, 0.08)),
  /* the string course between the floors, the cornice, the roof of iron and its chimneys */
  box(0, -0.12, -ZW - 0.05, 2 * XW + 0.2, 0.14, 0.1, 'plaster', 0xd2cab6), box(0, -0.12, ZW + 0.05, 2 * XW + 0.2, 0.14, 0.1, 'plaster', 0xd2cab6),
  box(-XW - 0.05, -0.12, 0, 0.1, 0.14, 2 * ZW, 'plaster', 0xd2cab6), box(XW + 0.05, -0.12, 0, 0.1, 0.14, 2 * ZW, 'plaster', 0xd2cab6),
  box(0, H + 0.35, 0, 2 * XW + 0.5, 0.22, 2 * ZW + 0.5, 'plaster', 0xd2cab6),
  { kind: 'gable', at: [0, H + 0.57, 0], size: [2 * ZW + 0.6, 2.6, 2 * XW + 0.6], turn: 90, material: 'roof', tint: 0x5a5e5a },
  box(-6.5, H + 1.2, 3.0, 0.7, 2.6, 0.7, 'brick', 0x8a5a44), box(2.5, H + 1.2, -2.5, 0.7, 2.4, 0.7, 'brick', 0x8a5a44),
  box(6.5, H + 1.2, 3.5, 0.7, 2.2, 0.7, 'brick', 0x8a5a44),
  /* the porch on the prospekt: a few stone steps and the big double door (p. 149), its leaves shut */
  box(XW + 0.95, G, E_DOOR, 0.3, 0.17, 1.8, 'stone', 0x8a8478), box(XW + 0.65, G, E_DOOR, 0.3, 0.34, 1.8, 'stone', 0x8a8478), box(XW + 0.35, G, E_DOOR, 0.3, 0.5, 1.8, 'stone', 0x8a8478),
  box(XW - 0.05, G + 0.5, E_DOOR, 0.08, 2.4, 1.5, 'oak', 0x4a3424), box(XW - 0.05, G + 1.45, E_DOOR, 0.1, 0.04, 0.02, 'iron', 0x2a2a2c),
  box(XW + 0.35, G + 2.95, E_DOOR, 0.9, 0.08, 2.0, 'iron', 0x3a3c3a),
  /* the dining room's balcony over the yard, its door shut with an iron shutter on a padlock (p. 157) */
  box(N_DOOR, -0.12, -ZW - 0.7, 2.0, 0.12, 1.4, 'stone', 0xb8b0a0),
  ...[-0.95, 0.95].map((dx) => box(N_DOOR + dx, 0, -ZW - 0.7, 0.04, 0.95, 1.4, 'iron', 0x2a2a2c)),
  box(N_DOOR, 0.92, -ZW - 1.38, 2.0, 0.04, 0.04, 'iron', 0x2a2a2c),
  box(N_DOOR, 0, -ZW + T / 2, 1.1, 2.7, 0.05, 'iron', 0x5a6458), box(N_DOOR, 1.3, -ZW - 0.02, 0.06, 0.18, 0.04, 'iron', 0x2a2a2c),
  /* the terrace on the garden, under the dining room (p. 117; the post on it — p. 119) */
  box(-XW - 1.4, G, -2.4, 2.8, 0.15, 6.4, 'board', 0x7a6a52),
  ...[[-XW - 2.7, -5.5], [-XW - 2.7, 0.7], [-XW - 2.7, -2.4]].map(([x, z]) => box(x!, G + 0.15, z!, 0.14, 2.7, 0.14, 'timber', 0x6a5a44)),
  box(-XW - 1.4, G + 2.85, -2.4, 3.0, 0.08, 6.6, 'roof', 0x5a5e5a),
  box(-XW - 2.7, G + 0.15, -2.4, 0.05, 0.9, 6.3, 'board', 0x7a6a52),

  /* the inner walls of the upper floor */
  ...wallX(MIDZ, -IX, IX, 0.18, OPS_MID, 'plaster', 0xddd6c4),
  ...wallZ(DX, -IZ, MIDZ - 0.09, 0.18, OPS_DX, 'plaster', 0xddd6c4),
  ...wallZ(EX, -IZ, MIDZ - 0.09, 0.18, OPS_EX, 'plaster', 0xddd6c4),
  ...wallZ(SX1, MIDZ + 0.09, IZ, 0.18, OPS_SX, 'plaster', 0xddd6c4),
  ...wallZ(SX2, MIDZ + 0.09, IZ, 0.18, OPS_SX, 'plaster', 0xddd6c4),
  /* the arch between the hall and the drawing room (p. 144, 147): two piers and the vault's lintel */
  box(ARCH, 0, -IZ + 0.7, 0.36, H, 1.4, 'plaster', 0xddd6c4), box(ARCH, 0, MIDZ - 0.75, 0.36, H, 1.5, 'plaster', 0xddd6c4),
  box(ARCH, 3.25, (-IZ + 1.4 + MIDZ - 1.5) / 2, 0.36, H - 3.25, (MIDZ - 1.5) - (-IZ + 1.4), 'plaster', 0xddd6c4),
  box(ARCH, 3.1, (-IZ + 1.4 + MIDZ - 1.5) / 2, 0.42, 0.15, (MIDZ - 1.5) - (-IZ + 1.4), 'gilt', 0xc9a85a),

  /* the dining room (IX, p. 156—158): parquet, thick embossed brown wallpaper with a vase in the pattern, the ceiling painted as
     oak, the oak table drawn together under the chandelier, a dozen chairs with woven backs and two armchairs, the light oak buffet,
     the fireplace with a mirror and two forest landscapes by Voronkov, the Empress's wheeled chair, the shuttered balcony door */
  ...room(-IX, DX - 0.09, -IZ, MIDZ - 0.09, { paper: 0x6a4a32, floor: 'parquet', ceil: 'oak', ceilTint: 0x8a6a48, frieze: 0x4a3020,
    n: [...pick(N_WIN, -IX, DX), door(N_DOOR, 1.1, 2.7)], e: [door(-2.6, 1.4, 2.6)], s: [door(-7.8, 0.8), door(-3.3)] }),
  ...table(DTAB.x, DTAB.z, 1.3, 3.0, 0.76, 'oak', 0xb08a5a, 0xece6d8),
  ...DCHAIRS.flatMap((p) => chair(p, facing(p, [DTAB.x, DTAB.z]))),
  ...armchair([-8.0, -5.7], facing([-8.0, -5.7], [DTAB.x, DTAB.z]), 0x6a5a3a), ...armchair([-7.95, 0.2], facing([-7.95, 0.2], [DTAB.x, DTAB.z]), 0x6a5a3a),
  box(BUF, 0, MIDZ - 0.42, 2.3, 0.95, 0.62, 'oak', 0xb08a5a), box(BUF, 0.95, MIDZ - 0.36, 2.3, 0.06, 0.5, 'oak', 0x9a7448),
  box(BUF, 1.25, MIDZ - 0.32, 2.3, 1.25, 0.42, 'oak', 0xb08a5a), box(BUF, 2.5, MIDZ - 0.34, 2.45, 0.1, 0.48, 'oak', 0x9a7448),
  ...[BUF - 0.85, BUF, BUF + 0.85].map((x) => box(x, 1.3, MIDZ - 0.55, 0.7, 1.15, 0.01, 'glass', undefined, 0.08)),
  box(-IX + 0.25, 0, DIN.z, 0.5, 1.15, 1.7, 'stone', 0x6a5a4a), box(-IX + 0.32, 0.15, DIN.z, 0.38, 0.55, 0.9, 'iron', 0x1a1816),
  box(-IX + 0.5, 0.18, DIN.z, 0.05, 0.12, 0.7, 'glass', undefined, 0.6),
  box(-IX + 0.06, 1.25, DIN.z, 0.06, 1.35, 1.3, 'oak', 0x3a2618), box(-IX + 0.1, 1.33, DIN.z, 0.02, 1.2, 1.15, 'glass', undefined, 0.12),
  ...pictureZ(-IX + 0.02, 1.55, DIN.z - 1.55, 0.9, 0.7, 1, 0x1a1614, 0x3e5a3a), ...pictureZ(-IX + 0.02, 1.55, DIN.z + 1.55, 0.9, 0.7, 1, 0x1a1614, 0x445e3c),
  ...wheelchair(-7.65, -0.95, facing([-7.65, -0.95], [-8.4, -2.7])),
  /* by the window to the garden: two wicker baskets for pots, a date palm dried in one; the wall clock between the door and the
     window; the small oak buffet cabinet and the low trunk bound with iron (p. 157) */
  cyl(-4.55, 0, -IZ + 0.35, 0.42, 0.4, 'thatch', 0xa8884a), cyl(-5.85, 0, -IZ + 0.35, 0.42, 0.4, 'thatch', 0xa8884a),
  { kind: 'cone', at: [-4.55, 0.4, -IZ + 0.35], size: [0.9, 1.3, 0.9], material: 'foliage', tint: 0x7a6a3a },
  box(-6.1, 1.55, -IZ + 0.06, 0.32, 0.55, 0.1, 'oak', 0x3a2618), cyl(-6.1, 1.83, -IZ + 0.12, 0.2, 0.01, 'plaster', 0xf2eee4),
  box(-3.35, 0, -IZ + 0.3, 1.0, 0.9, 0.45, 'oak', 0xb08a5a), box(-3.35, 0.9, -IZ + 0.3, 0.6, 0.12, 0.35, 'iron', 0xb8b8b0),
  box(-4.4, 0, -IZ + 0.4, 0.71, 0.27, 0.58, 'cloth', 0x1c1c1e), box(-4.4, 0.27, -IZ + 0.4, 0.73, 0.02, 0.6, 'iron', 0x3a3a3a),

  /* the drawing room (VIII, p. 156): parquet, gold wallpaper embossed as silk, the painted ceiling, the big mirror between the windows
     on its black marble console, the writing desk under the arch with its dark green cloth, the sofa and armchairs in green-gold silk,
     the octagonal table with Zakhvatkin's plaster group, the kerosene lamp with its bordeaux shade, the cane couch from Tsarskoe Selo
     with a mirror over it, the ficus, five paintings; in its front corner the table laid for the service (p. 144); Alexei's chair */
  ...room(DX + 0.09, ARCH - 0.18, -IZ, MIDZ - 0.09, { paper: 0xc9a868, floor: 'parquet', ceil: 'plaster', ceilTint: 0xeee4cc, frieze: 0xa88a48,
    n: pick(N_WIN, DX, ARCH), w: [door(-2.6, 1.4, 2.6)], s: [door(0.45, 0.7)], e: [ARCHWAY] }),
  box(-0.85, 0, -IZ + 0.25, 1.0, 0.85, 0.45, 'stone', 0x141414), box(-0.85, 0.85, -IZ + 0.12, 1.0, 2.1, 0.06, 'gilt', 0xc9a85a),
  box(-0.85, 0.95, -IZ + 0.16, 0.86, 1.9, 0.01, 'glass', undefined, 0.15),
  ...table(0.3, -1.25, 0.85, 1.6, 0.76, 'oak', 0x5a2a1a, 0x1e3a28),
  box(DX + 0.5, 0, -0.85, 0.75, 0.45, 1.8, 'cloth', 0x8a8a4a), box(DX + 0.18, 0.45, -0.85, 0.14, 0.55, 1.8, 'cloth', 0x8a8a4a),
  ...armchair([-2.05, 0.5], facing([-2.05, 0.5], [-1.3, -0.9]), 0x8a8a4a), ...armchair([-1.6, -2.35], facing([-1.6, -2.35], [-1.3, -0.9]), 0x8a8a4a),
  { kind: 'cylinder', at: [-1.3, 0, -0.9], size: [0.9, 0.72, 0.9], material: 'oak', tint: 0x4a2a18 },
  box(-1.3, 0.72, -0.9, 0.34, 0.26, 0.16, 'plaster', 0xe8e2d4),
  cyl(-2.45, 0, -2.0, 0.3, 1.25, 'gilt', 0x8a6a3a), { kind: 'cone', at: [-2.45, 1.25, -2.0], size: [0.5, 0.35, 0.5], material: 'cloth', tint: 0x6a1a24 },
  box(-0.75, 0, MIDZ - 0.45, 1.6, 0.4, 0.7, 'thatch', 0xc8a868), box(-0.75, 0.4, MIDZ - 0.18, 1.6, 0.45, 0.08, 'thatch', 0xc8a868),
  box(-0.75, 1.35, MIDZ - 0.12, 0.9, 0.9, 0.04, 'gilt', 0xc9a85a), box(-0.75, 1.4, MIDZ - 0.15, 0.78, 0.78, 0.01, 'glass', undefined, 0.15),
  cyl(0.55, 0, -IZ + 0.4, 0.5, 0.5, 'oak', 0x5a3a24), { kind: 'dome', at: [0.55, 0.5, -IZ + 0.4], size: [1.0, 1.1, 1.0], material: 'foliage', tint: 0x3a5a2a },
  ...pictureZ(DX + 0.11, 1.6, -4.3, 1.0, 0.75, 1, 0xc9a85a, 0x6a7a5a), ...pictureZ(DX + 0.11, 2.0, -5.65, 0.7, 0.55, 1, 0xc9a85a, 0x5a6a7a),
  ...pictureX(-2.0, 1.75, MIDZ - 0.11, 0.6, 0.5, -1, 0xc9a85a, 0x7a6a4a),
  ...table(SERVICE[0], SERVICE[1], 0.9, 0.7, 0.86, 'oak', 0x5a3a24, 0xf2eee4),
  ...chair([-0.2, -4.6], facing([-0.2, -4.6], [-0.9, -5.6]), 0xa07a4a),
  ...wheelchair(ALEXEI[0], ALEXEI[1], facing(ALEXEI, [-1.6, -2.35])),

  /* the hall (VII, p. 155): thick embossed wallpaper with a silver baguette, the white ceiling, three big landscapes in wide gold frames
     (Lavrov, copies of Shishkin), the big palm by the back wall, the empty aquarium in the front corner, the mirror between the windows,
     the lady's writing desk with its green blotter and the mahogany armchair in the «modern» style */
  ...room(ARCH + 0.18, EX - 0.09, -IZ, MIDZ - 0.09, { paper: 0xa8a478, floor: 'parquet', ceil: 'plaster', ceilTint: 0xf4f2ec, frieze: 0xb8b07a,
    n: pick(N_WIN, ARCH, EX), e: [door(-1.6, 1.2, 2.6)], w: [ARCHWAY] }),
  ...pictureX(2.6, 1.45, MIDZ - 0.11, 1.6, 1.1, -1, 0xc9a85a, 0x5a6e4a), ...pictureZ(EX - 0.11, 1.45, -4.4, 1.5, 1.05, -1, 0xc9a85a, 0x6a7a52),
  ...pictureZ(EX - 0.11, 1.5, 0.05, 1.0, 0.8, -1, 0xc9a85a, 0x8a8a5a),
  cyl(4.5, 0, 0.45, 0.55, 0.55, 'oak', 0x4a3020), { kind: 'cone', at: [4.5, 0.55, 0.45], size: [1.4, 2.2, 1.4], material: 'foliage', tint: 0x3e6a32 },
  ...table(ARCH + 0.7, 0.35, 0.9, 0.5, 0.8, 'oak', 0x3a2618), box(ARCH + 0.7, 0.8, 0.35, 0.86, 0.45, 0.46, 'glass', undefined, 0.06),
  box(3.15, 0, -IZ + 0.22, 0.9, 0.82, 0.38, 'oak', 0x3a2618), box(3.15, 0.82, -IZ + 0.1, 0.8, 1.7, 0.05, 'gilt', 0xd8d8d8),
  box(3.15, 0.9, -IZ + 0.14, 0.68, 1.55, 0.01, 'glass', undefined, 0.15),
  ...table(4.6, -5.75, 0.8, 0.55, 0.74, 'oak', 0x5a2a1a), box(4.6, 0.74, -5.75, 0.76, 0.006, 0.5, 'paper', 0x3a6a3a),
  ...armchair([4.0, -5.0], facing([4.0, -5.0], [4.6, -5.75]), 0x5a2a1a),
  /* the tulle curtains and portieres with pale yellow flowers on the hall's and the drawing room's windows */
  ...N_WIN.filter((c) => c > DX && c < EX).flatMap((c) => [-1, 1].map((s) => box(c + s * (WW / 2 + 0.12), 0.05, -IZ + 0.1, 0.26, 3.1, 0.06, 'cloth', 0xd8c890))),

  /* the Grand Duchesses' room (X, p. 162—163): brown linoleum in checks, light silvery wallpaper with pinkish-green flowers under a gold
     border, the pink ceiling, two round stoves painted pink in the back corners, the chandelier as a flowering branch; the white blind
     rolled up on the sill, the Emperor's soft sand-coloured plaid hung on the window, the trumeau, the green screen with a bouquet and
     a bird, the armchairs in red cretonne with linen covers embroidered in red thread; the table with the casket and the books, the
     high black stand with three more books, the flower stand in the front corner */
  ...room(SX1 + 0.09, SX2 - 0.09, MIDZ + 0.09, IZ, { paper: 0xc8c294, floor: 'tile', floorTint: 0x6a4a34, ceil: 'plaster', ceilTint: 0xe8c4c0, frieze: 0xc9a85a,
    s: pick(S_WIN, SX1, SX2), n: [door(-3.3)], e: [door(1.9, 0.85)], w: [door(1.9, 0.85)] }),
  ...stove(SX1 + 0.42, MIDZ + 0.45, 0xe0b4b0), ...stove(SX2 - 0.42, MIDZ + 0.45, 0xe0b4b0),
  box(-1.78, 0.45, IZ - 0.12, 0.34, 2.35, 0.05, 'cloth', 0xc8b48a), cyl(-2.3, SILL, IZ - 0.25, 0.06, 0.05, 'cloth', 0xf2eee4),
  box(SX1 + 0.35, 0, IZ - 0.35, 0.6, 0.72, 0.45, 'oak', 0x5a3a24), box(SX1 + 0.35, 0.72, IZ - 0.2, 0.55, 1.6, 0.05, 'oak', 0x5a3a24),
  box(SX1 + 0.35, 0.8, IZ - 0.22, 0.45, 1.4, 0.01, 'glass', undefined, 0.15),
  box(SX1 + 0.12, 0, 4.0, 0.03, 1.25, 1.0, 'board', 0xb8d0b0), box(SX1 + 0.14, 0.55, 4.0, 0.01, 0.4, 0.45, 'fresco', 0x8a6a5a),
  ...cot(-3.75, 3.35, 0, 0x8a8478), ...cot(-2.95, 3.35, 0, 0x7a7a8a), ...cot(-1.35, 4.6, 0, 0x8a8478), ...cot(-0.55, 4.6, 0, 0x7a7a8a),
  ...table(KTAB[0], KTAB[1], 0.6, 0.8, 0.74, 'oak', 0x6a4a30),
  box(KTAB[0], 0.74, KTAB[1] + 0.25, 0.32, 0.08, 0.26, 'cloth', 0x2e5a3a),
  ...table(STAND[0], STAND[1], 0.42, 0.42, 1.0, 'oak', 0x141414),
  ...table(KROUND[0], KROUND[1], 0.7, 0.6, 0.72, 'oak', 0x6a4a30),
  ...armchair([-3.45, 5.35], facing([-3.45, 5.35], KROUND), 0xa82a22), box(-3.45, 0.46, 5.35, 0.72, 0.02, 0.62, 'cloth', 0xece6d8),
  cyl(-0.4, 0, IZ - 0.35, 0.36, 0.9, 'oak', 0x5a3a24),

  /* the parents' and Alexei's room (XIII, p. 164—166): pale straw striped wallpaper under a broad wavy frieze with flowers, two windows
     on the lane and two on the prospekt, one of them with only its summer frame and an iron grille behind; Alexei's polished board by
     the door, the flower stand with a red glass lamp, the office desk between the windows with its green cloth and a bronze lamp under
     a home-made blue shade, the dressing table with its mirror, the étagère, the walnut wardrobe, the green screen, the marble
     washstand, the night table, three oak chairs */
  ...room(SX2 + 0.09, IX, MIDZ + 0.09, IZ, { paper: 0xd0c078, floor: 'parquet', ceil: 'plaster', ceilTint: 0xf2eee4, frieze: 0xb89a6a,
    s: pick(S_WIN, SX2, IX), e: pick(E_WIN, MIDZ, IZ), n: [door(0.45, 0.7)], w: [door(1.9, 0.85)] }),
  box(1.25, 0, MIDZ + 0.16, 0.92, 0.04, 0.58, 'oak', 0x9a7448, undefined, 12),
  box(1.9, 0, MIDZ + 0.3, 0.4, 1.0, 0.4, 'oak', 0x3a2618), cyl(1.9, 1.0, MIDZ + 0.3, 0.09, 0.11, 'glass', 0xc83030),
  box(IX - 0.4, 0, PDESK[1], 0.75, 0.76, 1.3, 'oak', 0x4a3020), box(IX - 0.4, 0.76, PDESK[1], 0.72, 0.006, 1.26, 'cloth', 0x2e5a3a),
  cyl(IX - 0.25, 0.77, PDESK[1] - 0.45, 0.12, 0.38, 'bronze', 0x8a6a3a), { kind: 'cone', at: [IX - 0.25, 1.15, PDESK[1] - 0.45], size: [0.34, 0.22, 0.34], material: 'cloth', tint: 0x2a3a8a },
  box(IX - 0.4, 0.77, PDESK[1] + 0.4, 0.32, 0.04, 0.32, 'oak', 0x3a2618),
  ...chair([IX - 1.1, PDESK[1]], facing([IX - 1.1, PDESK[1]], PDESK), 0x6a4a30),
  box(0.55, 0, IZ - 0.35, 0.9, 0.78, 0.5, 'oak', 0x8a6a40), box(0.55, 0.78, IZ - 0.15, 0.8, 0.9, 0.04, 'oak', 0x8a6a40),
  box(0.55, 0.85, IZ - 0.18, 0.66, 0.75, 0.01, 'glass', undefined, 0.15),
  box(5.75, 0, IZ - 0.25, 0.9, 1.7, 0.38, 'oak', 0x4a2e1c),
  ...table(5.75, 5.3, 0.8, 0.5, 0.72, 'oak', 0x8a6a40),
  box(SX2 + 0.42, 0, 3.75, 0.7, 2.1, 1.3, 'oak', 0x6a4a30),
  box(SX2 + 0.35, 0, 4.95, 0.04, 1.5, 0.9, 'iron', 0x4a7a4a),
  box(3.6, 0, IZ - 0.3, 0.9, 0.82, 0.5, 'marble', 0xe8e4dc), box(2.65, 0, IZ - 0.3, 0.5, 0.7, 0.45, 'oak', 0x5a3a24),
  /* the beds: the parents' two and Alexei's (their kind is not described in the inventory) */
  box(3.4, 0, 3.0, 1.0, 0.5, 2.0, 'iron', 0x1a1a1c), box(3.4, 0.5, 3.0, 0.96, 0.12, 1.96, 'cloth', 0xece6d8),
  box(4.45, 0, 3.0, 1.0, 0.5, 2.0, 'iron', 0x1a1a1c), box(4.45, 0.5, 3.0, 0.96, 0.12, 1.96, 'cloth', 0xece6d8),
  box(3.4, 0.5, 2.03, 1.0, 0.75, 0.05, 'iron', 0x1a1a1c), box(4.45, 0.5, 2.03, 1.0, 0.75, 0.05, 'iron', 0x1a1a1c),
  ...cot(6.6, 2.55, 90, 0x6a7a8a),
  ...chair([2.2, 4.6], 30, 0x6a4a30), ...chair([6.5, 4.4], -45, 0x6a4a30),
  /* Demidova's room (XI), the entrance rooms and the commandant's (I, II, V, VI): closed to the walk, their floors and ceilings */
  ...room(-IX, SX1 - 0.09, MIDZ + 0.09, IZ, { paper: 0x5a5a40, floor: 'board', floorTint: 0x7a6248, ceil: 'plaster', ceilTint: 0xeae4d0,
    s: pick(S_WIN, -IX, SX1), n: [door(-6.6)], e: [door(1.9, 0.85)] }),
  ...room(EX + 0.09, IX, -IZ, MIDZ - 0.09, { paper: 0x8a8a86, mat: 'plaster', floor: 'board', floorTint: 0x8a7a5a, ceil: 'plaster', ceilTint: 0xe8e4da, frieze: 0x7a7a76,
    n: pick(N_WIN, EX, IX), w: [door(-1.6, 1.2, 2.6)], e: pick(E_WIN, -IZ, MIDZ) }),

  /* the two fences (p. 119; Bykov, p. 104): the inner one close to the walls on the prospekt and the lane, over the windows; the outer
     one round the whole house, the gate and the yard, with its gate and its wicket; the guards' booths at its corners on the prospekt
     and the old booth between the house and the inner fence */
  box(10.65, G, 4.1, 0.12, 5.3, 8.6, 'board', FENCE), box(0.4, G, 8.45, 20.6, 5.3, 0.12, 'board', FENCE),
  box(9.8, G, -0.2, 1.7, 5.3, 0.12, 'board', FENCE), box(-9.65, G, 7.75, 0.12, 5.3, 1.4, 'board', FENCE),
  ...[-0.2, 2.1, 4.4, 6.7, 8.4].map((z) => box(10.75, G, z, 0.12, 5.4, 0.12, 'timber', 0x5a5040)),
  box(15.1, G, -14.1, 0.14, 4.6, 3.8, 'board', FENCE2), box(15.1, G, -10.4, 0.12, 4.3, 3.6, 'board', 0x8a7c64),
  box(15.1, G, -7.9, 0.14, 4.6, 1.4, 'board', FENCE2), box(15.1, G + 2.3, -6.7, 0.14, 2.3, 1.0, 'board', FENCE2),
  box(15.1, G, 3.5, 0.14, 4.6, 19.4, 'board', FENCE2),
  box(-4.5, G, 13.1, 39.2, 4.6, 0.14, 'board', FENCE2), box(-24.1, G, -1.5, 0.14, 4.6, 29.2, 'board', FENCE2),
  box(-4.5, G, -16.1, 39.2, 4.6, 0.14, 'board', FENCE2),
  box(16.4, G, -2.6, 1.2, 2.4, 1.2, 'board', 0x6a6050), { kind: 'gable', at: [16.4, G + 2.4, -2.6], size: [1.4, 0.5, 1.4], material: 'roof', tint: 0x4a4a46 },
  box(16.4, G, 14.3, 1.2, 2.4, 1.2, 'board', 0x6a6050), { kind: 'gable', at: [16.4, G + 2.4, 14.3], size: [1.4, 0.5, 1.4], material: 'roof', tint: 0x4a4a46 },
  box(9.95, G, 7.4, 0.95, 2.3, 0.95, 'board', 0x5a5244), { kind: 'gable', at: [9.95, G + 2.3, 7.4], size: [1.1, 0.4, 1.1], material: 'roof', tint: 0x4a4a46 },
  /* the yard's sheds along the north fence (the «services», p. 117) */
  box(0, G, -14.6, 14, 2.8, 2.6, 'board', 0x6a5e4c), { kind: 'gable', at: [0, G + 2.8, -14.6], size: [2.9, 0.9, 14.2], turn: 90, material: 'roof', tint: 0x4a4a46 },

  /* the street: the Voznesensky prospekt and the lane, the houses across them, Popov's house where the outer guard lived (p. 124) */
  box(-10, G, 31, 18, 7.2, 12, 'plaster', 0xc8b89a), box(-10, G + 7.2, 31, 18.4, 0.25, 12.4, 'plaster', 0xb0a080),
  { kind: 'gable', at: [-10, G + 7.45, 31], size: [12.6, 2.4, 18.6], turn: 90, material: 'roof', tint: 0x5a5e5a },
  { kind: 'box', at: [47, G, 2], size: [14, 7.5, 12], material: 'plaster', tint: 0xd8c8a4, dress: { style: 'manor', floors: 2, bays: 7, roof: 'hip', roofMaterial: 'roof' } },
  { kind: 'box', at: [47, G, 24], size: [16, 7, 11], material: 'brick', tint: 0xa06a50, dress: { style: 'tenement', floors: 2, bays: 8, roof: 'hip', roofMaterial: 'roof' } },
  { kind: 'box', at: [12, G, 32], size: [12, 6.4, 10], material: 'log', tint: 0x7a5a3a, dress: { style: 'rus-wood', floors: 2, bays: 5, roof: 'gable', roofMaterial: 'roof' } },
  { kind: 'box', at: [-34, G, 30], size: [12, 6, 10], material: 'log', tint: 0x6a4e34, dress: { style: 'rus-wood', floors: 1, bays: 5, roof: 'gable', roofMaterial: 'shingle' } },
  /* the Church of the Ascension across the prospekt, «a little back from the street» (Baedeker 1914, p. 260): its body, the drum and
     the dome, the bell tower with its spire */
  { kind: 'box', at: [62, G, -30], size: [18, 13, 16], material: 'plaster', tint: 0xf0ead8, dress: { style: 'classical', floors: 2, bays: 5, roof: 'flat', porch: true } },
  cyl(62, G + 13, -30, 8.5, 4.5, 'plaster', 0xf0ead8),
  { kind: 'dome', at: [62, G + 17.5, -30], size: [9, 6, 9], material: 'roof', tint: 0x3a5a4a },
  cyl(62, G + 23.5, -30, 1.6, 2.4, 'plaster', 0xf0ead8), { kind: 'dome', at: [62, G + 25.9, -30], size: [2.0, 1.8, 2.0], material: 'gilt' },
  box(62, G, -45, 7, 24, 7, 'plaster', 0xf0ead8), box(62, G + 24, -45, 5, 6, 5, 'plaster', 0xf0ead8),
  { kind: 'cone', at: [62, G + 30, -45], size: [4.6, 11, 4.6], material: 'gilt' },
];

/* ———— the street's people: passers-by on the prospekt and at the church (still figures of the 1910s, one draw) ———— */
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const STREET: [number, number, number, number][] = [
  ...Array.from({ length: 14 }, (_, i): [number, number, number, number] => [Math.round((17.0 + hash1(i + 0.7) * 2.2) * 100) / 100,
    Math.round((-38 + i * 5.6 + hash1(i + 3.1) * 2.5) * 100) / 100, Math.round(hash1(i + 9.2) * 360), G]),
  ...Array.from({ length: 12 }, (_, i): [number, number, number, number] => [Math.round((36.6 + hash1(i + 5.5) * 2.2) * 100) / 100,
    Math.round((-24 + i * 4.4 + hash1(i + 1.9) * 2) * 100) / 100, Math.round(hash1(i + 4.4) * 360), G]),
  ...Array.from({ length: 9 }, (_, i): [number, number, number, number] => [Math.round((56 + hash1(i + 8.1) * 12) * 100) / 100,
    Math.round((-19.5 + hash1(i + 2.6) * 3) * 100) / 100, Math.round(160 + hash1(i + 6.6) * 40), G]),
].filter(([x, z]) => [[16.4, -2.6], [16.4, 14.3], [15.9, -6.7], [22.5, -6.5], [22.5, -8.6]].every(([bx, bz]) => Math.hypot(x - bx!, z - bz!) > 1.6));
const IZV: [number, number, number, number] = [22.5, -6.5, 180, G];
const inShafts = ([x, z, t]: [number, number, number, number]): [number, number, number, number] =>
  [x - Math.sin((t * Math.PI) / 180) * 2.05, z - Math.cos((t * Math.PI) / 180) * 2.05, t, G];

const clutter: Scatter[] = [
  { kind: 'chandelier', at: [[DIN.x, DIN.z, 0, H - 1.05], [-0.85, -2.7, 0, H - 1.05], [3.05, -2.7, 0, H - 1.05]], scale: 0.3,
    note: yes('Электрические люстры столовой, гостиной и зала.', at('sokolov1925', 'с. 155—156 (опись Наметкина: «большая электрическая люстра», «люстра с девятью свечами»)')) },
  { kind: 'chandelier', at: [[KN.x, KN.z, 0, H - 0.85], [4.25, 3.75, 0, H - 0.85]], scale: 0.24,
    note: once('Люстры в комнате великих княжон и в комнате родителей.', 'У княжон — «электрическая люстра в виде цветочной ветки с тремя лампочками» (Соколов, с. 162); её форму движок не даёт — стоит общая люстра 1910-х. Люстра в комнате родителей в описи не названа — наше допущение.', at('sokolov1925', 'с. 162')) },
  { kind: 'stander', at: STREET,
    note: ours('Прохожие на Вознесенском проспекте и у церкви Вознесения.', 'Город живёт своей жизнью: воскресный вечер, народ у церкви; в апреле, когда царя привезли к дому, «около дома стал собираться народ» и его разогнали (Соколов, с. 115). Кто был на улице в этот вечер, не записано: число, места и одежда — наши, по облику городской толпы 1917—1918 годов.', at('sokolov1925', 'с. 115')) },
  { kind: 'droshky', at: [IZV],
    note: once('Извозчичьи дрожки на проспекте.', 'Бедекер, 1914: извозчик от вокзала в город — 35—50 копеек, ночью 50—70 (с. 260). Вид дрожек и место — наши.', at('baedeker1914', 'с. 260')) },
  { kind: 'horse', at: [inShafts(IZV)],
    note: ours('Лошадь извозчика в оглоблях.', 'Масть и место — допущение.') },
  { kind: 'woodpile', at: [[-2, -12.4, 0, G], [-5.5, -12.6, 8, G]], scale: 0.9,
    note: once('Дрова у сараев во дворе.', 'Дрова для колонки ванной и для кухонной плиты есть в описи Наметкина (Соколов, с. 151, 162); поленница во дворе — наша.', at('sokolov1925', 'с. 151, 162')) },
  { kind: 'bench', at: [[-15.5, -6.5, 90, G], [-19, 4, 90, G]],
    note: ours('Скамьи в саду.', 'Семья гуляла в саду «минут 30—40» около полудня (охранник Суетин, Соколов, с. 120), царица выходила к крыльцу или сидела возле сына в коляске (Медведев, с. 130). Скамей в протоколах нет — допущение.', at('sokolov1925', 'с. 120, 130')) },
  { kind: 'lantern', at: [[19.0, -20, 0, G], [19.0, 4, 0, G], [37.5, -10, 0, G], [37.5, 16, 0, G]],
    note: ours('Фонари на проспекте.', 'Уличное освещение Екатеринбурга 1918 года по источникам не сверено: фонари — наше допущение.') },
];

const GUARD = 'Охрана набиралась из рабочих Сысертского завода и Злоказовской фабрики; они «считались красноармейцами» (Соколов, с. 121, 124, 134). Одежда в показаниях не описана: косоворотка, картуз и сапоги — по облику рабочих 1917 года; винтовки фигура не держит. Лицо не изображено.';

export const ipatiev1918: RoomScene = {
  schemaVersion: '2.18',
  id: 'ipatiev-1918',
  place: 'Екатеринбург',
  title: 'Екатеринбург: дом особого назначения',
  year: 1918,
  date: '1918-07-14',
  hour: 20.4,
  lat: 56.8445,
  lng: 60.609,
  north: 0,
  calendar: 'gregorian',
  dateLine: '14 июля 1918 года (1 июля по старому стилю), вечер',
  person: { name: 'Николай II', life: 'отрёкся 2 (15) марта 1917 года; под стражей в Екатеринбурге с 30 апреля 1918 года' },
  lede: yes('Екатеринбург, воскресный вечер 14 июля 1918 года. За двумя заборами — «дом особого назначения»: здесь под стражей живёт семья Николая II. Утром в гостиной служили обедницу.',
    at('sokolov1925', 'с. 119, 146—147'), at('bykov1926', 'с. 104')),
  spaces: [
    { id: 'zal', name: 'Зал и гостиная', kind: 'interior', bounds: [DX + 0.4, EX - 0.4, -IZ + 0.35, MIDZ - 0.4], ceiling: H - 0.05,
      blocks: [[ARCH - 0.25, ARCH + 0.25, -IZ, -IZ + 1.45], [ARCH - 0.25, ARCH + 0.25, MIDZ - 1.55, MIDZ], [-0.2, 0.8, -2.1, -0.4],
        [DX, -1.75, -2.25, 0.1], [-1.8, -0.8, -1.4, -0.4], [-2.45, -1.65, 0.1, 0.9], [-1.6, 0.1, 0.15, MIDZ], [-2.55, -1.45, -6.4, -5.2],
        [-1.4, -0.3, -6.4, -5.9], [0.25, 0.85, -6.4, -5.7], [4.0, 5.1, -0.2, MIDZ], [ARCH + 0.2, ARCH + 1.2, 0.05, MIDZ], [2.65, 3.65, -6.4, -5.9],
        [3.6, 5.1, -6.4, -4.6], [-2.0, -1.2, -2.75, -1.95], [ALEXEI[0] - 0.4, ALEXEI[0] + 0.4, ALEXEI[1] - 0.4, ALEXEI[1] + 0.4]],
      eye: [4.3, 1.7, -1.1], aim: [-1.6, 1.25, -4.6], fov: 64,
      doors: [{ to: 'dining', at: [DX + 0.45, -2.6], label: 'В столовую' }, { to: 'spalnya', at: [0.45, MIDZ - 0.45], label: 'В комнату родителей' },
        { to: 'sad', at: [EX - 0.45, -1.6], label: 'Через прихожую — во двор' }] },
    { id: 'dining', name: 'Столовая', kind: 'interior', bounds: [-IX + 0.35, DX - 0.4, -IZ + 0.35, MIDZ - 0.4], ceiling: H - 0.05,
      blocks: [[DTAB.x - 1.25, DTAB.x + 1.25, DTAB.z - 2.15, DTAB.z + 2.15], [BUF - 1.2, BUF + 1.2, MIDZ - 0.8, MIDZ], [-IX, -IX + 0.6, DIN.z - 0.9, DIN.z + 0.9],
        [-8.15, -7.15, -1.4, -0.5], [-IX, -7.55, -6.1, -5.3], [-IX, -7.55, -0.2, 0.6], [-4.8, DX, -IZ, -IZ + 0.75], [-6.1, -4.3, -IZ, -IZ + 0.6]],
      eye: [DX - 0.55, 1.7, -0.5], aim: [-7.8, 1.35, -3.4], fov: 64,
      doors: [{ to: 'zal', at: [DX - 0.45, -2.6], label: 'В гостиную' }, { to: 'knyazhny', at: [-3.3, MIDZ - 0.45], label: 'В комнату княжон' }] },
    { id: 'knyazhny', name: 'Комната великих княжон', kind: 'interior', bounds: [SX1 + 0.4, SX2 - 0.4, MIDZ + 0.4, IZ - 0.35], ceiling: H - 0.05,
      blocks: [[SX1, SX1 + 0.85, MIDZ, MIDZ + 0.8], [SX2 - 0.85, SX2, MIDZ, MIDZ + 0.8], [-4.15, -2.55, 2.4, 4.3], [-1.75, -0.15, 3.65, 5.55],
        [KTAB[0] - 0.4, SX2, KTAB[1] - 0.45, KTAB[1] + 0.45], [STAND[0] - 0.3, STAND[0] + 0.3, STAND[1] - 0.3, STAND[1] + 0.3],
        [-3.85, -2.2, 5.0, 5.95], [SX1, -3.8, 5.8, IZ], [-0.65, SX2, 5.85, IZ]],
      eye: [-2.25, 1.7, MIDZ + 0.5], aim: [-2.4, 1.05, 5.5], fov: 66,
      doors: [{ to: 'dining', at: [-3.3, MIDZ + 0.45], label: 'В столовую' }, { to: 'spalnya', at: [SX2 - 0.45, 1.9], label: 'В комнату родителей' }] },
    { id: 'spalnya', name: 'Комната родителей и Алексея', kind: 'interior', bounds: [SX2 + 0.4, IX - 0.35, MIDZ + 0.4, IZ - 0.35], ceiling: H - 0.05,
      blocks: [[2.85, 5.0, 1.95, 4.05], [5.6, 7.6, 2.1, 3.0], [7.0, IX, PDESK[1] - 0.7, PDESK[1] + 0.7], [SX2, 0.9, 3.05, 4.45],
        [SX2, 1.05, 5.75, IZ], [2.35, 4.1, 5.8, IZ], [5.25, 6.25, 5.95, IZ], [5.3, 6.2, 5.0, 5.6]],
      eye: [1.1, 1.7, MIDZ + 0.6], aim: [7.4, 1.25, 4.8], fov: 64,
      doors: [{ to: 'zal', at: [0.45, MIDZ + 0.45], label: 'В гостиную' }, { to: 'knyazhny', at: [SX2 + 0.45, 1.95], label: 'В комнату княжон' }] },
    { id: 'sad', name: 'Двор и сад за заборами', kind: 'yard', floor: G, bounds: [-23.5, 14.6, -15.6, 12.6], ceiling: 30,
      blocks: [[-XW - 0.3, XW + 0.3, -ZW - 0.3, ZW + 0.3], [XW, 10.85, -0.35, 8.6], [-9.8, 10.85, ZW, 8.6], [-7.2, 7.2, -16, -13.2], [-6.3, -1.2, -13.2, -11.6]],
      eye: [13.6, G + 1.7, -14.2], aim: [-1, G + 3.4, -4], fov: 60,
      doors: [{ to: 'zal', at: [XW + 1.5, E_DOOR - 1.2], label: 'Парадное крыльцо — наверх' }, { to: 'prospekt', at: [14.2, -6.7], label: 'Через калитку — на проспект' }] },
    { id: 'prospekt', name: 'Вознесенский проспект', kind: 'street', floor: G, bounds: [-40, 75, -48, 45], ceiling: 40,
      blocks: [[-24.4, 15.4, -16.4, 13.4], [52, 72, -39, -21], [58, 66, -49, -41], [39, 55, -5, 9], [38, 56, 18, 30], [-20, 0, 24.5, 37.5],
        [5.5, 18.5, 26.5, 37.5], [-41, -27, 24.5, 35.5], [15.6, 17.2, -3.4, -1.8], [15.6, 17.2, 13.5, 15.1]],
      eye: [31, G + 1.7, 24], aim: [14, G + 3.2, -2], fov: 60,
      doors: [{ to: 'sad', at: [15.9, -6.7], label: 'Через калитку — во двор' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'yekaterinburg', items: [
      { type: 'town', bearing: [0, 360], distance: [140, 900], base: G, count: 90, seed: 23 },
      { type: 'dome-church', bearing: 245, distance: 700, base: G - 12, dome: 12, width: 22 },
    ] }],
    measure: ours('Двухэтажный каменный дом на склоне: с проспекта нижний этаж почти подвальный, вход в верхний — с площади. Наверху — зал и гостиная под аркой, столовая, комнаты семьи.',
      'Дом и склон — по Соколову (с. 117—118) и Быкову («дом находится на косогоре», с. 104); комнаты верхнего этажа и их убранство — по описи Наметкина (Соколов, с. 149—166) и показанию Сторожева (с. 144). Обмеров и чертежей мы не читали: длина, ширина, высота потолков и план — наши.',
      at('sokolov1925', 'с. 117—118, 144, 149—166'), at('bykov1926', 'с. 104')),
    reconstructed: [
      'План верхнего этажа наш: Соколов приводит чертёж, но мы его не читали. Взяты только смежности из текста: гостиная соединена с залом аркой, из столовой дверь ведёт в комнату княжон (с. 118, сноска), на переулок выходят пять окон — два у Демидовой, одно у княжон, два у родителей, ещё два у родителей — на проспект (с. 118). Где у Наметкина «слева от входа» окна зала и гостиной, у нас окна на север: план с текстом расходится.',
      'Дом 18 × 14 м, потолки 4 м, толщина стен, вид фасада, его цвет, карниз, кровля и трубы — наши. Склон к пруду (Быков, с. 104) не показан: двор, сад и улица лежат на одной высоте.',
      'Наружные рамы выбелены масляной краской до верхней фрамуги — по описи комнаты родителей («как и в других комнатах», с. 164): так у нас во всех окнах; железная решётка — за одним окном этой комнаты (там же).',
      'Мебель расставлена по словам описи («под самой аркой», «в переднем левом углу», «около задней стены»), но размеры и точные места наши. Кровати родителей и Алексея в описи не описаны — наши; походные койки княжон — допущение: женщины, мывшие полы 15 июля, помогали «переставлять постели» (с. 148), их вид не назван.',
      'Стол с иконами в гостиной — по Сторожеву: «ближе к переднему углу… приготовленный для богослужения стол» (с. 144); в протоколе Наметкина его уже нет. Стоял ли он вечером 14 июля — наше допущение.',
      'Два забора — по Соколову (с. 119) и Быкову (с. 104); их высота, доски, калитка, ворота, будки и сараи двора — по общему описанию, без обмеров. Будки: две у наружного забора на проспекте, одна старая между домом и внутренним забором (с. 119).',
      'Деревья сада — тополя, берёзы, липы, одна ель, кусты жёлтой акации и сирени — по протоколу Соколова 1919 года (с. 117); их места наши.',
      'Церковь Вознесения через проспект — по Бедекеру («a little back from the street», 1914, с. 260); окна комендантской выходили «на улицу к церкви Вознесения» (Соколов, с. 153). Её облик, высота и расстояние — наши, по общему облику классической церкви. Дом Попова, где жила наружная охрана (с. 124), и остальные дома улицы — допущение.',
    ],
  },
  items: [
    {
      id: 'icons', name: 'Стол с иконами', shape: 'fili-icons', space: 'zal', at: [SERVICE[0], 0.865, SERVICE[1] - 0.12], turn: 0, feel: 'wood', lenses: ['history', 'art'],
      caption: yes('В углу гостиной — стол с иконами. Утром священник Сторожев служил здесь обедницу: семья стояла за его спиной, Алексей — в кресле-каталке.',
        at('sokolov1925', 'с. 144, 146—147')),
      detail: yes('«…едва мы запели, как я услышал, что стоявшие позади меня члены семьи Романовых опустились на колена». В тот день «впервые никто из семьи Романовых не пел вместе с нами».',
        at('sokolov1925', 'с. 147—148')),
      action: { verb: 'Зажечь лампаду', done: 'Лампада горит', states: 2 },
    },
    {
      id: 'french', name: 'Листки Алексея', shape: 'petr-letter', space: 'zal', at: [4.6, 0.745, -5.72], turn: 200, feel: 'paper', lenses: ['society', 'art'],
      caption: yes('На дамском столике в зале — четыре листка в клетку с французским текстом. Их писал Алексей: так сказал следствию доктор Деревенько.',
        at('sokolov1925', 'с. 155')),
      detail: yes('Там же — коробочка в лиловом шёлке: обгоревшие конверты с надписью «Золотые вещи, принадлежащие Анастасии Николаевне» и обгоревшая телеграмма — разобрать можно «Тобольск Хохрякову».',
        at('sokolov1925', 'с. 155')),
      action: { verb: 'Сложить листок', done: 'Листок сложен', states: 2 },
    },
    {
      id: 'samovar', name: 'Вечерний чай', shape: 'samovar', space: 'dining', at: [DTAB.x, 0.765, DTAB.z + 0.6], turn: 90, feel: 'metal', lenses: ['society', 'science'],
      caption: once('В девять вечера — ужин и чай. За стол садились все вместе: семья и те, кто при ней служил.',
        'Охранник Проскуряков: «В 9 часов вечера у них был ужин, чай»; обедали «вместе с ними… и прислуга» (Соколов, с. 131). Самовара в описи столовой нет — там большой чайник с остатками чая (с. 158), а самовар видел Сторожев в комендантской (с. 143). Самовар на столе — наш.',
        at('sokolov1925', 'с. 131, 143, 158')),
      detail: yes('В буфете нашли фарфоровые тарелки с гербом и вензелем «Н. II» 1909, 1913 и 1914 годов и фаянс фабрики Кузнецова. В оцинкованных тазах, по словам камердинера Чемодурова, посуду мыли он и великие княжны.',
        at('sokolov1925', 'с. 157—158')),
      action: { verb: 'Разжечь самовар', done: 'Самовар закипает', states: 2 },
    },
    {
      id: 'pyaltsy', name: 'Вышивание и вязание', shape: 'pushkin-pyaltsy', space: 'knyazhny', at: [KROUND[0] + 0.05, 0.725, KROUND[1] - 0.05], turn: 15, feel: 'cloth', lenses: ['art', 'society'],
      caption: yes('Днём царица читала или с дочерьми вышивала и вязала. Чехлы на креслах в этой комнате вышиты красными нитками.',
        at('sokolov1925', 'с. 131, 163'), at('bykov1926', 'с. 112')),
      detail: yes('Советская книга 1926 года пишет о другом: когда в угловой комнате совещались, Марию или Татьяну высылали в коридор — они сидели на сундуке, «занимаясь рукоделием». А в печах следователи нашли обгоревшие «принадлежности дамских рукоделий».',
        at('bykov1926', 'с. 112'), at('sokolov1925', 'с. 193')),
    },
    {
      id: 'fedorovskaya', name: 'Фёдоровская икона', shape: 'kyiv-icon', space: 'knyazhny', at: [KTAB[0], 0.745, KTAB[1] - 0.12], turn: 90, feel: 'wood', lenses: ['art', 'history'],
      caption: yes('Фёдоровская икона Богоматери в деревянном футляре. На ней две бумажные ленточки — рукой царицы: главы из Евангелия от Иоанна.',
        at('sokolov1925', 'с. 163')),
      detail: yes('Рядом лежали Новый Завет и Псалтирь. Венец с иконы сорван: на нём, по словам Чемодурова, была звезда с бриллиантами. Всего в доме нашли больше шестидесяти икон семьи.',
        at('sokolov1925', 'с. 163, 192')),
    },
    {
      id: 'monpansie', name: 'Баночка с монпансье', shape: 'snuffbox', space: 'knyazhny', at: [-2.65, SILL + 0.005, IZ - 0.17], turn: 0, feel: 'metal', lenses: ['society', 'science'],
      caption: yes('На подоконнике — небольшая баночка, в ней одна конфетка-монпансье. На окне висит мягкий песочный плед царя.',
        at('sokolov1925', 'с. 162')),
      detail: once('В ванной, на окне, заклеенном синей бумагой, Наметкин нашёл глиняный горшок с посеянным овсом и жестяную крышку от коробки печенья «Жорж Борман».',
        'Опись Наметкина (Соколов, с. 150). Баночку на подоконнике княжон опись не описывает (с. 162): её здесь изображает общая маленькая коробочка с крышкой.',
        at('sokolov1925', 'с. 150, 162')),
      action: { verb: 'Открыть баночку', done: 'Одна конфетка', states: 2 },
    },
    {
      id: 'books', name: 'Три книги на подставке', shape: 'books', space: 'knyazhny', at: [STAND[0], 1.005, STAND[1]], turn: 160, feel: 'paper', lenses: ['art', 'history'],
      caption: yes('На чёрной подставке для цветов у печки — три книги: Библия, первый том «Войны и мира» и «Великое в малом» Сергея Нилуса.',
        at('sokolov1925', 'с. 163')),
      detail: yes('Библия — в чёрном коленкоре: много подчёркнутых карандашом мест, заложены засушенные травки, листики и полевые цветы. «В них — весь их моральный облик, вся их душа», — писал Соколов о книгах семьи.',
        at('sokolov1925', 'с. 193, 281')),
      action: { verb: 'Раскрыть Библию', done: 'Засушенные полевые цветы', states: 2 },
    },
    {
      id: 'playbill', name: 'Роли английской пьесы', shape: 'tar-letter', space: 'knyazhny', at: [STAND[0] + 0.15, 0.005, STAND[1] + 0.22], turn: -20, feel: 'paper', lenses: ['art', 'society'],
      caption: yes('Под тумбой для цветов — листок с ролями английской пьесы: Анастасия, Мария, Алексей и учитель Гиббс. Дата: «4 февраля 1918 г. Тобольск».',
        at('sokolov1925', 'с. 163')),
      detail: yes('Там же — карточка Марии и визитная карточка доктора Боткина. Сидней Гиббс доехал с детьми до Екатеринбурга, но проститься с ними ему не дали: «не пустили».',
        at('sokolov1925', 'с. 115, 163')),
      action: { verb: 'Развернуть листок', done: 'Роли распределены', states: 2 },
    },
    {
      id: 'averchenko', name: 'Книги на столе родителей', shape: 'dost-journal', space: 'spalnya', at: [IX - 0.4, 0.77, PDESK[1] - 0.05], turn: -90, feel: 'paper', lenses: ['art', 'society'],
      caption: yes('На письменном столе — «Лествица», «О терпении скорбей», молитвослов 1882 года, три тома Чехова и Аверченко «Синее с золотом», без переплёта.',
        at('sokolov1925', 'с. 164—165')),
      detail: yes('На «Лествице» в красном сафьяне — помета «А. Ф. Ц. С. Март 1906»; на молитвослове — вензель «Н. А.» и «6 мая 1883 г.». Под зелёной бумагой стола — листки отрывного календаря. Здесь же — шахматная доска с шашками.',
        at('sokolov1925', 'с. 164—165')),
      action: { verb: 'Раскрыть книжку', done: '«Синее с золотом»', states: 2 },
    },
    {
      id: 'candles', name: 'Восковые свечи', shape: 'candle', space: 'spalnya', at: [5.75, 0.725, 5.3], turn: 0, feel: 'metal', lenses: ['history', 'science'],
      caption: once('На столике у этажерки — пятнадцать тонких белых восковых свечей, завёрнутых в бумагу; на подставке в углу — красная стеклянная лампадка.',
        'Опись комнаты родителей (Соколов, с. 164, 166). Медный подсвечник — наш: в описи свечи лежат завёрнутыми, без подсвечника.',
        at('sokolov1925', 'с. 164, 166')),
      detail: yes('У двери — полированная доска: её клали поперёк кровати больного Алексея, и на ней он «писал, читал, играл игрушками и кушал». Мальчик делал из проволоки цепочки для своих корабликов.',
        at('sokolov1925', 'с. 131, 164')),
      action: { verb: 'Зажечь свечу', done: 'Свеча горит', states: 2 },
    },
  ],
  quest: {
    title: 'Что осталось в доме',
    steps: [
      { prompt: 'Что было здесь утром? Зажгите лампаду у икон в гостиной.', need: { item: 'icons', state: 1 },
        reveal: yes('Диакон вместо чтения запел «Со святыми упокой». «У них там что-то случилось», — сказал он священнику на улице.', at('sokolov1925', 'с. 147')) },
      { prompt: 'Что читали в этом доме? Раскройте Библию на подставке у печки в комнате княжон.', need: { item: 'books', state: 1 },
        reveal: yes('В доме нашли «Лествицу», «Часослов», «Двенадцать Евангелий», «Мою жизнь во Христе» — «вот книги Государыни и Татьяны Николаевны, брошенные в доме Ипатьева».', at('sokolov1925', 'с. 192—193')) },
      { prompt: 'Как жили дети ещё зимой? Разверните листок под тумбой для цветов у окна.', need: { item: 'playbill', state: 1 },
        reveal: yes('23 мая детей привезли из Тобольска сюда. Шёл мелкий дождь; Татьяна несла на руке любимую собаку, а другой рукой с трудом тащила чемодан.', at('sokolov1925', 'с. 113, 115')) },
    ],
    finale: yes('В августе следователи вошли в пустой дом. «Печи были набиты золой от сгоревших вещей. Мы просевали пепел», — вспоминал капитан Малиновский.',
      at('sokolov1925', 'с. 149, 167')),
  },
  eggs: [
    { id: 'clock', item: 'samovar', title: 'Часы в столовой',
      reveal: yes('Стенные часы между балконной дверью и окном Наметкин нашёл остановившимися — «на 10 без 3 минут». Под ними — картина-поднос: цветы из металлических блёсток на чёрном бархате.',
        at('sokolov1925', 'с. 157')) },
    { id: 'tatiana', item: 'fedorovskaya', title: 'Последний подарок',
      reveal: yes('Среди икон — образ Богородицы с надписью царицы: «Дорогой Татьяне благословение на 12 января 1918 года Тобольск Папа и Мама». Последний подарок родителей Татьяне в день её ангела.',
        at('sokolov1925', 'с. 192')) },
    { id: 'molitva', item: 'books', title: 'Стихи в книге Ольги',
      reveal: yes('В английской книге Ольги с надписью матери «Тобольск, 1917» лежали листки, переписанные её рукой: «Пошли нам, Господи, терпенье / В годину буйных мрачных дней…»',
        at('sokolov1925', 'с. 281—282')) },
  ],
  horizon: {
    then: yes('Екатеринбург в 1914 году — главный город Урала, 75 тысяч жителей. На Вознесенском проспекте — церковь Вознесения, а в саду Общественного собрания летом почти каждый вечер играет оркестр.',
      at('baedeker1914', 'с. 260')),
    today: {
      ...yes('Сегодня школа изучает эти дни в рамке Историко-культурного стандарта — как часть Великой российской революции 1917—1922 годов.',
        at('bogdanova', 'заглавие', 'S')),
      asof: '2017',
    },
    vector: {
      forecast: yes('18 июля Свердлов объявил президиуму ЦИК о расстреле одного Николая: «Жена сын Николая отправлены надежное место».', at('sokolov1925', 'с. 246')),
      outcome: yes('Свердловская книга 1926 года признала: в ночь на 17 июля 1918 года расстреляны все одиннадцать — Николай, его жена, сын, четыре дочери и четверо приближённых.',
        at('bykov1926', 'с. 115')),
    },
  },
  sametime: [
    { id: 'mirbach', date: '1918-07-06', place: 'Москва',
      line: yes('Левые эсеры убивают германского посла графа Мирбаха и поднимают восстание: они хотят сорвать Брестский мир. Кольцо фронтов Гражданской войны сжимается.', at('trotsky1930', 'с. 124')) },
    { id: 'perm', date: '1918-06', place: 'Пермь',
      line: yes('Брат царя, великий князь Михаил, высланный из Гатчины, жил в Перми в гостинице купца Королёва. В июне его увели оттуда, и он исчез.', at('sokolov1925', 'с. 259, 265—266')) },
    { id: 'alapaevsk', date: '1918-07-17', place: 'Алапаевск',
      line: yes('Великая княгиня Елизавета Фёдоровна и князья с 20 мая живут под стражей в Напольной школе. 17 июля в полдень чекист отбирает у них последние деньги.', at('sokolov1925', 'с. 256, 259')) },
    { id: 'czechs', date: '1918-07-25', place: 'Екатеринбург',
      line: yes('19 июля большевики начинают уходить из города, 22-го возвращают дом Ипатьеву, а 25 июля Екатеринбург занимают Сибирская армия и чехи.', at('sokolov1925', 'с. 149')) },
    { id: 'nuns', date: '1918-06-18', place: 'Екатеринбург, Новотихвинский монастырь',
      line: yes('С 5 (18) июня послушницы Антонина и Мария носят в дом провизию: яйца по два десятка, сливки, масло, огурцы, пироги и ватрушки. Комендант Авдеев однажды сказал им, что «Император нуждается в табаке».', at('sokolov1925', 'с. 139')) },
  ],
  sound: [
    { id: 'clock', space: 'dining', gain: 0.16, note: once('Стенные часы в столовой.', 'Небольшие стенные часы в тёмном футляре между балконной дверью и окном — опись Наметкина (Соколов, с. 157); тиканье синтезировано.', at('sokolov1925', 'с. 157')) },
    { id: 'bells', space: 'prospekt', gain: 0.22, note: ours('Вечерний звон церкви Вознесения.', 'Церковь через проспект — по Бедекеру (1914, с. 260); звонили ли в тот вечер, не записано; звук синтезирован.', at('baedeker1914', 'с. 260')) },
    { id: 'steps', space: 'sad', gain: 0.24, note: ours('Шаги часовых по двору.', 'Посты наружной стражи во дворе, в саду и у калитки — Соколов, с. 119; звук синтезирован.', at('sokolov1925', 'с. 119')) },
    { id: 'wind', space: 'sad', gain: 0.2, note: ours('Ветер в тополях сада.', 'Деревья сада — Соколов, с. 117; погода 14 июля не записана; звук синтезирован.', at('sokolov1925', 'с. 117')) },
    { id: 'crowd', space: 'prospekt', gain: 0.16, note: ours('Голоса прохожих на проспекте.', 'Число и разговоры прохожих не записаны; звук синтезирован.') },
  ],
  people: [
    /* the drawing room */
    { id: 'nicholas', space: 'zal', dress: 'suit-1917', pose: 'read', at: [-0.9, -5.45], turn: facing([-0.9, -5.45], [0.6, -3]), palette: [0x6b6a4c, 0x5e5d44, 0x6b6a4c], height: 1.7,
      note: yes('Николай II: «в гимнастерке защитного цвета, таких же брюках при высоких сапогах» (Сторожев). Днём он читал (охрана, со слов Медведева). Лицо не изображено; Георгиевский крест и сапоги фигура не передаёт.',
        at('sokolov1925', 'с. 131, 144, 147')) },
    { id: 'alexandra', space: 'zal', dress: 'gown-1820s', pose: 'sit', at: [-1.6, -2.35], turn: facing([-1.6, -2.35], [-1.55, -0.95]), palette: [0x5a4a6a, 0x4a3c58, 0x5a4a6a], height: 1.74,
      note: yes('Александра Фёдоровна в «свободном платье, помнится, темно-сиреневатого цвета»; высокого роста, «начинала седеть и была худощава». Лицо не изображено; покрой платья фигура упрощает.',
        at('sokolov1925', 'с. 130, 144, 147')) },
    { id: 'alexei', space: 'zal', dress: 'suit-1917', pose: 'sit', at: ALEXEI, turn: facing(ALEXEI, [-1.6, -2.35]), palette: [0x26304a, 0x2a2e3a, 0xe8e4da], height: 1.6,
      note: yes('Цесаревич Алексей болен: на службе он сидел в кресле-каталке, «в куртку, как мне показалось, с матросским воротником»; Сторожева удивил «своим большим ростом». Лицо не изображено.',
        at('sokolov1925', 'с. 144, 147')) },
    /* the Grand Duchesses' room */
    { id: 'tatiana', space: 'knyazhny', dress: 'gown-1820s', pose: 'sit', at: [-3.45, 5.35], turn: facing([-3.45, 5.35], KROUND), palette: [0x1e1e22, 0xece8de, 0xece8de], height: 1.72,
      note: yes('Великая княжна Татьяна. Княжны — «в черные юбки и белые кофточки», волосы подросли и «доходили сзади до уровня плеч». Лицо не изображено; кофточку и юбку фигура передаёт упрощённо.',
        at('sokolov1925', 'с. 147')) },
    { id: 'olga', space: 'knyazhny', dress: 'gown-1820s', pose: 'sit', at: [-1.65, 5.2], turn: facing([-1.65, 5.2], KROUND), palette: [0x222226, 0xe8e4da, 0xe8e4da], height: 1.65,
      note: yes('Великая княжна Ольга. Вышивали, «вязали» — по словам охраны (Медведев у Проскурякова). Лицо не изображено.',
        at('sokolov1925', 'с. 131, 147')) },
    /* the dining room */
    { id: 'maria', space: 'dining', dress: 'gown-1820s', pose: 'sit', at: [-4.4, -IZ + 0.45], turn: facing([-4.4, -IZ + 0.45], [DTAB.x, DTAB.z]), palette: [0x1c1c20, 0xeeeae0, 0xeeeae0], height: 1.68,
      note: once('Великая княжна Мария с рукоделием на сундуке.', 'Быков: Марию или Татьяну высылали в коридор, «которые и сидели на сундуке, занимаясь рукоделием» (1926, с. 112). Низкий сундук-баул, окованный железом, стоял в столовой (опись Наметкина, Соколов, с. 157): здесь мы и посадили Марию.',
        at('bykov1926', 'с. 112'), at('sokolov1925', 'с. 157')) },
    { id: 'anastasia', space: 'dining', dress: 'gown-1820s', pose: 'work', at: [-3.35, -5.4], turn: facing([-3.35, -5.4], [-3.35, -6.2]), palette: [0x202024, 0xece8de, 0xece8de], height: 1.6,
      note: once('Великая княжна Анастасия моет посуду.', 'Чемодуров: в оцинкованных тазах «им и великими княжнами мылась посуда» (Соколов, с. 157—158). Кто из княжон и когда мыл, не сказано; Анастасия здесь — наш выбор.',
        at('sokolov1925', 'с. 157—158')) },
    { id: 'botkin', space: 'dining', dress: 'suit-1917', pose: 'sit', at: [DTAB.x + 0.92, DTAB.z - 0.35], turn: facing([DTAB.x + 0.92, DTAB.z - 0.35], [DTAB.x, DTAB.z - 0.35]), palette: [0x1e1e22, 0x2a2a2e, 0xe8e4da], height: 1.84,
      note: yes('Лейб-медик Евгений Боткин — «высокий пожилой господин» (Сторожев). Лицо не изображено.', at('sokolov1925', 'с. 116, 144')) },
    { id: 'trupp', space: 'dining', dress: 'suit-1917', pose: 'carry', at: [-3.3, -1.0], path: [[-3.3, -1.0], [-3.75, -3.6], [-3.3, -1.0]], palette: [0x6a6a66, 0x4a4a48, 0xb8b0a0], height: 1.85,
      note: once('Лакей Трупп.', 'При семье оставались лакей Трупп, повар Харитонов и поварской ученик Седнев (Соколов, с. 116). Сторожев видел слугу «высокого роста, помнится, в сером с металлическими пуговицами костюме» (с. 144) и трёх слуг: «высокого роста, другой низенький полный и третий молодой мальчик» (с. 147). Что высокий — Трупп, наше чтение; что он несёт — тоже наше.', at('sokolov1925', 'с. 116, 144, 147')) },
    { id: 'demidova', space: 'dining', dress: 'dress-1917', pose: 'work', at: [BUF - 0.6, MIDZ - 1.05], turn: 180, palette: [0x4a4a56, 0xe8e4da, 0xd8d0c0], height: 1.66,
      note: ours('Комнатная девушка Демидова у буфета.', 'Демидова оставалась при семье до конца (Соколов, с. 116); на службе — «девушка» за аркой (с. 144). Платок и платье — по облику горничной 1910-х; как она была одета, не записано.', at('sokolov1925', 'с. 116, 144')) },
    { id: 'kharitonov', space: 'dining', dress: 'worker-19c', pose: 'stand', at: [-7.45, -4.3], turn: facing([-7.45, -4.3], [DTAB.x, DTAB.z]), palette: [0xece8de, 0xd8d0c0, 0xece8de], height: 1.63,
      note: ours('Повар Харитонов.', 'Повар Харитонов (Соколов, с. 116); среди слуг на службе Сторожев видел «низенький полный» (с. 147) — что это он, наше чтение. Белый передник и картуз — наш облик повара; лицо не изображено.', at('sokolov1925', 'с. 116, 147')) },
    { id: 'sednev', space: 'dining', dress: 'suit-1917', pose: 'stand', at: [-6.5, -5.45], turn: facing([-6.5, -5.45], [DTAB.x, DTAB.z]), palette: [0x4a4440, 0x3a3632, 0xd8d0c0], height: 1.56,
      note: once('Поварской ученик Леонид Седнев.', 'Седнев оставался при семье (Соколов, с. 116); на службе Сторожев видел среди слуг «молодой мальчик» (с. 147). Лицо не изображено.', at('sokolov1925', 'с. 116, 147')) },
    /* the yard and the garden: the outer guard at its posts (p. 119) */
    { id: 'guard-garden', space: 'sad', dress: 'worker-1917', pose: 'walk', depth: -G, at: [-16, -9], path: [[-16, -9], [-17.5, 6], [-13, 10.5], [-16, -9]], palette: [0x5a5448, 0x4a463c, 0x3a3630], height: 1.74,
      note: yes('Часовой в саду — пост № 6. ' + GUARD, at('sokolov1925', 'с. 119, 121, 124')) },
    { id: 'guard-terrace', space: 'sad', dress: 'worker-1917', pose: 'stand', depth: -G, at: [-XW - 1.6, -4.6], turn: facing([-XW - 1.6, -4.6], [-16, 0]), palette: [0x3e3a34, 0x4a463c, 0x3a3630], height: 1.7,
      note: yes('Часовой на террасе — пост № 7, пулемётный. ' + GUARD, at('sokolov1925', 'с. 119—120')) },
    { id: 'guard-gate', space: 'sad', dress: 'greatcoat-1917', pose: 'stand', depth: -G, at: [13.4, -7.6], turn: -90, palette: [0x6a6852, 0x504c3e, 0x3a3228], height: 1.76,
      note: once('Часовой у калитки — пост № 5.', 'Пост «в переднем дворе дома у калитки» (Соколов, с. 119). Шинель — облик фронтового солдата 1917 года: летней гимнастёрки набор платьев не даёт, а одежда охраны не описана. ' + 'Лицо не изображено.', at('sokolov1925', 'с. 119')) },
    { id: 'guard-porch', space: 'sad', dress: 'worker-1917', pose: 'stand', depth: -G, at: [12.0, -2.2], turn: facing([12.0, -2.2], [XW, E_DOOR]), palette: [0x2e2b28, 0x3e3a36, 0x2e2b28], height: 1.78,
      note: yes('Часовой между заборами у парадного крыльца — пост № 3. ' + GUARD, at('sokolov1925', 'с. 119')) },
    { id: 'guard-yard', space: 'sad', dress: 'worker-1917', pose: 'talk', depth: -G, at: [6.5, -10.4], turn: facing([6.5, -10.4], [4.2, -11.3]), palette: [0x4a4238, 0x3a3630, 0x4a4238], height: 1.72,
      note: ours('Охранник во дворе у сараев.', GUARD, at('sokolov1925', 'с. 121, 124')) },
    { id: 'guard-yard2', space: 'sad', dress: 'greatcoat-1917', pose: 'talk', depth: -G, at: [4.2, -11.3], turn: facing([4.2, -11.3], [6.5, -10.4]), palette: [0x6d6a5c, 0x4a4a40, 0x3a2a22], height: 1.7,
      note: ours('Разводящий говорит с часовым.', 'Разводящим был, например, Павел Медведев: он провёл женщин в дом 15 июля (Соколов, с. 148). Кто стоял во дворе вечером 14 июля, не записано; шинель — облик солдата 1917 года.', at('sokolov1925', 'с. 148')) },
    { id: 'burdock', space: 'sad', dress: 'worker-1917', pose: 'work', depth: -G, at: [-13.5, -12.5], turn: 200, palette: [0x5a5040, 0x4a463c, 0x5a5040], height: 1.73,
      note: once('Охранник рвёт в саду лопухи.', 'Медведев: царь «увидал, что он… рвет лопушки в саду и спросил его, на что он это рвет, он сказал ему для табаку» (Соколов, с. 130). Место и время — наши.', at('sokolov1925', 'с. 130')) },
    /* the prospekt */
    { id: 'nun1', space: 'prospekt', dress: 'dress-1917', pose: 'walk', depth: -G, at: [17.6, -30], path: [[17.6, -30], [17.8, -9], [17.6, -30]], holds: 'basket', palette: [0x141416, 0x1c1c1e, 0x141416], height: 1.6,
      note: once('Послушница с корзиной идёт вдоль забора.', 'Провизию из Новотихвинского монастыря носили послушницы Антонина и Мария; их пропускали за забор, к крыльцу (Соколов, с. 139—140). Носили утром или вечером, не сказано: в этот вечер — наше допущение; чёрное платье и платок — облик послушницы.', at('sokolov1925', 'с. 139—140')) },
    { id: 'nun2', space: 'prospekt', dress: 'dress-1917', pose: 'walk', depth: -G, at: [18.4, -31.2], path: [[18.4, -31.2], [18.5, -10.2], [18.4, -31.2]], holds: 'jar', palette: [0x18181a, 0x222224, 0x18181a], height: 1.57,
      note: once('Вторая послушница несёт четверть с молоком.', 'Первый раз они принесли в дом «четверть с молоком» (Соколов, с. 139). В этот вечер — наше допущение.', at('sokolov1925', 'с. 139')) },
    { id: 'izvozchik', space: 'prospekt', dress: 'peasant-19c', pose: 'stand', depth: -G, at: [23.6, -5.6], turn: 90, palette: [0x2a2a2e, 0x3a3632, 0x8a2a22], height: 1.72,
      note: ours('Извозчик ждёт седока.', 'Извозчики в Екатеринбурге — Бедекер, 1914, с. 260; кафтан и картуз — общий облик извозчика.', at('baedeker1914', 'с. 260')) },
    { id: 'worker-st', space: 'prospekt', dress: 'worker-1917', pose: 'walk', depth: -G, at: [27, 30], path: [[27, 30], [26, -36], [27, 30]], palette: [0x3a3128, 0x5a5048, 0x3a3128], height: 1.75,
      note: ours('Рабочий идёт по проспекту.', 'Прохожие — наше допущение: кто шёл по улице в этот вечер, не записано.') },
    { id: 'woman-buckets', space: 'prospekt', dress: 'rus-woman', pose: 'walk', depth: -G, at: [-30, 17.5], path: [[-30, 17.5], [12, 17.2], [-30, 17.5]], holds: 'buckets', palette: [0x6a5a48, 0x8a3a2a, 0xd8cfb8], height: 1.62,
      note: ours('Женщина с вёдрами на коромысле поднимается по Вознесенскому переулку.', 'Переулок спускается к большому пруду (Быков, 1926, с. 104); женщина с вёдрами — наше допущение.', at('bykov1926', 'с. 104')) },
    { id: 'soldier-st', space: 'prospekt', dress: 'greatcoat-1917', pose: 'walk', depth: -G, at: [33, -40], path: [[33, -40], [33.5, 20], [33, -40]], palette: [0x6b6a5c, 0x4d4a3c, 0x3a3328], height: 1.78,
      note: ours('Красноармеец на проспекте.', 'Прохожие — наше допущение.') },
    { id: 'clerk-st', space: 'prospekt', dress: 'suit-1917', pose: 'talk', depth: -G, at: [37.4, 11.5], turn: facing([37.4, 11.5], [38.2, 12.6]), palette: [0x3a3c40, 0x2c2e32, 0xe8e4da], height: 1.74,
      note: ours('Двое беседуют у дома напротив.', 'Прохожие — наше допущение.') },
    { id: 'lady-st', space: 'prospekt', dress: 'dress-1917', pose: 'talk', depth: -G, at: [38.2, 12.6], turn: facing([38.2, 12.6], [37.4, 11.5]), palette: [0x4a3a50, 0xd8d0c0, 0x6a3a3a], height: 1.62,
      note: ours('Горожанка в платке.', 'Прохожие — наше допущение.') },
  ],
  view: 'garden',
  clutter,
  groves: [
    { tree: 'poplar', at: [[-20.5, -12, 22], [-21, -2, 24], [-20, 9.5, 21]], y: G,
      note: yes('Тополя в саду.', at('sokolov1925', 'с. 117')) },
    { tree: 'birch', at: [[-15, -13.5, 15], [-12.5, 3.5, 14], [-17.5, 11, 15]], y: G,
      note: yes('Берёзы в саду.', at('sokolov1925', 'с. 117')) },
    { tree: 'lime', at: [[-13.2, -8.4, 13], [-18.2, -6, 14], [-14.5, 8.2, 12]], y: G,
      note: yes('Липы в саду.', at('sokolov1925', 'с. 117')) },
    { tree: 'spruce', at: [[-21.5, 4.5, 16]], y: G,
      note: yes('Одна ель в саду.', at('sokolov1925', 'с. 117')) },
    { tree: 'shrub', at: [[-11.5, -10.5, 2.4], [-12.2, -12.8, 2.2], [-22, -14, 2.6], [-11.4, 10.5, 2.4], [-23, 0.5, 2.3], [-22.6, 11.8, 2.5]], y: G,
      note: yes('Кусты жёлтой акации и сирени.', at('sokolov1925', 'с. 117')) },
    { tree: 'poplar', at: [[44, -14, 20], [36.5, 34, 22], [-36, 20.5, 18]], y: G,
      note: ours('Деревья на улице.', 'Деревья улицы — допущение.') },
  ],
  roads: [
    { line: [[28, -90], [28, 90]], width: 16, surface: 'cobble', kerbs: true, ruts: true, y: G,
      note: ours('Вознесенский проспект.', 'Мостовая и ширина проспекта по источникам не сверены — допущение; название и направление к вокзалу — по Бедекеру (1914, с. 260).', at('baedeker1914', 'с. 260')) },
    { line: [[-90, 17.6], [20, 17.6]], width: 8, surface: 'dirt', ruts: true, y: G,
      note: ours('Вознесенский переулок.', 'Переулок спускается к пруду (Быков, 1926, с. 104); спуск не показан, покрытие — допущение.', at('bykov1926', 'с. 104')) },
    { line: [[17.6, -90], [17.6, 15]], width: 2.2, surface: 'timber', y: G,
      note: ours('Деревянный тротуар вдоль забора.', 'Тротуар — допущение.') },
  ],
  smoke: [[-6.5, H + 3.8, 3.0]],
  sources: [
    { id: 'sokolov1925', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. А. Соколов',
      title: 'Убийство царской семьи. Берлин: Слово, 1925', year: 1925,
      url: 'https://archive.org/details/B-001-026-956-ALL',
      note: 'Книга судебного следователя по особо важным делам, который вёл дело с февраля 1919 г.: протоколы осмотров (опись верхнего этажа следователя А. П. Наметкина, 2—8 августа 1918 г.), показания свидетелей и охранников, тексты телеграмм. Текст читался по распознанному тексту копии (ubiistvotsarskoi008800_djvu.xml), страница — по номеру на листе; цитаты сверены по снимкам листов 176 (с. 147), 198 (с. 167), 223 (с. 192), 226 (с. 193), 335 (с. 282), 23.12.2026. Орфография цитат осовременена. Даты у Соколова — по новому стилю.' },
    { id: 'bykov1926', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'П. М. Быков',
      title: 'Последние дни Романовых / под ред. и с предисл. А. Таняева. Свердловск: Уралкнига, 1926', year: 1926,
      url: 'https://archive.org/details/posledniedniromanovyh80',
      note: 'Советская версия событий, изданная в Свердловске, — голос другой стороны рядом со следствием Соколова. С. 104 и 112 прочитаны по распознанному тексту 23.12.2026; с. 115 — по записи исследовательской базы (data/research/v90/raw/F.json), сверенной по снимку листа.' },
    { id: 'baedeker1914', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'K. Baedeker',
      title: 'Russia, with Teheran, Port Arthur, and Peking. Handbook for Travellers. Leipzig: Karl Baedeker, 1914', year: 1914,
      url: 'https://archive.org/details/russiawithtehera00baed',
      note: 'Путеводитель эпохи: Екатеринбург — с. 260 (лист 388 копии). Прочитано 23.12.2026; пересказ — перевод редакции.' },
    { id: 'trotsky1930', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Л. Д. Троцкий',
      title: 'Моя жизнь: опыт автобиографии. Т. 2. Берлин: Гранит, 1930', year: 1930,
      url: 'https://archive.org/details/mojazhiznt241',
      note: 'С. 124 (лист 127 копии) прочитана по распознанному тексту 23.12.2026: «левые эсеры устроили в июле заговор, убили графа Мирбаха». Пересказ, без цитаты.' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; заглавие и аннотация прочитаны (OpenAlex) 16.12.2026 для сцены «Смольный»; здесь — только заглавие.' },
  ],
  weather: { cover: 0.35, snow: false,
    note: ours('Летний вечер — по дате.', 'Погоды 14 июля 1918 года в Екатеринбурге прочитанные источники не записали.') },
  gaps: [
    'Сцена показывает вечер 14 июля 1918 года — за два дня до конца. Ночь на 17 июля, нижний этаж и всё, что там произошло, не изображаются и не описываются: о ней — одна строка «Вектора» по документам.',
    'Лица названных людей не изображены. Платья упрощены: у княжон — тёмный низ и светлый верх вместо чёрной юбки и белой кофточки, у царя — без Георгиевского креста; у повара и горничной облик наш.',
    'Чертежи дома из книги Соколова не прочитаны: план комнат, обмеры, высота потолков и вид фасада — реконструкция; где опись говорит «слева от входа», расстановка может отличаться.',
    'Многое в описи Наметкина не показано: кухня, комната Демидовой, ванная (горшок с овсом, крышка «Жорж Борман»), прихожая с печью и золой, комендантская с роялем Шредера и телефоном, гипсовая группа Захваткина в гостиной — только её подставка.',
    'Дневник Николая II за 1918 год на archive.org не найден: его записи об этих днях в сцену не вошли.',
    'Улица, соседние дома, церковь Вознесения и прохожие — схема: план Екатеринбурга 1918 года не прочитан.',
  ],
};
