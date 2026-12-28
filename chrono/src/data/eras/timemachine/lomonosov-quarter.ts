/* What lies round the yard of Lomonosov's laboratory in the winter of 1752, seen over its fence from twelve metres (board LAB-4).

   By the sources: the garden of the Academy lay between the 1-я and the 2-я линия, the Bonov houses stood on the 2-я, a wooden house of one storey on
   a stone cellar (Н. Р. Фрезинская, К. И. Сергеев, Academia. Архитектура и строительство, 2023, № 4, с. 70); a line is one side of
   a street, so before the house runs the street of the 2-я and 3-я линии, and behind the garden that of the 1-я and the Cadet line; the
   Kunstkamera had burnt in December 1747 and the Senate gave the money to mend it only in 1753–1754 (Н. П. Копанева, с. 9–11), so its
   tower stands here without its top. Far things stand at their bearings by today's map, drawn nearer in the same angle.
   The laboratory's experiment is of 1756 (the report of October and November 1756 names the year alone, ПСС т. 10, с. 392–393), and the globe comes
   down to that year: this winter yard serves it as well. In January to April 1756 the spire still stood (it burnt in the night to 30 April), and the
   Observatory over the Kunstkamera was not mended even by the winter of 1760 (Копанева, с. 11).
   Ours: every neighbour's house, shed, fence, tree and smoke. No plan of these plots has been read. */
import type { FabricPart, Grove, Road } from '../../../types/sandbox';

