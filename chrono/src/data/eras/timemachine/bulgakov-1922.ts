/* Большая Садовая, 10, квартира 50: ещё одно пространство сцены «Сухаревка» (sukharevka-1922.ts; BOARD H-21). От башни до дома — та же Садовая и тот же
   трамвай «Б». Здесь с осени 1921 года в комнате зятя, А. М. Земского, жили М. А. Булгаков и его первая жена Татьяна Лаппа.

   Прочитано 24 декабря 2026 года: письма Булгакова родным 1921—1922 годов — Собр. соч. в 5 т., т. 5 (М.: Худож. лит., 1990), с. 399—413; фельетон
   «Самогонное озеро» (газ. «Накануне», 29 июля 1923) и рассказ «Воспоминание…» («Железнодорожник», 1924, № 1—2) — т. 2 (1989), с. 320—325, 378—382;
   комментарий к ним с рассказами Т. Н. Лаппа о соседях (по М. О. Чудаковой) — т. 2, с. 724, 728—729, 732; В. А. Левшин, «Садовая 302-бис» — Воспоминания о
   Михаиле Булгакове (М.: Сов. писатель, 1988), с. 183—185: пятый этаж шестого подъезда, прихожая, коридор, комната слева от входа в коридор.
   Известно: окна комнат по эту сторону коридора — во двор; рядом с Булгаковыми пекарь; кухня — посредине другой стороны, у кухни вдова Горячева с сыном
   Мишкой; уборная испорчена, умывальник ночью течёт на пол, печка — маленькая, железная, на потолке копоть и трещины.
   План, размеры, мебель и её места — наши. Час сцены — летнее утро: печь не топят для тепла, на ней готовят. */
import type { FabricPart, Figure, RoomItem, RoomSpace, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance, SourceRecord } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: Provenance['certainty'] = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
const LETTER = (page: string): Provenance => at('bulgakov5', `с. ${page}`), STORY = (page: string): Provenance => at('bulgakov2', `с. ${page}`), LEVSHIN = (page: string): Provenance => at('bulgakovvosp', `с. ${page}`);
const LAKE = 'фельетона М. А. Булгакова «Самогонное озеро» (1923)';

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: FabricPart['material'], tint?: number, extra: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], material, ...(tint === undefined ? {} : { tint }), ...extra });
const thing = (x: number, z: number, w: number, d: number, y0: number, y1: number, material: FabricPart['material'], tint: number, turn = 0): FabricPart =>
  ({ kind: 'box', at: [x, y0, z], size: [w, y1 - y0, d], material, tint, turn });
const rod = (x: number, y: number, z: number, d: number, h: number, material: FabricPart['material'], tint: number): FabricPart => ({ kind: 'cylinder', at: [x, y, z], size: [d, h, d], material, tint });
/** a rod lying along x or z, its middle at the point */
const lying = (x: number, y: number, z: number, d: number, l: number, along: 'x' | 'z', material: FabricPart['material'], tint: number): FabricPart =>
  ({ kind: 'cylinder', at: [x, y - l / 2, z], size: [d, l, d], material, tint, roll: 90, turn: along === 'x' ? 0 : 90 });
const lot = (n: number): number => { const v = Math.sin(n * 78.233 + 11.3) * 43758.5453; return v - Math.floor(v); };

/* ———— the flat, built apart: a hall and a corridor along x, the rooms to the yard on its north, the kitchen in the middle of its south ———— */
const U = 240, H = 3.15, W = 0.14, C0 = -0.8, C1 = 0.8, END = U + 11;
const ROOM = { x0: U + 4.2, x1: U + 7.7, z0: -6.3, z1: C0 - W }, KITCHEN = { x0: U + 4, x1: U + 8, z0: C1 + W, z1: 4.7 }, HALL = { x1: U + 3, z1: 2.5 };
const DOOR = { x0: U + 4.55, x1: U + 5.55 }, WAY = { x0: U + 5.4, x1: U + 6.5 }, WIN = { x: U + 5.95, half: 0.56, y0: 0.86, y1: 2.55 };
const PAPERED = 0x9a8f74, WASH = 0x8f8b78, OIL = 0x4e5a4c, WHITE = 0xb9b19c, CEIL = 0x97907c, OLD = 0x6a5138, DARK = 0x2c211a, IRON = 0x2a2826, FLOOR = 0x6e5638;
const S = { soiled: 0.7 }, SS = { soiled: 0.95 };

const table = (x: number, z: number, w: number, d: number, h: number, top: number, turn = 0): FabricPart[] => {
  const c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180);
  return [thing(x, z, w, d, h - 0.035, h, 'timber', top, turn), thing(x, z, w - 0.1, d - 0.1, h - 0.13, h - 0.035, 'timber', DARK, turn),
    ...[-1, 1].flatMap((a) => [-1, 1].map((b) => { const dx = a * (w / 2 - 0.06), dz = b * (d / 2 - 0.06); return thing(x + dx * c + dz * s, z - dx * s + dz * c, 0.05, 0.05, 0, h - 0.035, 'timber', DARK, turn); }))];
};
/** a panelled door in its frame, shut, across the corridor's wall; a scrap of paper pinned to it */
const shut = (x: number, north: boolean, note = true): FabricPart[] => {
  const z = north ? C0 - 0.03 : C1 + 0.03, f = north ? 1 : -1, t = (d: number): [number, number] => (north ? [z, z + f * d] : [z + f * d, z]);
  const [a0, a1] = t(0.05), [b0, b1] = t(0.065);
  return [box(x - 0.52, x + 0.52, 0, 2.28, a0, a1, 'plaster', 0x8a8470), box(x - 0.42, x + 0.42, 0.02, 2.18, b0, b1, 'plaster', 0x7a7462), ...[[0.2, 0.85], [1.05, 1.95]].flatMap(([y0, y1]) => [-0.2, 0.2].map((d) => box(x + d - 0.14, x + d + 0.14, y0!, y1!, ...t(0.075), 'plaster', 0x857f6c))),
    rod(x + 0.34, 1.0, z + f * 0.085, 0.045, 0.05, 'bronze', 0x8a7440), ...(note ? [box(x - 0.09, x + 0.05, 1.5, 1.68, ...t(0.08), 'plaster', 0xcfc4a4)] : [])];
};
/** a Primus: the brass tank on three legs, the burner, the rest; what stands on it */
const primus = (x: number, z: number, y: number, pan?: number): FabricPart[] => [rod(x, y + 0.035, z, 0.17, 0.07, 'gilt', 0x8f7638), rod(x, y + 0.105, z, 0.035, 0.07, 'gilt', 0x7a6430), rod(x, y + 0.165, z, 0.07, 0.025, 'iron', 0x3a3632),
  ...[0, 1, 2].map((i) => rod(x + 0.075 * Math.cos(i * 2.1), y, z + 0.075 * Math.sin(i * 2.1), 0.009, 0.22, 'iron', IRON)), rod(x, y + 0.218, z, 0.19, 0.006, 'iron', IRON),
  ...(pan === undefined ? [] : [rod(x, y + 0.224, z, 0.21, 0.13, 'iron', pan), rod(x, y + 0.354, z, 0.215, 0.012, 'iron', 0x3a3834), rod(x, y + 0.366, z, 0.03, 0.02, 'timber', DARK)])];
