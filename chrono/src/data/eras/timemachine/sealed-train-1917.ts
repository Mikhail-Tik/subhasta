/* «Пломбированный вагон»: апрель 1917 года, путь через воюющую Германию. Вагон, в котором из Швейцарии в Швецию едут тридцать
   с лишним русских эмигрантов — Ленин, Крупская, Зиновьевы, Инесса Арманд, Радек и другие, — с ними швейцарец Фриц Платтен,
   посредник. Вечер, Берлин: поезд поставили на запасный путь (Крупская). Выходить нельзя; в коридоре — черта между русской
   половиной и купе двух германских офицеров; Ленину дали отдельное купе, и он пишет набросок будущих «Апрельских тезисов».
   Рамка — Историко-культурный стандарт: «Великая российская революция 1917—1922 гг.»; факты, без оценок; даты в двух стилях
   (в Германии — новый стиль, в России — старый). Сцена продолжает линию «Цюрих, Шпигельгассе» (zurich-1917); её конец —
   «Финляндский вокзал» (finland-station-1917).

   Источники, прочитанные 23 декабря 2026 года по снимкам страниц archive.org (отметка V — слова прочитаны на странице):
   Н. К. Крупская, «Воспоминания о Ленине» (Воспоминания о В. И. Ленине в 10 т. Т. 2. М.: Политиздат, 1989), с. 226—228 — сборы,
   Народный дом в Берне, список едущих («Всего ехало 30 человек»), Роберт, сытные обеды, «полное отсутствие взрослых мужчин»,
   берлинский вокзал и запасный путь, немецкие социал-демократы в особом купе; её же ранний очерк «Из эмиграции в Питер» (Жизнь
   Ленина 1870—1924: Сборник воспоминаний. М.: Рабочая газета, 1925), с. 120—121 — контрабандист и Парвус, «котлеты с горошком»;
   В. И. Ленин, Сочинения, 2-е изд., т. 20 (М.: Партиздат, 1932) — «Прощальное письмо к швейцарским рабочим» (с. 70), «Как мы
   доехали» (с. 73—74), «О задачах пролетариата в данной революции» (с. 87—88), условия Платтена 4 апреля 1917 г. и заявление
   едущих (с. 605—606), хроника редакции (с. 718, отметка S); Ф. Платтен, «Lenin's Return», и О. Гримлунд, «On the Way to the
   Homeland» (They Knew Lenin. Moscow: Progress, 1968), p. 88—94 — отдельное купе, набросок тезисов, обязательство едущих,
   Штутгарт, Засниц и Треллеборг; Э. Людендорф, «Мои воспоминания о войне 1914—1918 гг.», т. 2 (М., 1924), с. 89; А. Гильбо,
   «Владимир Ильич Ленин» (Л.: Прибой, [1924]), с. 138; С. Цвейг, «Пломбированный вагон» (1940; Собр. соч. в 10 т., т. 10. М.:
   ТЕРРА, 1997, с. 72—82, пер. Л. Миримова) — литературный отклик: меловая черта, два офицера, второй и третий класс.

   Чего нет ни в одном прочитанном источнике — устройства и мер вагона, его цвета, названия берлинского вокзала, вида перрона и
   часовых, самой пломбы и того, на каких дверях она висела, — то поставлено как реконструкция и так названо (fabric.reconstructed,
   gaps). Меловая черта и офицеры — у Цвейга, в художественном тексте: метка «упоминается». Насилия в сцене нет. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const cyl = (x: number, y: number, z: number, d: number, h: number, material: FabricPart['material'], tint?: number): FabricPart =>
  ({ kind: 'cylinder', at: [x, y, z], size: [d, h, d], material, ...(tint !== undefined ? { tint } : {}) });
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

/* ———— the corridor car, 1:1 (a reconstruction: no drawing or measure of the car survives in the sources read) ————
   x along the car (east), z across it (south), y up; −z is north (an assumption: the bearing of the siding is not read). The car's
   floor is the scene's zero; the ground and the rails lie lower, the platform south of the car a little lower than the floor.
   A corridor along the north side, eight compartments along the south side, a vestibule at either end. Zweig: «вагон второго и
   третьего класса», women and children in the second class, men in the third; the chalk line on the corridor's floor before the
   compartment of the two German officers (1997, p. 81). The west half is ours for the second class, the east half for the third. */
const G = -1.15;                                  // the ground between the tracks
const P = -0.4;                                   // the platform's top
const CX0 = -10, CX1 = 10;                        // the car's body
const HW = 1.5;                                   // half its outer width
const IW = 1.4;                                   // half the room inside the walls
const CZ = -0.6;                                  // the partition between the corridor (north) and the compartments (south)
const EAVES = 2.3, CLER = 2.68, CW = 0.72;        // the ceiling at the sides; the raised middle and its half-width
const SILL = 0.8, WIN = 0.95;                     // the windows' sill and height
const K = [-8, -6, -4, -2, 0, 2, 4, 6, 8];        // the compartments' cross walls
const LK = 4;                                     // Lenin's compartment: between K[4] and K[5] (x 0..2)
const OK = 7;                                     // the German officers' compartment (x 6..8)
const CHALK = 5.82;                               // the chalk line across the corridor
const GREEN = 0x2f4a3a, TEAK = 0x7a5232, PANEL = 0xb89a72, SECOND = 0x6a3a34, OFFICER = 0x4e5a62, PINE = 0x9c7a50;
const mid = (k: number) => (K[k]! + K[k + 1]!) / 2;

/** a side wall of the car at z = ±: the outer skin painted green, the panelling within, glass in the windows */
function side(sz: -1 | 1, windows: number[], ww: number): FabricPart[] {
  const out: FabricPart[] = [];
  const zo = sz * (HW - 0.03), zi = sz * (IW + 0.02);
  let cursor = CX0;
  const piece = (a: number, b: number, y0: number, y1: number) => {
    if (b - a < 0.01) return;
    out.push(box((a + b) / 2, y0, zo, b - a, y1 - y0, 0.06, 'board', GREEN));
    out.push(box((a + b) / 2, y0, zi, b - a, y1 - y0, 0.04, 'oak', y0 < 0.5 ? TEAK : PANEL));
  };
  for (const c of [...windows].sort((p, q) => p - q)) {
    const a = c - ww / 2, b = c + ww / 2;
    piece(cursor, a, 0, EAVES);
    piece(a, b, 0, SILL);
    piece(a, b, SILL + WIN, EAVES);
    out.push(box(c, SILL, sz * (HW - 0.06), ww, WIN, 0.02, 'glass', undefined, 0.32));
    /* the frame of polished teak; a leather strap to let the pane down */
    out.push(box(c, SILL - 0.05, sz * (IW - 0.01), ww + 0.1, 0.05, 0.1, 'oak', TEAK));
    out.push(box(c, SILL + WIN, sz * (IW - 0.01), ww + 0.1, 0.06, 0.08, 'oak', TEAK));
    out.push(box(c, SILL + 0.2, sz * (IW - 0.02), 0.05, 0.5, 0.01, 'cloth', 0x3a2618));
    cursor = b;
  }
  piece(cursor, CX1, 0, EAVES);
  return out;
}

/** the partition between the corridor and a compartment, with its sliding door (glass above) standing half open */
function partition(k: number): FabricPart[] {
  const x0 = K[k]!, x1 = K[k + 1]!, c = mid(k), dw = 0.62;
  return [
    box((x0 + c - dw / 2) / 2, 0, CZ, c - dw / 2 - x0, EAVES, 0.05, 'oak', PANEL),
    box((c + dw / 2 + x1) / 2, 0, CZ, x1 - c - dw / 2, EAVES, 0.05, 'oak', PANEL),
    box(c, 2.0, CZ, dw, EAVES - 2.0, 0.05, 'oak', PANEL),
    /* the door slid back behind the partition: teak below, glass above */
    box(c + dw + 0.02, 0, CZ - 0.05, dw, 1.0, 0.03, 'oak', TEAK),
    box(c + dw + 0.02, 1.0, CZ - 0.05, dw, 0.95, 0.02, 'cloth', 0x9a8a6a),
    box(c + dw + 0.02, 1.93, CZ - 0.06, dw, 0.04, 0.03, 'copper'),
  ];
}

