/* Москва, Камергерский переулок, осень 1902 года, вечер: театр Омона перестраивают для Художественного театра. На сцене стук
   топоров, в зал несут кресла, маляры белят стены, у электриков сохнет цветной лак на лампах. Платит Савва Морозов, сын хозяина
   Никольской мануфактуры; он же смотрит за светом и всё лето прожил в комнатке у театральной конторы. Максим Горький встретил его
   здесь: «Стоя на сцене с рулеткой в руках, в сюртуке, выпачканном известью…» Зритель, который в сцене 1885 года гасил газ, чтобы
   остановить фабрику, здесь меняет свет и поворачивает круг, чтобы начался спектакль.

   Источники, прочитанные 24 декабря 2026 года (V — слова сверены по снимку страницы или по печатному тексту издания): «Московский
   Художественный театр. 1898—1938» (М., 1938), с. 682, 689—690 (описание «Русских ведомостей»), снимки с. 21, 23, 25, 126; K. Stanislavsky,
   «My Life in Art» (Boston, 1924), p. 385—393; М. Горький, «Литературные портреты» (1957), с. 13—14; Вл. И. Немирович-Данченко, «Из
   прошлого» (1936), с. 137—138; «Фабрики… Владимирской губернии» (1890), с. 19.

   День не назван ни одним из них: «театр спешно готовился открыть сезон в новом помещении» (Горький). Дата в календаре сцены условная.
   Люди — mkht/people.ts: Савва с рулеткой, Горький, Станиславский, столяры, электрики, швея. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';
import { peopleOfTheStage, SAVVA } from './mkht/people';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the plan: x east, z south, y up; the portal at z = 0, the stage north of it, the hall south ————
   The proportions of the portal and the hall are read off the photographs of 1938 (p. 23, 25); the measures in metres, the depth of
   the stage, the size of the disc and the rooms round it are ours */
export const SY = 1.0, SX = 14, SZ = -18.5, ST = 17;            // the stage: its level, half its width, its back wall, the grid's height
export const CZ = -9.6, DR = 8.0;                               // the turning floor: its middle, its radius
export const HX = 11, HZ = 24, HH = 12.4;                       // the hall
const TY = -3.0, TX = 9.6, TZ0 = -17.6, TZ1 = -1.8;      // the trap room under the stage
export const FZ0 = 24.6, FZ1 = 31.4, FX = 12, FH = 4.4;         // the foyer
export const RX0 = 14.6, RX1 = 18.6, RZ0 = -8.2, RZ1 = -4.2, RH = 2.9;   // the small room by the office

export const LIME = 0xe7e1d2, EDGE = 0xa9a28e, OAK = 0x5e432c, OAKD = 0x44301f, BOARD = 0x8a6f4c, BRICK = 0x8a4630, IRON = 0x2c2f30, CANVAS = 0xb9ab8a, POLE = 0x8f7750;
const r2 = (v: number) => Math.round(v * 100) / 100;
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
/* to the millimetre: a leaf of 4 mm rounded to centimetres has no thickness, and flickers against the wall it lies on */
const r3 = (v: number) => Math.round(v * 1000) / 1000;
export const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [r3(x), r3(y), r3(z)], size: [r3(w), h, r3(d)], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });

/* ———— the stage house ———— */
const DROPS = [-3.6, -5.2, -13.8, -15.4, -16.6];          // the cloths and flats hung up in the flies, seen from below
/** the stage house; `ready` for a night when a play is given (cherry-orchard-1904.ts): without the builders' things */
export function stage(ready = false): FabricPart[] {
  const out: FabricPart[] = [];
  /* the floor in four pieces round the disc's square, the boards run towards the hall; the disc is the turntable's own */
  const S = DR + 0.15;
  out.push(box(0, SY - 0.14, (0 + CZ + S) / 2 - 0.05, 2 * SX, 0.14, -(CZ + S) - 0.1, 'board', BOARD), box(0, SY - 0.14, (CZ - S + SZ) / 2, 2 * SX, 0.14, CZ - S - SZ, 'board', BOARD));
  for (const s of [-1, 1]) out.push(box(s * (S + SX) / 2, SY - 0.14, CZ, SX - S, 0.14, 2 * S, 'board', BOARD));
  out.push(box(0, SY - 0.13, CZ, 2 * S, 0.125, 2 * S, 'board', BOARD));
  /* the brick walls, limewashed to the height of a man's reach; doors to the side: the west stair, the east passage */
  out.push(box(0, SY - 0.2, SZ - 0.3, 2 * SX + 1.2, ST, 0.6, 'brick', BRICK), box(0, SY, SZ + 0.02, 2 * SX, 2.2, 0.03, 'plaster', 0xb9b09a));
  out.push(box(-SX - 0.3, SY - 0.2, SZ / 2, 0.6, ST, -SZ, 'brick', BRICK));
  out.push(box(SX + 0.3, SY - 0.2, (SZ + RDZ - 0.5) / 2, 0.6, ST, RDZ - 0.5 - SZ, 'brick', BRICK), box(SX + 0.3, SY - 0.2, (RDZ + 0.5) / 2, 0.6, ST, -(RDZ + 0.5), 'brick', BRICK), box(SX + 0.3, SY + 2.1, RDZ, 0.6, ST - 2.3, 1.0, 'brick', BRICK));
  for (const s of [-1, 1]) out.push(box(SX + 0.3, SY, RDZ + s * 0.46, 0.68, 2.1, 0.08, 'timber', OAK));
  /* the portal's own wall beyond the hall's width */
  for (const s of [-1, 1]) out.push(box(s * (HX + SX) / 2, 0, -0.25, SX - HX, ST, 0.5, 'brick', BRICK));
  out.push(box(0, HH, -0.25, 2 * HX, ST - HH + 0.8, 0.5, 'brick', BRICK));
  /* two working galleries on each side wall, their rails, the ropes made fast to a pin-rail */
  for (const s of [-1, 1]) {
    for (const y of [6.2, 10.4]) {
      out.push(box(s * (SX - 0.75), y, SZ / 2, 1.5, 0.12, -SZ - 0.6, 'board', 0x6e583a), box(s * (SX - 1.48), y + 0.95, SZ / 2, 0.07, 0.07, -SZ - 0.6, 'timber', POLE), box(s * (SX - 1.48), y + 0.5, SZ / 2, 0.05, 0.05, -SZ - 0.6, 'timber', POLE));
      for (let z = -1.4; z > SZ + 0.6; z -= 2.4) out.push(box(s * (SX - 1.48), y, z, 0.08, 1.0, 0.08, 'timber', POLE), box(s * (SX - 0.7), y - 0.5, z, 1.3, 0.1, 0.1, 'iron', IRON));
    }
    for (let i = 0; i < 26; i++) { const z = r2(-2 - i * 0.6); out.push(box(s * (SX - 0.16), SY + 0.4 + 1.1 * hash1(i), z, 0.025, ST - 3 - 2 * hash1(i + 3), 0.025, 'cloth', 0xa08c62)); if (i % 2) out.push(box(s * (SX - 0.14), SY + 0.95, z, 0.12, 0.34, 0.14, 'cloth', 0x9a8560)); }
    out.push(box(s * (SX - 0.12), SY + 1.3, SZ / 2, 0.16, 0.12, 15.6, 'oak', OAKD));
  }
  /* the grid: beams and laths under the roof, soaked against fire */
  for (let x = -12.5; x <= 12.6; x += 2.5) out.push(box(x, ST - 0.6, SZ / 2, 0.22, 0.3, -SZ, 'timber', 0x5a4830));
  for (let z = -1; z > SZ; z -= 0.8) out.push(box(0, ST - 0.3, z, 2 * SX, 0.06, 0.22, 'timber', 0x6a5638));
  out.push(box(0, ST + 0.2, SZ / 2, 2 * SX + 1, 0.3, -SZ + 1, 'board', 0x3e3426));
  /* what hangs in the flies: rolled out cloths on their battens, let down «въ развёрнутомъ видѣ» */
  DROPS.forEach((z, i) => {
    const y = 8.6 + hash1(i * 3.7) * 1.4, t = [0x6e7c84, 0x5f6a4e, 0xb2a27c, 0x4e5a6e, 0x8a6a4a][i]!;
    out.push(box(0, y, z, 16.5, 6.2, 0.03, 'cloth', t), box(0, y - 0.06, z, 16.9, 0.09, 0.09, 'timber', POLE), box(0, y + 6.2, z, 16.9, 0.09, 0.09, 'timber', POLE));
    for (const x of [-7.6, -2.6, 2.6, 7.6]) out.push(box(x, y + 6.25, z, 0.02, ST - y - 6.8, 0.02, 'cloth', 0xa08c62));
  });
  /* flats leaning against the back wall, their canvas backs with the painters' numbers left out */
  for (const [x, w, h, t] of [[-10.6, 2.2, 3.6, 5], [-9.2, 1.7, 3.6, 8], [9.6, 2.4, 3.6, -4], [11.4, 1.6, 3.2, -9]] as const) {
    out.push(box(x, SY, SZ + 0.55, w, h, 0.03, 'cloth', CANVAS, undefined, t));
    for (const d of [-1, 1]) out.push(box(x + (d * (w / 2 - 0.05)), SY, SZ + 0.6, 0.08, h, 0.04, 'timber', POLE, undefined, t));
    out.push(box(x, SY + h * 0.5, SZ + 0.61, w - 0.1, 0.08, 0.04, 'timber', POLE, undefined, t));
  }
  if (!ready) {
  /* the electricians' bench by the west wall, their shelf of bulbs; the joiners' trestles by the east side with a frame laid across */
  out.push(box(BENCH[0], SY + 0.82, BENCH[1], 0.75, 0.06, 2.6, 'oak', 0x7a5a3a));
  for (const a of [-1.15, 1.15]) for (const b of [-0.3, 0.3]) out.push(box(BENCH[0] + b, SY, BENCH[1] + a, 0.09, 0.82, 0.09, 'timber', 0x6a4e34));
  out.push(box(BENCH[0], SY + 0.18, BENCH[1], 0.6, 0.04, 2.3, 'board', 0x7a6040), box(BENCH[0] - 0.1, SY + 0.22, BENCH[1] + 0.6, 0.4, 0.26, 0.5, 'board', 0x8a7050), box(BENCH[0], SY + 0.22, BENCH[1] - 0.6, 0.34, 0.2, 0.7, 'board', 0x6a543a));
  for (const dz of [-0.75, 0.75]) {
    out.push(box(JOIN[0], SY + 0.72, JOIN[1] + dz, 1.1, 0.09, 0.1, 'timber', 0x9a7c52));
    for (const a of [-0.45, 0.45]) for (const b of [-0.16, 0.16]) out.push(box(JOIN[0] + a, SY, JOIN[1] + dz + b, 0.06, 0.74, 0.06, 'timber', 0x9a7c52));
  }
  out.push(box(JOIN[0], SY + 0.81, JOIN[1], 0.9, 0.05, 2.7, 'board', 0xb0905e));
  for (let i = 0; i < 9; i++) out.push(box(JOIN[0] - 1.2 + 2.2 * hash1(i * 2.3), SY, JOIN[1] - 1.4 + 2.9 * hash1(i * 5.1), 0.16 + 0.1 * hash1(i), 0.012, 0.05, 'board', 0xcdb07c, undefined, Math.round(360 * hash1(i + 0.4))));
  /* a step-ladder at the west side, where the lamps are hung */
  for (const s of [-1, 1]) { out.push(box(-9.9 + s * 0.28, SY, -2.35, 0.06, 2.9, 0.05, 'timber', 0xa0835a), box(-9.9 + s * 0.28, SY, -1.55, 0.05, 2.75, 0.04, 'timber', 0xa0835a)); }
  for (let i = 0; i < 8; i++) out.push(box(-9.9, SY + 0.32 + i * 0.33, -2.35, 0.56, 0.04, 0.12, 'timber', 0xa0835a));
  out.push(box(-9.9, SY + 2.86, -1.95, 0.66, 0.05, 0.86, 'timber', 0xa0835a));
  /* what a stage being built is full of: a stack of new boards, a flat laid on trestles to be painted, its pots, coils of rope, boxes */
  for (let i = 0; i < 14; i++) out.push(box(10.9 + 0.24 * (i % 5) + (Math.floor(i / 5) % 2) * 0.05, SY + Math.floor(i / 5) * 0.052, -14.9 + 0.2 * hash1(i), 0.22, 0.05, 3.4 + 0.3 * hash1(i + 8), 'board', i % 3 ? 0xc09c68 : 0xb08a58));
  for (const dz of [-0.9, 0.9]) { out.push(box(FLAT[0], SY + 0.6, FLAT[1] + dz, 1.7, 0.08, 0.09, 'timber', 0x9a7c52)); for (const a of [-0.7, 0.7]) out.push(box(FLAT[0] + a, SY, FLAT[1] + dz, 0.06, 0.62, 0.3, 'timber', 0x9a7c52)); }
  out.push(box(FLAT[0], SY + 0.68, FLAT[1], 1.6, 0.05, 2.7, 'cloth', 0xbfb291), box(FLAT[0] - 0.1, SY + 0.728, FLAT[1] - 0.6, 1.2, 0.006, 1.2, 'paper', 0x7a8a76), box(FLAT[0] + 0.3, SY + 0.73, FLAT[1] - 0.3, 0.7, 0.008, 0.5, 'paper', 0x5f7466, undefined, 12));
  for (const [x, z, t] of [[FLAT[0] + 1.15, FLAT[1] - 0.7, 0x5f7466], [FLAT[0] + 1.3, FLAT[1] - 0.25, 0xd9d2c0], [FLAT[0] + 1.05, FLAT[1] + 0.2, 0x8a4a38]] as const)
    out.push({ kind: 'cylinder', at: [x, SY, z], size: [0.3, 0.3, 0.3], material: 'timber', tint: 0x7a6244 }, { kind: 'cylinder', at: [x, SY + 0.3, z], size: [0.25, 0.006, 0.25], material: 'plaster', tint: t });
  }
  for (const [x, z] of [[12.6, -2.9], [12.9, -3.6], [-9.0, -17.3], [-13.2, -8.4]] as const) for (let k = 0; k < 4; k++) out.push({ kind: 'cylinder', at: [r2(x + 0.02 * (k % 2)), SY + k * 0.055, z], size: [0.56 - 0.03 * k, 0.055, 0.56 - 0.03 * k], material: 'cloth', tint: k % 2 ? 0xa89468 : 0x988458 });
  if (!ready) {
  for (const [x, z, t] of [[-12.6, -2.9, 8], [-11.8, -2.6, -12], [12.7, -8.2, 5]] as const) out.push(box(x, SY, z, 0.8, 0.5, 0.55, 'board', 0x9a7a4e, undefined, t), box(x, SY + 0.5, z, 0.7, 0.1, 0.45, 'thatch', 0xb8a468, undefined, t));
  }
  /* the prompter's desk is set at the side while the floor is laid */
  out.push(box(PROMPT[0], SY + 0.86, PROMPT[1], 0.7, 0.05, 0.5, 'oak', OAK), box(PROMPT[0], SY, PROMPT[1], 0.1, 0.86, 0.1, 'oak', OAKD), box(PROMPT[0], SY, PROMPT[1], 0.5, 0.05, 0.4, 'oak', OAKD));
  /* the stairs down to the trap room: a hatch in the floor's west corner with its rail */
  out.push(box(HATCH[0], SY + 0.005, HATCH[1], 1.2, 0.02, 2.0, 'board', 0x2a241c));
  for (const [dx, dz, w, d] of [[-0.62, 0, 0.06, 2.1], [0.62, 0, 0.06, 2.1], [0, -1.04, 1.3, 0.06]] as const) out.push(box(HATCH[0] + dx, SY + 0.95, HATCH[1] + dz, w, 0.06, d, 'iron', IRON));
  for (const [dx, dz] of [[-0.62, -1.02], [0.62, -1.02], [-0.62, 1.02], [0.62, 1.02], [-0.62, 0], [0.62, 0]] as const) out.push(box(HATCH[0] + dx, SY, HATCH[1] + dz, 0.05, 0.98, 0.05, 'iron', IRON));
  return out;
}
export const RDZ = -6.2;                                         // the axis of the east door, to the small room
export const BENCH: [number, number] = [-12.9, -5.4], JOIN: [number, number] = [11.2, -10.6], PROMPT: [number, number] = [8.9, -1.6], HATCH: [number, number] = [-12.6, -14.2], LEVER: [number, number] = [9.2, -3.4], FLAT: [number, number] = [-11.6, -10.8];

