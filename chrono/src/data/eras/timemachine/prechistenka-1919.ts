/* Москва, Пречистенка, 21: дом Ивана Абрамовича Морозова, два дня одного года.

   Первый (prechistenka-1919): воскресное утро зимы 1918/19 года. Картины уже не его, декрет вышел осенью; музея ещё нет, штата нет, и дом
   показывает сам бывший хозяин, с роднёй и последней прислугой. Внизу общежитие Московского военного округа.
   Второй (prechistenka-1919-06): июнь 1919 года. Хозяин уехал за границу; хранитель Борис Терновец встречает Кандинского, Фалька, Кузнецова
   и Альтмана: им нужны картины для нового музея.

   План: набросок Терновца «План развески верхнего этажа», 1923 год (Терновец, 1977, с. 124): улица, анфилада, зал Дени за ней, лестница с
   четырьмя колоннами. Метры сняты с него в предположении, что шаг окон фасада около трёх метров; фасад — по фотографии конца 1920-х
   (там же, с. 110). Зал Дени — по фотографии 1920-х годов (с. 113): двери в торцах, два яруса колонн, свод, шкафы с балясинами, бронзы на
   высоких тумбах; там же видно, что «Амур» и «Остров» висят друг против друга у одного торца. Развеска зимы 1918/19 известна только по порядку залов; места картин наши.

   На стенах висят лишь те картины этого дома, для которых есть открытый снимок самой картины: две цветные фотографии музеев, куда их
   продали, и шесть чёрно-белых таблиц из изданий 1908—1920 годов. Остальных мы не рисуем: они названы в `gaps`.
   Источники прочитаны 24 декабря 2026 года. Люди — prechistenka/people.ts. */