/** a compartment's furniture: two benches face to face along the cross walls, a little table under the window, racks overhead */
function compartment(k: number): FabricPart[] {
  const x0 = K[k]!, x1 = K[k + 1]!, c = mid(k), second = k < LK, off = k === OK;
  const seat = off ? OFFICER : second ? SECOND : PINE;
  const mat: FabricPart['material'] = second || off ? 'cloth' : 'board';
  const zc = (CZ + IW) / 2, zd = IW - CZ - 0.06;
  const out: FabricPart[] = [];
  for (const [xa, sx] of [[x0, 1], [x1, -1]] as [number, number][]) {
    const xs = xa + sx * 0.3;
    out.push(box(xs, 0, zc, 0.55, 0.4, zd, 'board', TEAK));
    out.push(box(xs, 0.4, zc, 0.55, 0.06, zd, mat, seat));
    out.push(box(xa + sx * 0.07, 0.46, zc, 0.1, 0.62, zd, mat, seat));
    /* the luggage rack: a frame of brass and a net */
    out.push(box(xa + sx * 0.2, 1.78, zc, 0.36, 0.03, zd, 'copper'));
    out.push(box(xa + sx * 0.2, 1.8, zc, 0.34, 0.01, zd - 0.04, 'cloth', 0x5a4a32));
    /* a mirror or a framed view over each bench */
    out.push(box(xa + sx * 0.03, 1.13, zc, 0.012, 0.46, 0.94, 'gilt'));
    out.push(box(xa + sx * 0.04, 1.15, zc, 0.012, 0.42, 0.9, 'plaster', 0x9aa4a8));
  }
  out.push(box(c, 0.66, IW - 0.17, 0.62, 0.04, 0.3, 'oak', TEAK));
  out.push(box(c, 0.36, IW - 0.05, 0.08, 0.3, 0.04, 'oak', TEAK));
  /* the lamp in the ceiling */
  out.push(box(c, EAVES - 0.06, zc, 0.3, 0.05, 0.3, 'glass', undefined, 0.75));
  out.push(cyl(c, EAVES - 0.02, zc, 0.36, 0.02, 'copper'));
  return out;
}

/** another car of the train, seen from outside: its body, roof, bogies and windows */
function carBody(x: number, len: number, lit: number[], tint = GREEN): FabricPart[] {
  const out: FabricPart[] = [
    box(x, -0.38, 0, len, 0.38, 2.6, 'iron', 0x1c1c1e),
    box(x, 0, 0, len, EAVES, 2 * HW, 'board', tint),
    { kind: 'gable', at: [x, EAVES, 0], size: [2 * HW + 0.08, 0.28, len + 0.1], turn: 90, material: 'roof', tint: 0x3a3b3e },
    box(x, EAVES, 0, len - 1.2, CLER - EAVES, 2 * CW, 'board', 0x2e3230),
    ...[-1, 1].map((s) => box(x + s * (len / 2 - 3), G + 0.15, 0, 2.6, 0.85, 2.2, 'iron', 0x18181a)),
  ];
  const n = Math.floor(len / 2.1) - 1;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const wx = x - ((n - 1) * 2.0) / 2 + i * 2.0;
    out.push(box(wx, SILL, s * (HW + 0.005), 0.95, WIN, 0.02, 'glass', undefined, lit.includes(i) ? 0.55 : 0.06));
  }
  return out;
}
function rails(z: number, x0 = -160, x1 = 160): FabricPart[] {
  const out: FabricPart[] = [box((x0 + x1) / 2, G - 0.06, z, x1 - x0, 0.08, 3.2, 'gravel', 0x6a645a)];
  for (const m of [-1, 1]) out.push(box((x0 + x1) / 2, G + 0.02, z + m * 0.7175, x1 - x0, 0.15, 0.07, 'iron', 0x4a4a4c));
  for (let x = x0 + 0.5; x <= x1 - 0.5; x += 1.15) out.push(box(x, G, z, 0.24, 0.05, 2.6, 'timber', 0x3a2e24));
  return out;
}

const T2 = -6.4, T3 = -11.2;                     // the next two tracks north of the siding
const HALL = { x: -40, z: -27, len: 110, span: 30, h: 13.5 };   // the station's train hall to the north-west
const ENGINE_X = 10.4;                           // the locomotive east of the car

