/* Никольское, Покровский уезд Владимирской губернии, 7 (19) января 1885 года, без десяти шесть утра: последние минуты перед
   Морозовской стачкой. Семейная каморка в казарме, коридор, по которому только что прошёл сторож с колотушкой, двор под снегом,
   хозяйская харчевая лавка и ткацкий зал на втором этаже Ново-ткацкого корпуса. В шесть часов в зале крикнут: «Бабы, выходите вон,
   гасите газ» — и станки встанут. Через все места идёт одна вещь: харчевая марка в рубль, который не ходит нигде, кроме лавки хозяина.

   Источники, прочитанные 24 декабря 2026 года по страницам archive.org (V — слова сверены по снимку страницы): «На баррикадах
   революции» (Орехово-Зуево, 1927), с. 6—10 — краевой сборник с архивными выписками, тон обличительный: взяты вещи и выписки;
   В. Невский, «Очерки по истории РКП», ч. 1 (1924), с. 203—209 — по рукописи воспоминаний П. А. Моисеенко и делу; «Фабрики, заводы
   и прочие промышленные заведения Владимирской губернии» (Владимир, 1890), с. 50—54 (топливо, освещение), 61—63 (жилища рабочих,
   по обследованию 1883 года). Закон 3 июня 1886 года — «100 главных документов» РВИО. Письмо Ван Гога 479 — издание Музея Ван Гога и
   Института Гюйгенса.

   Люди обоих дней — nikolskoe/people.ts: сторожа с колотушками, торфяники у дверей, ткачи и ткачихи, что «стали собираться группами»
   (Невский, с. 204), Волков, Шелухин и губернатор Судиенко (с. 205—206). */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';
import { CROWD11, peopleOf11January, peopleOf7January } from './nikolskoe/people';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the plan: x east, z south, y up ————
   North, along the whole yard, the weaving block (Ново-ткацкий корпус: a second floor is named, Nevsky p. 204; three storeys are ours).
   South of the yard the family barrack and, across a lane from its door, the master's food shop. The places of the three to one
   another are ours: no plan of 1885 was found. */
const MX = 30, MZ0 = -25, MZ1 = -5, FL = 4.6, CEIL = 4.2, TOP = 13.6;   // the mill: half its length, its walls, the hall's floor and height
const HX = 21, HZ0 = -24.4, HZ1 = -5.6;                               // the weaving hall between its partitions
const BX0 = -26, BX1 = -6, BZ0 = 13.7, BZ1 = 25.3, BH = 2.85;          // the barrack; 4 arshins under the ceiling (1890, p. 62)
const CZ0 = 18.7, CZ1 = 20.3;                                         // its corridor: 2 arshins 4 vershoks wide (the same)
const ROOM = 4.7, STEP = 4.85, RX = -25.7;                            // a room of about 6 cubic sazhens: 4.7 × 4.35 × 2.85 m = 58 m³ (1927, p. 7)
const KX0 = RX + 2 * STEP, KX1 = KX0 + ROOM, KD = KX0 + ROOM / 2, KZ0 = 20.45, KZ1 = 24.8;   // the family's room, its door's axis
const LX0 = 8, LX1 = 17, LZ0 = 15.2, LZ1 = 23.4, LH = 3.3, LANE = 19.5;                      // the shop; the axis of the two doors on the lane

const BRICKW = 0x8e4931, LIME = 0xd9d2c2, DAMP = 0xb9b09c, LINTEL = 0xcfc6b4, DOOR = 0x5a4a36, FLOORB = 0x6e5a44;
const r2 = (v: number) => Math.round(v * 100) / 100;
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
/* to the millimetre: a leaf of 4 mm rounded to centimetres has no thickness, and flickers against the wall it lies on */
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [r3(x), r3(y), r3(z)], size: [r3(w), h, r3(d)], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });

/** One long wall of several storeys along x at z: piers from the ground up, and at each storey the wall under and over its windows,
 *  a lit pane with its glazing bars, a pale lintel and sill outside (`out`: +1 the street is towards +z, −1 towards −z). */
interface Storey { sill: number; top: number; y0: number; y1: number }
function front(z: number, x0: number, x1: number, thick: number, centres: number[], ww: number, storeys: Storey[], height: number, material: FabricPart['material'], tint: number, out: 1 | -1, lit: (i: number, k: number) => boolean): FabricPart[] {
  const parts: FabricPart[] = [];
  let cursor = x0;
  for (const c of [...centres, NaN]) {
    const a = Number.isNaN(c) ? x1 : c - ww / 2;
    if (a - cursor > 0.02) parts.push(box((cursor + a) / 2, 0, z, a - cursor, height, thick, material, tint));
    cursor = Number.isNaN(c) ? x1 : c + ww / 2;
  }
  centres.forEach((c, i) => storeys.forEach((s, k) => {
    const top = storeys[k + 1]?.y0 ?? height, base = k ? s.y0 : 0;
    parts.push(box(c, base, z, ww, s.sill - base, thick, material, tint), box(c, s.top, z, ww, top - s.top, thick, material, tint));
    parts.push(box(c, s.sill, z, ww, s.top - s.sill, 0.05, 'glass', undefined, lit(i, k) ? 0.3 : 0.2));
    const h = s.top - s.sill, bar = 0xcfc8b8;
    parts.push(box(c, s.sill, z, 0.06, h, 0.09, 'timber', bar), box(c, s.sill + h * 0.5, z, ww, 0.05, 0.09, 'timber', bar));
    if (h > 1.8) parts.push(box(c, s.sill + h * 0.75, z, ww, 0.04, 0.08, 'timber', bar), box(c, s.sill + h * 0.25, z, ww, 0.04, 0.08, 'timber', bar));
    parts.push(box(c, s.top, z + (out * thick) / 2, ww + 0.36, 0.24, 0.1, 'plaster', LINTEL), box(c, s.sill - 0.1, z + (out * thick) / 2, ww + 0.2, 0.1, 0.16, 'stone', 0xb8b2a4));
  }));
  return parts;
}

/* ———— the mill ———— */
const BAYS = Array.from({ length: 20 }, (_, i) => -28.5 + i * 3);
const MILL: Storey[] = [{ y0: 0, y1: 4.5, sill: 1.1, top: 3.5 }, { y0: 4.5, y1: 9, sill: FL + 0.95, top: FL + 3.45 }, { y0: 9, y1: TOP, sill: 10.2, top: 12.6 }];
/* the hall's looms: four weavers' alleys along it, a row of looms facing each alley from both sides, eight looms to a half row */
const ALLEYS = [-22.1, -17.5, -12.9, -8.3], PITCH = 2.2, AISLE = 1.6;
const LOOMX = [-1, 1].flatMap((s) => Array.from({ length: 8 }, (_, i) => r2(s * (AISLE + PITCH / 2 + i * PITCH))));
const LOOMS: [number, number, number, number][] = ALLEYS.flatMap((a) => LOOMX.flatMap((x): [number, number, number, number][] => [[x, r2(a - 1.1), 180, FL], [x, r2(a + 1.1), 0, FL]]));
const COLS = [1.35, 6, 10.4, 14.8, 19.6].flatMap((x) => [x, -x]);
const BACKS = [-24.35, ...ALLEYS.slice(0, 3).map((a) => a + 2.3), -5.95];   // the lines between the backs of the looms, where the columns stand
function mill(): FabricPart[] {
  const out: FabricPart[] = [];
  const lit = (i: number, k: number) => k !== 0 || hash1(i * 3.3) > 0.35;
  out.push(...front(MZ1 - 0.25, -MX, MX, 0.7, BAYS, 1.5, MILL, TOP, 'brick', BRICKW, 1, lit), ...front(MZ0 + 0.25, -MX, MX, 0.7, BAYS, 1.5, MILL, TOP, 'brick', BRICKW, -1, lit));
  for (const s of [-1, 1]) out.push(box(s * (MX + 0.35), 0, (MZ0 + MZ1) / 2, 0.7, TOP, MZ1 - MZ0 + 0.2, 'brick', BRICKW));
  /* a course of brick teeth and a cornice under the roof, a string course at each floor */
  for (const [z, s] of [[MZ1 + 0.14, 1], [MZ0 - 0.14, -1]] as const) {
    out.push(box(0, 4.35, z, 2 * MX + 1.4, 0.2, 0.12, 'brick', 0x7a3f2b), box(0, 8.95, z, 2 * MX + 1.4, 0.2, 0.12, 'brick', 0x7a3f2b), box(0, TOP - 0.3, z + s * 0.06, 2 * MX + 1.6, 0.4, 0.3, 'brick', 0x7a3f2b));
  }
  out.push({ kind: 'gable', at: [0, TOP + 0.1, (MZ0 + MZ1) / 2], size: [2 * MX + 1.8, 4.2, MZ1 - MZ0 + 1.6], material: 'snow', tint: 0xdfe4e8 });
  /* the hall: a floor of boards black with oil, the ceiling of planks on beams, limewashed partitions, iron columns */
  out.push(box(0, FL - 0.1, (HZ0 + HZ1) / 2, 2 * HX + 0.6, 0.1, HZ1 - HZ0 + 0.3, 'board', 0x4a3c2e), box(0, FL - 0.35, (HZ0 + HZ1) / 2, 2 * MX, 0.25, HZ1 - HZ0, 'timber', 0x5a4a38));
  out.push(box(0, FL + CEIL, (HZ0 + HZ1) / 2, 2 * MX, 0.25, HZ1 - HZ0, 'board', 0xa89c86));
  for (const s of [-1, 1]) out.push(box(s * (HX + 0.15), FL, (HZ0 + HZ1) / 2, 0.3, CEIL, HZ1 - HZ0, 'plaster', LIME), box(s * (HX - 0.02), FL, (HZ0 + HZ1) / 2, 0.03, 1.3, HZ1 - HZ0, 'plaster', 0x7a8474));
  /* the inner faces of the long walls are limewashed above a band of oil paint */
  for (const [z, s] of [[HZ1 + 0.02, -1], [HZ0 - 0.02, 1]] as const) for (let i = 0; i <= BAYS.length; i++) {
    const a = i ? BAYS[i - 1]! + 0.75 : -HX, b = i < BAYS.length ? BAYS[i]! - 0.75 : HX, x0 = Math.max(a, -HX), x1 = Math.min(b, HX);
    if (x1 - x0 > 0.05) out.push(box((x0 + x1) / 2, FL, z + s * 0.02, x1 - x0, CEIL, 0.05, 'plaster', LIME));
    if (i < BAYS.length && Math.abs(BAYS[i]!) < HX) out.push(...[-0.79, 0.79].map((d) => box(BAYS[i]! + d, FL + 0.95, z + s * 0.05, 0.14, 2.5, 0.06, 'timber', LINTEL)), box(BAYS[i]!, FL + 0.9, z + s * 0.1, 1.7, 0.05, 0.2, 'timber', LINTEL), box(BAYS[i]!, FL, z + s * 0.02, 1.5, 0.95, 0.05, 'plaster', LIME), box(BAYS[i]!, FL + 3.45, z + s * 0.02, 1.5, CEIL - 3.45, 0.05, 'plaster', LIME));
  }
  for (const x of COLS) {
    out.push(box(x, FL + CEIL - 0.34, (HZ0 + HZ1) / 2, 0.26, 0.34, HZ1 - HZ0, 'timber', 0x9a8c74));
    for (const z of BACKS.slice(1, 4)) out.push({ kind: 'cylinder', at: [x, FL, r2(z)], size: [0.17, CEIL - 0.34, 0.17], material: 'iron', tint: 0xb9b6a8 },
      { kind: 'cylinder', at: [x, FL + CEIL - 0.44, r2(z)], size: [0.32, 0.1, 0.32], material: 'iron', tint: 0xb9b6a8 }, box(x, FL, z, 0.3, 0.08, 0.3, 'iron', 0x4a4a46));
  }
  /* the line shafts cross the middle aisle from half to half */
  for (const a of ALLEYS) for (const z of [a - 1.1 - 0.32, a + 1.1 + 0.32]) out.push(box(0, FL + 3.52, z, 2 * AISLE + 0.1, 0.06, 0.06, 'iron', 0x7d8080));
  /* the door to the stair, in the pier at the middle of the south wall; the overseer's desk at the aisle's far end */
  out.push(box(0, FL, HZ1 - 0.02, 1.2, 2.15, 0.08, 'board', DOOR), box(0, FL + 2.15, HZ1 - 0.02, 1.4, 0.12, 0.12, 'timber', 0x8a7a62));
  for (const s of [-1, 1]) out.push(box(s * 0.65, FL, HZ1 - 0.02, 0.12, 2.15, 0.12, 'timber', 0x8a7a62));
  out.push(box(0, FL, DESK[2], 1.3, 0.92, 0.62, 'oak', 0x6a4a30), box(0, FL + 0.92, DESK[2], 1.4, 0.04, 0.7, 'oak', 0x4e3422), box(0, FL + 0.96, DESK[2] - 0.32, 1.4, 0.16, 0.05, 'oak', 0x4e3422));
  out.push(box(0.1, FL, DESK[2] - 0.62 + 1.3, 0.38, 0.62, 0.38, 'oak', 0x6a4a30));
  /* the low table by the entrance where the finished pieces are laid to be measured */
  out.push(box(MEASURE[0], FL + 0.72, MEASURE[2], 1.0, 0.05, 0.6, 'board', 0x8a7050));
  for (const a of [-0.44, 0.44]) for (const b of [-0.24, 0.24]) out.push(box(MEASURE[0] + a, FL, MEASURE[2] + b, 0.07, 0.72, 0.07, 'timber', 0x7a6044));
  /* the stair tower on the yard, its door and iron canopy */
  out.push(box(-1.9, 0, -3.4, 2.4, TOP + 2.4, 3.0, 'brick', 0x8f4932), box(1.9, 0, -3.4, 2.4, TOP + 2.4, 3.0, 'brick', 0x8f4932), box(0, 2.5, -3.4, 1.42, TOP - 0.1, 3.0, 'brick', 0x8f4932));
  out.push({ kind: 'pyramid', at: [0, TOP + 2.4, -3.4], size: [6.8, 2.2, 3.6], material: 'iron', tint: 0x4a544e });
  for (const y of [5.4, 9.6]) out.push(box(0, y, -1.88, 0.9, 1.9, 0.06, 'glass', undefined, 0.3), box(0, y + 1.9, -1.84, 1.3, 0.22, 0.12, 'plaster', LINTEL), box(0, y, -1.84, 0.05, 1.9, 0.06, 'timber', 0xcfc8b8));
  for (const s of [-1, 1]) out.push(box(s * 0.36, 0, -2.06, 0.68, 2.4, 0.07, 'board', DOOR), box(s * 0.36, 0.3, -2.01, 0.44, 0.7, 0.04, 'board', 0x6a583f), box(s * 0.36, 1.3, -2.01, 0.44, 0.7, 0.04, 'board', 0x6a583f));
  out.push(box(0, 2.6, -1.3, 2.4, 0.06, 1.3, 'iron', 0x3a4440), box(0, 0, -1.5, 1.8, 0.12, 0.7, 'stone', 0xa8a294));
  /* the engine house and the great stack, brick, to the east; the store of peat bricks lies by its wall */
  out.push({ kind: 'box', at: [38, 0, -13], size: [13, 8.5, 18], material: 'brick', tint: 0x7e412c, dress: { style: 'plain', floors: 1, bays: 4, roof: 'gable', roofMaterial: 'iron', plinth: 0.5 } });
  STACK.forEach(([d, y, h]) => out.push({ kind: 'cylinder', at: [49, y, -20], size: [d, h, d], material: 'brick', tint: 0x86452f }));
  out.push(box(49, 0, -20, 6.4, 7, 6.4, 'brick', 0x7a3f2b));
  return out;
}
const DESK: [number, number, number] = [0, FL, -23.7], MEASURE: [number, number, number] = [-1.05, FL, -7.0];
const STACK: [number, number, number][] = [[4.6, 7, 11], [4.1, 18, 11], [3.6, 29, 11], [4.0, 40, 1.2]];

