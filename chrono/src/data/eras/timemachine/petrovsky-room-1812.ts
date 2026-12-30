/* Голубая гостиная Петровского дворца утром 5 (17) сентября 1812 года: второе после двора и сада место сцены «Петровский дворец: Москва в огне»
   (petrovsky-1812.ts; BOARD H-8). Комната, в которой Наполеон провёл ночь после бегства из Кремля.

   По источникам, прочитанным 24 декабря 2026 года в распознанном тексте копий archive.org (страницы сверены по колонтитулам):
   Констан, первый камердинер («Mémoires de Constant», t. V, Paris, 1830): «On trouva dans la chambre que devait habiter Sa Majesté un homme caché;
   mais comme il n'avait pas d'armes, on le relâcha»; император приехал ночью и «attendit là dans une inquiétude mortelle que le feu fût éteint au
   Kremlin» (p. 94); о комнате в Кремле: «Il y avait son lit de fer, comme dans tous les châteaux où il couchait en campagne» (p. 97); поджигательные
   фитили («des mèches à incendie») у переодетого офицера (p. 93).
   Коленкур, обер-шталмейстер («With Napoleon in Russia», New York, 1935): дворец у Петербургской дороги, где цари живут до торжественного въезда в
   Москву на коронацию; Мюрат доносил, что русские всё отходят по Казанской дороге (p. 120); следующий день провели во дворце, император «был погружён
   в мысли и ни с кем не говорил»; несколько фитилей, найденных в домах, принесли ему (p. 121).
   Сайт мэра Москвы (mos.ru, «Археология и памятники архитектуры»): четыре парадные гостиные вокруг Круглого зала различаются цветом стен; Наполеон
   смотрел на горящую Москву из окна гостиной с голубыми стенами, ему поставили походную кровать.

   Убранство 1812 года погибло: дворец сгорел при отступлении французов и отделан заново при Николае I. Стены, лепнина, печь, мебель в чехлах, место
   кровати и стола — наша реконструкция по общему типу дворцового покоя 1780-х годов. Комната стоит на своём месте: за окнами её двор сцены. */