type Put = (kind: FabricPart['kind'], at: [number, number, number], size: [number, number, number], material: FabricPart['material'], tint?: number, turn?: number) => void;
const rng = (seed: number) => { let a = seed >>> 0; return (): number => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const LOGS = [0x8d7a66, 0x7b6a59, 0x9a866e, 0x6d6258, 0x857663], PAINT = [0xbfa069, 0xb08a60, 0xa3a99e, 0xc4b798, 0x9b7362], PLANKS = [0x75695c, 0x8a7a66, 0x655b51];

const parts: FabricPart[] = [], smoke: [number, number, number][] = [];
const put: Put = (kind, at, size, material, tint, turn) => { parts.push({ kind, at, size, material, ...(tint === undefined ? {} : { tint }), ...(turn ? { turn } : {}) }); };

/** a gable roof under its snow: the boards show at the eaves, and where the stove's pipe goes through the snow has thawed */
function roof(x: number, y: number, z: number, len: number, dep: number, h: number, alongX: boolean, R: () => number): void {
  const t = alongX ? 90 : 0, over = 0.45 + 0.25 * R(), snow = 0.27 + 0.16 * R();
  put('gable', [x, y, z], [dep + over * 2, h, len + over * 2], 'board', PLANKS[Math.floor(R() * 3)], t);
  put('gable', [x, y + snow, z], [dep + over * 2 - 0.34, h * (1 - 0.34 / dep), len + over * 2 - 0.2 - 0.5 * R()], 'snow', undefined, t);
}

/** a dwelling: a cellar or a sill of stone, walls of logs or boarded and painted, its windows and shutters on both long sides */
function house(x: number, z: number, len: number, dep: number, alongX: boolean, R: () => number, near = true): void {
  const foot = 0.35 + 0.7 * R(), tall = R() < 0.22, h = (tall ? 5.6 : 2.9) + 0.7 * R(), painted = R() < 0.4, wall = painted ? PAINT[Math.floor(R() * PAINT.length)]! : LOGS[Math.floor(R() * LOGS.length)]!;
  const box = (dx: number, y: number, dz: number, w: number, hh: number, d: number, m: FabricPart['material'], tint?: number): void => alongX ? put('box', [x + dx, y, z + dz], [w, hh, d], m, tint) : put('box', [x + dz, y, z + dx], [d, hh, w], m, tint);
  box(0, -0.02, 0, len, foot, dep, 'stone');
  box(0, foot - 0.02, 0, len - 0.12, h, dep - 0.12, painted ? 'board' : 'timber', wall);
  const top = foot + h, rh = dep * (0.36 + 0.16 * R());
  roof(x, top - 0.04, z, len, dep, rh, alongX, R);
  if (near) {
    const n = Math.max(2, Math.floor(len / 2.7)), step = len / n, door = Math.floor(R() * n), trim = painted ? 0xe6e0d0 : 0xb7ab98;
    for (const side of [-1, 1]) for (let f = 0; f < (tall ? 2 : 1); f++) for (let i = 0; i < n; i++) {
      const dx = -len / 2 + step * (i + 0.5) + 0.12 * (R() - 0.5), y = foot + 0.95 + f * 2.75;
      if (f === 0 && side > 0 && i === door) { box(dx, foot, side * dep / 2, 1.05, 2.05, 0.12, 'board', 0x4a3a2e); box(dx, 0, side * (dep / 2 + 0.6), 1.5, foot, 1.1, 'board', 0x8a7a66); continue; }
      if (R() < 0.07) continue;
      box(dx, y - 0.1, side * (dep / 2 - 0.05), 1.06, 1.42, 0.1, 'board', trim);
      box(dx, y, side * (dep / 2 - 0.02), 0.76, 1.2, 0.1, 'board', R() < 0.16 ? 0x6e5a48 : 0x20262c);           // a shutter closed, or a dark pane
    }
  }
  const pipes = 1 + Math.floor(R() * 2);
  for (let i = 0; i < pipes; i++) {
    const dx = (i ? 0.26 : -0.2) * len + (R() - 0.5), px = alongX ? x + dx : x + 0.5, pz = alongX ? z + 0.5 : z + dx, up = top + rh + 0.7 + 0.4 * R();
    put('box', [px, top, pz], [0.75, up - top, 0.62], 'brick'); put('box', [px, up, pz], [0.9, 0.12, 0.76], 'stone');
    if (R() < (near ? 0.62 : 0.4)) smoke.push([px, up + 0.2, pz]);
  }
}

/** a shed, a stable, a bath-house at the back of the plot */
function shed(x: number, z: number, len: number, dep: number, alongX: boolean, R: () => number): void {
  const h = 1.9 + 0.8 * R();
  put('box', alongX ? [x, -0.02, z] : [x, -0.02, z], alongX ? [len, h, dep] : [dep, h, len], 'timber', LOGS[Math.floor(R() * LOGS.length)]);
  roof(x, h - 0.04, z, len, dep, dep * 0.34, alongX, R);
  const side = R() < 0.5 ? 1 : -1;
  if (alongX) put('box', [x + (R() - 0.5) * len * 0.4, 0, z + side * dep / 2], [1.7, 1.75, 0.1], 'board', 0x5a4c40); else put('box', [x + side * dep / 2, 0, z + (R() - 0.5) * len * 0.4], [0.1, 1.75, 1.7], 'board', 0x5a4c40);
}

/** a fence of boards in spans, none quite like the next: a span leans, one is mended with new wood, one is missing */
function fence(x0: number, z0: number, x1: number, z1: number, R: () => number, gate = -1): void {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4.2)), turn = -Math.atan2(z1 - z0, x1 - x0) * 180 / Math.PI;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
    if (i === gate) { for (const s of [-1, 1]) { const k = s * L / n / 2 / L; put('box', [x + (x1 - x0) * k, 0, z + (z1 - z0) * k], [0.28, 2.7, 0.28], 'timber', 0x6d6258); } put('box', [x, 2.55, z], [L / n + 0.5, 0.22, 0.5], 'board', 0x75695c, turn); put('box', [x, 2.77, z], [L / n + 0.4, 0.14, 0.44], 'snow', undefined, turn); continue; }
    if (R() < 0.035) continue;
    const h = 1.65 + 0.35 * R();
    put('box', [x, -0.04, z], [L / n + 0.05, h, 0.09], 'board', R() < 0.1 ? 0xb09a78 : PLANKS[Math.floor(R() * 3)], turn + (R() - 0.5) * 1.6);
    put('box', [x, h - 0.05, z], [L / n, 0.07 + 0.05 * R(), 0.16], 'snow', undefined, turn);
  }
}

