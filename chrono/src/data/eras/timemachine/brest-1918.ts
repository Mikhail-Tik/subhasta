/* Брест-Литовск, вечер 28 января (10 февраля) 1918 года: заседание политической комиссии мирной конференции — советской,
   германской и австро-венгерской делегаций — в штабе германского Восточного фронта. Председатель советской делегации Л. Д. Троцкий
   оглашает заявление: Россия выходит из войны, но мирного договора не подписывает. Рамка — Историко-культурный стандарт:
   «Великая российская революция 1917—1922 гг.»; факты, без оценок; даты в двух стилях.

   Источники, прочитанные 23 декабря 2026 года по снимкам страниц archive.org (отметка V — слова прочитаны на странице):
   «Мирные переговоры в Брест-Литовске с 22/9 декабря 1917 г. по 3 марта (18 февраля) 1918 г. Т. 1. Пленарные заседания. Заседания
   политической комиссии. Полный текст стенограмм под ред. А. А. Иоффе (В. Крымского), с предисл. Л. Д. Троцкого» (М.: НКИД, 1920) —
   состав конференции (л. 70—72 копии), подкомиссия по территориальным вопросам 10 февраля (с. 200—205), заседание политической
   комиссии 10 февраля (с. 205—210: открыто в 5 ч 53 мин, закрыто в 6 ч 50 мин; заявление на с. 207—208 сверено по снимку л. 255),
   примечания Иоффе (л. 296, 299, 321 копии); Л. Д. Троцкий, «Моя жизнь», т. 2 (Берлин: Гранит, 1930), с. 89—99, 110—115 (с. 94
   сверена по снимку л. 97); О. Чернин, «In the World War» (London: Cassell, 1919), с. 219—222, 235, 249—250; «Proceedings of the
   Brest-Litovsk Peace Conference» (Washington, 1918), с. 14, 170—173; Г. Я. Сокольников, «Брестский мир» (М., 1920); «Декреты
   Советской власти», т. 1 (1957); А. Блок, «Двенадцать» (1920).

   Чего нет ни в одном прочитанном источнике — мер зала, его убранства, ламп, рассадки за столом, вида двора и станции — то поставлено
   как реконструкция и так названо (fabric.reconstructed, gaps). Лицо получает только Троцкий — по его записи в полосе «Портреты». */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the staff building and its hall, 1:1 (a reconstruction: no measure of the building was read) ————
   x east, z south, y up; −z is north (an assumption). The hall's floor is the scene's zero; the yard lies 0.45 m lower. The hall
   (east) and the anteroom with its coat rack (west, Trotsky, p. 91) share one long brick house of the staff, standing apart from the
   burnt old town behind a fence of barbed wire (p. 94). */
const G = -0.45;                                  // the yard, the snow
const H = 4.4;                                    // the hall's ceiling
const X0 = -15, X1 = 11, ZH = 6;                  // the house's outer faces: x from −15 to 11, z ±6
const TW = 0.45;                                  // the brick wall
const IX0 = -14.4, IX1 = 10.4, IZ = 5.4;          // the rooms' inner faces
const PX = -6.2;                                  // the partition: anteroom | hall
const SILL = 0.9, WTOP = 3.2, WW = 1.4;
const BRICK = 0x9a5c46, PLASTER = 0xe3dccb, OAKT = 0x4e3422, GREENCLOTH = 0x2c4a32;
const FENCE_Z = 14, FENCE_X = 30, FENCE_N = -16;  // the barbed-wire fence round the staff's houses
const GATE0 = -12.4, GATE1 = -8.0;                // the gap in the fence: the way out to the road

type Op = { c: number; w: number; y0: number; y1: number };
const win = (c: number): Op => ({ c, w: WW, y0: SILL, y1: WTOP });
const door = (c: number, w = 1.4, y1 = 2.8): Op => ({ c, w, y0: 0, y1 });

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

/* the openings of the long walls: four windows of the hall on either side, two of the anteroom and its door to the yard */
const HALL_WIN = [-3.6, 0.0, 3.6, 7.2];
const ANTE_N = [-12.6, -8.4];
const ANTE_S = [-13.2, -7.4];
const ANTE_DOOR = -10.3;
const EAST_WIN = [-2.6, 2.6];
const N_OPS = [...HALL_WIN, ...ANTE_N].map(win);
const S_OPS = [...HALL_WIN, ...ANTE_S].map(win).concat([door(ANTE_DOOR, 1.5, 2.9)]);

/** a window's glass, its cross-bars and the sill within, set in a wall along x */
const windowX = (c: number, zFace: number, out: 1 | -1): FabricPart[] => [
  box(c, SILL, zFace, WW, WTOP - SILL, 0.02, 'glass', undefined, 0.32),
  box(c, SILL, zFace - out * 0.02, 0.06, WTOP - SILL, 0.05, 'board', 0xece6d6),
  box(c, SILL + (WTOP - SILL) * 0.62, zFace - out * 0.02, WW, 0.06, 0.05, 'board', 0xece6d6),
  box(c, SILL - 0.06, zFace - out * 0.3, WW + 0.16, 0.06, 0.32, 'board', 0xe6e0d0),
  box(c, WTOP, zFace + out * 0.26, WW + 0.3, 0.16, 0.08, 'brick', 0x8a4e3a),
];
const windowZ = (c: number, xFace: number, out: 1 | -1): FabricPart[] => [
  box(xFace, SILL, c, 0.02, WTOP - SILL, WW, 'glass', undefined, 0.32),
  box(xFace - out * 0.02, SILL, c, 0.05, WTOP - SILL, 0.06, 'board', 0xece6d6),
  box(xFace - out * 0.02, SILL + (WTOP - SILL) * 0.62, c, 0.05, 0.06, WW, 'board', 0xece6d6),
  box(xFace - out * 0.3, SILL - 0.06, c, 0.32, 0.06, WW + 0.16, 'board', 0xe6e0d0),
  box(xFace + out * 0.26, WTOP, c, 0.08, 0.16, WW + 0.3, 'brick', 0x8a4e3a),
];

/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
/** a plain chair with a leather seat, its back away from where the sitter faces */
const chair = (p: [number, number], turn: number, tint = 0x4a3020): FabricPart[] => {
  const a = (turn * Math.PI) / 180, bx = Math.sin(a) * 0.21, bz = Math.cos(a) * 0.21;
  return [
    box(p[0], 0, p[1], 0.44, 0.44, 0.44, 'oak', tint, undefined, turn),
    box(p[0], 0.44, p[1], 0.42, 0.03, 0.42, 'cloth', 0x3a2a22, undefined, turn),
    box(p[0] + bx, 0.47, p[1] + bz, 0.44, 0.55, 0.05, 'oak', tint, undefined, turn),
  ];
};
/** a table on four legs, its top at `h`, a cloth over it hanging a little at its sides */
const table = (x: number, z: number, w: number, d: number, h: number, cloth?: number, hang = 0): FabricPart[] => [
  box(x, h - 0.04, z, w, 0.04, d, 'oak', OAKT),
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => box(x + sx! * (w / 2 - 0.08), 0, z + sz! * (d / 2 - 0.08), 0.07, h - 0.04, 0.07, 'oak', OAKT)),
  ...(cloth !== undefined ? [
    box(x, h, z, w + 0.06, 0.006, d + 0.06, 'cloth', cloth),
    ...(hang > 0 ? [box(x, h - hang, z - d / 2 - 0.035, w + 0.06, hang, 0.01, 'cloth', cloth), box(x, h - hang, z + d / 2 + 0.035, w + 0.06, hang, 0.01, 'cloth', cloth),
      box(x - w / 2 - 0.035, h - hang, z, 0.01, hang, d + 0.06, 'cloth', cloth), box(x + w / 2 + 0.035, h - hang, z, 0.01, hang, d + 0.06, 'cloth', cloth)] : []),
  ] : []),
];

/* the long table of the conference (its make is ours): the Central Powers along its north side, the Soviet delegation along the
   south; the chair of the session, Kühlmann (1920, p. 205), in the middle of the north side */
const TX = 2.2, TL = 10.2, TD = 1.7, TOP = 0.76;
const NZ = -(TD / 2 + 0.45), SZ = TD / 2 + 0.45;           // where the sitters sit
const KUHL: [number, number] = [TX, NZ];
const HOFF: [number, number] = [TX + 1.1, NZ];
const ROSEN: [number, number] = [TX - 1.1, NZ];
const CZER: [number, number] = [TX - 2.4, NZ];
const GRATZ: [number, number] = [TX - 3.5, NZ];
const HORN: [number, number] = [TX + 2.3, NZ];
const CSIC: [number, number] = [TX - 4.5, NZ];
const TROT: [number, number] = [TX, SZ + 0.12];
const JOFFE: [number, number] = [TX - 1.1, SZ];
const POKR: [number, number] = [TX + 1.1, SZ];
const BITS: [number, number] = [TX + 2.3, SZ];
const KAREL: [number, number] = [TX - 2.3, SZ];
const KARAKH: [number, number] = [TX - 3.5, SZ];
const ALTF: [number, number] = [TX + 3.5, SZ];
const STENO = { x: 8.9, z: 3.45 };                          // the stenographers' small table at the hall's east end
const SIDE = { x: 9.6, z: -4.55 };                          // the side table with the line's apparatus
const ANTE_T = { x: -7.6, z: -4.6 };                        // a side table in the anteroom

