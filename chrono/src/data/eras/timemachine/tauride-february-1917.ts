/* Петроград, Таврический дворец, 27 февраля (12 марта) 1917 года, около полуночи: первый вечер революции. Государственная дума
   распущена указом, но её депутаты не разошлись: в правом крыле дворца, в кабинете председателя, заседает Временный комитет членов
   Думы (Родзянко, Милюков, Шульгин, Керенский и другие); в левом крыле, в комнатах бюджетной комиссии, с 9 часов вечера идёт первое
   заседание Петроградского Совета рабочих депутатов (Чхеидзе, Скобелев, Суханов), который тут же назовёт себя Советом рабочих
   и солдатских депутатов. Между крыльями — Екатерининский зал, забитый солдатами с винтовками; одни ужинают хлебом, селёдкой и
   чаем, другие уже спят. Около полуночи Милюков выходит из кабинета Родзянко: «Состоялось решение, — мы берем власть...» В одном
   здании рождаются две власти — «двоевластие», как назовёт это Родзянко. Здание то же, что в сценах tauride-duma-1906 и
   constituent-1918: меры зала заседаний, хор, Екатерининского зала, двора и улицы взяты оттуда. Рамка — Историко-культурный стандарт
   (Великая российская революция); факты без оценок; даты в двух стилях; насилие не изображается: аресты и стрельба в городе — только
   в подписях и в «В это же время».

   Источники, прочитанные 23 декабря 2026 года по страницам archive.org (V — слова прочитаны на странице издания):
   Н. Суханов, «Записки о революции», кн. 1 (Пб.: Гржебин, 1919), с. 70—111 — очевидец, член литературной комиссии Совета (с. 102 и
   107 сверены по снимкам листов 107 и 112); В. В. Шульгин, «Дни» (Л.: Прибой, 1925), с. 111—123, 131 — член Временного комитета, и
   примечания С. Пионтковского (с. 214—216: тексты воззваний Комитета); М. В. Родзянко, «Государственная Дума и февральская 1917 года
   революция» (Архив русской революции, т. VI. Берлин, 1922), с. 58—59, 63, 66 (с. 63 сверена по снимку листа 68); П. Н. Милюков,
   «История второй русской революции», т. 1, вып. 1 (1919), с. 24—26; A. Kerensky, «The Catastrophe» (New York, 1927), p. 15—19;
   З. Гиппиус, «Синяя книга» (Белград, 1929), с. 79—84 — дневник, в двух шагах от дворца, на Сергиевской; Н. Авдеев, «Революция 1917
   года: хроника событий», т. 1 (М.; Пг., 1923), с. 39—43 (отметка S); G. Buchanan, «My Mission to Russia», vol. 2 (1923), p. 61—63.

   Расхождения (gaps): арест Щегловитова — пять рассказов; номер комнаты Совета (12 у Суханова, 13 у Керенского) и место первого
   заседания (зал заседаний у Милюкова); час открытия (7 вечера по воззванию, «ровно в 9» у Суханова). Лица В. В. Шульгина,
   Н. С. Чхеидзе, М. И. Скобелева, Н. Н. Суханова, К. А. Гвоздева и А. И. Коновалова — из записей полосы «Портреты» (likeness.ts);
   лица Родзянко, Милюкова, Керенского и прочих свои, ни с кого не списаны. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the plan: x east, z south, y up; −z is north, towards the Shpalernaya (the palace's front faces the street) ————
   The hall of sittings (the «Белый зал», the former winter garden) lies south; north of it, behind the chairman's tribune, the
   Catherine hall; then the dome's block, the portico, the court, the railing, the street — the measures of tauride-duma-1906.
   New here: the two wings at the ends of the Catherine hall. Who enters from the court faces south: the right wing is west (−x), the
   Duma's (Sukhanov: «правое крыло… резиденцией Временного Комитета», p. 81); the left wing east (+x), the Soviet's, in the budget
   commission's rooms 11—13 (p. 92—93). And the ministers' pavilion, «a separate building… connected by a glass-roofed passage with
   the main hall» (Kerensky, p. 18). Where the wings and the pavilion stand and their measures are ours (fabric.reconstructed). */
const X0 = -17, X1 = 17, Z0 = -10, Z1 = 16, H = 12.5;           // the hall of sittings
const GZ = 11.6, GF = 5.2;                                       // the gallery (хоры): its front, its floor
const EX0 = -30, EX1 = 30, EZ0 = -26, EZ1 = -10.6, EH = 12;      // the Catherine hall
const FZ = -40;                                                  // the palace's front on the court
const CZ0 = -91, CZ1 = FZ - 1.2;                                 // the court
const RZ = -92.5;                                                // the railing on the street
const SZ0 = -114, SZ1 = -94;                                     // the Shpalernaya
const C: [number, number] = [0, -6.4];                           // the centre of the amphitheatre's rows
const DZ = -18.3;                                                // the axis of the Catherine hall: the doors to the wings
const WX0 = -52, WP = -40.5, WX1 = -30.6, WZ0 = -25, WZ1 = -11.6, WH = 6.4;   // the right wing: Rodzianko's room | the vice-chairman's
const SX0 = 30.6, SX1 = 50, SH = 6.8;                                          // the left wing: the Soviet (the same z)
const PX0 = -34, PX1 = -24, PZ0 = -5, PZ1 = 5, PH = 4.6, PAZ = -0.6;           // the ministers' pavilion and its passage's axis

const WALL = 0xd6cab2, CREAM = 0xd2c6ae, OAKT = 0x5a3a24, GILT_T = 0xc9a24a, GREEN = 0x3e5a3a, FRONT = 0xe9e4d6, ROOMW = 0xcfc3a8;
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const r2 = (v: number) => Math.round(v * 100) / 100;
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

/** a wall along z at x, from z0 to z1, with tall windows every `bay` metres */
function windowWallZ(x: number, z0: number, z1: number, height: number, thick: number, bay: number, ww: number, sill: number, top: number, tint = WALL): FabricPart[] {
  const out: FabricPart[] = [];
  const n = Math.floor((z1 - z0) / bay);
  const first = z0 + ((z1 - z0) - (n - 1) * bay) / 2;
  let cursor = z0;
  for (let i = 0; i < n; i++) {
    const c = first + i * bay, a = c - ww / 2, b = c + ww / 2;
    out.push(box(x, 0, (cursor + a) / 2, thick, height, a - cursor, 'plaster', tint));
    out.push(box(x, 0, c, thick, sill, ww, 'plaster', tint), box(x, top, c, thick, height - top, ww, 'plaster', tint));
    out.push(box(x, sill, c, 0.06, top - sill, ww, 'glass', undefined, 0.2));
    for (let k = 1; k < 4; k++) out.push(box(x, sill + ((top - sill) * k) / 4, c, 0.1, 0.06, ww, 'plaster', 0xe6dcc6));
    cursor = b;
  }
  out.push(box(x, 0, (cursor + z1) / 2, thick, height, z1 - cursor, 'plaster', tint));
  return out;
}
/** the same along x at z */
function windowWallX(z: number, x0: number, x1: number, height: number, thick: number, bay: number, ww: number, sill: number, top: number, tint = WALL): FabricPart[] {
  const out: FabricPart[] = [];
  const n = Math.floor((x1 - x0) / bay);
  const first = x0 + ((x1 - x0) - (n - 1) * bay) / 2;
  let cursor = x0;
  for (let i = 0; i < n; i++) {
    const c = first + i * bay, a = c - ww / 2, b = c + ww / 2;
    out.push(box((cursor + a) / 2, 0, z, a - cursor, height, thick, 'plaster', tint));
    out.push(box(c, 0, z, ww, sill, thick, 'plaster', tint), box(c, top, z, ww, height - top, thick, 'plaster', tint));
    out.push(box(c, sill, z, ww, top - sill, 0.06, 'glass', undefined, 0.2));
    for (let k = 1; k < 4; k++) out.push(box(c, sill + ((top - sill) * k) / 4, z, ww, 0.06, 0.1, 'plaster', 0xe6dcc6));
    cursor = b;
  }
  out.push(box((cursor + x1) / 2, 0, z, x1 - cursor, height, thick, 'plaster', tint));
  return out;
}
/** a wall along z at x with one doorway (centre dz, width dw, height dh) and its oak casing */
function doorWallZ(x: number, z0: number, z1: number, height: number, thick: number, dz: number, dw: number, dh: number, tint = WALL): FabricPart[] {
  return [
    box(x, 0, (z0 + dz - dw / 2) / 2, thick, height, dz - dw / 2 - z0, 'plaster', tint),
    box(x, 0, (dz + dw / 2 + z1) / 2, thick, height, z1 - dz - dw / 2, 'plaster', tint),
    box(x, dh, dz, thick, height - dh, dw, 'plaster', tint),
    ...[-1, 1].map((s) => box(x, 0, dz + s * (dw / 2 + 0.08), thick + 0.12, dh + 0.1, 0.16, 'oak', OAKT)),
    box(x, dh, dz, thick + 0.12, 0.18, dw + 0.32, 'oak', OAKT),
  ];
}

/* ———— the rows of the hall of sittings: as in 1906 and 1918 (arcs of desks round C, three aisles) ———— */
const RADII = [4.6, 6.05, 7.5, 8.95, 10.4, 11.85, 13.3, 14.75];
const AISLES = [0, 42, -42];
interface Seat { x: number; z: number; turn: number; row: number; deg: number }
const SEATS: Seat[] = RADII.flatMap((r, row) => {
  const out: Seat[] = [];
  const step = (0.98 / r) * (180 / Math.PI);
  for (let deg = -78; deg <= 78; deg += step) {
    if (AISLES.some((a) => Math.abs(deg - a) < 2.6 * (6 / r) + 1.1)) continue;
    const a = (deg * Math.PI) / 180, x = C[0] + Math.sin(a) * (r + 0.55), z = C[1] + Math.cos(a) * (r + 0.55);
    if (Math.abs(x) > 16.1 || z > GZ - 0.6) continue;
    out.push({ x: r2(x), z: r2(z), turn: r2(facing([x, z], C)), row, deg });
  }
  return out;
});
function rows(): FabricPart[] {
  const out: FabricPart[] = [];
  for (const s of SEATS) {
    const a = (s.deg * Math.PI) / 180, dx = Math.sin(a), dz = Math.cos(a);
    out.push(box(r2(s.x - dx * 0.55), 0, r2(s.z - dz * 0.55), 0.94, 0.74, 0.38, 'oak', OAKT, undefined, s.turn));
    out.push(box(r2(s.x - dx * 0.55), 0.74, r2(s.z - dz * 0.55), 0.98, 0.03, 0.44, 'oak', 0x3e2616, undefined, s.turn));
    out.push(box(r2(s.x + dx * 0.06), 0, r2(s.z + dz * 0.06), 0.56, 0.44, 0.5, 'cloth', 0x7a2a26, undefined, s.turn));
    out.push(box(r2(s.x + dx * 0.32), 0.44, r2(s.z + dz * 0.32), 0.56, 0.52, 0.08, 'cloth', 0x7a2a26, undefined, s.turn));
  }
  return out;
}
const TRIB = { x0: -3, x1: 3, z0: Z0, z1: -7.3, h: 2.0 };
const MBOX = { x0: -15.6, x1: -8.2, z0: Z0, z1: -6.6, h: 1.1 };
const SBOX = { x0: 8.2, x1: 15.6, z0: Z0, z1: -6.6, h: 1.1 };
function presidium(): FabricPart[] {
  const out: FabricPart[] = [];
  out.push(box(0, 0, (TRIB.z0 + TRIB.z1) / 2, TRIB.x1 - TRIB.x0, TRIB.h, TRIB.z1 - TRIB.z0, 'oak', OAKT));
  out.push(box(0, 0, TRIB.z1 + 0.3, TRIB.x1 - TRIB.x0 - 0.6, TRIB.h * 0.5, 0.6, 'oak', 0x4a2e1c));
  out.push(box(0, TRIB.h, -7.75, 3.4, 0.82, 0.7, 'oak', 0x3e2616), box(0, TRIB.h + 0.82, -7.75, 3.5, 0.03, 0.76, 'cloth', GREEN));
  out.push(box(0, TRIB.h, -9.0, 0.8, 0.5, 0.7, 'cloth', 0x7a2a26), box(0, TRIB.h + 0.5, -9.4, 0.8, 1.3, 0.12, 'cloth', 0x7a2a26), box(0, TRIB.h + 1.8, -9.4, 0.9, 0.08, 0.16, 'gilt', GILT_T));
  out.push(box(0, 0, Z0 - 0.15, 9, 7.6, 0.3, 'plaster', CREAM), box(0, 7.6, Z0 - 0.12, 9.4, 0.3, 0.36, 'gilt', GILT_T));
  out.push(box(0, 3.6, Z0 + 0.03, 3.2, 3.6, 0.04, 'cloth', 0x6a2a26), box(0, 7.2, Z0 + 0.05, 3.6, 0.2, 0.06, 'gilt', GILT_T));
  out.push(box(0, 0, -6.55, 1.5, 1.2, 0.9, 'oak', OAKT), box(0, 1.2, -6.55, 1.6, 0.05, 1.0, 'oak', 0x3e2616));
  out.push(box(0, 0, -5.35, 5.6, 0.75, 0.95, 'oak', OAKT), box(0, 0.75, -5.35, 5.7, 0.03, 1.0, 'cloth', GREEN));
  for (const b of [MBOX, SBOX]) {
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    out.push(box(cx, 0, cz, b.x1 - b.x0, b.h, b.z1 - b.z0, 'oak', 0x4a2e1c));
    out.push({ kind: 'colonnade', at: [cx, b.h, b.z1 - 0.1], size: [b.x1 - b.x0, 0.85, 0.06], count: 18, order: 'post', material: 'oak', tint: 0xeee8da });
    out.push(box(cx, b.h + 0.85, b.z1 - 0.1, b.x1 - b.x0, 0.07, 0.16, 'gilt', GILT_T));
    out.push({ kind: 'stair', at: [b.x0 < 0 ? b.x1 + 0.5 : b.x0 - 0.5, 0, -8.2], size: [0.9, b.h, 1.0], count: 4, material: 'oak', tint: 0x4a2e1c });
  }
  return out;
}
function gallery(): FabricPart[] {
  const out: FabricPart[] = [];
  out.push(box(0, GF - 0.35, (GZ + Z1) / 2, X1 - X0, 0.35, Z1 - GZ, 'plaster', 0xdcd2bc));
  out.push(box(0, GF, (GZ + Z1) / 2 + 0.3, X1 - X0 - 0.4, 0.02, Z1 - GZ - 0.6, 'parquet'));
  out.push({ kind: 'colonnade', at: [0, -0.32, GZ + 0.35], size: [X1 - X0 - 1.2, GF - 0.03, 0.55], count: 10, order: 'ionic', material: 'plaster', tint: 0xe2d8c2 });
  out.push({ kind: 'colonnade', at: [0, GF, GZ + 0.1], size: [X1 - X0 - 0.4, 0.95, 0.07], count: 46, order: 'post', material: 'plaster', tint: 0xe2d8c2 });
  out.push(box(0, GF + 0.95, GZ + 0.1, X1 - X0 - 0.4, 0.08, 0.22, 'oak', OAKT));
  for (let k = 0; k < 3; k++) {
    const z = GZ + 1.0 + k * 1.05, y = GF + k * 0.3;
    if (k) out.push(box(0, GF, z, X1 - X0 - 0.6, k * 0.3, 1.05, 'oak', 0x4a2e1c));
    out.push(box(1.5, y, z + 0.1, 26, 0.44, 0.4, 'cloth', 0x6a2a26), box(1.5, y + 0.44, z + 0.34, 26, 0.45, 0.06, 'oak', OAKT));
  }
  out.push({ kind: 'stair', at: [16.0, 0, GZ - 4.2], size: [1.6, GF, 4.0], count: 18, material: 'oak', tint: 0x4a2e1c, turn: 180 });
  return out;
}
function railing(): FabricPart[] {
  const out: FabricPart[] = [];
  for (const [a, b] of [[-62, -4.2], [4.2, 62]] as const) {
    out.push(box((a + b) / 2, 0, RZ, b - a, 0.6, 0.6, 'stone', 0xb8b0a2));
    out.push({ kind: 'colonnade', at: [(a + b) / 2, 0.6, RZ], size: [b - a, 2.4, 0.04], count: Math.round((b - a) / 0.16), order: 'post', material: 'iron', tint: 0x1e1f20 });
    out.push(box((a + b) / 2, 2.9, RZ, b - a, 0.06, 0.08, 'iron', 0x1e1f20));
    for (let x = a; x <= b + 0.01; x += (b - a) / 6) out.push(box(r2(x), 0, RZ, 0.9, 3.4, 0.9, 'stone', 0xd6cfc0));
  }
  for (const s of [-1, 1]) out.push(box(s * 4.6, 0, RZ, 1.2, 4.6, 1.2, 'stone', 0xd6cfc0), box(s * 4.6, 4.6, RZ, 1.5, 0.4, 1.5, 'stone', 0xe6e0d2));
  for (const s of [-1, 1]) out.push(box(s * 3.6, 0, RZ + 1.6, 0.06, 2.6, 2.0, 'iron', 0x1e1f20, undefined, s * 20));
  return out;
}