/* ———— the plots of the 2-я линия on both hands of ours: the house to the street, the gate beside it, the yard and its sheds behind ———— */
const R = rng(1752), BACK = -78;
function plot(x0: number, x1: number, front: number, back: number, s: 1 | -1): void {
  const w = x1 - x0, len = Math.min(w - 6, 11 + 9 * R()), dep = 7.5 + 2.5 * R(), left = R() < 0.5, cx = left ? x0 + len / 2 + 0.6 : x1 - len / 2 - 0.6, f = front - s * (dep / 2 + 0.4 * R());
  const empty = R() < 0.1;
  if (!empty) house(cx, f, len, dep, true, R);
  /* the street's side: a fence with its gate from the house to the neighbour */
  if (empty) fence(x0, front, x1, front, R); else if (left) fence(cx + len / 2, front - s * 0.6, x1, front - s * 0.6, R, 0); else fence(x0, front - s * 0.6, cx - len / 2, front - s * 0.6, R, 0);
  fence(x1, front, x1 + (R() - 0.5) * 2, back, R);
  const deep = Math.abs(front - back);
  if (!empty && deep > 24) {
    const m = 1 + Math.floor(R() * 3);
    for (let i = 0; i < m; i++) { const along = R() < 0.5, l = 5 + 6 * R(), d = 3.6 + 1.6 * R(), z = front - s * (18 + (deep - 26) * R()); shed(i % 2 ? x0 + 1 + (along ? l : d) / 2 : x1 - 1.4 - (along ? l : d) / 2, z, l, d, along, R); }
  }
}
for (let x = 48.6, i = 0; i < 6; i++) { const w = 19 + 11 * R(); plot(x, x + w, 31, BACK + 6 * R(), 1); x += w; }
for (let x = -48.6, i = 0; i < 6; i++) { const w = 19 + 11 * R(); plot(x - w, x, 31, BACK + 6 * R(), 1); x -= w; }
/* our own front beside the Bonov house: its neighbours of the same name stood in a group; we set one more to the line */
fence(-48, 30.8, -25.6, 30.8, R, 3); house(29, 26.4, 17, 8.4, true, R); fence(13.2, 30.6, 20.4, 30.6, R, 0); fence(37.6, 30.6, 48, 30.6, R);
/* the 3-я линия over the way */
for (let x = -205; x < 205;) { const w = 17 + 13 * R(); plot(x, x + w, 53, 88 + 8 * R(), -1); x += w; }
/* the plots of the 1-я линия: their backs to the garden, their houses to the next street; beyond it the Cadet corps' long wall and trees */
for (let x = -190; x < 200;) { const w = 20 + 12 * R(); plot(x, x + w, -124, BACK - 6 * R(), -1); x += w; }
for (let x = -190; x < 200; x += 60) fence(x, BACK - 1, x + 60, BACK - 1 + (R() - 0.5) * 2, R);
fence(-190, -146, 210, -146, R);
/* farther off only the outlines tell: rows along the lines, thinner towards the Malaya Neva and the forest's side */
for (const [z, a, b, dense] of [[-205, 20, 330, 0.85], [-262, 60, 330, 0.7], [128, -230, 260, 0.75], [176, -210, 250, 0.6], [236, -180, 230, 0.45], [31, 215, 420, 0.9], [31, -430, -215, 0.55], [53, 215, 420, 0.85], [53, -400, -215, 0.45], [-124, 205, 400, 0.85], [-124, -380, -195, 0.4]] as const)
  for (let x: number = a; x < b;) { const w = 18 + 14 * R(); if (R() < dense) { house(x + w / 2, z + (R() - 0.5) * 5, 9 + 9 * R(), 7 + 3 * R(), R() < 0.8, R, false); if (R() < 0.5) shed(x + w / 2 + 4, z + (z > 60 || (z < 0 && z > -150) ? 16 : -16) * (0.8 + 0.6 * R()), 5 + 4 * R(), 4, R() < 0.5, R); } x += w; }

