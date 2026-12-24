/* Петроград, Финляндский вокзал, поздний вечер 3 (16) апреля 1917 года: из Финляндии приходит поезд, в котором из эмиграции
   возвращаются Ленин и его товарищи, проехавшие через Германию. Перрон с почётным караулом матросов, «царская комната» вокзала,
   где Ленина встречают Чхеидзе и Скобелев от Петроградского совета, и площадь, где он говорит с броневика. Рамка — Историко-
   культурный стандарт: «Великая российская революция 1917—1922 гг.»; факты, без оценок; даты в двух стилях.

   Источники, прочитанные 23 декабря 2026 года по страницам archive.org (V — слова прочитаны на странице, снимок листа сверен):
   Ф. Ф. Раскольников, «Кронштадт и Питер в 1917 году» (М.; Л.: ГИЗ, 1925), с. 52—56 — очевидец: Белоостров, поезд, купе, перрон
   с матросами 2-го Балтийского флотского экипажа, «парадные покои», броневики и прожекторы, трамвай, кронштадтцы по талому льду;
   Н. К. Крупская, «Воспоминания о Ленине» (Воспоминания о В. И. Ленине в 10 т., т. 2. М.: Политиздат, 1989), с. 227—228 — едет
   в том же поезде: вагоны третьего класса, красные знамёна, почётный караул, рефлекторы Петропавловской крепости, «царские покои»;
   Л. Д. Троцкий, «История русской революции», т. 1 (Берлин: Гранит, 1931), с. 328—332 — со слов Суханова и Раскольникова (S):
   броневой дивизион, «царская комната», шляпа и букет, речь Чхеидзе и ответ Ленина, прожектор, оркестр; В. И. Ленин, Сочинения,
   2-е изд., т. 20 (М.: Партиздат, 1932): «Как мы доехали» (с. 73—74), условия Платтена (с. 605), начало «Апрельских тезисов»
   (с. 87), факсимиле «Правды» № 26 (с. 85), хроника (с. 718, 722, отметка S); Бедекер «Russia» (1914) — вокзал, трамваи,
   перронный билет, время Гельсингфорса; Дж. Бьюкенен, «My Mission to Russia», т. 2 (1923), с. 114—116; «Декреты Советской
   власти», т. 1 (1957), с. 20 — по записи исследовательской базы (data/research/v90/raw/E.json).

   Чего нет ни в одном прочитанном источнике — плана и вида вокзала, мер перрона, убранства царской комнаты, вида броневиков, мест
   толпы, — то поставлено как реконструкция и так названо (fabric.reconstructed, gaps). Лица названных людей не рисуются: облик
   придёт из полосы «Портреты». Насилия в сцене нет. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the station and its square, 1:1 (a reconstruction: no plan of the old Finland Station was read) ————
   x east, z south, y up; −z north. The square's cobbles are the scene's zero; the station's head building stands along the
   square's north side, its platforms run north behind it, the tracks lie lower than the platforms. */
const BZ0 = -48, BZ1 = -30;                       // the head building: its north (platform) and south (square) faces
const PX0 = 12, PX1 = 36;                         // the east pavilion with the «царская комната» inside it
const W = 0.6, RH = 6.2, PH = 11;                 // the pavilion's walls, the room's ceiling, the pavilion's height
const IX0 = PX0 + W, IX1 = PX1 - W, IZ0 = BZ0 + W, IZ1 = BZ1 - W;   // the room within
const HEAD = -56.5;                               // the end of the tracks; north of it the island platform
const TE = 16.4, TW = 3.6;                        // the tracks east and west of the island platform (their middle line)
const TRACK = -1.0;                               // the rail head below the platforms
const STONE = 0xd8cdb6, OCHRE = 0xcfae73, PALE = 0xe2d5b8, GREY = 0xb9b0a0, ROSE = 0xc7a084;
const RED = 0xa3241e, GREEN3 = 0x3f5a3c, STEEL = 0x4b4e48;

const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const cyl = (x: number, y: number, z: number, d: number, h: number, material: FabricPart['material'], tint?: number): FabricPart =>
  ({ kind: 'cylinder', at: [x, y, z], size: [d, h, d], material, ...(tint !== undefined ? { tint } : {}) });
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

/** a tenement round the square: a box dressed with storeys of windows, a cornice and an iron roof */
const house = (x0: number, x1: number, z0: number, z1: number, h: number, floors: number, tint: number): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], size: [x1 - x0, h, z1 - z0], material: 'plaster', tint,
    dress: { style: 'tenement', floors, bays: Math.max(3, Math.round(Math.max(x1 - x0, z1 - z0) / 3.4)), roof: 'hip', roofMaterial: 'iron', plinth: 0.6 } });

/** a wall along x at depth z, with windows (lit) and doors cut at the given centres */
/** a double door of oak and glass: «сквозь крепко запертые стеклянные двери „царских“ комнат была хорошо видна вся площадь» (Sukhanov, book 3, p. 8); its pattern is ours */
function glassDoor(c: number, z: number, w: number): FabricPart[] {
  const O = 0x4a3020, leaf = w / 2;
  return [box(c, 3.08, z, w, 0.12, 0.12, 'oak', O), box(c, 0, z, w, 0.62, 0.1, 'oak', O),
    ...[-w / 2 + 0.06, -0.055, 0.055, w / 2 - 0.06].map((d) => box(c + d, 0, z, 0.11, 3.08, 0.12, 'oak', O)),
    ...[-1, 1].flatMap((s) => [box(c + s * leaf / 2, 0.62, z, leaf - 0.2, 2.46, 0.03, 'glass', undefined, 0.85), ...[1.42, 2.24].map((y) => box(c + s * leaf / 2, y, z, leaf - 0.2, 0.05, 0.07, 'oak', O)), box(c + s * leaf / 2, 0.62, z, 0.045, 2.46, 0.07, 'oak', O)])];
}
function wallX(z: number, x0: number, x1: number, height: number, thick: number, cuts: [number, number, 'window' | 'door'][], tint: number, sill = 1.1, top = 4.6, lit = 0.85): FabricPart[] {
  const out: FabricPart[] = [];
  let cursor = x0;
  for (const [c, w, kind] of cuts) {
    const a = c - w / 2, b = c + w / 2;
    if (a > cursor) out.push(box((cursor + a) / 2, 0, z, a - cursor, height, thick, 'plaster', tint));
    if (kind === 'window') out.push(box(c, 0, z, w, sill, thick, 'plaster', tint), box(c, sill, z, w, top - sill, 0.08, 'glass', undefined, lit), box(c, top, z, w, height - top, thick, 'plaster', tint));
    else out.push(box(c, 3.2, z, w, height - 3.2, thick, 'plaster', tint), ...glassDoor(c, z, w));
    cursor = b;
  }
  if (x1 > cursor) out.push(box((cursor + x1) / 2, 0, z, x1 - cursor, height, thick, 'plaster', tint));
  return out;
}

/** the room's own face of a long wall: the oak dado and the dark-red paper above it, in strips between the windows and doors */
function strips(z: number, cuts: [number, number][]): FabricPart[] {
  const out: FabricPart[] = [];
  let cursor = IX0;
  for (const [c, w] of [...cuts, [IX1 + 0.6, 1.2] as [number, number]]) {
    const a = Math.min(c - w / 2 - 0.08, IX1), b = cursor;
    if (a - b > 0.05) out.push(box((a + b) / 2, 0, z, a - b, 0.95, 0.03, 'oak', 0x5a3a24), box((a + b) / 2, 0.95, z, a - b, RH - 0.95, 0.03, 'wallpaper', 0x7a2a2a));
    cursor = c + w / 2 + 0.08;
  }
  return out;
}

/** an armoured car at (x, z), its nose towards `turn` (degrees, the −z front turned): a riveted hull, two turrets with their guns,
 *  the wheels, and a searchlight on the roof — lit on the car Lenin rides, dark on the others (Trotsky, p. 331) */
function armoured(x: number, z: number, turn: number, lit: boolean): FabricPart[] {
  const a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  /* local (u across, v along the nose −z) to the scene */
  const P = (u: number, v: number): [number, number] => [x + u * c + v * s, z - u * s + v * c];
  const part = (u: number, y: number, v: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number): FabricPart => {
    const [px, pz] = P(u, v);
    return box(px, y, pz, w, h, d, material, tint, glow, turn);
  };
  const round = (u: number, y: number, v: number, d: number, h: number, material: FabricPart['material'], tint?: number): FabricPart => {
    const [px, pz] = P(u, v);
    return cyl(px, y, pz, d, h, material, tint);
  };
  return [
    part(0, 0.55, 0.6, 2.0, 1.5, 3.6, 'iron', STEEL),                 // the fighting compartment
    part(0, 0.55, -1.9, 1.7, 1.05, 1.5, 'iron', STEEL),               // the bonnet
    part(0, 1.6, -1.15, 1.9, 0.12, 0.5, 'iron', 0x3c3e3a),            // the driver's visor
    ...[-0.48, 0.48].map((u) => round(u, 2.05, 0.9, 0.95, 0.72, 'iron', 0x45473f)),
    ...[-0.48, 0.48].map((u) => part(u + (u < 0 ? -0.35 : 0.35), 2.35, 0.55, 0.08, 0.08, 1.1, 'iron', 0x1c1c1c)),   // the machine guns
    ...[[-1.0, -1.6], [1.0, -1.6], [-1.0, 1.55], [1.0, 1.55]].map(([u, v]) => part(u!, 0, v!, 0.28, 0.95, 0.95, 'iron', 0x18181a)),
    round(0, 2.05, 1.9, 0.5, 0.42, 'iron', 0x2c2d2a),                 // the searchlight's drum, behind the turrets
    part(0, 2.12, 1.62, 0.34, 0.3, 0.04, 'glass', undefined, lit ? 1 : 0.04),
  ];
}