/** split logs in a heap against a wall, along z */
const wood = (x: number, z: number, n: number, seed: number): FabricPart[] => Array.from({ length: n }, (_, i): FabricPart => { const row = Math.floor(i / 4), d = 0.075 + 0.03 * lot(i + seed); return lying(x + (i % 4) * 0.1 + (row % 2) * 0.05, 0.05 + row * 0.088, z + 0.05 * lot(i * 3 + seed), d, 0.4, 'z', 'timber', [0x7a5c3c, 0x8a6a48, 0x5e4630, 0x9a7a54][Math.floor(lot(i * 7 + seed) * 4)]!); });

const PAPER = 0xd6ccb0, DESK: [number, number] = [U + 5.95, -5.72], STOVE: [number, number] = [U + 7.2, -2.15], SOFA: [number, number] = [U + 4.66, -3.75];

export const BUL_FABRIC: FabricPart[] = [
  /* the shell: floors, ceilings, walls */
  box(U - W, END + W, -0.08, 0.02, ROOM.z0 - 0.4, KITCHEN.z1 + 0.4, 'board', FLOOR, S), box(U - W, END + W, H, H + 0.25, ROOM.z0 - 0.4, KITCHEN.z1 + 0.4, 'plaster', CEIL, SS),
  box(U - W, U, 0, H, C0 - W, HALL.z1 + W, 'plaster', WASH, S), box(END, END + W, 0, H, C0 - W, C1 + W, 'plaster', WASH, S), box(HALL.x1, HALL.x1 + W, 0, H, C1, HALL.z1, 'plaster', WASH, S), box(U, HALL.x1 + W, 0, H, HALL.z1, HALL.z1 + W, 'plaster', WASH, S),
  /* the corridor's two walls with their openings, oil paint to the shoulder */
  box(U, DOOR.x0, 0, H, C0 - W, C0, 'plaster', WASH, S), box(DOOR.x1, END, 0, H, C0 - W, C0, 'plaster', WASH, S), box(DOOR.x0, DOOR.x1, 2.2, H, C0 - W, C0, 'plaster', WASH, S),
  box(HALL.x1, WAY.x0, 0, H, C1, C1 + W, 'plaster', WASH, S), box(WAY.x1, END, 0, H, C1, C1 + W, 'plaster', WASH, S), box(WAY.x0, WAY.x1, 2.3, H, C1, C1 + W, 'plaster', WASH, S),
  ...[[U, DOOR.x0 - 0.08, C0, C0 + 0.012], [DOOR.x1 + 0.08, END, C0, C0 + 0.012], [HALL.x1, WAY.x0, C1 - 0.012, C1], [WAY.x1, END, C1 - 0.012, C1]].map(([a, b, c, d]) => box(a!, b!, 0, 1.5, c!, d!, 'plaster', OIL, S)),
  /* the room's own walls: paper gone brown, the window to the yard, the door standing open into the room */
  box(ROOM.x0 - W, ROOM.x0, 0, H, ROOM.z0, ROOM.z1, 'paper-stripe', PAPERED, S), box(ROOM.x1, ROOM.x1 + W, 0, H, ROOM.z0, ROOM.z1, 'paper-stripe', PAPERED, SS),
  box(ROOM.x0, DOOR.x0, 0, H, ROOM.z1 - 0.012, ROOM.z1, 'paper-stripe', PAPERED, S), box(DOOR.x1, ROOM.x1, 0, H, ROOM.z1 - 0.012, ROOM.z1, 'paper-stripe', PAPERED, SS), box(DOOR.x0, DOOR.x1, 2.2, H, ROOM.z1 - 0.012, ROOM.z1, 'paper-stripe', PAPERED, S),
  box(ROOM.x0 - W, WIN.x - WIN.half, 0, H, ROOM.z0 - 0.36, ROOM.z0, 'paper-stripe', PAPERED, S), box(WIN.x + WIN.half, ROOM.x1 + W, 0, H, ROOM.z0 - 0.36, ROOM.z0, 'paper-stripe', PAPERED, S),
  box(WIN.x - WIN.half, WIN.x + WIN.half, 0, WIN.y0, ROOM.z0 - 0.36, ROOM.z0, 'paper-stripe', PAPERED, S), box(WIN.x - WIN.half, WIN.x + WIN.half, WIN.y1, H, ROOM.z0 - 0.36, ROOM.z0, 'paper-stripe', PAPERED, S),
  box(WIN.x - WIN.half, WIN.x + WIN.half, WIN.y0, WIN.y1, ROOM.z0 - 0.3, ROOM.z0 - 0.29, 'glass', undefined, { glow: 0.95 }), ...[-WIN.half + 0.03, 0, WIN.half - 0.03].map((d) => box(WIN.x + d - 0.03, WIN.x + d + 0.03, WIN.y0, WIN.y1, ROOM.z0 - 0.3, ROOM.z0 - 0.24, 'plaster', WHITE)),
  ...[WIN.y0, 1.98, WIN.y1 - 0.06].map((y) => box(WIN.x - WIN.half, WIN.x + WIN.half, y, y + 0.06, ROOM.z0 - 0.3, ROOM.z0 - 0.24, 'plaster', WHITE)), box(WIN.x - WIN.half - 0.06, WIN.x + WIN.half + 0.06, WIN.y0 - 0.045, WIN.y0, ROOM.z0 - 0.24, ROOM.z0 + 0.1, 'plaster', WHITE),
  ...[-1, 1].map((k) => box(Math.min(WIN.x + k * WIN.half, WIN.x + k * (WIN.half + 0.07)), Math.max(WIN.x + k * WIN.half, WIN.x + k * (WIN.half + 0.07)), WIN.y0, WIN.y1 + 0.07, ROOM.z0, ROOM.z0 + 0.03, 'plaster', WHITE)),
  thing(DOOR.x0 - 0.04, ROOM.z1 - 0.5, 0.045, 0.96, 0.02, 2.17, 'plaster', 0x857f6c), ...[DOOR.x0 - 0.05, DOOR.x1].map((x) => box(x, x + 0.05, 0, 2.24, C0 - W - 0.02, C0 + 0.02, 'plaster', 0x8a8470)), box(DOOR.x0 - 0.05, DOOR.x1 + 0.05, 2.2, 2.27, C0 - W - 0.02, C0 + 0.02, 'plaster', 0x8a8470),
  /* the ceiling as the story has it: low light, soot, a crack, black festoons of cobweb; the stain of the rain that fell from it at Christmas */
  ...[[0, 0], [0.5, 0.2], [0.9, 0.12], [1.35, 0.4], [1.8, 0.34], [2.3, 0.62]].slice(1).map(([a, b], i, all): FabricPart => { const [p, q] = i ? all[i - 1]! : [0, 0]; const dx = a! - p!, dz = b! - q!; return thing(ROOM.x0 + 0.5 + (a! + p!) / 2, -3.9 + (b! + q!) / 2, Math.hypot(dx, dz) + 0.01, 0.012, H - 0.006, H - 0.002, 'plaster', 0x1c1814, (-Math.atan2(dz, dx) * 180) / Math.PI); }),
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => rod(U + 6.6 + 0.34 * Math.cos(i * 0.95) * (0.6 + 0.5 * lot(i)), H - 0.004 - i * 0.0004, -4.6 + 0.3 * Math.sin(i * 0.95), 0.62 - 0.05 * i, 0.0035, 'plaster', i % 2 ? 0x6e6248 : 0x7a6e54)),
  ...[[ROOM.x0 + 0.02, ROOM.z0 + 0.02], [ROOM.x1 - 0.02, ROOM.z0 + 0.02], [ROOM.x1 - 0.02, ROOM.z1 - 0.04]].flatMap(([x, z], c) => [0, 1, 2, 3, 4].map((i): FabricPart => ({ kind: 'cylinder', at: [x! + (x! < U + 6 ? 1 : -1) * 0.09 * i, H - 0.1 - 0.05 * Math.sin(i * 0.8 + c), z! + (z! < -3 ? 1 : -1) * (0.3 - 0.06 * i)], size: [0.004, 0.1 + 0.05 * Math.sin(i * 0.8 + c), 0.004], material: 'cloth', tint: 0x15120f }))),

  /* ———— the writing table at the window: cloth of ink stains, newspapers under the elbow, a glass, a saucer of ends ———— */
  ...table(...DESK, 1.2, 0.68, 0.76, OLD), thing(DESK[0] + 0.02, DESK[1] + 0.02, 0.72, 0.5, 0.761, 0.765, 'cloth', 0x2f4a3a, 1), thing(DESK[0] - 0.42, DESK[1] - 0.1, 0.27, 0.37, 0.762, 0.79, 'plaster', PAPER, 7), thing(DESK[0] - 0.41, DESK[1] - 0.09, 0.26, 0.36, 0.79, 0.806, 'plaster', 0xc6ba9a, -4),
  rod(DESK[0] + 0.47, 0.76, DESK[1] + 0.12, 0.064, 0.072, 'gilt', 0x5a2e12), rod(DESK[0] + 0.47, 0.832, DESK[1] + 0.12, 0.066, 0.026, 'ice', 0x9aa49a), rod(DESK[0] + 0.33, 0.76, DESK[1] + 0.24, 0.11, 0.014, 'plaster', 0xd8d0bc), ...[0, 1, 2, 3].map((i) => lying(DESK[0] + 0.32 + 0.02 * i, 0.781, DESK[1] + 0.22 + 0.014 * i, 0.008, 0.026, i % 2 ? 'x' : 'z', 'plaster', 0xd9cfb4)),
  rod(DESK[0] + 0.2, 0.765, DESK[1] - 0.22, 0.06, 0.045, 'plaster', 0x1a1c26), rod(DESK[0] + 0.2, 0.81, DESK[1] - 0.22, 0.036, 0.008, 'plaster', 0x08080c),
  /* the armchair and the sofa are furniture of the scene (BUL_CLUTTER); here the grey blanket, the flat pillow: where they sleep */
  { kind: 'dome', at: [SOFA[0] + 0.05, 0.455, SOFA[1] + 0.3], size: [0.52, 0.045, 0.9], material: 'cloth', tint: 0x6a6a64 }, thing(SOFA[0] + 0.06, SOFA[1] + 0.26, 0.6, 1.12, 0.44, 0.468, 'cloth', 0x6a6a64, 2), { kind: 'dome', at: [SOFA[0] + 0.06, 0.44, SOFA[1] - 0.66], size: [0.5, 0.17, 0.42], material: 'cloth', tint: 0xb8b09c },
  /* the shelf of books bought one by one, over the sofa's head; the small suitcase that was all their goods stands under the table */
  thing(ROOM.x0 + 0.13, -5.35, 0.24, 1.1, 1.4, 1.425, 'timber', OLD), ...[-0.4, 0.4].map((d) => thing(ROOM.x0 + 0.1, -5.35 + d, 0.18, 0.025, 1.22, 1.4, 'timber', OLD)),
  ...Array.from({ length: 15 }, (_, i): FabricPart => thing(ROOM.x0 + 0.115, -5.82 + i * 0.047, 0.15 + 0.02 * lot(i), 0.022 + 0.018 * lot(i + 30), 1.425, 1.6 + 0.07 * lot(i + 60), 'plaster', [0x4a2a22, 0x2f3a44, 0x6a5a3a, 0x3a4636, 0x7a6a50, 0x2a2624][Math.floor(lot(i + 90) * 6)]!)),
  thing(U + 4.55, -5.55, 0.34, 0.56, 0, 0.17, 'cloth', 0x5a4430), ...[-0.18, 0.18].map((d) => thing(U + 4.55, -5.55 + d, 0.35, 0.03, 0, 0.175, 'cloth', 0x3a2a1c)),
  /* the wall by the door: nails, two thin overcoats and the sheepskin; the dresser that is a crate; a washbasin and a jug, for the tap is dry by day */
  thing(ROOM.x1 - 0.24, -3.4, 0.42, 0.92, 0, 0.72, 'board', 0x7a6242), ...[0.24, 0.48].map((y) => thing(ROOM.x1 - 0.455, -3.4, 0.012, 0.9, y, y + 0.02, 'timber', DARK)),
  /* the little iron stove on a sheet of iron, its elbowed pipe to the flue, the wood they saved log by log, the sack of potatoes */
  thing(...STOVE, 0.62, 0.62, 0.02, 0.026, 'iron', 0x4a4744), rod(STOVE[0], 0.13, STOVE[1], 0.36, 0.46, 'iron', 0x34302c), rod(STOVE[0], 0.59, STOVE[1], 0.4, 0.018, 'iron', 0x3e3a36), ...[0, 1, 2].map((i) => rod(STOVE[0] + 0.13 * Math.cos(i * 2.1 + 0.5), 0.026, STOVE[1] + 0.13 * Math.sin(i * 2.1 + 0.5), 0.028, 0.11, 'iron', IRON)),
  thing(STOVE[0] - 0.185, STOVE[1], 0.02, 0.17, 0.22, 0.38, 'iron', 0x24211e), rod(STOVE[0] + 0.1, 0.6, STOVE[1] - 0.06, 0.11, 1.75, 'iron', 0x3a3632), lying(STOVE[0] + 0.28, 2.33, STOVE[1] - 0.06, 0.11, 0.44, 'x', 'iron', 0x3a3632), rod(STOVE[0] + 0.1, 1.35, STOVE[1] - 0.06, 0.122, 0.03, 'iron', 0x2a2724),
  rod(STOVE[0] - 0.06, 0.608, STOVE[1] + 0.04, 0.22, 0.13, 'iron', 0x3f4a44), rod(STOVE[0] - 0.06, 0.72, STOVE[1] + 0.04, 0.2, 0.012, 'plaster', 0xa89464), ...wood(U + 6.85, -1.42, 11, 5),
  { kind: 'mound', at: [U + 6.45, 0.02, -1.28], size: [0.42, 0.44, 0.36], material: 'cloth', tint: 0x7d6d50 }, ...[0, 1, 2, 3, 4].map((i): FabricPart => ({ kind: 'dome', at: [U + 6.28 - 0.07 * i * lot(i), 0.02, -1.5 - 0.08 * lot(i + 9) + 0.05 * i], size: [0.075, 0.05, 0.06], material: 'plaster', tint: i % 2 ? 0x7a6040 : 0x8a7050 })),
  /* a wire to the bulb under the ceiling, bare; a line with two towels */
  rod(U + 5.9, 2.45, -3.4, 0.008, 0.7, 'cloth', 0x1a1614), rod(U + 5.9, 2.36, -3.4, 0.045, 0.09, 'bronze', 0x6a5a34), { kind: 'dome', at: [U + 5.9, 2.28, -3.4], size: [0.062, 0.05, 0.062], material: 'glass', glow: 0.35 }, rod(U + 5.9, 2.3, -3.4, 0.058, 0.06, 'ice', 0xc8c4b0),

  /* ———— the hall and the corridor: the entrance, the shut doors of the others, their trunks, tubs and coats; one bulb ———— */
  box(U, U + 0.05, 0, 2.3, -0.62, 0.38, 'timber', 0x4a3a2c), box(U + 0.05, U + 0.065, 0.1, 1.0, -0.5, 0.26, 'timber', 0x54422f), box(U + 0.05, U + 0.065, 1.15, 2.15, -0.5, 0.26, 'timber', 0x54422f), rod(U + 0.09, 1.02, 0.28, 0.05, 0.06, 'bronze', 0x9a8450), box(U + 0.065, U + 0.09, 1.3, 1.36, 0.16, 0.34, 'iron', 0x5a5650),
  ...shut(U + 2.2, true), ...shut(U + 8.7, true), ...shut(U + 10.2, true, false), ...shut(U + 3.75, false), ...shut(U + 9.1, false),
  box(END - 0.05, END - 0.02, 0, 2.15, -0.42, 0.42, 'plaster', 0x857f6c), box(END - 0.055, END - 0.05, 1.35, 1.6, -0.17, 0.17, 'plaster', PAPER),
  thing(U + 0.95, HALL.z1 - 0.32, 1.1, 0.52, 0, 0.5, 'board', 0x5a4632), ...[-0.4, 0, 0.4].map((d) => thing(U + 0.95 + d, HALL.z1 - 0.32, 0.05, 0.53, 0, 0.505, 'iron', IRON)), thing(U + 0.85, HALL.z1 - 0.32, 0.6, 0.38, 0.505, 0.74, 'cloth', 0x6a5a3e, 6), thing(U + 2.35, HALL.z1 - 0.26, 0.86, 0.42, 0, 1.75, 'timber', 0x3e2e20), box(U + 2.0, U + 2.72, 0.95, 1.7, HALL.z1 - 0.485, HALL.z1 - 0.475, 'ice', 0x8a9490),
  ...wood(U + 7.3, 0.55, 8, 40).map((p): FabricPart => ({ ...p, at: [p.at[0] + 0.05, p.at[1], 0.62] })), rod(U + 9.95, 0, 0.5, 0.52, 0.34, 'iron', 0x7a7a74), rod(U + 9.95, 0.335, 0.5, 0.47, 0.012, 'plaster', 0x3a3a38), thing(U + 1.2, C0 + 0.13, 0.5, 0.22, 0, 0.62, 'board', 0x7a6446),
  rod(U + 4.2, 2.62, 0, 0.008, 0.53, 'cloth', 0x1a1614), rod(U + 4.2, 2.54, 0, 0.045, 0.09, 'bronze', 0x6a5a34), rod(U + 4.2, 2.47, 0, 0.058, 0.07, 'glass', 0xffe0a0), ...[C0 + 0.02, C1 - 0.02].map((z) => box(U, END, 2.72, 2.726, z - 0.004, z + 0.004, 'cloth', 0x1a1614)),

  /* ———— the kitchen: the cold range under everybody's Primuses, a table to a family, the sink that drips at night, washing on a line ———— */
  box(KITCHEN.x0 - W, KITCHEN.x0, 0, H, KITCHEN.z0, KITCHEN.z1, 'plaster', WHITE, SS), box(KITCHEN.x1, KITCHEN.x1 + W, 0, H, KITCHEN.z0, KITCHEN.z1, 'plaster', WHITE, SS), box(KITCHEN.x0, WAY.x0, 0, H, KITCHEN.z0, KITCHEN.z0 + 0.012, 'plaster', WHITE, SS), box(WAY.x1, KITCHEN.x1, 0, H, KITCHEN.z0, KITCHEN.z0 + 0.012, 'plaster', WHITE, SS),
  box(KITCHEN.x0 - W, U + 5.45, 0, H, KITCHEN.z1, KITCHEN.z1 + 0.3, 'plaster', WHITE, S), box(U + 6.55, KITCHEN.x1 + W, 0, H, KITCHEN.z1, KITCHEN.z1 + 0.3, 'plaster', WHITE, S), box(U + 5.45, U + 6.55, 0, 0.95, KITCHEN.z1, KITCHEN.z1 + 0.3, 'plaster', WHITE, S), box(U + 5.45, U + 6.55, 2.5, H, KITCHEN.z1, KITCHEN.z1 + 0.3, 'plaster', WHITE, S),
  box(U + 5.45, U + 6.55, 0.95, 2.5, KITCHEN.z1 + 0.24, KITCHEN.z1 + 0.25, 'glass', undefined, { glow: 0.85 }), ...[U + 5.48, U + 6, U + 6.52].map((x) => box(x - 0.03, x + 0.03, 0.95, 2.5, KITCHEN.z1 + 0.2, KITCHEN.z1 + 0.25, 'plaster', WHITE)), box(U + 5.45, U + 6.55, 1.9, 1.95, KITCHEN.z1 + 0.2, KITCHEN.z1 + 0.25, 'plaster', WHITE), box(U + 5.4, U + 6.6, 0.91, 0.95, KITCHEN.z1 - 0.12, KITCHEN.z1 + 0.24, 'plaster', WHITE),
  box(KITCHEN.x1 - 0.78, KITCHEN.x1, 0, 0.8, 2.0, 3.7, 'plaster', 0xa89c84, SS), box(KITCHEN.x1 - 0.8, KITCHEN.x1, 0.8, 0.825, 1.98, 3.72, 'iron', 0x34302c), box(KITCHEN.x1 - 0.795, KITCHEN.x1 - 0.78, 0.35, 0.62, 2.3, 2.62, 'iron', IRON), box(KITCHEN.x1 - 0.795, KITCHEN.x1 - 0.78, 0.3, 0.62, 2.95, 3.42, 'iron', IRON), { kind: 'pyramid', at: [KITCHEN.x1 - 0.38, 2.1, 2.85], size: [0.95, 1.04, 1.9], material: 'iron', tint: 0x5a564e },
  ...primus(KITCHEN.x1 - 0.52, 2.35, 0.825, 0x4a5a5a), ...primus(KITCHEN.x1 - 0.3, 2.72, 0.825), ...primus(KITCHEN.x1 - 0.55, 3.15, 0.825, 0x8a8a80),
  ...table(KITCHEN.x0 + 0.38, 1.75, 0.62, 0.95, 0.78, 0x7a6a52), ...primus(KITCHEN.x0 + 0.36, 1.55, 0.78, 0x2f3a44), rod(KITCHEN.x0 + 0.4, 0.78, 1.98, 0.2, 0.05, 'plaster', 0xb8ae98), ...table(KITCHEN.x0 + 0.38, 2.95, 0.62, 0.95, 0.78, 0x6a5a44), ...primus(KITCHEN.x0 + 0.34, 3.2, 0.78), { kind: 'dome', at: [KITCHEN.x0 + 0.2, 0.78, 2.94], size: [0.15, 0.1, 0.27], material: 'plaster', tint: 0x3a2618 }, rod(KITCHEN.x0 + 0.52, 0.78, 2.96, 0.066, 0.15, 'ice', 0x4e6250), { kind: 'dome', at: [KITCHEN.x0 + 0.52, 0.93, 2.96], size: [0.066, 0.04, 0.066], material: 'ice', tint: 0x4e6250 }, rod(KITCHEN.x0 + 0.52, 0.955, 2.96, 0.022, 0.075, 'ice', 0x4e6250), 
  box(U + 6.95, U + 7.55, 0.72, 0.88, KITCHEN.z0 + 0.02, KITCHEN.z0 + 0.42, 'iron', 0xa8a698), box(U + 7.0, U + 7.5, 0.86, 0.885, KITCHEN.z0 + 0.05, KITCHEN.z0 + 0.37, 'plaster', 0x5a564a), rod(U + 7.25, 0, KITCHEN.z0 + 0.18, 0.06, 0.72, 'iron', 0x4a4640), rod(U + 7.25, 1.12, KITCHEN.z0 + 0.05, 0.03, 1.3, 'iron', 0x4a4640), lying(U + 7.25, 1.14, KITCHEN.z0 + 0.12, 0.03, 0.16, 'z', 'bronze', 0x9a7a3a), rod(U + 7.25, 0, KITCHEN.z0 + 0.62, 0.3, 0.24, 'iron', 0x6a6a64),
  ...[0, 1, 2, 3, 4, 5].map((i) => rod(U + 7.1 + 0.2 * Math.cos(i * 1.7), 0.019, KITCHEN.z0 + 0.75 + 0.16 * Math.sin(i * 1.7), 0.42 - 0.05 * i, 0.0025 + i * 0.0003, 'board', 0x33281c)),
  box(KITCHEN.x0, KITCHEN.x1, 2.28, 2.286, 4.05, 4.056, 'cloth', 0xb0a890), ...[[4.5, 0.42, 0.7, 0xc4bca8], [5.05, 0.5, 0.55, 0x8a94a0], [6.75, 0.34, 0.8, 0xb8b0a0], [7.2, 0.4, 0.5, 0x9a6a5a]].map(([x, w, h, c]) => thing(U + x!, 4.053, w!, 0.012, 2.285 - h!, 2.285, 'cloth', c!, 1)),
];