/* ———— the right wing: Rodzianko's great room (west of the partition) and the vice-chairman's room with its telephone (east) ————
   Sukhanov: «Огромная, слабо освещенная комната была почти пуста», with «комфортабельных креслах, недалеко от входа» and two or three
   deputies «вдали за столом» (p. 82); the vice-chairman's room next to it, «за письменным столом, на котором стоял телефон и были
   письменные принадлежности» (p. 103). Their furniture and its places are ours */
const RD = { x: -49.6, z: DZ };                                   // Rodzianko's desk
const KT = { x: -45.2, z: DZ, l: 4.2, d: 1.5 };                   // the committee's table
const WD = { x: -34.6, z: -21.6 };                                // the vice-chairman's writing desk
function rightWing(): FabricPart[] {
  const out: FabricPart[] = [];
  const cx = (WX0 + WX1) / 2, cz = (WZ0 + WZ1) / 2;
  out.push(box(cx, -0.06, cz, WX1 - WX0, 0.06, WZ1 - WZ0, 'parquet'));
  out.push(box(cx, WH, cz, WX1 - WX0 + 0.6, 0.3, WZ1 - WZ0 + 0.6, 'plaster', 0xe0d6c0));
  out.push(...windowWallX(WZ1 + 0.3, WX0, WX1, WH, 0.6, 3.2, 1.7, 0.8, 5.0, ROOMW));
  out.push(box(cx, 0, WZ0 - 0.3, WX1 - WX0, WH, 0.6, 'plaster', ROOMW));
  out.push(...windowWallZ(WX0 - 0.3, WZ0, WZ1, WH, 0.6, 3.4, 1.7, 0.8, 5.0, ROOMW));
  out.push(...doorWallZ(WP, WZ0, WZ1, WH, 0.3, DZ + 0.4, 5.6, 3.9, ROOMW));
  /* wainscot and cornice */
  for (const z of [WZ0 + 0.02, WZ1 - 0.02]) out.push(box(cx, 0, z, WX1 - WX0, 1.0, 0.04, 'oak', 0x6a4a30), box(cx, WH - 0.35, z, WX1 - WX0, 0.35, 0.12, 'plaster', 0xbfb298));
  /* the roof over the wing */
  out.push({ kind: 'gable', at: [cx, WH + 0.3, cz], size: [WX1 - WX0 + 1.4, 2.4, WZ1 - WZ0 + 1.4], material: 'iron', tint: 0x5a645e });
  /* Rodzianko's desk with its green cloth and his armchair, back to the west windows */
  out.push(box(RD.x, 0, RD.z, 1.0, 0.76, 2.4, 'oak', OAKT), box(RD.x, 0.76, RD.z, 1.08, 0.03, 2.5, 'cloth', GREEN));
  out.push(box(RD.x - 1.0, 0, RD.z, 0.7, 0.48, 0.7, 'cloth', 0x5a2a28), box(RD.x - 1.35, 0.48, RD.z, 0.12, 0.8, 0.7, 'cloth', 0x5a2a28));
  /* the committee's long table and its chairs */
  out.push(box(KT.x, 0, KT.z, KT.l, 0.75, KT.d, 'oak', OAKT), box(KT.x, 0.75, KT.z, KT.l + 0.1, 0.03, KT.d + 0.1, 'cloth', GREEN));
  for (const dx of [-1.4, 0, 1.4]) for (const s of [-1, 1]) {
    const z = KT.z + s * (KT.d / 2 + 0.45);
    out.push(box(KT.x + dx, 0, z, 0.5, 0.46, 0.48, 'cloth', 0x5a2a28), box(KT.x + dx, 0.46, z + s * 0.22, 0.5, 0.52, 0.06, 'oak', OAKT));
  }
  /* the comfortable armchairs near the entrance, a sofa on the north wall */
  for (const [x, z, t] of [[-42.2, -13.2, 200], [-42.2, -23.4, -20], [-43.6, -23.6, 10]] as const)
    out.push(box(x, 0, z, 0.8, 0.45, 0.8, 'cloth', 0x6a3a30, undefined, t), box(x, 0.45, z + (z > -18 ? 0.36 : -0.36), 0.8, 0.5, 0.12, 'cloth', 0x6a3a30, undefined, t));
  out.push(box(-47.4, 0, WZ0 + 0.55, 2.6, 0.44, 0.8, 'cloth', 0x4a3a32), box(-47.4, 0.44, WZ0 + 0.2, 2.6, 0.55, 0.16, 'cloth', 0x4a3a32));
  /* the vice-chairman's desk (the telephone stands on it), chairs round it for the literary commission */
  out.push(box(WD.x, 0, WD.z, 2.0, 0.76, 1.0, 'oak', OAKT), box(WD.x, 0.76, WD.z, 2.1, 0.03, 1.06, 'cloth', GREEN));
  for (const [x, z] of [[WD.x - 0.6, WD.z + 0.85], [WD.x + 0.6, WD.z + 0.85], [WD.x - 1.35, WD.z], [WD.x + 1.35, WD.z]] as const)
    out.push(box(x, 0, z, 0.5, 0.46, 0.48, 'cloth', 0x5a2a28));
  out.push(box(-38.0, 0, WZ0 + 0.45, 1.4, 1.9, 0.5, 'oak', 0x4a2e1c));       // a cupboard
  return out;
}

/* ———— the left wing: the budget commission's room 12, «огромной по размерам», where «почти во всю величину комнаты, „покоем“, был
   расположен крытый сукном стол, перед которым стояли кресла», and people sat «на досках, положенных на что попало, вдоль стен»
   (Sukhanov, p. 93). The mandate table of room 11 is set by its door (p. 93: rooms 11 and 12 are one space here — ours) ———— */
const PT = { head: 47.2, x0: 37.0, zl: -22.2, zr: -14.4, d: 1.1 };   // the table «покоем»: its head along z, its legs along x
const STOOL: [number, number] = [40.6, DZ];
function leftWing(): FabricPart[] {
  const out: FabricPart[] = [];
  const cx = (SX0 + SX1) / 2, cz = (WZ0 + WZ1) / 2;
  out.push(box(cx, -0.06, cz, SX1 - SX0, 0.06, WZ1 - WZ0, 'parquet'));
  out.push(box(cx, SH, cz, SX1 - SX0 + 0.6, 0.3, WZ1 - WZ0 + 0.6, 'plaster', 0xe0d6c0));
  out.push(...windowWallX(WZ1 + 0.3, SX0, SX1, SH, 0.6, 3.2, 1.7, 0.8, 5.4, ROOMW));
  out.push(box(cx, 0, WZ0 - 0.3, SX1 - SX0, SH, 0.6, 'plaster', ROOMW));
  out.push(...windowWallZ(SX1 + 0.3, WZ0, WZ1, SH, 0.6, 3.4, 1.7, 0.8, 5.4, ROOMW));
  for (const z of [WZ0 + 0.02, WZ1 - 0.02]) out.push(box(cx, 0, z, SX1 - SX0, 1.0, 0.04, 'oak', 0x6a4a30), box(cx, SH - 0.35, z, SX1 - SX0, 0.35, 0.12, 'plaster', 0xbfb298));
  out.push({ kind: 'gable', at: [cx, SH + 0.3, cz], size: [SX1 - SX0 + 1.4, 2.4, WZ1 - WZ0 + 1.4], material: 'iron', tint: 0x5a645e });
  /* the table «покоем» under green cloth: the head and the two legs */
  out.push(box(PT.head, 0, (PT.zl + PT.zr) / 2, PT.d, 0.75, PT.zr - PT.zl + PT.d, 'oak', OAKT), box(PT.head, 0.75, (PT.zl + PT.zr) / 2, PT.d + 0.1, 0.03, PT.zr - PT.zl + PT.d + 0.1, 'cloth', GREEN));
  for (const z of [PT.zl, PT.zr]) {
    const l = PT.head - PT.d / 2 - PT.x0;
    out.push(box(PT.x0 + l / 2, 0, z, l, 0.75, PT.d, 'oak', OAKT), box(PT.x0 + l / 2, 0.75, z, l + 0.05, 0.03, PT.d + 0.1, 'cloth', GREEN));
  }
  /* the armchairs before the table: outside both legs, and behind its head (the presidium) */
  for (let x = PT.x0 + 0.6; x < PT.head - 0.8; x += 1.0) for (const [z, s] of [[PT.zl - 0.95, -1], [PT.zr + 0.95, 1], [PT.zl + 0.95, 1], [PT.zr - 0.95, -1]] as const) {
    out.push(box(r2(x), 0, z, 0.56, 0.44, 0.52, 'cloth', 0x6a2a26), box(r2(x), 0.44, z + s * 0.24, 0.56, 0.5, 0.08, 'cloth', 0x6a2a26));
  }
  for (let z = PT.zl + 0.4; z < PT.zr; z += 1.1) out.push(box(PT.head + 0.95, 0, r2(z), 0.52, 0.44, 0.56, 'cloth', 0x6a2a26), box(PT.head + 1.2, 0.44, r2(z), 0.08, 0.5, 0.56, 'cloth', 0x6a2a26));
  /* the boards laid on whatever there was along the long walls: on boxes and stools */
  for (const z of [WZ0 + 0.55, WZ1 - 0.55]) {
    out.push(box(41, 0.44, z, 15, 0.05, 0.34, 'board', 0x8a6a48));
    for (let x = 34.2; x <= 48; x += 2.3) out.push(box(r2(x), 0, z, 0.5, 0.44, 0.4, 'board', 0x6a5034));
  }
  /* the stool in the middle of the «покой», where the soldiers' delegates stand to speak */
  out.push(box(STOOL[0], 0, STOOL[1], 0.42, 0.45, 0.42, 'oak', 0x6a4a30));
  /* the mandate table by the door (room 11's), and a coat-rack */
  out.push(box(33.2, 0, -13.1, 1.8, 0.75, 0.8, 'oak', OAKT), box(33.2, 0.75, -13.1, 1.9, 0.03, 0.86, 'cloth', GREEN));
  return out;
}