/* ———— the disc: two halves built alike underfoot. One is the Bessemenovs' room (Gorky's «Мещане», after the photograph on p. 126 of the
   1938 book: papered walls with sprigs, a black window with thin bars, a dark sofa under it); the other a peasant yard for Tolstoy's
   «Власть тьмы», the theatre's next first night (5 November 1902). The furniture's places and the yard are ours ———— */
function disc(): FabricPart[] {
  const out: FabricPart[] = [];
  out.push({ kind: 'cylinder', at: [0, -0.02, 0], size: [2 * DR, 0.05, 2 * DR], material: 'board', tint: 0x9a7e56 }, { kind: 'cylinder', at: [0, -0.03, 0], size: [2 * DR + 0.12, 0.05, 2 * DR + 0.12], material: 'iron', tint: 0x4a4e4e });
  const y = 0.03, W = 5.6, h = 3.8;
  /* the wall between the halves: papered flats on the south side, their window; the side flats come forward at a slant */
  const wall = (x0: number, x1: number, y0: number, y1: number) => out.push(box((x0 + x1) / 2, y + y0, 0.12, x1 - x0, y1 - y0, 0.06, 'plaster', 0xb9a58c));
  wall(-W, -2.4, 0, h); wall(0.6, W, 0, h); wall(-2.4, 0.6, 0, 1.15); wall(-2.4, 0.6, 2.95, h);
  out.push(box(-0.9, y + 1.15, 0.1, 3.0, 1.8, 0.03, 'glass', 0x1a2230, 0.05));
  for (let i = 0; i <= 4; i++) out.push(box(-2.4 + i * 0.75, y + 1.15, 0.15, 0.06, 1.8, 0.05, 'timber', 0xcabfa6));
  for (const yy of [1.13, 2.05, 2.93]) out.push(box(-0.9, y + yy, 0.15, 3.1, 0.06, 0.06, 'timber', 0xcabfa6));
  out.push(box(0, y, 0.17, 2 * W, 0.16, 0.04, 'timber', 0x5a4632));
  /* sprigs of the paper: a stalk, two leaves, a small flower of three petals, the size of a palm */
  const bit = (x: number, yy: number, z: number, w: number, hh: number, d: number, tint: number, turn?: number): FabricPart => ({ kind: 'box', at: [x, yy, z], size: [w, hh, d], material: 'plaster', tint, ...(turn ? { turn } : {}) });
  const sprig = (put: (du: number, dy: number, w: number, hh: number, tint: number) => void) => {
    put(0, 0, 0.007, 0.1, 0x5f6e4e); put(-0.018, 0.034, 0.03, 0.011, 0x6a7a56); put(0.018, 0.052, 0.03, 0.011, 0x6a7a56);
    put(-0.017, 0.1, 0.02, 0.022, 0x9a5a50); put(0.017, 0.1, 0.02, 0.022, 0x9a5a50); put(0, 0.112, 0.022, 0.028, 0x8a463e);
  };
  for (let i = 0; i < 100; i++) {
    const x = -5.4 + (i % 20) * 0.56 + (Math.floor(i / 20) % 2) * 0.28, yy = 0.42 + Math.floor(i / 20) * 0.7;
    if (x < 5.5 && !(x > -2.6 && x < 0.8 && yy > 0.9 && yy < 3)) sprig((du, dy, w, hh, t) => out.push(bit(x + du, y + yy + dy, 0.153, w, hh, 0.006, t)));
  }
  for (const s of [-1, 1]) {
    out.push(box(s * 6.2, y, 1.45, 0.06, h, 3.0, 'plaster', 0xb9a58c, undefined, s * -24));
    out.push(box(s * 5.95, y, 1.52, 0.05, 2.15, 0.95, 'board', 0x6a4a30, undefined, s * -24), box(s * 5.92, y + 1.02, 1.85, 0.05, 0.05, 0.05, 'copper', 0xb08a3f));
  }
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) {
    const u = -1.1 + (i % 4) * 0.62 + (Math.floor(i / 4) % 2) * 0.3, yy = 0.42 + Math.floor(i / 4) * 0.7, c = Math.cos(24 * Math.PI / 180), n = Math.sin(24 * Math.PI / 180);
    if (Math.abs(u - 0.1) < 0.62 && yy < 2.3) continue;
    sprig((du, dy, w, hh, t) => out.push(bit(s * (6.2 - 0.034 * c - (u + du) * n), y + yy + dy, 1.45 + (u + du) * c - 0.034 * n, 0.006, hh, w, t, s * -24)));
  }
  /* the backs of the side flats: raw canvas on a frame of laths */
  for (const s of [-1, 1]) {
    const c = Math.cos(24 * Math.PI / 180), n = Math.sin(24 * Math.PI / 180), P = (u: number, o: number): [number, number] => [s * (6.2 + o * c - u * n), 1.45 + u * c + o * n];
    const put = (u: number, o: number, yy: number, w: number, hh: number, d: number, m: 'cloth' | 'timber', t: number) => { const [x, z] = P(u, o); out.push(box(x, y + yy, z, w, hh, d, m, t, undefined, s * -24)); };
    put(0, 0.036, 0.02, 0.012, h - 0.04, 2.96, 'cloth', CANVAS);
    for (const u of [-1.45, 0, 1.45]) put(u, 0.065, 0, 0.05, h, 0.08, 'timber', POLE);
    for (const yy of [0.05, 1.8, h - 0.12]) put(0, 0.068, yy, 0.04, 0.08, 2.9, 'timber', POLE);
  }
  /* the sofa of black oilcloth under the window; the table with the lamp and the samovar, four chairs; the cupboard */
  out.push(box(-1.2, y, 0.72, 2.0, 0.42, 0.8, 'cloth', 0x24201c), box(-1.2, y + 0.42, 0.36, 2.0, 0.62, 0.14, 'cloth', 0x2a2520), box(-1.2, y + 1.02, 0.36, 2.1, 0.09, 0.17, 'oak', 0x4a3222));
  for (const s of [-1, 1]) out.push(box(-1.2 + s * 1.02, y, 0.7, 0.12, 0.68, 0.84, 'oak', 0x4a3222));
  out.push(box(2.6, y + 0.72, 2.2, 1.7, 0.05, 1.1, 'oak', 0x6a4a30), box(2.6, y + 0.77, 2.2, 1.9, 0.012, 1.3, 'cloth', 0x8a3a34), box(2.6, y + 0.5, 2.86, 1.9, 0.28, 0.012, 'cloth', 0x8a3a34));
  for (const a of [-0.75, 0.75]) for (const b of [-0.45, 0.45]) out.push(box(2.6 + a, y, 2.2 + b, 0.09, 0.72, 0.09, 'oak', 0x5a3e28));
  for (const [x, z, t] of [[1.45, 2.2, 90], [3.75, 2.2, -90], [2.2, 3.2, 180], [3.05, 1.2, 0]] as const) {
    const c = Math.cos((t * Math.PI) / 180), sn = Math.sin((t * Math.PI) / 180);
    out.push(box(x, y + 0.42, z, 0.44, 0.05, 0.42, 'oak', 0x5a3e28, undefined, t), box(x - sn * -0.2 * -1, y + 0.47, z - c * 0.2, 0.42, 0.5, 0.04, 'oak', 0x5a3e28, undefined, t));
    for (const a of [-0.18, 0.18]) for (const b of [-0.17, 0.17]) out.push(box(x + a, y, z + b, 0.04, 0.42, 0.04, 'oak', 0x5a3e28));
  }
  out.push({ kind: 'cylinder', at: [2.35, y + 0.78, 2.1], size: [0.26, 0.05, 0.26], material: 'copper', tint: 0xb08a3f }, { kind: 'cylinder', at: [2.35, y + 0.83, 2.1], size: [0.2, 0.26, 0.2], material: 'copper', tint: 0xc09a4c }, { kind: 'cone', at: [2.35, y + 1.09, 2.1], size: [0.18, 0.12, 0.18], material: 'copper', tint: 0xb08a3f });
  out.push({ kind: 'cylinder', at: [2.95, y + 0.78, 2.35], size: [0.13, 0.3, 0.13], material: 'copper', tint: 0x8a6a3a }, { kind: 'dome', at: [2.95, y + 1.1, 2.35], size: [0.3, 0.17, 0.3], material: 'glass', tint: 0xe8d8a8, glow: 0.3 });
  out.push(box(4.5, y, 0.55, 1.4, 2.2, 0.55, 'oak', 0x5a3c26), box(4.5, y + 1.1, 0.84, 1.2, 0.95, 0.03, 'glass', 0x5a6a68), box(4.5, y + 2.2, 0.55, 1.56, 0.1, 0.64, 'oak', 0x45301e), box(4.5, y + 0.2, 0.84, 0.6, 0.75, 0.03, 'oak', 0x6a4a30));
  /* the timber behind the paper: braces and weights, seen when the disc is between its two places */
  for (let i = -5; i <= 5; i++) out.push(box(i * 1.1, y, 0.04, 0.08, h, 0.07, 'timber', POLE));
  /* the other half: a wall of logs with a gate under a thatch, a bench of earth along it, a chopping block, a sledge's shafts */
  out.push({ kind: 'palisade', at: [0, y, -0.2], size: [2 * W, 0.2, 0.05], material: 'timber' });
  for (let j = 0; j < 10; j++) out.push(box(0, y + j * 0.25, -0.2, j > 8 ? 2 * W : 3.4, 0.25, 0.22, 'log', 0x7a6248));
  for (let j = 0; j < 9; j++) for (const s of [-1, 1]) out.push(box(s * (s > 0 ? 3.65 : 4.1), y + j * 0.25, -0.2, s > 0 ? 3.9 : 3.0, 0.25, 0.22, 'log', 0x7a6248));
  out.push(box(-2.15, y, -0.24, 0.9, 2.25, 0.1, 'board', 0x5e4a34), { kind: 'gable', at: [0, y + 2.5, -0.75], size: [2 * W + 0.8, 0.95, 1.7], material: 'thatch' });
  out.push(box(1.2, y, -0.72, 2.0, 0.42, 0.8, 'board', 0x7a6248), box(-2.6, y, -2.2, 1.6, 0.05, 1.0, 'board', 0x8a7252), { kind: 'cylinder', at: [-2.9, y, -2.3], size: [0.5, 0.5, 0.5], material: 'timber', tint: 0x8a6e4a }, { kind: 'cylinder', at: [-2.1, y, -2.0], size: [0.34, 0.3, 0.34], material: 'timber', tint: 0x9a7c54 });
  out.push(box(-4.5, y, -0.72, 1.4, 1.3, 0.7, 'thatch', 0x9a8450));
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) out.push(box(s * (6.0 + i * 0.05), y, -0.5 - i * 0.45, 0.07, 1.5, 0.12, 'board', 0x7a684e));
  for (const s of [-1, 1]) out.push(box(s * 6.12, y + 0.5, -1.6, 0.05, 0.08, 2.7, 'timber', 0x6e5a40, undefined, s * 6), box(s * 6.12, y + 1.1, -1.6, 0.05, 0.08, 2.7, 'timber', 0x6e5a40, undefined, s * 6));
  return out;
}