import type { FabricPart, Figure, RoomItem, RoomSpace, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: Provenance['certainty'] = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
const CONST = (p: string): Provenance => at('constant-1830', `t. V, p. ${p}`), CAUL = (p: string): Provenance => at('caulaincourt-1935', `p. ${p}`);
const MOS = (): Provenance => at('mos-petrovsky', 'раздел о гостиных Петровского путевого дворца', 'S');

/* ———— the palace's own axes (petrovsky-1812.ts PAL): u along its front, n out of it towards the camp; everything here is turned by 45° ———— */
const Q = Math.SQRT1_2;
export const palXZ = (u: number, n: number): [number, number] => [-38 + (u + n) * Q, -38 + (n - u) * Q];
const F = 6.5, C = 11.3, U0 = 6.9, U1 = 14.3, N0 = 1.1, N1 = 7.6, BACK = 0.3, WINS = [8, 10.5, 13], HALF = 0.62, SILL = F + 0.75, HEAD = F + 3.55;
/** a box between two u, two heights over the scene's zero and two n */
const bx = (u0: number, u1: number, y0: number, y1: number, n0: number, n1: number, material: FabricPart['material'], tint?: number, extra: Partial<FabricPart> = {}): FabricPart => {
  const [x, z] = palXZ((u0 + u1) / 2, (n0 + n1) / 2);
  return { kind: 'box', at: [x, y0, z], size: [u1 - u0, y1 - y0, n1 - n0], turn: 45, material, ...(tint === undefined ? {} : { tint }), ...extra };
};
/** a thing standing at u, n, turned by `turn` in the room's own axes; y from its floor */
const thing = (u: number, n: number, w: number, d: number, y0: number, y1: number, material: FabricPart['material'], tint: number, turn = 0): FabricPart => {
  const [x, z] = palXZ(u, n);
  return { kind: 'box', at: [x, F + y0, z], size: [w, y1 - y0, d], turn: 45 + turn, material, tint };
};
const rod = (u: number, n: number, y0: number, d: number, h: number, material: FabricPart['material'], tint: number): FabricPart => { const [x, z] = palXZ(u, n); return { kind: 'cylinder', at: [x, F + y0, z], size: [d, h, d], material, tint }; };
const knob = (u: number, n: number, y: number, d: number, h: number, material: FabricPart['material'], tint: number): FabricPart => { const [x, z] = palXZ(u, n); return { kind: 'dome', at: [x, F + y, z], size: [d, h, d], material, tint }; };

const BLUE = 0xa3b4bf, WHITE = 0xe9e4d8, SHADE = 0xd6d0c2, GILT = 0xb8954a, STONE = 0xe8e1d2;

/* the palace's body about the room: the solid block of the scene, cut where the room is (the front keeps its white surrounds from outside) */
export const PALACE_BODY: FabricPart[] = [
  bx(-22, 22, 0, F - 0.25, -8, 8, 'brick'), bx(-22, 22, C + 0.25, 13, -8, 8, 'brick'), bx(-22, U0 - BACK, F - 0.25, C + 0.25, -8, 8, 'brick'), bx(U1 + BACK, 22, F - 0.25, C + 0.25, -8, 8, 'brick'), bx(U0 - BACK, U1 + BACK, F - 0.25, C + 0.25, -8, N0 - BACK, 'brick'),
];
/** a rectangle of moulding on a wall: along u on the back or the front wall (`n`), along n on a side wall (`u`) */
const frameU = (u0: number, u1: number, y0: number, y1: number, n: number, dir: 1 | -1, w = 0.05, tint = WHITE): FabricPart[] => {
  const a = Math.min(n, n + dir * 0.028), b = Math.max(n, n + dir * 0.028);
  return [bx(u0, u1, F + y0, F + y0 + w, a, b, 'plaster', tint), bx(u0, u1, F + y1 - w, F + y1, a, b, 'plaster', tint), bx(u0, u0 + w, F + y0 + w, F + y1 - w, a, b, 'plaster', tint), bx(u1 - w, u1, F + y0 + w, F + y1 - w, a, b, 'plaster', tint)];
};
const frameN = (n0: number, n1: number, y0: number, y1: number, u: number, dir: 1 | -1, w = 0.05, tint = WHITE): FabricPart[] => {
  const a = Math.min(u, u + dir * 0.028), b = Math.max(u, u + dir * 0.028);
  return [bx(a, b, F + y0, F + y0 + w, n0, n1, 'plaster', tint), bx(a, b, F + y1 - w, F + y1, n0, n1, 'plaster', tint), bx(a, b, F + y0 + w, F + y1 - w, n0, n0 + w, 'plaster', tint), bx(a, b, F + y0 + w, F + y1 - w, n1 - w, n1, 'plaster', tint)];
};
/** a swag of stucco fruit and leaves between two points of a wall, hanging by `drop`: apples, pears, a bunch of grapes in its middle */
const swag = (along: 'u' | 'n', a: number, b: number, y: number, drop: number, on: number, dir: 1 | -1): FabricPart[] => Array.from({ length: 34 }, (_, i): FabricPart => {
  const v = (i + 0.5) / 34, full = Math.sin(v * Math.PI), r = Math.sin(i * 12.9898) * 43758.5453, q = r - Math.floor(r), row = i % 3 - 1, fat = 0.05 + 0.05 * full * (0.6 + 0.6 * q), p = a + (b - a) * v, d = on + dir * (0.012 + 0.03 * full * (row ? 0.4 : 1));
  return knob(along === 'u' ? p : d, along === 'u' ? d : p, y - drop * full + row * 0.042 * full - fat * 0.4, fat * 1.2, fat * 0.95, 'plaster', q > 0.6 ? SHADE : WHITE);
});
/** a double door, white, its panels edged with gilding, in a moulded case with an overdoor; on a side wall */
const doorN = (n: number, u: number, dir: 1 | -1): FabricPart[] => {
  const s = (d: number): [number, number] => [Math.min(u, u + dir * d), Math.max(u, u + dir * d)], [a0, a1] = s(0.06), [b0, b1] = s(0.045), [c0, c1] = s(0.075);
  return [bx(a0, a1, F, F + 2.86, n - 0.86, n - 0.72, 'plaster', WHITE), bx(a0, a1, F, F + 2.86, n + 0.72, n + 0.86, 'plaster', WHITE), bx(a0, a1, F + 2.72, F + 2.86, n - 0.72, n + 0.72, 'plaster', WHITE), bx(...s(0.13), F + 2.86, F + 2.95, n - 0.96, n + 0.96, 'plaster', WHITE),
    bx(b0, b1, F + 0.01, F + 2.72, n - 0.72, n - 0.006, 'plaster', 0xe2dccd), bx(b0, b1, F + 0.01, F + 2.72, n + 0.006, n + 0.72, 'plaster', 0xe2dccd),
    ...[-0.36, 0.36].flatMap((d) => ([[0.18, 0.82], [0.98, 1.92], [2.06, 2.56]] as const).flatMap(([y0, y1]) => frameN(n + d - 0.25, n + d + 0.25, y0, y1, u + dir * 0.04, dir, 0.022, GILT))),
    bx(c0, c1, F + 1.02, F + 1.2, n - 0.07, n - 0.03, 'gilt', GILT), bx(c0, c1, F + 1.02, F + 1.2, n + 0.03, n + 0.07, 'gilt', GILT), bx(...s(0.13), F + 1.12, F + 1.14, n - 0.14, n - 0.04, 'gilt', GILT), bx(...s(0.13), F + 1.12, F + 1.14, n + 0.04, n + 0.14, 'gilt', GILT),
    ...frameN(n - 0.8, n + 0.8, 3.05, 3.75, u, dir, 0.045), ...swag('n', n - 0.66, n + 0.66, 3.62, 0.24, u, dir)];
};
/** a window of the front: the opening between its piers, a frame of twelve panes, the deep reveal with a shutter folded into each side, the white surround without */
const windowAt = (u: number): FabricPart[] => {
  const pane = 7.86, bar = (u0: number, u1: number, y0: number, y1: number): FabricPart => bx(u0, u1, y0, y1, pane - 0.03, pane + 0.03, 'timber', 0xdcd6c6);
  return [
    bx(u - HALF, u + HALF, F - 0.25, SILL - 0.04, N1, 8, 'brick'), bx(u - HALF, u + HALF, SILL - 0.04, SILL - 0.004, pane + 0.02, 8, 'limestone', STONE), bx(u - HALF, u + HALF, HEAD, C + 0.25, N1, 8, 'brick'), bx(u - HALF, u + HALF, F, SILL, N1 - 0.02, N1, 'plaster', BLUE), bx(u - HALF, u + HALF, HEAD, C, N1 - 0.02, N1, 'plaster', BLUE),
    bx(u - HALF - 0.12, u + HALF + 0.12, SILL - 0.05, SILL, N1 - 0.16, pane - 0.03, 'marble', 0xcfc9bd), bx(u - HALF, u + HALF, SILL, HEAD, pane - 0.006, pane + 0.006, 'glass', undefined, { glow: 0.9 }),
    ...[-HALF, -0.03, HALF - 0.06].map((d) => bar(u + d, u + d + 0.06, SILL, HEAD)), ...[-HALF / 2, HALF / 2].map((d) => bar(u + d - 0.014, u + d + 0.014, SILL, HEAD)), ...[SILL, SILL + 1.86, HEAD - 0.06].map((y) => bar(u - HALF, u + HALF, y, y + 0.06)),
    ...[0.62, 1.24, 2.35].map((d) => bar(u - HALF, u + HALF, SILL + d - 0.012, SILL + d + 0.012)),
    ...[-1, 1].flatMap((s): FabricPart[] => { const e = u + s * HALF, a = Math.min(e, e - s * 0.035), b = Math.max(e, e - s * 0.035); return [bx(a, b, SILL, HEAD, N1 - 0.01, pane - 0.05, 'plaster', 0xdfd9ca), bx(Math.min(a, a - s * 0.012), Math.max(b, b - s * 0.012), SILL + 0.12, SILL + 1.2, N1 + 0.04, pane - 0.1, 'plaster', WHITE), bx(Math.min(a, a - s * 0.012), Math.max(b, b - s * 0.012), SILL + 1.34, HEAD - 0.14, N1 + 0.04, pane - 0.1, 'plaster', WHITE),
      /* the architrave within */ bx(Math.min(e, e + s * 0.13), Math.max(e, e + s * 0.13), F + 0.62, HEAD + 0.13, N1 - 0.045, N1, 'plaster', WHITE)]; }),
    bx(u - HALF, u + HALF, HEAD, HEAD + 0.13, N1 - 0.045, N1, 'plaster', WHITE), bx(u - HALF - 0.2, u + HALF + 0.2, HEAD + 0.13, HEAD + 0.21, N1 - 0.1, N1, 'plaster', WHITE), ...swag('u', u - 0.55, u + 0.55, 4.42, 0.24, N1, -1),
    bx(u - HALF, u + HALF, HEAD - 0.02, HEAD, N1 - 0.02, pane + 0.02, 'plaster', 0xdfd9ca), ...[-1, 1].map((s) => bx(Math.min(u + s * HALF, u + s * (HALF - 0.02)), Math.max(u + s * HALF, u + s * (HALF - 0.02)), SILL, HEAD, pane - 0.06, 8, 'plaster', 0xd2ccbe)),
    /* without: the surround as on the other windows of the front */
    ...[-1, 1].map((s) => bx(Math.min(u + s * HALF, u + s * 0.85), Math.max(u + s * HALF, u + s * 0.85), SILL - 0.2, HEAD + 0.2, 8, 8.05, 'stone', STONE)), bx(u - HALF, u + HALF, HEAD, HEAD + 0.2, 8, 8.05, 'stone', STONE), bx(u - HALF, u + HALF, SILL - 0.2, SILL, 8, 8.05, 'stone', STONE),
  ];
};
const piers = (): FabricPart[] => { const cuts = [U0 - BACK, ...WINS.flatMap((u) => [u - HALF, u + HALF]), U1 + BACK], out: FabricPart[] = []; for (let i = 0; i < cuts.length; i += 2) out.push(bx(cuts[i]!, cuts[i + 1]!, F - 0.25, C + 0.25, N1, 8, 'brick'), bx(Math.max(U0, cuts[i]!), Math.min(U1, cuts[i + 1]!), F, C, N1 - 0.02, N1, 'plaster', BLUE)); return out; };

/* where things stand */
const DESK = { u: 10.75, n: 5.35 }, BED = { u: 8.95, n: 1.95 }, STOVE = { u: 13.62, n: 1.8 }, SEAT = { u: 8.15, n: 6.2 }, NOOK = { u: 12.35, n: N0 }, DOOR = 3.6;
const inRoom = (u: number, n: number, y: number): [number, number, number] => { const [x, z] = palXZ(u, n); return [x, F + y, z]; };

/** a blue sprig painted on a tile: a flower of four petals, a leaf in each corner; `turn` the way its face lies */
const sprig = (u: number, n: number, y: number, turn: number): FabricPart[] => {
  const c = turn === 45, bit = (d: number, h: number, w: number, tall: number, roll: number, tint: number): FabricPart => { const [x, z] = palXZ(c ? u + d : u, c ? n : n - d); return { kind: 'box', at: [x, F + y + h, z], size: [w, tall, 0.007], turn, roll, material: 'tile', tint }; };
  return [bit(0, 0, 0.034, 0.034, 45, 0x35588a), bit(0, -0.055, 0.018, 0.045, 0, 0x4a6a94), bit(0, 0.062, 0.018, 0.045, 0, 0x4a6a94), bit(-0.05, 0.012, 0.045, 0.018, 0, 0x4a6a94), bit(0.05, 0.012, 0.045, 0.018, 0, 0x4a6a94),
    ...[-1, 1].flatMap((a) => [-0.1, 0.1].map((b) => bit(a * 0.105, b + 0.01, 0.026, 0.026, 45, 0x6a86a8)))];
};
/** a tall stove of white tiles with blue sprigs on a moulded foot, a crown of balusters (the common palace stove of the second half of the 18th century) */
const stove: FabricPart[] = [
  thing(STOVE.u, STOVE.n, 1.12, 1.12, 0, 0.16, 'tile', 0xcfd2cf), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(STOVE.u + a * 0.45, STOVE.n + b * 0.45, 0.16, 0.13, 0.2, 'tile', 0xdfe0da))), thing(STOVE.u, STOVE.n, 1.06, 1.06, 0.36, 0.5, 'tile', 0xd8dad4),
  thing(STOVE.u, STOVE.n, 0.94, 0.94, 0.5, 1.72, 'tile', 0xe6e6de), thing(STOVE.u, STOVE.n, 1.04, 1.04, 1.72, 1.84, 'tile', 0xd8dad4), thing(STOVE.u, STOVE.n, 0.8, 0.8, 1.84, 3.0, 'tile', 0xe6e6de), thing(STOVE.u, STOVE.n, 0.94, 0.94, 3.0, 3.1, 'tile', 0xd8dad4), thing(STOVE.u, STOVE.n, 1.02, 1.02, 3.1, 3.17, 'tile', 0xe6e6de),
  ...[-0.32, 0, 0.32].flatMap((a) => [0.72, 1.06, 1.4].flatMap((y) => sprig(STOVE.u - 0.474, STOVE.n + a, y, 135))), ...[-0.27, 0, 0.27].flatMap((a) => [2.06, 2.4, 2.74].flatMap((y) => sprig(STOVE.u - 0.404, STOVE.n + a, y, 135))),
  ...[-0.32, 0, 0.32].flatMap((a) => [1.06, 1.4].flatMap((y) => sprig(STOVE.u + a, STOVE.n + 0.474, y, 45))), ...[-0.27, 0, 0.27].flatMap((a) => [2.06, 2.4, 2.74].flatMap((y) => sprig(STOVE.u + a, STOVE.n + 0.404, y, 45))),
  /* its little brass door, firewood laid before it: chair legs too */
  thing(STOVE.u, STOVE.n + 0.478, 0.36, 0.014, 0.56, 0.86, 'gilt', 0x9a7a3c), rod(STOVE.u + 0.12, STOVE.n + 0.5, 0.7, 0.03, 0.03, 'gilt', 0xb8954a), thing(STOVE.u, STOVE.n + 0.8, 0.8, 0.5, 0, 0.012, 'iron', 0x3a3a3c),
  ...[0, 1, 2, 3, 4].map((i) => thing(STOVE.u - 0.28 + i * 0.12, STOVE.n + 0.8 + 0.03 * (i % 2), 0.07, 0.42, 0.012 + (i % 2) * 0.05, 0.075 + (i % 2) * 0.05, 'timber', i % 2 ? 0x5a2e1c : 0x8a6a48, 8 * (i - 2))),
];
/** the campaign table: a folding top on crossed legs, a green cloth, the papers, a travelling writing case, two candles burnt low */
const desk: FabricPart[] = [
  thing(DESK.u, DESK.n, 1.5, 0.85, 0.72, 0.755, 'timber', 0x6a3e24), thing(DESK.u, DESK.n, 1.56, 0.91, 0.56, 0.762, 'cloth', 0x2f4f3a), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => thing(DESK.u + a * 0.62, DESK.n + b * 0.3, 0.05, 0.05, 0, 0.72, 'timber', 0x5a321e))), ...[-1, 1].map((a) => thing(DESK.u + a * 0.62, DESK.n, 0.03, 0.6, 0.2, 0.24, 'timber', 0x5a321e)),
  thing(DESK.u + 0.1, DESK.n + 0.02, 0.86, 0.6, 0.763, 0.767, 'paper', 0xd9cfb4, 3), thing(DESK.u + 0.52, DESK.n + 0.2, 0.3, 0.22, 0.768, 0.79, 'paper', 0xe6dfcc, -9), thing(DESK.u + 0.5, DESK.n + 0.19, 0.28, 0.2, 0.79, 0.796, 'paper', 0xe9e4d4, 6),
  thing(DESK.u - 0.55, DESK.n + 0.2, 0.34, 0.25, 0.763, 0.85, 'timber', 0x4a2616, 12), thing(DESK.u - 0.55, DESK.n + 0.2, 0.345, 0.03, 0.8, 0.856, 'gilt', GILT, 12),
  ...[[-0.22, 0.3, 0.09], [0.24, 0.33, 0.055]].flatMap(([a, b, h]): FabricPart[] => [rod(DESK.u + a!, DESK.n + b!, 0.763, 0.13, 0.016, 'gilt', GILT), rod(DESK.u + a!, DESK.n + b!, 0.779, 0.03, 0.17, 'gilt', GILT), rod(DESK.u + a!, DESK.n + b!, 0.945, 0.055, 0.014, 'gilt', GILT), rod(DESK.u + a!, DESK.n + b!, 0.959, 0.024, h!, 'plaster', 0xe9e0c4), knob(DESK.u + a!, DESK.n + b!, 0.958, 0.045, 0.016, 'plaster', 0xe0d6b8)]),
];
/** two travelling chests in black leather with brass nails at the foot of the bed */
const chest = (u: number, n: number, turn: number): FabricPart[] => [thing(u, n, 0.86, 0.46, 0, 0.36, 'cloth', 0x231c18, turn), thing(u, n, 0.88, 0.48, 0.36, 0.46, 'cloth', 0x2b221c, turn), ...[-0.3, 0.3].map((d) => { const a = (turn * Math.PI) / 180; return thing(u + d * Math.cos(a), n - d * Math.sin(a), 0.05, 0.495, 0, 0.468, 'gilt', 0x9a7a3c, turn); })];