/* the station's cars: a siding south-east of the staff's houses (the delegations came and some of them slept in their trains:
   Czernin, pp. 219, 222); the distance is ours */
const RAIL_Z = 44;
function carBody(x: number, z: number, lit: number[]): FabricPart[] {
  const out: FabricPart[] = [
    box(x, G + 0.6, z, 20, 0.35, 2.6, 'iron', 0x202022),
    box(x, G + 0.95, z, 20, 2.6, 3.1, 'board', 0x3a4a38),
    { kind: 'gable', at: [x, G + 3.55, z], size: [3.2, 0.35, 20.1], turn: 90, material: 'roof', tint: 0x3e3f42 },
    box(x, G + 3.55, z, 20.2, 0.08, 3.25, 'snow', 0xe8edf2),
    ...[-7, 7].map((dx) => box(x + dx, G + 0.1, z, 2.6, 0.75, 2.2, 'iron', 0x18181a)),
  ];
  for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) out.push(box(x + i * 1.95, G + 1.8, z + s * 1.56, 0.95, 0.95, 0.02, 'glass', undefined, lit.includes(i) ? 0.45 : 0.04));
  return out;
}
function rails(z: number, x0: number, x1: number): FabricPart[] {
  const out: FabricPart[] = [box((x0 + x1) / 2, G - 0.04, z, x1 - x0, 0.08, 3.2, 'gravel')];
  for (const m of [-1, 1]) out.push(box((x0 + x1) / 2, G + 0.04, z + m * 0.762, x1 - x0, 0.15, 0.07, 'iron', 0x4a4a4c));
  return out;
}

/** a burnt-out house: four brick walls without a roof, their tops broken at uneven heights, black window holes */
function ruin(x: number, z: number, w: number, d: number, h: number, seed: number): FabricPart[] {
  const r = (k: number) => { const s = Math.sin((seed + k) * 12.9898) * 43758.5453; return s - Math.floor(s); };
  const out: FabricPart[] = [];
  const n = Math.max(2, Math.round(w / 3));
  for (const sz of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = x - w / 2 + (i * w) / n, b = x - w / 2 + ((i + 1) * w) / n, hh = h * (0.45 + 0.55 * r(i * 3 + sz));
    out.push(box((a + b) / 2, G, z + sz * d / 2, b - a, Math.min(hh, 1.0), 0.5, 'brick', 0x5e3c30));
    if (hh > 1.0) {
      out.push(box(a + (b - a) * 0.18, G + 1.0, z + sz * d / 2, (b - a) * 0.36, hh - 1.0, 0.5, 'brick', 0x5a382c));
      out.push(box(b - (b - a) * 0.18, G + 1.0, z + sz * d / 2, (b - a) * 0.36, Math.max(0.3, hh - 1.0 - r(i + 9) * 1.2), 0.5, 'brick', 0x543428));
    }
  }
  for (const sx of [-1, 1]) out.push(box(x + sx * w / 2, G, z, 0.5, h * (0.4 + 0.5 * r(7 + sx)), d, 'brick', 0x5a382c));
  out.push(box(x + w * 0.2, G, z, 0.8, h + 1.2, 0.8, 'brick', 0x4e3026));     // a chimney left standing
  out.push(box(x, G, z, w - 0.6, 0.35, d - 0.6, 'snow', 0xdfe5ea));
  return out;
}

/* the fence of barbed wire round the staff's houses: posts every 3 m and five wires (Trotsky, p. 94: «высокая изгородь из колючей
   проволоки»); its line, height and the gap for the road are ours */
function wire(): FabricPart[] {
  const out: FabricPart[] = [];
  const side = (ax: number, az: number, bx: number, bz: number) => {
    const len = Math.hypot(bx - ax, bz - az), n = Math.round(len / 3), alongX = Math.abs(bz - az) < 0.01;
    for (let i = 0; i <= n; i++) out.push(box(ax + ((bx - ax) * i) / n, G, az + ((bz - az) * i) / n, 0.12, 2.3, 0.12, 'timber', 0x4a3a2a));
    for (let k = 0; k < 5; k++) out.push(alongX
      ? box((ax + bx) / 2, G + 0.35 + k * 0.42, az, len, 0.018, 0.018, 'iron', 0x3a3a3c)
      : box(ax, G + 0.35 + k * 0.42, (az + bz) / 2, 0.018, 0.018, len, 'iron', 0x3a3a3c));
  };
  side(-FENCE_X, FENCE_Z, GATE0, FENCE_Z); side(GATE1, FENCE_Z, FENCE_X, FENCE_Z);
  side(-FENCE_X, FENCE_N, FENCE_X, FENCE_N);
  side(-FENCE_X, FENCE_N, -FENCE_X, FENCE_Z); side(FENCE_X, FENCE_N, FENCE_X, FENCE_Z);
  /* the gate's two heavier posts and the crossed beam over the way */
  for (const x of [GATE0, GATE1]) out.push(box(x, G, FENCE_Z, 0.22, 2.7, 0.22, 'timber', 0x3e3024));
  out.push(box((GATE0 + GATE1) / 2, G + 2.6, FENCE_Z, GATE1 - GATE0, 0.14, 0.14, 'timber', 0x3e3024));
  return out;
}

/* a staff motor car standing in the yard (Trotsky, p. 94: «прогулки в штабных автомобилях»); its make and colour are ours */
const CAR = { x: 4.5, z: 10.4 };
const motorCar = (): FabricPart[] => [
  box(CAR.x, G + 0.42, CAR.z, 4.2, 0.5, 1.6, 'iron', 0x4a4c40),
  box(CAR.x + 1.35, G + 0.92, CAR.z, 1.4, 0.55, 1.2, 'iron', 0x4a4c40),
  box(CAR.x - 0.5, G + 0.92, CAR.z, 2.2, 0.42, 1.55, 'cloth', 0x2a2a26),
  box(CAR.x - 1.1, G + 1.34, CAR.z, 1.0, 0.7, 1.5, 'cloth', 0x24241f),
  box(CAR.x + 0.62, G + 0.92, CAR.z, 0.05, 0.5, 1.4, 'glass', undefined, 0.1),
  ...[[-1.35, -1], [-1.35, 1], [1.4, -1], [1.4, 1]].map(([dx, s]) => box(CAR.x + dx!, G, CAR.z + s! * 0.82, 0.78, 0.78, 0.16, 'iron', 0x141414)),
  box(CAR.x + 2.12, G + 0.6, CAR.z - 0.5, 0.06, 0.2, 0.2, 'glass', undefined, 0.6),
  box(CAR.x + 2.12, G + 0.6, CAR.z + 0.5, 0.06, 0.2, 0.2, 'glass', undefined, 0.6),
];

