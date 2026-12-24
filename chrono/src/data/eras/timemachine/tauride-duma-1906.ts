/* Петербург, Таврический дворец, 27 апреля (10 мая) 1906 года, около шести часов вечера: первое заседание I Государственной думы
   в бывшем зимнем саду дворца, переделанном в зал заседаний. Депутаты только что подписали торжественное обещание; помощники
   пристава обходят ряды с лакированными ящиками, куда кладут записки с именем кандидата в председатели. Через полчаса председателем
   станет С. А. Муромцев, а И. И. Петрункевич скажет «первое свободное слово» — об амнистии. На Шпалерной ждёт толпа. Рамка —
   Историко-культурный стандарт (путь к Великой российской революции); факты, без оценок; даты в двух стилях; насилие не изображается.

   Источники, прочитанные 23 декабря 2026 года по страницам archive.org (V — слова прочитаны на странице издания):
   «Первая Государственная Дума» С. М. Проппера (СПб., 1907), с. 14—25 — газетная летопись дня с часами (с. 17, 19, 20 сверены по
   снимкам листов 20, 22, 23); М. Могилянский, «Первая Государственная дума» (СПб., 1907), с. 4—6 (с. 5 сверена по снимку листа 16);
   А. В. Тыркова-Вильямс, «На путях к свободе» (2-е изд., Лондон, 1990; 1-е — Нью-Йорк, 1952), с. 261—267 — журналистка, очевидица;
   В. Н. Коковцов, «Из моего прошлого», т. I (Париж, 1933), с. 157, 162, 173—176, 179—180; дневник Николая II (М., 1991), с. 258—259,
   263 — по записи исследовательской базы data/research/v90/raw/C.json; Н. А. Бородин, «Государственная Дума в цифрах» (СПб., 1906),
   с. 20 (сверена по снимку листа 25), 22; «Основные государственные законы…» (Казань, 1907), с. 2, 16 (по снимку листа 23), 96;
   В. А. Маклаков, «Первая Государственная Дума» (Париж, 1939), с. 46, 49—50, 57; Н. Ф. Езерский, «Государственная дума первого
   созыва» (Пенза, 1907), с. 24 (по снимку листа 29), 96; «Первая Государственная дума: алфавитный список…» (М.: Сытин, 1906).

   Стенографического отчёта I Думы на archive.org не нашлось (есть отчёты Государственного совета): число записок за Муромцева
   у Могилянского — 426, у Проппера — 326 (gaps). Меры зала, рядов, лож и хор, цвет стен, двор и Шпалерная — реконструкция и так
   названы (fabric.reconstructed). Лица названных людей пока свои: облик придёт из записей полосы «Портреты» (likeness.ts). */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the plan: x east, z south, y up; −z is north, towards the Shpalernaya (the palace's front faces the street) ————
   The hall of sittings (the former winter garden) lies south, on the garden; north of it, behind the chairman's tribune and the boxes,
   the Catherine hall with its rows of columns; then the dome's block and the portico, the court, the railing, the street. Propper: the
   deputies signed the promise «в полуоткрытый зал, помещающийся позади трибуны и министерских лож и отделенный от зала заседаний
   рядом колонн» (p. 19) — the screen between the two halls is a colonnade. All measures are ours (fabric.reconstructed). */
const X0 = -17, X1 = 17, Z0 = -10, Z1 = 16, H = 12.5;           // the hall of sittings
const GZ = 11.6, GF = 5.2;                                       // the gallery (хоры) over the back of the hall: its front, its floor
const EX0 = -30, EX1 = 30, EZ0 = -26, EZ1 = -10.6, EH = 12;      // the Catherine hall
const FZ = -40;                                                  // the palace's front on the court
const CZ0 = -91, CZ1 = FZ - 1.2;                                 // the court
const RZ = -92.5;                                                // the railing on the street
const SZ0 = -114, SZ1 = -94;                                     // the Shpalernaya
const C: [number, number] = [0, -6.4];                           // the centre of the amphitheatre's rows

const WALL = 0xeeeae0, CREAM = 0xe6dfcf, OAKT = 0x5a3a24, GILT_T = 0xc9a24a, GREEN = 0x3e5a3a, FRONT = 0xe9e4d6;
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const r2 = (v: number) => Math.round(v * 100) / 100;
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

/** a wall along z at x, from z0 to z1, with tall windows «от пола до потолка» (Tyrkova, p. 263) every `bay` metres */
function windowWallZ(x: number, z0: number, z1: number, height: number, thick: number, bay: number, ww: number, sill: number, top: number): FabricPart[] {
  const out: FabricPart[] = [];
  const n = Math.floor((z1 - z0) / bay);
  const first = z0 + ((z1 - z0) - (n - 1) * bay) / 2;
  let cursor = z0;
  for (let i = 0; i < n; i++) {
    const c = first + i * bay, a = c - ww / 2, b = c + ww / 2;
    out.push(box(x, 0, (cursor + a) / 2, thick, height, a - cursor, 'plaster', WALL));
    out.push(box(x, 0, c, thick, sill, ww, 'plaster', WALL), box(x, top, c, thick, height - top, ww, 'plaster', WALL));
    out.push(box(x, sill, c, 0.06, top - sill, ww, 'glass', undefined, 0.85));
    /* the glazing bars and the white surround on the inner face */
    for (let k = 1; k < 4; k++) out.push(box(x, sill + ((top - sill) * k) / 4, c, 0.1, 0.06, ww, 'plaster', 0xf6f3ea));
    out.push(box(x - Math.sign(x) * (thick / 2 + 0.04), sill - 0.1, c, 0.08, top - sill + 0.2, ww + 0.36, 'plaster', 0xf6f3ea));
    cursor = b;
  }
  out.push(box(x, 0, (cursor + z1) / 2, thick, height, z1 - cursor, 'plaster', WALL));
  return out;
}

/* ———— the rows: arcs of desks round C, open to the south; three aisles (0°, ±42°); a desk and an armchair for each seat ———— */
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
const seatAt = (row: number, deg: number): [number, number] => {
  const s = SEATS.filter((q) => q.row === row).reduce((b, q) => (Math.abs(q.deg - deg) < Math.abs(b.deg - deg) ? q : b));
  return [s.x, s.z];
};
/* the living figures who sit or stand at their places (people) keep their seats free of the still crowd */
const MUROMTSEV = seatAt(0, -14), PETRUNKEVICH = seatAt(0, -24), PEASANT_A = seatAt(1, 20), PEASANT_B = seatAt(3, 55), PRIEST_A = seatAt(2, -60),
  PRIEST_B = seatAt(4, -56), WORKER_B = seatAt(3, 12), FROCK = seatAt(1, -8), SUIT = seatAt(2, 30), PEASANT_C = seatAt(5, 30);
const LIVING: [number, number][] = [MUROMTSEV, PETRUNKEVICH, PEASANT_A, PEASANT_B, PRIEST_A, PRIEST_B, WORKER_B, FROCK, SUIT, PEASANT_C];
/* the still deputies in the armchairs: Propper — of 436 present «только в амфитеатре для депутатов было свободно несколько десятков
   мест» (pp. 18, 24); a hash leaves about one seat in eight empty */
const DEPUTIES: [number, number, number][] = SEATS
  .filter((s) => !LIVING.some(([x, z]) => Math.hypot(x - s.x, z - s.z) < 0.4) && hash1(s.x * 1.7 + s.z * 2.9) > 0.13)
  .map((s): [number, number, number] => [s.x, s.z, r2(s.turn + (hash1(s.x + s.z * 3.3) - 0.5) * 24)]);

function rows(): FabricPart[] {
  const out: FabricPart[] = [];
  for (const s of SEATS) {
    const a = (s.deg * Math.PI) / 180, dx = Math.sin(a), dz = Math.cos(a);
    /* the desk before the seat (towards C) and the armchair under the sitter, its back away from the tribune */
    out.push(box(r2(s.x - dx * 0.55), 0, r2(s.z - dz * 0.55), 0.94, 0.74, 0.38, 'oak', OAKT, undefined, s.turn));
    out.push(box(r2(s.x - dx * 0.55), 0.74, r2(s.z - dz * 0.55), 0.98, 0.03, 0.44, 'oak', 0x3e2616, undefined, s.turn));
    out.push(box(r2(s.x + dx * 0.06), 0, r2(s.z + dz * 0.06), 0.56, 0.44, 0.5, 'cloth', 0x7a2a26, undefined, s.turn));
    out.push(box(r2(s.x + dx * 0.32), 0.44, r2(s.z + dz * 0.32), 0.56, 0.52, 0.08, 'cloth', 0x7a2a26, undefined, s.turn));
  }
  return out;
}

/* ———— the presidium: the chairman's high tribune against the colonnade, the orator's tribune below it, the table of the secretaries;
   the boxes left and right of the chairman's place: Mogilyansky — «В ложах слева и справа председательского места помещаются члены
   Государственного Совета и министры с Горемыкиным во главе» (p. 5); which box was whose is ours ———— */
const TRIB = { x0: -3, x1: 3, z0: Z0, z1: -7.3, h: 2.0 };
const MBOX = { x0: -15.6, x1: -8.2, z0: Z0, z1: -6.6, h: 1.1 };   // the ministers' box (west)
const SBOX = { x0: 8.2, x1: 15.6, z0: Z0, z1: -6.6, h: 1.1 };     // the State Council's box (east)
function presidium(): FabricPart[] {
  const out: FabricPart[] = [];
  /* the chairman's tribune: a stepped oak dais, the high chair, the desk with its green cloth */
  out.push(box(0, 0, (TRIB.z0 + TRIB.z1) / 2, TRIB.x1 - TRIB.x0, TRIB.h, TRIB.z1 - TRIB.z0, 'oak', OAKT));
  out.push(box(0, 0, TRIB.z1 + 0.3, TRIB.x1 - TRIB.x0 - 0.6, TRIB.h * 0.5, 0.6, 'oak', 0x4a2e1c));
  out.push(box(0, TRIB.h, -7.75, 3.4, 0.82, 0.7, 'oak', 0x3e2616), box(0, TRIB.h + 0.82, -7.75, 3.5, 0.03, 0.76, 'cloth', GREEN));
  out.push(box(0, TRIB.h, -9.0, 0.8, 0.5, 0.7, 'cloth', 0x7a2a26), box(0, TRIB.h + 0.5, -9.4, 0.8, 1.3, 0.12, 'cloth', 0x7a2a26), box(0, TRIB.h + 1.8, -9.4, 0.9, 0.08, 0.16, 'gilt', GILT_T));
  for (const s of [-1, 1]) out.push(box(s * 1.15, TRIB.h, -9.0, 0.6, 0.46, 0.6, 'cloth', 0x6a2a24), box(s * 1.15, TRIB.h + 0.46, -9.32, 0.6, 1.0, 0.1, 'cloth', 0x6a2a24));
  out.push(box(0, TRIB.h + 0.85, -7.62, 0.5, 0.01, 0.34, 'paper', 0xe8e2d2));
  /* the wall of panels behind the chairman (the rest of the north side is the colonnade) */
  out.push(box(0, 0, Z0 - 0.15, 9, 7.6, 0.3, 'plaster', CREAM), box(0, 7.6, Z0 - 0.12, 9.4, 0.3, 0.36, 'gilt', GILT_T));
  out.push(box(0, 3.6, Z0 + 0.03, 3.2, 3.6, 0.04, 'cloth', 0x6a2a26), box(0, 7.2, Z0 + 0.05, 3.6, 0.2, 0.06, 'gilt', GILT_T));
  /* the orator's tribune and the secretaries' long table before it */
  out.push(box(0, 0, -6.55, 1.5, 1.2, 0.9, 'oak', OAKT), box(0, 1.2, -6.55, 1.6, 0.05, 1.0, 'oak', 0x3e2616));
  out.push(box(0, 0, -5.35, 5.6, 0.75, 0.95, 'oak', OAKT), box(0, 0.75, -5.35, 5.7, 0.03, 1.0, 'cloth', GREEN));
  for (const x of [-2.2, -0.9, 0.9, 2.2]) out.push(box(x, 0, -4.55, 0.52, 0.46, 0.5, 'cloth', 0x6a2a24), box(x, 0.46, -4.3, 0.52, 0.5, 0.08, 'cloth', 0x6a2a24));
  /* the two boxes: a raised floor, a gilt rail on balusters, armchairs */
  for (const b of [MBOX, SBOX]) {
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    out.push(box(cx, 0, cz, b.x1 - b.x0, b.h, b.z1 - b.z0, 'oak', 0x4a2e1c));
    out.push({ kind: 'colonnade', at: [cx, b.h, b.z1 - 0.1], size: [b.x1 - b.x0, 0.85, 0.06], count: 18, order: 'post', material: 'oak', tint: 0xeee8da });
    out.push(box(cx, b.h + 0.85, b.z1 - 0.1, b.x1 - b.x0, 0.07, 0.16, 'gilt', GILT_T));
    out.push({ kind: 'colonnade', at: [b.x0 < 0 ? b.x1 - 0.1 : b.x0 + 0.1, b.h, cz], size: [b.z1 - b.z0, 0.85, 0.06], turn: 90, count: 8, order: 'post', material: 'oak', tint: 0xeee8da });
    for (let i = 0; i < 6; i++) for (const zz of [-7.6, -8.8]) {
      const x = b.x0 + 0.9 + i * 1.15;
      out.push(box(x, b.h, zz, 0.54, 0.44, 0.5, 'cloth', 0x7a2a26), box(x, b.h + 0.44, zz - 0.25, 0.54, 0.6, 0.08, 'cloth', 0x7a2a26));
    }
    out.push({ kind: 'stair', at: [b.x0 < 0 ? b.x1 + 0.5 : b.x0 - 0.5, 0, -8.2], size: [0.9, b.h, 1.0], count: 4, material: 'oak', tint: 0x4a2e1c });
  }
  return out;
}

/* ———— the gallery (хоры) over the back of the hall: its floor on columns, the balustrade, benches for the public and for the press
   Propper: «Для публики отведено на хорах всего несколько десятков мест» (p. 17); Mogilyansky: «В ложах второго яруса публика в
   очень небольшом количестве» and two boxes for the press (p. 5). The press's place at the gallery's west end is ours ———— */
function gallery(): FabricPart[] {
  const out: FabricPart[] = [];
  out.push(box(0, GF - 0.35, (GZ + Z1) / 2, X1 - X0, 0.35, Z1 - GZ, 'plaster', 0xf2eee4));
  out.push(box(0, GF, (GZ + Z1) / 2 + 0.3, X1 - X0 - 0.4, 0.02, Z1 - GZ - 0.6, 'parquet'));
  out.push({ kind: 'colonnade', at: [0, -0.32, GZ + 0.35], size: [X1 - X0 - 1.2, GF - 0.03, 0.55], count: 10, order: 'ionic', material: 'plaster', tint: 0xf4f1e8 });
  out.push({ kind: 'colonnade', at: [0, GF, GZ + 0.1], size: [X1 - X0 - 0.4, 0.95, 0.07], count: 46, order: 'post', material: 'plaster', tint: 0xf4f1e8 });
  out.push(box(0, GF + 0.95, GZ + 0.1, X1 - X0 - 0.4, 0.08, 0.22, 'oak', OAKT));
  /* the benches in three steps (the back ones raised) */
  for (let k = 0; k < 3; k++) {
    const z = GZ + 1.0 + k * 1.05, y = GF + k * 0.3;
    if (k) out.push(box(0, GF, z, X1 - X0 - 0.6, k * 0.3, 1.05, 'oak', 0x4a2e1c));
    out.push(box(1.5, y, z + 0.1, 26, 0.44, 0.4, 'cloth', 0x6a2a26), box(1.5, y + 0.44, z + 0.34, 26, 0.45, 0.06, 'oak', OAKT));
  }
  /* the press: a partition and a long writing board at the west end */
  out.push(box(-11.6, GF, GZ + 2.2, 0.08, 1.1, 3.4, 'oak', OAKT));
  out.push(box(-14.2, GF, GZ + 0.75, 4.6, 0.78, 0.5, 'oak', OAKT), box(-14.2, GF + 0.78, GZ + 0.75, 4.7, 0.03, 0.56, 'cloth', GREEN));
  /* the stair up to the gallery in the hall's south-east corner */
  out.push({ kind: 'stair', at: [16.0, 0, GZ - 4.2], size: [1.6, GF, 4.0], count: 18, material: 'oak', tint: 0x4a2e1c, turn: 180 });
  return out;
}

/* ———— the court and the street ———— */
function railing(): FabricPart[] {
  const out: FabricPart[] = [];
  for (const [a, b] of [[-62, -4.2], [4.2, 62]] as const) {
    out.push(box((a + b) / 2, 0, RZ, b - a, 0.6, 0.6, 'stone', 0xb8b0a2));
    out.push({ kind: 'colonnade', at: [(a + b) / 2, 0.6, RZ], size: [b - a, 2.4, 0.04], count: Math.round((b - a) / 0.16), order: 'post', material: 'iron', tint: 0x1e1f20 });
    out.push(box((a + b) / 2, 2.9, RZ, b - a, 0.06, 0.08, 'iron', 0x1e1f20));
    for (let x = a; x <= b + 0.01; x += (b - a) / 6) out.push(box(r2(x), 0, RZ, 0.9, 3.4, 0.9, 'stone', 0xd6cfc0));
  }
  /* the gate's two big piers, its leaves stood open */
  for (const s of [-1, 1]) out.push(box(s * 4.6, 0, RZ, 1.2, 4.6, 1.2, 'stone', 0xd6cfc0), box(s * 4.6, 4.6, RZ, 1.5, 0.4, 1.5, 'stone', 0xe6e0d2));
  for (const s of [-1, 1]) out.push(box(s * 3.6, 0, RZ + 1.6, 0.06, 2.6, 2.0, 'iron', 0x1e1f20, undefined, s * 20));
  return out;
}

const fabric: FabricPart[] = [
  /* the ground: the court's lawn, its gravel ways, the street's cobbles, the garden south of the palace */
  box(0, -0.11, -60, 260, 0.08, 220, 'grass', 0x5a7a3a),
  box(0, -0.04, (CZ0 + CZ1) / 2, 76, 0.04, CZ1 - CZ0, 'gravel'),
  ...[-1, 1].map((s) => box(s * 21, -0.02, -66, 26, 0.04, 36, 'grass', 0x5d8a3c)),
  /* the new flower beds of the court: Propper — «появились цветники» (p. 16); their shape and colours are ours */
  ...[-1, 1].flatMap((s) => [box(s * 21, 0, -66, 9, 0.12, 6, 'earth', 0x4a3424), box(s * 21, 0.12, -66, 7.6, 0.06, 4.6, 'foliage', 0x6a8a3a),
    ...[[-2.6, -1.2], [0, 1.1], [2.6, -0.8], [-1.2, 1.6], [1.4, -1.6]].map(([dx, dz]) => box(s * 21 + dx!, 0.16, -66 + dz!, 0.9, 0.08, 0.9, 'cloth', [0xc0303a, 0xe8d23a, 0xd8d0e8][(dx! > 0 ? 1 : 0) + (dz! > 0 ? 1 : 0)]))]),
  box(0, -0.06, (SZ0 + SZ1) / 2, 260, 0.06, SZ1 - SZ0, 'cobble', 0x6a665e),
  /* the hall's floor, its parquet and the carpet of the aisles; the ceiling with its cornice and the skylight's frames */
  box(0, -0.06, (Z0 + Z1) / 2, X1 - X0, 0.06, Z1 - Z0, 'parquet'),
  box(0, -0.06, (EZ1 + Z0) / 2, EX1 - EX0, 0.06, Z0 - EZ1 + 0.6, 'parquet'),
  ...AISLES.map((a) => {
    const rad = (a * Math.PI) / 180, L = 15.5;
    return box(r2(C[0] + Math.sin(rad) * (4.2 + L / 2)), 0.004, r2(C[1] + Math.cos(rad) * (4.2 + L / 2)), 1.3, 0.01, L, 'cloth', 0x6a2a26, undefined, a);
  }),
  box(0, H, (Z0 + Z1) / 2, X1 - X0 + 0.8, 0.4, Z1 - Z0 + 0.6, 'plaster', 0xf4f1e8),
  box(0, H - 0.04, (Z0 + Z1) / 2, 16, 0.06, 14, 'glass', undefined, 0.5),
  ...Array.from({ length: 7 }, (_, i) => box(-8 + i * (16 / 6), H - 0.12, (Z0 + Z1) / 2, 0.14, 0.14, 14, 'plaster', 0xe0d8c4)),
  ...[Z0 + 0.15, Z1 - 0.15].map((z) => box(0, H - 0.55, z, X1 - X0, 0.55, 0.3, 'plaster', 0xe0d8c4)),
  ...[X0 + 0.15, X1 - 0.15].map((x) => box(x, H - 0.55, (Z0 + Z1) / 2, 0.3, 0.55, Z1 - Z0, 'plaster', 0xe0d8c4)),
  /* the long walls with their tall windows on the garden; the south wall behind the gallery with three more */
  ...windowWallZ(X0 - 0.3, Z0, Z1, H, 0.6, 3.6, 2.2, 0.5, 10.6),
  ...windowWallZ(X1 + 0.3, Z0, Z1, H, 0.6, 3.6, 2.2, 0.5, 10.6),
  box(0, 0, Z1 + 0.3, X1 - X0 + 1.2, H, 0.6, 'plaster', WALL),
  ...[-9, 0, 9].map((x) => box(x, GF + 1.4, Z1 - 0.02, 2.4, 4.6, 0.06, 'glass', undefined, 0.8)),
  /* the north side: the colonnade between the hall and the Catherine hall, over the boxes and either side of the panelled wall */
  ...[[-16.4, -4.6], [4.6, 16.4]].map(([a, b]) => ({ kind: 'colonnade', at: [(a! + b!) / 2, -0.44, Z0 - 0.3], size: [b! - a!, 10.04, 0.8], count: 4, order: 'ionic', material: 'plaster', tint: 0xf4f1e8 } as FabricPart)),
  box(0, 9.6, Z0 - 0.3, X1 - X0, H - 9.6, 0.9, 'plaster', WALL),
  ...presidium(), ...rows(), ...gallery(),

  /* the Catherine hall: two rows of columns along its length, the floor, the ceiling; its north wall is the dome's block */
  box((EX0 + EX1) / 2, -0.06, (EZ0 + EZ1) / 2, EX1 - EX0, 0.06, EZ1 - EZ0, 'parquet'),
  box((EX0 + EX1) / 2, EH, (EZ0 + EZ1) / 2, EX1 - EX0 + 0.8, 0.4, EZ1 - EZ0 + 0.6, 'plaster', 0xf4f1e8),
  ...[-14.6, -22.0].map((z) => ({ kind: 'colonnade', at: [0, -0.5, z], size: [EX1 - EX0 - 2, EH - 0.1, 0.9], count: 18, order: 'ionic', material: 'plaster', tint: 0xf6f3ea } as FabricPart)),
  ...windowWallZ(EX0 - 0.3, EZ0, EZ1, EH, 0.6, 4.6, 2.2, 0.6, 9.8),
  ...windowWallZ(EX1 + 0.3, EZ0, EZ1, EH, 0.6, 4.6, 2.2, 0.6, 9.8),
  box(-17.5, 0, EZ0 - 0.3, 25, EH, 0.6, 'plaster', WALL), box(17.5, 0, EZ0 - 0.3, 25, EH, 0.6, 'plaster', WALL),
  box(0, 5.2, EZ0 - 0.3, 10, EH - 5.2, 0.6, 'plaster', WALL),
  /* where the Catherine hall meets the hall of sittings beyond the boxes, the plain wall's two short returns */
  box(-23.5, 0, Z0 - 0.3, 13, EH, 0.6, 'plaster', WALL), box(23.5, 0, Z0 - 0.3, 13, EH, 0.6, 'plaster', WALL),
  /* the table in the colonnade with the gilded book of the promise */
  box(6.2, 0, -12.4, 2.4, 0.76, 1.0, 'oak', OAKT), box(6.2, 0.76, -12.4, 2.5, 0.03, 1.1, 'cloth', GREEN),
  /* the dome's block, the portico on the court, the wings that close the court */
  { kind: 'box', at: [0, 0, (FZ + EZ0 - 0.6) / 2], size: [34, 16, EZ0 - 0.6 - FZ], material: 'plaster', tint: FRONT, dress: { style: 'classical', floors: 1, bays: 3, roof: 'flat', plinth: 0.9 } },
  { kind: 'dome', at: [0, 16, (FZ + EZ0) / 2], size: [16, 7, 16], material: 'iron', tint: 0x6a7a6e },
  { kind: 'cylinder', at: [0, 15.6, (FZ + EZ0) / 2], size: [17, 0.8, 17], material: 'plaster', tint: FRONT },
  { kind: 'colonnade', at: [0, 0.9, FZ - 2.6], size: [16, 10.2, 1.0], count: 6, order: 'doric', material: 'plaster', tint: 0xf4f1e8 },
  { kind: 'gable', at: [0, 11.1, FZ - 2.6], size: [18, 3.2, 2.0], material: 'plaster', tint: FRONT },
  { kind: 'stair', at: [0, 0, FZ - 4.2], size: [14, 0.9, 1.8], count: 5, material: 'stone', tint: 0xb8b0a2 },
  ...[-1, 1].map((s) => ({ kind: 'box', at: [s * 32, 0, FZ + 7], size: [30, 11, 14], material: 'plaster', tint: FRONT,
    dress: { style: 'classical', floors: 1, bays: 6, roof: 'hip', roofMaterial: 'iron', plinth: 0.8 } } as FabricPart)),
  ...[-1, 1].map((s) => ({ kind: 'box', at: [s * 52, 0, -66], size: [14, 12, 52], material: 'plaster', tint: FRONT,
    dress: { style: 'classical', floors: 2, bays: 10, roof: 'hip', roofMaterial: 'iron', plinth: 0.8 } } as FabricPart)),
  /* the sentry's box in the corner of the court: Propper — «в углу двора появилась будка с часовым» (p. 16) */
  box(36, 0, -88.4, 1.2, 2.4, 1.2, 'board', 0x2a2a2a), { kind: 'gable', at: [36, 2.4, -88.4], size: [1.4, 0.5, 1.4], material: 'board', tint: 0x2a2a2a },
  ...Array.from({ length: 6 }, (_, i) => box(36 + (i % 2 ? 0.61 : -0.61), 0.1 + Math.floor(i / 2) * 0.75, -88.4, 0.02, 0.5, 1.21, 'board', i % 2 ? 0xe8e2d2 : 0x1a1a1a)),
  ...railing(),
  /* across the Shpalernaya: the street's houses, their fronts hung with flags — «Всюду флаги» (Tyrkova, p. 263); «С утра город
     украсился флагами» (Mogilyansky, p. 4). Which flags and where are ours */
  ...[[-88, -60, 4], [-58, -26, 4], [-24, 6, 5], [8, 40, 4], [42, 70, 3], [72, 100, 4]].map(([a, b, fl]) =>
    ({ kind: 'box', at: [(a! + b!) / 2, 0, -124], size: [b! - a! - 0.4, fl! * 4 + 1.2, 14], material: 'plaster', tint: [0xd8c8a0, 0xc8b8a8, 0xb8a888, 0xd0c0b0][Math.abs(a!) % 4],
      dress: { style: 'tenement', floors: fl!, bays: Math.round((b! - a!) / 3.4), roof: 'hip', roofMaterial: 'iron', plinth: 0.6 } } as FabricPart)),
  ...[-80, -50, -18, 14, 48, 80].flatMap((x) => [
    box(x, 6.0, -116.6, 0.06, 0.06, 1.8, 'iron', 0x1e1f20, undefined, 0),
    box(x, 5.0, -115.8, 0.02, 0.33, 1.4, 'cloth', 0xf2f0ea), box(x, 4.67, -115.8, 0.02, 0.33, 1.4, 'cloth', 0x2a4a9a), box(x, 4.34, -115.8, 0.02, 0.33, 1.4, 'cloth', 0xb02a2a),
  ]),
];

/* ———— the crowd: still figures (one draw a kind) ———— */
const STREET_CROWD: [number, number, number][] = Array.from({ length: 260 }, (_, i): [number, number, number] => {
  const side = i % 2 ? 1 : -1, x = side * (5.2 + hash1(i * 0.71) * 72), z = SZ1 - 1.0 - hash1(i * 1.37 + 5) * 15.5;
  return [r2(x), r2(z), r2(facing([x, z], [0, RZ]) + (hash1(i * 3.3) - 0.5) * 70)];
}).filter(([x, z]) => Math.abs(x) > 3.6 && !(Math.abs(x + 12) < 2.4 && Math.abs(z + 100) < 2.4) && !(Math.abs(x - 14) < 2.4 && Math.abs(z + 99) < 2.4));
/* the passage kept open between the railing and the street: a thin crowd pressed along it */
const PASSAGE_CROWD: [number, number, number][] = [-1, 1].flatMap((s) => Array.from({ length: 14 }, (_, i): [number, number, number] =>
  [r2(s * (2.6 + hash1(i + s) * 0.6)), r2(SZ1 - 1.2 - i * 1.05), s < 0 ? 90 : -90]));
const PUBLIC: [number, number, number, number][] = [0, 1, 2].flatMap((k) => Array.from({ length: 26 }, (_, i): [number, number, number, number] =>
  [r2(-10.6 + i * 1.0 + (hash1(i * 2.1 + k) - 0.5) * 0.2), r2(GZ + 1.15 + k * 1.05), 180 + r2((hash1(i + k * 7) - 0.5) * 30), GF + k * 0.3]))
  .filter(([x, z], n) => hash1(n * 1.9) > 0.3 && !(Math.abs(x + 3.4) < 0.7 && z < GZ + 1.6) && !(Math.abs(x - 4.2) < 0.7 && z < GZ + 1.6));
const PRESS: [number, number, number, number][] = [[-16.0, GZ + 1.25, 180, GF], [-15.1, GZ + 1.3, 175, GF], [-12.6, GZ + 1.25, 185, GF], [-14.6, GZ + 2.4, 180, GF + 0.3], [-12.9, GZ + 2.4, 170, GF + 0.3]];
const BOX_SITTERS: [number, number, number, number][] = [
  ...[-14.7, -13.55, -12.4, -10.1].map((x): [number, number, number, number] => [x, -7.6, 180, MBOX.h]),
  ...[-14.7, -12.4, -11.25].map((x): [number, number, number, number] => [x, -8.8, 180, MBOX.h]),
  ...[9.1, 10.25, 11.4, 12.55, 13.7, 14.85].map((x): [number, number, number, number] => [x, -7.6, 180, SBOX.h]),
  ...[9.1, 11.4, 13.7, 14.85].map((x): [number, number, number, number] => [x, -8.8, 180, SBOX.h]),
];
/* in the court: coachmen by their carriages, policemen along the drive (Propper: «у входовъ служители въ мундирахъ и полиція», p. 16) */
const COURT: [number, number, number][] = [[-11.6, -50.4, 270], [-15.4, -56.6, 260], [15.6, -52.4, 90], ...[-1, 1].flatMap((s) => [-52, -60, -68, -76, -84].map((z): [number, number, number] => [s * 4.6, z, s < 0 ? 90 : -90]))];
const KULUAR: [number, number, number][] = [[-20, -18.2, 40], [-19, -17.4, 220], [-8, -24.4, 90], [-6.8, -24.6, 270], [14, -18.6, 160], [15, -19.4, 330], [22, -12.4, 180], [-24, -24.6, 0]];

const clutter: Scatter[] = [
  { kind: 'sitter', at: DEPUTIES,
    note: yes('Депутаты в креслах амфитеатра: первое заседание открыто при 436 членах Думы, свободными остались несколько десятков мест.',
      at('propper1907', 'с. 18, 24')) },
  { kind: 'sitter', at: BOX_SITTERS,
    note: once('Министры и члены Государственного совета в ложах по сторонам председательского места.',
      'Могилянский: «В ложах слева и справа председательского места помещаются члены Государственного Совета и министры с Горемыкиным во главе» (1907, с. 5); Проппер: «В министерской ложе все министры налицо», ложа Совета «переполнена» (с. 18). Чья ложа слева, чья справа, и места в них — наши.',
      at('mog1907', 'с. 5'), at('propper1907', 'с. 18')) },
  { kind: 'sitter', at: PUBLIC,
    note: yes('Публика на хорах: для неё отвели всего несколько десятков мест.', at('propper1907', 'с. 17'), at('mog1907', 'с. 5')) },
  { kind: 'sitter', at: PRESS,
    note: once('Журналисты на хорах.', 'Могилянский: «Для прессы отведены две ложи» (с. 5); Проппер: «Даже из представителей печати немногие успели достать билеты» (с. 17). Что ложи печати были на хорах, у западного края, — наше допущение.',
      at('mog1907', 'с. 5'), at('propper1907', 'с. 17')) },
  { kind: 'stander', at: KULUAR,
    note: ours('Депутаты в кулуарах — в Екатерининском зале.', 'Проппер называет Екатерининский зал «аван-залом, кулуарами русского парламента» (с. 17); кто стоял там во время выборов, не сказано: фигуры наши.', at('propper1907', 'с. 17')) },
  { kind: 'stander', at: COURT,
    note: once('Извозчики у экипажей и городовые вдоль подъезда.', 'Проппер: «у входовъ служители въ мундирахъ и полиція» (с. 16); экипажи — у Тырковой-Вильямс (с. 263). Число и места фигур наши.', at('propper1907', 'с. 16'), at('tyrkova1990', 'с. 263')) },
  { kind: 'stander', at: STREET_CROWD,
    note: yes('Толпа на Шпалерной: студенты, молодёжь, дамы, простонародье, интеллигенция. Многотысячная, она ждёт до конца заседания.',
      at('propper1907', 'с. 16, 22')) },
  { kind: 'stander', at: PASSAGE_CROWD,
    note: yes('Узкий проход для депутатов, который с трудом держат конные и пешие городовые.', at('propper1907', 'с. 16')) },
  { kind: 'horse', at: [[-6.4, -97.6, 90], [7.2, -101.8, -80], [-9.0, -106.2, 95]],
    note: once('Лошади конных городовых у прохода.', 'Проппер: «Конные и пешие городовые с трудом сохраняли узкий проход для депутатов» (с. 16). Сколько их было, масть и места наши.', at('propper1907', 'с. 16')) },
  { kind: 'droshky', at: [[-13, -50, 0], [-17, -56, 10], [14, -52, -10]],
    note: once('Экипажи и извозчики, на которых депутаты приехали из Зимнего.', 'Тыркова-Вильямс: утром «вереницы экипажей и извозчиков» шли в Зимний дворец, оттуда — «в другой, свой дворец» (1990, с. 263); Проппер и Могилянский пишут, что многие депутаты шли из Зимнего пароходами (с. 15; с. 4). Где стояли экипажи во дворе, наше.',
      at('tyrkova1990', 'с. 263'), at('propper1907', 'с. 15'), at('mog1907', 'с. 4')) },
  { kind: 'horse', at: [[-13.05, -48.2, 0], [-17.4, -54.2, 10], [13.7, -50.2, -10]],
    note: ours('Лошади в оглоблях.', 'Масть и упряжь — допущение.') },
  { kind: 'lantern', at: [[-60, SZ1 - 0.6, 0], [-30, SZ1 - 0.6, 0], [30, SZ1 - 0.6, 0], [60, SZ1 - 0.6, 0], [-8, CZ1 - 3, 0], [8, CZ1 - 3, 0]],
    note: ours('Фонари на Шпалерной и у портика.', 'Уличного освещения у Таврического дворца никто из прочитанных очевидцев не описал; день был ясный (Тыркова-Вильямс, с. 263). Фонари — допущение.', at('tyrkova1990', 'с. 263')) },
  { kind: 'chandelier', at: [[0, -1, 0, H - 1.6], [-8, 4, 0, H - 1.6], [8, 4, 0, H - 1.6]], scale: 0.7,
    note: ours('Люстры зала заседаний.', 'Тыркова-Вильямс: дворец «весь белый снаружи и внутри», с высокими, от пола до потолка, окнами (1990, с. 263); о люстрах она не пишет. Люстры и их рисунок — наши.', at('tyrkova1990', 'с. 263')) },
  { kind: 'chandelier', at: [[-18, -18.3, 0, EH - 1.4], [0, -18.3, 0, EH - 1.4], [18, -18.3, 0, EH - 1.4]], scale: 0.6,
    note: ours('Люстры Екатерининского зала.', 'Проппер называет зал «прекрасным, украшенным рядами колонн» (с. 17); люстры — допущение.', at('propper1907', 'с. 17')) },
  { kind: 'bench', at: [[-30, -60, 90], [30, -60, -90], [-30, -72, 90], [30, -72, -90]],
    note: ours('Скамьи во дворе.', 'Двор, «газон» и «цветники» — у Проппера (с. 16); скамьи — допущение.', at('propper1907', 'с. 16')) },
];

const DEP = 'Лицо не изображено; одежда — по описанию депутатов в тот же день: «в рабочих блузах, рубашках-косоворотках, а за ними толпа крестьян в самых разнообразных костюмах» (Коковцов, т. I, с. 173 — о Георгиевском зале утром). ';

export const taurideDuma1906: RoomScene = {
  schemaVersion: '2.25',
  id: 'tauride-duma-1906',
  place: 'Петербург',
  title: 'Таврический дворец: первая Дума',
  year: 1906,
  date: '1906-05-10',
  hour: 17.9,
  lat: 59.9458,
  lng: 30.378,
  north: 0,
  calendar: 'julian',
  dateLine: '27 апреля (10 мая) 1906 года, около шести вечера',
  person: { name: 'С. А. Муромцев', life: 'профессор права; в этот вечер избран первым председателем Государственной думы' },
  lede: yes('Бывший зимний сад Таврического дворца, 27 апреля (10 мая) 1906 года. Первая Дума выбирает председателя: помощники пристава собирают записки. На Шпалерной ждёт толпа.',
    at('propper1907', 'с. 16—19')),
  spaces: [
    { id: 'zal', name: 'Зал заседаний', kind: 'interior', bounds: [X0 + 0.6, X1 - 0.6, Z0 + 0.6, Z1 - 0.6], ceiling: H - 0.3,
      blocks: [[TRIB.x0, TRIB.x1, Z0, TRIB.z1 + 0.6], [MBOX.x0, MBOX.x1, Z0, MBOX.z1], [SBOX.x0, SBOX.x1, Z0, SBOX.z1], [-2.9, 2.9, -5.9, -4.85], [-0.8, 0.8, -7.1, -6.0], [15.0, 17, GZ - 6.4, GZ]],
      eye: [9.4, 1.7, 9.6], aim: [-1.0, 2.2, -6.4], fov: 64,
      doors: [{ to: 'ekat', at: [-5.8, Z0 + 0.7], label: 'Сквозь колонны — в Екатерининский зал' }, { to: 'hory', at: [15.6, GZ - 5.4], label: 'Наверх, на хоры' }] },
    { id: 'hory', name: 'Хоры', kind: 'interior', floor: GF, bounds: [X0 + 0.6, X1 - 0.6, GZ + 0.5, Z1 - 0.6], ceiling: H - 0.3,
      eye: [-9.6, GF + 1.7, GZ + 0.7], aim: [1.0, 1.6, -5.8], fov: 62,
      doors: [{ to: 'zal', at: [15.6, GZ + 1.2], label: 'Вниз, в зал' }] },
    { id: 'ekat', name: 'Екатерининский зал', kind: 'interior', bounds: [EX0 + 0.6, EX1 - 0.6, EZ0 + 0.6, EZ1 - 0.3], ceiling: EH - 0.3,
      blocks: [[5.0, 7.4, -12.9, -11.9]],
      eye: [-14, 1.7, -12.2], aim: [6.2, 1.6, -18.6], fov: 62,
      doors: [{ to: 'zal', at: [-5.8, EZ1 - 0.4], label: 'В зал заседаний' }, { to: 'dvor', at: [0, EZ0 + 0.7], label: 'Через вестибюль — на парадный двор' }] },
    { id: 'dvor', name: 'Парадный двор', kind: 'yard', bounds: [-38, 38, CZ0 + 0.6, CZ1], ceiling: 60,
      blocks: [[35.2, 36.8, -89.2, -87.6], [-25.6, -16.4, -69.2, -62.8], [16.4, 25.6, -69.2, -62.8]],
      eye: [-7, 1.7, -78], aim: [0, 5, -44], fov: 60,
      doors: [{ to: 'ekat', at: [0, CZ1 - 0.3], label: 'Под портик, во дворец' }, { to: 'street', at: [0, CZ0 + 0.8], label: 'За ворота, на Шпалерную' }] },
    { id: 'street', name: 'Шпалерная улица', kind: 'street', bounds: [-90, 90, SZ0 + 0.6, SZ1 - 0.4], ceiling: 60,
      eye: [-22, 1.7, -108], aim: [0, 5, -80], fov: 60,
      doors: [{ to: 'dvor', at: [0, SZ1 - 0.6], label: 'В ворота, к дворцу' }] },
  ],
  fabric: {
    parts: fabric,
    measure: ours('Зал заседаний устроен в бывшем зимнем саду «князя Тавриды»; позади трибуны, за рядом колонн, — Екатерининский зал, ставший кулуарами.',
      'Проппер: в 5 часов «открылись двери „зимнего сада“ князя Тавриды», превращённого в «обширный, удобный зал заседаний»; Екатерининский зал — «аван-зал, кулуары» (с. 17); зал для подписей — «позади трибуны и министерских лож», отделён «рядом колонн» (с. 19). Тыркова-Вильямс: зал «полуциркульный», дворец «весь белый снаружи и внутри», окна «от пола до потолка» (1990, с. 263—264). Обмеров нет: размеры, ряды и их число — наши.',
      at('propper1907', 'с. 17, 19'), at('tyrkova1990', 'с. 263—264')),
    reconstructed: [
      'Зал заседаний 34 × 26 м, высота 12,5 м; Екатерининский зал 60 × 15 м, высота 12 м; двор 76 × 50 м; Шпалерная шириной 20 м — наши меры: обмеров и плана 1906 года в прочитанных изданиях нет.',
      'Восемь дуговых рядов кресел с пюпитрами вокруг трибуны, три прохода, ковровые дорожки — схема по словам «полуциркульный зал» (Тыркова-Вильямс, с. 264) и «в проходах между креслами депутатов» (Проппер, с. 19); пол ровный, ступеней амфитеатра мы не знаем.',
      'Высокая трибуна председателя с креслом и столом под зелёным сукном, трибуна оратора под ней, стол секретарей — наш рисунок; в источниках названы «председательская трибуна» (Проппер, с. 17, 20), «трибуна ораторов» (Тыркова-Вильямс, с. 267).',
      'Ложи: министров — слева (на западе), Государственного совета — справа; обе на полу зала у трибуны. Могилянский пишет только, что ложи были «слева и справа председательского места» (с. 5).',
      'Хоры — галерея на колоннах над задней частью зала, со скамьями в три ступени; ложи печати на её западном краю — допущение (Могилянский: «ложи второго яруса», две ложи для прессы, с. 5).',
      'Колоннада между залом заседаний и Екатерининским залом — по словам Проппера о зале для подписей «отделенном от зала заседаний рядом колонн» (с. 19); что это та же колоннада Екатерининского зала, — наше допущение.',
      'Белые стены, золочёные карнизы, малиновая обивка, верхний свет в потолке, люстры — наше убранство; Тыркова-Вильямс называет только белизну дворца и высокие окна в сад (с. 263).',
      'Фасад с куполом и шестиколонным портиком, крылья вокруг двора, решётка с воротами, будка, газоны и цветники, дома на Шпалерной и флаги на них — схема: плана двора и фасадов 1906 года мы не читали; о газоне, цветниках, будке — Проппер (с. 16), о флагах — Тыркова-Вильямс (с. 263) и Могилянский (с. 4).',
    ],
  },
  items: [
    {
      id: 'zapiska', name: 'Избирательная записка', shape: 'smolny-card', space: 'zal', at: [PEASANT_A[0] - 0.32, 0.77, PEASANT_A[1] - 0.6], turn: 20, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Председателя выбирают записками: помощники пристава обходят ряды с большими лакированными ящиками, депутаты кладут в них фамилию.',
        at('propper1907', 'с. 19')),
      detail: once('Подсчёт: за С. А. Муромцева — 426 записок, у остальных по три, две и одной. Баллотировку шарами Дума почти единогласно признала ненужной.',
        'Число — у Могилянского (1907, с. 5, сверено по снимку листа 16). У Проппера — 326 голосов, Варун-Секрету 3, прочим по одному; все, кроме Муромцева, сняли кандидатуры, и он избран без баллотировки (с. 20, сверено по снимку листа 23). Стенографического отчёта мы не читали.',
        at('mog1907', 'с. 5'), at('propper1907', 'с. 20')),
      action: { verb: 'Опустить в ящик', done: '«С. А. Муромцев»', states: 2 },
    },
    {
      id: 'kniga', name: 'Книга торжественного обещания', shape: 'fili-journal', space: 'ekat', at: [6.2, 0.79, -12.4], turn: 180, feel: 'paper', lenses: ['history', 'art'],
      caption: yes('До выборов депутаты подписывают торжественное обещание: проходят за колонны позади трибуны и расписываются в большой золочёной книге.',
        at('propper1907', 'с. 19')),
      detail: yes('«Мы, нижепоименованные, обещаем перед Всемогущим Богом исполнять возложенные на нас обязанности членов Государственной Думы… в удостоверение чего своеручно подписуемся». Присяги не было: «только давали „торжественное обещание“», — пишет Маклаков.',
        at('zakony1907', 'с. 96'), at('maklakov1939', 'с. 50')),
      action: { verb: 'Раскрыть книгу', done: '«…своеручно подписуемся»', states: 2 },
    },
    {
      id: 'zakony', name: 'Основные законы', shape: 'smolny-pamphlet', space: 'zal', at: [FROCK[0] + 0.4, 0.77, FROCK[1] - 0.55], turn: -10, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Новые Основные законы: у императора — «Верховная Самодержавная власть», но «никакой новый закон» не пройдёт без одобрения Совета и Думы.',
        at('zakony1907', 'с. 2, 16')),
      detail: yes('Статья 7: законодательную власть Государь осуществляет «в единении с Государственным Советом и Государственною Думою». Статья 87: в перерыв занятий Думы Совет министров может провести срочную меру прямо через Государя.',
        at('zakony1907', 'с. 2, 16')),
      action: { verb: 'Открыть статью 86', done: '«Никакой новый закон…»', states: 2 },
    },
    {
      id: 'spisok', name: 'Список членов Думы', shape: 'dost-journal', space: 'zal', at: [SUIT[0] + 0.41, 0.77, SUIT[1] - 0.76], turn: 30, feel: 'paper', lenses: ['society', 'science'],
      caption: yes('Книжка у Сытина, 1906: список и биографии депутатов. «Большинство их не знает друг друга или знает только по имени».',
        at('sytin1906', 'предисловие, л. 6 копии')),
      detail: yes('По сословиям: крестьян 204 (45,5%), дворян 164 (36,7%), мещан 20, казаков 12, купцов 11, духовного звания 14. Для сравнения, по переписи 1897 года крестьяне — 84,16% жителей империи, дворяне — 1,47%.',
        at('borodin1906', 'с. 20, 22')),
      action: { verb: 'Раскрыть', done: 'Крестьян — 45,5%', states: 2 },
    },
    {
      id: 'rech', name: 'Текст тронной речи', shape: 'tar-verses', space: 'zal', at: [PRIEST_B[0] + 0.4, 0.77, PRIEST_B[1] - 0.5], turn: 60, feel: 'paper', lenses: ['art', 'history'],
      caption: yes('Днём в Зимнем царь прочёл тронную речь: «Я приветствую в лице вашем тех лучших людей, которых Я повелел… выбрать от себя».',
        at('propper1907', 'с. 14'), at('maklakov1939', 'с. 49')),
      detail: yes('Речь звала к «обновлению нравственного облика Земли Русской». Но, пишет Тыркова-Вильямс, «в их сердцах тронная речь никакого отклика не нашла»: депутаты ждали «законченную политическую формулировку».',
        at('maklakov1939', 'с. 50'), at('tyrkova1990', 'с. 261')),
      action: { verb: 'Развернуть лист', done: '«Бог в помощь Мне и вам»', states: 2 },
    },
    {
      id: 'bilet', name: 'Билет на хоры', shape: 'smolny-ticket', space: 'hory', at: [3.0, GF + 1.03, GZ + 0.12], turn: 0, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('Кроме депутатов, во дворец попали немногие. Для публики на хорах — всего несколько десятков мест.',
        at('propper1907', 'с. 17')),
      detail: yes('Потом раздачу билетов «для прессы и для публики» наладил секретарь Думы князь Д. И. Шаховской — вместе со стенограммами, которые иногда раздавали в тот же день, под конец заседания.',
        at('tyrkova1990', 'с. 266')),
      action: { verb: 'Предъявить', done: 'Хоры, второй ярус', states: 2 },
    },
    {
      id: 'gazeta', name: 'Отчёт для «Речи»', shape: 'newspaper', space: 'hory', at: [-14.6, GF + 0.81, GZ + 0.75], turn: 180, feel: 'paper', lenses: ['art', 'society'],
      caption: yes('Для прессы отвели две ложи. Среди репортёров — писатель Владимир Галактионович Короленко.',
        at('mog1907', 'с. 5')),
      detail: once('Кадетская «Речь» о дне: военные приготовления были будто «предназначенные для отражения», а не для «ознаменования великого торжества первого дня народного представительства».',
        'Слова «Речи» приводит Могилянский (1907, с. 4—5); самого номера мы не читали. Лист на пюпитре — наша вещь.',
        at('mog1907', 'с. 4—5')),
      action: { verb: 'Развернуть', done: '«Речь»', states: 2 },
    },
    {
      id: 'chasy', name: 'Часы репортёра', shape: 'pokl-watch', space: 'hory', at: [-13.4, GF + 0.81, GZ + 0.7], turn: 30, feel: 'metal', lenses: ['science', 'history'],
      caption: once('В 4 ч. 15 мин. — молебен в Екатерининском зале. В 5 ч. 5 мин. Фриш открывает заседание. В 7 вечера оно будет закрыто.',
        'Часы — у Проппера (с. 17, 22). Могилянский: «Ровно в пять часов государственный секретарь Фриш открыл заседание» (с. 5). Карманные часы на пюпитре — наша вещь.',
        at('propper1907', 'с. 17, 22'), at('mog1907', 'с. 5')),
      detail: yes('Министрам велели явиться к трём часам на молебствие. После молебна они стояли «обособленною кучкою», и к ним никто не подошёл, кроме графа Гейдена, — вспоминает министр финансов Коковцов.',
        at('kokovtsov1933', 'т. I, с. 176')),
      action: { verb: 'Открыть крышку', done: '5 ч. 5 мин.', states: 2 },
    },
  ],
  quest: {
    title: 'Первый вечер Думы',
    steps: [
      { prompt: 'Кого выбирают? Опустите записку в ящик пристава.', need: { item: 'zapiska', state: 1 },
        reveal: yes('Записки сосчитаны: за Муромцева — 426. Он поднимается на председательскую трибуну под гром аплодисментов.',
          at('mog1907', 'с. 5'), at('propper1907', 'с. 20')) },
      { prompt: 'Чего ждала от Думы власть? Разверните текст тронной речи.', need: { item: 'rech', state: 1 },
        reveal: yes('«Приступите с благоговением к работе, на которую Я вас призвал, и оправдайте достойно доверие Царя и народа».',
          at('propper1907', 'с. 15'), at('maklakov1939', 'с. 50')) },
      { prompt: 'Что Дума сказала первым словом? Разверните отчёт на пюпитре прессы.', need: { item: 'gazeta', state: 1 },
        reveal: yes('Петрункевич: «Свободная Россия требует освобождения всех пострадавших». Когда он сел, «вся Дума, как один человек, поднялась с мест».',
          at('propper1907', 'с. 20')) },
    ],
    finale: yes('«Совершается великое дело», — сказал Муромцев и отложил занятия до субботы: о выборе надо доложить Государю. Заседание закрыто в 7 часов вечера.',
      at('propper1907', 'с. 21—22'), at('mog1907', 'с. 5—6')),
  },
  eggs: [
    { id: 'titul', item: 'zakony', title: 'Вычеркнутое слово',
      reveal: yes('В середине апреля царь не захотел объявлять конституцию манифестом: «будет достаточно Указа Сенату». Маклаков объясняет: титул «Неограниченный» ему «пришлось вычеркнуть».',
        at('maklakov1939', 'с. 49')) },
    { id: 'chinovniki', item: 'chasy', title: 'Чиновники у стены',
      reveal: yes('Перед голосованием о часе следующего заседания Муромцев удалил из зала чиновников Государственной канцелярии, стоявших у стены.',
        at('mog1907', 'с. 6')) },
    { id: 'zvonok', item: 'gazeta', title: 'Лучше звонка',
      reveal: once('Против избитых фраз у Думы было средство — «невнимание, которое заставляло лучше председательского звонка сокращать ненужное красноречие».',
        'Только у Н. Ф. Езерского, члена I Думы (1907, с. 96), — о следующих неделях работы, не о первом дне.', at('ezersky1907', 'с. 96')) },
  ],
  horizon: {
    then: yes('В Петербурге день открытия Думы — праздник: закрыты школы, присутствия и магазины, большинство заводов не работает, улицы залиты народом.',
      at('tyrkova1990', 'с. 263')),
    today: {
      ...ours('Сегодня школа изучает эти годы в рамке Историко-культурного стандарта — как путь к Великой российской революции 1917—1922 годов.',
        'Заглавие статьи А. Богдановой называет Историко-культурный стандарт и Великую российскую революцию; что Думы 1906 года входят в «путь к революции», — рамка проекта (data/research/v90/plan.md, глава 3).',
        at('bogdanova', 'заглавие', 'S')),
      asof: '2017',
    },
    vector: {
      forecast: yes('Через несколько дней Коковцов сказал вдовствующей императрице: надо будет решиться «либо на введение у нас полного парламентского строя… либо — на роспуск Думы».',
        at('kokovtsov1933', 'т. I, с. 175')),
      outcome: yes('Указ о роспуске расклеили 9 (22) июля 1906 года; царь записал: «Свершилось! Дума сегодня закрыта». 3 (16) июня 1907 года распустят и вторую Думу и изменят закон о выборах.',
        at('kokovtsov1933', 'т. I, с. 218, 269, 274'), at('nicholas1991', 'с. 263')),
    },
  },
  sametime: [
    { id: 'tron', date: '1906-05-10', place: 'Петербург, Зимний дворец',
      line: yes('В час дня — выход в Георгиевский зал: Государственный совет справа от престола, Дума слева. Ближе всех к трону — рабочие блузы и косоворотки.',
        at('nicholas1991', 'с. 258'), at('kokovtsov1933', 'т. I, с. 173')) },
    { id: 'neva', date: '1906-05-10', place: 'Нева у Васильевского острова',
      line: yes('Депутатов везут из Зимнего пароходами вверх по Неве. С того берега, с Васильевского острова, тысячи людей кидают вверх шапки и кричат «ура».',
        at('propper1907', 'с. 15—16')) },
    { id: 'kresty', date: '1906-05-10', place: 'Выборгская сторона, тюрьма «Кресты»',
      line: yes('Мимо «Крестов» везут народных представителей — и заключённые приветствуют их. В первом же заседании доложили четыре приветствия от политических из тюрем.',
        at('ezersky1907', 'с. 24')) },
    { id: 'klub', date: '1906-05-10', place: 'Петербург, Сергиевская улица',
      line: yes('После заседания толпа провожает лидеров кадетов к клубу партии. С балкона говорят Винавер, Родичев, Кареев; митинг идёт почти до полуночи.',
        at('mog1907', 'с. 6'), at('propper1907', 'с. 23')) },
    { id: 'raut', date: '1906-05-10', place: 'Петербург, городская дума',
      line: yes('Городская дума даёт раут в честь членов Думы и Совета. Депутаты не приходят: веселиться нельзя, пока в тюрьмах и ссылках «томятся» заключённые.',
        at('propper1907', 'с. 23')) },
    { id: 'zaem', date: '1906-04', place: 'Париж',
      line: yes('За восемь дней до Думы Коковцов вернулся из Парижа с займом в два с четвертью миллиарда франков. Царь телеграфировал: «Вы оказали огромную услугу России и Мне».',
        at('kokovtsov1933', 'т. I, с. 157, 162')) },
  ],
  sound: [
    { id: 'crowd', space: 'zal', gain: 0.24, note: once('Гул зала: переговариваются депутаты, ходят приставы.', 'Проппер называет подсчёт записок «скучной процедурой» (с. 20); после речи Петрункевича — «гром апплодисментов» (с. 20). Звук синтезирован.', at('propper1907', 'с. 20')) },
    { id: 'quill', space: 'hory', gain: 0.18, note: ours('Скрип карандашей и перьев репортёров.', 'Две ложи прессы (Могилянский, с. 5); чем писали, не сказано; звук синтезирован.', at('mog1907', 'с. 5')) },
    { id: 'steps', space: 'ekat', gain: 0.22, note: ours('Шаги по паркету Екатерининского зала.', 'Зал — «кулуары» (Проппер, с. 17); звук синтезирован.', at('propper1907', 'с. 17')) },
    { id: 'wind', space: 'dvor', gain: 0.16, note: ours('Лёгкий весенний ветер во дворе.', 'День «ясный весенний» (Тыркова-Вильямс, с. 263); ветра никто не описал; звук синтезирован.', at('tyrkova1990', 'с. 263')) },
    { id: 'crowd', space: 'street', gain: 0.34, note: yes('Толпа на Шпалерной: «ура!», «амнистия!», а кое-где — «позор!», «долой!».', at('propper1907', 'с. 16—17')) },
  ],
  people: [
    /* the chairman's tribune: Frisch and the State Secretary read the law on the election (Propper pp. 17—19) */
    { id: 'frish', space: 'zal', dress: 'frockcoat-19c', pose: 'stand', at: [-0.8, -8.5], turn: 180, depth: -TRIB.h, palette: [0x1c1f2a, 0x2a2c34, 0xc9a24a], height: 1.7,
      note: once('Э. В. Фриш, по указу открывший заседание, стоит на председательской трибуне. Лицо не изображено; мундира фигура не передаёт.',
        'Проппер: в 5 ч. 5 мин. на трибуну взошли «помощник председателя Государственного Совета Э. В. Фриш» и государственный секретарь (с. 17); у Могилянского Фриш — «государственный секретарь» (с. 5), у Коковцова — товарищ председателя Государственного совета (т. I, с. 179). Где он стоял во время выборов, не сказано.',
        at('propper1907', 'с. 17'), at('mog1907', 'с. 5'), at('kokovtsov1933', 'т. I, с. 179')) },
    { id: 'ikskul', space: 'zal', dress: 'frockcoat-19c', pose: 'read', at: [1.0, -8.4], turn: 180, depth: -TRIB.h, palette: [0x1e212c, 0x2a2c34, 0xc9a24a], height: 1.74,
      note: yes('Государственный секретарь барон Ю. А. Икскуль фон Гильдебрандт читает статьи закона о выборе председателя. Лицо не изображено; мундира фигура не передаёт.',
        at('propper1907', 'с. 17, 19')) },
    { id: 'muromtsev', space: 'zal', dress: 'frockcoat-19c', pose: 'sit', at: MUROMTSEV, turn: facing(MUROMTSEV, C), palette: [0x202228, 0x2c2c30, 0xe8e4da], height: 1.78,
      note: once('С. А. Муромцев, кандидат кадетов в председатели, ждёт в первом ряду. Лицо не изображено: облик придёт из полосы «Портреты».',
        'Проппер называет его «кандидатом ка-детской партии» (с. 20); где он сидел до избрания, не сказано: место наше. Облик по Тырковой-Вильямс: «с седой, острой бородкой и густыми бровями» (с. 264) — фигура его не передаёт.',
        at('propper1907', 'с. 20'), at('tyrkova1990', 'с. 264')) },
    { id: 'petrunkevich', space: 'zal', dress: 'frockcoat-19c', pose: 'talk', at: PETRUNKEVICH, turn: facing(PETRUNKEVICH, MUROMTSEV), palette: [0x26282c, 0x303034, 0xe8e4da], height: 1.74,
      note: once('И. И. Петрункевич: как только председатель взойдёт на трибуну, он поднимется с места и скажет первое слово — об амнистии. Лицо не изображено.',
        'Проппер: «с места поднялся депутат И. И. Петрункевич» (с. 20); где было его место, не сказано: наше.', at('propper1907', 'с. 20'), at('mog1907', 'с. 5')) },
    { id: 'pristav-a', space: 'zal', dress: 'suit-1917', pose: 'carry', holds: 'books', at: [r2(C[0] + Math.sin(0.733) * 5), r2(C[1] + Math.cos(0.733) * 5)],
      path: [[r2(C[0] + Math.sin(0.733) * 5), r2(C[1] + Math.cos(0.733) * 5)], [r2(C[0] + Math.sin(0.733) * 15.4), r2(C[1] + Math.cos(0.733) * 15.4)]], palette: [0x1a1c22, 0x24262c, 0xc0c4c8], height: 1.8,
      note: once('Помощник пристава несёт по проходу лакированный ящик для записок. Ящик передан стопкой — условность; лицо не изображено.',
        'Проппер: «появились помощники пристава с большими лакированными деревянными ящиками в руках» (с. 19). Тыркова-Вильямс: приставы — «великолепные молодые люди с серебряной цепью на шее» (с. 266); серебряной цепи фигура не передаёт. Путь наш.',
        at('propper1907', 'с. 19'), at('tyrkova1990', 'с. 266')) },
    { id: 'pristav-b', space: 'zal', dress: 'suit-1917', pose: 'carry', holds: 'books', at: [r2(C[0] - Math.sin(0.733) * 15.4), r2(C[1] + Math.cos(0.733) * 15.4)],
      path: [[r2(C[0] - Math.sin(0.733) * 15.4), r2(C[1] + Math.cos(0.733) * 15.4)], [r2(C[0] - Math.sin(0.733) * 5), r2(C[1] + Math.cos(0.733) * 5)]], palette: [0x1c1e24, 0x26282e, 0xc0c4c8], height: 1.76,
      note: once('Второй помощник пристава обходит ряды с другой стороны.', 'Проппер, с. 19 — «помощники» во множественном числе; сколько их было, не сказано. Путь наш.', at('propper1907', 'с. 19')) },
    { id: 'peasant-a', space: 'zal', dress: 'peasant-19c', pose: 'work', at: PEASANT_A, turn: facing(PEASANT_A, C) + 30, palette: [0x7a6e5a, 0x4e463c, 0x7a6e5a], height: 1.72,
      note: once('Депутат-крестьянин в армяке пишет на записке фамилию кандидата.', DEP + 'Крестьяне — 204 члена Думы, 45,5% (Бородин, 1906, с. 20). Что он пишет записку, — наше.', at('kokovtsov1933', 'т. I, с. 173'), at('borodin1906', 'с. 20')) },
    { id: 'peasant-b', space: 'zal', dress: 'peasant-19c', pose: 'sit', at: PEASANT_B, turn: facing(PEASANT_B, C), palette: [0x5a4e40, 0xd8ccb0, 0x5a4e40], height: 1.7,
      note: once('Крестьянин в поддёвке ждёт, пока подойдёт пристав.', DEP + 'Проппер: толпа на Шпалерной «особенно радушно встречала» крестьянских депутатов (с. 17).', at('kokovtsov1933', 'т. I, с. 173'), at('propper1907', 'с. 17')) },
    { id: 'peasant-c', space: 'zal', dress: 'peasant-19c', pose: 'talk', at: PEASANT_C, turn: facing(PEASANT_C, SUIT), palette: [0x8a7e66, 0x5a5048, 0x8a7e66], height: 1.74,
      note: once('Крестьянин переговаривается с соседом.', DEP + 'Разговор — наш.', at('kokovtsov1933', 'т. I, с. 173')) },
    { id: 'onipko', space: 'zal', dress: 'worker-1917', pose: 'stand', at: [r2(C[0] + Math.sin(0.733) * 10.6), r2(C[1] + Math.cos(0.733) * 10.6 + 0.2)], turn: 200, palette: [0x2e3036, 0xd8d0c0, 0x2e3036], height: 1.86,
      note: once('Депутат высокого роста в рабочей блузе и высоких сапогах стоит в проходе. Картуз — условность фигуры; лицо не изображено.',
        'Коковцов так описал Ф. М. Онипко утром в Георгиевском зале: «человека высокого роста, в рабочей блузе, в высоких смазных сапогах» (т. I, с. 173). Что он стоял здесь, — наше.',
        at('kokovtsov1933', 'т. I, с. 173')) },
    { id: 'worker-b', space: 'zal', dress: 'worker-1917', pose: 'sit', at: WORKER_B, turn: facing(WORKER_B, C), palette: [0x8a2a24, 0x3a3630, 0x8a2a24], height: 1.7,
      note: once('Депутат-рабочий в косоворотке. Картуз в зале — условность фигуры; лицо не изображено.', DEP + 'Рабочих в Думе — 25 (Проппер, с. 25).', at('kokovtsov1933', 'т. I, с. 173'), at('propper1907', 'с. 25')) },
    { id: 'priest-a', space: 'zal', dress: 'byzantine-clergy', pose: 'sit', at: PRIEST_A, turn: facing(PRIEST_A, C), palette: [0x2a2826, 0x3a3836, 0x2a2826], height: 1.72,
      note: once('Депутат-священник в рясе. Лицо не изображено; скуфья и покрой — условность фигуры.',
        'Коковцов: «масса членов Думы от духовенства» (т. I, с. 173); вдовствующую императрицу поразили «серые батюшки» (с. 174). Священников в Думе — 14 (Проппер, с. 25); духовного звания — 14 (Бородин, с. 20). Место наше.',
        at('kokovtsov1933', 'т. I, с. 173—174'), at('propper1907', 'с. 25'), at('borodin1906', 'с. 20')) },
    { id: 'priest-b', space: 'zal', dress: 'byzantine-clergy', pose: 'read', at: PRIEST_B, turn: facing(PRIEST_B, C), palette: [0x4a4642, 0x5a5650, 0x4a4642], height: 1.76,
      note: once('Второй священник читает текст тронной речи.', 'Духовенство — по Коковцову (т. I, с. 173); что он читает речь, — наше. Ряса серая — по словам о «серых батюшках» (с. 174).', at('kokovtsov1933', 'т. I, с. 173—174')) },
    { id: 'deputy-frock', space: 'zal', dress: 'frockcoat-19c', pose: 'read', at: FROCK, turn: facing(FROCK, C), palette: [0x2a2a2e, 0x1e1e22, 0xe8e4da], height: 1.76,
      note: once('Депутат в сюртуке листает Основные законы.', 'Коковцов: людей «во фраках и сюртуках» среди депутатов — «ничтожное количество» (т. I, с. 173); адвокатов в Думе 38, профессоров и приват-доцентов 14 (Проппер, с. 25). Чтение — наше.',
        at('kokovtsov1933', 'т. I, с. 173'), at('propper1907', 'с. 25')) },
    { id: 'deputy-suit', space: 'zal', dress: 'suit-1917', pose: 'talk', at: SUIT, turn: facing(SUIT, PEASANT_C), palette: [0x3a3830, 0x2c2a26, 0xe4e0d4], height: 1.72,
      note: once('Депутат-интеллигент в пиджаке объясняет соседу порядок выборов.', 'Учителей в Думе 23, врачей 19, литераторов 13 (Проппер, с. 25). Разговор — наш; лицо не изображено.', at('propper1907', 'с. 25')) },
    { id: 'kokovtsov', space: 'zal', dress: 'frockcoat-19c', pose: 'sit', at: [-11.25, -7.6], turn: 180, depth: -MBOX.h, palette: [0x1c1f2a, 0x2a2c34, 0xc9a24a], height: 1.78,
      note: once('Министр финансов В. Н. Коковцов в министерской ложе. Лицо не изображено; мундира фигура не передаёт.',
        'Коковцов: всем министрам велели явиться в Таврический дворец «к трем часам на молебствие» (т. I, с. 176); Проппер: в министерской ложе «все министры налицо» (с. 18). Место наше.',
        at('kokovtsov1933', 'т. I, с. 176'), at('propper1907', 'с. 18')) },
    { id: 'minister', space: 'zal', dress: 'frockcoat-19c', pose: 'talk', at: [-8.95, -8.8], turn: facing([-8.95, -8.8], [-11.25, -7.6]), depth: -MBOX.h, palette: [0x1e212c, 0x2c2e36, 0xc9a24a], height: 1.74,
      note: once('Министр в ложе наклоняется к соседу.', 'Министры «с Горемыкиным во главе» (Могилянский, с. 5); кто это, не сказано — фигура без имени.', at('mog1907', 'с. 5')) },
    { id: 'sovet', space: 'zal', dress: 'frockcoat-19c', pose: 'stand', at: [10.25, -8.8], turn: 160, depth: -SBOX.h, palette: [0x1a1d26, 0x2a2c34, 0xd8c8a0], height: 1.72,
      note: once('Член Государственного совета в ложе.', 'Ложа Совета «переполнена членами по выборам и по назначению» (Проппер, с. 18). Место наше; лицо не изображено.', at('propper1907', 'с. 18')) },
    /* the gallery */
    { id: 'korolenko', space: 'hory', dress: 'suit-1917', pose: 'write', at: [-14.0, GZ + 1.3], turn: 180, depth: -GF, palette: [0x34302a, 0x26241f, 0xdcd8cc], height: 1.72,
      note: once('Писатель В. Г. Короленко среди репортёров. Лицо не изображено.', 'Могилянский: «В числе представителей прессы находится Владимир Галактионович Короленко» (с. 5). Что он писал, сидя у западного края хор, — наше.', at('mog1907', 'с. 5')) },
    { id: 'kursistka', space: 'hory', dress: 'dress-1917', pose: 'stand', at: [-3.4, GZ + 0.55], turn: 190, depth: -GF, palette: [0x2a2c38, 0xe8e2d4, 0x6a3a3a], height: 1.62,
      note: once('Молодая женщина у балюстрады хор смотрит вниз, на ряды.', 'Публика на хорах (Проппер, с. 17); кто именно получил билеты, не сказано: фигура наша. Платок на голове — условность фигуры.', at('propper1907', 'с. 17')) },
    { id: 'student', space: 'hory', dress: 'suit-1917', pose: 'talk', at: [4.2, GZ + 0.55], turn: facing([4.2, GZ + 0.55], [-3.4, GZ + 0.55]) + 40, depth: -GF, palette: [0x1e2a3a, 0x2a3442, 0xe4e0d4], height: 1.76,
      note: once('Молодой человек на хорах.', 'Публика на хорах (Проппер, с. 17; Могилянский, с. 5). Фигура наша; лицо не изображено.', at('propper1907', 'с. 17'), at('mog1907', 'с. 5')) },
    /* the Catherine hall */
    { id: 'sluzhitel', space: 'ekat', dress: 'suit-1917', pose: 'stand', at: [8.2, -12.6], turn: facing([8.2, -12.6], [6.2, -12.4]), palette: [0x1c2030, 0x2a2e3a, 0xc9a24a], height: 1.74,
      note: once('Служитель в мундире у стола с книгой обещания.', 'Проппер: «у входов служители в мундирах» (с. 16); подписи — «в большой золоченой книге» (с. 19). Что служитель стоял у книги, — наше.', at('propper1907', 'с. 16, 19')) },
    { id: 'kantselyar', space: 'ekat', dress: 'frockcoat-19c', pose: 'read', at: [-2.4, -13.2], turn: 170, palette: [0x1a1d26, 0x2a2c34, 0xc9a24a], height: 1.7,
      note: once('Чиновник Государственной канцелярии.', 'Могилянский: Муромцев удалил из зала «стоявших у стены чиновников Государственной Канцелярии» (с. 6). Здесь он ждёт в кулуарах — наше.', at('mog1907', 'с. 6')) },
    { id: 'deputy-late', space: 'ekat', dress: 'peasant-19c', pose: 'walk', at: [-22, -20], path: [[-22, -20], [-6.4, -12.2]], palette: [0x6a5e4a, 0x4e463c, 0x6a5e4a], height: 1.7,
      note: ours('Депутат спешит из кулуаров в зал к голосованию.', 'Фигура и путь наши; кулуары — Екатерининский зал (Проппер, с. 17).', at('propper1907', 'с. 17')) },
    { id: 'deputy-kuluar', space: 'ekat', dress: 'suit-1917', pose: 'talk', at: [-19.6, -18.0], turn: facing([-19.6, -18.0], [-20, -18.2]) + 90, palette: [0x3a3630, 0x2a2622, 0xd8d0c0], height: 1.72,
      note: ours('Депутат беседует в кулуарах.', 'Фигура наша. Коковцов: среди депутатов — «некоторые в национальных уборах» (т. I, с. 173); таких уборов у фигур нет.', at('kokovtsov1933', 'т. I, с. 173')) },
    /* the court */
    { id: 'chasovoy', space: 'dvor', dress: 'greatcoat-1917', pose: 'stand', at: [34.6, -88.4], turn: 90, palette: [0x2a2a26, 0x1e1e1c, 0x2a2a26], height: 1.78,
      note: once('Часовой у будки в углу двора.', 'Проппер: «в углу двора появилась будка с часовым» (с. 16). Шинель и фуражка — облик фигуры; какого полка был часовой, не сказано.', at('propper1907', 'с. 16')) },
    { id: 'shveytsar', space: 'dvor', dress: 'suit-1917', pose: 'stand', at: [-3.2, CZ1 - 1.2], turn: 180, palette: [0x1c2030, 0x2a2e3a, 0xc9a24a], height: 1.76,
      note: once('Служитель в мундире у входа.', 'Проппер: «у входов служители в мундирах и полиция» (с. 16). Место наше.', at('propper1907', 'с. 16')) },
    { id: 'gorodovoy-dvor', space: 'dvor', dress: 'greatcoat-1917', pose: 'stand', at: [5.2, -89.4], turn: 200, palette: [0x1a1a1c, 0x2a2a2c, 0x8a8a8a], height: 1.8,
      note: once('Городовой у ворот.', 'Проппер: у входов — «полиция» (с. 16). Чёрная шинель — облик фигуры; знаков полиции фигура не передаёт.', at('propper1907', 'с. 16')) },
    /* the street */
    { id: 'gorodovoy-a', space: 'street', dress: 'greatcoat-1917', pose: 'stand', at: [-6.4, -99.0], turn: 90, palette: [0x1a1a1c, 0x2a2a2c, 0x8a8a8a], height: 1.8,
      note: yes('Конный городовой спешился у прохода и держит толпу.', at('propper1907', 'с. 16')) },
    { id: 'gorodovoy-b', space: 'street', dress: 'greatcoat-1917', pose: 'walk', at: [3.6, -95.6], path: [[3.6, -95.6], [3.6, -110]], palette: [0x1a1a1c, 0x2a2a2c, 0x8a8a8a], height: 1.78,
      note: yes('Пеший городовой ходит вдоль узкого прохода для депутатов.', at('propper1907', 'с. 16')) },
    { id: 'baryshnya', space: 'street', dress: 'dress-1917', pose: 'talk', at: [-12, -100], turn: facing([-12, -100], [-13.6, -101]), palette: [0xd8d0e4, 0xf2ece0, 0x8a3a5a], height: 1.64,
      note: once('Дама в толпе на Шпалерной.', 'Проппер: «студенты, молодежь, дамы, простонародье, интеллигенция толпились далеко вокруг» (с. 16). Платье и место наши.', at('propper1907', 'с. 16')) },
    /* H-22: the educated public of the crowd, in bowlers and a top hat (Propper, p. 16): each came for his own reason */
    { id: 'advokat', space: 'street', dress: 'suit-1917', pose: 'stand', at: [-9.4, -101.2], turn: facing([-9.4, -101.2], [-4, -96]), palette: [0x2e3036, 0x4a4c52, 0xeae4d8], height: 1.77, years: 41, wears: { coat: 'overcoat', color: 0x4a4438, hat: 'bowler' },
      note: once('Присяжный поверенный в котелке.', 'Проппер: в толпе «студенты, молодёжь, дамы, простонародье, интеллигенция» (с. 16). Фигура, ремесло и платье наши.', at('propper1907', 'с. 16')),
      does: [{ act: 'look-out', at: [0, -100], for: 14, goal: 'Увидеть среди депутатов тех, за кого голосовал.', note: once('Высматривает депутатов в проходе.', 'Толпа ждала депутатов у ворот — с. 16.', at('propper1907', 'с. 16')) }, { act: 'talk', with: 'baryshnya', for: 10, note: ours('Называет даме проходящих.', 'Наше допущение.', at('propper1907', 'с. 16')) }] },
    { id: 'zemets', space: 'street', dress: 'frockcoat-19c', pose: 'stand', at: [8.6, -101.4], turn: facing([8.6, -101.4], [1.5, -97]), palette: [0x23252a, 0x5a5650, 0xeee8dc], height: 1.8, years: 63, wears: { hat: 'tophat' },
      note: once('Старик в цилиндре: дождался парламента.', 'Интеллигенция в толпе — Проппер, с. 16. Фигура, возраст и платье наши.', at('propper1907', 'с. 16')),
      does: [{ act: 'wait', for: 15, goal: 'Постоять у ворот в первый день Думы, чтобы потом рассказать внукам.', note: ours('Ждёт у прохода.', 'Наше допущение.', at('propper1907', 'с. 16')) }, { act: 'talk', with: 'rabochiy', for: 10, note: ours('Говорит с рабочим в картузе.', 'Наше допущение; оба в одной толпе — с. 16.', at('propper1907', 'с. 16')) }] },
    { id: 'khroniker', space: 'street', dress: 'suit-1917', pose: 'stand', at: [-3.6, -103.6], turn: facing([-3.6, -103.6], [0, -96]), palette: [0x5a4c38, 0x6a5a44, 0xe6e0d0], height: 1.7, years: 27, wears: { hat: 'bowler', hatColor: 0x4a3a2a },
      note: ours('Газетный хроникёр в коричневом котелке.', 'Сам Проппер издавал газету и описал эту толпу (с. 16); репортёр на улице — наше допущение.', at('propper1907', 'с. 16')),
      does: [{ act: 'write', holds: 'pen', for: 14, goal: 'Успеть с заметкой в вечерний выпуск.', note: ours('Записывает, кому и что кричат.', 'Крики «ура!» и «амнистия!» — с. 16; записная книжка наша.', at('propper1907', 'с. 16')) }, { act: 'look-out', at: [0, -110], for: 9, note: ours('Ждёт следующую карету.', 'Наше допущение.', at('propper1907', 'с. 16')) }] },
    { id: 'rabochiy', space: 'street', dress: 'worker-19c', pose: 'stand', at: [14, -99], turn: facing([14, -99], [0, RZ]), palette: [0x3a3330, 0x5a524a, 0xd8d0c0], height: 1.74,
      note: once('Рабочий в картузе ждёт депутатов.', 'Большинство заводов в тот день не работало (Тыркова-Вильямс, с. 263); толпа встречала депутатов криками «ура!», «амнистия!» (Проппер, с. 16). Фигура наша.',
        at('tyrkova1990', 'с. 263'), at('propper1907', 'с. 16')) },
  ],
  view: 'garden',
  groves: [
    { tree: 'lime', area: { bounds: [-70, 70, 24, 110], count: 70, seed: 1906 }, height: 18,
      note: once('Старый сад за высокими окнами зала.', 'Тыркова-Вильямс: «Сквозь высокие, от пола до потолка окна виднелся старый, еще при Потемкине насаженный сад» (1990, с. 263); Проппер: дворец «утопающая в зелени вековых деревьев летняя резиденция» (с. 16). Порода и число деревьев наши.',
        at('tyrkova1990', 'с. 263'), at('propper1907', 'с. 16')) },
    { tree: 'oak', at: [[-28, 22, 20], [28, 24, 21], [-40, 4, 19], [40, 2, 20]],
      note: ours('Вековые деревья у стен дворца.', 'Проппер: «вековых деревьев» (с. 16; с. 17 — «под сенью вековых деревьев»); дубы и места наши.', at('propper1907', 'с. 16—17')) },
  ],
  water: [
    { id: 'ozero', kind: 'pond', bounds: [30, 66, 40, 72], level: -0.05, shores: ['n', 's', 'e', 'w'],
      note: once('Пруд в саду дворца.', 'Проппер: «Благодаря озеру и каналу, Думский парк совершенно изолирован от остального Таврического сада» (с. 17). Форма и место пруда — наши.', at('propper1907', 'с. 17')) },
  ],
  roads: [
    { line: [[-130, (SZ0 + SZ1) / 2], [130, (SZ0 + SZ1) / 2]], width: 14, surface: 'cobble', kerbs: true, ruts: true,
      note: ours('Шпалерная улица перед дворцом.', 'Мостовая и ширина улицы — допущение; улицы были «запружены» толпой вокруг дворца (Проппер, с. 16).', at('propper1907', 'с. 16')) },
    { line: [[0, SZ1], [0, CZ1 - 1]], width: 7, surface: 'paved',
      note: ours('Подъезд от ворот к портику.', 'Допущение: плана двора мы не читали.') },
  ],
  clutter,
  sources: [
    { id: 'propper1907', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'С. М. Проппер (издатель)',
      title: 'Первая Государственная Дума. СПб.: Издание и типография С. М. Проппера, 1907', year: 1907,
      url: 'https://archive.org/details/pervajagosudarstvennajaduma85',
      note: 'Газетная летопись первых дней Думы с часами событий. Страницы — по колонтитулу: с. 17, 19 и 20 сверены по снимкам листов 20, 22, 23; с. 14—16, 18, 21—25 — по распознанному тексту, 23.12.2026. Число голосов за Муромцева (326) расходится с Могилянским (426). Орфография в выдержках — как в издании.' },
    { id: 'mog1907', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'М. М. Могилянский',
      title: 'Первая Государственная дума. СПб.: Издание М. В. Пирожкова, 1907', year: 1907,
      url: 'https://archive.org/details/pervajagosudarstvennajaduma28',
      note: 'Очерки современника; запись «С.-Петербург, 27 апреля 1906 г.» — с. 1—6, со ссылками на газету «Речь». С. 5 сверена по снимку листа 16 (426 записок за Муромцева; в распознанном тексте ошибочно 496); с. 4 и 6 — по распознанному тексту.' },
    { id: 'tyrkova1990', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'А. В. Тыркова-Вильямс',
      title: 'На путях к свободе. 2-е изд., с послесловием Б. Филиппова. Лондон: Overseas Publications Interchange, 1990 (1-е изд.: Нью-Йорк: Изд-во им. Чехова, 1952)', year: 1990,
      url: 'https://archive.org/details/1990_20240409',
      note: 'Журналистка, очевидица. Год изданий — по обороту титула. С. 261—267 прочитаны по распознанному тексту 23.12.2026; номер страницы совпадает с номером листа копии, сверено по снимкам листов 261, 263 и 266 (24.12.2026; прежде все ссылки стояли на страницу выше). Воспоминания написаны спустя полвека.' },
    { id: 'kokovtsov1933', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. Н. Коковцов',
      title: 'Из моего прошлого. Воспоминания 1903—1919 гг. Т. I. Париж, 1933', year: 1933,
      url: 'https://archive.org/details/KokovtcovV.IzMoegoProshlogo.Tom.2Ch.57.Vospominaniia19031919Gg.',
      note: 'Министр финансов в 1906 г. Файл т. I копии Internet Archive; страницы — по колонтитулу. С. 173 сверена по листу PDF 173 (запись исследовательской базы C.json); с. 157, 162, 174—176, 179—180 прочитаны по распознанному тексту 23.12.2026; с. 218, 269, 274 — по записи C.json.' },
    { id: 'nicholas1991', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Николай II',
      title: 'Дневник императора Николая II. 1890—1906 гг. М.: Полистар, 1991 (по изд.: Берлин: Слово, 1923)', year: 1991,
      url: 'https://archive.org/details/B-001-052-663-ALL',
      note: 'С. 258—259 и 263 — по записи исследовательской базы (data/research/v90/raw/C.json), сверенной по снимкам листов PDF 260—261 и 265: «В час начался выход в Георгиевскую залу… Государственный Совет стоял справа, а Дума слева от престола»; 9 июля — «Свершилось! Дума сегодня закрыта». Даты — по старому стилю.' },
    { id: 'borodin1906', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'Н. А. Бородин',
      title: 'Государственная Дума в цифрах. СПб., 1906 (Библиотека «Общественной пользы», сер. 2, № 20)', year: 1906,
      url: 'https://archive.org/details/borodinnagosudarstvennajadumavtsifrah73',
      note: 'Статистика состава I Думы, выпущенная в год её созыва. С. 20 (таблица по сословиям) сверена по снимку листа 25; с. 22 (перепись 1897 г.) — по распознанному тексту листа 27.' },
    { id: 'zakony1907', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Россия. Законы и постановления',
      title: 'Основные государственные законы. Положение о выборах в Государственную Думу. Учреждение Государственной Думы. Учреждение Государственного Совета. Изд. неофиц. Казань: Типо-лит. Имп. ун-та, 1907', year: 1907,
      url: 'https://archive.org/details/osnovnyegosudarstvennyezakony25',
      note: 'Неофициальное издание юридического факультета Казанского университета. Ст. 4 и 7 — с. 2 (лист 9 копии); ст. 86 и 87 — с. 16 (сверена по снимку листа 23); «Торжественное обещание членов Государственной думы» (приложение к ст. 13 Учреждения Думы) — с. 96 (лист 103). Орфография в выдержках осовременена.' },
    { id: 'maklakov1939', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. А. Маклаков',
      title: 'Первая Государственная Дума (Воспоминания современника). Париж, 1939', year: 1939,
      url: 'https://archive.org/details/1939_20240109',
      note: 'Воспоминания современника (так в заглавии), написанные спустя тридцать лет. С. 46, 49—50 (полный текст тронной речи), 57 прочитаны по распознанному тексту 23.12.2026; с. 49 и 50 — это листы 48 и 49 копии, сверено по снимкам 24.12.2026 (прежде стояли 48—49).' },
    { id: 'ezersky1907', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. Ф. Езерский',
      title: 'Государственная дума первого созыва, бывшего члена Государственной думы. Пенза: Типо-литография Е. М. Грушецкой, 1907', year: 1907,
      url: 'https://archive.org/details/gosudarstvennajadumapervogosozyva41',
      note: 'Бывший член I Думы (так на титуле). С. 24 сверена по снимку листа 29; с. 96 — по распознанному тексту листа 101.' },
    { id: 'sytin1906', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Товарищество И. Д. Сытина',
      title: 'Первая Государственная дума: алфавитный список и подробные биографии и характеристики членов Государственной думы. М.: Тип. Т-ва И. Д. Сытина, 1906', year: 1906,
      url: 'https://archive.org/details/pervajagosudarstvennajaduma95',
      note: 'Справочник, дозволенный цензурой 19 апреля 1906 г. (лист 5 копии); предисловие — лист 6, без печатного номера страницы; прочитано по распознанному тексту 23.12.2026.' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; заглавие и аннотация прочитаны (OpenAlex) 16.12.2026 для сцены «Смольный»; здесь — только заглавие.' },
  ],
  weather: { cover: 0.12, wind: { k: 0.25 },
    note: once('Ясный весенний день.', 'А. Тыркова-Вильямс, с. 263; ветра она не описывает, он — наше допущение.', at('tyrkova1990', 'с. 263')) },
  gaps: [
    'Стенографического отчёта I Думы за 1906 г. на archive.org не нашлось (найдены только отчёты Государственного совета): речи и цифры взяты из газетных летописей Проппера и Могилянского.',
    'Число записок за Муромцева: у Могилянского 426 (с. 5), у Проппера 326 (с. 20) при 436 присутствовавших (с. 24); Коковцов — «почти единогласное» избрание (т. I, с. 180). Сцена называет 426 и оговаривает расхождение.',
    'Кто открыл заседание: Проппер — «помощник председателя Государственного Совета Э. В. Фриш» (с. 17), Коковцов — товарищ председателя Государственного совета (т. I, с. 179), Могилянский — «государственный секретарь Фриш» (с. 5). Время: у Проппера 5 ч. 5 мин., у Могилянского «ровно в пять».',
    'Показан вечер около шести: идёт сбор записок. Подписание обещания, молебен в 4 ч. 15 мин., речи Петрункевича и Муромцева не разыгрываются — о них рассказывают предметы, квест и «Источник +».',
    'Жетона или значка депутата и председательского пресс-папье в прочитанных изданиях не нашлось; вместо них — книга обещания, записка и часы. Председательский звонок упоминает только Езерский, о следующих неделях (с. 96); предмета такой формы в наборе нет.',
    'Набокова «Первая Дума», Винавера «Конфликты в первой Думе» и стенограммы мы не читали: на archive.org их нет; Винавера цитирует Маклаков (с. 46).',
    'Лица Муромцева, Петрункевича, Коковцова, Короленко и других депутатов свои, ни с кого не списаны: их записей в полосе «Портреты» пока нет. Мундиров Фриша, министров, служителей, серебряных цепей приставов, национальных уборов, оружия и знаков городовых фигуры не передают; у священников — скуфья фигуры, у рабочего — картуз.',
    'Депутаты в креслах и публика на хорах одеты так же, как ближайшие к ним живые фигуры; большинство сидит с непокрытой головой, у части крестьян и рабочих картузы — это наше допущение, а не источник.',
    'Кадетский клуб на Сергиевской, Нева с пароходами и «Кресты» — только в «В это же время»: в сцену не выстроены.',
  ],
};