/** a red banner on its pole in the crowd: the pole, the cloth hung from a crossbar */
const banner = (x: number, z: number, turn = 0, h = 4.4): FabricPart[] => [
  cyl(x, 0, z, 0.06, h, 'timber', 0x5a3e28),
  box(x, h - 0.12, z, 2.0, 0.05, 0.05, 'timber', 0x5a3e28, undefined, turn),
  box(x, h - 1.25, z, 1.9, 1.12, 0.03, 'cloth', RED, undefined, turn),
];

/** a third-class carriage of the train on the east track: green (Baedeker, p. xxi), lit windows, the bogies */
function carriage(z: number, lit: boolean): FabricPart[] {
  const out: FabricPart[] = [
    box(TE, TRACK + 0.85, z, 3.1, 2.75, 19.6, 'board', GREEN3),
    { kind: 'gable', at: [TE, TRACK + 3.6, z], size: [3.2, 0.42, 19.7], material: 'roof', tint: 0x3a3b3d },
    ...[-6.8, 6.8].map((dz) => box(TE, TRACK + 0.12, z + dz, 2.4, 0.75, 2.6, 'iron', 0x18181a)),
    box(TE, TRACK + 0.55, z, 2.6, 0.3, 19.2, 'iron', 0x1c1c1e),
  ];
  for (const sx of [-1, 1]) for (let i = -4; i <= 4; i++) out.push(box(TE + sx * 1.56, TRACK + 1.85, z + i * 2.0, 0.02, 0.85, 0.95, 'glass', undefined, lit ? 0.85 : 0.08));
  return out;
}
/** a track: the gravel bed, two rails and the sleepers from z0 to z1 (z0 < z1) */
function track(x: number, z0: number, z1: number): FabricPart[] {
  const out: FabricPart[] = [box(x, TRACK - 0.22, (z0 + z1) / 2, 3.4, 0.1, z1 - z0, 'gravel')];
  for (const m of [-1, 1]) out.push(box(x + m * 0.762, TRACK - 0.02, (z0 + z1) / 2, 0.07, 0.15, z1 - z0, 'iron', 0x4a4a4c));
  for (let zz = z0 + 0.5; zz < z1; zz += 1.1) out.push(box(x, TRACK - 0.12, zz, 2.7, 0.08, 0.24, 'timber', 0x3a2e24));
  return out;
}

/* the train: the engine at the buffer end, its three bright lamps (Raskolnikov, p. 53), five carriages behind it */
const ENGINE_Z = HEAD - 7.5;
const CARS = [-77, -97, -117, -137, -157];
const LENIN_CAR = -97;

/* the tsar's room: the long table under the cloth, the fireplace with the clock, the chairs along the walls */
const TB = { x: 24, z: -40.5, w: 4.2, d: 1.5, h: 0.76 };
const TOP = TB.h + 0.005;
const MANTEL = { x: IX1 - 0.35, z: -39, y: 1.18 };