/** what is seen from the windows: the iron roof of the wing in the yard, the back of the next house (ours) */
export const BUL_YARD: FabricPart[] = [
  box(U - 14, U + 26, -0.1, 0.3, -16, ROOM.z0 - 0.42, 'roof', 0x6a4a3a), box(U + 1.5, U + 2.4, 0.3, 1.9, -12.6, -11.8, 'plaster', 0x7a5c48), box(U + 9, U + 9.7, 0.3, 2.1, -11, -10.3, 'plaster', 0x7a5c48),
  { kind: 'box', at: [U + 6, 0, -21], size: [44, 11, 9], material: 'plaster', tint: 0xb0a482, dress: { style: 'tenement', floors: 3, bays: 13, roof: 'flat', roofMaterial: 'roof', plinth: 0 } },
  box(U - 14, U + 26, -0.1, 0.25, KITCHEN.z1 + 0.42, 14, 'roof', 0x5e5148),
  { kind: 'box', at: [U + 6, 0, 18.5], size: [44, 10, 9], material: 'plaster', tint: 0x9e8f76, dress: { style: 'tenement', floors: 3, bays: 12, roof: 'flat', roofMaterial: 'roof', plinth: 0 } },
];
export const BUL_CLUTTER: Scatter[] = [
  { kind: 'sofa-worn', at: [[SOFA[0], SOFA[1], 270]], note: once('Дырявый диван: на нём они спят.', 'Диван с дырами — из рассказа «Воспоминание…»; что он того же старого гарнитура, что и кресло, и где стоял, — наше.', STORY('381')) },
  { kind: 'armchair-worn', at: [[DESK[0], DESK[1] + 0.86, 0]], note: once('«Драное кресло» у стола.', 'В нём сидит рассказчик «Самогонного озера»; место у стола — наше.', STORY('320')) },
  { kind: 'coats-hung', at: [[ROOM.x0 + 0.01, -1.72, 270], [HALL.x1 - 0.01, 1.62, 90]], note: once('Два пальтишка и овчина на гвоздях.', 'Зимних пальто у них не было: «в своих пальтишках» — письмо от 17 ноября 1921 года; овчина — полушубок рассказчика «Воспоминания…». Чужие пальто в прихожей наши.', LETTER('403—404'), STORY('380')) },
  { kind: 'wash-set', at: [[ROOM.x1 - 0.25, -3.56, 270, 0.72]], note: once('Таз и кувшин: воду запасают.', 'Кран днём сухой, а ночью вода течёт на пол — письмо, осень 1921 года; таз и кувшин — наши.', LETTER('400')) },
  { kind: 'chair-vienna', at: [[KITCHEN.x0 + 1.05, 2.98, 90], [KITCHEN.x0 + 1.0, 1.55, 118], [U + 8.62, 0.52, 185]], note: ours('Венские стулья.', 'Самые ходовые стулья своего времени; что на кухне квартиры 50 стояли именно они, — наше допущение.') },
];