import type { FabricPart, RoomItem, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';
import { peopleOfJune, peopleOfWinter } from './prechistenka/people';
import cafe from './prechistenka/cafe.webp?url';
import cezanne from './prechistenka/cezanne.webp?url';
import denisAmour from './prechistenka/denis-amour.webp?url';
import denisEpreuves from './prechistenka/denis-epreuves.webp?url';
import denisIle from './prechistenka/denis-ile.webp?url';
import fumeur from './prechistenka/fumeur.webp?url';
import prison from './prechistenka/prison.webp?url';
import samary from './prechistenka/samary.webp?url';
import victoire from './prechistenka/victoire.webp?url';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the house: x east along the street, z south towards it; the street front stands at z = 0…0.6 ———— */
const F1 = 0.6, F2 = 5.0, H1 = 3.9, H2 = 4.5, HD = 9.3, FW = 0.6, X0 = -19.2, X1 = 18.9, ZB = -19.2;
/** the walls between the rooms, their axes (Ternovets's plan) */
const W1 = -8.4, W2 = -3.55, W3 = 5.5, W4 = 9.5, W5 = 14.3, ZW = -5.35, DX0 = -5.35, DX1 = 6.95, DZ = -12.05;
const UP = [-17.65, -15.45, -12.2, -9.5, -6.0, -2.3, 0.95, 4.2, 7.5, 10.75, 13.2, 16.6];   // the windows of the upper storey
const PORCH = -10.85;                                                                        // the axis of the street door

const WALL = 0xc9c5b6, CEIL = 0xe6e2d6, OCHRE = 0xc8b48c, TRIM = 0xded3b8, OAK = 0x5c4128, IRON = 0x34363a;
const r2 = (v: number) => Math.round(v * 100) / 100;
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
/* to the millimetre: a leaf of 4 mm rounded to centimetres has no thickness, and flickers against the wall it lies on */
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [r3(x), r3(y), r3(z)], size: [r3(w), r3(h), r3(d)], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
type Hole = readonly [a: number, b: number, sill: number, head: number];
/** a wall along x (or along z with `z`), from y0 to y1, with openings */
function wall(a0: number, a1: number, c: number, t: number, y0: number, y1: number, holes: Hole[], material: FabricPart['material'], tint: number, alongZ = false): FabricPart[] {
  const out: FabricPart[] = [];
  const put = (a: number, b: number, lo: number, hi: number) => { if (b - a > 0.01 && hi - lo > 0.01) out.push(alongZ ? box(c, lo, (a + b) / 2, t, hi - lo, b - a, material, tint) : box((a + b) / 2, lo, c, b - a, hi - lo, t, material, tint)); };
  let from = a0;
  for (const [a, b, sill, head] of [...holes].sort((p, q) => p[0] - q[0])) { put(from, a, y0, y1); put(a, b, y0, sill); put(a, b, head, y1); from = b; }
  put(from, a1, y0, y1);
  return out;
}

const upHoles = (x0: number, x1: number, pad = 0): Hole[] => UP.filter((x) => x > x0 && x < x1).map((x) => [x - 0.62 - pad, x + 0.62 + pad, F2 + 0.75, F2 + 3.15]);
const LOW = UP.filter((x) => Math.abs(x - PORCH) > 1.4);
const lowHoles = (x0: number, x1: number): Hole[] => LOW.filter((x) => x > x0 && x < x1).map((x) => [x - 0.6, x + 0.6, F1 + 0.95, F1 + 2.75]);

function front(winter: boolean): FabricPart[] {
  const out: FabricPart[] = [];
  const doorHole: Hole = [PORCH - 0.95, PORCH + 0.95, 0, 3.0];
  out.push(...wall(X0, X1, FW / 2, FW, 0, F2 - 0.45, [...lowHoles(X0, X1), doorHole], 'plaster', OCHRE), ...wall(X0, X1, FW / 2, FW, F2 - 0.45, F2 + H2 + 1.2, upHoles(X0, X1), 'plaster', OCHRE));
  /* panes and their bars; the arched pair at the west end, as on the photograph */
  const pane = (x: number, y: number, w: number, h: number) => { out.push(box(x, y, 0.32, w, h, 0.03, 'glass', undefined, 0.02), box(x, y, 0.36, 0.06, h, 0.05, 'plaster', 0xe2dccb), box(x, y + h * 0.66, 0.36, w, 0.06, 0.05, 'plaster', 0xe2dccb)); for (const s of [-1, 1]) out.push(box(x + s * (w / 2 - 0.03), y, 0.36, 0.06, h, 0.05, 'plaster', 0xe2dccb)); };
  for (const x of UP) {
    pane(x, F2 + 0.75, 1.24, 2.4);
    for (const s of [-1, 1]) out.push(box(x + s * 0.74, F2 + 0.7, FW + 0.05, 0.2, 2.55, 0.1, 'plaster', TRIM));
    out.push(box(x, F2 + 0.52, FW + 0.09, 1.9, 0.18, 0.2, 'plaster', TRIM), box(x, F2 + 0.3, FW + 0.04, 0.24, 0.24, 0.1, 'plaster', TRIM), box(x, F2 + 3.25, FW + 0.05, 1.7, 0.22, 0.12, 'plaster', TRIM), box(x, F2 + 3.62, FW + 0.12, 1.95, 0.12, 0.26, 'plaster', TRIM));
    out.push({ kind: 'dome', at: [x, F2 + 3.72, FW + 0.04], size: [1.1, 0.42, 0.18], material: 'plaster', tint: TRIM });
  }
  for (const x of LOW) {
    pane(x, F1 + 0.95, 1.2, 1.8);
    for (let i = -3; i <= 3; i++) out.push(box(x + i * 0.23, F1 + 2.8, FW + 0.04, 0.2, 0.62 - Math.abs(i) * 0.05, 0.08 + (i ? 0 : 0.04), 'plaster', TRIM));
  }
  /* the ground storey's rustication: courses of plaster between the windows; the plinth of white stone */
  for (let j = 0; j < 8; j++) { let from = X0; for (const [a, b] of [...lowHoles(X0, X1), doorHole].sort((p, q) => p[0] - q[0])) { if (a - 0.12 - from > 0.05) out.push(box((from + a - 0.12) / 2, 0.75 + j * 0.45, FW + 0.02, a - 0.12 - from, 0.4, 0.05, 'plaster', 0xbfaa82)); from = b + 0.12; } out.push(box((from + X1) / 2, 0.75 + j * 0.45, FW + 0.02, X1 - from, 0.4, 0.05, 'plaster', 0xbfaa82)); }
  for (const [a, b] of [[X0, PORCH - 0.95], [PORCH + 0.95, X1]] as const) out.push(box((a + b) / 2, 0, FW + 0.06, b - a, 0.6, 0.12, 'limestone', 0xc8c2b2));
  /* the string course, the cornice on its brackets, the balustrade with the cartouche over it */
  out.push(box((X0 + X1) / 2, F2 - 0.45, FW + 0.12, X1 - X0, 0.18, 0.26, 'plaster', TRIM), box((X0 + X1) / 2, F2 - 0.25, FW + 0.06, X1 - X0, 0.12, 0.14, 'plaster', TRIM));
  const top = F2 + H2 + 0.55;
  out.push(box((X0 + X1) / 2, top, FW + 0.1, X1 - X0, 0.16, 0.22, 'plaster', TRIM), box((X0 + X1) / 2, top + 0.42, FW + 0.32, X1 - X0 + 0.5, 0.24, 0.72, 'plaster', TRIM));
  for (let x = X0 + 0.3; x < X1; x += 0.72) out.push(box(x, top + 0.16, FW + 0.3, 0.22, 0.26, 0.5, 'plaster', TRIM));
  out.push(box((X0 + X1) / 2, top + 0.66, FW - 0.1, X1 - X0, 0.2, 0.42, 'plaster', TRIM), box((X0 + X1) / 2, top + 1.5, FW - 0.1, X1 - X0, 0.14, 0.42, 'plaster', TRIM));
  for (let x = X0 + 0.3; x < X1; x += 0.36) if (Math.abs(x - 5.8) > 1.5) out.push({ kind: 'cylinder', at: [r2(x), r2(top + 0.86), FW - 0.1], size: [0.17, 0.64, 0.17], material: 'plaster', tint: TRIM });
  for (const x of [X0 + 0.3, -13.6, -4.2, X1 - 0.3]) { out.push(box(x, top + 0.66, FW - 0.1, 0.6, 1.1, 0.5, 'plaster', TRIM), { kind: 'dome', at: [x, top + 1.9, FW - 0.1], size: [0.5, 0.42, 0.5], material: 'plaster', tint: TRIM }, { kind: 'cylinder', at: [x, top + 1.74, FW - 0.1], size: [0.26, 0.18, 0.26], material: 'plaster', tint: TRIM }); }
  out.push(box(5.8, top + 0.86, FW - 0.08, 2.6, 1.0, 0.4, 'plaster', TRIM), { kind: 'dome', at: [5.8, top + 1.84, FW - 0.08], size: [2.5, 0.8, 0.4], material: 'plaster', tint: TRIM });
  for (const x of [X0 + 0.45, -13.75]) out.push(box(x, F2 - 0.1, FW + 0.08, 0.8, H2 + 0.6, 0.16, 'plaster', 0xcfbd96));
  /* the porch: three steps under an iron canopy on brackets, the street door, one leaf open */
  out.push({ kind: 'stair', at: [PORCH, 0, FW + 0.55], size: [2.6, 0.6, 1.1], count: 3, material: 'limestone', tint: 0xb8b2a2, turn: 180 }, box(PORCH, 0.45, 0.2, 1.9, 0.15, 0.9, 'limestone', 0xb8b2a2));
  out.push(box(PORCH, 3.25, FW + 0.85, 3.1, 0.12, 1.7, 'iron', 0x2c3034), box(PORCH, 3.37, FW + 1.66, 3.1, 0.24, 0.05, 'iron', 0x2c3034), box(PORCH + 0.48, 0.6, 0.2, 0.92, 2.4, 0.07, 'oak', OAK), box(PORCH - 0.93, 0.6, -0.26, 0.07, 2.4, 0.92, 'oak', OAK));
  for (const s of [-1, 1]) out.push(box(PORCH + s * 1.35, 2.5, FW + 0.6, 0.06, 0.8, 0.06, 'iron', IRON, undefined), box(PORCH + s * 1.35, 3.12, FW + 0.8, 0.05, 0.05, 1.5, 'iron', IRON));
  if (winter) { out.push(box((X0 + X1) / 2, top + 0.655, FW + 0.42, X1 - X0 + 0.5, 0.07, 0.5, 'snow', 0xdfe3e8), box((X0 + X1) / 2, top + 1.64, FW - 0.1, X1 - X0, 0.07, 0.42, 'snow', 0xdfe3e8), box(PORCH, 3.37, FW + 0.8, 3.0, 0.1, 1.55, 'snow', 0xdfe3e8)); for (const x of UP) out.push(box(x, F2 + 0.7, FW + 0.1, 1.86, 0.05, 0.17, 'snow', 0xdfe3e8)); }
  return out;
}

const DD: Hole = [0.3, 2.0, F2, F2 + 2.75];                 // the door from the enfilade to Denis's hall
const EN: Hole = [-1.9, -0.75, F2, F2 + 2.65];               // the doors of the enfilade stand in one line along the windows
const DH: Hole = [-9.48, -7.94, F2, F2 + 2.8];                // the hall's end doors, in the middle of the short walls
function upper(): FabricPart[] {
  const out: FabricPart[] = [];
  /* floors and ceilings: the enfilade's parquet, coved white ceilings without the stucco taken down in 1905 */
  out.push(box((W1 + X1) / 2, F2 - 0.12, (ZW + 0.05) / 2, X1 - W1, 0.12, -ZW + 0.05, 'parquet', 0x8a6844), box((DX0 + DX1) / 2, F2 - 0.12, (ZW + DZ) / 2, DX1 - DX0, 0.12, ZW - DZ, 'parquet', 0x8e6c48));
  out.push(box((W1 + X1) / 2, F2 + H2, ZW / 2, X1 - W1, 0.3, -ZW + 0.4, 'plaster', CEIL));
  for (const [x0, x1] of [[W1, W2], [W2, W3], [W3, W4], [W4, W5]] as const) { const c = (x0 + x1) / 2, w = x1 - x0 - 0.3; for (const z of [-0.09, ZW + 0.24]) out.push(box(c, F2 + H2 - 0.16, z, w, 0.16, 0.18, 'plaster', CEIL)); for (const x of [x0 + 0.24, x1 - 0.24]) out.push(box(x, F2 + H2 - 0.16, ZW / 2, 0.18, 0.16, -ZW - 0.5, 'plaster', CEIL)); }
  /* the lining of the street wall, the back wall, the walls between the rooms */
  out.push(...wall(W1, X1, -0.02, 0.04, F2, F2 + H2, upHoles(W1, X1, 0.02), 'cloth', WALL), ...wall(W1, X1, ZW, 0.3, F2, F2 + HD, [DD], 'cloth', WALL));
  for (const x of [W1, W2, W3, W4]) out.push(...wall(ZW + 0.15, 0, x, 0.3, F2, F2 + H2, [EN], 'cloth', WALL, true));
  out.push(...wall(ZW + 0.15, 0, W5, 0.3, F2, F2 + H2, [], 'cloth', WALL, true));
  /* door cases and skirtings, the rail for the pictures' cords */
  const caseZ = (x: number, [a, b, , head]: Hole) => { for (const z of [a - 0.07, b + 0.07]) out.push(box(x, F2, z, 0.38, head - F2 + 0.12, 0.14, 'oak', OAK)); out.push(box(x, head, (a + b) / 2, 0.4, 0.16, b - a + 0.32, 'oak', OAK)); };
  for (const x of [W1, W2, W3, W4]) caseZ(x, EN);
  for (const x of [DD[0] - 0.07, DD[1] + 0.07]) out.push(box(x, F2, ZW, 0.14, DD[3] - F2 + 0.12, 0.38, 'oak', OAK));
  out.push(box((DD[0] + DD[1]) / 2, DD[3], ZW, DD[1] - DD[0] + 0.32, 0.16, 0.4, 'oak', OAK));
  for (const [x0, x1] of [[W1, W2], [W2, DD[0] - 0.15], [DD[1] + 0.15, W3], [W3, W4], [W4, W5]] as const) { const a = x0 === DD[1] + 0.15 ? x0 : x0 + 0.15, b = x1 === DD[0] - 0.15 ? x1 : x1 - 0.15; out.push(box((a + b) / 2, F2, ZW + 0.17, b - a, 0.2, 0.04, 'oak', OAK), box((a + b) / 2, F2 + 3.55, ZW + 0.17, b - a, 0.05, 0.04, 'copper', 0x9a7c3e)); }
  /* a radiator under every window */
  for (const x of UP.filter((v) => v > W1 && v < W5)) for (let i = 0; i < 9; i++) out.push(box(x - 0.44 + i * 0.11, F2 + 0.08, -0.16, 0.08, 0.6, 0.16, 'iron', 0xb9b4a6));
  return out;
}

/* The concert hall with Maurice Denis's panels, after a photograph of the 1920s (Ternovets, 1977, p. 113), looking at one end of the hall:
   a door in the middle of the short wall between two orders of columns, a picture over it, a heavy entablature all round, plaster women
   on the columns under a vault with lunettes, low cabinets with balusters along the long walls, glazed vases of Denis's on them, Maillol's
   bronzes on tall white blocks, a chequered parquet, white chairs. Metres by the door leaf (2.85) and the hall's width on the plan. */
const PW = 2.73, PH = 3.96, PAN = [-3.2, 0.8, 4.8], PY = 1.68;                   // the panels: their width, height, axes, foot
const HK = 5.78, HV = 6.85;                                                       // the entablature's foot and top
const LAMP_V = [-2.95, 0.8, 4.55];                                                // the lunette windows over the street side's cornice
const cabinets = (): [x0: number, x1: number, z: number, s: number][] => [[DX0 + 1.25, DX1 - 1.25, DZ, 1], [DX0 + 1.25, DD[0] - 0.4, ZW - 0.19, -1], [DD[1] + 0.4, DX1 - 1.25, ZW - 0.19, -1]];
function hall(): FabricPart[] {
  const out: FabricPart[] = [];
  const zs = ZW - 0.19, cz = (zs + DZ) / 2, cx = (DX0 + DX1) / 2, W = DX1 - DX0, D = zs - DZ, G = 0xd9d4c6, LT = 0xe9e5da, y1 = F2 + HD;
  out.push(...wall(DX0 - 0.3, DX1 + 0.3, DZ - 0.15, 0.3, F2, y1, [], 'plaster', G), ...wall(DZ, ZW - 0.15, DX0 - 0.15, 0.3, F2, y1, [DH], 'plaster', G, true), ...wall(DZ, ZW - 0.15, DX1 + 0.15, 0.3, F2, y1, [], 'plaster', G, true));
  out.push(...wall(DX0, DX1, ZW - 0.17, 0.04, F2, y1, [DD], 'plaster', G));
  /* the parquet in lozenges, light on dark */
  const q = 0.62;
  for (let i = 0; (i + 0.5) * q < W - 0.1; i++) for (let j = 0; (j + 0.5) * q < D - 0.1; j++) out.push(box(DX0 + (i + 0.5) * q, F2, DZ + (j + 0.5) * q, q * 0.7, 0.004, q * 0.7, 'parquet', 0xb48a58, undefined, 45));
  /* the entablature: architrave, frieze, cornice in three steps, round the four walls */
  const round = (y: number, h: number, d: number, tint: number) => { for (const [z, k] of [[DZ, 1], [zs, -1]] as const) out.push(box(cx, F2 + y, z + (k * d) / 2, W, h, d, 'plaster', tint)); for (const [x, k] of [[DX0, 1], [DX1, -1]] as const) out.push(box(x + (k * d) / 2, F2 + y, cz, d, h, D - 2 * d, 'plaster', tint)); };
  round(HK, 0.26, 0.1, LT); round(HK + 0.26, 0.4, 0.05, G); round(HK + 0.66, 0.1, 0.16, LT); round(HK + 0.76, 0.12, 0.28, LT); round(HK + 0.88, 0.19, 0.42, LT);
  /* over it the vault: a flat crown with ribs, a cove on each long side in four planks */
  const zc = 1.75, yc = HD - 0.02, foot = 8.05, half = D / 2;
  out.push(box(cx, F2 + yc, cz, W, 0.2, 2 * zc + 0.1, 'plaster', CEIL));
  for (const k of [-1, 1]) for (let i = 0; i < 4; i++) {
    const a = (i / 4) * (Math.PI / 2), b = ((i + 1) / 4) * (Math.PI / 2), z = (t: number) => zc + (half - zc) * Math.cos(t), y = (t: number) => foot + (yc - foot) * Math.sin(t);
    const dz = z(a) - z(b), dy = y(b) - y(a), len = Math.hypot(dz, dy);
    out.push({ kind: 'box', at: [r2(cx), r2(F2 + (y(a) + y(b)) / 2), r2(cz + (k * (z(a) + z(b))) / 2)], size: [r2(len + 0.04), 0.06, r2(W)], material: 'plaster', tint: CEIL, turn: 90, roll: r2(((k > 0 ? 1 : -1) * Math.atan2(dy, dz) * 180) / Math.PI) });
  }
  for (const x of [DX0 + 2.0, -1.1, 2.7, DX1 - 2.0]) out.push(box(x, F2 + yc - 0.07, cz, 0.34, 0.08, 2 * zc, 'plaster', LT));
  /* lunettes: on the street side three windows over the enfilade's roof, blind ones opposite and at the ends */
  const arch = (x: number, y: number, z: number, r: number, along: boolean, lit: boolean) => {
    const s = along ? (z > cz ? -1 : 1) : x > cx ? -1 : 1;
    const half = (w: number, t: number, material: FabricPart['material'], tint?: number, glow?: number): FabricPart => ({ kind: 'dome', at: [r2(x), r2(F2 + y), r2(z)], size: along ? [w, w / 2, t] : [t, w / 2, w], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}) });
    out.push(half(2 * r + 0.4, 0.3, 'plaster', LT), half(2 * r + 0.12, 0.38, 'plaster', G), lit ? half(2 * r, 0.44, 'glass', undefined, 0.35) : half(2 * r, 0.44, 'plaster', CEIL));
    if (lit) for (const i of [-1, 0, 1]) out.push(box(x + i * r * 0.5, F2 + y, z + s * 0.2, 0.05, r * (i ? 0.84 : 0.98), 0.05, 'plaster', 0xe2dccb));
  };
  for (const x of LAMP_V) { arch(x, HV + 0.12, zs, 1.0, true, true); arch(x, HV + 0.12, DZ, 1.0, true, false); }
  for (const x of [DX0, DX1]) arch(x, HV + 0.38, cz, 1.28, false, false);
  /* the ends of the hall: the door, two orders of columns, a picture over the door in the tone of the panels (its drawing is not shown) */
  for (const [x, k] of [[DX0, 1], [DX1, -1]] as const) {
    const zd = (DH[0] + DH[1]) / 2;
    for (const s of [-1, 1]) {
      const z = zd + s * 1.84;
      out.push(box(x + k * 0.16, F2, z, 0.32, 0.5, 0.56, 'plaster', G), box(x + k * 0.12, F2 + 0.5, z, 0.24, 2.85, 0.44, 'plaster', LT), box(x + k * 0.2, F2 + 3.35, z, 0.42, 0.24, 0.66, 'plaster', LT));
      out.push({ kind: 'column', at: [r2(x + k * 0.24), F2 + 3.59, r2(z)], size: [0.34, HK - 3.59, 0.34], material: 'plaster', tint: LT, order: 'corinthian' });
      out.push(box(x + k * 0.26, F2 + HK, z, 0.52, HV - HK + 0.1, 0.62, 'plaster', LT), box(x + k * 0.33, F2 + HV - 0.04, z, 0.68, 0.16, 0.86, 'plaster', LT), box(x + k * 0.26, F2 + HV + 0.12, z, 0.5, 0.42, 0.5, 'plaster', LT));
      for (const e of [1.22, 2.62]) out.push(box(x + k * 0.02, F2 + 1.05, zd + s * e, 0.04, 4.4, 0.05, 'plaster', LT));
    }
    out.push(box(x + k * 0.12, F2 + 3.35, zd, 0.24, 0.14, 3.1, 'plaster', LT), box(x + k * 0.07, F2 + 3.1, zd, 0.14, 0.25, 3.1, 'plaster', G));
    out.push(box(x + k * 0.05, F2 + 3.62, zd, 0.1, 2.0, 2.86, 'plaster', LT), box(x + k * 0.06, F2 + 3.73, zd, 0.11, 1.78, 2.62, 'timber', 0x4a4038), box(x + k * 0.065, F2 + 3.78, zd, 0.115, 1.68, 2.52, 'cloth', 0x979095));
    /* white leaves, shut; the case */
    for (const s of [-1, 1]) { out.push(box(x + k * 0.05, F2, zd + s * 0.86, 0.2, 2.9, 0.18, 'plaster', 0xe6e1d3), box(x + k * 0.03, F2, zd + s * 0.385, 0.08, 2.8, 0.74, 'plaster', 0xe2ddcf)); for (const [y, h] of [[0.18, 0.7], [1.0, 1.05], [2.15, 0.5]] as const) out.push(box(x + k * 0.075, F2 + y, zd + s * 0.385, 0.012, h, 0.5, 'plaster', 0xd6d0c0)); }
    out.push(box(x + k * 0.06, F2 + 2.82, zd, 0.24, 0.16, 1.96, 'plaster', 0xe6e1d3), box(x + k * 0.1, F2 + 1.05, zd + 0.07, 0.05, 0.04, 0.1, 'iron', 0xb08a42));
    /* six chairs by the door, white, with dark seats */
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const z = zd + s * (1.3 + i * 0.56), X = (d: number) => x + k * (0.5 + d);
      if (i === 1) continue;                                                     // the column's foot stands here
      out.push(box(X(0.1), F2 + 0.42, z, 0.42, 0.05, 0.44, 'cloth', 0x3a3a34), box(X(0.1), F2 + 0.37, z, 0.42, 0.05, 0.44, 'plaster', 0xe4dfd0), box(X(-0.1), F2 + 0.86, z, 0.035, 0.08, 0.42, 'plaster', 0xe4dfd0));
      for (const c of [-0.19, 0.19]) out.push(box(X(-0.1), F2, z + c, 0.035, 0.94, 0.035, 'plaster', 0xe4dfd0), box(X(0.29), F2, z + c, 0.035, 0.42, 0.035, 'plaster', 0xe4dfd0));
      for (const c of [-0.07, 0.07]) out.push(box(X(-0.1), F2 + 0.47, z + c, 0.02, 0.4, 0.05, 'plaster', 0xe4dfd0));
    }
  }
  /* the door to the enfilade: a white case on the hall's side */
  for (const [a, w] of [[DD[0] - 0.12, 0.24], [DD[1] + 0.12, 0.24]] as const) out.push(box(a, F2, ZW - 0.23, w, 3.0, 0.1, 'plaster', 0xe6e1d3));
  out.push(box((DD[0] + DD[1]) / 2, F2 + 2.74, ZW - 0.23, DD[1] - DD[0] + 0.48, 0.28, 0.1, 'plaster', 0xe6e1d3), box((DD[0] + DD[1]) / 2, F2 + 3.02, ZW - 0.26, DD[1] - DD[0] + 0.7, 0.08, 0.18, 'plaster', 0xe6e1d3));
  /* the low cabinets along the long walls: white frames, dark insets with balusters, a dark shelf */
  for (const [x0, x1, z, s] of cabinets()) {
    const w = x1 - x0, n = Math.max(1, Math.round(w / 1.55)), step = w / n, face = z + s * 0.5;
    out.push(box((x0 + x1) / 2, F2, z + s * 0.24, w, 0.98, 0.46, 'timber', 0x3a3630), box((x0 + x1) / 2, F2 + 0.98, z + s * 0.27, w + 0.08, 0.06, 0.6, 'marble', 0x4e4a46), box((x0 + x1) / 2, F2, face, w, 0.12, 0.06, 'plaster', 0xe2ddcf), box((x0 + x1) / 2, F2 + 0.86, face, w, 0.12, 0.06, 'plaster', 0xe2ddcf));
    for (let i = 0; i <= n; i++) out.push(box(x0 + i * step, F2, face, 0.16, 0.98, 0.09, 'plaster', 0xe2ddcf));
    for (let i = 0; i < n; i++) for (let j = 1; j < 6; j++) out.push({ kind: 'cylinder', at: [r2(x0 + (i + j / 6) * step), F2 + 0.12, r2(face)], size: [j % 2 ? 0.05 : 0.1, 0.74, j % 2 ? 0.05 : 0.1], material: 'plaster', tint: 0xe2ddcf });
  }
  /* the frames of the five panels; the two with no open photograph: a field in the tone the critics name, no figures drawn */
  const field = (x: number, z: number, s: number, tint: number) => out.push(box(x, F2 + PY, z + s * 0.03, PW, PH, 0.05, 'cloth', tint));
  const frame = (x: number, z: number, s: number) => { for (const k of [-1, 1]) out.push(box(x + k * (PW / 2 + 0.11), F2 + PY - 0.14, z + s * 0.05, 0.2, PH + 0.26, 0.1, 'plaster', LT)); out.push(box(x, F2 + PY - 0.16, z + s * 0.07, PW + 0.5, 0.14, 0.14, 'plaster', LT), box(x, F2 + PY + PH + 0.01, z + s * 0.05, PW + 0.02, 0.1, 0.1, 'plaster', LT)); };
  for (const x of PAN) frame(x, DZ, 1);
  for (const x of [PAN[0]!, PAN[2]!]) frame(x, zs, -1);
  field(PAN[1]!, DZ, 1, 0x8f8b90); field(PAN[2]!, zs, -1, 0xa79c94);
  return out;
}
/* the landing of the grand stair: four columns, the flight going down away from the street, Bonnard's three panels over it */
const SZ0 = -13.2, SZ1 = -6.6, SX0 = -13.6;
function stairs(): FabricPart[] {
  const out: FabricPart[] = [];
  const cx = (SX0 + W1) / 2, w = W1 - SX0, y1 = F2 + H2 + 0.4;
  out.push(box(cx, F2 - 0.3, SZ1 / 2, w, 0.3, -SZ1, 'marble', 0xb4aea0), box(cx, y1, SZ0 / 2, w + 0.6, 0.3, -SZ0 + 0.6, 'plaster', CEIL));
  out.push(...wall(SZ0, 0, SX0 - 0.15, 0.3, 0, y1, [], 'plaster', 0xc4bda9, true), ...wall(SZ0, ZW + 0.15, W1, 0.3, 0, y1, [], 'plaster', 0xc4bda9, true), box(cx, 0, SZ0 - 0.15, w + 0.6, y1, 0.3, 'plaster', 0xc4bda9), ...wall(SX0, W1, -0.02, 0.04, F2, y1, upHoles(SX0, W1, 0.02), 'plaster', 0xc4bda9));
  out.push({ kind: 'stair', at: [r2(cx), F1, r2((SZ0 + 1.2 + SZ1) / 2)], size: [w - 0.02, F2 - F1, SZ1 - SZ0 - 1.2], count: 26, material: 'marble', tint: 0xbab4a6 }, box(cx, F1 - 0.1, SZ0 + 0.6, w, 0.1, 1.3, 'marble', 0x9a9488));
  for (const s of [-1, 1]) for (const z of [-4.9, -6.2]) out.push({ kind: 'column', at: [r2(cx + s * 1.35), F2, z], size: [0.44, H2 + 0.4, 0.44], material: 'marble', tint: 0xcac4b4, order: 'ionic' });
  /* the rail along the edge of the landing, open in the middle where the flight begins */
  for (const s of [-1, 1]) { out.push(box(cx + s * 2.0, F2 + 0.95, SZ1 + 0.1, 1.1, 0.1, 0.24, 'marble', 0xbab4a6)); for (let i = 0; i < 5; i++) out.push({ kind: 'cylinder', at: [r2(cx + s * (1.58 + i * 0.21)), F2, SZ1 + 0.1], size: [0.12, 0.95, 0.12], material: 'marble', tint: 0xbab4a6 }); }
  /* three tall canvases on the wall over the stair: their saturated green is named, their drawing is not shown */
  for (const s of [-1, 0, 1]) out.push(box(cx + s * 1.62, F2 + 0.2, SZ0 + 0.03, 1.5, 4.0, 0.05, 'cloth', [0x55703f, 0x5f7a45, 0x506a44][s + 1]!), box(cx + s * 1.62, F2 + 0.14, SZ0 + 0.02, 1.6, 4.12, 0.04, 'timber', 0xb8b0a0), box(cx + s * 1.62, F2 + 0.2, SZ0 + 0.062, 1.5, 1.2, 0.004, 'cloth', 0x3f6a7c));
  return out;
}