/* ———— the ministers' pavilion and the glass-roofed passage from the hall of sittings (Kerensky, p. 18) ———— */
function pavilion(): FabricPart[] {
  const out: FabricPart[] = [];
  const cx = (PX0 + PX1) / 2, cz = (PZ0 + PZ1) / 2;
  out.push(box(cx, -0.06, cz, PX1 - PX0, 0.06, PZ1 - PZ0, 'parquet'));
  out.push(box(cx, PH, cz, PX1 - PX0 + 0.6, 0.3, PZ1 - PZ0 + 0.6, 'plaster', 0xe0d6c0));
  out.push(...windowWallX(PZ0 - 0.3, PX0, PX1, PH, 0.5, 3.0, 1.5, 0.8, 3.7, FRONT), ...windowWallX(PZ1 + 0.3, PX0, PX1, PH, 0.5, 3.0, 1.5, 0.8, 3.7, FRONT));
  out.push(...windowWallZ(PX0 - 0.25, PZ0, PZ1, PH, 0.5, 3.0, 1.5, 0.8, 3.7, FRONT));
  out.push(...doorWallZ(PX1 + 0.25, PZ0, PZ1, PH, 0.5, PAZ, 1.8, 2.8, FRONT));
  out.push({ kind: 'gable', at: [cx, PH + 0.3, cz], size: [PX1 - PX0 + 1.2, 2.0, PZ1 - PZ0 + 1.2], material: 'iron', tint: 0x5a645e });
  /* the passage: a floor, glass sides on low walls, a glass roof on iron ribs */
  const pl = X0 - 0.6 - (PX1 + 0.5), px = (PX1 + 0.5 + X0 - 0.6) / 2;
  out.push(box(px, -0.05, PAZ, pl, 0.05, 2.6, 'parquet'));
  for (const s of [-1, 1]) out.push(box(px, 0, PAZ + s * 1.3, pl, 0.8, 0.2, 'plaster', FRONT), box(px, 0.8, PAZ + s * 1.3, pl, 2.4, 0.05, 'glass', undefined, 0.15));
  out.push(box(px, 3.2, PAZ, pl, 0.04, 2.8, 'glass', undefined, 0.15));
  for (let i = 0; i <= 4; i++) out.push(box(PX1 + 0.5 + (pl * i) / 4, 0.8, PAZ, 0.08, 2.44, 2.8, 'iron', 0x2a2c2c));
  /* the comfortable rooms: armchairs, a sofa, a table with a lamp */
  out.push(box(-30.6, 0, 1.4, 1.4, 0.72, 0.9, 'oak', OAKT), box(-30.6, 0.72, 1.4, 1.5, 0.03, 1.0, 'cloth', 0x4a3a52));
  for (const [x, z, t] of [[-29.2, 2.4, 160], [-32.0, 2.0, 120], [-28.4, -2.6, 20]] as const)
    out.push(box(x, 0, z, 0.8, 0.45, 0.8, 'cloth', 0x5a4a62, undefined, t));
  out.push(box(-33.2, 0, -2.2, 0.8, 0.44, 2.4, 'cloth', 0x4a3a52), box(-33.55, 0.44, -2.2, 0.16, 0.55, 2.4, 'cloth', 0x4a3a52));
  return out;
}

/* ———— the Catherine hall's night: soldiers' rifles stacked «в козла» (three upright, butts apart), crates and sacks of flour ———— */
const STACKS: [number, number][] = [[-22.6, -18.9], [-13.4, -17.6], [-6.8, -19.0], [11.6, -17.4], [19.2, -19.1], [24.6, -17.6], [-16.4, -12.4], [16.0, -24.4]];
function stacks(): FabricPart[] {
  const out: FabricPart[] = [];
  for (const [x, z] of STACKS) for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + x;
    const px = r2(x + Math.cos(a) * 0.09), pz = r2(z + Math.sin(a) * 0.09);
    out.push(box(px, 0, pz, 0.05, 0.75, 0.07, 'timber', 0x4a3220), box(px, 0.75, pz, 0.035, 0.55, 0.035, 'iron', 0x2a2a2a), box(px, 1.3, pz, 0.016, 0.42, 0.016, 'iron', 0x8a8c8e));
  }
  return out;
}

const fabric: FabricPart[] = [
  /* the ground: snow trodden in the court; the street (snow and mud underfoot: Sukhanov, p. 103 — «грязь смешивалась со снегом») */
  box(0, -0.11, -60, 300, 0.08, 220, 'snow', 0xe6eaee),
  box(0, -0.04, (CZ0 + CZ1) / 2, 76, 0.04, CZ1 - CZ0, 'snow', 0xc8cdd2),
  ...[-1, 1].map((s) => box(s * 21, -0.02, -66, 26, 0.04, 36, 'snow', 0xe9edf1)),
  box(0, -0.06, (SZ0 + SZ1) / 2, 300, 0.06, SZ1 - SZ0, 'snow', 0xb8bdc2),
  /* the hall of sittings */
  box(0, -0.06, (Z0 + Z1) / 2, X1 - X0, 0.06, Z1 - Z0, 'parquet'),
  box(0, -0.06, (EZ1 + Z0) / 2, EX1 - EX0, 0.06, Z0 - EZ1 + 0.6, 'parquet'),
  ...AISLES.map((a) => {
    const rad = (a * Math.PI) / 180, L = 15.5;
    return box(r2(C[0] + Math.sin(rad) * (4.2 + L / 2)), 0.004, r2(C[1] + Math.cos(rad) * (4.2 + L / 2)), 1.3, 0.01, L, 'cloth', 0x6a2a26, undefined, a);
  }),
  box(0, H, (Z0 + Z1) / 2, X1 - X0 + 0.8, 0.4, Z1 - Z0 + 0.6, 'plaster', 0xe2d8c2),
  box(0, H - 0.04, (Z0 + Z1) / 2, 16, 0.06, 14, 'glass', undefined, 0.5),
  ...Array.from({ length: 7 }, (_, i) => box(-8 + i * (16 / 6), H - 0.12, (Z0 + Z1) / 2, 0.14, 0.14, 14, 'plaster', 0xcbbfa6)),
  ...[Z0 + 0.15, Z1 - 0.15].map((z) => box(0, H - 0.55, z, X1 - X0, 0.55, 0.3, 'plaster', 0xcbbfa6)),
  ...[X0 + 0.15, X1 - 0.15].map((x) => box(x, H - 0.55, (Z0 + Z1) / 2, 0.3, 0.55, Z1 - Z0, 'plaster', 0xcbbfa6)),
  ...windowWallZ(X0 - 0.3, Z0, Z1, H, 0.6, 3.6, 2.2, 0.5, 10.6),
  ...windowWallZ(X1 + 0.3, Z0, Z1, H, 0.6, 3.6, 2.2, 0.5, 10.6),
  box(0, 0, Z1 + 0.3, X1 - X0 + 1.2, H, 0.6, 'plaster', WALL),
  ...[-9, 0, 9].map((x) => box(x, GF + 1.4, Z1 - 0.02, 2.4, 4.6, 0.06, 'glass', undefined, 0.2)),
  ...[[-16.4, -4.6], [4.6, 16.4]].map(([a, b]) => ({ kind: 'colonnade', at: [(a! + b!) / 2, -0.44, Z0 - 0.3], size: [b! - a!, 10.04, 0.8], count: 4, order: 'ionic', material: 'plaster', tint: 0xe2d8c2 } as FabricPart)),
  box(0, 9.6, Z0 - 0.3, X1 - X0, H - 9.6, 0.9, 'plaster', WALL),
  ...presidium(), ...rows(), ...gallery(),

  /* the Catherine hall: two rows of columns along its length; its end walls open, each by one door, into the wings */
  box((EX0 + EX1) / 2, -0.06, (EZ0 + EZ1) / 2, EX1 - EX0, 0.06, EZ1 - EZ0, 'parquet'),
  box((EX0 + EX1) / 2, EH, (EZ0 + EZ1) / 2, EX1 - EX0 + 0.8, 0.4, EZ1 - EZ0 + 0.6, 'plaster', 0xe2d8c2),
  ...[-14.6, -22.0].map((z) => ({ kind: 'colonnade', at: [0, -0.5, z], size: [EX1 - EX0 - 2, EH - 0.1, 0.9], count: 18, order: 'ionic', material: 'plaster', tint: 0xe6dcc6 } as FabricPart)),
  ...doorWallZ(EX0 - 0.3, EZ0, EZ1, EH, 0.6, DZ, 2.6, 4.4),
  ...doorWallZ(EX1 + 0.3, EZ0, EZ1, EH, 0.6, DZ, 2.6, 4.4),
  box(-17.5, 0, EZ0 - 0.3, 25, EH, 0.6, 'plaster', WALL), box(17.5, 0, EZ0 - 0.3, 25, EH, 0.6, 'plaster', WALL),
  box(0, 5.2, EZ0 - 0.3, 10, EH - 5.2, 0.6, 'plaster', WALL),
  box(-23.5, 0, Z0 - 0.3, 13, EH, 0.6, 'plaster', WALL), box(23.5, 0, Z0 - 0.3, 13, EH, 0.6, 'plaster', WALL),
  /* the long table of the vestibule, left of the entrance, where Kerensky gave his orders at dusk (Sukhanov, p. 77) */
  box(7.6, 0, -24.6, 4.6, 0.76, 1.0, 'oak', OAKT), box(7.6, 0.76, -24.6, 4.7, 0.03, 1.06, 'cloth', GREEN),
  ...stacks(),
  /* the dome's block, the portico, the wings that close the court */
  { kind: 'box', at: [0, 0, (FZ + EZ0 - 0.6) / 2], size: [34, 16, EZ0 - 0.6 - FZ], material: 'plaster', tint: FRONT, dress: { style: 'classical', floors: 1, bays: 3, roof: 'flat', plinth: 0.9 } },
  { kind: 'dome', at: [0, 16, (FZ + EZ0) / 2], size: [16, 7, 16], material: 'iron', tint: 0x6a7a6e },
  { kind: 'cylinder', at: [0, 15.6, (FZ + EZ0) / 2], size: [17, 0.8, 17], material: 'plaster', tint: FRONT },
  { kind: 'colonnade', at: [0, 0.9, FZ - 2.6], size: [16, 10.2, 1.0], count: 6, order: 'doric', material: 'plaster', tint: 0xe2d8c2 },
  { kind: 'gable', at: [0, 11.1, FZ - 2.6], size: [18, 3.2, 2.0], material: 'plaster', tint: FRONT },
  { kind: 'stair', at: [0, 0, FZ - 4.2], size: [14, 0.9, 1.8], count: 5, material: 'stone', tint: 0xb8b0a2 },
  ...[-1, 1].map((s) => ({ kind: 'box', at: [s * 32, 0, FZ + 7], size: [30, 11, 13.2], material: 'plaster', tint: FRONT,
    dress: { style: 'classical', floors: 1, bays: 6, roof: 'hip', roofMaterial: 'iron', plinth: 0.8 } } as FabricPart)),
  ...[-1, 1].map((s) => ({ kind: 'box', at: [s * 52, 0, -66], size: [14, 12, 52], material: 'plaster', tint: FRONT,
    dress: { style: 'classical', floors: 2, bays: 10, roof: 'hip', roofMaterial: 'iron', plinth: 0.8 } } as FabricPart)),
  ...rightWing(), ...leftWing(), ...pavilion(),
  ...railing(),
  /* across the Shpalernaya: the street's houses (their fronts are ours) */
  ...[[-88, -60, 4], [-58, -26, 4], [-24, 6, 5], [8, 40, 4], [42, 70, 3], [72, 100, 4]].map(([a, b, fl]) =>
    ({ kind: 'box', at: [(a! + b!) / 2, 0, -124], size: [b! - a! - 0.4, fl! * 4 + 1.2, 14], material: 'plaster', tint: [0xd8c8a0, 0xc8b8a8, 0xb8a888, 0xd0c0b0][Math.abs(a!) % 4],
      dress: { style: 'tenement', floors: fl!, bays: Math.round((b! - a!) / 3.4), roof: 'hip', roofMaterial: 'iron', plinth: 0.6 } } as FabricPart)),
];

/* ———— the crowd: still figures, one draw a kind ———— */
const colOK = (x: number, z: number) => [-14.6, -22.0].every((cz) => Math.abs(z - cz) > 0.9 || Array.from({ length: 18 }, (_, i) => -29 + (i * 58) / 17).every((cx) => Math.abs(x - cx) > 0.8));
/* the Catherine hall: «солдаты с ружьями в руках стояли группами» (Sukhanov, p. 102); a seeded scatter through the nave and between
   the columns, clear of the living figures, the doors and the stacks */