/* ———— the hall ———— */
export const ROWZ = Array.from({ length: 19 }, (_, i) => r2(3.2 + i * 0.98));
export const SEATS: [number, number, number][] = ROWZ.flatMap((z) => Array.from({ length: 13 }, (_, i) => [-1, 1].map((s): [number, number, number] => [r2(s * (0.95 + i * 0.545)), z, 0])).flat()).filter(([, z], n) => z < 16 || hash1(n * 1.7) > 0.16);
export function hall(ready = false): FabricPart[] {
  const out: FabricPart[] = [];
  out.push(box(0, -0.06, HZ / 2, 2 * HX, 0.06, HZ, 'parquet', 0x8a6c48), box(0, -0.002, HZ / 2 + 1, 1.3, 0.014, HZ - 3, 'cloth', 0x5a5a44));
  out.push(box(0, HH, HZ / 2, 2 * HX + 0.8, 0.4, HZ + 0.6, 'plaster', LIME));
  /* the ceiling's lines: bands of darker paint from the portal back */
  for (let i = -3; i <= 3; i++) if (i) out.push(box(i * 0.55, HH - 0.02, 6.5, 0.09, 0.03, 11 - Math.abs(i) * 1.6, 'plaster', EDGE), box(i * 0.55 + 0.22, HH - 0.02, 5.6, 0.04, 0.03, 9 - Math.abs(i) * 1.6, 'plaster', EDGE));
  /* white walls with a barely darker border over an oak panel; the back wall with the door to the foyer */
  for (const s of [-1, 1]) {
    out.push(box(s * (HX + 0.2), 0, (SIDE + 0.55 + HZ) / 2, 0.4, HH, HZ - SIDE - 0.55, 'plaster', LIME), box(s * (HX + 0.2), 0, (SIDE - 0.55) / 2, 0.4, HH, SIDE - 0.55, 'plaster', LIME), box(s * (HX + 0.2), 2.3, SIDE, 0.4, HH - 2.3, 1.1, 'plaster', LIME));
    out.push(box(s * (HX - 0.03), 0, (SIDE + 0.6 + HZ) / 2, 0.06, 1.7, HZ - SIDE - 0.6, 'oak', OAK), box(s * (HX - 0.03), 3.25, HZ / 2, 0.05, 0.16, HZ, 'plaster', EDGE), box(s * (HX - 0.03), 11.4, HZ / 2, 0.05, 0.14, HZ, 'plaster', EDGE));
    for (const d of [-1, 1]) out.push(box(s * (HX - 0.05), 0, SIDE + d * 0.62, 0.16, 2.35, 0.14, 'oak', OAKD));
    if (s > 0) out.push(box(HX - 0.02, 0, SIDE, 0.06, 2.25, 1.0, 'cloth', 0x6a6a4e));
  }
  for (const s of [-1, 1]) out.push(box(s * (HX + 0.75) / 2, 0, HZ + 0.2, HX - 0.75, HH, 0.4, 'plaster', LIME), box(s * (HX + 0.75) / 2, 0, HZ - 0.03, HX - 0.8, 1.7, 0.06, 'oak', OAK), box(s * 0.8, 0, HZ - 0.02, 0.14, 2.5, 0.14, 'oak', OAKD));
  out.push(box(0, 2.45, HZ + 0.2, 1.5, HH - 2.45, 0.4, 'plaster', LIME), box(0, 2.45, HZ - 0.02, 1.76, 0.16, 0.16, 'oak', OAKD));
  /* the two balconies: arms along the walls, a deep one at the back; parapets of dark oak with pale panels, thin posts under them */
  for (const [y, arm, back] of [[3.7, 2.7, 5.4], [7.0, 2.4, 6.2]] as const) {
    for (const s of [-1, 1]) {
      const x = s * (HX - arm / 2), z0 = 3.6, z1 = HZ - back;
      out.push(box(x, y - 0.24, (z0 + z1) / 2, arm, 0.24, z1 - z0, 'plaster', 0xd9d2c0), box(s * (HX - arm), y - 0.14, (z0 + z1) / 2, 0.12, 1.06, z1 - z0, 'oak', OAKD), box(s * (HX - arm), y + 0.92, (z0 + z1) / 2, 0.2, 0.06, z1 - z0, 'oak', OAK), box(x, y - 0.14, z0, arm, 1.06, 0.12, 'oak', OAKD));
      for (let i = 0; i < 4; i++) out.push(box(s * (HX - arm - 0.07), y + 0.16, z0 + 1.6 + i * 3.6, 0.03, 0.42, 0.42, 'plaster', 0xe9e3d3));
      for (let i = 0; i < 13; i++) for (const d of [0.62, 1.5]) out.push(box(s * (HX - arm + d), y, z0 + 0.8 + i * 1.05, 0.46, 0.45, 0.48, 'cloth', 0x5a5a44), box(s * (HX - arm + d + 0.22), y + 0.45, z0 + 0.8 + i * 1.05, 0.05, 0.42, 0.48, 'oak', OAK));
    }
    const zf = HZ - back;
    out.push(box(0, y - 0.24, HZ - back / 2, 2 * HX, 0.24, back, 'plaster', 0xd9d2c0), box(0, y - 0.14, zf, 2 * (HX - arm), 1.06, 0.12, 'oak', OAKD), box(0, y + 0.92, zf, 2 * (HX - arm), 0.06, 0.2, 'oak', OAK));
    for (let k = 0; k < 4; k++) { const z = zf + 0.9 + k * 1.0, yy = y + k * 0.24; if (k) out.push(box(0, y, z + 0.1, 2 * HX - 0.2, k * 0.24, 1.0, 'board', 0x6a5236)); out.push(box(0, yy, z, 2 * HX - 1.6, 0.44, 0.44, 'cloth', 0x5a5a44), box(0, yy + 0.44, z + 0.22, 2 * HX - 1.6, 0.4, 0.05, 'oak', OAK)); }
    for (const x of [-7.4, -2.6, 2.6, 7.4]) out.push({ kind: 'cylinder', at: [x, y - 3.3 + (y > 5 ? 0 : -0.4), zf + 0.5], size: [0.13, 3.06 + (y > 5 ? 0 : 0.4), 0.13], material: 'iron', tint: 0x5a5a50 });
  }
  /* the «контр-рампа»: a light bridge hung before the portal, its lamps turned on the stage from above */
  for (const [y, z] of [[8.72, 1.7], [8.72, 2.3], [9.6, 1.7], [9.6, 2.3]] as const) out.push(box(0, y, z, 2 * HX, 0.06, 0.06, 'iron', 0x8a8a82));
  out.push(box(0, 8.76, 2.0, 2 * HX, 0.03, 0.56, 'board', 0x6a5638));
  for (let x = -10; x <= 10.1; x += 2) for (const z of [1.7, 2.3]) out.push(box(x, 8.72, z, 0.05, 0.94, 0.05, 'iron', 0x8a8a82));
  for (const x of [-6.6, 0, 6.6]) out.push(box(x, 9.6, 2.0, 0.03, HH - 9.6, 0.03, 'iron', 0x5a5a54));
  /* the steps by the west side door up to the stage; the joiners' boards still leaning by the wall, sheets over the last rows */
  out.push({ kind: 'stair', at: [-HX + 1.0, 0, SIDE], size: [1.1, 0.5, 0.9], count: 3, material: 'oak', tint: OAK, turn: 90 });
  if (!ready) for (let i = 0; i < 5; i++) out.push(box(HX - 0.35 - i * 0.05, 0, 3.4 + i * 0.12, 0.03, 3.0 - i * 0.12, 0.2, 'board', 0xb89a68));
  return out;
}
export const SIDE = 1.7;                                          // the axis of the side doors by the portal