const fabric: FabricPart[] = [
  /* the ground of the yard, the siding and two tracks beside it, the platform south of the car */
  box(0, G - 0.12, -10, 900, 0.06, 900, 'gravel', 0x5e5a52),
  ...rails(0), ...rails(T2), ...rails(T3), ...rails(-20, -95, 15), ...rails(-31, -95, 15),
  box(-6, G, (HW + 0.18 + 11) / 2, 92, P - G, 11 - HW - 0.18, 'stone', 0x8a8478),
  box(-6, P - 0.02, HW + 0.32, 92, 0.03, 0.28, 'stone', 0xc8c2b4),
  /* the car: its frame under the floor, the bogies, the floor and its runner, the ceilings and the raised roof */
  box(0, -0.4, 0, 20, 0.4, 2.6, 'iron', 0x1c1c1e),
  ...[-7, 7].map((dx) => box(dx, G + 0.15, 0, 2.6, 0.85, 2.2, 'iron', 0x18181a)),
  ...[-7, 7].flatMap((dx) => [-0.9, 0.9].map((dz) => cyl(dx + dz, G + 0.2, 0, 0.9, 0.08, 'iron', 0x2a2a2c))),
  box(0, -0.04, 0, 20, 0.04, 2 * HW, 'board', 0x5a4632),
  box(0, 0.001, (-IW + CZ) / 2, 19.6, 0.008, IW + CZ - 0.12, 'cloth', 0x5a2e26),
  ...[-1, 1].map((s) => box(0, EAVES, s * (IW + CW) / 2, 20, 0.04, IW - CW, 'plaster', 0xe8e2d0)),
  ...[-1, 1].map((s) => box(0, EAVES, s * CW, 20, CLER - EAVES, 0.05, 'plaster', 0xddd6c2)),
  ...[-1, 1].flatMap((s) => [-7, -3, 1, 5].map((x) => box(x, EAVES + 0.08, s * (CW + 0.02), 0.8, 0.2, 0.02, 'glass', undefined, 0.06))),
  box(0, CLER, 0, 20, 0.04, 2 * CW, 'plaster', 0xeae4d6),
  ...[-1, 1].map((s) => box(0, EAVES + 0.04, s * (HW + CW) / 2, 20.1, 0.1, HW - CW + 0.06, 'roof', 0x3a3b3e)),
  box(0, CLER + 0.04, 0, 19.8, 0.12, 2 * CW + 0.1, 'roof', 0x3a3b3e),
  /* the side walls: the corridor's windows to the north, the compartments' to the south, the vestibules' doors at the ends */
  ...side(-1, [...[0, 1, 2, 3, 4, 5, 6, 7].map(mid)], 0.9),
  ...side(1, [...[0, 1, 2, 3, 4, 5, 6, 7].map(mid)], 1.05),
  /* a rail under the corridor's windows to lean on, a ledge for a cup or a paper */
  box(0, 0.86, -IW + 0.05, 16, 0.03, 0.08, 'copper'),
  box(0, SILL - 0.02, -IW + 0.06, 16, 0.03, 0.12, 'oak', TEAK),
  /* the cross walls between the compartments, their partitions to the corridor, their furniture */
  ...K.map((x) => box(x, 0, (CZ + IW) / 2, 0.06, EAVES, IW - CZ, 'oak', PANEL)),
  ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(partition),
  ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(compartment),
  /* the end walls of the corridor with the doors to the vestibules, the vestibules' outer walls */
  ...[K[0]!, K[8]!].flatMap((x) => [
    box(x, 0, (-IW + CZ) / 2 + 0.24, 0.06, EAVES, IW + CZ - 0.48 - 0.0, 'oak', PANEL),
    box(x, 2.05, -IW + 0.24, 0.06, EAVES - 2.05, 0.48, 'oak', PANEL),
  ]),
  ...[CX0 + 0.03, CX1 - 0.03].map((x) => box(x, 0, 0, 0.06, EAVES, 2 * HW, 'board', GREEN)),
  /* the outer doors of the two vestibules on the north and the south side, shut */
  ...[-9, 9].flatMap((x) => [-1, 1].map((s) => box(x, 0.02, s * (HW - 0.01), 0.78, 2.0, 0.04, 'board', 0x27402f))),
  ...[-9, 9].flatMap((x) => [-1, 1].map((s) => box(x, 1.15, s * (HW + 0.005), 0.5, 0.6, 0.015, 'glass', undefined, 0.12))),
  /* the doors' brass handles; the steps down to the ground under them */
  ...[-9, 9].flatMap((x) => [-1, 1].map((s) => box(x + 0.3, 1.0, s * (HW + 0.03), 0.04, 0.16, 0.03, 'copper'))),
  ...[-9, 9].map((x) => ({ kind: 'stair', at: [x, P, HW + 0.32], size: [0.8, -P, 0.36], count: 2, material: 'iron', tint: 0x2a2a2c } as FabricPart)),
  /* the chalk line across the corridor's floor (Zweig, 1997, p. 81): a white stroke on the runner */
  box(CHALK, 0.01, (-IW + CZ) / 2, 0.045, 0.004, IW + CZ - 0.1, 'plaster', 0xf6f4ec, 0.05),
  box(CHALK + 0.03, 0.01, (-IW + CZ) / 2 + 0.12, 0.02, 0.004, 0.22, 'plaster', 0xf6f4ec, 0.05),

  /* ——— the rest of the train: a luggage van to the west, the locomotive and its tender to the east ——— */
  ...carBody(-20.6, 20.6, [], 0x3a3a36),
  box(ENGINE_X + 2.2, G + 0.3, 0, 4.4, 2.4, 2.8, 'iron', 0x1e1e20),
  box(ENGINE_X + 2.2, G + 2.7, 0, 4.6, 0.5, 3.0, 'iron', 0x2a2a2c),
  box(ENGINE_X + 10.2, G + 1.1, 0, 7.6, 1.7, 1.75, 'iron', 0x161618),
  box(ENGINE_X + 9.6, G + 0.3, 0, 11.6, 0.8, 2.5, 'iron', 0x1a1a1c),
  cyl(ENGINE_X + 12.6, G + 2.8, 0, 0.5, 1.0, 'iron', 0x141416),
  cyl(ENGINE_X + 10.0, G + 2.8, 0, 0.75, 0.42, 'iron', 0x2a2a2c),
  cyl(ENGINE_X + 8.2, G + 2.8, 0, 0.55, 0.32, 'copper'),
  box(ENGINE_X + 5.3, G + 1.1, 0, 2.6, 2.6, 3.0, 'iron', 0x1c1c1e),
  box(ENGINE_X + 5.3, G + 3.7, 0, 3.0, 0.12, 3.2, 'roof', 0x2a2a2c),
  box(ENGINE_X + 4.0, G + 2.3, 1.51, 0.5, 0.6, 0.02, 'glass', undefined, 0.35),
  box(ENGINE_X + 14.0, G + 1.6, 0, 0.12, 0.3, 0.3, 'glass', undefined, 0.9),
  ...[7.5, 9.6, 11.7].flatMap((dx) => [-1, 1].map((s) => cyl(ENGINE_X + dx, G + 0.1, s * 1.05, 1.5, 0.12, 'iron', 0x2a2422))),
  /* a goods train on the far track; an empty passenger car on the near one */
  ...carBody(-8, 20.6, [], 0x3c3a34).map((p) => ({ ...p, at: [p.at[0], p.at[1], p.at[2] + T3] as [number, number, number] })),
  ...carBody(14, 20.6, [], 0x3c3a34).map((p) => ({ ...p, at: [p.at[0], p.at[1], p.at[2] + T3] as [number, number, number] })),
  ...carBody(-2, 20.6, [2, 3], 0x2f4a3a).map((p) => ({ ...p, at: [p.at[0], p.at[1], p.at[2] + T2] as [number, number, number] })),

  /* ——— the station to the north-west: a long train hall of iron and glass on its piers, the head building with its clock ——— */
  ...Array.from({ length: 12 }, (_, i) => HALL.x - HALL.len / 2 + i * (HALL.len / 11)).flatMap((x) => [
    box(x, G, HALL.z - HALL.span / 2, 1.2, HALL.h - 1.5, 1.2, 'brick', 0x8c5a44),
    box(x, G, HALL.z + HALL.span / 2, 1.2, HALL.h - 1.5, 1.2, 'brick', 0x8c5a44),
  ]),
  box(HALL.x, G + HALL.h - 1.5, HALL.z - HALL.span / 2, HALL.len + 1.2, 1.4, 1.4, 'brick', 0x8c5a44),
  box(HALL.x, G + HALL.h - 1.5, HALL.z + HALL.span / 2, HALL.len + 1.2, 1.4, 1.4, 'brick', 0x8c5a44),
  { kind: 'gable', at: [HALL.x, G + HALL.h - 0.1, HALL.z], size: [HALL.span + 2, 9, HALL.len + 2], turn: 90, material: 'roof', tint: 0x4e5452 },
  box(HALL.x, G + HALL.h + 4.2, HALL.z, HALL.len, 1.2, 4, 'glass', undefined, 0.15),
  /* the hall's east gable, glazed, facing the yard */
  box(HALL.x + HALL.len / 2 + 0.6, G + HALL.h - 0.1, HALL.z, 0.3, 6.5, HALL.span - 6, 'glass', undefined, 0.2),
  { kind: 'box', at: [HALL.x - HALL.len / 2 - 14, G, HALL.z], size: [26, 17, 46], material: 'brick', tint: 0xb07c5c,
    dress: { style: 'classical', floors: 3, bays: 13, roof: 'hip', roofMaterial: 'roof', plinth: 1.0 } },
  /* a signal box of brick and timber and a water crane by the tracks */
  { kind: 'box', at: [32, G, -16.5], size: [6, 4.2, 4.2], material: 'brick', tint: 0x9a5e46,
    dress: { style: 'plain', floors: 1, bays: 3, roof: 'gable', roofMaterial: 'roof' } },
  box(32, G + 4.2, -16.5, 6.6, 2.0, 4.8, 'glass', undefined, 0.22),
  { kind: 'gable', at: [32, G + 6.2, -16.5], size: [6.8, 1.6, 5.2], material: 'roof', tint: 0x4a3a30 },
  cyl(26, G, 3.5 + HW, 0.3, 4.2, 'iron', 0x2a2a2c),
  box(25.0, G + 3.9, 3.5 + HW, 2.0, 0.22, 0.22, 'iron', 0x2a2a2c),
  /* the platform: its canopy on cast-iron columns over the middle, a waiting room's back wall at the far side */
  ...[-24, -16, -8, 0, 8].map((x) => cyl(x, P, 7.6, 0.2, 3.6, 'iron', 0x3a3e3a)),
  box(-8, P + 3.6, 7.6, 36, 0.12, 5.6, 'roof', 0x4a4e4a),
  box(-8, P + 3.5, 7.6, 36, 0.12, 0.3, 'iron', 0x3a3e3a),
  { kind: 'box', at: [-8, P, 12.8], size: [40, 4.6, 3.6], material: 'brick', tint: 0xa06a50,
    dress: { style: 'plain', floors: 1, bays: 10, roof: 'flat', plinth: 0.4 } },
  /* the platform's name board — left blank: which Berlin station it was, Krupskaya does not say */
  ...[-14, 4].flatMap((x) => [cyl(x - 1.1, P, 9.9, 0.08, 2.4, 'iron', 0x2a2a2c), cyl(x + 1.1, P, 9.9, 0.08, 2.4, 'iron', 0x2a2a2c),
    box(x, P + 2.0, 9.9, 2.6, 0.5, 0.05, 'board', 0xe8e4d6), box(x, P + 2.0, 9.87, 2.7, 0.56, 0.02, 'board', 0x2a2a2c)]),
  /* the city beyond the platform: tenements of four and five storeys */
  ...[[-70, -40, 5, 0xc8b89a], [-40, -12, 5, 0xb8a888], [-12, 16, 4, 0xd0c2a6], [16, 44, 5, 0xbfae90], [44, 74, 5, 0xcab89a]]
    .map(([x0, x1, f, tint]): FabricPart => ({ kind: 'box', at: [(x0! + x1!) / 2, G, 34], size: [x1! - x0! - 1, f! * 3.7, 14], material: 'plaster', tint: tint!,
      dress: { style: 'tenement', floors: f!, bays: Math.round((x1! - x0!) / 3.2), roof: 'hip', roofMaterial: 'roof', plinth: 0.7 } })),
  box(0, G - 0.06, 22, 160, 0.06, 16, 'cobble', 0x6a665e),
];

/* the platform: a few still women and youths at its far end, looking at the car (Krupskaya: at the stations «одни женщины, подростки
   и дети», 1989, p. 227) */
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const LOOKERS: [number, number, number, number][] = Array.from({ length: 9 }, (_, i): [number, number, number, number] => {
  const x = -30 + i * 1.4 + (hash1(i + 0.4) - 0.5) * 0.7, z = 6.4 + hash1(i * 2.3) * 3.0;
  return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(facing([x, z], [-4, 0]) + (hash1(i + 5.1) - 0.5) * 30), P];
});
/* the passengers in the compartments we do not walk into, sitting (Krupskaya: «Всего ехало 30 человек», 1989, p. 227) */
const SITTERS: [number, number, number, number][] = [
  [-7.62, 0.15, -90, 0], [-5.62, 0.9, -90, 0], [-4.38, 0.2, 90, 0],
  [-2.38, 1.0, 90, 0], [2.38, 0.25, -90, 0], [3.62, 0.95, 90, 0], [3.62, 0.15, 90, 0],
  [4.38, 1.05, -90, 0], [5.62, 0.35, 90, 0],
];

