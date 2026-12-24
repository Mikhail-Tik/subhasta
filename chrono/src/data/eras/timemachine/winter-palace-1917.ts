/* Петроград, Зимний дворец, ночь на 26 октября (8 ноября) 1917 года, около двух часов: внутренняя комната дворца окнами во двор,
   где министры Временного правительства ждут развязки, и минута их ареста в 2 ч. 10 мин. членом Военно-революционного комитета
   В. А. Антоновым-Овсеенко. Рамка — Историко-культурный стандарт: «Великая российская революция 1917—1922 гг.»; факты, без оценок;
   даты в двух стилях; насилие не изображается.

   Источники, прочитанные 23 декабря 2026 года по страницам archive.org (V — слова прочитаны на странице издания):
   П. Н. Малянтович, «В Зимнем дворце 25—26 октября 1917 года» («Былое», 1918, № 12, с. 111—141) — министр юстиции, очевидец:
   комната, круглый стол, лампа под газетой, телефон в соседней комнате, стакан снаряда, юнкер у двери, Антонов, протокол, путь во
   двор (с. 125, 127, 133 и 141 сверены по снимкам листов 132, 134, 140, 148; с. 115—116, 124, 128 — по снимкам листов 122—123, 131,
   135); В. А. Антонов-Овсеенко, «В семнадцатом году» (1933), с. 318—322 — тот, кто арестовал; Л. Д. Троцкий, «История русской
   революции», т. 2, ч. 2 (Берлин, 1933), с. 281—294, 339; Дж. Рид, «Ten Days that Shook the World» (1919), с. 79—83, 97—106;
   W. B. Steveni, «The Russian Army from Within» (1914), с. 57 — о винтовке; записи исследовательской базы data/research/v90/raw/E.json
   (Гиппиус, «Декреты Советской власти», Тыркова-Вильямс).

   Как называлась комната, очевидцы не пишут: Малянтович — «кабинет» (может быть, бывший кабинет Николая II), Антонов — «небольшая
   угловая комната», Троцкий — помещение «окнами на двор». Название «Малая столовая» стоит по заданию проекта и в прочитанных
   изданиях не найдено (gaps). Меры комнат, обивка, цвет стен, план двора — реконструкция и так названы (fabric.reconstructed).
   Лица названных людей не рисуются. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the rooms on the second floor (the scene's zero), the hall-corridor south of them, the courtyard 6.5 m below ————
   x east, z south, y up; −z is towards the courtyard (an assumption: the orientation of the room is not read). Malyantovich: one
   came in «из залы — коридора через комнату, значительно меньшую»; «рядом с кабинетом была другая комната без выхода. В ней был
   телефон»; «окнами кабинет выходил в один из дворов» (p. 124). */
const G = -6.5;                                   // the courtyard's ground below the main floor
const SX0 = -5.5, SX1 = 5.5, SZ0 = -4.4, SZ1 = 4.4, H = 6.2;   // the room: the ministers' «кабинет»
const PX1 = 11.0;                                 // the room with the telephone, east of it (from SX1 + the wall)
const KX0 = -5.5, KX1 = 0, KZ0 = 4.75, KZ1 = 8.6; // the smaller room where the guard stood
const CX0 = -26, CX1 = 18, CZ0 = 8.95, CZ1 = 14.6, CH = 10.5;   // the hall-corridor with its galleries and top light
const FZ = -4.7, FD = 0.6, FX0 = -44, FX1 = 27, FTOP = 14.5;     // the wing's front on the courtyard
const WALL = 0xcfc4ae, GILT_T = 0xc9a24a, OAKT = 0x4a2e1c, FRONT = 0xb88a62, DARK = 0x2e2a26;
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const cyl = (x: number, y: number, z: number, d: number, h: number, material: FabricPart['material'], tint?: number, glow?: number): FabricPart =>
  ({ kind: 'cylinder', at: [x, y, z], size: [d, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}) });
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };

/* the front on the courtyard: three rows of windows on one axis every 3.4 m; the room's own three in the middle row. Reed, on the
   palace after its taking: «the light that streamed out of all the Winter Palace windows» (p. 99) — most panes are lit */
const BAY = 3.4, WW = 1.6;
const AXES = Array.from({ length: 20 }, (_, i) => (i - 12) * BAY);
const ROWS = [{ y0: G + 1.4, h: 3.2 }, { y0: 0.9, h: 3.9 }, { y0: 7.9, h: 3.2 }];
function front(): FabricPart[] {
  const out: FabricPart[] = [];
  /* the bands between the rows, the full length of the front */
  const bands: [number, number][] = [[G, ROWS[0]!.y0], [ROWS[0]!.y0 + ROWS[0]!.h, ROWS[1]!.y0], [ROWS[1]!.y0 + ROWS[1]!.h, ROWS[2]!.y0], [ROWS[2]!.y0 + ROWS[2]!.h, FTOP]];
  for (const [a, b] of bands) out.push(box((FX0 + FX1) / 2, a, FZ, FX1 - FX0, b - a, FD, 'plaster', FRONT));
  ROWS.forEach((r, row) => {
    let cursor = FX0;
    for (const x of AXES) {
      out.push(box((cursor + x - WW / 2) / 2, r.y0, FZ, x - WW / 2 - cursor, r.h, FD, 'plaster', FRONT));
      /* the pane: the room's own windows dim (one lamp behind a newspaper), the telephone's room dark, the rest lit */
      const own = row === 1 && x > SX0 && x < SX1, phone = row === 1 && x > SX1 && x < PX1;
      const glow = own ? 0.1 : phone ? 0.02 : 0.12 + 0.5 * hash1(x * 0.37 + row * 5.1);
      out.push(box(x, r.y0, FZ - 0.12, WW, r.h, 0.04, 'glass', undefined, glow));
      cursor = x + WW / 2;
    }
    out.push(box((cursor + FX1) / 2, r.y0, FZ, FX1 - cursor, r.h, FD, 'plaster', FRONT));
  });
  /* the pilasters between the axes, the bands' mouldings, the main cornice and the roof */
  for (const x of AXES) for (const s of [-1, 1]) out.push(box(x + s * BAY / 2, G + 0.6, FZ - FD / 2 - 0.08, 0.5, FTOP - G - 0.6, 0.16, 'plaster', 0xe8dfcc));
  for (const y of [0, 7.0]) out.push(box((FX0 + FX1) / 2, y - 0.35, FZ - FD / 2 - 0.14, FX1 - FX0, 0.3, 0.28, 'plaster', 0xe8dfcc));
  out.push(box((FX0 + FX1) / 2, FTOP, FZ - 0.25, FX1 - FX0, 0.8, 1.3, 'plaster', 0xe8dfcc));
  out.push(box((FX0 + FX1) / 2, FTOP + 0.8, -1.2, FX1 - FX0, 1.4, 7.6, 'roof', 0x4a4c4e));
  /* behind the panes that light no room of the scene: the dark of the other rooms */
  out.push(box((FX0 + SX0) / 2, G, -3.95, SX0 - FX0, FTOP - G, 0.1, 'plaster', DARK));
  out.push(box((PX1 + 0.35 + FX1) / 2, G, -3.95, FX1 - PX1 - 0.35, FTOP - G, 0.1, 'plaster', DARK));
  out.push(box((SX0 + PX1 + 0.35) / 2, G, -3.95, PX1 + 0.35 - SX0, -0.4 - G, 0.1, 'plaster', DARK));
  out.push(box((SX0 + PX1 + 0.35) / 2, H + 0.4, -3.95, PX1 + 0.35 - SX0, FTOP - H - 0.4, 0.1, 'plaster', DARK));
  return out;
}

/** a room's lining over the front within it: the wall's inner face between its windows; in the ministers' room gilt frames round
 *  the windows and curtains drawn back, in the telephone's room the plain wall of a back room */
function lining(x0 = SX0, x1 = SX1, tint = WALL, dressed = true): FabricPart[] {
  const out: FabricPart[] = [];
  const z = SZ0 + 0.012, own = AXES.filter((x) => x > x0 && x < x1);
  let cursor = x0;
  for (const x of own) {
    if (x - WW / 2 > cursor) out.push(box((cursor + x - WW / 2) / 2, 0, z, x - WW / 2 - cursor, H, 0.02, 'plaster', tint));
    out.push(box(x, 0, z, WW, ROWS[1]!.y0, 0.02, 'plaster', tint), box(x, ROWS[1]!.y0 + ROWS[1]!.h, z, WW, H - ROWS[1]!.y0 - ROWS[1]!.h, 0.02, 'plaster', tint));
    if (dressed) {
      out.push(box(x, ROWS[1]!.y0 - 0.08, z + 0.03, WW + 0.2, 0.08, 0.05, 'gilt', GILT_T), box(x, ROWS[1]!.y0 + ROWS[1]!.h, z + 0.03, WW + 0.2, 0.1, 0.05, 'gilt', GILT_T));
      /* the curtains drawn back to either side of the window */
      for (const s of [-1, 1]) out.push(box(x + s * (WW / 2 + 0.22), 0.05, z + 0.12, 0.36, 4.9, 0.08, 'cloth', 0x6a2a26));
    }
    cursor = x + WW / 2;
  }
  if (x1 > cursor) out.push(box((cursor + x1) / 2, 0, z, x1 - cursor, H, 0.02, 'plaster', tint));
  return out;
}

