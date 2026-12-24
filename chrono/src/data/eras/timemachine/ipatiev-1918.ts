/* Екатеринбург, вечер 14 июля 1918 года: верхний этаж дома Н. Н. Ипатьева на углу Вознесенского проспекта и Вознесенского
   переулка — «дом особого назначения», где под стражей живут Николай II, Александра Фёдоровна, их пятеро детей, доктор Е. С. Боткин
   и четверо слуг. Утром в гостиной отслужили обедницу — последнюю службу в доме. Рамка — Историко-культурный стандарт: «Великая
   российская революция 1917—1922 гг.»; факты, без оценок. Сцена — о последних днях семьи и о следствии: что нашли в доме
   следователи в августе 1918 и в апреле 1919 года. Насилие не изображается и не описывается; нижний этаж не показан.

   Источники, прочитанные 23—24 декабря 2026 года по распознанному тексту и снимкам страниц archive.org (V — слова прочитаны на странице):
   Н. А. Соколов, «Убийство царской семьи» (Берлин: Слово, 1925) — дом и сад (с. 117—120), стража (с. 119—125), режим дня (с. 130—131),
   провизия из монастыря (с. 139), службы 20 мая (2 июня) и 1 (14) июля в показании протоиерея И. Сторожева (с. 143—148), опись
   верхнего этажа следователя А. П. Наметкина (с. 149—166), показания Белоградского и Малиновского (с. 167), вещи и книги семьи
   (с. 192—193, 281—282). R-15 (24 дек.): прочитаны вклейки той же книги — «План верхнего этажа дома Н. Н. Ипатьева» с масштабом в
   саженях (л. 113 копии, между с. 96 и 97), «План усадебного места Н. Н. Ипатьева» (л. 122 копии, между с. 104 и 105), снимки
   № 21—23 (фасад, переулок, парадная лестница; л. 123) и № 28—30 (комната княжон, зал с гостиной под аркой, столовая; л. 133).
   П. М. Быков, «Последние дни Романовых» (Свердловск, 1926) — советская версия, голос другой стороны (с. 104, 112, 115).
   К. Бедекер, «Russia» (1914), с. 260 — Екатеринбург. Л. Д. Троцкий, «Моя жизнь», т. 2 (1930), с. 124.

   План и размеры комнат — по чертежу Соколова (масштаб 4 сажени ≈ 8,5 м; снято с листа, точность — около четверти метра); где опись
   говорит «слева от входа», «в переднем углу», вещь стоит так, как читается из двери, через которую вошёл следователь. Чего нет ни в
   плане, ни в описи — цвет фасада, улица, соседние дома, кровати семьи, — то поставлено как реконструкция и так названо
   (fabric.reconstructed, gaps). Лица — по карточкам облика (field3d/room/likeness.ts). */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

const PLAN = 'вклейка «План верхнего этажа дома Н. Н. Ипатьева» (л. 113 копии, между с. 96 и 97)';
const SITE = 'вклейка «План усадебного места Н. Н. Ипатьева» (л. 122 копии, между с. 104 и 105)';

/* ———— the house, 1:1, after Sokolov's plan of the upper floor ————
   x east (towards the Voznesensky prospekt), z south (towards the Voznesensky lane), y up. On the plan the prospekt is below and the
   lane to the left: the plan's long side, 30.7 m, runs along the prospekt (z), its short side, 17.5 m, along the lane (x). The upper
   floor, where the family lived, is the scene's zero; the ground lies 1.8 m lower: the lower floor is half sunk on the prospekt's
   side (Sokolov, p. 117). Five rows of rooms from the lane to the yard: XI, X, XIII on the lane; IX, VIII; XII, VII; XIV, V, VI; II, I. */
const G = -1.8;                                   // the ground of the yard, the garden and the street
const H = 4.0;                                    // the ceiling of the upper floor
const WO = -8.7, WI = -7.95;                      // the back (garden) wall: its outer and inner face
const SO = 15.25, SI = 14.5;                      // the lane wall
const NO = -15.5, NI = -14.95;                    // the yard wall
const E1 = 7.95, E1O = 8.75;                      // the prospekt wall of the two projecting ends (XIII and VI)
const E2 = 6.71, E2O = 7.55;                      // …of the middle (VIII and VII)
const E5 = 6.32, E5O = 7.35;                      // …of the parade stair (I)
const C12: [number, number] = [8.47, 9.19];       // the main walls between the rows of rooms
const C23: [number, number] = [2.02, 2.77];
const C34: [number, number] = [-4.72, -3.97];
const C45: [number, number] = [-10.75, -10.26];
const mid = (w: [number, number]) => (w[0] + w[1]) / 2, thick = (w: [number, number]) => w[1] - w[0];
const P1A = -2.93, P1B = 2.59, P2 = 0.92, P3 = -2.26, P4B = 2.9, P5 = 0.38;   // the thin partitions
const P4: [number, number] = [-2.37, -1.67];      // the kitchen | the hall: a main wall
const SILL = 0.85, TOP = 2.85, WW = 1.2, TRANSOM = 2.35;
const STAIR_FOOT = -1.3;                          // the vestibule's floor: a few stone steps up from the ground, then nine steps (p. 149)
const PLASTER = 0xe4ddcc, FENCE2 = 0x9c8e74;
/* R-16: the heights of the two fences of 1918, read off photographs No. 33 and 34 against the people and the booth by them (no measure is
   given): the inner one comes up to the middle of the upper floor's windows on the prospekt (it closed «домъ съ окнами», p. 119), the
   outer one up to their heads */
const INNER_H = 3.8, OUTER_H = 4.6;

type Op = { c: number; w: number; y0: number; y1: number };
const win = (c: number): Op => ({ c, w: WW, y0: SILL, y1: TOP });
const door = (c: number, w = 0.9, y1 = 2.35): Op => ({ c, w, y0: 0, y1 });

const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const cyl = (x: number, y: number, z: number, d: number, h: number, material: FabricPart['material'], tint?: number): FabricPart =>
  ({ kind: 'cylinder', at: [x, y, z], size: [d, h, d], material, ...(tint !== undefined ? { tint } : {}) });

/* R-17: a wall with openings was a row of upright pieces — full height between the openings, a lintel over each, a breast under each
   window — standing edge to edge. Over every opening their seam ran from its head to the ceiling, and it showed: a dashed hairline,
   light on dark paper, dark on light, the wall behind showing through (the stripes over the doors and windows of the dining room and the
   Grand Duchesses' room in R-16's photographs). Now a wall is laid in courses instead: it is cut at the heights of its openings' sills and
   heads, and each course is one piece wherever it runs unbroken, so over the openings it runs whole from end to end and no seam rises
   over a head. What made the hairline was the faces the pieces hide in each other, at the wall's own depth along the seam: the fabric
   no longer draws them (field3d/room/fabric.ts, hiddenFaces), so the courses' seams stay closed too. */
/** the pieces of a straight wall from s0 to s1 along its length, with openings cut in it: [centre along, length, y0, y1] */
function wallPieces(s0: number, s1: number, ops: Op[], y0: number, y1: number): [number, number, number, number][] {
  const holes = ops.map((o) => ({ a: o.c - o.w / 2, b: o.c + o.w / 2, y0: o.y0, y1: o.y1 }));
  const levels = [...new Set([y0, y1, ...holes.flatMap((o) => [o.y0, o.y1]).filter((y) => y > y0 + 0.01 && y < y1 - 0.01)])].sort((p, q) => p - q);
  const out: [number, number, number, number][] = [];
  for (let i = 0; i + 1 < levels.length; i++) {
    const ya = levels[i]!, yb = levels[i + 1]!, mid = (ya + yb) / 2;
    /* the openings that cut this course, in order along the wall; the solid runs between them */
    const cuts = holes.filter((o) => o.y0 < mid && o.y1 > mid).sort((p, q) => p.a - q.a);
    let cur = s0;
    for (const o of cuts) { if (o.a - cur > 0.01) out.push([(cur + o.a) / 2, o.a - cur, ya, yb]); cur = Math.max(cur, o.b); }
    if (s1 - cur > 0.01) out.push([(cur + s1) / 2, s1 - cur, ya, yb]);
  }
  return out;
}
/** a wall along x at z (from x0 to x1), `th` thick, from y0 to y1, with openings cut in it */
function wallX(z: number, x0: number, x1: number, th: number, ops: Op[], material: FabricPart['material'], tint?: number, y0 = 0, y1 = H): FabricPart[] {
  return wallPieces(x0, x1, ops, y0, y1).map(([c, l, ya, yb]) => box(c, ya, z, l, yb - ya, th, material, tint));
}
/** a wall along z at x (from z0 to z1) */
function wallZ(x: number, z0: number, z1: number, th: number, ops: Op[], material: FabricPart['material'], tint?: number, y0 = 0, y1 = H): FabricPart[] {
  return wallPieces(z0, z1, ops, y0, y1).map(([c, l, ya, yb]) => box(x, ya, c, th, yb - ya, l, material, tint));
}

/* the openings, read off the plan (centres, metres): the windows of the upper floor on its four sides — five on the lane (two
   Demidova's, one the Grand Duchesses', two the parents'), two more of the parents' and six of VIII, VII and VI on the prospekt (p. 118
   and the plan) — and the doors between the rooms (the plan's «д») */
const S_WIN = [-6.7, -4.6, 0.1, 4.6, 6.6];
const E_WIN13 = [11.1, 13.0], E_WIN23 = [7.0, 4.4, 0.5, -2.1], E_WIN4 = [-6.2, -8.3];
const W_WIN = [4.23, 0.49, -2.28, -6.84];                 // the dining room's window to the garden, the passage room's two, the kitchen's
const W_BALCONY = 6.84;                                   // the dining room's balcony door, shuttered (p. 157)
const N_WIN = [-4.2, -0.7, 1.9, 4.85];                    // room II's two, the vestibule's two «направо от входа» (p. 149)
const N_TOILET = -7.0;
const FRONT = -12.9;                                      // the big double door from the porch (p. 149)
const ARCH_C = 4.6, ARCH_W = 3.75, ARCH_TOP = 3.2;        // the arch between the hall and the drawing room (p. 144; photograph No. 29)
const D_IX_VII = -0.52, D_IX_XII = -7.2, D_IX_X = -0.3, D_IX_XI = -6.4, D_X_XIII = 13.1, D_V_VII = 1.76, D_I_V = 1.5, D_V_VI = -8.4;

/** a window seen from both sides: the frames, the glass, and the white paint on the outer frames up to the transom (p. 164) */
function windowX(c: number, zFace: number, out: 1 | -1, half: number, grille = false): FabricPart[] {
  const parts: FabricPart[] = [
    box(c, SILL, zFace + out * 0.05, WW, TOP - SILL, 0.02, 'glass', undefined, 0.35),
    box(c, SILL, zFace + out * 0.12, WW - 0.06, TRANSOM - SILL, 0.015, 'plaster', 0xf1eee4),
    box(c, SILL - 0.06, zFace - out * (half + 0.1), WW + 0.16, 0.06, 0.3, 'board', 0xe9e4d6),
    box(c, TRANSOM, zFace + out * 0.06, WW, 0.05, 0.05, 'board', 0xe9e4d6),
    /* the moulded surround and the hood over the window, the sill outside (photograph No. 21) */
    box(c, TOP, zFace + out * (half + 0.04), WW + 0.3, 0.14, 0.08, 'plaster', 0xd6cfbd),
    box(c, TOP + 0.14, zFace + out * (half + 0.07), WW + 0.5, 0.1, 0.14, 'plaster', 0xd6cfbd),
    box(c, SILL - 0.12, zFace + out * (half + 0.04), WW + 0.2, 0.1, 0.1, 'plaster', 0xd6cfbd),
  ];
  if (grille) for (let i = 0; i < 5; i++) parts.push(box(c - WW / 2 + 0.12 + i * 0.24, SILL, zFace + out * (half + 0.02), 0.025, TOP - SILL, 0.025, 'iron', 0x2a2a2c));
  return parts;
}
function windowZ(c: number, xFace: number, out: 1 | -1, half: number, grille = false): FabricPart[] {
  const parts: FabricPart[] = [
    box(xFace + out * 0.05, SILL, c, 0.02, TOP - SILL, WW, 'glass', undefined, 0.35),
    box(xFace + out * 0.12, SILL, c, 0.015, TRANSOM - SILL, WW - 0.06, 'plaster', 0xf1eee4),
    box(xFace - out * (half + 0.1), SILL - 0.06, c, 0.3, 0.06, WW + 0.16, 'board', 0xe9e4d6),
    box(xFace + out * 0.06, TRANSOM, c, 0.05, 0.05, WW, 'board', 0xe9e4d6),
    box(xFace + out * (half + 0.04), TOP, c, 0.08, 0.14, WW + 0.3, 'plaster', 0xd6cfbd),
    box(xFace + out * (half + 0.07), TOP + 0.14, c, 0.14, 0.1, WW + 0.5, 'plaster', 0xd6cfbd),
    box(xFace + out * (half + 0.04), SILL - 0.12, c, 0.1, 0.1, WW + 0.2, 'plaster', 0xd6cfbd),
  ];
  if (grille) for (let i = 0; i < 5; i++) parts.push(box(xFace + out * (half + 0.02), SILL, c - WW / 2 + 0.12 + i * 0.24, 0.025, TOP - SILL, 0.025, 'iron', 0x2a2a2c));
  return parts;
}

/** a room's own skin: the wallpaper on its four walls (with the same openings as the walls), its floor and its ceiling */
function room(x0: number, x1: number, z0: number, z1: number, o: {
  paper: number; mat?: FabricPart['material']; floor: FabricPart['material']; floorTint?: number; ceil: FabricPart['material']; ceilTint?: number;
  n?: Op[]; s?: Op[]; w?: Op[]; e?: Op[]; frieze?: number; noFloor?: boolean; y0?: number;
  /** R-16: what runs under the cornice, from the ceiling down: a plaster cornice, a gilt or silver baguette, a frieze of paper (material, tint, height) */
  trim?: [FabricPart['material'], number, number][];
}): FabricPart[] {
  const d = 0.015, y0 = o.y0 ?? 0;
  const out: FabricPart[] = [
    ...(o.noFloor ? [] : [box((x0 + x1) / 2, -0.04, (z0 + z1) / 2, x1 - x0, 0.04, z1 - z0, o.floor, o.floorTint)]),
    box((x0 + x1) / 2, H - 0.02, (z0 + z1) / 2, x1 - x0, 0.03, z1 - z0, o.ceil, o.ceilTint),
    ...wallX(z0 + d, x0, x1, 0.02, o.n ?? [], o.mat ?? 'wallpaper', o.paper, y0, H - 0.04),
    ...wallX(z1 - d, x0, x1, 0.02, o.s ?? [], o.mat ?? 'wallpaper', o.paper, y0, H - 0.04),
    ...wallZ(x0 + d, z0, z1, 0.02, o.w ?? [], o.mat ?? 'wallpaper', o.paper, y0, H - 0.04),
    ...wallZ(x1 - d, z0, z1, 0.02, o.e ?? [], o.mat ?? 'wallpaper', o.paper, y0, H - 0.04),
  ];
  /* the skirting, and under the cornice what the inventory names: the baguette the paper is framed in, a border, a frieze (R-16: no more one
     damask band in every room; a room the inventory says nothing of has a plain plaster cornice) */
  const trim = o.trim ?? [['plaster', o.frieze ?? 0xddd6c4, 0.14]];
  for (const [zz, a, b] of [[z0 + 0.03, x0, x1], [z1 - 0.03, x0, x1]] as const) {
    if (!o.noFloor) out.push(box((a + b) / 2, 0, zz, b - a, 0.12, 0.03, 'oak', 0x4a3020));
    let top = H - 0.02;
    for (const [m, t, h] of trim) { out.push(box((a + b) / 2, top - h, zz, b - a, h, m === 'plaster' ? 0.06 : 0.025, m, t)); top -= h; }
  }
  for (const [xx, a, b] of [[x0 + 0.03, z0, z1], [x1 - 0.03, z0, z1]] as const) {
    if (!o.noFloor) out.push(box(xx, 0, (a + b) / 2, 0.03, 0.12, b - a, 'oak', 0x4a3020));
    let top = H - 0.02;
    for (const [m, t, h] of trim) { out.push(box(xx, top - h, (a + b) / 2, m === 'plaster' ? 0.06 : 0.025, h, b - a, m, t)); top -= h; }
  }
  return out;
}

/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
/** a picture in its frame on a wall facing +x (sx = 1) or −x (sx = −1): the commandant's railway photographs */
const pictureZ = (x: number, y: number, z: number, w: number, h: number, sx: 1 | -1, frame: number, canvas: number): FabricPart[] => [
  box(x + sx * 0.03, y - 0.08, z, 0.05, h + 0.16, w + 0.16, frame === 0x1a1614 ? 'board' : 'gilt', frame),
  box(x + sx * 0.06, y, z, 0.01, h, w, 'fresco', canvas),
];
/** a round stove in a corner, its fire door shut «герметически» (two in the Grand Duchesses' room, painted pink — p. 162): R-16 gives it what
 *  a round stove of the time has — a plinth, a band at the fire door's head, the cast iron door and its draught, a moulded crown under a
 *  cap — so it is no plain pipe */
const stove = (x: number, z: number, tint: number, dx: 1 | -1, dz: 1 | -1, mat: FabricPart['material'] = 'tile'): FabricPart[] => {
  return [
    cyl(x, 0, z, 0.76, 0.16, mat, tint), cyl(x, 0.16, z, 0.68, 2.62, mat, tint),
    ...[0.92, 1.9].map((y) => cyl(x, y, z, 0.71, 0.06, mat, tint)),
    cyl(x, 2.78, z, 0.74, 0.1, mat, tint), cyl(x, 2.88, z, 0.8, 0.08, mat, tint), cyl(x, 2.96, z, 0.7, 0.05, mat, tint),
    /* the door and the draught below it, turned to the room */
    box(x + dx * 0.24, 0.42, z + dz * 0.24, 0.22, 0.26, 0.22, 'iron', 0x2a2826, undefined, 45),
    box(x + dx * 0.25, 0.22, z + dz * 0.25, 0.16, 0.09, 0.16, 'iron', 0x2a2826, undefined, 45),
  ];
};
/** R-17: a flat stove of the Grand Duchesses' room as photograph No. 28 shows one in the corner by the door: an upright block almost to
 *  the cornice, its face a sunk panel in a raised frame over a plinth, a cornice of two steps, the cast iron fire door shut «герметически»
 *  low in the face and the draught under it. Its skin is no glazed tile: the inventory has both stoves «окрашенныя клеевой краской въ
 *  розовый цвѣтъ» (p. 162), a matt distemper over plaster. It stands with its back to the wall at `xWall`, its face to `dx`, from the
 *  door's wall at `z0` along that wall by `W` towards `dz`. */
const stoveFlat = (xWall: number, z0: number, dx: 1 | -1, dz: 1 | -1, tint: number): FabricPart[] => {
  const W = 0.95, D = 0.62, T = 3.05, x = xWall + dx * (D / 2), z = z0 + dz * (W / 2), face = xWall + dx * D, P = 'plaster' as const;
  const parts: FabricPart[] = [
    box(x + dx * 0.02, 0, z, D + 0.04, 0.14, W + 0.04, P, tint - 0x0c0c0c), box(x, 0.14, z, D, T - 0.14, W, P, tint),
    /* the cornice: a band, a step out, a cap */
    box(x + dx * 0.015, T - 0.22, z, D + 0.03, 0.08, W + 0.03, P, tint), box(x + dx * 0.035, T - 0.14, z, D + 0.07, 0.09, W + 0.07, P, tint),
    box(x + dx * 0.02, T - 0.05, z, D + 0.04, 0.05, W + 0.04, P, tint - 0x080808),
    /* the frame of the sunk panel, standing proud of the face by a finger */
    box(face + dx * 0.01, 0.78, z0 + dz * 0.1, 0.02, 2.0, 0.07, P, tint), box(face + dx * 0.01, 0.78, z0 + dz * (W - 0.1), 0.02, 2.0, 0.07, P, tint),
    box(face + dx * 0.01, 0.78, z, 0.02, 0.07, W - 0.13, P, tint), box(face + dx * 0.01, 2.71, z, 0.02, 0.07, W - 0.13, P, tint),
    box(face + dx * 0.004, 0.85, z, 0.008, 1.86, W - 0.27, P, tint + 0x060606),
    /* the fire door with its frame and latch, the draught door under it */
    box(face + dx * 0.008, 0.3, z, 0.016, 0.34, 0.36, 'iron', 0x2a2826), box(face + dx * 0.02, 0.33, z, 0.016, 0.28, 0.3, 'iron', 0x3a3632),
    box(face + dx * 0.032, 0.46, z + dz * 0.11, 0.02, 0.03, 0.06, 'iron', 0x5a5650),
    box(face + dx * 0.012, 0.16, z, 0.02, 0.1, 0.24, 'iron', 0x2a2826),
  ];
  return parts;
};
/** R-17: the metal screen «свѣтло-зеленаго цвѣта съ изображеніемъ букета и сидящей на сучкѣ птицы» (p. 162) as photograph No. 28 shows it
 *  by the chairs: a sheet in a thin frame with a shaped head, raised on two slim legs with feet; the bouquet low in the middle, the bird
 *  above it on its twig (painted by us after no screen in particular). Its face to +x, at `x` by the wall, centred on `z`. */
