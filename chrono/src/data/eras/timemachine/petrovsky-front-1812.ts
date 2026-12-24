/* Фасад Петровского дворца в сцене 5 (17) сентября 1812 года (petrovsky-1812.ts; BOARD H-26): красный кирпич и белый камень, стрельчатые окна,
   пузатые столбы крыльца, пояса белокаменного узора. Силуэт — по акварели Х. фон Мартенса (7 октября 1812 года); готический наряд М. Ф. Казакова
   (1776—1780-е годы) дошёл до нас в восстановленном виде, и мы показываем его общий рисунок. Число окон, размеры и узор поясов — наши. */
import type { FabricPart } from '../../../types/sandbox';

const Q = Math.SQRT1_2, WHITE = 0xe8e1d2, CREAM = 0xd9d0bd, FRAME = 0xcfc8b8, PANE = 0x39444c;
const at = (u: number, n: number, y: number): [number, number, number] => [-38 + (u + n) * Q, y, -38 + (n - u) * Q];
/** (a tint of 0 is the material's own colour: the brick of the wall) a box on the front: its middle along the front, its foot, its size, from n0 outwards by `out` */
const on = (u: number, y: number, w: number, h: number, n0: number, out: number, material: FabricPart['material'], tint: number): FabricPart =>
  ({ kind: 'box', at: at(u, n0 + out / 2, y), size: [w, h, out], turn: 45, material, ...(tint ? { tint } : {}) });
const round = (u: number, n: number, y: number, d: number, h: number, material: FabricPart['material'], tint: number, kind: 'cylinder' | 'cone' | 'dome' = 'cylinder'): FabricPart => ({ kind, at: at(u, n, y), size: [d, h, d], material, ...(tint ? { tint } : {}) });
/** a bar of the gable over a window, from (u0, y0) to (u1, y1) */
const bar = (u0: number, y0: number, u1: number, y1: number, thick: number, out: number, n0 = 8, tint = WHITE): FabricPart[] => {
  /* a slope in short steps, each a little stone of its own: the white stone of the gable was laid so */
  const N = Math.max(4, Math.round(Math.hypot(u1 - u0, y1 - y0) / 0.11));
  return Array.from({ length: N }, (_, i) => { const v = (i + 0.5) / N; return on(u0 + (u1 - u0) * v, y0 + (y1 - y0) * v - thick / 2, Math.abs(u1 - u0) / N + 0.045, thick, n0, out, 'limestone', tint); });
};
/** the white surround of a window `w` wide from `y0` to `y1`: jambs in two steps, a sill on brackets, a pointed head that sweeps up to a finial */
const surround = (u: number, y0: number, y1: number, w: number): FabricPart[] => {
  const h = w / 2, peak = y1 + 0.95;
  return [
    ...[-1, 1].flatMap((s) => [on(u + s * (h + 0.12), y0 - 0.1, 0.24, y1 - y0 + 0.2, 8, 0.12, 'limestone', WHITE), on(u + s * (h + 0.2), y0 - 0.1, 0.09, y1 - y0 + 0.24, 8, 0.2, 'limestone', CREAM), on(u + s * (h + 0.2), y1 + 0.06, 0.24, 0.13, 8, 0.24, 'limestone', WHITE), on(u + s * (h - 0.05), y0 - 0.42, 0.16, 0.24, 8, 0.16, 'limestone', CREAM)]),
    on(u, y0 - 0.2, w + 0.62, 0.14, 8, 0.26, 'limestone', WHITE), on(u, y1, w + 0.1, 0.16, 8, 0.12, 'limestone', WHITE),
    /* the ogee: out, in and up */
    ...[-1, 1].flatMap((s) => [...bar(u + s * (h + 0.2), y1 + 0.2, u + s * h * 0.62, y1 + 0.52, 0.15, 0.2), ...bar(u + s * h * 0.62, y1 + 0.52, u, peak, 0.15, 0.2)]),
    on(u, y1 + 0.2, w * 0.86, 0.26, 8, 0.05, 'limestone', CREAM), on(u, y1 + 0.46, w * 0.5, 0.2, 8, 0.05, 'limestone', CREAM), round(u, 8.1, peak + 0.02, 0.13, 0.12, 'limestone', WHITE), round(u, 8.1, peak + 0.12, 0.2, 0.32, 'limestone', WHITE, 'cone'),
  ];
};
/** a shut window: its dark panes in a pale frame, sunk behind the surround */
const window = (u: number, y0: number, y1: number, w: number): FabricPart[] => [
  on(u, y0, w, y1 - y0, 8, 0.02, 'iron', PANE), ...[-w / 2 + 0.03, 0, w / 2 - 0.03].map((d) => on(u + d, y0, 0.06, y1 - y0, 8, 0.055, 'timber', FRAME)), ...[-w / 4, w / 4].map((d) => on(u + d, y0, 0.026, y1 - y0, 8, 0.045, 'timber', FRAME)),
  ...[0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => on(u, y0 + (y1 - y0 - 0.05) * v, w, v === 0 || v === 1 || v === 0.6 ? 0.055 : 0.028, 8, 0.045, 'timber', FRAME)), ...surround(u, y0, y1, w),
];
/** a pot-bellied pillar of the porch: base, a jug's belly, rings, a narrower jug over it, a square head */
const jug = (u: number, n: number): FabricPart[] => {
  const rows: [number, number, number, number][] = [[0.75, 1.3, 0.18, WHITE], [0.93, 1.08, 0.12, CREAM], [1.05, 0.78, 0.14, WHITE], [1.19, 0.98, 0.16, 0], [1.35, 1.16, 0.2, 0], [1.55, 1.26, 0.5, 0], [2.05, 1.16, 0.22, 0], [2.27, 0.98, 0.18, 0], [2.45, 0.76, 0.12, WHITE], [2.57, 0.94, 0.1, CREAM], [2.67, 0.76, 0.12, WHITE],
    [2.79, 0.86, 0.16, 0], [2.95, 0.96, 0.36, 0], [3.31, 0.86, 0.16, 0], [3.47, 0.68, 0.12, WHITE], [3.59, 0.9, 0.1, CREAM]];
  return [on(u, 0.55, 1.36, 0.2, n - 0.68, 1.36, 'limestone', WHITE), ...rows.map(([y, d, h, t]) => round(u, n, y, d, h, t ? 'limestone' : 'brick', t)), on(u, 3.69, 1.1, 0.24, n - 0.55, 1.1, 'limestone', WHITE)];
};
const BAYS = [-18, -15.5, -13, -10.5, -8, -5.5, 5.5, 8, 10.5, 13, 15.5, 18], ROOM = (u: number): boolean => u > 7 && u < 14;