/** a wall along x at depth z from x0 to x1, with openings [centre, width, height]; an opening's head is filled to the wall's top */
function wallX(z: number, x0: number, x1: number, height: number, thick: number, cuts: [number, number, number][], tint = WALL): FabricPart[] {
  const out: FabricPart[] = [];
  let cursor = x0;
  for (const [c, w, h] of cuts) {
    if (c - w / 2 > cursor) out.push(box((cursor + c - w / 2) / 2, 0, z, c - w / 2 - cursor, height, thick, 'plaster', tint));
    out.push(box(c, h, z, w, height - h, thick, 'plaster', tint));
    /* the doorway's gilt architrave on both faces */
    for (const s of [-1, 1]) out.push(box(c, h, z + s * (thick / 2 + 0.02), w + 0.3, 0.14, 0.04, 'gilt', GILT_T));
    cursor = c + w / 2;
  }
  if (x1 > cursor) out.push(box((cursor + x1) / 2, 0, z, x1 - cursor, height, thick, 'plaster', tint));
  return out;
}
/** the same along z at x */
function wallZ(x: number, z0: number, z1: number, height: number, thick: number, cuts: [number, number, number][], tint = WALL): FabricPart[] {
  const out: FabricPart[] = [];
  let cursor = z0;
  for (const [c, w, h] of cuts) {
    if (c - w / 2 > cursor) out.push(box(x, 0, (cursor + c - w / 2) / 2, thick, height, c - w / 2 - cursor, 'plaster', tint));
    out.push(box(x, h, c, thick, height - h, w, 'plaster', tint));
    for (const s of [-1, 1]) out.push(box(x + s * (thick / 2 + 0.02), h, c, 0.04, 0.14, w + 0.3, 'gilt', GILT_T));
    cursor = c + w / 2;
  }
  if (z1 > cursor) out.push(box(x, 0, (cursor + z1) / 2, thick, height, z1 - cursor, 'plaster', tint));
  return out;
}
/** a door's leaf standing open against the wall beside its opening */
const leaf = (x: number, z: number, w: number, h: number, turn: number): FabricPart => box(x, 0, z, w, h, 0.06, 'oak', OAKT, undefined, turn);

/* the round table in the middle of the room: «Посредине комнаты стоял большой круглый стол. Мы расположились вокруг него» (p. 125) */
const TC: [number, number] = [-0.6, 0.6];
const TR = 1.4, TOP = 0.77;
const RING = 1.75;
const seat = (deg: number, r = RING): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [Math.round((TC[0] + Math.cos(a) * r) * 100) / 100, Math.round((TC[1] + Math.sin(a) * r) * 100) / 100];
};
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
/** an armchair under a sitter at `p`, its back away from where the sitter faces */
const chair = (p: [number, number], turn: number, tint = 0x7a2a26): FabricPart[] => {
  const a = (turn * Math.PI) / 180, bx = Math.sin(a) * 0.27, bz = Math.cos(a) * 0.27;
  return [
    box(p[0] + bx * 0.25, 0, p[1] + bz * 0.25, 0.54, 0.44, 0.52, 'cloth', tint, undefined, turn),
    box(p[0] + bx, 0.44, p[1] + bz, 0.54, 0.5, 0.08, 'cloth', tint, undefined, turn),
    box(p[0] + bx * 1.08, 0.94, p[1] + bz * 1.08, 0.58, 0.05, 0.1, 'gilt', GILT_T, undefined, turn),
  ];
};
/* who sits where at 2 h 10 min: Malyantovich beside Konovalov («Я оказался рядом с Коноваловым», p. 130); Antonov writes the
   protocol at the table (p. 131—133); the rest of the ring is ours */
const SEATS = { konovalov: seat(15), malyantovich: seat(45), kartashev: seat(80), kishkin: seat(110), nikitin: seat(140), maslov: seat(170),
  liverovsky: seat(200), tretyakov: seat(228), antonov: seat(258), bernatsky: seat(288), manikovsky: seat(316), verderevsky: seat(345) };
const LOOK = TC;

/* the desk by the window with the lamp: «Только на письменном столе у окна светила электрическая настольная лампа, загороженная
   газетным листом от окна» (p. 125); the sofa: «Я прилег на полукруглом диване» (p. 126) */
const DESK = { x: 3.4, z: -3.45 };
const SOFA: [number, number] = [4.35, 1.75];
const PHONE = { x: 6.5, z: -3.0 };