const fabric: FabricPart[] = [
  /* the ground under snow; the trodden way from the gate to the door */
  box(0, G - 0.12, 0, 900, 0.06, 900, 'snow', 0xc9d2dc),
  box(ANTE_DOOR, G - 0.07, (ZH + FENCE_Z) / 2 + 0.3, 3.6, 0.03, FENCE_Z - ZH + 1, 'gravel', 0x8a8780),
  box((GATE0 + GATE1) / 2, G - 0.075, 34, 5.5, 0.03, 40, 'gravel', 0x8f8c84),

  /* the house: the brick walls from the yard to the eaves, the windows, the roof under snow */
  ...wallX(-ZH + TW / 2, X0, X1, TW, N_OPS, 'brick', BRICK, G, H + 0.4),
  ...wallX(ZH - TW / 2, X0, X1, TW, S_OPS, 'brick', BRICK, G, H + 0.4),
  ...wallZ(X1 - TW / 2, -ZH + TW, ZH - TW, TW, EAST_WIN.map(win), 'brick', BRICK, G, H + 0.4),
  ...wallZ(X0 + TW / 2, -ZH + TW, ZH - TW, TW, [], 'brick', BRICK, G, H + 0.4),
  box((X0 + X1) / 2, G, -ZH - 0.05, X1 - X0 + 0.2, -G + 0.05, 0.12, 'stone', 0x6a6660),
  box((X0 + X1) / 2, G, ZH + 0.05, X1 - X0 + 0.2, -G + 0.05, 0.12, 'stone', 0x6a6660),
  ...[...HALL_WIN, ...ANTE_N].flatMap((c) => windowX(c, -ZH + TW / 2, -1)),
  ...[...HALL_WIN, ...ANTE_S].flatMap((c) => windowX(c, ZH - TW / 2, 1)),
  ...EAST_WIN.flatMap((c) => windowZ(c, X1 - TW / 2, 1)),
  box((X0 + X1) / 2, H + 0.4, 0, X1 - X0 + 0.8, 0.18, 2 * ZH + 0.8, 'roof', 0x4a4440),
  { kind: 'gable', at: [(X0 + X1) / 2, H + 0.58, 0], size: [2 * ZH + 0.8, 2.6, X1 - X0 + 0.8], turn: 90, material: 'roof', tint: 0x5a524c },
  { kind: 'gable', at: [(X0 + X1) / 2, H + 2.6, 0], size: [2 * ZH * 0.32, 0.62, X1 - X0 + 0.6], turn: 90, material: 'snow', tint: 0xeef2f5 },
  box(-2.0, H + 1.2, 0.6, 0.6, 2.3, 0.6, 'brick', 0x7a4434), box(6.0, H + 1.2, -0.6, 0.6, 2.3, 0.6, 'brick', 0x7a4434),
  /* the porch: three steps down to the yard and a little roof on two posts */
  { kind: 'stair', at: [ANTE_DOOR, G, ZH + 0.6], size: [2.0, -G, 1.0], count: 3, material: 'stone', tint: 0x7a7670 },
  box(ANTE_DOOR, 3.1, ZH + 0.65, 2.6, 0.1, 1.4, 'roof', 0x4a4440),
  ...[-1, 1].map((s) => box(ANTE_DOOR + s * 1.15, G, ZH + 1.25, 0.12, 3.6 - G, 0.12, 'timber', 0x4a3a2a)),
  box(ANTE_DOOR, 0, ZH - TW / 2, 1.45, 2.85, 0.05, 'oak', 0x3a2618, undefined, 0),

  /* the rooms within: the floors, the plastered walls over a dark dado, the ceilings with a cornice */
  box((PX + IX1) / 2, -0.04, 0, IX1 - PX, 0.04, 2 * IZ, 'parquet', 0x7a5636),
  box((IX0 + PX) / 2, -0.04, 0, PX - IX0, 0.04, 2 * IZ, 'board', 0x6a4c34),
  box((IX0 + IX1) / 2, H - 0.02, 0, IX1 - IX0, 0.03, 2 * IZ, 'plaster', 0xeeeadf),
  ...wallX(-IZ - 0.03, IX0, IX1, 0.04, N_OPS, 'plaster', PLASTER, 0, H),
  ...wallX(IZ + 0.03, IX0, IX1, 0.04, S_OPS, 'plaster', PLASTER, 0, H),
  ...wallZ(IX1 + 0.03, -IZ, IZ, 0.04, EAST_WIN.map(win), 'plaster', PLASTER, 0, H),
  ...wallZ(IX0 - 0.03, -IZ, IZ, 0.04, [], 'plaster', PLASTER, 0, H),
  ...wallX(-IZ + 0.01, IX0, IX1, 0.03, N_OPS, 'oak', OAKT, 0, SILL - 0.06),
  ...wallX(IZ - 0.01, IX0, IX1, 0.03, S_OPS, 'oak', OAKT, 0, SILL - 0.06),
  ...wallZ(IX1 - 0.01, -IZ, IZ, 0.03, [], 'oak', OAKT, 0, SILL - 0.06),
  ...[-1, 1].map((s) => box((IX0 + IX1) / 2, H - 0.24, s * (IZ - 0.06), IX1 - IX0, 0.22, 0.12, 'plaster', 0xd8d0bc)),
  ...[IX0 + 0.06, IX1 - 0.06].map((x) => box(x, H - 0.24, 0, 0.12, 0.22, 2 * IZ, 'plaster', 0xd8d0bc)),
  /* the partition between the anteroom and the hall, with its wide double door */
  ...wallZ(PX, -IZ, IZ, 0.3, [{ c: 0, w: 1.9, y0: 0, y1: 3.0 }], 'plaster', PLASTER, 0, H),
  box(PX, 0, -1.0, 0.36, 3.05, 0.1, 'oak', OAKT), box(PX, 0, 1.0, 0.36, 3.05, 0.1, 'oak', OAKT), box(PX, 3.0, 0, 0.36, 0.1, 2.1, 'oak', OAKT),
  /* a tall stove of white tiles in the hall's north-west corner (heating in February: ours) */
  box(-5.45, 0, -4.6, 1.1, 3.3, 1.0, 'tile', 0xe8e4da), box(-5.45, 3.3, -4.6, 1.2, 0.14, 1.1, 'tile', 0xd8d2c4),

  /* the hall: the long table under its green cloth, the chairs on both sides */
  ...table(TX, 0, TL, TD, TOP, GREENCLOTH, 0.32),
  ...[KUHL, HOFF, ROSEN, CZER, GRATZ, HORN, CSIC, [TX - 5.6, NZ] as [number, number]].flatMap((p) => chair(p, 180)),
  ...[JOFFE, POKR, BITS, KAREL, KARAKH, ALTF, [TX + 4.6, SZ] as [number, number], [TX - 4.6, SZ] as [number, number]].flatMap((p) => chair(p, 0)),
  ...chair([TX, SZ + 0.55], 0),
  /* water carafes and glasses down the middle of the cloth (ours) */
  ...[TX - 3.4, TX - 0.6, TX + 3.0].flatMap((x) => [cyl(x, TOP, 0.05, 0.11, 0.26, 'glass'), cyl(x + 0.18, TOP, -0.08, 0.07, 0.11, 'glass'), cyl(x - 0.16, TOP, 0.12, 0.07, 0.11, 'glass')]),
  /* the stenographers' table at the east end, its two chairs, a typewriter's case on the floor beside it */
  ...table(STENO.x, STENO.z, 1.3, 0.7, TOP, 0xd8d2c0),
  ...chair([STENO.x - 0.35, STENO.z + 0.62], 0), ...chair([STENO.x + 0.35, STENO.z + 0.62], 0),
  box(STENO.x + 1.0, 0, STENO.z + 0.2, 0.5, 0.32, 0.36, 'cloth', 0x2a2420),
  /* the side table by the north-east window, where the line's apparatus stands */
  ...table(SIDE.x, SIDE.z, 0.9, 0.6, TOP),
  /* a map case on an easel-stand behind the Central Powers' chairs */
  ...[-0.85, 0.85].map((dx) => box(4.2 + dx, 0, -4.92, 0.07, 2.5, 0.07, 'oak', OAKT)),
  box(4.2, 1.05, -4.9, 1.9, 1.35, 0.04, 'board', 0x3a2a1e), box(4.2, 1.1, -4.87, 1.8, 1.25, 0.01, 'paper', 0xe6dcc0),
  /* the anteroom: the coat rack along its west wall with greatcoats on the pegs, a bench, a side table */
  box(IX0 + 0.12, 1.75, 0, 0.06, 0.12, 6.0, 'oak', OAKT),
  ...[-2.6, -1.6, -0.8, 0.2, 1.2, 2.0, 2.7].map((z, i) => box(IX0 + 0.28, 0.55, z, 0.26, 1.2, 0.5, 'cloth', [0x5a5a48, 0x6a6650, 0x3a3a34, 0x585844][i % 4])),
  ...table(ANTE_T.x, ANTE_T.z, 1.0, 0.6, TOP),

  /* the yard: the fence of barbed wire, a woodpile against the house's west end, the staff car */
  ...wire(),
  ...motorCar(),

  /* beyond the fence: the burnt town (Trotsky, p. 94: «Город был сожжен…») — roofless brick shells, a chimney left standing */
  ...ruin(-22, 26, 12, 9, 6.5, 1), ...ruin(-4, 30, 10, 8, 5.5, 2), ...ruin(14, 27, 14, 9, 7.5, 3),
  ...ruin(34, 33, 11, 8, 6, 4), ...ruin(-40, 36, 13, 9, 7, 5), ...ruin(24, 58, 16, 10, 8, 6), ...ruin(-18, 62, 14, 10, 7, 7),
  ...ruin(-48, -6, 10, 12, 6, 8), ...ruin(46, -2, 12, 10, 6.5, 9), ...ruin(-6, -38, 16, 10, 7.5, 10),
  /* the siding with three cars of the delegations' trains */
  ...rails(RAIL_Z, -40, 110), ...carBody(36, RAIL_Z, [-2, -1, 1]), ...carBody(57, RAIL_Z, [0, 2, 3]), ...carBody(78, RAIL_Z, []),
];