export const PALACE_FRONT: FabricPart[] = [
  ...BAYS.flatMap((u) => [...window(u, 2.0, 4.4, 1.2), ...(ROOM(u) ? surround(u, 7.25, 10.05, 1.24) : window(u, 7.4, 9.8, 1.2))]), ...[-2.7, 0, 2.7].flatMap((u) => window(u, 7.4, 9.8, 1.2)),
  /* the plinth, the band between the storeys with its row of white lozenges, the cornice on little arches */
  on(0, 0, 44, 0.75, 8, 0.14, 'limestone', CREAM), on(0, 0.75, 44, 0.12, 8, 0.2, 'limestone', WHITE), on(0, 6.02, 44, 0.12, 8, 0.2, 'limestone', WHITE), on(0, 6.62, 44, 0.12, 8, 0.2, 'limestone', WHITE),
  ...Array.from({ length: 54 }, (_, i) => -21.6 + i * 0.815).flatMap((u) => [on(u, 6.24, 0.34, 0.28, 8, 0.07, 'limestone', WHITE), on(u, 6.17, 0.16, 0.42, 8, 0.075, 'limestone', WHITE)]),
  on(0, 11.75, 44, 0.12, 8, 0.16, 'limestone', CREAM), on(0, 12.62, 44, 0.16, 8, 0.34, 'limestone', WHITE), on(0, 12.78, 44.2, 0.32, 8, 0.46, 'limestone', WHITE),
  ...Array.from({ length: 60 }, (_, i) => -21.75 + i * 0.7373).flatMap((u) => [on(u, 11.95, 0.13, 0.67, 8, 0.2, 'limestone', WHITE), on(u + 0.369, 12.42, 0.5, 0.2, 8, 0.2, 'limestone', WHITE), round(u, 8.12, 11.83, 0.17, 0.14, 'limestone', CREAM)]),
  /* white quoins at the ends and pilasters between the windows' groups */
  ...[-20.2, -4.05, 4.05, 20.2].flatMap((u) => [on(u, 0.87, 0.62, 10.9, 8, 0.16, 'brick', 0), ...[-0.36, 0.36].map((d) => on(u + d, 0.87, 0.1, 10.9, 8, 0.2, 'limestone', WHITE)), ...Array.from({ length: 12 }, (_, i) => on(u, 1.5 + i * 0.85, 0.34, 0.34, 8, 0.2, 'limestone', i % 2 ? WHITE : CREAM))]),
  /* the porch: a landing of three steps, four jug pillars, pointed arches between them, its flat roof a balcony with a balustrade */
  on(0, 0, 9.4, 0.55, 8, 3.1, 'limestone', CREAM), on(0, 0, 9.9, 0.37, 8, 3.55, 'limestone', WHITE), on(0, 0, 10.4, 0.18, 8, 4.0, 'limestone', CREAM),
  ...[-4.05, -1.35, 1.35, 4.05].flatMap((u) => jug(u, 10.4)),
  ...[-2.7, 0, 2.7].flatMap((u) => [...[-1, 1].flatMap((s) => [...bar(u + s * 1.0, 3.95, u + s * 0.62, 4.62, 0.26, 0.7, 10.05), ...bar(u + s * 0.62, 4.62, u, 5.05, 0.26, 0.7, 10.05), on(u + s * 1.12, 3.93, 0.5, 0.75, 10.1, 0.6, 'brick', 0), on(u + s * 0.86, 4.66, 0.98, 0.46, 10.1, 0.6, 'brick', 0)]), round(u, 10.4, 4.42, 0.24, 0.3, 'limestone', WHITE), round(u, 10.4, 4.3, 0.34, 0.16, 'limestone', WHITE)]),
  on(0, 5.1, 9.3, 0.5, 8, 2.8, 'brick', 0), on(0, 5.56, 9.6, 0.16, 8, 3.0, 'limestone', WHITE),
  ...Array.from({ length: 25 }, (_, i) => -4.5 + i * 0.375).flatMap((u, i) => (i % 8 ? [round(u, 10.75, 5.72, 0.11, 0.2, 'limestone', WHITE), round(u, 10.75, 5.9, 0.17, 0.22, 'limestone', WHITE), round(u, 10.75, 6.1, 0.09, 0.26, 'limestone', WHITE)] : [on(u, 5.72, 0.34, 0.78, 10.58, 0.34, 'limestone', WHITE), round(u, 10.75, 6.5, 0.3, 0.42, 'limestone', CREAM, 'cone')])), on(0, 6.34, 9.4, 0.12, 10.64, 0.22, 'limestone', WHITE),
  /* its three doors of oak, the middle one open on the dark of the hall */
  ...[-2.7, 0, 2.7].flatMap((u): FabricPart[] => [...(u ? [on(u, 0.55, 1.5, 3.0, 8, 0.05, 'oak', 0x5a3e28), on(u, 0.55, 0.05, 3.0, 8, 0.09, 'oak', 0x3e2a1a), ...[-0.38, 0.38].flatMap((d) => [0.8, 1.9, 2.75].map((y) => on(u + d, y, 0.5, y > 2 ? 0.6 : 0.9, 8, 0.08, 'oak', 0x6a4a30)))]
    : [on(0, 0.55, 1.5, 3.0, 8, 0.03, 'iron', 0x14110f), ...[-1, 1].map((s): FabricPart => ({ kind: 'box', at: at(s * 1.06, 8.42, 0.56), size: [0.78, 2.95, 0.07], turn: 45 - s * 62, material: 'oak', tint: 0x5a3e28 }))]), ...surround(u, 0.65, 3.55, 1.5)]),
];

/** what one cannot walk through before the palace: its front (it stands at 45° to the grid: rows of half a metre), the steps and pillars of the porch */
export const FRONT_BLOCKS: [number, number, number, number][] = Array.from({ length: 42 }, (_, i) => -37 + i * 0.5).flatMap((z): [number, number, number, number][] => {
  const wall = -64.2 - z, step = Math.min(z + 7.9, -58.9 - z), from = z - 7.4, out: [number, number, number, number][] = [];
  if (wall > -37) out.push([-37, wall, z, z + 0.5]);
  if (step > Math.max(from, wall)) out.push([Math.max(from, wall), step, z, z + 0.5]);
  return out;
});
export const PORCH: [number, number] = [at(0, 12.6, 0)[0], at(0, 12.6, 0)[2]];