/* ———— the trap room: the under-works of the turning floor and the lights ———— */
function trap(): FabricPart[] {
  const out: FabricPart[] = [];
  const h = SY - 0.2 - TY, cz = (TZ0 + TZ1) / 2, d = TZ1 - TZ0;
  out.push(box(0, TY - 0.06, cz, 2 * TX, 0.06, d, 'stone', 0x7a756a));
  for (const s of [-1, 1]) out.push(box(s * (TX + 0.25), TY, cz, 0.5, h, d + 1, 'brick', BRICK));
  for (const z of [TZ0 - 0.25, TZ1 + 0.25]) out.push(box(0, TY, z, 2 * TX, h, 0.5, 'brick', BRICK));
  out.push(box(0, SY - 0.24, cz, 2 * TX, 0.05, d, 'board', 0x5e4c34));
  /* the post on which the disc bears, its shoe; the drum below; the ring of rail on brick piers; the radial beams */
  out.push({ kind: 'cylinder', at: [0, TY, CZ], size: [1.5, 0.5, 1.5], material: 'stone', tint: 0x8a857a }, { kind: 'cylinder', at: [0, TY + 0.5, CZ], size: [0.55, h - 0.9, 0.55], material: 'iron', tint: 0x4a4e50 }, { kind: 'cylinder', at: [0, TY + 1.1, CZ], size: [2.3, 0.16, 2.3], material: 'iron', tint: 0x5a5e60 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), deg = (a * 180) / Math.PI;
    out.push(box(x * 3.6, SY - 0.62, CZ + z * 3.6, 0.2, 0.3, 6.9, 'timber', 0x7a6040, undefined, deg));
    out.push(box(x * 6.6, TY, CZ + z * 6.6, 0.5, h - 1.05, 0.4, 'brick', 0x7e412c, undefined, deg), { kind: 'cylinder', at: [r2(x * 6.6), SY - 0.82, r2(CZ + z * 6.6)], size: [0.34, 0.2, 0.34], material: 'iron', tint: 0x3a3e40 });
    out.push(box(x * 6.6, TY + h - 1.05, CZ + z * 6.6, 3.5, 0.07, 0.12, 'iron', 0x5a5e60, undefined, deg));
  }
  /* «a complete revolving sub-stage»: under the disc a floor of its own hangs on iron rods and comes round with it; the frame of
     the great trap in it, four screws and the platform half-way up */
  out.push({ kind: 'cylinder', at: [0, TY - 0.03, CZ], size: [11.6, 0.05, 11.6], material: 'iron', tint: 0x4e5254 }, { kind: 'cylinder', at: [0, TY - 0.02, CZ], size: [11.3, 0.05, 11.3], material: 'board', tint: 0x86704c });
  for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * Math.PI * 2; out.push({ kind: 'cylinder', at: [r2(Math.sin(a) * 5.4), TY, r2(CZ + Math.cos(a) * 5.4)], size: [0.07, h - 0.4, 0.07], material: 'iron', tint: 0x3a3e40 }); }
  for (const a of [-1.3, 1.3]) for (const b of [-0.8, 0.8]) out.push({ kind: 'cylinder', at: [r2(TRAP[0] + a), TY, r2(TRAP[1] + b)], size: [0.11, h - 0.3, 0.11], material: 'iron', tint: 0x7a7e80 }, { kind: 'cylinder', at: [r2(TRAP[0] + a), TY + 1.0, r2(TRAP[1] + b)], size: [0.26, 0.14, 0.26], material: 'copper', tint: 0x9a7038 });
  out.push(box(TRAP[0], TY + 1.14, TRAP[1], 2.9, 0.1, 1.9, 'board', 0x8a7048), box(TRAP[0], TY + 1.02, TRAP[1] - 0.8, 2.6, 0.12, 0.1, 'iron', 0x4a4e50), box(TRAP[0], TY + 1.02, TRAP[1] + 0.8, 2.6, 0.12, 0.1, 'iron', 0x4a4e50));
  /* stage doors, a rolled cloth and a painted tree put away along the walls */
  for (let i = 0; i < 5; i++) out.push(box(TX - 0.2 - i * 0.09, TY, -14.2 + i * 0.1, 0.05, 2.2 + 0.2 * hash1(i), 1.2 + 0.5 * hash1(i + 4), i % 2 ? 'cloth' : 'board', [0x7a6a4a, 0xb0a07c, 0x6a4a30, 0x9aa088, 0x5a4a3a][i]!, undefined, 3 * i));
  for (let i = 0; i < 3; i++) out.push(box(4.4 + 0.1 * i, TY + (i === 2 ? 0.26 : 0), TZ0 + 0.4 + (i === 1 ? 0.3 : i === 2 ? 0.15 : 0), 6.5, 0.26, 0.27, 'cloth', [0x9a9070, 0x7a8478, 0xa8946c][i]!));
  /* the motor on its bed and the rope to the drum */
  out.push(box(-4.2, TY, -4.4, 1.7, 0.3, 1.0, 'stone', 0x8a857a), { kind: 'cylinder', at: [-4.5, TY + 0.3, -4.4], size: [0.8, 0.75, 0.8], material: 'iron', tint: 0x2e4a44 }, box(-3.6, TY + 0.3, -4.4, 0.5, 0.6, 0.6, 'iron', 0x3a3e40), { kind: 'cylinder', at: [-3.6, TY + 0.9, -4.4], size: [0.42, 0.18, 0.42], material: 'copper', tint: 0xa8743c });
  out.push(box(-1.9, TY + 1.18, -6.4, 0.04, 0.04, 5.0, 'cloth', 0x9a8560, undefined, -38), box(-1.5, TY + 1.18, -6.9, 0.04, 0.04, 5.0, 'cloth', 0x9a8560, undefined, -38));
  /* cables along the wall to the board of levers, a wooden stair up to the hatch */
  for (let i = 0; i < 7; i++) out.push(box(0, TY + 2.35 + i * 0.07, TZ1 - 0.04, 12, 0.03, 0.03, 'cloth', i % 3 ? 0x2e2a26 : 0x7a4a34));
  out.push(box(KEYS[0], TY, KEYS[1] - 1.35, 0.42, 0.46, 0.4, 'oak', OAK));
  out.push({ kind: 'stair', at: [-TX + 0.7, TY, -14.4], size: [1.1, h, 3.6], count: 17, material: 'timber', tint: 0x7a6040 });
  return out;
}
const KEYS: [number, number] = [3.6, TZ1 - 0.45], TRAP: [number, number] = [2.9, CZ - 1.6];

/** a photograph in its frame seen from afar: shoulders, a head, the hair */
const sitter = (x: number, n: number): FabricPart[] => {
  const z = FZ0 - 0.084, tilt = (n % 3) * 0.006;
  const disc = (y: number, w: number, h: number, t: number, o: number): FabricPart[] => Array.from({ length: 9 }, (_, i) => { const u = -0.89 + i * 0.2225; return box(x + tilt, y + (u - 0.111) * h / 2, z, w * Math.sqrt(1 - u * u), h / 8, 0.006 + o, 'plaster', t); });
  return [box(x, 2.13, z, 0.4, 0.1, 0.006, 'cloth', 0x5a5044), box(x, 2.23, z, 0.34, 0.06, 0.006, 'cloth', 0x5a5044), box(x, 2.29, z, 0.2, 0.05, 0.006, 'cloth', 0x5e5448), ...disc(2.49, 0.17, 0.25, n % 2 ? 0x5a4c3e : 0x4a4036, 0.002), ...disc(2.455, 0.135, 0.2, 0xb5a78e, 0.005)];
};

