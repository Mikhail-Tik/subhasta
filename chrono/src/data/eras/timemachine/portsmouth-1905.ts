/* Портсмут (Нью-Гэмпшир, США), военная верфь, 23 августа (5 сентября) 1905 года, без тринадцати минут четыре пополудни:
   уполномоченные России — С. Ю. Витте и барон Р. Р. Розен — и Японии — барон Дз. Комура и К. Такахира — подписывают в зале
   конференции мирный договор, которым кончилась Русско-японская война. Второе пространство сцены — гостиница «Вентворт» в Нью-Касле,
   где жили обе делегации. Рамка — Историко-культурный стандарт (Русско-японская война 1904—1905 гг., Портсмутский мир); факты, без
   оценок; даты в двух стилях.

   Источники, прочитанные 23 декабря 2026 года по снимкам и распознанному тексту страниц archive.org и loc.gov (отметка V — слова
   прочитаны на странице): J. J. Korostovetz, «Pre-War Diplomacy. The Russo-Japanese Problem. Treaty signed at Portsmouth, U.S.A.
   1905. Diary» (London: British Periodicals, 1920) — дневник секретаря Витте: с. 42—46 (приезд, зал, гостиница), 109—113 (16 (29)
   августа), 121—128 (3—5 сентября, с. 125 сверена по снимку л. 140), 142, 157—160 (текст договора); страницы — по колонтитулу
   (номера page_numbers.json копии отстают на единицу); С. Ю. Витте, «Воспоминания», т. 1 (Пг., 1923), гл. 27 «Портсмутский мир»,
   с. 341—360 (с. 357 сверена по снимку л. 408), и с. 388 (сверена по снимку л. 439); R. R. Rosen, «Forty Years of Diplomacy», vol. 1
   (London, 1922), с. 266, 271—272, 274; газета The Sun (New York), 6 сентября 1905 г., с. 1, и 6 сентября 1906 г., с. 7 (Chronicling
   America, Библиотека Конгресса; нужные строки сверены по снимкам полос); открытка 1905 г. «Russia and Japanese peace envoys in session»
   (Библиотека Конгресса, LOT 2559, no. 26); «Дневник императора Николая II» (М., 1991), с. 209—238.

   Чего нет ни в одном прочитанном источнике — мер здания и зала, окон, рассадки сверх названной газетой, вида двора, гостиницы и
   кораблей, — то поставлено как реконструкция и так названо (fabric.reconstructed, gaps). Лиц названных людей сцена не рисует: их
   записей в полосе «Портреты» нет. */

import type { FabricPart, Figure, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the levels ————
   x east, z south, y up; −z is north (an assumption: how Building 86 stood to the compass no read source says). The conference hall
   is on the upper floor (The Sun: «the second floor»; Korostovetz, p. 43: «went up to the top»): its floor is the scene's zero.
   The ground of the yard lies one storey lower. */
const G = -4.6;                                    // the yard, the ground of the Navy Yard and of New Castle
const H = 4.4;                                     // the hall's ceiling
const WL = G - 1.1;                                // the harbour's water
const X0 = -12.5, X1 = 12.5, Z0 = -22.5, Z1 = 13.5; // Building 86's outer faces
const TW = 0.5;
const IX0 = -12, IX1 = 12, IZ0 = -22, IZ1 = 13;     // the upper floor's inner faces
const PZ = -4;                                     // the partition: hall | corridor and rooms
const CX = 2.2;                                    // the corridor: x from −2.2 to 2.2
const RZ = 4.6;                                    // the partition between the secretaries' room and the envoys' room
const SILL = 0.9, WTOP = 3.4, WW = 1.3;
const BRICK = 0x8e4a38, WHITE = 0xeeebe2, MAHOGANY = 0x5a2a1e, LEATHER = 0x3a2418;

type Op = { c: number; w: number; y0: number; y1: number };
const win = (c: number): Op => ({ c, w: WW, y0: SILL, y1: WTOP });
const door = (c: number, w = 1.2, y1 = 2.6): Op => ({ c, w, y0: 0, y1 });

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
/** a window's glass, its cross-bars and the sill within, in a wall along x (out: the side the street is on) */
const windowX = (c: number, zFace: number, out: 1 | -1): FabricPart[] => [
  box(c, SILL, zFace, WW, WTOP - SILL, 0.02, 'glass', undefined, 0.34),
  box(c, SILL, zFace - out * 0.02, 0.06, WTOP - SILL, 0.05, 'board', 0xf2efe6),
  box(c, SILL + (WTOP - SILL) * 0.55, zFace - out * 0.02, WW, 0.06, 0.05, 'board', 0xf2efe6),
  box(c, SILL - 0.06, zFace - out * 0.3, WW + 0.16, 0.06, 0.32, 'board', 0xe6e2d6),
  box(c, WTOP, zFace + out * 0.26, WW + 0.3, 0.18, 0.08, 'stone', 0xc9c2b2),
];
const windowZ = (c: number, xFace: number, out: 1 | -1): FabricPart[] => [
  box(xFace, SILL, c, 0.02, WTOP - SILL, WW, 'glass', undefined, 0.34),
  box(xFace - out * 0.02, SILL, c, 0.05, WTOP - SILL, 0.06, 'board', 0xf2efe6),
  box(xFace - out * 0.02, SILL + (WTOP - SILL) * 0.55, c, 0.05, 0.06, WW, 'board', 0xf2efe6),
  box(xFace - out * 0.3, SILL - 0.06, c, 0.32, 0.06, WW + 0.16, 'board', 0xe6e2d6),
  box(xFace + out * 0.26, WTOP, c, 0.08, 0.18, WW + 0.3, 'stone', 0xc9c2b2),
];

/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
const hash1 = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };

/** a leather-covered armchair on a swivel foot, as on the postcard of the sitting: a round seat, a high rounded back, arms, a column
 *  and a cross of four feet; its back away from where the sitter faces */
const armchair = (p: [number, number], turn: number): FabricPart[] => {
  const a = (turn * Math.PI) / 180, bx = Math.sin(a) * 0.27, bz = Math.cos(a) * 0.27, sx = Math.cos(a) * 0.3, sz = -Math.sin(a) * 0.3;
  return [
    box(p[0], 0, p[1], 0.5, 0.06, 0.08, 'iron', 0x2a2420, undefined, turn), box(p[0], 0, p[1], 0.08, 0.06, 0.5, 'iron', 0x2a2420, undefined, turn),
    cyl(p[0], 0.06, p[1], 0.09, 0.3, 'iron', 0x2a2420),
    box(p[0], 0.36, p[1], 0.6, 0.12, 0.58, 'cloth', LEATHER, undefined, turn),
    box(p[0] + bx, 0.48, p[1] + bz, 0.62, 0.62, 0.1, 'cloth', LEATHER, undefined, turn),
    box(p[0] + sx, 0.48, p[1] + sz, 0.08, 0.24, 0.5, 'cloth', LEATHER, undefined, turn),
    box(p[0] - sx, 0.48, p[1] - sz, 0.08, 0.24, 0.5, 'cloth', LEATHER, undefined, turn),
  ];
};
/** a plain chair */
const chair = (p: [number, number], turn: number, tint = 0x4a3020): FabricPart[] => {
  const a = (turn * Math.PI) / 180, bx = Math.sin(a) * 0.21, bz = Math.cos(a) * 0.21;
  return [
    box(p[0], 0, p[1], 0.44, 0.44, 0.44, 'oak', tint, undefined, turn),
    box(p[0] + bx, 0.44, p[1] + bz, 0.44, 0.5, 0.05, 'oak', tint, undefined, turn),
  ];
};
/** a table on four legs, its top at `h` */
const table = (x: number, z: number, w: number, d: number, h: number, tint = MAHOGANY): FabricPart[] => [
  box(x, h - 0.05, z, w, 0.05, d, 'oak', tint),
  ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => box(x + sx! * (w / 2 - 0.1), 0, z + sz! * (d / 2 - 0.1), 0.08, h - 0.05, 0.08, 'oak', tint)),
];

/* ———— the hall: the long table along z, the Russians along its west side, the Japanese along its east (so on the postcard of the
   sitting, taken from the table's north end: the Japanese on the left, the Russians on the right, the door at the far end) ———— */
const TX = 0, TZ = -12, TL = 7.6, TD = 1.7, TOP = 0.76;
const RUS = -(TD / 2 + 0.5), JAP = TD / 2 + 0.5;         // where the sitters sit
const WITTE: [number, number] = [RUS, -11.6];
const ROSEN: [number, number] = [RUS, -12.7];
const POKOT: [number, number] = [RUS, -10.5];
const KOMURA: [number, number] = [JAP, -11.6];
const DENISON: [number, number] = [JAP, -12.7];
const TAKAHIRA: [number, number] = [JAP, -13.8];
const YAMAZA: [number, number] = [JAP, -10.5];
const SEALS = { x: -7.4, z: -18.6 };                      // the side table where the secretaries seal the copies
const SEC = { x: 6.6, z: -1.2 };                          // the secretaries' desk in their room
const PHONE = { x: 10.9, z: -2.6 };                       // the telephone's small table

/* the hall's windows (ours): five on each long side, four to the north; the door with its transom in the partition */
const HALL_WE = [-19.4, -16.4, -13.4, -10.4, -7.4];
const HALL_N = [-8.4, -3.0, 3.0, 8.4];
/* the windows of the rooms south of the partition */
const ROOMS_WE = [-1.4, 2.4, 7.4, 10.8];

/* ———— the yard of the Navy Yard ———— */
const QUAY = -52;                                        // the quay's edge; the Piscataqua beyond it to the west (ours)
const CARS: [number, number, number][] = [[9.5, 19.5, 95], [16.5, 20.5, 80]];
const CARRIAGES: [number, number, number][] = [[-7.5, 41.5, 90], [6.0, 42.5, 95]];
const inShafts = ([x, z, t]: [number, number, number]): [number, number, number] =>
  [x - Math.sin((t * Math.PI) / 180) * 2.05, z - Math.cos((t * Math.PI) / 180) * 2.05, t];
const GUNS: [number, number, number][] = [[-35.0, 27.0, 250], [-37.5, 31.0, 250]];
/* R-16: the signalman holds the flag: its staff stands before him, 0.19 m out, where the hands of `hold` close (acts.ts) */
const SIGNAL: [number, number] = [-7.2, 18.0], SIGNAL_TURN = facing(SIGNAL, [GUNS[0]![0], GUNS[0]![1]]);
const BEARER = (p: [number, number], turn: number, y = 0): [number, number, number] =>
  [Math.round((p[0] - Math.sin((turn * Math.PI) / 180) * 0.19) * 1000) / 1000, y, Math.round((p[1] - Math.cos((turn * Math.PI) / 180) * 0.19) * 1000) / 1000];

/** a motor car of 1905 (the envoys came in automobiles: The Sun; Korostovetz, p. 124): its make and colour are ours */
const motorCar = ([x, z, t]: [number, number, number]): FabricPart[] => {
  const a = (t * Math.PI) / 180, ux = -Math.sin(a), uz = -Math.cos(a);   // the car's front: −z before the turn
  const p = (along: number, side: number): [number, number] => [x + ux * along - uz * side, z + uz * along + ux * side];
  const part = (along: number, side: number, y: number, w: number, h: number, d: number, m: FabricPart['material'], tint?: number, glow?: number): FabricPart => {
    const [px, pz] = p(along, side);
    return box(px, y, pz, w, h, d, m, tint, glow, t);
  };
  const BODY = 0x243a2c, BLACK = 0x161616;
  return [
    part(0, 0, G + 0.42, 1.2, 0.14, 3.4, 'iron', BLACK),                         // the frame
    part(1.25, 0, G + 0.56, 0.9, 0.42, 0.9, 'iron', BODY),                       // the bonnet over the engine
    part(1.75, 0, G + 0.56, 0.95, 0.5, 0.08, 'iron', 0x8a7a4a),                  // the radiator
    part(0.55, 0, G + 0.56, 1.3, 0.62, 0.12, 'iron', BLACK),                     // the dashboard
    part(0.0, 0, G + 0.56, 1.36, 0.36, 0.9, 'iron', BODY),                       // the front seat's box
    part(-0.45, 0, G + 0.92, 1.36, 0.55, 0.12, 'cloth', 0x2a1a14),               // its back
    part(-1.05, 0, G + 0.56, 1.42, 0.5, 1.0, 'iron', BODY),                      // the tonneau behind
    part(-1.55, 0, G + 1.06, 1.42, 0.42, 0.12, 'cloth', 0x2a1a14),
    part(0.75, 0.35, G + 1.0, 0.05, 0.36, 0.05, 'iron', BLACK),                  // the steering column
    ...([[-1.2, -0.7], [-1.2, 0.7], [1.25, -0.7], [1.25, 0.7]] as const).map(([al, sd]) => part(al, sd, G + 0.04, 0.08, 0.72, 0.72, 'iron', BLACK)),
    ...([-0.72, 0.72] as const).map((sd) => part(0, sd, G + 0.78, 0.22, 0.04, 3.1, 'iron', BLACK)),   // the running boards' guards
  ];
};

