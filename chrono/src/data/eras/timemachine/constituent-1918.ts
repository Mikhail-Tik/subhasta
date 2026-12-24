/* Петроград, Таврический дворец, ночь на 6 (19) января 1918 года, около 4 часов 40 минут утра: последние минуты единственного
   заседания Всероссийского Учредительного собрания. Оно идёт с 4 часов дня 5 (18) января; большевики ушли после отказа обсуждать
   Декларацию ЦИК, левые эсеры — в 2½ часа ночи. Председатель В. М. Чернов читает эсеровский закон о земле, когда к нему подходит
   начальник охраны дворца матрос А. Железняков: «караул устал». Через несколько минут заседание закрыто. Зал заседаний — тот же,
   что в сцене tauride-duma-1906 (одно здание через двенадцать лет): его меры, ряды, трибуна, хоры и Екатерининский зал взяты оттуда.
   Рамка — Историко-культурный стандарт (Великая российская революция); факты без оценок; даты в двух стилях; насилие не изображается:
   стрельба на Литейном днём 5 января — только в тексте «В это же время» и в «Векторе».

   Источники, прочитанные 23 декабря 2026 года по страницам archive.org (V — слова прочитаны на странице издания):
   «Всероссийское Учредительное собрание», подгот. И. С. Малчевский, под ред. М. Н. Покровского и Я. А. Яковлева (М.; Л.: Госиздат,
   1930) — стенограмма по архивному отчёту с вариантами печатного (с. 9, 64, 68, 110, 111, 113 сверены по снимкам листов 42, 97, 101,
   143, 144, 146) и примечания Центрархива (с. 216, 217 — по снимкам листов 249, 250); Б. Соколов, «Защита Всероссийского Учредительного
   Собрания» (Архив русской революции, т. XIII. Берлин: Слово, 1924), с. 65—68 — депутат-эсер, очевидец (сверено по снимкам листов
   68—71); A. Tyrkova-Williams, «From Liberty to Brest-Litovsk» (London, 1919), p. 349—352, 360; «Декреты Советской власти», т. 1
   (М., 1957), с. 321, 329, 335—336; Ленин, Сочинения, 2-е изд., т. 22 (1929), с. 182—183 (по снимку листа 194), 598—599;
   И. Амурский, «Матрос Анатолий Железняков» (М.; Л., 1939), с. 31—32 (по снимкам листов 32, 33); «Мирные переговоры в
   Брест-Литовске», т. 1 (М.: НКИД, 1920), с. 126 (по снимку листа 165); А. Блок, «Двенадцать» (Париж, 1920) — по записи E.json.

   Расхождения (gaps): час — 4 утра (Тыркова-Вильямс; примечание 1930 г.), 4 ч. 20 мин. (Амурский), закрытие — 4 ч. 40 м.
   (стенограмма); имя матроса в примечании 1930 г. — «Виктор Железняков», у Амурского — Анатолий. Лица названных людей свои: их записей
   в полосе «Портреты» (likeness.ts) пока нет. */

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

/* the whites are warmed and dimmed from the scene of 1906: the same hall by electric light at night (our tint) */
const WALL = 0xd8cdb6, CREAM = 0xd2c6ae, OAKT = 0x5a3a24, GILT_T = 0xc9a24a, FRONT = 0xe9e4d6;
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], tint?: number, glow?: number, turn?: number): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...(tint !== undefined ? { tint } : {}), ...(glow ? { glow } : {}), ...(turn ? { turn } : {}) });
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const r2 = (v: number) => Math.round(v * 100) / 100;
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

