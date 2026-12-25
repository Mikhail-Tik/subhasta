/* Москва, Камергерский переулок, 17 (30) января 1904 года, поздний вечер: первое представление «Вишнёвого сада». Кончился третий акт, занавес
   не опускают: на авансцене стоит Чехов, бледный, кашляет, а ему читают адрес за адресом. Дом тот же, что в сцене 1902 года (mkht-1902.ts),
   который Савва Морозов перестроил на свои деньги. Зритель стоит в проходе полного зала, поднимается на сцену, заглядывает за декорацию,
   где уже ждёт пустая детская последнего акта, и решает, подвинуть ли автору кресло. Свидетели расходятся: одни пишут, что он простоял всё,
   другой, что сел.

   Источники, прочитанные 24 декабря 2026 года (V — слова сверены по снимку страницы или по печатному тексту издания): data/research/v94/
   premiere-1904.md; главные — воспоминания Качалова и Станиславского («А. П. Чехов в воспоминаниях современников», 1986, с. 411—412, 422—424),
   А. Измайлов (1916), с. 504—506, Вл. И. Немирович-Данченко (1936), с. 228, А. Л. Вишневский (1928), с. 92—93, 97—98.

   Декорации — по двум фотографиям (третий акт: Sayler, 1922, вклейка к с. 47; четвёртый: книга МХТ 1938 года, с. 175); они чёрно-белые, цвета
   наши. Сами снимки не показываются. Люди — orchard/people.ts, вещи декораций — field3d/room/orchard.ts. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';
import { box, CZ, DR, foyer, FH, FX, FZ0, FZ1, hall, HH, HX, HZ, mkht1902, RDZ, RH, RING, room, RX0, RX1, RZ0, RZ1, SEATS, SIDE, stage, ST, SX, SY, SZ } from './mkht-1902';
import { CHEKHOV, LUZHSKY, peopleOfTheNight } from './orchard/people';
import { DRAWING_ROOM } from '../../../field3d/room/orchard';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
const r2 = (v: number): number => Math.round(v * 100) / 100;
const lot = (n: number): number => { const s = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };

/* ———— the plan is mkht-1902's: x east, z south, the portal at z = 0. The turning floor lies a hand's thickness over the boards ———— */
const F = SY + 0.03;
const MW = -7.2, BACK = -8.7, NW = -9.0;                  // the paper of act III, the wall of the rooms beyond, the nursery's wall (it looks north)
const TABLE: [number, number] = [4.62, -1.68];           // the small table on which the presents are put
const PROMPT: [number, number] = [8.9, -1.6], LEVER: [number, number] = [9.2, -3.4], CASE: [number, number] = [13.32, -12.3];
const PHONE: [number, number] = [FX - 0.05, 27.4], SOFA: [number, number] = [17.0, RZ0 + 0.5], TOILET: [number, number] = [17.2, RZ1 - 0.36];
const PAPER = 0xd9ceb0, WOOD = 0x4a3222, WOODL = 0x5e432e, WHITE = 0xd9d3c2, FADED = 0x8f9686;

/* ———— the third act: the drawing-room with its two doors, the arch to the winter garden at the left, columns with ivy ———— */
function drawingRoom(): FabricPart[] {
  const out: FabricPart[] = [], T = DRAWING_ROOM.top;
  out.push({ kind: 'cylinder', at: [0, SY - 0.02, CZ], size: [2 * DR, 0.05, 2 * DR], material: 'board', tint: 0x8a6f4c }, { kind: 'cylinder', at: [0, SY - 0.03, CZ], size: [2 * DR + 0.12, 0.05, 2 * DR + 0.12], material: 'iron', tint: 0x4a4e4e });
  /* the wall of the paper: solid between its openings */
  const wall = (x0: number, x1: number, y0: number, y1: number) => out.push(box((x0 + x1) / 2, F + y0, MW - 0.04, x1 - x0, y1 - y0, 0.08, 'plaster', PAPER));
  const [d1, d2] = DRAWING_ROOM.doors;
  wall(-6.3, -2.6, 3.45, T); wall(3.3, 6.2, 3.75, T); wall(-2.6, d1.x0, 0, T); wall(d1.x1, d2.x0, 0, T); wall(d2.x1, 3.3, 0, T); wall(d1.x0, d1.x1, d1.y1, T); wall(d2.x0, d2.x1, d2.y1, T);
  for (const [a, b] of [[-2.6, d1.x0], [d1.x1, d2.x0], [d2.x1, 3.3]] as const) out.push(box((a + b) / 2, F, MW + 0.01, b - a, 0.16, 0.05, 'oak', WOOD));
  out.push(box(0, F + T, MW - 0.02, 12.6, 0.16, 0.2, 'plaster', WHITE), box(-4.45, F + 3.38, MW, 3.7, 0.12, 0.2, 'plaster', WHITE), box(4.75, F + 3.68, MW, 2.9, 0.12, 0.2, 'plaster', WHITE));
  for (const d of DRAWING_ROOM.doors) {
    const w = d.x1 - d.x0, x = (d.x0 + d.x1) / 2;
    for (const s of [-1, 1]) out.push(box(x + s * (w / 2 - 0.05), F, MW + 0.01, 0.17, d.y1, 0.17, 'oak', WOOD), box(x + s * (w / 2 - 0.05), F, MW + 0.1, 0.06, d.y1 + 0.02, 0.03, 'oak', WOODL));
    out.push(box(x, F + d.y1 - 0.06, MW + 0.01, w + 0.12, 0.2, 0.17, 'oak', WOOD), box(x, F + d.y1 + 0.12, MW + 0.03, w + 0.26, 0.05, 0.24, 'oak', WOODL));
    /* the leaves, thrown open into the rooms beyond */
    for (const s of [-1, 1]) out.push(box(x + s * (w / 2 - 0.12), F, MW - 0.52, 0.045, d.y1 - 0.08, 0.68, 'oak', WOODL, undefined, s * 7), box(x + s * (w / 2 - 0.15), F + 0.3, MW - 0.52, 0.03, 0.9, 0.44, 'oak', WOOD, undefined, s * 7), box(x + s * (w / 2 - 0.15), F + 1.45, MW - 0.52, 0.03, 1.15, 0.44, 'oak', WOOD, undefined, s * 7));
  }
  /* the rooms beyond: Lopakhin's candles on a table in one, the hall where they danced in the other, the winter garden at the left */
  out.push(box(-0.7, F, BACK, 3.6, 3.4, 0.06, 'plaster', 0x6d7a68), box(2.2, F, BACK, 2.3, 3.4, 0.06, 'plaster', 0xb8ab90), box(-4.5, F, BACK, 3.9, 3.6, 0.06, 'plaster', 0x4c564c), box(4.85, F, BACK, 3.0, 3.9, 0.06, 'plaster', 0x5a5348));
  for (const x of [-2.6, 0.95, 3.3]) out.push(box(x, F, (MW + BACK) / 2 - 0.04, 0.06, 3.6, MW - BACK - 0.1, 'plaster', x > 0 ? 0xa89c84 : 0x5c6658));
  out.push(box(-0.3, F + 0.72, -8.25, 1.0, 0.05, 0.6, 'oak', WOODL), box(-0.3, F, -8.25, 0.12, 0.72, 0.12, 'oak', WOOD), box(-0.3, F + 0.77, -8.25, 0.5, 0.03, 0.3, 'paper', 0xd8ceb4));
  for (const x of [-0.62, 0.02]) out.push({ kind: 'cylinder', at: [x, F + 0.77, -8.25], size: [0.07, 0.14, 0.07], material: 'copper', tint: 0xb08a42 }, { kind: 'cylinder', at: [x, F + 0.91, -8.25], size: [0.022, 0.16, 0.022], material: 'plaster', tint: 0xefe7d2 }, { kind: 'cone', at: [x, F + 1.07, -8.25], size: [0.02, 0.05, 0.02], material: 'glass', tint: 0xffd890, glow: 0.8 });
  /* the glazed wall of the winter garden: white bars, crossed below */
  out.push(box(-5.35, F + 0.02, -8.5, 1.5, 3.0, 0.03, 'glass', 0x3a4a46, 0.06));
  for (let i = 0; i < 4; i++) out.push(box(-6.1 + i * 0.5, F, -8.45, 0.06, 3.05, 0.06, 'plaster', WHITE));
  for (const y of [0, 0.75, 1.5, 2.25, 3.0]) out.push(box(-5.35, F + y, -8.45, 1.56, 0.06, 0.06, 'plaster', WHITE));
  /* tubs with bushes among the columns */
  for (const [x, z, s] of [[-3.3, -8.2, 1], [4.2, -8.1, 0.9], [5.8, -7.8, 1.1]] as const) { out.push({ kind: 'cylinder', at: [x, F, z], size: [0.5 * s, 0.42, 0.5 * s], material: 'timber', tint: 0x5a4632 }); for (let i = 0; i < 26; i++) out.push(box(x + 0.5 * s * (lot(i * 3 + x) - 0.5), F + 0.45 + 1.1 * s * lot(i * 5 + z), z + 0.5 * s * (lot(i * 7 + x) - 0.5), 0.13, 0.012, 0.055, 'cloth', [0x4a5a36, 0x5c6c42, 0x3a4a2c][i % 3]!, undefined, Math.round(360 * lot(i)))); out.push(box(x, F + 0.4, z, 0.04, 1.0 * s, 0.04, 'timber', 0x5a4632)); }
  /* the flats at the sides, drawn cloths over the top so that the house does not see the flies */
  for (const s of [-1, 1]) {
    out.push(box(s * 6.75, F, -4.95, 0.06, T, 4.6, 'cloth', 0x8a8468), box(s * 6.71, F, -4.95, 0.02, 0.16, 4.6, 'oak', WOOD));
    for (const z of [-7.0, -5.0, -2.9]) out.push(box(s * 6.81, SY, z, 0.05, T, 0.09, 'timber', 0x8f7750));
    out.push(box(s * 7.35, SY, -2.95, 1.0, 0.05, 0.06, 'timber', 0x8f7750, undefined, s * 30));
  }
  for (const [z, y] of [[-1.25, 6.0], [-3.9, 5.7], [-6.3, 5.75]] as const) out.push(box(0, SY + y, z, 15.5, 3.4, 0.03, 'cloth', 0x6b664e), box(0, SY + y + 3.4, z, 15.7, 0.08, 0.08, 'timber', 0x8f7750));
  /* the round table in the middle with its cloth; a carpet */
  out.push({ kind: 'cylinder', at: [0.3, F, -5.2], size: [3.2, 0.012, 3.2], material: 'cloth', tint: 0x6e3a34 }, { kind: 'cylinder', at: [0.3, F, -5.2], size: [2.7, 0.014, 2.7], material: 'cloth', tint: 0x8a6a4a });
  out.push({ kind: 'cylinder', at: [0.3, F + 0.71, -5.2], size: [1.3, 0.05, 1.3], material: 'oak', tint: WOOD }, { kind: 'cylinder', at: [0.3, F + 0.1, -5.2], size: [0.16, 0.62, 0.16], material: 'oak', tint: WOODL }, { kind: 'cylinder', at: [0.3, F, -5.2], size: [0.62, 0.1, 0.62], material: 'oak', tint: WOOD }, box(0.12, F + 0.76, -5.1, 0.3, 0.02, 0.4, 'cloth', 0xe6e0d0, undefined, 20));
  /* the billiard cue left by the arch */
  out.push(box(-2.75, F, -7.05, 0.025, 1.5, 0.025, 'timber', 0xa8824e));
  return out;
}