/* ———— the barrack: two storeys of limewashed brick; a corridor between two rows of family rooms ———— */
const ROOMS = [0, 1, 2, 3].map((i) => RX + i * STEP);
const BWIN = ROOMS.flatMap((x) => [r2(x + 1.2), r2(x + 3.5)]);
function barrack(): FabricPart[] {
  const out: FabricPart[] = [];
  /* a window of 1½ by 1 arshin (1890, p. 62) */
  const st: Storey[] = [{ y0: 0, y1: 3, sill: 1.0, top: 2.07 }, { y0: 3, y1: 6.2, sill: 4.1, top: 5.17 }];
  const lit = (i: number, k: number) => hash1(i * 1.9 + k * 7.7) > 0.25;
  out.push(...front(BZ1 - 0.25, BX0, BX1, 0.5, BWIN, 0.71, st, 6.2, 'plaster', 0xcabfa8, 1, lit), ...front(BZ0 + 0.25, BX0, BX1, 0.5, BWIN, 0.71, st, 6.2, 'plaster', 0xcabfa8, -1, lit));
  out.push(box(BX0 + 0.05, 0, 19.5, 0.5, 6.2, BZ1 - BZ0 - 1, 'plaster', 0xcabfa8));
  /* the east end with the door on the lane */
  out.push(box(BX1 - 0.05, 0, (BZ0 + 0.5 + LANE - 0.55) / 2, 0.5, 6.2, LANE - 0.55 - BZ0 - 0.5, 'plaster', 0xcabfa8), box(BX1 - 0.05, 0, (BZ1 - 0.5 + LANE + 0.55) / 2, 0.5, 6.2, BZ1 - 0.5 - LANE - 0.55, 'plaster', 0xcabfa8), box(BX1 - 0.05, 2.1, LANE, 0.5, 4.1, 1.1, 'plaster', 0xcabfa8));
  for (const s of [-1, 1]) out.push(box(BX1 - 0.05, 0, LANE + s * 0.51, 0.56, 2.1, 0.08, 'timber', 0x6a583f));
  out.push(box(BX1 - 0.05, 2.06, LANE, 0.56, 0.08, 1.1, 'timber', 0x6a583f), box(BX1 + 0.62, 0, LANE - 0.58, 1.0, 2.05, 0.06, 'board', DOOR, undefined, 12), box(BX1 + 0.5, 0, LANE, 0.9, 0.1, 1.5, 'stone', 0x9a9488), box(BX1 + 0.5, 2.5, LANE, 1.3, 0.06, 2.0, 'iron', 0x3a4440));
  /* the corridor's windows over the door and a blind pair to each side, their pale lintels; the wall's plinth */
  for (const [z, y, lit1] of [[LANE, 4.1, true], [16.2, 1.0, false], [22.8, 1.0, false], [16.2, 4.1, false], [22.8, 4.1, false]] as const) {
    out.push(box(BX1 + 0.2, y, z, 0.03, 1.07, 0.71, lit1 ? 'glass' : 'plaster', lit1 ? undefined : 0xb6a994, lit1 ? 0.3 : undefined), box(BX1 + 0.23, y + 1.07, z, 0.1, 0.2, 1.05, 'plaster', LINTEL), box(BX1 + 0.24, y - 0.1, z, 0.14, 0.1, 0.9, 'stone', 0xb8b2a4));
  }
  out.push(box(BX1 + 0.24, 0, 16.3, 0.1, 0.5, 5.2, 'stone', 0x8e877a), box(BX1 + 0.24, 0, 22.7, 0.1, 0.5, 5.2, 'stone', 0x8e877a), box(BX1 + 0.22, 3.0, 19.5, 0.1, 0.16, BZ1 - BZ0, 'plaster', 0xb3a48e));
  out.push({ kind: 'gable', at: [(BX0 + BX1) / 2, 6.2, 19.5], size: [BX1 - BX0 + 1.2, 2.8, BZ1 - BZ0 + 1.2], material: 'snow', tint: 0xdfe4e8 });
  for (const x of [-21, -11]) out.push(box(x, 7, 18.4, 0.9, 3, 0.7, 'brick', 0x8a4730));
  /* floors, the ceiling */
  out.push(box((BX0 + BX1) / 2, -0.05, 19.5, BX1 - BX0, 0.07, BZ1 - BZ0 - 0.6, 'board', FLOORB), box((BX0 + BX1) / 2, BH, 19.5, BX1 - BX0 - 0.4, 0.2, BZ1 - BZ0 - 0.6, 'board', 0xb0a48c));
  /* the corridor's two walls: a door to every room; only the family's stands open */
  for (const [z, s] of [[CZ0 - 0.075, 1], [CZ1 + 0.075, -1]] as const) {
    let cursor = BX0 + 0.3;
    ROOMS.forEach((x, i) => {
      const c = x + ROOM / 2, open = s < 0 && i === 2, a = c - 0.43, b = c + 0.43;
      out.push(box((cursor + a) / 2, 0, z, a - cursor, BH, 0.15, 'plaster', DAMP), box(c, 2.0, z, 0.86, BH - 2.0, 0.15, 'plaster', DAMP));
      for (const m of [-1, 1]) out.push(box(c + m * 0.43, 0, z, 0.09, 2.0, 0.2, 'timber', 0x6a583f));
      out.push(box(c, 2.0, z, 0.95, 0.09, 0.2, 'timber', 0x6a583f));
      if (!open) out.push(box(c, 0, z, 0.8, 2.0, 0.05, 'board', i % 2 ? 0x7e684c : 0x8a7252), box(c + 0.3, 0.98, z + s * 0.04, 0.03, 0.14, 0.04, 'iron', 0x2c2a28));
      else out.push(box(c - 0.62, 0, z + 0.42, 0.05, 2.0, 0.8, 'board', 0x6a5640, undefined, -28));
      cursor = b;
    });
    out.push(box((cursor + BX1 - 0.3) / 2, 0, z, BX1 - 0.3 - cursor, BH, 0.15, 'plaster', DAMP));
    /* the dark band where shoulders and wet clothes have rubbed the wall, and the damp at its foot (1890, p. 62: «ясныя слѣды сырости») */
    out.push(box((BX0 + BX1) / 2 - 9.0 + 4.0, 0, z + s * 0.078, 8.6, 0.42, 0.01, 'plaster', 0x7d7667), box(-22.6, 0, z + s * 0.078, 1.1, 0.7, 0.01, 'plaster', 0x7d7667));
  }
  /* the partitions between the rooms */
  for (const x of ROOMS.slice(1)) out.push(box(x - 0.075, 0, (KZ0 + KZ1) / 2, 0.15, BH, KZ1 - KZ0, 'plaster', DAMP), box(x - 0.075, 0, (BZ0 + 0.5 + CZ0 - 0.15) / 2, 0.15, BH, CZ0 - 0.15 - BZ0 - 0.5, 'plaster', DAMP));
  /* the watchman's stool and a tub of water by the way out, firewood for the stoves' mouths along the wall */
  out.push(box(-7.0, 0.42, 20.02, 0.36, 0.04, 0.32, 'board', 0x8a6a48));
  for (const a of [-0.14, 0.14]) for (const b of [-0.12, 0.12]) out.push(box(-7.0 + a, 0, 20.02 + b, 0.04, 0.42, 0.04, 'timber', 0x7a5c40));
  out.push({ kind: 'cylinder', at: [-24.9, 0, 19.0], size: [0.55, 0.6, 0.55], material: 'board', tint: 0x6e5a44 }, box(-24.9, 0.6, 19.0, 0.5, 0.03, 0.5, 'board', 0x8a7050));
  return out;
}