/* ———— the foyer: «a high wooden panel with cloth in frames; above the panel portraits…; along the panel wooden benches with cushions,
   white walls with a slightly dark border» (Stanislavsky, p. 388) ———— */
const SEW: [number, number] = [5.2, 27.4], MODEL: [number, number] = [-5.2, 27.6];
export function foyer(ready = false): FabricPart[] {
  const out: FabricPart[] = [];
  const cz = (FZ0 + FZ1) / 2, d = FZ1 - FZ0;
  out.push(box(0, -0.06, cz - 0.25, 2 * FX, 0.06, d + 0.7, 'parquet', 0x9a7a52), box(0, FH, cz, 2 * FX + 0.6, 0.3, d + 0.8, 'plaster', LIME));
  for (const s of [-1, 1]) out.push(box(s * (FX + 0.2), 0, cz, 0.4, FH, d + 0.8, 'plaster', LIME));
  /* the street side: tall windows on the night */
  let c = -FX;
  for (const w of [-9, -4.5, 0, 4.5, 9]) {
    out.push(box((c + w - 0.75) / 2, 0, FZ1 + 0.2, w - 0.75 - c, FH, 0.4, 'plaster', LIME), box(w, 0, FZ1 + 0.2, 1.5, 0.95, 0.4, 'plaster', LIME), box(w, 3.6, FZ1 + 0.2, 1.5, FH - 3.6, 0.4, 'plaster', LIME), box(w, 0.95, FZ1 + 0.2, 1.5, 2.65, 0.05, 'glass', undefined, 0.2));
    out.push(box(w, 0.95, FZ1 + 0.18, 0.06, 2.65, 0.08, 'oak', OAK), box(w, 2.7, FZ1 + 0.18, 1.5, 0.06, 0.08, 'oak', OAK), box(w, 0.9, FZ1 - 0.08, 1.7, 0.06, 0.26, 'oak', OAK));
    c = w + 0.75;
  }
  out.push(box((c + FX) / 2, 0, FZ1 + 0.2, FX - c, FH, 0.4, 'plaster', LIME));
  const face = (x0: number, x1: number, z: number, s: 1 | -1) => {
    out.push(box((x0 + x1) / 2, 0, z, x1 - x0, 1.75, 0.05, 'oak', OAK), box((x0 + x1) / 2, 1.75, z + s * 0.03, x1 - x0, 0.07, 0.12, 'oak', OAKD), box((x0 + x1) / 2, 3.9, z, x1 - x0, 0.14, 0.03, 'plaster', EDGE));
    for (let x = x0 + 0.7; x < x1 - 0.5; x += 1.15) out.push(box(x, 0.35, z + s * 0.03, 0.9, 1.2, 0.02, 'cloth', 0x7a7a5c));
  };
  /* the wall between the hall and the foyer is the hall's back wall: its foyer face */
  face(-FX, -0.85, FZ0 - 0.17, 1); face(0.85, FX, FZ0 - 0.17, 1);
  out.push(box(0, 3.9, FZ0 - 0.17, 1.7, 0.14, 0.03, 'plaster', EDGE));
  /* the same panel along the two end walls */
  for (const s of [-1, 1]) {
    out.push(box(s * (FX - 0.015), 0, cz, 0.05, 1.75, d, 'oak', OAK), box(s * (FX - 0.045), 1.75, cz, 0.12, 0.07, d, 'oak', OAKD), box(s * (FX - 0.01), 3.9, cz, 0.03, 0.14, d, 'plaster', EDGE));
    for (let z = FZ0 + 0.7; z < FZ1 - 0.5; z += 1.15) if (Math.abs(z - 27.3) > 0.75) out.push(box(s * (FX - 0.045), 0.35, z, 0.02, 1.2, 0.9, 'cloth', 0x7a7a5c));
  }
  for (const s of [-1, 1]) {
    out.push(box(s * (FX + HX + 0.4) / 2, 0, FZ0 - 0.4, FX - HX + 0.2, FH, 0.4, 'plaster', LIME));
    out.push(box(s * 5.6, 0.4, FZ0 + 0.22, 7.4, 0.06, 0.44, 'oak', OAK), box(s * 5.6, 0.46, FZ0 + 0.22, 7.3, 0.08, 0.42, 'cloth', 0x6a6a4e));
    for (let i = 0; i < 6; i++) out.push(box(s * (2.1 + i * 1.4), 0, FZ0 + 0.22, 0.08, 0.4, 0.38, 'oak', OAKD));
    /* the portraits' frames are up, still in their paper (in 1904 they are open: a grey photograph in each, whose is not told) */
    for (let i = 0; i < 4; i++) out.push(box(s * (2.6 + i * 2.1), 2.05, FZ0 - 0.13, 0.72, 0.95, 0.05, 'oak', OAKD), box(s * (2.6 + i * 2.1), 2.13, FZ0 - 0.1, 0.56, 0.79, 0.03, ready ? 'plaster' : 'paper', ready ? 0x9a9080 : 0xb9a988), ...(ready ? sitter(s * (2.6 + i * 2.1), i + (s > 0 ? 4 : 0)) : [box(s * (2.6 + i * 2.1), 2.5, FZ0 - 0.08, 0.58, 0.015, 0.01, 'cloth', 0x8a7a5a)]));
  }
  if (!ready) {
  /* the seamstress's table with the curtain's cloth over its end; the model-maker's table */
  for (const [x, z, w] of [[SEW[0], SEW[1], 2.4], [MODEL[0], MODEL[1], 1.4]] as const) {
    out.push(box(x, 0.72, z, w, 0.05, 0.95, 'oak', 0x7a5a3a));
    for (const a of [-1, 1]) for (const b of [-1, 1]) out.push(box(x + a * (w / 2 - 0.08), 0, z + b * 0.38, 0.08, 0.72, 0.08, 'oak', 0x6a4c30));
  }
  out.push(box(SEW[0] + 0.85, 0.77, SEW[1], 0.72, 0.06, 0.9, 'cloth', 0x8d8768), box(SEW[0] + 1.24, 0.12, SEW[1], 0.05, 0.7, 0.86, 'cloth', 0x8d8768), ...[0, 1, 2, 3].map((k) => box(SEW[0] + 1.6 + 0.03 * (k % 2), k * 0.05, SEW[1] + 0.05, 0.62 - 0.02 * k, 0.05, 0.8 - 0.03 * k, 'cloth', k % 2 ? 0x6b664c : 0x5f5a42, undefined, 10 + 3 * k)));
  for (const x of [SEW[0] - 0.4, MODEL[0]]) out.push(box(x, 0.42, SEW[1] + 0.85, 0.42, 0.05, 0.4, 'oak', OAK), box(x, 0.47, SEW[1] + 1.03, 0.42, 0.46, 0.04, 'oak', OAK), ...[-0.17, 0.17].flatMap((a) => [-0.16, 0.16].map((b) => box(x + a, 0, SEW[1] + 0.85 + b, 0.04, 0.42, 0.04, 'oak', OAK))));
  }
  return out;
}