const LIVE_E: [number, number][] = [[-20.6, -17.2], [-19.6, -18.9], [-12.2, -18.8], [-5.0, -24.2], [-2.0, -24.6], [6.4, -23.6], [9.6, -23.6], [3.0, -18.4], [-26.0, -18.3], [26.0, -18.3], [-5.8, -11.4], [0, -25.0]];
const DOORS_E: [number, number][] = [[EX0 + 0.7, DZ], [EX1 - 0.7, DZ], [-5.8, EZ1 - 0.4], [0, EZ0 + 0.7]];
const freeE = (x: number, z: number) => colOK(x, z) && DOORS_E.every(([a, b]) => Math.hypot(x - a, z - b) > 1.8) && LIVE_E.every(([a, b]) => Math.hypot(x - a, z - b) > 1.3) && STACKS.every(([a, b]) => Math.hypot(x - a, z - b) > 0.9)
  && !(Math.abs(x) < 4.5 && z < -24.2) && !(Math.abs(x - 7.6) < 3 && z < -23.6);
const EYE_E: [number, number] = [-25.5, -16.6];
const EKAT_STAND: [number, number, number][] = Array.from({ length: 64 * 16 }, (_, i): [number, number, number] => {
  const gx = i % 64, gz = Math.floor(i / 64);
  const x = r2(EX0 + 1 + gx * 0.9 + (hash1(i * 3.1 + 0.7) - 0.5) * 0.5), z = r2(EZ0 + 1.0 + gz * 0.86 + (hash1(i * 5.7 + 1.3) - 0.5) * 0.4);
  return [x, z, r2(hash1(i * 7.3) * 360)];
}).filter(([x, z], i) => hash1(i * 1.37 + 0.2) < 0.36 && z < EZ1 - 0.5 && freeE(x, z) && Math.hypot(x - EYE_E[0], z - EYE_E[1]) > 3.2
  && !(Math.abs(z - DZ) < 0.7 && x > EYE_E[0] && x < EYE_E[0] + 9));
/* soldiers sitting on crates by their stacks, at supper: «Другие сидели на полу, поставив ружья в козла и ужинали хлебом, селедкой и
   чаем» (p. 102) — on crates here, so that the still figures have a seat */
const SUPPER: [number, number, number, number][] = STACKS.flatMap(([x, z], k) => [0, 1, 2].map((j): [number, number, number, number] => {
  const a = (j / 3) * Math.PI * 2 + k * 1.3, px = r2(x + Math.cos(a) * 1.1), pz = r2(z + Math.sin(a) * 1.1);
  return [px, pz, r2(facing([px, pz], [x, z])), 0.15];
})).filter(([x, z]) => colOK(x, z) && LIVE_E.every(([a, b]) => Math.hypot(x - a, z - b) > 1.0));
/* the living soldiers who sit at supper in the hall (eda-a, spit) sit on boxes too, or they would sit on the air (R-14) */
const SEAT_CRATES: [number, number, number][] = [...SUPPER.map(([x, z, t]): [number, number, number] => [x, z, t]), [-12.2, -18.8, 0], [-19.6, -18.9, 30]];
/* the boxes carried in: «ящики со снарядами, с винтовками, с револьверами, а также ленты для пулеметов» and «куча мешков с мукой» two
   steps from the door (p. 103); their places are ours */
const CRATES: [number, number, number][] = [[-3.4, -25.2, 0], [-2.5, -25.2, 6], [-3.0, -24.5, -4], [3.4, -25.3, 90], [4.2, -24.4, 80], [-26.6, -24.8, 10], [-27.4, -24.8, 0], [27.2, -12.0, 0]];
const CRATES_UP: [number, number, number, number][] = [[-3.0, -25.2, 2, 0.6], [3.6, -25.0, 85, 0.6]];
const SACKS: [number, number, number][] = [[-1.2, -25.3, 0], [-0.5, -25.4, 40], [0.2, -25.3, 80], [-0.9, -24.7, 20], [-0.1, -24.6, 120], [0.8, -24.8, 60]];
/* the hall of sittings: «В большом Белом зале… шел непрерывный митинг» (Shulgin, p. 117): standing in the aisles and before the
   tribune, sitting in the deputies' armchairs; the numbers and places are ours */
const aisle = (deg: number, r: number): [number, number] => { const a = (deg * Math.PI) / 180; return [r2(C[0] + Math.sin(a) * r), r2(C[1] + Math.cos(a) * r)]; };
const ZAL_DOORS: [number, number][] = [[-5.8, Z0 + 0.7], [X0 + 0.7, PAZ]];
const MITING_STAND: [number, number, number][] = [
  ...Array.from({ length: 22 }, (_, i): [number, number, number] => { const d = -70 + i * (140 / 21), p = aisle(d, 3.2 + hash1(i) * 0.6); return [p[0], p[1], r2(facing(p, [0, -8.4]))]; }),
  ...[0, 42, -42].flatMap((a) => [5.4, 7.0, 8.6, 10.2, 11.8, 13.4].map((r, i): [number, number, number] => { const p = aisle(a + (i % 2 ? 1.3 : -1.3), r); return [p[0], p[1], r2(facing(p, [0, -8.4]) + (hash1(r + a) - 0.5) * 30)]; })),
].filter(([x, z]) => ZAL_DOORS.every(([a, b]) => Math.hypot(x - a, z - b) > 1.6) && Math.hypot(x - 1.4, z + 8.4) > 0.8);
const MITING_SIT: [number, number, number][] = SEATS.filter((s) => hash1(s.x * 1.3 + s.z * 2.1) > 0.45).map((s): [number, number, number] => [s.x, s.z, r2(s.turn + (hash1(s.x + s.z) - 0.5) * 30)]);
/* the gallery: the arrested small fry — «Мелкоту… помещали на хорах большого „Белого“ зала» (Sukhanov, p. 102) */
const HORY: [number, number, number, number][] = [0, 1, 2].flatMap((k) => Array.from({ length: 22 }, (_, i): [number, number, number, number] =>
  [r2(-10.6 + i * 1.15 + (hash1(i * 2.1 + k) - 0.5) * 0.2), r2(GZ + 1.15 + k * 1.05), 180 + r2((hash1(i + k * 7) - 0.5) * 40), GF + k * 0.3]))
  .filter((_, n) => hash1(n * 1.9 + 4) > 0.4);
/* the Soviet: deputies in the armchairs and on the boards; a crowd at the west end — «Толпа посторонних уже не держалась у стен, а
   надвинулась на собрание вплотную» (p. 109, of two in the morning) */
/* the committee's other members (twelve in all: Milyukov, p. 25; Gippius, p. 82) at the table and about the room; places ours */
const KOMITET_SIT: [number, number, number][] = [[KT.x - 1.4, KT.z - KT.d / 2 - 0.45, 0], [KT.x + 1.4, KT.z - KT.d / 2 - 0.45, 0], [KT.x - 1.4, KT.z + KT.d / 2 + 0.45, 180], [KT.x, KT.z + KT.d / 2 + 0.45, 180]];
const KOMITET_STAND: [number, number, number][] = [[-47.6, -22.6, 120], [-48.4, -21.8, 200], [-42.6, -14.2, 230], [-43.6, -13.4, 160], [-50.6, -13.8, 120]];
/* in the vice-chairman's room: «В кабинет входили, громко разговаривали, на нас косились, нам мешали» (Sukhanov, p. 106) */
const GOSTI: [number, number, number][] = [[-36.8, -17.6, 200], [-37.6, -16.8, 120], [-33.2, -18.4, 250], [-38.6, -22.4, 30]];
const SOV_LIVE: [number, number][] = [[PT.head + 0.95, -17.2], [PT.head + 0.95, -19.4], [44.0, -15.4], STOOL, [39.2, -20.6], [43.0, PT.zl - 0.95], [41.0, PT.zr + 0.95], [35.4, -17.0], [34.6, -19.6], [33.2, -14.2]];
const freeS = (x: number, z: number) => SOV_LIVE.every(([a, b]) => Math.hypot(x - a, z - b) > 0.5);
const SOV_SIT: [number, number, number][] = [
  ...Array.from({ length: 10 }, (_, i) => PT.x0 + 0.6 + i).filter((x) => x < PT.head - 0.8).flatMap((x) => [
    [r2(x), PT.zl - 0.95, 0], [r2(x), PT.zr + 0.95, 180], [r2(x), PT.zl + 0.95, 180], [r2(x), PT.zr - 0.95, 0]] as [number, number, number][]),
  ...Array.from({ length: 6 }, (_, i): [number, number, number] => [PT.head + 0.95, r2(PT.zl + 0.4 + i * 1.1), 90]),
].filter(([x, z], n) => freeS(x, z) && hash1(n * 3.7) > 0.18);
const SOV_BENCH: [number, number, number][] = [WZ0 + 0.55, WZ1 - 0.55].flatMap((z) => Array.from({ length: 22 }, (_, i): [number, number, number] =>
  [r2(34 + i * 0.66), z, z < -18 ? 180 : 0])).filter(([x, z], n) => freeS(x, z) && hash1(n * 2.9 + 1) > 0.25 && Math.hypot(x - 36.4, z + 12.95) > 1.4);
const SOV_STAND: [number, number, number][] = Array.from({ length: 40 }, (_, i): [number, number, number] =>
  [r2(31.4 + hash1(i * 1.7) * 4.6), r2(WZ0 + 1.5 + hash1(i * 3.3 + 2) * (WZ1 - WZ0 - 3)), r2(-90 + (hash1(i * 5.1) - 0.5) * 60)])
  .filter(([x, z]) => freeS(x, z) && SOV_LIVE.every(([a, b]) => Math.hypot(x - a, z - b) > 0.8) && !(x < 34.4 && z > -14.0) && Math.hypot(x - (SX0 + 0.6), z - DZ) > 1.6).slice(0, 26);
/* the court: soldiers round their fires (Sukhanov, p. 109: «Около костров стояли группы солдат… стояли пушки и пулеметы») */
const FIRES: [number, number][] = [[-14, -58], [13, -66], [-18, -79], [16, -82]];
const COURT_STAND: [number, number, number][] = FIRES.flatMap(([x, z], k) => Array.from({ length: 7 }, (_, j): [number, number, number] => {
  const a = (j / 7) * Math.PI * 2 + k, px = r2(x + Math.cos(a) * 1.8), pz = r2(z + Math.sin(a) * 1.8);
  return [px, pz, r2(facing([px, pz], [x, z]))];
})).filter((_, n) => n % 7 !== 3);
const GATE: [number, number, number][] = [[-6, -89.6, 0], [-7.2, -90.2, 30], [6.4, -89.8, 0], [7.5, -90.4, -20], [-2.6, -97, 180], [2.0, -98, 160], [-9, -100, 90], [12, -102, 270], [-20, -104, 0], [24, -101, 200]];