const fabric: FabricPart[] = [
  /* the ground: the square's cobbles, the thaw's grey snow heaped at its edges and the puddles on it */
  box(0, -0.12, 201, 900, 0.06, 498, 'cobble', 0x6d6a64),
  box(0, TRACK - 0.36, -249, 900, 0.06, 402, 'gravel', 0x5a5650),
  ...[[-40, 20, 6, 26], [40, 18, 6, 30], [-26, 40, 18, 3], [28, 41, 22, 3], [-44, -22, 4, 10], [44, -24, 4, 9]]
    .map(([x, z, w, d]) => box(x!, -0.1, z!, w!, 0.32, d!, 'snow', 0x9a9c9c)),
  ...[[-14, 10, 5, 2.4], [18, 24, 6, 2.2], [-4, 30, 4, 1.8], [30, 4, 3.6, 2.6], [-30, 28, 5, 2]]
    .map(([x, z, w, d]) => box(x!, -0.09, z!, w!, 0.02, d!, 'ice', 0x5c6670)),

  /* the head building: the west wing, the middle block with the entrance porch, the east pavilion with the tsar's room */
  { kind: 'box', at: [-25, 0, (BZ0 + BZ1) / 2], size: [30, PH, BZ1 - BZ0], material: 'plaster', tint: OCHRE,
    dress: { style: 'classical', floors: 2, bays: 9, roof: 'hip', roofMaterial: 'iron', plinth: 0.8 } },
  { kind: 'box', at: [1, 0, (BZ0 + BZ1) / 2], size: [22, 15, BZ1 - BZ0], material: 'plaster', tint: STONE,
    dress: { style: 'classical', floors: 2, bays: 5, roof: 'hip', roofMaterial: 'iron', plinth: 0.8, porch: true } },
  /* the pavilion: its walls are walls, the room is inside it (its south windows lit over the square, its doors to both sides) */
  ...wallX(BZ1 - W / 2, PX0, PX1, PH, W, [[15.5, 1.6, 'window'], [19.5, 1.6, 'window'], [24, 2.2, 'door'], [28.5, 1.6, 'window'], [32.5, 1.6, 'window']], OCHRE),
  ...wallX(BZ0 + W / 2, PX0, PX1, PH, W, [[18, 1.6, 'window'], [24, 2.2, 'door'], [30, 1.6, 'window']], OCHRE),
  box(PX0 + W / 2, 0, (BZ0 + BZ1) / 2, W, PH, BZ1 - BZ0, 'plaster', OCHRE),
  box(PX1 - W / 2, 0, (BZ0 + BZ1) / 2, W, PH, BZ1 - BZ0, 'plaster', OCHRE),
  box((PX0 + PX1) / 2, RH, (BZ0 + BZ1) / 2, PX1 - PX0 - 2 * W, PH - RH, BZ1 - BZ0 - 2 * W, 'plaster', OCHRE),
  { kind: 'gable', at: [(PX0 + PX1) / 2, PH, (BZ0 + BZ1) / 2], size: [PX1 - PX0 + 0.6, 2.4, BZ1 - BZ0 + 0.6], material: 'roof', tint: 0x4a4c4e },
  box((PX0 + PX1) / 2, PH - 0.5, BZ1 + 0.05, PX1 - PX0 + 0.3, 0.5, 0.5, 'plaster', PALE),   // the cornice over the square
  box((PX0 + PX1) / 2, 0, BZ1 + 0.4, PX1 - PX0, 0.8, 0.3, 'stone', GREY),                   // the plinth
  /* within: the parquet, the dark-red walls above an oak dado, the ceiling, the table, chairs, the fireplace, a sofa */
  box((IX0 + IX1) / 2, 0, (IZ0 + IZ1) / 2, IX1 - IX0, 0.02, IZ1 - IZ0, 'parquet'),
  ...strips(IZ1 - 0.02, [[15.5, 1.6], [19.5, 1.6], [24, 2.2], [28.5, 1.6], [32.5, 1.6]]),
  ...strips(IZ0 + 0.02, [[18, 1.6], [24, 2.2], [30, 1.6]]),
  ...[IX0 + 0.02, IX1 - 0.02].flatMap((xx) => [
    box(xx, 0, (IZ0 + IZ1) / 2, 0.03, 0.95, IZ1 - IZ0, 'oak', 0x5a3a24),
    box(xx, 0.95, (IZ0 + IZ1) / 2, 0.03, RH - 0.95, IZ1 - IZ0, 'wallpaper', 0x7a2a2a),
  ]),
  box((IX0 + IX1) / 2, RH - 0.06, (IZ0 + IZ1) / 2, IX1 - IX0, 0.06, IZ1 - IZ0, 'plaster', 0xeae4d4),
  box((IX0 + IX1) / 2, RH - 0.45, (IZ0 + IZ1) / 2, IX1 - IX0 - 0.2, 0.12, 0.25, 'gilt'),
  box(TB.x, TB.h - 0.05, TB.z, TB.w, 0.05, TB.d, 'oak', 0x4a2e1c),
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => box(TB.x + sx! * (TB.w / 2 - 0.12), 0, TB.z + sz! * (TB.d / 2 - 0.1), 0.08, TB.h - 0.05, 0.08, 'oak', 0x4a2e1c)),
  box(TB.x, TB.h, TB.z, TB.w + 0.1, 0.006, TB.d + 0.1, 'cloth', 0x2c4a34),
  ...[-1.4, 0, 1.4].flatMap((dx) => [-1, 1].flatMap((sz) => [
    box(TB.x + dx, 0, TB.z + sz * (TB.d / 2 + 0.42), 0.5, 0.46, 0.48, 'cloth', 0x6e2422),
    box(TB.x + dx, 0.46, TB.z + sz * (TB.d / 2 + 0.64), 0.5, 0.5, 0.07, 'oak', 0x4a2e1c),
  ])),
  /* the fireplace against the east wall: its shelf carries the clock */
  box(MANTEL.x, 0, MANTEL.z, 0.55, MANTEL.y - 0.04, 1.8, 'marble', 0xe8e2d6),
  box(MANTEL.x - 0.06, MANTEL.y - 0.06, MANTEL.z, 0.72, 0.06, 2.0, 'marble', 0xe8e2d6),
  box(MANTEL.x - 0.26, 0.12, MANTEL.z, 0.04, 0.7, 0.9, 'iron', 0x1a1a1a),
  box(IX1 - 0.04, 1.6, MANTEL.z, 0.04, 1.6, 1.3, 'glass', undefined, 0.15),             // a mirror over the shelf
  box(IX0 + 0.45, 0, -37, 0.8, 0.44, 2.6, 'cloth', 0x6e2422), box(IX0 + 0.12, 0.44, -37, 0.14, 0.55, 2.6, 'cloth', 0x6e2422),
  ...[16, 32].map((xx) => box(xx, 0, IZ1 - 0.5, 0.7, 0.9, 0.5, 'oak', 0x4a2e1c)),        // two console tables by the windows

  /* the porch's steps and a cab stand before the middle block */
  box(1, 0, BZ1 + 3.2, 14, 0.18, 2.4, 'stone', GREY),

  /* behind the building: the head platform along it and the island platform north between the two tracks, under canopies */
  box(3, TRACK - 0.3, (BZ0 + HEAD) / 2, 66, 0.3 - TRACK, BZ0 - HEAD, 'stone', 0x9a948a),
  box((TW + TE) / 2, TRACK - 0.3, (HEAD - 172) / 2, TE - TW - 3.0, 0.3 - TRACK, 172 + HEAD, 'stone', 0x9a948a),
  ...track(TE, -200, HEAD), ...track(TW, -200, HEAD),
  ...[TE, TW].map((x) => box(x, TRACK - 0.1, HEAD - 0.6, 3.0, 1.1, 0.6, 'timber', 0x6a2a20)),   // the buffer stops
  box(3, 5.6, (BZ0 + HEAD) / 2, 66, 0.14, BZ0 - HEAD + 0.6, 'roof', 0x45474a),
  box((TW + TE) / 2, 5.6, (HEAD - 172) / 2, 15.6, 0.14, 172 + HEAD, 'roof', 0x45474a),
  ...Array.from({ length: 13 }, (_, i) => HEAD - 4 - i * 9).flatMap((zz) => [cyl(7.4, 0, zz, 0.22, 5.6, 'iron', 0x2e3034), cyl(12.6, 0, zz, 0.22, 5.6, 'iron', 0x2e3034)]),
  ...[-26, -14, 14, 26].map((xx) => cyl(xx, 0, -52.5, 0.22, 5.6, 'iron', 0x2e3034)),
  ...[-28, -22, -16, -10, -4, 4, 10, 16, 22, 28].map((xx) => box(xx, 1.0, BZ0 - 0.06, 1.5, 2.8, 0.06, 'glass', undefined, 0.7)),
  box(0, 0, BZ0 - 0.06, 3.0, 3.3, 0.1, 'oak', 0x4a3020),
  /* the benches on the island platform */
  ...[-63, -70, -112, -125].flatMap((zz) => [box(10, 0, zz, 0.5, 0.42, 2.4, 'oak', 0x5a3a24), box(10.22, 0.42, zz, 0.06, 0.45, 2.4, 'oak', 0x5a3a24)]),
  /* the engine: the boiler, the smokebox at the buffer end with its three lamps, the cab, the tender */
  box(TE, TRACK + 0.2, ENGINE_Z, 2.4, 0.9, 12.5, 'iron', 0x141416),
  { kind: 'cylinder', at: [TE, TRACK + 2.1, ENGINE_Z + 1.5], size: [1.7, 1.7, 1.7], material: 'iron', tint: 0x161618 },
  box(TE, TRACK + 1.25, ENGINE_Z + 1.2, 1.7, 1.7, 8.0, 'iron', 0x161618),
  cyl(TE, TRACK + 2.9, ENGINE_Z + 4.6, 0.55, 1.1, 'iron', 0x101012),
  box(TE, TRACK + 1.1, ENGINE_Z - 4.0, 2.9, 2.7, 2.8, 'iron', 0x1a1a1c), box(TE, TRACK + 3.8, ENGINE_Z - 4.0, 3.2, 0.12, 3.1, 'roof', 0x2a2a2c),
  ...[[-0.7, 1.5], [0.7, 1.5], [0, 2.7]].map(([dx, dy]) => box(TE + dx!, TRACK + dy!, ENGINE_Z + 6.25, 0.32, 0.32, 0.06, 'glass', undefined, 1)),
  box(TE, TRACK + 0.4, ENGINE_Z - 9.2, 2.8, 2.3, 5.5, 'iron', 0x18181a),
  ...CARS.flatMap((z) => carriage(z, true)),
  /* on the west track a dark train of the local line, its windows unlit */
  ...[-80, -100, -120].flatMap((z) => carriage(z, false).map((p) => ({ ...p, at: [p.at[0] - (TE - TW), p.at[1], p.at[2]] as [number, number, number] }))),

  /* the square: the armoured cars of the division in a row before the station; Lenin's car stands forward, its searchlight lit */
  ...armoured(0, -1, 180, true),
  ...armoured(-24, -10, 180, false), ...armoured(-13, -12, 180, false), ...armoured(13, -12, 180, false), ...armoured(24, -10, 180, false),
  /* red banners over the crowd */
  ...banner(-9, 8, 6), ...banner(11.5, 3, -8), ...banner(-7, 6.5, 14), ...banner(8.5, 1.5, -6), ...banner(-20, 18, 12), ...banner(18, 16, -10), ...banner(-2, 24, 3), ...banner(28, 26, -14), ...banner(-31, 9, 20),
  /* the tram at its stop on the street south of the square: its body, the roof, the lit windows, the pole */
  box(-6, 0.35, 46, 10.5, 2.5, 2.3, 'board', 0xb08a3a), { kind: 'gable', at: [-6, 2.85, 46], size: [2.4, 0.25, 10.6], turn: 90, material: 'roof', tint: 0x3e3f42 },
  ...[-1, 1].flatMap((s) => [-9.8, -8.0, -6.2, -4.4, -2.6].map((x) => box(x, 1.35, 46 + s * 1.16, 1.3, 0.9, 0.02, 'glass', undefined, 0.9))),
  ...[-1, 1].map((s) => box(-6, 0.05, 46 + s * 0.76, 120, 0.04, 0.07, 'iron', 0x4a4a4c)),
  cyl(-6, 3.0, 46, 0.05, 1.8, 'iron', 0x222222),
  /* the houses round the square and across the street (their number, storeys and colours are ours) */
  house(-120, -70, -40, -6, 19, 5, PALE), house(-120, -70, 4, 36, 17, 4, ROSE),
  house(58, 110, -44, -8, 19, 5, GREY), house(58, 110, 2, 36, 17, 4, OCHRE),
  house(-90, -30, 52, 80, 17, 4, OCHRE), house(-22, 30, 52, 76, 19, 5, PALE), house(38, 96, 52, 80, 16, 4, ROSE),
];

/* the crowd on the square: still figures of 1917 (2.16) — caps, papakhas, kerchiefs, bare heads — in a fan before the car, thinner
   at its edges; a lane is left for the car to move off to the west (Krupskaya: «цепь из рабочих и работниц, охраняющих путь») */
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const CAR: [number, number] = [0, -1];
/* R-16: the sailor of the first row holds the banner: its staff stands before him, 0.19 m out, where the hands of `hold` close (acts.ts) */
const SAILOR: [number, number] = [-2.6, 7.4], SAILOR_TURN = facing(SAILOR, CAR);
const BEARER = (p: [number, number], turn: number, y = 0): [number, number, number] =>
  [Math.round((p[0] - Math.sin((turn * Math.PI) / 180) * 0.19) * 1000) / 1000, y, Math.round((p[1] - Math.cos((turn * Math.PI) / 180) * 0.19) * 1000) / 1000];
const CROWD: [number, number, number, number][] = Array.from({ length: 560 }, (_, i): [number, number, number, number] => {
  const r = 4.8 + Math.pow(hash1(i + 0.31), 0.7) * 36, a = (hash1(i + 7.7) - 0.5) * 2.9;
  const x = CAR[0] + Math.sin(a) * r * 1.15, z = CAR[1] + 3 + Math.cos(a) * r * 0.95;
  const look = facing([x, z], [CAR[0], CAR[1]]) + (hash1(i + 3.3) - 0.5) * 30;
  return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(look), 0];
}).filter(([x, z]) => z < 41 && Math.abs(x) < 46 && !(z < 3 && Math.abs(x) < 4.2) && !(z > 1 && z < 4.4 && x < -4) && !(Math.hypot(x - 10, z - 30) < 3.2) && !(Math.hypot(x - 6.5, z - 13.5) < 2.6)
  && !(Math.hypot(x - 4.8, z - 8.4) < 1.5) && !(Math.hypot(x + 0.8, z - 6.0) < 1.4) && !(Math.hypot(x + 7, z - 6.5) < 0.9) && !(Math.hypot(x - 8.5, z - 1.5) < 0.9)
  && hash1(x * 1.3 + z * 0.7) > 0.12);
/* the chain of workers along the car's way to the west */
const CHAIN: [number, number, number, number][] = [1, 5.2].flatMap((zz) => Array.from({ length: 16 }, (_, i): [number, number, number, number] =>
  [-6 - i * 2.3, zz + (hash1(i * 2.1 + zz) - 0.5) * 0.4, zz < 3 ? 180 : 0, 0]));