/* the ground floor: a dormitory of the Moscow Military District; what stands in it is ours */
const GX0 = -3.4, GX1 = 9.3;
const BEDS: [number, number][] = [[-2.3, -4.35], [-0.2, -4.35], [1.9, -4.35], [4.0, -4.35], [6.1, -4.35], [8.2, -4.35]];
function ground(): FabricPart[] {
  const out: FabricPart[] = [];
  const y = F1, cx = (GX0 + GX1) / 2, w = GX1 - GX0;
  out.push(box(cx, y - 0.1, ZW / 2, w, 0.1, -ZW, 'parquet', 0x6e5438), box(cx, y + H1, ZW / 2, w + 0.6, 0.38, -ZW + 0.3, 'plaster', 0xcfcabb));
  out.push(...wall(GX0, GX1, -0.02, 0.04, y, y + H1, lowHoles(GX0, GX1), 'plaster', 0xb8b7a4), ...wall(GX0, GX1, ZW, 0.3, y, y + H1, [], 'plaster', 0xb8b7a4), ...wall(ZW, 0, GX0 - 0.15, 0.3, y, y + H1, [], 'plaster', 0xb8b7a4, true), ...wall(ZW, 0, GX1 + 0.15, 0.3, y, y + H1, [], 'plaster', 0xb8b7a4, true));
  out.push(box(GX0 + 0.03, y, -2.0, 0.06, 2.3, 1.0, 'oak', OAK));
  for (const [x, z] of BEDS) {
    const i = x * 3.1 + 9;
    for (const s of [-1, 1]) for (const d of [-0.42, 0.42]) out.push(box(x + d, y, z + s * 0.92, 0.035, s < 0 ? 1.0 : 0.75, 0.035, 'iron', IRON));
    for (const [d, h] of [[-0.92, 0.96], [0.92, 0.72]] as const) out.push(box(x, y + h, z + d, 0.86, 0.03, 0.03, 'iron', IRON), ...[-0.2, 0, 0.2].map((a) => box(x + a, y + 0.35, z + d, 0.015, h - 0.35, 0.015, 'iron', IRON)));
    out.push(box(x, y + 0.34, z, 0.82, 0.05, 1.8, 'iron', 0x55585a), box(x, y + 0.39, z, 0.8, 0.12, 1.78, 'cloth', 0xc3baa2), box(x, y + 0.5, z + 0.22, 0.86, 0.05, 1.3, 'cloth', [0x6a6a62, 0x5e6258, 0x76705e][Math.floor(hash1(i) * 3)]!), box(x + 0.02, y + 0.51, z - 0.68, 0.56, 0.1, 0.32, 'cloth', 0xcfc8b4));
    /* greatcoats on their hooks at the head of every bed, a chest under it */
    out.push(box(x + 0.25, y + 1.84, ZW + 0.19, 0.36, 0.05, 0.06, 'oak', OAK), box(x + 0.25, y + 0.88 + 0.1 * hash1(i), ZW + 0.24, 0.4, 0.92, 0.12, 'cloth', 0x7a7664), box(x + 0.1, y + 0.02, z + 0.35, 0.56, 0.24, 0.4, 'board', 0x7a5a38));
  }
  /* the iron stove on a sheet, its pipe out by the window; split chairs and parquet for fuel are not shown: nobody says so */
  out.push(box(STOVE[0], y, STOVE[1], 1.0, 0.012, 1.0, 'iron', 0x55585a), box(STOVE[0], y + 0.22, STOVE[1], 0.46, 0.44, 0.62, 'iron', 0x3a3632), { kind: 'cylinder', at: [STOVE[0], y + 0.66, STOVE[1] - 0.18], size: [0.13, 2.2, 0.13], material: 'iron', tint: 0x45423e }, box(STOVE[0], y + 2.8, (STOVE[1] - 0.18 + 0.25) / 2, 0.13, 0.13, 0.25 - STOVE[1] + 0.18, 'iron', 0x45423e), box(STOVE[0], y + 0.32, STOVE[1] + 0.315, 0.24, 0.2, 0.02, 'iron', 0x1c1a18, 0.3));
  for (const a of [-0.18, 0.18]) for (const b of [-0.25, 0.25]) out.push(box(STOVE[0] + a, y, STOVE[1] + b, 0.03, 0.22, 0.03, 'iron', 0x3a3632));
  for (let i = 0; i < 9; i++) out.push(box(STOVE[0] + 0.85 + 0.03 * hash1(i), y + Math.floor(i / 3) * 0.09, STOVE[1] - 0.1 + (i % 3) * 0.1, 0.42, 0.08, 0.08, 'timber', i % 2 ? 0x8a6a44 : 0x9c7c54));
  /* a long table by the windows, benches */
  out.push(box(TAB[0], y + 0.72, TAB[1], 2.4, 0.05, 0.8, 'board', 0x8a6c48));
  for (const a of [-1.05, 1.05]) for (const b of [-0.3, 0.3]) out.push(box(TAB[0] + a, y, TAB[1] + b, 0.08, 0.72, 0.08, 'timber', 0x7a5c3c));
  for (const s of [-1, 1]) { out.push(box(TAB[0], y + 0.42, TAB[1] + s * 0.62, 2.2, 0.05, 0.26, 'board', 0x8a6c48)); for (const a of [-0.95, 0.95]) out.push(box(TAB[0] + a, y, TAB[1] + s * 0.62, 0.06, 0.42, 0.22, 'timber', 0x7a5c3c)); }
  out.push({ kind: 'cylinder', at: [TAB[0] + 0.7, y + 0.77, TAB[1]], size: [0.24, 0.26, 0.24], material: 'iron', tint: 0x4a5a62 }, { kind: 'cylinder', at: [TAB[0] + 0.7, y + 1.03, TAB[1]], size: [0.2, 0.02, 0.2], material: 'iron', tint: 0x3e4c54 });
  for (const [a, b] of [[0.2, 0.15], [-0.5, -0.2], [0.95, 0.22]] as const) out.push({ kind: 'cylinder', at: [r2(TAB[0] + a), y + 0.77, r2(TAB[1] + b)], size: [0.075, 0.08, 0.075], material: 'iron', tint: 0xd6d2c4 });
  return out;
}
const STOVE: [number, number] = [-1.6, -1.35], TAB: [number, number] = [5.6, -1.5];