const screenX = (x: number, z: number): FabricPart[] => {
  const w = 0.7, y0 = 0.14, h = 1.0, G = 0xb8d0b0, F = 0x4a5048;
  /* a round dab of paint on the sheet: a disc stood on edge, facing the room */
  const dab = (dy: number, dz: number, s: number, c: number): FabricPart => ({ kind: 'cylinder', at: [x + 0.009, y0 + dy + s / 2, z + dz], size: [s, 0.004, s * 1.1], roll: 90, material: 'paper', tint: c });
  return [
    box(x, y0, z, 0.012, h, w, 'paper', G), { kind: 'dome', at: [x, y0 + h - 0.001, z], size: [0.012, 0.16, w], material: 'paper', tint: G },
    box(x, y0 - 0.01, z, 0.02, 0.02, w + 0.02, 'iron', F), box(x + 0.008, y0 + h - 0.01, z - w / 2 + 0.06, 0.012, 0.02, 0.12, 'iron', F),
    box(x + 0.008, y0 + h - 0.01, z + w / 2 - 0.06, 0.012, 0.02, 0.12, 'iron', F),
    ...[-1, 1].flatMap((s): FabricPart[] => [box(x, 0, z + s * (w / 2 + 0.008), 0.018, y0 + h + 0.03, 0.018, 'iron', F), box(x, 0, z + s * (w / 2 + 0.008), 0.26, 0.018, 0.03, 'iron', F)]),
    /* the bouquet: roses and leaves in a low knot, the bird on a twig over it */
    dab(0.3, -0.05, 0.09, 0xc87a86), dab(0.36, 0.06, 0.08, 0xe0a0a8), dab(0.25, 0.08, 0.07, 0xd89098), dab(0.42, -0.02, 0.06, 0xf0d0c8),
    dab(0.22, -0.12, 0.07, 0x5a7a4a), dab(0.2, 0.15, 0.06, 0x4a6a3e), dab(0.45, 0.13, 0.05, 0x6a8a52), dab(0.14, 0.0, 0.05, 0x5a7a4a),
    box(x + 0.009, y0 + 0.72, z - 0.02, 0.004, 0.012, 0.3, 'paper', 0x5a4a38), dab(0.74, 0.04, 0.06, 0x7a5a3e), dab(0.79, 0.08, 0.035, 0x6a4a30),
  ];
};
/** a door leaf standing shut in its opening, on a wall along x or along z */
const leafX = (c: number, z: number, w: number, tint: number, h = 2.35): FabricPart => box(c, 0, z, w, h, 0.05, 'oak', tint);
const leafZ = (x: number, c: number, w: number, tint: number, h = 2.35): FabricPart => box(x, 0, c, 0.05, h, w, 'oak', tint);

/* ———— where the rooms' things stand (each by the inventory's words, read from the door the investigator came in by) ———— */
const DTAB = { x: -3.5, z: 5.6 };                             // the dining table under the chandelier (p. 156)
const DCHAIRS: [number, number][] = [
  ...[-1.05, -0.35, 0.35, 1.05].flatMap((dx): [number, number][] => [[DTAB.x + dx, DTAB.z - 0.92], [DTAB.x + dx, DTAB.z + 0.92]]),
  [DTAB.x - 1.85, DTAB.z - 0.3], [DTAB.x - 1.85, DTAB.z + 0.3], [DTAB.x + 1.85, DTAB.z - 0.3], [DTAB.x + 1.85, DTAB.z + 0.3],
];
const BUF = { x: P2 - 0.4, z: 5.6 };                          // the light oak buffet «слева от входа по стене» (p. 157): the partition to VIII
const HEARTH = -3.5;                                          // the fireplace in the wall opposite the door from the hall (p. 157)
const TRUNK: [number, number] = [-7.55, 7.95];                // the low trunk bound with iron, by the wall right of the door (p. 157)
const SERVICE: [number, number] = [3.3, 8.0];                 // the table of the service «ближе к переднему углу» of the drawing room (p. 144)
const ALEXEI: [number, number] = [4.1, 6.45];                 // Alexei's wheeled chair, in the drawing room beyond the arch (p. 147)
const MAMA: [number, number] = [4.35, 7.6];                   // the armchair by the sofa
const OCTA: [number, number] = [5.45, 6.85];                  // the octagonal table before the sofa (p. 156)
const DESK7: [number, number] = [6.38, 1.0];                  // the lady's writing desk by the second window of the hall, in the corner (p. 155)
/* R-17: the Grand Duchesses' room read again. Its inventory (p. 162—163) reads, as all of Nametkin's do, from the door: the «front»
   wall is the one facing it (here the window on the lane, «противъ двери окно»), the «back» corners are those of the door's own wall
   — as in Demidova's room and the parents' (p. 159, 164), where the scene already had it so. R-15 had read this one room the other
   way round. Photograph No. 28 bears the inventory out: the window's light on the left, the pier glass at the left end of the right-
   hand wall, the chairs and the screen along it, a stove in the corner by the door. So the stoves stand in the door's corners, the
   pier glass in the right front corner, the table and the black stand by the left wall near the left stove, the flower stand with the
   candle in the left front corner. */
const KTAB: [number, number] = [2.2, 11.35];                  // the table by the Grand Duchesses' left wall, near the stove (p. 163)
const KROUND: [number, number] = [0.45, 13.85];               // a small round table by their window (ours)
const STAND: [number, number] = [2.25, 10.45];                // the high black flower stand with three books, in the back left corner by the stove (p. 163)
const TUMBA: [number, number] = [2.25, 14.15];                // the flower stand with a piece of candle in the front left corner (p. 163)
const PDESK: [number, number] = [5.6, 14.05];                 // the parents' office desk in the pier between the windows on the lane (p. 164)
const CANDLES: [number, number] = [7.5, 12.7];                // the small oak table by the étagère with fifteen wax candles (p. 166)
const C6TAB: [number, number] = [5.4, -7.0];                  // the commandant's oak dining table under its black oilcloth (p. 155)
const C6CHAIRS: [number, number][] = [[5.0, -6.25], [5.8, -6.25], [5.0, -7.75], [6.55, -7.0]];
const PIANO: [number, number] = [7.17, -5.97];                // the cabinet grand by Schröder, pushed into the right corner (p. 153): its keyboard to the room
const DIVAN: [number, number] = [0.95, -14.55];               // the little Viennese sofa of the inner guard's post 1, in the right front corner (p. 119, 149)

/* ———— R-16: the furniture, as kinds of field3d/room/furniture.ts on the places the cubes stood (each by the inventory's words, read
   from the door the investigator came in by; the turn faces its front, −z of the kind, where the old piece faced) ———— */
type At = [number, number, number?, number?];
const at3 = (p: [number, number], turn: number): At => [p[0], p[1], Math.round(turn * 10) / 10];
const FURN = {
  hall: {
    desk: [at3(DESK7, 90)], modern: [at3([5.75, 1.0], facing([5.75, 1.0], DESK7))], aquarium: [at3([6.3, 1.72], 90)],
  },
  drawing: {
    desk: [at3([ARCH_C, 3.2], 180)], deskChair: [at3([ARCH_C, 3.95], facing([ARCH_C, 3.95], [ARCH_C, 3.2]))],
    sofa: [at3([5.45, C12[0] - 0.4], 0)], armchairs: [at3(MAMA, facing(MAMA, OCTA)), at3([6.35, 6.4], facing([6.35, 6.4], OCTA))],
    octagon: [at3(OCTA, 0)], couch: [at3([P2 + 0.42, 5.4], -90)], stand: [at3([P2 + 0.33, 8.15], 0)],
    chairs: [at3([2.4, 6.2], facing([2.4, 6.2], OCTA)), at3([3.3, 6.9], facing([3.3, 6.9], SERVICE)), at3([2.0, 3.55], 160)],
    service: [at3(SERVICE, 0)], wheelchair: [at3(ALEXEI, facing(ALEXEI, MAMA))],
  },
  dining: {
    table: [at3([DTAB.x, DTAB.z], 0)], chairs: DCHAIRS.map((p) => at3(p, facing(p, [DTAB.x, DTAB.z]))),
    armchairs: ([[-5.6, C23[1] + 0.45], [-1.5, C23[1] + 0.45]] as [number, number][]).map((p) => at3(p, facing(p, [DTAB.x, DTAB.z]))),
    buffet: [at3([BUF.x, BUF.z], 90)], fireplace: [at3([HEARTH, C12[0] - 0.25], 0)], wheelchair: [at3([-5.0, 7.55], facing([-5.0, 7.55], [HEARTH, C12[0]]))],
    cupboard: [at3([WI + 0.27, 3.25], -90)],
  },
  knyazhny: {
    trumeau: [at3([P1A + 0.35, SI - 0.4], -90)], chair: [at3([P1A + 0.35, 11.3], 90)], armchair: [at3([P1A + 0.45, 12.05], 90)],
    /* «рядомъ съ ними противъ зеркала… и далѣе два кресла»: on along the same wall towards the pier glass, turned a little to it */
    covered: ([[P1A + 0.45, 12.72], [P1A + 0.47, 13.38]] as [number, number][]).map((p, i) => at3(p, 90 - 12 - 10 * i)),
    cots: [at3([-1.55, 11.9], 180), at3([-0.8, 11.9], 180), at3([0.6, 11.65], 180), at3([1.35, 11.65], 180)],
    table: [at3(KTAB, 90)], stand: [at3(STAND, 0)], round: [at3(KROUND, 0)], tumba: [at3(TUMBA, 0)],
  },
  spalnya: {
    stand: [at3([P1B + 0.3, SI - 0.3], 0)], desk: [at3(PDESK, 0)], dressing: [at3([E1 - 0.3, SI - 0.45], 90)], etagere: [at3([E1 - 0.2, 12.05], 90)],
    round: [at3([E1 - 0.45, 11.35], 0), at3([P1B + 0.45, C12[1] + 0.4], 0)], candles: [at3(CANDLES, 0)], armchair: [at3([6.85, 12.9], facing([6.85, 12.9], CANDLES))],
    wardrobe: [at3([E1 - 0.31, C12[1] + 0.58], 90)], washstand: [at3([5.7, C12[1] + 0.28], 180)], night: [at3([4.85, C12[1] + 0.24], 180)],
    beds: [at3([4.2, 11.3], 180), at3([5.25, 11.3], 180)], cot: [at3([6.35, 11.2], 180)],
    chairs: [at3([PDESK[0], PDESK[1] - 0.7], facing([PDESK[0], PDESK[1] - 0.7], PDESK)), at3([3.1, 11.0], 60), at3([3.2, 10.3], 120), at3([6.4, 10.2], -150)],
    cretonne: [at3([3.85, 13.45], 200)],
  },
  demidova: {
    round6: [at3([-3.85, 13.5], 0)], round: [at3([-4.75, 13.95], 0)],
    chairs: [at3([-3.85, 12.65], 0), at3([-4.65, 13.2], 60), at3([-3.2, 12.95], -50)], armchair: [at3([-3.4, 14.0], facing([-3.4, 14.0], [-3.85, 13.5]))],
  },
  komend: {
    cupboard: [at3([4.25, C34[0] - 0.25], 0)], bed: [at3([5.45, C34[0] - 0.5], -90)], piano: [at3(PIANO, 0)], card: [at3([E1 - 0.5, -7.25], 0)],
    divan: [at3([5.5, C45[1] + 0.45], 180)], bookcase: [at3([3.75, C45[1] + 0.25], 180)], table: [at3(C6TAB, 0)],
    chairs: C6CHAIRS.map((p) => at3(p, facing(p, C6TAB))),
  },
};

/* the stair of the vestibule: nine steps from the parade door up to the landing (p. 149), its flight between two balustrades
   (photograph No. 23), on the plan from the door westwards */
const FLIGHT_E = 6.0, FLIGHT_W = 3.06, FLIGHT_Z: [number, number] = [-13.95, -11.85];
const TREAD = (FLIGHT_E - FLIGHT_W) / 9, RISER = -STAIR_FOOT / 9;
/* R-17: the balustrades as photograph No. 23 shows them — close-set balusters, three to a tread, and over them one handrail running up
   the pitch of the flight from a newel at its foot, easing to the level at its head and going on round the galleries (R-16 had one
   baluster a tread, each under its own short level stub of rail). The rail's line is 0.9 m over the nosings; the galleries beside the
   flight get their own balusters under their rail, standing on the walls of the well. */
const PITCH = RISER / TREAD, NOSE = (x: number) => STAIR_FOOT + RISER + (FLIGHT_E - x) * PITCH, RAIL = 0.9, GALLERY = 0.93;
const RAIL_TOP_X = FLIGHT_E - (GALLERY - RAIL - STAIR_FOOT - RISER) / PITCH;          // where the rising rail reaches the galleries' level
const railAt = (x: number) => (x > RAIL_TOP_X ? NOSE(x) + RAIL : GALLERY);
const stairParts: FabricPart[] = [];
for (let k = 0; k < 9; k++) {
  const x = FLIGHT_E - TREAD * (k + 0.5), top = STAIR_FOOT + RISER * (k + 1);
  stairParts.push(box(x, STAIR_FOOT, mid(FLIGHT_Z), TREAD, top - STAIR_FOOT, thick(FLIGHT_Z), 'oak', 0x6a4a30));
  for (const z of [FLIGHT_Z[0] + 0.05, FLIGHT_Z[1] - 0.05]) for (let j = 0; j < 3; j++) {
    const bx = FLIGHT_E - TREAD * (k + (j + 0.5) / 3);
    stairParts.push(box(bx, top, z, 0.032, railAt(bx) - 0.03 - top, 0.032, 'oak', 0x3a2618));   // a baluster, up to the rail's underside
  }
}
for (const z of [FLIGHT_Z[0] + 0.05, FLIGHT_Z[1] - 0.05]) {
  const x0 = FLIGHT_E + 0.03, y0 = NOSE(x0) + RAIL, len = Math.hypot(x0 - RAIL_TOP_X, y0 - GALLERY), roll = -(Math.atan(PITCH) * 180) / Math.PI;
  stairParts.push(
    /* the rising rail, laid on the pitch; its level end over the last treads to the head newel */
    { kind: 'box', at: [(x0 + RAIL_TOP_X) / 2, (y0 + GALLERY) / 2 - 0.03, z], size: [len + 0.03, 0.06, 0.07], roll, material: 'oak', tint: 0x2a1a10 },
    box((RAIL_TOP_X + FLIGHT_W) / 2 - 0.01, GALLERY - 0.03, z, RAIL_TOP_X - FLIGHT_W + 0.04, 0.06, 0.07, 'oak', 0x2a1a10),
    /* the newels at the foot and at the head, with their caps */
    box(x0 + 0.02, STAIR_FOOT, z, 0.09, y0 + 0.08 - STAIR_FOOT, 0.09, 'oak', 0x2a1a10), box(x0 + 0.02, y0 + 0.08, z, 0.12, 0.04, 0.12, 'oak', 0x2a1a10),
    box(FLIGHT_W - 0.02, -0.04, z, 0.09, GALLERY + 0.11, 0.09, 'oak', 0x2a1a10), box(FLIGHT_W - 0.02, GALLERY + 0.07, z, 0.12, 0.04, 0.12, 'oak', 0x2a1a10),
  );
}
/* the galleries' balusters under their rail (below, `fabric`), on the walls of the well */
for (const z of [FLIGHT_Z[0] - 0.05, FLIGHT_Z[1] + 0.05]) {
  const n = Math.round((E5 - FLIGHT_W - 0.1) / 0.11);
  for (let i = 0; i <= n; i++) stairParts.push(box(FLIGHT_W + 0.05 + (i * (E5 - FLIGHT_W - 0.1)) / n, -0.04, z, 0.032, 0.94, 0.032, 'oak', 0x3a2618));
}