const clutter: Scatter[] = [
  { kind: 'stander', at: LOOKERS,
    note: once('На дальнем конце перрона смотрят на вагон.', 'Крупская: «одни женщины, подростки и дети были видны на станциях, на полях, на улицах города» (Воспоминания, 1989, с. 227). Кто стоял на этом перроне, она не пишет: число, места и одежда фигур — наши, головные уборы — общий облик толпы 1910-х годов.',
      at('krup1989', 'с. 227')) },
  { kind: 'sitter', at: SITTERS,
    note: once('Попутчики в соседних купе.', 'Крупская перечисляет едущих: Зиновьевы, Усиевичи, Инесса Арманд, Сафаровы, Ольга Равич, Абрамович, Гребельская, Харитонов, Линде, Розенблюм, Бойцов, Миха Цхакая, Мариенгофы, Сокольников, Радек (Воспоминания, 1989, с. 227). Кто в каком купе сидел, никто не записал.',
      at('krup1989', 'с. 227')) },
  { kind: 'lantern', at: [[-30, 4.4, 0, P], [-12, 4.4, 0, P], [6, 4.4, 0, P], [22, 4.4, 0, P], [-20, 10.4, 0, P], [12, 10.4, 0, P]],
    note: ours('Фонари на перроне.', 'Облик перрона наш: вида берлинского вокзала в прочитанных источниках нет.') },
  { kind: 'bench', at: [[-20, 10.2, 0, P], [-2, 10.2, 0, P], [16, 10.2, 0, P]],
    note: ours('Скамьи у стены ожидания.', 'Мелочь вокзала, наше допущение.') },
  { kind: 'crate', at: [[24.2, 6.4, 10, P], [24.9, 6.8, 30, P], [-28, 9.6, 0, P]],
    note: ours('Ящики на перроне.', 'Мелочь вокзала, наше допущение.') },
  { kind: 'cart', at: [[19.5, 5.0, 85, P]], scale: 0.6,
    note: ours('Багажная тележка.', 'Мелочь вокзала, наше допущение.') },
  { kind: 'barrel', at: [[30.5, 8.6, 0, P], [31.2, 9.1, 0, P]],
    note: ours('Бочки у конца перрона.', 'Мелочь вокзала, наше допущение.') },
];

const NAMELESS = 'Лицо своё, ни с кого не списано: записи облика в полосе «Портреты» пока нет. ';
const SUIT = 'Пиджачная пара — общий облик городской одежды 1910-х годов, по снимку не сверена. ';
const GERMAN = 'Шинель защитного цвета и фуражка — общий облик формы 1914—1917 годов; германская форма не сверена. ';
const PLATFORM = 'Перрон и люди на нём — наши: Крупская пишет только, что на станциях были видны «одни женщины, подростки и дети» (с. 227). ';