/* ———— the town's marks over the roofs, at their true bearing and angle ———— */
const NORTH = 60;                       // the line runs to the Neva at about 150 degrees; the yard's +x looks along it
/** a far thing at bearing `b` (true) and `d` metres, drawn at `near` */
function far(b: number, d: number, near: number, build: (p: Put, s: number) => void): void {
  const a = (b - NORTH) * Math.PI / 180, s = near / d, cx = Math.sin(a) * near, cz = -Math.cos(a) * near;
  build((kind, at, size, material, tint, turn) => put(kind, [cx + at[0] * s, 12 + (at[1] - 12) * s, cz + at[2] * s], [size[0] * s, size[1] * s, size[2] * s], material, tint, turn), s);
}
far(108, 1270, 392, (p) => {             // the Kunstkamera: the tower burnt out above its second tier, no lantern and no sphere
  p('box', [0, 0, 0], [15, 17, 97], 'plaster', 0xbfc6c4); p('gable', [0, 17, -29], [16, 6, 38], 'snow'); p('gable', [0, 17, 29], [16, 6, 38], 'snow');
  p('box', [0, 0, 0], [17, 25, 17], 'plaster', 0xaeb0ab); p('cylinder', [0, 25, 0], [14, 9, 14], 'plaster', 0x7d7770); p('cylinder', [0, 34, 0], [11, 2.4, 11], 'timber', 0x3a332e);
  for (let i = 0; i < 6; i++) p('box', [Math.cos(i * 1.05) * 5, 36, Math.sin(i * 1.05) * 5], [0.9, 1 + (i * 7 % 4), 0.9], 'timber', 0x2f2a26);
});
far(112, 1000, 384, (p) => { for (let i = 0; i < 12; i++) { p('box', [(i - 5.5) * 32, 0, 0], [31, 14.5, 17], 'plaster', i % 2 ? 0xb98f7c : 0xc29a86); p('gable', [(i - 5.5) * 32, 14.5, 0], [18, 8, 31], 'snow', undefined, 90); } });
far(135, 1050, 372, (p) => { p('box', [0, 0, 0], [34, 14, 70], 'plaster', 0xcdb98a); p('gable', [0, 14, 0], [35, 10, 71], 'snow'); for (const z of [-26, 26]) { p('box', [0, 0, z], [37, 17, 14], 'plaster', 0xcdb98a); p('pyramid', [0, 17, z], [37, 8, 14], 'snow'); } });
far(73, 1950, 410, (p) => {              // the bell tower of Peter and Paul: the spire of 1733, before the lightning of 30 April 1756
  p('box', [0, 0, 0], [60, 17, 28], 'plaster', 0xd2c7a6); p('box', [-26, 0, 0], [17, 30, 17], 'plaster', 0xd2c7a6); p('box', [-26, 30, 0], [13, 14, 13], 'plaster', 0xd2c7a6); p('box', [-26, 44, 0], [9, 12, 9], 'plaster', 0xcfc09a);
  p('dome', [-26, 56, 0], [9, 5, 9], 'copper', 0xd9b65c); p('cone', [-26, 60, 0], [5, 46, 5], 'copper', 0xe0bd62);
});
far(120, 1650, 402, (p) => {             // the Admiralty across the river: Korobov's tower and its spire
  p('box', [0, 0, 0], [16, 9, 300], 'plaster', 0xcab98f); p('gable', [0, 9, 0], [17, 5, 300], 'snow'); p('box', [0, 0, 0], [15, 26, 15], 'plaster', 0xd2c7a6); p('box', [0, 26, 0], [10, 14, 10], 'plaster', 0xd2c7a6);
  p('dome', [0, 40, 0], [10, 5, 10], 'copper', 0xd9b65c); p('cone', [0, 44, 0], [4.4, 28, 4.4], 'copper', 0xe0bd62);
});