export const BUL_SPACE: RoomSpace = {
  id: 'sadovaya-50', name: 'Большая Садовая, 10, квартира 50', kind: 'interior', bounds: [U + 0.25, END - 0.3, ROOM.z0 + 0.25, KITCHEN.z1 - 0.25], ceiling: H - 0.06,
  blocks: [
    [U, ROOM.x0, ROOM.z0, C0], [ROOM.x1, END, ROOM.z0, C0], [ROOM.x0, DOOR.x0, ROOM.z1 - 0.95, C0], [DOOR.x1, ROOM.x1, ROOM.z1 - 0.02, C0], [U, HALL.x1 + W, HALL.z1, KITCHEN.z1], [HALL.x1, KITCHEN.x0, C1, KITCHEN.z1], [KITCHEN.x0, WAY.x0, C1, KITCHEN.z0], [WAY.x1, KITCHEN.x1, C1, KITCHEN.z0], [KITCHEN.x1, END, C1, KITCHEN.z1],
    [DESK[0] - 0.62, DESK[0] + 0.62, ROOM.z0, DESK[1] + 1.2], [ROOM.x0, SOFA[0] + 0.42, -4.8, -2.7], [ROOM.x0, U + 4.8, -5.9, -5.2], [ROOM.x1 - 0.48, ROOM.x1, -3.9, -2.9], [STOVE[0] - 0.24, ROOM.x1, STOVE[1] - 0.3, STOVE[1] + 0.3], [U + 6.2, ROOM.x1, -1.7, ROOM.z1],
    [U + 0.35, U + 1.55, HALL.z1 - 0.62, HALL.z1], [U + 1.9, U + 2.8, HALL.z1 - 0.52, HALL.z1], [KITCHEN.x1 - 0.82, KITCHEN.x1, 1.95, 3.75], [KITCHEN.x0, KITCHEN.x0 + 0.75, 1.2, 3.5], [U + 6.9, U + 7.6, KITCHEN.z0, KITCHEN.z0 + 0.8], [U + 9.65, U + 10.25, 0.2, C1]],
  eye: [U + 5.25, 1.7, -1.35], aim: [U + 6.0, 1.05, -5.6], fov: 62,
  lamps: { color: 0xffca80, level: 0.42, at: [[U + 5.9, 2.2, -3.4], [U + 4.2, 2.4, 0], [KITCHEN.x1 - 0.6, 1.3, 2.9]] }, gloom: { light: 0.68, smoke: 0x7a7464, reach: 34 },
  about: { title: 'Комната Булгакова', place: 'Москва, Большая Садовая, 10', person: { name: 'Михаил Булгаков', life: 'врач и начинающий писатель, 31 год' },
    quest: { title: 'Когда же писать', steps: [
      { prompt: 'Что нужно ему для работы? Зажгите лампу на столе.', need: { item: 'bul-lampa', state: 1 },
        reveal: once('Комната, стол и зелёный абажур. Свет в доме то гаснет, то сам собой разгорается.', 'Абажур — рассказ «Воспоминание…»; свет — письмо сестре, октябрь 1921 года.', STORY('378'), LETTER('400')) },
      { prompt: 'Во что обходится жизнь? Посмотрите подошву новых ботинок.', need: { item: 'bul-botinki', state: 1 },
        reveal: once('Четыре с половиной миллиона, а подошва картонная. Служба и газета едва кормят двоих.', 'Письмо, март 1922 года: цена и подошва — с. 411—412. «Едва кормят» — вывод редакции из того же письма.', LETTER('411—412')) },
      { prompt: 'Что станет с этой квартирой? Найдите дверь с номером 50.', need: { looked: 'bul-tablichka' },
        reveal: once('Она станет «нехорошей квартирой» из «Мастера и Маргариты». Соседи ещё не знают, что живут в романе.', 'Дом узнал сосед Булгакова В. А. Левшин; о соседях — слова редакции.', LEVSHIN('183—185')) },
    ], finale: once('«Но времени, времени нет!» И всё же рукопись растёт, по ночам, урывками.', 'Письмо Булгакова, с. 404.', LETTER('404')) },
    lede: once('Михаилу Булгакову тридцать один год. Днём служба, ночью рукопись. Комната одна на двоих с женой, кухня одна на семь семей.',
      'Служба, ночная работа и комната — по его письмам; семь имён жильцов называет «Самогонное озеро»; план квартиры и мебель — наши.', LETTER('399—413'), STORY('320—325')) },
  doors: [{ to: 'square', at: [U + 0.55, -0.1], label: 'Трамваем по Садовой, к Сухаревой башне' }],
};
export const BUL_NOTE = 'Квартира 50 построена отдельно от площади, на уровне земли (на деле — пятый этаж, в двух с лишним километрах к западу по той же Садовой). Из прочитанного: прихожая, коридор, комната Булгаковых слева, её окно во двор, кухня посредине другой стороны, железная печка, диван, драное кресло, закопчённый потолок с трещиной. План, размеры, двери соседей, вещи кухни и места мебели — наши. Дом 10 узнаваем по снимку 1920-х годов, но снаружи здесь не показан.';
export const bulDoor = (x: number, z: number): RoomSpace['doors'][number] => ({ to: 'sadovaya-50', at: [x, z], label: 'Трамваем по Садовой: дом 10, квартира 50' });