/* ———— the presents on the front of the stage ———— */
function presents(): FabricPart[] {
  const [x, z] = TABLE, out = [box(x, SY + 0.7, z, 1.05, 0.04, 0.6, 'oak', WOODL), box(x, SY + 0.742, z, 1.12, 0.008, 0.66, 'cloth', 0x5a2a30), box(x, SY + 0.5, z + 0.33, 1.12, 0.25, 0.008, 'cloth', 0x5a2a30)];
  for (const a of [-1, 1]) for (const b of [-1, 1]) out.push(box(x + a * 0.46, SY, z + b * 0.24, 0.05, 0.7, 0.05, 'oak', WOOD));
  /* two more addresses in their folders, a piece of old stuff */
  out.push(box(x - 0.36, SY + 0.75, z - 0.16, 0.26, 0.024, 0.34, 'cloth', 0x2e4a44, undefined, 12), box(x - 0.35, SY + 0.774, z - 0.15, 0.25, 0.02, 0.33, 'cloth', 0x3a3a5a, undefined, -6), box(x + 0.3, SY + 0.75, z + 0.2, 0.42, 0.03, 0.2, 'cloth', 0x8a6a3a, undefined, 4));
  return out;
}

/* ———— the other side of the disc: the nursery of the last act, stripped for leaving ———— */
function nursery(): FabricPart[] {
  const out: FabricPart[] = [], T = 4.6;
  /* the wall with three windows, a white door in it at the west; it looks to the back of the stage */
  for (const [a, b, y] of [[-5.6, -2.98, 0], [-2.98, -1.62, 3.42], [-1.62, -0.38, 0], [-0.38, 0.98, 3.42], [0.98, 2.22, 0], [2.22, 3.58, 3.42], [3.58, 5.6, 0]] as const) out.push(box((a + b) / 2, F + y, NW, b - a, T - y, 0.08, 'plaster', FADED));
  out.push(box(0, F + T, NW - 0.02, 11.2, 0.12, 0.16, 'plaster', WHITE));
  for (const [a, b] of [[-4.0, -2.98], [-1.62, -0.38], [0.98, 2.22], [3.58, 5.6]] as const) out.push(box((a + b) / 2, F, NW - 0.05, b - a, 0.14, 0.03, 'plaster', WHITE));
  /* paler places where pictures hung */
  for (const [x, w, h] of [[-1.0, 0.5, 0.66], [1.6, 0.44, 0.56], [4.1, 0.6, 0.46]] as const) out.push(box(x, F + 1.75, NW - 0.043, w, h, 0.008, 'plaster', 0xa3a998));
  const door = (x: number, z: number, turn: number) => { const c = Math.cos((turn * Math.PI) / 180), n = Math.sin((turn * Math.PI) / 180), put = (u: number, o: number, y: number, w: number, h: number, d: number, t: number) => out.push(box(x + u * c - o * n, F + y, z - u * n - o * c, w, h, d, 'plaster', t, undefined, turn));
    for (const s of [-1, 1]) { put(s * 0.68, 0.02, 0, 0.16, 2.8, 0.1, WHITE); put(s * 0.3, 0.02, 0, 0.58, 2.6, 0.05, 0xc9c3b1); for (const [y, h] of [[0.2, 0.8], [1.15, 1.3]] as const) put(s * 0.3, 0.05, y, 0.38, h, 0.012, 0xb8b29e); }
    put(0, 0.03, 2.62, 1.56, 0.18, 0.12, WHITE); };
  door(-4.75, NW - 0.04, 0);
  for (const s of [-1, 1]) {
    out.push(box(s * 6.25, F, -10.6, 0.06, T, 3.3, 'plaster', FADED, undefined, s * 23), box(s * 6.29, F, -10.62, 0.02, T, 3.24, 'cloth', 0xb9ab8a, undefined, s * 23));
  }
  door(5.98, -11.0, 67);
  /* a trunk, a packing table with what is still to be packed, curtains' rolls, a rail left leaning */
  out.push(box(-4.3, F, -11.5, 1.0, 0.62, 0.6, 'cloth', 0x5a4632), box(-4.3, F + 0.62, -11.5, 1.04, 0.06, 0.64, 'timber', WOOD));
  for (const x of [-4.65, -3.95]) out.push(box(x, F, -11.5, 0.05, 0.69, 0.66, 'iron', 0x4a4a46));
  out.push(box(-2.3, F, -10.4, 1.9, 0.82, 0.8, 'board', 0xa08558));
  for (const y of [0.2, 0.41, 0.62]) out.push(box(-2.3, F + y, -10.81, 1.9, 0.012, 0.01, 'board', 0x5e4a30));
  out.push(box(-2.8, F + 0.82, -10.4, 0.5, 0.2, 0.4, 'cloth', 0x3a3430), box(-2.1, F + 0.82, -10.4, 0.42, 0.24, 0.34, 'cloth', 0x8a7a5a, undefined, 8), { kind: 'cylinder', at: [-1.65, F + 0.82, -10.35], size: [0.36, 0.2, 0.36], material: 'cloth', tint: 0x6a5a48 });
  out.push(box(1.3, F, -10.3, 1.9, 0.78, 0.75, 'cloth', 0x4c4640), box(1.3, F + 0.78, -10.3, 1.94, 0.03, 0.79, 'cloth', 0x3e3834), { kind: 'cylinder', at: [1.8, F + 0.81, -10.3], size: [0.5, 0.03, 0.5], material: 'copper', tint: 0x8a7a5a });
  out.push(box(1.7, F, -11.1, 1.2, 0.14, 0.14, 'cloth', 0x9a8f74, undefined, -6), box(-3.6, F, -10.15, 0.05, 3.1, 0.05, 'timber', WOOD));
  /* the sofa on which old Firs lies down: two bolsters, one end raised, its stuff worn */
  const [fx, fz] = FIRS;
  out.push(box(fx, F + 0.12, fz, 1.9, 0.14, 0.76, 'oak', WOOD), box(fx, F + 0.26, fz - 0.02, 1.8, 0.2, 0.7, 'cloth', 0x5a4a42), box(fx, F + 0.42, fz + 0.36, 1.86, 0.5, 0.12, 'cloth', 0x54453e), box(fx, F + 0.9, fz + 0.37, 1.9, 0.06, 0.1, 'oak', WOODL), box(fx + 0.88, F + 0.3, fz, 0.16, 0.42, 0.72, 'cloth', 0x5f4f46), box(fx - 0.88, F + 0.3, fz, 0.14, 0.24, 0.72, 'cloth', 0x5f4f46));
  for (const a of [-0.85, 0.85]) for (const b of [-0.3, 0.3]) out.push(box(fx + a, F, fz + b, 0.07, 0.14, 0.07, 'oak', WOOD));
  return out;
}
const FIRS: [number, number] = [3.9, -10.6];