/* pictures taken down stand on the floor with their faces to the wall: «в первые годы революции все было снято», since autumn he had been hanging them again */
const BACKS: [x: number, w: number, h: number][] = [[-7.75, 0.92, 0.74], [-7.55, 0.66, 0.82], [5.95, 0.8, 0.66], [8.75, 1.0, 0.82], [8.55, 0.74, 0.92], [10.3, 0.66, 0.56]];
const backs = (): FabricPart[] => BACKS.flatMap(([x, w, h], i) => {
  const z = ZW + 0.24 + (i % 2 ? 0.1 : 0.02);
  return [box(x, F2 + 0.005, z, w, h, 0.012, 'cloth', 0xb3a585), ...[-1, 1].flatMap((s) => [box(x + s * (w / 2 - 0.03), F2, z + 0.02, 0.06, h, 0.025, 'timber', 0x9c7c52), box(x, s > 0 ? F2 + h - 0.06 : F2 + 0.001, z + 0.021, w, 0.06, 0.025, 'timber', 0x94744c)]), box(x, F2, z + 0.02, 0.05, h, 0.02, 'timber', 0x94744c), box(x + w * 0.2, F2 + h * 0.62, z + 0.034, 0.12, 0.08, 0.003, 'paper', 0xd8ccac)];
});

/* where other pictures hung: a square of the wall's cloth that has kept its colour, two bare cords from the rail (ours: the list of the five
   hundred is known, their places that winter are not) */