export const BUL_ITEMS: RoomItem[] = [
  { id: 'bul-pismo', name: 'Письмо матери', shape: 'bul-letter', space: 'sadovaya-50', at: [DESK[0] + 0.36, 0.766, DESK[1] - 0.06], turn: 168, feel: 'paper', lenses: ['society', 'history'],
    caption: yes('«Коротко могу сказать, что идет бешеная борьба за существование». Булгаков — матери, 17 ноября 1921 года.', LETTER('402')),
    detail: yes('Фунт чёрного хлеба стоит 4600 рублей, зимнего пальто нет ни у него, ни у жены. А план смелый: за три года вернуть квартиру, одежду и книги. Мать умерла от тифа 1 февраля 1922 года.', LETTER('403—404, 413')),
    action: { verb: 'Перевернуть лист', done: 'Видна приписка: «Садовая 10 кв. 50»', states: 2 } },
  { id: 'bul-rukopis', name: 'Рукопись', shape: 'bul-manuscript', space: 'sadovaya-50', at: [DESK[0] - 0.02, 0.767, DESK[1] + 0.06], turn: 183, feel: 'paper', lenses: ['art'],
    caption: yes('Днём служба, а рукопись растёт по ночам, урывками: это записки земского врача. «Но времени, времени нет!»', LETTER('404')),
    detail: once('Он служит в газете и в издательской части, получает 45 миллионов в месяц, и этого мало. Через год его рассказчик пообещает роман, от которого «небу станет жарко».', 'Слова рассказчика «Самогонного озера»; рассказ написан от первого лица и о той же квартире, но это литература.', LETTER('412—413'), STORY('324—325')),
    action: { verb: 'Перелистнуть', done: 'Следующая страница, вся в помарках', states: 2 } },
  { id: 'bul-lampa', name: 'Лампа под зелёным абажуром', shape: 'bul-lamp', space: 'sadovaya-50', at: [DESK[0] - 0.44, 0.806, DESK[1] - 0.13], turn: 180, feel: 'glass', lenses: ['society', 'art'],
    caption: once('Комната, стол и свет «в зеленой тени абажура»: после скитаний ему больше ничего и не надо, чтобы писать.', 'Так в рассказе «Воспоминание…», напечатанном в начале 1924 года.', STORY('378')),
    detail: yes('Свет в доме капризный: то гаснет, то сам собой разгорается. Об этом он сочинил сестре шуточные стихи в октябре 1921 года.', LETTER('400')),
    action: { verb: 'Зажечь', done: 'Горит', states: 2 } },
  { id: 'bul-botinki', name: 'Жёлтые «английские» ботинки', shape: 'bul-boots', space: 'sadovaya-50', at: [U + 5.35, 0.021, -2.75], turn: 205, feel: 'cloth', lenses: ['society'],
    caption: yes('Куплены на рынке 24 марта 1922 года за четыре с половиной миллиона. Спешил: через неделю они стоили бы десять.', LETTER('411—412')),
    detail: yes('Приписка к тому же письму: ботинки оказались не английскими, а американскими, «и на картонной подошве». На каком рынке куплены, он не пишет.', LETTER('412')),
    action: { verb: 'Посмотреть подошву', done: 'Подошва картонная', states: 2 } },
  { id: 'bul-zapiska', name: 'Записка из Главполитпросвета', shape: 'bul-note', space: 'sadovaya-50', at: [ROOM.x1 - 0.27, 0.721, -3.08], turn: 90, feel: 'paper', lenses: ['history', 'society'],
    caption: once('Домком не прописывал Булгаковых. Помогла Крупская: она прислала записку — «Прошу прописать…»', 'Так помнила Татьяна Лаппа; сама записка нам не встретилась, вид листка — наш.', at('bulgakov2', 'с. 729, комментарий')),
    detail: once('В его рассказе она в вытертой меховой кацавейке читает заявление, написанное ночью при венчальной свече, и пишет сбоку красными чернилами.', 'Рассказ «Воспоминание…» (1924).', STORY('380—382')) },
  { id: 'bul-primus', name: 'Примус', shape: 'bul-primus', space: 'sadovaya-50', at: [KITCHEN.x0 + 0.42, 0.781, 2.66], turn: 250, feel: 'metal', lenses: ['science', 'society'],
    caption: ours('На одной плите семь семей не уживутся: у каждого стола свой примус.', 'Семь имён жильцов называет «Самогонное озеро»; кто на чём готовил, не сказано. О примусах в московских квартирах тех лет Булгаков пишет в «Дьяволиаде» (1924).', STORY('321')),
    detail: ours('Керосин подаёт насос: пары его горят синим шумным огнём. Чистят иглой, а она вечно теряется.', 'Устройство примуса — общеизвестное; картина кухни — наша.'),
    action: { verb: 'Разжечь', done: 'Гудит синее пламя', states: 2 } },
  { id: 'bul-petuh', name: 'Петух', fiction: LAKE, shape: 'bul-rooster', space: 'sadovaya-50', at: [U + 8.2, 0.021, -0.35], turn: 60, feel: 'cloth', lenses: ['art', 'society'],
    caption: once('Петуху в коридоре здесь никто не удивился: до него полгода жил в комнате поросёнок.', 'Так рассказ описывает коридор квартиры 50; петух пропел в нём под Пасху, в десять вечера.', STORY('320')),
    detail: once('Рассказчик прожил тут полтора года, и его уже «не удивишь ничем».', 'Слова рассказчика.', STORY('320')) },
  { id: 'bul-tablichka', name: 'Дверь с номером 50', shape: 'bul-plate', space: 'sadovaya-50', at: [U + 0.066, 1.62, -0.12], turn: -90, feel: 'metal', lenses: ['art'],
    caption: once('В «Мастере и Маргарите» квартира № 50 на Садовой станет «нехорошей»: в ней поселится Воланд.', 'Дом в романе носит номер 302-бис. Что за ним стоит дом 10, показал сосед Булгакова В. А. Левшин.', LEVSHIN('183—185')),
    detail: once('Пятый этаж шестого подъезда во дворе — и в романе, и на деле.', 'Наблюдение Левшина: «Совпадение полное». Он же помнил и вторую квартиру Булгаковых в этом доме, № 34.', LEVSHIN('184—185')) },
];