/* ———— the dressing-room of Kachalov: a sofa, a table with a mirror between two lamps, clothes on their hooks ———— */
function dressing(): FabricPart[] {
  const out: FabricPart[] = [], [sx, sz] = SOFA, [tx, tz] = TOILET;
  out.push(box(sx, SY + 0.1, sz, 2.0, 0.16, 0.78, 'oak', WOOD), box(sx, SY + 0.26, sz + 0.02, 1.86, 0.2, 0.72, 'cloth', 0x6a3a34), box(sx, SY + 0.44, sz - 0.33, 1.9, 0.5, 0.14, 'cloth', 0x5e332e));
  for (const s of [-1, 1]) out.push(box(sx + s * 0.95, SY + 0.12, sz, 0.14, 0.56, 0.78, 'cloth', 0x5e332e), box(sx + s * 0.92, SY, sz + 0.28, 0.08, 0.12, 0.08, 'oak', WOOD));
  out.push(box(sx + 0.62, SY + 0.46, sz + 0.02, 0.5, 0.14, 0.5, 'cloth', 0xe2dccc, undefined, 8), box(sx - 0.4, SY + 0.46, sz + 0.06, 0.8, 0.07, 0.62, 'cloth', 0x8a887c, undefined, -10));
  out.push(box(tx, SY + 0.72, tz, 1.5, 0.05, 0.56, 'oak', WOODL), box(tx, SY + 0.05, RZ1 - 0.02, 1.4, 0.02, 0.02, 'oak', WOOD));
  for (const a of [-0.68, 0.68]) for (const b of [-0.22, 0.22]) out.push(box(tx + a, SY, tz + b, 0.06, 0.72, 0.06, 'oak', WOOD));
  out.push(box(tx, SY + 1.0, RZ1 - 0.03, 0.8, 1.0, 0.04, 'oak', WOOD), box(tx, SY + 1.05, RZ1 - 0.055, 0.7, 0.9, 0.012, 'glass', 0x9aa8aa, 0.04));
  for (const s of [-1, 1]) out.push(box(tx + s * 0.52, SY + 1.42, RZ1 - 0.05, 0.05, 0.16, 0.06, 'copper', 0xb08a42), { kind: 'dome', at: [tx + s * 0.52, SY + 1.56, RZ1 - 0.12], size: [0.12, 0.13, 0.12], material: 'glass', tint: 0xfff0cc, glow: 0.7 });
  /* paints, brushes, a towel, a puff; the chair */
  for (let i = 0; i < 8; i++) out.push({ kind: 'cylinder', at: [r2(tx - 0.55 + i * 0.075), SY + 0.77, r2(tz + 0.12 + 0.05 * lot(i))], size: [0.04, 0.03 + 0.05 * lot(i + 3), 0.04], material: 'plaster', tint: [0xd8b090, 0x8a3a30, 0xe8e0d0, 0x5a4632, 0xc98a70, 0x3a3a4a, 0xd8c8a0, 0x9a5a48][i]! });
  out.push(box(tx + 0.45, SY + 0.77, tz - 0.02, 0.34, 0.02, 0.24, 'cloth', 0xe6e2d6, undefined, 14), box(tx - 0.05, SY + 0.44, tz - 0.62, 0.42, 0.05, 0.42, 'oak', WOODL), box(tx - 0.05, SY + 0.49, tz - 0.82, 0.42, 0.44, 0.04, 'oak', WOODL));
  for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) out.push(box(tx - 0.05 + a, SY, tz - 0.62 + b, 0.04, 0.44, 0.04, 'oak', WOOD));
  /* a rug, a washstand in the corner, playbills and photographs pinned over the sofa, a hanging shelf of wigs */
  out.push(box(16.6, SY, -6.2, 2.0, 0.012, 1.3, 'cloth', 0x5a3a34), box(16.6, SY, -6.2, 1.7, 0.015, 1.0, 'cloth', 0x7a6448));
  for (const [x, y, w, h, c] of [[16.2, 1.35, 0.4, 0.6, 0xd8ceb0], [16.75, 1.5, 0.2, 0.28, 0x8a7a64], [17.05, 1.42, 0.24, 0.34, 0x9a8c74], [17.5, 1.38, 0.38, 0.56, 0xcfc6ae]] as const) { out.push(box(x, SY + y, RZ0 + 0.012, w, h, 0.012, 'plaster', c)); if (w > 0.3) for (let i = 0; i < 7; i++) out.push(box(x, SY + y + h - 0.08 - i * 0.068, RZ0 + 0.02, w * (i ? 0.55 + 0.3 * lot(i + x) : 0.7), i ? 0.012 : 0.04, 0.006, 'cloth', 0x3a332c)); else out.push(box(x, SY + y + 0.03, RZ0 + 0.02, w * 0.72, h * 0.8, 0.006, 'cloth', 0x5a4e40)); }
  out.push(box(RX0 + 0.4, SY + 1.5, RZ0 + 0.14, 0.7, 0.03, 0.26, 'oak', WOODL));
  for (const [i, c] of [0xcfcabc, 0x4a3626, 0x8a6a3a].entries()) out.push({ kind: 'dome', at: [r2(RX0 + 0.18 + i * 0.22), SY + 1.53, RZ0 + 0.14], size: [0.17, 0.2, 0.17], material: 'cloth', tint: c });
  out.push(box(RX0 + 0.38, SY, RZ0 + 0.3, 0.5, 0.74, 0.42, 'oak', WOODL), { kind: 'cylinder', at: [RX0 + 0.38, SY + 0.74, RZ0 + 0.3], size: [0.36, 0.1, 0.36], material: 'plaster', tint: 0xe6e2d8 }, { kind: 'cylinder', at: [RX0 + 0.38, SY + 0.82, RZ0 + 0.3], size: [0.14, 0.22, 0.14], material: 'plaster', tint: 0xdcd8cc });
  out.push(box(RX0 + 0.75, SY + 1.74, RZ1 - 0.04, 1.1, 0.07, 0.05, 'oak', WOOD));
  for (const [i, c] of [0x8a8878, 0x2a2a2e, 0x5a4a3a].entries()) {
    /* a coat on its hanger: skirts, waist, shoulders sloping to the hook, two empty sleeves */
    const x = RX0 + 0.42 + i * 0.4, z = RZ1 - 0.12;
    for (let j = 0; j < 20; j++) { const u = j / 19, w = u < 0.45 ? 0.3 - 0.13 * u : u < 0.85 ? 0.24 + 0.2 * (u - 0.45) : 0.32 - 1.1 * (u - 0.85); out.push(box(x, SY + 0.74 + j * 0.0475, z, w, 0.049, 0.1 - 0.03 * Math.abs(u - 0.6), 'cloth', c)); }
    for (const s of [-1, 1]) out.push({ kind: 'cylinder', at: [r2(x + s * 0.165), SY + 0.95, r2(z - 0.02)], size: [0.09, 0.62, 0.09], material: 'cloth', tint: c });
    out.push(box(x, SY + 1.6, z - 0.045, 0.1, 0.1, 0.02, 'plaster', 0xe2dccc), box(x, SY + 1.66, z, 0.015, 0.1, 0.015, 'iron', 0x3a3a38));
  }
  return out;
}