/* ———— the room: three families, each its bed (1927, p. 7); the furniture and its places are ours ———— */
const TABLE: [number, number] = [KD, 24.36];
const BEDS: [number, number, number][] = [[KX0 + 0.62, 23.78, 180], [KX0 + 0.62, 21.46, 0], [KX1 - 0.62, 23.78, 180]];
const CRADLE: [number, number] = [KX1 - 0.55, 22.25];
function kamorka(): FabricPart[] {
  const out: FabricPart[] = [];
  const x0 = KX0, x1 = KX1;
  /* the corner of the tiled stove heated from the corridor, limewashed, its iron door */
  out.push(box(x1 - 0.5, 0, KZ0 + 0.5, 1.0, BH, 1.0, 'plaster', 0xd6cfbf), box(x1 - 0.5, 0, KZ0 + 0.5, 1.08, 0.16, 1.08, 'brick', 0x7a3f2b), box(x1 - 0.5, 1.9, KZ0 + 0.5, 1.08, 0.08, 1.08, 'plaster', 0xc6beac), box(x1 - 1.02, 0.55, KZ0 + 0.55, 0.03, 0.24, 0.22, 'iron', 0x2c2a28));
  /* the table under the window pier, a bench before it, a stool */
  out.push(box(TABLE[0], 0.7, TABLE[1], 1.15, 0.045, 0.68, 'board', 0x9a7a54));
  for (const a of [-0.5, 0.5]) for (const b of [-0.27, 0.27]) out.push(box(TABLE[0] + a, 0, TABLE[1] + b, 0.07, 0.7, 0.07, 'timber', 0x7a5c40));
  out.push(box(TABLE[0] - 0.05, 0.42, 23.7, 1.0, 0.04, 0.26, 'board', 0x8a6a48), box(TABLE[0] - 0.45, 0, 23.7, 0.05, 0.42, 0.24, 'board', 0x7a5c40), box(TABLE[0] + 0.35, 0, 23.7, 0.05, 0.42, 0.24, 'board', 0x7a5c40));
  /* a calico curtain between the two beds of the west wall: a wire, the cloth in three folds */
  out.push(box(x0 + 0.62, 2.12, 22.62, 1.24, 0.02, 0.02, 'iron', 0x3a3a36));
  for (let i = 0; i < 7; i++) out.push(box(x0 + 0.1 + i * 0.17, 0.72, 22.62 + (i % 2 ? 0.02 : -0.02), 0.22, 1.4, 0.03, 'cloth', i % 2 ? 0x8a3a30 : 0x963f34));
  /* the icons in the corner to the right of the window, a shelf and a towel under them; two cheap prints over the beds (1890, p. 63) */
  out.push(box(x1 - 0.2, 1.78, KZ1 - 0.2, 0.4, 0.03, 0.4, 'board', 0x7a5c40), box(x1 - 0.13, 1.81, KZ1 - 0.12, 0.26, 0.34, 0.03, 'oak', 0x3e2a1c, undefined, 45), box(x1 - 0.147, 1.85, KZ1 - 0.137, 0.17, 0.24, 0.03, 'gilt', 0xa8863e, undefined, 45), box(x1 - 0.162, 1.9, KZ1 - 0.152, 0.08, 0.13, 0.03, 'fresco', 0x6a3a2a, undefined, 45));
  out.push(box(x1 - 0.02, 1.35, KZ1 - 0.42, 0.02, 0.42, 0.2, 'cloth', 0xe2dac6));
  for (const [z, t, u] of [[21.3, 0xcdbf9a, 0x9a4a38], [23.9, 0xd4c8a6, 0x4a6272]] as const) out.push(box(x0 + 0.02, 1.35, z, 0.015, 0.46, 0.36, 'paper', t), box(x0 + 0.03, 1.47, z, 0.008, 0.26, 0.24, 'paper', u), box(x0 + 0.034, 1.5, z, 0.008, 0.18, 0.1, 'paper', 0xd8c090));
  /* the shelf with the food, kept in the room itself (1927, p. 7): two loaves, a crock, a salt box */
  out.push(box(x1 - 0.13, 1.45, 23.2, 0.26, 0.03, 1.1, 'board', 0x8a6a48), { kind: 'dome', at: [x1 - 0.14, 1.48, 22.95], size: [0.24, 0.13, 0.3], material: 'plaster', tint: 0x4e3220 }, { kind: 'dome', at: [x1 - 0.14, 1.48, 23.28], size: [0.22, 0.12, 0.28], material: 'plaster', tint: 0x5a3a24 },
    { kind: 'cylinder', at: [x1 - 0.13, 1.48, 23.56], size: [0.15, 0.2, 0.15], material: 'plaster', tint: 0x7a4a34 });
  /* the cradle hung from a hook in the ceiling, its coverlet */
  out.push(box(CRADLE[0], 0.95, CRADLE[1], 0.42, 0.03, 0.8, 'board', 0x9a7a54), box(CRADLE[0], 1.1, CRADLE[1], 0.32, 0.07, 0.68, 'cloth', 0xb8a68a), box(CRADLE[0], 1.15, CRADLE[1] + 0.1, 0.36, 0.05, 0.46, 'cloth', 0x9a4a40));
  for (const a of [-0.2, 0.2]) { out.push(box(CRADLE[0] + a, 0.95, CRADLE[1], 0.02, 0.24, 0.8, 'board', 0x8a6a48)); for (const b of [-0.38, 0.38]) out.push(box(CRADLE[0] + a, 1.19, CRADLE[1] + b, 0.012, BH - 1.19, 0.012, 'cloth', 0x8a7a5e)); }
  for (const b of [-0.39, 0.39]) out.push(box(CRADLE[0], 0.95, CRADLE[1] + b, 0.42, 0.24, 0.02, 'board', 0x8a6a48));
  /* linen drying on a line under the ceiling */
  out.push(box((x0 + x1) / 2 - 0.4, 2.42, 22.95, 3.1, 0.012, 0.012, 'cloth', 0x9a8a6a));
  for (const [x, w, h, t] of [[-15.2, 0.5, 0.52, 0xd8d0bc], [-14.65, 0.34, 0.4, 0xc8b8a0], [-13.0, 0.42, 0.4, 0xb8a8a0], [-12.5, 0.3, 0.28, 0xd8d0bc]] as const) out.push(box(x, 2.42 - h, 22.95, w, h, 0.012, 'cloth', t));
  return out;
}

/* ———— the food shop: a counter across it, shelves behind; the goods and their places are ours ———— */
const COUNTER = { x: 12.9, z0: 16.2, z1: 22.4, h: 0.95 };
function shop(): FabricPart[] {
  const out: FabricPart[] = [];
  const cx = (LX0 + LX1) / 2, cz = (LZ0 + LZ1) / 2;
  out.push(box(cx, -0.05, cz, LX1 - LX0, 0.07, LZ1 - LZ0, 'board', 0x7a6248), box(cx, LH, cz, LX1 - LX0 + 0.6, 0.2, LZ1 - LZ0 + 0.6, 'board', 0xb0a48c));
  for (const z of [LZ0 - 0.2, LZ1 + 0.2]) out.push(box(cx, 0, z, LX1 - LX0 + 0.8, LH, 0.4, 'brick', 0x9a4f36));
  out.push(box(LX1 + 0.2, 0, cz, 0.4, LH, LZ1 - LZ0, 'brick', 0x9a4f36));
  /* the front on the lane: the door in the middle, a window to each side */
  for (const [a, b] of [[LZ0, 16.4], [17.7, LANE - 0.6], [LANE + 0.6, 21.3], [22.6, LZ1]] as const) out.push(box(LX0 - 0.2, 0, (a + b) / 2, 0.4, LH, b - a, 'brick', 0x9a4f36));
  for (const z of [17.05, 21.95]) {
    out.push(box(LX0 - 0.2, 0, z, 0.4, 0.95, 1.3, 'brick', 0x9a4f36), box(LX0 - 0.2, 2.45, z, 0.4, LH - 2.45, 1.3, 'brick', 0x9a4f36), box(LX0 - 0.2, 0.95, z, 0.05, 1.5, 1.3, 'glass', undefined, 0.3));
    out.push(box(LX0 - 0.2, 0.95, z, 0.09, 1.5, 0.05, 'timber', 0xcfc8b8), box(LX0 - 0.2, 1.9, z, 0.09, 0.05, 1.3, 'timber', 0xcfc8b8), box(LX0 - 0.42, 2.45, z, 0.1, 0.2, 1.6, 'plaster', LINTEL));
  }
  out.push(box(LX0 - 0.2, 2.15, LANE, 0.4, LH - 2.15, 1.2, 'brick', 0x9a4f36), box(LX0 - 0.7, 0, LANE + 0.62, 1.0, 2.1, 0.06, 'board', 0x4a5a4a, undefined, -10), box(LX0 - 0.7, 0, LANE, 0.8, 0.1, 1.4, 'stone', 0x9a9488));
  /* the walls inside: limewash over a band of oil paint */
  for (const [y, h, t] of [[0, 1.2, 0x6e7a68], [1.2, LH - 1.2, LIME]] as const) {
    for (const z of [LZ0 + 0.02, LZ1 - 0.02]) out.push(box(cx, y, z, LX1 - LX0, h, 0.04, 'plaster', t));
    out.push(box(LX1 - 0.02, y, cz, 0.04, h, LZ1 - LZ0, 'plaster', t));
    for (const [a, b] of [[LZ0, 16.4], [17.7, LANE - 0.6], [LANE + 0.6, 21.3], [22.6, LZ1]] as const) out.push(box(LX0 + 0.02, y, (a + b) / 2, 0.04, h, b - a, 'plaster', t));
  }
  for (const z of [17.05, 21.95]) out.push(box(LX0 + 0.02, 0, z, 0.04, 0.95, 1.3, 'plaster', 0x6e7a68), box(LX0 + 0.02, 2.45, z, 0.04, LH - 2.45, 1.3, 'plaster', LIME), box(LX0 + 0.04, 0.92, z, 0.16, 0.04, 1.4, 'timber', 0xcfc8b8));
  out.push(box(LX0 + 0.02, 2.15, LANE, 0.04, LH - 2.15, 1.2, 'plaster', LIME));
  /* the signboard over the door: a painted board without words we do not know */
  out.push(box(LX0 - 0.46, 2.6, LANE, 0.06, 0.5, 3.4, 'board', 0x3e4a44), box(LX0 - 0.5, 2.66, LANE, 0.02, 0.38, 3.2, 'board', 0x4e5e56));
  out.push({ kind: 'gable', at: [cx, LH + 0.2, cz], size: [LX1 - LX0 + 1.6, 1.9, LZ1 - LZ0 + 1.6], material: 'snow', tint: 0xdfe4e8 });
  /* the counter, its worn top; the flap by the wall */
  const cl = COUNTER.z1 - COUNTER.z0, c = (COUNTER.z0 + COUNTER.z1) / 2;
  out.push(box(COUNTER.x, 0, c, 0.6, COUNTER.h - 0.05, cl, 'board', 0x7a5c40), box(COUNTER.x, COUNTER.h - 0.05, c, 0.74, 0.05, cl + 0.1, 'oak', 0x9a7a54));
  for (let i = 0; i < 6; i++) out.push(box(COUNTER.x - 0.31, 0.1, COUNTER.z0 + (i + 0.5) * (cl / 6), 0.02, 0.7, cl / 6 - 0.12, 'board', 0x6a4e36));
  /* the shelves: three boards on uprights; loaves, crocks, sugar loaves in blue paper, boxes of tea and soap */
  for (let i = 0; i <= 4; i++) out.push(box(LX1 - 0.25, 0, LZ0 + 0.5 + i * 1.8, 0.4, 2.4, 0.05, 'board', 0x7a5c40));
  for (const [k, y] of [0.5, 1.05, 1.6, 2.15].entries()) {
    out.push(box(LX1 - 0.25, y, LZ0 + 0.5 + 3.6, 0.42, 0.04, 7.2, 'board', 0x8a6a48));
    for (let i = 0; i < 20; i++) {
      const z = r2(LZ0 + 0.72 + i * 0.36), h = hash1(i * 3.1 + k * 17.7);
      if (h < 0.12 || Math.abs(((z - LZ0 - 0.5) % 1.8) - 0.9) > 0.8) continue;
      if (k < 2) out.push({ kind: 'dome', at: [LX1 - 0.25, y + 0.04, z], size: [0.3, r2(0.13 + 0.04 * h), 0.31], material: 'plaster', tint: h > 0.55 ? 0x4e3220 : 0x5e3e26 });
      else if (k === 2 && h > 0.55) out.push({ kind: 'cone', at: [LX1 - 0.25, y + 0.04, z], size: [0.17, 0.34, 0.17], material: 'paper', tint: 0x3e5272 });
      else if (h > 0.45) out.push(box(LX1 - 0.25, y + 0.04, z, 0.24, r2(0.16 + 0.12 * h), 0.24, 'paper', [0x8a3a30, 0xb8a06a, 0x4a5a48][Math.floor(h * 30) % 3]));
      else out.push({ kind: 'cylinder', at: [LX1 - 0.25, y + 0.04, z], size: [0.2, 0.26, 0.2], material: 'plaster', tint: 0x8a5a3e });
    }
  }
  return out;
}