/* ———— the small room by the office where he lived that summer «in the midst of noise, dust, and cares» (Stanislavsky, p. 388) ———— */
const RT: [number, number] = [17.5, -5.0];
export function room(ready = false): FabricPart[] {
  const out: FabricPart[] = [];
  const cx = (RX0 + RX1) / 2, cz = (RZ0 + RZ1) / 2, w = RX1 - RX0, d = RZ1 - RZ0;
  out.push(box(cx, SY - 0.1, cz, w + 0.4, 0.1, d, 'board', 0x7a6248), box(cx, SY + RH, cz, w + 0.6, 0.2, d + 0.6, 'plaster', LIME));
  for (const z of [RZ0 - 0.15, RZ1 + 0.15]) out.push(box(cx, SY - 0.1, z, w + 0.6, RH + 0.1, 0.3, 'plaster', 0xcfc8b4));
  out.push(box(RX1 + 0.15, SY - 0.1, (RZ0 + cz - 0.55) / 2, 0.3, RH + 0.1, cz - 0.55 - RZ0, 'plaster', 0xcfc8b4), box(RX1 + 0.15, SY - 0.1, (cz + 0.55 + RZ1) / 2, 0.3, RH + 0.1, RZ1 - cz - 0.55, 'plaster', 0xcfc8b4), box(RX1 + 0.15, SY - 0.1, cz, 0.3, 1.05, 1.1, 'plaster', 0xcfc8b4), box(RX1 + 0.15, SY + 2.35, cz, 0.3, RH - 2.35, 1.1, 'plaster', 0xcfc8b4), box(RX1 + 0.15, SY + 0.95, cz, 0.05, 1.4, 1.1, 'glass', undefined, 0.2), box(RX1 + 0.13, SY + 0.95, cz, 0.08, 1.4, 0.06, 'timber', 0xcfc8b8), box(RX1 + 0.13, SY + 1.7, cz, 0.08, 0.05, 1.1, 'timber', 0xcfc8b8));
  for (const [a, b] of [[RZ0, RDZ - 0.5], [RDZ + 0.5, RZ1]] as const) out.push(box(RX0 + 0.02, SY, (a + b) / 2, 0.04, RH, b - a, 'plaster', 0xcfc8b4));
  if (ready) return out;
  /* the iron bed with a grey blanket, his coat on the hook, a washstand, the trunk */
  out.push(box(17.4, SY + 0.42, RZ0 + 0.5, 1.9, 0.14, 0.8, 'cloth', 0xd6cfbe), box(17.2, SY + 0.55, RZ0 + 0.5, 1.4, 0.05, 0.84, 'cloth', 0x6a6a68), box(18.1, SY + 0.56, RZ0 + 0.5, 0.4, 0.11, 0.6, 'cloth', 0xe2dccc));
  for (const x of [16.42, 18.38]) { out.push(box(x, SY, RZ0 + 0.12, 0.035, 1.0, 0.035, 'iron', IRON), box(x, SY, RZ0 + 0.88, 0.035, 1.0, 0.035, 'iron', IRON), box(x, SY + 0.97, RZ0 + 0.5, 0.03, 0.03, 0.78, 'iron', IRON)); for (let i = 0; i < 4; i++) out.push(box(x, SY + 0.4, RZ0 + 0.28 + i * 0.15, 0.015, 0.58, 0.015, 'iron', IRON)); }
  out.push(box(RX0 + 0.45, SY + 1.72, RZ1 - 0.04, 0.5, 0.06, 0.05, 'oak', OAKD), box(RX0 + 0.36, SY + 0.62, RZ1 - 0.12, 0.46, 1.12, 0.12, 'cloth', 0x23221f), box(RX0 + 0.36, SY + 0.7, RZ1 - 0.19, 0.2, 0.5, 0.02, 'cloth', 0x5a5850));
  out.push(box(RX0 + 0.35, SY, RZ0 + 0.35, 0.5, 0.72, 0.42, 'oak', 0x7a5a3a), { kind: 'cylinder', at: [RX0 + 0.35, SY + 0.72, RZ0 + 0.35], size: [0.34, 0.1, 0.34], material: 'plaster', tint: 0xe6e2d8 });
  /* the table under the lamp, heaped with rolled drawings; his chair */
  out.push(box(RT[0], SY + 0.72, RT[1], 1.7, 0.05, 0.85, 'oak', 0x6a4a30));
  for (const a of [-0.76, 0.76]) for (const b of [-0.35, 0.35]) out.push(box(RT[0] + a, SY, RT[1] + b, 0.08, 0.72, 0.08, 'oak', 0x5a3e28));
  out.push(box(RT[0] - 0.1, SY + 0.44, RT[1] - 0.72, 0.44, 0.05, 0.42, 'oak', 0x5a3e28), box(RT[0] - 0.1, SY + 0.49, RT[1] - 0.92, 0.44, 0.5, 0.04, 'oak', 0x5a3e28));
  for (const a of [-0.18, 0.18]) for (const b of [-0.17, 0.17]) out.push(box(RT[0] - 0.1 + a, SY, RT[1] - 0.72 + b, 0.04, 0.44, 0.04, 'oak', 0x5a3e28));
  /* a drawing pinned over the table, books, a glass of tea gone cold in its holder, a trunk by the bed, a towel */
  out.push(box(RT[0] - 0.1, SY + 1.25, RZ1 - 0.012, 1.1, 0.72, 0.006, 'paper', 0xd4dad2), { kind: 'cylinder', at: [RT[0] + 0.05, SY + 0.77, RT[1] - 0.28], size: [0.075, 0.1, 0.075], material: 'iron', tint: 0x9a9a92 });
  for (let i = 0; i < 9; i++) out.push(box(RT[0] - 0.5 + (i % 5) * 0.2, SY + 1.36 + 0.09 * Math.floor(i / 2), RZ1 - 0.018, i % 3 ? 0.3 : 0.012, i % 3 ? 0.008 : 0.3, 0.004, 'paper', 0x4a6484));
  for (let i = 0; i < 4; i++) out.push(box(RT[0] - 0.68, SY + 0.77 + i * 0.035, RT[1] + 0.27, 0.24 - 0.02 * i, 0.034, 0.17, 'cloth', [0x4a3a2c, 0x3a4a44, 0x6a3a30, 0x4a4a52][i]!, undefined, 6 * i - 8));
  out.push(box(16.0, SY, RZ0 + 0.4, 0.55, 0.42, 0.7, 'cloth', 0x5a4632), box(16.0, SY + 0.42, RZ0 + 0.4, 0.57, 0.08, 0.72, 'cloth', 0x4a3a2a), box(RX0 + 0.66, SY + 0.95, RZ0 + 0.02, 0.36, 0.7, 0.03, 'cloth', 0xe2ddd0));
  for (let i = 0; i < 5; i++) out.push(box(RX1 - 0.22, SY + 0.02 + (i > 2 ? 0.1 : 0), RZ1 - 0.5 - (i % 3) * 0.12, 0.1, 0.1, 1.0, 'paper', i % 2 ? 0xd8d2be : 0xc8c8ba));
  return out;
}

const fabric: FabricPart[] = [
  box(0, -3.4, 5, 200, 0.05, 200, 'earth', 0x3a342c),
  /* the lane outside the foyer's windows: cobbles, and the houses across it, lit here and there */
  box(0, -0.12, 40, 120, 0.08, 16, 'cobble'),
  ...[[-34, 26, 4], [-6, 24, 3], [22, 26, 4]].map(([x, w, f]): FabricPart => ({ kind: 'box', at: [x!, 0, 55], size: [w!, f! * 3.9 + 1, 12], material: 'plaster', tint: 0xb8a88c, turn: 180, dress: { style: 'tenement', floors: f!, bays: Math.round(w! / 3.2), roof: 'hip', roofMaterial: 'iron', plinth: 0.6 } })),
  ...stage(), ...hall(), ...trap(), ...foyer(), ...room(),
];

export const RING: [number, number, number, number][] = Array.from({ length: 30 }, (_, i): [number, number, number, number] => { const a = Math.PI * (i + 0.5) / 30; return [r2(8.2 * Math.cos(a)), r2(9.2 + 7.4 * Math.sin(a)), 0, HH - 0.05]; });
const clutter: Scatter[] = [
  { kind: 'portal', at: [[0, 0, 0, 0]],
    note: yes('Портал сцены: арка на низких пилонах, с тремя ступенями обрамления.', at('mhat1938', 'с. 23, снимок'), at('mhat1938', 'с. 689')) },
  { kind: 'stage-curtain', at: [[0, 0, 0, 0]],
    note: once('Занавес с чайкой раздвинут для работы.', 'Занавес и эмблему рисовал Шехтель (Большая российская энциклопедия), снимок — в книге 1938 года (с. 23). Висел ли он уже в эти дни, не сказано.', at('mhat1938', 'с. 23, снимок'), at('bre-mhat', 'статья «Московский Художественный академический театр»', 'S')) },
  { kind: 'theatre-seat', at: SEATS,
    note: yes('Кресла из дуба, простые: «чтобы не утомлять сидящих в зале и сберечь все пятна цвета для сцены».', at('stanislavsky1924', 'p. 388'), at('mhat1938', 'с. 25, снимок')) },
  { kind: 'floodlight', at: [...[-6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6].map((x): [number, number, number, number] => [x, 1.7, 0, 8.72]), [-11.4, -3.2, -60, SY + 5.9], [11.4, -3.2, 60, SY + 5.9], [-11.4, -8, -90, SY + 5.9], [11.4, -8, 90, SY + 5.9]],
    note: yes('«Контр-рампа»: ряд световых собирателей с внешней стороны сцены, свет падает на неё сверху.', at('mhat1938', 'с. 689—690')) },
  { kind: 'hall-lamp', at: [...RING, ...[[3.7, 2.7], [7.0, 2.4]].flatMap(([y, arm]) => [-1, 1].flatMap((s) => Array.from({ length: 4 }, (_, i): [number, number, number, number] => [r2(s * (HX - arm! - 0.2)), r2(5.2 + i * 3.6), 0, r2(y! + 0.12)]))),
    ...[-9, -4.5, 0, 4.5, 9].map((x): [number, number, number, number] => [x, 28, 0, FH - 0.4]), [RT[0] - 0.1, RT[1], 0, SY + RH - 0.6], [KEYS[0], TZ1 - 1.2, 0, SY - 0.6], [0, CZ + 3.4, 0, SY - 0.75], [-TX + 2.4, -12, 0, SY - 0.6]], scale: 1,
    note: once('Лампы-кубики по кругу потолка и на барьерах ярусов.', 'Видны на снимках книги 1938 года (с. 23, 25); в фойе, трюме и комнате поставлены нами.', at('mhat1938', 'с. 23, 25, снимки')) },
];