const fabric: FabricPart[] = [
  ...mkht1902.fabric.parts.filter((p) => p.at[2] > 34 || p.material === 'earth').map((p): FabricPart => (p.material === 'cobble' ? { ...p, material: 'snow', tint: 0xc9ced4 } : p.dress ? { ...p, dress: { ...p.dress, roofMaterial: 'snow' } } : p)),
  ...stage(true), ...hall(true), ...foyer(true), ...room(true), ...drawingRoom(), ...presents(), ...nursery(), ...dressing(),
];

/* ———— the full house: nearly every seat of the stalls, the first rows of the balconies ———— */
const HOUSE: [number, number, number, number][] = [
  ...SEATS.filter(([, z], i) => z < 17.5 && lot(i * 1.31) > 0.07).map(([x, z]): [number, number, number, number] => [x, r2(z + 0.02), r2(Math.atan2(x - CHEKHOV[0], z + 3) * 12), 0]),
  ...[[3.7, 2.7], [7.0, 2.4]].flatMap(([y, arm]) => [-1, 1].flatMap((s) => Array.from({ length: 13 }, (_, i): [number, number, number, number] => [r2(s * (HX - arm! + 0.6)), r2(3.6 + 0.8 + i * 1.05), s * 38, y!]))).filter((_, i) => lot(i * 2.7) > 0.1),
];
const clutter: Scatter[] = [
  { kind: 'portal', at: [[0, 0, 0, 0]], note: yes('Портал сцены: арка на низких пилонах, с тремя ступенями обрамления.', at('mhat1938', 'с. 23, снимок')) },
  { kind: 'curtain-open', at: [[0, 0, 0, 0]], note: once('Занавес с чайкой раздвинут до самого портала.', 'Занавес — по снимку в книге 1938 года (с. 23). Чествовали при открытом занавесе: Станиславский, с. 422 американской книги.', at('mhat1938', 'с. 23, снимок'), at('stanislavsky1924', 'p. 422')) },
  { kind: 'orchard-paper', at: [[0, MW + 0.005, 0, F]], note: once('Гостиная третьего акта: по обоям во всю стену растут вишнёвые ветви.', 'Рисунок — по фотографии спектакля с поздними исполнителями (Sayler, 1922, вклейка к с. 47); декорация художника Симова 1904 года. Снимок чёрно-белый: цвет наш.', at('sayler1922', 'вклейка к с. 47'), at('mhat1938', 'с. 164')) },
  { kind: 'ivy-column', at: [[-4.75, -6.6, 0, F], [3.72, -6.95, 0, F], [5.15, -5.7, 0, F]], note: once('Витые колонны, обвитые плющом.', 'По той же фотографии.', at('sayler1922', 'вклейка к с. 47')) },
  { kind: 'lace-chair', at: [[-5.4, -4.9, 205, F], [-2.05, -6.35, 172, F], [3.35, -5.6, 200, F], [5.5, -4.5, 150, F]], note: once('Кресла с белыми кружевными накидками.', 'По той же фотографии; обивка наша.', at('sayler1922', 'вклейка к с. 47')) },
  { kind: 'chair', at: [[-0.75, -5.0, 260, F], [0.75, -6.1, 25, F], [1.35, -4.9, 100, F], [2.4, -11.4, 200, F], [0.5, -10.9, 150, F]], note: once('Венские стулья.', 'Видны на снимках обоих актов.', at('sayler1922', 'вклейка к с. 47'), at('mhat1938', 'с. 175')) },
  { kind: 'candle-ring', at: [[2.2, -7.95, 0, F + 2.95], [0.35, -5.4, 20, F + 5.0]], note: once('Люстры со свечами.', 'Одна видна на снимке в дверях залы; вторая, над столом, поставлена по месту крюка.', at('sayler1922', 'вклейка к с. 47')) },
  { kind: 'nursery-window', at: [[-2.3, NW - 0.06, 0, F], [0.3, NW - 0.06, 0, F], [2.9, NW - 0.06, 0, F]], note: once('За стеной уже стоит последний акт: детская, три окна с полукруглым верхом, ставни закрыты.', 'Детская — по снимку финала (книга 1938 года, с. 175). Что она ждала на той же стороне круга, наше допущение.', at('mhat1938', 'с. 175')) },
  { kind: 'crate', at: [[-4.9, -10.4, 14, F], [4.9, -12.6, -20, F]], note: once('Ящики и узлы: хозяева уезжают.', 'По снимку финала.', at('mhat1938', 'с. 175')) },
  { kind: 'sack', at: [[-1.0, -11.3, 0, F], [-1.7, -11.7, 70, F], [-0.45, -11.9, 130, F]], note: once('Узлы с вещами.', 'По снимку финала.', at('mhat1938', 'с. 175')) },
  { kind: 'theatre-seat', at: SEATS, note: yes('Кресла из дуба, простые.', at('stanislavsky1924', 'p. 388'), at('mhat1938', 'с. 25, снимок')) },
  { kind: 'floodlight', at: [...[-6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6].map((x): [number, number, number, number] => [x, 1.7, 0, 8.72]), [-11.4, -3.2, -60, SY + 5.9], [11.4, -3.2, 60, SY + 5.9]], note: yes('«Контр-рампа»: световые собиратели с внешней стороны сцены.', at('mhat1938', 'с. 689—690')) },
  { kind: 'hall-lamp', at: [...RING, ...[[3.7, 2.7], [7.0, 2.4]].flatMap(([y, arm]) => [-1, 1].flatMap((s) => Array.from({ length: 4 }, (_, i): [number, number, number, number] => [r2(s * (HX - arm! - 0.2)), r2(5.2 + i * 3.6), 0, r2(y! + 0.12)]))),
    ...[-9, -4.5, 0, 4.5, 9].map((x): [number, number, number, number] => [x, 28, 0, FH - 0.4]), [17.0, -6.2, 0, SY + RH - 0.5], [9.4, -5.0, 0, SY + 4.6], [0, -13.2, 0, SY + 5.2]],
    note: once('Лампы-кубики по кругу потолка и на барьерах ярусов.', 'Видны на снимках книги 1938 года (с. 23, 25); в фойе, уборной и за сценой поставлены нами.', at('mhat1938', 'с. 23, 25, снимки')) },
  { kind: 'sitter', at: HOUSE, note: yes('«В театре собралась вся литературная и театральная Москва».', at('nemirovich1936', 'с. 228')) },
  { kind: 'stander', at: [[-9.6, 4.1, -45], [-9.9, 6.0, -42], [-8.9, 7.8, -38], [-9.7, 9.3, -35], [-8.4, 10.4, -30], [9.7, 5.3, 40], [9.5, 7.9, 36], [8.5, 8.6, 33], [9.8, 10.1, 30], [8.6, 11.6, 27]], note: once('Многие встали и стоят в проходах.', 'Об овации — Вишневский, с. 92; места наши.', at('vishnevsky1928', 'с. 92')) },
];

