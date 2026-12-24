/* Псков, станция, поздний вечер 2 (15) марта 1917 года: салон в вагоне-столовой императорского поезда, где Николай II отдаёт
   депутатам Государственной думы А. И. Гучкову и В. В. Шульгину акт об отречении от престола — за себя и за сына, в пользу брата
   Михаила. Рамка — Историко-культурный стандарт: «Великая российская революция 1917—1922 гг.»; факты, без оценок; даты в двух стилях.

   Источники, прочитанные 23 декабря 2026 года по снимкам страниц archive.org (отметка V — слова прочитаны на странице):
   В. В. Шульгин, «Дни» (Л.: Прибой, 1925), с. 175—183 — приезд, салон, столик у стены, кто где сидел, слова царя, «четвертушки»,
   приписка карандашом, «15 часов», указ о Львове, толпа на путях; примечания С. Пионтковского к той же книге (с. 222—223, отметка S);
   сборник «Отречение Николая II. Воспоминания очевидцев, документы» под ред. П. Е. Щёголева (2-е изд. Л.: Красная газета, 1927):
   дневник Николая II за 1—3 марта (с. 31—32), записки полковника А. А. Мордвинова (с. 84, 109—116 — состав поезда, «вагон-столовая с
   отделением салона», задержанные телеграммы, том «Основных законов»), рассказ Шульгина 1917 года (с. 167—170 — «ярко освещенный»,
   акт на машинке, подпись карандашом, скрепа Фредерикса пером), протокол отречения (с. 217—219), текст акта (с. 221), телеграммы
   (с. 237); путеводитель К. Бедекера по России (1914) — Псков, железные дороги, петербургское время; Дж. Бьюкенен, «My Mission to
   Russia», т. 2 (1923), с. 68—69. Исход 1918 года — по записи исследовательской базы (data/research/v90/raw/F.json: П. М. Быков, 1926).

   Чего нет ни в одном прочитанном источнике — мер вагона, обивки мебели, ламп, вида станции, расстановки путей — то поставлено как
   реконструкция и так названо (fabric.reconstructed, gaps). Лица названных людей не рисуются. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the dining car with its salon, 1:1 (a reconstruction: no measure of the car survives in the sources read) ————
   x along the car (east), z across it (south), y up; −z is north (an assumption: the bearing of the tracks is not read). The car's
   floor is the scene's zero; the ground and the rails lie lower. West of the salon stands the Emperor's own car, east of the
   dining room the kitchen (Mordvinov, p. 84). */
const G = -1.15;                                  // the ground between the tracks, below the car's floor
const CX0 = -10, CX1 = 10;                        // the car's body
const HW = 1.575;                                 // half its outer width
const IW = 1.455;                                 // half the room's width, at the silk
const EAVES = 2.45, CLER = 2.85, CW = 0.8;        // the ceiling at the sides; the raised middle (clerestory) and its half-width
const SX0 = -8.9, PART = 0.6, SX1 = 8.9;          // the salon's west wall, the partition, the dining room's east wall
const SILL = 0.82, WIN = 1.0, WW = 0.95;          // the car's windows
const GREEN = 0x6d8c66, BLUE = 0x1f2d4f, OAKT = 0x5a3a24;
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });

/** a side wall of the car at z = ±: the outer skin in dark blue, the green silk within, the windows' glass and their curtains */
function side(sz: -1 | 1, windows: number[]): FabricPart[] {
  const out: FabricPart[] = [];
  const zo = sz * (HW - 0.03), zi = sz * (IW + 0.02);
  const cuts = [...windows].sort((a, b) => a - b);
  let cursor = CX0;
  const piece = (a: number, b: number, y0: number, y1: number) => {
    if (b - a < 0.01) return;
    out.push(box((a + b) / 2, y0, zo, b - a, y1 - y0, 0.06, 'board', BLUE));
    /* within the salon and the dining room: the silk above the dado; the vestibules are panelled */
    const inRoom = (a + b) / 2 > SX0 && (a + b) / 2 < SX1;
    if (inRoom) {
      if (y0 < 0.8) out.push(box((a + b) / 2, y0, zi, b - a, Math.min(y1, 0.8) - y0, 0.04, 'oak', OAKT));
      if (y1 > 0.8) out.push(box((a + b) / 2, Math.max(y0, 0.8), zi, b - a, y1 - Math.max(y0, 0.8), 0.03, 'wallpaper', GREEN));
    } else out.push(box((a + b) / 2, y0, zi, b - a, y1 - y0, 0.04, 'oak', OAKT));
  };
  for (const c of cuts) {
    const a = c - WW / 2, b = c + WW / 2;
    piece(cursor, a, 0, EAVES);
    piece(a, b, 0, SILL);
    piece(a, b, SILL + WIN, EAVES);
    out.push(box(c, SILL, sz * (HW - 0.06), WW, WIN, 0.02, 'glass', undefined, 0.3));
    /* the window's frame of polished wood, and the curtains drawn back to either side */
    out.push(box(c, SILL - 0.05, sz * (IW + 0.005), WW + 0.12, 0.05, 0.08, 'oak', OAKT));
    out.push(box(c, SILL + WIN, sz * (IW + 0.005), WW + 0.12, 0.06, 0.08, 'oak', OAKT));
    for (const m of [-1, 1]) out.push(box(c + m * (WW / 2 + 0.08), 0.62, sz * (IW - 0.02), 0.2, 1.4, 0.05, 'cloth', 0x3c4c38));
    cursor = b;
  }
  piece(cursor, CX1, 0, EAVES);
  return out;
}

/** a cross wall at x with a door in its middle */
const cross = (x: number, door = 0.8, h = 2.05): FabricPart[] => [
  box(x, 0, -(IW + door / 2) / 2, 0.08, EAVES, IW - door / 2, 'oak', OAKT),
  box(x, 0, (IW + door / 2) / 2, 0.08, EAVES, IW - door / 2, 'oak', OAKT),
  box(x, h, 0, 0.08, CLER - h, door, 'oak', OAKT),
];

/* the tables of the salon: the small square one pushed to the green silk wall (Shulgin, p. 175—176), the other where the decree
   was written (p. 182), and the one in the corner where Naryshkin writes (1927, p. 168; Mordvinov, p. 114) */