export const mkht1902: RoomScene = {
  schemaVersion: '2.20',
  id: 'mkht-1902',
  place: 'Москва',
  title: 'Художественный театр: стройка',
  year: 1902,
  date: '1902-10-28',
  hour: 18.6,
  lat: 55.7602,
  lng: 37.6129,
  north: 0,
  calendar: 'julian',
  dateLine: 'осень 1902 года, вечер, театр спешит открыться',
  person: { name: 'Савва Тимофеевич Морозов', life: '1862–1905, фабрикант, пайщик Художественного театра' },
  lede: yes('Камергерский переулок. Сын хозяина Никольской мануфактуры строит сцену на свои деньги, сам меряет её рулеткой и сам красит лампы. До открытия считаные дни.',
    at('gorky1957', 'с. 13'), at('stanislavsky1924', 'p. 386, 388')),
  spaces: [
    { id: 'scena', name: 'Сцена', kind: 'interior', bounds: [-SX + 0.4, SX - 0.35, SZ + 0.5, -0.9], ceiling: ST - 1.6, floor: SY,
      blocks: [[-6, 6, CZ - 0.45, CZ + 0.45], [-6.9, -5.4, CZ - 3, CZ + 3], [5.4, 6.9, CZ - 3, CZ + 3], [-2.3, 0, CZ + 0.45, CZ + 1.25], [0, 2.3, CZ - 1.25, CZ - 0.45], [1.2, 4, CZ + 1, CZ + 3.4], [-4, -1.2, CZ - 3.4, CZ - 1], [3.7, 5.4, CZ + 0.45, CZ + 1.15], [-5.4, -3.7, CZ - 1.15, CZ - 0.45],
        [BENCH[0] - 0.5, BENCH[0] + 0.45, BENCH[1] - 1.4, BENCH[1] + 1.4], [JOIN[0] - 0.6, JOIN[0] + 0.6, JOIN[1] - 1.4, JOIN[1] + 1.4], [-10.3, -9.5, -2.5, -1.4], [FLAT[0] - 0.9, FLAT[0] + 1.5, FLAT[1] - 1.4, FLAT[1] + 1.4], [10.7, 12.3, -16.8, -13.0], [12.2, SX, -4.0, -2.5], [-13.6, -11.2, -3.3, -2.2], [12.2, 13.2, -8.6, -7.8], [PROMPT[0] - 0.35, PROMPT[0] + 0.35, PROMPT[1] - 0.3, PROMPT[1] + 0.3], [LEVER[0] - 0.2, LEVER[0] + 0.2, LEVER[1] - 0.2, LEVER[1] + 0.2], [HATCH[0] - 0.7, HATCH[0] + 0.7, HATCH[1] - 1.1, HATCH[1] + 0.6]],
      eye: [-1.7, SY + 1.7, -1.35], aim: [3.4, SY + 1.7, -3.9], fov: 66,
      lamps: { color: 0xffe0b0, level: 1, at: [[0, 8.2, 0.9], [-10.8, SY + 5.2, -6], [10.8, SY + 5.2, -6]],
        tones: { item: 'laki', list: [{ color: 0xffe0b0, level: 1 }, { color: 0xff9270, level: 0.85 }, { color: 0x5f86ff, level: 0.8 }, { color: 0xffa040, level: 0.4 }] } },
      doors: [{ to: 'zal', at: [-SX + 1.7, -1.7], label: 'По ступеням — в зрительный зал' }, { to: 'tryum', at: [HATCH[0], HATCH[1] + 1.7], label: 'По лестнице — в трюм, под круг' }, { to: 'komnata', at: [SX - 0.6, RDZ], label: 'В комнатку у конторы' }] },
    { id: 'zal', name: 'Зал', kind: 'interior', bounds: [-HX + 0.4, HX - 0.4, 0.95, HZ - 0.4], ceiling: HH - 0.4,
      blocks: [[-7.8, -0.68, 2.85, 21.2], [0.68, 7.8, 2.85, 21.2]],
      eye: [0, 1.7, 21.9], aim: [0, 4.2, 0], fov: 62,
      lamps: { color: 0xffdca8, level: 0.75, at: [[-5, HH - 1.4, 11], [5, HH - 1.4, 11], [0, 5, -4]] },
      doors: [{ to: 'scena', at: [-HX + 1.0, SIDE], label: 'Боковой дверью — на сцену' }, { to: 'foyer', at: [0, HZ - 0.7], label: 'В фойе' }] },
    { id: 'tryum', name: 'Трюм', kind: 'interior', bounds: [-TX + 0.4, TX - 0.4, TZ0 + 0.4, TZ1 - 0.5], ceiling: TY + 3.4, floor: TY,
      blocks: [[-1.2, 1.2, CZ - 1.2, CZ + 1.2], [KEYS[0] - 0.95, KEYS[0] + 0.95, KEYS[1] - 0.35, KEYS[1] + 0.4], [KEYS[0] - 0.25, KEYS[0] + 0.25, KEYS[1] - 1.6, KEYS[1] - 1.1], [-5.2, -3.2, -5, -3.8], [-TX, -TX + 1.35, -16.4, -12.5], [TRAP[0] - 1.5, TRAP[0] + 1.5, TRAP[1] - 1.0, TRAP[1] + 1.0], [TX - 0.9, TX, -15.2, -13.2], [1, TX, TZ0, TZ0 + 1.0],
        ...Array.from({ length: 12 }, (_, i): [number, number, number, number] => { const a = (i / 12) * Math.PI * 2, x = Math.sin(a) * 6.6, z = CZ + Math.cos(a) * 6.6; return [r2(x - 0.32), r2(x + 0.32), r2(z - 0.32), r2(z + 0.32)]; })],
      eye: [-3.4, TY + 1.7, -13.4], aim: [2.2, TY + 1.5, -5], fov: 66,
      lamps: { color: 0xffd8a0, level: 0.6, at: [[KEYS[0], SY - 1.0, TZ1 - 1.3], [0.6, SY - 1.2, CZ + 3.4], [-TX + 2.6, SY - 1.1, -12]] },
      doors: [{ to: 'scena', at: [-TX + 0.75, -11.6], label: 'Наверх, на сцену' }] },
    { id: 'foyer', name: 'Фойе', kind: 'interior', bounds: [-FX + 0.4, FX - 0.4, FZ0 + 0.1, FZ1 - 0.4], ceiling: FH - 0.2,
      blocks: [[SEW[0] - 1.25, SEW[0] + 2.0, SEW[1] - 0.5, SEW[1] + 1.1], [MODEL[0] - 0.75, MODEL[0] + 0.75, MODEL[1] - 0.5, MODEL[1] + 1.0], [-9.4, -1.8, FZ0, FZ0 + 0.45], [1.8, 9.4, FZ0, FZ0 + 0.45]],
      eye: [9.6, 1.7, 30.2], aim: [-1.6, 1.1, 25.8], fov: 62,
      lamps: { color: 0xffdca8, level: 0.7, at: [[-6, FH - 0.9, 28], [0, FH - 0.9, 28], [6, FH - 0.9, 28]] },
      doors: [{ to: 'zal', at: [0, FZ0 + 0.55], label: 'В зрительный зал' }] },
    { id: 'komnata', name: 'Комнатка у конторы', kind: 'interior', bounds: [RX0 + 0.3, RX1 - 0.3, RZ0 + 0.3, RZ1 - 0.3], ceiling: SY + RH - 0.1, floor: SY,
      blocks: [[15.65, RX1, RZ0, RZ0 + 0.95], [RT[0] - 0.9, RX1, RT[1] - 0.45, RZ1], [RT[0] - 0.4, RT[0] + 0.2, RT[1] - 1.0, RT[1] - 0.45], [RX0, RX0 + 0.65, RZ0, RZ0 + 0.6]],
      eye: [15.2, SY + 1.7, -7.0], aim: [17.6, SY + 0.85, -5.0], fov: 68,
      lamps: { color: 0xffd29a, level: 0.6, at: [[RT[0] - 0.1, SY + RH - 1.0, RT[1]]] },
      doors: [{ to: 'scena', at: [RX0 + 0.45, RDZ], label: 'На сцену' }] },
  ],
  fabric: {
    parts: fabric,
    measure: once('Портал, ярусы и лампы — по снимкам зала; вращающийся круг с целым вращающимся трюмом под ним — по описаниям.',
      'Размеров в метрах прочитанные издания не дают: пропорции сняты с фотографий книги 1938 года, ширина и глубина — наши.', at('mhat1938', 'с. 23, 25, 689—690'), at('stanislavsky1924', 'p. 388—389')),
    reconstructed: ['размеры в метрах', 'диаметр круга и устройство механизма', 'что стояло на круге в эти дни', 'места верстаков, пульта и лестниц', 'комнатка: известно, что она была маленькая и у конторы', 'дома напротив'],
  },
  turntable: { item: 'krug', at: [0, SY, CZ], parts: disc(),
    note: once('На круге комната Бессеменовых из «Мещан», а за её стеной двор для «Власти тьмы».', 'Комната — по снимку первого действия (книга 1938 года, с. 126); двор — наша догадка: «Власть тьмы» театр покажет 5 (18) ноября. Стояли ли они на круге вместе, не известно.', at('mhat1938', 'с. 126, снимок; репертуар сезона 1902/03')) },
  items: [
    { id: 'ruletka', name: 'Рулетка', shape: 'mkht-tape', space: 'scena', at: [SAVVA[0] - 0.26, SY + 1.13, SAVVA[1] - 0.14], turn: 60, lenses: ['history', 'society'],
      caption: yes('«Стоя на сцене с рулеткой в руках, в сюртуке, выпачканном известью, Морозов… досадно говорил столярам: — Разве это работа?»', at('gorky1957', 'с. 13')),
      detail: yes('Горький попросил у него ситцу на тысячу детей для ёлки в Нижнем. «Сделаем! Четыре тысячи аршин — довольно? А — сластей надо?» С утра Савва ничего не ел.', at('gorky1957', 'с. 13')) },
    { id: 'laki', name: 'Цветные лаки и лампа', shape: 'mkht-lacquers', space: 'scena', at: [BENCH[0] + 0.05, SY + 0.88, BENCH[1] - 0.2], turn: 270, lenses: ['science', 'art'],
      caption: yes('Стеклянную лампу окунают в лак: сцена станет рассветом, грозой или комнатой при свече. Лаки Савва варил сам.', at('stanislavsky1924', 'p. 386')),
      detail: yes('Летом, когда семья уезжала, он пробовал лампы в гостиной своего особняка на Спиридоновке, а большую ванную превратил в химическую лабораторию.', at('stanislavsky1924', 'p. 386')),
      action: { verb: 'Сменить цвет света', done: 'Свет сменился', states: 4 } },
    { id: 'krug', name: 'Рычаг круга', shape: 'mkht-lever', space: 'scena', at: [LEVER[0], SY, LEVER[1]], turn: 90, lenses: ['science', 'art'],
      caption: yes('Поворот — и вместо комнаты двор. Вращается не только пол, но и весь трюм под ним: такое тогда редкость и за границей.', at('stanislavsky1924', 'p. 388')),
      detail: once('Часть пола могла опускаться электричеством и становиться рекой или пропастью, подниматься и становиться горой.', 'Механизм «сообща обдуманный» описывает только Станиславский; рычаг у кулис — наша догадка о том, откуда им управляли.', at('stanislavsky1924', 'p. 388—389')),
      action: { verb: 'Повернуть круг', done: 'Круг повернулся', states: 2 } },
    { id: 'pyesa', name: 'Пьеса «Мещане» после цензора', shape: 'mkht-script', space: 'scena', at: [PROMPT[0], SY + 0.91, PROMPT[1]], turn: 160, lenses: ['society', 'art'],
      caption: yes('Синим карандашом: «жена купца Романова» стала «женой купца Иванова». Слишком похоже на фамилию царя.', at('stanislavsky1924', 'p. 392—393')),
      detail: yes('Весной в Петербурге пьесу сыграли сперва для одних чиновников; у театра стояли конные жандармы. «Можно было подумать, что готовятся не к репетиции, а к сражению».', at('stanislavsky1924', 'p. 392')),
      action: { verb: 'Раскрыть', done: 'Раскрыта', states: 2 } },
    { id: 'pult', name: 'Электрическая клавиатура', shape: 'mkht-keyboard', space: 'tryum', at: [KEYS[0], TY, KEYS[1]], turn: 0, lenses: ['science', 'history'],
      caption: yes('Одна клавиатура правит всем светом: и сценой, и зрительным залом. В 1885-м на фабрике отца гасили газ, здесь — ток.', at('stanislavsky1924', 'p. 389'), at('mhat1938', 'с. 690')),
      detail: yes('Два подсценных трюма хранили механизмы круга и «приспособления для регулирования света».', at('mhat1938', 'с. 690')),
      action: { verb: 'Погасить зал', done: 'Зал погас', states: 2 } },
    { id: 'maket', name: 'Макет сцены', shape: 'mkht-model', space: 'foyer', at: [MODEL[0], 0.77, MODEL[1] - 0.05], turn: 180, lenses: ['art', 'science'],
      caption: ours('Две декорации спиной друг к другу: пока играют в одной, во вторую вносят мебель.', 'Макет круга — наша вещь: режиссёры и художники работали с макетами, об этом макете сведений нет.'),
      action: { verb: 'Повернуть', done: 'Повёрнут', states: 2 } },
    { id: 'chayka', name: 'Чайка для занавеса', shape: 'mkht-gull', space: 'foyer', at: [SEW[0] - 0.4, 0.77, SEW[1]], turn: 180, lenses: ['art'],
      caption: once('Чайка летит по краю занавеса: знак театра в честь пьесы Чехова. Рисовал архитектор Фёдор Шехтель.', 'Автор занавеса и эмблемы — по Большой российской энциклопедии; снимок занавеса — книга 1938 года, с. 23. Выкройка на столе швеи — наша.', at('bre-mhat', 'статья о театре', 'S'), at('mhat1938', 'с. 23, снимок')) },
    { id: 'afisha', name: 'Афиша «Мещан»', shape: 'mkht-playbill', space: 'foyer', at: [FX - 0.05, 1.25, 27.2], turn: 90, lenses: ['art', 'society'],
      caption: yes('М. Горький, «Мещане», сцены в доме Бессеменова. Ставят Станиславский и Лужский, художник Симов. Этой пьесой откроют новое здание.', at('mhat1938', 'с. 126'), at('stanislavsky1924', 'p. 391')),
      detail: yes('Певчего Тетерева играл настоящий церковный бас, Баранов. После премьеры он купил цилиндр и перчатки, запил и пропал. «Мир его праху», — пишет Станиславский.', at('stanislavsky1924', 'p. 391—394')) },
    { id: 'chertezh', name: 'План сцены', shape: 'mkht-plan', space: 'komnata', at: [RT[0] + 0.3, SY + 0.77, RT[1] - 0.05], turn: 180, lenses: ['science', 'art'],
      caption: yes('Обычно три четверти денег уходят на фойе и ложи. Здесь наоборот: всё сцене и актёрам, а зал прост до суровости.', at('stanislavsky1924', 'p. 388')),
      detail: yes('«Савва Морозов построил нам новый театр… или, вернее, новую прекрасную сцену», а зал только обновил. Девиз: «Всё для искусства и для актёра».', at('stanislavsky1924', 'p. 387')) },
    { id: 'smeta', name: 'Смета', shape: 'nik-ledger', space: 'komnata', at: [RT[0] - 0.5, SY + 0.77, RT[1]], turn: 174, lenses: ['society', 'history'],
      caption: yes('Перестройка: около 300 000 рублей. Театр будет платить ему за здание 30 000 в год.', at('mhat1938', 'с. 689')),
      detail: once('На прядильнях Владимирской губернии рабочий получал в среднем 133 рубля в год: в эту сцену вошли 2 255 таких лет.', 'Средний заработок — по сборнику 1890 года (с. 19), деление наше; годы разные, поэтому сравнение приблизительное.', at('borisov1890', 'с. 19'), at('mhat1938', 'с. 689')),
      action: { verb: 'Раскрыть', done: 'Раскрыта', states: 2 } },
    { id: 'zapiska', name: 'Листок на память', shape: 'mkht-note', space: 'komnata', at: [RT[0] - 0.12, SY + 0.77, RT[1] - 0.22], turn: 168, lenses: ['society'],
      caption: once('Ситцу 4 000 аршин, сластей. Детям в Нижний, на ёлку.', 'Обещание записал Горький (с. 13); листок с пометкой — наша вещь.', at('gorky1957', 'с. 13')),
      detail: yes('Ситец с фабрики, где отец платил марками, уедет даром тысяче детей.', at('gorky1957', 'с. 13'), at('barricades1927', 'с. 7')) },
  ],
  quest: {
    title: 'Кто зажигает свет',
    steps: [
      { prompt: 'Найдите у столяров вещь, с которой богатейший фабрикант не расставался на стройке.', need: { looked: 'ruletka' },
        reveal: yes('Он не поехал ни в одно из своих имений: всё лето прожил в комнатке у конторы, «среди шума, пыли и забот».', at('stanislavsky1924', 'p. 388')) },
      { prompt: 'Сделайте на сцене грозу: дважды смените лак на лампе у электриков.', need: { item: 'laki', state: 2 },
        reveal: yes('Он работал рядом с электриками и кузнецами в рабочей одежде и удивлял специалистов знанием электричества.', at('stanislavsky1924', 'p. 386')) },
      { prompt: 'Теперь поверните круг.', need: { item: 'krug', state: 1 },
        reveal: yes('Станиславский: «Трогательно было видеть, как он… лазил по лестницам, развешивая драпировки и картины, носил мебель» — как простой рабочий сцены.', at('stanislavsky1924', 'p. 387')) },
    ],
    finale: yes('Через два года он уйдёт из театра, ещё через год его не станет. А сцена останется: на ней сыграют «На дне» и «Вишнёвый сад».',
      at('mhat1938', 'репертуар сезонов 1902—1905'), at('gorky1957', 'с. 34—35')),
  },
  eggs: [
    { id: 'desyat', item: 'smeta', title: 'Долг: десять рублей',
      reveal: yes('Когда-то Савва взял у Немировича два билета и не нашёл при себе денег. «Все-таки довольно любопытно, что мне, интеллигентному пролетарию, миллионер Морозов состоит должником». Они шутили об этом два года. За этим долгом Немирович и пришёл, когда театру понадобились деньги.', at('nemirovich1936', 'с. 137—138')) },
    { id: 'tishina', item: 'afisha', title: 'Говорить шёпотом',
      reveal: yes('За кулисами и рядом со сценой разговаривать можно было только шёпотом: правило перенесли и в новое здание.', at('mhat1938', 'с. 690')) },
    { id: 'pozhar', item: 'krug', title: 'Затопить театр за несколько минут',
      reveal: yes('Декорации, балки и канаты пропитали составом против огня, а в каждом ярусе поставили краны: «в несколько минут может быть затоплен водой весь театр».', at('mhat1938', 'с. 690')) },
  ],
  horizon: {
    then: yes('Снаружи дом почти прежний, только над входами новые навесы. Внутри «полное отсутствие эффекта, рутины и условной роскоши», писали «Русские ведомости».', at('mhat1938', 'с. 689—690')),
    today: {
      ...yes('Московский Художественный театр имени А. П. Чехова играет в этом здании в Камергерском переулке и сейчас.', at('bre-mhat', 'статья о театре', 'S')),
      asof: '2022',
    },
  },
  sametime: [
    { id: 'chekhov-plany', date: '1902-06', place: 'Москва, дом у Сандуновских бань',
      line: once('Чехову, который не отходил от больной жены, приносили на дом планы и чертежи нового театра.', 'Рассказывает один Станиславский.', at('tikhonov1986', 'с. 404—405')) },
    { id: 'vlast-tmy', date: '1902-11-18', place: 'Москва',
      line: yes('5 (18) ноября на новой сцене впервые сыграют «Власть тьмы» Толстого, 18 (31) декабря — «На дне» Горького.', at('mhat1938', 'репертуар, сезон 1902/03')) },
    { id: 'vilva', date: '1902-07-06', place: 'Всеволодо-Вильва, Урал',
      line: yes('23 июня (6 июля) Савва увёз Чехова к себе на уральский завод. Вечером он ползал по чертежам на полу и вздыхал: «Скучно ему со мной!»', at('tikhonov1986', 'с. 583—587')) },
  ],
  sound: [
    { id: 'hammers', space: 'scena', gain: 0.35, note: once('Топоры и молотки на сцене.', 'Горький: «в хаосе стука топоров, в криках рабочих» (с. 14); звук наш.', at('gorky1957', 'с. 14')) },
    { id: 'steps', space: '*', gain: 0.25, note: ours('Ваши шаги по доскам.', 'Звук наш.') },
  ],
  sources: [
    { id: 'mhat1938', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Музей МХАТ (сборник)',
      title: 'Московский Художественный театр в иллюстрациях и документах. 1898—1938. М., 1938', year: 1938, url: 'https://archive.org/details/1898-1938-1938',
      note: 'Приводит описание нового здания из газеты «Русские ведомости» 1902 года. С. 21, 23, 25, 126 (снимки) и 689 сверены по изображениям страниц, с. 682 и 690 — по распознанному тексту. Снимки не воспроизводятся: по ним построены портал, занавес, лампы и комната «Мещан».' },
    { id: 'stanislavsky1924', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Constantin Stanislavsky',
      title: 'My Life in Art. Boston: Little, Brown, and Company, 1924', year: 1924, url: 'https://archive.org/details/mylifeinart00stanrich',
      note: 'Первое издание книги, по-английски. Цитаты переведены нами с этого издания и могут отличаться словами от русской книги 1926 года.' },
    { id: 'gorky1957', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'М. Горький',
      title: 'Очерк о Савве Морозове // М. Горький в эпоху революции 1905—1907 годов: материалы, воспоминания, исследования. М., 1957', year: 1957, url: 'https://archive.org/details/1905-1907-.-1957', note: 'С. 13 сверена по изображению страницы.' },
    { id: 'nemirovich1936', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Вл. И. Немирович-Данченко', title: 'Из прошлого. М.: Academia, 1936', year: 1936, url: 'https://archive.org/details/1936_20251022' },
    { id: 'tikhonov1986', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'К. С. Станиславский; А. Н. Тихонов (Серебров)', title: 'А. П. Чехов в воспоминаниях современников. М.: Художественная литература, 1986', year: 1986, url: 'https://archive.org/details/1986_20221007' },
    { id: 'borisov1890', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Владимирская губернская земская управа', title: 'Фабрики, заводы и прочие промышленные заведения Владимирской губернии. Владимир, 1890', year: 1890, url: 'https://archive.org/details/fabrikizavodyiprochiepromyshlennyezaved9' },
    { id: 'barricades1927', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Сборник (Орехово-Зуево)', title: 'На баррикадах революции. Из жизни орехово-зуевских рабочих. 1865–1927. Орехово-Зуево, 1927', year: 1927, url: 'https://archive.org/details/nabarrikadahrevoljutsii61' },
    { id: 'bre-mhat', sourceType: 'encyclopedia', host: 'official_site', authorOrInstitution: 'Большая российская энциклопедия', title: 'Московский Художественный академический театр // Большая российская энциклопедия, портал', year: 2022, url: 'https://bigenc.ru/c/moskovskii-khudozhestvennyi-akademicheskii-teatr-5c0c2c' },
  ],
  people: peopleOfTheStage({ SY, TY, BENCH, JOIN, LEVER, FLAT, KEYS, SEW, MODEL }),
  clutter,
  halt: { item: 'pult', space: 'zal' },
  view: 'street',
  gaps: [
    'День открытия прочитанные нами издания прямо не называют; дата сцены условная, между летом и 5 (18) ноября 1902 года.',
    'Снимки зала напечатаны в 1938 году: кресла и лампы могли меняться.',
    'Что стояло на круге в эти дни, не известно: комната «Мещан» — по снимку спектакля, крестьянский двор — наша догадка.',
    'Диаметр круга, число софитов и вид пульта в источниках не названы.',
    'Портреты писателей в рамах фойе завёрнуты: чьи они были, книга Станиславского не перечисляет.',
    'По именам известны Морозов, Горький и Станиславский; столяры, электрики и швея собирательные.',
  ],
};