export const cherryOrchard1904: RoomScene = {
  schemaVersion: '2.35',
  id: 'cherry-orchard-1904',
  place: 'Москва',
  title: 'Премьера «Вишнёвого сада»',
  year: 1904,
  date: '1904-01-30',
  hour: 22.7,
  lat: mkht1902.lat,
  lng: mkht1902.lng,
  north: 0,
  calendar: 'julian',
  dateLine: '17 (30) января 1904 года, поздний вечер, после третьего акта',
  person: { name: 'Антон Павлович Чехов', life: '1860–1904, писатель и врач; сегодня его именины' },
  lede: yes('Занавес не опускают. На авансцене стоит автор, бледный, кашляет, а ему читают адрес за адресом. Он не хотел ехать: привезли уговорами после второго акта.',
    at('tikhonov1986', 'с. 412, 423'), at('izmailov1916', 'с. 504'), at('nemirovich1936', 'с. 228')),
  spaces: [
    { id: 'zal', name: 'Зал', kind: 'interior', bounds: [-HX + 0.4, HX - 0.4, 0.95, HZ - 0.4], ceiling: HH - 0.4,
      blocks: [[-7.8, -0.68, 2.85, 21.2], [0.68, 7.8, 2.85, 21.2]],
      eye: [0.1, 1.7, 5.6], aim: [1.0, 2.75, -2.6], fov: 54,
      lamps: { color: 0xffe0b0, level: 0.8, at: [[-5, HH - 1.4, 11], [5, HH - 1.4, 11], [0, 7.6, 2.2]] },
      doors: [{ to: 'scena', at: [-HX + 1.0, SIDE], label: 'Боковой дверью — на сцену' }, { to: 'foyer', at: [0, HZ - 0.7], label: 'В фойе' }] },
    { id: 'scena', name: 'Сцена', kind: 'interior', bounds: [-SX + 0.4, SX - 0.35, SZ + 0.5, -0.9], ceiling: ST - 1.6, floor: SY,
      blocks: [
        /* the paper wall between its doors, the partitions, the wall of the rooms beyond with the nursery behind it, the side flats */
        [-2.65, -1.1, MW - 0.12, MW + 0.12], [0.4, 1.45, MW - 0.12, MW + 0.12], [2.95, 3.35, MW - 0.12, MW + 0.12], [-2.68, -2.52, BACK, MW], [0.87, 1.03, BACK, MW], [3.22, 3.38, BACK, MW], [-6.6, 6.6, NW - 0.1, BACK + 0.1],
        [-6.95, -6.6, -7.3, -2.6], [6.6, 6.95, -7.3, -2.6], [-7.0, -5.5, -12.3, -9.0], [5.5, 7.0, -12.3, -9.0],
        [-0.45, 1.05, -5.95, -4.45], [-0.85, 0.25, -8.6, -7.9], [-5.75, -5.05, -5.25, -4.5], [-2.4, -1.7, -6.75, -6.0], [3.0, 3.7, -5.95, -5.2], [5.15, 5.85, -4.85, -4.1], [-5.02, -4.48, -6.87, -6.33], [3.45, 3.99, -7.2, -6.68], [4.88, 5.42, -5.97, -5.43],
        [TABLE[0] - 0.6, TABLE[0] + 0.6, TABLE[1] - 0.38, TABLE[1] + 0.62], [3.0, 3.72, -2.12, -1.38],
        [-3.3, -1.3, -10.85, -9.95], [0.3, 2.3, -10.7, -9.9], [FIRS[0] - 1.0, FIRS[0] + 1.0, FIRS[1] - 0.42, FIRS[1] + 0.45], [-4.85, -3.75, -11.85, -11.15], [-2.0, -0.2, -12.2, -11.0],
        [PROMPT[0] - 0.35, PROMPT[0] + 0.35, PROMPT[1] - 0.3, PROMPT[1] + 0.3], [LEVER[0] - 0.25, LEVER[0] + 0.25, LEVER[1] - 0.25, LEVER[1] + 0.25], [CASE[0] - 0.3, SX, CASE[1] - 0.8, CASE[1] + 0.8]],
      eye: [5.75, SY + 1.7, -2.55], aim: [-1.5, SY + 1.2, -0.3], fov: 60,
      lamps: { color: 0xffe2b4, level: 0.85, at: [[0.6, SY + 5.0, -1.4], [0.4, SY + 4.7, -5.2], [0.4, SY + 4.6, -12.6]] },
      doors: [{ to: 'zal', at: [-SX + 1.7, -1.7], label: 'По ступеням — в зрительный зал' }, { to: 'ubornaya', at: [SX - 0.6, RDZ], label: 'В уборную Качалова' }] },
    { id: 'ubornaya', name: 'Уборная Качалова', kind: 'interior', bounds: [RX0 + 0.3, RX1 - 0.3, RZ0 + 0.3, RZ1 - 0.3], ceiling: SY + RH - 0.1, floor: SY,
      blocks: [[SOFA[0] - 1.05, RX1, RZ0, RZ0 + 0.95], [TOILET[0] - 0.8, TOILET[0] + 0.8, TOILET[1] - 0.3, RZ1], [TOILET[0] - 0.3, TOILET[0] + 0.2, TOILET[1] - 0.85, TOILET[1] - 0.3], [RX0, RX0 + 1.4, RZ1 - 0.3, RZ1], [RX0, RX0 + 0.7, RZ0, RZ0 + 0.6]],
      eye: [15.05, SY + 1.7, -7.3], aim: [17.4, SY + 0.95, -5.4], fov: 70,
      lamps: { color: 0xffd8a4, level: 0.65, at: [[17.0, SY + RH - 0.9, -6.2], [TOILET[0], SY + 1.6, TOILET[1] - 0.2]] },
      doors: [{ to: 'scena', at: [RX0 + 0.45, RDZ], label: 'На сцену' }] },
    { id: 'foyer', name: 'Фойе', kind: 'interior', bounds: [-FX + 0.4, FX - 0.4, FZ0 + 0.1, FZ1 - 0.4], ceiling: FH - 0.2,
      blocks: [[-9.4, -1.8, FZ0, FZ0 + 0.45], [1.8, 9.4, FZ0, FZ0 + 0.45]],
      eye: [6.9, 1.7, 29.6], aim: [11.6, 1.45, 27.2], fov: 60,
      lamps: { color: 0xffdca8, level: 0.7, at: [[-6, FH - 0.9, 28], [0, FH - 0.9, 28], [6, FH - 0.9, 28]] },
      doors: [{ to: 'zal', at: [0, FZ0 + 0.55], label: 'В зрительный зал' }] },
  ],
  fabric: {
    parts: fabric,
    measure: once('Дом — как в сцене 1902 года; декорации — по двум фотографиям спектакля.', 'Размеров в метрах издания не дают: пропорции сняты со снимков, ширина и глубина наши.', at('mhat1938', 'с. 23, 25, 175'), at('sayler1922', 'вклейка к с. 47')),
    reconstructed: ['цвет обоев, мебели и стен: оба снимка чёрно-белые', 'комнаты за дверями', 'что детская уже стояла на другой стороне круга', 'столик с подарками', 'уборная Качалова: известен только диван', 'место телефона', 'размеры в метрах'],
  },
  items: [
    { id: 'telefon', name: 'Телефон', shape: 'vs-telephone', space: 'foyer', at: [PHONE[0], 1.12, PHONE[1]], turn: 90, seen: [108, 8], lenses: ['history', 'society'],
      caption: once('Автора в театре нет. Он просил рассказывать, как идёт пьеса, по телефону.', 'О просьбе — Немирович-Данченко (с. 228); где висел аппарат, не сказано.', at('nemirovich1936', 'с. 228')),
      detail: yes('Ему телефонировали, он отказывался. Тогда за ним поехали: увезли из дому «чуть ли не насильно, уже после второго акта».', at('nemirovich1936', 'с. 228'), at('izmailov1916', 'с. 504')),
      action: { verb: 'Снять трубку', done: 'Трубка снята', states: 2 } },
    { id: 'afisha', name: 'Афиша', shape: 'mkht-playbill', space: 'foyer', at: [-FX + 0.05, 1.25, 27.2], turn: 270, lenses: ['art', 'society'],
      caption: yes('«Вишнёвый сад», четыре действия. Играют Книппер, Лилина, Андреева, Станиславский, Леонидов, Качалов, Москвин, Артём.', at('mhat1938', 'с. 164–165'), at('izmailov1916', 'с. 505–506')),
      detail: yes('Успех в этот вечер был у автора, а не у спектакля: «лишь средний». К пятой неделе поста сборы упали вдвое. Потом пьесу сыграют 757 раз.', at('tikhonov1986', 'с. 412'), at('nemirovich1989', 'с. 393'), at('mhat1938', 'с. 164')) },
    { id: 'adres', name: 'Адрес', shape: 'vs-address', space: 'scena', at: [TABLE[0] - 0.02, SY + 0.75, TABLE[1] + 0.04], turn: 180, lenses: ['society', 'art'],
      caption: yes('«Дорогой, многоуважаемый…» Так начинались почти все речи. И так же Гаев в первом акте обращается к старому шкафу.', at('tikhonov1986', 'с. 422')),
      detail: yes('Под адресом Литературно-художественного кружка подписался Фёдор Шехтель: в его зале всё это и происходит.', at('orgbl1941', 'с. 86')),
      action: { verb: 'Раскрыть', done: 'Раскрыт', states: 2 } },
    { id: 'shkaf', name: 'Тот самый шкаф', shape: 'vs-bookcase', space: 'scena', at: [CASE[0], SY, CASE[1]], turn: 90, lenses: ['art'],
      caption: once('Шкаф первого акта убран за кулисы. Гаев поздравляет его со столетием, как юбиляра.', 'Речь к шкафу — из пьесы; о ней вспоминают и Качалов, и Станиславский. Вид шкафа наш: снимка первого акта под рукой не было.', at('tikhonov1986', 'с. 412, 422')),
      detail: yes('Через час на сцене чествовали уже самого автора, и теми же словами.', at('tikhonov1986', 'с. 412')) },
    { id: 'venok', name: 'Венок с музейным шитьём', shape: 'vs-wreath', space: 'scena', at: [TABLE[0] + 0.32, SY, TABLE[1] + 0.44], turn: 180, lenses: ['art', 'society'],
      caption: yes('Станиславский объездил антиквариев, нашёл только старинную шитую ткань и украсил ею венок.', at('tikhonov1986', 'с. 411')),
      detail: yes('«Послушайте, ведь это же чудесная вещь, она же должна быть в музее», попрекал его потом Чехов.', at('tikhonov1986', 'с. 411')) },
    { id: 'chernilnitsa', name: 'Чернильница и серебряное перо', shape: 'vs-inkwell', space: 'scena', at: [TABLE[0] + 0.28, SY + 0.75, TABLE[1] - 0.12], turn: 186, lenses: ['society'],
      caption: yes('«Нельзя же, послушайте, подносить писателю серебряное перо и старинную чернильницу».', at('tikhonov1986', 'с. 412')),
      detail: yes('Ночью Вишневский привёз все подарки к нему домой. Над «допотопной чернильницей» Чехов хохотал.', at('vishnevsky1928', 'с. 97–98')) },
    { id: 'kartochka', name: 'Карточка Горького', shape: 'vs-card', space: 'scena', at: [TABLE[0] - 0.42, SY + 0.795, TABLE[1] + 0.02], turn: 172, lenses: ['society', 'history'],
      caption: yes('«Антону Павловичу Чехову А. Пешков. Января 17. 1904».', at('chronicle1958', 'с. 465')),
      detail: once('Днём Горький в гостинице «Княжий двор» добывал паспорта двум людям, жившим по чужим документам. Вечером он здесь.', 'Воспоминание В. Н. Кольберг, пересказано в «Летописи» (с. 465).', at('chronicle1958', 'с. 465')) },
    { id: 'larets', name: 'Ларец с портретами', shape: 'vs-casket', space: 'scena', at: [LUZHSKY[0] + 0.27, SY + 1.0, LUZHSKY[1] + 0.03], turn: 262, lenses: ['art', 'society'],
      caption: yes('Подарок театра: ларец с портретами всех артистов. Его поднесут последним.', at('izmailov1916', 'с. 504–505'), at('vishnevsky1928', 'с. 92')),
      detail: yes('«Наш театр в такой степени обязан твоему таланту, твоему нежному сердцу, твоей чистой душе, что ты по праву можешь сказать: это мой театр».', at('vishnevsky1928', 'с. 92–93'), at('izmailov1916', 'с. 505')),
      action: { verb: 'Открыть', done: 'Открыт', states: 2 } },
    { id: 'kreslo', name: 'Большое кресло', shape: 'vs-chair', space: 'scena', at: [3.36, SY, -1.76], turn: 188, lenses: ['history'],
      caption: once('Кресло стоит в двух шагах от него.', '«Сел в большое кресло», пишет Измайлов; Станиславский и Качалов помнят, что он стоял до конца. Где стояло кресло, не сказано, вид его наш.', at('izmailov1916', 'с. 505'), at('tikhonov1986', 'с. 412, 423')),
      detail: yes('Письмо Чехова об этом вечере: чествовали «так широко, радушно и в сущности так неожиданно, что я до сих пор никак не могу прийти в себя».', at('izmailov1916', 'с. 505')) },
    { id: 'pyesa', name: 'Экземпляр помощника', shape: 'mkht-script', space: 'scena', at: [PROMPT[0], SY + 0.91, PROMPT[1]], turn: 160, lenses: ['art', 'society'],
      caption: yes('«Купи за три тысячи всю пьесу навсегда», предлагал автор театру «не совсем шутя».', at('nemirovich1936', 'с. 228')),
      detail: yes('За десять лет она принесла больше тридцати тысяч.', at('izmailov1916', 'с. 504')),
      action: { verb: 'Раскрыть', done: 'Раскрыт', states: 2 } },
    { id: 'krug', name: 'Рычаг круга', shape: 'mkht-lever', space: 'scena', at: [LEVER[0], SY, LEVER[1]], turn: 90, lenses: ['society', 'science'],
      caption: yes('Сцену с кругом Савва Морозов построил на свои деньги. С 1902 года он председатель правления театра.', at('stanislavsky1924', 'p. 387–388'), at('vishnevsky1928', 'с. 88–89')),
      detail: once('Был ли он в этот вечер в зале, мы не знаем: ни один прочитанный рассказ его не называет.', 'Поэтому его фигуры здесь нет.', at('vishnevsky1928', 'с. 89')) },
    { id: 'palka', name: 'Палка и цилиндр Фирса', shape: 'vs-stick', space: 'scena', at: [FIRS[0] - 0.1, F + 0.46, FIRS[1] - 0.08], turn: 84, seen: [18, 32], lenses: ['art'],
      caption: once('Последний акт уже готов. Все уедут, а старика забудут в запертом доме, и он ляжет на этот диван.', 'По снимку финала: Фирс лежит, палка у руки. Цилиндр наш.', at('mhat1938', 'с. 175')),
      detail: yes('Звук далёкой лопнувшей струны никак не выходил. Чехов сам ходил за кулисы и советовал брать его голосом; пробовал Грибунин, «и тоже не выходило».', at('nemirovich1989', 'с. 392')) },
    { id: 'pepelnitsa', name: 'Пепельница Качалова', shape: 'vs-ashtray', space: 'ubornaya', at: [TOILET[0] - 0.1, SY + 0.77, TOILET[1] - 0.12], turn: 170, lenses: ['society', 'science'],
      caption: yes('Чехов-врач всё уговаривал Качалова бросить курить и пить рыбий жир.', at('tikhonov1986', 'с. 422')),
      detail: yes('После занавеса его приведут сюда под руки Горький и Миролюбов. «Он курить не будет», скажет Горький про Качалова и выгонит остальных в коридор.', at('tikhonov1986', 'с. 423')) },
  ],
  quest: {
    title: 'Именинник',
    steps: [
      { prompt: 'Именинника до середины вечера в театре не было. Найдите в фойе вещь, по которой он хотел следить за премьерой.', need: { looked: 'telefon' },
        reveal: yes('Премьера совпала с его именинами случайно. «Москва предчувствовала, что она в последний раз может увидеть любимого писателя».', at('nemirovich1936', 'с. 228')) },
      { prompt: 'Теперь на сцену. Раскройте адрес и вспомните, к чему в пьесе обращаются такими же словами.', need: { item: 'adres', state: 1 },
        reveal: yes('Чехов тихонько подсказал актёрам: «Шкаф». «Мы еле удержались, чтобы не фыркнуть».', at('tikhonov1986', 'с. 422')) },
      { prompt: 'Театр говорит последним. Откройте то, что держит Лужский.', need: { item: 'larets', state: 1 },
        reveal: yes('«Народная поговорка говорит: Антон — прибавление дня. И мы скажем: наш Антон прибавляет нам дня, а стало быть, и света, и радостей, и близости чудесной весны».', at('vishnevsky1928', 'с. 93'), at('izmailov1916', 'с. 505')) },
    ],
    finale: yes('Весны осталась одна. Летом он умрёт. «Вишнёвый сад» станет знаком театра, который купец построил для пьес врача.', at('tikhonov1986', 'с. 412'), at('nemirovich1936', 'с. 228')),
  },
  choice: {
    step: 3,
    prompt: yes('Он стоит уже долго, бледный, кашляет в платок. Из зала кричат: «Просим Антона Павловича сесть!» Кресло рядом. Что вы сделаете?', at('tikhonov1986', 'с. 412, 423'), at('izmailov1916', 'с. 505')),
    options: [
      { id: 'kreslo', label: 'Подвинуть кресло',
        reveal: once('Он «уступил просьбам и сел в большое кресло».', 'Так пишет биограф Измайлов по рассказу критика Эфроса (с. 505). Два актёра, стоявшие рядом, помнят иначе.', at('izmailov1916', 'с. 505')) },
      { id: 'kriknut', label: 'Крикнуть с залом: «Сядьте!»',
        reveal: yes('«Он делал публике успокаивающие жесты рукой и продолжал стоять», вспоминал Качалов.', at('tikhonov1986', 'с. 423')) },
      { id: 'molchat', label: 'Молча слушать дальше',
        reveal: yes('Станиславский: он «нахмурился и простоял всё длинное и тягучее торжество». «От него отдавало похоронами. Было тоскливо на душе».', at('tikhonov1986', 'с. 412')) },
    ],
    after: yes('Опустили занавес, и его увели к Качалову на диван. «Ложитесь, протяните ноги!» командовал Горький. «Ложиться мне незачем и ноги протягивать ещё не собираюсь», отшутился Чехов.', at('tikhonov1986', 'с. 423')),
  },
  eggs: [
    { id: 'myshelovka', item: 'chernilnitsa', title: 'Что дарить писателю',
      reveal: yes('«Мышеловку. Послушайте, мышей же надо истреблять». Понравился ему один подарок, от художника Коровина: удочки.', at('tikhonov1986', 'с. 412')) },
    { id: 'mundshtuk', item: 'pepelnitsa', title: 'А жаль',
      reveal: yes('Качалов обещал бросить курить. Чехов похвалил, вышел и тут же вернулся: «А жаль, что вы бросите курить, я как раз собирался вам хороший мундштук подарить…»', at('tikhonov1986', 'с. 422')) },
    { id: 'tri', item: 'pyesa', title: 'Три тысячи',
      reveal: yes('Столько же, по его подсчёту, стоила сельская школа, какую он строил в Мелихове.', at('garnett1920', 'с. 347')) },
  ],
  horizon: {
    then: yes('Гостиная третьего акта: только что продан вишнёвый сад, и купил его внук крепостного. В зале сидят и те, у кого такие сады были, и те, кто их покупает.', at('mhat1938', 'с. 164–165'), at('nemirovich1936', 'с. 228')),
    today: { ...yes('Театр по-прежнему играет в этом доме в Камергерском переулке и носит имя Чехова.', at('bre-mhat', 'статья о театре', 'S')), asof: '2022' },
  },
  sametime: [
    { id: 'pasporta', date: '1904-01-30', place: 'Москва, гостиница «Княжий двор»',
      line: once('Тем же днём Горький передаёт паспорта двум нелегалам; за ними посылали на квартиру к Андреевой, которая вечером играет Варю.', 'Воспоминание В. Н. Кольберг.', at('chronicle1958', 'с. 465')) },
    { id: 'levitan', date: '1904', place: 'Ялта',
      line: yes('В его ялтинском кабинете висят стога в лунную ночь: их написал для камина Левитан.', at('tikhonov1986', 'с. 559')) },
    { id: 'diaghilev', date: '1904', place: 'Петербург',
      line: yes('Сергей Дягилев годами звал его в «Мир искусства». Не дозвался.', at('tikhonov1986', 'с. 5–6')) },
  ],
  sound: [
    { id: 'crowd', space: 'zal', gain: 0.4, note: once('Гул полного зала.', 'Об аплодисментах и криках «Сядьте!» — Вишневский, с. 92, Качалов, с. 423; звук наш.', at('vishnevsky1928', 'с. 92')) },
    { id: 'steps', space: '*', gain: 0.25, note: ours('Ваши шаги по доскам.', 'Звук наш.') },
  ],
  sources: [
    { id: 'tikhonov1986', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. И. Качалов; К. С. Станиславский и др.', title: 'А. П. Чехов в воспоминаниях современников. М.: Художественная литература, 1986', year: 1986, url: 'https://archive.org/details/1986_20221007', note: 'С. 411, 412, 422, 423 сверены по изображениям страниц.' },
    { id: 'izmailov1916', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. А. Измайлов', title: 'Чехов. 1860—1904. Биографический набросок. М.: Т-во И. Д. Сытина, 1916', year: 1916, url: 'https://archive.org/details/chehov28', note: 'О вечере пишет по рассказу Н. Е. Эфроса. С. 504, 505 сверены по изображениям.' },
    { id: 'vishnevsky1928', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'А. Л. Вишневский', title: 'Клочки воспоминаний. Л.: Academia, 1928', year: 1928, url: 'https://archive.org/details/1928_20250815' },
    { id: 'nemirovich1936', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Вл. И. Немирович-Данченко', title: 'Из прошлого. М.: Academia, 1936', year: 1936, url: 'https://archive.org/details/1936_20251022' },
    { id: 'nemirovich1989', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Вл. И. Немирович-Данченко', title: 'Рождение театра. М.: Правда, 1989', year: 1989, url: 'https://archive.org/details/1989_20221205' },
    { id: 'stanislavsky1924', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Constantin Stanislavsky', title: 'My Life in Art. Boston: Little, Brown, and Company, 1924', year: 1924, url: 'https://archive.org/details/mylifeinart00stanrich' },
    { id: 'mhat1938', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Музей МХАТ (сборник)', title: 'Московский Художественный театр в иллюстрациях и документах. 1898—1938. М., 1938', year: 1938, url: 'https://archive.org/details/1898-1938-1938', note: 'Снимки не воспроизводятся: по ним сделаны лица актёров в ролях, зал и детская последнего акта.' },
    { id: 'sayler1922', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Oliver M. Sayler', title: 'The Russian Theatre. New York: Brentano’s, 1922', year: 1922, url: 'https://archive.org/details/russiantheatre00sayl', note: 'Вклейка к с. 47: третий акт целиком. Исполнители на снимке поздние, декорация Симова.' },
    { id: 'chronicle1958', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Академия наук СССР', title: 'Летопись жизни и творчества А. М. Горького. Вып. 1. 1868—1907. М., 1958', year: 1958, url: 'https://archive.org/details/4.-1930-1936.-.-.-.-1960' },
    { id: 'orgbl1941', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Государственная библиотека СССР им. В. И. Ленина', title: 'Записки отдела рукописей. Вып. 8. А. П. Чехов. М., 1941', year: 1941, url: 'https://archive.org/details/zapiskiotdelarukopisejvyp8apchehov50', note: 'Полные тексты двух адресов, с. 86—87.' },
    { id: 'olrs1906', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Общество любителей российской словесности', title: 'Памяти А. П. Чехова. М., 1906', year: 1906, url: 'https://archive.org/details/pamjatiapchehova80' },
    { id: 'garnett1920', sourceType: 'letters', host: 'facsimile', authorOrInstitution: 'А. П. Чехов; пер. К. Гарнетт', title: 'Letters of Anton Chekhov to His Family and Friends. 1920', year: 1920, url: 'https://archive.org/details/lettersofantonch00chek' },
    { id: 'bre-mhat', sourceType: 'encyclopedia', host: 'official_site', authorOrInstitution: 'Большая российская энциклопедия', title: 'Московский Художественный академический театр // Большая российская энциклопедия, портал', year: 2022, url: 'https://bigenc.ru/c/moskovskii-khudozhestvennyi-akademicheskii-teatr-5c0c2c' },
  ] as RoomScene['sources'],
  people: peopleOfTheNight({ SY, F, PROMPT, LEVER, PHONE, SOFA }),
  clutter,
  view: 'street',
  gaps: [
    'Снимка чествования мы не нашли; кто где стоял, никто не записал. Качалов пишет только, что актёры были рядом.',
    'Свидетели расходятся, сел ли Чехов в кресло. Поэтому кресло пустое, а решает зритель.',
    'Кто начал речь словами «Дорогой и многоуважаемый», не названо: у Станиславского по-русски это литератор, по-английски профессор.',
    'Савву Морозова в тот вечер источники не называют, и в сцене его нет.',
    'Декорации сняты в чёрно-белых фотографиях, одна из них поздняя; цвета наши.',
    'Лица Веселовского, Федотовой, Лужского, Вишневского, Андреевой, Муратовой и Халютиной наши: портретов с чистой датой под рукой не было.',
  ],
};