export const sealedTrain1917: RoomScene = {
  schemaVersion: '2.33',
  id: 'sealed-train-1917',
  place: 'Германия',
  title: 'Пломбированный вагон: через Германию',
  year: 1917,
  date: '1917-04-10',
  hour: 17.2,
  lat: 52.525,
  lng: 13.369,
  north: 0,
  calendar: 'gregorian',
  dateLine: '27—31 марта (9—13 апреля) 1917 года, путь через Германию; вечер на запасном пути в Берлине',
  person: { name: 'В. И. Ленин', life: 'возвращается из эмиграции, 47 лет' },
  lede: yes('Германия, апрель 1917 года. Вагон с тридцатью русскими эмигрантами поставили в Берлине на запасный путь. Выходить нельзя. Ленин в своём купе пишет тезисы.',
    at('krup1989', 'с. 227'), at('lenin1932', 'с. 605'), at('platten1968', 'p. 90—91')),
  spaces: [
    { id: 'corridor', name: 'Коридор вагона', kind: 'interior', bounds: [-9.5, 9.5, -1.24, -0.82], ceiling: EAVES - 0.05,
      eye: [-7.7, 1.7, -0.9], aim: [3.0, 1.3, -1.0], fov: 64,
      doors: [{ to: 'kupe', at: [mid(LK), -0.9], label: 'В купе Ленина' }, { to: 'platform', at: [-9.2, -1.0], label: 'Взглянуть с перрона' }] },
    { id: 'kupe', name: 'Купе Ленина', kind: 'interior', bounds: [K[LK]! + 0.66, K[LK + 1]! - 0.66, -1.2, 1.05], ceiling: EAVES - 0.05,
      blocks: [[K[LK]!, K[LK]! + 0.6, CZ, IW], [K[LK + 1]! - 0.6, K[LK + 1]!, CZ, IW], [mid(LK) - 0.33, mid(LK) + 0.33, IW - 0.34, IW]],
      eye: [mid(LK) + 0.05, 1.7, -1.18], aim: [mid(LK) - 0.35, 0.8, 1.2], fov: 76,
      doors: [{ to: 'corridor', at: [mid(LK), -1.0], label: 'В коридор' }] },
    { id: 'platform', name: 'Перрон, Берлин', kind: 'street', floor: P, bounds: [-32, 30, HW + 0.5, 10.0], ceiling: 30,
      blocks: [[-26, 10, 12.4, 13.5], [18.7, 20.3, 4.4, 5.6], [23.7, 25.4, 5.9, 7.2]],
      eye: [13.5, P + 1.7, 8.6], aim: [0.5, P + 1.45, 1.4], fov: 58,
      doors: [{ to: 'corridor', at: [-9.0, HW + 0.6], label: 'Назад, в вагон' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'berlin', items: [
      { type: 'blocks', bearing: [100, 260], distance: [120, 600], base: G, count: 30, height: [14, 20], seed: 41 },
      { type: 'blocks', bearing: [280, 360], distance: [160, 700], base: G, count: 22, height: [13, 19], seed: 53 },
      { type: 'blocks', bearing: [0, 80], distance: [160, 700], base: G, count: 22, height: [12, 18], seed: 67 },
    ] }],
    measure: ours('Вагон второго и третьего класса с коридором и купе; в коридоре — меловая черта перед купе двух германских офицеров.',
      'Цвейг, «Пломбированный вагон» (Собр. соч., т. 10, 1997, с. 81) — художественный текст 1940 года; отдельное купе Ленина — Платтен (They Knew Lenin, 1968, p. 90—91); один вагон — условия Платтена (Сочинения Ленина, т. 20, 1932, с. 605). Чертежа, мер, окраски и числа купе в прочитанных источниках нет: всё это — наше.',
      at('zweig1997', 'с. 81'), at('platten1968', 'p. 90—91'), at('lenin1932', 'с. 605')),
    reconstructed: [
      'Вагон 20 × 3 м с коридором вдоль северной стороны, восемью купе и двумя тамбурами — наш, по облику германских пассажирских вагонов 1910-х годов; ни чертежа, ни описания этого вагона в прочитанных источниках нет. Зелёная окраска — наша.',
      'Деление на второй и третий класс (мягкие и деревянные диваны) — по Цвейгу (1997, с. 81): «женщины и дети занимают места второго класса, мужчины — третьего». Какие купе какого класса, он не пишет: запад вагона — наш выбор для второго класса.',
      'Купе Ленина — четвёртое от запада, первое купе третьего класса: Платтен пишет только, что Ленину дали отдельное купе, «чтобы он мог работать без помех» (1968, p. 90—91); где оно было, неизвестно.',
      'Меловая черта на полу коридора и купе двух германских офицеров в восточном конце — по Цвейгу (1997, с. 81); где проходила черта, он не пишет.',
      'Пломбы на дверях тамбуров — наши: слова «пломбированный вагон» — газетное (Гильбо, 1924, с. 138) и заглавие Цвейга; ни в одном прочитанном документе пломба не описана.',
      'Берлинский вокзал, его крытый дебаркадер, сигнальная будка, водоразборная колонка, перрон с навесом, скамьи и доходные дома за ним — наши. Крупская пишет только: «На берлинском вокзале наш поезд поставили на запасный путь» (1989, с. 227); какой это был вокзал, она не называет. Координаты сцены — у Лертского вокзала, это допущение.',
      'Багажный вагон и паровоз в голове поезда, товарный состав и пустой вагон на соседних путях — наши.',
    ],
  },
  items: [
    {
      id: 'usloviya', name: 'Условия Платтена', shape: 'petr-letter', space: 'kupe', at: [K[LK]! + 0.32, 0.47, 0.55], turn: 80, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('«Без его разрешения никто не в праве входить в вагон. За вагоном признается право экстерриториальности».',
        at('lenin1932', 'с. 605, пп. 2—3')),
      detail: yes('Девять пунктов, «Берн — Цюрих. 4 апреля 1917 г. (Подписал) Фриц Платтен». Пункт 6: «Никто не должен ни по собственному желанию, ни по приказу покидать вагона». Через два дня германское правительство условия приняло.',
        at('lenin1932', 'с. 605')),
      action: { verb: 'Развернуть условия', done: '«Ни при въезде в Германию, ни при выезде… никакого контроля»', states: 2 },
    },
    {
      id: 'tezisy', name: 'Тетрадь с набросками тезисов', shape: 'mal-notebook', space: 'kupe', at: [mid(LK) - 0.12, 0.7, IW - 0.17], turn: -12, feel: 'paper', lenses: ['history', 'art'],
      caption: yes('Ленину дали отдельное купе, чтобы он работал без помех. В пути он делает набросок того, что назовут «Апрельскими тезисами».',
        at('platten1968', 'p. 90—91')),
      detail: yes('«Не парламентарная республика… а республика Советов Рабочих, Батрацких и Крестьянских Депутатов по всей стране, снизу до верху» — пятый тезис, прочитанный в Петрограде 4 (17) апреля.',
        at('lenin1932', 'с. 87—88')),
      action: { verb: 'Раскрыть тетрадь', done: '«Тезисы»: десять пунктов', states: 2 },
    },
    {
      id: 'bilet', name: 'Железнодорожный билет', shape: 'smolny-ticket', space: 'kupe', at: [K[LK + 1]! - 0.3, 0.47, 0.35], turn: -70, feel: 'paper', lenses: ['society', 'science'],
      caption: yes('Билеты всем купил Платтен — «по ценам нормального тарифа». Так записано в пятом пункте его условий.',
        at('lenin1932', 'с. 605, п. 5')),
      detail: yes('Путь — от швейцарской границы до шведской, «наивозможно скорое совершение переезда… насколько это технически выполнимо» (п. 9). За Германией — пароход из Засница в Треллеборг.',
        at('lenin1932', 'с. 605, п. 9; с. 718', 'S')),
      action: { verb: 'Перевернуть билет', done: 'До шведской границы', states: 2 },
    },
    {
      id: 'obed', name: 'Обед из вагона-ресторана', shape: 'bowl', space: 'kupe', at: [mid(LK) + 0.18, 0.7, IW - 0.2], turn: 0, feel: 'clay', lenses: ['society', 'science'],
      caption: yes('«Нам давали обед в вагон — котлеты с горошком. Очевидно, желали показать, что в Германии всего в изобилии».',
        at('krup1925', 'с. 121')),
      detail: yes('Позже Крупская напишет: повар подавал «исключительно сытные обеды, к которым наша эмигрантская братия не очень-то была привычна».',
        at('krup1989', 'с. 227')),
    },
    {
      id: 'pismo', name: 'Прощальное письмо швейцарским рабочим', shape: 'smolny-pamphlet', space: 'kupe', at: [K[LK + 1]! - 0.32, 0.47, -0.25], turn: -95, feel: 'paper', lenses: ['history', 'art'],
      caption: yes('Перед отъездом едущие приняли письмо Ленина швейцарским рабочим: «Да здравствует начинающаяся пролетарская революция в Европе!»',
        at('lenin1932', 'с. 70')),
      detail: yes('Письмо принято «на собрании 8 апреля н. ст. 1917 г.», написано 8 апреля (26 марта). Платтен называет его первым из двух главных документов этой поездки; второй — набросок тезисов.',
        at('lenin1932', 'с. 70'), at('platten1968', 'p. 90')),
      action: { verb: 'Открыть письмо', done: '«Товарищи швейцарские рабочие!»', states: 2 },
    },
    {
      id: 'gazeta', name: '«Пти Паризьен»', shape: 'newspaper', space: 'corridor', at: [-0.95, SILL + 0.01, -IW + 0.11], turn: 4, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Парижская газета пишет: Временное правительство отдаст под суд всех, кто поедет в Россию через Германию.',
        at('lenin1932', 'с. 606')),
      detail: yes('«Мы потребуем народного суда над нынешним русским правительством», — ответили едущие в своём заявлении. Каждый подписал, что знает о заметке в «Petit Parisien».',
        at('lenin1932', 'с. 606'), at('platten1968', 'p. 91')),
      action: { verb: 'Развернуть газету', done: '«…под суд всех граждан, которые поедут через Германию»', states: 2 },
    },
    {
      id: 'podpiska', name: 'Подписка едущих', shape: 'tol-letter', space: 'corridor', at: [4.7, SILL + 0.01, -IW + 0.1], turn: -6, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('Каждый едущий подписал: я знаю условия Платтена, слушаюсь его, беру на себя всю политическую ответственность.',
        at('platten1968', 'p. 91')),
      detail: yes('Пятый пункт: Платтен ручается за проезд «только до Стокгольма». Внизу — «Берн — Цюрих, 9 апреля 1917 г.». Перевод с английского издания — редакции.',
        at('platten1968', 'p. 91')),
      action: { verb: 'Прочитать подписку', done: '«…только до Стокгольма»', states: 2 },
    },
    {
      id: 'plomba', name: 'Пломба на двери тамбура', shape: 'nov-seal', space: 'corridor', at: [-9.0, 1.05, -IW + 0.03], turn: 180, feel: 'metal', lenses: ['history', 'science'],
      caption: once('Газеты назвали его «пломбированным вагоном». Выходить из вагона едущие не могли всю дорогу через Германию.',
        'Гильбо: «Газеты подняли шум о проезде Ленина и его друзей в „пломбированном вагоне“» (1924, с. 138); условия Платтена, п. 6 (т. 20, с. 605). Сама пломба, её вид и место на двери — наши: ни один прочитанный документ её не описывает.',
        at('gilbo1924', 'с. 138'), at('lenin1932', 'с. 605')),
      detail: yes('Гримлунд, встречавший их в Швеции: Германия пропустила их «под сильной охраной и без права покидать вагоны». Перевод с английского издания — редакции.',
        at('grimlund1968', 'p. 94')),
    },
  ],
  quest: {
    title: 'Как ехал пломбированный вагон',
    steps: [
      { prompt: 'Загляните в купе Ленина и разверните условия, на которых Германия пропускает вагон.', need: { item: 'usloviya', state: 1 },
        reveal: yes('«Сношения с германскими властями и чиновниками ведутся исключительно и только Платтеном». Остальные из вагона не выходят.', at('lenin1932', 'с. 605, п. 2, 6')) },
      { prompt: 'Выйдите в коридор. Найдите подписку едущих — она лежит на окне, недалеко от меловой черты.', need: { item: 'podpiska', state: 1 },
        reveal: once('«Меловая черта на полу коридора отделяет суверенную территорию русских от купе двух германских офицеров».',
          'Так пишет С. Цвейг в исторической миниатюре «Пломбированный вагон» (1940; Собр. соч., т. 10, 1997, с. 81). В прочитанных воспоминаниях едущих черты нет.',
          at('zweig1997', 'с. 81')) },
      { prompt: 'Вернитесь в купе и раскройте тетрадь Ленина.', need: { item: 'tezisy', state: 1 },
        reveal: yes('«Не парламентарная республика… а республика Советов». Через неделю, 4 (17) апреля, Ленин прочтёт тезисы в Петрограде — «очень медленно и дважды».',
          at('lenin1932', 'с. 87—88')) },
    ],
    finale: yes('«Все попытки германского социал-демократического большинства вступить в общение с едущими последние решительно отклонили», — сообщат Ленин и Зиновьев в Петрограде.',
      at('lenin1932', 'с. 74')),
  },
  eggs: [
    { id: 'robert', item: 'obed', title: '«Кондуктор, он что делает?»',
      reveal: yes('Около Берлина в особое купе сели немецкие социал-демократы. С ними никто не говорил, только четырёхлетний Роберт заглянул и допросил их по-французски: «Кондуктор, он что делает?»',
        at('krup1989', 'с. 227')) },
    { id: 'yanson', item: 'bilet', title: 'Приветы из Штутгарта',
      reveal: yes('В Штутгарте офицер вызвал Платтена: некий Янсон из профсоюзов хотел передать «товарищам» привет. Ответ встретили «взрывом смеха»; Платтен поблагодарил «только от себя». Перевод — редакции.',
        at('platten1968', 'p. 91—92')) },
    { id: 'protokol', item: 'podpiska', title: 'Кто подписал протокол',
      reveal: yes('Протокол о поездке подписали французы Лорио и Гильбо, немец из группы Либкнехта (Хартштейн), Платтен, поляк Бронский и шведские депутаты.',
        at('lenin1932', 'с. 74')) },
  ],
  horizon: {
    then: yes('В окна смотрели всю дорогу. «Поражало полное отсутствие взрослых мужчин: одни женщины, подростки и дети были видны на станциях, на полях, на улицах города».',
      at('krup1989', 'с. 227')),
    today: {
      ...ours('На месте Лертского вокзала, у которого мы поставили сцену, с 2006 года стоит Главный вокзал Берлина.',
        'Справочная деталь редакции, по прочитанным источникам не сверена; на каком вокзале Берлина стоял вагон, Крупская не пишет (1989, с. 227).'),
      asof: '2006',
    },
    vector: {
      forecast: yes('Едущие, апрель 1917 года: «Мы убеждены, что… шаг наш вполне и всецело будет одобрен рабочими-интернационалистами в России».',
        at('lenin1932', 'с. 606')),
      outcome: yes('Людендорф, 1919: «Отправлением в Россию Ленина наше правительство возложило на себя особую ответственность. С военной точки зрения его проезд… имел свое оправдание; Россия должна была пасть».',
        at('ludendorff1924', 'т. 2, с. 89')),
    },
  },
  sametime: [
    { id: 'parvus', date: '1917-03', place: 'Цюрих',
      line: yes('Ещё в марте Ленин искал контрабандиста до Берлина — но тот «был как-то связан с Парвусом», а с Парвусом, «нажившимся на войне», Ленин дела иметь не хотел.', at('krup1925', 'с. 120')) },
    { id: 'gotovy', date: '1917-04', place: 'Берн',
      line: yes('Едущие объясняют себе выбор: «Бетман-Гольвеги» пропускают русских интернационалистов из своих расчётов, а те «обязаны использовать эту спекуляцию… в интересах пролетариата».', at('lenin1932', 'с. 606')) },
    { id: 'zachem', date: '1917-04', place: 'Германия',
      line: yes('Крупская: германское правительство давало пропуск, полагая, что эмигранты-интернационалисты «помогут развертыванию революции в России».', at('krup1989', 'с. 227')) },
    { id: 'gazety', date: '1917-04', place: 'Женева',
      line: yes('Гильбо: газеты подняли шум о «пломбированном вагоне»; правительство Германии пропустило Ленина, «потому что оно желало разложения восточного фронта».', at('gilbo1924', 'с. 138')) },
    { id: 'ludendorff', date: '1919', place: 'Германия',
      line: yes('Людендорф в мемуарах: правительство «должно было следить, чтобы мы не погибли вместе с ней» — с Россией. Гильбо пересказывает его иначе: «крупная ошибка» гражданских властей.', at('ludendorff1924', 'т. 2, с. 89'), at('gilbo1924', 'с. 138')) },
    { id: 'trelleborg', date: '1917-04-13', place: 'Треллеборг',
      line: yes('Из Засница — пароходом в Треллеборг, ночью — поездом в Стокгольм. В Мальмё их впервые за четыре дня накормили горячим.', at('lenin1932', 'с. 718', 'S'), at('grimlund1968', 'p. 94')) },
    { id: 'tornio', date: '1917-04-15', place: 'Торнио',
      line: yes('На финской границе Платтену въезд в Россию не разрешили — дальше товарищи поедут без него.', at('platten1968', 'p. 93'), at('lenin1932', 'с. 74')) },
    { id: 'vtoroy', date: '1917-05', place: 'Германия',
      line: yes('Месяц спустя тем же путём через Германию проехало «свыше 200 эмигрантов, в том числе Л. Мартов и другие меньшевики».', at('krup1989', 'с. 227')) },
  ],
  sound: [
    { id: 'crowd', space: 'corridor', gain: 0.12, note: once('Негромкий разговор в купе.', 'Крупская: «Дорогой говорили больше о мелочах. По вагону раздавался веселый голосок Роберта» (1989, с. 227); звук синтезирован.', at('krup1989', 'с. 227')) },
    { id: 'wind', space: 'platform', gain: 0.18, note: ours('Ветер над путями.', 'Погода в Берлине в эти дни по источникам не сверена; звук синтезирован.') },
    { id: 'steps', space: 'platform', gain: 0.14, note: ours('Шаги часового по перрону.', 'Часовые на перроне — наши; звук синтезирован.') },
    { id: 'clock', space: 'kupe', gain: 0.08, note: ours('Тиканье часов в тишине купе.', 'Звук синтезирован: были ли у Ленина в пути часы, источники не говорят.') },
  ],
  people: [
    /* Lenin's compartment */
    { id: 'lenin', space: 'kupe', dress: 'suit-1917', pose: 'write', at: [K[LK]! + 0.36, 0.95], turn: -90, palette: [0x2a2a2c, 0x252422, 0xe2ded4], height: 1.65,
      note: yes('В. И. Ленин в отдельном купе работает над набросками тезисов. Облик — по снимкам (см. «Облик +»); костюм упрощён.',
        at('platten1968', 'p. 90—91')) },
    /* the corridor: at the windows, reading, talking */
    { id: 'krupskaya', space: 'corridor', dress: 'dress-1917', pose: 'stand', at: [-3.5, -1.12], turn: 8, palette: [0x3a3a42, 0x2e2e34, 0xdcd6c8], height: 1.66, years: 48, wears: { hat: 'bare' },
      note: yes('Н. К. Крупская у окна: «Мы смотрели в окна вагона». Тёмное платье — облик 1910-х годов, не сверенный по снимку.',
        at('krup1989', 'с. 227')) },
    { id: 'armand', space: 'corridor', dress: 'dress-1917', pose: 'stand', at: [-2.3, -1.12], turn: -10, palette: [0x4a3a46, 0x3a2e38, 0xe6dfd2], height: 1.68, years: 42, wears: { hat: 'bare' },
      note: yes('Инесса Арманд, в списке едущих у Крупской. Платье — общий облик 1910-х годов.', at('krup1989', 'с. 227')) },
    { id: 'zinoviev', space: 'corridor', dress: 'suit-1917', pose: 'read', at: [-0.7, -1.0], turn: 6, palette: [0x3e3a36, 0x2e2c2a, 0xe6e2d8], height: 1.72,
      note: yes('Г. Е. Зиновьев: вместе с Лениным он подписал решение Заграничного бюро ехать через Германию. ' + SUIT,
        at('lenin1932', 'с. 603'), at('krup1989', 'с. 227')) },
    { id: 'radek', space: 'corridor', dress: 'suit-1917', pose: 'talk', at: [2.9, -1.02], turn: facing([2.9, -1.02], [3.6, -1.06]), palette: [0x4a4238, 0x36302a, 0xe2ded2], height: 1.62, years: 31,
      note: yes('К. Радек: «Под видом россиянина ехал Радек». ' + NAMELESS + SUIT, at('krup1989', 'с. 227')) },
    { id: 'usievich', space: 'corridor', dress: 'suit-1917', pose: 'talk', at: [3.6, -1.06], turn: facing([3.6, -1.06], [2.9, -1.02]), palette: [0x34383e, 0x2a2e32, 0xe8e4da], height: 1.78, years: 26,
      note: yes('Г. А. Усиевич, в списке едущих; это он потом крикнет в окно в Финляндии: «Да здравствует мировая революция!» ' + NAMELESS + SUIT, at('krup1989', 'с. 227—228')) },
    { id: 'platten', space: 'corridor', dress: 'suit-1917', pose: 'talk', at: [5.35, -1.02], turn: facing([5.35, -1.02], [6.35, -0.95]), palette: [0x5a5248, 0x403a34, 0xece6da], height: 1.8, years: 33,
      note: yes('Фриц Платтен, секретарь Швейцарской социалистической партии: только он говорит с германскими властями. ' + NAMELESS + SUIT,
        at('lenin1932', 'с. 605'), at('platten1968', 'p. 91')) },
    { id: 'sokolnikov', space: 'corridor', dress: 'suit-1917', pose: 'sit', at: [-3.62, 0.55], turn: -90, palette: [0x2e3440, 0x262a32, 0xe6e2d8], height: 1.74, years: 28,
      note: yes('Г. Я. Сокольников; к нему, пишет Крупская, «особой симпатией воспылал» маленький Роберт. ' + NAMELESS + SUIT, at('krup1989', 'с. 227')) },
    { id: 'tskhakaya', space: 'corridor', dress: 'suit-1917', pose: 'sit', at: [-6.4, 0.75], turn: 90, palette: [0x3a3430, 0x2c2824, 0xd8d2c4], height: 1.7, years: 51,
      note: yes('Миха Цхакая, в списке едущих. ' + NAMELESS + SUIT, at('krup1989', 'с. 227')) },
    { id: 'lilina', space: 'corridor', dress: 'dress-1917', pose: 'sit', at: [-5.62, 0.25], turn: -90, palette: [0x4e3e36, 0x3e302a, 0xe4dccf], height: 1.62, years: 35, wears: { hat: 'bare' },
      note: once('З. И. Лилина-Зиновьева. ' + NAMELESS, 'Крупская: «Ехали мы, Зиновьевы…» (1989, с. 227); в каком купе она ехала, неизвестно.', at('krup1989', 'с. 227')) },
    { id: 'ravich', space: 'corridor', dress: 'dress-1917', pose: 'sit', at: [-2.38, 0.3], turn: 90, palette: [0x3a4038, 0x2e342e, 0xe2dccc], height: 1.6, years: 37, wears: { hat: 'bare' },
      note: once('Ольга Равич. ' + NAMELESS, 'В списке едущих у Крупской (1989, с. 227); место в вагоне — наше.', at('krup1989', 'с. 227')) },
    { id: 'safarov', space: 'corridor', dress: 'suit-1917', pose: 'sit', at: [2.38, 0.95], turn: -90, palette: [0x403c38, 0x302e2a, 0xdcd6ca], height: 1.75, years: 25,
      note: once('Г. И. Сафаров. ' + NAMELESS, 'Крупская: «Сафаровы» в списке едущих (1989, с. 227); место — наше.', at('krup1989', 'с. 227')) },
    { id: 'm-kharitonov', space: 'corridor', dress: 'suit-1917', pose: 'sit', at: [4.38, 0.35], turn: -90, palette: [0x4a4440, 0x36322e, 0xe0dacc], height: 1.7, years: 29,
      note: once('М. М. Харитонов. ' + NAMELESS, 'В списке едущих у Крупской (1989, с. 227); место — наше.', at('krup1989', 'с. 227')),
      does: [{ act: 'read', holds: 'book', note: once('Читает.', '«За день наговорились, начитались, напелись» — М. Л. Гоберман, с. 51; кто читал, он не пишет.', at('goberman1974', 'с. 51')) }] },
    { id: 'abramovich', space: 'corridor', dress: 'suit-1917', pose: 'sit', at: [5.62, 0.9], turn: 90, palette: [0x383a3e, 0x2a2c30, 0xe2ded4], height: 1.68, years: 29,
      note: once('Абрамович из Шо-де-Фона. ' + NAMELESS, 'В списке едущих у Крупской (1989, с. 227); место — наше.', at('krup1989', 'с. 227')) },
    /* beyond the chalk line: the two German officers */
    { id: 'officer-door', space: 'corridor', dress: 'greatcoat-1917', pose: 'stand', at: [6.35, -0.95], turn: facing([6.35, -0.95], [5.35, -1.02]), palette: [0x6a6c62, 0x4c4e46, 0x2a2622], height: 1.8,
      note: once('Германский офицер у своего купе. ' + GERMAN + NAMELESS, 'Цвейг: купе «двух германских офицеров, сопровождающих этот транспорт» (1997, с. 81); Платтен: в Штутгарте его вызвал «сопровождающий офицер» (1968, p. 91).',
        at('zweig1997', 'с. 81'), at('platten1968', 'p. 91')) },
    { id: 'officer-seat', space: 'corridor', dress: 'greatcoat-1917', pose: 'sit', at: [7.62, 0.55], turn: 90, palette: [0x666a60, 0x484a44, 0x2a2622], height: 1.76,
      note: once('Второй офицер в купе за чертой. ' + GERMAN + NAMELESS, 'Цвейг, «Пломбированный вагон» (1997, с. 81); имён и званий офицеров в прочитанных источниках нет.', at('zweig1997', 'с. 81')),
      does: [{ act: 'read', holds: 'newspaper', note: ours('Читает газету.', 'Занятие офицера в прочитанных источниках не описано.', at('zweig1997', 'с. 81')) }] },
    /* the platform */
    { id: 'sentry-west', space: 'platform', dress: 'greatcoat-1917', pose: 'stand', at: [-6.5, 2.6], turn: 180, palette: [0x6c6e64, 0x4e5048, 0x2a2622], height: 1.78,
      note: ours('Часовой у вагона. ' + GERMAN, PLATFORM + 'Гримлунд пишет об охране всего пути: «под сильной охраной» (1968, p. 94); часовые на этом перроне — наши.', at('grimlund1968', 'p. 94')) },
    { id: 'sentry-east', space: 'platform', dress: 'greatcoat-1917', pose: 'stand', at: [5.5, 2.6], turn: 180, palette: [0x6a6c62, 0x4c4e46, 0x2a2622], height: 1.75,
      note: ours('Часовой у вагона. ' + GERMAN, PLATFORM + 'Охрана — по Гримлунду (1968, p. 94); место — наше.', at('grimlund1968', 'p. 94')) },
    { id: 'sentry-walk', space: 'platform', dress: 'greatcoat-1917', pose: 'walk', at: [-20, 3.2], path: [[-20, 3.2], [12, 3.2], [-20, 3.2]], palette: [0x6e7066, 0x50524a, 0x2a2622], height: 1.82,
      note: ours('Часовой обходит перрон. ' + GERMAN, PLATFORM + 'Фигура наша.') },
    { id: 'woman-basket', space: 'platform', dress: 'dress-1917', pose: 'walk', holds: 'basket', at: [-28, 7.2], path: [[-28, 7.2], [-6, 6.8], [18, 7.4]], palette: [0x4a3e3a, 0x3a302c, 0xdad2c2], height: 1.62,
      note: ours('Женщина с корзиной. ' + NAMELESS, PLATFORM + 'Фигура наша.', at('krup1989', 'с. 227')) },
    { id: 'woman-child', space: 'platform', dress: 'dress-1917', pose: 'carry', holds: 'infant', at: [-12.5, 8.3], turn: facing([-12.5, 8.3], [-6, 1.5]), palette: [0x5a5a4e, 0x4a4a40, 0xece6d8], height: 1.6,
      note: ours('Женщина с ребёнком смотрит на вагон. ' + NAMELESS, PLATFORM + 'Фигура наша.', at('krup1989', 'с. 227')) },
    { id: 'railwoman', space: 'platform', dress: 'dress-1917', pose: 'work', at: [8.6, 3.0], turn: facing([8.6, 3.0], [9.0, 1.4]), palette: [0x2e3440, 0x262a32, 0xd8d0c0], height: 1.64,
      note: ours('Женщина в рабочей одежде обходит вагон. ' + NAMELESS, PLATFORM + 'В войну на железной дороге работали женщины — наше допущение, по источникам не сверено.', at('krup1989', 'с. 227')) },
    { id: 'teen-porter', space: 'platform', dress: 'worker-1917', pose: 'carry', holds: 'sack', at: [22, 5.6], path: [[22, 5.6], [-4, 5.2], [-24, 5.8]], palette: [0x4a463e, 0x3a3630, 0x5a4a3a], height: 1.56,
      note: ours('Подросток-носильщик с мешком. ' + NAMELESS, PLATFORM + 'Фигура наша.', at('krup1989', 'с. 227')) },
    { id: 'teen-papers', space: 'platform', dress: 'worker-1917', pose: 'walk', holds: 'bundle', at: [26, 8.4], path: [[26, 8.4], [2, 8.8], [-18, 8.2]], palette: [0x3e3e3a, 0x302f2c, 0x4a4238], height: 1.55,
      note: ours('Мальчишка с пачкой газет. ' + NAMELESS, PLATFORM + 'Разносчик — наш: о газетах на станциях в прочитанных источниках ничего нет.', at('krup1989', 'с. 227')) },
    { id: 'woman-bench', space: 'platform', dress: 'dress-1917', pose: 'sit', at: [-2, 9.75], turn: 0, palette: [0x3a2e34, 0x2e2428, 0xe0d8ca], height: 1.6,
      note: ours('Женщина на скамье ждёт поезда. ' + NAMELESS, PLATFORM + 'Фигура наша.', at('krup1989', 'с. 227')) },
    { id: 'girl', space: 'platform', dress: 'dress-1917', pose: 'stand', at: [-11.6, 8.9], turn: facing([-11.6, 8.9], [-6, 1.5]), palette: [0x6a4a3a, 0x5a3e30, 0xeee6d8], height: 1.55,
      note: ours('Девочка-подросток рядом с матерью. ' + NAMELESS, PLATFORM + 'Фигура наша.', at('krup1989', 'с. 227')) },
  ],
  view: 'city',
  clutter,
  smoke: [[ENGINE_X + 12.6, G + 3.9, 0]],
  sources: [
    { id: 'krup1989', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. К. Крупская',
      title: 'Воспоминания о Ленине // Воспоминания о Владимире Ильиче Ленине: В 10 т. Т. 2. М.: Политиздат, 1989', year: 1989,
      url: 'https://archive.org/details/B-001-032-141-ALL',
      note: 'Очевидец: жена Ленина, ехала в вагоне. Глава «Февральская революция. Отъезд в Россию», с. 226—228 (листы 245—247 копии; колонтитулы сверены). Текст написан в начале 1930-х гг.' },
    { id: 'krup1925', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. К. Крупская',
      title: 'Из эмиграции в Питер // Жизнь Ленина 1870—1924: Сборник воспоминаний его современников. М.: Рабочая газета, 1925', year: 1925,
      url: 'https://archive.org/details/zhizn_lenina',
      note: 'Ранний очерк Крупской (оглавление: «Из эмиграции в Питер. — Н. Крупская … 119»). С. 120 (Парвус) и с. 121 («котлеты с горошком») сверены по снимкам листов 111 и 112, 23.12.2026.' },
    { id: 'lenin1932', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'В. И. Ленин; Ф. Платтен; Институт Ленина при ЦК ВКП(б) (примечания и хроника)',
      title: 'Сочинения. Изд. 2-е, испр. и доп. Т. 20: 1917. М.: Партиздат, 1932', year: 1932,
      url: 'https://archive.org/details/leninvisochinenijav30tomahizd2e11',
      note: '«Прощальное письмо к швейцарским рабочим» (с. 70), «Как мы доехали» (с. 73—74; л. 85 сверен по снимку), «О задачах пролетариата в данной революции» (с. 87—88), «Основа переговоров» Платтена 4 апреля 1917 г. (с. 605; л. 616 сверен по снимку), заявление едущих (с. 606), решение Заграничного бюро 31 марта (с. 603); хроника редакции (с. 718, л. 729 сверен по снимку) — отметка S.' },
    { id: 'goberman1974', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'М. Л. Гоберман',
      title: '[Воспоминание] // Надежда Константиновна Крупская: Жизнь и деятельность в фотографиях и документах. М.: Политиздат, 1974', year: 1974,
      url: 'https://archive.org/details/n_k_krupskaya_albom',
      note: 'Ехал в том же вагоне. С. 51 сверена по снимку листа 52, 24.12.2026. Воспоминание позднее: когда записано, в альбоме не сказано.' },
    { id: 'platten1968', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Ф. Платтен (Fritz Platten)',
      title: 'Lenin\'s Return // They Knew Lenin: Reminiscences of Foreign Contemporaries / transl. from the Russian by D. Myshne. Moscow: Progress Publishers, 1968', year: 1968,
      url: 'https://archive.org/details/TheyKnewLenin',
      note: 'Очевидец и посредник поездки. P. 88—93 (разворот n45 сверен по снимку: p. 90—91). Английский перевод русского текста; цитаты на экране — перевод редакции. Даты Платтена — по новому стилю.' },
    { id: 'grimlund1968', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'О. Гримлунд (Otto Grimlund)',
      title: 'On the Way to the Homeland // They Knew Lenin: Reminiscences of Foreign Contemporaries. Moscow: Progress Publishers, 1968', year: 1968,
      url: 'https://archive.org/details/TheyKnewLenin',
      note: 'Шведский социал-демократ из Мальмё, встречал едущих в Треллеборге. P. 94 (сверено по снимку разворота n47). Перевод на экране — редакции.' },
    { id: 'ludendorff1924', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Э. Людендорф',
      title: 'Мои воспоминания о войне 1914—1918 гг. / пер. с 5-го нем. изд. под ред. А. Свечина. Т. 2. М., 1924', year: 1924,
      url: 'https://archive.org/details/ljudendorfemoivospominanijaovojne1914166',
      note: 'Генерал-квартирмейстер германской армии; книга вышла в Германии в 1919 г. С. 89 сверена по снимку листа 94; то же место в английском издании — My War Memories, vol. 2 (1919), p. 509—510.' },
    { id: 'gilbo1924', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'А. Гильбо (Henri Guilbeaux)',
      title: 'Владимир Ильич Ленин: Описание его жизни / пер. с фр. Л.: Прибой, [1924]', year: 1924,
      url: 'https://archive.org/details/gilboavladimirilileninopisanieegozhi39',
      note: 'Французский социалист, в апреле 1917 г. подписал протокол о проезде (Ленин, т. 20, с. 74). С. 138 сверена по снимку листа 142.' },
    { id: 'zweig1997', sourceType: 'literary_work', host: 'facsimile', authorOrInstitution: 'С. Цвейг',
      title: 'Пломбированный вагон / пер. Л. Миримова // Собрание сочинений: В 10 т. Т. 10. М.: ТЕРРА, 1997. С. 72—82', year: 1997,
      url: 'https://archive.org/details/tsveig_stefan_sobr_v_10_tom_10',
      note: 'Историческая миниатюра 1940 г. из цикла «Звёздные часы человечества» — художественный текст, не свидетельство. С. 80—81 сверены по снимку листа 81.' },
  ],
  weather: { cover: 0.5, snow: false,
    note: ours('Апрельский вечер — по дате.', 'Погоды 10 апреля 1917 года в Берлине прочитанные источники не записали.') },
  gaps: [
    'Ленин — облик из полосы «Портреты» (см. «Облик +»). Лица Крупской, Зиновьева, Лилиной, Инессы Арманд, Радека, Платтена, Сокольникова, Усиевича, Цхакая, Равич, Сафарова, Харитонова, Абрамовича, германских офицеров и людей на перроне свои, ни с кого не списаны: их записей в полосе «Портреты» пока нет.',
    'День и час: Крупская не датирует стоянку в Берлине. Отъезд из Цюриха — 27 марта (9 апреля) (Крупская, с. 227; обязательство едущих датировано 9 апреля — Платтен, p. 91); пароход из Засница — 13 апреля (31 марта) по хронике т. 20 (с. 718). Стоянка — где-то между ними; 10 апреля и вечерний час в сцене — наши.',
    'Расхождения о числе едущих: «Всего ехало 30 человек», не считая Роберта (Крупская, 1989, с. 227); «32 эмигранта разных партий (среди них 19 большевиков, 6 бундистов…)» (Ленин и Зиновьев, т. 20, с. 73); «only 33 persons» (Платтен, 1968, p. 88).',
    'Где немцы искали встречи с едущими: Крупская — «около Берлина» немецкие социал-демократы сели в особое купе (1989, с. 227); Платтен — в Штутгарте его вызвал офицер к Янсону из Генеральной комиссии профсоюзов (1968, p. 91); Цвейг — во Франкфурте вагон «осаждают» германские солдаты (1997, с. 81). Солдат у вагона в сцене нет: свидетельства очевидцев о Франкфурте мы не читали.',
    'Даты в Швеции: Крупская — «31 марта мы уже въехали в Швецию» (с. 227); хроника т. 20 — пароход 13 апреля (31 марта), Стокгольм утром 14 (1) апреля (с. 718); Платтен — приём в Стокгольме «13 апреля» (p. 92).',
    'Оценки Людендорфа передают по-разному: в его мемуарах проезд «с военной точки зрения… имел свое оправдание» (т. 2, с. 89), а Гильбо пишет, что Людендорф назвал его «крупной ошибкой, совершенной гражданскими властями» (с. 138).',
    'Не найдены в доступных изданиях (archive.org, loc.gov): книга Ф. Платтена «Ленин из эмиграции в Россию» (1925) по-русски, воспоминания К. Радека «В пломбированном вагоне» («Правда», 20 апреля 1924 г.), документы германского МИДа (В. Хальвег, 1957 — копия закрыта). Поэтому в сцене нет «билетов» в уборную для курильщиков, пения в вагоне и пива на станциях: их источника мы не прочитали.',
    'Пломба, её место и вид — допущение (см. «Источник +» у предмета); меловая черта — только у Цвейга. Мела как предмета в руках в сцене нет: его не описывает ни один прочитанный источник.',
  ],
};