const fabric: FabricPart[] = [
  /* the courtyard's ground and the main floor's slab */
  box(-8, G - 0.06, -27, 150, 0.06, 120, 'cobble', 0x5d5a55),
  box((SX0 + PX1) / 2, -0.4, 2.1, PX1 - SX0 + 0.7, 0.34, 13.0, 'plaster', DARK),
  box((CX0 + CX1) / 2, -0.4, (CZ0 + CZ1) / 2, CX1 - CX0, 0.34, CZ1 - CZ0, 'plaster', DARK),
  /* the floors: parquet, and in the room a soft carpet over all of it («по мягкому ковру во всю комнату», p. 126) */
  box((SX0 + PX1) / 2, -0.06, 0, PX1 - SX0, 0.06, SZ1 - SZ0, 'parquet'),
  box(0, 0, 0, SX1 - SX0 - 0.3, 0.012, SZ1 - SZ0 - 0.3, 'cloth', 0x3c4a3a),
  box(0, 0.012, 0, SX1 - SX0 - 0.9, 0.004, SZ1 - SZ0 - 0.9, 'cloth', 0x6a3a2c),
  box((KX0 + KX1) / 2, -0.06, (KZ0 + KZ1) / 2, KX1 - KX0, 0.06, KZ1 - KZ0 + 0.35, 'parquet'),
  box((CX0 + CX1) / 2, -0.06, (CZ0 + CZ1) / 2, CX1 - CX0, 0.06, CZ1 - CZ0, 'parquet'),
  /* the wing's front on the courtyard, which is also the room's north wall; its lining within the room */
  ...front(), ...lining(), ...lining(SX1 + 0.35, PX1, 0xb9b0a0, false),
  /* the room's other walls: the door to the guard's room in the south wall, to the telephone's room in the east */
  ...wallZ(SX0 - 0.175, SZ0, SZ1, H, 0.35, []),
  ...wallX(SZ1 + 0.175, SX0 - 0.35, PX1 + 0.35, H, 0.35, [[-2.75, 1.5, 3.6]]),
  ...wallZ(SX1 + 0.175, SZ0, SZ1, H, 0.35, [[-2.2, 1.3, 3.4]]),
  ...wallZ(PX1 + 0.175, SZ0, SZ1, H, 0.35, [], 0xb9b0a0),
  leaf(-1.75, SZ1 - 0.12, 0.75, 3.5, 0), leaf(SX1 - 0.12, -1.25, 1.25, 3.3, 90),
  /* the ceilings: the room's with a gilt cornice and a plain rosette (the chandelier switched off: «Мы загасили верхний свет»,
     p. 125), the telephone's room, the guard's room */
  box(0, H, 0, SX1 - SX0, 0.3, SZ1 - SZ0, 'plaster', 0xcdc4b2),
  ...[[0, SZ0 + 0.1, SX1 - SX0, 0.2], [0, SZ1 - 0.1, SX1 - SX0, 0.2]].map(([x, z, w, d]) => box(x!, H - 0.32, z!, w!, 0.32, d!, 'gilt', GILT_T)),
  ...[SX0 + 0.1, SX1 - 0.1].map((x) => box(x, H - 0.32, 0, 0.2, 0.32, SZ1 - SZ0, 'gilt', GILT_T)),
  cyl(TC[0], H - 0.08, TC[1], 0.9, 0.08, 'gilt', GILT_T),
  box((SX1 + PX1 + 0.35) / 2, H, 0, PX1 - SX1, 0.3, SZ1 - SZ0, 'plaster', 0xb9b0a0),
  box((KX0 + KX1) / 2, H, (KZ0 + KZ1) / 2, KX1 - KX0, 0.3, KZ1 - KZ0, 'plaster', 0xe4ddcc),
  /* the dado and the gilt frames of the panels on the room's walls (ours) */
  ...[-3.2, -0.9, 1.4, 3.7].map((z) => box(SX0 + 0.02, 1.4, z * 0.9, 0.03, 3.6, 1.7, 'gilt', GILT_T)),
  /* the field within each frame: the frame is a strip of gilt, not a sheet of it */
  ...[-3.2, -0.9, 1.4, 3.7].map((z) => box(SX0 + 0.032, 1.46, z * 0.9, 0.03, 3.48, 1.58, 'plaster', 0xd9d0bc)),
  box(SX0 + 0.03, 0, 0, 0.04, 0.95, SZ1 - SZ0, 'oak', 0x5a3a24),
  box(SX1 - 0.03, 0, 1.5, 0.04, 0.95, 5.8, 'oak', 0x5a3a24),
  /* the fireplace in the south wall with a mirror over it */
  box(2.6, 0, SZ1 - 0.28, 1.9, 1.15, 0.5, 'marble', 0xe9e2d6), box(2.6, 0.12, SZ1 - 0.512, 0.95, 0.75, 0.06, 'iron', 0x1a1918),
  box(2.6, 1.15, SZ1 - 0.3, 2.1, 0.06, 0.6, 'marble', 0xdcd4c6),
  box(2.6, 1.5, SZ1 - 0.055, 1.5, 2.2, 0.03, 'glass', undefined, 0.04), box(2.6, 1.42, SZ1 - 0.04, 1.7, 2.4, 0.02, 'gilt', GILT_T),
  /* the round table on its pedestal */
  cyl(TC[0], 0, TC[1], 0.9, 0.08, 'oak', OAKT), cyl(TC[0], 0.08, TC[1], 0.32, 0.64, 'oak', OAKT),
  cyl(TC[0], 0.72, TC[1], 2 * TR, 0.05, 'oak', 0x3a2416),
  /* the armchairs of the ring */
  ...Object.values(SEATS).flatMap((p) => chair(p, facing(p, LOOK))),
  /* the desk by the middle-east window and its lamp, the shade lit */
  box(DESK.x, 0, DESK.z, 1.5, 0.72, 0.78, 'oak', OAKT), box(DESK.x, 0.72, DESK.z, 1.56, 0.04, 0.82, 'oak', 0x3a2416),
  cyl(DESK.x + 0.45, 0.76, DESK.z - 0.12, 0.16, 0.03, 'bronze'), cyl(DESK.x + 0.45, 0.79, DESK.z - 0.12, 0.03, 0.36, 'bronze'),
  { kind: 'cone', at: [DESK.x + 0.45, 1.06, DESK.z - 0.12], size: [0.34, 0.2, 0.34], material: 'glass', glow: 0.9 },
  ...chair([DESK.x - 0.1, DESK.z + 0.75], 180, 0x5a2a24),
  /* the semicircular sofa against the east wall, open to the west */
  ...[-70, -25, 25, 70].flatMap((deg) => {
    const a = (deg * Math.PI) / 180, x = SOFA[0] + Math.cos(a) * 0.75, z = SOFA[1] + Math.sin(a) * 0.95;
    return [box(x, 0, z, 0.62, 0.42, 0.7, 'cloth', 0x6a2a26, undefined, -deg + 90),
      box(SOFA[0] + Math.cos(a) * 1.08, 0.42, SOFA[1] + Math.sin(a) * 1.3, 0.66, 0.5, 0.12, 'cloth', 0x6a2a26, undefined, -deg + 90)];
  }),
  /* the telephone's room: its table at the very door, a cupboard, chairs in covers; no light */
  box(PHONE.x, 0, PHONE.z, 0.9, 0.74, 0.6, 'oak', OAKT), box(PHONE.x, 0.74, PHONE.z, 0.96, 0.02, 0.66, 'oak', 0x3a2416),
  box(8.0, 0, SZ1 - 0.35, 1.6, 2.2, 0.6, 'oak', OAKT),
  /* chairs in their dust covers: a seat and a back under the cloth */
  ...([[6.9, 3.5, 160], [7.0, 0.6, 70], [9.8, -3.4, 200]] as const).flatMap(([x, z, t]) => {
    const a = (t * Math.PI) / 180;
    return [box(x, 0, z, 0.55, 0.48, 0.55, 'cloth', 0xcfc8b6, undefined, t), box(x + Math.sin(a) * 0.24, 0.48, z + Math.cos(a) * 0.24, 0.55, 0.52, 0.1, 'cloth', 0xcfc8b6, undefined, t)];
  }),
  /* the guard's room: a bench along the wall and a small table */
  box(KX0 + 0.3, 0, 6.6, 0.45, 0.45, 2.6, 'oak', OAKT), box(-0.9, 0, 7.6, 0.8, 0.74, 0.6, 'oak', OAKT),
  ...wallZ(KX0 - 0.175, KZ0, KZ1, H, 0.35, []),
  ...wallZ(KX1 + 0.175, KZ0, KZ1, H, 0.35, []),
  /* the hall-corridor: «очень широкую внутреннюю залу — коридор, с верхним тусклым освещением и галлереями наверху» (p. 116) */
  ...wallX(CZ0 - 0.175, CX0, CX1, CH, 0.35, [[-2.75, 1.5, 3.6], [-14, 1.6, 3.8], [9, 1.6, 3.8]], 0xe2dccb),
  ...wallX(CZ1 + 0.175, CX0, CX1, CH, 0.35, [], 0xe2dccb),
  ...wallZ(CX0 - 0.175, CZ0, CZ1, CH, 0.35, [[11.8, 2.2, 4.2]], 0xe2dccb),
  ...wallZ(CX1 + 0.175, CZ0, CZ1, CH, 0.35, [], 0xe2dccb),
  box(-14, 0, CZ0 + 0.02, 1.6, 3.8, 0.05, 'oak', OAKT), box(9, 0, CZ0 + 0.02, 1.6, 3.8, 0.05, 'oak', OAKT),
  box(CX0 - 0.2, 0, 11.8, 0.1, 4.2, 2.2, 'plaster', 0x1c1a18),
  /* the galleries along both long walls, their balustrades; the top light along the middle of the ceiling */
  ...[CZ0 + 0.55, CZ1 - 0.55].flatMap((z) => [
    box((CX0 + CX1) / 2, 6.0, z, CX1 - CX0, 0.3, 1.1, 'plaster', 0xd8d0bd),
    box((CX0 + CX1) / 2, 6.3, z + (z < 11 ? 0.5 : -0.5), CX1 - CX0, 0.1, 0.08, 'gilt', GILT_T),
    ...Array.from({ length: 23 }, (_, i) => box(CX0 + 1 + i * 1.9, 6.3, z + (z < 11 ? 0.5 : -0.5), 0.08, 0.95, 0.08, 'plaster', 0xe8e1d0)),
    box((CX0 + CX1) / 2, 7.25, z + (z < 11 ? 0.5 : -0.5), CX1 - CX0, 0.08, 0.14, 'oak', OAKT),
  ]),
  box((CX0 + CX1) / 2, CH, CZ0 + 0.9, CX1 - CX0, 0.3, 1.8, 'plaster', 0xe8e1d0),
  box((CX0 + CX1) / 2, CH, CZ1 - 0.9, CX1 - CX0, 0.3, 1.8, 'plaster', 0xe8e1d0),
  box((CX0 + CX1) / 2, CH + 0.1, (CZ0 + CZ1) / 2, CX1 - CX0, 0.06, CZ1 - CZ0 - 3.6, 'glass', undefined, 0.12),
  ...Array.from({ length: 12 }, (_, i) => box(CX0 + 2 + i * 3.7, CH + 0.04, (CZ0 + CZ1) / 2, 0.14, 0.14, CZ1 - CZ0 - 3.4, 'iron', 0x2a2a2c)),
  /* the night's litter on the parquet: mattresses in disorder, loaves, rifles laid down (Malyantovich p. 134; Trotsky p. 292) */
  ...Array.from({ length: 16 }, (_, i) => {
    const x = CX0 + 3 + i * 2.6 + (hash1(i + 0.4) - 0.5) * 1.2, z = CZ0 + 1.6 + hash1(i * 3.1) * 3.4;
    return box(x, 0, z, 1.9, 0.13, 0.8, 'cloth', [0x8c8576, 0x6e6a60, 0x9a907c][i % 3], undefined, Math.round((hash1(i * 7.7) - 0.5) * 60));
  }).filter((p) => Math.abs(p.at[0] + 2.75) > 1.6 && Math.abs(p.at[0] - 6) > 1.4),
  ...Array.from({ length: 7 }, (_, i) => box(CX0 + 5 + i * 5.8, 0.13, CZ0 + 1.9 + hash1(i * 5.3) * 2.6, 0.26, 0.11, 0.14, 'earth', 0x8a5a2e, undefined, Math.round(hash1(i) * 90))),
  ...Array.from({ length: 6 }, (_, i) => box(CX0 + 7 + i * 6.4, 0, CZ1 - 0.5 - hash1(i * 2.2) * 0.8, 1.25, 0.06, 0.06, 'timber', 0x4a3020, undefined, Math.round((hash1(i * 4.4) - 0.5) * 30))),

  /* the courtyard: the other three wings of the palace round it, three storeys, lit here and there */
  { kind: 'box', at: [-8, G, -56], size: [76, 21, 12], material: 'plaster', tint: FRONT, dress: { style: 'baroque', floors: 3, bays: 22, roof: 'hip', roofMaterial: 'roof' } },
  { kind: 'box', at: [-50, G, -27.5], size: [12, 21, 45], material: 'plaster', tint: FRONT, dress: { style: 'baroque', floors: 3, bays: 13, roof: 'hip', roofMaterial: 'roof' } },
  { kind: 'box', at: [33, G, -27.5], size: [12, 21, 45], material: 'plaster', tint: FRONT, dress: { style: 'baroque', floors: 3, bays: 13, roof: 'hip', roofMaterial: 'roof' } },
  /* the panes of the wing across the courtyard, lit here and there — Reed: «the light that streamed out of all the Winter Palace
     windows» (p. 99); which of them were lit is ours */
  ...[G + 1.6, G + 8.2, G + 14.6].flatMap((y, row) => Array.from({ length: 22 }, (_, i) => box(-42 + i * 3.4, y, -49.86, 1.5, 3.0, 0.05, 'glass', undefined,
    hash1(i * 1.7 + row * 3.3) < 0.55 ? 0.25 + 0.45 * hash1(i + row * 7.1) : 0.03))),
  /* the doorway from the courtyard to the stairs up to the hall-corridor */
  box(-24, G, FZ - FD / 2 - 0.05, 2.4, 3.6, 0.08, 'plaster', 0x1c1a18),
  { kind: 'stair', at: [-24, G, FZ - FD / 2 - 0.9], size: [2.6, 0.45, 1.2], count: 3, material: 'stone', tint: 0x8a857c },
];

/* the crowd: still figures of 1917 (one draw); along both walls of the hall-corridor «на всем протяжении ея стояли по обеим стенам
   солдаты и матросы» (p. 134); the courtyard «тоже был заполнен солдатами» (p. 134); in the room «полным полна народу» (p. 131) */
const CORRIDOR_CROWD: [number, number, number][] = [-1, 1].flatMap((side) => Array.from({ length: 22 }, (_, i): [number, number, number] => {
  const x = CX0 + 1.6 + i * 1.95 + (hash1(i * 3.7 + side) - 0.5) * 0.6, z = side < 0 ? CZ0 + 0.45 + hash1(i + 9) * 0.3 : CZ1 - 0.45 - hash1(i + 4) * 0.3;
  return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, side < 0 ? 180 + Math.round((hash1(i) - 0.5) * 40) : Math.round((hash1(i) - 0.5) * 40)];
}).filter(([x]) => Math.abs(x + 2.75) > 1.4 && Math.abs(x - 6) > 1.2 && x > CX0 + 1.2));
const YARD_CROWD: [number, number, number, number][] = Array.from({ length: 46 }, (_, i): [number, number, number, number] => {
  const x = -36 + hash1(i + 0.17) * 56, z = -12 - hash1(i + 5.3) * 30;
  return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round((hash1(i + 2.2) - 0.5) * 120), G];
}).filter(([x, z]) => Math.hypot(x + 24, z + 9) > 4 && Math.hypot(x - 2, z + 20) > 3.2);
const ROOM_CROWD: [number, number, number][] = [[-4.9, -2.4, 70], [-4.95, -0.6, 85], [-2.65, -3.85, 10], [-3.9, -3.75, 20], [-1.4, -3.8, 0], [1.4, -3.75, -10], [4.95, -0.5, -80]];