const T1 = { x: -4.0, z: -(IW - 0.36), w: 0.8, d: 0.7, h: 0.74 };
const T2 = { x: -1.3, z: -(IW - 0.36), w: 0.8, d: 0.7, h: 0.74 };
const T3 = { x: -7.9, z: IW - 0.33, w: 0.7, d: 0.62, h: 0.74 };
const TOP = 0.745;
const table = (t: { x: number; z: number; w: number; d: number; h: number }, cloth = true): FabricPart[] => [
  box(t.x, t.h - 0.04, t.z, t.w, 0.04, t.d, 'oak', OAKT),
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => box(t.x + sx! * (t.w / 2 - 0.06), 0, t.z + sz! * (t.d / 2 - 0.06), 0.05, t.h - 0.04, 0.05, 'oak', OAKT)),
  ...(cloth ? [box(t.x, t.h, t.z, t.w + 0.04, 0.004, t.d + 0.04, 'cloth', 0x2f4a33)] : []),
];
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
/** an upholstered armchair under a sitter at `p`, its back away from where the sitter faces */
const chair = (p: [number, number], turn: number, tint = 0x355a3a): FabricPart[] => {
  const a = (turn * Math.PI) / 180, bx = Math.sin(a) * 0.27, bz = Math.cos(a) * 0.27;
  return [
    box(p[0] + bx * 0.25, 0, p[1] + bz * 0.25, 0.52, 0.42, 0.5, 'cloth', tint, undefined, turn),
    box(p[0] + bx, 0.44, p[1] + bz, 0.52, 0.36, 0.08, 'cloth', tint, undefined, turn),
  ];
};

/* who sits where (Shulgin, p. 175—177): the Emperor by the wall on one side of the small table, Guchkov across it, Shulgin beside
   Guchkov «наискось от государя», Fredericks «против царя», Ruzsky between Fredericks and Shulgin, Danilov in a corner */
const NICK: [number, number] = [-4.72, -0.82];
const GUCH: [number, number] = [-3.3, -0.92];
const SHUL: [number, number] = [-3.15, -0.18];
const FRED: [number, number] = [-4.45, 0.42];
const RUZ: [number, number] = [-3.72, 0.62];
const DAN: [number, number] = [0.02, 0.98];
const NAR: [number, number] = [-7.9, 0.5];
const LOOK = [T1.x, T1.z] as [number, number];

/* the other cars of the two trains and the station: x of each car's middle */
const IMPERIAL = [-31.4, -10.7 - 10, 10.7 + 10, 41.4];   // the Emperor's car and the suite's to the west; the kitchen, the chancellery east
const T_DEP = 9.6;                                   // the deputies' train on a track across one empty track (Mordvinov, p. 113: «почти рядом»)
const T_MID = 4.8;
const STATION_Z = 25;

function carBody(x: number, z: number, lit: number[]): FabricPart[] {
  const out: FabricPart[] = [
    box(x, -0.35, z, 20, 0.35, 2.6, 'iron', 0x202022),
    box(x, 0, z, 20, EAVES, 2 * HW, 'board', BLUE),
    { kind: 'gable', at: [x, EAVES, z], size: [2 * HW + 0.08, 0.3, 20.1], turn: 90, material: 'roof', tint: 0x3e3f42 },
    box(x, EAVES, z, 18.6, CLER - EAVES, 2 * CW, 'board', 0x2a2b2e),
    ...[-7, 7].map((dx) => box(x + dx, G + 0.15, z, 2.6, 0.85, 2.2, 'iron', 0x18181a)),
  ];
  for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) out.push(box(x + i * 1.95, SILL, z + s * (HW + 0.005), WW, WIN, 0.02, 'glass', undefined, lit.includes(i) ? 0.3 : 0.05));
  return out;
}
function rails(z: number): FabricPart[] {
  const out: FabricPart[] = [box(0, G - 0.06, z, 160, 0.08, 3.2, 'gravel')];
  for (const m of [-1, 1]) out.push(box(0, G + 0.02, z + m * 0.762, 160, 0.15, 0.07, 'iron', 0x4a4a4c));
  for (let x = -79.5; x <= 79.5; x += 1.1) out.push(box(x, G, z, 0.24, 0.05, 2.7, 'timber', 0x3a2e24));
  return out;
}