/* the Bonov house and the shed roofs of our yard lie under the same snow; paths are trodden from door to door */
put('gable', [-6, 5.36, 22], [17.1, 3.5, 37.1], 'snow', undefined, 90);
function path(pts: [number, number][], wide: number, prints: number): void {
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1]!, [bx, bz] = pts[i]!, L = Math.hypot(bx - ax, bz - az), dir = Math.atan2(bx - ax, bz - az), n = Math.round(L * prints);
    for (let k = 0; k < n; k++) {
      const u = (k + R()) / n, side = (k % 2 ? 1 : -1) * (0.09 + 0.05 * R()) + (R() - 0.5) * wide, wob = 0.5 * Math.sin(u * L * 0.35 + i);
const px = ax + (bx - ax) * u + Math.cos(dir) * (side + wob), pz = az + (bz - az) * u - Math.sin(dir) * (side + wob), a = dir + (R() - 0.5) * 0.4, y = -0.0165 + 0.0008 * R(), dark = R() < 0.4 ? 0xc6cfd8 : 0xd0d7de;
      /* the sole and the heel of a boot */
      put('box', [px + Math.sin(a) * 0.045, y, pz + Math.cos(a) * 0.045], [0.088, 0.01, 0.15], 'snow', dark, a * 180 / Math.PI); put('box', [px - Math.sin(a) * 0.082, y, pz - Math.cos(a) * 0.082], [0.066, 0.01, 0.07], 'snow', dark, a * 180 / Math.PI);
    }
  }
}
path([[-3.4, 6.2], [-4.4, 9.6], [-7.4, 13.0]], 0.55, 12); path([[-4.4, 9.6], [-15, 10.6], [-26.4, 11.6], [-31, 18], [-34.5, 30]], 0.6, 9); path([[-3.4, 6.2], [-9.6, 5.6], [-10.4, -6], [-9, -16]], 0.2, 3.2);
/* the sledge that brings the wood: two runners from the gate to the door and out again, and along the street many of them */
function runners(pts: [number, number][], tint: number): void {
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1]!, [bx, bz] = pts[i]!, L = Math.hypot(bx - ax, bz - az), d = Math.atan2(bx - ax, bz - az);
    for (const s of [-0.42, 0.42]) put('box', [(ax + bx) / 2 + Math.cos(d) * s, -0.0162, (az + bz) / 2 - Math.sin(d) * s], [0.09, 0.008, L + 0.05], 'snow', tint, d * 180 / Math.PI); }
}
const curve = (a: [number, number], b: [number, number], c: [number, number], n = 9): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [a[0] * v * v + 2 * b[0] * u * v + c[0] * u * u, a[1] * v * v + 2 * b[1] * u * v + c[1] * u * u]; });
runners(curve([-34, 36], [-33, 12], [-15.5, 11.6]), 0xc9d1da); runners(curve([-35.2, 36], [-37, 8], [-13, 12.6]), 0xccd4dc);
for (let i = 0; i < 7; i++) { const z = 37 + i * 1.15 + R(); runners(Array.from({ length: 15 }, (_, k): [number, number] => [-210 + k * 30, z + 0.8 * Math.sin(k * 0.9 + i)]), i % 3 ? 0xc3cbd3 : 0xb9bfc4); }
/* what the wind and the shovel have heaped: along the fences, by the house, on the garden's beds */
const heap = (x: number, z: number, w: number, h: number, d: number, turn = 0): void => put('mound', [x, -0.022, z], [w, h, d], 'snow', undefined, turn);
for (let i = 0; i < 22; i++) heap(-45 + i * 4.3 + 2.6 * R(), -29.5 + 0.8 * R(), 5 + 9 * R(), 0.25 + 0.65 * R() ** 1.5, 2.4 + 2.8 * R(), (R() - 0.5) * 14);
for (let i = 0; i < 6; i++) { heap(47 - 0.4 * R(), -26 + i * 8.5 + 2 * R(), 2.4 + R(), 0.45 + 0.5 * R(), 7 + 4 * R()); heap(-47 + 0.4 * R(), -24 + i * 8 + 2 * R(), 2.4 + R(), 0.4 + 0.6 * R(), 7 + 4 * R()); }
/* what was thrown off the paths with a shovel lies in lumps along them, none of one size */
const bank = (pts: [number, number][], thick: number): void => {
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1]!, [bx, bz] = pts[i]!, L = Math.hypot(bx - ax, bz - az), n = Math.round(L * 1.7);
    for (let k = 0; k < n; k++) { const u = (k + R()) / n, w = (1.3 + 1.2 * R()) * thick; put('mound', [ax + (bx - ax) * u + (R() - 0.5) * 0.7 * thick, -0.022, az + (bz - az) * u + (R() - 0.5) * 0.7 * thick], [w, (0.1 + 0.17 * R()) * thick, w * (0.55 + 0.45 * R())], 'snow', undefined, R() * 180); } }
};
bank([[-1.9, 6.5], [-2.6, 8.7], [-4.6, 11.2]], 1); bank([[-5.1, 6.6], [-6.2, 8.4], [-12, 9.6], [-22, 10.4]], 0.9); bank([[-8.6, 12.6], [-15, 12.9], [-25.4, 13]], 1.05);
/* the roof of the laboratory: the hearth burns under it every day, so round the chimney and down from it the snow has thawed to the iron, and
   elsewhere it lies thin and ragged (ours: that the roof thawed over the fire no source tells) */
{
  const half = 7.42, rise = 2.4, tilt = Math.atan2(rise, half), run = Math.hypot(half, rise), step = 0.13;
  const slab = (side: 1 | -1, z: number, s0: number, s1: number, t: number): void => {      // s: metres down the slope from the ridge
    const L = s1 - s0, m = (s0 + s1) / 2; if (L < 0.12) return;
    const x = side * m * Math.cos(tilt), y = 5.4 + rise - m * Math.sin(tilt);                  // the slope under the slab's middle
    parts.push({ kind: 'box', at: [x, y - 0.02, z], size: [L, t, step], material: 'snow', roll: -side * tilt * 180 / Math.PI });
  };
  let a = 0, b = 0;
  for (let z = -5.62; z < 5.62; z += step) {
    a = a * 0.86 + (R() - 0.5) * 0.34; b = b * 0.9 + (R() - 0.5) * 0.28;
    const t = 0.13 + 0.04 * Math.sin(z * 0.9), eave = run - 0.12 - 0.35 * Math.abs(b) - 0.05 * R(), up = 1.98 / Math.cos(tilt);
    const ring = 1.9 + 0.5 * a, near = ring * ring - z * z, r = near > 0 ? Math.sqrt(near) : 0, w = (z + 0.25) / (0.75 + 0.35 * Math.abs(a));
    /* the thaw water runs down to the eave: a tongue of bare iron, narrower the lower it goes */
    const down = up + r * 1.15 + 5.6 * Math.exp(-w * w) + 0.7 * Math.abs(b);
    /* over the ridge the bare place shows a little on the far slope too */
    slab(1, z, Math.max(0, r - up), eave, t);
    if (!r) slab(-1, z, 0, eave, t); else { slab(-1, z, 0, up - r, t); slab(-1, z, down, eave, t); }
  }
}
for (let i = 0; i < 6; i++) put('box', [16 + (i % 3) * 5.2, 0.28, -14 + Math.floor(i / 3) * 6], [3.45 - 0.2 * R(), 0.1 + 0.08 * R(), 4.05 - 0.25 * R()], 'snow', undefined, (R() - 0.5) * 2);
for (let i = 0; i < 26; i++) { const b = Math.floor(R() * 6); put('box', [16 + (b % 3) * 5.2 + (R() - 0.5) * 3, 0.2, -14 + Math.floor(b / 3) * 6 + (R() - 0.5) * 3.6], [0.035, 0.7 + 0.5 * R(), 0.035], 'board', 0x5e5144, 40 * R()); }
path([[-10, -9], [10, -10.4], [16, -10.8], [33, -11]], 0.2, 2.6); path([[-15, 10.8], [-30, 2], [-41, -12]], 0.15, 2.4);