const CROWD_NOTE = 'Сколько людей было на площади, очевидцы говорят по-разному: «тысячной толпе, собравшейся на площади перед вокзалом» (Раскольников, 1925, с. 55), «окружавшую многотысячную толпу» (Крупская, 1989, с. 228); Троцкий: Петроградский комитет мобилизовал «несколько тысяч рабочих и солдат» (т. 1, с. 329). Число, места и одежда фигур — наши, по облику толпы 1917 года.';
const clutter: Scatter[] = [
  { kind: 'stander', at: CROWD,
    note: once('Толпа рабочих, солдат и матросов на площади перед вокзалом.', CROWD_NOTE,
      at('raskolnikov1925', 'с. 55'), at('krupskaya1989', 'с. 228'), at('trotsky1931', 'с. 329', 'S')) },
  { kind: 'stander', at: CHAIN,
    note: yes('Цепь из рабочих и работниц охраняет путь броневика.', at('krupskaya1989', 'с. 228')) },
  { kind: 'lantern', at: [[-36, -24, 0], [-36, 0, 0], [-36, 24, 0], [36, -24, 0], [36, 0, 0], [36, 24, 0], [-20, 40, 0], [6, 40, 0], [26, 40, 0], [-12, -26, 0], [12, -26, 0]],
    note: ours('Фонари на площади.', 'Освещения площади в апреле 1917 года очевидцы не описывают: число, места и вид фонарей наши. Светили прожекторы броневиков (Раскольников, 1925, с. 55; Троцкий, т. 1, с. 331).',
      at('raskolnikov1925', 'с. 55'), at('trotsky1931', 'с. 331', 'S')) },
  { kind: 'lantern', at: Array.from({ length: 12 }, (_, i): [number, number, number, number] => [i % 2 ? 7.6 : 12.4, HEAD - 8 - Math.floor(i / 2) * 18, 0, 0]),
    note: ours('Фонари под навесом перрона.', 'Освещение перрона не описано: фонари наши. Раскольников видел, как поезд «втянулся под навесы длинных пассажирских платформ» (1925, с. 54).', at('raskolnikov1925', 'с. 54')) },
  { kind: 'chandelier', at: [[20, -39, 0, RH - 0.15], [28, -39, 0, RH - 0.15]], scale: 0.36,
    note: ours('Люстры царской комнаты.', 'Убранства «царской комнаты» никто из прочитанных очевидцев не описал; Ленин, по Суханову, разглядывал «даже потолок» (Троцкий, т. 1, с. 330). Люстры — допущение.', at('trotsky1931', 'с. 330', 'S')) },
  { kind: 'droshky', at: [[-28, 36, 90], [30, 34, -90]],
    note: ours('Извозчики ждут у вокзала.', 'Бедекер (1914, с. 90): от Финляндского вокзала до Адмиралтейства извозчик стоит ¾—1 рубль; в 1917 году тариф не сверен. Места и вид дрожек наши.', at('baedeker1914', 'с. 90')) },
  { kind: 'horse', at: [[-30.05, 36, 90], [32.05, 34, -90]],
    note: ours('Лошади извозчиков в оглоблях.', 'Масть и место — допущение.') },
  { kind: 'crate', at: [[4.8, 8.4, 20], [-17.5, 30, 0]], scale: 0.9,
    note: ours('Ящики, на которые взбираются, чтобы лучше видеть.', 'Допущение: мелочь площади.') },
  { kind: 'bench', at: [[-30, -27, 0], [-18, -27, 0], [-6, -27.4, 0]],
    note: ours('Скамьи у стены вокзала.', 'Допущение: облика площади перед старым вокзалом мы не читали.') },
];

const DELEGATE = 'Лицо не изображено: облик придёт из полосы «Портреты». ';