const clutter: Scatter[] = [
  { kind: 'stander', at: EKAT_STAND,
    note: yes('Солдаты с винтовками стоят группами по Екатерининскому залу: «В залах было уже столько народу, сколько вмещал дворец».',
      at('sukhanov1919', 'с. 102'), at('shulgin1925', 'с. 117')) },
  { kind: 'sitter', at: SUPPER,
    note: once('Солдаты ужинают у своих винтовок, составленных в козлы.', 'Суханов: сидели «на полу», ужинали «хлебом, селедкой и чаем» (с. 102, сверено по снимку листа 107). Здесь они сидят на ящиках, чтобы у неподвижных фигур было сиденье: это наше.',
      at('sukhanov1919', 'с. 102')) },
  { kind: 'crate', at: [...SEAT_CRATES, ...CRATES], scale: 0.75,
    note: once('Ящики со снарядами, винтовками и револьверами.', 'Суханов: солдаты вносили «ящики со снарядами, с винтовками, с револьверами, а также ленты для пулеметов» (с. 103); Керенский: ящики с патронами и гранатами во дворе и в саду (p. 19). Места ящиков наши.',
      at('sukhanov1919', 'с. 103'), at('kerensky1927', 'p. 19')) },
  { kind: 'crate', at: CRATES_UP, scale: 0.75,
    note: once('Ящики, сложенные у входа.', 'Суханов, с. 103; места наши.', at('sukhanov1919', 'с. 103')) },
  { kind: 'sack', at: SACKS,
    note: yes('«В двух шагах от выходной двери была навалена куча мешков с мукой». «Вон она, появилась, крупчатка-то!»', at('sukhanov1919', 'с. 103')) },
  { kind: 'sitter', at: KOMITET_SIT,
    note: yes('Члены Временного комитета за столом в кабинете Родзянко: «там собирались мы — „комитет Государственной Думы“».', at('shulgin1925', 'с. 111'), at('milyukov1919', 'с. 25', 'S')) },
  { kind: 'stander', at: KOMITET_STAND,
    note: once('Депутаты в кабинете председателя.', 'Шульгин: кабинет Родзянко «еще пока удавалось отстаивать» (с. 111); сколько людей в нём было в полночь, не сказано — фигуры наши.', at('shulgin1925', 'с. 111')) },
  { kind: 'stander', at: GOSTI,
    note: yes('В кабинет товарища председателя входят, громко разговаривают, косятся на литературную комиссию: «Мы забрались в чужие владения».', at('sukhanov1919', 'с. 106')) },
  { kind: 'stander', at: MITING_STAND,
    note: yes('В Белом зале — непрерывный митинг.', at('shulgin1925', 'с. 117')) },
  { kind: 'sitter', at: MITING_SIT,
    note: once('Слушатели митинга в депутатских креслах.', 'Шульгин называет митинг в Белом зале (с. 117); кто сидел в креслах, не сказано — фигуры наши.', at('shulgin1925', 'с. 117')) },
  { kind: 'sitter', at: HORY,
    note: yes('На хорах Белого зала — задержанные городовые и прочая «мелкота»: здесь они просидят и следующие дни.', at('sukhanov1919', 'с. 102')) },
  { kind: 'sitter', at: [...SOV_SIT, ...SOV_BENCH.map(([x, z, t]): [number, number, number, number] => [x, z, t, 0.04])],
    note: yes('Депутаты Совета в креслах у стола «покоем» и на досках вдоль стен: к открытию их около 250.', at('sukhanov1919', 'с. 93, 96')) },
  { kind: 'stander', at: SOV_STAND,
    note: yes('Посторонние теснятся у дверей: «в зал непрерывно вливались все новые группы людей».', at('sukhanov1919', 'с. 96, 109')) },
  { kind: 'stander', at: COURT_STAND,
    note: yes('Во дворе — костры, у костров стоят группы солдат; сквер «имел вид скорее лагеря».', at('sukhanov1919', 'с. 109')) },
  { kind: 'stander', at: GATE,
    note: once('Караулы военной комиссии у ворот и толпа на Шпалерной.', 'Суханов: на улице стоит ещё больше народу, «и караулы „Военной Комиссии“ едва сдерживают толпу» (с. 102). Места фигур наши.', at('sukhanov1919', 'с. 102')) },
  { kind: 'campfire', at: FIRES.map(([x, z]): [number, number] => [x, z]),
    note: yes('Костры перед дворцом.', at('sukhanov1919', 'с. 109'), at('gippius1929', 'с. 79')) },
  { kind: 'cannon', at: [[-7, -47, 180], [7.5, -47.5, 175]], scale: 1.1,
    note: once('Пушки у подъезда.', 'Суханов: во дворе «стояли пушки и пулеметы» (с. 109); Гиппиус: вдоль Сергиевской «смотрит пушка, но эта — революционная» (с. 83). Пушки у портика — наше место; вид орудия обобщён.',
      at('sukhanov1919', 'с. 109'), at('gippius1929', 'с. 83')) },
  { kind: 'crate', at: [[-24, -48, 10], [-24.9, -48, 0], [-24.4, -48.8, 20], [25, -52, 0], [25.9, -52.2, 10]],
    note: yes('Ящики с патронами и гранатами, пулемёты и винтовки свозят во двор и в сад.', at('kerensky1927', 'p. 19')) },
  { kind: 'chandelier', at: [[-18, DZ, 0, EH - 1.4], [0, DZ, 0, EH - 1.4], [18, DZ, 0, EH - 1.4]], scale: 0.55,
    note: yes('Вестибюль и Екатерининский зал «довольно слабо освещены».', at('sukhanov1919', 'с. 75')) },
  { kind: 'chandelier', at: [[0, -1, 0, H - 1.6], [-8, 4, 0, H - 1.6], [8, 4, 0, H - 1.6]], scale: 0.65,
    note: ours('Люстры Белого зала.', 'Освещение зала в эту ночь никто из прочитанных не описал: люстры — наше допущение, как в сцене 1918 года.') },
  { kind: 'chandelier', at: [[-46.2, DZ, 0, WH - 1.0], [-35.4, DZ, 0, WH - 1.0]], scale: 0.42,
    note: yes('Кабинет Родзянко — «огромная, слабо освещенная комната».', at('sukhanov1919', 'с. 82')) },
  { kind: 'chandelier', at: [[36.4, DZ, 0, SH - 1.1], [44.2, DZ, 0, SH - 1.1]], scale: 0.5,
    note: ours('Свет в комнате бюджетной комиссии.', 'Освещения комнаты Суханов не описывает; люстры наши.') },
  { kind: 'chandelier', at: [[-29, 0, 0, PH - 0.9]], scale: 0.35,
    note: ours('Свет в павильоне.', 'Керенский называет павильон «comfortable rooms» (p. 18); светильник наш.', at('kerensky1927', 'p. 18')) },
  { kind: 'lantern', at: [[-6, -44, 0], [6, -44, 0], [-6, -90, 0], [6, -90, 0]],
    note: ours('Фонари у портика и ворот.', 'Ночное освещение двора в прочитанных изданиях не описано; фонари наши.') },
];

const NAMED = 'Лицо не изображено: записи в полосе «Портреты» у него пока нет. ';
const LIKE = 'Облик — по записи полосы «Портреты». ';
const SOLD = 'Шинель и фуражка — облик солдата 1917 г.; винтовку фигура не передаёт. ';
const T = TRIB.h;