const ROOM_NOTE = 'Малянтович: «Комната была полным полна народу. Солдаты, матросы, красногвардейцы. Все вооруженные» («Былое», 1918, № 12, с. 131). Сколько их было и где стоял каждый, он не пишет: число и места наши.';
const clutter: Scatter[] = [
  { kind: 'stander', at: ROOM_CROWD,
    note: once('Вооружённые люди вдоль стен комнаты.', ROOM_NOTE, at('mal1918', 'с. 131')) },
  { kind: 'stander', at: CORRIDOR_CROWD,
    note: once('Солдаты и матросы по обеим стенам зала-коридора.', 'Малянтович: «Когда вошли в залу-коридор, на всем протяжении ея стояли по обеим стенам солдаты и матросы» («Былое», 1918, № 12, с. 134). Их число и места наши.', at('mal1918', 'с. 134')) },
  { kind: 'stander', at: YARD_CROWD,
    note: once('Солдаты во дворе.', 'Малянтович: «Двор, очевидно, тоже был заполнен солдатами» («Былое», 1918, № 12, с. 134). Сколько их было, он в темноте не видел: число, места и одежда наши.', at('mal1918', 'с. 134')) },
  { kind: 'woodpile', at: [[-34, -9.5, 0, G], [-28, -15, 30, G], [-12, -9, 80, G], [6, -11.5, 10, G], [16, -16, 60, G], [-4, -38, 0, G], [-30, -40, 40, G], [20, -36, 20, G]],
    note: once('Дрова во дворе.', 'Малянтович: «Весь двор был усеян, очевидно, разбросанными поленьями дров, потому что они постоянно попадались под ноги»; на площади — «узкий проход между большими поленницами дров» («Былое», 1918, № 12, с. 134); Рид: «the barricade of fire-wood» (с. 99). Где лежали дрова и сколько, наше.',
      at('mal1918', 'с. 134'), at('reed1919', 'p. 99')) },
  { kind: 'lantern', at: [[-26, -7.4, 0, G], [-18, -46, 0, G], [4, -46, 0, G], [24, -24, 0, G], [-40, -24, 0, G]],
    note: once('Фонари во дворе.', 'Троцкий пишет о «ярком электрическом свете во дворе» и «высоких электрических фонарях по бокам ворот» (т. 2, ч. 2, с. 286); их вид и места здесь наши.', at('trotsky1933', 'с. 286')) },
  { kind: 'campfire', at: [[2, -20, 0, G]],
    note: ours('Костёр, у которого греются.', 'Троцкий: в резервах «солдаты и красногвардейцы грелись вокруг костров, задымившихся с наступлением темноты» (т. 2, ч. 2, с. 282) — на площади и улицах вокруг дворца; костёр во дворе — наше допущение.', at('trotsky1933', 'с. 282')) },
  { kind: 'chandelier', at: [[-18, 11.8, 0, 7.6], [-6, 11.8, 0, 7.6], [6, 11.8, 0, 7.6]], scale: 0.42,
    note: ours('Люстры зала-коридора.', 'Днём зал освещался сверху, «тусклым» светом (Малянтович, с. 116); ночью, по Риду, свет шёл из всех окон дворца (с. 99). Сами люстры — наше допущение.', at('mal1918', 'с. 116'), at('reed1919', 'p. 99')) },
];

/* H-24: the card opens with the person, not with the coat; since lane P the ministers have their own faces («Облик +») */
const CIVIL = ' Пиджачная пара — облик штатского 1917 года.';
const UNIFORM = ' Форма упрощена: погон, орденов и знаков различия фигура не передаёт.';