export const ROOM_FABRIC: FabricPart[] = [
  ...piers(), ...WINS.flatMap(windowAt),
  /* floor, ceiling, the three inner walls */
  bx(U0 - BACK, U1 + BACK, F - 0.25, F, N0 - BACK, N1, 'parquet', 0xa88458), bx(U0 - BACK, U1 + BACK, C, C + 0.25, N0 - BACK, N1, 'plaster', 0xe4dfd2), bx(U0 - 0.02, U0, F, C, N0, N1, 'plaster', BLUE), bx(U1, U1 + 0.02, F, C, N0, N1, 'plaster', BLUE), bx(U0, U1, F, C, N0 - 0.02, N0, 'plaster', BLUE),
  /* the plinth, the white dado with its rail, a cornice in steps under the ceiling */
  ...([[0, 0.17, 0.035, SHADE], [0.17, 0.8, 0.016, WHITE], [0.8, 0.88, 0.05, WHITE], [4.36, 4.44, 0.045, WHITE], [4.44, 4.56, 0.11, SHADE], [4.56, 4.68, 0.2, WHITE], [4.68, 4.8, 0.3, WHITE]] as const).flatMap(([y0, y1, d, t]) => [bx(U0, U0 + d, F + y0, F + y1, N0, N1, 'plaster', t), bx(U1 - d, U1, F + y0, F + y1, N0, N1, 'plaster', t), bx(U0, U1, F + y0, F + y1, N0, N0 + d, 'plaster', t),
    ...(y0 > 1 ? [bx(U0, U1, F + y0, F + y1, N1 - d - 0.02, N1, 'plaster', t)] : [[U0, WINS[0]! - HALF], [WINS[0]! + HALF, WINS[1]! - HALF], [WINS[1]! + HALF, WINS[2]! - HALF], [WINS[2]! + HALF, U1]].map(([a, b]) => bx(a!, b!, F + y0, F + y1, N1 - d - 0.02, N1, 'plaster', t)))]),
  ...WINS.flatMap((u) => [bx(u - HALF, u + HALF, F + 0.17, SILL - 0.05, N1 - 0.036, N1, 'plaster', WHITE), bx(u - HALF, u + HALF, F, F + 0.17, N1 - 0.055, N1, 'plaster', SHADE), ...frameU(u - HALF + 0.1, u + HALF - 0.1, 0.24, 0.64, N1 - 0.036, -1, 0.03)]),
  /* dentils of the cornice */
  ...Array.from({ length: 36 }, (_, i) => bx(U0 + 0.14 + i * 0.2, U0 + 0.24 + i * 0.2, F + 4.38, F + 4.46, N0, N0 + 0.085, 'plaster', WHITE)), ...Array.from({ length: 31 }, (_, i) => [bx(U0, U0 + 0.085, F + 4.38, F + 4.46, N0 + 0.18 + i * 0.2, N0 + 0.28 + i * 0.2, 'plaster', WHITE), bx(U1 - 0.085, U1, F + 4.38, F + 4.46, N0 + 0.18 + i * 0.2, N0 + 0.28 + i * 0.2, 'plaster', WHITE)]).flat(),
  /* panels of moulding on the blue, with swags of fruit over them */
  ...frameU(U0 + 0.35, 9.0, 1.08, 4.1, N0, 1), ...frameU(9.25, 11.55, 1.08, 4.1, N0, 1), ...swag('u', U0 + 0.75, 8.6, 3.85, 0.34, N0, 1), ...swag('u', 9.65, 11.15, 3.85, 0.34, N0, 1),
  ...[U0, U1].flatMap((u, i) => [...frameN(N0 + 0.3, DOOR - 1.2, 1.08, 4.1, u, i ? -1 : 1), ...frameN(DOOR + 1.2, N1 - 0.3, 1.08, 4.1, u, i ? -1 : 1), ...swag('n', DOOR + 1.6, N1 - 0.7, 3.85, 0.32, u, i ? -1 : 1), ...doorN(DOOR, u, i ? -1 : 1)]),
  /* a round of stucco in the middle of the ceiling, the lustre's hook */
  ...[1.5, 1.36, 0.62, 0.5].map((d, i): FabricPart => { const [x, z] = palXZ(10.6, 4.35); return { kind: 'cylinder', at: [x, C - 0.02 - 0.012 * i, z], size: [d, 0.03, d], material: 'plaster', tint: i % 2 ? 0xe4dfd2 : WHITE }; }),
  ...Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return knob(10.6 + 0.5 * Math.cos(a), 4.35 + 0.5 * Math.sin(a), 4.735, 0.13, 0.05, 'plaster', WHITE); }),
  ...stove, ...desk, ...chest(7.75, 3.35, 88), ...chest(8.35, 3.38, 82),
  /* mud and ash brought in on boots, thinner and thinner: from the door to the table, and on to the window */
  ...Array.from({ length: 24 }, (_, i): FabricPart[] => {
    const v = i / 23, bend = Math.max(0, v - 0.55), u = 13.8 - 2.9 * v - bend * 5.2, n = 3.55 + 0.9 * v + bend * 3.6, way = v > 0.55 ? 0.6 : 0.3, s = (i % 2 ? 1 : -1) * 0.09, k = 1 - 0.55 * v;
    const spot = (du: number, dn: number, w: number, l: number): FabricPart => { const [x, z] = palXZ(u + s * way + du, n + s + dn); return { kind: 'cylinder', at: [x, F, z], size: [w * k, 0.0022 + 0.0002 * (i % 4), l * k], turn: 45 + 60 - way * 60, material: 'board', tint: 0x6e5a40 }; };
    return [spot(-0.05, 0.02, 0.095, 0.15), spot(0.07, -0.03, 0.07, 0.075)];
  }).flat(),
];