const FACE = 'Лицо и платье — наши: снимка тех лет мы не нашли. ';
export const BUL_PEOPLE: Figure[] = [
  { id: 'bulgakov', space: 'sadovaya-50', dress: 'suit-1917', pose: 'write', at: [DESK[0], DESK[1] + 0.8], turn: 0, palette: [0x3a3c44, 0x34343a, 0xd8d2c0], height: 1.77, wears: { hat: 'bare' },
    note: once('Михаил Булгаков, тридцать один год. Врач, который бросил медицину и приехал в Москву писать.', 'Комната, служба и ночная работа — по его письмам. Что он писал именно этим утром, — допущение. Рост — наш.', LETTER('402—404, 412—413')),
    does: [{ act: 'write', holds: 'pen', for: 26, goal: 'Дописать, пока в коридоре тихо.', mind: '«Но времени, времени нет!»', note: once('Пишет.', 'Мысль — из его письма: пишет по ночам, урывками. Утро за столом — наше.', LETTER('404')) },
      { act: 'smoke', holds: 'cigarette', for: 9, note: ours('Курит и смотрит во двор.', 'Он с папиросой на снимке 1926 года.', at('bulgakov1', 'фронтиспис')) }] },
  { id: 'bul-tasya', space: 'sadovaya-50', dress: 'dress-1917', pose: 'work', at: [STOVE[0] - 0.55, STOVE[1] + 0.02], turn: -90, palette: [0x5a6470, 0x4a4a52, 0xcfc6b0], height: 1.62, wears: { hat: 'bare' },
    note: once('Татьяна Лаппа, его жена. «Готовит на маленькой железной печке».', FACE, LETTER('411')),
    does: [{ act: 'stoke', for: 14, goal: 'Сварить обед «из всякой ерунды».', note: once('Подкладывает щепки: дрова берегут, «каждое полено».', 'О дровах и обедах — письмо матери.', LETTER('403—404')) },
      { act: 'make', holds: 'spoon', for: 16, note: ours('Мешает в кастрюле картошку.', '«Питаемся понемножку: сахарин и картошка» — осень 1921 года; к лету 1922-го ели лучше.', LETTER('400')) }] },
  { id: 'bul-goryacheva', space: 'sadovaya-50', dress: 'dress-1917', pose: 'stand', at: [KITCHEN.x1 - 1.15, 2.5], turn: -90, palette: [0x4a3a36, 0x5a4a3c, 0x7a3a2e], height: 1.57, wears: { hat: 'kerchief' },
    note: once('Вдова Горячева. Её комната рядом с кухней.', FACE + 'Так соседей запомнила Татьяна Лаппа.', at('bulgakov2', 'с. 724, комментарий')),
    does: [{ act: 'make', holds: 'none', for: 15, goal: 'Занять плиту раньше других.', note: ours('Прокачивает примус.', 'Наше допущение.') }, { act: 'argue', with: 'bul-pekar', for: 10, note: ours('Выговаривает соседу за лужу у раковины.', 'Умывальник: «Днем он сухой, а ночью из него на пол течет вода» — письмо Булгакова; ссора — наша.', LETTER('400')) }] },
  { id: 'bul-mishka', space: 'sadovaya-50', dress: 'worker-1917', pose: 'stand', at: [U + 6.0, 1.75], turn: 150, palette: [0x6a5e4c, 0x4a4038, 0x6a5e4c], height: 1.28, wears: { hat: 'bare' },
    note: once('Мишка, её сын.', FACE + 'Лет ему мы не знаем.', at('bulgakov2', 'с. 724, комментарий')),
    does: [{ act: 'wait', for: 20, goal: 'Улизнуть во двор.', note: ours('Стоит у двери и ждёт, пока мать отвернётся.', 'Наше допущение.') }] },
  { id: 'bul-pekar', space: 'sadovaya-50', dress: 'worker-1917', pose: 'sit', at: [KITCHEN.x0 + 1.05, 2.98], turn: 90, palette: [0xb8ae98, 0x4a443e, 0xb8ae98], height: 1.72, wears: { hat: 'bare' },
    note: once('Сосед-пекарь. Его комната рядом с булгаковской.', FACE + 'Лаппа называла соседа хлебопёком, рассказ — «пекарем Володей».', at('bulgakov2', 'с. 732, комментарий'), STORY('324')),
    does: [{ act: 'eat', holds: 'bread', for: 16, goal: 'Поесть после ночной смены и лечь.', note: ours('Ест хлеб.', 'Пекарь, вернувшийся со смены, — наше допущение.') }, { act: 'argue', with: 'bul-goryacheva', for: 9, note: ours('Отбивается от соседки.', 'Наше допущение.') }] },
  { id: 'bul-kvarthoz', space: 'sadovaya-50', fiction: LAKE, dress: 'worker-1917', pose: 'stand', at: [U + 9.35, -0.2], turn: 60, palette: [0x3a3634, 0x2e2c2a, 0x7a7466], height: 1.7, wears: { hat: 'peakcap' },
    note: once('«Квартхоз» Василий Иванович. Ищет, кто купит четверть самогона.', 'Герой рассказа; лицо своё, ни с кого не списано. Были ли такие соседи в жизни, спорить не приходится: у кухни жили печатники, муж и жена, «самогонку пили», вспоминала Лаппа.', STORY('321—324'), at('bulgakov2', 'с. 724, комментарий')),
    does: [{ act: 'listen', for: 12, goal: 'Понюхать, откуда тянет самогоном.', note: ours('Прислушивается у чужой двери.', 'Наше допущение.') }, { act: 'sing', for: 10, note: ours('Напевает себе под нос.', 'В рассказе он играет матлот на гармонике.', STORY('323')) }] },
];