/** a steam vessel at anchor or alongside, from primitives: a hull, a deckhouse, funnels and masts; its lines are ours */
function steamer(x: number, z: number, len: number, beam: number, tint: number, funnels: number[], masts: number[], house: number): FabricPart[] {
  const out: FabricPart[] = [
    box(x, WL - 0.6, z, beam, 0.6 + len * 0.055, len, 'board', tint),
    box(x, WL - 0.6 + len * 0.055 + 0.6, z, beam - 0.2, 0.08, len - 0.4, 'board', 0xb8a888),
    box(x, WL + len * 0.055, z - len * 0.08, beam * 0.55, house, len * 0.34, 'board', 0xeeeadf),
  ];
  const deck = WL + len * 0.055;
  for (const f of funnels) out.push(cyl(x, deck + house, z + f, beam * 0.16, house * 1.6, 'iron', 0xc8a86a), cyl(x, deck + house + house * 1.6, z + f, beam * 0.17, 0.35, 'iron', 0x1e1e1e));
  for (const m of masts) out.push(cyl(x, deck, z + m, 0.22, len * 0.42, 'timber', 0x8a7a5e));
  return out;
}
/** a steam cutter of a battleship at the quay (Korostovetz, p. 123: cutters commanded by midshipmen); its form is ours */
const cutter = (x: number, z: number): FabricPart[] => [
  box(x, WL - 0.4, z, 2.4, 1.0, 9.5, 'board', 0x2a2e34),
  box(x, WL + 0.6, z, 2.2, 0.06, 9.1, 'board', 0xb89a6a),
  box(x, WL + 0.66, z + 1.4, 1.7, 1.1, 3.0, 'board', 0xe8e4d8),
  cyl(x, WL + 0.66, z - 1.0, 0.45, 2.3, 'iron', 0x2a2a2a),
  cyl(x, WL + 2.96, z - 1.0, 0.5, 0.15, 'copper'),
];

/* ———— the Wentworth at New Castle: in truth some kilometres from the Navy Yard by road (Korostovetz, p. 45: through Kittery and
   Portsmouth, over the bridges); here set across the harbour 300 m off, so that the two places of the day stand in one scene ———— */
const HZ = 286;                                          // the hotel's north (bay) front
const VF = G + 0.9;                                      // the verandah's floor
const HOTEL_TINT = 0xe9e5da;
const hotelBlock = (x0: number, x1: number, z0: number, z1: number, floors: number): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, G, (z0 + z1) / 2], size: [x1 - x0, floors * 3.2, z1 - z0], material: 'board', tint: HOTEL_TINT,
    dress: { style: 'plain', floors, bays: Math.round((x1 - x0) / 3.2), roof: 'gable', roofMaterial: 'shingle', plinth: 0.9 } });

const fabric: FabricPart[] = [
  /* the ground: the Navy Yard's island and New Castle beyond the harbour; under the water, the harbour's bed */
  box(-1 + (QUAY + 700) / 2, G - 0.06, -715, 752, 0.06, 1570, 'grass', 0x5f7048),
  box(-1100, G - 0.06, -622.5, 1200, 0.06, 1755, 'grass', 0x5a6a46),
  box(100, G - 0.06, 880, 2400, 0.06, 1250, 'grass', 0x5e6e48),
  box(-250, G - 6, 0, 2600, 0.2, 1500, 'earth', 0x2a2a24),
  /* the yard round Building 86: trodden ground, wet after the night's rain (Korostovetz, p. 123) */
  box(-8, G, 14, 64, 0.02, 90, 'gravel', 0x7e7a70),
  /* the quay: a stone edge along the river, a little lower than the yard */
  box(QUAY - 0.5, WL - 0.3, 6, 3.0, G - WL + 0.22, 140, 'stone', 0x6e6a62),

  /* Building 86: the ground storey a dressed mass of red brick (its six steps up to the south door: The Sun), the upper storey built
     wall by wall so that its rooms are open to the eye */
  { kind: 'box', at: [0, G, (Z0 + Z1) / 2], size: [X1 - X0, -G - 0.05, Z1 - Z0], material: 'brick', tint: BRICK,
    dress: { style: 'plain', floors: 1, bays: 8, roof: 'none', plinth: 0.5, porch: true } },
  ...wallX(Z0 + TW / 2, X0, X1, TW, HALL_N.map(win), 'brick', BRICK, -0.05, H + 0.35),
  ...wallX(Z1 - TW / 2, X0, X1, TW, [-6.5, 6.5].map(win), 'brick', BRICK, -0.05, H + 0.35),
  ...wallZ(X1 - TW / 2, Z0 + TW, Z1 - TW, TW, [...HALL_WE, ...ROOMS_WE].map(win), 'brick', BRICK, -0.05, H + 0.35),
  ...wallZ(X0 + TW / 2, Z0 + TW, Z1 - TW, TW, [...HALL_WE, ...ROOMS_WE].map(win), 'brick', BRICK, -0.05, H + 0.35),
  ...HALL_N.flatMap((c) => windowX(c, Z0 + TW / 2, -1)),
  ...[-6.5, 6.5].flatMap((c) => windowX(c, Z1 - TW / 2, 1)),
  ...[...HALL_WE, ...ROOMS_WE].flatMap((c) => windowZ(c, X1 - TW / 2, 1)),
  ...[...HALL_WE, ...ROOMS_WE].flatMap((c) => windowZ(c, X0 + TW / 2, -1)),
  box(0, H + 0.35, (Z0 + Z1) / 2, X1 - X0 + 0.5, 0.2, Z1 - Z0 + 0.5, 'stone', 0x8a8478),
  { kind: 'gable', at: [0, H + 0.55, (Z0 + Z1) / 2], size: [X1 - X0 + 0.6, 3.4, Z1 - Z0 + 0.6], material: 'iron', tint: 0x4e5052 },
  box(-6, H + 2.2, -9, 0.7, 2.2, 0.7, 'brick', 0x7a3e30), box(6, H + 2.2, 4, 0.7, 2.2, 0.7, 'brick', 0x7a3e30),

  /* the upper floor within: boards, whitewashed walls (Korostovetz, p. 44), a plain cornice */
  box(0, -0.04, (IZ0 + PZ) / 2, IX1 - IX0, 0.04, PZ - IZ0, 'board', 0x8a6a48),
  box(0, -0.04, (PZ + IZ1) / 2, IX1 - IX0, 0.04, IZ1 - PZ, 'board', 0x7e6044),
  box(0, H - 0.02, (IZ0 + IZ1) / 2, IX1 - IX0, 0.03, IZ1 - IZ0, 'plaster', 0xf2f0ea),
  ...wallX(IZ0 + 0.03, IX0, IX1, 0.04, HALL_N.map(win), 'plaster', WHITE, 0, H),
  ...wallX(IZ1 - 0.03, IX0, IX1, 0.04, [-6.5, 6.5].map(win), 'plaster', WHITE, 0, H),
  ...wallZ(IX1 - 0.03, IZ0, IZ1, 0.04, [...HALL_WE, ...ROOMS_WE].map(win), 'plaster', WHITE, 0, H),
  ...wallZ(IX0 + 0.03, IZ0, IZ1, 0.04, [...HALL_WE, ...ROOMS_WE].map(win), 'plaster', WHITE, 0, H),
  ...[-1, 1].map((s) => box(0, H - 0.2, s > 0 ? IZ1 - 0.06 : IZ0 + 0.06, IX1 - IX0, 0.18, 0.1, 'plaster', 0xe0dccf)),
  /* the partition: a wide double door with a glazed transom (as on the postcard, behind the table's far end) */
  ...wallX(PZ, IX0, IX1, 0.3, [{ c: 0, w: 1.8, y0: 0, y1: 3.6 }], 'plaster', WHITE, 0, H),
  box(-0.95, 0, PZ, 0.12, 3.0, 0.36, 'oak', 0x6a4a30), box(0.95, 0, PZ, 0.12, 3.0, 0.36, 'oak', 0x6a4a30), box(0, 2.9, PZ, 2.0, 0.12, 0.36, 'oak', 0x6a4a30),
  box(0, 3.02, PZ, 1.8, 0.56, 0.03, 'glass', undefined, 0.2),
  box(-1.25, 0, PZ - 0.32, 0.06, 2.9, 0.9, 'oak', 0x6a4a30, undefined, 20), box(1.25, 0, PZ - 0.32, 0.06, 2.9, 0.9, 'oak', 0x6a4a30, undefined, -20),
  /* the corridor's walls with the doors of the Russian rooms (east) and the Japanese (west) and the signs in black letters by them */
  ...wallZ(CX, PZ + 0.15, IZ1, 0.25, [door(0.8), door(8.6)], 'plaster', WHITE, 0, H),
  ...wallZ(-CX, PZ + 0.15, IZ1, 0.25, [door(0.8), door(8.6)], 'plaster', WHITE, 0, H),
  ...wallX(RZ, CX + 0.12, IX1, 0.2, [door(7.2, 1.0)], 'plaster', WHITE, 0, H),
  ...wallX(RZ, IX0, -CX - 0.12, 0.2, [], 'plaster', WHITE, 0, H),
  ...[[CX - 0.14, 0.8], [CX - 0.14, 8.6], [-CX + 0.14, 0.8], [-CX + 0.14, 8.6]].flatMap(([x, z]) => [
    box(x!, 1.55, z! - 1.25, 0.03, 0.42, 0.9, 'board', 0xf4f1e8), box(x! + (x! > 0 ? -0.02 : 0.02), 1.66, z! - 1.25, 0.01, 0.2, 0.72, 'iron', 0x1a1a1a)]),
  ...[[-0.6, 8.6], [0.6, 8.6]].map(([dx, z]) => box(dx! < 0 ? -CX + 0.14 : CX - 0.14, 0, z!, 0.05, 2.55, 1.15, 'oak', 0x5a3e28)),
  /* the corridor's south end: the stair-well's balustrade (the stair itself down to the south doorway is not drawn) */
  box(0, 0, 11.0, 4.0, 0.95, 0.08, 'oak', 0x5a3e28), box(0, 0.95, 11.0, 4.1, 0.06, 0.14, 'oak', 0x4a3220),
  box(0, -0.02, 12.1, 3.6, 0.01, 1.7, 'board', 0x2a2420),

  /* the hall: the long mahogany table (The Sun), a dark runner along its middle (as on the postcard), the leather armchairs round it */
  ...table(TX, TZ, TD, TL, TOP),
  box(TX, TOP, TZ, 0.36, 0.008, TL - 0.4, 'cloth', 0x2c3a2a),
  box(TX, 0.0, TZ, TD + 3.2, 0.006, TL + 3.0, 'cloth', 0x8a7a62),
  ...[WITTE, ROSEN, POKOT, [RUS, -13.8] as [number, number], [RUS, -9.4] as [number, number], [RUS, -14.9] as [number, number]].flatMap((p) => armchair(p, 90)),
  ...[KOMURA, DENISON, TAKAHIRA, YAMAZA, [JAP, -9.4] as [number, number], [JAP, -14.9] as [number, number]].flatMap((p) => armchair(p, -90)),
  ...armchair([TX, TZ - TL / 2 - 0.55], 180), ...armchair([TX, TZ + TL / 2 + 0.55], 0),
  /* the side table where the secretaries seal the copies; a second one by the east wall with glasses for the toast (ours) */
  ...table(SEALS.x, SEALS.z, 1.6, 0.8, TOP, 0x6a3a24),
  ...table(9.6, -17.6, 0.8, 2.2, TOP, 0x6a3a24),
  ...[-18.3, -17.9, -17.5, -17.1].map((z) => cyl(9.6, TOP, z, 0.07, 0.16, 'glass')),
  /* electric fans on brackets in the walls (Korostovetz, p. 44) */
  ...[[IX0 + 0.25, -17.9], [IX0 + 0.25, -8.9], [IX1 - 0.25, -17.9], [IX1 - 0.25, -8.9]].flatMap(([x, z]) => [
    box(x!, 2.9, z!, 0.5, 0.06, 0.08, 'iron', 0x2a2a2a), cyl(x! + (x! < 0 ? 0.22 : -0.22), 2.62, z!, 0.34, 0.34, 'copper')]),
  /* a hat-stand by the door, a waste-paper basket (ours) */
  cyl(-3.2, 0, -4.7, 0.06, 1.85, 'oak', 0x4a3220), cyl(-3.2, 1.85, -4.7, 0.42, 0.06, 'oak', 0x4a3220),

  /* the secretaries' room: a desk with its chairs, a cupboard of files, the telephone's small table (Korostovetz, p. 110: telephone at
     the Navy Yard; p. 44: separate telegraph stations on the upper floor) */
  ...table(SEC.x, SEC.z, 2.0, 1.0, TOP, 0x5a3a24),
  ...chair([SEC.x - 0.5, SEC.z + 0.75], 0), ...chair([SEC.x + 0.5, SEC.z + 0.75], 0), ...chair([SEC.x, SEC.z - 0.75], 180),
  ...table(PHONE.x, PHONE.z, 0.7, 0.6, TOP, 0x5a3a24),
  box(11.6, 0, 2.6, 0.7, 2.2, 1.8, 'oak', 0x4e3422),
  ...[[0.3, 2.0], [0.7, 2.6], [1.1, 3.2]].map(([dy, dz]) => box(11.2, dy!, dz!, 0.04, 0.32, 0.5, 'paper', 0xe8e0cc)),
  /* piles of letters and telegrams on the desk (Korostovetz, p. 46—47: requests for autographs, greetings, «a pile of telegrams»), a
     coat-stand with hats, a notice board between the windows (ours) */
  ...[[-0.6, -0.15], [0.55, -0.1], [0.1, 0.25]].map(([dx, dz], i) => box(SEC.x + dx!, TOP, SEC.z + dz!, 0.32, 0.05 + i * 0.03, 0.24, 'paper', 0xeae4d2)),
  cyl(3.0, 0, 3.9, 0.06, 1.85, 'oak', 0x4a3220), cyl(3.0, 1.85, 3.9, 0.4, 0.06, 'oak', 0x4a3220), cyl(3.0, 1.88, 3.9, 0.3, 0.12, 'cloth', 0x1e1e20),
  box(IX1 - 0.06, 1.2, 0.5, 0.04, 1.2, 1.6, 'board', 0x6a5a40), box(IX1 - 0.09, 1.3, 0.5, 0.02, 1.0, 1.4, 'paper', 0xeee8d6),
  box(3.4, 0, -3.4, 1.4, 1.2, 0.5, 'oak', 0x4e3422),

  /* the yard: the road the automobiles came by along the building's west side and round to the south doorway; the cars; a flagstaff */
  ...CARS.flatMap(motorCar),
  cyl(-14.5, G, 16.5, 0.18, 16, 'timber', 0xe8e4d8),
  /* the saluting battery's ground (ours): a gravel platform */
  box(-36, G + 0.02, 29, 8, 0.02, 9, 'gravel', 0x8a8478),

  /* the river: three cutters at the quay, the yacht Mayflower and the Dolphin at anchor in the stream (their places are ours) */
  ...cutter(QUAY - 2.6, -10), ...cutter(QUAY - 2.6, 4), ...cutter(QUAY - 2.6, 18),
  ...steamer(-210, -70, 82, 11, 0xeeeae0, [-6, 6], [-26, 24], 2.6),
  ...steamer(-280, 80, 72, 10, 0xe4e0d6, [0], [-22, 20], 2.4),

  /* the Wentworth (Korostovetz, p. 46): three large wooden barrack-like buildings joined by roofed-in passages, on a bay */
  hotelBlock(136, 170, HZ + 2, HZ + 18, 3),
  hotelBlock(176, 216, HZ, HZ + 24, 4),
  hotelBlock(222, 256, HZ + 2, HZ + 18, 3),
  ...[[170, 176], [216, 222]].flatMap(([a, b]) => [box((a! + b!) / 2, G, HZ + 8, b! - a!, 3.4, 4, 'board', HOTEL_TINT), box((a! + b!) / 2, G + 3.4, HZ + 8, b! - a! + 0.4, 0.3, 4.4, 'shingle', 0x5a5650)]),
  /* the verandah along the main building's bay front, its roof on posts, its rail */
  box(196, G, HZ - 3.5, 40, 0.9, 7, 'board', 0xd8d2c4),
  box(196, VF + 3.0, HZ - 3.5, 40.6, 0.16, 7.4, 'shingle', 0x5a5650),
  ...Array.from({ length: 14 }, (_, i) => cyl(176.6 + i * 3.0, VF, HZ - 6.7, 0.18, 3.0, 'board', HOTEL_TINT)),
  ...[-1, 1].map((s) => box(196 + s * 11, VF, HZ - 6.85, 17.6, 0.85, 0.08, 'board', HOTEL_TINT)),
  { kind: 'stair', at: [196, G, HZ - 7.6], size: [4.0, 0.9, 1.2], count: 4, material: 'board', tint: 0xd8d2c4, turn: 180 },
  /* Witte's study, «almost of glass», seen from the verandah and the road (Witte, p. 348—349): a glazed bay at the main building's
     north-east corner (its place is ours) */
  box(210.5, VF, HZ - 1.6, 4.6, 2.9, 3.2, 'glass', undefined, 0.5),
  box(210.5, VF + 2.9, HZ - 1.6, 4.9, 0.14, 3.5, 'board', HOTEL_TINT),
  /* the verandah's tables and wicker chairs (ours; wicker chairs: the photograph «Serge Witte at Portsmouth», LOT 2624) */
  ...[[194.6, 281.2], [199.6, 281.4], [184.6, 281.2], [205.6, 281.4]].flatMap(([x, z]) => [
    cyl(x!, VF, z!, 0.12, 0.72, 'iron', 0x2a2a2a), cyl(x!, VF + 0.72, z!, 0.9, 0.03, 'board', 0xe6e0d2)]),
  /* the lawn to the bay; a tennis court (Korostovetz, p. 46) */
  box(196, G, 262, 160, 0.02, 34, 'grass', 0x627452),
  box(250, G + 0.02, 270, 11, 0.01, 23.8, 'earth', 0xa06a4a),
  box(250, G, 270, 11.6, 1.0, 0.04, 'cloth', 0xeeeeee),
];