const fabric: FabricPart[] = [
  /* the ground: the yard paved with stone slabs (p. 117), the garden, the street */
  box(0, G - 0.12, 0, 700, 0.06, 700, 'earth', 0x6a6048),
  box(-5, G - 0.06, -19.6, 25, 0.05, 8.4, 'stone', 0x8a8478),
  box(-25, G - 0.07, 3.4, 32, 0.04, 28, 'grass', 0x5a6e3a),

  /* the house: the outer walls from the ground to the cornice, with the windows of the upper floor */
  ...wallX(mid([SI, SO]), WO, E1O, SO - SI, S_WIN.map(win), 'plaster', PLASTER, G, H + 0.35),
  ...wallX(mid([NO, NI]), WO, E5O, NI - NO, [...N_WIN.map(win), { c: N_TOILET, w: 0.6, y0: 1.3, y1: 2.5 }], 'plaster', PLASTER, G, H + 0.35),
  ...wallZ(mid([WO, WI]), NO, SO, WI - WO, [...W_WIN.map(win), door(W_BALCONY, 1.1, 2.7)], 'plaster', PLASTER, G, H + 0.35),
  ...wallZ(mid([E1, E1O]), C12[1], SO, E1O - E1, E_WIN13.map(win), 'plaster', PLASTER, G, H + 0.35),
  ...wallZ(mid([E2, E2O]), C34[1], C12[0], E2O - E2, E_WIN23.map(win), 'plaster', PLASTER, G, H + 0.35),
  ...wallZ(mid([E1, E1O]), C45[1], C34[0], E1O - E1, E_WIN4.map(win), 'plaster', PLASTER, G, H + 0.35),
  ...wallZ(mid([E5, E5O]), NO, C45[0], E5O - E5, [{ c: FRONT, w: 1.5, y0: STAIR_FOOT, y1: 1.35 }], 'plaster', PLASTER, G, H + 0.35),
  /* the steps of the façade where the projections stand out (the main walls carried out to the street face) */
  box(mid([E2O, E1O]), G, mid(C12), E1O - E2O, H + 0.35 - G, thick(C12), 'plaster', PLASTER),
  box(mid([E2O, E1O]), G, mid(C34), E1O - E2O, H + 0.35 - G, thick(C34), 'plaster', PLASTER),
  box(mid([E5O, E1O]), G, mid(C45), E1O - E5O, H + 0.35 - G, thick(C45), 'plaster', PLASTER),
  ...S_WIN.flatMap((c) => windowX(c, mid([SI, SO]), 1, (SO - SI) / 2)),
  ...N_WIN.flatMap((c) => windowX(c, mid([NO, NI]), -1, (NI - NO) / 2)),
  ...W_WIN.flatMap((c) => windowZ(c, mid([WO, WI]), -1, (WI - WO) / 2)),
  ...E_WIN13.flatMap((c, i) => windowZ(c, mid([E1, E1O]), 1, (E1O - E1) / 2, i === 0)),
  ...E_WIN23.flatMap((c) => windowZ(c, mid([E2, E2O]), 1, (E2O - E2) / 2)),
  ...E_WIN4.flatMap((c) => windowZ(c, mid([E1, E1O]), 1, (E1O - E1) / 2)),
  box(N_TOILET, 1.3, mid([NO, NI]) - 0.05, 0.6, 1.2, 0.02, 'glass', undefined, 0.1),
  /* the lower floor's windows: small ones on the yard and the garden, the tall ones on the lane where the ground falls
     (photographs No. 21 and 22) */
  ...[-5, -1.5, 3].map((x) => box(x, G + 0.55, NO - 0.01, 0.9, 0.8, 0.02, 'glass', undefined, 0.08)),
  ...[-6, -1, 3, 10].map((z) => box(WO - 0.01, G + 0.55, z, 0.02, 0.8, 0.9, 'glass', undefined, 0.08)),
  ...S_WIN.map((x) => box(x, G + 0.25, SO + 0.01, 1.0, 1.25, 0.02, 'glass', undefined, 0.08)),
  ...S_WIN.map((x) => box(x, G + 1.5, SO + 0.04, 1.2, 0.14, 0.08, 'plaster', 0xd6cfbd)),
  /* the rustication of the lower floor, the string course between the floors, the cornice, the roof of iron, its chimneys and the
     two small gables over the prospekt's projections (photograph No. 21) */
  ...[0.35, 0.75, 1.15, 1.55].flatMap((dy) => [box(0, G + dy, SO + 0.02, 2 * 8.75, 0.03, 0.04, 'plaster', 0xccc4b0), box(E1O + 0.02, G + dy, 12.2, 0.04, 0.03, 6.1, 'plaster', 0xccc4b0)]),
  box(0, -0.12, SO + 0.05, E1O - WO + 0.2, 0.14, 0.1, 'plaster', 0xd2cab6), box(0, -0.12, NO - 0.05, E5O - WO + 0.2, 0.14, 0.1, 'plaster', 0xd2cab6),
  box(WO - 0.05, -0.12, 0, 0.1, 0.14, SO - NO, 'plaster', 0xd2cab6), box(E1O + 0.05, -0.12, 12.2, 0.1, 0.14, 6.1, 'plaster', 0xd2cab6),
  box(E2O + 0.05, -0.12, 2.3, 0.1, 0.14, 12.6, 'plaster', 0xd2cab6), box(E1O + 0.05, -0.12, -7.4, 0.1, 0.14, 6.8, 'plaster', 0xd2cab6),
  box(0.02, H + 0.35, -0.12, E1O - WO + 0.5, 0.22, SO - NO + 0.5, 'plaster', 0xd2cab6),
  { kind: 'gable', at: [0.02, H + 0.57, -0.12], size: [E1O - WO + 0.6, 3.0, SO - NO + 0.6], material: 'roof', tint: 0x5a5e5a },
  ...[12.2, -7.4].flatMap((z): FabricPart[] => [box(E1O - 0.4, H + 0.57, z, 0.5, 1.2, 3.2, 'plaster', 0xe0d8c4), { kind: 'gable', at: [E1O - 0.4, H + 1.77, z], size: [3.4, 0.9, 0.6], turn: 90, material: 'plaster', tint: 0xd2cab6 }]),
  box(-4.5, H + 1.2, 9.5, 0.7, 2.6, 0.7, 'brick', 0x8a5a44), box(-4.0, H + 1.2, -1.0, 0.7, 2.6, 0.7, 'brick', 0x8a5a44),
  box(3.5, H + 1.2, -7.0, 0.7, 2.4, 0.7, 'brick', 0x8a5a44), box(4.0, H + 1.2, 11.5, 0.7, 2.2, 0.7, 'brick', 0x8a5a44),

  /* the parade porch on the prospekt: a few stone steps up to a landing and the big double door (p. 149), its leaves standing open
     inwards, the iron canopy over it (photograph No. 21) */
  box(mid([E5O, 8.9]), G, -13.0, 8.9 - E5O, STAIR_FOOT - G, 4.2, 'stone', 0x8a8478),
  ...[0, 1, 2].map((k) => box(8.9 + 0.3 + k * 0.6, G, -13.0, 0.6, ((STAIR_FOOT - G) * (3 - k)) / 4, 4.0 - k * 0.2, 'stone', 0x8a8478)),
  box(E5O + 0.9, 1.75, -13.0, 1.9, 0.08, 2.6, 'iron', 0x3a3c3a),
  ...[-1, 1].map((s) => box(E5O + 1.75, 1.0, -13.0 + s * 1.2, 0.05, 0.75, 0.05, 'iron', 0x2a2a2c)),
  ...[-1, 1].map((s) => box(E5 + 0.38, STAIR_FOOT, FRONT + s * 0.74, 0.7, 2.6, 0.05, 'oak', 0x4a3424)),
  /* the vestibule (I, p. 149; photograph No. 23): the flight of nine steps between its balustrades, the landing and the galleries
     beside the flight at the upper floor, the little floor at the door; its walls in light paper with a small dark figure */
  ...stairParts,
  box(mid([P5 + 0.07, FLIGHT_W]), -0.04, mid([NI, C45[0]]), FLIGHT_W - P5 - 0.07, 0.04, C45[0] - NI, 'board', 0x7a6248),
  box(mid([FLIGHT_W, E5]), -0.04, mid([NI, FLIGHT_Z[0]]), E5 - FLIGHT_W, 0.04, FLIGHT_Z[0] - NI, 'board', 0x7a6248),
  box(mid([FLIGHT_W, E5]), -0.04, mid([FLIGHT_Z[1], C45[0]]), E5 - FLIGHT_W, 0.04, C45[0] - FLIGHT_Z[1], 'board', 0x7a6248),
  box(mid([FLIGHT_W, E5]), STAIR_FOOT - 0.2, mid(FLIGHT_Z), E5 - FLIGHT_W, 0.2, thick(FLIGHT_Z), 'stone', 0x6a645a),
  box(mid([FLIGHT_W, E5]), STAIR_FOOT, FLIGHT_Z[0] - 0.05, E5 - FLIGHT_W, -STAIR_FOOT - 0.04, 0.1, 'plaster', 0xddd6c4),
  box(mid([FLIGHT_W, E5]), STAIR_FOOT, FLIGHT_Z[1] + 0.05, E5 - FLIGHT_W, -STAIR_FOOT - 0.04, 0.1, 'plaster', 0xddd6c4),
  ...[FLIGHT_Z[0] - 0.05, FLIGHT_Z[1] + 0.05].map((z) => box(mid([FLIGHT_W, E5]), 0.9, z, E5 - FLIGHT_W, 0.06, 0.07, 'oak', 0x2a1a10)),
  ...room(P5 + 0.07, E5, NI, C45[0], { paper: 0xd8ceb0, mat: 'paper-emboss', floor: 'board', ceil: 'plaster', ceilTint: 0xeeeae0, trim: [['plaster', 0xe8e2d2, 0.14]], noFloor: true, y0: STAIR_FOOT,
    s: [door(D_I_V, 0.9)], n: N_WIN.filter((c) => c > P5).map(win), w: [door(-11.3, 0.7, 2.0)], e: [{ c: FRONT, w: 1.5, y0: STAIR_FOOT, y1: 1.35 }] }),
  /* the mirror in a black frame with its console straight before the stair, Avdeev's writing on the paper beside it; the Viennese
     sofa with its lattice seat in the right front corner, the guard's post, a spittoon by it; the oak letter box torn off the door
     lying at the door (p. 149) */
  box(P5 + 0.25, 0, FRONT, 0.36, 0.8, 0.9, 'oak', 0x1a1614), box(P5 + 0.1, 0.85, FRONT, 0.05, 1.7, 0.8, 'board', 0x1a1614),
  box(P5 + 0.13, 0.95, FRONT, 0.01, 1.5, 0.68, 'glass', undefined, 0.15),
  box(P5 + 0.09, 1.55, FRONT + 0.75, 0.005, 0.22, 0.5, 'paper', 0x5a5a6a),
  box(DIVAN[0], 0, DIVAN[1], 1.0, 0.42, 0.5, 'oak', 0x6a4a30), box(DIVAN[0], 0.42, DIVAN[1] - 0.22, 1.0, 0.45, 0.05, 'thatch', 0xb89a6a),
  cyl(DIVAN[0] + 0.75, 0, DIVAN[1] + 0.05, 0.28, 0.3, 'iron', 0x3a3a3a),
  box(E5 - 0.2, STAIR_FOOT, -13.75, 0.32, 0.22, 0.42, 'oak', 0x5a3a24, undefined, 30),
  leafZ(P5, -11.3, 0.68, 0x6a4a30, 2.0),

  /* the main walls between the rows of rooms, and the thin partitions */
  ...wallX(mid(C12), WI, E2O, thick(C12), [door(D_IX_XI, 0.9), door(D_IX_X, 0.9)], 'plaster', 0xddd6c4),
  ...wallX(mid(C23), WI, E2, thick(C23), [door(D_IX_XII, 1.1), door(D_IX_VII, 1.2, 2.6), { c: ARCH_C, w: ARCH_W, y0: 0, y1: ARCH_TOP }], 'plaster', 0xddd6c4),
  ...wallX(mid(C34), WI, E2O, thick(C34), [door(-7.0, 0.9), door(D_V_VII, 1.2, 2.6)], 'plaster', 0xddd6c4),
  ...wallX(mid(C45), WI, E5O, thick(C45), [door(-7.0, 0.9), door(D_I_V, 0.9), { c: -0.7, w: 0.9, y0: 1.0, y1: 2.2 }], 'plaster', 0xddd6c4),
  ...wallZ(P1A, C12[1], SI, 0.14, [], 'plaster', 0xddd6c4),
  ...wallZ(P1B, C12[1], SI, 0.14, [door(D_X_XIII, 0.9)], 'plaster', 0xddd6c4),
  ...wallZ(P2, C23[1], C12[0], 0.14, [], 'plaster', 0xddd6c4),
  ...wallZ(P3, C34[1], C23[0], 0.12, [], 'plaster', 0xddd6c4),
  ...wallZ(mid(P4), C45[1], C34[0], thick(P4), [], 'plaster', 0xddd6c4),
  ...wallZ(P4B, C45[1], C34[0], 0.14, [door(D_V_VI, 1.3, 2.6)], 'plaster', 0xddd6c4),
  ...wallZ(P5, NI, C45[0], 0.14, [door(-11.3, 0.7, 2.0)], 'board', 0x8a6a48),
  /* the arch between the hall and the drawing room, its broad moulded surround (photograph No. 29) */
  ...[-1, 1].map((s) => box(ARCH_C + s * (ARCH_W / 2 + 0.06), 0, C23[0] - 0.05, 0.16, ARCH_TOP, 0.1, 'plaster', 0xe8e2d2)),
  box(ARCH_C, ARCH_TOP, C23[0] - 0.05, ARCH_W + 0.28, 0.22, 0.1, 'plaster', 0xe8e2d2),
  box(ARCH_C, ARCH_TOP, C23[1] + 0.05, ARCH_W + 0.28, 0.22, 0.1, 'plaster', 0xe8e2d2),
  /* the doors that stay shut: to the passage room, the kitchen, II and the bath */
  leafX(D_IX_XII, mid(C23), 1.05, 0x5a3a24), leafX(-7.0, mid(C34), 0.85, 0x5a3a24), leafX(-7.0, mid(C45), 0.85, 0x5a3a24),

  /* the hall (VII, p. 155; photograph No. 29): thick embossed paper with a silver baguette, the white ceiling with flowers; two windows
     left of the door with tulle and portieres with pale yellow flowers and the big mirror between them; three big landscapes in
     wide gold frames (Lavrov, copies of Shishkin), the big palm by the back wall, the empty aquarium in the left front corner, the
     lady's writing desk by the second window with its green blotter and the mahogany armchair of the «modern» style */
  ...room(P3 + 0.06, E2, C34[1], C23[0], { paper: 0xc8c4b0, mat: 'paper-emboss', floor: 'parquet', ceil: 'plaster', ceilTint: 0xf4f2ec, trim: [['plaster', 0xf0ece2, 0.16], ['gilt', 0xc4c4c0, 0.045]],
    n: [door(D_V_VII, 1.2, 2.6)], s: [door(D_IX_VII, 1.2, 2.6), { c: ARCH_C, w: ARCH_W, y0: 0, y1: ARCH_TOP }], e: E_WIN23.filter((c) => c < C23[0]).map(win) }),
  cyl(-1.3, 0, -3.35, 0.55, 0.55, 'oak', 0x4a3020), { kind: 'cone', at: [-1.3, 0.55, -3.35], size: [1.5, 2.3, 1.5], material: 'foliage', tint: 0x3e6a32 },
  box(E2 - 0.22, 0, -0.8, 0.38, 0.82, 0.9, 'oak', 0x3a2618), box(E2 - 0.08, 0.82, -0.8, 0.05, 1.7, 0.8, 'gilt', 0xd8d8d8),
  box(E2 - 0.12, 0.9, -0.8, 0.01, 1.55, 0.68, 'glass', undefined, 0.15),
  box(DESK7[0], 0.742, DESK7[1], 0.42, 0.006, 0.64, 'paper', 0x3a6a3a),
  box(6.3, 0.73, 1.72, 0.5, 0.42, 0.36, 'glass', undefined, 0.06),
  ...E_WIN23.filter((c) => c < C23[0]).flatMap((c) => [-1, 1].map((s) => box(E2 - 0.1, 0.05, c + s * (WW / 2 + 0.12), 0.06, 3.1, 0.26, 'cloth', 0xd8c890))),

  /* the drawing room (VIII, p. 156; photograph No. 29): parquet, gold paper embossed as silk, the painted ceiling; two windows in the
     left wall with gilt cornices, the big mirror on its black marble console between them; the big writing desk under the arch with
     its dark green cloth; the ficus in the left back corner and another on the second window's sill; the soft sofa in green-gold
     silk in the front left corner with two armchairs and the octagonal table before it, Zakhvatkin's plaster group on it; the
     kerosene lamp behind the sofa; the tiger-coloured stand and the flower stand on the right; the cane couch from Tsarskoe Selo by
     the right wall with a mirror over it; five paintings; three birch chairs; in the front corner the table laid for the service
     (p. 144) */
  ...room(P2 + 0.07, E2, C23[1], C12[0], { paper: 0xcfb070, mat: 'paper-emboss', floor: 'parquet', ceil: 'plaster', ceilTint: 0xeee4cc, trim: [['plaster', 0xeee6d2, 0.16], ['gilt', 0xc9a85a, 0.045]],
    n: [{ c: ARCH_C, w: ARCH_W, y0: 0, y1: ARCH_TOP }], e: E_WIN23.filter((c) => c > C23[1]).map(win) }),
  box(E2 - 0.22, 0, 5.7, 0.45, 0.85, 1.0, 'stone', 0x141414), box(E2 - 0.08, 0.85, 5.7, 0.06, 2.1, 1.0, 'gilt', 0xc9a85a),
  box(E2 - 0.12, 0.95, 5.7, 0.01, 1.9, 0.86, 'glass', undefined, 0.15),
  ...E_WIN23.filter((c) => c > C23[1]).map((c) => box(E2 - 0.12, TOP + 0.05, c, 0.08, 0.12, WW + 0.5, 'gilt', 0xc9a85a)),
  cyl(6.3, 0, 3.2, 0.5, 0.5, 'oak', 0x5a3a24), { kind: 'dome', at: [6.3, 0.5, 3.2], size: [1.0, 1.1, 1.0], material: 'foliage', tint: 0x3a5a2a },
  cyl(E2 - 0.3, SILL, 7.0, 0.22, 0.2, 'brick', 0x8a4a2a), { kind: 'dome', at: [E2 - 0.3, SILL + 0.2, 7.0], size: [0.45, 0.45, 0.45], material: 'foliage', tint: 0x3a5a2a },
  box(OCTA[0], 0.72, OCTA[1], 0.34, 0.26, 0.16, 'plaster', 0xe8e2d4),
  cyl(6.42, 0, 8.2, 0.3, 1.25, 'gilt', 0x8a6a3a),
  box(P2 + 0.1, 1.35, 5.4, 0.04, 0.9, 0.9, 'gilt', 0xc9a85a), box(P2 + 0.13, 1.4, 5.4, 0.01, 0.78, 0.78, 'glass', undefined, 0.15),
  box(P2 + 0.3, 0, 7.4, 0.42, 0.75, 0.42, 'oak', 0x8a6a2a), box(P2 + 0.3, 0.75, 7.4, 0.46, 0.03, 0.46, 'marble', 0xeeeae2),

  /* the dining room (IX, p. 156—158; photograph No. 30): parquet, thick embossed brown paper with a vase in the pattern, the ceiling
     painted as oak, the oak table with carved legs drawn together under the chandelier, a dozen chairs with woven backs and two
     armchairs; the big light oak buffet left of the door; the fireplace with a mirror in the wall opposite and two forest landscapes
     by Voronkov, the Empress's wheeled chair by it; in the right wall the balcony door under an iron shutter and the window to the
     garden; the clock between them, two wicker baskets by the sill, the small oak cabinet, the trunk; two deer heads and a
     watercolour of a Pierrot over the cabinet */
  ...room(WI, P2 - 0.07, C23[1], C12[0], { paper: 0x7a5a3e, mat: 'paper-vase', floor: 'parquet', ceil: 'oak', ceilTint: 0x8a6a48, trim: [['oak', 0x4a3020, 0.14], ['gilt', 0x8a6a3a, 0.04]],
    n: [door(D_IX_XII, 1.1), door(D_IX_VII, 1.2, 2.6)], s: [door(D_IX_XI, 0.9), door(D_IX_X, 0.9)], w: [win(W_WIN[0]!), door(W_BALCONY, 1.1, 2.7)] }),
  box(DTAB.x, 0.76, DTAB.z, 3.04, 0.005, 1.34, 'cloth', 0xece6d8),
  ...[BUF.z - 0.75, BUF.z, BUF.z + 0.75].map((z) => box(BUF.x - 0.12, 1.3, z, 0.01, 1.15, 0.65, 'glass', undefined, 0.08)),
  box(HEARTH, 0.18, C12[0] - 0.5, 0.7, 0.12, 0.05, 'glass', undefined, 0.6),
  box(HEARTH, 1.25, C12[0] - 0.06, 1.3, 1.35, 0.06, 'oak', 0x3a2618), box(HEARTH, 1.33, C12[0] - 0.1, 1.15, 1.2, 0.02, 'glass', undefined, 0.12),
  box(WI + 0.04, 0, W_BALCONY, 0.05, 2.7, 1.1, 'iron', 0x5a6458), box(WI + 0.06, 1.3, W_BALCONY, 0.04, 0.18, 0.06, 'iron', 0x2a2a2c),
  ...[-1, 1].map((s) => box(WI + 0.1, 0.05, W_BALCONY + s * 0.68, 0.06, 2.9, 0.26, 'cloth', 0x3a3428)),
  ...[-1, 1].map((s) => box(WI + 0.1, 0.05, W_WIN[0]! + s * 0.74, 0.06, 3.0, 0.26, 'cloth', 0x3a3428)),
  cyl(WI + 0.35, 0, 3.85, 0.42, 0.4, 'thatch', 0xa8884a), cyl(WI + 0.35, 0, 4.6, 0.42, 0.4, 'thatch', 0xa8884a),
  { kind: 'cone', at: [WI + 0.35, 0.4, 3.85], size: [0.9, 1.3, 0.9], material: 'foliage', tint: 0x7a6a3a },
  box(WI + 0.06, 1.55, 5.55, 0.1, 0.55, 0.32, 'oak', 0x3a2618), box(WI + 0.12, 1.83, 5.55, 0.01, 0.2, 0.2, 'plaster', 0xf2eee4),
  box(WI + 0.04, 1.0, 5.55, 0.03, 0.4, 0.5, 'fresco', 0x1a1a1e),
  box(WI + 0.27, 0.98, 3.25, 0.35, 0.12, 0.6, 'iron', 0xb8b8b0),
  box(WI + 0.06, 1.7, 2.95, 0.3, 0.35, 0.25, 'timber', 0x6a5040), box(WI + 0.06, 1.7, 3.55, 0.3, 0.35, 0.25, 'timber', 0x6a5040),
  box(TRUNK[0], 0, TRUNK[1], 0.58, 0.27, 0.71, 'cloth', 0x1c1c1e), box(TRUNK[0], 0.27, TRUNK[1], 0.6, 0.02, 0.73, 'iron', 0x3a3a3a),
  box(TRUNK[0] + 0.05, 0, TRUNK[1] - 0.6, 0.3, 0.06, 0.4, 'oak', 0xb89a6a),

  /* the Grand Duchesses' room (X, p. 162—163; photograph No. 28): brown linoleum in checks, light silvery paper with pinkish-green
     flowers under a gold border, the pink ceiling, two stoves painted pink in the back corners (R-17: the door's corners, flat as in
     photograph No. 28), the chandelier as a flowering
     branch; the window opposite the door, the white blind rolled up on the sill, the Emperor's soft sand-coloured plaid hung on it;
     the trumeau in the right front corner; along the right wall the green screen with a bouquet and a bird, the chairs in red
     cretonne, two armchairs with linen covers embroidered in red thread facing the mirror; the flower stand in the front left
     corner; the table with the casket and the icon by the left wall; the high black stand with three books in the back left corner */
  ...room(P1A + 0.07, P1B - 0.07, C12[1], SI, { paper: 0xd6d4ca, mat: 'paper-sprig', floor: 'tile', floorTint: 0x6a4a34, ceil: 'plaster', ceilTint: 0xe8c4c0, trim: [['plaster', 0xeee6e0, 0.18], ['board', 0x3a5a3a, 0.03], ['gilt', 0xc9a85a, 0.09]],
    n: [door(D_IX_X, 0.9)], s: [win(S_WIN[2]!)], e: [door(D_X_XIII, 0.9)] }),
  ...stoveFlat(P1A + 0.07, C12[1] + 0.07, 1, 1, 0xe0b4b0), ...stoveFlat(P1B - 0.07, C12[1] + 0.07, -1, 1, 0xe0b4b0),
  box(S_WIN[2]! + 0.52, 0.45, SI - 0.12, 0.34, 2.35, 0.05, 'cloth', 0xc8b48a), cyl(S_WIN[2]! - 0.2, SILL, SI - 0.25, 0.06, 0.05, 'cloth', 0xf2eee4),
  box(P1A + 0.15, 0.8, SI - 0.4, 0.01, 1.4, 0.45, 'glass', undefined, 0.15),
  ...screenX(P1A + 0.2, 10.62),
  box(KTAB[0], 0.766, KTAB[1] + 0.25, 0.32, 0.08, 0.26, 'cloth', 0x2e5a3a),
  cyl(TUMBA[0], 0.9, TUMBA[1], 0.04, 0.09, 'plaster', 0xf2eee4),

  /* the parents' and Alexei's room (XIII, p. 164—166; photograph No. 27): pale straw striped paper under a broad wavy frieze with
     flowers; two windows in the right outer wall (the lane) and two in the front wall (the prospekt), the one by the front left
     corner with only its summer frame and an iron grille behind it; Alexei's polished board right by the door jamb, the high flower
     stand with a red glass lamp in the corner, the folded card table; the office desk in the pier between the right windows with its
     green cloth and a bronze lamp under a home-made blue shade; the dressing table with its mirror in the right front corner, the
     étagère between the front windows with the round painted table and the small oak table beside it; the walnut wardrobe in the
     front left corner, the green screen with a flower, the marble washstand, the night table, a mat and a stool; the small round
     table in the left back corner; three oak chairs and one in red cretonne */
  ...room(P1B + 0.07, E1, C12[1], SI, { paper: 0xd8c890, mat: 'paper-stripe', floor: 'parquet', ceil: 'plaster', ceilTint: 0xf2eee4, trim: [['plaster', 0xf2eee4, 0.14], ['paper-sprig', 0xd8c890, 0.34]],
    s: S_WIN.filter((c) => c > P1B).map(win), e: E_WIN13.map(win), w: [door(D_X_XIII, 0.9)] }),
  box(P1B + 0.12, 0, D_X_XIII + 0.85, 0.04, 0.92, 0.58, 'oak', 0x9a7448, undefined, 8),
  cyl(P1B + 0.3, 1.0, SI - 0.3, 0.09, 0.11, 'glass', 0xc83030),
  box(3.6, 0, SI - 0.08, 0.9, 0.78, 0.1, 'oak', 0x2e5a3a),
  box(PDESK[0], 0.763, PDESK[1], 1.2, 0.004, 0.6, 'cloth', 0x2e5a3a),
  cyl(PDESK[0] - 0.45, 0.77, PDESK[1] + 0.15, 0.12, 0.38, 'bronze', 0x8a6a3a), { kind: 'cone', at: [PDESK[0] - 0.45, 1.15, PDESK[1] + 0.15], size: [0.34, 0.22, 0.34], material: 'cloth', tint: 0x2a3a8a },
  box(PDESK[0] + 0.4, 0.77, PDESK[1], 0.32, 0.04, 0.32, 'oak', 0x3a2618),
  box(E1 - 0.11, 0.85, SI - 0.45, 0.01, 0.75, 0.66, 'glass', undefined, 0.15),
  box(6.85, 0.5, 12.9, 0.5, 0.02, 0.5, 'cloth', 0xd8d0b8, undefined, facing([6.85, 12.9], CANDLES)),
  box(6.6, 0, C12[1] + 0.12, 0.9, 1.5, 0.04, 'iron', 0x4a7a4a),
  box(5.7, 0, C12[1] + 0.85, 0.9, 0.01, 0.6, 'thatch', 0xb89a6a), box(5.7, 0, C12[1] + 0.85, 0.3, 0.35, 0.3, 'oak', 0x6a4a30),
  /* the beds: the parents' two and Alexei's (taken away before the inventory: their kind is not described) — R-16: clutter of furniture.ts */

  /* Demidova's room (XI, p. 159): dark grey paper, the ceiling and the door yellowish white, a green chandelier with three lamps; two
     windows opposite the door with green half-curtains; in the left front corner the round dark brown table on six legs and a small
     round table, three oak chairs and a soft armchair of the drawing room's set; in the right corner Alexei's two hangers */
  ...room(WI, P1A - 0.07, C12[1], SI, { paper: 0x5e5e5a, mat: 'paper-emboss', floor: 'board', floorTint: 0x7a6248, ceil: 'plaster', ceilTint: 0xeae4d0, trim: [['plaster', 0xeae4d0, 0.14]],
    s: S_WIN.filter((c) => c < P1A).map(win), n: [door(D_IX_XI, 0.9)] }),
  ...S_WIN.filter((c) => c < P1A).map((c) => box(c, 1.9, SI - 0.1, WW, 0.95, 0.04, 'cloth', 0x3a5a3a)),
  ...[-0.22, 0.22].map((dz) => box(WI + 0.3, 0, SI - 0.4 + dz, 0.06, 1.75, 0.06, 'oak', 0x4a3020)),
  box(WI + 0.3, 1.75, SI - 0.4, 0.3, 0.05, 0.5, 'bronze', 0x8a6a3a),

  /* the hall of the entrance (V, p. 151—152): walls in grey oil paint; the pine wardrobe in the right back corner with the owner's
     Saltykov-Shchedrin, the hanger with ten hooks by the wall and the stuffed brown bear with its cub before it, the stove in the
     right corner, the rolled half-silk portiere; the window into II in the back wall; the box of cut hair at the mouth of the stove
     left of the door to the hall */
  /* R-17: the grey oil paint a shade lighter, as a painted wall reads under the light of the doors (the scene has no paint of its own:
     the plaster carries it) */
  ...room(P4[1], P4B - 0.07, C45[1], C34[0], { paper: 0x9a9a94, mat: 'plaster', floor: 'board', floorTint: 0x8a7a5a, ceil: 'plaster', ceilTint: 0xe8e4da, frieze: 0xe0dcd2,
    n: [door(D_I_V, 0.9), { c: -0.7, w: 0.9, y0: 1.0, y1: 2.2 }], s: [door(D_V_VII, 1.2, 2.6)], e: [door(D_V_VI, 1.3, 2.6)] }),
  box(-0.93, 0, C45[1] + 0.38, 1.42, 2.13, 0.71, 'oak', 0xc8b070),
  /* R-17: the pine cupboard «окрашенный свѣтло-желтой краской» as a cupboard of its kind: a plinth, a cornice, two doors in panels with
     their knobs; on its top what the inventory found there — the head of a camp bed, the rolled runner «тигроваго цвѣта съ красной
     каймой», the umbrella stand of the front door (p. 152) */
  box(-0.93, 0, C45[1] + 0.385, 1.46, 0.1, 0.73, 'oak', 0xb09858), box(-0.93, 2.13, C45[1] + 0.39, 1.5, 0.08, 0.75, 'oak', 0xb09858),
  ...[-1, 1].flatMap((s): FabricPart[] => [
    box(-0.93 + s * 0.355, 0.16, C45[1] + 0.74, 0.62, 1.88, 0.012, 'oak', 0xd0b878),
    box(-0.93 + s * 0.355, 0.3, C45[1] + 0.746, 0.46, 0.66, 0.008, 'oak', 0xbca464), box(-0.93 + s * 0.355, 1.1, C45[1] + 0.746, 0.46, 0.8, 0.008, 'oak', 0xbca464),
    box(-0.93 + s * 0.06, 1.0, C45[1] + 0.76, 0.025, 0.06, 0.025, 'bronze', 0x8a6a3a)]),
  box(-1.25, 2.21, C45[1] + 0.35, 0.72, 0.2, 0.08, 'cloth', 0x9a9070, undefined, 6), box(-1.25, 2.21, C45[1] + 0.31, 0.74, 0.03, 0.04, 'oak', 0x8a6e4a),
  /* (a rolled part is lifted by half its length: `at` is set so the roll lies on the top at 2.21) */
  { kind: 'cylinder', at: [-0.62, 2.29 - 0.41, C45[1] + 0.45], size: [0.16, 0.82, 0.16], roll: 90, material: 'cloth', tint: 0xb8862e },
  ...[-1, 1].map((e): FabricPart => ({ kind: 'cylinder', at: [-0.62 + e * 0.4, 2.29 - 0.015, C45[1] + 0.45], size: [0.166, 0.03, 0.166], roll: 90, material: 'cloth', tint: 0x9a2a22 })),
  box(-0.4, 2.21, C45[1] + 0.22, 0.3, 0.12, 0.12, 'iron', 0x4a4a46),
  box(P4[1] + 0.06, 1.75, -8.1, 0.08, 0.12, 1.45, 'oak', 0x3a2418), ...[-0.6, -0.2, 0.2, 0.6].map((dz) => box(P4[1] + 0.12, 1.6, -8.1 + dz, 0.12, 0.2, 0.03, 'iron', 0x2a2a2c)),
  /* R-17: the hanger has ten hooks (p. 152): six more between the four */
  ...[-0.67, -0.4, -0.13, 0.13, 0.4, 0.67].map((dz) => box(P4[1] + 0.12, 1.62, -8.1 + dz, 0.1, 0.16, 0.025, 'iron', 0x2a2a2c)),
  { kind: 'dome', at: [-1.05, 0, -7.9], size: [0.7, 1.55, 0.55], material: 'cloth', tint: 0x4a3424 }, { kind: 'dome', at: [-1.05, 1.4, -7.78], size: [0.38, 0.4, 0.38], material: 'cloth', tint: 0x4a3424 },
  { kind: 'dome', at: [-0.55, 0, -7.55], size: [0.35, 0.7, 0.3], material: 'cloth', tint: 0x5a4430 },
  /* R-17: the bear made readable as one: its stand, the hind legs, the forelegs held out as such bears stood in a hall, the muzzle and the
     ears; the cub likewise (the pose is not described: ours) */
  box(-1.05, 0, -7.85, 0.8, 0.06, 0.7, 'oak', 0x3a2418),
  ...[-1, 1].flatMap((s): FabricPart[] => [
    { kind: 'dome', at: [-0.98, 0.04, -7.86 + s * 0.16], size: [0.32, 0.4, 0.24], material: 'cloth', tint: 0x3e2c1e },
    { kind: 'cylinder', at: [-0.76, 1.02, -7.86 + s * 0.2], size: [0.13, 0.4, 0.13], roll: -70, turn: -s * 20, material: 'cloth', tint: 0x4a3424 },
    { kind: 'dome', at: [-1.04, 1.74, -7.8 + s * 0.12], size: [0.06, 0.09, 0.09], material: 'cloth', tint: 0x3a2818 },
    { kind: 'dome', at: [-0.57, 0.68, -7.55 + s * 0.06], size: [0.04, 0.05, 0.05], material: 'cloth', tint: 0x4a3424 }]),
  { kind: 'dome', at: [-0.86, 1.46, -7.78], size: [0.2, 0.13, 0.16], material: 'cloth', tint: 0x5a4430 }, box(-0.77, 1.53, -7.78, 0.03, 0.035, 0.05, 'iron', 0x141414),
  { kind: 'dome', at: [-0.45, 0.5, -7.55], size: [0.14, 0.1, 0.12], material: 'cloth', tint: 0x6a5038 },
  ...stove(P4[1] + 0.4, C34[0] - 0.4, 0xd8d4cc, 1, -1),
  box(P4[1] + 0.12, 0, -6.1, 0.12, 2.4, 0.25, 'cloth', 0x8a3a3a),
  /* R-17: «налѣво отъ ведущей въ залъ двери, въ углу, около устья герметически закрывающейся печки» (p. 152): the hall of the entrance
     has a second stove only by its mouth — the cast iron door in the wall left of the door to the hall, the stove behind it warming the
     hall (the hall's own inventory names none, p. 155: ours); the illustrated paper and the newspapers lying by it */
  box(2.6, 0.28, C34[0] - 0.02, 0.4, 0.4, 0.03, 'iron', 0x2a2826), box(2.6, 0.31, C34[0] - 0.04, 0.33, 0.33, 0.02, 'iron', 0x3a3632),
  box(2.6, 0.12, C34[0] - 0.03, 0.26, 0.1, 0.02, 'iron', 0x2a2826), box(2.75, 0.45, C34[0] - 0.06, 0.03, 0.04, 0.05, 'iron', 0x5a5650),
  box(2.5, 0.004, C34[0] - 0.75, 0.3, 0.006, 0.4, 'paper', 0xe8e2d0, undefined, 18), box(2.6, 0.01, C34[0] - 1.05, 0.42, 0.006, 0.3, 'paper', 0xd8d0bc, undefined, -12),
  box(2.4, 0.016, C34[0] - 1.0, 0.38, 0.006, 0.28, 'paper', 0xe0d8c6, undefined, 40),

  /* the commandant's room (VI, p. 152—155; Storozhev, p. 143, 146): the floor painted as parquet, thick paper like embossed leather
     the colour of dates in a gold baguette, the patterned ceiling; two windows opposite the door «на улицу к церкви Вознесения»;
     the stove right of the door painted like the ceiling and the linden cupboard by it; the black Warsaw iron bed by the right wall;
     the cabinet piano by Schröder under its canvas cover in the right corner; the card table with green cloth between the windows,
     the wall telephone; the triangular yellow table in the corner; the big Turkish divan by the left wall and the glazed bookcase
     beside it; railway photographs and a big deer head on the walls; the oak dining table under black oilcloth, four birch chairs */
  ...room(P4B + 0.07, E1, C45[1], C34[0], { paper: 0x9a6a3a, mat: 'paper-emboss', floor: 'parquet', floorTint: 0x8a6a48, ceil: 'plaster', ceilTint: 0xe0d4b8, trim: [['plaster', 0xe4dac4, 0.14], ['gilt', 0xc9a85a, 0.045]],
    w: [door(D_V_VI, 1.3, 2.6)], e: E_WIN4.map(win) }),
  ...stove(P4B + 0.45, C34[0] - 0.45, 0xc8a878, 1, -1, 'plaster'),
  cyl(E1 - 0.55, 0.77, -7.05, 0.12, 0.4, 'bronze', 0x8a6a3a),
  { kind: 'cone', at: [E1 - 0.55, 1.17, -7.05], size: [0.34, 0.22, 0.34], material: 'cloth', tint: 0xf0ece2 },
  box(E1 - 0.35, 0, C45[1] + 0.35, 0.5, 0.78, 0.5, 'oak', 0xd8b84a, undefined, 45),
  box(3.75, 0.9, C45[1] + 0.48, 1.0, 1.0, 0.01, 'glass', undefined, 0.1),
  box(3.75, 0.95, C45[1] + 0.3, 0.95, 0.9, 0.25, 'books'),
  ...pictureZ(P4B + 0.09, 1.8, -9.7, 0.5, 0.35, 1, 0x1a1614, 0x8a8a84), ...pictureZ(P4B + 0.09, 1.8, -6.4, 0.5, 0.35, 1, 0x1a1614, 0x8a8a84),
  box(P4B + 0.12, 2.75, -7.1, 0.25, 0.4, 0.3, 'cloth', 0x6a4a30), box(P4B + 0.3, 3.0, -7.1, 0.05, 0.5, 0.8, 'timber', 0x7a6a50),
  box(C6TAB[0], 0.76, C6TAB[1], 1.64, 0.005, 0.94, 'cloth', 0x141414),
  /* the rooms closed to the walk: the passage room (XII) with its way down «a huge cupboard» (p. 159), the kitchen (XIV), II with the
     bath and the lavatory (p. 150—151) */
  ...room(WI, P3 - 0.06, C34[1], C23[0], { paper: 0x8a8a86, mat: 'plaster', floor: 'tile', floorTint: 0x6a4a34, ceil: 'plaster', ceilTint: 0xd8d4cc, frieze: 0xd8d4cc,
    s: [door(D_IX_XII, 1.1)], n: [door(-7.0, 0.9)], w: W_WIN.filter((c) => c > C34[1] && c < C23[0]).map(win) }),
  ...room(WI, P4[0], C45[1], C34[0], { paper: 0xc8c4b8, mat: 'plaster', floor: 'board', floorTint: 0x7a6a50, ceil: 'plaster', ceilTint: 0xe0dcd0, frieze: 0xe0dcd0,
    s: [door(-7.0, 0.9)], n: [door(-7.0, 0.9)], w: [win(W_WIN[3]!)] }),
  ...room(WI, P5 - 0.07, NI, C45[0], { paper: 0x5a5a5c, mat: 'paper-stripe', floor: 'board', floorTint: 0x6a5a48, ceil: 'plaster', ceilTint: 0xd8d4cc, frieze: 0xd8d4cc,
    s: [door(-7.0, 0.9), { c: -0.7, w: 0.9, y0: 1.0, y1: 2.2 }], n: N_WIN.filter((c) => c < P5).map(win), e: [door(-11.3, 0.7, 2.0)] }),
  /* the bath (III) in its own wing towards the garden, two storeys like the house (the plan of the upper floor) */
  box(-10.0, G, -12.85, 2.6, H + 0.2 - G, 4.2, 'plaster', PLASTER), box(-11.32, 1.2, -12.85, 0.02, 1.0, 0.5, 'glass', undefined, 0.2),
  { kind: 'gable', at: [-10.0, H + 0.2, -12.85], size: [2.8, 1.0, 4.4], material: 'roof', tint: 0x5a5e5a },

  /* the terrace on the garden by the lane (the plan; photograph No. 22): its deck, the posts, the balcony over it at the upper floor
     under its own roof, the carved boards of its rails */
  box(-10.55, G, 10.2, 3.7, 0.15, 10.0, 'board', 0x7a6a52),
  ...[5.4, 7.8, 10.2, 12.6, 15.0].flatMap((z) => [box(-12.3, G + 0.15, z, 0.14, -G - 0.15, 0.14, 'timber', 0x6a5a44), box(-12.3, 0, z, 0.12, 2.75, 0.12, 'timber', 0x6a5a44)]),
  box(-10.55, -0.14, 10.2, 3.8, 0.14, 10.1, 'board', 0x7a6a52),
  box(-12.3, 0, 10.2, 0.05, 0.95, 9.9, 'board', 0xb8a888), box(-10.55, 0, 15.15, 3.6, 0.95, 0.05, 'board', 0xb8a888), box(-10.55, 0, 5.25, 3.6, 0.95, 0.05, 'board', 0xb8a888),
  box(-10.55, 2.75, 10.2, 4.0, 0.08, 10.4, 'roof', 0x5a5e5a),
  box(-12.3, 2.35, 10.2, 0.04, 0.35, 9.9, 'board', 0xd8ccb0),
  box(-12.3, G + 0.15, 10.2, 0.05, 0.9, 9.8, 'board', 0x7a6a52),

  /* the fences of 1918 (p. 119; photographs No. 33—35; the plan of the site): the inner one close to the walls on the prospekt and the
     lane, over the windows; the outer one round the house, the yard and the garden, with its gate and its wicket on the prospekt,
     the corner cut where the chapel stands; the guards' booths at its corners and the old booth between the house and the inner
     fence */
  /* R-16: both fences are of upright boards (photographs No. 33 and 34; «двойнымъ дощатымъ заборомъ», p. 143), drawn as the clutter
     `plank-fence` along the lines below (FENCES); here stand their posts, the outer fence's gate in its two leaves and the board over the
     wicket */
  ...[-10.4, -4, 2.4, 8.8, 15.2].map((z) => box(11.1, G, z, 0.12, INNER_H + 0.05, 0.12, 'timber', 0x5a5040)),
  box(15.1, G + 2.3, -17.0, 0.14, 2.3, 1.0, 'board', FENCE2),
  box(16.4, G, -2.6, 1.2, 2.4, 1.2, 'board', 0x6a6050), { kind: 'gable', at: [16.4, G + 2.4, -2.6], size: [1.4, 0.5, 1.4], material: 'roof', tint: 0x4a4a46 },
  box(16.4, G, 11.6, 1.2, 2.4, 1.2, 'board', 0x6a6050), { kind: 'gable', at: [16.4, G + 2.4, 11.6], size: [1.4, 0.5, 1.4], material: 'roof', tint: 0x4a4a46 },
  box(9.9, G, 15.95, 0.9, 2.3, 0.9, 'board', 0x5a5244), { kind: 'gable', at: [9.9, G + 2.3, 15.95], size: [1.0, 0.4, 1.0], material: 'roof', tint: 0x4a4a46 },
  /* the chapel at the corner of the prospekt and the lane, outside the outer fence (the plan of the site: «часовня») */
  box(14.25, G, 15.6, 1.8, 3.4, 1.8, 'plaster', 0xf0ead8), { kind: 'pyramid', at: [14.25, G + 3.4, 15.6], size: [2.0, 1.2, 2.0], material: 'roof', tint: 0x3a5a4a },
  cyl(14.25, G + 4.6, 15.6, 0.3, 0.5, 'plaster', 0xf0ead8), { kind: 'dome', at: [14.25, G + 5.1, 15.6], size: [0.45, 0.5, 0.45], material: 'gilt' },
  /* the house's own fence on the street line with its gate and wicket into the yard, the gate leaves open (p. 117; the plan of the
     site: «калитка», «ворота»; Storozhev went in «через ворота во двор», p. 143). R-17: it is no fence of boards — photograph No. 36
     («Ворота и калитка при домѣ Ипатьева», l. 143 of the copy) shows a wall of plastered masonry, white like the house, the wicket a
     doorway in it, the gate between two piers, a coping along the top set with a row of small merlons; the wall, the piers and the
     coping here follow it, their measures by eye */
  box(7.35, G, -17.55, 0.38, 3.2, 4.1, 'plaster', PLASTER), box(7.35, G + 2.3, -20.1, 0.38, 0.9, 1.0, 'plaster', PLASTER),
  box(7.35, G + 3.2, -18.05, 0.5, 0.1, 5.1, 'plaster', 0xd6cfbd), box(7.35, G + 3.3, -18.05, 0.42, 0.06, 5.0, 'plaster', 0xd6cfbd),
  ...Array.from({ length: 12 }, (_, i) => box(7.35, G + 3.36, -20.35 + i * 0.42, 0.24, 0.16, 0.2, 'plaster', 0xd6cfbd)),
  box(7.35, G + 2.25, -20.1, 0.44, 0.06, 1.1, 'plaster', 0xd6cfbd),
  /* (the gate's two leaves, standing open, are of upright boards: clutter `plank-fence`, FENCES.leaves) */
  box(7.35, G, -24.1, 0.5, 3.4, 0.5, 'plaster', PLASTER), box(7.35, G, -20.6, 0.5, 3.4, 0.5, 'plaster', PLASTER),
  ...[-24.1, -20.6].flatMap((z): FabricPart[] => [box(7.35, G + 3.4, z, 0.6, 0.1, 0.6, 'plaster', 0xd6cfbd), box(7.35, G + 3.5, z, 0.36, 0.18, 0.36, 'plaster', 0xd6cfbd)]),
  /* the buildings of the site (the plan of the site): the two-storey stone services along the yard, the wooden services with a
     stone cellar and the board gazebo by the garden, the canopies on wooden posts, the one-storey stone bath and laundry */
  { kind: 'box', at: [-4.9, G, -28.2], size: [24.4, 7.0, 8.6], material: 'plaster', tint: 0xd2c8ae, dress: { style: 'manor', floors: 2, bays: 9, roof: 'hip', roofMaterial: 'roof' } },
  { kind: 'box', at: [-20.1, G, -15.6], size: [6.4, 3.4, 9.8], material: 'log', tint: 0x7a5a3a, dress: { style: 'rus-wood', floors: 1, bays: 3, roof: 'gable', roofMaterial: 'shingle' } },
  box(-20.1, G, -9.45, 6.2, 2.5, 2.1, 'board', 0x8a7a5a), { kind: 'gable', at: [-20.1, G + 2.5, -9.45], size: [6.4, 0.8, 2.3], material: 'shingle', tint: 0x6a5a44 },
  ...[[-16.6, -23.2], [-16.6, -17.0], [-16.6, -11.0], [-11.4, -23.2], [-11.4, -17.0]].map(([x, z]) => box(x!, G, z!, 0.18, 3.0, 0.18, 'timber', 0x5a4a38)),
  box(-14.0, G + 3.0, -17.1, 5.8, 0.1, 12.6, 'shingle', 0x6a5a44),
  { kind: 'box', at: [-36.2, G, -17.75], size: [11.0, 3.6, 5.3], material: 'plaster', tint: 0xd8ccb4, dress: { style: 'plain', floors: 1, bays: 4, roof: 'hip', roofMaterial: 'roof' } },
  ...[[-30.5, -20.2], [-30.5, -16.6], [-23.4, -20.2], [-23.4, -16.6]].map(([x, z]) => box(x!, G, z!, 0.16, 2.8, 0.16, 'timber', 0x5a4a38)),
  box(-27.0, G + 2.8, -18.4, 7.6, 0.1, 4.2, 'shingle', 0x6a5a44),
  /* the fence between the yard and the garden with its wicket (the plan of the site: «калитка со двора в сад») */
  box(-18.8, G, -10.75, 9.0, 2.4, 0.1, 'board', 0x8a7c64), box(-10.9, G, -10.75, 4.4, 2.4, 0.1, 'board', 0x8a7c64),

  /* the street: the Voznesensky prospekt and the lane, the houses across them, Popov's house where the outer guard lived (p. 124) */
  box(-10, G, 32, 18, 7.2, 12, 'plaster', 0xc8b89a), box(-10, G + 7.2, 32, 18.4, 0.25, 12.4, 'plaster', 0xb0a080),
  { kind: 'gable', at: [-10, G + 7.45, 32], size: [12.6, 2.4, 18.6], turn: 90, material: 'roof', tint: 0x5a5e5a },
  { kind: 'box', at: [47, G, 2], size: [14, 7.5, 12], material: 'plaster', tint: 0xd8c8a4, dress: { style: 'manor', floors: 2, bays: 7, roof: 'hip', roofMaterial: 'roof' } },
  { kind: 'box', at: [47, G, 24], size: [16, 7, 11], material: 'brick', tint: 0xa06a50, dress: { style: 'tenement', floors: 2, bays: 8, roof: 'hip', roofMaterial: 'roof' } },
  { kind: 'box', at: [12, G, 31], size: [12, 6.4, 10], material: 'log', tint: 0x7a5a3a, dress: { style: 'rus-wood', floors: 2, bays: 5, roof: 'gable', roofMaterial: 'roof' } },
  { kind: 'box', at: [-34, G, 31], size: [12, 6, 10], material: 'log', tint: 0x6a4e34, dress: { style: 'rus-wood', floors: 1, bays: 5, roof: 'gable', roofMaterial: 'shingle' } },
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
].map(([x, z, t, y]): [number, number, number, number] =>
  /* clear of the booths, the chapel, the wicket and the cab: a passer-by who would stand in one steps a pace out into the street */
  [[16.4, -2.6], [16.4, 11.6], [14.25, 15.6], [16.35, -17.0], [22.5, -6.5], [22.5, -8.6]].some(([bx, bz]) => Math.hypot(x - bx!, z - bz!) <= 1.6) ? [Math.round((x + 2.4) * 100) / 100, z, t, y] : [x, z, t, y]);