/** what one cannot walk through: the walls of a room that stands at 45° to the grid (rows of a hand's breadth), and its things */
const HERE = { a: palXZ(U0, N0), b: palXZ(U1, N0), c: palXZ(U1, N1), d: palXZ(U0, N1) };
const X0 = HERE.a[0], X1 = HERE.c[0], Z0 = HERE.b[1], Z1 = HERE.d[1], STEP = 0.24;
const walls: [number, number, number, number][] = [];
for (let z = Z0; z < Z1; z += STEP) {
  let lo = Infinity, hi = -Infinity;
  for (const q of [z, z + STEP]) for (let x = X0; x <= X1; x += 0.04) { const s = (x + 38) / Q, d = (q + 38) / Q, u = (s - d) / 2, n = (s + d) / 2; if (u > U0 + 0.1 && u < U1 - 0.1 && n > N0 + 0.1 && n < N1 - 0.1) { lo = Math.min(lo, x); hi = Math.max(hi, x); } }
  if (lo > hi) walls.push([X0, X1, z, z + STEP]); else walls.push([X0, lo, z, z + STEP], [hi, X1, z, z + STEP]);
}
/** a thing's own block: squares along its length */
const round = (u: number, n: number, r: number): [number, number, number, number] => { const [x, z] = palXZ(u, n); return [x - r, x + r, z - r, z + r]; };