const clutter: Scatter[] = [
  { kind: 'chandelier', at: [[-1.4, 0, 0, H - 0.08], [2.2, 0, 0, H - 0.08], [5.8, 0, 0, H - 0.08], [-10.3, 0, 0, H - 0.08]], scale: 0.8,
    note: ours('Электрические лампы над столом.', 'Заседание шло вечером — с 5 ч 53 мин до 6 ч 50 мин (стенограмма, 1920, с. 205, 210), в феврале уже в темноте. Как был освещён зал, никто из прочитанных не пишет: люстры — наше допущение.',
      at('mp1920', 'с. 205, 210')) },
  { kind: 'lantern', at: [[ANTE_DOOR - 1.6, ZH + 1.6, 0, G], [ANTE_DOOR + 1.6, ZH + 1.6, 0, G], [GATE0 - 0.6, FENCE_Z - 0.6, 0, G], [GATE1 + 0.6, FENCE_Z - 0.6, 0, G], [-24, 10, 0, G], [20, 10, 0, G], [8, 8.2, 0, G]],
    note: ours('Фонари у крыльца и у ворот.', 'Ночное освещение двора штаба не описано; число, места и вид фонарей наши.') },
  { kind: 'woodpile', at: [[-17.4, 2.0, 90, G], [-17.4, -2.2, 90, G], [-19, 9.5, 0, G]],
    note: ours('Дрова у стены дома.', 'Мелочь штабного двора зимой, наше допущение: печей и топлива источники не описывают.') },
  { kind: 'crate', at: [[13.2, 8.6, 10, G], [13.9, 9.4, -20, G], [13.4, 9.0, 40, G - 0.0]],
    note: ours('Ящики у восточного торца.', 'Мелочь штабного двора, наше допущение.') },
  { kind: 'barrel', at: [[-14.6, 7.8, 0, G], [-15.3, 8.4, 0, G]],
    note: ours('Бочки у крыльца.', 'Мелочь штабного двора, наше допущение.') },
  { kind: 'bench', at: [[-12.6, -IZ + 0.35, 0, 0]],
    note: ours('Скамья в передней.', 'Передняя с вешалкой — Троцкий, «Моя жизнь», т. 2, с. 91; скамья — наша.', at('trotsky1930', 'с. 91')) },
];

const CZ_UNIFORM = 'Мундир упрощён: серо-зелёное сукно без погон, орденов и шитья; лицо — своё, ни с кого не списано (записи в полосе «Портреты» нет). ';
const SUITS = 'Тёмный пиджачный костюм 1910-х годов — облик, не сверенный по описанию; лицо — своё, ни с кого не списано (записи в полосе «Портреты» нет). ';
const SOLDIER = 'Германский солдат: шинель и фуражка — общий облик зимы 1918 года; каски, ремней и винтовки фигура не передаёт. ';