export const BUL_SOURCES: SourceRecord[] = [
  { id: 'bulgakov5', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'М. А. Булгаков', title: 'Письма // Собрание сочинений в 5 т. Т. 5. М.: Художественная литература, 1990', year: 1990,
    note: 'Письма родным из Москвы, 1921—1922 (№ 11—18), с. 399—413, подготовка Е. А. Земской и В. В. Гудковой. Прочитано по снимкам страниц 24.12.2026.' },
  { id: 'bulgakov2', sourceType: 'literary_work', host: 'facsimile', authorOrInstitution: 'М. А. Булгаков', title: 'Рассказы и фельетоны // Собрание сочинений в 5 т. Т. 2. М.: Художественная литература, 1989', year: 1989,
    note: '«Самогонное озеро», с. 320—325; «Воспоминание…», с. 378—382; комментарии В. В. Гудковой и Л. Л. Фиалковой, с. 724, 728—729, 732, с рассказами Т. Н. Лаппа по книге М. О. Чудаковой «Жизнеописание Михаила Булгакова»; альбом: снимок дома 10 в 1920-х годах. Прочитано 24.12.2026.' },
  { id: 'bulgakov1', sourceType: 'museum_catalog', host: 'facsimile', authorOrInstitution: 'Собрание сочинений М. А. Булгакова', title: 'М. А. Булгаков. 1926, Москва. Фотография // Собрание сочинений в 5 т. Т. 1. М.: Художественная литература, 1989, фронтиспис', year: 1926,
    note: 'Фотограф не назван. Служит облику фигуры; снимок не воспроизводим.' },
  { id: 'bulgakovvosp', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. А. Левшин', title: 'Садовая 302-бис // Воспоминания о Михаиле Булгакове. М.: Советский писатель, 1988', year: 1988,
    note: 'Сосед Булгакова по дому 10 (квартира 34). С. 180—189. Прочитано 24.12.2026.' },
];