export const winterPalace1917: RoomScene = {
  schemaVersion: '2.31',
  id: 'winter-palace-1917',
  place: 'Петроград',
  title: 'Зимний дворец: Малая столовая',
  year: 1917,
  date: '1917-11-08',
  hour: 2.2,
  lat: 59.9405,
  lng: 30.3135,
  north: 0,
  calendar: 'julian',
  dateLine: '26 октября (8 ноября) 1917 года, два часа ночи',
  person: { name: 'В. А. Антонов-Овсеенко', life: 'член Военно-революционного комитета; объявил министрам арест' },
  lede: yes('Ночь на 26 октября (8 ноября) 1917 года, Зимний. Министры ждут в полутьме: лампа под газетой, один живой телефон. В 2:10 входит Антонов-Овсеенко: «Вы арестованы».',
    at('mal1918', 'с. 125, 131'), at('trotsky1933', 'с. 293')),
  spaces: [
    { id: 'stolovaya', name: 'Малая столовая', kind: 'interior', bounds: [SX0 + 0.3, SX1 - 0.3, SZ0 + 0.3, SZ1 - 0.3], ceiling: H - 0.2,
      blocks: [[TC[0] - TR - 0.05, TC[0] + TR + 0.05, TC[1] - TR - 0.05, TC[1] + TR + 0.05], [DESK.x - 0.8, DESK.x + 0.8, SZ0, DESK.z + 0.45],
        [SOFA[0] - 1.0, SX1, SOFA[1] - 1.4, SOFA[1] + 1.4], [1.6, 3.6, SZ1 - 0.55, SZ1]],
      eye: [-5.0, 1.7, 4.0], aim: [0.4, 1.05, -0.6], fov: 62,
      doors: [{ to: 'karaul', at: [-2.75, SZ1 - 0.35], label: 'В караульную, к коридору' }, { to: 'phone', at: [SX1 - 0.35, -2.2], label: 'В комнату с телефоном' }] },
    { id: 'phone', name: 'Комната с телефоном', kind: 'interior', bounds: [SX1 + 0.65, PX1 - 0.3, SZ0 + 0.3, SZ1 - 0.3], ceiling: H - 0.2,
      blocks: [[PHONE.x - 0.5, PHONE.x + 0.5, PHONE.z - 0.35, PHONE.z + 0.35], [7.2, 8.8, SZ1 - 0.7, SZ1]],
      eye: [10.1, 1.7, 3.6], aim: [6.5, 1.0, -2.9], fov: 60,
      doors: [{ to: 'stolovaya', at: [SX1 + 0.75, -2.2], label: 'В столовую' }] },
    { id: 'karaul', name: 'Караульная', kind: 'interior', bounds: [KX0 + 0.3, KX1 - 0.3, KZ0 + 0.3, KZ1 - 0.3], ceiling: H - 0.2,
      blocks: [[KX0, KX0 + 0.6, 5.2, 8.0], [-1.35, -0.45, 7.25, 7.95]],
      eye: [-0.7, 1.7, 5.4], aim: [-3.6, 1.2, 7.7], fov: 64,
      doors: [{ to: 'stolovaya', at: [-2.75, KZ0 + 0.4], label: 'В столовую' }, { to: 'corridor', at: [-2.75, KZ1 - 0.4], label: 'В зал-коридор' }] },
    { id: 'corridor', name: 'Зал-коридор', kind: 'interior', bounds: [CX0 + 0.3, CX1 - 0.3, CZ0 + 0.3, CZ1 - 0.3], ceiling: CH - 0.3,
      eye: [8, 1.7, 11.8], aim: [-12, 2.6, 11.6], fov: 60,
      doors: [{ to: 'karaul', at: [-2.75, CZ0 + 0.4], label: 'В караульную' }, { to: 'dvor', at: [CX0 + 0.4, 11.8], label: 'По лестнице во двор' }] },
    { id: 'dvor', name: 'Двор дворца', kind: 'yard', floor: G, bounds: [-42, 26, -48, FZ - FD / 2 - 1.2], ceiling: 60,
      eye: [-20, G + 1.7, -12], aim: [0, G + 3.2, -24], fov: 58,
      doors: [{ to: 'corridor', at: [-24, FZ - FD / 2 - 1.6], label: 'Наверх, в зал-коридор' }] },
  ],
  fabric: {
    parts: fabric,
    measure: ours('Министры ушли из залов на Неву во внутренние покои: «кабинет» окнами во двор, рядом — комната без выхода с телефоном, вход — из зала-коридора через комнату поменьше.',
      'Малянтович: «Кабинет и смежная комната были больших размеров. В очень больших частных квартирах, в особняках, таких размеров бывают только залы» («Былое», 1918, № 12, с. 124); круглый стол посредине, письменный стол у окна, ковёр, полукруглый диван — с. 125—126. Обмеров нет: размеры, высота, окна и убранство — наши.',
      at('mal1918', 'с. 124—126')),
    reconstructed: [
      'Комната 11 × 8,8 м, потолок 6,2 м, три окна во двор; комната с телефоном 5,5 × 8,8 м; караульная 5,5 × 3,9 м — наши меры: Малянтович пишет только, что комнаты были «больших размеров» (с. 124).',
      'Обстановка комнаты с телефоном (стол, шкаф, стулья в чехлах, гладкие стены) и караульной (скамья, столик) — наша: Малянтович пишет только, что соседняя комната была «без выхода» и в ней был телефон (с. 124—125).',
      'Название «Малая столовая» стоит по заданию проекта: в прочитанных изданиях его нет. Малянтович называет комнату «кабинетом» и пишет, что «кто-то сказал», будто это бывший кабинет Николая II (с. 124); Антонов-Овсеенко — «небольшой угловой комнатой» (1933, с. 319).',
      'Что окна во двор, а не на Неву, — по Малянтовичу (с. 124) и Троцкому (т. 2, ч. 2, с. 281): министры ушли из Малахитового зала, окнами на Неву, когда начало темнеть. Двор, его размер, три крыла вокруг и цвет стен — схема: плана дворца 1917 года мы не читали.',
      'Светлые стены цвета слоновой кости с золочёными рамами, малиновая обивка кресел, ковёр в два цвета, камин с зеркалом, шторы — наше убранство дворцовой комнаты; источник называет только «мягкий ковер во всю комнату», диван и кресла (с. 126).',
      'Двенадцать кресел вокруг стола и место каждого министра, кроме Малянтовича рядом с Коноваловым (с. 130), — наши.',
      'Зал-коридор: ширина, длина, высота 10,5 м, галереи, верхний свет, двери — схема по словам Малянтовича («очень широкую внутреннюю залу — коридор, с верхним тусклым освещением и галлереями наверху», с. 116); тюфяки, хлеб, винтовки на полу — по нему же (с. 134) и Троцкому (с. 292), их число и места наши.',
      'Стороны света сцены и азимут комнаты наши; точка на карте — Зимний дворец, место комнаты внутри здания не сверено.',
    ],
  },
  items: [
    {
      id: 'protokol', name: 'Протокол ареста', shape: 'tar-verses', space: 'stolovaya', at: [SEATS.antonov[0] + 0.33, TOP, SEATS.antonov[1] + 0.41], turn: 160, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Антонов пишет протокол прямо за столом и опрашивает каждого. Обыскивать не велит: «Я вам верю на слово».',
        at('mal1918', 'с. 131')),
      detail: yes('Протокол читают вслух и просят отзываться: 15 членов правительства, Пальчинский, Рутенберг, генерал Борисов и офицер Чистяков. У Троцкого — 18 человек «включая и ближайших помощников».',
        at('mal1918', 'с. 133'), at('trotsky1933', 'с. 294')),
      action: { verb: 'Огласить протокол', done: '«Запишу вас последним — девятнадцатым»', states: 2 },
    },
    {
      id: 'watch', name: 'Карманные часы', shape: 'pokl-watch', space: 'stolovaya', at: [SEATS.antonov[0] + 0.56, TOP, SEATS.antonov[1] + 0.51], turn: 40, feel: 'metal', lenses: ['science', 'history'],
      caption: yes('«Часы показывали 2 ч. 10 минут ночи на 26-ое октября». То же время стоит в сообщении ВРК, прочитанном на съезде Советов.',
        at('trotsky1933', 'с. 293'), at('antonov1933', 'с. 321')),
      detail: ours('Ночь шла по часам: «Стрелка часов перешла за 8 часов», потом «переползла за девять», к полуночи «приближалась к 12 часам», — отмечает Малянтович.',
        'Чьи часы видели министры и Троцкий в своём пересказе, не сказано; карманные часы на столе — наши.',
        at('mal1918', 'с. 125, 126, 129')),
      action: { verb: 'Открыть крышку', done: '2 ч. 10 мин.', states: 2 },
    },
    {
      id: 'telephone', name: 'Телефон', shape: 'telephone', space: 'phone', at: [PHONE.x, 0.76, PHONE.z], turn: 200, feel: 'metal', lenses: ['science', 'history'],
      caption: yes('В тёмной комнате без выхода стоит телефон. Он один работал до двух часов ночи — до самого ареста.',
        at('mal1918', 'с. 125')),
      detail: yes('Около двух часов Малянтовича позвал к телефону друг: «Ну, как вы там?» — «Ничего, бодры». Троцкий называет последним звонок Кишкина — просьбу о подмоге.',
        at('mal1918', 'с. 129'), at('trotsky1933', 'с. 290—291')),
      action: { verb: 'Снять трубку', done: '«Ну, как вы там?»', states: 2 },
    },
    {
      id: 'gazeta', name: 'Газета у лампы', shape: 'newspaper', space: 'stolovaya', at: [DESK.x - 0.15, 0.76, DESK.z + 0.05], turn: 12, feel: 'paper', lenses: ['science', 'society'],
      caption: yes('Верхний свет погасили. На письменном столе у окна горит одна лампа, загороженная от окна газетным листом.',
        at('mal1918', 'с. 125'), at('trotsky1933', 'с. 281')),
      detail: yes('С набережных видели, как дворец, «только что игравший сотнями электрических лампочек, сразу потонул в сумраке». А днём министры сидели в Малахитовом зале, окнами на Неву.',
        at('trotsky1933', 'с. 281'), at('mal1918', 'с. 116, 124')),
      action: { verb: 'Развернуть газету', done: 'Свет загорожен от окна', states: 2 },
    },
    {
      id: 'pepelnitsa', name: 'Стакан от снаряда', shape: 'smolny-tincup', space: 'stolovaya', at: [TC[0] + 0.35, TOP, TC[1] - 0.45], turn: 0, feel: 'metal', lenses: ['science', 'history'],
      caption: once('Пальчинский принёс стакан от снаряда, пробившего стену. «Пепельница на стол нашим преемникам», — сказал кто-то.',
        'Малянтович, «Былое», 1918, № 12, с. 126—127; Троцкий пересказывает тот же случай: «осколок снаряда» (т. 2, ч. 2, с. 288). Форма в руке — жестяная кружка из набора предметов, а не сам стакан снаряда: его вид не описан.',
        at('mal1918', 'с. 126—127'), at('trotsky1933', 'с. 288')),
      detail: once('Адмирал Вердеревский определил: «С „Авроры“». Но с крейсера стреляли холостым — так «свидетельствует Флеровский»; из 35 выстрелов крепости попали два, в штукатурку.',
        'Расхождение: Вердеревский у Малянтовича (с. 127) и в пересказе Троцкого (с. 288) против Троцкого и Флеровского (с. 287—288); Рид приписывает два попадания в карниз снарядам «Авроры» (p. 106).',
        at('mal1918', 'с. 127'), at('trotsky1933', 'с. 287—288'), at('reed1919', 'p. 106')),
    },
    {
      id: 'nabroski', name: 'Черновики воззваний', shape: 'tol-manuscript', space: 'stolovaya', at: [TC[0] - 0.45, TOP, TC[1] - 0.25], turn: 200, feel: 'paper', lenses: ['art', 'history'],
      caption: once('Начатые воззвания, зачёркнутые строки и рассеянные геометрические узоры на полях: министры слушали друг друга.',
        'Рид видел такие листы перед каждым пустым местом на длинном столе под зелёным сукном в «золотой и малахитовой» комнате (p. 103); что они лежали и в этой комнате — наше допущение.',
        at('reed1919', 'p. 102—103')),
      detail: yes('Один лист, рукой Коновалова, Рид забрал себе: «The Provisional Government appeals to all classes to support the Provisional Government—». Перевод редакции: «Временное правительство призывает все классы поддержать Временное правительство…»',
        at('reed1919', 'p. 103')),
      action: { verb: 'Перевернуть лист', done: '«…appeals to all classes…»', states: 2 },
    },
    {
      id: 'ultimatum', name: 'Ультиматум ВРК', shape: 'mal-note', space: 'stolovaya', at: [TC[0] + 0.55, TOP, TC[1] + 0.5], turn: -20, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('«Бумажка» Кишкина — ультиматум ВРК: сдаться в 20 минут, иначе огонь с «Авроры» и Петропавловки. Отвечать не стали.',
        at('mal1918', 'с. 125')),
      detail: yes('Ультиматум Кишкин получил вечером и принёс, когда прошло «более получаса». Парламентёра отпустили «с объявлением, что никакого ответа не будет».',
        at('mal1918', 'с. 124—125')),
      action: { verb: 'Развернуть', done: '«…в течение 20 минут»', states: 2 },
    },
    {
      id: 'bilet', name: 'Билет Гвоздева', shape: 'smolny-card', space: 'stolovaya', at: [TC[0] + 1.05, TOP, TC[1] + 0.55], turn: 30, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('Министр труда Гвоздев показывает матросам билет члена совета рабочих и солдатских депутатов: «Какой же я буржуй!»',
        at('mal1918', 'с. 132')),
      detail: yes('«Какую же я кровушку пил, когда я сам — простой рабочий». При самодержавии он сидел «за рабочих». На него смотрят с недоумением, иные с сочувствием.',
        at('mal1918', 'с. 132')),
      action: { verb: 'Показать билет', done: '«Вот, видите, билет»', states: 2 },
    },
    {
      id: 'vintovka', name: 'Винтовка юнкера', shape: 'smolny-rifle', space: 'corridor', at: [-4.4, 0, CZ0 + 0.35], turn: 0, feel: 'metal', lenses: ['history', 'science'],
      caption: once('Винтовку отдал юнкер последнего караула: «С трудом вырываем винтовки из их рук», — пишет Антонов-Овсеенко.',
        'Антонов-Овсеенко, «В семнадцатом году», 1933, с. 319. Марка — трёхлинейная винтовка 1891 года: так Стивени описывает оружие русской пехоты (1914, p. 57); каким оружием был вооружён этот караул, Антонов не пишет. Примкнутый штык — от формы из набора.',
        at('antonov1933', 'с. 319'), at('steveni1914', 'p. 57')),
      detail: yes('Днём Рид видел здесь казарму: грязные тюфяки рядами на паркете, винтовки в козлах между ними, пулемёты на подоконниках, окурки и пустые бутылки с французскими этикетками.',
        at('reed1919', 'p. 79—80')),
    },
  ],
  quest: {
    title: 'Последняя ночь Временного правительства',
    steps: [
      { prompt: 'Почему в комнате полутьма? Разверните газету у лампы на письменном столе.', need: { item: 'gazeta', state: 1 },
        reveal: yes('«Раз мы решили здесь оставаться, — сказал адмирал Вердеревский, когда начало темнеть, — надо перейти в какое-нибудь внутреннее помещение. Здесь мы под обстрелом».',
          at('mal1918', 'с. 125')) },
      { prompt: 'Кому звонили министры? Снимите трубку телефона в тёмной соседней комнате.', need: { item: 'telephone', state: 1 },
        reveal: yes('Кишкин просил товарища министра финансов Хрущова передать кадетам: нужна хоть небольшая подмога. «Что это за партия, которая не может послать хотя бы 300 вооруженных человек!»',
          at('trotsky1933', 'с. 290')) },
      { prompt: 'Кого арестовали? Огласите протокол Антонова.', need: { item: 'protokol', state: 1 },
        reveal: yes('«Меня пропустили», — сказал Терещенко, когда список дочитали. «Благодарю вас. Запишу вас последним — девятнадцатым». Комнату опечатали, министров повели пешком.',
          at('mal1918', 'с. 133')) },
    ],
    finale: yes('«В шестом часу утра 26-го октября мы были разведены по камерам Трубецкого бастиона. Я был помещен в камере № 55», — закончил Малянтович.',
      at('mal1918', 'с. 141')),
  },
  eggs: [
    { id: 'katorga', item: 'protokol', title: 'Старое знакомство',
      reveal: once('В крепости, над списком, Малянтович спросил Антонова: «Меня не узнаете?» Лет десять назад он прятал его в Москве после побега с каторги.',
        'Только у Антонова-Овсеенко («В семнадцатом году», 1933, с. 320—321); в воспоминаниях Малянтовича этого разговора нет.',
        at('antonov1933', 'с. 320—321')) },
    { id: 'coat', item: 'ultimatum', title: 'Пальто Кишкина',
      reveal: yes('Когда министры стали надевать пальто и шляпы, у Кишкина не оказалось ни пальто, ни шляпы: «куда-то исчезли». А ещё вечером он, врач, перевязывал раненых юнкеров.',
        at('mal1918', 'с. 128, 131')) },
    { id: 'parole', item: 'vintovka', title: 'Честное слово',
      reveal: yes('Офицеров и юнкеров обезоружили и отпустили под честное слово не выступать против советской власти. «Лишь немногие из них сдержали обещание», — пишет Троцкий.',
        at('trotsky1933', 'с. 294'), at('antonov1933', 'с. 321—322')) },
  ],
  horizon: {
    then: yes('А за кварталом от Зимнего жизнь шла как обычно: ходили трамваи, были открыты театры и кино. В Народном доме Шаляпин пел в «Дон Карлосе».',
      at('trotsky1933', 'с. 290'), at('reed1919', 'p. 83')),
    today: {
      ...yes('Сегодня школа изучает эти дни в рамке Историко-культурного стандарта — как часть Великой российской революции 1917—1922 годов.',
        at('bogdanova', 'заглавие', 'S')),
      asof: '2017',
    },
    vector: {
      forecast: yes('Юнкерам министры сказали: полномочия сдадут только Учредительному собранию — оно «созывается через три недели — ждать недолго».',
        at('mal1918', 'с. 124')),
      outcome: yes('Учредительное собрание открылось 5 (18) января 1918 года. В четыре утра матрос сказал, что «караул устал», а в ночь на 7 (20) января ВЦИК распустил собрание.',
        at('tyrkova1919', 'p. 360'), at('decrees1957', 'с. 336', 'S')),
    },
  },
  sametime: [
    { id: 'smolny', date: '1917-11-08', place: 'Петроград, Смольный',
      line: yes('После двух часов ночи президиум съезда Советов объявляет перерыв. Потом Каменев читает телефонограмму Антонова: Зимний взят, правительство арестовано.',
        at('trotsky1933', 'с. 339')) },
    { id: 'duma', date: '1917-11-07', place: 'Невский у Екатерининского канала',
      line: yes('Колонна в три-четыре сотни человек идёт из Думы «умереть в Зимнем». Матросы не пускают; Прокопович с зонтиком в руке зовёт вернуться в Думу.',
        at('reed1919', 'p. 97—98')) },
    { id: 'gippius', date: '1917-11-07', place: 'Петроград, Сергиевская улица',
      line: yes('Зинаида Гиппиус пишет дневник при огарке: «Электричество погасло. Теперь 7 ч. 40 минут вечера. Продолжаю с огарком…»',
        at('gippius1929', 'с. 213')) },
    { id: 'kerensky', date: '1917-11-07', place: 'Петроград — дорога на Лугу',
      line: yes('Утром Керенский уехал навстречу войскам. Один из двух автомобилей ему дало, по его просьбе, одно из союзнических посольств.',
        at('mal1918', 'с. 115')) },
    { id: 'paper', date: '1917-11-07', place: 'Петроград, Невский',
      line: yes('У Михайловской улицы человека с охапкой газеты «Рабочий и солдат» осаждают, предлагая за номер рубль, пять, десять рублей.',
        at('reed1919', 'p. 83')) },
  ],
  sound: [
    { id: 'quill', space: 'stolovaya', gain: 0.2, note: once('Скрип пера: Антонов пишет протокол.', 'Малянтович: «Антонов стал писать протокол, как потом оказалось, черновой» («Былое», 1918, № 12, с. 131); чем он писал, не сказано; звук синтезирован.', at('mal1918', 'с. 131')) },
    { id: 'crowd', space: 'stolovaya', gain: 0.22, note: once('Гул голосов в комнате.', 'Малянтович: «В комнате стоит гул» (с. 132); звук синтезирован.', at('mal1918', 'с. 132')) },
    { id: 'clock', space: 'stolovaya', gain: 0.12, note: ours('Тиканье часов.', 'Время ночи Малянтович отмечает по стрелке часов (с. 125—129); звук синтезирован.', at('mal1918', 'с. 125')) },
    { id: 'steps', space: 'corridor', gain: 0.24, note: once('Шаги и голоса в зале-коридоре.', 'Малянтович: шум «сразу стал рости, шириться и приближаться»; «топот ног» у двери (с. 129—130); звук синтезирован.', at('mal1918', 'с. 129—130')) },
    { id: 'wind', space: 'dvor', gain: 0.24, note: ours('Холодный ночной ветер во дворе.', 'Рид: «the cold, nervous night» (p. 106); ветра никто не описал; звук синтезирован.', at('reed1919', 'p. 106')) },
  ],
  people: [
    /* the room: Antonov writes, the ministers at the table, the armed men about them (Malyantovich pp. 130—133) */
    { id: 'antonov', space: 'stolovaya', dress: 'suit-1917', pose: 'write', at: SEATS.antonov, turn: facing(SEATS.antonov, LOOK), palette: [0x3a3632, 0x2a2826, 0xd8d2c4], height: 1.62,
      note: yes('В. А. Антонов-Овсеенко пишет протокол. Малянтович: «маленький человечек… в распахнутом пальто, в широкой фетровой шляпе… В очках». Шляпы и очков фигура не передаёт.',
        at('mal1918', 'с. 130—131'), at('trotsky1933', 'с. 292')) },
    { id: 'chudnovsky', space: 'stolovaya', dress: 'greatcoat-1917', pose: 'stand', at: seat(250, 2.55), turn: facing(seat(250, 2.55), LOOK), palette: [0x7a7258, 0x5a5440, 0x3a3226], height: 1.84,
      note: yes('Г. И. Чудновский: «высокий молодой человек в военной солдатской форме, цвета хаки». Его назначат комендантом дворца. Шинель вместо гимнастёрки — упрощение.',
        at('mal1918', 'с. 131, 133')) },
    { id: 'konovalov', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: SEATS.konovalov, turn: facing(SEATS.konovalov, LOOK), palette: [0x2a2c30, 0x222428, 0xe4e0d6], height: 1.76,
      note: yes('А. И. Коновалов, заместитель министра-председателя: «Временное правительство здесь… Что вам угодно?» — «Члены временного правительства подчиняются насилию и сдаются».' + CIVIL,
        at('mal1918', 'с. 131'), at('trotsky1933', 'с. 293')) },
    { id: 'malyantovich', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: SEATS.malyantovich, turn: facing(SEATS.malyantovich, LOOK), palette: [0x34302c, 0x26241f, 0xdcd8cc], height: 1.72,
      note: yes('П. Н. Малянтович, министр юстиции, автор воспоминаний, по которым поставлена сцена: «Сели. Я оказался рядом с Коноваловым».' + CIVIL, at('mal1918', 'с. 130')) },
    { id: 'kartashev', space: 'stolovaya', dress: 'suit-1917', pose: 'talk', at: SEATS.kartashev, turn: facing(SEATS.kartashev, [SEATS.kartashev[0] + 0.2, 3.1]), palette: [0x2c2a2e, 0x232126, 0xe0dcd2], height: 1.74,
      note: yes('А. В. Карташев, министр исповеданий, беседует с двумя матросами: «Карташев сидит на стуле, откинувшись назад, смотрит глубокими и ласковыми глазами».' + CIVIL, at('mal1918', 'с. 131—132')) },
    { id: 'sailor-a', space: 'stolovaya', dress: 'sailor-1917', pose: 'talk', at: [-0.65, 3.15], turn: facing([-0.65, 3.15], SEATS.kartashev), palette: [0x1b1e26, 0xe8e6df, 0x2a2f3c], height: 1.78,
      note: yes('Матрос слушает Карташева: «оба матросы, опираясь на винтовки, нагнулись к нему и слушали внимательно. И лица у них человеческие». Лицо не изображено.', at('mal1918', 'с. 132')) },
    { id: 'sailor-b', space: 'stolovaya', dress: 'sailor-1917', pose: 'stand', at: [0.55, 3.2], turn: facing([0.55, 3.2], SEATS.kartashev), palette: [0x1d2029, 0xe4e2da, 0x262b36], height: 1.82,
      note: yes('Второй матрос у стула Карташева, опершись на винтовку. Винтовки фигура не держит. Лицо не изображено.', at('mal1918', 'с. 132')) },
    { id: 'kishkin', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: SEATS.kishkin, turn: facing(SEATS.kishkin, LOOK), palette: [0x3a3a3c, 0x2c2c2e, 0xe6e2d8], height: 1.7,
      note: yes('Н. М. Кишкин, уполномоченный правительства по охране Петрограда, врач по профессии. Когда пришли, сказал: «Скажите, что мы не хотим кровопролития… мы сдаемся».' + CIVIL, at('mal1918', 'с. 118, 130'), at('trotsky1933', 'с. 289')) },
    { id: 'nikitin', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: SEATS.nikitin, turn: facing(SEATS.nikitin, LOOK), palette: [0x30302c, 0x262620, 0xdedad0], height: 1.75,
      note: yes('А. М. Никитин, министр внутренних дел, — весь вечер «больше всех» говорил по телефону.' + CIVIL, at('mal1918', 'с. 116, 120')) },
    { id: 'maslov', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: SEATS.maslov, turn: facing(SEATS.maslov, LOOK), palette: [0x3c3830, 0x2a2822, 0xd8d4c8], height: 1.7,
      note: yes('С. Л. Маслов, министр земледелия; вечером вместе с Коноваловым, Карташевым и Малянтовичем говорил с юнкерами.' + CIVIL, at('mal1918', 'с. 116, 124')) },
    { id: 'liverovsky', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: SEATS.liverovsky, turn: facing(SEATS.liverovsky, LOOK), palette: [0x2e3034, 0x24262a, 0xe2ded4], height: 1.78,
      note: yes('А. В. Ливеровский, министр путей сообщения.' + CIVIL, at('mal1918', 'с. 116'), at('antonov1933', 'с. 321')) },
    { id: 'tretyakov', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: SEATS.tretyakov, turn: facing(SEATS.tretyakov, LOOK), palette: [0x262422, 0x1e1c1a, 0xe8e4da], height: 1.74,
      note: yes('С. Н. Третьяков, председатель Экономического совета.' + CIVIL, at('mal1918', 'с. 116')) },
    { id: 'bernatsky', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: SEATS.bernatsky, turn: facing(SEATS.bernatsky, LOOK), palette: [0x383430, 0x2a2622, 0xdcd6ca], height: 1.72,
      note: yes('М. В. Бернацкий, министр финансов.' + CIVIL, at('mal1918', 'с. 116'), at('antonov1933', 'с. 321')) },
    { id: 'manikovsky', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: SEATS.manikovsky, turn: facing(SEATS.manikovsky, LOOK), palette: [0x5f5c48, 0x2a2822, 0x5f5c48], height: 1.74,
      note: yes('Генерал А. А. Маниковский, управляющий военным министерством; вечером лежал «в кресле, положив ноги на мягкий стул».' + UNIFORM, at('mal1918', 'с. 116, 126')) },
    { id: 'verderevsky', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: SEATS.verderevsky, turn: facing(SEATS.verderevsky, LOOK), palette: [0x1a2030, 0x141824, 0xc9a24a], height: 1.78,
      note: yes('Контр-адмирал Д. Н. Вердеревский, морской министр, весь вечер ходил по комнате, «засунув, как всегда, руки в карманы брюк».' + UNIFORM, at('mal1918', 'с. 120, 126')) },
    { id: 'tereshchenko', space: 'stolovaya', dress: 'suit-1917', pose: 'sit', at: [SOFA[0] - 0.55, SOFA[1]], turn: 90, palette: [0x24262c, 0x1c1e22, 0xeae6dc], height: 1.8,
      note: yes('М. И. Терещенко, министр иностранных дел: «На диване сидит Терещенко и, по обыкновению, усиленно курит». Папиросы фигура не держит.' + CIVIL, at('mal1918', 'с. 126, 132')) },
    { id: 'gvozdev', space: 'stolovaya', dress: 'worker-1917', pose: 'talk', at: [1.45, 2.4], turn: facing([1.45, 2.4], [2.3, 3.2]), palette: [0x2e2b28, 0x3e3a36, 0x2e2b28], height: 1.7,
      note: yes('К. А. Гвоздев, министр труда, «простой рабочий, от станка»: показывает свой билет. Одежда — рабочая куртка: как он был одет, Малянтович не пишет.', at('mal1918', 'с. 132, 135')) },
    { id: 'soldier', space: 'stolovaya', dress: 'greatcoat-1917', pose: 'stand', at: [2.3, 3.25], turn: facing([2.3, 3.25], [1.45, 2.4]), palette: [0x66645a, 0x4c4a40, 0x33291f], height: 1.74,
      note: once('Солдат слушает Гвоздева.', 'Малянтович: «На него посматривают с недоумением, иные с сочувствием» (с. 132); кто именно слушал, не сказано: солдат наш.', at('mal1918', 'с. 132')) },
    { id: 'palchinsky', space: 'stolovaya', dress: 'frockcoat-19c', pose: 'stand', at: [-3.3, -2.6], turn: facing([-3.3, -2.6], LOOK), palette: [0x202226, 0x2c2c30, 0xe6e2d8], height: 1.7,
      note: yes('П. И. Пальчинский, помощник Кишкина по обороне: «юркая, подвижная сюртучная фигура», — пишет Антонов. Весь вечер обещал: «Продержимся до утра!» Лицо не изображено.',
        at('antonov1933', 'с. 319'), at('mal1918', 'с. 118, 128')) },
    { id: 'redguard', space: 'stolovaya', dress: 'worker-1917', pose: 'stand', at: [-1.6, 3.9], turn: facing([-1.6, 3.9], LOOK), palette: [0x2a2622, 0x3a3530, 0xa82a22], height: 1.76,
      note: yes('Красногвардеец у двери. «Некоторые вооружены в высшей степени: винтовка, два револьвера, шашка, две пулеметных ленты». Оружия фигура не держит; лицо ни с кого не списано.', at('mal1918', 'с. 131')) },
    /* the guard's room */
    { id: 'junker', space: 'karaul', dress: 'greatcoat-1917', pose: 'stand', at: [-1.5, 6.0], turn: facing([-1.5, 6.0], [-2.75, 4.8]), palette: [0x5a5a52, 0x404038, 0x8a2a22], height: 1.72,
      note: once('Юнкер, который спросил: «Как прикажет временное правительство! Защищаться до последнего человека?» Ему ответили: «Не надо крови! Надо сдаваться».',
        'Малянтович, с. 129—130. Шинель «до пят» — облик юнкеров у Троцкого (т. 2, ч. 2, с. 136); красные погоны юнкерских училищ, о которых пишет Рид (p. 79), фигура не передаёт. Где он стоял после сдачи, не сказано.',
        at('mal1918', 'с. 129—130'), at('reed1919', 'p. 79')) },
    { id: 'guard-a', space: 'karaul', dress: 'worker-1917', pose: 'stand', at: [-4.3, 7.3], turn: facing([-4.3, 7.3], [-2.75, 6.5]), palette: [0x332e28, 0x45403a, 0xa82a22], height: 1.7,
      note: once('Караул у двери к министрам.', 'Антонов: «Спешно сформирован караул» («В семнадцатом году», с. 320); Малянтович: «В комнате, ведущей в коридор, помещался караул» (с. 125) — о юнкерах до ареста. Кто стоял здесь после, не сказано.', at('antonov1933', 'с. 320'), at('mal1918', 'с. 125')) },
    { id: 'guard-b', space: 'karaul', dress: 'sailor-1917', pose: 'stand', at: [-0.9, 7.0], turn: facing([-0.9, 7.0], [-2.75, 6.5]), palette: [0x1c1f26, 0xe8e4da, 0x262b36], height: 1.8,
      note: once('Матрос караула.', 'Малянтович: стража — «и матросы, и красногвардейцы» (с. 135); место наше.', at('mal1918', 'с. 135')) },
    /* the hall-corridor: the women of the battalion under guard, a patrol */
    { id: 'udarnitsa-a', space: 'corridor', dress: 'greatcoat-1917', pose: 'stand', at: [-20.6, 13.6], turn: 200, palette: [0x6a6858, 0x4a4840, 0x2a2420], height: 1.62,
      note: once('Ударница женского батальона.', 'Рид: красногвардеец рассказал, что женщины «were all huddled up in a back room» и их увели к Финляндскому вокзалу (p. 106). Троцкий: после вылазки ударницы «большей частью сдаются» (т. 2, ч. 2, с. 287); Антонов: две сотни сложили оружие «на панели» (с. 318); Малянтович: «женский баталион ушел» (с. 128). Где они были в 2 часа ночи, источники расходятся: место наше.',
        at('reed1919', 'p. 106'), at('trotsky1933', 'с. 287'), at('antonov1933', 'с. 318'), at('mal1918', 'с. 128')) },
    { id: 'udarnitsa-b', space: 'corridor', dress: 'greatcoat-1917', pose: 'stand', at: [-19.8, 13.9], turn: 170, palette: [0x666454, 0x46443c, 0x2a2420], height: 1.6,
      note: once('Вторая ударница.', 'Слова ударниц у Малянтовича: «наше место на позициях, на войне; не для этого дела мы на службу пошли» (с. 128). Место и облик наши: шинель и фуражка — как у солдат.', at('mal1918', 'с. 128')) },
    { id: 'patrol', space: 'corridor', dress: 'worker-1917', pose: 'walk', at: [-16, 11.6], path: [[-16, 11.6], [12, 11.9]], palette: [0x2a2724, 0x3c3832, 0xa82a22], height: 1.74,
      note: once('Красногвардеец идёт по залу-коридору.', 'Рид: «Clear the Palace!» — красногвардейцы выводят всех, кроме комиссаров, пока не расставят часовых (p. 100). Путь наш.', at('reed1919', 'p. 100')) },
    { id: 'junker-out', space: 'corridor', dress: 'greatcoat-1917', pose: 'walk', at: [10, 12.6], path: [[10, 12.6], [-22, 12.4]], palette: [0x5c5c54, 0x42423a, 0x8a2a22], height: 1.7,
      note: once('Обезоруженный юнкер идёт к выходу.', 'Рид: юнкера выходили «in bunches of three or four», их обыскивали и отпускали (p. 101). Путь наш.', at('reed1919', 'p. 101')) },
    /* the courtyard */
    { id: 'sentry', space: 'dvor', dress: 'greatcoat-1917', pose: 'stand', at: [-22, -8.6], turn: 160, depth: -G, palette: [0x6c6a5a, 0x4a4840, 0x30291f], height: 1.76,
      note: ours('Часовой у двери на лестницу.', 'Часовых, по Риду, расставляли сразу после взятия (p. 100); где они стояли, не сказано: место наше.', at('reed1919', 'p. 100')) },
    { id: 'fire-a', space: 'dvor', dress: 'worker-1917', pose: 'stand', at: [1.0, -19.2], turn: facing([1.0, -19.2], [2, -20]), depth: -G, palette: [0x2c2824, 0x3c3832, 0xa82a22], height: 1.7,
      note: ours('Красногвардеец греется у костра.', 'Троцкий: «грелись вокруг костров» (т. 2, ч. 2, с. 282) — на площади; место у костра во дворе наше.', at('trotsky1933', 'с. 282')) },
    { id: 'fire-b', space: 'dvor', dress: 'sailor-1917', pose: 'talk', at: [3.1, -20.6], turn: facing([3.1, -20.6], [2, -20]), depth: -G, palette: [0x1b1e26, 0xe8e6df, 0x2a2f3c], height: 1.8,
      note: ours('Матрос у костра.', 'Тот же костёр (Троцкий, с. 282); матросы шли в конвое министров (Малянтович, с. 134); место наше.', at('trotsky1933', 'с. 282'), at('mal1918', 'с. 134')) },
    { id: 'carrier', space: 'dvor', dress: 'greatcoat-1917', pose: 'carry', holds: 'firewood', at: [-30, -14], path: [[-30, -14], [-4, -18]], depth: -G, palette: [0x62604e, 0x48463c, 0x30291f], height: 1.72,
      note: ours('Солдат несёт поленья к костру.', 'Дрова во дворе — по Малянтовичу (с. 134); что их носили к кострам — наше допущение.', at('mal1918', 'с. 134')) },
  ],
  view: 'street',
  clutter,
  smoke: [[2, G + 0.8, -20]],
  sources: [
    { id: 'mal1918', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'П. Н. Малянтович',
      title: 'В Зимнем дворце 25—26 октября 1917 года. Из воспоминаний // Былое. 1918. № 12 (кн. 6, июнь). С. 111—141', year: 1918,
      url: 'https://archive.org/details/byloe-12-13',
      note: 'Министр юстиции Временного правительства, очевидец ареста. В копии Internet Archive № 12 и 13 сшиты в один том; страницы — по колонтитулу, лист копии = страница + 7. С. 116, 125, 127, 133 и 141 сверены по снимкам листов 123, 132, 134, 140, 148; с. 124 и 128 — по снимкам листов 131 и 135; прочие — по распознанному тексту, 23.12.2026. Редакция «Былого» оговаривает (с. 141), что в примечании на с. 112 фамилия автора по ошибке напечатана как «Н. К. Муравьев». Орфография в выдержках осовременена.' },
    { id: 'antonov1933', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. А. Антонов-Овсеенко',
      title: 'В семнадцатом году. [М.]: Гос. изд-во художественной литературы, 1933', year: 1933,
      url: 'https://archive.org/details/antonovovseenkovavsemnadtsatomgodu26',
      note: 'Член ВРК, руководил взятием Зимнего и арестовал министров. С. 318—322 прочитаны по распознанному тексту 23.12.2026; на листе с. 321 виден и знак печатного листа «21». Мемуары участника, написанные через 15 лет.' },
    { id: 'trotsky1933', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Л. Д. Троцкий',
      title: 'История русской революции. Т. 2: Октябрьская революция, ч. 2. Берлин: Гранит, 1933', year: 1933,
      url: 'https://archive.org/details/istorijarusskojrevoljutsiit2oktjabrs41',
      note: 'Председатель Петросовета 1917 г.; в Зимнем в ту ночь не был: пишет по воспоминаниям участников (Малянтовича, Антонова, Флеровского, Синегуба). С. 281—294 и 339 прочитаны по распознанному тексту 23.12.2026; с. 288 и 293 — также в записи исследовательской базы (E.json), сверенной по снимкам листов.' },
    { id: 'reed1919', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'John Reed',
      title: 'Ten Days that Shook the World. New York: Boni and Liveright, 1919', year: 1919,
      url: 'https://archive.org/details/B-001-003-825',
      note: 'Американский журналист, вошёл во дворец с первыми отрядами. P. 79—83, 97—106 прочитаны по распознанному тексту копии 23.12.2026 (p. 100 и 106 сверены по снимкам в записи E.json). Выдержки — в оригинале, пересказ — перевод редакции. Даты у Рида — по новому стилю.' },
    { id: 'gippius1929', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'З. Н. Гиппиус',
      title: 'Синяя книга. Петербургский дневник 1914—1918. Белград, 1929', year: 1929, url: 'https://archive.org/details/1914-1918-1929',
      note: 'С. 213 — по записи исследовательской базы (data/research/v90/raw/E.json), сверенной по снимку листа 212; орфография осовременена.' },
    { id: 'decrees1957', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Институт марксизма-ленинизма при ЦК КПСС; Институт истории АН СССР',
      title: 'Декреты Советской власти. Т. 1: 25 октября 1917 г. — 16 марта 1918 г. М.: Госполитиздат, 1957', year: 1957,
      url: 'https://archive.org/details/dekretysovetskojvlastit125oktjabrja1930',
      note: 'Поздний научный сборник документов (отметка S). С. 336 — по записи исследовательской базы (E.json): декрет о роспуске Учредительного собрания принят «в 1 час 30 мин. ночи с 6(19) на 7(20) января».' },
    { id: 'tyrkova1919', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Ariadna Tyrkova-Williams',
      title: 'From Liberty to Brest-Litovsk: the First Year of the Russian Revolution. London: Macmillan, 1919', year: 1919,
      url: 'https://archive.org/details/tyrkova-williams-ariadna.-from-liberty-to-brest-litovsk-the-first-year-of-the-russian-revolution',
      note: 'P. 360 — по записи исследовательской базы (E.json), сверенной по снимку листа 373: «four o’clock in the morning», «the Guards are tired». Пересказ — перевод редакции.' },
    { id: 'steveni1914', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'W. Barnes Steveni',
      title: 'The Russian Army from Within. New York: George H. Doran, 1914', year: 1914,
      url: 'https://archive.org/details/russianarmyfromw00stev',
      note: 'Британский наблюдатель, жил в России. P. 57 прочитана по распознанному тексту 23.12.2026: пехота вооружена «3 line» винтовкой «dating from 1891»; его догадку о происхождении винтовки («a modification of the Krag Jorgan weapon») сцена не повторяет.' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; заглавие и аннотация прочитаны (OpenAlex) 16.12.2026 для сцены «Смольный»; здесь — только заглавие.' },
  ],
  weather: { cover: 0.7,
    note: once('«Холодная, тревожная ночь» (the cold, nervous night), — пишет о ней Джон Рид.', 'Рид, p. 106, перевод редакции; облачность — наше допущение.', at('reed1919', 'p. 106')) },
  gaps: [
    'Название «Малая столовая» в прочитанных изданиях не встречается: Малянтович называет комнату «кабинетом» (может быть, бывшим кабинетом Николая II), Антонов — «небольшой угловой комнатой», Троцкий — помещением «окнами на двор». Сверить по путеводителю или плану Эрмитажа.',
    'Окна комнаты выходят во двор, а не на Неву: на Неву смотрел Малахитовый зал, откуда министры ушли с наступлением темноты (Малянтович, с. 124—125; Троцкий, с. 281).',
    'Время показано около 2 ч. 13 мин.: протокол пишут, министры за столом. Сам вход отряда, юнкер у двери в 2 ч. ночи и путь по Миллионной к Троицкому мосту не разыгрываются — о них рассказывают предметы и «Источник +».',
    'Число арестованных: у Малянтовича 19 (с. 133), у Троцкого 18 (с. 294), у Антонова в сообщении ВРК 18 имён (с. 321) и «тринадцать» министров в крепости (с. 320). Сцена называет протокол Малянтовича.',
    'Расхождение о выстреле «Авроры»: Вердеревский принял осколок за снаряд «Авроры» (Малянтович, с. 127), Троцкий и Флеровский — холостой выстрел (с. 287—288), Рид — два попадания «Авроры» в карниз (p. 106).',
    'Что было с ударницами к двум часам ночи, источники расходятся (Рид, Троцкий, Антонов, Малянтович); две фигуры в зале-коридоре — допущение.',
    'Лица Антонова, Вердеревского, других министров и юнкеров свои, ни с кого не списаны: их записей в полосе «Портреты» пока нет. Шляпы и очков Антонова, морской формы Вердеревского, погон юнкеров, оружия в руках фигуры не передают; у Гвоздева — рабочая куртка вместо неизвестного костюма.',
    'Ругань и угрозы толпы, о которых пишут Малянтович (с. 132—136) и Троцкий (с. 293), в сцену не перенесены: насилие не изображается.',
    'Плана Зимнего дворца 1917 года, его окраски и устройства двора мы не читали: крылья и фасады — схема.',
  ],
};