type Trace = readonly [w: number, h: number, mid: number];
const NORTH: readonly (readonly [x: number, ...Trace])[] = [[-7.6, 0.8, 0.62, 1.66], [-4.5, 0.74, 0.92, 1.68], [-2.85, 0.92, 0.7, 1.62], [-0.55, 0.62, 0.8, 1.64], [6.2, 0.9, 0.72, 1.66], [7.5, 0.72, 0.94, 1.7], [8.75, 0.8, 0.64, 1.66], [10.4, 0.7, 0.9, 1.66], [13.2, 0.92, 0.74, 1.62]];
const SIDES: readonly (readonly [x: number, z: number, s: 1 | -1, ...Trace])[] = [[W2, -3.6, -1, 0.8, 1.0, 1.7], [W2, -3.5, 1, 1.0, 0.8, 1.66], [W3, -3.55, -1, 0.92, 0.73, 1.64], [W3, -3.6, 1, 0.74, 0.92, 1.68], [W4, -3.6, -1, 1.0, 0.82, 1.66], [W4, -3.5, 1, 0.66, 0.82, 1.66], [W1, -3.4, 1, 0.9, 1.16, 1.74], [W5, -1.35, -1, 0.74, 0.92, 1.66]];
const traces = (): FabricPart[] => {
  const out: FabricPart[] = [], KEPT = 0xb4b09c, CORD = 0x6a6454, top = F2 + H2 - 0.55;
  const cords = (x: number, y: number, z: number, d: number, along: boolean) => { for (const k of [-1, 1]) out.push(box(along ? x + k * d : x, y, along ? z : z + k * d, 0.006, top - y, 0.006, 'cloth', CORD)); };
  for (const [x, w, h, mid] of NORTH) { const y = F2 + mid - h / 2; out.push(box(x, y, ZW + 0.153, w, h, 0.006, 'cloth', KEPT)); cords(x, y + h * 0.8, ZW + 0.165, w * 0.3, true); }
  for (const [x, z, s, w, h, mid] of SIDES) { const y = F2 + mid - h / 2; out.push(box(x + s * 0.153, y, z, 0.006, h, w, 'cloth', KEPT)); cords(x + s * 0.165, y + h * 0.8, z, w * 0.3, false); }
  return out;
};
const TBL: [number, number] = [7.5, -3.1];
const furniture = (): FabricPart[] => [
  box(TBL[0], F2 + 0.74, TBL[1], 1.5, 0.05, 0.8, 'oak', 0x6a4a2e), box(TBL[0], F2 + 0.62, TBL[1], 1.36, 0.12, 0.66, 'oak', 0x5a3e26), ...[-0.66, 0.66].flatMap((a) => [-0.31, 0.31].map((b) => box(TBL[0] + a, F2, TBL[1] + b, 0.07, 0.74, 0.07, 'oak', 0x5a3e26))),
  /* two divans of grey cloth in the middle of the large room */
  ...[-1.9, 3.5].flatMap((x) => [box(x, F2 + 0.12, -2.95, 1.7, 0.32, 0.66, 'cloth', 0x6e7268), box(x, F2, -2.95, 1.6, 0.12, 0.56, 'oak', OAK)]),
  box(-6.0, F2 + 0.12, -2.95, 1.5, 0.32, 0.62, 'cloth', 0x6e7268), box(-6.0, F2, -2.95, 1.4, 0.12, 0.52, 'oak', OAK),
];

const street = (winter: boolean): FabricPart[] => [
  /* the pavement of slabs, the roadway, the houses across: manors and tenements of the street, their outlines ours */
  box(0, -0.2, 2.6, 110, 0.32, 4.0, winter ? 'snow' : 'limestone', winter ? 0xd2d5d8 : 0xa8a294), box(0, -0.3, 9.6, 110, 0.32, 10, winter ? 'snow' : 'cobble', winter ? 0xbfc0bf : 0x8a857a), box(0, -0.2, 16.6, 110, 0.32, 4.0, winter ? 'snow' : 'limestone', winter ? 0xd6d9dc : 0xa8a294),
  ...(winter ? [box(0, 0.12, 4.75, 100, 0.34, 0.8, 'snow', 0xe2e5ea), box(0, 0.12, 14.5, 100, 0.3, 0.7, 'snow', 0xe2e5ea), ...[-1.1, 1.1].map((d) => box(0, 0.02, 9.6 + d, 110, 0.012, 0.35, 'snow', 0xa9a79f))] : []),
  ...([[-37, 20, 'manor', 2, 0xc9b98f], [-12, 24, 'classical', 2, 0xb9b3a0], [14, 20, 'tenement', 4, 0xa88a6c], [38, 22, 'manor', 1, 0xc4b48e]] as const).map(([x, w, style, f, t]): FabricPart => ({ kind: 'box', at: [x, 0, 25], size: [w, f * 3.7 + 1.2, 12], material: 'plaster', tint: t, turn: 180, dress: { style, floors: f, bays: Math.round(w / 3), roof: 'hip', roofMaterial: 'iron', plinth: 0.6, ...(style === 'classical' ? { porch: true } : {}) } })),
  ...([[-33, 24, 'manor', 2, 0xbca982], [32, 24, 'tenement', 3, 0xb09a78]] as const).map(([x, w, style, f, t]): FabricPart => ({ kind: 'box', at: [x, 0, -6.4], size: [w, f * 3.8 + 1.2, 13], material: 'plaster', tint: t, dress: { style, floors: f, bays: Math.round(w / 3), roof: 'hip', roofMaterial: 'iron', plinth: 0.6 } })),
  /* the house's own bulk and roof behind the front */
  box((X0 + X1) / 2, -0.3, ZB / 2, X1 - X0, 0.3, -ZB, 'earth'), box(X0 + 0.2, 0, ZB / 2, 0.4, F2 + H2 + 1.2, -ZB, 'plaster', 0xb8a47e), box(X1 - 0.2, 0, ZB / 2, 0.4, F2 + H2 + 1.2, -ZB, 'plaster', 0xb8a47e), box((X0 + X1) / 2, 0, ZB, X1 - X0, F2 + H2 + 1.2, 0.4, 'plaster', 0xb8a47e),
];

const clutter = (): Scatter[] => [
  { kind: 'bronze-garland', at: [[DX0 + 0.72, DZ + 0.72, -135, F2]], note: once('По углам зала четыре большие бронзовые фигуры Аристида Майоля: «Помона», «Флора», «Женская фигура», «Женщина и цветы».', 'Имена и место — Терновец (с. 111); позы здесь условные, по типу его фигур, ни одна статуя не скопирована.', at('ternovets1977', 'с. 111')) },
  { kind: 'bronze-apples', at: [[DX1 - 0.72, DZ + 0.72, 135, F2]], note: once('«Помона» с яблоками.', 'Поза условная.', at('ternovets1977', 'с. 111')) },
  { kind: 'bronze-still', at: [[DX0 + 0.72, ZW - 0.91, -45, F2]], note: once('Третья фигура.', 'Поза условная.', at('ternovets1977', 'с. 111')) },
  { kind: 'bronze-raised', at: [[DX1 - 0.72, ZW - 0.91, 45, F2]], note: once('Четвёртая фигура.', 'Поза условная.', at('ternovets1977', 'с. 111')) },
  { kind: 'caryatid', at: [[DX0, 1], [DX1, -1]].flatMap(([x, k]) => [-1, 1].map((s): [number, number, number, number] => [r2(x! + k! * 0.27), r2((DH[0] + DH[1]) / 2 + s * 1.84), k! > 0 ? -90 : 90, r2(F2 + HV + 0.54)])), scale: 1.06,
    note: yes('Гипсовые женские фигуры на колоннах у торцевых дверей.', at('ternovets1977', 'с. 113, фотография зала')) },
  { kind: 'vase-denis', scale: 0.82, at: [[-1.2, DZ + 0.28, 20, F2 + 1.04], [2.8, DZ + 0.28, -30, F2 + 1.04], [2.85, ZW - 0.47, 160, F2 + 1.04], [-0.8, ZW - 0.47, 200, F2 + 1.04]],
    note: once('Расписные вазы самого Дени стоят на низких шкафах вдоль стен.', 'На фотографии видны две; роспись условная.', at('ternovets1977', 'с. 113, фотография зала')) },
  { kind: 'piano', at: [[4.6, -9.6, 60, F2]], note: ours('Рояль: зал был концертным.', 'Инструмента источник не называет.', at('ternovets1977', 'с. 109')) },
  { kind: 'chair', at: [[3.2, -10.42, -120, F2], [TBL[0], TBL[1] - 0.72, 180, F2], [-7.7, -4.2, 200, F2], [13.6, -0.9, 40, F2], [-9.3, -4.0, 90, F2]], note: ours('Венские стулья смотрителей.', 'Обстановка залов не описана.') },
  { kind: 'lantern', at: [[-15.5, 4.6, 0], [3, 4.6, 0], [18, 4.6, 0], [-6, 14.6, 180], [12, 14.6, 180]], note: ours('Фонари улицы.', 'Вид фонарей этого места в 1919 году не найден.') },
];

/* ———— the pictures ———— */
const EYE = 1.62;
const hang = (id: string, name: string, src: string, size: [number, number], tone: number, space: string, x: number, z: number, turn: number, mid: number, frame: 'gilt' | 'plain' | 'panel', lenses: RoomItem['lenses'], caption: Sourced, detail: Sourced): RoomItem =>
  ({ id, name, shape: 'picture', space, at: [x, r2(F2 + mid - size[1] / 2 - (frame === 'gilt' ? 0.09 : frame === 'plain' ? 0.045 : 0.05)), z], turn, lenses, caption, detail, picture: { src, size, frame, tone } });