export const brest1918: RoomScene = {
  schemaVersion: '2.18',
  id: 'brest-1918',
  place: 'Брест-Литовск',
  title: 'Брест-Литовск: ни мира, ни войны',
  year: 1918,
  date: '1918-02-10',
  hour: 18.15,
  lat: 52.0833,
  lng: 23.654,
  north: 0,
  calendar: 'julian',
  dateLine: '28 января (10 февраля) 1918 года, шестой час вечера',
  person: { name: 'Л. Д. Троцкий', life: 'нарком по иностранным делам, председатель советской делегации в Брест-Литовске' },
  lede: yes('Брест-Литовск, 28 января (10 февраля) 1918 года, вечер. В штабе германского фронта Троцкий оглашает: Россия выходит из войны, но мира на этих условиях не подпишет.',
    at('mp1920', 'с. 205, 207—208'), at('trotsky1930', 'с. 94')),
  spaces: [
    { id: 'hall', name: 'Зал заседаний', kind: 'interior', bounds: [PX + 0.4, IX1 - 0.35, -IZ + 0.35, IZ - 0.35], ceiling: H - 0.05,
      blocks: [[TX - TL / 2 - 0.1, TX + TL / 2 + 0.1, -TD / 2 - 0.1, TD / 2 + 0.1], [STENO.x - 0.75, STENO.x + 0.75, STENO.z - 0.45, STENO.z + 0.45],
        [SIDE.x - 0.55, SIDE.x + 0.55, -IZ, SIDE.z + 0.4], [-6.0, -4.85, -IZ, -4.05], [2.9, 5.5, -IZ, -4.75]],
      eye: [6.3, 1.7, -3.75], aim: [1.7, 1.15, 1.3], fov: 58,
      doors: [{ to: 'ante', at: [PX + 0.6, 0], label: 'В переднюю' }] },
    { id: 'ante', name: 'Передняя с вешалкой', kind: 'interior', bounds: [IX0 + 0.75, PX - 0.35, -IZ + 0.35, IZ - 0.35], ceiling: H - 0.05,
      blocks: [[-13.85, -11.35, -IZ, -IZ + 0.62], [ANTE_T.x - 0.55, ANTE_T.x + 0.55, -IZ, ANTE_T.z + 0.4]],
      eye: [-7.2, 1.7, 3.2], aim: [-13.0, 1.3, -0.6], fov: 62,
      doors: [{ to: 'hall', at: [PX - 0.6, 0], label: 'В зал заседаний' }, { to: 'yard', at: [ANTE_DOOR, IZ - 0.6], label: 'На крыльцо, во двор' }] },
    { id: 'yard', name: 'Двор штаба за проволокой', kind: 'yard', floor: G, bounds: [-FENCE_X + 0.8, FENCE_X - 0.8, ZH + 0.5, FENCE_Z - 0.6], ceiling: 40,
      blocks: [[CAR.x - 2.3, CAR.x + 2.3, CAR.z - 1.0, CAR.z + 1.0], [ANTE_DOOR - 1.3, ANTE_DOOR + 1.3, ZH, ZH + 1.35], [12.6, 14.6, 8.0, 10.0]],
      eye: [16.5, G + 1.7, 12.6], aim: [-4.0, G + 2.2, 6.0], fov: 58,
      doors: [{ to: 'ante', at: [ANTE_DOOR, ZH + 1.7], label: 'В дом, в переднюю' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'brest', items: [
      { type: 'town', bearing: [120, 250], distance: [900, 2400], base: G, count: 26, seed: 31, height: [3, 6] },
      { type: 'ground', bearing: [0, 360], distance: [250, 3000], base: G, tint: 0xc4ccd6 },
    ] }],
    measure: ours('Кроме нескольких зданий германского штаба в стороне от старого города, Брест-Литовска «собственно не существовало более». Вокруг штаба — высокая колючая изгородь.',
      'Троцкий, «Моя жизнь», т. 2, с. 94 (сверено по снимку л. 97); Иоффе: переговоры «ведутся в совершенно изолированной крепости, в главной квартире Восточного фронта» (Мирные переговоры, 1920, примеч., л. 299 копии). Чернин жил «quite close to the officers\' casino» (1919, p. 222). Обмеров здания и зала нет: дом, зал, передняя, окна и мебель — наши.',
      at('trotsky1930', 'с. 94'), at('mp1920', 'примеч. А. А. Иоффе, л. 296, 299 копии'), at('czernin1919', 'p. 222')),
    reconstructed: [
      'Кирпичный одноэтажный дом штаба 26 × 12 м, зал 16,6 × 10,8 м с потолком 4,4 м, передняя у его западного конца — наше допущение: в каком здании и в каком зале шли заседания, прочитанные источники не называют.',
      'Чернин пишет, что жил рядом с офицерским собранием (officers\' casino, 1919, p. 222); заседали ли в нём, он не говорит. Советская делегация жила «в отведенных нам бывших офицерских бараках» (Сокольников, 1920, л. 25 копии).',
      'Длинный стол под зелёным сукном, стулья, графины, столик стенографисток, изразцовая печь, люстры и стойка с картой — наши; что стол заседаний был «общим», с одной стороной против другой, — Троцкий: «заседать за общим дипломатическим столом» (с. 93).',
      'Рассадка наша: стенограмма называет председателя — Кюльмана (с. 205) — и тех, кто говорил (Гофман, Троцкий, Грац), но не места.',
      'Передняя с вешалкой — по Троцкому (с. 91: «В передней у вешалки я столкнулся с Кюльманом»); её вид наш.',
      'Колючая изгородь вокруг зданий штаба — по Троцкому (с. 94); её линия, высота, ворота, фонари и часовые наши.',
      'Надпись на изгороди Троцкий приводит по-русски (с. 94); на каком языке и как она была написана, он не говорит: табличка наша.',
      'Штабной автомобиль — по Троцкому (с. 94: «прогулки в штабных автомобилях»); марка, цвет и место во дворе наши.',
      'Сгоревший город за проволокой — по Троцкому (с. 94); число, места и вид развалин наши, плана Бреста 1918 года мы не читали. Направление на станцию и вагоны на запасном пути — допущение: Чернин приехал на станцию и первую ночь провёл в поезде (1919, p. 219, 222).',
      'Снег и мороз — по дате и широте: погоды 10 февраля 1918 года в Бресте прочитанные источники не записали.',
      'Час: заседание политической комиссии открылось «в 5 час. 53 мин. пополудни» и закрылось «в 6 час. 50 мин.» (стенограмма, с. 205, 210); по какому времени — германскому или местному — стенограмма не говорит. Сцена стоит около 18:10.',
    ],
  },
  items: [
    {
      id: 'zayavlenie', name: 'Заявление делегации', shape: 'petr-letter', space: 'hall', at: [TX - 0.05, TOP + 0.006, TD / 2 - 0.28], turn: 4, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Троцкий читает: «Мы выходим из войны, но мы вынуждены отказаться от подписания мирного договора».',
        at('mp1920', 'с. 208 (сверено по снимку л. 255)')),
      detail: yes('Затем он передаёт «письменное и подписанное заявление»: Россия объявляет состояние войны с Германией, Австро-Венгрией, Турцией и Болгарией прекращённым и отдаёт приказ о полной демобилизации. Подписи: Л. Троцкий, А. Иоффе, М. Покровский, А. Биценко, В. Карелин. Англоязычный мир узнал текст по сообщению советского радио.',
        at('mp1920', 'с. 207—208'), at('proceedings1918', 'p. 171—172')),
      action: { verb: 'Огласить заявление', done: '«Мы выходим из войны…»', states: 2 },
    },
    {
      id: 'karta', name: 'Карта линии Гофмана', shape: 'map', space: 'hall', at: [TX + 1.6, TOP + 0.006, 0.05], turn: -6, feel: 'paper', lenses: ['science', 'history'],
      caption: once('Днём спорили о границе по линии генерала Гофмана. Покровский возражал по немецкой же карте: в этих уездах большинство — белорусы.',
        'Подкомиссия по территориальным вопросам 10 февраля (стенограмма, 1920, с. 203—205). Лежала ли карта на столе вечером, стенограмма не говорит: лист на столе — наш.',
        at('mp1920', 'с. 203—205')),
      detail: yes('Карта, по словам Покровского, издана Генеральным штабом германской армии и «напечатана в типографии Главнокомандующего Восточным фронтом». Гофман: «на основании статистических данных все можно доказать». Подкомиссия разошлась в 4 ч 50 мин: соглашение «не достигнуто».',
        at('mp1920', 'с. 203—205')),
      action: { verb: 'Развернуть карту', done: 'Линия, предложенная Гофманом', states: 2 },
    },
    {
      id: 'provod', name: 'Прямой провод', shape: 'telephone', space: 'hall', at: [SIDE.x, TOP, SIDE.z], turn: 160, feel: 'metal', lenses: ['science', 'history'],
      caption: yes('«В настоящее время мы связаны прямым проводом с Петроградом», — отвечает Троцкий на вопрос Кюльмана, как теперь сноситься.',
        at('mp1920', 'с. 210')),
      detail: once('Переговоры «по Юзу» — телеграфному аппарату Хьюза — считались защищёнными, но делегация полагала, что немцы читают её переписку. Провод «нередко отказывался служить» — то ли от поломок, то ли от «мнимых повреждений».',
        'Троцкий, «Моя жизнь», т. 2, с. 94, 113. Телефонного аппарата в зале источники не называют: телефон на столике стоит за линию связи, формы аппарата Юза в наборе нет.',
        at('trotsky1930', 'с. 94, 113')),
      action: { verb: 'Вызвать Петроград', done: 'Линия на Смольный', states: 2 },
    },
    {
      id: 'mandat', name: 'Полномочия делегации', shape: 'smolny-card', space: 'hall', at: [TX - 2.3, TOP + 0.006, TD / 2 - 0.3], turn: -10, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('«Мы исчерпали все те полномочия, какие мы имеем», — и делегация уезжает в Петроград обсуждать ответ с правительством.',
        at('mp1920', 'с. 210')),
      detail: once('Полномочия делегаций предъявляли и признавали с первого заседания в Брест-Литовске, ещё на переговорах о перемирии в декабре 1917 года. Текста полномочий делегации Троцкого мы не читали: карточка на столе — наша.',
        'Proceedings, 1918, p. 14: «Credentials were presented and recognized by the Russian representatives» (переговоры о перемирии); слова Троцкого — стенограмма, с. 210.',
        at('proceedings1918', 'p. 14'), at('mp1920', 'с. 210')),
      action: { verb: 'Раскрыть полномочия', done: 'Полномочия исчерпаны', states: 2 },
    },
    {
      id: 'stenogramma', name: 'Стенограмма заседания', shape: 'fili-journal', space: 'hall', at: [STENO.x - 0.1, TOP + 0.006, STENO.z], turn: 180, feel: 'paper', lenses: ['art', 'history'],
      caption: yes('Стенографистки из старого штата Государственной думы записывают заседание. Заседание открылось в 5 ч 53 мин и закрылось в 6 ч 50 мин.',
        at('trotsky1930', 'с. 95, 97'), at('mp1920', 'с. 205, 210')),
      detail: yes('«Переводчик переводил. Стенографистки записывали. Прения тянулись без конца», — вспоминал Троцкий. Полный текст стенограмм Наркоминдел издал в 1920 году под редакцией А. А. Иоффе, с предисловием Троцкого.',
        at('trotsky1930', 'с. 97'), at('mp1920', 'титульный лист (л. 4 копии)')),
      action: { verb: 'Открыть стенограмму', done: '«Заседание открывается в 5 час. 53 мин.»', states: 2 },
    },
    {
      id: 'portfel', name: 'Портфель Гофмана', shape: 'smolny-bundle', space: 'hall', at: [HOFF[0] + 0.05, TOP + 0.006, -TD / 2 + 0.3], turn: 12, feel: 'paper', lenses: ['history', 'art'],
      caption: once('14 января Гофман явился с портфелем, «битком набитым русскими газетами»: генерал свободно читал по-русски.',
        'Троцкий, «Моя жизнь», т. 2, с. 98; был ли портфель при Гофмане 10 февраля, не сказано: на столе — наше допущение.',
        at('trotsky1930', 'с. 98')),
      detail: yes('Короткими фразами, «не то огрызаясь, не то командуя», генерал обвинял большевиков в подавлении свободы слова. Кюльман спрашивал, желает ли он ещё высказаться; Гофман отвечал: «нет, довольно!» — и гневно глядел в окно.',
        at('trotsky1930', 'с. 98—99')),
      action: { verb: 'Развязать газеты', done: 'Русские газеты в портфеле', states: 2 },
    },
    {
      id: 'telegramma', name: 'Телеграмма императора Карла', shape: 'tol-letter', space: 'hall', at: [CZER[0], TOP + 0.006, -TD / 2 + 0.3], turn: 170, feel: 'paper', lenses: ['history', 'society'],
      caption: once('Из придворного поезда, 9 февраля: император Карл «глубоко тронут и обрадован» миром с Украиной и благодарит Чернина.',
        'Чернин приводит телеграмму в книге «In the World War» (1919, p. 249—250), перевод редакции; был ли бланк при нём на заседании 10 февраля — наше допущение.',
        at('czernin1919', 'p. 249—250')),
      detail: yes('Мир с Украинской Центральной радой подписали накануне. Для Чернина это «первый мир в этой ужасной войне»; Троцкий в тот же день был, по словам Граца, «очень подавлен» (перевод редакции).',
        at('czernin1919', 'p. 249')),
    },
    {
      id: 'gazeta', name: 'Газета для пленных', shape: 'newspaper', space: 'ante', at: [ANTE_T.x, TOP, ANTE_T.z], turn: 30, feel: 'paper', lenses: ['art', 'society'],
      caption: yes('Немецкие газеты на русском языке раздают пленным и на фронте. «Как-раз сегодня» Троцкий читал в них о восстаниях против Советов.',
        at('mp1920', 'с. 206')),
      detail: yes('Газету генерала Гофмана Троцкий называет «Вестником». В ответ делегация выпустила воззвание к немецким солдатам — о Карле Либкнехте и Розе Люксембург.',
        at('trotsky1930', 'с. 89—90')),
      action: { verb: 'Развернуть газету', done: 'Газета для военнопленных', states: 2 },
    },
    {
      id: 'tablichka', name: 'Надпись на проволоке', shape: 'smolny-sign', space: 'yard', at: [-15.33, G + 1.45, FENCE_Z - 0.063], feel: 'paper', lenses: ['society', 'history'],
      caption: yes('На колючей изгороди вокруг штаба: «Застигнутый здесь русский будет застрелен». Это относилось к пленным.',
        at('trotsky1930', 'с. 94 (сверено по снимку л. 97)')),
      detail: yes('«Я спрашивал себя, относится ли надпись так же и ко мне — мы были наполовину в плену, — и поворачивал назад», — вспоминал Троцкий свои утренние прогулки в Бресте.',
        at('trotsky1930', 'с. 94')),
    },
  ],
  quest: {
    title: 'Как Россия вышла из войны без мира',
    steps: [
      { prompt: 'О чём спорили днём? Разверните карту на середине стола.', need: { item: 'karta', state: 1 },
        reveal: yes('Грац докладывает: подкомиссия, «не придя ни к какому соглашению» о границе, закончила работу. Кюльман просит Троцкого высказаться.', at('mp1920', 'с. 207')) },
      { prompt: 'Огласите заявление делегации — лист у места Троцкого.', need: { item: 'zayavlenie', state: 1 },
        reveal: yes('«Мы не можем освящать насилия». Кюльман отвечает: без мира перемирие теряет смысл, и по его истечении война возобновится.', at('mp1920', 'с. 208—209')) },
      { prompt: 'Как теперь сноситься с Петроградом? Вызовите его по прямому проводу у северной стены.', need: { item: 'provod', state: 1 },
        reveal: yes('Делегация возвращается домой. В 6 ч 50 мин Кюльман закрывает заседание, «оставляя за собой право на дальнейшие решения».', at('mp1920', 'с. 210')) },
    ],
    finale: yes('Наутро Чернин записал в дневнике: «Троцкий отказывается подписать. Война кончена, но мира нет».',
      at('trotsky1930', 'с. 113 (перевод дневника Чернина)'), at('czernin1919', 'p. 250')),
  },
  eggs: [
    { id: 'sapog', item: 'portfel', title: 'Сапог на столе',
      reveal: once('Генерал Гофман, пишет Троцкий, «несколько раз клал свой солдатский сапог на стол»: этот сапог он считал «единственной серьезной реальностью» переговоров.',
        'Только у Троцкого («Моя жизнь», т. 2, с. 98); у Чернина в прочитанных страницах этого нет.', at('trotsky1930', 'с. 98')) },
    { id: 'veshalka', item: 'gazeta', title: 'Встреча у вешалки',
      reveal: yes('Здесь, в передней у вешалки, Троцкий впервые столкнулся с Кюльманом. Тот сказал, что «очень рад»: лучше иметь дело с господином, чем с его посланцем.',
        at('trotsky1930', 'с. 91')) },
    { id: 'biblioteka', item: 'telegramma', title: 'Библиотека в Вене',
      reveal: yes('Чернин мимоходом предложил прислать Троцкому его библиотеку, оставшуюся в Вене, — и тут же попросил за двух австрийских пленных. Получив книги, Троцкий отдал их научному учреждению.',
        at('trotsky1930', 'с. 92—93'), at('czernin1919', 'p. 235')) },
  ],
  horizon: {
    then: yes('Брест-Литовск зимой 1918 года — крепость и главная квартира германского Восточного фронта. Город сожгли при отступлении царские войска; уцелели здания штаба.',
      at('trotsky1930', 'с. 94'), at('mp1920', 'примеч. А. А. Иоффе, л. 299 копии')),
    today: {
      ...yes('Сегодня школа изучает Брестский мир в рамке Историко-культурного стандарта — как часть Великой российской революции 1917—1922 годов.',
        at('bogdanova', 'заглавие', 'S')),
      asof: '2017',
    },
    vector: {
      forecast: yes('Делегация уезжала под впечатлением, что немцы наступать не будут. «А не обманут ли они нас?» — спрашивал всё же Ленин.',
        at('trotsky1930', 'с. 115')),
      outcome: yes('С 12 часов 18 февраля Германия сочла себя в войне с Россией. 3 марта в 5 ч 50 мин вечера мир подписали; 9 ноября 1918 года германскую монархию смела революция.',
        at('trotsky1930', 'с. 115'), at('mp1920', 'с. 268 (примеч. А. А. Иоффе, л. 321 копии)')),
    },
  },
  sametime: [
    { id: 'ukraina', date: '1918-02-09', place: 'Брест-Литовск',
      line: yes('Накануне Центральные державы подписали мир с делегацией Украинской Центральной рады — для Чернина «первый мир в этой ужасной войне».', at('czernin1919', 'p. 249')) },
    { id: 'montreux', date: '1918-02-12', place: 'Монтрё, Швейцария',
      line: yes('Скшинский доносит Чернину: во Франции сомневаются, «достаточно ли здорова» Австрия, и решили подождать. Чернин винит в этом беспорядки в Вене.', at('czernin1919', 'p. 250')) },
    { id: 'zinoviev', date: '1918-02-11', place: 'Петроград',
      line: yes('Назавтра Зиновьев в Петроградском совете называет выход, найденный делегацией, «единственно правильным»; резолюцию принимают против одного голоса.', at('trotsky1930', 'с. 113—114')) },
    { id: 'payok', date: '1918-01-31', place: 'Петроград',
      line: yes('Совнарком извещает: хлебный паёк поднимут с четверти фунта до полуфунта в день (около 200 г), но только с 21 января (3 февраля).', at('decrees1', 'с. 369', 'S')) },
    { id: 'blok', date: '1918-01', place: 'Петроград',
      line: yes('Блок пишет «Двенадцать»: «Чёрный вечер. Белый снег. Ветер, ветер!» — и плакат на канате «Вся власть Учредительному Собранию!»', at('blok1920', 'гл. 1, л. 6 копии; дата — л. 35')) },
    { id: 'kalendar', date: '1918-02-14', place: 'Петроград',
      line: yes('Через четыре дня декрет отменит юлианский календарь: «Первый день после 31 января сего года считать не 1 февраля, а 14 февраля».', at('decrees1', 'с. 404', 'S')) },
  ],
  sound: [
    { id: 'quill', space: 'hall', gain: 0.18, note: once('Шорох карандашей стенографисток.', '«Стенографистки записывали» — Троцкий, «Моя жизнь», т. 2, с. 97; звук синтезирован.', at('trotsky1930', 'с. 97')) },
    { id: 'clock', space: 'hall', gain: 0.12, note: ours('Тиканье часов в зале.', 'Стенограмма отмечает время до минуты (с. 205, 210); часов в зале никто не описал; звук синтезирован.', at('mp1920', 'с. 205, 210')) },
    { id: 'steps', space: 'yard', gain: 0.22, note: ours('Шаги часового по снегу.', 'Караул у штаба — допущение: колючую изгородь описывает Троцкий (с. 94), часовых — нет; звук синтезирован.', at('trotsky1930', 'с. 94')) },
    { id: 'wind', space: 'yard', gain: 0.28, note: ours('Зимний ветер над сгоревшим городом.', 'Погоды 10 февраля 1918 года источники не записали; ветер — по зиме и широте; звук синтезирован.') },
  ],
  people: [
    /* the Soviet delegation along the south side */
    { id: 'trotsky', space: 'hall', dress: 'suit-1917', pose: 'read', at: TROT, turn: 0, palette: [0x24232a, 0x1e1d22, 0xe2ded2], height: 1.74,
      note: yes('Л. Д. Троцкий, нарком по иностранным делам, председатель советской делегации, читает заявление стоя. Облик — по записи полосы «Портреты»; читал ли он стоя, стенограмма не говорит.',
        at('mp1920', 'с. 207—208'), at('trotsky1930', 'с. 93')) },
    { id: 'joffe', space: 'hall', dress: 'suit-1917', pose: 'sit', at: JOFFE, turn: 0, palette: [0x2c2a28, 0x232120, 0xd8d4c8], height: 1.72,
      note: yes(SUITS + 'А. А. Иоффе, член делегации; в декабре 1917 года он её возглавлял. Его подпись — вторая под заявлением.', at('mp1920', 'л. 70 копии; с. 208'), at('czernin1919', 'p. 220')) },
    { id: 'pokrovsky', space: 'hall', dress: 'suit-1917', pose: 'sit', at: POKR, turn: 0, palette: [0x34322c, 0x2a2824, 0xdcd8cc], height: 1.68,
      note: yes(SUITS + 'Историк М. Н. Покровский, член делегации: днём в подкомиссии он спорил с Гофманом о границе по немецкой карте.', at('mp1920', 'л. 70 копии; с. 203—205, 208')) },
    { id: 'bitsenko', space: 'hall', dress: 'dress-1917', pose: 'sit', at: BITS, turn: 0, palette: [0x2a2a2e, 0x232326, 0xd0ccc0], height: 1.6,
      note: yes('А. А. Биценко, член делегации от левых эсеров. Чернин видел её в декабре «extremely quiet and reserved» (перевод редакции: «чрезвычайно тихой и сдержанной»). Лицо своё, ни с кого не списано: записи в полосе «Портреты» нет.',
        at('mp1920', 'л. 70 копии; с. 208'), at('czernin1919', 'p. 220')) },
    { id: 'karelin', space: 'hall', dress: 'suit-1917', pose: 'sit', at: KAREL, turn: 0, palette: [0x3a3630, 0x2c2a26, 0xd6d2c6], height: 1.75,
      note: yes(SUITS + 'В. А. Карелин, член делегации от левых эсеров; его подпись — последняя под заявлением.', at('mp1920', 'л. 70 копии; с. 208')) },
    { id: 'karakhan', space: 'hall', dress: 'suit-1917', pose: 'write', at: KARAKH, turn: 0, palette: [0x262428, 0x1f1e22, 0xe0dcd0], height: 1.76,
      note: yes(SUITS + 'Л. М. Карахан, секретарь делегации, ведёт записи.', at('mp1920', 'л. 70 копии')) },
    { id: 'altfater', space: 'hall', dress: 'suit-1917', pose: 'sit', at: ALTF, turn: 0, palette: [0x1c2030, 0x181a24, 0xd8d4c8], height: 1.74,
      note: once('Контр-адмирал В. М. Альтфатер, военный консультант делегации; днём в подкомиссии он уточнял о Виленской губернии. Мундир — тёмно-синий, упрощённый; лицо своё, ни с кого не списано.',
        'Состав — стенограмма, л. 70 копии; реплика — с. 203. Был ли он на вечернем заседании, стенограмма не говорит.', at('mp1920', 'л. 70 копии; с. 203')) },
    /* the Central Powers along the north side */
    { id: 'kuhlmann', space: 'hall', dress: 'suit-1917', pose: 'sit', at: KUHL, turn: 180, palette: [0x222024, 0x1c1b1e, 0xe8e4da], height: 1.8,
      note: yes(SUITS + 'Статс-секретарь Р. фон Кюльман, глава германской делегации, председательствует. «Кюльман был головою выше Чернина», — писал Троцкий.', at('mp1920', 'л. 71 копии; с. 205'), at('trotsky1930', 'с. 90')) },
    { id: 'hoffmann', space: 'hall', dress: 'suit-1917', pose: 'sit', at: HOFF, turn: 180, palette: [0x5e6250, 0x4a4c40, 0x5e6250], height: 1.78,
      note: yes(CZ_UNIFORM + 'Генерал-майор М. Гофман, начальник штаба Восточного фронта, член германской делегации; вечером он первым заявил протест — о русских войсках в Финляндии.', at('mp1920', 'л. 71 копии; с. 206'), at('czernin1919', 'p. 219')) },
    { id: 'rosenberg', space: 'hall', dress: 'suit-1917', pose: 'sit', at: ROSEN, turn: 180, palette: [0x2e2c2a, 0x262422, 0xe0dcd0], height: 1.72,
      note: once(SUITS + 'Посланник Ф. фон Розенберг, германская делегация; днём он объяснял в подкомиссии условия для Курляндии и Литвы.',
        'Состав — стенограмма, л. 71 копии; подкомиссия — с. 202. Был ли он вечером, стенограмма не говорит.', at('mp1920', 'л. 71 копии; с. 202')) },
    { id: 'horn', space: 'hall', dress: 'suit-1917', pose: 'sit', at: HORN, turn: 180, palette: [0x1a1e2a, 0x161820, 0xd8d4c8], height: 1.76,
      note: once('Капитан I ранга Горн, морской эксперт германской делегации. Тёмно-синий мундир упрощён; лицо своё, ни с кого не списано.',
        'Состав — стенограмма, л. 71 копии; Сокольников (1920, л. 22 копии) называет его «морской капитан Горн». Место за столом и присутствие вечером — наши.', at('mp1920', 'л. 71 копии'), at('sokolnikov1920', 'л. 22 копии')) },
    { id: 'czernin', space: 'hall', dress: 'suit-1917', pose: 'sit', at: CZER, turn: 180, palette: [0x262426, 0x1f1d20, 0xe4e0d6], height: 1.86,
      note: once(SUITS + 'Граф О. Чернин, министр иностранных дел Австро-Венгрии, глава её делегации.',
        'Состав — стенограмма, л. 71 копии. Дневник Чернина в Бресте — 8 и 11 февраля (1919, p. 249—250); о самом заседании 10 февраля он не пишет, стенограмма его реплик не содержит: присутствие — наше допущение.', at('mp1920', 'л. 71 копии'), at('czernin1919', 'p. 249—250')) },
    { id: 'gratz', space: 'hall', dress: 'suit-1917', pose: 'sit', at: GRATZ, turn: 180, palette: [0x302e2c, 0x262422, 0xdcd8cc], height: 1.7,
      note: yes(SUITS + 'Директор департамента д-р Грац, австро-венгерская делегация: он вёл подкомиссию по границе и докладывает, что соглашения нет.', at('mp1920', 'л. 71 копии; с. 205, 207')) },
    { id: 'csicserics', space: 'hall', dress: 'suit-1917', pose: 'sit', at: CSIC, turn: 180, palette: [0x6a6c5a, 0x50523e, 0x6a6c5a], height: 1.74,
      note: once(CZ_UNIFORM + 'Фельдмаршал-лейтенант фон Чичерич, военный эксперт австро-венгерской делегации.',
        'Состав — стенограмма, л. 71 копии; Чернин ехал с ним в Брест в декабре (1919, p. 219). Присутствие 10 февраля и место — наши.', at('mp1920', 'л. 71 копии'), at('czernin1919', 'p. 219')) },
    /* the interpreter, the stenographers, the orderlies */
    { id: 'interpreter', space: 'hall', dress: 'suit-1917', pose: 'talk', at: [7.95, -0.35], turn: facing([7.95, -0.35], [TX, 0]), palette: [0x3a3834, 0x2e2c28, 0xe0dcd0], height: 1.7,
      note: once('Переводчик у края стола.', 'Троцкий: «Переводчик переводил» («Моя жизнь», т. 2, с. 97); кто переводил 10 февраля и где стоял, не сказано. Лицо своё.', at('trotsky1930', 'с. 97')) },
    { id: 'steno-1', space: 'hall', dress: 'dress-1917', pose: 'write', at: [STENO.x - 0.35, STENO.z + 0.62], turn: 0, palette: [0x2a2a30, 0x242428, 0xe6e2d6], height: 1.62,
      note: once('Стенографистка советской делегации.', 'Троцкий: с делегацией было «несколько хороших стенографисток из старого штата Государственной Думы» (с. 95); «Стенографистки записывали» (с. 97). Имена не названы; платье и место — наши.', at('trotsky1930', 'с. 95, 97')) },
    { id: 'steno-2', space: 'hall', dress: 'dress-1917', pose: 'write', at: [STENO.x + 0.35, STENO.z + 0.62], turn: 0, palette: [0x3a2e2a, 0x2c2422, 0xe2ddd0], height: 1.66,
      note: once('Вторая стенографистка.', 'Троцкий, «Моя жизнь», т. 2, с. 95, 97; имена не названы; платье и место — наши.', at('trotsky1930', 'с. 95, 97')) },
    { id: 'orderly', space: 'hall', dress: 'greatcoat-1917', pose: 'stand', at: [-5.3, 1.9], turn: facing([-5.3, 1.9], [TX, 0]), palette: [0x6a6c5c, 0x54564a, 0x3a3428], height: 1.75,
      note: once(SOLDIER + 'Солдат-вестовой у двери зала.', 'Троцкий: «Прислуживали немецкие солдаты. Мы были для них вестниками мира, и они глядели на нас с надеждой» (с. 94); в зале заседаний ли — не сказано.', at('trotsky1930', 'с. 94')) },
    { id: 'adjutant', space: 'hall', dress: 'greatcoat-1917', pose: 'stand', at: [6.4, -4.55], turn: facing([6.4, -4.55], [TX, 0]), palette: [0x707262, 0x585a4c, 0x2a2420], height: 1.8,
      note: ours('Германский офицер у стойки с картой.', 'Кто стоял в зале, кроме делегаций, стенограмма не записывает; офицер штаба — наше допущение. ' + CZ_UNIFORM, at('mp1920', 'с. 205')) },
    { id: 'garderob', space: 'ante', dress: 'greatcoat-1917', pose: 'work', at: [-13.2, 1.6], turn: -90, palette: [0x666858, 0x505244, 0x34302a], height: 1.72,
      note: once(SOLDIER + 'Солдат при вешалке.', 'Передняя у вешалки — Троцкий (с. 91); прислуживали немецкие солдаты (с. 94); солдат при вешалке — наш.', at('trotsky1930', 'с. 91, 94')) },
    /* the yard: the sentries at the gate, a patrol along the wire, the driver, a soldier with firewood */
    { id: 'sentry-1', space: 'yard', dress: 'greatcoat-1917', pose: 'stand', at: [GATE0 + 0.7, FENCE_Z - 1.0], turn: 180, depth: -G, palette: [0x62645a, 0x4c4e44, 0x2c2a24], height: 1.78,
      note: ours(SOLDIER + 'Часовой у ворот.', 'Караул у ворот колючей изгороди — допущение; изгородь — Троцкий, с. 94.', at('trotsky1930', 'с. 94')) },
    { id: 'sentry-2', space: 'yard', dress: 'greatcoat-1917', pose: 'stand', at: [GATE1 - 0.7, FENCE_Z - 1.0], turn: 180, depth: -G, palette: [0x5e6056, 0x4a4c42, 0x302c26], height: 1.74,
      note: ours(SOLDIER + 'Второй часовой у ворот.', 'Допущение, как у первого.', at('trotsky1930', 'с. 94')) },
    { id: 'patrol', space: 'yard', dress: 'greatcoat-1917', pose: 'walk', at: [16, FENCE_Z - 1.4], path: [[16, FENCE_Z - 1.4], [28, FENCE_Z - 1.4], [28, 8], [16, 8]], depth: -G, palette: [0x666a5c, 0x50544a, 0x2a2822], height: 1.8,
      note: ours(SOLDIER + 'Дозорный вдоль проволоки.', 'Обход изгороди — наше допущение; изгородь — Троцкий, с. 94.', at('trotsky1930', 'с. 94')) },
    { id: 'driver', space: 'yard', dress: 'worker-1917', pose: 'stand', at: [CAR.x - 0.6, CAR.z - 1.3], turn: 160, depth: -G, palette: [0x3a3a34, 0x2c2c28, 0x1e1e1c], height: 1.72,
      note: ours('Шофёр штабного автомобиля в кожаной куртке и картузе.', 'Штабные автомобили и унтер-офицер при них — Троцкий, с. 94; шофёр и его платье — наши.', at('trotsky1930', 'с. 94')) },
    { id: 'drova', space: 'yard', dress: 'greatcoat-1917', pose: 'carry', holds: 'firewood', at: [-18.5, 8.6], path: [[-18.5, 8.6], [-11.6, 7.4]], depth: -G, palette: [0x6c6e60, 0x56584c, 0x3a342a], height: 1.7,
      note: ours(SOLDIER + 'Солдат несёт дрова в дом.', 'Прислуживали немецкие солдаты (Троцкий, с. 94); топка печей — наше допущение.', at('trotsky1930', 'с. 94')) },
    { id: 'porch', space: 'yard', dress: 'greatcoat-1917', pose: 'stand', at: [ANTE_DOOR + 1.7, ZH + 1.9], turn: 150, depth: -G, palette: [0x686a5a, 0x525446, 0x2e2a24], height: 1.76,
      note: ours(SOLDIER + 'Часовой у крыльца.', 'Караул у дверей штаба — наше допущение.') },
  ],
  view: 'street',
  clutter,
  groves: [
    { tree: 'poplar', at: [[-26, 9.5, 14], [-26, -10, 13], [24, -11, 14], [-34, 20, 12], [38, 22, 13]], y: G,
      note: ours('Голые тополя у штаба.', 'Деревья двора и улиц — наше допущение: Троцкий пишет только о «прекрасном стратегическом шоссе» (с. 94).', at('trotsky1930', 'с. 94')) },
    { tree: 'birch', at: [[-8, 20.5, 10], [6, 21.5, 11], [-30, 44, 12], [10, 48, 10]], y: G,
      note: ours('Берёзы среди развалин.', 'Наше допущение.') },
  ],
  smoke: [[-2.0, H + 3.5, 0.6], [6.0, H + 3.5, -0.6]],
  sources: [
    { id: 'mp1920', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Народный комиссариат иностранных дел; ред. и примеч. А. А. Иоффе (В. Крымского), предисл. Л. Д. Троцкого',
      title: 'Мирные переговоры в Брест-Литовске с 22/9 декабря 1917 г. по 3 марта (18 февраля) 1918 г. Т. 1: Пленарные заседания. Заседания политической комиссии. Полный текст стенограмм. М.: Изд. НКИД, 1920', year: 1920,
      url: 'https://archive.org/details/mirnyeperegovoryvbrestlitovskes229dekab21',
      note: 'Стенограммы конференции. Страницы — по колонтитулу листа: заседания 10 февраля — с. 200—210 (л. 247—257 копии; с. 205 и 208 сверены по снимкам л. 252 и 255, 23.12.2026); состав конференции — л. 70—72 (по оглавлению с. 41); примечания Иоффе — по листу копии (л. 296, 299, 321; на л. 321 колонтитул «268»).' },
    { id: 'trotsky1930', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Л. Д. Троцкий',
      title: 'Моя жизнь. Опыт автобиографии. Т. 2. Берлин: Гранит, 1930', year: 1930,
      url: 'https://archive.org/details/mojazhiznt241',
      note: 'Мемуары председателя делегации. Страницы — по колонтитулу; с. 89—99 и 110—115 прочитаны по распознанному тексту, с. 94 сверена по снимку л. 97, 23.12.2026. Распознанный текст местами искажён (на с. 115 «в Москву» — вероятно, «в Петроград»): такие места не цитируются.' },
    { id: 'czernin1919', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Ottokar Czernin (граф О. Чернин)',
      title: 'In the World War. London; New York: Cassell, 1919', year: 1919,
      url: 'https://archive.org/details/inworldwar00czeruoft',
      note: 'Мемуары и дневник министра иностранных дел Австро-Венгрии, главы её делегации в Брест-Литовске; переводчик в копии не назван, цитаты — перевод редакции. Страницы — по колонтитулу листа (номера page_numbers.json копии на единицу меньше): p. 219—222, 235, 249—250 (л. 236—239, 252, 268—269).' },
    { id: 'proceedings1918', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'United States. Department of State',
      title: 'Proceedings of the Brest-Litovsk Peace Conference: the peace negotiations between Russia and the Central Powers, 21 November 1917 — 3 March 1918. Washington: Government Printing Office, 1918', year: 1918,
      url: 'https://archive.org/details/cu31924027837396',
      note: 'Сборник переводов документов и сообщений печати; заявление 10 февраля — по сообщению советского радио (p. 171—172, сверено по снимку л. 177). Страницы — по колонтитулу.' },
    { id: 'sokolnikov1920', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Г. Я. Сокольников',
      title: 'Брестский мир. М., 1920', year: 1920,
      url: 'https://archive.org/details/sokolnikovgjabrestskijmirm192070',
      note: 'Брошюра председателя делегации, подписавшей мир 3 марта 1918 г. Колонтитулов в копии нет — ссылка по листу (л. 22, 25).' },
    { id: 'decrees1', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Институт марксизма-ленинизма при ЦК КПСС; Институт истории АН СССР',
      title: 'Декреты Советской власти. Т. 1: 25 октября 1917 г. — 16 марта 1918 г. М.: Госполитиздат, 1957', year: 1957,
      url: 'https://archive.org/details/dekretysovetskojvlastit125oktjabrja1930',
      note: 'Поздний научный сборник документов с комментарием (отметка S); с. 369 и 404 — по записи исследовательской базы полосы R (data/research/v90/raw/E.json, life.json).' },
    { id: 'blok1920', sourceType: 'literary_work', host: 'facsimile', authorOrInstitution: 'А. А. Блок',
      title: 'Двенадцать. Скифы. Париж: Мишень, 1920', year: 1920,
      url: 'https://archive.org/details/1920_20240504',
      note: 'Поэма датирована автором «Январь 1918 г.» (л. 35 копии); строки гл. 1 — л. 6, по записи исследовательской базы полосы R; орфография осовременена.' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; заглавие и аннотация прочитаны (OpenAlex) 16.12.2026 для сцены «Смольный»; здесь — только заглавие.' },
  ],
  weather: { cover: 0.6, snow: true,
    note: ours('Зимний вечер, снег и мороз — по дате и широте.', 'Погоды 10 февраля 1918 года в Бресте прочитанные источники не записали (см. пробелы).') },
  gaps: [
    'Лицо по портрету получает только Троцкий (запись полосы «Портреты»). Лица Кюльмана, Гофмана, Чернина, Иоффе, Покровского, Биценко, Карелина, Карахана, Альтфатера, Розенберга, Горна, Граца и Чичерича свои, ни с кого не списаны: их записей в полосе «Портреты» пока нет.',
    'Болгарской и турецкой делегаций за столом нет: это было заседание политической комиссии «Русской, Германской и Австро-Венгерской делегаций», и Кюльман говорит о «не присутствующих на этом заседании» союзниках (стенограмма, с. 205, 209).',
    'Где именно шли заседания — в каком здании и зале, — прочитанные источники не называют; зал, передняя, рассадка и мебель — допущение (fabric.reconstructed).',
    'Папиросы Гофмана нет: в прочитанных страницах Троцкого, Чернина, стенограмм и «Proceedings» ни папиросы, ни сигары генерала не названо. Дневники Гофмана («War Diaries and Other Papers», 1929) в archive.org не нашлись.',
    'Текста полномочий делегации Троцкого мы не читали: на столе — карточка-заместитель, о полномочиях — со слов Троцкого и Proceedings (p. 14).',
    'Аппарата Юза в наборе форм нет: прямой провод изображён телефоном на столике.',
    'Русский подлинник заявления — по стенограмме 1920 года (с. 207—208); перевод в Proceedings (p. 171—172) — по сообщению советского радио, со своими расхождениями в словах.',
    'Погода, освещение зала, двор, развалины и станция — по схеме: план Бреста 1918 года и записи погоды не прочитаны.',
  ],
};