const CROWD_HEADS = ' Толпа одета так же, как ближайшие к ней живые фигуры сцены; головы непокрыты, потому что американских соломенных шляп и котелков в наборе нет.';
/* the people opposite the south doorway (The Sun): employees, sailors off duty, some women, the correspondents */
const SOUTH: [number, number, number, number][] = Array.from({ length: 34 }, (_, i): [number, number, number, number] => {
  const row = Math.floor(i / 12), k = i % 12;
  const x = -12.5 + k * 2.1 + (hash1(i * 1.7) - 0.5) * 0.9, z = 31.5 + row * 1.5 + (hash1(i * 2.3 + 1) - 0.5) * 0.7;
  return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(180 + (hash1(i + 0.4) - 0.5) * 50), G];
}).filter(([x, z]) => !(Math.abs(x + 3) < 1.2 && Math.abs(z - 30.5) < 1.2) && !(Math.abs(x - 9.0) < 1.2 && Math.abs(z - 30.0) < 1.5) && !(Math.abs(x - 11.2) < 1.2 && Math.abs(z - 31.0) < 1.5));
/* the hotel's guests on the lawn below the verandah and on the drive */
const LAWN: [number, number, number, number][] = Array.from({ length: 16 }, (_, i): [number, number, number, number] => {
  const x = 178 + i * 2.4 + (hash1(i * 3.1) - 0.5) * 1.6, z = HZ - 11.5 - hash1(i * 1.9) * 5;
  return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(180 + (hash1(i + 7) - 0.5) * 120), G];
});
const VERANDA_SIT: [number, number, number, number][] = [[193.6, 281.9, 30, VF], [195.7, 280.4, 200, VF], [185.4, 280.5, 160, VF], [183.7, 281.8, 60, VF], [204.6, 280.4, 170, VF], [206.6, 281.9, 290, VF], [178.6, 283.2, 180, VF], [213.8, 283.4, 150, VF]];

/* «The people crowded into the Conference hall» (Korostovetz, p. 124): the guests and the staffs standing round the table */
const HALL_CROWD: [number, number, number, number][] = [
  ...[-15.2, -13.6, -12.0, -10.4, -8.8].map((z, i): [number, number, number, number] => [-3.3 - hash1(i * 1.3) * 0.8, z + (hash1(i + 2) - 0.5) * 0.6, -90 + (hash1(i + 5) - 0.5) * 40, 0]),
  ...[-11.8, -7.6].map((z, i): [number, number, number, number] => [3.6 + hash1(i * 2.1) * 0.7, z, 90 + (hash1(i + 9) - 0.5) * 40, 0]),
  ...[-2.4, -0.8, 0.9, 2.6].map((x, i): [number, number, number, number] => [x, -6.2 - hash1(i + 4) * 0.6, 180 + (hash1(i + 1) - 0.5) * 30, 0]),
  ...[-9.6, -10.6].map((x, i): [number, number, number, number] => [x, -16.0 + i * 0.9, 120, 0]),
];