export const tauride1917: RoomScene = {
  schemaVersion: '2.18',
  id: 'tauride-february-1917',
  place: 'Петроград',
  title: 'Таврический дворец: два правительства',
  year: 1917,
  date: '1917-03-12',
  hour: 23.8,
  lat: 59.9458,
  lng: 30.378,
  north: 0,
  calendar: 'julian',
  dateLine: '27 февраля (12 марта) 1917 года, около полуночи',
  person: { name: 'М. В. Родзянко и Н. С. Чхеидзе', life: 'председатель Временного комитета Государственной думы и председатель Петроградского совета' },
  lede: yes('Таврический дворец, около полуночи. В правом крыле Комитет Думы решает взять власть, в левом заседает Совет. Между ними — Екатерининский зал, полный солдат.',
    at('sukhanov1919', 'с. 81—82, 102, 107'), at('shulgin1925', 'с. 111')),
  spaces: [
    { id: 'ekat', name: 'Екатерининский зал', kind: 'interior', bounds: [EX0 + 0.6, EX1 - 0.6, EZ0 + 0.6, EZ1 - 0.3], ceiling: EH - 0.3,
      blocks: [[5.2, 10.0, -25.2, -24.0], [-4.2, 4.8, -25.6, -24.0]],
      eye: [EYE_E[0], 1.7, EYE_E[1]], aim: [8.0, 1.6, -19.6], fov: 62,
      doors: [{ to: 'kabinet', at: [EX0 + 0.7, DZ], label: 'Направо — в правое крыло, к Комитету Думы' },
        { to: 'sovet', at: [EX1 - 0.7, DZ], label: 'Налево — в левое крыло, в Совет' },
        { to: 'zal', at: [-5.8, EZ1 - 0.4], label: 'Сквозь колонны — в Белый зал' },
        { to: 'dvor', at: [0, EZ0 + 0.7], label: 'Через вестибюль — на двор' }] },
    { id: 'kabinet', name: 'Комитет Думы', kind: 'interior', bounds: [WX0 + 0.6, WX1 - 0.4, WZ0 + 0.6, WZ1 - 0.6], ceiling: WH - 0.3,
      blocks: [[WP - 0.2, WP + 0.2, WZ0, DZ - 2.4], [WP - 0.2, WP + 0.2, DZ + 3.2, WZ1], [RD.x - 0.5, RD.x + 0.5, RD.z - 1.2, RD.z + 1.2], [KT.x - KT.l / 2, KT.x + KT.l / 2, KT.z - KT.d / 2, KT.z + KT.d / 2], [WD.x - 1.0, WD.x + 1.0, WD.z - 0.5, WD.z + 0.5]],
      eye: [-31.6, 1.7, -12.6], aim: [-47.0, 1.3, -19.6], fov: 62,
      doors: [{ to: 'ekat', at: [WX1 - 0.6, DZ], label: 'В Екатерининский зал' }] },
    { id: 'sovet', name: 'Совет', kind: 'interior', bounds: [SX0 + 0.4, SX1 - 0.6, WZ0 + 0.6, WZ1 - 0.6], ceiling: SH - 0.3,
      blocks: [[PT.head - PT.d / 2, PT.head + PT.d / 2, PT.zl - 0.55, PT.zr + 0.55], [PT.x0, PT.head, PT.zl - 0.55, PT.zl + 0.55], [PT.x0, PT.head, PT.zr - 0.55, PT.zr + 0.55], [32.3, 34.1, -13.5, -12.7]],
      eye: [36.4, 1.7, -12.95], aim: [45.6, 1.2, -19.4], fov: 62,
      doors: [{ to: 'ekat', at: [SX0 + 0.6, DZ], label: 'В Екатерининский зал' }] },
    { id: 'zal', name: 'Белый зал', kind: 'interior', bounds: [X0 + 0.6, X1 - 0.6, Z0 + 0.6, Z1 - 0.6], ceiling: H - 0.3,
      blocks: [[TRIB.x0, TRIB.x1, Z0, TRIB.z1 + 0.6], [MBOX.x0, MBOX.x1, Z0, MBOX.z1], [SBOX.x0, SBOX.x1, Z0, SBOX.z1], [-2.9, 2.9, -5.9, -4.85], [-0.8, 0.8, -7.1, -6.0], [15.0, 17, GZ - 6.4, GZ]],
      eye: [9.4, 1.7, 9.6], aim: [-1.0, 2.6, -6.4], fov: 64,
      doors: [{ to: 'ekat', at: [-5.8, Z0 + 0.7], label: 'Сквозь колонны — в Екатерининский зал' },
        { to: 'pavilion', at: [X0 + 0.7, PAZ], label: 'Стеклянным переходом — в министерский павильон' }] },
    { id: 'pavilion', name: 'Павильон', kind: 'interior', bounds: [PX0 + 0.5, PX1 - 0.4, PZ0 + 0.6, PZ1 - 0.6], ceiling: PH - 0.3,
      blocks: [[-31.3, -29.9, 0.95, 1.85], [-33.6, -32.8, -3.4, -1.0]],
      eye: [-24.8, 1.7, 3.6], aim: [-30.4, 1.1, -0.6], fov: 62,
      doors: [{ to: 'zal', at: [PX1 - 0.5, PAZ], label: 'Переходом — в Белый зал' }] },
    { id: 'dvor', name: 'Двор', kind: 'yard', bounds: [-38, 38, CZ0 + 0.6, CZ1], ceiling: 60,
      blocks: [[-8.6, -5.4, -48.4, -45.6], [5.9, 9.1, -48.9, -46.1]],
      eye: [-4, 1.7, -86], aim: [0, 4.6, -46], fov: 60,
      doors: [{ to: 'ekat', at: [0, CZ1 - 0.3], label: 'Под портик, во дворец' }] },
  ],
  fabric: {
    parts: fabric,
    measure: ours('Тот же Таврический дворец, что у I Думы в 1906 году: Белый зал, за колоннами — Екатерининский зал; справа и слева от него — крылья Думы и Совета.',
      'Меры зала заседаний, хор, Екатерининского зала, двора и улицы взяты из сцены «Первая Дума» (tauride-duma-1906), где они названы реконструкцией. Правое крыло — Временного комитета, левое — Совета (Суханов, с. 81—82); комнаты бюджетной комиссии № 11—13 (с. 92—93); павильон соединён стеклянным переходом с залом заседаний (Керенский, p. 18).',
      at('sukhanov1919', 'с. 81—82, 92—93'), at('kerensky1927', 'p. 18')),
    reconstructed: [
      'Зал заседаний 34 × 26 м, Екатерининский зал 60 × 15 м, двор 76 × 50 м — меры сцены 1906 года (tauride-duma-1906), там же их основания.',
      'Крылья поставлены у торцов Екатерининского зала, каждое за одной дверью; их размеры (21 × 13 м и 19 × 13 м), высота и окна в сад — наши. «Правое» — по взгляду входящего с Шпалерной.',
      'Кабинет Родзянко и соседний кабинет товарища председателя показаны одним пространством за перегородкой с дверью; стол Родзянко, стол Комитета, кресла и диван — наши: Суханов называет «комфортабельные кресла» у входа и стол «вдали» (с. 82), стол с телефоном в соседнем кабинете (с. 103).',
      'Комнаты № 11 и 12 бюджетной комиссии слиты в одну: стол проверки мандатов (комната 11) поставлен у двери. Стол «покоем», кресла и доски вдоль стен — по Суханову (с. 93), их меры наши. Табурет посередине — по его словам о солдатских делегатах (с. 98).',
      'Министерский павильон и стеклянный переход — по Керенскому (p. 18); где именно стоял павильон, размеры и мебель — наши.',
      'Ружья «в козлах» составлены из трёх прямых стоек: наклонить детали каркас не умеет. Солдаты ужинают на ящиках, а не на полу, как у Суханова (с. 102): неподвижной фигуре нужно сиденье.',
      'Снег во дворе и на улице — по словам Суханова о грязи со снегом в вестибюле (с. 103) и Шульгина о морозном дне 26 февраля (с. 98); погоды этой ночи в прочитанном нет.',
      'Длинный стол у входа (военная комиссия в сумерках, Суханов, с. 77) поставлен в Екатерининском зале: вестибюль отдельно не строится.',
    ],
  },
  items: [
    {
      id: 'vozzvanie-komiteta', name: 'Воззвание Временного комитета', shape: 'mal-note', space: 'kabinet', at: [RD.x + 0.1, 0.79, RD.z - 0.5], turn: 80, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Воззвание за подписью Родзянко: Комитет «нашел себя вынужденным взять в свои руки восстановление государственного и общественного порядка».',
        at('rodzianko1922', 'с. 59'), at('shulgin1925', 'с. 214, примеч. С. Пионтковского', 'S')),
      detail: yes('Дальше: Комитет надеется, что население и армия помогут ему создать новое правительство, «соответствующее желаниям населения». Первое воззвание — 27 февраля, второе — в 2 часа ночи 28-го.',
        at('rodzianko1922', 'с. 59'), at('shulgin1925', 'с. 214, примеч. С. Пионтковского', 'S')),
      action: { verb: 'Прочесть', done: '«…взять в свои руки»', states: 2 },
    },
    {
      id: 'telegramma', name: 'Телеграмма царю', shape: 'tol-letter', space: 'kabinet', at: [RD.x + 0.15, 0.79, RD.z + 0.55], turn: 100, feel: 'paper', lenses: ['history', 'science'],
      caption: yes('Утром Родзянко телеграфировал царю в Ставку: «Положение ухудшается. Надо принять немедленные меры, ибо завтра уже будет поздно».',
        at('rodzianko1922', 'с. 59'), at('avdeev1923', 'с. 39', 'S')),
      detail: once('Конец: «Настал последний час, когда решается судьба Родины и династии». Ответа не было. По рассказу Фредерикса, царь сказал: «Опять этот толстяк Родзянко мне написал разный вздор».',
        'Текст — Родзянко (с. 59) и хроника Авдеева (с. 39); слова царя — только в хронике, «по рассказу Фредерикса» (с. 40).',
        at('rodzianko1922', 'с. 59'), at('avdeev1923', 'с. 39—40', 'S')),
      action: { verb: 'Развернуть ленту', done: '«…завтра уже будет поздно»', states: 2 },
    },
    {
      id: 'telefon', name: 'Телефон', shape: 'telephone', space: 'kabinet', at: [WD.x + 0.7, 0.79, WD.z - 0.2], turn: 200, feel: 'metal', lenses: ['science', 'history'],
      caption: yes('«Ко мне рвутся со всех сторон… Все телефоны обрывают. Спрашивают, что делать», — говорит Родзянко.',
        at('shulgin1925', 'с. 121')),
      detail: yes('Около полуночи на этом столе звонит телефон: «звонят из Преображенского полка. Полк в полном составе присоединяется к народу… и ждет приказаний от Временного Комитета».',
        at('sukhanov1919', 'с. 107')),
      action: { verb: 'Снять трубку', done: 'Звонят из Преображенского полка', states: 2 },
    },
    {
      id: 'vozzvanie-soveta', name: 'Черновик воззвания Совета', shape: 'tol-manuscript', space: 'kabinet', at: [WD.x - 0.35, 0.79, WD.z + 0.05], turn: -10, feel: 'paper', lenses: ['art', 'society'],
      caption: yes('Литературная комиссия Совета пишет воззвание в чужом кабинете: Суханов записывает фразы «под совместную диктовку товарищей».',
        at('sukhanov1919', 'с. 106')),
      detail: yes('Из воззвания всякую политику изъяли: только что произошло, что создан Совет, и призыв к порядку; в конце — об Учредительном собрании. Совет утвердит его без прений.',
        at('sukhanov1919', 'с. 106—107, 110—111')),
      action: { verb: 'Дописать', done: 'Воззвание готово', states: 2 },
    },
    {
      id: 'taburet', name: 'Табурет делегата', shape: 'chair', space: 'sovet', at: [STOOL[0] + 0.6, 0, STOOL[1] + 0.5], turn: 60, feel: 'wood', lenses: ['society', 'history'],
      caption: yes('«Встав на табуретку, с винтовкой в руках, волнуясь и запинаясь», солдатские делегаты рассказывают, что было в их частях.',
        at('sukhanov1919', 'с. 98')),
      detail: yes('«— Мы от Волынского… Павловского… Литовского… Кексгольмского…» Имя каждого полка встречают бурей оваций. Тут же решают: отныне — Совет рабочих и солдатских депутатов.',
        at('sukhanov1919', 'с. 98—99'), at('avdeev1923', 'с. 41', 'S')),
      action: { verb: 'Встать на табурет', done: '«Мы от Волынского…»', states: 2 },
    },
    {
      id: 'mandat', name: 'Мандат солдатского делегата', shape: 'smolny-card', space: 'sovet', at: [32.6, 0.79, -13.0], turn: 20, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('Делегаты восставших частей приходят «в полном вооружении, с бумагами-мандатами в руках»: где «явиться для доклада» в Совет?',
        at('sukhanov1919', 'с. 91—92')),
      detail: yes('Выборы идут по воззванию Временного исполкома: войскам — по одному представителю на роту, заводам — по одному депутату на тысячу.',
        at('milyukov1919', 'с. 25', 'S')),
      action: { verb: 'Предъявить', done: 'Мандат проверен', states: 2 },
    },
    {
      id: 'propusk', name: 'Пропуск в заседание', shape: 'smolny-ticket', space: 'sovet', at: [33.7, 0.79, -13.2], turn: -12, feel: 'paper', lenses: ['society', 'art'],
      caption: yes('За столом у двери регистрируют депутатов и выдают пропуска. Суханова записали, кажется, от «социалистической литературной группы».',
        at('sukhanov1919', 'с. 93')),
      detail: yes('Н. Д. Соколов рассаживает пришедших и объясняет, у кого голос решающий, у кого совещательный. «Никакого практического значения эта юрисдикция… не имела».',
        at('sukhanov1919', 'с. 95')),
      action: { verb: 'Получить', done: 'Пропущен', states: 2 },
    },
    {
      id: 'gazeta', name: '«Известия» журналистов', shape: 'newspaper', space: 'zal', at: [1.8, 0.79, -5.3], turn: 8, feel: 'paper', lenses: ['art', 'society'],
      caption: yes('Типографии бастуют, газет нет. Керенский и Чхеидзе подписывают разрешение на первую газету революции — бюллетень думских репортёров.',
        at('kerensky1927', 'p. 16'), at('gippius1929', 'с. 84')),
      detail: yes('Гиппиус в 11 вечера: «Вышли какие-то „Известия“… Это Комит. петерб. журналистов». Совет решает выпускать свои «Известия» с утра: первый номер — 28 февраля.',
        at('gippius1929', 'с. 84'), at('sukhanov1919', 'с. 111')),
      action: { verb: 'Развернуть', done: '«Известия», 27 февраля', states: 2 },
    },
    {
      id: 'vintovka', name: 'Винтовка из Арсенала', shape: 'smolny-rifle', space: 'ekat', at: [-21.2, 0, -13.84], turn: 0, feel: 'metal', lenses: ['history', 'science'],
      caption: yes('Днём восставшие взяли Арсенал; по Родзянко, оттуда унесено около 40 тысяч винтовок.',
        at('rodzianko1922', 'с. 58'), at('buchanan1923', 'p. 61')),
      detail: yes('Гарнизон столицы — около 150 тысяч запасных, молодых солдат «fresh from their villages»; к полудню к народу перешли около 25 тысяч (перевод редакции).',
        at('buchanan1923', 'p. 61—62')),
      action: { verb: 'Поставить в козлы', done: 'Ружья в козлах', states: 2 },
    },
    {
      id: 'chai', name: 'Кружка чая', shape: 'smolny-tincup', space: 'ekat', at: [-12.55, 0, -18.94], turn: 30, feel: 'metal', lenses: ['society', 'science'],
      caption: yes('Солдаты ужинают в Екатерининском зале «хлебом, селедкой и чаем». Третьи уже спят на полу, «как спят на вокзалах».',
        at('sukhanov1919', 'с. 102—103')),
      detail: yes('Ещё днём продовольственная комиссия Совета взялась кормить бесприютных солдат: им некуда идти, у них «ни крова, ни хлеба».',
        at('sukhanov1919', 'с. 80—81, 99')),
      action: { verb: 'Налить', done: 'Горячий чай', states: 2 },
    },
    {
      id: 'znamya', name: 'Красный флаг', shape: 'banner', space: 'dvor', at: [-15.61, 0, -56.9], turn: -66, feel: 'cloth', lenses: ['art', 'history'],
      caption: yes('Во двор врываются грузовики, «набитые до отказа»: «Штыки торчали во все стороны, огромные красные флаги вились над ними».',
        at('shulgin1925', 'с. 117')),
      detail: yes('Гиппиус из окна на Сергиевской: «Много автомобилей с красными флагами, заворачивающих к Думе». На флагах пока «долой самодержавие».',
        at('gippius1929', 'с. 78, 80')),
      action: { verb: 'Поднять', done: 'Флаг над двором', states: 2 },
    },
    {
      id: 'kreslo', name: 'Кресло в павильоне', shape: 'chair', space: 'pavilion', at: [-28.0, 0, 2.6], turn: 150, feel: 'wood', lenses: ['history', 'society'],
      caption: yes('Здесь министры ждали выхода на трибуну Думы. Теперь павильон — «общая камера» высших сановников; первым сюда привели Щегловитова.',
        at('sukhanov1919', 'с. 84, 102'), at('kerensky1927', 'p. 18')),
      detail: yes('Керенский: так дворец не стал тюрьмой — павильон стоял вне Думы. За Щегловитовым привезли «целое созвездие» старой бюрократии (перевод редакции).',
        at('kerensky1927', 'p. 18')),
      action: { verb: 'Отодвинуть', done: 'Свободных кресел всё меньше', states: 2 },
    },
  ],
  quest: {
    title: 'Две власти в одном доме',
    steps: [
      { prompt: 'Правое крыло: что решает Комитет Думы? Прочтите воззвание на столе Родзянко.', need: { item: 'vozzvanie-komiteta', state: 1 },
        reveal: yes('Шульгин: «Берите, Михаил Владимирович. Никакого в этом нет бунта». Родзянко: «Я не желаю бунтоваться… Но, с другой стороны, ведь правительства нет».',
          at('shulgin1925', 'с. 120—121')) },
      { prompt: 'Левое крыло: кто говорит в Совете? Встаньте на табурет делегата.', need: { item: 'taburet', state: 1 },
        reveal: yes('«Мы собрались… Офицеры скрылись… не хотим больше служить против народа». Совет решает слить армию и рабочих в одну организацию.',
          at('sukhanov1919', 'с. 99')) },
      { prompt: 'Около полуночи звонит телефон. Снимите трубку в кабинете товарища председателя.', need: { item: 'telefon', state: 1 },
        reveal: yes('Из кабинета Родзянко входит Милюков, «торжественный вид и сдерживаемая улыбка на губах»: «Состоялось решение, — мы берем власть...»',
          at('sukhanov1919', 'с. 107')) },
    ],
    finale: yes('Родзянко позже напишет: «Итак, в зародыше уже новая власть получила первородный грех — это двоевластие».',
      at('rodzianko1922', 'с. 63')),
  },
  eggs: [
    { id: 'arest', item: 'kreslo', title: 'Пять рассказов об одном аресте',
      reveal: once('Щегловитова приводят около трёх. Керенский: «от имени народа объявляю вас арестованным» (Суханов) или «Дума не проливает крови» (Шульгин); Родзянко зовёт его к себе в кабинет.',
        'Суханов пишет «со слов очевидца» (с. 84); Шульгин (с. 116); Родзянко: солдаты не отдали ему пленника (с. 66); Керенский: «Have no fear. I guarantee your safety» (p. 17—18); Гиппиус: Керенский «посадил его в Министерский павильон и запер» (с. 82). Версии расходятся, сам арест подтверждён всеми.',
        at('sukhanov1919', 'с. 84'), at('shulgin1925', 'с. 116'), at('rodzianko1922', 'с. 66'), at('kerensky1927', 'p. 17—18'), at('gippius1929', 'с. 82')) },
    { id: 'lozhki', item: 'chai', title: 'Пустой буфет',
      reveal: yes('Шульгин пробился к думскому буфету: всё съедено и выпито «до последнего стакана чая», а у огорчённого ресторатора раскрали серебряные ложки.',
        at('shulgin1925', 'с. 118')) },
    { id: 'vrag', item: 'propusk', title: '«Ваш злейший враг»',
      reveal: yes('Суханов представился Милюкову: «Ваш злейший враг». Шульгин видел ту же встречу: «Это Суханов-Гиммер, журналист… Злостный „пораженец“».',
        at('sukhanov1919', 'с. 89'), at('shulgin1925', 'с. 119')) },
  ],
  horizon: {
    then: yes('Дворец превращён в лагерь: «Таврический дворец… казалось, вот-вот рухнет под напором людской волны» (перевод редакции).',
      at('kerensky1927', 'p. 19')),
    today: {
      ...ours('Сегодня школа изучает эти дни в рамке Историко-культурного стандарта — как начало Великой российской революции 1917—1922 годов.',
        'Заглавие статьи А. Богдановой называет Историко-культурный стандарт и Великую российскую революцию; что Февраль входит в неё, — рамка проекта (data/research/v90/plan.md, глава 5).',
        at('bogdanova', 'заглавие', 'S')),
      asof: '2017',
    },
    vector: {
      forecast: yes('Ночью Совет постановил: издавать ежедневные «Известия» и «завтра же утром» выпустить первый номер.',
        at('sukhanov1919', 'с. 111')),
      outcome: yes('28 февраля в № 1 «Известий»: «Вчера, 27 февраля, в столице образовался Совет». 1 марта — Приказ № 1: солдатские комитеты, отмена «благородия».',
        at('rodzianko1922', 'с. 63'), at('avdeev1923', 'с. 42', 'S'), at('sukhanov1919', 'с. 198—199')),
    },
  },
  sametime: [
    { id: 'mariinsky', date: '1917-03-12', place: 'Петроград, Мариинский дворец',
      line: once('Совет министров заседает в Мариинском дворце. При слухе о толпе гасят огни; когда свет зажгли, один министр оказался под столом.',
        'Родзянко передаёт это «по словам одного из членов Правительства» и сам называет рассказ «несколько анекдотичным» (с. 58).',
        at('rodzianko1922', 'с. 58')) },
    { id: 'mogilev', date: '1917-03-12', place: 'Могилёв, Ставка',
      line: yes('Вечером Михаил Александрович просит брата назначить правительство доверия. Ответ из Ставки: царь выедет завтра и сам примет решение.',
        at('avdeev1923', 'с. 41', 'S')) },
    { id: 'gippius', date: '1917-03-12', place: 'Петроград, Сергиевская улица',
      line: yes('Гиппиус в полночь, на Сергиевской у Таврического сада: «сейчас Дума не во власти-ли войск, — солдат и рабочих? Уже не во власти-ли?»',
        at('gippius1929', 'с. 84')) },
    { id: 'sud', date: '1917-03-12', place: 'Петроград, Литейный проспект',
      line: yes('Горит Окружный суд: «горели архивы и бесчисленные документы гражданского судопроизводства». Его видно из окна квартиры Горького.',
        at('sukhanov1919', 'с. 71, 74')) },
    { id: 'pevcheskiy', date: '1917-03-12', place: 'Петроград, Министерство иностранных дел',
      line: yes('Британский посол Бьюкенен в полдень говорит министру Покровскому: распускать Думу — безумие, движение перекинется в Москву (перевод редакции).',
        at('buchanan1923', 'p. 63')) },
    { id: 'teatr', date: '1917-03-11', place: 'Петроград, Императорский театр',
      line: yes('Накануне Гиппиус записала: театры полны «битком», на «Маскараде» любуются постановкой Мейерхольда, «а вдоль Невского стрекочут пулеметы».',
        at('gippius1929', 'с. 79')) },
  ],
  sound: [
    { id: 'crowd', space: 'ekat', gain: 0.3, note: yes('Гул Екатерининского зала: «непрерывный гам тысяч людей».', at('shulgin1925', 'с. 111')) },
    { id: 'crowd', space: 'sovet', gain: 0.26, note: once('Совет: овации полкам, «гром, гул и трепет собрания».', 'Суханов, с. 99. Звук синтезирован.', at('sukhanov1919', 'с. 99')) },
    { id: 'crowd', space: 'kabinet', gain: 0.1, note: once('Сквозь двери кабинета — рёв зала и медь «Марсельезы».', 'Шульгин: «Покрывая непрерывный рев человеческого моря, в кабинет Родзянко ворвались крикливые звуки меди» (с. 112). Звук синтезирован, без музыки.', at('shulgin1925', 'с. 112')) },
    { id: 'crowd', space: 'zal', gain: 0.24, note: once('Митинг в Белом зале.', 'Шульгин, с. 117. Звук синтезирован.', at('shulgin1925', 'с. 117')) },
    { id: 'fire', space: 'dvor', gain: 0.22, note: once('Треск костров во дворе.', 'Костры — Суханов, с. 109. Звук синтезирован.', at('sukhanov1919', 'с. 109')) },
    { id: 'wind', space: 'dvor', gain: 0.16, note: once('Ночной ветер; дует и в дверь вестибюля.', '«В дверь с улицы немилосердно дуло» (Суханов, с. 103). Звук синтезирован.', at('sukhanov1919', 'с. 103')) },
    { id: 'clock', space: 'pavilion', gain: 0.12, note: ours('Тишина павильона и часы.', 'Часов в павильоне никто не описал: звук синтезирован, это наше.') },
  ],
  people: [
    /* the right wing: the committee in Rodzianko's room, the literary commission at the vice-chairman's desk */
    { id: 'rodzianko', space: 'kabinet', dress: 'frockcoat-19c', pose: 'talk', at: [RD.x - 1.0, RD.z + 0.1], turn: 90, palette: [0x24262a, 0x2e2e32, 0xe8e4da], height: 1.85,
      note: once('М. В. Родзянко, председатель Думы: «Я не желаю бунтоваться… Как же быть? Отойти в сторону? Умыть руки?» ' + NAMED,
        'Слова — Шульгин (с. 120—121); «могучая фигура Родзянки» — Суханов (с. 84). Что в этот час он у своего стола, — наше: Суханов пишет, что Родзянко «заперся в своем кабинете… просил несколько минут на размышление» (с. 106).',
        at('shulgin1925', 'с. 120—121'), at('sukhanov1919', 'с. 84, 106')) },
    { id: 'shulgin', space: 'kabinet', dress: 'suit-1917', pose: 'talk', at: [KT.x - 2.7, KT.z - 0.6], turn: facing([KT.x - 2.7, KT.z - 0.6], [RD.x - 1.0, RD.z]), palette: [0x2a2c30, 0x34343a, 0xe0dcd0],
      note: once('В. В. Шульгин: «Берите, Михаил Владимирович… Берите, как верноподданный». ' + LIKE,
        'Шульгин о себе (с. 121). Место у стола наше.', at('shulgin1925', 'с. 121')) },
    { id: 'milyukov', space: 'kabinet', dress: 'suit-1917', pose: 'walk', at: [-43.6, -19.4], path: [[-43.6, -19.4], [-41.2, DZ], [-37.4, -19.6]], palette: [0x262830, 0x30323a, 0xeeeae0], height: 1.76,
      note: once('П. Н. Милюков идёт из кабинета Родзянко к литературной комиссии: «Состоялось решение, — мы берем власть...» ' + NAMED,
        'Суханов, с. 107 (сверено по снимку листа 112). Шульгин видел его днём «белый как лунь, но чисто выбритый» (с. 119): седины фигура пока не передаёт.',
        at('sukhanov1919', 'с. 107'), at('shulgin1925', 'с. 119')) },
    { id: 'kerensky', space: 'kabinet', dress: 'suit-1917', pose: 'talk', at: [KT.x + 1.4, KT.z + 1.45], turn: facing([KT.x + 1.4, KT.z + 1.45], [KT.x - 2.7, KT.z - 0.6]), palette: [0x1e2026, 0x2a2c32, 0xe4e0d6], height: 1.76,
      note: once('А. Ф. Керенский, член Комитета и товарищ председателя Совета: из Совета он «моментально исчез в правое крыло». ' + NAMED,
        'Суханов (с. 97); его условие подчиняться Комитету, «поскольку он не связан» должностью в Совете, — Родзянко (с. 63). Место у стола наше.',
        at('sukhanov1919', 'с. 97'), at('rodzianko1922', 'с. 63')) },
    { id: 'konovalov', space: 'kabinet', dress: 'suit-1917', pose: 'sit', at: [KT.x, KT.z - KT.d / 2 - 0.45], turn: 0, palette: [0x2c2a28, 0x383430, 0xe0dcd0],
      note: once('А. И. Коновалов, товарищ председателя Думы, член Комитета. ' + LIKE,
        'Состав Комитета — Милюков (с. 25) и Гиппиус (с. 82); что Коновалов сидит здесь в полночь, — наше; Суханов говорил с ним в его кабинете вечером (с. 85).',
        at('milyukov1919', 'с. 25', 'S'), at('sukhanov1919', 'с. 85')) },
    { id: 'sukhanov', space: 'kabinet', dress: 'suit-1917', pose: 'write', at: [WD.x - 0.6, WD.z + 0.85], turn: 180, palette: [0x30302c, 0x3a3a36, 0xe0dcd0],
      note: yes('Н. Н. Суханов записывает воззвание Совета за чужим письменным столом. ' + LIKE, at('sukhanov1919', 'с. 103, 106')) },
    { id: 'steklov', space: 'kabinet', dress: 'suit-1917', pose: 'talk', at: [WD.x + 1.35, WD.z + 0.1], turn: 90, palette: [0x2a2622, 0x36322c, 0xd8d0c0], height: 1.84,
      note: once('Ю. М. Стеклов диктует фразу: «солидная фигура», похожая на «саженного среднерусского бородатого землероба».', 'Суханов, с. 95—96; что Стеклов дошёл до кабинета, сказано лишь в общем — «кого-то оттиснула толпа» (с. 103). ' + NAMED,
        at('sukhanov1919', 'с. 95—96, 103')) },
    /* the left wing: the Soviet */
    { id: 'skobelev', space: 'sovet', dress: 'suit-1917', pose: 'talk', at: [PT.head + 0.95, -17.2], turn: -90, palette: [0x2c2e34, 0x383a40, 0xe4e0d6],
      note: yes('М. И. Скобелев ведёт заседание: «Председательствовать остался Скобелев». ' + LIKE, at('sukhanov1919', 'с. 97')) },
    { id: 'chkheidze', space: 'sovet', dress: 'suit-1917', pose: 'sit', at: [PT.head + 0.95, -19.4], turn: -90, palette: [0x26262a, 0x323236, 0xe0dcd0],
      note: once('Н. С. Чхеидзе, избранный председателем Совета. Перед открытием он отвечал на вопросы: «Я не знаю, господа, я ничего не знаю...» ' + LIKE,
        'Суханов: где был Чхеидзе во время заседания, «не помню и не знаю» (с. 97); слова — с. 94. Место у головы стола — наше.', at('sukhanov1919', 'с. 94, 97')) },
    { id: 'gvozdev', space: 'sovet', dress: 'suit-1917', pose: 'stand', at: [44.0, -15.4], turn: 160, palette: [0x2e2a26, 0x3a3630, 0xb02a24],
      note: once('К. А. Гвоздев, секретарь Совета и глава мандатной комиссии, «с огромной шелковой розеткой в петлице». ' + LIKE,
        'Суханов, с. 93, 97—98. Цвет розетки он не называет: красный — наше допущение.', at('sukhanov1919', 'с. 93, 97—98')) },
    { id: 'delegat', space: 'sovet', dress: 'greatcoat-1917', pose: 'talk', at: STOOL, turn: 90, depth: -0.45, palette: [0x66645a, 0x4c4a40, 0x33291f], height: 1.72,
      note: yes('Солдатский делегат на табурете: «Мы от Волынского… Нам велели сказать…» ' + SOLD, at('sukhanov1919', 'с. 98—99')) },
    { id: 'borodach', space: 'sovet', dress: 'greatcoat-1917', pose: 'sit', at: [39.2, -20.6], turn: 180, palette: [0x5f5e52, 0x4a4638, 0x30291f], height: 1.76,
      note: yes('«Бородачи с винтовками» молча сидят у стола, «жадно вслушиваясь и всматриваясь». ' + SOLD, at('sukhanov1919', 'с. 93')) },
    { id: 'unter', space: 'sovet', dress: 'greatcoat-1917', pose: 'sit', at: [43.0, PT.zl - 0.95], turn: 0, palette: [0x6a685c, 0x4e4c42, 0x7a2a22], height: 1.7,
      note: yes('Делегат «низшего командного состава, с нашивками». ' + SOLD, at('sukhanov1919', 'с. 93')) },
    { id: 'rabochiy-a', space: 'sovet', dress: 'worker-1917', pose: 'talk', at: [41.0, PT.zr + 0.95], turn: 180, palette: [0x2a2622, 0x3a3530, 0xa82a22], height: 1.7,
      note: yes('Рабочий депутат: «Рабочие делегаты оживленно разговаривали, собирались в группы». Лицо не изображено.', at('sukhanov1919', 'с. 93')) },
    { id: 'rabochiy-b', space: 'sovet', dress: 'worker-1917', pose: 'stand', at: [35.4, -17.0], turn: -90, palette: [0x3a3128, 0x4a4038, 0x8a2a22], height: 1.66,
      note: once('Рабочий у дверей слушает доклады полков.', 'Суханов, с. 93, 98; место наше. Лицо не изображено.', at('sukhanov1919', 'с. 93, 98')) },
    { id: 'semenovets', space: 'sovet', dress: 'greatcoat-1917', pose: 'talk', at: [34.6, -19.6], turn: -80, palette: [0x6d6a5c, 0x4a4a40, 0x3a2a22], height: 1.78,
      note: yes('Молодой солдат-семёновец прорвался в зал: «Мы все до единого постановили присоединиться к народу». ' + SOLD, at('sukhanov1919', 'с. 101')) },
    { id: 'registrator', space: 'sovet', dress: 'suit-1917', pose: 'write', at: [33.2, -13.95], turn: 180, palette: [0x34302a, 0x26241f, 0xdcd8cc],
      note: once('За столом регистрируют депутатов и выдают пропуска.', 'Суханов узнал среди регистраторов Г. М. Эрлиха (с. 93); кто сидит здесь, не сказано — фигура наша, лицо не изображено.', at('sukhanov1919', 'с. 93')) },
    /* the Catherine hall */
    { id: 'eda-a', space: 'ekat', dress: 'greatcoat-1917', pose: 'sit', at: [-12.2, -18.8], turn: facing([-12.2, -18.8], [-13.4, -17.6]), palette: [0x605e50, 0x4a4638, 0x30291f], height: 1.74,
      note: yes('Солдат ужинает у составленных винтовок. ' + SOLD, at('sukhanov1919', 'с. 102')) },
    { id: 'eda-b', space: 'ekat', dress: 'greatcoat-1917', pose: 'talk', at: [-20.6, -17.2], turn: facing([-20.6, -17.2], [-19.6, -18.9]), palette: [0x6b6a5c, 0x4d4a3c, 0x3a3328], height: 1.7,
      note: once('Солдаты переговариваются: из города приходят слухи о погромах и о новых полках.', 'Суханов, с. 81, 92; разговор и место наши. ' + SOLD, at('sukhanov1919', 'с. 81, 92')) },
    { id: 'spit', space: 'ekat', dress: 'greatcoat-1917', pose: 'sit', at: [-19.6, -18.9], turn: 30, palette: [0x5a5a4e, 0x45443a, 0x2e2a22], height: 1.76,
      note: yes('Третьи «уже спали, растянувшись на полу, как спят на вокзалах третьеклассные и теплушечные пассажиры». Этот задремал сидя. ' + SOLD, at('sukhanov1919', 'с. 102—103')) },
    { id: 'nosilshik', space: 'ekat', dress: 'greatcoat-1917', pose: 'carry', holds: 'sack', at: [-5.0, -24.2], path: [[-5.0, -24.2], [-1.4, -23.8], [-5.0, -24.2]], palette: [0x6a6658, 0x4c4a40, 0x33291f], height: 1.78,
      note: yes('Солдат несёт мешок муки и весело кричит: «Вон она, появилась, крупчатка-то!» ' + SOLD, at('sukhanov1919', 'с. 103')) },
    { id: 'chasovoy', space: 'ekat', dress: 'greatcoat-1917', pose: 'stand', at: [-2.0, -24.6], turn: 180, palette: [0x2a2a26, 0x1e1e1c, 0x2a2a26], height: 1.8,
      note: yes('Часовой у мешков с мукой, «таких же, каких ставило царское начальство». ' + SOLD, at('sukhanov1919', 'с. 103')) },
    { id: 'student', space: 'ekat', dress: 'suit-1917', pose: 'walk', at: [-24, -12.4], path: [[-24, -12.4], [22, -12.4]], palette: [0x1e2a3a, 0x2a3442, 0xe4e0d4], height: 1.74,
      note: once('Студент пробирается через зал: такие во главе солдат ходят по городу «арестовывать».', 'Шульгин: «Во главе какой-нибудь студент, вместо офицера» (с. 116). Путь и фигура наши; лицо не изображено.', at('shulgin1925', 'с. 116')) },
    /* the pavilion */
    { id: 'shcheglovitov', space: 'pavilion', dress: 'frockcoat-19c', pose: 'sit', at: [-29.2, 2.4], turn: 160, palette: [0x22242a, 0x2e2e34, 0xe8e4da], height: 1.85,
      note: yes('И. Г. Щегловитов, председатель Государственного совета, — первый арестованный: «высокий седой», он сидит в министерском павильоне. ' + NAMED,
        at('shulgin1925', 'с. 116'), at('kerensky1927', 'p. 18'), at('rodzianko1922', 'с. 66')) },
    { id: 'karaul', space: 'pavilion', dress: 'greatcoat-1917', pose: 'stand', at: [-25.6, -1.6], turn: -60, palette: [0x5f5e52, 0x4a4638, 0x30291f], height: 1.8,
      note: yes('Вечером охрану арестованных взяли на себя солдаты Преображенского полка — «с отличной дисциплиной» (перевод редакции). ' + SOLD, at('kerensky1927', 'p. 15')) },
    /* the hall of sittings */
    { id: 'orator', space: 'zal', dress: 'worker-1917', pose: 'talk', at: [1.4, -8.4], turn: 180, depth: -T, palette: [0x2a2622, 0x3a3530, 0xa82a22], height: 1.72,
      note: once('Оратор митинга на председательском возвышении.', 'Шульгин: в Белом зале «шел непрерывный митинг» (с. 117); кто и откуда говорил, не сказано — фигура и место наши, лицо не изображено.', at('shulgin1925', 'с. 117')) },
    /* the court */
    { id: 'koster-a', space: 'dvor', dress: 'greatcoat-1917', pose: 'stand', at: [-15.8, -57.2], turn: facing([-15.8, -57.2], [-14, -58]), palette: [0x6d6a5c, 0x4a4a40, 0x3a2a22], height: 1.74,
      note: yes('Солдат греется у костра во дворе. ' + SOLD, at('sukhanov1919', 'с. 109')) },
    { id: 'koster-b', space: 'dvor', dress: 'worker-1917', pose: 'talk', at: [11.2, -65.0], turn: facing([11.2, -65.0], [13, -66]), palette: [0x3a3330, 0x4a443c, 0xa82a22], height: 1.7,
      note: once('Вооружённый рабочий у костра.', '«Оружие в руках рабочих было видно в огромном количестве» (Суханов, с. 74, о пути к дворцу). Место наше; лицо не изображено.', at('sukhanov1919', 'с. 74')) },
    { id: 'sestra', space: 'dvor', dress: 'dress-1917', pose: 'walk', at: [-4, -70], path: [[-4, -70], [-4, -50]], palette: [0x2c2a30, 0xe8e2d6, 0xc02a2a], height: 1.62,
      note: once('Барышня с санитарной повязкой.', 'Суханов видел в автомобилях «барышни с санитарными повязками и без них» (с. 73) и женщин в машинах у дворца (с. 75). Фигура и путь наши; повязку фигура не передаёт.', at('sukhanov1919', 'с. 73, 75')) },
  ],
  view: 'garden',
  roads: [
    { line: [[-150, (SZ0 + SZ1) / 2], [150, (SZ0 + SZ1) / 2]], width: 14, surface: 'cobble', kerbs: true, ruts: true,
      note: ours('Шпалерная улица перед дворцом.', 'Мостовая и ширина улицы — допущение сцены 1906 года; снег — наш.') },
    { line: [[0, SZ1], [0, CZ1 - 1]], width: 7, surface: 'paved',
      note: ours('Подъезд от ворот к портику.', 'Допущение: плана двора мы не читали.') },
  ],
  smoke: FIRES.map(([x, z]): [number, number, number] => [x, 0.9, z]),
  clutter,
  sources: [
    { id: 'sukhanov1919', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. Суханов',
      title: 'Записки о революции. Кн. 1: Мартовский переворот. Пб.: Изд. З. И. Гржебина, 1919', year: 1919,
      url: 'https://archive.org/details/zapiskiorevoljutsiikn1martovskijpere43',
      note: 'Очевидец, член литературной комиссии Совета. Страницы — по колонтитулу; с. 102 и 107 сверены по снимкам листов 107 и 112, остальные — по распознанному тексту. Сцену ареста Щегловитова пишет «со слов очевидца» (с. 84).' },
    { id: 'shulgin1925', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. В. Шульгин',
      title: 'Дни: записки. Со вступ. ст. и примеч. С. Пионтковского. Л.: Прибой, 1925', year: 1925,
      url: 'https://archive.org/details/shulginvvdnizapiskil192590',
      note: 'Член Временного комитета; пишет враждебно революции — берутся факты обстановки, без оценок. С. 111—123, 131 — по распознанному тексту. С. 214—216 — примечания Пионтковского с текстами воззваний Комитета (отметка S).' },
    { id: 'rodzianko1922', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'М. В. Родзянко',
      title: 'Государственная Дума и февральская 1917 года революция // Архив русской революции. Т. VI. Берлин: Слово, 1922', year: 1922,
      url: 'https://archive.org/details/B-001-027-098-IMAGES',
      note: 'Председатель Думы. Номер страницы стоит на листе, копия их не размечает: с. 58—59, 63, 66 = листы 63—64, 68, 71. С. 63 сверена по снимку листа 68 (воззвание Совета 28 февраля и слово «двоевластие»). Дореформенная орфография в выдержках осовременена.' },
    { id: 'milyukov1919', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'П. Н. Милюков',
      title: 'История второй русской революции. Т. 1: Борьба буржуазной и социалистической революции. Вып. 1, 1919', year: 1919,
      url: 'https://archive.org/details/istorijavtorojrusskojrevoljutsiit1bor28',
      note: 'История, написанная участником; отметка S. С. 24—26 — по распознанному тексту: состав Комитета, совещание в полуциркульном зале, воззвание о выборах в Совет, министерский павильон.' },
    { id: 'kerensky1927', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'A. F. Kerensky',
      title: 'The Catastrophe: Kerensky’s Own Story of the Russian Revolution. New York; London: D. Appleton, 1927', year: 1927,
      url: 'https://archive.org/details/catastrophekeren0000alex',
      note: 'P. 15—19 — по распознанному тексту. Пересказы — перевод редакции. Даты у Керенского сдвинуты: 27 февраля он называет 13 марта (нов. ст. — 12-е).' },
    { id: 'gippius1929', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'З. Н. Гиппиус',
      title: 'Синяя книга. Петербургский дневник 1914—1918. Белград, 1929', year: 1929,
      url: 'https://archive.org/details/1914-1918-1929',
      note: 'Дневник по часам 27 февраля (с. 79—84), квартира на Сергиевской рядом с Таврическим садом. Страницы — по колонтитулу, по распознанному тексту; орфография осовременена.' },
    { id: 'avdeev1923', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Н. Авдеев; Истпарт',
      title: 'Революция 1917 года: хроника событий. Т. 1: Январь — апрель. М.; Пг.: Гос. изд-во, 1923', year: 1923,
      url: 'https://archive.org/details/revoljutsija1917godahronikasobytijm14',
      note: 'Хроника по газетам и протоколам; отметка S. С. 39—43 — по распознанному тексту.' },
    { id: 'buchanan1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Sir George Buchanan',
      title: 'My Mission to Russia and Other Diplomatic Memories. Vol. 2. London; New York: Cassell, 1923', year: 1923,
      url: 'https://archive.org/details/mymissiontorussi02buch',
      note: 'Британский посол. P. 61—63 — по распознанному тексту; пересказы — перевод редакции.' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; заглавие и аннотация прочитаны (OpenAlex) 16.12.2026 для сцены «Смольный»; здесь — только заглавие.' },
  ],
  weather: { cover: 0.4, snow: true,
    note: ours('Морозная ночь, снег во дворе — по соседним дням.', 'Шульгин пишет о морозном дне 26 февраля, Суханов — о грязи со снегом в вестибюле; погоды этой ночи в прочитанном нет (см. пробелы).') },
  gaps: [
    'Арест Щегловитова — пять рассказов: Суханов со слов очевидца (Керенский «от имени народа», Родзянко зовёт в кабинет, с. 84), Шульгин («Дума не проливает крови», с. 116), Родзянко (солдаты не отдали пленника, с. 66), Керенский (сам увёл его в павильон, около 4 часов, p. 17—18), Гиппиус («Родзянко протестовал», с. 82). Час: около трёх у Суханова, около четырёх у Керенского, «5½ часов» у Гиппиус.',
    'Где заседал Совет: комнаты бюджетной комиссии № 11—13, заседание — в № 12 (Суханов, с. 92—93); «Room 13» (Керенский, p. 16); первое заседание назначено на 7 часов, помещением выбран зал заседаний (Милюков, с. 25). Открыто «ровно в 9 часов вечера» (Суханов, с. 96; Авдеев, с. 41). Показана комната № 12.',
    'Когда Комитет решил взять власть: «около полуночи» Милюков объявил решение (Суханов, с. 107); «At midnight… no more wavering» (Керенский, p. 16, с ошибкой в дате); у Шульгина час не назван.',
    'Числа: 25 тысяч солдат к полудню (Бьюкенен, p. 61) и «25 тыс. гарнизона» в оглавлении дня у Суханова; 40 тысяч винтовок из Арсенала — только у Родзянко (с. 58); около 250 депутатов к открытию (Суханов, с. 96).',
    '«Известия» № 1 Совета (28 февраля) на archive.org не найдены: текст воззвания — по перепечатке Родзянко (с. 63) и пересказу Милюкова (с. 26) и Авдеева (с. 42). «Известия» комитета журналистов 27 февраля (Гиппиус, с. 84) не найдены.',
    'Красного банта в прочитанном за 27 февраля нет: у Гвоздева «огромная шелковая розетка» без цвета (Суханов, с. 93). Пулемётов, пулемётных лент и грузовиков каркас не передаёт: о них — в подписях (Суханов, с. 103, 109; Шульгин, с. 117; Керенский, p. 19).',
    'Лица В. В. Шульгина, Н. С. Чхеидзе, М. И. Скобелева, Н. Н. Суханова, К. А. Гвоздева и А. И. Коновалова — из записей полосы «Портреты». Лица М. В. Родзянко, П. Н. Милюкова, А. Ф. Керенского, Ю. М. Стеклова, И. Г. Щегловитова и прочих свои, ни с кого не списаны: их записей в полосе «Портреты» пока нет.',
    'Приказ № 1 (1 марта) — только в «Векторе» (Суханов, с. 198—199); насилие в городе 27 февраля — погромы, стрельба, убитые офицеры — в сцене не изображается.',
    'Винтовка из Арсенала прислонена к колонне Екатерининского зала, кружка чая стоит на полу у ужинающего солдата («другие сидели на полу… и ужинали хлебом, селедкой и чаем», Суханов, с. 102); держать винтовку и кружку в руках фигуры не умеют.',
    'Красный флаг во дворе стоит на крестовине у руки солдата у костра: флаги вились над грузовиками (Шульгин, с. 117), а грузовиков каркас не передаёт; кто держал этот флаг, мы не знаем.',
  ],
};