/** a wall along z at x, from z0 to z1, with tall windows «от пола до потолка» (Tyrkova, p. 264) every `bay` metres */
function windowWallZ(x: number, z0: number, z1: number, height: number, thick: number, bay: number, ww: number, sill: number, top: number): FabricPart[] {
  const out: FabricPart[] = [];
  const n = Math.floor((z1 - z0) / bay);
  const first = z0 + ((z1 - z0) - (n - 1) * bay) / 2;
  let cursor = z0;
  for (let i = 0; i < n; i++) {
    const c = first + i * bay, a = c - ww / 2, b = c + ww / 2;
    out.push(box(x, 0, (cursor + a) / 2, thick, height, a - cursor, 'plaster', WALL));
    out.push(box(x, 0, c, thick, sill, ww, 'plaster', WALL), box(x, top, c, thick, height - top, ww, 'plaster', WALL));
    out.push(box(x, sill, c, 0.06, top - sill, ww, 'glass', undefined, 0.2));
    /* the glazing bars and the white surround on the inner face */
    for (let k = 1; k < 4; k++) out.push(box(x, sill + ((top - sill) * k) / 4, c, 0.1, 0.06, ww, 'plaster', 0xe6dcc6));
    out.push(box(x - Math.sign(x) * (thick / 2 + 0.04), sill - 0.1, c, 0.08, top - sill + 0.2, ww + 0.36, 'plaster', 0xe6dcc6));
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
/* the living figures who sit at their places (people) keep their seats free of the still crowd. The chairman's left (east, +x: the
   positive degrees) is where the Bolsheviks and the Left SRs sat — «Рукоплескания на крайней левой» (us1930, p. 109)
   — and it is empty now; sailors from the gallery sit in some of its seats (Sokolov, p. 67) */
const PEASANT = seatAt(1, -30), WRITER = seatAt(2, -12), READER = seatAt(0, -40), ELDER = seatAt(3, -55), TALKER = seatAt(4, -20),
  SAILOR_A = seatAt(1, 40), SAILOR_B = seatAt(3, 52), SOLDIER_S = seatAt(2, 64), SAILOR_C = seatAt(5, 34);
const LIVING: [number, number][] = [PEASANT, WRITER, READER, ELDER, TALKER, SAILOR_A, SAILOR_B, SOLDIER_S, SAILOR_C];
const free = (s: { x: number; z: number }) => !LIVING.some(([x, z]) => Math.hypot(x - s.x, z - s.z) < 0.4);
/* the deputies who stayed, in the centre and on the right: at the opening 244 voted for Chernov (us1930, p. 9); how many sat on at four
   in the morning no one counted — a hash fills about seven seats in ten */
const DEPUTIES: [number, number, number][] = SEATS
  .filter((s) => s.deg < 24 && free(s) && hash1(s.x * 1.7 + s.z * 2.9) > 0.3)
  .map((s): [number, number, number] => [s.x, s.z, r2(s.turn + (hash1(s.x + s.z * 3.3) - 0.5) * 24)]);
/* a few on the left: the Ukrainian Left SRs made their statement after the Left SRs had gone (us1930, p. 110) — who sat on is ours */
const LEFT_FEW: [number, number, number][] = SEATS
  .filter((s) => s.deg >= 24 && free(s) && hash1(s.x * 2.3 + s.z * 1.1) > 0.9)
  .map((s): [number, number, number] => [s.x, s.z, r2(s.turn)]);
/* the desk before a seat, where a thing lies (the desk's top is at 0.77 m) */
const deskOf = ([x, z]: [number, number]): [number, number] => {
  const a = Math.atan2(x - C[0], z - C[1]);
  return [r2(x - Math.sin(a) * 0.55), r2(z - Math.cos(a) * 0.55)];
};

/* 2.24: each seat's armchair and the desk before it are furniture of their own (halls.ts), on the places the boxes had */
const SEAT_AT: [number, number, number][] = SEATS.map((s): [number, number, number] => { const a = (s.deg * Math.PI) / 180; return [r2(s.x + Math.sin(a) * 0.06), r2(s.z + Math.cos(a) * 0.06), s.turn]; });
const DESK_AT: [number, number, number][] = SEATS.map((s): [number, number, number] => { const a = (s.deg * Math.PI) / 180; return [r2(s.x - Math.sin(a) * 0.55), r2(s.z - Math.cos(a) * 0.55), s.turn]; });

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
  /* the dais's front in raised oak panels under a moulded edge (2.24: the desk and the chairs on it are furniture, PRESIDIUM) */
  for (let i = 0; i < 4; i++) out.push(box(-2.25 + i * 1.5, TRIB.h * 0.5 + 0.08, TRIB.z1 + 0.02, 1.2, TRIB.h * 0.5 - 0.22, 0.05, 'oak', 0x4a2e1c));
  out.push(box(0, TRIB.h - 0.1, TRIB.z1 + 0.05, TRIB.x1 - TRIB.x0 + 0.1, 0.1, 0.12, 'oak', 0x3e2616));
  /* the wall of panels behind the chairman (the rest of the north side is the colonnade) */
  out.push(box(0, 0, Z0 - 0.15, 9, 7.6, 0.3, 'plaster', CREAM), box(0, 7.6, Z0 - 0.12, 9.4, 0.3, 0.36, 'gilt', GILT_T));
  out.push(box(0, 3.6, Z0 + 0.03, 3.2, 3.6, 0.04, 'cloth', 0x6a2a26), box(0, 7.2, Z0 + 0.05, 3.6, 0.2, 0.06, 'gilt', GILT_T));
  /* the orator's tribune and the secretaries' long table before it */
  /* the two boxes: a raised floor, a gilt rail on balusters, armchairs */
  for (const b of [MBOX, SBOX]) {
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    out.push(box(cx, 0, cz, b.x1 - b.x0, b.h, b.z1 - b.z0, 'oak', 0x4a2e1c));
    out.push({ kind: 'colonnade', at: [cx, b.h, b.z1 - 0.1], size: [b.x1 - b.x0, 0.85, 0.06], count: 18, order: 'post', material: 'oak', tint: 0xeee8da });
    out.push(box(cx, b.h + 0.85, b.z1 - 0.1, b.x1 - b.x0, 0.07, 0.16, 'gilt', GILT_T));
    out.push({ kind: 'colonnade', at: [b.x0 < 0 ? b.x1 - 0.1 : b.x0 + 0.1, b.h, cz], size: [b.z1 - b.z0, 0.85, 0.06], turn: 90, count: 8, order: 'post', material: 'oak', tint: 0xeee8da });
    out.push({ kind: 'stair', at: [b.x0 < 0 ? b.x1 + 0.5 : b.x0 - 0.5, 0, -8.2], size: [0.9, b.h, 1.0], count: 4, material: 'oak', tint: 0x4a2e1c });
  }
  return out;
}

/* ———— the gallery (хоры) over the back of the hall: its floor on columns, the balustrade, benches for the public and for the press
   Propper: «Для публики отведено на хорах всего несколько десятков мест» (p. 17); Mogilyansky: «В ложах второго яруса публика в
   очень небольшом количестве» and two boxes for the press (p. 5). The press's place at the gallery's west end is ours ———— */
function gallery(): FabricPart[] {
  const out: FabricPart[] = [];
  out.push(box(0, GF - 0.35, (GZ + Z1) / 2, X1 - X0, 0.35, Z1 - GZ, 'plaster', 0xdcd2bc));
  out.push(box(0, GF, (GZ + Z1) / 2 + 0.3, X1 - X0 - 0.4, 0.02, Z1 - GZ - 0.6, 'parquet'));
  out.push({ kind: 'colonnade', at: [0, -0.32, GZ + 0.35], size: [X1 - X0 - 1.2, GF - 0.03, 0.55], count: 10, order: 'ionic', material: 'plaster', tint: 0xe2d8c2 });
  out.push({ kind: 'colonnade', at: [0, GF, GZ + 0.1], size: [X1 - X0 - 0.4, 0.95, 0.07], count: 46, order: 'post', material: 'plaster', tint: 0xe2d8c2 });
  out.push(box(0, GF + 0.95, GZ + 0.1, X1 - X0 - 0.4, 0.08, 0.22, 'oak', OAKT));
  /* the benches in three steps (the back ones raised) */
  for (let k = 1; k < 3; k++) out.push(box(0, GF, GZ + 1.0 + k * 1.05, X1 - X0 - 0.6, k * 0.3, 1.05, 'oak', 0x4a2e1c));
  /* the press: a partition and a long writing board at the west end */
  out.push(box(-11.6, GF, GZ + 2.2, 0.08, 1.1, 3.4, 'oak', OAKT));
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
  /* the ground under January snow: the court, its trodden drive, the street (the snow is ours: no record of that night's weather was read) */
  box(0, -0.11, -60, 260, 0.08, 220, 'snow', 0xeef2f6),
  box(0, -0.04, (CZ0 + CZ1) / 2, 76, 0.04, CZ1 - CZ0, 'snow', 0xdfe4ea),
  ...[-1, 1].map((s) => box(s * 21, -0.02, -66, 26, 0.04, 36, 'snow', 0xf4f7fa)),
  box(0, -0.06, (SZ0 + SZ1) / 2, 260, 0.06, SZ1 - SZ0, 'snow', 0xd6dbe2),
  /* the hall's floor, its parquet and the carpet of the aisles; the ceiling with its cornice and the skylight's frames */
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
  /* the long walls with their tall windows on the garden; the south wall behind the gallery with three more */
  ...windowWallZ(X0 - 0.3, Z0, Z1, H, 0.6, 3.6, 2.2, 0.5, 10.6),
  ...windowWallZ(X1 + 0.3, Z0, Z1, H, 0.6, 3.6, 2.2, 0.5, 10.6),
  box(0, 0, Z1 + 0.3, X1 - X0 + 1.2, H, 0.6, 'plaster', WALL),
  ...[-9, 0, 9].map((x) => box(x, GF + 1.4, Z1 - 0.02, 2.4, 4.6, 0.06, 'glass', undefined, 0.2)),
  /* the north side: the colonnade between the hall and the Catherine hall, over the boxes and either side of the panelled wall */
  ...[[-16.4, -4.6], [4.6, 16.4]].map(([a, b]) => ({ kind: 'colonnade', at: [(a! + b!) / 2, -0.44, Z0 - 0.3], size: [b! - a!, 10.04, 0.8], count: 4, order: 'ionic', material: 'plaster', tint: 0xe2d8c2 } as FabricPart)),
  box(0, 9.6, Z0 - 0.3, X1 - X0, H - 9.6, 0.9, 'plaster', WALL),
  ...presidium(), ...gallery(),

  /* the Catherine hall: two rows of columns along its length, the floor, the ceiling; its north wall is the dome's block */
  box((EX0 + EX1) / 2, -0.06, (EZ0 + EZ1) / 2, EX1 - EX0, 0.06, EZ1 - EZ0, 'parquet'),
  box((EX0 + EX1) / 2, EH, (EZ0 + EZ1) / 2, EX1 - EX0 + 0.8, 0.4, EZ1 - EZ0 + 0.6, 'plaster', 0xe2d8c2),
  ...[-14.6, -22.0].map((z) => ({ kind: 'colonnade', at: [0, -0.5, z], size: [EX1 - EX0 - 2, EH - 0.1, 0.9], count: 18, order: 'ionic', material: 'plaster', tint: 0xe6dcc6 } as FabricPart)),
  ...windowWallZ(EX0 - 0.3, EZ0, EZ1, EH, 0.6, 4.6, 2.2, 0.6, 9.8),
  ...windowWallZ(EX1 + 0.3, EZ0, EZ1, EH, 0.6, 4.6, 2.2, 0.6, 9.8),
  box(-17.5, 0, EZ0 - 0.3, 25, EH, 0.6, 'plaster', WALL), box(17.5, 0, EZ0 - 0.3, 25, EH, 0.6, 'plaster', WALL),
  box(0, 5.2, EZ0 - 0.3, 10, EH - 5.2, 0.6, 'plaster', WALL),
  /* where the Catherine hall meets the hall of sittings beyond the boxes, the plain wall's two short returns */
  box(-23.5, 0, Z0 - 0.3, 13, EH, 0.6, 'plaster', WALL), box(23.5, 0, Z0 - 0.3, 13, EH, 0.6, 'plaster', WALL),
  /* the guard's table in the colonnade, where passes are looked at and orders lie (its place is ours) */
  /* the dome's block, the portico on the court, the wings that close the court */
  { kind: 'box', at: [0, 0, (FZ + EZ0 - 0.6) / 2], size: [34, 16, EZ0 - 0.6 - FZ], material: 'plaster', tint: FRONT, dress: { style: 'classical', floors: 1, bays: 3, roof: 'flat', plinth: 0.9 } },
  { kind: 'dome', at: [0, 16, (FZ + EZ0) / 2], size: [16, 7, 16], material: 'iron', tint: 0x6a7a6e },
  { kind: 'cylinder', at: [0, 15.6, (FZ + EZ0) / 2], size: [17, 0.8, 17], material: 'plaster', tint: FRONT },
  { kind: 'colonnade', at: [0, 0.9, FZ - 2.6], size: [16, 10.2, 1.0], count: 6, order: 'doric', material: 'plaster', tint: 0xe2d8c2 },
  { kind: 'gable', at: [0, 11.1, FZ - 2.6], size: [18, 3.2, 2.0], material: 'plaster', tint: FRONT },
  { kind: 'stair', at: [0, 0, FZ - 4.2], size: [14, 0.9, 1.8], count: 5, material: 'stone', tint: 0xb8b0a2 },
  ...[-1, 1].map((s) => ({ kind: 'box', at: [s * 32, 0, FZ + 7], size: [30, 11, 14], material: 'plaster', tint: FRONT,
    dress: { style: 'classical', floors: 1, bays: 6, roof: 'hip', roofMaterial: 'iron', plinth: 0.8 } } as FabricPart)),
  ...[-1, 1].map((s) => ({ kind: 'box', at: [s * 52, 0, -66], size: [14, 12, 52], material: 'plaster', tint: FRONT,
    dress: { style: 'classical', floors: 2, bays: 10, roof: 'hip', roofMaterial: 'iron', plinth: 0.8 } } as FabricPart)),
  /* the sentry's box in the corner of the court (it stood there in 1906, Propper p. 16; that it stood in 1918 is ours) */
  box(36, 0, -88.4, 1.2, 2.4, 1.2, 'board', 0x2a2a2a), { kind: 'gable', at: [36, 2.4, -88.4], size: [1.4, 0.5, 1.4], material: 'board', tint: 0x2a2a2a },
  ...Array.from({ length: 6 }, (_, i) => box(36 + (i % 2 ? 0.61 : -0.61), 0.1 + Math.floor(i / 2) * 0.75, -88.4, 0.02, 0.5, 1.21, 'board', i % 2 ? 0xe8e2d2 : 0x1a1a1a)),
  ...railing(),
  /* across the Shpalernaya: the street's houses, dark at this hour (their fronts are ours) */
  ...[[-88, -60, 4], [-58, -26, 4], [-24, 6, 5], [8, 40, 4], [42, 70, 3], [72, 100, 4]].map(([a, b, fl]) =>
    ({ kind: 'box', at: [(a! + b!) / 2, 0, -124], size: [b! - a! - 0.4, fl! * 4 + 1.2, 14], material: 'plaster', tint: [0xd8c8a0, 0xc8b8a8, 0xb8a888, 0xd0c0b0][Math.abs(a!) % 4],
      dress: { style: 'tenement', floors: fl!, bays: Math.round((b! - a!) / 3.4), roof: 'hip', roofMaterial: 'iron', plinth: 0.6 } } as FabricPart)),
  /* the buffet's counter and two soft sofas in the Catherine hall: Sokolov names the buffets and «мягкие диваны» (p. 66—67); where they
     stood is ours */
  box(-20, 0, -24.9, 8, 1.0, 0.8, 'oak', OAKT), box(-20, 1.0, -24.9, 8.2, 0.04, 0.9, 'marble', 0xe8e4da),
  /* (2.24) the counter's front in raised panels and a plinth */
  ...Array.from({ length: 6 }, (_, i) => box(-23.35 + i * 1.34, 0.2, -24.48, 1.1, 0.66, 0.04, 'oak', 0x4a2e1c)), box(-20, 0, -24.47, 8.04, 0.12, 0.06, 'oak', 0x3e2616),
];

/* ———— the crowd: still figures (one draw a kind) ———— */
const aisle = (deg: number, r: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [r2(C[0] + Math.sin(a) * r), r2(C[1] + Math.cos(a) * r)];
};
/* soldiers and sailors crowd near the deputies' benches and down the aisles: Tyrkova-Williams — they «crowded near the delegates'
   benches» (p. 360); Sokolov — «Зал заседаний наполняется матросами и солдатами» (p. 68). Their number and places are ours */
const HALL_STAND: [number, number, number][] = [
  ...[-46, -30, -16, 16, 30, 46, 58].map((d): [number, number, number] => { const p = aisle(d, 3.9); return [p[0], p[1], r2(facing(p, [0, -8.4]))]; }),
  ...[5.6, 8.4].map((r, i): [number, number, number] => { const p = aisle(42 + (i % 2 ? 9 : -1.6), r); return [p[0], p[1], r2(facing(p, [0, -8.4]) + (hash1(r) - 0.5) * 40)]; }),
  ...[8.4, 11.4, 14.2].map((r, i): [number, number, number] => { const p = aisle(i % 2 ? 1.4 : -1.4, r); return [p[0], p[1], r2(facing(p, [0, -8.4]) + (hash1(r * 3) - 0.5) * 30)]; }),
  ...[9.0, 12.8].map((r, i): [number, number, number] => { const p = aisle(-42 + (i % 2 ? 1.4 : -1.4), r); return [p[0], p[1], r2(facing(p, [0, -8.4]))]; }),
  /* along the east wall, under the windows */
  ...[-5.0, 1.0].map((z): [number, number, number] => [15.8, z, r2(-90 + (hash1(z) - 0.5) * 50)]),
];
/* the gallery: «Вся галлерея полна „приглашенных“» (Sokolov, p. 66); at four in the morning «Большинство гостей спит или дремлет, не
   выпуская из рук своих винтовок» (p. 68) */
const GUESTS: [number, number, number, number][] = [0, 1, 2].flatMap((k) => Array.from({ length: 26 }, (_, i): [number, number, number, number] =>
  [r2(-10.6 + i * 1.0 + (hash1(i * 2.1 + k) - 0.5) * 0.2), r2(GZ + 1.15 + k * 1.05), r2((hash1(i + k * 7) - 0.5) * 50), GF + k * 0.3]))
  .filter(([x, z], n) => hash1(n * 1.9 + 4) > 0.22 && !(Math.abs(x + 4.4) < 0.7 && z < GZ + 1.6) && !(Math.abs(x - 2.6) < 0.7 && z < GZ + 2.6)
    && !(Math.abs(x - 7.8) < 0.7 && z > GZ + 2.6) && !(Math.abs(x + 6) < 0.7 && z < GZ + 1.6));
/* in the Catherine hall: «бродят многочисленные красногвардейцы и матросы, зевающие и скучающие» (Sokolov, p. 66 — of the afternoon) */
const KULUAR: [number, number, number][] = [[-18, -18.2, 40], [-17, -17.4, 220], [-21.6, -23.6, 180], [-19.4, -23.4, 160], [-12, -12.2, 150],
  [14, -18.6, 160], [15, -19.4, 330], [22, -12.4, 180], [-26, -16.4, 90], [26, -23.4, 270], [2.4, -24.0, 0], [-2.6, -23.8, 20]];
/* the court and the gate: «У ворот Таврического Дворца… Большой отряд красногвардейцев, который контролирует лиц, проходящих внутрь»
   (Sokolov, p. 65, of the afternoon); at night, the guard — Tyrkova-Williams: the palace «guarded by inimical sailors» (p. 351) */
const COURT_GUARD: [number, number, number][] = [
  ...[-1, 1].flatMap((s) => [-46, -54, -62, -70, -78, -86].map((z): [number, number, number] => [s * 4.4, z, s < 0 ? 90 : -90])),
  [-8.6, -88.6, 20], [-9.6, -87.4, 200], [8.8, -88.2, 330], [9.8, -87.0, 150], [-1.2, -43.4, 180], [1.4, -43.2, 180],
];
const STREET_PATROL: [number, number, number][] = [[-14, -100, 90], [-13.2, -101.2, 270], [16, -99, 270], [17, -100.4, 80], [-40, -104, 0], [42, -103, 180]];


/* ———— 2.24: the furniture of the halls (halls.ts; one batched draw), on the places the boxes had ———— */
const GALLERY_BENCHES: [number, number, number, number][] = [0, 1, 2].flatMap((k) => Array.from({ length: 10 }, (_, i): [number, number, number, number] =>
  [r2(-10.2 + i * 2.6), r2(GZ + 1.12 + k * 1.05), 0, r2(GF + k * 0.3)]));
const BOX_SEATS: [number, number, number, number][] = [MBOX, SBOX].flatMap((b) => Array.from({ length: 12 }, (_, n): [number, number, number, number] =>
  [r2(b.x0 + 0.9 + (n % 6) * 1.15), n < 6 ? -7.6 : -8.8, 180, b.h]));
/* the half-round tables at the ends of the Catherine hall (Sukhanov, 1919, p. 116, of the Duma's years), three armchairs round each where
   the walkers leave room; in the south aisle, ours */
const HALF: { x: number; z: number; t: number }[] = [{ x: EX0 + 0.2, z: -12.4, t: -90 }, { x: EX1 - 0.2, z: -12.4, t: 90 }];
const HALF_CHAIRS: [number, number, number][] = HALF.flatMap((h) => [-70, -35, 0, 35, 70].map((d): [number, number, number] => {
  const a = (d * Math.PI) / 180, sx = h.x < 0 ? 1 : -1, x = r2(h.x + sx * 1.5 * Math.cos(a)), z = r2(h.z + 1.5 * Math.sin(a));
  return [x, z, r2(facing([x, z], [h.x, h.z]))];
}).filter(([x, z]) => KULUAR.every(([a, b]) => Math.hypot(x - a, z - b) > 0.75) && z < EZ1 - 0.42 && z > -13.75).slice(0, 3));

const clutter: Scatter[] = [
  { kind: 'sitter', at: DEPUTIES,
    note: once('Оставшиеся депутаты — эсеры и их соседи — в центре и справа. При выборах председателя за Чернова подали 244 шара.',
      'Число — по стенограмме (с. 9, сверено по снимку листа 42); сколько депутатов досидело до утра, никто не сосчитал: доля занятых мест наша. Соколов: «мы — народные избранники — слитной единой массой покидаем Белый Зал» (с. 68).',
      at('us1930', 'с. 9'), at('sokolov1924', 'с. 68')) },
  { kind: 'sitter', at: LEFT_FEW,
    note: once('Слева почти пусто: большевики ушли после отказа обсуждать Декларацию, за ними — левые эсеры.',
      'Уход фракций — стенограмма (с. 88—89, 110) и примечания 1930 г. (с. 216—217); Соколов: «Большевистская фракция уже давно покинула зал заседания, и за ней последовали и большинство левых эсеров» (с. 67). Кто остался слева, не сказано: фигуры наши.',
      at('us1930', 'с. 89, 110, 216—217'), at('sokolov1924', 'с. 67')) },
  { kind: 'stander', at: HALL_STAND,
    note: yes('Солдаты и матросы толпятся у депутатских скамей и в проходах: зал «наполняется матросами и солдатами».',
      at('tyrkova1919', 'p. 360'), at('sokolov1924', 'с. 68')) },
  { kind: 'sitter', at: GUESTS,
    note: yes('Гости на хорах: пришли по билетам коменданта. К четырём утра большинство спит или дремлет, не выпуская из рук винтовок.',
      at('sokolov1924', 'с. 66, 68')) },
  { kind: 'stander', at: KULUAR,
    note: once('Красногвардейцы и матросы бродят по Екатерининскому залу.', 'Соколов пишет так о кулуарах днём 5 января (с. 66); кто был там ночью, не сказано: места фигур наши.', at('sokolov1924', 'с. 66')) },
  { kind: 'stander', at: COURT_GUARD,
    note: once('Караул во дворе и у ворот.', 'Соколов: у ворот «большой отряд красногвардейцев» проверяет входящих (с. 65, днём); Тыркова-Вильямс: дворец охраняли матросы, окружённый пулемётами (p. 351). Число и места фигур ночью — наши.',
      at('sokolov1924', 'с. 65'), at('tyrkova1919', 'p. 351')) },
  { kind: 'stander', at: STREET_PATROL,
    note: once('Патрули на Шпалерной.', 'Соколов: чем ближе к дворцу, «тем меньше народа. Попадаются группы красногвардейцев» (с. 65, днём). Ночные патрули и их места — наши.', at('sokolov1924', 'с. 65')) },
  { kind: 'chandelier', at: [[0, -1, 0, H - 1.6], [-8, 4, 0, H - 1.6], [8, 4, 0, H - 1.6]], scale: 0.7,
    note: once('Электрический свет в зале.', 'Примечание 1930 г.: руководители эсеров опасались, «что в зале выключат свет» (с. 217); Соколов: «сейчас будет потушено электричество» (с. 68). Сами люстры — наше допущение.',
      at('us1930', 'с. 217'), at('sokolov1924', 'с. 68')) },
  { kind: 'chandelier', at: [[-18, -18.3, 0, EH - 1.4], [0, -18.3, 0, EH - 1.4], [18, -18.3, 0, EH - 1.4]], scale: 0.6,
    note: ours('Люстры Екатерининского зала.', 'Освещение кулуаров ночью никто не описал: люстры — наше допущение.') },
  { kind: 'lantern', at: [[-6, -44, 0], [6, -44, 0], [-6, -90, 0], [6, -90, 0], [-30, -66, 0], [30, -66, 0]],
    note: ours('Фонари во дворе и у ворот.', 'Ночное освещение двора в прочитанных изданиях не описано; фонари и их места — наши.') },
  /* ———— 2.24: the furniture ———— */
  { kind: 'duma-seat', at: SEAT_AT,
    note: once('Депутатские кресла амфитеатром.', 'Мстиславский: правые эсеры «заполнили центральные и правые скамьи» (с. 81); Суханов о том же зале в 1917 г.: «депутатском кресле», «амфитеатру кресел» (с. 116, 118). Рисунок кресла, малиновая кожа и ровный пол вместо ступеней («На верхних ступенях зала», Суханов, с. 119) — наши.',
      at('mstislavsky1922', 'с. 81'), at('sukhanov1919', 'с. 116, 118, 119')) },
  { kind: 'duma-desk-pad', at: DESK_AT,
    note: yes('Пюпитры, на которых «насмешливо белели заботливо заготовленные администрацией дворца, чистые, непочатые блок-ноты и остро отточенные карандаши».',
      at('mstislavsky1922', 'с. 82')) },
  { kind: 'chairman-chair', at: [[0, -9.1, 180, TRIB.h]],
    note: yes('Председательское кресло: Чернов «негодующе-растерянно откидывается на пышном, на широком своем кресле».', at('mstislavsky1922', 'с. 91')) },
  { kind: 'chairman-desk', at: [[0, -7.75, 180, TRIB.h]],
    note: yes('Стол председателя: Чернов перекладывает бумаги, «пододвигает звонок ближе. Но не звонит», потом «перегибается через стол».', at('mstislavsky1922', 'с. 90—91')) },
  { kind: 'chair-leather', at: [[-1.15, -9.0, 180, TRIB.h], [1.15, -9.0, 180, TRIB.h], ...[-2.2, -0.9, 0.9, 2.2].map((x): [number, number, number] => [x, -4.55, 0])],
    note: ours('Стулья президиума и секретарей.', 'Стулья наши: на их местах в прежней сцене стояли такие же.') },
  { kind: 'kafedra', at: [[0, -6.55, 180]],
    note: once('Ораторская трибуна под председательской.', 'Тыркова-Вильямс о 1906 г.: «ниже трибуны ораторов» (сцена tauride-duma-1906); Мстиславский: «за креслами трибун» (с. 82). Рисунок кафедры наш.', at('mstislavsky1922', 'с. 82')) },
  { kind: 'table-baize', at: [[-1.87, -5.35, 0], [0, -5.35, 0, 0.003], [1.87, -5.35, 0]],
    note: ours('Стол секретарей под зелёным сукном.', 'Стол и сукно — наши.') },
  { kind: 'rail-oak', at: [[-1.7, -4.15, 0], [1.7, -4.15, 0]],
    note: yes('«Лицом к депутатам, за дубовой оградой, окаймляющей трибуну, у подножья ее, расположились лидеры большевистской партии и часть почетных гостей».',
      at('mstislavsky1922', 'с. 81')) },
  { kind: 'frame-empty', at: [[0, Z0 + 0.06, 180, 3.3]],
    note: ours('Пустая рама над председательским местом.', 'Суханов: 28 февраля 1917 г. солдаты штыками сорвали холст репинского портрета Николая II, и пустая рама «продолжала зиять в этом зале революции еще много месяцев» (с. 119, сверено по снимку листа 124). Висела ли она в январе 1918 г., ни Суханов, ни прочитанные очевидцы заседания не говорят: это наше допущение.',
      at('sukhanov1919', 'с. 119')) },
  { kind: 'wall-clock', at: [[-5.8, Z0 + 0.16, 180, 9.7]],
    note: once('Большие часы над входными дверьми в зал.', 'Суханов видел их в феврале 1917 г. (с. 120); что они висели и в 1918 г., над этой дверью, — наше.', at('sukhanov1919', 'с. 120')) },
  { kind: 'duma-seat', at: BOX_SEATS,
    note: once('Кресла лож по сторонам председательского места.', 'Ложи — Могилянский (1907, с. 5, сцена tauride-duma-1906); Суханов: в ложе Государственного совета «кресла были совсем неудобны» (1919, с. 118). Число и ряды — наши.', at('sukhanov1919', 'с. 118')) },
  { kind: 'gallery-bench', at: GALLERY_BENCHES,
    note: once('Скамьи верхнего яруса.', 'Мстиславский: верхний ярус, «отведенный представителям рабочих и солдат», туго заполнен, «переходы и ложи» (с. 81). Скамьи с малиновым сиденьем — наши.', at('mstislavsky1922', 'с. 81')) },
  { kind: 'duma-desk', at: [-15.67, -14.69, -13.71, -12.73].map((x): [number, number, number, number] => [x, GZ + 0.75, 0, GF]),
    note: once('Пюпитры ложи печати на хорах.', 'Ложу печати называет Мстиславский (с. 82); её место на хорах и пюпитры — наши.', at('mstislavsky1922', 'с. 82')) },
  { kind: 'table-baize', at: [[6.2, -12.4, 0]],
    note: ours('Стол караула в колоннаде, где смотрят пропуска.', 'Стол и его место — наши.') },
  { kind: 'sofa-leather', at: [[-9, -24.8, 180], [9, -24.8, 180]],
    note: once('Мягкие диваны в Екатерининском зале.', 'Соколов: в буфете, «растянувшись на мягких диванах, спят два матроса» (с. 67). Кожа и места диванов — наши.', at('sokolov1924', 'с. 67')) },
  { kind: 'table-halfround', at: HALF.map((h): [number, number, number] => [h.x, h.z, h.t]),
    note: once('Полукруглые столы на концах Екатерининского зала.', 'Суханов: «В Екатерининской зале, на концах ее, в эпоху Думы, стояли полукруглые столы с креслами» (1919, с. 116, сверено по снимку листа 121). Стояли ли они в январе 1918 г., не сказано.', at('sukhanov1919', 'с. 116')) },
  { kind: 'armchair-leather', at: HALF_CHAIRS,
    note: ours('Кресла у полукруглых столов.', 'Кресла названы Сухановым (с. 116); кожа и места — наши.', at('sukhanov1919', 'с. 116')) },
];

const NAMED = 'Лицо не изображено: записи в полосе «Портреты» у него пока нет. ';
const SAILOR = 'Бушлат и бескозырка — облик матроса 1917—1918 гг.; лиц и надписей на лентах фигура не передаёт. ';
const DEP = 'Лицо не изображено; кто именно сидел здесь, не сказано: фигура наша. ';
const T = TRIB.h;

export const constituent1918: RoomScene = {
  schemaVersion: '2.31',
  id: 'constituent-1918',
  place: 'Петроград',
  title: 'Учредительное собрание: последняя ночь',
  year: 1918,
  date: '1918-01-19',
  hour: 4.67,
  lat: 59.9458,
  lng: 30.378,
  north: 0,
  calendar: 'julian',
  dateLine: 'Ночь на 6 (19) января 1918 года, 4 часа 40 минут утра',
  person: { name: 'В. М. Чернов', life: 'эсер; 5 (18) января избран председателем Учредительного собрания' },
  lede: yes('Таврический дворец, пятый час утра. Левые скамьи пусты, на хорах дремлют матросы. Чернов читает закон о земле — к трибуне подходит матрос: «караул устал».',
    at('us1930', 'с. 110'), at('sokolov1924', 'с. 67—68')),
  spaces: [
    { id: 'zal', name: 'Зал заседаний', kind: 'interior', bounds: [X0 + 0.6, X1 - 0.6, Z0 + 0.6, Z1 - 0.6], ceiling: H - 0.3,
      blocks: [[TRIB.x0, TRIB.x1, Z0, TRIB.z1 + 0.6], [MBOX.x0, MBOX.x1, Z0, MBOX.z1], [SBOX.x0, SBOX.x1, Z0, SBOX.z1], [-2.9, 2.9, -5.9, -4.85], [-0.8, 0.8, -7.1, -6.0], [15.0, 17, GZ - 6.4, GZ]],
      eye: [8.6, 1.7, 4.4], aim: [-0.8, 2.7, -8.2], fov: 58,
      doors: [{ to: 'ekat', at: [-5.8, Z0 + 0.7], label: 'Сквозь колонны — в Екатерининский зал' }, { to: 'hory', at: [15.6, GZ - 5.4], label: 'Наверх, на хоры' }] },
    { id: 'hory', name: 'Хоры', kind: 'interior', floor: GF, bounds: [X0 + 0.6, X1 - 0.6, GZ + 0.5, Z1 - 0.6], ceiling: H - 0.3,
      eye: [9.6, GF + 1.7, GZ + 0.7], aim: [-1.0, 1.6, -6.2], fov: 62,
      doors: [{ to: 'zal', at: [15.6, GZ + 1.2], label: 'Вниз, в зал' }] },
    { id: 'ekat', name: 'Екатерининский зал', kind: 'interior', bounds: [EX0 + 0.6, EX1 - 0.6, EZ0 + 0.6, EZ1 - 0.3], ceiling: EH - 0.3,
      blocks: [[5.0, 7.4, -12.9, -11.9], [-24.1, -15.9, -25.4, -24.4], [7.3, 10.7, -25.4, -24.2], [-10.7, -7.3, -25.4, -24.2], [EX0, EX0 + 1.4, -13.5, -11.1], [EX1 - 1.4, EX1, -13.5, -11.1]],
      eye: [-14, 1.7, -12.2], aim: [6.2, 1.4, -18.6], fov: 62,
      doors: [{ to: 'zal', at: [-5.8, EZ1 - 0.4], label: 'В зал заседаний' }, { to: 'dvor', at: [0, EZ0 + 0.7], label: 'Через вестибюль — на парадный двор' }] },
    { id: 'dvor', name: 'Парадный двор', kind: 'yard', bounds: [-38, 38, CZ0 + 0.6, CZ1], ceiling: 60,
      blocks: [[35.2, 36.8, -89.2, -87.6]],
      eye: [-7, 1.7, -78], aim: [0, 5, -44], fov: 60,
      doors: [{ to: 'ekat', at: [0, CZ1 - 0.3], label: 'Под портик, во дворец' }] },
  ],
  fabric: {
    parts: fabric,
    measure: ours('Тот же зал заседаний, что у I Думы в 1906 году: бывший зимний сад дворца; позади трибуны, за колоннами, — Екатерининский зал.',
      'Меры, ряды, трибуна, хоры и колоннада взяты из сцены «Первая Дума» (tauride-duma-1906), где они названы реконструкцией по Пропперу и Тырковой-Вильямс. Соколов называет зал заседаний «Белым залом» (с. 66, 68); у Ленина — «изящные помещения Таврического дворца» (т. 22, с. 183).',
      at('sokolov1924', 'с. 66, 68'), at('lenin1929', 'с. 183')),
    reconstructed: [
      'Мебель залов и комнат (2.24, halls.ts): кресла и пюпитры депутатов, председательские кресло и стол, кафедра, скамьи хор, столы под сукном, кожаные кресла, стулья и диваны — наш рисунок по словам очевидцев; обмеров и чертежей думской мебели в прочитанных изданиях нет. Кресло и пюпитр стоят на местах прежних «кубиков».',
      'Пустая рама над председательским местом — допущение по Суханову (рама «зияла… еще много месяцев» после 28 февраля 1917 г., с. 119); холста в ней нет, рисунок рамы наш.',
      'Зал заседаний 34 × 26 м, высота 12,5 м; Екатерининский зал 60 × 15 м; двор 76 × 50 м — меры сцены 1906 года (tauride-duma-1906), там же их основания: обмеров и плана 1918 года в прочитанных изданиях нет.',
      'Ряды кресел, трибуна председателя, трибуна оратора, стол секретарей, две ложи и хоры — устройство 1906 года; что за двенадцать лет его не меняли, — наше допущение. Соколов пишет о «верхних ложах» (с. 67), Ленина видел «справа в одной из лож» (с. 67).',
      'Левая (восточная, если смотреть от председателя) часть рядов отдана ушедшим фракциям по ремаркам стенограммы «на крайней левой» (с. 109); точной рассадки 1918 года мы не нашли.',
      'Снег во дворе и на улице, тёмные дома Шпалерной, фонари — наше: погоды этой ночи в прочитанных изданиях нет.',
      'Буфетная стойка и два дивана в Екатерининском зале — по словам Соколова о буфетах и «мягких диванах» (с. 66—67); где они стояли, неизвестно.',
      'Стол караула в колоннаде, будка часового во дворе — наше допущение.',
      'Тёплый, приглушённый тон стен и колонн — наш: так передан электрический свет ночью; цвета зала в 1918 году никто из прочитанных не описал (Соколов зовёт его «Белым залом», с. 66).',
    ],
  },
  items: [
    {
      id: 'zakon', name: 'Основной закон о земле', shape: 'fili-journal', space: 'zal', at: [0.45, T + 0.86, -7.66], turn: 180, feel: 'paper', lenses: ['history', 'science'],
      caption: yes('Последние минуты: Чернов читает эсеровский закон о земле. Пункт первый — собственность на землю отменяется навсегда.',
        at('us1930', 'с. 110, 112')),
      detail: yes('Все земли «со всеми их недрами, лесами и водами» — народное достояние; права на них — «только в форме пользования». Остальные пункты отданы в комиссию на семь дней.',
        at('us1930', 'с. 110—112')),
      action: { verb: 'Огласить', done: '«…отныне и навсегда отменяется»', states: 2 },
    },
    {
      id: 'deklaratsiya', name: 'Декларация прав трудящегося и эксплуатируемого народа', shape: 'smolny-pamphlet', space: 'zal',
      at: [deskOf(seatAt(0, 30))[0], 0.77, deskOf(seatAt(0, 30))[1]], turn: -30, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Проект ЦИК: «Россия объявляется Республикой Советов…» Свердлов предложил начать с него. Большинство отказалось.',
        at('decrees1957', 'с. 321', 'S'), at('us1930', 'с. 64')),
      detail: yes('За то, чтобы обсуждать Декларацию первой, — 146 голосов, за порядок дня эсеров — 237. Потом большевики устами Раскольникова огласили свою декларацию и ушли.',
        at('us1930', 'с. 64, 88—89')),
      action: { verb: 'Раскрыть', done: '146 против 237', states: 2 },
    },
    {
      id: 'mir', name: 'Обращение о мире', shape: 'tar-verses', space: 'zal', at: [1.7, 0.79, -5.35], turn: 10, feel: 'paper', lenses: ['history', 'art'],
      caption: yes('Собрание берёт переговоры о мире на себя и зовёт союзников вместе определить условия «демократического мира».',
        at('us1930', 'с. 113')),
      detail: yes('Переговоры с Германией, сказано там, получили «характер переговоров о сепаратном мире»; перемирие продолжается. В мирную делегацию фракции должны назвать своих людей.',
        at('us1930', 'с. 111, 113')),
      action: { verb: 'Прочесть', done: 'Принято без прений', states: 2 },
    },
    {
      id: 'respublika', name: 'Постановление о государственном устройстве', shape: 'smolny-card', space: 'zal', at: [-1.7, 0.79, -5.3], turn: -8, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('Одним из последних голосований государство провозглашено «Российской Демократической Федеративной Республикой».',
        at('us1930', 'с. 113')),
      detail: yes('Республика объединяет «в неразрывном союзе народы и области», в пределах федеральной конституции «суверенные». По Тырковой-Вильямс, три декларации приняли в четыре утра без прений.',
        at('us1930', 'с. 113'), at('tyrkova1919', 'p. 360')),
      action: { verb: 'Поставить на голосование', done: 'Принято', states: 2 },
    },
    {
      id: 'papirosy', name: 'Коробка папирос', shape: 'snuffbox', space: 'zal', at: [deskOf(SAILOR_A)[0], 0.77, deskOf(SAILOR_A)[1]], turn: 40, feel: 'paper', lenses: ['society', 'science'],
      caption: yes('Гости с хор спустились и заняли депутатские места: «Громко между собою переговариваются, шутят и нещадно курят».',
        at('sokolov1924', 'с. 67')),
      detail: once('Тыркова-Вильямс: солдаты и матросы ходили по дворцу и по залу в шапках, с винтовками и с папиросами в зубах (перевод редакции).',
        'Коробка на пюпитре — наша вещь: о ней не пишет никто; что курили в зале, сказано у Соколова (с. 67, сверено по снимку листа) и у Тырковой-Вильямс (p. 352).',
        at('tyrkova1919', 'p. 352'), at('sokolov1924', 'с. 67')),
      action: { verb: 'Открыть коробку', done: 'Дым над рядами', states: 2 },
    },
    {
      id: 'chasy', name: 'Карманные часы', shape: 'pokl-watch', space: 'hory', at: [2.6, GF + 1.03, GZ + 0.12], turn: 20, feel: 'metal', lenses: ['science', 'history'],
      caption: once('Заседание открыто в 4 часа дня. Матрос подходит к Чернову около четырёх утра; «заседание закрыто в 4 ч. 40 м.».',
        'Открытие в 4 часа — Ленин, Соч., т. 22, примечания (с. 598); «около четырёх» — Тыркова-Вильямс (p. 360) и примечание 1930 г. (с. 217); закрытие — стенограмма (с. 111, сверено по снимку листа 144). Часы на перилах хор — наша вещь.',
        at('lenin1929', 'с. 598', 'S'), at('tyrkova1919', 'p. 360'), at('us1930', 'с. 111, 217')),
      detail: yes('Председателя выбирали шарами: у Чернова 244 избирательных и 151 неизбирательный, у Спиридоновой — 153 и 244.',
        at('us1930', 'с. 9')),
      action: { verb: 'Открыть крышку', done: '4 ч. 40 м.', states: 2 },
    },
    {
      id: 'pravda', name: 'Газета «Правда»', shape: 'newspaper', space: 'hory', at: [-6.0, GF + 0.47, GZ + 1.1], turn: 170, feel: 'paper', lenses: ['art', 'society'],
      caption: yes('Послезавтра, 7 (20) января, «Правда» № 5 напечатает декрет ВЦИК: «Учредительное собрание распускается».',
        at('decrees1957', 'с. 329, 336', 'S')),
      detail: yes('В декрете: собрание, выбранное по спискам до Октября, — «выражение старого соотношения политических сил»; «старый буржуазный парламентаризм пережил себя».',
        at('decrees1957', 'с. 335', 'S')),
      action: { verb: 'Развернуть', done: '«…распускается»', states: 2 },
    },
    {
      id: 'bilet', name: 'Билет члена Учредительного собрания', shape: 'smolny-ticket', space: 'ekat', at: [6.7, 0.79, -12.3], turn: 160, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('Во дворец пускают только по пропускам Урицкого. Эсер Б. Соколов показал патрулю «билет, подписанный Урицким».',
        at('sokolov1924', 'с. 65'), at('tyrkova1919', 'p. 349')),
      detail: yes('В деле о регистрации — 463 явившихся депутата: дата, округ, партия, номер удостоверения и «№ временной карточки».',
        at('us1930', 'с. 114')),
      action: { verb: 'Предъявить караулу', done: 'Пропущен', states: 2 },
    },
    {
      id: 'predpisanie', name: 'Предписание караулу', shape: 'petr-letter', space: 'ekat', at: [5.6, 0.79, -12.5], turn: 190, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Ленин — караулу дворца: «не допускать никаких насилий» и, «свободно выпуская всех», никого не впускать без особых приказов.',
        at('us1930', 'с. 217')),
      detail: yes('Помета «Петрогр. 5/6—I 1918 г.», вторая подпись — М. Урицкого. Приказ закрыть заседание начальнику отряда отдал Дыбенко.',
        at('us1930', 'с. 217')),
      action: { verb: 'Прочесть', done: '«…никого не впускать»', states: 2 },
    },
    {
      id: 'tezisy', name: 'Набросок тезисов о роспуске', shape: 'tar-letter', space: 'ekat', at: [-21.2, 1.05, -24.9], turn: 0, feel: 'paper', lenses: ['history', 'art'],
      caption: once('Вечером здесь же, во дворце, совещались народные комиссары, и Ленин набросал тезисы декрета о роспуске собрания.',
        'Совещание и тезисы — примечания издания 1930 г. (с. 216, сверено по снимку листа 249) и т. 22 Сочинений Ленина (с. 599); автограф хранится в архиве (Декреты, т. 1, с. 329). Лист на буфетной стойке — наша вещь.',
        at('us1930', 'с. 216', 'S'), at('lenin1929', 'с. 599', 'S'), at('decrees1957', 'с. 329', 'S')),
      detail: yes('Днём 6 (19) января тезисы утвердит Совнарком; декрет примут во ВЦИК в 1 ч. 30 м. ночи на 7 (20) января.',
        at('lenin1929', 'с. 599', 'S'), at('decrees1957', 'с. 336', 'S')),
      action: { verb: 'Перевернуть лист', done: 'Тезисы, 6 (19) января', states: 2 },
    },
  ],
  quest: {
    title: 'Последняя ночь собрания',
    steps: [
      { prompt: 'Что читает председатель? Раскройте закон о земле на его столе.', need: { item: 'zakon', state: 1 },
        reveal: yes('«Право собственности на землю… отныне и навсегда отменяется…» Тут матрос: «Все присутствующие покинули зал заседания, потому что караул устал».',
          at('us1930', 'с. 110')) },
      { prompt: 'Почему пусты левые скамьи? Раскройте Декларацию на пустом пюпитре.', need: { item: 'deklaratsiya', state: 1 },
        reveal: yes('Начать с Декларации ЦИК собрание отказалось — 146 против 237. Большевики ушли, левые эсеры — в 2½ часа ночи.',
          at('us1930', 'с. 64, 217')) },
      { prompt: 'Кто велел караулу закрыть заседание? Прочтите предписание на столе караула.', need: { item: 'predpisanie', state: 1 },
        reveal: yes('Приказ дал Дыбенко. Чернов ответил матросу: собрание «может разойтись лишь в том случае, если будет употреблена сила!»',
          at('us1930', 'с. 110, 217')) },
    ],
    finale: yes('Закон о земле, обращение о мире и республику приняли без прений. «Заседание закрыто в 4 ч. 40 м.» Следующее назначено на 5 часов вечера.',
      at('us1930', 'с. 110—111')),
  },
  eggs: [
    { id: 'chas', item: 'chasy', title: 'Который был час',
      reveal: once('Часы расходятся: «в 4 часа ночи» — у Центрархива, «four o’clock» — у Тырковой-Вильямс, «в 4 часа 20 минут утра» — у Амурского: «Караул устал и хочет спать».',
        'Три издания: примечание 1930 г. (с. 217), Тыркова-Вильямс (p. 360), Амурский (1939, с. 32, сверено по снимку листа 33). Стенограмма даёт только закрытие — 4 ч. 40 м. (с. 111).',
        at('us1930', 'с. 111, 217'), at('tyrkova1919', 'p. 360'), at('amursky1939', 'с. 32', 'S')) },
    { id: 'propusk', item: 'bilet', title: 'Пропуск, который не хотели брать',
      reveal: yes('28 ноября 1917 года депутаты заявили, что «пропусков за подписью Урицкого они ни в коем случае брать не намерены». 5 января пришлось взять.',
        at('us1930', 'с. 203'), at('sokolov1924', 'с. 65'), at('tyrkova1919', 'p. 349')) },
    { id: 'den', item: 'pravda', title: 'Потерянный день',
      reveal: yes('Ленин об этом дне: «Тяжелый, скучный и нудный день в изящных помещениях Таврического дворца». Рукопись не окончена; напечатана в 1926 году.',
        at('lenin1929', 'с. 183')) },
  ],
  horizon: {
    then: yes('Таврический заняли 2000 кронштадтских матросов с пулемётами; депутатов пускали только по пропускам Урицкого.',
      at('tyrkova1919', 'p. 349')),
    today: {
      ...ours('Сегодня школа изучает эти дни в рамке Историко-культурного стандарта — как часть Великой российской революции 1917—1922 годов.',
        'Заглавие статьи А. Богдановой называет Историко-культурный стандарт и Великую российскую революцию; что январь 1918 года входит в неё, — рамка проекта (data/research/v90/plan.md, глава 8).',
        at('bogdanova', 'заглавие', 'S')),
      asof: '2017',
    },
    vector: {
      forecast: yes('Закрывая заседание, Чернов назначил следующее «на сегодня» — на 5 часов вечера 6 (19) января.',
        at('us1930', 'с. 111')),
      outcome: yes('В 1 ч. 30 м. ночи на 7 (20) января ВЦИК распустил собрание. «Двери Таврического Дворца наглухо закрыты»; депутаты спорят, где собраться — в Финляндии, на Украине, в Сибири.',
        at('decrees1957', 'с. 336', 'S'), at('sokolov1924', 'с. 68')),
    },
  },
  sametime: [
    { id: 'liteyny', date: '1918-01-18', place: 'Петроград, Литейный проспект у Пантелеймоновской',
      line: yes('В 4 часа дня два депутата видели, как красногвардейцы стреляли в шествие, шедшее к Таврическому; раненых несли на носилках.',
        at('us1930', 'с. 68')) },
    { id: 'chislo', date: '1918-01-18', place: 'Петроград',
      line: once('Сколько погибло, пишут по-разному: Тыркова-Вильямс называет студентку Горбачевскую и депутата Логинова, Соколов — «несколько десятков раненых и убитых», издание 1930 г. — «не более 8 человек».',
        'Три издания, все пристрастные: Тыркова-Вильямс (p. 351, перевод редакции), Соколов (с. 67 — со слов о большевиках), примечание Центрархива (1930, с. 214). Независимого подсчёта мы не нашли.',
        at('tyrkova1919', 'p. 351'), at('sokolov1924', 'с. 67'), at('us1930', 'с. 214', 'S')) },
    { id: 'frakciya', date: '1918-01-18', place: 'Петроград, Таврический дворец',
      line: yes('Около 11 вечера, в перерыв, фракция большевиков совещалась во дворце: в зал не возвращаться; декларацию огласит Раскольников.',
        at('us1930', 'с. 216')) },
    { id: 'brest', date: '1918-01-18', place: 'Брест-Литовск',
      line: yes('В тот же день генерал Гофман положил на стол карту: синяя линия к северу от Бреста — земли, которые немцы не очистят до конца демобилизации русской армии.',
        at('brest1920', 'с. 126')) },
    { id: 'zinoviev', date: '1918-01-16', place: 'Петроград, Совет',
      line: yes('За два дня до открытия Зиновьев сказал в Совете: Советскую власть обвинят лишь в одном — что она слишком мягка к противникам (перевод редакции).',
        at('tyrkova1919', 'p. 350')) },
    { id: 'blok', date: '1918-01', place: 'Петроград',
      line: yes('Блок пишет «Двенадцать»: «От здания к зданию / Протянут канат. / На канате — плакат: / „Вся власть Учредительному Собранию!..“»',
        at('blok1920', 'гл. 1, л. 6 копии; дата — л. 35')) },
  ],
  sound: [
    { id: 'crowd', space: 'zal', gain: 0.26, note: once('Шум зала: «Довольно, довольно!», «Долой Чернова!», «Нам не нужно караула».', 'Ремарки стенограммы (с. 110): «Страшный шум». Звук синтезирован.', at('us1930', 'с. 110')) },
    { id: 'crowd', space: 'hory', gain: 0.14, note: once('Сонное ворчание на хорах: «Скоро ли, пора кончать».', 'Соколов (с. 68): гости спят или дремлют, кто-то, зевая, ворчит. Звук синтезирован.', at('sokolov1924', 'с. 68')) },
    { id: 'steps', space: 'ekat', gain: 0.2, note: ours('Шаги по паркету Екатерининского зала.', 'Кулуары с красногвардейцами и матросами (Соколов, с. 66); звук синтезирован.', at('sokolov1924', 'с. 66')) },
    { id: 'wind', space: 'dvor', gain: 0.2, note: ours('Ночной январский ветер во дворе.', 'Погоды этой ночи мы не нашли; звук синтезирован.') },
  ],
  people: [
    /* the chairman's tribune */
    { id: 'chernov', space: 'zal', dress: 'suit-1917', pose: 'read', at: [-0.2, -8.3], turn: 180, depth: -T, palette: [0x24262a, 0x2e2e32, 0xe8e4da], height: 1.74,
      note: yes('В. М. Чернов на председательском месте читает закон о земле. ' + NAMED,
        at('us1930', 'с. 110'), at('sokolov1924', 'с. 67')) },
    { id: 'zheleznyakov', space: 'zal', dress: 'sailor-1917', pose: 'talk', at: [1.3, -8.0], turn: facing([1.3, -8.0], [-0.2, -8.3]), depth: -T, palette: [0x1b1e26, 0x1b1e26, 0xe8e6df], height: 1.8,
      note: once('Начальник охраны дворца матрос Анатолий Железняков: «Я получил инструкцию… потому что караул устал». ' + NAMED + SAILOR,
        'Стенограмма зовёт его «гражданин матрос» и «начальник охраны» (с. 110); имя — Соколов («Матрос Железняк», с. 68), примечание 1930 г. («Виктору Железнякову», с. 217) и Амурский («Анатолий Железняков», 1939, с. 32). Отчества в прочитанных изданиях нет.',
        at('us1930', 'с. 110, 217'), at('sokolov1924', 'с. 68'), at('amursky1939', 'с. 31—32', 'S')) },
    { id: 'sekretar', space: 'zal', dress: 'suit-1917', pose: 'write', at: [-0.9, -4.55], turn: 0, palette: [0x2a2a30, 0x34343a, 0xe0dcd0], height: 1.72,
      note: once('Секретарь за столом торопится огласить и записать постановления.', 'Тыркова-Вильямс: секретарь едва успел прочесть декларации (p. 360). Кто он, не сказано; лицо не изображено.', at('tyrkova1919', 'p. 360')) },
    { id: 'sailor-front-a', space: 'zal', dress: 'sailor-1917', pose: 'stand', at: [3.29, -4.5], turn: facing([3.29, -4.5], [-0.2, -8.3]), palette: [0x1c1f26, 0x1c1f26, 0xe8e4da], height: 1.82,
      note: yes('Матрос у первых рядов: солдаты и матросы теснятся у депутатских скамей. ' + SAILOR, at('tyrkova1919', 'p. 360'), at('sokolov1924', 'с. 68')) },
    { id: 'sailor-front-b', space: 'zal', dress: 'sailor-1917', pose: 'talk', at: [3.8, -5.16], turn: facing([3.8, -5.16], [3.29, -4.5]), palette: [0x1d2029, 0x1d2029, 0xe4e2da], height: 1.76,
      note: once('Матросы громко переговариваются.', 'Соколов: «Громко между собою переговариваются, шутят» (с. 67). Разговор и место наши. ' + SAILOR, at('sokolov1924', 'с. 67')) },
    { id: 'soldier-aisle', space: 'zal', dress: 'greatcoat-1917', pose: 'stand', at: aisle(-42, 6.4), turn: facing(aisle(-42, 6.4), [-0.2, -8.3]), palette: [0x66645a, 0x4c4a40, 0x33291f], height: 1.74,
      note: once('Солдат в шинели в проходе.', 'Зал «наполняется матросами и солдатами» (Соколов, с. 68). Место наше; лицо не изображено.', at('sokolov1924', 'с. 68')) },
    { id: 'redguard-aisle', space: 'zal', dress: 'worker-1917', pose: 'stand', at: aisle(0, 5.4), turn: facing(aisle(0, 5.4), [-0.2, -8.3]) + 20, palette: [0x2a2622, 0x3a3530, 0xa82a22], height: 1.7,
      note: once('Красногвардеец с повязкой стоит в среднем проходе.', 'Красногвардейцы — в зале и в кулуарах (Соколов, с. 66); повязка — облик фигуры. Место наше.', at('sokolov1924', 'с. 66')) },
    { id: 'sailor-sit-a', space: 'zal', dress: 'sailor-1917', pose: 'sit', at: SAILOR_A, turn: facing(SAILOR_A, C) - 30, palette: [0x1b1e26, 0x1b1e26, 0xe8e6df], height: 1.78,
      note: yes('Матрос сел в депутатское кресло на левой стороне и курит. ' + SAILOR, at('sokolov1924', 'с. 67')) },
    { id: 'sailor-sit-b', space: 'zal', dress: 'sailor-1917', pose: 'talk', at: SAILOR_B, turn: facing(SAILOR_B, SAILOR_A), palette: [0x20232c, 0x20232c, 0xe4e2da], height: 1.8,
      note: once('Матрос переговаривается с соседом через ряд.', 'Соколов, с. 67; место наше. ' + SAILOR, at('sokolov1924', 'с. 67')) },
    { id: 'sailor-sit-c', space: 'zal', dress: 'sailor-1917', pose: 'sit', at: SAILOR_C, turn: facing(SAILOR_C, C), palette: [0x1a1d24, 0x1a1d24, 0xe8e4da], height: 1.75,
      note: once('Ещё один матрос в кресле ушедшего депутата.', 'Соколов, с. 67; место наше. ' + SAILOR, at('sokolov1924', 'с. 67')) },
    { id: 'soldier-sit', space: 'zal', dress: 'greatcoat-1917', pose: 'sit', at: SOLDIER_S, turn: facing(SOLDIER_S, C) + 20, palette: [0x5f5e52, 0x4a4638, 0x30291f], height: 1.72,
      note: once('Солдат дремлет в кресле.', 'Гости «большей частью матросы» спустились вниз и заняли депутатские места (Соколов, с. 67); солдат среди них — наше. Лицо не изображено.', at('sokolov1924', 'с. 67')) },
    { id: 'deputy-peasant', space: 'zal', dress: 'peasant-19c', pose: 'sit', at: PEASANT, turn: facing(PEASANT, C), palette: [0x6a5e4a, 0x4e463c, 0x6a5e4a], height: 1.72,
      note: once('Депутат-крестьянин слушает закон о земле.', 'Депутат Сорокин обращался с трибуны к «товарищам крестьянам» (стенограмма, с. 63—64). ' + DEP, at('us1930', 'с. 63—64')) },
    { id: 'deputy-writer', space: 'zal', dress: 'suit-1917', pose: 'write', at: WRITER, turn: facing(WRITER, C), palette: [0x34302a, 0x26241f, 0xdcd8cc], height: 1.72,
      note: once('Депутат записывает постановления.', 'Голосуют «молча. Без возражений» (Соколов, с. 67). ' + DEP, at('sokolov1924', 'с. 67')) },
    { id: 'deputy-reader', space: 'zal', dress: 'frockcoat-19c', pose: 'read', at: READER, turn: facing(READER, C), palette: [0x2a2a2e, 0x1e1e22, 0xe8e4da], height: 1.76,
      note: once('Депутат в сюртуке следит за текстом.', 'Чернов читает «быстро, спеша, неразборчиво» (Соколов, с. 67). ' + DEP, at('sokolov1924', 'с. 67')) },
    { id: 'deputy-elder', space: 'zal', dress: 'frockcoat-19c', pose: 'sit', at: ELDER, turn: facing(ELDER, C), palette: [0x3a3830, 0x2c2a26, 0xe4e0d4], height: 1.68,
      note: once('Пожилой депутат.', 'Заседание открывал старейший из депутатов — С. П. Швецов (стенограмма, вариант печатного текста, лист 36 копии). ' + DEP, at('us1930', 'л. 36 копии')) },
    { id: 'deputy-talker', space: 'zal', dress: 'suit-1917', pose: 'talk', at: TALKER, turn: facing(TALKER, ELDER), palette: [0x1e2a3a, 0x2a3442, 0xe4e0d4], height: 1.78,
      note: once('Депутат шёпотом передаёт соседу слух.', 'Соколов: «Ползут зловещие слухи, которые мы передаем друг другу шопотом» (с. 68). ' + DEP, at('sokolov1924', 'с. 68')) },
    /* the gallery */
    { id: 'guest-a', space: 'hory', dress: 'sailor-1917', pose: 'sit', at: [-4.4, GZ + 1.15], turn: 10, depth: -GF, palette: [0x1b1e26, 0x1b1e26, 0xe8e6df], height: 1.78,
      note: yes('Матрос спит на скамье хор, не выпуская винтовки. Винтовку фигура не передаёт. ' + SAILOR, at('sokolov1924', 'с. 68')) },
    { id: 'guest-b', space: 'hory', dress: 'greatcoat-1917', pose: 'sit', at: [2.6, GZ + 2.2], turn: -5, depth: -(GF + 0.3), palette: [0x6b6a5c, 0x4d4a3c, 0x3a3328], height: 1.74,
      note: once('Солдат дремлет на хорах.', 'Соколов: «Большинство гостей спит или дремлет» (с. 68). Место наше; лицо не изображено.', at('sokolov1924', 'с. 68')) },
    { id: 'guest-c', space: 'hory', dress: 'worker-1917', pose: 'sit', at: [7.8, GZ + 3.25], turn: 5, depth: -(GF + 0.6), palette: [0x3a3128, 0x5a5048, 0x8a2a22], height: 1.7,
      note: once('Рабочий-красногвардеец на верхней скамье.', 'Среди гостей — рабочие, кронштадтцы, солдаты, красногвардейцы (Соколов, с. 66). Место наше; лицо не изображено.', at('sokolov1924', 'с. 66')) },
    { id: 'kron-a', space: 'hory', dress: 'sailor-1917', pose: 'talk', at: [15.4, 13.4], turn: 220, depth: -(GF + 0.3), palette: [0x1d2029, 0x1d2029, 0xe4e2da], height: 1.8,
      note: once('Кронштадтцы в углу хор ворчат: «Скоро ли, пора кончать».', 'Соколов: «Кое-кто из них, зевая, ворчит» (с. 68). Место наше. ' + SAILOR, at('sokolov1924', 'с. 68')) },
    { id: 'kron-b', space: 'hory', dress: 'sailor-1917', pose: 'stand', at: [16.0, 14.6], turn: 260, depth: -(GF + 0.6), palette: [0x1b1e26, 0x1b1e26, 0xe8e6df], height: 1.76,
      note: once('Кронштадтец отвечает ворчащему: «Терпение, товарищи. Ждите распоряжений».', 'Ответ в разговоре на хорах (Соколов, с. 68); кто его сказал, не названо. ' + SAILOR, at('sokolov1924', 'с. 68')) },
    /* the Catherine hall */
    { id: 'door-a', space: 'ekat', dress: 'sailor-1917', pose: 'stand', at: [-7.4, -11.7], turn: 10, palette: [0x1c1f26, 0x1c1f26, 0xe8e4da], height: 1.8,
      note: yes('Вооружённый матрос у дверей зала заседаний. ' + SAILOR, at('sokolov1924', 'с. 66')) },
    { id: 'door-b', space: 'ekat', dress: 'sailor-1917', pose: 'stand', at: [-4.2, -11.7], turn: -10, palette: [0x1b1e26, 0x1b1e26, 0xe4e2da], height: 1.77,
      note: yes('Второй матрос у дверей: «у дверей Белого зала стоят вооруженные матросы». ' + SAILOR, at('sokolov1924', 'с. 66')) },
    { id: 'karaul', space: 'ekat', dress: 'sailor-1917', pose: 'read', at: [8.1, -12.5], turn: facing([8.1, -12.5], [6.2, -12.4]), palette: [0x20232c, 0x20232c, 0xe8e6df], height: 1.82,
      note: once('Матрос караула у стола с пропусками и предписаниями.', 'Вход — по пропускам Урицкого (Тыркова-Вильямс, p. 349); предписание караулу (стенограмма, примечания, с. 217). Стол и место — наши. ' + SAILOR,
        at('tyrkova1919', 'p. 349'), at('us1930', 'с. 217')) },
    { id: 'sofa', space: 'ekat', dress: 'sailor-1917', pose: 'sit', at: [9, -24.6], turn: 180, palette: [0x1a1d24, 0x1a1d24, 0xe8e4da], height: 1.78,
      note: once('Матрос спит на мягком диване.', 'Соколов о дне 5 января: «Растянувшись на мягких диванах, спят два матроса» (с. 67). Ночью и сидя — наше. ' + SAILOR, at('sokolov1924', 'с. 67')) },
    { id: 'korrespondent', space: 'ekat', dress: 'suit-1917', pose: 'walk', at: [-14, -18.2], path: [[-14, -18.2], [12, -18.4]], palette: [0x3a3630, 0x2a2622, 0xd8d0c0], height: 1.8,
      note: once('Иностранный корреспондент бродит по кулуарам.', 'Соколов: «Бродит несколько иностранных корреспондентов» (с. 66, днём). Фигура и путь наши; лицо не изображено.', at('sokolov1924', 'с. 66')) },
    /* the court */
    { id: 'gate-a', space: 'dvor', dress: 'worker-1917', pose: 'stand', at: [-2.8, -89.4], turn: 0, palette: [0x2a2622, 0x3a3530, 0xa82a22], height: 1.74,
      note: once('Красногвардеец у ворот проверяет пропуска.', 'Соколов: у ворот отряд красногвардейцев «контролирует лиц, проходящих внутрь Дворца» (с. 65, днём). Место наше; лицо не изображено.', at('sokolov1924', 'с. 65')) },
    { id: 'gate-b', space: 'dvor', dress: 'worker-1917', pose: 'talk', at: [3.0, -89.6], turn: facing([3.0, -89.6], [-2.8, -89.4]), palette: [0x3a3330, 0x4a443c, 0xa82a22], height: 1.7,
      note: once('Второй красногвардеец у ворот.', 'Соколов, с. 65. Место наше; лицо не изображено.', at('sokolov1924', 'с. 65')) },
    { id: 'chasovoy', space: 'dvor', dress: 'greatcoat-1917', pose: 'stand', at: [34.6, -88.4], turn: 90, palette: [0x2a2a26, 0x1e1e1c, 0x2a2a26], height: 1.78,
      note: ours('Часовой у будки в углу двора.', 'Будка — по описанию 1906 года (Проппер, с. 16, в сцене tauride-duma-1906); часовой в 1918 году — наше допущение. Лицо не изображено.') },
    { id: 'patrol', space: 'dvor', dress: 'sailor-1917', pose: 'walk', at: [-14, -50], path: [[-14, -50], [-14, -84]], palette: [0x1b1e26, 0x1b1e26, 0xe8e6df], height: 1.79,
      note: once('Матрос обходит двор.', 'Дворец «guarded by inimical sailors» (Тыркова-Вильямс, p. 351). Обход и путь наши. ' + SAILOR, at('tyrkova1919', 'p. 351')) },
  ],
  view: 'garden',
  roads: [
    { line: [[-130, (SZ0 + SZ1) / 2], [130, (SZ0 + SZ1) / 2]], width: 14, surface: 'cobble', kerbs: true, ruts: true,
      note: ours('Шпалерная улица перед дворцом, под снегом.', 'Мостовая и ширина улицы — допущение сцены 1906 года; снег — наш.') },
    { line: [[0, SZ1], [0, CZ1 - 1]], width: 7, surface: 'paved',
      note: ours('Подъезд от ворот к портику.', 'Допущение: плана двора мы не читали.') },
  ],
  clutter,
  sources: [
    { id: 'mstislavsky1922', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'С. Д. Мстиславский',
      title: 'Пять дней: Февральский переворот. 3-е марта. Арест Николая II. 25-е октября. День Учредительного собрания. М.: Изд. З. И. Гржебина, 1922', year: 1922,
      url: 'https://archive.org/details/mstislavskijsdpjatdnejfevralskijper16',
      note: 'Очевидец, левый эсер, сидел в ложе верхнего яруса. Страницы — по колонтитулу: с. 81—82 сверены по снимкам листов 86—87 (24.12.2026); с. 90—91 — по распознанному тексту листов 95—96, номера страниц на листах читаются.' },
    { id: 'sukhanov1919', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. Суханов',
      title: 'Записки о революции. Кн. 1: Мартовский переворот. Пб.: Изд. З. И. Гржебина, 1919', year: 1919,
      url: 'https://archive.org/details/zapiskiorevoljutsiikn1martovskijpere43',
      note: 'О том же зале в феврале 1917 г.: с. 116, 118—120 сверены по снимкам листов 121, 123—125 (24.12.2026).' },
    { id: 'us1930', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Центрархив; подгот. И. С. Малчевский, под ред. М. Н. Покровского и Я. А. Яковлева',
      title: 'Всероссийское Учредительное собрание. М.; Л.: Государственное издательство, 1930 (1917 год в документах и материалах)', year: 1930,
      url: 'https://archive.org/details/vserossijskoeuchreditelnoesobranie14',
      note: 'Стенограмма заседания 5—6 января 1918 г. по архивному отчёту с вариантами печатного («В печатном», «В архивном»), документы и примечания редакции. Страницы — по колонтитулу: с. 9, 64, 68, 110, 111, 113 сверены по снимкам листов 42, 97, 101, 143, 144, 146; примечания с. 216—217 — по снимкам листов 249—250; с. 112, 114, 203, 214 — по распознанному тексту. Лист 36 копии (начало стенограммы) без номера страницы. Примечания — советская оценка 1930 г.: берутся факты и документы, оценки — нет (флаг S там, где это утверждение редакции).' },
    { id: 'sokolov1924', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Б. Соколов',
      title: 'Защита Всероссийского Учредительного Собрания // Архив русской революции. Т. XIII. Берлин: Слово, 1924', year: 1924,
      url: 'https://archive.org/details/arkhivrusskoirev13gess',
      note: 'Член Учредительного собрания от эсеров, очевидец. Очерк начинается на листе 9 копии. С. 65—68 сверены по снимкам листов 68—71 (номера снимков на один меньше номеров распознанного текста). Пишет враждебно большевикам: берутся факты обстановки, без оценок.' },
    { id: 'tyrkova1919', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Ariadna Tyrkova-Williams',
      title: 'From Liberty to Brest-Litovsk: the First Year of the Russian Revolution. London: Macmillan, 1919', year: 1919,
      url: 'https://archive.org/details/tyrkova-williams-ariadna.-from-liberty-to-brest-litovsk-the-first-year-of-the-russian-revolution',
      note: 'Современница, член ЦК кадетов; своё присутствие в зале не оговаривает. P. 349—352 прочитаны по распознанному тексту; p. 360 — по записи исследовательской базы (E.json), сверенной по снимку листа 373. Пересказы — перевод редакции.' },
    { id: 'decrees1957', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Институт марксизма-ленинизма при ЦК КПСС; Институт истории АН СССР',
      title: 'Декреты Советской власти. Т. 1: 25 октября 1917 г. — 16 марта 1918 г. М.: Госполитиздат, 1957', year: 1957,
      url: 'https://archive.org/details/dekretysovetskojvlastit125oktjabrja1930',
      note: 'Поздний научный сборник документов (отметка S). С. 321 — Декларация прав трудящегося; с. 329 — источники декрета о роспуске («Правда» № 5, 7 января); с. 335—336 — текст декрета и время его принятия.' },
    { id: 'lenin1929', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'В. И. Ленин',
      title: 'Сочинения. Изд. 2-е, испр. и доп. Т. 22: 1917—1918. М.; Л.: Госиздат, 1929', year: 1929,
      url: 'https://archive.org/details/leninvisochinenijav30tomahizd2e48',
      note: '«Люди с того света», написано 18 (5) или 19 (6) января 1918 г., впервые напечатано 21 января 1926 г. в «Правде» № 17 (с. 182—183; с. 183 сверена по снимку листа 194). С. 598—599 — примечания редакции (S).' },
    { id: 'amursky1939', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'И. Амурский',
      title: 'Матрос Анатолий Железняков. М.; Л.: Военмориздат НКВМФ СССР, 1939 (Библиотека краснофлотца)', year: 1939,
      url: 'https://archive.org/details/matrosanatolijzheleznjakov46',
      note: 'Популярная советская биография со ссылкой на документы Центрального военно-морского архива (с. 31). С. 31—32 сверены по снимкам листов 32—33. Флаг S.' },
    { id: 'brest1920', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Народный комиссариат иностранных дел',
      title: 'Мирные переговоры в Брест-Литовске с 22/9 декабря 1917 г. по 3 марта (18 февраля) 1918 г. Т. 1: Пленарные заседания. Заседания политической комиссии. М.: НКИД, 1920', year: 1920,
      url: 'https://archive.org/details/mirnyeperegovoryvbrestlitovskes229dekab21',
      note: 'Протоколы. Заседание политической комиссии 18/5 января 1918 г. открыто в 10 ч. 45 м. утра (лист 162); с. 126 сверена по снимку листа 165.' },
    { id: 'blok1920', sourceType: 'literary_work', host: 'facsimile', authorOrInstitution: 'А. А. Блок',
      title: 'Двенадцать. Скифы. Париж: Мишень, 1920', year: 1920,
      url: 'https://archive.org/details/1920_20240504',
      note: 'По записи исследовательской базы (E.json, голос rev-voice-8-brest-1): лист 6 копии сверен по изображению; дата «Январь 1918 г.» — лист 35. Орфография осовременена.' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; заглавие и аннотация прочитаны (OpenAlex) 16.12.2026 для сцены «Смольный»; здесь — только заглавие.' },
  ],
  weather: { cover: 0.7, snow: true,
    note: ours('Январская ночь, улица под снегом — по дате и широте.', 'Погоды ночи на 19 января 1918 года в Петрограде прочитанные источники не записали.') },
  gaps: [
    'Пол Белого зала: Суханов пишет о «верхних ступенях зала, на уровне ложи» (1919, с. 119), то есть ряды амфитеатра поднимались ступенями; в сцене пол пока ровный, как в сцене 1906 г.',
    'Между Белым и Екатерининским залами Суханов называет «баллюстраду», на которую он «вышел из „белой залы“», — «против входа, высоко над толпой» (1919, с. 120, 250); в сцене оба пола на одном уровне, балюстрады нет.',
    'Час разговора с караулом: «в 4 часа ночи» (примечание 1930 г., с. 217), «four o’clock» (Тыркова-Вильямс, p. 360), «в 4 часа 20 минут утра» (Амурский, 1939, с. 32); закрытие — «4 ч. 40 м.» (стенограмма, с. 111). Показан миг около 4 ч. 40 м.',
    'Имя матроса: стенограмма — «гражданин матрос», «начальник охраны» (с. 110); Соколов — «Матрос Железняк» (с. 68); примечание 1930 г. — «Виктору Железнякову» (с. 217); Амурский — «Анатолий Железняков» (с. 32), у него же «Виктор Чернов» — так, видимо, имена в примечании 1930 г. перепутаны. Отчество в прочитанных изданиях не названо.',
    'Число убитых на Литейном 5 января: у Тырковой-Вильямс — названы Горбачевская и Логинов (p. 351), у Соколова — «несколько десятков раненых и убитых» (с. 67), в примечании 1930 г. — «не более 8 человек» по городу (с. 214). Независимого подсчёта мы не нашли; на экране стрельбы нет.',
    'Голоса за Чернова: на снимке листа 42 — 244 избирательных и 151 неизбирательный; распознанный текст даёт 154 — верно 151.',
    'Сколько депутатов досидело до утра, не сосчитано нигде из прочитанного; доля занятых мест в центре и справа — наша. Рассадка фракций 1918 года не найдена: левая сторона — по ремаркам «на крайней левой».',
    'Билета депутата в руки в изданиях нет: есть «билет, подписанный Урицким» (Соколов, с. 65) и «№ временной карточки» в деле о регистрации (с. 114). Вид билета — наш.',
    'Номер «Дела народа» за 5—6 января и само «Правды» № 5 мы не читали: о «Правде» — по указанию источника в «Декретах» (с. 329). Воспоминаний В. М. Чернова и М. В. Вишняка («Дань прошлому») на archive.org не нашлось.',
    'Лица В. М. Чернова, А. Железнякова и депутатов свои, ни с кого не списаны: их записей в полосе «Портреты» пока нет. Ленина в зале в этот час уже нет: Соколов видел его в ложе в начале заседания (с. 67).',
    'Винтовки, пулемёты и табачный дым в зале фигуры и сцена не передают: о них — в подписях (Тыркова-Вильямс, p. 349, 352; Соколов, с. 67—68). Стрельба на Литейном — только в «В это же время».',
  ],
};