/* the houses of the settlement stand in their snow: drifts along the walls, a trodden path to the door, a shed and a stack of logs behind.
   No plan of these streets was found: the houses, their sheds and paths are ours */
const HOUSES: readonly (readonly [x: number, z: number, w: number, floors: number, tint: number])[] = [[-46, 52, 38, 3, 0x93513a], [4, 54, 44, 3, 0x8a4630], [54, 52, 36, 2, 0x84432e], [60, 14, 26, 2, 0x8e4931], [-52, 26, 22, 2, 0x7e402c]];
function settlement(): FabricPart[] {
  const out: FabricPart[] = [], D = 13;
  const drift = (x: number, z: number, w: number, h: number, d: number) => out.push({ kind: 'mound', at: [r2(x), -0.08, r2(z)], size: [r2(w), r2(h), r2(d)], material: 'snow', tint: 0xe2e7ec });
  for (const [n, [x, z, w, f, tint]] of HOUSES.entries()) {
    out.push({ kind: 'box', at: [x, 0, z], size: [w, f * 3.4 + 1, D], material: 'brick', tint, dress: { style: 'tenement', floors: f, bays: Math.round(w / 3.1), roof: 'hip', roofMaterial: 'snow', plinth: 0.5 } });
    /* the drifts: long ones overlapping along the fronts, higher in the corners; none before the door in the middle of the north front */
    for (const s of [-1, 1]) {
      for (let i = 0; i < Math.round(w / 4); i++) { const u = -w / 2 + 2 + i * 4 + 0.8 * (hash1(i * 3.7 + n) - 0.5); if (s < 0 && Math.abs(u) < 2.6) continue; drift(x + u, z + s * (D / 2 + 0.5), 7 + 2 * hash1(i + n * 9), 0.45 + 0.4 * hash1(i * 1.9 + n), 3.4 + hash1(i * 2.3)); }
      for (let i = 0; i < 4; i++) drift(x + s * (w / 2 + 0.5), z - D / 2 + 1.6 + i * 3.3, 3.2 + hash1(i * 5.1 + n), 0.45 + 0.35 * hash1(i * 2.7 + n), 6.2);
      for (const t of [-1, 1]) drift(x + s * (w / 2 + 0.4), z + t * (D / 2 + 0.4), 4.4, 0.95, 4.4);
    }
    /* the path to the door and along the front, the snow of the street trodden grey */
    out.push(box(x, -0.03, z - D / 2 - 5.5, 2.2, 0.035, 11, 'snow', 0xaeb1b4), box(x, -0.034, z - D / 2 - 7.5, w + 14, 0.03, 5, 'snow', 0xb9bcbf), box(x, 0, z - D / 2 - 0.35, 1.9, 0.18, 0.9, 'stone', 0x9a9488), box(x, 0.18, z - D / 2 - 0.05, 1.2, 2.2, 0.12, 'board', DOOR), box(x, 2.55, z - D / 2 - 0.55, 2.0, 0.06, 1.2, 'iron', 0x3a4440));
    /* a shed of boards beside it, snow on its roof */
    const sx = x + (n % 2 ? -1 : 1) * (w / 2 + 6.5), sz = z + 1.5;
    out.push(box(sx, 0, sz, 6.4, 2.6, 4.6, 'board', 0x6e5c46), box(sx - 1.2, 0, sz - 2.32, 1.5, 2.0, 0.06, 'board', 0x54452f), { kind: 'gable', at: [r2(sx), 2.6, r2(sz)], size: [7.2, 1.5, 5.4], material: 'snow', tint: 0xdfe4e8 });
    drift(sx + 1.8, sz - 2.6, 4.6, 0.5, 2.4); drift(sx - 3.3, sz, 2.2, 0.55, 5.6); drift(sx + 3.3, sz, 2.2, 0.6, 5.6);
  }
  return out;
}

const fabric: FabricPart[] = [
  /* the ground: snow, greyer where it is trodden and strewn with peat dust and cinders; the paths from the barrack's door */
  box(0, -0.11, 0, 420, 0.08, 420, 'snow', 0xe2e7ec),
  box(0, -0.045, 5, 64, 0.045, 19, 'snow', 0xb7babd), box(1, -0.034, LANE + 2, 13.4, 0.037, 9.2, 'snow', 0xaeb1b4),
  box(0.4, -0.012, 8.4, 3.6, 0.02, 21, 'snow', 0x9a9b9c, undefined, 4), box(1, -0.014, LANE, 13, 0.02, 2.4, 'snow', 0x9a9b9c),
  box(18, -0.012, -2.4, 24, 0.02, 4.4, 'snow', 0x7c7874),
  ...mill(), ...barrack(), ...kamorka(), ...shop(),
  /* beyond the yard: the spinning mill of four floors to the west (Nevsky, p. 204), barracks along the street to the south, the
     printed panorama's long many-windowed blocks and stacks farther off (1927, p. 65); their fronts and places are ours */
  { kind: 'box', at: [-62, 0, -8], size: [46, 18.5, 18], material: 'brick', tint: 0x86452f, dress: { style: 'plain', floors: 4, bays: 15, roof: 'gable', roofMaterial: 'iron', plinth: 0.6 } },
  { kind: 'cylinder', at: [-88, 0, -26], size: [4.4, 38, 4.4], material: 'brick', tint: 0x7e412c },
  ...settlement(),
  ...[[-30, -92, 90, 4], [70, -86, 70, 4], [10, -140, 110, 3]].map(([x, z, w, f]): FabricPart => ({ kind: 'box', at: [x!, 0, z!], size: [w!, f! * 4.4 + 1, 20], material: 'brick', tint: 0x7e412c, dress: { style: 'plain', floors: f!, bays: Math.round(w! / 3.2), roof: 'gable', roofMaterial: 'iron', plinth: 0.6 } })),
  ...[[-70, -108], [30, -104], [96, -100]].map(([x, z]): FabricPart => ({ kind: 'cylinder', at: [x!, 0, z!], size: [4, 42, 4], material: 'brick', tint: 0x7a3f2b })),
  /* a crate by the peat, where the carriers have set down a load */
  box(11.4, 0, -2.7, 0.62, 0.52, 0.46, 'board', 0x7a6248), box(11.4, 0.52, -2.7, 0.66, 0.03, 0.5, 'board', 0x8a7050),
];

const PEAT: [number, number, number][] = [[13.6, -3.4, 0], [16.4, -3.4, 0], [19.2, -3.45, 0], [22.0, -3.4, 0], [15.0, -1.9, 2], [17.8, -1.9, 0], [20.6, -1.95, -2]];
const clutter: Scatter[] = [
  { kind: 'loom', at: LOOMS,
    note: once('Механические ткацкие станки за утренней работой: ремни идут вверх, к валу под потолком.', 'Сборник 1890 года считает на никольской ткацкой 1 986 станков. Сколько их стояло в этом зале и чьей они работы, не найдено; тип станка и ряды — реконструкция по торговым книгам и снимкам ткацких того времени.',
      at('borisov1890', 'перечень фабрик Покровского уезда', 'S')) },
  { kind: 'gas-jet', at: ALLEYS.flatMap((a) => [-17.6, -13.2, -8.8, -4.4, 4.4, 8.8, 13.2, 17.6].map((x): [number, number, number, number] => [x, a, 0, FL + 2.15])),
    note: once('Газовые рожки над проходами ткачей: «Зажегся газ, и фабрика, казалось, зажила своей обычной жизнью».', 'Газ на фабрике назван дважды (Невский, с. 204; сборник 1927 г., с. 7: газовый отдел). Вид и число рожков — реконструкция.', at('nevsky1924', 'с. 204'), at('barricades1927', 'с. 7')) },
  { kind: 'bunk', at: BEDS,
    note: once('Три кровати на три семьи.', 'Сборник 1927 года: в шестикубовую комнату помещали три семьи, «каждая семья занимала свою кровать», дети спали под кроватью или на полу (с. 7). Нары и лоскутное одеяло — по обследованию соседних фабрик 1883 года.', at('barricades1927', 'с. 7'), at('borisov1890', 'с. 62–63')) },
  { kind: 'wall-lamp', at: [[-21.4, CZ0 + 0.01, 180, 1.95], [-16.25, CZ0 + 0.01, 180, 1.95], [-10.9, CZ1 - 0.01, 0, 1.95], [KD, KZ1 - 0.02, 0, 1.6], [LX0 + 0.02, 18.4, 270, 2.0], [LX1 - 0.5, 19.7, 90, 2.45]],
    note: once('Керосиновые лампы.', '«Въ каждой почти каморкѣ есть лампа» — о казармах соседних фабрик (сборник 1890 года, с. 63); лампы в коридоре и в лавке — наше допущение.', at('borisov1890', 'с. 63')) },
  { kind: 'peat', at: PEAT,
    note: once('Штабеля торфа у стены: им топят котлы.', 'В 1881 году Никольская мануфактура сожгла 24 186 кубических саженей торфа (сборник 1890 года, с. 53–54). Место штабелей — наше.', at('borisov1890', 'с. 51–54')) },
  { kind: 'lantern', at: [[-9.5, 8.5, 0], [9.5, 6.5, 0], [-3.9, 25.6, 0], [-24, 3.5, 0], [25, 4.5, 0]],
    note: ours('Фонари двора.', 'Освещение двора в прочитанных книгах не описано.') },
  { kind: 'barrel', at: [[9.0, 15.95, 0], [9.1, 22.75, 20], [9.85, 22.8, 0], [12.1, 15.85, 40], [-5.0, 22.2, 0]], scale: 0.85,
    note: ours('Бочки с капустой и сельдью у входа в лавку.', 'Товар лавки в прочитанных книгах не перечислен; назван хлеб.') },
  { kind: 'sack', at: [[15.2, 16.0, 0], [15.3, 16.7, 40], [14.7, 22.7, 80], [15.5, 22.8, 10]],
    note: ours('Мешки с мукой и крупой за прилавком.', 'Наше допущение о товаре лавки.') },
  { kind: 'crate', at: [[-19.6, CZ0 + 0.3, 0]], scale: 0.45, note: ours('Ящик с дровами у печного устья.', 'Казармы топили голландскими и русскими печами (сборник 1890 года, с. 62); ящик наш.', at('borisov1890', 'с. 62')) },
  { kind: 'woodpile', at: [[39, 11, 90], [-34, 24, 0], [-23, 47, 90], [31, 47.5, 90], [28.5, 51.5, 90]],
    note: ours('Поленницы у сараев.', 'Дворы посёлка в прочитанных книгах не описаны; поленницы наши.') },
  { kind: 'fence', at: [-29, -26.6, -24.2, -21.8, -19.4, -17, -14.6, -12.2, -9.8, -7.4, -5, -2.6, -0.2, 2.2, 4.6, 7, 9.4, 11.8, 14.2, 16.6, 19, 21.4, 23.8, 26.2, 28.6].map((x): [number, number, number] => [x, 28, 0]),
    note: ours('Забор двора.', 'Двор, где ткачи собирались начать стачку, назван (Невский, с. 204); ограда — наша.', at('nevsky1924', 'с. 204')) },
];