const clutter: Scatter[] = [
  { kind: 'stander', at: HALL_CROWD,
    note: once('Гости и свиты стоят вокруг стола: «люди толпились в зале конференции».',
      'Коростовец, с. 124—125: в зал допустили немногих официальных лиц, но «люди толпились», большинство свиты осталось на ногах; The Sun (с. 1): «избранная группа, казавшаяся меньше, чем была, в этом просторном помещении». Расстановка наша.' + CROWD_HEADS,
      at('korostovetz1920', 'с. 124—125'), at('sun1905', 'с. 1', 'S')) },
  { kind: 'sitter', at: [[SEC.x - 0.5, SEC.z + 0.75, 0, 0], [SEC.x, SEC.z - 0.75, 180, 0]],
    note: once('Секретари за перепиской.', 'Секретари обеих сторон «лихорадочно» дописывали экземпляры договора 3 сентября (Коростовец, с. 121); кто сидел в комнате 5 сентября, когда секретари были в зале, не сказано. Наше допущение.' + CROWD_HEADS,
      at('korostovetz1920', 'с. 121')) },
  { kind: 'stander', at: SOUTH,
    note: yes('Служащие верфи, матросы в белом, свободные от вахты, несколько женщин, корреспонденты — против южных дверей, через которые входят уполномоченные.' + CROWD_HEADS,
      at('sun1905', 'с. 1', 'S')) },
  { kind: 'stander', at: LAWN,
    note: once('Постояльцы «Вентворта» на лужайке: в гостинице, говорят, до пятисот человек; почти все вышли проводить делегатов.',
      'Коростовец, с. 46 («as many as five hundred staying here»), с. 124 («Almost all the inhabitants of the hotel had turned up to see the Delegates depart»); расстановка наша.' + CROWD_HEADS,
      at('korostovetz1920', 'с. 46, 124')) },
  { kind: 'sitter', at: VERANDA_SIT,
    note: once('На веранде ждут новостей с верфи.', 'Гости на веранде — Коростовец, с. 45 («all the guests on the verandah»), в день приезда; кто сидел на ней 5 сентября, не сказано. Плетёные кресла — по снимку «Serge Witte at Portsmouth» (Библиотека Конгресса, LOT 2624).' + CROWD_HEADS,
      at('korostovetz1920', 'с. 45')) },
  { kind: 'droshky', at: CARRIAGES,
    note: once('Экипажи с фотографами позади корреспондентов.', 'The Sun (6.09.1905, с. 1): «Two or three carriages with photographers mounted on them had places behind the correspondents». Форма — открытые дрожки из набора сцены: американского экипажа в наборе нет.',
      at('sun1905', 'с. 1', 'S')) },
  { kind: 'horse', at: CARRIAGES.map(inShafts),
    note: ours('Лошади в упряжке.', 'Масть и места — наши; экипажи — по The Sun (6.09.1905, с. 1).', at('sun1905', 'с. 1', 'S')) },
  { kind: 'cannon', at: GUNS.map(([x, z, t]): [number, number, number, number] => [x, z, t, G]),
    note: once('Салютная батарея в пятидесяти ярдах.', 'The Sun (6.09.1905, с. 1): «the saluting battery fifty yards away»; Розен (с. 271): посольские салюты в девятнадцать выстрелов. Число и вид орудий — наши: в наборе сцены пушка старого образца.',
      at('sun1905', 'с. 1', 'S'), at('rosen1922', 'с. 271')) },
  { kind: 'bollard', at: [-48, -36, -24, -12, 0, 12, 24, 36, 48].map((z): [number, number, number, number] => [QUAY + 2.4, z, 0, G]),
    note: ours('Причальные тумбы.', 'Причал верфи («a beflagged quay») — Коростовец, с. 43, в день приезда; его вид наш.', at('korostovetz1920', 'с. 43')) },
  { kind: 'anchor', at: [[QUAY + 5, -30, 20, G]],
    note: ours('Якорь на причале.', 'Мелочь военной верфи, наше допущение.') },
  { kind: 'boat', at: [[-80, -20, 30, WL], [-96, 40, 160, WL], [-120, -110, 80, WL], [60, 120, 10, WL], [140, 200, 250, WL], [-150, 150, 300, WL]],
    note: once('Лодки со зрителями на реке.', 'В день приезда вокруг яхты «появились лодки со зрителями» (Коростовец, с. 43); были ли они 5 сентября, не сказано: лодки и места наши.',
      at('korostovetz1920', 'с. 43')) },
  { kind: 'barrel', at: [[13.6, -14, 0, G], [14.4, -13.2, 0, G], [13.8, -12.2, 0, G]],
    note: ours('Бочки у склада.', 'Здание № 86 официально — «General Storage Warehouse» (The Sun, 6.09.1905, с. 1); бочки и ящики — наши.', at('sun1905', 'с. 1', 'S')) },
  { kind: 'crate', at: [[14.2, -6, 15, G], [14.6, -4.6, -10, G], [13.8, -5.2, 40, G]],
    note: ours('Ящики у склада.', 'Наше допущение, как и бочки.') },
  { kind: 'bench', at: [[160, 270, 0, G], [232, 270, 0, G], [176, 262, 180, G], [216, 262, 180, G]],
    note: ours('Скамейки на лужайке «Вентворта».', 'Лужайка, теннисные корты, гольф и пруд для купания при гостинице — Коростовец, с. 46; скамьи наши.', at('korostovetz1920', 'с. 46')) },
];

const SUIT = 'Тёмный сюртучный костюм упрощён до пиджака; лицо своё, ни с кого не списано (записи в полосе «Портреты» нет). ';
const FROCK = 'Сюртук; на подписание японцы приехали «в обычных сюртуках и цилиндрах» (The Sun); цилиндра фигура не держит. Лицо своё, ни с кого не списано (записи в полосе «Портреты» нет). ';
const MARINE = 'Морская пехота верфи: «прекрасный отряд молодых американцев в синей форме» (The Sun). Форма упрощена до куртки и фуражки, винтовки фигура не держит. ';