export const GOST: RoomSpace = {
  id: 'gostinaya', name: 'Голубая гостиная дворца', kind: 'interior', floor: F, sees: ['court'], ceiling: C - 0.1, bounds: [X0, X1, Z0, Z1],
  blocks: [...walls, round(DESK.u - 0.45, DESK.n, 0.42), round(DESK.u, DESK.n, 0.42), round(DESK.u + 0.45, DESK.n, 0.42), round(DESK.u, DESK.n - 0.8, 0.3), round(BED.u - 0.7, BED.n, 0.42), round(BED.u, BED.n, 0.42), round(BED.u + 0.7, BED.n, 0.42), round(STOVE.u, STOVE.n, 0.62), round(SEAT.u, SEAT.n, 0.42), round(7.75, 3.35, 0.3), round(8.35, 3.38, 0.3)],
  /* U-19 (25 Dec): the entry a step towards the middle of the room, so that a turn of the head does not stop at a wall an arm away (the repeat walk, shots/investor-walk/after/) */
  /* Z-9. Допущение. От двери видны и кровать (первое действие), и бумаги на столе.
     Прямой шаг проходит между сундуком и стулом секретаря. */
  eye: inRoom(12.52, 3.45, 1.7), aim: inRoom(9.08, 3.98, 1.04), fov: 62,
  about: { title: 'Комната, где Наполеон пережидал пожар', place: 'Петровский дворец под Москвой',
    quest: { title: 'Первое утро без Москвы', steps: [
      { prompt: 'Спал ли он этой ночью? Откиньте одеяло на походной кровати.', need: { item: 'pal-bed', state: 1 },
        reveal: once('Почти нет. Он «в смертельной тревоге» ждал, когда погаснет огонь у Кремля.', 'Констан, t. V, p. 94: «attendit là dans une inquiétude mortelle», перевод редакции.', CONST('94')) },
      { prompt: 'Кто поджёг город? Разверните находку на столе.', need: { item: 'pal-fuse', state: 1 },
        reveal: once('Французская комиссия назовёт виновными русских. А кто на самом деле поджёг Москву, спорят до сих пор.', 'Комиссия — Михайловский-Данилевский, ч. 2, с. 356; Коленкур уверен, что фитили раздал Ростопчин (p. 121).', at('md-1840', 'ч. 2, с. 356'), CAUL('121')) },
      { prompt: 'Где русская армия? Сложите донесение Мюрата.', need: { item: 'pal-murat', state: 1 },
        reveal: once('Мюрат ошибся. Кутузов уже повернул на юг и закрывает дорогу на Калугу.', 'Донесения Мюрата — Коленкур, p. 120.', CAUL('120')) },
    ], finale: once('На другой день он вернётся в Кремль ждать мира. Вокруг дворца останется сгоревший город.', 'Возвращение 18 сентября по новому стилю — Коленкур, p. 123.', CAUL('123')) },
    lede: once('Ночью он приехал сюда из горящего Кремля. Кровать поставили свою, походную. Весь день император молчит, а окна смотрят на Москву.',
      'Ночной приезд — Констан, t. V, p. 94; молчание — Коленкур, p. 121; окно голубой гостиной и походная кровать — сайт мэра Москвы; своя железная кровать «во всех замках, где он ночевал в походе», — Констан, p. 97. Убранство комнаты — наша реконструкция: прежнее сгорело в 1812 году.', CONST('94, 97'), CAUL('121'), MOS()) },
  doors: [{ to: 'court', at: palXZ(U1 - 0.5, DOOR), label: 'Вниз, во двор, к ставке' }],
};