const back = ZW + 0.155;
const PICTURES: RoomItem[] = [
  hang('samari', 'Ренуар. Актриса Жанна Самари', samary, [1.02, 1.73], 0x777777, 'anfilada', -6.05, back, 180, 1.75, 'gilt', ['art', 'society'],
    yes('Бальное платье и дерзкий для 1879 года портрет в рост. Картина долго ходила по рукам, пока её не купил Морозов, и дорого.', at('meier1912', 'табл. «Mlle Samary», подпись и сноска'), at('guide1926', 'с. 47')),
    yes('Чёрно-белая: это таблица из книги Мейер-Грефе 1912 года с подписью «Collection Morosoff, Moscou». Открытого цветного снимка мы не нашли.', at('meier1912', 'табл. «Mlle Samary»'))),
  hang('sezann', 'Сезанн. Мадам Сезанн в оранжерее', cezanne, [0.73, 0.921], 0x645e4b, 'anfilada', -1.7, back, 180, EYE, 'gilt', ['art', 'science'],
    yes('Лицо, руки, платье собраны из простых объёмов. Через четырнадцать лет картину продадут за границу, и она уедет из этого дома навсегда.', at('guide1926', 'с. 48'), at('met-cezanne', 'запись 61.101.2', 'S')),
    yes('В цвете здесь только две картины. Обе советское государство продало в 1933 году, и музеи США открыли их снимки для всех.', at('met-cezanne', 'запись 61.101.2, Open Access', 'S'), at('yale-nightcafe', 'запись 1961.18.34', 'S'))),
  hang('kurilshchik', 'Сезанн. Курильщик', fumeur, [0.72, 0.91], 0x575757, 'anfilada', 3.0, back, 180, EYE, 'gilt', ['art', 'society'],
    yes('Человек с трубкой подпёр голову рукой и никуда не спешит. Морозов купил холст у парижского торговца Воллара.', at('ternovets1977', 'с. 111'), at('meier1918', 'с. 197, табл.')),
    yes('Чтобы изучить Сезанна, писал Терновец, «неизбежным станет посещение Морозовской коллекции». Снимок чёрно-белый, из книги 1918 года.', at('ternovets1977', 'с. 109, 111'))),
  hang('viktoriya', 'Сезанн. Гора Святой Виктории', victoire, [0.73, 0.57], 0x909090, 'anfilada', 4.5, back, 180, EYE, 'gilt', ['art', 'science'],
    yes('Гора под Эксом, которую Сезанн писал снова и снова. Из окна анфилады в это утро видно совсем другое: снег Пречистенки.', at('meier1918', 'с. 141, табл.'), at('ternovets1977', 'с. 111')),
    yes('Чёрно-белый снимок из книги Мейер-Грефе «Сезанн и его круг», 1918: «Sammlung Morosoff, Moskau». Цветного открытого не нашли.', at('meier1918', 'с. 141'))),
  hang('kafe', 'Ван Гог. Ночное кафе', cafe, [0.921, 0.724], 0x7a6332, 'anfilada', 11.9, back, 180, EYE, 'gilt', ['art', 'society', 'history'],
    once('«Место, где можно совершить преступление», — объяснял Ван Гог эти цвета. Морозов купил холст в Москве в 1908 году за 3 000 рублей.', 'Мысль Ван Гога пересказывает путеводитель; сумму называет только хроника виртуального музея.', at('guide1926', 'с. 49'), at('newestmuseum', 'хроника 1908 г.', 'S')),
    once('3 000 рублей — это 22 года работы на прядильне: в среднем там получали 133 рубля в год.', 'Заработок — по сборнику 1890 года, деление наше; между цифрами восемнадцать лет.', at('borisov1890', 'с. 19'), at('newestmuseum', 'хроника 1908 г.', 'S'))),
  hang('krug-zaklyuchennyh', 'Ван Гог. Прогулка заключённых', prison, [0.64, 0.8], 0x696969, 'anfilada', r2(W5 - 0.155), -3.3, 90, EYE, 'gilt', ['art', 'society'],
    yes('Тюремный двор без неба: люди идут по кругу. Морозов выбрал картину в Париже вместе с художником Серовым.', at('ternovets1977', 'с. 111'), at('guide1926', 'с. 48')),
    yes('Ван Гог писал её с гравюры Доре. Снимок чёрно-белый, из книги 1920 года: открытого цветного мы не нашли, а раскрашивать не стали.', at('guide1926', 'с. 48'), at('meier1920', 'с. 512, табл.'))),
  hang('psyche-1', 'Дени. Амур видит Психею', denisAmour, [PW, 3.96], 0x9a9a9a, 'deni', PAN[0]!, ZW - 0.195, 0, PY + PH / 2, 'panel', ['art', 'history'],
    yes('Морозов заказал Морису Дени целый зал. Художник выбрал сказку Апулея и поставил одно условие: полная свобода.', at('ternovets1977', 'с. 109'), at('gazette1908', 'с. 403, табл.')),
    yes('Снимок чёрно-белый, но цвет описан: вода из кармина, лазури и шафрана, горы зелёные, вечер розовый.', at('artdeco1908', 'с. 159'))),
  hang('psyche-2', 'Дени. Зефир уносит Психею на остров', denisIle, [PW, 3.96], 0xb1b1b1, 'deni', PAN[0]!, DZ + 0.005, 180, PY + PH / 2, 'panel', ['art', 'history'],
    yes('Остров настоящий: Дени уехал на озеро Лаго-Маджоре, чтобы вписать сказку в итальянский пейзаж.', at('ternovets1977', 'с. 110'), at('artdeco1908', 'с. 159—160')),
    yes('В январе 1909 года Дени приехал в Москву, увидел свои панно на этих стенах и стал приглушать краски: в зале они кричали.', at('ternovets1977', 'с. 110—111'))),
  hang('psyche-4', 'Дени. Испытания Психеи', denisEpreuves, [PW, 3.96], 0x9b9b9b, 'deni', PAN[2]!, DZ + 0.005, 180, PY + PH / 2, 'panel', ['art'],
    yes('Аллея кипарисов — сад Джусти в Вероне. Психея открыла запретный ларец и уснула; Амур прилетел её разбудить.', at('artdeco1908', 'с. 161—162')),
    yes('В 1923 году перевесили весь музей, ни одна картина не осталась на старом месте, кроме крупных панно, «связанных со стенами».', at('ternovets1977', 'с. 124'))),
];

const DEKRET: RoomItem = { id: 'dekret', name: 'Газета на стене', shape: 'pre-decree', space: 'ulitsa', at: [-9.05 + 0.1, 1.35, FW + 0.05], turn: 180, lenses: ['history', 'society'],
  caption: once('Осенью 1918 года Совнарком объявил собрание Морозова государственным. Он узнал, что живёт в музее.', 'Декрет называет Терновец (с. 122), дня он не приводит; листок на стене — наша вещь.', at('ternovets1977', 'с. 122')) };
const KOTELOK: RoomItem = { id: 'kotelok', name: 'Солдатский котелок', shape: 'pre-kettle', space: 'obshchezhitie', at: [TAB[0] - 0.75, F1 + 0.77, TAB[1] + 0.1], turn: 200, lenses: ['society', 'history'],
  caption: once('Внизу живут сотрудники Московского военного округа. Над их койками висят Сезанн и Ван Гог.', 'Общежитие — факт (Терновец, с. 122); койки, печь и котелок — наша догадка.', at('ternovets1977', 'с. 122')),
  detail: yes('До войны здесь, на первом этаже, висела русская часть собрания.', at('ternovets1977', 'с. 122')) };
const KVITANTSIYA = (june: boolean): RoomItem => ({ id: 'kvitantsiya', name: 'Папка с квитанциями', shape: 'pre-receipt', space: 'anfilada', at: [TBL[0] - 0.3, F2 + 0.79, TBL[1]], turn: 170, lenses: ['society', 'art'],
  caption: ours('Счета торговцев Дрюэ, Воллара, Дюран-Рюэля. Среди них «Ночное кафе»: 3 000 рублей.', 'Имена торговцев — у Терновца; сумму называет только хроника виртуального музея; папка — наша вещь.', at('ternovets1977', 'с. 111'), at('newestmuseum', 'хроника 1908 г.', 'S')),
  detail: once(june ? 'Теперь это смотрят все: в воскресенье 100—120 человек, в будни от 50 до 165.' : 'Больше пятисот произведений собрал Иван Морозов. Деньги пришли с Тверской мануфактуры, другой ветви семьи.', june ? 'Числа — из дневника Терновца, запись 13 июня.' : 'Число — Терновец (с. 123); о мануфактуре — Бурышкин.', ...(june ? [at('ternovets1977', 'с. 123')] : [at('ternovets1977', 'с. 123'), at('buryshkin1954', 'с. 113')])),
  action: { verb: 'Раскрыть', done: 'Раскрыта', states: 2 } });
const MARKA: RoomItem = { id: 'marka', name: 'Харчевая марка из 1885 года', shape: 'nik-token', space: 'anfilada', at: [TBL[0] + 0.28, F2 + 0.79, TBL[1] - 0.12], turn: 20, lenses: ['society', 'history'],
  caption: ours('Её положили сюда мы. Марка с фабрики Тимофея Морозова рядом со счётом за Ван Гога: две цены одного рубля.', 'Вещь из другой сцены: марка описана в сборнике 1927 года; в доме Ивана её не было, и деньги Ивана — с другой фабрики.', at('barricades1927', 'с. 7')),
  detail: yes('Тимофей и отец Ивана — родные братья. Фабрики у них были разные, но начало одно: крепостной ткач Савва Васильевич.', at('buryshkin1954', 'с. 113')) };
const BRONZA: RoomItem = { id: 'klyuch', name: 'Ключ от кладовой', shape: 'pre-key', space: 'deni', at: [4.35, F2 + 0.975, -9.75], turn: 30, lenses: ['history', 'art'],
  caption: once('В первые годы революции всё сняли со стен и спрятали в несгораемую кладовую. С осени 1918-го хозяин вешал картины заново.', 'О кладовой и новой развеске — примечание в книге Терновца (с. 122); ключ — наша вещь.', at('ternovets1977', 'с. 122')) };