/** the weavers farther down the hall, each between a pair of looms */
const HANDS7: [number, number, number, number][] = ALLEYS.flatMap((a, k) => LOOMX.flatMap((x, i): [number, number, number, number][] => {
  const near = Math.abs(x) < 6 && k >= 1; if (near || hash1(i * 7.7 + k * 3.1) < 0.3) return [];
  const up = (i + k) % 2 ? 1 : -1; return [[r2(x + 0.5 * (hash1(i + k * 5) - 0.5)), r2(a + up * 0.36), up > 0 ? 180 : 0, FL]];
}));

const loomBlocks: [number, number, number, number][] = [
  ...ALLEYS.slice(0, 3).flatMap((a): [number, number, number, number][] => [[-19.3, -AISLE, a + 0.55, a + 4.05], [AISLE, 19.3, a + 0.55, a + 4.05]]),
  [-19.3, -AISLE, HZ0, ALLEYS[0]! - 0.55], [AISLE, 19.3, HZ0, ALLEYS[0]! - 0.55], [-19.3, -AISLE, ALLEYS[3]! + 0.55, ALLEYS[3]! + 2.05], [AISLE, 19.3, ALLEYS[3]! + 0.55, ALLEYS[3]! + 2.05],
];

export const nikolskoe1885: RoomScene = {
  schemaVersion: '2.20',
  id: 'nikolskoe-1885',
  place: 'Орехово-Зуево',
  title: 'Никольская мануфактура',
  year: 1885,
  date: '1885-01-19',
  hour: 5.8,
  lat: 55.803,
  lng: 38.97,
  north: 0,
  calendar: 'julian',
  dateLine: '7 (19) января 1885 года, без десяти шесть утра',
  person: { name: 'Тимофей Саввич Морозов', life: 'хозяин Никольской мануфактуры (ум. 1889)' },
  lede: once('Утро понедельника на фабрике Тимофея Морозова. Сторож уже прошёл с колотушкой, в ткацкой горит газ. Через десять минут станки встанут: начнётся самая известная стачка века.',
    '«Самая известная» — наша оценка: о суде над ткачами писали газеты всей страны (Невский, с. 207–208). День недели посчитан по календарю.', at('nevsky1924', 'с. 204')),
  spaces: [
    { id: 'kamorka', name: 'Каморка', kind: 'interior', bounds: [KX0 + 0.3, KX1 - 0.3, KZ0 + 0.3, KZ1 - 0.3], ceiling: BH - 0.1,
      blocks: [[KX0, KX0 + 1.24, 20.45, KZ1], [KX1 - 1.24, KX1, 22.75, KZ1], [KX1 - 1.05, KX1, KZ0, KZ0 + 1.05], [KX1 - 0.85, KX1, KZ0 + 1.05, 22.75], [TABLE[0] - 0.6, TABLE[0] + 0.6, 23.55, KZ1]],
      eye: [KD + 0.55, 1.7, 21.1], aim: [KD - 0.35, 0.95, 24.4], fov: 68,
      lamps: { color: 0xffb468, level: 0.55, at: [[KD, 1.62, KZ1 - 0.35]] },
      doors: [{ to: 'kazarma', at: [KD, KZ0 + 0.35], label: 'В коридор казармы' }] },
    { id: 'kazarma', name: 'Казарма', kind: 'interior', bounds: [BX0 + 0.7, BX1 - 0.6, CZ0 + 0.25, CZ1 - 0.25], ceiling: BH - 0.1,
      blocks: [[-25.3, -24.6, 18.7, 19.3], [-7.2, -6.75, 19.9, 20.3]],
      eye: [-22.6, 1.7, 19.6], aim: [-8, 1.35, 19.5], fov: 62,
      lamps: { color: 0xffb060, level: 0.5, at: [[-21.4, 1.95, 19.05], [-16.25, 1.95, 19.05], [-10.9, 1.95, 19.95]] },
      doors: [{ to: 'kamorka', at: [KD, CZ1 - 0.45], label: 'В каморку: три семьи' }, { to: 'dvor', at: [BX1 - 0.75, LANE], label: 'На двор' }] },
    { id: 'dvor', name: 'Двор', kind: 'yard', bounds: [-29, 29, -4, 27], ceiling: 60,
      blocks: [[-3.3, 3.3, -5, -1.75], [BX0 - 0.4, BX1 + 0.2, BZ0 - 0.2, BZ1 + 0.2], [LX0 - 0.5, LX1 + 0.6, LZ0 - 0.5, LZ1 + 0.5], [11.0, 23.6, -4, -1.2]],
      eye: [-1.6, 1.7, 21.8], aim: [1.2, 4.6, -4], fov: 64,
      doors: [{ to: 'kazarma', at: [BX1 + 0.75, LANE], label: 'В казарму' }, { to: 'lavka', at: [LX0 - 1.0, LANE], label: 'В харчевую лавку' }, { to: 'tkatskaya', at: [0, -1.0], label: 'По лестнице — в ткацкую' }] },
    { id: 'lavka', name: 'Харчевая лавка', kind: 'interior', bounds: [LX0 + 0.3, LX1 - 0.7, LZ0 + 0.3, LZ1 - 0.3], ceiling: LH - 0.1,
      blocks: [[COUNTER.x - 0.4, COUNTER.x + 0.4, COUNTER.z0, COUNTER.z1], [8.6, 9.4, 15.5, 16.4], [8.6, 10.3, 22.3, 23.1], [11.7, 12.5, 15.5, 16.2], [14.3, 15.8, 15.6, 17.1], [14.3, 15.9, 22.3, 23.1]],
      eye: [9.4, 1.7, 21.2], aim: [14, 1.0, 18.8], fov: 62,
      lamps: { color: 0xffb468, level: 0.6, at: [[LX0 + 0.35, 2.0, 18.4], [LX1 - 0.9, 2.45, 19.7]] },
      doors: [{ to: 'dvor', at: [LX0 + 0.45, LANE], label: 'На двор' }] },
    { id: 'tkatskaya', name: 'Ткацкая', kind: 'interior', bounds: [-HX + 0.4, HX - 0.4, HZ0 + 0.4, HZ1 - 0.35], ceiling: FL + CEIL - 0.2, floor: FL,
      blocks: [...loomBlocks, [-0.75, 0.75, HZ0, -23.0], [MEASURE[0] - 0.55, MEASURE[0] + 0.55, MEASURE[2] - 0.35, MEASURE[2] + 0.35]],
      eye: [0.9, FL + 1.7, -7.4], aim: [-3.2, FL + 1.35, -20], fov: 66,
      lamps: { color: 0xffc98a, level: 1, at: [[0, FL + 2.4, -9.5], [-8.8, FL + 2.4, -15.2], [8.8, FL + 2.4, -15.2]] },
      doors: [{ to: 'dvor', at: [0, HZ1 - 0.6], label: 'Вниз по лестнице, на двор' }] },
  ],
  fabric: {
    parts: fabric,
    measure: once('Каморка — «шестикубовая», около 58 кубометров на 11–12 человек; коридор шириной 1,6 метра; потолок 2,85 метра.',
      'Объём каморки — сборник 1927 года (с. 7). Ширина коридора (2 аршина 4 вершка), высота (4 аршина) и окна (1½ на 1 аршин) — из обследования соседней Ставровской мануфактуры 1883 года: автор пишет, что казармы «мало чѣмъ разнятся другъ отъ друга» (сборник 1890 года, с. 62).',
      at('barricades1927', 'с. 7'), at('borisov1890', 'с. 62')),
    reconstructed: ['план двора и места зданий', 'число этажей и окна Ново-ткацкого корпуса (назван второй этаж)', 'лестничная башня', 'размеры зала и расстановка станков', 'обстановка каморки, коридора и лавки', 'вид соседних корпусов: по панораме в сборнике 1927 года, с. 65', 'цвет стен: снимки того времени чёрно-белые, цвет в прочитанных книгах не назван; красный кирпич и побелка казармы внутри и снаружи наши', 'жилые дома посёлка, их сараи, тропы и сугробы'],
  },
  items: [
    { id: 'samovar', name: 'Самовар', shape: 'samovar', space: 'kamorka', at: [KD + 0.32, 0.745, 24.4], turn: 8, lenses: ['society', 'science'],
      caption: yes('Встать за час до работы, поставить самовар и едва успеть напиться чаю. Общих котлов с кипятком в казарме нет.', at('barricades1927', 'с. 7')),
      detail: once('В казармах соседних фабрик в 1883 году самовар нашли «непремѣнно» почти в каждой семейной каморке, даже там, где не было подушек.', 'Обследование 1883 года касалось фабрик Владимирского и Ковровского уездов, не самого Никольского.', at('borisov1890', 'с. 61–63')),
      action: { verb: 'Раздуть', done: 'Самовар кипит', states: 2 } },
    { id: 'chai', name: 'Бутылка с чаем и хлеб', shape: 'nik-tea', space: 'kamorka', at: [KD - 0.38, 0.745, 24.34], turn: -15, lenses: ['society', 'history'],
      caption: yes('Чай в бутылке нельзя: на фабрике пить его запрещено. Кто пронесёт — штраф и увольнение.', at('barricades1927', 'с. 7')),
      detail: yes('«Многие же вынуждены были уходить на фабрику без чая, с куском черного хлеба». Работа с четырёх утра до восьми вечера, на обед полтора часа: 14½ часов в день.', at('barricades1927', 'с. 6–7')) },
    { id: 'tetrad', name: 'Расчётная тетрадь', shape: 'nik-wagebook', space: 'kamorka', at: [KD - 0.03, 0.745, 24.22], turn: 6, lenses: ['society', 'history'],
      caption: once('Сюда пишут заработок и вычеты. За декабрь деньги всё ещё у хозяина.', 'Тетрадь «расчетная или заработная» и удержанный декабрьский заработок названы в требованиях рабочих 10–11 января; как она выглядела, не описано.', at('nevsky1924', 'с. 205–206')),
      detail: yes('Рабочие попросят, чтобы каждый час, потерянный по вине хозяина, записывали в эту тетрадь: «не менее сорока копеек в день».', at('nevsky1924', 'с. 205')),
      action: { verb: 'Раскрыть', done: 'Раскрыта', states: 2 } },
    { id: 'kolotushka', name: 'Колотушка', shape: 'nik-clapper', space: 'kazarma', at: [-7.6, 1.18, CZ1 - 0.04], lenses: ['history', 'art'],
      caption: yes('Сторож идёт по коридору, стучит и кричит: «Денные или сменные, вставайте на работу!»', at('barricades1927', 'с. 7')),
      detail: yes('7 января колотушки сторожей раздались в пять часов утра, как всегда. Зажёгся газ, и фабрика «казалось, зажила своей обычной жизнью».', at('nevsky1924', 'с. 204')) },
    { id: 'torf', name: 'Кирпич торфа', shape: 'nik-peat', space: 'dvor', at: [11.4, 0.55, -2.7], turn: 24, lenses: ['science'],
      caption: yes('Этим топят. За 1881 год Никольская мануфактура сожгла 24 186 кубических саженей торфа: больше 230 тысяч кубометров.', at('borisov1890', 'с. 53–54')),
      detail: yes('Одна кубическая сажень машинного торфа заменяла две с лишним сажени дров. Составитель сборника посчитал: торф всей губернии сберегал 4 770 десятин леса в год.', at('borisov1890', 'с. 53')) },
    { id: 'marka', name: 'Рубль, который ходит в одной лавке', shape: 'nik-token', space: 'lavka', at: [COUNTER.x - 0.24, COUNTER.h, 19.7], turn: 90, lenses: ['society', 'history'],
      caption: yes('Харчевая марка: «Отъ Никольской конторы харчей на одинъ рубль серебромъ. 1867 года». Нигде, кроме этой лавки, её не примут.', at('barricades1927', 'с. 6–7')),
      detail: once('Марка показана по снимку в натуральную величину. Заработок выдают не деньгами, а такой бумагой, и рубль за день возвращается к хозяину.', 'Сборник печатает марку 1867 года; ходили ли марки этого выпуска ещё в 1885 году, не сказано. Мы кладём её на прилавок как вещь этой лавки.', at('barricades1927', 'с. 6–7')),
      action: { verb: 'Перевернуть', done: 'Оборот пуст', states: 2 } },
    { id: 'vesy', name: 'Весы', shape: 'nik-scales', space: 'lavka', at: [COUNTER.x + 0.02, COUNTER.h, 18.2], turn: 90, lenses: ['science', 'society'],
      caption: ours('Прилавочные весы: крупа на одной чаше, гири на другой.', 'Чем и как торговали в лавке, прочитанные книги не описывают; весы — обычная вещь лавки.'),
      detail: yes('Лавка — отдельный промысел хозяина: «весь заработок рабочего оставался в кармане хозяина и пускался в оборот».', at('barricades1927', 'с. 7')) },
    { id: 'raspiski', name: 'Книга выданных харчей', shape: 'nik-ledger', space: 'lavka', at: [COUNTER.x + 0.06, COUNTER.h, 21.1], turn: 90, lenses: ['society'],
      caption: once('В счёт заработка: муку и хлеб берут сегодня, вычтут потом.', 'Продукты «в счет выработки» — сборник 1927 года (с. 7); книга как вещь — наше допущение: рабочие просили выдавать харчи «без всякой расписки».', at('barricades1927', 'с. 6–7'), at('nevsky1924', 'с. 206')),
      action: { verb: 'Раскрыть', done: 'Раскрыта', states: 2 } },
    { id: 'gaz', name: 'Газовый рожок', shape: 'nik-gas', space: 'tkatskaya', at: [1.265, FL + 1.35, -10.6], turn: 90, lenses: ['history', 'science'],
      caption: yes('«Бабы, выходите вон, гасите газ, все кончайте работу, сегодня праздник!» — крикнули здесь в шесть часов.', at('nevsky1924', 'с. 204')),
      detail: yes('Газ на фабриках губернии делали большей частью из нефти. Электрические лампочки у этой же фирмы уже горят: с 1883 года, на отбельной фабрике в Городищах.', at('borisov1890', 'с. 54')),
      action: { verb: 'Погасить газ', done: 'Станки встали', states: 2 } },
    { id: 'chelnok', name: 'Челнок', shape: 'nik-shuttle', space: 'tkatskaya', at: [2.55, FL + 0.952, -12.16], turn: 7, lenses: ['science', 'art'],
      caption: ours('Челнок носит нить поперёк основы, туда и обратно, больше двух раз в секунду.', 'Ход около 160 ударов в минуту — обычный для простых миткалевых станков того времени; о станках Никольской мануфактуры таких данных мы не нашли.'),
      detail: ours('Нить кончилась — ткач останавливает станок и меняет початок. Один человек следит за парой станков.', 'Пара станков на ткача: Моисеенко вспоминал, что ему и его сменщику на петербургской фабрике «дали по другой паре станков» с мальчиками-подручными.', at('nevsky1924', 'с. 203')) },
    { id: 'mitkal', name: 'Кусок миткаля и аршин', shape: 'nik-calico', space: 'tkatskaya', at: [MEASURE[0], FL + 0.77, MEASURE[2]], turn: 3, lenses: ['art', 'society'],
      caption: once('Небелёная ткань, основа ситца. Сколько аршин наткано, столько и заплатят, если примут.', 'Рабочие просили принимать товар при свидетелях и не писать «излишней меры в аршинах» (Невский, с. 206); стол и аршин — наши.', at('nevsky1924', 'с. 206')),
      detail: yes('Одно из требований: чтобы заявление о плохой пряже делали при соседях по станку и записывали в товарно-приёмную книгу.', at('nevsky1924', 'с. 206')) },
    { id: 'shtrafy', name: 'Штрафная книга', shape: 'nik-ledger', space: 'tkatskaya', at: [-0.3, FL + 0.96, DESK[2] + 0.06], turn: 176, lenses: ['society', 'history'],
      caption: once('Штраф за изъян, за опоздание, за чай. Рабочие попросят немногого: не больше 5 копеек с заработанного рубля.', 'Требование «не превышали 5% заработанного рубля» — Невский, с. 205; книга на конторке мастера — наше допущение.', at('nevsky1924', 'с. 205')),
      detail: once('С 1882 года расценки каждые полгода снижали, а штрафы росли.', 'Только сборник 1927 года, без цифр.', at('barricades1927', 'с. 10', 'S')),
      action: { verb: 'Раскрыть', done: 'Раскрыта', states: 2 } },
    { id: 'porochnye', name: '«Книга порочных»', shape: 'nik-ledger', space: 'tkatskaya', at: [0.36, FL + 0.96, DESK[2] + 0.04], turn: 183, lenses: ['history', 'society'],
      caption: yes('Сюда вписывают тех, кого больше не возьмут. После стачки прядильщиков 1876 года — «за подстрекательство к бунту народному».', at('barricades1927', 'с. 9–10')),
      detail: once('Среди записанных Авдотья Васильева, Анисья Васильева, Аграфена Егорова, Афимья Федорова, Агафья Трофимова. Больше мы о них ничего не знаем.', 'Имена — из списка, напечатанного в сборнике 1927 года; где книга хранилась, не сказано: конторка мастера — наше место.', at('barricades1927', 'с. 10')) },
  ],
  quest: {
    title: 'Куда уходит рубль',
    steps: [
      { prompt: 'Найдите в лавке рубль, который не примут больше нигде.', need: { looked: 'marka' },
        reveal: yes('Боны печатали на простой бумаге и выдавали вместо денег. Купить на них можно было только в лавке хозяина.', at('barricades1927', 'с. 7')) },
      { prompt: 'Что вычли ещё? Раскройте штрафную книгу на конторке в ткацкой.', need: { item: 'shtrafy', state: 1 },
        reveal: yes('Ткачи потребуют, чтобы штраф был не больше 5% и чтобы о плохой работе предупреждали.', at('nevsky1924', 'с. 205')) },
      { prompt: 'Шесть часов. Погасите газовый рожок на колонне у прохода.', need: { item: 'gaz', state: 1 },
        reveal: yes('«С криком „ура!“ ткачи бросили работу, и толпа в несколько сот человек вышла на улицу». К одиннадцати бастовали все восемь тысяч.', at('nevsky1924', 'с. 204')) },
    ],
    finale: yes('Через полтора года, 3 (15) июня 1886-го, закон запретил платить рабочим «купонами, условными знаками, хлебом, товаром», а штрафы велел тратить только на нужды самих рабочих. Рубль на прилавке стал незаконным.',
      at('zakon1886', 'закон 3 июня 1886 г., о найме, о выдаче заработной платы'), at('nevsky1924', 'с. 208')),
  },
  eggs: [
    { id: 'chetyre-etazha', item: 'gaz', title: 'Четыре этажа — четыре партии',
      reveal: yes('Из ткацкой пошли в прядильный корпус: разделились на четыре партии, по одной на каждый этаж, и везде останавливали работу одинаково: гасили газ.', at('nevsky1924', 'с. 204')) },
    { id: 'konfeev', item: 'tetrad', title: 'Двадцать ткачей в погребке',
      reveal: yes('Два дня назад, 5 (17) января, двадцать ткачей сошлись в погребке Конфеева в селе Зуеве, вчера — в трактире на «Песках». Пётр Моисеенко просил одного: «Безобразий не делать, не грабить».', at('nevsky1924', 'с. 204')) },
    { id: 'ogni', item: 'torf', title: 'Огни за десять вёрст',
      reveal: yes('Корпуса с высокими трубами видны с железной дороги вёрст за десять, а вечером «миллионы мелькающих огней из фабрик и казарм приветливо манят вас издалека».', at('barricades1927', 'с. 7–8')) },
  ],
  horizon: {
    then: yes('Местечко Никольское на Клязьме: фабрики товарищества «Саввы Морозова сын и К°», восемь тысяч рабочих, свои газовый, котельный, кирпичный и торфяной отделы.', at('nevsky1924', 'с. 204'), at('barricades1927', 'с. 7')),
    today: {
      ...yes('Никольское — часть города Орехово-Зуево (город с июня 1917 года, около 118 тысяч жителей). Кирпичные корпуса морозовских фабрик стоят в центре.', at('bre-orekhovo', 'статья «Орехово-Зуево»', 'S')),
      asof: '2019',
    },
  },
  sametime: [
    { id: 'vangogh', date: '1885-01-23', place: 'Нюэнен, Нидерланды',
      line: yes('В те же дни Винсент Ван Гог пишет брату о ткачах: за кусок в 60 локтей, неделю работы вдвоём, выходит 4,50 гульдена, «и бунтарских речей я нигде не слышал». Его «Ночное кафе» в 1908 году купит Иван Морозов.',
        at('vangogh-479', 'письмо 479, около 23 января 1885 г., л. 1v; перевод наш'), at('yale-nightcafe', 'Provenance', 'S')) },
    { id: 'trebovaniya', date: '1885-01-23', place: 'Никольское',
      line: yes('11 (23) января губернатор вышел к толпе. Уводя Василия Волкова, солдаты услышали его вопрос: «Что же, господа, один за всех или все за одного?» Ответили: «Все, все, всех берите!»', at('nevsky1924', 'с. 206')) },
    { id: 'gorodishchi', date: '1883', place: 'Городищи, 1883 год',
      line: yes('На отбельной фабрике той же фирмы уже светят электрические лампочки накаливания: одни из первых в губернии.', at('borisov1890', 'с. 54')) },
    { id: 'sud', date: '1886', place: 'Владимир',
      line: yes('Присяжные ответили на все вопросы обвинения: «Нет, не виновны». «Московские ведомости» назвали это салютом в честь «показавшегося на Руси рабочего вопроса».', at('nevsky1924', 'с. 207')) },
  ],
  sound: [
    { id: 'looms', space: 'tkatskaya', gain: 0.75, note: ours('Гул и стук ткацкого зала; гаснет газ — и наступает тишина.', 'Звук собран из шума; записи цеха тех лет нет.', at('nevsky1924', 'с. 204')) },
    { id: 'clapper', space: 'kazarma', gain: 0.3, note: once('Колотушка сторожа по коридору.', 'Сборник 1927 года называет колотушку и крик (с. 7), Невский — пять часов утра; звук наш.', at('barricades1927', 'с. 7')) },
    { id: 'wind', space: 'dvor', gain: 0.1, note: ours('Ветер над двором.', 'О погоде этого утра источники молчат.') },
    { id: 'steps', space: '*', gain: 0.25, note: ours('Ваши шаги: доски и снег.', 'Звук наш.') },
  ],
  sources: [
    { id: 'barricades1927', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Сборник (Орехово-Зуево)',
      title: 'На баррикадах революции. Из жизни орехово-зуевских рабочих. 1865–1927. Орехово-Зуево, 1927', year: 1927, url: 'https://archive.org/details/nabarrikadahrevoljutsii61',
      note: 'Краевой сборник с архивными выписками и снимками вещей; тон обличительный: взяты вещи, выписки и слова, оценки оставлены сборнику. С. 6–7 сверены по снимкам страниц.' },
    { id: 'nevsky1924', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'В. И. Невский',
      title: 'Очерки по истории Российской коммунистической партии. Ч. 1. Л.: Прибой, 1924', year: 1924, url: 'https://archive.org/details/ocherki_po_istorii_rkp_b_1924',
      note: 'Партийный историк; опирается на рукопись воспоминаний П. А. Моисеенко и материалы суда, печатает полный текст требований. С. 204–206 и 208 сверены по снимкам страниц.' },
    { id: 'borisov1890', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Владимирская губернская земская управа',
      title: 'Фабрики, заводы и прочие промышленные заведения Владимирской губернии. Владимир, 1890', year: 1890, url: 'https://archive.org/details/fabrikizavodyiprochiepromyshlennyezaved9',
      note: 'Земское описание; о жилищах рабочих пересказывает обследование 1883 года г. Любимского. С. 54, 62 и 63 сверены по снимкам страниц, с. 50–53 и 61 — по распознанному тексту.' },
    { id: 'zakon1886', sourceType: 'archival_doc', host: 'official_site', authorOrInstitution: 'Российское военно-историческое общество',
      title: 'Закон о взаимных отношениях фабрикантов и рабочих, 3 июня 1886 г. // 100 главных документов российской истории', year: 1886, url: 'http://doc.histrf.ru/19/zakon-o-vzaimnykh-otnosheniyakh-fabrikantov-i-rabochikh/',
      note: 'Текст закона на странице прочитан; номер статьи о купонах там не указан.' },
    { id: 'bre-orekhovo', sourceType: 'encyclopedia', host: 'official_site', authorOrInstitution: 'Большая российская энциклопедия',
      title: 'Орехово-Зуево // Большая российская энциклопедия, электронная версия', year: 2019, url: 'https://old.bigenc.ru/geography/text/5709083' },
    { id: 'vangogh-479', sourceType: 'archival_doc', host: 'museum', authorOrInstitution: 'Van Gogh Museum; Huygens Institute',
      title: 'Vincent van Gogh — The Letters. Letter 479, to Theo van Gogh, Nuenen, on or about Friday, 23 January 1885', year: 1885, url: 'https://vangoghletters.org/vg/letters/let479/letter.html',
      note: 'Прочитан голландский подлинник на странице издания (рукопись b0430V1962). Перевод наш.' },
    { id: 'yale-nightcafe', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Yale University Art Gallery',
      title: 'Vincent van Gogh, Le café de nuit (The Night Café), 1888, 1961.18.34', year: 1888, url: 'https://artgallery.yale.edu/collections/objects/12507' },
  ],
  people: peopleOf7January(KD, KX0, LOOMX),
  groves: [
    { tree: 'pine', area: { bounds: [-150, 96, 150, 128], count: 90, seed: 85 }, height: 15,
      note: ours('Сосны за посёлком.', 'Книга называет среди хозяйства Морозовых лесные разработки (сборник 1927 года, с. 6); что лес стоял именно здесь, не найдено, это наше допущение.', at('barricades1927', 'с. 6')) },
    { tree: 'spruce', area: { bounds: [96, -60, 130, 96], count: 60, seed: 86 }, height: 14, note: ours('Ели за дорогой.', 'Наше допущение.') },
    { tree: 'birch', at: [[33, 40, 9], [44, 24.5, 10], [-38, 38, 9], [77, 40, 11], [-22, 58, 10]], note: ours('Голые берёзы у домов.', 'Наше допущение.') },
  ],
  clutter: [...clutter, { kind: 'stander', at: HANDS7,
    note: once('Ткачи и ткачихи у дальних станков.', 'Работали пара станков на человека; сколько людей было в этом зале утром 7 января, не сказано (Невский, с. 203–204).', at('nevsky1924', 'с. 203–204')) }],
  halt: { item: 'gaz', space: 'tkatskaya' },
  view: 'street',
  smoke: [[49, 41.5, -20], [-88, 38, -26], [-21, 10.2, 18.4], [-11, 10.2, 18.4]],
  weather: { cover: 0.3, haze: 0.12, wind: { k: 0.12 }, snow: true,
    note: ours('Ночь перед рассветом: мороз, дым фабрик, снег во дворе серый от торфяной пыли.', 'О погоде этого утра прочитанные источники молчат. До восхода солнца около трёх часов — по расчёту для даты и широты.') },
  gaps: [
    'Плана фабрики 1885 года мы не нашли: места корпуса, казармы и лавки во дворе — наши, известны только их названия и этаж.',
    'Сборник 1927 года пишет о «6-тикубовой» комнате, не поясняя меры; мы читаем кубические сажени, как в описании 1890 года.',
    'Время расходится на минуты: «в исходе шестого часа» ткачи стали собираться, «в шесть часов» раздался крик (Невский, с. 204). Сцена стоит между ними.',
    'Харчевая марка напечатана с датой 1867 года; ходила ли она ещё в 1885-м, источник не говорит.',
    'В течение дня громили квартиры начальства, пекарню и лавку, был и погибший — приказчик Иван Захаров (Невский, с. 204–205). Сцена этого не показывает: она кончается вместе со станками.',
    'Лица есть только у тех, чьи снимки сохранились; остальные люди собирательные. Детей, которые жили и работали здесь, мы пока не показываем.',
  ],
};