const fabric: FabricPart[] = [
  /* the ground of the station yard and its three tracks */
  box(0, G - 0.12, 8, 900, 0.06, 900, 'snow', 0x9aa3b0),
  ...rails(0), ...rails(T_MID), ...rails(T_DEP),
  /* the car: its frame under the floor, the bogies, the floor and its carpet, the ceilings, the roof */
  box(0, -0.38, 0, 20, 0.38, 2.6, 'iron', 0x1c1c1e),
  ...[-7, 7].map((dx) => box(dx, G + 0.15, 0, 2.6, 0.85, 2.2, 'iron', 0x18181a)),
  box(0, -0.04, 0, 20, 0.04, 2 * HW, 'board', 0x5a4632),
  box((SX0 + PART) / 2, 0, 0, PART - SX0 - 0.08, 0.012, 2 * IW, 'cloth', 0x5e2a28),
  box((PART + SX1) / 2, 0, 0, SX1 - PART - 0.08, 0.012, 2 * IW, 'cloth', 0x5a2c26),
  ...[-1, 1].map((s) => box(0, EAVES, s * (IW + CW) / 2, 20, 0.04, IW - CW, 'plaster', 0xe8e2d2)),
  ...[-1, 1].map((s) => box(0, EAVES, s * CW, 20, CLER - EAVES, 0.05, 'plaster', 0xddd6c4)),
  ...[-1, 1].flatMap((s) => [-7.5, -4.5, -1.5, 2.5, 5.5].map((x) => box(x, EAVES + 0.08, s * (CW + 0.02), 0.8, 0.22, 0.02, 'glass', undefined, 0.05))),
  box(0, CLER, 0, 20, 0.04, 2 * CW, 'plaster', 0xeae5d8),
  ...[-1, 1].map((s) => box(0, EAVES, s * (CW + 0.045), 19.8, CLER - EAVES + 0.04, 0.03, 'board', 0x2a2b2e)),
  ...[-1, 1].map((s) => box(0, EAVES + 0.04, s * (HW + CW) / 2, 20.1, 0.1, HW - CW + 0.06, 'roof', 0x3e3f42)),
  box(0, CLER + 0.04, 0, 19.8, 0.12, 2 * CW + 0.1, 'roof', 0x3e3f42),
  /* the side walls with their windows: in the salon none where the small table stands against the silk (Shulgin, p. 175—176) */
  ...side(-1, [-7.6, -5.7, -2.3, -0.45, 1.6, 3.5, 5.4, 7.3]),
  ...side(1, [-7.6, -5.7, -3.8, -1.9, 1.6, 3.5, 5.4, 7.3]),
  /* the end walls with the doors to the vestibules, the partition between the salon and the dining room */
  ...cross(SX0), ...cross(PART), ...cross(SX1),
  ...[CX0 + 0.03, CX1 - 0.03].map((x) => box(x, 0, 0, 0.06, EAVES, 2 * HW, 'board', BLUE)),
  /* the vestibule's step down to the ground on the south side, at the dining room's end */
  { kind: 'stair', at: [9.45, G, HW + 0.4], size: [0.9, 1.15, 0.8], count: 4, material: 'iron', tint: 0x2a2a2c },
  /* the salon: the three tables, the armchairs, a sofa along the south wall */
  ...table(T1), ...table(T2), ...table(T3),
  ...chair(GUCH, facing(GUCH, LOOK)), ...chair(SHUL, facing(SHUL, LOOK)), ...chair(FRED, facing(FRED, LOOK)),
  ...chair(RUZ, facing(RUZ, LOOK)), ...chair(DAN, facing(DAN, [-3, 0])), ...chair(NAR, facing(NAR, [T3.x, T3.z])),
  ...chair([-4.78, -0.9], facing([-4.78, -0.9], LOOK)),
  box(-6.4, 0, IW - 0.32, 1.9, 0.42, 0.62, 'cloth', 0x355a3a), box(-6.4, 0.42, IW - 0.06, 1.9, 0.5, 0.1, 'cloth', 0x355a3a),
  /* the dining room: two tables laid for tea, their chairs, the buffet cupboard by the east wall */
  ...[2.6, 5.6].flatMap((x) => [
    ...table({ x, z: -(IW - 0.4), w: 1.2, d: 0.8, h: 0.74 }, false),
    box(x, 0.744, -(IW - 0.4), 1.24, 0.004, 0.84, 'cloth', 0xece6d8),
    ...table({ x, z: IW - 0.4, w: 1.2, d: 0.8, h: 0.74 }, false),
    box(x, 0.744, IW - 0.4, 1.24, 0.004, 0.84, 'cloth', 0xece6d8),
    ...[-0.85, 0.85].flatMap((dx) => [...chair([x + dx, -(IW - 0.45)], dx < 0 ? -90 : 90, 0x5a3a24), ...chair([x + dx, IW - 0.45], dx < 0 ? -90 : 90, 0x5a3a24)]),
    /* glasses in their holders on the cloths */
    ...[-0.3, 0.3].flatMap((dz) => [-1, 1].map((s) => ({ kind: 'cylinder' as const, at: [x + dz, 0.748, s * (IW - 0.4)] as [number, number, number], size: [0.07, 0.1, 0.07] as [number, number, number], material: 'gilt' as const }))),
  ]),
  box(8.45, 0, 0.95, 0.7, 1.9, 0.9, 'oak', OAKT), box(8.45, 0.9, 0.95, 0.72, 0.03, 0.92, 'oak', 0x4a2e1c),

  /* the two trains: the cars of the Emperor's train before and after this one, on the same track; the deputies' train across the
     empty track — its engine with steam up and one lit car (Mordvinov, p. 113: «не более как из одного-двух вагонов») */
  ...IMPERIAL.flatMap((x, i) => carBody(x, 0, i === 1 ? [-3, -2, -1, 2, 3] : i === 2 ? [-2, 0, 1] : [0])),
  ...carBody(-3, T_DEP, [-4, -3, -2, -1, 0, 1, 2, 3, 4]),
  box(13.2, G + 1.0, T_DEP, 6.5, 1.7, 1.75, 'iron', 0x161618),
  box(11.0, G + 0.3, T_DEP, 10.5, 0.7, 2.4, 'iron', 0x1a1a1c),
  box(16.8, G + 1.0, T_DEP, 0.4, 1.9, 1.9, 'iron', 0x1a1a1c),
  { kind: 'cylinder', at: [10.3, G + 2.7, T_DEP], size: [0.5, 1.0, 0.5], material: 'iron', tint: 0x141416 },
  { kind: 'cylinder', at: [12.6, G + 2.7, T_DEP], size: [0.75, 0.4, 0.75], material: 'iron', tint: 0x2a2a2c },
  box(17.9, G + 1.0, T_DEP, 2.6, 2.6, 3.0, 'iron', 0x1c1c1e), box(17.9, G + 3.6, T_DEP, 3.0, 0.12, 3.2, 'roof', 0x2a2a2c),
  box(19.1, G + 2.3, T_DEP + 1.51, 0.5, 0.6, 0.02, 'glass', undefined, 0.3),
  box(9.9, G + 1.6, T_DEP, 0.12, 0.3, 0.3, 'glass', undefined, 1),
  box(22.6, G + 0.4, T_DEP, 4.6, 2.2, 2.9, 'iron', 0x1a1a1c),
  /* the station across the yard: a two-storey house of brick with its windows, lit here and there */
  { kind: 'box', at: [0, G, STATION_Z], size: [46, 8.4, 12], material: 'brick', tint: 0xa0644c,
    dress: { style: 'classical', floors: 2, bays: 14, roof: 'hip', roofMaterial: 'roof', porch: true } },
  box(0, G, STATION_Z - 7.2, 46, 0.25, 2.4, 'cobble'),
];

/* the crowd on the tracks: still figures of the 1910s in long coats, one draw (2.16); on the ground, facing the car */
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const CROWD: [number, number, number, number][] = Array.from({ length: 34 }, (_, i): [number, number, number, number] => {
  const x = -9 + hash1(i + 0.31) * 26, z = 3.3 + hash1(i + 7.7) * 3.0 + (i % 5 === 0 ? 7.4 : 0);
  return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round((hash1(i + 3.3) - 0.5) * 50), G];
}).filter(([x, z]) => !(z > 7.8 && z < 11.4) && !(Math.abs(x - 9.4) < 1.4 && z < 4.2));

const CROWD_NOTE = 'Шульгин: «На путях, освещенных голубыми фонарями, стояла толпа людей… такие тихие, шепчущие» («Дни», с. 183). Кто был в толпе и сколько их было, он не пишет: число, места и одежда — наши, по облику городской толпы 1917 года.';
const clutter: Scatter[] = [
  { kind: 'stander', at: CROWD,
    note: once('Толпа на путях ждёт, что скажут депутаты.', CROWD_NOTE, at('shulgin1925', 'с. 183')) },
  { kind: 'chandelier', at: [[-6.9, 0, 0, 2.12], [-4.0, 0, 0, 2.12], [3.0, 0, 0, 2.12], [6.4, 0, 0, 2.12]], scale: 0.22,
    note: ours('Лампы под потолком салона и столовой.', 'Салон «ярко освещенный» — рассказ Шульгина 1917 года (Отречение Николая II, 1927, с. 167). Как устроены лампы и сколько их было, не описано: люстры — наше допущение, по электрическим люстрам 1910-х годов.', at('otr1927', 'с. 167')) },
  { kind: 'lantern', at: [[-26, 2.6, 0, G], [-8, 2.7, 0, G], [8, 2.6, 0, G], [26, 2.7, 0, G], [-6, 12.4, 0, G], [12, 12.4, 0, G], [30, 12.4, 0, G], [-30, 17.5, 0, G], [-12, 17.5, 0, G], [12, 17.5, 0, G], [30, 17.5, 0, G]],
    note: once('Фонари на путях.', 'Шульгин: «Голубоватые фонари освещали рельсы» («Дни», с. 175); Мордвинов: платформа «освещалась лишь двумя-тремя далекими тусклыми фонарями» (Отречение Николая II, 1927, с. 113). Число, места и вид фонарей наши; голубоватого стекла движок не даёт.',
      at('shulgin1925', 'с. 175, 183'), at('otr1927', 'с. 113')) },
  { kind: 'bench', at: [[-18, 18.2, 0, G], [-4, 18.2, 0, G], [16, 18.2, 0, G]],
    note: ours('Скамьи у вокзала.', 'Облик станционного перрона наш: плана станции Псков 1917 года мы не читали.') },
  { kind: 'barrel', at: [[24, 16.8, 0, G], [24.8, 17.2, 30, G]],
    note: ours('Бочки у стены вокзала.', 'Мелочь станционного двора, наше допущение.') },
];