const people: Figure[] = [
  /* the Russian side of the table */
  { id: 'witte', space: 'hall', dress: 'suit-1917', pose: 'write', at: WITTE, turn: facing(WITTE, [0, WITTE[1]]), palette: [0x26252a, 0x1e1d22, 0xe8e4da], height: 1.85,
    note: yes(SUIT + 'С. Ю. Витте, председатель Комитета министров, первый уполномоченный России, подписывает первым. На верфь он приехал «мрачный и седой», в коротком пальто, и неловко приподнял цилиндр перед толпой.',
      at('korostovetz1920', 'с. 125'), at('sun1905', 'с. 1', 'S')) },
  { id: 'rosen', space: 'hall', dress: 'suit-1917', pose: 'sit', at: ROSEN, turn: facing(ROSEN, [0, ROSEN[1]]), palette: [0x3a3a3e, 0x2c2c30, 0xe0dcd0], height: 1.74,
    note: yes(SUIT + 'Барон Роман Розен, посол в Вашингтоне, второй уполномоченный; приехал в сером дождевике, «как всегда, непринуждённый». Сидит рядом с Витте и подписывает вторым.',
      at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 125')) },
  { id: 'pokotilov', space: 'hall', dress: 'suit-1917', pose: 'sit', at: POKOT, turn: facing(POKOT, [0, POKOT[1]]), palette: [0x2a2826, 0x22201e, 0xdcd8cc], height: 1.72,
    note: yes(SUIT + 'Покотилов, посланник в Пекине, «чернобородый», сидит по другую руку от Витте.', at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 46')) },
  { id: 'korostovetz', space: 'hall', dress: 'suit-1917', pose: 'stand', at: [RUS - 0.15, -15.6], turn: facing([RUS - 0.15, -15.6], WITTE), palette: [0x302e34, 0x262428, 0xe2ded2], height: 1.78,
    note: yes(SUIT + 'И. Я. Коростовец, секретарь Витте, — в конце русской стороны стола; ему доверили кожаный бювар для договора. Его дневник — главный источник сцены.',
      at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 124')) },
  { id: 'rusin', space: 'hall', dress: 'suit-1917', pose: 'stand', at: [RUS - 0.2, -8.6], turn: facing([RUS - 0.2, -8.6], WITTE), palette: [0x1c2232, 0x181c26, 0xd8d4c8], height: 1.76,
    note: yes(SUIT + 'Капитан 2-го ранга Русин, морской офицер делегации, — на другом конце русской стороны, «не в форме».', at('sun1905', 'с. 1', 'S')) },
  { id: 'plancon', space: 'hall', dress: 'suit-1917', pose: 'work', at: [RUS - 0.85, -11.0], turn: facing([RUS - 0.85, -11.0], [0, -11.6]), palette: [0x3c3a36, 0x302e2a, 0xe4e0d4], height: 1.7,
    note: yes(SUIT + 'Планзон, секретарь конференции: он подаёт Витте его печать, «внушительного вида».', at('sun1905', 'с. 1', 'S')) },
  { id: 'nabokov', space: 'hall', dress: 'suit-1917', pose: 'work', at: [SEALS.x + 0.2, SEALS.z + 0.85], turn: 0, palette: [0x2e2c2a, 0x24221f, 0xe0dcd0], height: 1.75,
    note: once(SUIT + 'Набоков, секретарь делегации, прикладывает печати к экземплярам.',
      'Набоков стоит в подписи открытки с заседанием (август 1905 г., Библиотека Конгресса, LOT 2559, no. 26); что печати прикладывали секретари — Коростовец, с. 126, и The Sun, с. 1; кто именно — не сказано.',
      at('locpostcard', 'LOT 2559, no. 26'), at('korostovetz1920', 'с. 126')) },
  /* the Japanese side */
  { id: 'komura', space: 'hall', dress: 'frockcoat-19c', pose: 'sit', at: KOMURA, turn: facing(KOMURA, [0, KOMURA[1]]), palette: [0x1e1e22, 0x2a2a2e, 0xe8e4da], height: 1.58,
    note: yes(FROCK + 'Барон Дзютаро Комура, министр иностранных дел Японии, первый уполномоченный, — напротив Витте; для каждой подписи берёт новое перо.',
      at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 125')) },
  { id: 'denison', space: 'hall', dress: 'suit-1917', pose: 'sit', at: DENISON, turn: facing(DENISON, [0, DENISON[1]]), palette: [0x34343a, 0x28282c, 0xe4e0d4], height: 1.76,
    note: yes(SUIT + 'Денисон, американец, советник японского министерства иностранных дел, сидит между японскими уполномоченными.',
      at('sun1905', 'с. 1', 'S'), at('witte1923', 'т. 1, с. 350')) },
  { id: 'takahira', space: 'hall', dress: 'frockcoat-19c', pose: 'sit', at: TAKAHIRA, turn: facing(TAKAHIRA, [0, TAKAHIRA[1]]), palette: [0x202024, 0x2c2c30, 0xe6e2d8], height: 1.64,
    note: yes(FROCK + 'Когоро Такахира, посланник в Вашингтоне, второй уполномоченный Японии; подписывает пером из собственного кармана.',
      at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 125')) },
  { id: 'yamaza', space: 'hall', dress: 'frockcoat-19c', pose: 'sit', at: YAMAZA, turn: facing(YAMAZA, [0, YAMAZA[1]]), palette: [0x24242a, 0x2e2e32, 0xe2ded4], height: 1.62,
    note: yes(FROCK + 'Ямадза, директор политического департамента японского министерства, сидит рядом с Комурой.', at('korostovetz1920', 'с. 125'), at('sun1905', 'с. 1', 'S')) },
  { id: 'sato', space: 'hall', dress: 'frockcoat-19c', pose: 'work', at: [JAP + 0.9, -12.1], turn: facing([JAP + 0.9, -12.1], [0, -12.1]), palette: [0x26262c, 0x303034, 0xe0dcd2], height: 1.66,
    note: yes(FROCK + 'Сато, секретарь, «официальные уста» японцев перед журналистами, подаёт японские экземпляры на подпись.',
      at('korostovetz1920', 'с. 125'), at('sun1905', 'с. 1', 'S')) },
  { id: 'takeshita', space: 'hall', dress: 'navy-officer-19c', pose: 'stand', at: [JAP + 1.5, -9.6], turn: facing([JAP + 1.5, -9.6], [0, -11.6]), palette: [0x1a1e2a, 0xe6e2d8, 0xc9a24a], height: 1.66,
    note: yes('Капитан 2-го ранга Такэсита, морской агент японской миссии в Вашингтоне, — в мундире и при оружии. Мундир упрощён по общему облику флотского офицера; лицо своё, ни с кого не списано (записи нет).',
      at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 125')) },
  /* the Americans standing about the room */
  { id: 'mclane', space: 'hall', dress: 'suit-1917', pose: 'stand', at: [2.2, -17.4], turn: facing([2.2, -17.4], [0, -12]), palette: [0x2c2c2e, 0x222224, 0xe8e4da], height: 1.8,
    note: yes(SUIT + 'Маклейн, губернатор Нью-Гэмпшира, — среди немногих допущенных в зал.', at('korostovetz1920', 'с. 124'), at('sun1905', 'с. 1', 'S')) },
  { id: 'mead', space: 'hall', dress: 'navy-officer-19c', pose: 'stand', at: [3.6, -8.2], turn: facing([3.6, -8.2], [0, -12]), palette: [0x161c2c, 0xe8e4da, 0xc9a24a], height: 1.78,
    note: yes('Контр-адмирал Мид, начальник верфи, «в особой парадной форме своего чина»; он встретил уполномоченных у дверей. Мундир упрощён; лицо своё, ни с кого не списано (записи нет).',
      at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 124')) },
  { id: 'peirce', space: 'hall', dress: 'suit-1917', pose: 'talk', at: [-4.4, -7.2], turn: facing([-4.4, -7.2], [0, -12]), palette: [0x24242a, 0x1c1c20, 0xeae6dc], height: 1.76,
    note: yes(SUIT + 'Герберт Пирс, третий помощник государственного секретаря, распорядитель церемоний от правительства США, — в сюртуке, приехал в цилиндре.', at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 124')) },
  /* the secretaries' room */
  { id: 'telegrafist', space: 'corridor', dress: 'suit-1917', pose: 'work', at: [SEC.x + 0.5, SEC.z + 0.75], turn: 0, palette: [0x3a3830, 0x2e2c26, 0xe4e0d4], height: 1.7,
    note: ours('Дежурный телеграфист.', 'На верхнем этаже здания были отдельные телеграфные станции, чтобы делегации слали депеши прямо отсюда (Коростовец, с. 44); кто у аппарата 5 сентября — не сказано. ' + SUIT,
      at('korostovetz1920', 'с. 44')) },
  /* the yard */
  { id: 'clerk', space: 'yard', dress: 'suit-1917', pose: 'walk', at: [0.6, 17.2], path: [[0.6, 17.2], [0.4, 27.6]], depth: -G, palette: [0x3a3a3c, 0x2e2e30, 0xe6e2d6], height: 1.72,
    note: yes('Служащий Государственного департамента выбегает из здания и объявляет новость ждущим корреспондентам. ' + SUIT, at('sun1905', 'с. 1', 'S')) },
  { id: 'signalman', space: 'yard', dress: 'sailor-1917', pose: 'stand', at: SIGNAL, turn: SIGNAL_TURN, depth: -G, palette: [0xe8e6de, 0xe2dfd4, 0x1c2a4a], height: 1.74,
    note: yes('Матрос американского флота с красным флагом: его взмах — знак батарее. Белая форма и бескозырка — общий облик матроса из набора; лицо своё.', at('sun1905', 'с. 1', 'S')) ,
    does: [{ act: 'hold', holds: 'banner', with: 'gunner', goal: 'Ждёт первых подписей, чтобы дать знак батарее.',
      note: yes('Держит красный флаг: при первых подписях он взмахнёт им батарее — грянет салют, загудят фабрики, зазвонят колокола.', at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 125')) }] },
  { id: 'moses', space: 'yard', dress: 'navy-officer-19c', pose: 'stand', at: [-22.6, 4.0], turn: facing([-22.6, 4.0], [-19, 4.0]), depth: -G, palette: [0x1a2238, 0xe6e2d8, 0xc9a24a], height: 1.8,
    note: yes('Майор Франклин Дж. Мозес, командир морской пехоты: «Present arms!» — «На караул!» Мундир упрощён; лицо своё, ни с кого не списано.', at('sun1905', 'с. 1', 'S')) },
  ...([[-24.4, -8.0, 1.78], [-24.6, -3.4, 1.74], [-24.3, 1.2, 1.82]] as const).map(([x, z, h], i): Figure => ({
    id: `marine-${i + 1}`, space: 'yard', dress: 'sailor-19c', pose: 'stand', at: [x, z], turn: facing([x, z], [-19, z]), depth: -G,
    palette: [[0x1e2a4a, 0x2a3450, 0xb89a4c], [0x202c4c, 0x2c3652, 0xb89a4c], [0x1c2846, 0x283250, 0xb89a4c]][i] as [number, number, number], height: h,
    note: yes(MARINE + 'Строй стоит у западной стороны «здания мира».', at('sun1905', 'с. 1', 'S')) })),
  { id: 'bandsman', space: 'yard', dress: 'sailor-19c', pose: 'work', at: [-25.4, 11.0], turn: facing([-25.4, 11.0], [-19, 14]), depth: -G,
    palette: [0x1e2a4a, 0x2a3450, 0xc9a24a], height: 1.7,
    note: yes('Музыкант оркестра морской пехоты: оркестр стоит справа от строя; при прибытии русских — «четыре туша и несколько тактов марша». Инструмента фигура не держит.', at('sun1905', 'с. 1', 'S')) },
  { id: 'gunner', space: 'yard', dress: 'sailor-1917', pose: 'work', at: [-33.4, 29.2], turn: facing([-33.4, 29.2], [-36, 29]), depth: -G, palette: [0x1c2232, 0x1c2232, 0xe8e4da], height: 1.76,
    note: ours('Комендор салютной батареи ждёт сигнала.', 'Батарея и сигнал — The Sun (6.09.1905, с. 1); комендор, его место и форма — наши.', at('sun1905', 'с. 1', 'S')) },
  { id: 'reporter', space: 'yard', dress: 'suit-1917', pose: 'read', at: [-3.0, 30.5], turn: 180, depth: -G, palette: [0x4a4438, 0x3a362e, 0xe0dccf], height: 1.73,
    note: once('Корреспондент с блокнотом против южных дверей.', 'Корреспонденты стояли против южных дверей (The Sun, с. 1); в «Вентворте» их было, по Розену, около ста двадцати (с. 266). Лицо своё.',
      at('sun1905', 'с. 1', 'S'), at('rosen1922', 'с. 266')) },
  { id: 'photographer', space: 'yard', dress: 'worker-1917', pose: 'work', at: [-5.0, 39.6], turn: 180, depth: -G, palette: [0x3a3632, 0x2e2a26, 0x3a3632], height: 1.7,
    note: once('Фотограф у экипажа.', 'Перед зданием собралась группа журналистов «со своими камерами» (Коростовец, с. 124); экипажи с фотографами — The Sun, с. 1. Камеры фигура не держит; лицо своё.',
      at('korostovetz1920', 'с. 124'), at('sun1905', 'с. 1', 'S')) },
  { id: 'sailor-white', space: 'yard', dress: 'sailor-1917', pose: 'talk', at: [9.0, 30.0], turn: 200, depth: -G, palette: [0xe6e4dc, 0xdedbd0, 0x1a2848], height: 1.72,
    note: yes('Матрос, свободный от вахты, «в белом», среди зрителей против дверей. Лицо своё.', at('sun1905', 'с. 1', 'S')) },
  { id: 'lady', space: 'yard', dress: 'gown-1820s', pose: 'stand', at: [11.2, 31.0], turn: 160, depth: -G, palette: [0x3a3a4a, 0xe8e2d4, 0x6a4a5a], height: 1.64,
    note: once('Женщина среди зрителей.', '«Some women» среди служащих и матросов (The Sun, с. 1). Платье — из набора сцены, наше упрощение моды 1905 года (тёмная юбка, светлая блузка); лицо своё.', at('sun1905', 'с. 1', 'S')) },
  /* the Wentworth */
  { id: 'waiter-student', space: 'veranda', dress: 'suit-1917', pose: 'carry', holds: 'jar', at: [189.0, 283.0], path: [[189.0, 283.0], [203.0, 283.2]], depth: -VF, palette: [0xeceae2, 0xe4e0d6, 0x1e1e22], height: 1.78,
    note: yes('Официант — студент: летом студенты служили в гостиницах «на всем готовом» за 100 долларов, «около 200 рублей в месяц», а после обеда переодевались и ухаживали за барышнями. Лицо своё.',
      at('witte1923', 'т. 1, с. 351')) },
  { id: 'guest-lady', space: 'veranda', dress: 'gown-1820s', pose: 'read', at: [197.4, 282.6], turn: 20, depth: -VF, palette: [0xe2dccf, 0xd4cab4, 0x4a5a7a], height: 1.66,
    note: once('Постоялица читает газету на веранде.', 'Барышни «весьма хороших семейств», жившие в гостинице, — Витте, т. 1, с. 352; фигура, платье (из набора) и место — наши; лицо своё.',
      at('witte1923', 'т. 1, с. 352')) },
  { id: 'bellboy', space: 'veranda', dress: 'worker-1917', pose: 'walk', at: [214.0, 283.6], path: [[214.0, 283.6], [208.6, 282.8]], depth: -VF, palette: [0x2a2a4a, 0x22223a, 0xb89a4c], height: 1.6,
    note: once('Мальчик-рассыльный гостиницы.', 'Прислуга «Вентворта» — горничные, мулаты и рассыльные (bell boys), «которые никогда не приходят, когда звонишь», — Коростовец, с. 46. Форма и лицо наши.',
      at('korostovetz1920', 'с. 46')) },
];

export const portsmouth1905: RoomScene = {
  schemaVersion: '2.18',
  id: 'portsmouth-1905',
  place: 'Портсмут',
  title: 'Портсмут: мир с Японией',
  year: 1905,
  date: '1905-09-05',
  hour: 15.78,
  lat: 43.0806,
  lng: -70.7441,
  north: 0,
  calendar: 'julian',
  dateLine: '23 августа (5 сентября) 1905 года, без тринадцати минут четыре',
  person: { name: 'С. Ю. Витте', life: 'председатель Комитета министров, первый уполномоченный России на мирной конференции в Портсмуте' },
  lede: yes('Военная верфь Портсмута, 23 августа (5 сентября) 1905 года, без тринадцати четыре. Витте подписывает мир с Японией. Во дворе пушки ждут знака красного флага.',
    at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 125')),
  spaces: [
    { id: 'hall', name: 'Зал конференции', kind: 'interior', bounds: [IX0 + 0.4, IX1 - 0.4, IZ0 + 0.4, PZ - 0.45], ceiling: H - 0.05,
      blocks: [[TX - TD / 2 - 0.15, TX + TD / 2 + 0.15, TZ - TL / 2 - 0.15, TZ + TL / 2 + 0.15], [SEALS.x - 0.9, SEALS.x + 0.9, SEALS.z - 0.5, SEALS.z + 0.5], [9.1, 10.1, -18.8, -16.4]],
      eye: [6.4, 1.7, -18.2], aim: [-0.8, 1.0, -11.0], fov: 58,
      doors: [{ to: 'corridor', at: [0, PZ - 0.9], label: 'В коридор, к секретарям' }] },
    { id: 'corridor', name: 'Коридор и комната секретарей', kind: 'interior', bounds: [-CX + 0.35, IX1 - 0.4, PZ + 0.45, 10.6], ceiling: H - 0.05,
      blocks: [[CX - 0.2, CX + 0.3, PZ, 0.15], [CX - 0.2, CX + 0.3, 1.45, IZ1], [CX - 0.2, IX1, RZ - 0.2, IZ1], [SEC.x - 1.1, SEC.x + 1.1, SEC.z - 0.6, SEC.z + 0.6], [PHONE.x - 0.4, PHONE.x + 0.4, PHONE.z - 0.35, PHONE.z + 0.35], [11.2, IX1, 1.6, 3.6]],
      eye: [3.3, 1.7, 3.7], aim: [10.6, 1.2, -1.8], fov: 60,
      doors: [{ to: 'hall', at: [0, PZ + 0.8], label: 'В зал конференции' }, { to: 'yard', at: [0, 10.2], label: 'Вниз, к южным дверям' }] },
    { id: 'yard', name: 'Двор верфи у «здания мира»', kind: 'yard', floor: G, bounds: [QUAY + 3, 36, -40, 52], ceiling: 60,
      blocks: [[X0 - 0.3, X1 + 0.3, Z0 - 0.3, Z1 + 0.3], [-2.6, 2.6, Z1, Z1 + 2.6], ...CARS.map(([x, z]): [number, number, number, number] => [x - 2.1, x + 2.1, z - 1.2, z + 1.2]),
        ...GUNS.map(([x, z]): [number, number, number, number] => [x - 1.4, x + 1.4, z - 1.4, z + 1.4]), ...CARRIAGES.map(([x, z]): [number, number, number, number] => [x - 3.4, x + 1.6, z - 1.0, z + 1.0])],
      eye: [20.0, G + 1.7, 39.0], aim: [-5.0, G + 3.0, 16.0], fov: 58,
      doors: [{ to: 'corridor', at: [0, Z1 + 3.2], label: 'Наверх, в зал конференции' }, { to: 'veranda', at: [QUAY + 4, 4], label: 'Катером — к гостинице «Вентворт»' }] },
    { id: 'veranda', name: 'Веранда гостиницы «Вентворт»', kind: 'yard', floor: VF, bounds: [176.6, 215.4, HZ - 6.4, HZ - 0.7], ceiling: 30,
      blocks: [[207.9, 213.1, HZ - 3.3, HZ], ...[[194.6, 281.2], [199.6, 281.4], [184.6, 281.2], [205.6, 281.4]].map(([x, z]): [number, number, number, number] => [x! - 0.55, x! + 0.55, z! - 0.55, z! + 0.55])],
      eye: [178.2, VF + 1.7, HZ - 5.4], aim: [204.0, VF + 1.3, HZ - 2.6], fov: 60,
      doors: [{ to: 'yard', at: [196, HZ - 6.0], label: 'Катером — назад, на верфь' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'piscataqua', proxy: 700, items: [
      { type: 'town', bearing: [215, 300], distance: [700, 1700], base: G, count: 34, seed: 1905, height: [6, 11] },
      { type: 'dome-church', bearing: 256, distance: 1150, base: G, dome: 6, width: 12 },
      { type: 'town', bearing: [20, 95], distance: [800, 1800], base: G, count: 22, seed: 905, height: [5, 9] },
      { type: 'hills', bearing: [0, 360], distance: 3200, base: G, height: [25, 60], seed: 47 },
      { type: 'ground', bearing: [0, 360], distance: [1600, 3200], base: G, tint: 0x56664a },
    ] }],
    measure: ours('Зал — наверху «прекрасного кирпичного здания» верфи: просторный, с белёными стенами, у широкого коридора; вокруг стола — кожаные кресла, на кронштейнах в стенах — электрические вентиляторы.',
      'Коростовец, с. 43—44 (сверено по снимкам); The Sun (6.09.1905, с. 1): «General Storage Warehouse», или «No. 86», «красное кирпичное здание», зал на втором этаже, «большой голый зал», «длинный стол красного дерева», полдюжины ступеней к двери; открытка 1905 г. (Библиотека Конгресса, LOT 2559, no. 26): кресла на винтовых ножках, дверь с фрамугой за дальним концом стола. Обмеров нет: размеры здания, зала, окон и комнат — наши.',
      at('korostovetz1920', 'с. 43—44'), at('sun1905', 'с. 1', 'S'), at('locpostcard', 'LOT 2559, no. 26')),
    reconstructed: [
      'Здание № 86 — 25 × 36 м, два этажа красного кирпича, двускатная крыша; зал 24 × 18 м с потолком 4,4 м, коридор 4,4 м шириной, комнаты делегаций по его сторонам — наше допущение: что зал наверху, что коридор с надписями чёрными буквами делил комнаты русских и японцев, а напротив был большой зал для чертежей кораблей, — Коростовец, с. 44; зала для чертежей сцена не показывает.',
      'Стол вдоль зала, русские — с запада, японцы — с востока, дверь с фрамугой за дальним концом — по открытке с заседанием (август 1905 г.); тёмная полоса посредине стола и светлый ковёр под ним — наше прочтение открытки.',
      'Рассадка за столом — по The Sun (6.09.1905, с. 1): Витте против Комуры, рядом с Витте — Розен, по другую руку — Покотилов, на концах русской стороны — Коростовец и Русин; Денисон между японскими уполномоченными. Расстояния между креслами наши.',
      'Окна зала, их число и рамы, стол для печатей, стол с бокалами, вешалка — наши. Холодный завтрак с шампанским после подписания подали, по Коростовцу (с. 126—127), в другом помещении.',
      'Комната секретарей с письменным столом, шкафом и телефоном — наша; что на верхнем этаже были телеграфные станции и что Коростовец телефонировал в гостиницу из Адмиралтейства, — Коростовец, с. 44, 110.',
      'Двор: строй морской пехоты у западной стороны, оркестр справа от него, батарея поодаль, зрители и корреспонденты против южных дверей, экипажи с фотографами позади — по The Sun (с. 1); их точные места, дорога вдоль здания, флагшток, бочки и ящики — наши.',
      'Автомобили — по The Sun и Коростовцу (с. 124): уполномоченные приехали в автомобилях; марка и цвет наши. Японцы, по The Sun, — в автомобиле, Сато — в двуконном экипаже.',
      'Причал, река к западу и югу, три катера у причала (Коростовец, с. 123: катера с броненосцев «Алабама», «Кентукки» и «Миссури»), яхта «Мэйфлауэр» и «Долфин» на якоре — их места и обводы наши: где стояли корабли 5 сентября, источники не говорят.',
      'Городок за рекой (Портсмут) и Киттери за верфью — силуэты по азимуту, их число и вид наши; колокольня в силуэте — знак колоколов Портсмута (The Sun), не определённая церковь.',
      'Гостиница «Вентворт» — по Коростовцу (с. 46): три больших деревянных корпуса, как бараки, соединённые крытыми переходами, на берегу бухты, лужайка, корты; веранда с гостями — с. 45. Этажность, окраска, длина корпусов, веранда главного корпуса и её убранство наши; плетёные кресла — по снимку «Serge Witte at Portsmouth» (Библиотека Конгресса, LOT 2624).',
      'Кабинет Витте «почти что стеклянный», видный с веранды и с дороги, — Витте, т. 1, с. 348—349; его место в углу главного корпуса наше.',
      'Расстояние: гостиница в Нью-Касле стоит в сцене за гаванью, в 300 м от верфи; на деле до неё несколько километров по дороге через Киттери и Портсмут и по мостам (Коростовец, с. 45). Сокращено, чтобы обе площадки дня были в одной сцене.',
      'Погода — по Коростовцу (с. 123—124, 127): всю ночь лил дождь, около двух часов перестал, к пяти «стало совсем хорошо»; The Sun — «день дождя и солнца». Мокрый двор и облака — по этим словам.',
      'Час: договор подписан в 3 ч 47 мин пополудни (The Sun; доска 1906 года); протокол последнего заседания, по газете, которую цитирует Розен (с. 272), записал 3 ч 50 мин. Сцена стоит около 15:47.',
    ],
  },
  items: [
    {
      id: 'dogovor', name: 'Договор в кожаном бюваре', shape: 'fili-journal', space: 'hall', at: [-0.42, TOP + 0.002, -11.6], turn: 90, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Четыре экземпляра, по-французски и по-английски. Сверку кончили, и без четверти четыре японцы вошли в зал.',
        at('korostovetz1920', 'с. 124—125 (с. 125 сверена по снимку л. 140)')),
      detail: yes('Россия уступает Японии аренду Порт-Артура и Дальнего, железную дорогу от Куанчэнцзы до Порт-Артура и «навечно и в полное владение» юг Сахалина до 50-й параллели. Контрибуции нет — Япония сняла это требование; Россия возмещает лишь разницу расходов на пленных. Бювар для договора дал Государственный департамент.',
        at('korostovetz1920', 'с. 110, 124, 157—159 (ст. V, VI, IX, XIII; перевод редакции)'), at('advocate1905', 'p. 208')),
      action: { verb: 'Раскрыть бювар', done: 'Договор мира и дружбы', states: 2 },
    },
    {
      id: 'pero', name: 'Чернильный прибор и перья', shape: 'inkwell', space: 'hall', at: [0.12, TOP, -12.3], turn: 80, feel: 'glass', lenses: ['history', 'art'],
      caption: yes('Витте подписывает первым, пером доктора Диллона. Комура для каждой подписи берёт со стола новое перо, Такахира — своё, из кармана.',
        at('korostovetz1920', 'с. 125')),
      detail: yes('Газета The Sun пишет иначе: Витте подписал золотым пером и потом подарил его Э. Диллону, корреспонденту лондонской Daily Telegraph, а у Комуры было стальное перо японской работы. Ручки, коробки перьев и сургуч на стол прислали фирмы — ради рекламы.',
        at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 124')),
      action: { verb: 'Обмакнуть перо', done: 'Первая подпись — Витте', states: 2 },
    },
    {
      id: 'pechat', name: 'Печати и сургуч', shape: 'pushkin-letter', space: 'hall', at: [SEALS.x - 0.2, TOP + 0.006, SEALS.z], turn: 10, feel: 'paper', lenses: ['history', 'art'],
      caption: yes('Каждый уполномоченный ставит свою печать. Внушительную печать Витте подаёт ему секретарь Планзон.',
        at('sun1905', 'с. 1', 'S')),
      detail: yes('Пока уполномоченные на десять минут ушли в соседнюю комнату, секретари прикладывали печати — по четыре на каждый из четырёх экземпляров, — а вокруг их стола толпилось большинство гостей.',
        at('rosen1922', 'с. 272 (по газете эпохи)'), at('korostovetz1920', 'с. 126')),
      action: { verb: 'Приложить печать', done: 'Сургуч застыл', states: 2 },
    },
    {
      id: 'karta', name: 'Карта Сахалина', shape: 'voyage-sea-chart', space: 'hall', at: [0.28, TOP + 0.008, -14.7], turn: -8, feel: 'paper', lenses: ['science', 'history'],
      caption: once('Граница — 50-й градус северной широты: юг острова отходит Японии. Крепостей на Сахалине не строить ни той, ни другой стороне.',
        'Статья IX договора (Коростовец, с. 158; The Advocate of Peace, 1905, p. 208). Самой карты на столе источники не называют: договор поручает начертить и подписать карты будущей комиссии по разграничению (дополнительная статья к ст. IX, с. 160). Лист на столе — наш.',
        at('korostovetz1920', 'с. 158, 160'), at('advocate1905', 'p. 208')),
      detail: yes('Утром граф Ламсдорф телеграфировал из Петербурга: жаль, что юг Сахалина уступают «à perpétuité et en pleine souveraineté» — это произведёт в России дурное впечатление. Витте ответил, что возражал, но японцы не уступили. Уступку южного Сахалина, пишет Витте, сделал сам государь.',
        at('korostovetz1920', 'с. 123'), at('witte1923', 'т. 1, с. 354')),
      action: { verb: 'Развернуть карту', done: '50° с. ш. — новая граница', states: 2 },
    },
    {
      id: 'telegramma', name: 'Телеграмма государю', shape: 'mal-note', space: 'corridor', at: [SEC.x - 0.4, TOP + 0.006, SEC.z], turn: 15, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('«Россия останется на Дальнем Востоке великой державой», — телеграфирует Витте царю 16 (29) августа: Япония приняла условия.',
        at('korostovetz1920', 'с. 109 (перевод редакции с английского)')),
      detail: yes('Концовку Витте подбирал вслух: «Придворный составил бы это лучше». Потом велел приписать после подписи: «Вашего Величества верноподданный». Царь записал 17 (30) августа: «Ночью пришла телеграмма от Витте… Весь день ходил, как в дурмане».',
        at('korostovetz1920', 'с. 109—110'), at('nicholas1991', 'с. 230')),
      action: { verb: 'Отправить депешу', done: 'Ушла в Петергоф', states: 2 },
    },
    {
      id: 'telefon', name: 'Телефон в Адмиралтействе', shape: 'telephone', space: 'corridor', at: [PHONE.x, TOP, PHONE.z], turn: -100, feel: 'metal', lenses: ['science', 'society'],
      caption: yes('16 (29) августа Коростовец кричит в трубку гостинице одно слово: «Peace!» — «Мир!» — и слышит в ответ смешанный гул голосов.',
        at('korostovetz1920', 'с. 110')),
      detail: yes('Нью-йоркская The Sun описала, как приняли весть в «Вентворте»: корреспонденты сгрудились у аппарата, человек у трубки повторил: «Конференция пришла к полному согласию…» — и уронил трубку. «Мир! Мир!» — и секунд десять никто не двигался. Перевод редакции.',
        at('korostovetz1920', 'с. 112—113 (по газете The Sun)')),
      action: { verb: 'Снять трубку', done: '«Peace!»', states: 2 },
    },
    {
      id: 'flag', name: 'Красный флаг сигнальщика', shape: 'banner', space: 'yard', at: BEARER(SIGNAL, SIGNAL_TURN, G), turn: Math.round(SIGNAL_TURN + 45), feel: 'cloth', lenses: ['history', 'society'],
      caption: yes('Матрос взмахнёт красным флагом батарее в пятидесяти ярдах — грянет пушка, и зазвонят колокола церквей Портсмута.',
        at('sun1905', 'с. 1 (сверено по снимку полосы)')),
      detail: yes('«При первых подписях загремели пушки. В то же время загудели фабричные гудки, и в Киттери зазвонили церковные колокола», — записал Коростовец. Витте коротко: «Мир состоялся, последовали пушечные выстрелы».',
        at('korostovetz1920', 'с. 125'), at('witte1923', 'т. 1, с. 357 (сверено по снимку л. 408)')),
      action: { verb: 'Взмахнуть флагом', done: 'Салют!', states: 2 },
    },
    {
      id: 'gazeta', name: 'Нью-йоркские газеты', shape: 'newspaper', space: 'veranda', at: [194.6, VF + 0.75, 281.2], turn: 25, feel: 'paper', lenses: ['art', 'society'],
      caption: once('Карикатура в «New York Times»: Рузвельт держит на ладонях обнявшихся царя и микадо; Линевич и Ойяма уходят, вложив сабли в ножны.',
        'Только у Коростовца (запись 20 августа (2 сентября), с. 121); самого номера газеты мы не читали: в собрании Chronicling America «New York Times» нет.',
        at('korostovetz1920', 'с. 121')),
      detail: yes('Назавтра шапка нью-йоркской The Sun: «NEW PEACE TIES BOUND BY ENVOYS» — «Посланники связали узы нового мира». «Без тринадцати минут четыре… дня дождя и солнца договор был официально заключён». Перевод редакции.',
        at('sun1905', 'с. 1 (сверено по снимку полосы)')),
      action: { verb: 'Развернуть газету', done: 'Рузвельт, царь и микадо', states: 2 },
    },
    {
      id: 'menu', name: 'Меню «Вентворта»', shape: 'smolny-ticket', space: 'veranda', at: [199.4, VF + 0.75, 281.2], turn: -15, feel: 'paper', lenses: ['society', 'art'],
      caption: yes('Делегации — гости правительства США. «Все было крайне обильно, но не свежо и не здорово», — Витте вскоре сел на диету.',
        at('witte1923', 'т. 1, с. 348')),
      detail: once('Через неделю, на обеде в честь Витте в нью-йоркском клубе «Лотос», на меню было: «The pen is mightier than the sword» — «Перо сильнее меча».',
        'Эпиграф меню — только у Коростовца (запись, датированная в издании «August 30 — September 11», с. 141—142). Что стояло в меню «Вентворта», источники не пишут: карточка на столе — наша.',
        at('korostovetz1920', 'с. 141—142')),
      action: { verb: 'Раскрыть меню', done: '«Перо сильнее меча»', states: 2 },
    },
    {
      id: 'otkrytka', name: 'Открытка с конференции', shape: 'smolny-card', space: 'veranda', at: [205.6, VF + 0.75, 281.4], turn: 40, feel: 'paper', lenses: ['art', 'history'],
      caption: yes('Открытка «Russia and Japanese peace envoys in session». Корреспондент пишет на ней домой: «Мой запас открыток кончается».',
        at('locpostcard', 'LOT 2559, no. 26 (надпись от 25 августа 1905 г., прочитана по снимку)')),
      detail: yes('После мира в коридорах гостиницы то и дело встречались дамы и господа с групповыми снимками конференции и вечными перьями: все просили подпись Витте — даже официанты и горничные.',
        at('korostovetz1920', 'с. 117')),
      action: { verb: 'Перевернуть открытку', done: '«Hotel, Portsmouth. Aug. 25, 1905»', states: 2 },
    },
  ],
  quest: {
    title: 'Как подписывали Портсмутский мир',
    steps: [
      { prompt: 'Тексты сверены? Раскройте бювар с договором у места Витте.', need: { item: 'dogovor', state: 1 },
        reveal: yes('Витте сел и пригласил своих сесть рядом; большинство осталось стоять. Сато подаёт на подпись японские экземпляры.', at('korostovetz1920', 'с. 125')) },
      { prompt: 'Возьмите перо из чернильного прибора посреди стола.', need: { item: 'pero', state: 1 },
        reveal: yes('Двенадцать подписей у каждого: четыре — на договоре, четыре — на дополнительных статьях, четыре — на последнем протоколе.', at('korostovetz1920', 'с. 125')) },
      { prompt: 'Спуститесь во двор и дайте знак батарее: красный флаг у южных дверей.', need: { item: 'flag', state: 1 },
        reveal: yes('Пушка, колокола Портсмута — и быстрее, чем об этом расскажешь, весть, что кровавая дальневосточная война окончена, разнеслась по всему цивилизованному миру. Перевод редакции.', at('sun1905', 'с. 1 (сверено по снимку полосы)')) },
    ],
    finale: yes('Барон Розен встаёт: «Мы только что подписали акт, который навсегда займёт место в летописях истории», — и протягивает через стол руку: «Пожимаю руку старому другу».',
      at('korostovetz1920', 'с. 125—126 (перевод редакции)'), at('sun1905', 'с. 1', 'S')),
  },
  eggs: [
    { id: 'kresla', item: 'dogovor', title: 'Кресла для президента',
      reveal: yes('Мебель и убранство зала, рассказал Пирс, уже распроданы по высокой цене частным собирателям. Кресла, в которых сидели Витте и Розен, купил президент.',
        at('korostovetz1920', 'с. 124')) },
    { id: 'chernilnitsa', item: 'pero', title: 'Большая чернильница',
      reveal: yes('После подписания русские и японцы разобрали на память все письменные принадлежности — ручки, сургуч, карандаши. Один японский атташе унёс большую чернильницу, и все расхохотались.',
        at('korostovetz1920', 'с. 126')) },
    { id: 'poceluy', item: 'gazeta', title: 'Поцелуй машиниста',
      reveal: once('В Бостоне, писали газеты, Витте пожал руки всей поездной прислуге и даже поцеловал машиниста. На деле — только пожал машинисту руку; но легенда о поцелуе сделала миссии больше, чем дипломатические любезности.',
        'Коростовец, с. 42, со слов Виленкина; что, выходя из поезда, он благодарил машиниста и подавал ему руку, пишет и сам Витте (т. 1, с. 342).',
        at('korostovetz1920', 'с. 42'), at('witte1923', 'т. 1, с. 342')) },
  ],
  horizon: {
    then: yes('Портсмутская верфь — не в Портсмуте и даже не в Нью-Гэмпшире, а на острове в черте городка Киттери, штат Мэн. Зал — в «Главном складе», здании № 86; в Портсмуте его уже зовут «зданием мира».',
      at('sun1905', 'с. 1 (сверено по снимку полосы)')),
    today: {
      ...yes('Через год на «здании мира» открыли бронзовую доску: здесь 5 сентября 1905 года в 3 часа 47 минут пополудни подписан Портсмутский договор, который кончил войну двух империй.',
        at('sun1906', 'с. 7 (сверено по снимку полосы)')),
      asof: '1906',
    },
    vector: {
      forecast: yes('«Меня многие в Японии будут бранить, но всем не угодишь; и у вас в России будет много недовольных», — говорит Комура Коростовцу за бокалом шампанского. Перевод редакции.',
        at('korostovetz1920', 'с. 127')),
      outcome: yes('В Токио вспыхнула смута, город объявили на военном положении; Комуре пришлось уйти с поста министра. Витте получил графский титул — а крайние правые прозвали его «графом Полу-Сахалинским».',
        at('witte1923', 'т. 1, с. 351, 388 (с. 388 сверена по снимку л. 439)')),
    },
  },
  sametime: [
    { id: 'krovavoe', date: '1905-01-22', place: 'Петербург',
      line: yes('9 (22) января царь записывает: «Тяжелый день!… Войска должны были стрелять в разных местах города».', at('nicholas1991', 'с. 209')) },
    { id: 'mukden', date: '1905-03-10', place: 'Мукден, Маньчжурия',
      line: yes('«Куропаткин дал себя обойти и уже под напором противника с трех сторон принужден отступить к Телину», — записывает царь.', at('nicholas1991', 'с. 215')) },
    { id: 'tsushima', date: '1905-05-27', place: 'Цусимский пролив',
      line: yes('В 13:49 «Суворов» дал первый выстрел. Через пять дней царь узнаёт о «гибели почти всей эскадры в двухдневном бою».', at('semenoff1912', 'p. 55'), at('nicholas1991', 'с. 216')) },
    { id: 'potemkin', date: '1905-06-28', place: 'Одесса',
      line: yes('15 (28) июня царь получает «ошеломляющее известие из Одессы»: туда пришёл восставший броненосец «Князь Потёмкин-Таврический».', at('nicholas1991', 'с. 219—220'), at('feldman1908', 'p. 44')) },
    { id: 'peking', date: '1905-08-30', place: 'Пекин',
      line: yes('Газеты сообщают: Китай посылает за границу миссию изучать государственное устройство других стран, чтобы через двенадцать лет, к 1917 году, ввести конституцию.', at('korostovetz1920', 'с. 113')) },
    { id: 'molebn', date: '1905-09-07', place: 'Петергоф',
      line: yes('Молебен по случаю мира. «Должен сознаться, что радостного настроения не чувствовалось», — записывает царь 25 августа (7 сентября).', at('nicholas1991', 'с. 231')) },
    { id: 'stachka', date: '1905-10-25', place: 'Петербург',
      line: yes('Через полтора месяца: «Забастовки на железных дорогах, начавшиеся вокруг Москвы, дошли до Петербурга и сегодня забастовала Балтийская».', at('nicholas1991', 'с. 238')) },
  ],
  sound: [
    { id: 'quill', space: 'hall', gain: 0.16, note: once('Скрип перьев.', 'The Sun (с. 1): все в зале вздохнули с облегчением, «когда был сделан последний росчерк пера»; звук синтезирован.', at('sun1905', 'с. 1', 'S')) },
    { id: 'bells', space: 'yard', gain: 0.3, note: yes('Колокола церквей Киттери и Портсмута.', at('korostovetz1920', 'с. 125'), at('sun1905', 'с. 1', 'S')) },
    { id: 'crowd', space: 'yard', gain: 0.18, note: ours('Гул толпы у южных дверей.', 'Толпа зрителей — The Sun (с. 1), которая пишет, что на поклон Розена она ответила молча; гул синтезирован.', at('sun1905', 'с. 1', 'S')) },
    { id: 'water', space: 'yard', gain: 0.16, note: once('Плеск реки у причала.', '«Быстрая Пискатакуа» — Коростовец, с. 42; звук синтезирован.', at('korostovetz1920', 'с. 42')) },
    { id: 'steps', space: 'corridor', gain: 0.14, note: once('Шаги в коридоре.', 'Витте «нервно ходил из зала в комнату секретарей и обратно», торопя сверку (Коростовец, с. 124); звук синтезирован.', at('korostovetz1920', 'с. 124')) },
    { id: 'wind', space: 'veranda', gain: 0.2, note: once('Ветер с бухты после дождя.', 'Дождь лил всю ночь и утро и около двух часов перестал (Коростовец, с. 123—124); звук синтезирован.', at('korostovetz1920', 'с. 123—124')) },
  ],
  people,
  view: 'river',
  clutter,
  water: [
    { id: 'piscataqua', kind: 'river', bounds: [-500, QUAY, -1500, 255], level: WL, flow: [170, 0.6], shores: ['e'], tint: 0x34443e,
      note: once('Река Пискатакуа у верфи.', 'Коростовец, с. 42: «быстрая Пискатакуа»; верфь — на противоположном от Нью-Касла берегу, берега низкие, скалистые и лесистые. Ширина реки и линия берегов — наши.', at('korostovetz1920', 'с. 42')) },
    { id: 'harbour', kind: 'sea', bounds: [QUAY, 900, 70, 255], level: WL, shores: ['n', 's'], tint: 0x3a4a46,
      note: once('Гавань между верфью и Нью-Каслом.', 'Гостиница стоит «на берегу бухты, которая в отлив обсыхает» (Коростовец, с. 46). Линия берегов и сокращённая ширина гавани — наши (см. fabric.reconstructed).', at('korostovetz1920', 'с. 46')) },
  ],
  groves: [
    { tree: 'oak', at: [[22, -30, 15], [26, -6, 14], [24, 20, 16], [-30, -30, 14], [30, 40, 15], [-18, 48, 13]], y: G,
      note: ours('Деревья у зданий верфи.', 'После завтрака Коростовец гулял «по верфи и окружающему парку» (с. 111); породы и места деревьев наши.', at('korostovetz1920', 'с. 111')) },
    { tree: 'pine', area: { bounds: [-1400, -560, -900, 200], count: 60, seed: 11 }, y: G,
      note: once('Лес на том берегу.', 'Берега «низкие, скалистые и лесистые», пейзаж напоминает финляндское побережье (Коростовец, с. 42); породы и густота наши.', at('korostovetz1920', 'с. 42')) },
    { tree: 'spruce', area: { bounds: [60, 640, -700, -80], count: 48, seed: 23 }, y: G,
      note: ours('Лес за верфью.', 'Как и на том берегу (Коростовец, с. 42); наше допущение.', at('korostovetz1920', 'с. 42')) },
    { tree: 'pine', at: [[140, 330, 18], [160, 334, 17], [230, 332, 19], [258, 326, 16], [120, 300, 15], [276, 300, 17], [196, 340, 18]], y: G,
      note: once('Сосны за гостиницей.', 'Местность у «Вентворта» «плоская и лесистая» (Коростовец, с. 46); породы и места деревьев наши.', at('korostovetz1920', 'с. 46')) },
  ],
  roads: [
    { line: [[-19.5, -60], [-19.5, 18.5], [-14, 21.5], [0, 22.0], [26, 22.0]], width: 6, surface: 'dirt', ruts: true, y: G,
      note: ours('Дорога вокруг «здания мира».', 'Автомобили пронеслись мимо строя морской пехоты и обогнули угол здания к южным дверям (The Sun, с. 1); линия и покрытие дороги наши, колеи — после ночного дождя (Коростовец, с. 123).', at('sun1905', 'с. 1', 'S'), at('korostovetz1920', 'с. 123')) },
    { line: [[196, 279], [196, 262], [200, 252]], width: 4, surface: 'dirt', y: G,
      note: ours('Дорожка от веранды к бухте.', 'Наше допущение.') },
  ],
  smoke: [[QUAY - 2.6, WL + 3.2, -11.0], [-210, WL + 82 * 0.055 + 2.6 + 4.6, -76], [-280, WL + 72 * 0.055 + 2.4 + 4.2, 80], [6, H + 4.4, 4]],
  sources: [
    { id: 'korostovetz1920', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'J. J. Korostovetz (И. Я. Коростовец)',
      title: 'Pre-War Diplomacy. The Russo-Japanese Problem. Treaty signed at Portsmouth, U.S.A., 1905. Diary of J. J. Korostovetz, secretary to Count Witte at the Peace Conference at Portsmouth. London: British Periodicals, 1920', year: 1920,
      url: 'https://archive.org/details/prewardiplomacyr00korouoft',
      note: 'Дневник секретаря Витте (по-русски — «Былое», 1918; переводчик в английском издании не назван; цитаты — перевод редакции). Даты записей двойные. Страницы — по колонтитулу печатного листа: номера page_numbers.json копии отстают на единицу. Прочитаны 23.12.2026 с. 42—46, 109—113, 117, 121—128, 142, 157—160; с. 125 сверена по снимку л. 140.' },
    { id: 'witte1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'С. Ю. Витте',
      title: 'Воспоминания. Т. 1. Царствование Николая II. Пг.: Гос. изд-во, 1923', year: 1923,
      url: 'https://archive.org/details/vospominanijat1tsarstvovanienikolajai96',
      note: 'Гл. 27 «Портсмутский мир», с. 341—360, и гл. 30, с. 388—389, прочитаны 23.12.2026 по распознанному тексту; с. 357 и 388 сверены по снимкам л. 408 и 439. Витте пишет по памяти, «то, что не могло составить предмет документов» (с. 341); где он хвалит себя, это его слова.' },
    { id: 'rosen1922', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Baron R. R. Rosen (барон Р. Р. Розен)',
      title: 'Forty Years of Diplomacy. Vol. 1. London: George Allen & Unwin; New York: A. A. Knopf, 1922', year: 1922,
      url: 'https://archive.org/details/fortyyearsofdipl01roseuoft',
      note: 'Мемуары второго уполномоченного. Страницы — по колонтитулу (с. 266, 271—272); речь Розена и описание подписания на с. 271—272 он приводит «по столбцам нью-йоркской газеты». Цитаты — перевод редакции.' },
    { id: 'sun1905', sourceType: 'archival_doc', host: 'library', authorOrInstitution: 'The Sun (New York)',
      title: 'New Peace Ties Bound by Envoys. Russians and Japanese Sign Treaty of Portsmouth at 3:47 P.M. // The Sun. New York, Wednesday, September 6, 1905. P. 1', year: 1905,
      url: 'https://www.loc.gov/resource/sn83030272/1905-09-06/ed-1/?sp=1',
      note: 'Газета эпохи, собрание Chronicling America Библиотеки Конгресса. Прочитано 23.12.2026 по распознанному тексту полосы; строки о «здании № 86», сигнале красным флагом, колоколах, перьях и печатях сверены по снимку полосы. Цитаты — перевод редакции. Вычитка C-30 24.12.2026 не смогла открыть страницу (сайт закрыт для нашей сети): дословность повторно не сверена: ссылки, не сверенные по снимку, понижены до S (U не проходит проверку выпуска) — сверить при доступе.' },
    { id: 'sun1906', sourceType: 'archival_doc', host: 'library', authorOrInstitution: 'The Sun (New York)',
      title: 'Portsmouth Peace Tablet. Unveiled on Anniversary of the Treaty Between Russia and Japan // The Sun. New York, September 6, 1906. P. 7', year: 1906,
      url: 'https://www.loc.gov/resource/sn83030272/1906-09-06/ed-1/?sp=7',
      note: 'Заметка о бронзовой доске на «здании мира» с её надписью; сверена по снимку полосы 23.12.2026. Перевод редакции.' },
    { id: 'locpostcard', sourceType: 'museum_catalog', host: 'library', authorOrInstitution: 'Library of Congress, Prints and Photographs Division',
      title: 'Russia and Japanese peace envoys in session. Portsmouth Navy Yard, 1905. Открытка National Press Association с письмом корреспондента от 25 августа 1905 г. LOT 2559, no. 26', year: 1905,
      url: 'https://www.loc.gov/item/2005680017/',
      note: '«No known restrictions on publication»; снимок — в исследовательской базе полосы R (data/research/v90/raw/pictures.json). Подпись открытки: «Sato, Takahira, Komura, Otchai, Adachi. Korostovetz, DeRosen, Witte, Navohoff, Plancon»; надпись на поле прочитана по снимку 23.12.2026.' },
    { id: 'advocate1905', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'The Advocate of Peace (American Peace Society)',
      title: 'Text of the Treaty of Portsmouth // The Advocate of Peace. Vol. 67. Boston, October 1905. P. 208—209', year: 1905,
      url: 'https://archive.org/details/jstor-25752586',
      note: 'Журнал эпохи, копия JSTOR Early Journal Content; текст договора «in substance». Статья IX (p. 208) — по записи исследовательской базы полосы R (data/research/v90/raw/G.json, голос rev-voice-g-11, сверено по снимку).' },
    { id: 'nicholas1991', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Николай II',
      title: 'Дневник императора Николая II. 1890—1906 гг. М.: Полистар, 1991', year: 1991,
      url: 'https://archive.org/details/B-001-052-663-ALL',
      note: 'Файл B-001-052-663-06-photo. Записи 17—18 августа (с. 230) и 25 августа 1905 г. (с. 231) прочитаны 23.12.2026 по распознанному тексту; с. 209, 215, 216, 219—220, 238 — по записям исследовательской базы (data/research/v90/raw/B.json), сверенным по снимкам. Даты записей — по старому стилю.' },
    { id: 'semenoff1912', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. И. Семёнов (V. Semenoff)',
      title: 'The Battle of Tsu-shima between the Japanese and Russian Fleets, fought on 27th May 1905. London: J. Murray, 1912', year: 1912,
      url: 'https://archive.org/details/battleoftsushima00semeuoft',
      note: 'Английский перевод очевидца с флагмана «Суворов»; p. 55 — по записи исследовательской базы (B.json), сверенной по снимку. Перевод редакции.' },
    { id: 'feldman1908', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'К. Фельдман',
      title: 'The Revolt of the «Potemkin». London: W. Heinemann, 1908', year: 1908,
      url: 'https://archive.org/details/revoltofpotemkin00feld',
      note: 'Перевод книги «Потемкинское восстание»; p. 44 (приход броненосца к Одессе) — по записи исследовательской базы (B.json).' },
  ],
  weather: { cover: 0.6, haze: 0.1, snow: false,
    note: once('Всю ночь лил дождь; около двух часов он перестал, а к пяти «стало совсем хорошо».', 'И. Я. Коростовец, с. 123—124, 127; The Sun — «день дождя и солнца». Тучи над мокрым двором в этот час — наше прочтение.', at('korostovetz1920', 'с. 123—124, 127')) },
  gaps: [
    'Лица Витте, Розена, Комуры, Такахиры, Покотилова, Коростовца, Русина, Планзона, Набокова, Денисона, Ямадзы, Сато, Такэситы, Маклейна, Мида, Пирса и Мозеса свои, ни с кого не списаны: их записей в полосе «Портреты» пока нет. Рост фигур — наш.',
    'Не показаны (предел — 32 фигуры): военный агент полковник Татибана, мэр Портсмута Марвин, коммандер Уинслоу с «Мэйфлауэра» и лейтенант-коммандер Гиббонс с «Долфина», генеральный консул Шлиппенбах, люди посольства — Гансен, Кудашев, Бутаков, Распопов, — капитан Боровский. Профессор Мартенс на подписание не поехал: по Коростовцу — обидевшись, по The Sun — по болезни.',
    'Расхождения источников. Время: 3 ч 47 мин (The Sun; доска 1906 г.) и 3 ч 50 мин (протокол — по газете у Розена, с. 272). Перо Витте: у Коростовца — перо Диллона, у The Sun — собственное золотое, подаренное потом Диллону. Бювар с договором вёз, по Коростовцу, он сам, по The Sun — Планзон. Подписей: у Коростовца по двенадцать у каждого (договор, дополнительные статьи, протокол), у The Sun — по четыре на договоре.',
    'Японцы, по Коростовцу, опоздали; по The Sun, Сато приехал «ровно в три», а уполномоченные — в 3 ч 15 мин.',
    'Сам номер «New York Times» с карикатурой мы не читали: в собрании Chronicling America этой газеты нет. Выдержка с переводом — из нью-йоркской The Sun.',
    'Меню «Вентворта» не найдено: что подавали, источники не пишут; на карточке — только слова Витте о кормёжке и эпиграф меню нью-йоркского обеда 11 сентября.',
    'Благодарственный молебен в Христовой церкви Портсмута после подписания (Коростовец, с. 127—128; Витте, с. 357—358) сцена не показывает: он был после пяти часов. Коростовец называет епископа Поттера католическим, Витте — «нью-иоркским епископом».',
    'Стояли ли 5 сентября у Портсмута «Мэйфлауэр», «Долфин» и броненосцы, с которых были катера, источники не говорят: корабли на рейде — допущение.',
    'Готическое здание тюрьмы на мысу, мимо которого шёл катер в день приезда (Коростовец, с. 43), сцена не показывает.',
    'Красный флаг сигнальщик держит в руках (R-16), древком на крестовине у ног: взмахнуть им фигура не умеет, а сигнальный флаг на коротком древке движок рисует большим флагом на подставке.',
  ],
};