/* ———— the fifth day: 11 (23) January, morning. The governor comes out to the crowd; Volkov takes the notebook of demands from Shelukhin
   (Nevsky, p. 205–207). The same yard: the looms stand, the shop is boarded up, the snow is trodden by thousands; soldiers' fire, the
   Cossacks' horses. What the reader would do is asked, not told ———— */
const n = (id: string): RoomScene['items'][number] => nikolskoe1885.items.find((i) => i.id === id)!;
const strikeFabric: FabricPart[] = [
  ...fabric,
  ...([[1, 4.4, 26, 13, 0x9a9b9c], [3, 1.9, 15, 8, 0x858584], [-9, 6.5, 17, 8, 0xa0a1a2], [13, 7.5, 18, 9, 0x9c9c9b], [2, 11, 11, 13, 0x969696]] as const).map(([x, z, w, d, t], i): FabricPart => ({ kind: 'mound', at: [x, -0.004 + i * 0.002, z], size: [w, 0.024, d], material: 'snow', tint: t })),
  /* boards nailed over the shop's windows and door */
  ...[17.05, 21.95].flatMap((z) => [0, 1, 2, 3].map((i) => box(LX0 - 0.5, 0.92 + i * 0.4, z + 0.04 * (i % 2), 0.03, 0.2, 1.75, 'board', i % 2 ? 0xb8955e : 0xc4a26a))),
  box(LX0 - 0.24, 0.1, LANE, 0.06, 2.05, 1.18, 'board', 0x4a5a4a), ...[0.6, 1.15, 1.7].map((y, i) => box(LX0 - 0.44, y, LANE, 0.03, 0.19, 1.7, 'board', i % 2 ? 0xc4a26a : 0xb8955e)),
];