const IZV: [number, number, number, number] = [22.5, -6.5, 180, G];
const inShafts = ([x, z, t]: [number, number, number, number]): [number, number, number, number] =>
  [x - Math.sin((t * Math.PI) / 180) * 2.05, z - Math.cos((t * Math.PI) / 180) * 2.05, t, G];

/** sections of the board fence (`plank-fence`, 2 m long and 4 m high at scale 1) set along a straight run from a to b, so that they meet
 *  end to end and the last ends at b; the boards of a run stand across it */
const run = (a: [number, number], b: [number, number], h: number): At[] => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), w = 2 * (h / 4), n = Math.max(1, Math.ceil(len / w)), turn = (Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180) / Math.PI;
  return Array.from({ length: n }, (_, i): At => {
    const t = n === 1 ? 0.5 : (w / 2 + (i * (len - w)) / (n - 1)) / len;
    return [Math.round((a[0] + (b[0] - a[0]) * t) * 100) / 100, Math.round((a[1] + (b[1] - a[1]) * t) * 100) / 100, Math.round(turn), G];
  });
};
const FENCES = {
  /* the inner fence close to the walls on the prospekt and the lane (the lines of R-15's boxes) */
  inner: [...run([11.0, -10.6], [11.0, 16.6], INNER_H), ...run([-12.6, 16.6], [11.0, 16.6], INNER_H), ...run([8.75, -10.6], [11.0, -10.6], INNER_H), ...run([-12.6, 15.3], [-12.6, 16.6], INNER_H)],
  /* the outer fence round the house, the yard and the garden, broken by the gate (z −24.2…−20.6) and the wicket (−17.2…−16.5) on the prospekt */
  outer: [...run([15.1, -31.0], [15.1, -24.2], OUTER_H), ...run([15.1, -20.6], [15.1, -17.2], OUTER_H), ...run([15.1, -16.6], [15.1, 13.4], OUTER_H),
    ...run([15.1, 13.4], [13.0, 13.4], OUTER_H), ...run([13.0, 13.4], [13.0, 17.6], OUTER_H), ...run([13.0, 17.6], [-41.2, 17.6], OUTER_H),
    ...run([-41.2, 17.6], [-41.2, -32.6], OUTER_H), ...run([-41.2, -32.6], [15.2, -32.6], OUTER_H)],
  /* its gate in two leaves of the same boards, shut, a little lower than the fence (R-15's leaf, z −24.2…−20.6) */
  gate: run([15.1, -24.2], [15.1, -20.6], 4.3),
  /* R-17: the two leaves of the house's own gate, standing open (they were boxes of boards lying flat): 1.5 m by 3 m of upright boards */
  leaves: [[8.2, -20.65, 0, G], [8.2, -23.95, 0, G]] as At[],
};