export const finlandStation1917: RoomScene = {
  schemaVersion: '2.33',
  id: 'finland-station-1917',
  place: 'Петроград',
  title: 'Финляндский вокзал: возвращение Ленина',
  year: 1917,
  date: '1917-04-16',
  hour: 23,
  lat: 59.9556,
  lng: 30.356,
  north: 0,
  calendar: 'julian',
  dateLine: '3 (16) апреля 1917 года, поздний вечер',
  person: { name: 'В. И. Ленин', life: 'вернулся из эмиграции 3 (16) апреля 1917 года' },
  lede: yes('Петроград, 3 (16) апреля 1917 года, ночь. Из Финляндии приходит поезд эмигрантов. Площадь у вокзала полна рабочих, солдат и матросов — Ленин говорит с броневика.',
    at('raskolnikov1925', 'с. 54—55'), at('krupskaya1989', 'с. 228'), at('lenin1932chron', 'с. 718', 'S')),
  spaces: [
    { id: 'square', name: 'Площадь у вокзала', kind: 'street', bounds: [-44, 44, -27, 40], ceiling: 60,
      blocks: [[-2.2, 2.2, -4.6, 2.6], [-26.2, -21.8, -13.6, -6.4], [-15.2, -10.8, -15.6, -8.4], [10.8, 15.2, -15.6, -8.4], [21.8, 26.2, -13.6, -6.4],
        [-11.5, 12.5, -30, -28.6], [-32, -26, 35, 37], [28, 34, 33, 35]],
      eye: [6.5, 1.7, 13.5], aim: [0, 2.6, -1.5], fov: 58,
      doors: [{ to: 'tsar-room', at: [24, -27.6], label: 'В царскую комнату' }, { to: 'platform', at: [0, -27.2], label: 'Через вокзал на перрон' }] },
    { id: 'tsar-room', name: 'Царская комната', kind: 'interior', bounds: [IX0 + 0.35, IX1 - 0.35, IZ0 + 0.35, IZ1 - 0.35], ceiling: RH - 0.1,
      blocks: [[TB.x - TB.w / 2 - 0.6, TB.x + TB.w / 2 + 0.6, TB.z - TB.d / 2 - 0.75, TB.z + TB.d / 2 + 0.75], [IX1 - 0.8, IX1, MANTEL.z - 1.0, MANTEL.z + 1.0], [IX0, IX0 + 0.9, -38.4, -35.6]],
      eye: [18.2, 1.7, -33.4], aim: [26, 1.2, -41], fov: 62,
      doors: [{ to: 'square', at: [24, IZ1 - 0.4], label: 'На площадь' }, { to: 'platform', at: [24, IZ0 + 0.4], label: 'На перрон' }] },
    { id: 'platform', name: 'Перрон', kind: 'street', bounds: [-28, 34, -170, -48.6], ceiling: 5.4,
      blocks: [[-28, 5.6, -170, HEAD], [14.4, 34, -170, HEAD], [9.7, 10.4, -64.3, -61.7], [9.7, 10.4, -71.3, -68.7], [9.7, 10.4, -113.3, -110.7], [9.7, 10.4, -126.3, -123.7]],
      eye: [10, 1.7, -60], aim: [12.5, 1.4, -100], fov: 58, lamps: { color: 0xffd9a0, level: 1, at: [[12.0, 3.3, -100.9], [8.0, 3.3, -97.2], [8.0, 3.3, -64.5]] },
      doors: [{ to: 'square', at: [0, -49.2], label: 'Через вокзал на площадь' }, { to: 'tsar-room', at: [24, -49.2], label: 'В царскую комнату' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'petrograd-1917', items: [
      { type: 'gothic', bearing: 255, distance: 2300, tower: 120, nave: [64, 25, 30] },
      { type: 'blocks', bearing: [120, 330], distance: [420, 2600], count: 140, height: [12, 22], seed: 1917 },
    ] }],
    measure: ours('Финляндский вокзал стоит на Выборгской стороне, у Александровского моста; отсюда уходят поезда в Финляндию. Длинные пассажирские платформы — под навесами.',
      'Бедекер (1914, с. 88): «Finland Station… on the Viborg side, near the Alexandrovski Bridge, for Finland» (перевод редакции); навесы — Раскольников (1925, с. 54); «царская комната» — Суханов у Троцкого (т. 1, с. 329), «царские покои» у Крупской (1989, с. 228), «парадные покои» у Раскольникова (с. 55). Плана старого вокзала мы не читали: длина, высота, фасад, перроны и убранство — наши.',
      at('baedeker1914', 'с. 88'), at('raskolnikov1925', 'с. 54—55'), at('trotsky1931', 'с. 329', 'S'), at('krupskaya1989', 'с. 228')),
    reconstructed: [
      'Здание вокзала — 76 м вдоль площади, два этажа, средний корпус с подъездом выше крыльев, восточный павильон с «царской комнатой» — схема: плана и снимка старого вокзала (до перестройки) мы не читали. Ориентация на юг и стороны света наши.',
      '«Царская комната» — зал 22,8 × 16,8 м с потолком 6,2 м: тёмно-красные стены над дубовой панелью, длинный стол под сукном, камин с часами, зеркало, люстры, диван, стулья — всё наше. Очевидцы называют только саму комнату.',
      'Перрон: поперечная платформа вдоль здания и островная между двумя путями, навесы на чугунных столбах, скамьи и фонари — схема. Высота платформы над рельсами (1 м) — допущение.',
      'Поезд: паровоз у упора и пять зелёных вагонов третьего класса — Крупская: в Финляндии «плохонькие вагоны третьего класса» (1989, с. 228); зелёный цвет третьего класса — по Бедекеру для дорог России (1914, с. xxi), для Финляндской дороги не сверен. Число вагонов и вид паровоза наши; «три ослепительно ярких огня паровоза» — Раскольников (с. 53).',
      'Пять броневиков в ряд: «Дружественный броневой дивизион отрядил… все наличные броневики» (Троцкий, т. 1, с. 329), «Ряд закованных в сталь автомобилей вытянулся у Финляндского вокзала» (Раскольников, с. 55). Число машин, их вид (две башни с пулемётами, прожектор на крыше) и места — наши: марка машин в прочитанных источниках не названа.',
      'Красные знамёна — Крупская (с. 228); их число, размер и места наши, надписей на них очевидцы не приводят.',
      'Трамвай у остановки: от вокзала ходили линии № 1, 8, 9, 10, 19 (Бедекер, 1914, с. 88); после речей Раскольников уехал с Сухановым на трамвае (с. 55). Вид вагона и место остановки наши.',
      'Дома вокруг площади, их этажность и цвет, фонари, скамьи, ящики, извозчики — допущение.',
      'Талый снег по краям площади и лужи — по Раскольникову: в тот день «начавшаяся оттепель», кронштадтцы шли «по талому льду» (с. 56).',
      'Шпиль Петропавловского собора на горизонте: 394 фута (120 м) — по Бедекеру (1914, с. 173); направление (255°) и расстояние (2,3 км) от вокзала — наши, по карте не сверены. Силуэт упрощён.',
      'Час сцены — 23:00, условно: хроника пишет «поздно вечером» (Ленин, т. 20, с. 718), сам Ленин — «3 апреля ночью» (с. 87); точного часа прихода поезда в прочитанных источниках нет.',
    ],
  },
  items: [
    {
      id: 'banner', name: 'Красное знамя', shape: 'banner', space: 'square', at: BEARER(SAILOR, SAILOR_TURN), turn: Math.round(SAILOR_TURN + 45), feel: 'cloth', lenses: ['art', 'history'],
      caption: yes('«Красные знамена, почетный караул из кронштадтских моряков… броневики» — так Крупская запомнила эту ночь.', at('krupskaya1989', 'с. 228')),
      detail: yes('Ещё в Белоострове поезд ждали на перроне рабочие Сестрорецкого оружейного завода — «под сенью широкого красного знамени». Они пришли пешком за несколько вёрст и на руках пронесли Ленина в зал станции.',
        at('raskolnikov1925', 'с. 53')),
      action: { verb: 'Развернуть знамя', done: 'Знамя развёрнуто', states: 2 },
    },
    {
      id: 'notebook', name: 'Записная книжка', shape: 'mal-note', space: 'square', at: [4.8, 0.55, 8.4], turn: 24, feel: 'paper', lenses: ['history', 'art'],
      caption: once('Стенографистов не было: речь с броневика дошла до нас только в пересказах. Запомнили её последний возглас.',
        'Троцкий: «В тот период искусство стенографии еще не было открыто для большевизма. Никто не делал заметок» — о речи во дворце Кшесинской той же ночью (т. 1, с. 332); текста речи с броневика нет и в хронике Сочинений (т. 20, с. 718). Книжка на ящике — наша.',
        at('trotsky1931', 'с. 332', 'S'), at('lenin1932chron', 'с. 718', 'S')),
      detail: yes('Ленин повторял один лозунг трижды: матросам на перроне, в царской комнате и толпе на площади. Слова у очевидцев расходятся.',
        at('raskolnikov1925', 'с. 55'), at('krupskaya1989', 'с. 228')),
      action: { verb: 'Записать лозунг', done: '«Да здравствует социалистическая революция!»', states: 2 },
    },
    {
      id: 'pravda', name: 'Газета «Правда»', shape: 'newspaper', space: 'platform', at: [9.95, 0.44, -63], turn: 82, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('В купе, едва сев на диван, Ленин накинулся на Каменева: «Что у вас пишется в „Правде“? Мы видели несколько номеров и здорово вас ругали…»',
        at('raskolnikov1925', 'с. 54')),
      detail: yes('Через три дня «Правда» № 26 от пятницы, 7 (20) апреля, напечатает его тезисы на первой полосе: «О задачах пролетариата в данной революции». Цена номера — 8 копеек; редакция — Мойка, 32.',
        at('lenin1932', 'с. 85 (факсимиле первой полосы), с. 87'), at('lenin1932chron', 'с. 718', 'S')),
      action: { verb: 'Развернуть газету', done: '«Правда» № 26: тезисы на первой полосе', states: 2 },
    },
    {
      id: 'platten', name: 'Условия Платтена', shape: 'tar-letter', space: 'platform', at: [9.95, 0.44, -70], turn: 96, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Вагон через Германию — «экстерриториальный»: ни паспортов, ни досмотра багажа, без разрешения Платтена в него не входит никто.',
        at('lenin1932', 'с. 605, 74')),
      detail: yes('Девять пунктов швейцарского социалиста Фрица Платтена от 4 апреля 1917 года. Пункт 5: Платтен снабжает пассажиров билетами «по ценам нормального тарифа»; пункт 6: никто не покидает вагона. Ехали 32 эмигранта, из них 19 большевиков.',
        at('lenin1932', 'с. 605, 73')),
      action: { verb: 'Вскрыть письмо', done: 'Девять пунктов условия', states: 2 },
    },
    {
      id: 'perron-ticket', name: 'Перронный билет', shape: 'smolny-ticket', space: 'platform', at: [9.95, 0.44, -112], turn: 70, feel: 'paper', lenses: ['society', 'science'],
      caption: once('До революции на перрон часто не пускали без билета: перронный стоил 10 копеек. В эту ночь перрон заполнили тысячи.',
        'Бедекер (1914, с. xxi): «no one is allowed to enter the platform without a railway ticket or a platform ticket (… 10 cop.)» — перевод редакции; действовало ли правило в апреле 1917 года, не сверено. Вид билета наш.',
        at('baedeker1914', 'с. xxi (лист 25 копии)'), at('raskolnikov1925', 'с. 55')),
      detail: yes('Платформы вокзала «под навесами длинных пассажирских платформ»; вдоль поезда по обеим сторонам, «оставляя широкий проход в середине», выстроились матросы 2-го Балтийского флотского экипажа.',
        at('raskolnikov1925', 'с. 54')),
    },
    {
      id: 'theses', name: 'Тезисы', shape: 'petr-letter', space: 'tsar-room', at: [TB.x + 0.9, TOP, TB.z + 0.1], turn: -12, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Назавтра Ленин прочтёт свои тезисы «очень медленно и дважды»: сначала большевикам, потом большевикам и меньшевикам вместе.',
        at('lenin1932', 'с. 87')),
      detail: yes('Первый тезис: войну, которую ведёт новое правительство Львова, он называет «грабительской империалистской» и не допускает «ни малейших уступок» оборончеству. Текст он передал меньшевику Церетели.',
        at('lenin1932', 'с. 87')),
      action: { verb: 'Развернуть лист', done: '«Тезисы. 1. В нашем отношении к войне…»', states: 2 },
    },
    {
      id: 'clock', name: 'Часы на камине', shape: 'clock', space: 'tsar-room', at: [MANTEL.x - 0.1, MANTEL.y, MANTEL.z], turn: 90, feel: 'wood', lenses: ['science', 'history'],
      caption: once('В Финляндии жили по времени Гельсингфорса — на 22 минуты позже петербургского. За Белоостровом часы переводили вперёд.',
        'Бедекер (1914, с. 197): «In Finland Helsingfors time is kept. This is 22 min. behind St. Petersburg time» — перевод редакции; Белоостров — пограничная станция, где досматривали багаж (с. 204, «Valkeasaari»). Какие часы стояли в комнате и переводили ли их пассажиры, не записано.',
        at('baedeker1914', 'с. 197, 204')),
      detail: ours('Часы на камине — наши: убранства царской комнаты очевидцы не описали. На вокзалах России часы шли по петербургскому времени.',
        'Бедекер (1914, с. xxi): «The station clocks keep St. Petersburg time» — о дорогах России; про Финляндскую дорогу не сказано.',
        at('baedeker1914', 'с. xxi')),
      action: { verb: 'Завести часы', done: 'Часы идут по-петербургски', states: 2 },
    },
  ],
  quest: {
    title: 'Как встречали Ленина',
    steps: [
      { prompt: 'О чём Ленин спросил первым делом? Разверните «Правду» на скамье перрона.', need: { item: 'pravda', state: 1 },
        reveal: yes('Ленину не понравилось, что «Правда» при Каменеве поддерживала Временное правительство. Каменев шутил: «Надо знать Ильича, он так ненавидит всякие торжества».',
          at('raskolnikov1925', 'с. 52, 54')) },
      { prompt: 'В царской комнате Ленина ждёт Чхеидзе. Заведите часы на камине и послушайте приветствие.', need: { item: 'clock', state: 1 },
        reveal: yes('Чхеидзе призвал защищать революцию «изнутри и извне». Ленин разглядывал потолок, поправлял букет, а ответил, отвернувшись: «Дорогие товарищи, солдаты, матросы и рабочие!»',
          at('trotsky1931', 'с. 329—330', 'S')) },
      { prompt: 'Чем Ленин закончил речь с броневика? Запишите лозунг в книжку.', need: { item: 'notebook', state: 1 },
        reveal: once('Три очевидца — три редакции: «социалистическая революция» (Раскольников), «социалистическая мировая революция» (Крупская), «мировая социалистическая революция» (хроника).',
          'Раскольников, 1925, с. 55; Крупская, 1989, с. 228; хроника Сочинений Ленина, т. 20, с. 718 (составлена редакцией, отметка S). Точной записи речи нет.',
          at('raskolnikov1925', 'с. 55'), at('krupskaya1989', 'с. 228'), at('lenin1932chron', 'с. 718', 'S')) },
    ],
    finale: yes('Наутро, 4 апреля, в Таврическом дворце Ленин выступил с тезисами: «Приехав только 3 апреля ночью в Петроград, я мог, конечно, лишь от своего имени…»',
      at('lenin1932', 'с. 87'), at('krupskaya1989', 'с. 228')),
  },
  eggs: [
    { id: 'hat', item: 'notebook', title: 'Шляпа или фуражка?',
      reveal: once('По Суханову, Ленин вбежал «в круглой шляпе… и — роскошным букетом в руках». А Крупская пишет, что на рапорт капитана он «взял под козырек».',
        'Суханов — в передаче Троцкого (т. 1, с. 329, S); Крупская (1989, с. 228). Что было у Ленина на голове, сцена не решает: фигура без головного убора.',
        at('trotsky1931', 'с. 329', 'S'), at('krupskaya1989', 'с. 228')) },
    { id: 'lights', item: 'banner', title: 'Чей прожектор?',
      reveal: once('Троцкий: у остальных броневиков огни потушили, светил один прожектор машины Ленина. Раскольников видел «лучи их прожекторов», Крупская — рефлекторы Петропавловской крепости.',
        'Троцкий, т. 1, с. 331 (S); Раскольников, 1925, с. 55; Крупская, 1989, с. 228. Свидетельства расходятся; в сцене горит один прожектор.',
        at('trotsky1931', 'с. 331', 'S'), at('raskolnikov1925', 'с. 55'), at('krupskaya1989', 'с. 228')) },
    { id: 'pascha', item: 'platten', title: 'Творожная пасха',
      reveal: yes('В Финляндии сын Зиновьева Роберт перебрался на руки пожилого солдата, лопотал по-французски и ел творожную пасху, которой его кормил солдат.',
        at('krupskaya1989', 'с. 228'), at('raskolnikov1925', 'с. 54')) },
  ],
  horizon: {
    then: yes('Финляндский вокзал — на Выборгской стороне, у Александровского моста. От него ходят трамваи № 1, 8, 9, 10 и 19; по первому до Нарвских ворот — 15 копеек.',
      at('baedeker1914', 'с. 88, 91')),
    today: {
      ...yes('Сегодня школа изучает эти дни в рамке Историко-культурного стандарта — как часть Великой российской революции 1917—1922 годов.',
        at('bogdanova', 'заглавие', 'S')),
      asof: '2017',
    },
    vector: {
      forecast: yes('Министры Временного правительства в марте считали: «Самый факт обращения к Германии в такой мере подорвет авторитет Ленина, что его не придется бояться».',
        at('trotsky1931', 'с. 329 (по воспоминаниям В. Д. Набокова)', 'S')),
      outcome: yes('Через полгода, 26 октября (8 ноября) 1917 года, II съезд Советов поставил правительство — Совет народных комиссаров. Председатель — Ульянов (Ленин).',
        at('decrees1957', 'с. 20', 'S')),
    },
  },
  sametime: [
    { id: 'buchanan', date: '1917-04-16', place: 'Петроград, посольство Великобритании',
      line: yes('В этот день посол Бьюкенен пишет в Лондон: он не разделяет оптимизма князя Львова, а социалистическую пропаганду подкрепляют «свежие анархисты из-за границы».',
        at('buchanan1923', 'p. 114—115')) },
    { id: 'moscow', date: '1917-04-16', place: 'Москва',
      line: yes('В тот же день в Москве идёт общегородская конференция большевиков.', at('lenin1932chron', 'с. 722', 'S')) },
    { id: 'kronstadt', date: '1917-04-16', place: 'Кронштадт — Петроград',
      line: yes('Узнав о приезде, Семён Рошаль ведёт кронштадтцев в Питер по талому льду. Из-за оттепели они опаздывают и приветствуют Ленина у дома Кшесинской.',
        at('raskolnikov1925', 'с. 56')) },
    { id: 'plekhanov', date: '1917-04-13', place: 'Петроград',
      line: yes('31 марта (13 апреля) из эмиграции в Петроград вернулся Г. В. Плеханов.', at('lenin1932chron', 'с. 722', 'S')) },
    { id: 'conference', date: '1917-04-11', place: 'Петроград и Гельсингфорс',
      line: yes('29 марта (11 апреля) в Петрограде открылось Всероссийское совещание Советов, в Гельсингфорсе — Финляндский сейм.', at('lenin1932chron', 'с. 722', 'S')) },
    { id: 'germany', date: '1917-04', place: 'Германия',
      line: yes('За окнами вагона, проезжавшего Германию, Крупская видела на станциях и полях одних женщин, подростков и детей: взрослых мужчин не было.',
        at('krupskaya1989', 'с. 227')) },
    { id: 'stockholm', date: '1917-04-14', place: 'Стокгольм',
      line: yes('Утром 1 (14) апреля эмигрантов встретили в Стокгольме шведские депутаты; в зале вывесили красное знамя. Вечером — поезд в Россию.',
        at('krupskaya1989', 'с. 227'), at('lenin1932chron', 'с. 718', 'S')) },
  ],
  sound: [
    { id: 'crowd', space: 'square', gain: 0.32, note: once('Гул толпы на площади.', 'Толпа рабочих и солдат «внимательно слушала» речи Ленина (Раскольников, 1925, с. 55—56); военный оркестр умолкал, давая ему говорить (Троцкий, т. 1, с. 331). Звук синтезирован; музыки движок не играет.',
      at('raskolnikov1925', 'с. 55—56'), at('trotsky1931', 'с. 331', 'S')) },
    { id: 'wind', space: 'square', gain: 0.2, note: ours('Сырой весенний ветер.', 'Оттепель — Раскольников (1925, с. 56); ветра в ту ночь никто не описал; звук синтезирован.', at('raskolnikov1925', 'с. 56')) },
    { id: 'steps', space: 'platform', gain: 0.24, note: ours('Шаги по перрону.', 'Матросы караула выстроились вдоль поезда (Раскольников, 1925, с. 54); звук синтезирован.', at('raskolnikov1925', 'с. 54')) },
    { id: 'clock', space: 'tsar-room', gain: 0.16, note: ours('Тиканье часов в царской комнате.', 'Часы на камине — наши; звук синтезирован.') },
  ],
  people: [
    /* the square */
    { id: 'lenin', space: 'square', dress: 'suit-1917', pose: 'talk', at: [0, -0.5], turn: facing([0, -0.5], [6, 24]), depth: -2.05, palette: [0x2a2a2c, 0x2a2826, 0xe4e0d6], height: 1.66,
      wears: { coat: 'overcoat', color: 0x33322f, fur: 0x2a2826, hat: 'bowler', hatColor: 0x1c1a1a },
      note: yes('В. И. Ленин. «Солдаты потребовали, чтоб Ленин поместился на одном из броневиков»; с броневика он говорит толпе. Шляпа круглая, а не кепка: так его описал Суханов (кн. 3, с. 14); пальто — наше, по холоду.',
        at('trotsky1931', 'с. 331', 'S'), at('raskolnikov1925', 'с. 55'), at('krupskaya1989', 'с. 228')) },
    { id: 'gunner', space: 'square', dress: 'greatcoat-1917', pose: 'stand', at: [1.6, -3.4], turn: 160, palette: [0x55554a, 0x3e3c34, 0x2a2420], height: 1.74,
      note: ours('Солдат броневого дивизиона у машины.', 'Броневики выслал «дружественный броневой дивизион» (Троцкий, т. 1, с. 329); кто стоял у машины, не записано. Шинель и фуражка — облик 1917 года.', at('trotsky1931', 'с. 329', 'S')) },
    { id: 'soldier1', space: 'square', dress: 'greatcoat-1917', pose: 'stand', at: [1.6, 9.2], turn: facing([1.6, 9.2], CAR), palette: [0x6d6a5c, 0x4a4a40, 0x3a2a22], height: 1.78,
      note: ours('Солдат петроградского гарнизона слушает речь.', CROWD_NOTE, at('raskolnikov1925', 'с. 55')) },
    { id: 'soldier2', space: 'square', dress: 'greatcoat-1917', pose: 'talk', at: [-7.2, 12.8], turn: facing([-7.2, 12.8], [-5, 15]), palette: [0x77735f, 0x504c40, 0x302820], height: 1.7,
      note: ours('Солдат, переговаривается с соседом в толпе.', CROWD_NOTE, at('raskolnikov1925', 'с. 55')) },
    { id: 'soldier3', space: 'square', dress: 'greatcoat-1917', pose: 'stand', at: [-5, 15], turn: facing([-5, 15], [-7.2, 12.8]), palette: [0x605e52, 0x46443a, 0x2c241c], height: 1.82,
      note: ours('Солдат с фронтовой выправкой.', CROWD_NOTE, at('raskolnikov1925', 'с. 55')) },
    { id: 'worker1', space: 'square', dress: 'worker-1917', pose: 'stand', at: [9.8, 9.2], turn: facing([9.8, 9.2], CAR), palette: [0x2e2b28, 0x3e3a36, 0xa82a22], height: 1.72,
      note: ours('Рабочий с Выборгской стороны.', 'На вокзале «преобладает рабочая публика» (Раскольников, 1925, с. 55). Картуз, пиджак и сапоги — облик рабочего 1917 года; завод не назван.', at('raskolnikov1925', 'с. 55')) },
    { id: 'worker2', space: 'square', dress: 'worker-1917', pose: 'walk', at: [-28, 22], path: [[-28, 22], [-14, 27], [8, 34]], palette: [0x3a3128, 0x5a5048, 0x8a2a22], height: 1.68,
      note: ours('Опоздавший рабочий пробирается к броневику.', 'Допущение; толпа — по Раскольникову (1925, с. 55).', at('raskolnikov1925', 'с. 55')) },
    { id: 'worker3', space: 'square', dress: 'worker-1917', pose: 'stand', at: [-12, 5.2], turn: 0, palette: [0x24221f, 0x45403a, 0x8c2a20], height: 1.76,
      note: yes('Рабочий в цепи, которая охраняет путь броневика.', at('krupskaya1989', 'с. 228')) },
    { id: 'woman1', space: 'square', dress: 'dress-1917', pose: 'stand', at: [-14.3, 1.1], turn: 180, palette: [0x2c2a30, 0xd8d0c0, 0x7a2a2a], height: 1.6,
      note: yes('Работница в цепи вдоль пути броневика.', at('krupskaya1989', 'с. 228')) },
    { id: 'woman2', space: 'square', dress: 'dress-1917', pose: 'talk', at: [15.6, 21.6], turn: facing([15.6, 21.6], [17, 23.6]), palette: [0x4a3a3a, 0xcfc4b0, 0x2e4a6a], height: 1.62,
      note: ours('Работницы обсуждают речь.', 'На станции в Белоострове Ленина встречали и работницы (Крупская, 1989, с. 228); на площади — допущение.', at('krupskaya1989', 'с. 228')) },
    { id: 'woman3', space: 'square', dress: 'dress-1917', pose: 'stand', at: [17, 23.6], turn: facing([17, 23.6], [15.6, 21.6]), palette: [0x3a3c48, 0xe0d8c8, 0x8a5a2a], height: 1.58,
      note: ours('Работница в платке.', 'Допущение по облику толпы 1917 года.') },
    { id: 'sailor1', space: 'square', dress: 'sailor-1917', pose: 'stand', at: SAILOR, turn: SAILOR_TURN, palette: [0x1c1f26, 0x1c1f26, 0xe8e4da], height: 1.8,
      note: ours('Матрос у броневика.', 'Луч прожектора выхватывал «рабочих, солдат, матросов» (Троцкий, т. 1, с. 331); места фигур наши.', at('trotsky1931', 'с. 331', 'S')),
      does: [{ act: 'hold', holds: 'banner', goal: 'Стоит со знаменем в первом ряду и слушает Ленина с броневика.',
        note: once('Держит древко красного знамени.', 'Крупская: «Красные знамена, почетный караул из кронштадтских моряков» (с. 228). Кто держал знамя, она не пишет: матрос-знаменосец — наш.', at('krupskaya1989', 'с. 228')) }] },
    { id: 'student', space: 'square', dress: 'suit-1917', pose: 'read', at: [12.4, 26.8], turn: facing([12.4, 26.8], [0, 0]), palette: [0x3a3c40, 0x2c2e32, 0xe8e4da], height: 1.75,
      note: ours('Человек в пальто разбирает при свете фонаря листовку.', 'Допущение: среди рабочих и солдат были и люди в штатском (Суханов, Раскольников ехали с вокзала трамваем — Раскольников, 1925, с. 55).', at('raskolnikov1925', 'с. 55')) },
    { id: 'cabman', space: 'square', dress: 'peasant-19c', pose: 'stand', at: [-28.6, 33.8], turn: 20, palette: [0x2a2622, 0x3a3430, 0x6a4a2a], height: 1.7,
      note: ours('Извозчик у дрожек.', 'Извозчики у вокзала — по Бедекеру (1914, с. 90); армяк и картуз — облик, не сверенный по описанию 1917 года.', at('baedeker1914', 'с. 90')) },
    /* the platform: the guard of honour of the 2nd Baltic naval depot, lined on both sides, a wide way left in the middle */
    ...[-80, -84, -88, -92].flatMap((z, i) => [
      { id: `guard-w${i + 1}`, space: 'platform', dress: 'sailor-1917' as const, pose: 'stand' as const, at: [8.2, z] as [number, number], turn: -90,
        palette: [0x1c1f26, 0x1c1f26, 0xe8e4da] as [number, number, number], height: 1.72 + 0.03 * ((i * 7) % 4),
        note: yes('Матрос почётного караула 2-го Балтийского флотского экипажа.', at('raskolnikov1925', 'с. 54'), at('krupskaya1989', 'с. 228')) },
      { id: `guard-e${i + 1}`, space: 'platform', dress: 'sailor-1917' as const, pose: 'stand' as const, at: [11.8, z - 1] as [number, number], turn: 90,
        palette: [0x1c1f26, 0x1c1f26, 0xe8e4da] as [number, number, number], height: 1.7 + 0.04 * ((i * 5) % 3),
        note: yes('Матрос почётного караула вдоль вагонов.', at('raskolnikov1925', 'с. 54')) },
    ]),
    { id: 'maksimov', space: 'platform', dress: 'greatcoat-1917', pose: 'talk', at: [10, LENIN_CAR + 1], turn: facing([10, LENIN_CAR + 1], [TE, LENIN_CAR]), palette: [0x1d2028, 0x2a2c33, 0x1a1a1a], height: 1.78,
      note: yes('Командир экипажа Максимов, «молодой офицер из прапорщиков флота», выступает вперёд с приветствием — и желает Ленину войти во Временное правительство.',
        at('raskolnikov1925', 'с. 54'), at('trotsky1931', 'с. 330', 'S')) },
    { id: 'railwayman', space: 'platform', dress: 'worker-1917', pose: 'stand', at: [13.4, HEAD - 3.2], turn: facing([13.4, HEAD - 3.2], [16.4, ENGINE_Z]), palette: [0x1d1d20, 0x26262a, 0x1d1d20], height: 1.7,
      note: ours('Железнодорожник у паровоза.', 'Форма кондуктора по Бедекеру (1914, с. xxi): «black blouse with belt, wide trousers tucked into the boots, and a round fur cap»; меховой шапки фигура не передаёт.', at('baedeker1914', 'с. xxi')) },
    { id: 'kamenev', space: 'platform', dress: 'suit-1917', pose: 'walk', at: [8.9, -104], path: [[8.9, -104], [9.0, -74], [8.9, -58]], palette: [0x2c2a28, 0x252321, 0xe4e0d6], height: 1.74,
      note: yes('Л. Б. Каменев: он ехал навстречу в Белоостров и вернулся с Лениным в одном вагоне.', at('raskolnikov1925', 'с. 52—54')) },
    { id: 'chugurin', space: 'platform', dress: 'worker-1917', pose: 'stand', at: [10.6, -101.5], turn: facing([10.6, -101.5], [TE, LENIN_CAR]), palette: [0x2a2826, 0x3c3832, 0xb0201a], height: 1.73,
      note: yes(DELEGATE + 'Чугурин, «ученик школы Лонжюмо», встречает Ленина на перроне — «с красной широкой перевязью через плечо… лицо его было мокро от слез».',
        at('krupskaya1989', 'с. 228')) },
    { id: 'worker-platform', space: 'platform', dress: 'worker-1917', pose: 'stand', at: [11.7, -66.5], turn: 140, palette: [0x2e2b28, 0x4a443c, 0xa82a22], height: 1.69,
      note: ours('Рабочий на перроне ждёт выхода приезжих.', 'Петроградский комитет мобилизовал рабочих и солдат «для торжественной встречи» (Троцкий, т. 1, с. 329); места на перроне наши.', at('trotsky1931', 'с. 329', 'S')) },
    /* the tsar's room: the Soviet's delegation */
    { id: 'chkheidze', space: 'tsar-room', dress: 'suit-1917', pose: 'stand', at: [24.6, -38.0], turn: facing([24.6, -38.0], [23, -34.6]), palette: [0x26262a, 0x2a2826, 0xe4e0d6], height: 1.68,
      note: yes('Н. С. Чхеидзе, председатель Петроградского совета, «не покидая своего прежнего угрюмого вида», произносит приветствие с «тоном нравоучения».',
        at('trotsky1931', 'с. 329—330', 'S'), at('krupskaya1989', 'с. 228')) },
    { id: 'skobelev', space: 'tsar-room', dress: 'suit-1917', pose: 'stand', at: [26.1, -38.3], turn: facing([26.1, -38.3], [23, -34.6]), palette: [0x343638, 0x2c2e30, 0xe6e2d8], height: 1.76,
      note: yes('М. И. Скобелев — вместе с Чхеидзе официальный представитель Петроградского совета на вокзале.', at('krupskaya1989', 'с. 228')) },
    { id: 'sukhanov', space: 'tsar-room', dress: 'suit-1917', pose: 'stand', at: [21.6, -37.6], turn: facing([21.6, -37.6], [23, -34.6]), palette: [0x3a3632, 0x2e2a26, 0xdcd8cc], height: 1.7,
      note: yes('Н. Н. Суханов, член Исполкома: «Я растерялся от неожиданности…» Его запись этой встречи — главная, по ней пишет Троцкий.',
        at('trotsky1931', 'с. 329—330', 'S'), at('raskolnikov1925', 'с. 55')) },
    { id: 'delegate', space: 'tsar-room', dress: 'greatcoat-1917', pose: 'stand', at: [28.2, -36.4], turn: facing([28.2, -36.4], [23, -34.6]), palette: [0x5f5e52, 0x4a4638, 0x30291f], height: 1.74,
      note: ours('Солдат — делегат Исполнительного комитета.', 'Суханов пишет о «делегации Исполнительного комитета» (Троцкий, т. 1, с. 330); кто в неё входил, кроме Чхеидзе, Скобелева и его самого, не сказано.', at('trotsky1931', 'с. 330', 'S')) },
  ],
  view: 'street',
  clutter,
  smoke: [[TE, TRACK + 3.6, ENGINE_Z + 4.6]],
  searchlights: [
    { from: [-39, 4.2, 27], to: [12, 4.6, -11.5], radius: [0.28, 3.4], color: 0xfff0d2, level: 1, lights: true,
      note: once('Прожектор освещает Ленина.', '«Освещаемый прожектором, Ленин вышел на парадное крыльцо»; ещё раньше «с боковой улицы двигалось на площадь... неведомое чудовище — прожектор, внезапно бросавший в бездонную пустую тьму огромные полосы живого города» (Суханов, кн. 3, с. 8, 17). Место, ширина и цвет луча — наши.', at('sukhanov1922', 'кн. 3, с. 8, 17')) },
    { from: [0, 2.35, 1.0], to: [-14, 9, 62], radius: [0.16, 3.6], color: 0xf4ecd8, level: 0.8, sweep: { degrees: 26, period: 46 },
      note: once('Прожектор на броневике шарит по площади.', '«Тьма прорезывалась ярким светом прожектора машины, на которой ехал Ленин» (Троцкий, т. 1, с. 331); «лучи их прожекторов... бросают длинные снопы света вдоль улиц Выборгской стороны» (Раскольников, с. 55). Ход луча — наш.', at('trotsky1931', 'с. 331', 'S'), at('raskolnikov1925', 'с. 55')) },
  ],
  sources: [
    { id: 'sukhanov1922', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. Н. Суханов',
      title: 'Записки о революции. Кн. 3. Берлин; Пб.; М.: Изд-во З. И. Гржебина, 1922', year: 1922,
      url: 'https://archive.org/details/zapiskiorevoliut03sukhuoft',
      note: 'Очевидец, член Исполкома Совета: ждал Ленина в «царских» комнатах вместе с Чхеидзе и Скобелевым. С. 7—21; с. 8, 13—15, 17 и 21 сверены по снимкам листов, 24.12.2026.' },
    { id: 'raskolnikov1925', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Ф. Ф. Раскольников',
      title: 'Кронштадт и Питер в 1917 году. М.; Л.: Государственное издательство, 1925 (Истпарт)', year: 1925,
      url: 'https://archive.org/details/kronshtadtipiterv1917godu35',
      note: 'Мичман, большевик, очевидец: ездил навстречу Ленину в Белоостров и вернулся с ним в одном поезде. Глава «Апрельские дни. 1. Приезд в Россию тов. Ленина», с. 52—56; с. 55 сверена по снимку листа (л. 60), титул — по снимку л. 4; прочитано 23.12.2026.' },
    { id: 'krupskaya1989', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. К. Крупская',
      title: 'Воспоминания о Ленине // Воспоминания о Владимире Ильиче Ленине. В 10 т. Т. 2. М.: Политиздат, 1989', year: 1989,
      url: 'https://archive.org/details/B-001-032-141-ALL',
      note: 'Очевидица: ехала с Лениным в том же поезде. Главы «В Питере» и предыдущая, с. 227—228; с. 228 сверена по снимку листа (n247), 23.12.2026.' },
    { id: 'trotsky1931', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Л. Д. Троцкий',
      title: 'История русской революции. Т. 1: Февральская революция. Берлин: Гранит, 1931', year: 1931,
      url: 'https://archive.org/details/istorijarusskojrevoljutsiit1fevralsk17',
      note: 'Троцкого в Петрограде 3 апреля не было: встреча описана по запискам Суханова и рассказу Раскольникова, которые он цитирует (отметка S). С. 328—332; с. 329 и 331 сверены по снимкам листов 334 и 336; прочитано 23.12.2026.' },
    { id: 'lenin1932', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'В. И. Ленин; Институт Ленина при ЦК ВКП(б)',
      title: 'Сочинения. Изд. 2-е, испр. и доп. Т. 20: 1917. М.: Партиздат, 1932', year: 1932,
      url: 'https://archive.org/details/leninvisochinenijav30tomahizd2e11',
      note: 'Тексты Ленина и документы: «Как мы доехали» («Правда» № 24, 5 (18) апреля 1917), с. 73—74; «О задачах пролетариата в данной революции», с. 87; факсимиле первой полосы «Правды» № 26 от 7 (20) апреля 1917, с. 85 (сверено по снимку л. 96); условия Платтена, с. 605. Прочитано 23.12.2026.' },
    { id: 'lenin1932chron', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Институт Ленина при ЦК ВКП(б) (хроника и летопись событий тома)',
      title: '«Основные вехи жизни и деятельности В. И. Ленина» и «Летопись событий» // Ленин В. И. Сочинения. 2-е изд. Т. 20. М.: Партиздат, 1932. С. 718, 722', year: 1932,
      url: 'https://archive.org/details/leninvisochinenijav30tomahizd2e11',
      note: 'Справочный аппарат редакции (отметка S). С. 718 — по записи исследовательской базы (data/research/v90/raw/D.json) и распознанному тексту; с. 722 сверена по снимку листа 733, 23.12.2026.' },
    { id: 'baedeker1914', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'K. Baedeker',
      title: 'Russia, with Teheran, Port Arthur, and Peking. Handbook for Travellers. Leipzig: Karl Baedeker, 1914', year: 1914,
      url: 'https://archive.org/details/russiawithtehera00baed',
      note: 'Путеводитель эпохи: железные дороги (с. xxi, лист 25 копии), Петербург — вокзалы (с. 88), извозчики (с. 90), трамваи (с. 91), Петропавловский собор (с. 173), время Гельсингфорса (с. 197), дорога на Выборг (с. 204). Прочитано 23.12.2026; цитаты — в переводе редакции.' },
    { id: 'buchanan1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Sir George Buchanan',
      title: 'My Mission to Russia and Other Diplomatic Memories. Vol. 2. London; New York: Cassell, 1923', year: 1923,
      url: 'https://archive.org/details/mymissiontorussi02buch',
      note: 'Посол Великобритании в Петрограде. Письмо, помеченное «April 16», p. 114—115 (p. 115 сверена по снимку n138; в этой копии снимок сдвинут на один лист); о Ленине — p. 116. Даты у посла — по новому стилю. Прочитано 23.12.2026; пересказ — перевод редакции.' },
    { id: 'decrees1957', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Институт марксизма-ленинизма при ЦК КПСС; Институт истории АН СССР',
      title: 'Декреты Советской власти. Т. 1: 25 октября 1917 г. — 16 марта 1918 г. М.: Госполитиздат, 1957', year: 1957,
      url: 'https://archive.org/details/dekretysovetskojvlastit125oktjabrja1930',
      note: 'С. 20 — постановление об образовании Совета народных комиссаров, председатель — Владимир Ульянов (Ленин); по записи исследовательской базы (data/research/v90/raw/E.json), сверенной по снимку листа. Поздний научный сборник (отметка S).' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; заглавие и аннотация прочитаны (OpenAlex) 16.12.2026 для сцены «Смольный»; здесь — только заглавие.' },
  ],
  weather: { cover: 0.75, haze: 0.15, snow: true,
    note: once('В тот день «начавшаяся оттепель»: кронштадтцы шли «по талому льду».', 'Ф. Ф. Раскольников, с. 56; что ночью небо затянуто, — наше допущение.', at('raskolnikov1925', 'с. 56')) },
  gaps: [
    'Лица названных людей не изображены: облик Ленина, Каменева, Чхеидзе, Скобелева и Суханова придёт из полосы «Портреты». Букета в руках Ленина и его головного убора нет: у Суханова «круглая шляпа», у Крупской Ленин «взял под козырек».',
    'Плана старого Финляндского вокзала (до перестройки) и снимков его площади 1917 года мы не читали: здание, перроны, «царская комната» и дома вокруг стоят по схеме.',
    'Порядок встречи у очевидцев расходится: у Раскольникова сначала матросы на перроне, потом «парадные покои» и броневик; у Крупской сначала «царские покои», потом перрон с караулом. Караул — у Раскольникова 2-го Балтийского флотского экипажа, у Крупской — «из кронштадтских моряков». Сцена показывает все три места сразу.',
    'Прожекторы: у Троцкого светил один прожектор машины Ленина, у Раскольникова — «лучи их прожекторов», у Крупской — рефлекторы Петропавловской крепости. Лучей движок не рисует: светится только стекло прожектора.',
    'Факелов в прочитанных источниках нет — поэтому в сцене их нет. Военный оркестр (Троцкий, т. 1, с. 331) не показан: у фигур нет инструментов, а движок не играет музыки.',
    'Записки Суханова, кн. 3 (Финляндский вокзал), на archive.org не найдены: его слова даны по выдержке у Троцкого (отметка S). Сам текст «Апрельских тезисов» и речи с броневика здесь не воспроизводится.',
    'Шествие к дворцу Кшесинской и речь с его балкона не показаны: это другое место той же ночи (Раскольников, с. 55—56; Крупская, с. 228).',
    'Красное знамя держит матрос в первом ряду (R-16): древко упёрто крестовиной в мостовую, руки на древке. Кто держал знамёна на площади, очевидцы не пишут — знаменосец наш.',
  ],
};