export const nikolskoe1885strike: RoomScene = {
  ...nikolskoe1885,
  id: 'nikolskoe-1885-01-11',
  title: 'Никольская мануфактура: один за всех',
  date: '1885-01-23',
  hour: 10,
  dateLine: '11 (23) января 1885 года, утро, пятый день стачки',
  person: { name: 'Василий Волков', life: 'ткач; говорил с губернатором от имени бастующих' },
  lede: yes('Пятый день фабрика стоит. Во дворе войска. Губернатор зовёт на работу на старых условиях, и к нему из толпы сейчас выйдет ткач с тетрадью.', at('nevsky1924', 'с. 205–206')),
  spaces: nikolskoe1885.spaces.filter((s) => s.id !== 'lavka').sort((a, b) => Number(b.id === 'dvor') - Number(a.id === 'dvor')).map((s) => {
    const { lamps, ...rest } = s;
    if (s.id === 'dvor') return { ...rest, eye: [-5.2, 1.7, 5.7], aim: [1.6, 1.55, 4.7], fov: 60, doors: s.doors.filter((d) => d.to !== 'lavka') };
    if (s.id === 'kazarma') return { ...rest, ...(lamps ? { lamps } : {}), blocks: [...(s.blocks ?? []), [-13.5, -12.7, CZ1 - 0.55, CZ1]] };
    return rest;
  }),
  fabric: { ...nikolskoe1885.fabric, parts: strikeFabric, reconstructed: [...nikolskoe1885.fabric.reconstructed, 'доски на окнах лавки', 'места солдатского костра и коновязи'] },
  items: [
    { id: 'listok', name: 'Листок рабочих', shape: 'nik-notice', space: 'dvor', at: [2.05, 1.34, -1.895], turn: 180, lenses: ['history', 'society'],
      caption: yes('«Ну, будь согласен на эту табель, а то, ежели не согласишься, то и фабрики вам не водить». Это они пишут хозяину.', at('nevsky1924', 'с. 205')),
      detail: yes('«А если ты нам не прибавишь расценок, то дай нам всем расчет и разочти нас по Пасху, а то… мы будем бунтоваться до самой Пасхи».', at('nevsky1924', 'с. 205')) },
    { id: 'obyavlenie', name: 'Сорванное объявление', shape: 'nik-torn', space: 'dvor', at: [-2.0, 1.2, -1.895], turn: 180, lenses: ['history'],
      caption: yes('Здесь губернатор велел вывесить уступки Морозова: штрафы с 1 октября вернуть, а расценки оставить. Рабочие сорвали.', at('nevsky1924', 'с. 205')),
      detail: yes('Хозяин соглашался рассчитать всех и принять назад желающих, «предоставив себе при этом право не принимать обратно на службу рабочих по своему усмотрению».', at('nevsky1924', 'с. 205')) },
    { id: 'trebovaniya', name: 'Тетрадь с требованиями', shape: 'nik-demands', space: 'dvor', at: [-0.62, 1.16, 4.51], turn: -30, lenses: ['society', 'history'],
      caption: once('Штраф не больше 5 копеек с рубля. Расчёт — предупредив за 15 дней. Старосту артели выбираем сами.', 'Требования напечатаны у Невского полностью. Тетрадь держал ткач Шелухин, у него её и взял Волков.', at('nevsky1924', 'с. 205–206')),
      detail: yes('Есть там и такое: «учредить Государственный контроль, который уравнял бы заработную плату». Рабочие просили, чтобы государство встало между ними и хозяином.', at('nevsky1924', 'с. 206')),
      action: { verb: 'Раскрыть', done: 'Раскрыта', states: 2 } },
    n('torf'),
    { ...n('gaz'), caption: yes('Рожок погашен пятый день: с него начали. Так же, гася газ, остановили четыре этажа прядильного корпуса.', at('nevsky1924', 'с. 204')), action: undefined },
    { ...n('chelnok'), caption: once('Челнок замер посреди хода. В зале, где нельзя было расслышать соседа, слышны шаги.', 'Станки остановились 7 января около шести утра (Невский, с. 204); где застыл этот челнок — наша догадка.', at('nevsky1924', 'с. 204')) },
    { ...n('shtrafy'), detail: once('Губернатор, что вышел усмирять, потом напишет министру: «Из массы рассмотренных мною расчетных книжек не встретилось ни одной, где бы не значилось вычетов».', 'Секретная записка Судиенко, по Невскому.', at('nevsky1924', 'с. 201', 'S')) },
    { ...n('tetrad'), caption: yes('На каждом счёте клеймо: «деньги получены сполна». А декабрьский заработок хозяин ещё не отдал, говорят рабочие.', at('nevsky1924', 'с. 206')) },
    { ...n('samovar'), caption: once('Лавка закрыта, а есть надо. Одно из требований — выдавать харчи, пока спор не кончится, «без всякой расписки».', 'Требование — Невский, с. 206; что лавка заколочена, — наше допущение: 7 января громили и её.', at('nevsky1924', 'с. 204–206')) },
    { id: 'doski', name: 'Доски и молоток', shape: 'nik-boards', space: 'kazarma', at: [-13.1, 0, CZ1 - 0.03], turn: 0, lenses: ['history', 'society'],
      caption: once('Арестованных запрут в казарме. Конвой возьмётся заколачивать дверь досками и не успеет.', 'О комнате с арестованными и досках — Невский, с. 206; в какой казарме это было, он не говорит.', at('nevsky1924', 'с. 206')),
      detail: yes('Толпа выломает дверь, и почти все окажутся на свободе; под стражей останутся двенадцать человек.', at('nevsky1924', 'с. 206–207')) },
  ].map((i) => { const { action, ...rest } = i as RoomScene['items'][number]; return action ? { ...rest, action } : rest; }) as RoomScene['items'],
  quest: {
    title: 'Чего они хотят',
    steps: [
      { prompt: 'Прочтите, что рабочие ответили хозяину: листок висит у входа в ткацкую.', need: { looked: 'listok' },
        reveal: once('Пишут «Савве Морозову»: так зовётся фирма, «Саввы Морозова сын и К°». Настоящий хозяин, Тимофей, ответит из Москвы отказом.', 'Обращение и отказ — Невский, с. 205–206; что имя взято с вывески, — наше объяснение.', at('nevsky1924', 'с. 204–206')) },
      { prompt: 'Посмотрите, что было вывешено рядом до него.', need: { looked: 'obyavlenie' },
        reveal: yes('Когда ткачам прочли уступки, «поднялся страшный шум и свист». Вернуть обещали только штрафы за три месяца.', at('nevsky1924', 'с. 205')) },
      { prompt: 'Раскройте тетрадь с требованиями: сейчас её возьмёт Волков.', need: { item: 'trebovaniya', state: 1 },
        reveal: yes('Волков отдал тетрадь губернатору и потребовал разобрать её тут же. Тот позвал его и Шелухина «в спокойную обстановку». Солдаты уже стояли вокруг.', at('nevsky1924', 'с. 206')) },
    ],
    finale: yes('Стачка кончилась ничем: люди вернулись к станкам. А через полтора года закон 3 июня 1886-го почти слово в слово повторил эту тетрадь.', at('nevsky1924', 'с. 207–208')),
  },
  choice: {
    step: 3,
    prompt: yes('Волков, уже в кольце солдат, кричит толпе: «Что же, господа, один за всех или все за одного?» Вы в этой толпе. Что вы сделаете?', at('nevsky1924', 'с. 206')),
    options: [
      { id: 'vyiti', label: 'Выйти к нему',
        reveal: yes('Вместе с Волковым и Шелухиным взяли пятьдесят одного человека. Волкова в тот же день отправили во Владимирскую тюрьму.', at('nevsky1924', 'с. 206–207')) },
      { id: 'kriknut', label: 'Крикнуть вместе со всеми',
        reveal: yes('«Все, все, всех берите!» — ответила толпа. Потом она выломала дверь казармы, где держали товарищей. Несколько сот человек увезли в Москву и Владимир и выслали на родину.', at('nevsky1924', 'с. 206–207')) },
      { id: 'uyti', label: 'Промолчать и уйти к своим',
        reveal: once('Так поступали тоже. Через несколько дней рабочие, «измученные непосильной борьбой, начали становиться на работу», и стачка угасла.', 'Об усталости и возвращении — Невский, с. 207; чем каждый объяснял себе это, источники не говорят.', at('nevsky1924', 'с. 207')) },
    ],
    after: yes('На первом суде семнадцать человек получили от десяти дней до трёх месяцев ареста. На втором, где грозила каторга, присяжные на все сто один вопрос ответили: «Нет, не виновны».', at('nevsky1924', 'с. 207')),
  },
  eggs: [
    { id: 'pravila', item: 'trebovaniya', title: '«Где правила?»',
      reveal: yes('Выйдя к губернатору, Волков сказал: «Как здесь говорить, здесь все капиталисты, позовите моих людей; где правила?»', at('nevsky1924', 'с. 206')) },
    { id: 'katkov', item: 'obyavlenie', title: 'Сто один выстрел',
      reveal: yes('«Московские ведомости» Каткова были в ярости от приговора: «101 салютационный выстрел в честь показавшегося на Руси рабочего вопроса».', at('nevsky1924', 'с. 207')) },
    { id: 'vaska', item: 'doski', title: '«Васька — наш человек»',
      reveal: yes('На выручку подошла новая толпа и требовала отдать «Ваську — нашего человека». На неё двинулись казаки и солдаты.', at('nevsky1924', 'с. 207')) },
  ],
  sametime: [
    ...nikolskoe1885.sametime.filter((s) => s.id === 'vangogh'),
    { id: 'sud', date: '1886-06-09', place: 'Владимир', line: yes('Весной 1886 года присяжные оправдают ткачей. Среди присяжных, замечает историк, не было ни одного фабриканта и ни одного помещика.', at('nevsky1924', 'с. 207')) },
    { id: 'zakon', date: '1886-06-15', place: 'Петербург', line: yes('3 (15) июня 1886 года выходит закон: платить деньгами, штрафы тратить только на нужды рабочих, о расчёте предупреждать.', at('zakon1886', 'закон 3 июня 1886 г.'), at('nevsky1924', 'с. 208')) },
    { id: 'savva', date: '1902', place: 'Москва', line: yes('Сын хозяина, Савва Тимофеевич, через семнадцать лет перестроит на свои деньги сцену для Художественного театра.', at('stanislavsky1924', 'p. 386–387')) },
  ],
  sound: [
    { id: 'wind', space: 'dvor', gain: 0.3, note: ours('Ветер во дворе; станки молчат.', 'Звук наш.') },
    { id: 'fire', space: 'dvor', gain: 0.2, note: ours('Солдатский костёр.', 'Звук и костёр наши.') },
    { id: 'steps', space: '*', gain: 0.25, note: ours('Ваши шаги по снегу и половицам.', 'Звук наш.') },
  ],
  sources: [...nikolskoe1885.sources, { id: 'stanislavsky1924', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Constantin Stanislavsky', title: 'My Life in Art. Boston: Little, Brown, and Company, 1924', year: 1924, url: 'https://archive.org/details/mylifeinart00stanrich' }],
  people: peopleOf11January(KD, KX0),
  clutter: [
    { kind: 'stander', at: CROWD11,
      note: once('Толпа рабочих заняла весь двор.', 'Накануне к губернатору пришли «около тысячи человек», 11-го толпа ответила Волкову: «Все, все, всех берите!» (Невский, с. 205–206). Число и места людей в сцене наши.', at('nevsky1924', 'с. 205–206')) },
    ...clutter.filter((k) => k.kind !== 'sack').map((k) => (k.kind === 'wall-lamp' ? { ...k, at: k.at.filter((a) => a[0] < 0) } : k.kind === 'barrel' ? { ...k, at: k.at.filter((a) => a[0] < 0) } : k)),
    { kind: 'horse', at: [[20.5, 24.6, 180], [22.3, 24.7, 172], [24.1, 24.5, 186], [26.0, 24.6, 178]], note: once('Казачьи лошади у забора.', 'Первый Донской казачий полк пришёл с губернатором (Невский, с. 205); где стояли лошади, не сказано.', at('nevsky1924', 'с. 205')) },
    { kind: 'campfire', at: [[21.0, 12.5, 0]], note: once('Костёр солдат.', 'Два батальона Великолуцкого полка названы (Невский, с. 205); костёр во дворе — наш.', at('nevsky1924', 'с. 205')) },
  ],
  halt: { space: 'tkatskaya' },
  smoke: [[-21, 10.2, 18.4], [-11, 10.2, 18.4]],
  weather: { cover: 0.6, haze: 0.1, wind: { k: 0.2 }, snow: true, note: ours('Серое морозное утро; фабричные трубы не дымят.', 'О погоде этого утра источники молчат; трубы молчат, потому что фабрика стоит.') },
  gaps: [
    ...nikolskoe1885.gaps.slice(0, 2),
    'Где именно губернатор говорил с толпой, источник не указывает: мы оставили тот же двор.',
    'Сколько человек арестовали, источники считают по-разному: «несколько сот» у Невского, 612 в сборнике 1927 года.',
    'Избиение толпы у казармы в сцене не показано: о нём сказано словами.',
    'Портретов губернатора Судиенко и Шелухина мы не нашли: их лица наши.',
  ],
};