export const ROOM_ITEMS: RoomItem[] = [
  { id: 'pal-bed', name: 'Железная кровать', shape: 'pal-bed', space: 'gostinaya', at: inRoom(BED.u, BED.n, 0), turn: 135, feel: 'metal', lenses: ['society', 'science'],
    caption: once('В походе он спит только на своей железной кровати: её ставят в каждом дворце.', 'Констан, первый камердинер, t. V, p. 97, перевод редакции; что её поставили и здесь, — сайт мэра Москвы.', CONST('97'), MOS()),
    detail: once('Складная рама едет за ним в чехле. Дворец стоит пустой, но хозяйская постель ему не нужна.', 'Кровать «во всех замках, где он ночевал в походе», — Констан, p. 97. Её устройство показано по общему типу; место в комнате — наше.', CONST('97')),
    action: { verb: 'Откинуть одеяло', done: 'Постель не смята: он почти не спал', states: 2 } },
  { id: 'pal-nook', name: 'Дверца в обоях', shape: 'pal-nook', space: 'gostinaya', at: inRoom(NOOK.u, NOOK.n + 0.01, 0), turn: 225, feel: 'wood', lenses: ['history', 'society'],
    caption: once('Перед его приездом здесь нашли спрятавшегося человека. Оружия при нём не было, и его отпустили.', 'Констан, t. V, p. 94, перевод редакции: в комнате, где должен был жить император. Где именно он прятался, не сказано: дверца — наша.', CONST('94')),
    detail: once('Решили, что сюда его загнал один страх. Кто он был, Констан не узнал.', 'Констан, t. V, p. 94, перевод редакции. Огарок, сухарь и шапка за дверцей — наши.', CONST('94')),
    action: { verb: 'Открыть дверцу', done: 'Огарок, сухарь и шапка', states: 2 } },
  { id: 'pal-fuse', name: 'Поджигательный фитиль', shape: 'pal-fuse', space: 'gostinaya', at: inRoom(DESK.u - 0.2, DESK.n - 0.2, 0.768), turn: 70, feel: 'cloth', lenses: ['history', 'science'],
    caption: once('Такие фитили находили в разных домах Москвы, все на один лад. Несколько принесли императору.', 'Коленкур, p. 121, пересказ редакции.', CAUL('121')),
    detail: once('Искать виновных Наполеон велел комиссии из одних французских военных. Судили в ней русских, которых назвали поджигателями.', 'Комиссия — Михайловский-Данилевский, ч. 2, с. 356. Коленкур уверен, что фитили раздали по приказу Ростопчина (p. 121); кто поджёг город, историки спорят. Фитиль у переодетого офицера видел Констан (t. V, p. 93). Как он был сделан, источники не говорят: вид наш.', at('md-1840', 'ч. 2, с. 356'), CAUL('121'), CONST('93')),
    action: { verb: 'Развернуть', done: 'Пакля, смола и сера', states: 2 } },
  { id: 'pal-murat', name: 'Донесение Мюрата', shape: 'petr-letter', space: 'gostinaya', at: inRoom(DESK.u + 0.3, DESK.n - 0.16, 0.77), turn: 30, feel: 'paper', lenses: ['history'],
    caption: once('Мюрат уверяет: русские всё отходят по Казанской дороге. На деле Кутузов уже повернул на юг.', 'Донесения Мюрата — Коленкур, p. 120; поворот Кутузова — Сегюр, т. II, с. 56—57, пересказ редакции.', CAUL('120'), at('segur-1826', 't. II, p. 56–57')),
    detail: once('Марш на юг закроет французам хлебную Калугу и тульский оружейный завод.', 'О Калуге и Туле — Сегюр, т. II, с. 57, пересказ редакции. Текст донесения не приводим, лист — наш.', at('segur-1826', 't. II, p. 57')),
    action: { verb: 'Сложить донесение', done: 'Сложено и запечатано', states: 2 } },
  { id: 'pal-lustre', name: 'Люстра в чехле', shape: 'pal-lustre', space: 'gostinaya', at: inRoom(10.6, 4.35, 2.95), turn: 45, feel: 'glass', lenses: ['society', 'art'],
    caption: once('Дворец оживает раз в царствование: здесь государь ждёт торжественного въезда в Москву на коронацию.', 'Коленкур, p. 120, пересказ редакции. Чехол на люстре — наше допущение.', CAUL('120')),
    detail: ours('Между коронациями мебель и хрусталь стоят в чехлах. Снять их для этого гостя никто не успел.', 'Наше допущение по обычаю пустующих дворцов; опись 1812 года нам не встретилась.'),
    action: { verb: 'Поднять чехол', done: 'Хрусталь на бронзе', states: 2 } },
];