export const QUARTER_PARTS: readonly FabricPart[] = parts;
export const QUARTER_SMOKE: readonly [number, number, number][] = smoke;
const ours = (text: string, basis: string): Grove['note'] => ({ text, provenance: [], evidence: 'reconstruction', basis });
const TREES = ours('Деревья в садах за заборами.', 'Какие деревья росли на соседних дворах, источника не нашли; липа, берёза и яблоня обычны для петербургских садов.');
export const QUARTER_GROVES: Grove[] = [
  { tree: 'birch', area: { bounds: [-46, 46, -28, -24], count: 6, seed: 5 }, height: 7.5, note: ours('Молодые берёзы вдоль забора Ботанического сада.', 'Сад Академии был здесь; что где росло зимой 1752 года, не установлено.') },
  { tree: 'apple', area: { bounds: [-150, 160, -76, -40], count: 34, seed: 7 }, note: TREES },
  { tree: 'birch', area: { bounds: [-190, 200, -112, -34], count: 30, seed: 11 }, height: 11, note: TREES },
  { tree: 'birch', area: { bounds: [52, 200, -30, 18], count: 9, seed: 12 }, height: 10, note: TREES }, { tree: 'birch', area: { bounds: [-200, -52, -30, 18], count: 12, seed: 13 }, height: 11, note: TREES },
  { tree: 'lime', area: { bounds: [-170, 210, -200, -152], count: 60, seed: 17 }, height: 12, note: ours('Сад Кадетского корпуса за 1-й линией.', 'Меншиков сад перешёл к корпусу; рисунок посадок наш.') },
  { tree: 'spruce', area: { bounds: [-420, -230, -140, 120], count: 70, seed: 23 }, height: 13, note: ours('Лес ближе к Малой Неве.', 'Незастроенные места острова оставались под лесом и болотом; граница леса зимой 1752 года наша.') },
];
export const QUARTER_ROADS: Road[] = [];