const clutter: Scatter[] = [
  { kind: 'chandelier', at: [[DTAB.x, DTAB.z, 0, H - 1.05], [mid([P2, E2]), mid([C23[1], C12[0]]), 0, H - 1.05], [mid([P3, E2]), mid([C34[1], C23[0]]), 0, H - 1.05]], scale: 0.3,
    note: yes('Электрические люстры столовой, гостиной и зала.', at('sokolov1925', 'с. 155—156 (опись Наметкина: «большая электрическая люстра», «люстра с девятью свечами»)')) },
  { kind: 'chandelier', at: [[mid([P1A, P1B]), mid([C12[1], SI]), 0, H - 0.85], [mid([P1B, E1]), mid([C12[1], SI]), 0, H - 0.85]], scale: 0.24,
    note: once('Люстры в комнате великих княжон и в комнате родителей.', 'У княжон — «электрическая люстра в виде цветочной ветки с тремя лампочками» (Соколов, с. 162); её форму движок не даёт — стоит общая люстра 1910-х. Люстра в комнате родителей в описи не названа — наше допущение.', at('sokolov1925', 'с. 162')) },
  { kind: 'stander', at: STREET,
    note: ours('Прохожие на Вознесенском проспекте и у церкви Вознесения.', 'Город живёт своей жизнью: воскресный вечер, народ у церкви; в апреле, когда царя привезли к дому, «около дома стал собираться народ» и его разогнали (Соколов, с. 115). Кто был на улице в этот вечер, не записано: число, места и одежда — наши, по облику городской толпы 1917—1918 годов.', at('sokolov1925', 'с. 115')) },
  { kind: 'droshky', at: [IZV],
    note: once('Извозчичьи дрожки на проспекте.', 'Бедекер, 1914: извозчик от вокзала в город — 35—50 копеек, ночью 50—70 (с. 260). Вид дрожек и место — наши.', at('baedeker1914', 'с. 260')) },
  { kind: 'horse', at: [inShafts(IZV)],
    note: ours('Лошадь извозчика в оглоблях.', 'Масть и место — допущение.') },
  { kind: 'woodpile', at: [[-14.2, -21.6, 0, G], [-12.6, -14.2, 8, G]], scale: 0.9,
    note: once('Дрова под навесом во дворе.', 'Дрова для колонки ванной и для кухонной плиты есть в описи Наметкина (Соколов, с. 151, 162); навес на деревянных столбах у двора — на плане усадебного места; поленница под ним — наша.', at('sokolov1925', `с. 151, 162; ${SITE}`)) },
  { kind: 'bench', at: [[-20.5, -2, 90, G], [-27, 8, 90, G]],
    note: ours('Скамьи в саду.', 'Семья гуляла в саду «минут 30—40» около полудня (охранник Суетин, Соколов, с. 120), царица выходила к крыльцу или сидела возле сына в коляске (Медведев, с. 130). Скамей в протоколах нет — допущение.', at('sokolov1925', 'с. 120, 130')) },
  { kind: 'lantern', at: [[19.0, -20, 0, G], [19.0, 4, 0, G], [37.5, -10, 0, G], [37.5, 16, 0, G]],
    note: ours('Фонари на проспекте.', 'Уличное освещение Екатеринбурга 1918 года по источникам не сверено: фонари — наше допущение.') },
  { kind: 'chandelier', at: [[mid([WI, P1A]), mid([C12[1], SI]), 0, H - 0.85]], scale: 0.22,
    note: yes('Зелёная люстра с тремя лампочками в комнате Демидовой.', at('sokolov1925', 'с. 159')) },  /* ———— R-16: the furniture of the rooms (field3d/room/furniture.ts), by the inventory and the photographs of 1919 ———— */
  { kind: 'desk-lady', at: FURN.hall.desk,
    note: yes('Дамский письменный столик у второго окна зала, с двумя пустыми ящиками, под зелёной промокательной бумагой.', at('sokolov1925', 'с. 155')) },
  { kind: 'armchair-modern', at: FURN.hall.modern,
    note: yes('Кресло красного дерева «модерн»: мягкое сиденье, высокая спинка с прямыми планками.', at('sokolov1925', 'с. 156')) },
  { kind: 'table-small', at: [...FURN.hall.aquarium, ...FURN.spalnya.candles],
    note: once('Столик на точёных ножках: под пустым аквариумом в зале и у этажерки в комнате родителей.', 'У этажерки — «оклеенный дубомъ столикъ… съ четырьмя точеными ножками» (Соколов, с. 166). На чём стоял аквариум, опись не говорит (с. 155): столик под ним — наш.', at('sokolov1925', 'с. 155, 166')) },
  { kind: 'table-small', at: FURN.knyazhny.table, scale: 1.05,
    note: yes('«Гостиный столъ» коричневатого цвета на четырёх ножках у левой стены комнаты княжон, у печи: на нём шкатулка, Новый Завет и икона.', at('sokolov1925', 'с. 163')) },
  { kind: 'desk-pedestal', at: FURN.drawing.desk,
    note: yes('Под аркой — большой письменный стол на двух тумбах, дуб под красное дерево, с тёмно-зелёным сукном; ящики пусты.', at('sokolov1925', 'с. 156'), at('sokolov1925', 'снимок № 29 (л. 133 копии)')) },
  { kind: 'sofa-silk', at: FURN.drawing.sofa,
    note: yes('Мягкий диван «обитый шелкомъ съ зеленовато-золотистыми цвѣтами» в переднем левом углу гостиной.', at('sokolov1925', 'с. 156'), at('sokolov1925', 'снимок № 29 (л. 133 копии)')) },
  { kind: 'armchair-silk', at: [...FURN.drawing.armchairs, ...FURN.demidova.armchair, ...FURN.spalnya.armchair],
    note: yes('Мягкие кресла гостиного гарнитура: два у дивана, одно у Демидовой, одно у столика родителей «съ парусиновымъ чехломъ»; бахрома по низу — по снимку № 31.', at('sokolov1925', 'с. 156, 159, 166'), at('sokolov1925', 'снимок № 31 (л. 142 копии)')) },
  { kind: 'table-octagon', at: FURN.drawing.octagon,
    note: yes('Против дивана — лакированный коричневый восьмиугольный гостиный стол на четырёх ножках.', at('sokolov1925', 'с. 156')) },
  { kind: 'couch-cane', at: FURN.drawing.couch,
    note: yes('Садовая кушетка из камыша и тростника с двумя подлокотниками и откидной спинкой, взятая из Царского Села.', at('sokolov1925', 'с. 156'), at('sokolov1925', 'снимок № 29 (л. 133 копии)')) },
  { kind: 'flower-stand', at: [...FURN.drawing.stand, ...FURN.knyazhny.tumba, ...FURN.spalnya.stand],
    note: yes('Тумбы и подставки для цветов: в гостиной — под красное дерево, у княжон — с куском восковой свечи, у родителей — высокая полированная, с красной лампадкой.', at('sokolov1925', 'с. 156, 163, 164')) },
  { kind: 'flower-stand', at: FURN.knyazhny.stand, scale: 1.11,
    note: once('Высокая подставка для цветов у печки в комнате княжон — на ней три книги.', 'Опись: «окрашенная черной краской» (с. 163); подставка у нас общего вида, тёмная.', at('sokolov1925', 'с. 163')) },
  { kind: 'chair-birch', at: [...FURN.drawing.chairs, ...FURN.drawing.deskChair, ...FURN.komend.chairs],
    note: yes('Берёзовые стулья с плетёным сиденьем и резной спинкой: три в гостиной, четыре «съ вѣнскими сидѣньями» в комендантской.', at('sokolov1925', 'с. 155—156'), at('sokolov1925', 'снимок № 29 (л. 133 копии)')) },
  { kind: 'table-cloth', at: FURN.drawing.service,
    note: once('Стол, приготовленный для службы, под белой скатертью.', 'Сторожев: «ближе к переднему углу… приготовленный для богослужения стол» (Соколов, с. 144). Скатерть и её складки — наши.', at('sokolov1925', 'с. 144')) },
  { kind: 'wheelchair', at: [...FURN.drawing.wheelchair, ...FURN.dining.wheelchair],
    note: yes('Кресло-тележка на трёх колёсах с резиновыми пневматическими шинами: Алексея — в гостиной, царицы — у камина в столовой.', at('sokolov1925', 'с. 147, 157'), at('sokolov1925', 'снимок № 30 (л. 133 копии)')) },
  { kind: 'table-dining', at: FURN.dining.table,
    note: yes('Дубовый сдвинутый стол с резными ножками под люстрой столовой — «въ цвѣтъ» буфета и стульев.', at('sokolov1925', 'с. 156—157'), at('sokolov1925', 'снимок № 30 (л. 133 копии)')) },
  { kind: 'chair-cane', at: [...FURN.dining.chairs, ...FURN.demidova.chairs, ...FURN.spalnya.chairs],
    note: yes('Дубовые стулья с плетёными спинками и сиденьем: дюжина в столовой, три у Демидовой, три у родителей.', at('sokolov1925', 'с. 156, 159, 165'), at('sokolov1925', 'снимки № 30—31 (л. 133, 142 копии)')) },
  { kind: 'armchair-cane', at: FURN.dining.armchairs,
    note: yes('«Два такихъ же кресла» к стульям столовой.', at('sokolov1925', 'с. 156')) },
  { kind: 'buffet', at: FURN.dining.buffet,
    note: yes('Большой светлый дубовый буфет слева от входа: по три отделения вверху и внизу, три ящика и открытая площадка между ними.', at('sokolov1925', 'с. 157—158'), at('sokolov1925', 'снимок № 30 (л. 133 копии)')) },
  { kind: 'fireplace', at: FURN.dining.fireplace,
    note: once('Камин против входа из гостиной, с зеркалом в тёмной дубовой раме и искусственно горящими углями.', 'Опись: камин, зеркало, угли и испорченный вентилятор из медной сетки перед ним (Соколов, с. 157); арку и резной портал видно на снимке № 30. Материал портала опись не называет — у нас тёмный дуб.', at('sokolov1925', 'с. 157'), at('sokolov1925', 'снимок № 30 (л. 133 копии)')) },
  { kind: 'cupboard-low', at: [...FURN.dining.cupboard, ...FURN.komend.cupboard],
    note: yes('Небольшой дубовый буфетный шкафик у правой стены столовой и липовый шкафик с двумя створками у печи в комендантской.', at('sokolov1925', 'с. 153, 157')) },
  { kind: 'cupboard-low', at: FURN.spalnya.night, scale: 0.72,
    note: once('Ночной столик у умывальника в комнате родителей.', 'Опись: «ночной столикъ, отдѣланный подъ орѣхъ, съ мраморной верхней доской», полочка и нижний шкафик (Соколов, с. 166). Стоит малый шкафик общего вида — без мраморной доски.', at('sokolov1925', 'с. 166')) },
  { kind: 'trumeau', at: FURN.knyazhny.trumeau,
    note: yes('Трюмо в коричневой раме в комнате княжон.', at('sokolov1925', 'с. 162'), at('sokolov1925', 'снимок № 28 (л. 133 копии)')) },
  { kind: 'chair-cretonne', at: [...FURN.knyazhny.chair, ...FURN.spalnya.cretonne],
    note: yes('Мягкий стул, обитый красным кретоном, с чёрными резными спинкой и ножками — у княжон; такой же стул у родителей.', at('sokolov1925', 'с. 162, 165'), at('sokolov1925', 'снимок № 28 (л. 133 копии)')) },
  { kind: 'armchair-cretonne', at: FURN.knyazhny.armchair,
    note: yes('Кресло к этому стулу: сиденье красного кретона, спинка и ножки чёрные, резные.', at('sokolov1925', 'с. 162')) },
  { kind: 'armchair-covered', at: FURN.knyazhny.covered,
    note: yes('«Два кресла вышеописанной формы; на спинкахъ ихъ чехлы изъ полотна, вышитые красными нитками».', at('sokolov1925', 'с. 163')) },
  { kind: 'camp-bed', at: [...FURN.knyazhny.cots, ...FURN.spalnya.cot],
    note: once('Складные походные кровати княжон и Алексея.', 'Кроватей в описи нет: их увезли. В доме остались изголовье от походной кровати (на шкафу в прихожей, Соколов, с. 152) и чехол от спинки складной кровати (с. 160); женщины 15 июля помогали «переставлять постели» (с. 148). Вид и места коек — наши.', at('sokolov1925', 'с. 148, 152, 160')) },
  { kind: 'table-round', at: [...FURN.knyazhny.round, ...FURN.spalnya.round],
    note: once('Маленькие круглые столики на точёной стойке.', 'Опись: у этажерки родителей — «небольшой круглый столикъ съ расписной полированной круглой крышкой» (с. 165); форма стойки — по столику на снимке № 31. Столик у окна княжон и в левом заднем углу родителей — наши.', at('sokolov1925', 'с. 165'), at('sokolov1925', 'снимок № 31 (л. 142 копии)')) },
  { kind: 'table-round', at: FURN.demidova.round, scale: 0.85,
    note: yes('«Такого же цвѣта маленькій круглый столикъ» у круглого стола в комнате Демидовой.', at('sokolov1925', 'с. 159'), at('sokolov1925', 'снимок № 31 (л. 142 копии)')) },
  { kind: 'table-round6', at: FURN.demidova.round6,
    note: yes('Круглый стол, крашенный тёмно-коричневой краской, на шести ножках — в левом переднем углу комнаты Демидовой.', at('sokolov1925', 'с. 159')) },
  { kind: 'desk-office', at: FURN.spalnya.desk,
    note: yes('Письменный стол «конторскаго образца» на четырёх точёных ножках, с зелёным сукном — в простенке между окнами на переулок.', at('sokolov1925', 'с. 164')) },
  { kind: 'dressing-table', at: FURN.spalnya.dressing,
    note: yes('Туалетный стол на двух тумбах с зеркалом, по сторонам зеркала — электрические лампочки.', at('sokolov1925', 'с. 165')) },
  { kind: 'etagere', at: FURN.spalnya.etagere,
    note: yes('Коричневая этажерка с четырьмя полками и резными колонками — в простенке между окнами передней стены.', at('sokolov1925', 'с. 165')) },
  { kind: 'wardrobe', at: FURN.spalnya.wardrobe,
    note: once('Гардероб «съ двумя створчатыми дверками, отдѣланный подъ орѣховое дерево» в переднем левом углу комнаты родителей.', 'Опись, с. 166; филёнки, цоколь и карниз — наши.', at('sokolov1925', 'с. 166')) },
  { kind: 'washstand', at: FURN.spalnya.washstand,
    note: once('Мраморный умывальник «среднихъ размѣровъ» у стены, рядом с зелёным железным экраном.', 'Опись, с. 166: доска разбита, на верхней полочке графин с водой. Вид тумбы под ним — наш.', at('sokolov1925', 'с. 166')) },
  { kind: 'bed-iron', at: FURN.komend.bed,
    note: yes('«Варшавскаго типа кровать черная, желѣзная, съ никкелированными на стѣнкахъ верхушками и натянутой сѣткой» — у правой стены комендантской.', at('sokolov1925', 'с. 153')) },
  { kind: 'bed-iron', at: FURN.spalnya.beds,
    note: ours('Кровати царя и царицы.', 'Кроватей родителей и Алексея в описи нет — их увезли до осмотра (Соколов, с. 164). Поставлены железные кровати того же «варшавского» вида, что у коменданта (с. 153), — наше допущение.', at('sokolov1925', 'с. 153, 164')) },
  { kind: 'piano-covered', at: FURN.komend.piano, scale: 0.9,
    note: yes('«Въ правый уголъ вдвинутъ кабинетнаго типа рояль фабрики Шредера, покрытый парусиновымъ чехломъ».', at('sokolov1925', 'с. 153')) },
  { kind: 'table-card', at: FURN.komend.card,
    note: yes('Раздвинутый ломберный стол с зелёным сукном в простенке между окнами: на нём лампа с белым абажуром и промокашка с печатями.', at('sokolov1925', 'с. 154')) },
  { kind: 'divan-turkish', at: FURN.komend.divan,
    note: yes('Большой турецкий диван «съ двумя валиками и одной подушкой», обитый выцветшей пеньковой тканью оливкового цвета.', at('sokolov1925', 'с. 154')) },
  { kind: 'bookcase', at: FURN.komend.bookcase,
    note: yes('Деревянный двустворчатый книжный шкаф со стеклянными дверками и двумя ящиками — с книгами хозяина квартиры.', at('sokolov1925', 'с. 155')) },
  { kind: 'table-oak', at: FURN.komend.table,
    note: yes('Посреди комендантской — сдвинутый дубовый обеденный стол под грязной чёрной клеёнкой.', at('sokolov1925', 'с. 155')) },
  /* R-16: the pictures (furniture.ts); one of each room is a thing with its card (items: shishkin, pictures5, voronkov, pierrot) */
  { kind: 'painting-wood', at: [[P3 + 0.09, -0.9, -90, 1.365]],
    note: once('Второй большой пейзаж зала в широкой золотой раме.', 'Опись: «три большихъ, писанныхъ масляными красками картины въ золотыхъ широкихъ рамахъ, кисти художника Лаврова и копіи Шишкина, изображающія пейзажи» (Соколов, с. 155). Лес на холсте нарисован нами в общем виде.', at('sokolov1925', 'с. 155')) },
  { kind: 'painting-wood', at: [[-0.4, C34[1] + 0.03, 180, 1.44]], scale: 0.67,
    note: once('Третий пейзаж зала.', 'Опись, с. 155; размер и место — наши, сюжет на холсте — общий лесной пейзаж нашей работы.', at('sokolov1925', 'с. 155')) },
  { kind: 'painting-wood', at: [[1.85, C12[0] - 0.03, 0, 1.71]], scale: 0.42,
    note: once('Пейзаж в гостиной.', 'Опись сюжетов пяти картин гостиной не называет (Соколов, с. 156); на снимке № 29 на этой стене видны пейзажи — так и написано, в общем виде.', at('sokolov1925', 'с. 156'), at('sokolov1925', 'снимок № 29 (л. 133 копии)')) },
  { kind: 'painting-wood', at: [[6.0, C12[0] - 0.03, 0, 2.07]], scale: 0.36,
    note: once('Пейзаж над диваном.', 'Как и рядом: снимок № 29, сюжет в описи не назван (Соколов, с. 156).', at('sokolov1925', 'с. 156'), at('sokolov1925', 'снимок № 29 (л. 133 копии)')) },
  { kind: 'painting-varnish', at: [[P2 + 0.1, 3.6, -90, 1.67]], scale: 1.33,
    note: once('Картина гостиной, сюжет в описи не назван.', 'Пять картин маслом в золочёных рамах (Соколов, с. 156); что на этом холсте, неизвестно — он оставлен под тёмным лаком.', at('sokolov1925', 'с. 156')) },
  { kind: 'painting-varnish', at: [[P2 + 0.1, 7.4, -90, 1.84]],
    note: once('Картина гостиной, сюжет в описи не назван.', 'Соколов, с. 156; холст под тёмным лаком.', at('sokolov1925', 'с. 156')) },
  { kind: 'painting-wood-black', at: [[HEARTH + 1.55, C12[0] - 0.03, 0, 1.47]],
    note: yes('Вторая картина Воронкова по другую сторону камина: лесной пейзаж в чёрной резной раме.', at('sokolov1925', 'с. 157')) },
  { kind: 'plank-fence', at: FENCES.inner, scale: INNER_H / 4,
    note: once('Внутренний, малый забор из стоячих досок у самых стен дома.', 'Соколов: первый забор шёл «почти у самыхъ стѣнъ дома, закрывая домъ съ окнами» (с. 119); снимок № 33 — доски стоймя, верх неровный. Высота — по снимку на глаз, до середины окон верхнего этажа.', at('sokolov1925', 'с. 119, 143'), at('sokolov1925', 'снимок № 33 (л. 142 копии)')) },
  { kind: 'plank-fence', at: FENCES.leaves, scale: 0.75,
    note: once('Створки ворот дома во двор, раскрытые.', 'Ворота и калитка в каменной стене дома — на снимке № 36 (Соколов, л. 143 копии); створок на снимке не видно — доски стоймя наши.', at('sokolov1925', 'снимок № 36 (л. 143 копии)')) },
  { kind: 'plank-fence', at: FENCES.gate, scale: 4.3 / 4,
    note: once('Ворота в наружном заборе на проспекте.', 'Соколов: «въ наружномъ заборѣ были свои ворота и калитка» (с. 119); их вид не описан — створки из тех же досок, наши.', at('sokolov1925', 'с. 119')) },
  { kind: 'plank-fence', at: FENCES.outer, scale: OUTER_H / 4,
    note: once('Наружный, большой забор из стоячих досок вокруг дома, двора и сада.', 'Соколов: второй забор «совершенно закрывалъ весь домъ вмѣстѣ съ воротами» (с. 119), Сторожев — «двойнымъ дощатымъ заборомъ» (с. 143); снимок № 34 — сплошные доски стоймя, по углам будки. Высота — по снимку на глаз, без обмеров.', at('sokolov1925', 'с. 119, 143'), at('sokolov1925', 'снимок № 34 (л. 142 копии)')) },
];