export const ROOM_CLUTTER: Scatter[] = [
  { kind: 'armchair-empire', at: [[...palXZ(SEAT.u, SEAT.n), 45 + 180 + 14, F]], note: once('Кресло придвинуто к окну: отсюда видно Москву.', 'Он смотрел на пожар из окна гостиной с голубыми стенами — сайт мэра Москвы; кресло и его место — наши.', MOS()) },
  { kind: 'chair-sheeted', at: [[...palXZ(U1 - 0.42, 5.55), 45 + 90, F], [...palXZ(U1 - 0.42, 6.5), 45 + 92, F], [...palXZ(U0 + 0.42, 5.2), 45 - 90, F], [...palXZ(11.1, N0 + 0.42), 45 + 180, F], [...palXZ(DESK.u + 0.02, DESK.n - 0.78), 45 + 180, F]], note: ours('Стулья в холщовых чехлах.', 'Пустующий дворец держит мебель под чехлами: наше допущение.') },
];

const NOBODY = 'Фигура эпохи, не портрет: лицо ни с кого не списано. ';
export const ROOM_PEOPLE: Figure[] = [
  { id: 'pal-valet', space: 'gostinaya', dress: 'tailcoat-1820s', pose: 'stand', at: palXZ(8.75, 2.98), turn: 45, height: 1.72, years: 34, palette: [0x2f4a3a, 0xe6e0d2, 0x9a7a3c], wears: { hat: 'bare' },
    note: once('Камердинер императора. Он стелет походную постель.', NOBODY + 'О комнате и о ночи рассказал первый камердинер Констан (t. V, p. 94); кто из камердинеров дежурил утром, не сказано. Зелёная ливрея — по общему типу дома императора.', CONST('94')) },
  { id: 'pal-secretary', space: 'gostinaya', dress: 'tailcoat-1820s', pose: 'write', at: palXZ(DESK.u, DESK.n - 0.72), turn: 225, height: 1.7, years: 36, palette: [0x2a2c38, 0xe6e0d2, 0x3a3a40], wears: { hat: 'bare' },
    note: ours('Секретарь ждёт диктовки и приводит в порядок бумаги.', NOBODY + 'Секретари ехали с императором; кто сидел за этим столом утром 17 сентября, источники сцены не говорят.', CAUL('120–121')),
    does: [{ act: 'write', holds: 'pen', goal: 'Диктовать пока некому: император молчит.', note: ours('Переписывает начисто ночные приказы.', 'Император «ни с кем не говорил» — Коленкур, p. 121; работа секретаря — наша.', CAUL('121')) }] },
  { id: 'pal-officer', space: 'gostinaya', dress: 'fr-general', pose: 'stand', at: palXZ(12.55, 6.25), turn: 245, height: 1.78, years: 41, wears: { hat: 'bare' },
    note: ours('Дежурный офицер штаба смотрит на пожар из окна.', NOBODY + 'Вещи поджигателей приносили во дворец — Коленкур, p. 121; этот офицер наш. Мундир — тот же общий тип, что у свиты во дворе.', CAUL('121')),
    does: [{ act: 'look-out', at: palXZ(12.95, 7.4), note: ours('Смотрит на горящую Москву.', 'Пожар весь день не слабел — Коленкур, p. 121.', CAUL('121')) }] },
  { id: 'pal-guard', space: 'gostinaya', dress: 'fr-guard-grenadier', pose: 'stand', at: palXZ(13.75, 4.85), turn: 135, height: 1.8,
    note: ours('Гренадер у дверей: после ночной находки комнату не оставляют без часового.', NOBODY + 'В комнате нашли спрятавшегося человека — Констан, t. V, p. 94; часовой у двери — наше допущение. Мундир — по записи Музея армии и статье Ж.-Ф. Брюна.', CONST('94'), at('musee-grenadier', 'текст о манекене', 'S')),
    does: [{ act: 'stand-guard', note: ours('Стоит у дверей.', 'Наше допущение.', CONST('94')) }] },
];
/** the measures and what is ours, for the scene's own lists */
export const ROOM_NOTE = 'Голубая гостиная второго этажа: стены, лепнина, печь, мебель, дверца и расположение вещей — наша реконструкция; прежнее убранство сгорело в 1812 году.';