const SOURCES: RoomScene['sources'] = [
  { id: 'ternovets1977', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Б. Н. Терновец', title: 'Письма. Дневники. Статьи. М.: Советский художник, 1977', year: 1977, url: 'https://archive.org/details/1977_20220804',
    note: 'Хранитель музея в этом доме: дневник 1919 года и статьи 1920-х. С. 110 (фасад), 113 (зал Дени), 122—124 (зима 1918/19, июнь 1919, план верхнего этажа) сверены по изображениям страниц, с. 109—111 — по распознанному тексту.' },
  { id: 'guide1926', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Путеводитель', title: 'Музеи и достопримечательности Москвы. М., 1926', year: 1926, url: 'https://archive.org/details/muzei-i-dostoprimechatelnosti-moskvy', note: 'С. 46—52: Второе (Морозовское) отделение Музея нового западного искусства, по залам. Прочитано по распознанному тексту.' },
  { id: 'artdeco1908', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'François Monod', title: '«L’Histoire de Psyché» de M. Maurice Denis // Art et Décoration, т. 24, Paris, 1908', year: 1908, url: 'https://archive.org/details/art-et-decoration-23-and-24', note: 'С. 159—162; две таблицы панно (с. 160, 161) показаны в сцене.' },
  { id: 'gazette1908', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Gazette des Beaux-Arts', title: 'Gazette des Beaux-Arts, т. 40, Paris, 1908', year: 1908, url: 'https://archive.org/details/gazette-des-beaux-arts_1908_40', note: 'С. 403: таблица первого панно, Осенний салон.' },
  { id: 'meier1912', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Julius Meier-Graefe', title: 'Auguste Renoir. Paris: Floury, 1912', year: 1912, url: 'https://archive.org/details/augusterenoir00meie' },
  { id: 'meier1918', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Julius Meier-Graefe', title: 'Cézanne und sein Kreis. München: Piper, 1918', year: 1918, url: 'https://archive.org/details/cezanneundseinkr00meie' },
  { id: 'meier1920', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Julius Meier-Graefe', title: 'Entwicklungsgeschichte der modernen Kunst, т. 3. München: Piper, 1920', year: 1920, url: 'https://archive.org/details/entwickl03meie', note: 'С. 512: таблица «Gefängnishof», Sammlung Morosoff.' },
  { id: 'yale-nightcafe', sourceType: 'museum_catalog', host: 'official_site', authorOrInstitution: 'Yale University Art Gallery', title: 'Le café de nuit (The Night Café), 1961.18.34', year: 2026, url: 'https://artgallery.yale.edu/collections/objects/12507', note: 'Снимок — IIIF музея; в записи: «Copyright Statement: Public domain».' },
  { id: 'met-cezanne', sourceType: 'museum_catalog', host: 'official_site', authorOrInstitution: 'The Metropolitan Museum of Art', title: 'Madame Cézanne in the Conservatory, 61.101.2', year: 2026, url: 'https://www.metmuseum.org/art/collection/search/435875', note: 'Снимок — The Met Open Access (CC0).' },
  { id: 'newestmuseum', sourceType: 'museum_catalog', host: 'official_site', authorOrInstitution: 'ГМИИ им. А. С. Пушкина и Эрмитаж', title: 'Виртуальный музей нового западного искусства, хроника', year: 2013, url: 'https://www.newestmuseum.ru/' },
  { id: 'borisov1890', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Владимирская губернская земская управа', title: 'Фабрики, заводы и прочие промышленные заведения Владимирской губернии. Владимир, 1890', year: 1890, url: 'https://archive.org/details/fabrikizavodyiprochiepromyshlennyezaved9' },
  { id: 'barricades1927', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Сборник (Орехово-Зуево)', title: 'На баррикадах революции. Из жизни орехово-зуевских рабочих. 1865–1927. Орехово-Зуево, 1927', year: 1927, url: 'https://archive.org/details/nabarrikadahrevoljutsii61' },
  { id: 'buryshkin1954', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'П. А. Бурышкин', title: 'Москва купеческая. Нью-Йорк: Издательство имени Чехова, 1954', year: 1954, url: 'https://archive.org/details/moskvakupecheska0000bury' },
  { id: 'kandinsky1918', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. В. Кандинский', title: 'Ступени. М.: Отдел изобразительных искусств Наркомпроса, 1918', year: 1918, url: 'https://archive.org/details/kandinskijvvstupenimizdotdelaizob56' },
];

const house = (winter: boolean) => {
  const wallSeg = (x: number): [number, number, number, number][] => [[x - 0.28, x + 0.28, ZW, EN[0] - 0.05], [x - 0.28, x + 0.28, EN[1] + 0.05, 0]];
  const spaces: RoomScene['spaces'] = [
    { id: 'ulitsa', name: 'Пречистенка', kind: 'street', bounds: [-26, 26, 1.0, 17.5], ceiling: 30, blocks: [[PORCH - 1.4, PORCH + 1.4, 0.6, 1.25], ...[[-15.5, 4.6], [3, 4.6], [18, 4.6], [-6, 14.6], [12, 14.6]].map(([x, z]): [number, number, number, number] => [x! - 0.25, x! + 0.25, z! - 0.25, z! + 0.25])],
      eye: [-2.5, 1.7, 14.2], aim: [-7.5, 4.6, 0], fov: 60, doors: [{ to: 'lestnitsa', at: [PORCH, 1.75], label: 'Войти: парадная лестница' }] },
    { id: 'obshchezhitie', name: 'Общежитие внизу', kind: 'interior', bounds: [GX0 + 0.35, GX1 - 0.35, ZW + 0.4, -0.35], ceiling: F1 + H1 - 0.2, floor: F1,
      blocks: [...BEDS.map(([x, z]): [number, number, number, number] => [x - 0.5, x + 0.5, ZW, z + 1.0]), [STOVE[0] - 0.5, STOVE[0] + 1.15, STOVE[1] - 0.5, STOVE[1] + 0.5], [TAB[0] - 1.25, TAB[0] + 1.25, TAB[1] - 0.8, TAB[1] + 0.8]],
      eye: [-2.6, F1 + 1.7, -2.6], aim: [5.4, F1 + 0.9, -2.7], fov: 66, lamps: { color: 0xffc890, level: 0.35, at: [[STOVE[0], F1 + 0.9, STOVE[1] + 0.6]] },
      doors: [{ to: 'lestnitsa', at: [GX0 + 0.5, -2.0], label: 'На парадную лестницу' }] },
    { id: 'lestnitsa', name: 'Парадная лестница', kind: 'interior', bounds: [SX0 + 0.35, W1 - 0.35, SZ1 + 0.45, -0.35], ceiling: F2 + H2 + 0.2, floor: F2,
      blocks: [-4.9, -6.2].flatMap((z) => [-1, 1].map((s): [number, number, number, number] => [(SX0 + W1) / 2 + s * 1.35 - 0.3, (SX0 + W1) / 2 + s * 1.35 + 0.3, z - 0.3, z + 0.3])),
      eye: [-10.2, F2 + 1.7, -1.0], aim: [-11.2, F2 + 1.5, -9], fov: 66,
      doors: [{ to: 'anfilada', at: [W1 - 0.75, -1.32], label: 'В залы' }, { to: 'ulitsa', at: [PORCH, -5.6], label: 'Вниз, на Пречистенку' }, { to: 'obshchezhitie', at: [SX0 + 0.8, -2.6], label: 'На первый этаж, в общежитие' }] },
    { id: 'anfilada', name: 'Анфилада', kind: 'interior', bounds: [W1 + 0.4, W5 - 0.4, ZW + 0.45, -0.45], ceiling: F2 + H2 - 0.2, floor: F2,
      blocks: [...wallSeg(W2), ...wallSeg(W3), ...wallSeg(W4), [TBL[0] - 0.8, TBL[0] + 0.8, TBL[1] - 1.0, TBL[1] + 0.45], ...[-1.9, 3.5].map((x): [number, number, number, number] => [x - 0.85, x + 0.85, -3.3, -2.6]), [-6.75, -5.25, -3.28, -2.62]],
      eye: [-0.9, F2 + 1.7, -1.2], aim: [2.6, F2 + 1.5, -5.2], fov: 64,
      doors: [{ to: 'lestnitsa', at: [W1 + 0.75, -1.32], label: 'На лестницу' }, { to: 'deni', at: [(DD[0] + DD[1]) / 2, ZW + 0.85], label: 'В зал Мориса Дени' }] },
    { id: 'deni', name: 'Зал Мориса Дени', kind: 'interior', bounds: [DX0 + 0.95, DX1 - 0.95, DZ + 0.45, ZW - 0.6], ceiling: F2 + HD - 0.3, floor: F2,
      blocks: [[DX0, DX0 + 1.15, DZ, DZ + 1.15], [DX1 - 1.15, DX1, DZ, DZ + 1.15], [DX0, DX0 + 1.15, ZW - 1.35, ZW], [DX1 - 1.15, DX1, ZW - 1.35, ZW], [2.9, 6.0, -10.75, -8.6], ...cabinets().map(([x0, x1, z, s]): [number, number, number, number] => [x0, x1, Math.min(z, z + s * 0.85), Math.max(z, z + s * 0.85)])],
      eye: [2.35, F2 + 1.7, -7.5], aim: [-5.3, F2 + 3.2, -9.0], fov: 74,
      doors: [{ to: 'anfilada', at: [(DD[0] + DD[1]) / 2, ZW - 0.85], label: 'В анфиладу' }] },
  ];
  const reconstructed = ['размеры в метрах: по плану без масштаба и шагу окон', 'место каждой картины', 'мебель, рояль, печь и койки', 'окна под сводом зала Дени: их сторона', 'позы бронзовых фигур', 'дома напротив', 'пятна и шнуры на стенах там, где висели другие картины', 'лестница прямым маршем'];
  return { spaces, fabric: { parts: [...street(winter), ...front(winter), ...upper(), ...hall(), ...stairs(), ...ground(), ...backs(), ...traces(), ...furniture()],
    measure: once('Комнаты стоят так, как их в 1923 году нарисовал хранитель музея Борис Терновец; фасад — по фотографии конца 1920-х годов.', 'На плане нет масштаба: метры взяты по шагу окон фасада, около трёх метров.', at('ternovets1977', 'с. 110, 124')), reconstructed } };
};

const GAPS = [
  'В доме было больше пятисот произведений. Мы повесили девять: только для них есть открытые снимки. Остальные (Моне, Гоген, Матисс, Боннар и другие) названы в путеводителе 1926 года, с. 46—52.',
  'Цветные здесь только две картины; остальные показаны по чёрно-белым таблицам 1908—1920 годов. Мы не раскрашиваем их.',
  'Третье и пятое панно Дени, картины над дверями зала и три панно Боннара на лестнице обозначены цветным полем: открытых снимков мы не нашли.',
  'Зал Дени стоит по одной фотографии 1920-х годов. Она показывает один торец; второй мы повторили, высоту взяли по двери.',
  'Какая картина в каком зале висела зимой 1918/19 года, известно лишь в общих чертах: порядок залов и имена художников.',
  'Сумму 3 000 рублей за «Ночное кафе» называет один источник.',
  'Лица есть у тех, чьи портреты мы видели: Морозов, Кандинский, Терновец. Посетители собирательные; об одежде и холоде в комнатах источник молчит.',
];
const TODAY = { ...yes('Музей работал в этом доме до 1948 года. Собрание теперь в музеях Москвы и Петербурга, а две картины из этих залов — в Йеле и Нью-Йорке.', at('yale-nightcafe', 'запись 1961.18.34', 'S'), at('met-cezanne', 'запись 61.101.2', 'S'), at('newestmuseum', 'о проекте', 'S'), at('ternovets1977', 'с. 110')), asof: '2022' };

const wh = house(true), jh = house(false);

export const prechistenka1919: RoomScene = {
  schemaVersion: '2.20', id: 'prechistenka-1919', place: 'Москва', title: 'Пречистенка: хозяин показывает картины', year: 1919,
  date: '1919-01-19', hour: 11.2, lat: 55.7431, lng: 37.5968, north: -48, calendar: 'gregorian', dateLine: 'воскресное утро зимы 1918/19 года',
  person: { name: 'Иван Абрамович Морозов', life: '1871–1921, фабрикант и собиратель; родня Саввы' },
  lede: yes('Картины уже принадлежат государству, а музея ещё нет. По воскресеньям утром залы открывает и водит людей сам бывший хозяин.', at('ternovets1977', 'с. 122')),
  spaces: wh.spaces, fabric: wh.fabric,
  items: [DEKRET, KOTELOK, ...PICTURES, KVITANTSIYA(false), MARKA, BRONZA],
  quest: { title: 'Экскурсовод в собственном доме', steps: [
    { prompt: 'Найдите в зале Дени вещь, которая хранила картины в самые тревожные годы.', need: { looked: 'klyuch' }, reveal: yes('До войны Морозов неохотно открывал двери: любовь его «была глубока и сосредоточенна». Теперь за ними стоит кто угодно.', at('ternovets1977', 'с. 122')) },
    { prompt: 'Раскройте папку со счетами в комнате за большим залом.', need: { item: 'kvitantsiya', state: 1 }, reveal: yes('Покупал он у парижских торговцев Дюран-Рюэля, Воллара и Дрюэ, слушая друзей-художников: Коровина, Серова, Виноградова.', at('ternovets1977', 'с. 106, 111')) },
    { prompt: 'Найдите картину, за которую заплатили три тысячи.', need: { looked: 'kafe' }, reveal: once('Её оценили в 22 года труда прядильщика. А сейчас её может увидеть любой, кто пришёл в воскресенье.', 'Деление наше, по заработку 1890 года.', at('borisov1890', 'с. 19'), at('ternovets1977', 'с. 122')) },
  ], finale: yes('В апреле Морозова назначат помощником хранителя его же собрания. «Он чрезвычайно обрадован», — запишет Терновец. А 3 мая: «До сих пор нет Ивана Абрамовича». Он уехал с семьёй за границу.', at('ternovets1977', 'с. 123')) },
  eggs: [
    { id: 'matiss', item: 'dekret', title: 'Кого пускали раньше', reveal: yes('До революции сюда попадали немногие: художники да приезжие иностранцы. В этих залах бывали Матисс и поэт Верхарн.', at('ternovets1977', 'с. 119, 121')) },
    { id: 'lermontov', item: 'kotelok', title: 'Дом Мартыновых', reveal: yes('Сороковые годы XIX века, барский дом Мартыновых. Одно время им владел брат того Мартынова, который убил Лермонтова.', at('ternovets1977', 'с. 109')) },
    { id: 'lepka', item: 'samari', title: 'Сбитая лепка', reveal: yes('В 1905 году архитектор Кекушев по просьбе хозяина убрал с потолков и стен пышную лепку: картинам нужны простые стены.', at('ternovets1977', 'с. 109—110')) },
  ],
  horizon: { then: yes('Открыты только восемь залов, от Коровина до Матисса; в остальных живёт семья хозяина.', at('ternovets1977', 'с. 122')), today: TODAY },
  sametime: [
    { id: 'shchukin', date: '1919-04-10', place: 'Москва, дом Щукина', line: yes('В другом особняке, у Сергея Щукина, тоже готовят музей: хранители обсуждают, как заново развесить его картины.', at('ternovets1977', 'с. 123')) },
    { id: 'morozov-ostavlen', date: '1919-04-10', place: 'Москва', line: yes('Бориса Терновца назначают хранителем галереи, Ивана Морозова — его помощником.', at('ternovets1977', 'с. 123')) },
    { id: 'stupeni', date: '1918', place: 'Москва', line: yes('Выходит книга Кандинского «Ступени»: он вспоминает, как студентом увлёкся рабочим вопросом, а потом увидел «Стог сена» Моне.', at('kandinsky1918', 'с. 18—19')) },
  ],
  sound: [{ id: 'steps', space: '*', gain: 0.25, note: ours('Ваши шаги по паркету.', 'Звук наш.') }, { id: 'fire', space: 'obshchezhitie', gain: 0.35, note: ours('Железная печь.', 'Звук и печь наши.') }, { id: 'wind', space: 'ulitsa', gain: 0.25, note: ours('Зимняя улица без машин.', 'Звук наш.') }],
  sources: SOURCES, people: peopleOfWinter(TAB, STOVE), clutter: clutter(), view: 'street',
  weather: { cover: 0.55, falls: { kind: 'snow', k: 0.16 }, wind: { k: 0.1 }, snow: true, note: ours('Редкий снег, неяркое утро.', 'Источник говорит только о зиме и утренних часах по воскресеньям; день и погода условные.', at('ternovets1977', 'с. 122')) },
  gaps: GAPS,
};

const J = (id: string): RoomItem => PICTURES.find((p) => p.id === id)!;
export const prechistenka1919june: RoomScene = {
  schemaVersion: '2.20', id: 'prechistenka-1919-06', place: 'Москва', title: 'Пречистенка: приходит Кандинский', year: 1919,
  date: '1919-06-08', hour: 11.4, lat: 55.7431, lng: 37.5968, north: -48, calendar: 'gregorian', dateLine: 'начало июня 1919 года',
  person: { name: 'Борис Николаевич Терновец', life: '1884–1941, скульптор, хранитель музея в доме Морозова' },
  lede: yes('Хозяин уехал. Художники Кандинский, Фальк, Кузнецов и Альтман пришли отобрать картины для нового музея и повесить рядом с французами свои.', at('ternovets1977', 'с. 123')),
  spaces: jh.spaces.map((s) => (s.id === 'obshchezhitie' ? { ...s, lamps: undefined } : s)).map(({ lamps, ...s }) => (lamps ? { ...s, lamps } : s)), fabric: jh.fabric,
  items: [DEKRET, KOTELOK, ...PICTURES.map((p) => p === J('viktoriya') ? { ...p, caption: yes('Гора под Эксом, которую Сезанн писал снова и снова. В списке залов хранитель уже поставил её на место; комиссия решит иначе или нет.', at('meier1918', 'с. 141, табл.'), at('ternovets1977', 'с. 111, 123')) } : p), KVITANTSIYA(true), MARKA,
    { id: 'spisok', name: 'Список залов', shape: 'pre-list', space: 'anfilada', at: [2.42, F2 + 1.32, back], turn: 180, lenses: ['history', 'art'],
      caption: yes('«Составил список ряда зал, напечатал и вывесил», — записал Терновец. Так частный дом начинает говорить с чужими людьми.', at('ternovets1977', 'с. 123')),
      detail: yes('В воскресенье приходит 100—120 человек, в будни от 50 до 165: «в зависимости от погоды, экскурсий и т. п.»', at('ternovets1977', 'с. 123')) },
    { id: 'otbor', name: 'Что забрать', shape: 'pre-choice', space: 'deni', at: [4.4, F2 + 0.975, -9.7], turn: 40, lenses: ['art', 'society'],
      caption: once('Список для Музея живописной культуры. Терновец боялся: «они метят получить все самое характерное».', 'Цель прихода и слова хранителя — из дневника; сам листок — наша вещь.', at('ternovets1977', 'с. 123')),
      detail: yes('Спор отдали согласительной комиссии. Хранители хотели одного: «сохранить частное собрание в целости».', at('ternovets1977', 'с. 123')) },
    { id: 'katalog', name: 'Каталог выставки', shape: 'pre-catalogue', space: 'anfilada', at: [-1.9, F2 + 0.44, -2.95], turn: 160, lenses: ['art', 'science'],
      caption: ours('В 1896 году Кандинский не узнал на холсте Моне стог сена: «Мне казалось, что без каталога не догадаться».', 'Слова — из «Ступеней» (с. 19); каталог на диване — наша вещь, и стог был другой, не морозовский.', at('kandinsky1918', 'с. 19')),
      detail: yes('В этих залах висел «Стог сена в Живерни» того же Моне. Из всего правоведения студент Кандинский любил рабочий вопрос.', at('guide1926', 'с. 47'), at('kandinsky1918', 'с. 18')),
      action: { verb: 'Раскрыть', done: 'Раскрыт', states: 2 } },
  ],
  quest: { title: 'Разделить или сохранить', steps: [
    { prompt: 'Найдите, как хранитель объясняет картины людям с улицы.', need: { looked: 'spisok' }, reveal: yes('За месяц он открыл галерею, напечатал списки и развесил комнату Левитана. Свободных воскресений у него больше нет.', at('ternovets1977', 'с. 123')) },
    { prompt: 'Раскройте каталог, забытый на диване в большом зале.', need: { item: 'katalog', state: 1 }, reveal: yes('Стог Моне научил Кандинского, что картина может обойтись без предмета. Теперь он вернулся к французам с этим знанием.', at('kandinsky1918', 'с. 18—19'), at('ternovets1977', 'с. 123')) },
    { prompt: 'Посмотрите, что новый музей хотел забрать отсюда.', need: { looked: 'otbor' }, reveal: yes('Терновец считал, что это «совершенно разрушило бы стройность галереи».', at('ternovets1977', 'с. 123')) },
  ], finale: yes('Собрание не разделили в тот год. Но в 1933-м «Ночное кафе» и «Мадам Сезанн» продали за границу, а в 1948-м музей закрыли.', at('yale-nightcafe', 'запись 1961.18.34', 'S'), at('met-cezanne', 'запись 61.101.2', 'S'), at('ternovets1977', 'с. 110')) },
  eggs: [
    { id: 'padayut', item: 'kurilshchik', title: 'Картины падают', reveal: yes('В июле 1919 года картины стали срываться со стен «по непонятным причинам»: упали Милиоти, Боткин, четыре эскиза Головина.', at('ternovets1977', 'с. 123—124')) },
    { id: 'muhina', item: 'psyche-4', title: 'Гостья к Майолю', reveal: yes('13 июля 1919 года в музей зашла скульптор Вера Мухина: смотрела бронзы Майоля и футуристов.', at('ternovets1977', 'с. 123')) },
    { id: 'chehov-vnizu', item: 'kotelok', title: 'Чехов на первом этаже', reveal: yes('После общежития внизу сменялись учреждения, а к 1923 году там поселился музей Чехова, гостя Саввы Морозова.', at('ternovets1977', 'с. 123')) },
  ],
  horizon: { then: yes('Музей открыт меньше месяца, а его уже хотят разделить: хранители и отдел изобразительных искусств спорят в комиссии.', at('ternovets1977', 'с. 123')), today: TODAY },
  sametime: [
    { id: 'sosedi', date: '1919-07-10', place: 'Москва, Пречистенка, 21', line: yes('Через месяц в большую комнату внизу начнут складывать картины, купленные отделом у новых художников.', at('ternovets1977', 'с. 123')) },
    { id: 'uehal', date: '1919-05-03', place: 'Москва', line: yes('«До сих пор нет Ивана Абрамовича»: Морозов с семьёй уехал за границу.', at('ternovets1977', 'с. 122—123')) },
    { id: 'stupeni', date: '1918', place: 'Москва', line: yes('Вышли «Ступени» Кандинского: книгу издал тот самый отдел, от имени которого он пришёл сюда.', at('kandinsky1918', 'титульный лист')) },
  ],
  sound: [{ id: 'steps', space: '*', gain: 0.25, note: ours('Ваши шаги по паркету.', 'Звук наш.') }],
  sources: SOURCES, people: peopleOfJune(TAB, STOVE), clutter: clutter(), view: 'street',
  weather: { cover: 0.25, wind: { k: 0.15 }, snow: false, note: ours('Светлое летнее утро.', 'День не назван: приход художников записан 13 июня 1919 года как случившийся за последний месяц. Дата и погода условные.', at('ternovets1977', 'с. 123')) },
  gaps: [...GAPS, 'Какие именно картины отобрали художники, дневник не говорит.'],
};