const GUARD = 'Охрана набиралась из рабочих Сысертского завода и Злоказовской фабрики; они «считались красноармейцами» (Соколов, с. 121, 124, 134). Одежда в показаниях не описана: косоворотка, картуз и сапоги — по облику рабочих 1917 года; винтовки фигура не держит.';

export const ipatiev1918: RoomScene = {
  schemaVersion: '2.23',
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
    /* the hall and the drawing room are one space: the arch between them stands open (photograph No. 29) */
    { id: 'zal', name: 'Зал и гостиная', kind: 'interior', bounds: [P3 + 0.4, E2 - 0.35, C34[1] + 0.35, C12[0] - 0.35], ceiling: H - 0.05,
      blocks: [[P3, P2 + 0.07, C23[0], C12[0]], [P2, ARCH_C - ARCH_W / 2, C23[0], C23[1]], [ARCH_C + ARCH_W / 2, E2, C23[0], C23[1]],
        [-1.8, -0.8, -3.97, -2.85], [E2 - 0.45, E2, -1.3, -0.3], [DESK7[0] - 0.3, E2, DESK7[1] - 0.45, 2.02], [5.35, 6.15, 0.6, 1.45],
        [ARCH_C - 0.85, ARCH_C + 0.85, 2.75, 3.65], [5.95, E2, 2.77, 3.6], [P2, 1.75, 4.5, 6.3], [P2, 1.55, 7.15, C12[0]],
        [4.6, 6.3, 7.7, C12[0]], [MAMA[0] - 0.4, MAMA[0] + 0.4, MAMA[1] - 0.4, MAMA[1] + 0.4], [OCTA[0] - 0.5, OCTA[0] + 0.5, OCTA[1] - 0.5, OCTA[1] + 0.5],
        [5.95, E2, 5.95, 6.85], [6.2, E2, 7.9, C12[0]], [E2 - 0.5, E2, 5.15, 6.25], [SERVICE[0] - 0.5, SERVICE[0] + 0.5, SERVICE[1] - 0.4, C12[0]],
        [ALEXEI[0] - 0.4, ALEXEI[0] + 0.4, ALEXEI[1] - 0.4, ALEXEI[1] + 0.4], [2.15, 2.65, 5.95, 6.45], [3.05, 3.55, 6.65, 7.15]],
      eye: [5.6, 1.7, -3.1], aim: [3.4, 1.2, 6.8], fov: 64,
      doors: [{ to: 'prihozhaya', at: [D_V_VII, C34[1] + 0.87], label: 'В прихожую' }, { to: 'dining', at: [D_IX_VII, C23[0] - 0.87], label: 'В столовую' }] },
    { id: 'dining', name: 'Столовая', kind: 'interior', bounds: [WI + 0.35, P2 - 0.4, C23[1] + 0.35, C12[0] - 0.35], ceiling: H - 0.05,
      blocks: [[DTAB.x - 2.15, DTAB.x + 2.15, DTAB.z - 1.25, DTAB.z + 1.25], [BUF.x - 0.4, P2, BUF.z - 1.2, BUF.z + 1.2], [HEARTH - 0.9, HEARTH + 0.9, C12[0] - 0.55, C12[0]],
        [-5.45, -4.55, 7.1, 8.0], [-6.0, -5.2, C23[1], C23[1] + 0.85], [-1.9, -1.1, C23[1], C23[1] + 0.85], [WI, WI + 0.6, 2.75, 4.95], [WI, WI + 0.95, 7.2, C12[0]]],
      eye: [-0.75, 1.7, 4.8], aim: [-6.5, 1.3, 7.4], fov: 64,
      doors: [{ to: 'zal', at: [D_IX_VII, C23[1] + 0.87], label: 'В зал' }, { to: 'knyazhny', at: [D_IX_X, C12[0] - 0.87], label: 'В комнату княжон' },
        { to: 'demidova', at: [D_IX_XI, C12[0] - 0.87], label: 'В комнату Демидовой' }] },
    { id: 'knyazhny', name: 'Комната великих княжон', kind: 'interior', bounds: [P1A + 0.4, P1B - 0.4, C12[1] + 0.35, SI - 0.35], ceiling: H - 0.05,
      blocks: [[P1A, P1A + 0.72, C12[1], C12[1] + 1.07], [P1B - 0.72, P1B, C12[1], C12[1] + 1.07], [P1A, P1A + 0.82, C12[1] + 1.07, SI],
        [-1.95, -0.42, 10.95, 12.85], [0.22, 1.73, 10.7, 12.6], [KTAB[0] - 0.35, P1B, KTAB[1] - 0.45, KTAB[1] + 0.45], [STAND[0] - 0.25, P1B, STAND[1] - 0.25, STAND[1] + 0.25],
        [KROUND[0] - 0.4, KROUND[0] + 0.4, KROUND[1] - 0.35, SI], [TUMBA[0] - 0.25, P1B, TUMBA[1] - 0.25, SI]],
      eye: [-0.3, 1.7, 11.7], aim: [1.2, 1.0, 14.2], fov: 66,
      doors: [{ to: 'dining', at: [D_IX_X, C12[1] + 0.87], label: 'В столовую' }, { to: 'spalnya', at: [P1B - 0.9, D_X_XIII], label: 'В комнату родителей' }] },
    { id: 'spalnya', name: 'Комната родителей и Алексея', kind: 'interior', bounds: [P1B + 0.4, E1 - 0.35, C12[1] + 0.35, SI - 0.35], ceiling: H - 0.05,
      blocks: [[3.65, 5.8, 10.25, 12.35], [5.95, 6.75, 10.25, 12.15], [PDESK[0] - 0.7, PDESK[0] + 0.7, PDESK[1] - 0.4, SI], [E1 - 0.6, E1, 11.0, 13.0],
        [E1 - 0.8, E1, 13.95, SI], [CANDLES[0] - 0.3, CANDLES[0] + 0.3, CANDLES[1] - 0.35, CANDLES[1] + 0.35], [E1 - 0.8, E1, C12[1], 10.35],
        [4.55, 7.1, C12[1], 9.85], [P1B, 3.4, C12[1], 10.6], [P1B, 3.0, SI - 0.55, SI], [3.1, 4.1, SI - 0.2, SI]],
      eye: [3.25, 1.7, 11.85], aim: [7.4, 1.25, 10.4], fov: 64,
      doors: [{ to: 'knyazhny', at: [P1B + 0.9, D_X_XIII], label: 'В комнату княжон' }] },
    { id: 'sad', name: 'Двор и сад за заборами', kind: 'yard', floor: G, bounds: [-40.6, 14.6, -30.6, 17.1], ceiling: 30,
      blocks: [[WO - 0.25, E2O + 0.05, NO - 0.25, SO + 0.25], [E2O - 0.1, E1O + 0.25, -10.9, -3.8], [E2O - 0.1, 11.25, -10.85, 16.85], [-12.85, 11.25, 15.1, 16.85],
        [E5O, 8.9, -15.1, -10.9], [-11.55, WO + 0.1, -15.2, -10.5], [7.15, 7.6, -19.6, NO], [-17.4, 7.6, -32.6, -23.8], [-23.5, -16.7, -20.9, -10.55],
        [-23.5, -16.7, -10.6, -8.2], [-41.9, -30.5, -20.6, -14.9], [-23.3, -14.25, -10.9, -10.6], [-13.15, WO + 0.1, -10.9, -10.6], [-12.55, -12.05, 5.2, 15.25]],
      eye: [13.6, G + 1.7, -20.0], aim: [4, G + 3.0, -9.5], fov: 60,
      doors: [{ to: 'paradnaya', at: [11.3, FRONT], label: 'Парадное крыльцо' }, { to: 'prospekt', at: [14.2, -17.0], label: 'Через калитку — на проспект' }] },
    { id: 'prospekt', name: 'Вознесенский проспект', kind: 'street', floor: G, bounds: [-40, 75, -48, 45], ceiling: 40,
      blocks: [[-41.5, 15.4, -32.8, 17.8], [13.0, 15.3, 13.3, 17.8], [52, 72, -39, -21], [58, 66, -49, -41], [39, 55, -5, 9], [38, 56, 18, 30],
        [-19.5, -0.5, 25.5, 38.5], [5.5, 18.5, 25.5, 36.5], [-40.5, -27.5, 25.5, 36.5], [15.6, 17.2, -3.4, -1.8], [15.6, 17.2, 10.8, 12.4]],
      eye: [31, G + 1.7, 24], aim: [12, G + 3.2, -4], fov: 60,
      doors: [{ to: 'sad', at: [16.35, -17.0], label: 'Через калитку — во двор' }] },
    /* R-15: the way in from the street, as the guards and the priest went (Storozhev, p. 143, 146): the porch and the foot of the
       stair, the landing, the hall of the entrance; the commandant's room off it; Demidova's room off the dining room */
    { id: 'paradnaya', name: 'Парадное крыльцо и вестибюль', kind: 'interior', floor: STAIR_FOOT, bounds: [E5 - 0.17, 10.6, -14.6, -11.2], ceiling: 3.3,
      blocks: [[E5 - 0.05, E5O + 0.05, -14.7, FRONT - 0.76], [E5 - 0.05, E5O + 0.05, FRONT + 0.76, -11.1]],
      eye: [9.0, STAIR_FOOT + 1.7, -13.7], aim: [3.0, 1.2, FRONT], fov: 62,
      doors: [{ to: 'sad', at: [9.7, FRONT], label: 'С крыльца — во двор' }, { to: 'lestnica', at: [6.45, FRONT], label: 'По лестнице наверх' }] },
    { id: 'lestnica', name: 'Парадная лестница: площадка', kind: 'interior', bounds: [P5 + 0.42, E5 - 0.35, NI + 0.35, C45[0] - 0.35], ceiling: H - 0.05,
      blocks: [[FLIGHT_W - 0.05, E5 + 0.1, FLIGHT_Z[0] - 0.1, FLIGHT_Z[1] + 0.1], [P5, DIVAN[0] + 0.6, NI, DIVAN[1] + 0.3], [P5, P5 + 0.5, FRONT - 0.5, FRONT + 0.5]],
      eye: [1.6, 1.7, -14.05], aim: [5.8, 0.4, FRONT], fov: 62,
      doors: [{ to: 'paradnaya', at: [2.5, -13.3], label: 'Вниз по лестнице — к выходу' }, { to: 'prihozhaya', at: [D_I_V, C45[0] - 0.9], label: 'В прихожую' }] },
    { id: 'prihozhaya', name: 'Прихожая', kind: 'interior', bounds: [P4[1] + 0.35, P4B - 0.4, C45[1] + 0.35, C34[0] - 0.35], ceiling: H - 0.05,
      blocks: [[-1.65, -0.2, C45[1], C45[1] + 0.75], [P4[1], -0.7, -8.25, -7.3], [P4[1], -0.95, C34[0] - 0.8, C34[0]]],
      eye: [2.25, 1.7, -5.6], aim: [-1.3, 1.1, -8.7], fov: 64,
      doors: [{ to: 'lestnica', at: [D_I_V, C45[1] + 0.86], label: 'На лестницу' }, { to: 'zal', at: [D_V_VII, C34[0] - 0.88], label: 'В зал' },
        { to: 'komendantskaya', at: [P4B - 0.2, D_V_VI], label: 'В комендантскую' }] },
    { id: 'komendantskaya', name: 'Комендантская комната', kind: 'interior', bounds: [P4B + 0.45, E1 - 0.35, C45[1] + 0.35, C34[0] - 0.35], ceiling: H - 0.05,
      blocks: [[P4B, 4.7, C34[0] - 0.85, C34[0]], [4.4, 6.45, C34[0] - 1.05, C34[0]], [6.4, E1, -6.95, C34[0]],
        [E1 - 0.95, E1, -7.75, -6.75], [E1 - 0.7, E1, C45[1], C45[1] + 0.7], [3.15, 6.7, C45[1], C45[1] + 0.9],
        [C6TAB[0] - 0.85, C6TAB[0] + 1.4, C6TAB[1] - 0.9, C6TAB[1] + 0.9]],
      eye: [3.7, 1.7, -6.3], aim: [7.6, 1.3, -8.6], fov: 64,
      doors: [{ to: 'prihozhaya', at: [P4B + 0.9, D_V_VI], label: 'В прихожую' }] },
    { id: 'demidova', name: 'Комната Демидовой', kind: 'interior', bounds: [WI + 0.35, P1A - 0.4, C12[1] + 0.35, SI - 0.35], ceiling: H - 0.05,
      blocks: [[-4.95, -2.95, 12.3, SI], [WI, WI + 0.6, SI - 0.8, SI]],
      eye: [-7.2, 1.7, 11.6], aim: [-3.6, 1.2, 13.8], fov: 64,
      doors: [{ to: 'dining', at: [D_IX_XI, C12[1] + 0.87], label: 'В столовую' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'yekaterinburg', items: [
      { type: 'town', bearing: [0, 360], distance: [140, 900], base: G, count: 90, seed: 23 },
      { type: 'dome-church', bearing: 245, distance: 700, base: G - 12, dome: 12, width: 22 },
    ] }],
    measure: once('Двухэтажный каменный дом на склоне, 31 на 17,5 метра: с проспекта нижний этаж почти подвальный, наверх ведут парадное крыльцо и вестибюль с лестницей в девять ступеней.',
      'Дом и склон — по Соколову (с. 117—118); план верхнего этажа, его размеры и двери — по чертежу в той же книге (масштаб в саженях, снято с листа с точностью около четверти метра); вестибюль и лестница — по описи Наметкина (с. 149) и снимку № 23. Высота потолков и стен не измерена — наша.',
      at('sokolov1925', `с. 117—118, 149; ${PLAN}`)),
    reconstructed: [
      'План верхнего этажа — по чертежу Соколова (вклейка между с. 96 и 97): пять рядов комнат от переулка ко двору, их размеры и двери «д». Чертёж от руки: стены и проёмы сняты с листа с точностью около четверти метра. Ориентация: проспект — восток, переулок — юг, двор — север, как в тексте (с. 117).',
      'Где опись говорит «слева от входа», «в переднем углу», вещь поставлена так, как это читается от двери, в которую входил следователь; в двух местах слова описи и чертёж расходятся (у Наметкина «передний» угол то ближний, то дальний), расстановка там наша.',
      'Высота потолков (4 м), толщина стен, наличники, руст и фронтоны фасада — по снимку № 21 на глаз, без обмеров; цвет фасада наш. Склон к пруду не показан: двор, сад и улица лежат на одной высоте; нижний этаж не показан.',
      'Наружные рамы выбелены масляной краской до верхней фрамуги — по описи комнаты родителей («как и в других комнатах», с. 164): так у нас во всех окнах; железная решётка — за одним окном этой комнаты (там же).',
      'Кровати родителей и Алексея в описи не описаны — их увезли; наши. Походные койки княжон — допущение: женщины, мывшие полы 15 июля, помогали «переставлять постели» (с. 148), их вид не назван.',
      'Стол с иконами в гостиной — по Сторожеву: «ближе к переднему углу… приготовленный для богослужения стол» (с. 144); в протоколе Наметкина его уже нет. Стоял ли он вечером 14 июля — наше допущение.',
      'Стена дома на проспект с воротами и калиткой во двор — каменная, оштукатуренная, белая, с рядом зубцов по верху: так её показывает снимок № 36 «Ворота и калитка при доме Ипатьева» (Соколов, л. 143 копии); высота и венчание — на глаз, створки ворот наши.',
      'Два забора — по Соколову (с. 119), снимкам № 33—35 и плану усадебного места; их высота, калитка, ворота и будки — без обмеров. Будки: две у наружного забора на проспекте, одна старая между домом и внутренним забором (с. 119). Часовня на углу — по плану усадебного места («часовня»), её облик наш.',
      'Службы усадьбы — каменные двухэтажные вдоль двора, деревянные с погребом, беседка, навесы на столбах, баня с прачечной — по плану усадебного места; их высота, окна и кровли наши.',
      'Деревья сада — тополя, берёзы, липы, одна ель, кусты жёлтой акации и сирени — по протоколу Соколова 1919 года (с. 117); их места наши.',
      'Церковь Вознесения через проспект — по Бедекеру («a little back from the street», 1914, с. 260); окна комендантской выходили «на улицу к церкви Вознесения» (Соколов, с. 153). Её облик, высота и расстояние — наши. Дом Попова, где жила наружная охрана (с. 124), и остальные дома улицы — допущение.',
      'Чучело медведя с медвежонком в прихожей и оленьи головы — по описи (с. 152, 155, 158); их облик упрощён, поза медведя наша.',
      'Печи комнаты княжон стоят в углах у двери: опись ведёт счёт от входа («противъ двери окно», печи «въ заднихъ углахъ», с. 162), снимок № 28 показывает в углу у двери плоскую печь с филёнкой; окраска — «клеевой краской въ розовый цвѣтъ» (там же), изразцов нет. Размеры печей на глаз.',
      'В прихожей у двери в зал — только устье второй печи: опись кладёт коробку с волосами «около устья герметически закрывающейся печки» налево от этой двери (с. 152); сама печь в описи не названа, где она топила — наше допущение.',
    ],
  },
  items: [
    {
      id: 'icons', name: 'Стол с иконами', shape: 'fili-icons', space: 'zal', at: [SERVICE[0], 0.865, SERVICE[1] + 0.12], turn: 0, feel: 'wood', lenses: ['history', 'art'],
      caption: yes('В углу гостиной — стол с иконами. Утром священник Сторожев служил здесь обедницу: семья стояла за его спиной, Алексей — в кресле-каталке.',
        at('sokolov1925', 'с. 144, 146—147')),
      detail: yes('«…едва мы запели, как я услышал, что стоявшие позади меня члены семьи Романовых опустились на колена». В тот день «впервые никто из семьи Романовых не пел вместе с нами».',
        at('sokolov1925', 'с. 147—148')),
      action: { verb: 'Зажечь лампаду', done: 'Лампада горит', states: 2 },
    },
    {
      id: 'french', name: 'Листки Алексея', shape: 'petr-letter', space: 'zal', at: [DESK7[0] - 0.05, 0.745, DESK7[1] + 0.05], turn: 110, feel: 'paper', lenses: ['society', 'art'],
      caption: yes('На дамском столике в зале — четыре листка в клетку с французским текстом. Их писал Алексей: так сказал следствию доктор Деревенько.',
        at('sokolov1925', 'с. 155')),
      detail: yes('Там же — коробочка в лиловом шёлке: обгоревшие конверты с надписью «Золотые вещи, принадлежащие Анастасии Николаевне» и обгоревшая телеграмма — разобрать можно «Тобольск Хохрякову».',
        at('sokolov1925', 'с. 155')),
      action: { verb: 'Сложить листок', done: 'Листок сложен', states: 2 },
    },
    {
      id: 'samovar', name: 'Вечерний чай', shape: 'samovar', space: 'dining', at: [DTAB.x + 0.6, 0.765, DTAB.z], turn: 90, feel: 'metal', lenses: ['society', 'science'],
      caption: once('В девять вечера — ужин и чай. За стол садились все вместе: семья и те, кто при ней служил.',
        'Охранник Проскуряков: «В 9 часов вечера у них был ужин, чай»; обедали «вместе с ними… и прислуга» (Соколов, с. 131). Самовара в описи столовой нет — там большой чайник с остатками чая (с. 158), а самовар видел Сторожев в комендантской (с. 143). Самовар на столе — наш.',
        at('sokolov1925', 'с. 131, 143, 158')),
      detail: yes('В буфете нашли фарфоровые тарелки с гербом и вензелем «Н. II» 1909, 1913 и 1914 годов и фаянс фабрики Кузнецова. В оцинкованных тазах, по словам камердинера Чемодурова, посуду мыли он и великие княжны.',
        at('sokolov1925', 'с. 157—158')),
      action: { verb: 'Разжечь самовар', done: 'Самовар закипает', states: 2 },
    },
    {
      id: 'pyaltsy', name: 'Вышивание и вязание', shape: 'pushkin-pyaltsy', space: 'knyazhny', at: [KROUND[0] + 0.05, 0.715, KROUND[1] - 0.05], turn: 15, feel: 'cloth', lenses: ['art', 'society'],
      caption: yes('Днём царица читала или с дочерьми вышивала и вязала. Чехлы на креслах в этой комнате вышиты красными нитками.',
        at('sokolov1925', 'с. 131, 163'), at('bykov1926', 'с. 112')),
      detail: yes('Советская книга 1926 года пишет о другом: когда в угловой комнате совещались, Марию или Татьяну высылали в коридор — они сидели на сундуке, «занимаясь рукоделием». А в печах следователи нашли обгоревшие «принадлежности дамских рукоделий».',
        at('bykov1926', 'с. 112'), at('sokolov1925', 'с. 193')),
    },
    {
      id: 'fedorovskaya', name: 'Фёдоровская икона', shape: 'kyiv-icon', space: 'knyazhny', at: [KTAB[0], 0.768, KTAB[1] - 0.12], turn: 90, feel: 'wood', lenses: ['art', 'history'],
      caption: yes('Фёдоровская икона Богоматери в деревянном футляре. На ней две бумажные ленточки — рукой царицы: главы из Евангелия от Иоанна.',
        at('sokolov1925', 'с. 163')),
      detail: yes('Рядом лежали Новый Завет и Псалтирь. Венец с иконы сорван: на нём, по словам Чемодурова, была звезда с бриллиантами. Всего в доме нашли больше шестидесяти икон семьи.',
        at('sokolov1925', 'с. 163, 192')),
    },
    {
      id: 'monpansie', name: 'Баночка с монпансье', shape: 'snuffbox', space: 'knyazhny', at: [S_WIN[2]! + 0.3, SILL + 0.005, SI - 0.17], turn: 0, feel: 'metal', lenses: ['society', 'science'],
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
      id: 'playbill', name: 'Роли английской пьесы', shape: 'tar-letter', space: 'knyazhny', at: [TUMBA[0] - 0.32, 0.005, TUMBA[1] - 0.22], turn: -20, feel: 'paper', lenses: ['art', 'society'],
      caption: yes('Под тумбой для цветов — листок с ролями английской пьесы: Анастасия, Мария, Алексей и учитель Гиббс. Дата: «4 февраля 1918 г. Тобольск».',
        at('sokolov1925', 'с. 163')),
      detail: yes('Там же — карточка Марии и визитная карточка доктора Боткина. Сидней Гиббс доехал с детьми до Екатеринбурга, но проститься с ними ему не дали: «не пустили».',
        at('sokolov1925', 'с. 115, 163')),
      action: { verb: 'Развернуть листок', done: 'Роли распределены', states: 2 },
    },
    {
      id: 'averchenko', name: 'Книги на столе родителей', shape: 'dost-journal', space: 'spalnya', at: [PDESK[0] + 0.05, 0.77, PDESK[1] - 0.05], turn: 180, feel: 'paper', lenses: ['art', 'society'],
      caption: yes('На письменном столе — «Лествица», «О терпении скорбей», молитвослов 1882 года, три тома Чехова и Аверченко «Синее с золотом», без переплёта.',
        at('sokolov1925', 'с. 164—165')),
      detail: yes('На «Лествице» в красном сафьяне — помета «А. Ф. Ц. С. Март 1906»; на молитвослове — вензель «Н. А.» и «6 мая 1883 г.». Под зелёной бумагой стола — листки отрывного календаря. Здесь же — шахматная доска с шашками.',
        at('sokolov1925', 'с. 164—165')),
      action: { verb: 'Раскрыть книжку', done: '«Синее с золотом»', states: 2 },
    },
    {
      id: 'candles', name: 'Восковые свечи', shape: 'candle', space: 'spalnya', at: [CANDLES[0], 0.732, CANDLES[1]], turn: 0, feel: 'metal', lenses: ['history', 'science'],
      caption: once('На столике у этажерки — пятнадцать тонких белых восковых свечей, завёрнутых в бумагу; на подставке в углу — красная стеклянная лампадка.',
        'Опись комнаты родителей (Соколов, с. 164, 166). Медный подсвечник — наш: в описи свечи лежат завёрнутыми, без подсвечника.',
        at('sokolov1925', 'с. 164, 166')),
      detail: yes('У двери — полированная доска: её клали поперёк кровати больного Алексея, и на ней он «писал, читал, играл игрушками и кушал». Мальчик делал из проволоки цепочки для своих корабликов.',
        at('sokolov1925', 'с. 131, 164')),
      action: { verb: 'Зажечь свечу', done: 'Свеча горит', states: 2 },
    },
    /* R-16: the pictures, one with its card in each room where the inventory speaks of them */
    {
      id: 'shishkin', name: 'Пейзаж «Лес и волнующаяся нива»', shape: 'ipatiev-field', space: 'zal', at: [1.4, 1.36, C23[0] - 0.03], turn: 0, feel: 'wood', lenses: ['art', 'history'],
      caption: yes('В зале — три больших пейзажа Лаврова, копии Шишкина, в широких золотых рамах. Этот опись называет: «Лес и волнующаяся нива».',
        at('sokolov1925', 'с. 155—156')),
      detail: once('За этой картиной у передней стены следователь нашёл открытку с изображением императрицы.',
        'Опись Наметкина (Соколов, с. 156). Как выглядели копии Лаврова, опись не говорит: опушку леса, ниву и небо мы нарисовали в общем виде, ни с какой картины не копируя.',
        at('sokolov1925', 'с. 155—156')),
    },
    {
      id: 'pictures5', name: 'Картины гостиной', shape: 'ipatiev-varnish', space: 'zal', at: [1.85, 1.69, C23[1] + 0.03], turn: 180, feel: 'wood', lenses: ['art', 'history'],
      caption: yes('По стенам гостиной — пять картин маслом в золочёных рамах. Сюжеты в описи не названы.', at('sokolov1925', 'с. 156')),
      detail: once('На снимке № 29 у дивана видны пейзажи: эти два холста и написаны пейзажами. Остальные три оставлены под тёмным лаком — что на них, неизвестно.',
        'Опись Наметкина (Соколов, с. 156) и снимок гостиной 1919 года; живопись на холстах — наша.', at('sokolov1925', 'с. 156'), at('sokolov1925', 'снимок № 29 (л. 133 копии)')),
    },
    {
      id: 'voronkov', name: 'Лесной пейзаж Воронкова', shape: 'ipatiev-wood-black', space: 'dining', at: [HEARTH - 1.55, 1.47, C12[0] - 0.03], turn: 0, feel: 'wood', lenses: ['art', 'history'],
      caption: yes('По обе стороны камина — две картины кисти Воронкова: лесной пейзаж в чёрных резных рамах.', at('sokolov1925', 'с. 157')),
      detail: once('Над камином — зеркало в дубовой раме «темнаго тона въ цвѣтъ обоевъ и дверей», в камине — искусственно горящие угли.',
        'Опись Наметкина (Соколов, с. 157). Лес на холсте нарисован нами в общем виде: сами картины не сохранились в описи иначе как словами.', at('sokolov1925', 'с. 157')),
    },
    {
      id: 'pierrot', name: 'Акварель с паяцем', shape: 'ipatiev-pierrot', space: 'dining', at: [WI + 0.035, 2.03, 3.25], turn: -90, feel: 'paper', lenses: ['art', 'society'],
      caption: yes('Над буфетным шкафиком, между двумя оленьими головами, — акварель: паяц, играющий на мандолине.', at('sokolov1925', 'с. 158')),
      detail: once('Рядом, под стенными часами, — картина-поднос: цветы из металлических блёсток под стеклом на чёрном бархате.',
        'Опись Наметкина (Соколов, с. 157—158). Как нарисован паяц, опись не говорит — фигура в белом с мандолиной наша.', at('sokolov1925', 'с. 157—158')),
    },
    /* R-15: things of the way in and of the rooms opened (each by its page) */
    {
      id: 'saucer', name: 'Блюдечко с гербом', shape: 'petr-dish', space: 'lestnica', at: [N_WIN[3]!, SILL + 0.01, NI + 0.22], turn: 0, feel: 'clay', lenses: ['society', 'history'],
      caption: yes('На подоконнике у парадной лестницы — грязное блюдечко с государственным гербом. Здесь, на венском диванчике у окна, сидел внутренний караул.',
        at('sokolov1925', 'с. 119, 149')),
      detail: yes('У этого окна сломано матовое стекло летней рамы. Против лестницы — зеркало в чёрной оправе; на обоях рядом написано: «комиссар дома особого важного А. Авдеев», ниже — «Шура».',
        at('sokolov1925', 'с. 149')),
    },
    {
      id: 'hair', name: 'Коробка с волосами', shape: 'snuffbox', space: 'prihozhaya', at: [P4B - 0.45, 0.005, C34[0] - 0.35], turn: 30, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('В прихожей у топки печи — коробка с остриженными волосами четырёх цветов. Чемодуров сказал: это волосы Татьяны, Ольги, Марии и Анастасии.',
        at('sokolov1925', 'с. 152')),
      detail: yes('Рядом — английский журнал «The Graphic» за 21 ноября 1914 года, «Уральский рабочий» за 1 мая 1918-го. В шкафу хозяина — тома Салтыкова-Щедрина, у вешалки — чучело медведя с медвежонком.',
        at('sokolov1925', 'с. 152')),
    },
    {
      id: 'telephone', name: 'Телефон коменданта', shape: 'telephone', space: 'komendantskaya', at: [E1 - 0.08, 1.45, -9.25], turn: 90, feel: 'metal', lenses: ['science', 'history'],
      caption: yes('У окна комендантской — стенной телефон, звонки с проводами на улицу. На промокашке — оттиски печати «Комендант дома особого назначения».',
        at('sokolov1925', 'с. 154')),
      detail: yes('Сюда, в комендантскую, 14 июля привели священника: Юровский пил чай с хлебом и маслом, другой охранник спал одетым на кровати. Отсюда, облачившись, причт прошёл в зал служить.',
        at('sokolov1925', 'с. 146')),
    },
    {
      id: 'cards', name: 'Карты под чехлом рояля', shape: 'cards', space: 'komendantskaya', at: [7.0, 0.88, -6.2], turn: 20, feel: 'paper', lenses: ['society', 'art'],
      caption: yes('На рояле Шредера под парусиновым чехлом — 36 игральных карт. Рядом — игра Наследника: чёрные и белые треугольники в коробочке.',
        at('sokolov1925', 'с. 153')),
      detail: yes('На рояле же — флакон от духов царицы и засохшие ягоды земляники. Под турецким диваном нашли кипарисовые чётки Государыни, на столике — табличку «Война 1914—1915. К. Фаберже».',
        at('sokolov1925', 'с. 153—154')),
    },
    {
      id: 'lamp', name: 'Лампа под абажуром бордо', shape: 'lamp', space: 'zal', at: [6.42, 1.25, 8.2], turn: 0, feel: 'glass', lenses: ['art', 'society'],
      caption: yes('За диваном в гостиной — керосиновая лампа с шёлковым абажуром цвета бордо и кружевом крем, на подставке.',
        at('sokolov1925', 'с. 156')),
      detail: yes('Против дивана — восьмиугольный столик с гипсовой группой Захваткина 1915 года: два солдата и офицер на разведке. У правой стены — тростниковая кушетка, взятая из Царского Села.',
        at('sokolov1925', 'с. 156')),
      action: { verb: 'Зажечь лампу', done: 'Лампа горит', states: 2 },
    },
    {
      id: 'ink', name: 'Чернила царицы', shape: 'inkwell', space: 'dining', at: [BUF.x + 0.02, 0.952, BUF.z - 0.75], turn: 90, feel: 'glass', lenses: ['art', 'society'],
      caption: yes('В левом отделении буфета — большой флакон чернил «Гюнтер Вагнер», завязанный тряпочкой. Этими чернилами писала императрица.',
        at('sokolov1925', 'с. 158')),
      detail: yes('На той же полке — чашки, маслёнка в виде курицы, блюдца и тарелки с гербом и вензелем «Н. II». В нижнем отделении — девятнадцать икон и образков.',
        at('sokolov1925', 'с. 158')),
    },
  ],
  quest: {
    title: 'Что осталось в доме',
    steps: [
      { prompt: 'Что было здесь утром? Зажгите лампаду у икон в гостиной.', need: { item: 'icons', state: 1 },
        reveal: yes('Диакон вместо чтения запел «Со святыми упокой». «У них там что-то случилось», — сказал он священнику на улице.', at('sokolov1925', 'с. 147')) },
      { prompt: 'Что читали в этом доме? Раскройте Библию на подставке у печки в комнате княжон.', need: { item: 'books', state: 1 },
        reveal: yes('В доме нашли «Лествицу», «Часослов», «Двенадцать Евангелий», «Мою жизнь во Христе» — «вот книги Государыни и Татьяны Николаевны, брошенные в доме Ипатьева».', at('sokolov1925', 'с. 192—193')) },
      { prompt: 'Как жили дети ещё зимой? Разверните листок под тумбой для цветов у двери в комнате княжон.', need: { item: 'playbill', state: 1 },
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
    /* the drawing room, beyond the arch (where the family stood at the service, p. 144, 147) */
    { id: 'nicholas', space: 'zal', dress: 'tunic-1914', pose: 'read', at: [2.25, 4.0], turn: facing([2.25, 4.0], [3.6, 5.6]), palette: [0x6b6a4c, 0x5e5d44, 0x6b6a4c], height: 1.7, wears: { kit: 'off' },
      note: yes('Николай II: «в гимнастерке защитного цвета, таких же брюках при высоких сапогах» (Сторожев). Днём он читал (охрана, со слов Медведева). Погон у него уже нет; Георгиевский крест фигура не передаёт.',
        at('sokolov1925', 'с. 131, 144, 147')),
      does: [{ act: 'read', holds: 'book', note: once('Читает книгу.', 'Охрана, со слов Медведева: днём Николай читал (Соколов, с. 131, 144, 147 — те же страницы, что у его карточки). Какую книгу, не сказано: книга в руках — общая для всех сцен.', at('sokolov1925', 'с. 131, 144, 147')) }] },
    { id: 'alexandra', space: 'zal', dress: 'gown-1820s', pose: 'sit', at: MAMA, turn: facing(MAMA, OCTA), palette: [0x5a4a6a, 0x4a3c58, 0x5a4a6a], height: 1.74,
      note: yes('Александра Фёдоровна в «свободном платье, помнится, темно-сиреневатого цвета»; высокого роста, «начинала седеть и была худощава». Покрой платья фигура упрощает.',
        at('sokolov1925', 'с. 130, 144, 147')) },
    { id: 'alexei', space: 'zal', dress: 'suit-1917', pose: 'sit', at: ALEXEI, turn: facing(ALEXEI, MAMA), palette: [0x26304a, 0x2a2e3a, 0xe8e4da], height: 1.6,
      note: yes('Цесаревич Алексей болен: на службе он сидел в кресле-каталке, «в куртку, как мне показалось, с матросским воротником»; Сторожева удивил «своим большим ростом».',
        at('sokolov1925', 'с. 144, 147')) },
    /* the Grand Duchesses' room */
    { id: 'tatiana', space: 'knyazhny', dress: 'gown-1820s', pose: 'sit', at: [-0.35, 13.85], turn: facing([-0.35, 13.85], KROUND), palette: [0x1e1e22, 0xece8de, 0xece8de], height: 1.72,
      note: yes('Великая княжна Татьяна. Княжны — «в черные юбки и белые кофточки», волосы подросли и «доходили сзади до уровня плеч». Кофточку и юбку фигура передаёт упрощённо.',
        at('sokolov1925', 'с. 147')) },
    { id: 'olga', space: 'knyazhny', dress: 'gown-1820s', pose: 'sit', at: [0.95, 13.25], turn: facing([0.95, 13.25], KROUND), palette: [0x222226, 0xe8e4da, 0xe8e4da], height: 1.65,
      note: yes('Великая княжна Ольга. Вышивали, «вязали» — по словам охраны (Медведев у Проскурякова).',
        at('sokolov1925', 'с. 131, 147')) },
    /* the dining room */
    { id: 'maria', space: 'dining', dress: 'gown-1820s', pose: 'sit', at: TRUNK, turn: facing(TRUNK, [DTAB.x, DTAB.z]), palette: [0x1c1c20, 0xeeeae0, 0xeeeae0], height: 1.68,
      note: once('Великая княжна Мария с рукоделием на сундуке.', 'Быков: Марию или Татьяну высылали в коридор, «которые и сидели на сундуке, занимаясь рукоделием» (1926, с. 112). Низкий сундук-баул, окованный железом, стоял в столовой у стены справа от входа (опись Наметкина, Соколов, с. 157): здесь мы и посадили Марию.',
        at('bykov1926', 'с. 112'), at('sokolov1925', 'с. 157')) },
    { id: 'anastasia', space: 'dining', dress: 'gown-1820s', pose: 'work', at: [WI + 0.95, 3.25], turn: facing([WI + 0.95, 3.25], [WI, 3.25]), palette: [0x202024, 0xece8de, 0xece8de], height: 1.6,
      note: once('Великая княжна Анастасия моет посуду.', 'Чемодуров: в оцинкованных тазах из буфетного шкафика у правой от входа стены «им и великими княжнами мылась посуда» (Соколов, с. 157—158). Кто из княжон и когда мыл, не сказано; Анастасия здесь — наш выбор.',
        at('sokolov1925', 'с. 157—158')) },
    { id: 'botkin', space: 'dining', dress: 'suit-1917', pose: 'sit', at: DCHAIRS[1]!, turn: facing(DCHAIRS[1]!, [DTAB.x - 1.05, DTAB.z]), palette: [0x1e1e22, 0x2a2a2e, 0xe8e4da], height: 1.84,
      note: yes('Лейб-медик Евгений Боткин — «высокий пожилой господин» (Сторожев). Жил он в зале и гостиной (Соколов, с. 118).', at('sokolov1925', 'с. 116, 118, 144')) },
    { id: 'trupp', space: 'dining', dress: 'suit-1917', pose: 'carry', at: [-4.6, 3.9], path: [[-4.6, 3.9], [-2.3, 3.9], [-4.6, 3.9]], palette: [0x6a6a66, 0x4a4a48, 0xb8b0a0], height: 1.85,
      note: once('Лакей Трупп.', 'При семье оставались лакей Трупп, повар Харитонов и поварской ученик Седнев (Соколов, с. 116). Сторожев видел слугу «высокого роста, помнится, в сером с металлическими пуговицами костюме» (с. 144) и трёх слуг: «высокого роста, другой низенький полный и третий молодой мальчик» (с. 147). Что высокий — Трупп, наше чтение; что он несёт — тоже наше.', at('sokolov1925', 'с. 116, 144, 147')) },
    { id: 'demidova', space: 'dining', dress: 'dress-1917', pose: 'work', at: [BUF.x - 0.75, BUF.z + 0.4], turn: -90, palette: [0x4a4a56, 0xe8e4da, 0xd8d0c0], height: 1.66,
      note: ours('Комнатная девушка Демидова у буфета.', 'Демидова оставалась при семье до конца (Соколов, с. 116); на службе — «девушка» за аркой (с. 144). Платок и платье — по облику горничной 1910-х; как она была одета, не записано.', at('sokolov1925', 'с. 116, 144')) },
    { id: 'kharitonov', space: 'dining', dress: 'worker-19c', pose: 'stand', at: [-6.6, 4.1], turn: facing([-6.6, 4.1], [DTAB.x, DTAB.z]), palette: [0xece8de, 0xd8d0c0, 0xece8de], height: 1.63,
      note: ours('Повар Харитонов.', 'Повар Харитонов (Соколов, с. 116); среди слуг на службе Сторожев видел «низенький полный» (с. 147) — что это он, наше чтение. Белый передник и картуз — наш облик повара.', at('sokolov1925', 'с. 116, 147')) },
    { id: 'sednev', space: 'dining', dress: 'suit-1917', pose: 'stand', at: [-6.0, 7.4], turn: facing([-6.0, 7.4], [DTAB.x, DTAB.z]), palette: [0x4a4440, 0x3a3632, 0xd8d0c0], height: 1.56,
      note: once('Поварской ученик Леонид Седнев.', 'Седнев оставался при семье (Соколов, с. 116); на службе Сторожев видел среди слуг «молодой мальчик» (с. 147).', at('sokolov1925', 'с. 116, 147')) },
    /* the yard and the garden: the outer guard at its posts (p. 119) */
    { id: 'guard-garden', space: 'sad', dress: 'worker-1917', pose: 'walk', depth: -G, at: [-18, -6], path: [[-18, -6], [-21, 9], [-15, 14.5], [-18, -6]], palette: [0x5a5448, 0x4a463c, 0x3a3630], height: 1.74,
      note: yes('Часовой в саду — пост № 6. ' + GUARD, at('sokolov1925', 'с. 119, 121, 124')) },
    { id: 'guard-terrace', space: 'sad', dress: 'worker-1917', pose: 'stand', depth: -G, at: [-10.9, 8.6], turn: facing([-10.9, 8.6], [-20, 6]), palette: [0x3e3a34, 0x4a463c, 0x3a3630], height: 1.7,
      note: yes('Часовой на террасе — пост № 7, пулемётный. ' + GUARD, at('sokolov1925', 'с. 119—120')) },
    { id: 'guard-gate', space: 'sad', dress: 'greatcoat-1917', pose: 'stand', depth: -G, at: [13.5, -18.2], turn: -90, palette: [0x6a6852, 0x504c3e, 0x3a3228], height: 1.76,
      note: once('Часовой у калитки — пост № 5.', 'Пост «в переднем дворе дома у калитки» (Соколов, с. 119). Шинель — облик фронтового солдата 1917 года: летней гимнастёрки набор платьев не даёт, а одежда охраны не описана.', at('sokolov1925', 'с. 119')) },
    { id: 'guard-porch', space: 'sad', dress: 'worker-1917', pose: 'stand', depth: -G, at: [12.4, -9.4], turn: facing([12.4, -9.4], [8.9, FRONT]), palette: [0x2e2b28, 0x3e3a36, 0x2e2b28], height: 1.78,
      note: yes('Часовой между заборами у парадного крыльца — пост № 3. ' + GUARD, at('sokolov1925', 'с. 119')) },
    { id: 'guard-yard', space: 'sad', dress: 'worker-1917', pose: 'talk', depth: -G, at: [-1.5, -21.6], turn: facing([-1.5, -21.6], [-3.8, -22.5]), palette: [0x4a4238, 0x3a3630, 0x4a4238], height: 1.72,
      note: ours('Охранник во дворе у служб.', GUARD, at('sokolov1925', 'с. 121, 124')) },
    { id: 'guard-yard2', space: 'sad', dress: 'greatcoat-1917', pose: 'talk', depth: -G, at: [-3.8, -22.5], turn: facing([-3.8, -22.5], [-1.5, -21.6]), palette: [0x6d6a5c, 0x4a4a40, 0x3a2a22], height: 1.7,
      note: ours('Разводящий говорит с часовым.', 'Разводящим был, например, Павел Медведев: он провёл женщин в дом 15 июля (Соколов, с. 148). Кто стоял во дворе вечером 14 июля, не записано; шинель — облик солдата 1917 года.', at('sokolov1925', 'с. 148')) },
    { id: 'burdock', space: 'sad', dress: 'worker-1917', pose: 'work', depth: -G, at: [-25.5, -7.5], turn: 200, palette: [0x5a5040, 0x4a463c, 0x5a5040], height: 1.73,
      note: once('Охранник рвёт в саду лопухи.', 'Медведев: царь «увидал, что он… рвет лопушки в саду и спросил его, на что он это рвет, он сказал ему для табаку» (Соколов, с. 130). Место и время — наши.', at('sokolov1925', 'с. 130')) },
    /* the prospekt */
    { id: 'nun1', space: 'prospekt', dress: 'dress-1917', pose: 'carry', depth: -G, at: [17.6, -30], path: [[17.6, -30], [17.8, -18.2], [17.6, -30]], holds: 'basket', palette: [0x141416, 0x1c1c1e, 0x141416], height: 1.6,
      note: once('Послушница с корзиной идёт вдоль забора к калитке.', 'Провизию из Новотихвинского монастыря носили послушницы Антонина и Мария; их пропускали за забор, к крыльцу (Соколов, с. 139—140). Носили утром или вечером, не сказано: в этот вечер — наше допущение; чёрное платье и платок — облик послушницы.', at('sokolov1925', 'с. 139—140')) },
    { id: 'nun2', space: 'prospekt', dress: 'dress-1917', pose: 'carry', depth: -G, at: [18.4, -31.2], path: [[18.4, -31.2], [18.5, -19.2], [18.4, -31.2]], holds: 'jar', palette: [0x18181a, 0x222224, 0x18181a], height: 1.57,
      note: once('Вторая послушница несёт четверть с молоком.', 'Первый раз они принесли в дом «четверть с молоком» (Соколов, с. 139). В этот вечер — наше допущение.', at('sokolov1925', 'с. 139')) },
    { id: 'izvozchik', space: 'prospekt', dress: 'peasant-19c', pose: 'stand', depth: -G, at: [23.6, -5.6], turn: 90, palette: [0x2a2a2e, 0x3a3632, 0x8a2a22], height: 1.72,
      note: ours('Извозчик ждёт седока.', 'Извозчики в Екатеринбурге — Бедекер, 1914, с. 260; кафтан и картуз — общий облик извозчика.', at('baedeker1914', 'с. 260')) },
    { id: 'worker-st', space: 'prospekt', dress: 'worker-1917', pose: 'walk', depth: -G, at: [27, 30], path: [[27, 30], [26, -36], [27, 30]], palette: [0x3a3128, 0x5a5048, 0x3a3128], height: 1.75,
      note: ours('Рабочий идёт по проспекту.', 'Прохожие — наше допущение: кто шёл по улице в этот вечер, не записано.') },
    { id: 'woman-buckets', space: 'prospekt', dress: 'rus-woman', pose: 'walk', depth: -G, at: [-30, 21.4], path: [[-30, 21.4], [12, 21.2], [-30, 21.4]], holds: 'buckets', palette: [0x6a5a48, 0x8a3a2a, 0xd8cfb8], height: 1.62,
      note: ours('Женщина с вёдрами на коромысле поднимается по Вознесенскому переулку.', 'Переулок спускается к большому пруду (Быков, 1926, с. 104); женщина с вёдрами — наше допущение.', at('bykov1926', 'с. 104')) },
    { id: 'soldier-st', space: 'prospekt', dress: 'greatcoat-1917', pose: 'walk', depth: -G, at: [33, -40], path: [[33, -40], [33.5, 20], [33, -40]], palette: [0x6b6a5c, 0x4d4a3c, 0x3a3328], height: 1.78,
      note: ours('Красноармеец на проспекте.', 'Прохожие — наше допущение.') },
    { id: 'clerk-st', space: 'prospekt', dress: 'suit-1917', pose: 'talk', depth: -G, at: [37.4, 11.5], turn: facing([37.4, 11.5], [38.2, 12.6]), palette: [0x3a3c40, 0x2c2e32, 0xe8e4da], height: 1.74,
      note: ours('Двое беседуют у дома напротив.', 'Прохожие — наше допущение.') },
    { id: 'lady-st', space: 'prospekt', dress: 'dress-1917', pose: 'talk', depth: -G, at: [38.2, 12.6], turn: facing([38.2, 12.6], [37.4, 11.5]), palette: [0x4a3a50, 0xd8d0c0, 0x6a3a3a], height: 1.62,
      note: ours('Горожанка в платке.', 'Прохожие — наше допущение.') },
    /* R-15: the inner guard in the house (p. 119) */
    { id: 'guard-stair', space: 'lestnica', dress: 'worker-1917', pose: 'sit', at: [DIVAN[0], DIVAN[1] + 0.08], turn: facing(DIVAN, [3.0, FRONT]), palette: [0x3a3630, 0x4a4640, 0x2e2a26], height: 1.73,
      note: yes('Внутренний караул, пост № 1: «за парадной дверью… у окна вблизи перегородки… стоял диванчик; на нём обычно сидел охранник». Внутреннюю охрану несли рабочие Злоказовской фабрики. ' + GUARD,
        at('sokolov1925', 'с. 119—121, 149')) },
    { id: 'guard-komend', space: 'komendantskaya', dress: 'worker-1917', pose: 'sit', at: C6CHAIRS[0]!, turn: facing(C6CHAIRS[0]!, C6TAB), palette: [0x4e4a3e, 0x3a3830, 0x2e2a26], height: 1.76,
      note: ours('Охранник за столом комендантской.', 'Сторожев оба раза застал в комендантской двоих в гимнастёрках: один пил чай за столом, другой спал одетым на кровати (Соколов, с. 143, 146). Кто сидел здесь вечером 14 июля, не записано: фигура — безымянный охранник, не комендант.', at('sokolov1925', 'с. 143, 146')) },
  ],
  view: 'garden',
  clutter,
  groves: [
    { tree: 'poplar', at: [[-38, -8, 22], [-36, 6, 24], [-30, 15.5, 21]], y: G,
      note: yes('Тополя в саду.', at('sokolov1925', 'с. 117')) },
    { tree: 'birch', at: [[-27, -6, 15], [-24, 4.5, 14], [-33, 12, 15]], y: G,
      note: yes('Берёзы в саду.', at('sokolov1925', 'с. 117')) },
    { tree: 'lime', at: [[-19.5, -6.5, 13], [-28.5, 1, 14], [-19, 12.5, 12]], y: G,
      note: yes('Липы в саду.', at('sokolov1925', 'с. 117')) },
    { tree: 'spruce', at: [[-34, -1, 16]], y: G,
      note: yes('Одна ель в саду.', at('sokolov1925', 'с. 117')) },
    { tree: 'shrub', at: [[-15, -9.3, 2.4], [-12.3, -9.6, 2.2], [-39, -10, 2.6], [-14.8, 14, 2.4], [-40, 2, 2.3], [-38, 15.8, 2.5]], y: G,
      note: yes('Кусты жёлтой акации и сирени.', at('sokolov1925', 'с. 117')) },
    { tree: 'poplar', at: [[44, -14, 20], [36.5, 34, 22], [-36, 26.5, 18]], y: G,
      note: ours('Деревья на улице.', 'Деревья улицы — допущение.') },
  ],
  roads: [
    { line: [[28, -90], [28, 90]], width: 16, surface: 'cobble', kerbs: true, ruts: true, y: G,
      note: ours('Вознесенский проспект.', 'Мостовая и ширина проспекта по источникам не сверены — допущение; название и направление к вокзалу — по Бедекеру (1914, с. 260).', at('baedeker1914', 'с. 260')) },
    { line: [[-90, 21.5], [20, 21.5]], width: 6, surface: 'dirt', ruts: true, y: G,
      note: ours('Вознесенский переулок.', 'Переулок спускается к пруду (Быков, 1926, с. 104); спуск не показан, покрытие — допущение.', at('bykov1926', 'с. 104')) },
    { line: [[17.6, -90], [17.6, 18.5]], width: 2.2, surface: 'timber', y: G,
      note: ours('Деревянный тротуар вдоль забора.', 'Тротуар — допущение.') },
  ],
  smoke: [[3.5, H + 3.6, -7.0]],
  sources: [
    { id: 'sokolov1925', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. А. Соколов',
      title: 'Убийство царской семьи. Берлин: Слово, 1925', year: 1925,
      url: 'https://archive.org/details/ubiistvotsarskoi008800',
      note: 'Книга судебного следователя по особо важным делам, который вёл дело с февраля 1919 г.: протоколы осмотров (опись верхнего этажа следователя А. П. Наметкина, 2—8 августа 1918 г.), показания свидетелей и охранников, тексты телеграмм, чертежи и фотографии дома. Текст читался по распознанному тексту копии (ubiistvotsarskoi008800_djvu.xml), страница — по номеру на листе; цитаты сверены по снимкам листов 176 (с. 147), 198 (с. 167), 223 (с. 192), 226 (с. 193), 335 (с. 282), 23.12.2026. 24.12.2026 (R-15) по снимкам прочитаны вклейки: «План нижнего этажа» и «План верхнего этажа дома Н. Н. Ипатьева» с масштабом в саженях (л. 113, между с. 96 и 97), «План усадебного места Н. Н. Ипатьева» (л. 122, между с. 104 и 105), снимки № 21—23 (л. 123) и № 28—30 (л. 133); с. 117—120, 143—166 сверены по распознанному тексту. Орфография цитат осовременена. Даты у Соколова — по новому стилю. Прежняя ссылка на копию B-001-026-956-ALL того же издания отвечает 404 в инструменте чтения; это та же книга.' },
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
    'Платья упрощены: у княжон — тёмный низ и светлый верх вместо чёрной юбки и белой кофточки, у царя — без Георгиевского креста; у повара и горничной облик наш.',
    'План верхнего этажа взят с чертежа Соколова (от руки, в саженях): размеры комнат сняты с листа с точностью около четверти метра; обмеров дома в книге нет. Высота потолков и вид фасада — по снимкам на глаз.',
    'Опись Наметкина говорит «передний угол» то о ближнем, то о дальнем углу от двери: где слова описи и чертёж расходятся, расстановка наша (аквариум и столик в зале, стол для службы в гостиной).',
    'Не открыты для прохода, хотя описаны: проходная комната с ходом вниз (XII), кухня (XIV), ванная и уборная (II—IV) — их двери стоят закрытыми. Гипсовая группа Захваткина — только её подставка, медведь в прихожей — упрощённая фигура.',
    'Дневник Николая II за 1918 год на archive.org не найден: его записи об этих днях в сцену не вошли.',
    'Улица, соседние дома, церковь Вознесения и прохожие — схема: план Екатеринбурга 1918 года не прочитан. Двор и службы — по плану усадебного места, без обмеров.',
  ],
};