const UNIFORM = 'Китель защитного цвета с погонами и сапоги — общий облик походной формы 1914—1917 годов, не сверенный по описанию: ордена и аксельбанты фигура не передаёт, а погоны без знаков чина. Лицо не изображено. ';

export const pskov1917: RoomScene = {
  schemaVersion: '2.18',
  id: 'pskov-1917',
  place: 'Псков',
  title: 'Псков: отречение в салон-вагоне',
  year: 1917,
  date: '1917-03-15',
  hour: 23.3,
  lat: 57.8128,
  lng: 28.3498,
  north: 0,
  calendar: 'julian',
  dateLine: '2 (15) марта 1917 года, около одиннадцати вечера',
  person: { name: 'Николай II', life: 'император, отрёкся 2 (15) марта 1917 года' },
  lede: yes('Псков, 2 (15) марта 1917 года, ночь. В салоне с зелёным шёлком на стенах Николай II отдаёт посланцам Думы Гучкову и Шульгину акт: он отрекается — за себя и за сына.',
    at('shulgin1925', 'с. 175, 177, 180'), at('otr1927doc', 'с. 217, 219, 221'), at('otr1927', 'с. 32')),
  spaces: [
    { id: 'salon', name: 'Салон', kind: 'interior', bounds: [SX0 + 0.3, PART - 0.25, -IW + 0.3, IW - 0.3], ceiling: EAVES - 0.05,
      blocks: [[T1.x - T1.w / 2 - 0.05, T1.x + T1.w / 2 + 0.05, -IW, T1.z + T1.d / 2 + 0.05], [T2.x - T2.w / 2 - 0.05, T2.x + T2.w / 2 + 0.05, -IW, T2.z + T2.d / 2 + 0.05],
        [T3.x - T3.w / 2 - 0.05, T3.x + T3.w / 2 + 0.05, T3.z - T3.d / 2 - 0.05, IW], [-7.4, -5.4, IW - 0.65, IW]],
      eye: [-1.5, 1.7, 0.95], aim: [-4.6, 1.15, -0.7], fov: 64,
      doors: [{ to: 'dining', at: [PART - 0.3, 0], label: 'В столовую' }] },
    { id: 'dining', name: 'Вагон-столовая', kind: 'interior', bounds: [PART + 0.3, SX1 - 0.3, -IW + 0.3, IW - 0.3], ceiling: EAVES - 0.05,
      blocks: [[1.95, 3.25, -IW, -0.6], [4.95, 6.25, -IW, -0.6], [1.95, 3.25, 0.6, IW], [4.95, 6.25, 0.6, IW], [8.05, SX1, 0.45, IW]],
      eye: [7.8, 1.7, 0], aim: [1.0, 1.3, 0], fov: 62,
      doors: [{ to: 'salon', at: [PART + 0.3, 0], label: 'В салон' }, { to: 'tracks', at: [SX1 - 0.4, 0], label: 'На площадку, к путям' }] },
    { id: 'tracks', name: 'Пути станции Псков', kind: 'street', floor: G, bounds: [-40, 40, HW + 0.35, 19.2], ceiling: 40,
      blocks: [[-13, 7, T_DEP - HW - 0.2, T_DEP + HW + 0.2], [7, 25.5, T_DEP - 1.6, T_DEP + 1.8], [9.0, 9.9, HW, HW + 0.85]],
      eye: [15.5, G + 1.7, 4.2], aim: [3.0, G + 1.9, 1.2], fov: 58,
      doors: [{ to: 'dining', at: [9.45, HW + 1.1], label: 'В вагон-столовую' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'pskov', items: [
      { type: 'onion-church', bearing: 310, distance: 1600, base: G, height: 78, width: 36, heads: 5, belfry: 0 },
      { type: 'town', bearing: [255, 360], distance: [300, 1300], base: G, count: 70, seed: 17 },
    ] }],
    measure: ours('Императорский поезд был невелик. Между вагоном царя и кухней шёл вагон-столовая «с отделением салона для приемов»; в салоне — «зеленый шелк по стенкам» и «несколько столов».',
      'Состав поезда — по Мордвинову (Отречение Николая II, 1927, с. 84); салон — по Шульгину («Дни», 1925, с. 175) и его рассказу 1917 года («ярко освещенный, крытый чем-то светло-зеленым», 1927, с. 167). Обмеров вагона нет: длина, ширина, потолок, окна и мебель — наши.',
      at('otr1927', 'с. 84, 167'), at('shulgin1925', 'с. 175')),
    reconstructed: [
      'Вагон 20 м в длину и 3,15 м в ширину, потолок 2,45 м с приподнятой серединой до 2,85 м, восемь окон на сторону — наше допущение по облику пассажирских вагонов 1910-х годов; обмеров императорского поезда в прочитанных источниках нет.',
      'Тёмно-синий цвет вагонов наш: Бедекер (1914, с. xxi) называет синими вагоны первого класса, о царском поезде он не пишет.',
      'Салон у западного конца вагона, ближе к вагону царя, столовая — у восточного: Мордвинов пишет, что царь «прошел… в соседний вагон, и двери салона закрылись» (1927, с. 115); где именно в вагоне был салон, не сказано.',
      'Зелёный шёлк — по Шульгину; оттенок (у него же в 1917 году «светло-зеленым»), деревянная панель под окнами, шторы, ковёр, кресла, диван и чайные столы столовой — наши.',
      'Три столика салона и их места: маленький четырёхугольный у стены (Шульгин, с. 175—176), «другой столик», за которым писали указ (с. 182), и столик в углу, где Нарышкин записывал разговор (рассказ Шульгина 1917 года, 1927, с. 168), — размеры и расстояния наши.',
      'Кто где сидел — по Шульгину 1925 года (с. 175—177). В его рассказе 1917 года иначе: Гучков рядом с царём, Рузский напротив царя (1927, с. 168). Сцена следует книге 1925 года.',
      'Люстры под потолком — допущение: источник говорит только, что салон «ярко освещенный».',
      'Три пути, второй поезд через пустой путь, паровоз депутатского поезда, вокзал за путями, скамьи, фонари и берёзы — схема станционного двора: плана станции Псков 1917 года мы не читали. Ориентация путей и стороны света наши.',
      'Троицкий собор Псковского кремля на горизонте: высота 256 футов (78 м) и пять глав — по Бедекеру (1914, с. 42—43); направление (310°) и расстояние (1,6 км) от станции — наши, по карте не сверены.',
      'Снег на путях — по дате и широте; мороз — по дневнику царя за 3 марта: «День стоял солнечный и морозный» (1927, с. 32).',
    ],
  },
  items: [
    {
      id: 'akt', name: 'Акт об отречении', shape: 'mal-note', space: 'salon', at: [T1.x - 0.08, TOP, T1.z + 0.06], turn: 8, feel: 'paper', lenses: ['history', 'art'],
      caption: once('Акт отпечатан на машинке на двух-трёх четвертушках — такие шли в Ставке на телеграфные бланки. Подпись — карандашом.',
        'Шульгин: «две или три четвертушки — такие, какие, очевидно, употреблялись в Ставке для телеграфных бланков. Но текст был написан на пишущей машинке» («Дни», с. 180); подпись карандашом — его же рассказ 1917 года (1927, с. 170). Других очевидцев листков мы не читали; на столе — наш листок, буквы не воспроизведены.',
        at('shulgin1925', 'с. 180'), at('otr1927', 'с. 170')),
      detail: yes('Наверху слева — «Ставка», справа — «Начальнику штаба». Шульгин попросил дописать о присяге; царь сел к столу и приписал карандашом: «принеся в том ненарушимую присягу». Шульгин предлагал «всенародную».',
        at('otr1927', 'с. 170'), at('otr1927doc', 'с. 221'), at('shulgin1925', 'с. 181')),
      action: { verb: 'Приписать карандашом', done: '«…принеся в том ненарушимую присягу»', states: 2 },
    },
    {
      id: 'nabrosok', name: 'Набросок депутатов', shape: 'tar-verses', space: 'salon', at: [T1.x + 0.27, TOP, T1.z + 0.12], turn: -14, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Свой набросок манифеста депутаты привезли из Петрограда. Царь взял его, ушёл к себе — и вернулся с готовым текстом.',
        at('shulgin1925', 'с. 179—180'), at('otr1927doc', 'с. 219')),
      detail: yes('«Каким жалким показался мне набросок, который мы привезли», — вспоминал Шульгин. Свой проект прислали из Ставки ещё днём; царь сам исправил его в пользу брата и велел переписать.',
        at('shulgin1925', 'с. 181'), at('otr1927', 'с. 32'), at('otr1927doc', 'с. 219')),
      action: { verb: 'Развернуть набросок', done: 'Набросок раскрыт', states: 2 },
    },
    {
      id: 'watch', name: 'Карманные часы', shape: 'pokl-watch', space: 'salon', at: [T1.x + 0.3, TOP, T1.z - 0.2], turn: 30, feel: 'metal', lenses: ['science', 'history'],
      caption: yes('Часы показывали «без двадцати минут двенадцать». А под актом стоит «15 часов»: решение царь принял днём.',
        at('shulgin1925', 'с. 182—183'), at('otr1927doc', 'с. 219')),
      detail: ours('Станционные часы шли по петербургскому времени. Псков отстаёт от Петербурга на 8 минут, так что по местному солнцу было около 23:32 — если часы Шульгина шли по-петербургски.',
        'Бедекер, 1914: «The station clocks keep St. Petersburg time» (с. xxi) и таблица местного времени: полдень в Петербурге — 11.52 во Пскове (с. xxxii). Чьи часы видел Шульгин, он не пишет; карманные часы на столе — наши.',
        at('baedeker1914', 'с. xxi, xxxii (листы 25, 36 копии)'), at('shulgin1925', 'с. 183')),
      action: { verb: 'Открыть крышку', done: 'Без двадцати двенадцать', states: 2 },
    },
    {
      id: 'ink', name: 'Чернильница', shape: 'inkwell', space: 'salon', at: [T1.x - 0.2, TOP, T1.z - 0.2], feel: 'glass', lenses: ['society', 'history'],
      caption: yes('Подпись царя — карандашом, скрепа министра двора Фредерикса — пером. Так выглядел экземпляр, который депутаты увезли.',
        at('otr1927', 'с. 170'), at('otr1927doc', 'с. 219, 221')),
      detail: yes('Экземпляров было два. Первый, на маленьких листках, остался у Рузского; второй, на большом листе, депутаты увезли в Петроград, выдав расписку. Все подписи царя скрепил граф Фредерикс.',
        at('otr1927', 'с. 170'), at('otr1927doc', 'с. 219')),
    },
    {
      id: 'ukaz', name: 'Указ Сенату', shape: 'petr-letter', space: 'salon', at: [T2.x, TOP, T2.z + 0.05], turn: -6, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('У другого столика царь пишет указ: председатель Совета министров — князь Львов. «Ах, — Львов? Хорошо — Львова…»',
        at('shulgin1925', 'с. 182'), at('otr1927doc', 'с. 219')),
      detail: yes('Время на указе поставили раньше отречения: по Шульгину — 13 часов, по протоколу — 2 часа дня. Вторым указом верховным главнокомандующим назначен великий князь Николай Николаевич.',
        at('shulgin1925', 'с. 182'), at('otr1927doc', 'с. 219')),
    },
    {
      id: 'telegrams', name: 'Телеграммы, которые не ушли', shape: 'tol-letter', space: 'salon', at: [T3.x, TOP, T3.z - 0.04], turn: 170, feel: 'paper', lenses: ['history', 'science'],
      caption: once('Днём царь уже подписал две телеграммы — об отречении в пользу сына. Их отправку задержали до приезда депутатов.',
        'Мордвинов: копии телеграмм, «переданных еще днем Рузскому и возвращенных последним Нарышкину»; «Телеграмму об отречении удалось задержать» (Отречение Николая II, 1927, с. 110—111). Тексты — там же, документы № 24—25 (с. 237). Бумага на столе — наша.',
        at('otr1927', 'с. 110—111'), at('otr1927doc', 'с. 237')),
      detail: yes('«Нет той жертвы, которую я не принес бы во имя действительного блага и для спасения родной матушки России». Утром Рузский читал царю свой ночной разговор с Родзянко «по аппарату» — телеграфом.',
        at('otr1927doc', 'с. 237'), at('otr1927', 'с. 32, 110')),
      action: { verb: 'Развернуть телеграммы', done: '«Нет той жертвы…»', states: 2 },
    },
    {
      id: 'zakony', name: '«Основные законы»', shape: 'tol-pushkin', space: 'dining', at: [2.6, TOP, -(IW - 0.4) + 0.05], turn: 10, feel: 'paper', lenses: ['society', 'history'],
      caption: once('Может ли царь отречься и за сына? Том «Основных законов» нашли в походной канцелярии — прямого ответа в нём не было.',
        'Мордвинов: «Том основных законов… нашелся у нас в канцелярии», «прямых указаний на права государя, как опекуна, мы не нашли» (Отречение Николая II, 1927, с. 115—116). Приносили ли том в вагон-столовую, он не пишет: место на столе — наше.',
        at('otr1927', 'с. 115—116')),
      detail: yes('Генерал Данилов спросил, не будет ли «крупных осложнений»: такого порядка нет в законе о престолонаследии. Шульгин ответил, что у этого выхода есть «серьезные удобства».',
        at('shulgin1925', 'с. 179')),
      action: { verb: 'Открыть том', done: 'Статьи о престолонаследии', states: 2 },
    },
  ],
  quest: {
    title: 'Как подписывали отречение',
    steps: [
      { prompt: 'Что привезли депутаты? Разверните набросок на маленьком столике у стены.', need: { item: 'nabrosok', state: 1 },
        reveal: yes('«Вот проект, который мог бы вам пригодиться», — сказал Гучков. Царь ответил, что проект уже составлен, и ушёл к себе.', at('otr1927doc', 'с. 219')) },
      { prompt: 'Найдите в акте место о присяге — и припишите его карандашом.', need: { item: 'akt', state: 1 },
        reveal: yes('Шульгин просил «всенародную» присягу, царь написал «ненарушимую». «Это единственное изменение, которое было внесено».', at('shulgin1925', 'с. 181')) },
      { prompt: 'Сверьте время: откройте часы на том же столике.', need: { item: 'watch', state: 1 },
        reveal: yes('Шульгин попросил поставить «3 часа дня» — час решения: «Я не хотел, чтобы когда-нибудь кто-нибудь мог сказать что манифест „вырван“».', at('shulgin1925', 'с. 181')) },
    ],
    finale: yes('Ночью Николай записал в дневнике: «В час ночи уехал из Пскова с тяжелым чувством пережитого. Кругом измена и трусость и обман!»',
      at('otr1927', 'с. 32')),
  },
  eggs: [
    { id: 'trucks', item: 'telegrams', title: 'Грузовики на шоссе',
      reveal: yes('Пока говорил Гучков, Рузский шепнул Шульгину: из Петрограда по шоссе идут вооружённые грузовики — «неужели же ваши?» Он велел их задержать.',
        at('shulgin1925', 'с. 177'), at('otr1927', 'с. 179')) },
    { id: 'house', item: 'ink', title: 'Дом министра двора',
      reveal: yes('Старый Фредерикс волновался за семью: его дом в Петрограде горел. Мордвинов слышал от Гучкова иначе — дом на Почтамтской «совершенно разгромлен».',
        at('shulgin1925', 'с. 179'), at('otr1927', 'с. 114')) },
    { id: 'road', item: 'akt', title: 'Акт едва не пропал',
      reveal: once('В Петрограде рабочие железнодорожных мастерских задержали Гучкова, а акт тайком передали дальше. «Акт отречения не давил даже, а жег мне левый бок».',
        'Воспоминания инженера Ю. В. Ломоносова в примечании С. Пионтковского к «Дням» (с. 222—223); сами воспоминания мы не читали. Шульгин в 1917 году: «Была минута, когда документ подвергался опасности» (1927, с. 170).',
        at('shulgin1925', 'с. 222—223, примеч. 159', 'S'), at('otr1927', 'с. 170')) },
  ],
  horizon: {
    then: yes('Псков в 1914 году — старый город на 36 тысяч жителей, с торговлей льном и кремлём над Великой. От вокзала через город ходит электрический трамвай.',
      at('baedeker1914', 'с. 41')),
    today: {
      ...yes('Сегодня школа изучает эти дни в рамке Историко-культурного стандарта — как часть Великой российской революции 1917—1922 годов.',
        at('bogdanova', 'заглавие', 'S')),
      asof: '2017',
    },
    vector: {
      forecast: yes('Шульгину в ту минуту показалось: «с этой минуты жизнь государя в безопасности».', at('shulgin1925', 'с. 181')),
      outcome: yes('Назавтра Михаил не принял престол. Через шестнадцать месяцев, в ночь на 17 июля 1918 года, в Екатеринбурге расстреляли Николая, его семью и четверых приближённых.',
        at('shulgin1925', 'с. 199'), at('bykov1926', 'с. 115')),
    },
  },
  sametime: [
    { id: 'jassy', date: '1917-03-15', place: 'Яссы, Румынский фронт',
      line: yes('Командующий Румынским фронтом генерал Сахаров телеграфирует во Псков, что, «рыдая», вынужден советовать уступить. Телеграмму получили в 14:50.', at('otr1927doc', 'с. 237')) },
    { id: 'luga', date: '1917-03-15', place: 'Гатчина и Луга',
      line: yes('Поезд депутатов подолгу стоит в Гатчине, потом в Луге: там толпы солдат и народа просят Гучкова сказать несколько слов.', at('otr1927', 'с. 167')) },
    { id: 'order', date: '1917-03-14', place: 'Петроград',
      line: yes('1 (14) марта Петроградский совет издаёт Приказ № 1: выборные комитеты в частях, без «ваше благородие» и без «ты».', at('sukhanov1919', 'с. 198—199')) },
    { id: 'michael', date: '1917-03-14', place: 'Петроград',
      line: yes('Великий князь Михаил ещё ждёт брата к шести вечера в Царском Селе — так он говорит британскому послу Бьюкенену.', at('buchanan1923', 'p. 68')) },
    { id: 'tsarskoe', date: '1917-03-14', place: 'Царское Село',
      line: yes('Императрица одна с больными корью детьми. «Как бедной Аликс должно быть тягостно одной переживать все эти события!» — пишет царь 1 марта.', at('otr1927', 'с. 31—32')) },
  ],
  sound: [
    { id: 'clock', space: 'salon', gain: 0.18, note: ours('Тиканье часов в тишине салона.', 'Шульгин дважды смотрит на часы («Дни», с. 182—183); звук синтезирован.', at('shulgin1925', 'с. 182—183')) },
    { id: 'quill', space: 'salon', gain: 0.2, note: ours('Шорох карандаша: в углу записывают разговор.', 'Нарышкину «было поручено присутствовать при приеме и записывать все происходящее» (Мордвинов, 1927, с. 114); чем он писал, не сказано; звук синтезирован.', at('otr1927', 'с. 114')) },
    { id: 'crowd', space: 'tracks', gain: 0.22, note: once('Шёпот толпы на путях.', 'Шульгин: люди «были такие тихие, шепчущие… как будто в комнате тяжело-больного» («Дни», с. 183); звук синтезирован.', at('shulgin1925', 'с. 183')) },
    { id: 'wind', space: 'tracks', gain: 0.25, note: ours('Морозный ветер над станцией.', 'Мороз — по дневнику царя за 3 марта (1927, с. 32); ветра в ту ночь никто не описал; звук синтезирован.', at('otr1927', 'с. 32')) },
  ],
  people: [
    { id: 'nicholas', space: 'salon', dress: 'cherkeska-1917', pose: 'stand', at: NICK, turn: facing(NICK, [GUCH[0], GUCH[1]]), palette: [0x86857a, 0x2c2a28, 0x2c2a28], height: 1.7,
      note: yes('Николай II. «В дверях появился государь… Он был в серой черкесске». Лицо не изображено; черкеска с газырями, поясом и кинжалом — общего вида, полк по ней не узнать.',
        at('shulgin1925', 'с. 175'), at('otr1927', 'с. 115 (Мордвинов: «в кавказской казачьей форме»), 178 (Шульгин, «Дни»)')) },
    { id: 'guchkov', space: 'salon', dress: 'suit-1917', pose: 'sit', at: GUCH, turn: facing(GUCH, LOOK), palette: [0x2a2826, 0x252321, 0xe4e0d6], height: 1.72,
      note: yes('Александр Гучков, член Государственного совета. Говорил, «положив правую руку на стол и опустив глаза». Лицо не изображено.',
        at('otr1927', 'с. 168'), at('otr1927doc', 'с. 217')) },
    { id: 'shulgin', space: 'salon', dress: 'suit-1917', pose: 'sit', at: SHUL, turn: facing(SHUL, LOOK), palette: [0x33332f, 0x2a2a27, 0xdcd8cc], height: 1.8,
      note: yes('В. В. Шульгин, член Думы: «небритый, в смятом воротничке, в пиджаке». Сидит «рядом с Гучковым, наискось от государя».',
        at('shulgin1925', 'с. 175—176'), at('otr1927doc', 'с. 217')) },
    { id: 'fredericks', space: 'salon', dress: 'tunic-1914', pose: 'sit', at: FRED, turn: facing(FRED, LOOK), palette: [0x4f5040, 0x26241f, 0xb49a52], height: 1.8,
      note: yes(UNIFORM + 'Граф Фредерикс, министр двора: «Старый, худой, высокий, желтовато-седой генерал с аксельбантами».',
        at('shulgin1925', 'с. 175—176'), at('otr1927doc', 'с. 217')) },
    { id: 'ruzsky', space: 'salon', dress: 'tunic-1914', pose: 'sit', at: RUZ, turn: facing(RUZ, LOOK), palette: [0x6a6650, 0x2a2822, 0xb49a52], height: 1.7,
      note: yes(UNIFORM + 'Генерал Н. В. Рузский, главнокомандующий армиями Северного фронта. Опоздал и сел «между бароном Фредериксом и мною».',
        at('shulgin1925', 'с. 176'), at('otr1927', 'с. 115, 179'), at('otr1927doc', 'с. 217')) },
    { id: 'danilov', space: 'salon', dress: 'tunic-1914', pose: 'sit', at: DAN, turn: facing(DAN, [-3, 0]), palette: [0x625f4a, 0x24221d, 0xe0dccf], height: 1.74,
      note: yes(UNIFORM + 'Генерал Юрий Данилов, начальник штаба Северного фронта: «в углу комнаты сидит еще один генерал, волосами черный с белыми погонами».',
        at('shulgin1925', 'с. 177, 179'), at('otr1927doc', 'с. 219')) },
    { id: 'naryshkin', space: 'salon', dress: 'tunic-1914', pose: 'write', at: NAR, turn: facing(NAR, [T3.x, T3.z]), palette: [0x5e5b48, 0x26241f, 0xb49a52], height: 1.7,
      note: yes(UNIFORM + 'Генерал К. А. Нарышкин, начальник военно-походной канцелярии: ему поручено «записывать все происходящее». Его запись — протокол отречения.',
        at('otr1927', 'с. 114, 168'), at('otr1927doc', 'с. 217')) },
    { id: 'footman', space: 'dining', dress: 'frockcoat-19c', pose: 'stand', at: [4.1, 0.15], turn: facing([4.1, 0.15], [8, 0]), palette: [0x1d1d22, 0x1a1a1c, 0xe6e2d8], height: 1.76,
      note: ours('Лакей в вагоне-столовой ждёт, когда позовут.', 'В столовой «кругом ходили лакеи, подавая чай» (Мордвинов о чаепитии того же дня, 1927, с. 109); был ли лакей в столовой в этот час, не записано; ливрея не сверена — тёмный сюртук.', at('otr1927', 'с. 109')) },
    /* on the tracks: the figures stand on the ground, 1.15 m under the car's floor */
    { id: 'sentry', space: 'tracks', dress: 'greatcoat-1917', pose: 'stand', at: [-12.6, 2.4], turn: 0, depth: -G, palette: [0x6c6a5a, 0x4a4840, 0x30291f], height: 1.76,
      note: ours('Часовой у царского поезда.', 'Караул у поезда — наше допущение: кто стоял на путях, кроме толпы, Шульгин не пишет («Дни», с. 183). Шинель и фуражка — облик 1917 года.', at('shulgin1925', 'с. 183')) },
    { id: 'officer', space: 'tracks', dress: 'greatcoat-1917', pose: 'walk', at: [-22, 3.0], path: [[-22, 3.0], [4, 2.9], [8.4, 3.1]], depth: -G, palette: [0x7a7766, 0x4a473e, 0x2a2420], height: 1.78,
      note: once('Офицер спешит вдоль поезда.', 'Мордвинов видел на платформе «какого-то офицера, вероятно, из штаба Рузского, спешно направлявшегося в нашу сторону» (1927, с. 114); его путь здесь наш.', at('otr1927', 'с. 114')) },
    { id: 'railwayman', space: 'tracks', dress: 'worker-1917', pose: 'stand', at: [15.6, 6.6], turn: facing([15.6, 6.6], [6, 1]), depth: -G, palette: [0x1d1d20, 0x26262a, 0x1d1d20], height: 1.7,
      note: ours('Железнодорожник у депутатского поезда.', 'Форма обер-кондуктора по Бедекеру (1914, с. xxi): «black blouse with belt, wide trousers tucked into the boots, and a round fur cap». Меховой шапки фигура не передаёт — на ней картуз.', at('baedeker1914', 'с. xxi (лист 25 копии)')) },
    { id: 'soldier', space: 'tracks', dress: 'greatcoat-1917', pose: 'stand', at: [5.8, 5.1], turn: 10, depth: -G, palette: [0x66645a, 0x4c4a40, 0x33291f], height: 1.72,
      note: ours('Солдат в толпе на путях.', CROWD_NOTE, at('shulgin1925', 'с. 183')) },
  ],
  view: 'street',
  clutter,
  groves: [
    { tree: 'birch', at: [[-30, 19.8, 11], [-23, 20.2, 12], [21, 19.9, 11], [28, 20.3, 12]], y: G,
      note: ours('Берёзы у вокзала.', 'Деревья станционного двора — наше допущение.') },
  ],
  smoke: [[10.3, G + 3.3, T_DEP]],
  sources: [
    { id: 'shulgin1925', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. В. Шульгин',
      title: 'Дни: записки. Со вступ. ст. и поясн. примеч. С. Пионтковского. Л.: Прибой, 1925', year: 1925,
      url: 'https://archive.org/details/shulginvvdnizapiskil192590',
      note: 'Член IV Государственной думы, очевидец: вместе с А. И. Гучковым принимал отречение. Страницы — по колонтитулу; с. 175—183 и 199 прочитаны по распознанному тексту, с. 180 сверена по снимку листа (л. 185), 23.12.2026. Примечания С. Пионтковского (с. 222—223) — отметка S.' },
    { id: 'otr1927', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'П. Е. Щёголев (ред.); дневник Николая II, записки А. А. Мордвинова, рассказ В. В. Шульгина 1917 г.',
      title: 'Отречение Николая II. Воспоминания очевидцев, документы. 2-е изд., доп. Л.: Красная газета, 1927', year: 1927,
      url: 'https://archive.org/details/otrechenienikolajaiivospominanijaochevi75',
      note: 'Воспоминания и дневник: Николай II (с. 31—32, сверено по снимку л. 37), полковник А. А. Мордвинов, флигель-адъютант (с. 83—118), В. В. Шульгин, рассказ 1917 г. (с. 167—170, с. 170 сверена по снимку л. 175). Прочитано 23.12.2026.' },
    { id: 'otr1927doc', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Военно-походная канцелярия; Ставка; Северный фронт (документы в сборнике под ред. П. Е. Щёголева)',
      title: 'Протокол отречения Николая II; Манифест отречения; телеграммы 2 марта 1917 г. // Отречение Николая II. Воспоминания очевидцев, документы. Л.: Красная газета, 1927. С. 217—221, 237',
      year: 1927, url: 'https://archive.org/details/otrechenienikolajaiivospominanijaochevi75',
      note: 'Протокол (с. 217—219; начало и время «11 час. 40 мин.» сверены по снимкам л. 222 и 224), текст акта с пометой «Николай. Г. Псков. 2 марта 15 час. 5 мин. 1917 г.» и скрепой Фредерикса (с. 221), телеграммы № 23—25 (с. 237). Прочитано 23.12.2026.' },
    { id: 'baedeker1914', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'K. Baedeker',
      title: 'Russia, with Teheran, Port Arthur, and Peking. Handbook for Travellers. Leipzig: Karl Baedeker, 1914', year: 1914,
      url: 'https://archive.org/details/russiawithtehera00baed',
      note: 'Путеводитель эпохи: железные дороги и петербургское время (с. xxi, лист 25 копии), таблица местного времени (с. xxxii, лист 36), Псков (с. 41—43). Прочитано 23.12.2026; цитаты — в переводе редакции.' },
    { id: 'buchanan1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Sir George Buchanan',
      title: 'My Mission to Russia and Other Diplomatic Memories. Vol. 2. London; New York: Cassell, 1923', year: 1923,
      url: 'https://archive.org/details/mymissiontorussi02buch',
      note: 'Посол Великобритании в Петрограде. С. 68—69 прочитаны 23.12.2026; пересказ — перевод редакции.' },
    { id: 'sukhanov1919', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. Н. Суханов',
      title: 'Записки о революции. Кн. 1: Мартовский переворот. Пб.: изд. З. И. Гржебина, 1919', year: 1919,
      url: 'https://archive.org/details/zapiskiorevoljutsiikn1martovskijpere43',
      note: 'Очевидец, член Исполкома Петросовета. Приказ № 1 (с. 198—199) — по записи исследовательской базы (data/research/v90/raw/D.json), сверенной по снимку листа.' },
    { id: 'bykov1926', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'П. М. Быков',
      title: 'Последние дни Романовых / под ред. и с предисл. А. Таняева. Свердловск: Уралкнига, 1926', year: 1926,
      url: 'https://archive.org/details/posledniedniromanovyh80',
      note: 'С. 115 — по записи исследовательской базы (data/research/v90/raw/F.json), сверенной по снимку листа: «в ночь на 17 июля семьи Романовых не стало». Советская версия событий.' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; заглавие и аннотация прочитаны (OpenAlex) 16.12.2026 для сцены «Смольный»; здесь — только заглавие.' },
  ],
  weather: { cover: 0.15, snow: true,
    note: once('Ночь морозная; наутро «День стоял солнечный и морозный», — запишет Николай II.', 'Дневник Николая II за 3 марта (сборник 1927 г., с. 32) — о следующем дне; что ночь была ясной, — наше допущение.', at('otr1927', 'с. 32')) },
  gaps: [
    'Николай II, Рузский, Фредерикс и Данилов — по портретам и фотографиям эпохи: черты лица, рост, причёска и приметы (см. «Облик +»). Гучков и Шульгин пока фигуры эпохи, не портреты: лица свои, ни с кого не списаны. Черкеска царя упрощена; погон и аксельбантов фигуры не передают.',
    'Обмеров вагона, его обивки, ламп и мебели в прочитанных источниках нет: салон построен по словам Шульгина и Мордвинова, остальное — допущение.',
    'Шульгин дважды описал рассадку по-разному (1917 и 1925 годы); сцена следует книге 1925 года. Время под актом у него «15 часов», в напечатанном документе — «15 час. 5 мин.»; время указа — 13 часов у Шульгина, 2 часа дня в протоколе.',
    'Телеграфная лента разговора Рузского с Родзянко не показана: в наборе предметов нет её формы, и самого разговора (сборник, с. 222 и далее) мы не дочитали.',
    'Подписание дубликата акта (через час, по протоколу) и вагон Рузского, где депутатам вручили экземпляр, не показаны.',
    'В примечании С. Пионтковского к «Дням» (№ 156) генерал Данилов назван Владимиром Николаевичем; в тексте Шульгина — Юрий Данилов (с. 179). Сцена следует тексту.',
    'План станции Псков 1917 года не прочитан: пути, вокзал и второй поезд стоят по схеме.',
  ],
};
