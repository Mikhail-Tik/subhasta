/* Нарвский отдел «Собрания русских фабрично-заводских рабочих» изнутри: второе пространство сцены «Кровавое воскресенье: у Нарвских ворот»
   (bloody-sunday-1905.ts; BOARD H-3). Зал, из которого час назад ушло шествие: воскресенье 9 (22) января 1905 года, около 11:35.

   По источникам, прочитанным 24 декабря 2026 года по распознанному тексту тех же копий archive.org, что и у сцены (страница книги = лист − 3 у
   Гапона, лист − 5 у Гуревич; сверено по колонтитулам):
   Гапон: «мы наняли большой дом у Нарвской заставы, в котором была зала, способная вмещать две тысячи человек» (с. 49), и сидели «вокруг
   большого стола»; в чайной Союза «продавались только чай и минеральные воды, все крепкие напитки были запрещены», заведующего выбирали
   рабочие на три месяца, без платы (с. 43, о первой чайной, на Выборгской стороне); «каждый митинг начинался и кончался молитвой» (с. 44);
   в отделе за Нарвской заставой от духоты погасли лампы, и петицию читали во дворе с бочки десяти тысячам (с. 66—67); утром на двери висело
   «большое объявление», приглашавшее всех рабочих к Зимнему дворцу (с. 70); портрет царя принесли «из нашего отделения» (с. 71).
   Гуревич: утром «в помещении собрания раздавались пособия стачечникам и собирались последние подписи под петицией»; матерям, просившим
   благословения, Гапон «советовал лучше идти домой, потому что, может быть, будут стрелять»; там же сделали белый флаг (с. 60); в отделах
   читали вслух «Наши дни» и «Нашу жизнь» (с. 12).
   Дом стоит в начале шествия, на месте прежнего деревянного дома у хвоста толпы; где именно он был и как выглядел, в прочитанном нет. */
import type { FabricPart, Figure, RoomItem, Scatter, RoomSpace, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: Provenance['certainty'] = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: FabricPart['material'], extra: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], material, ...extra });
/** a thing's middle, its breadth and depth, from y0 to y1; turned about the upright */
const thing = (x: number, z: number, w: number, d: number, y0: number, y1: number, material: FabricPart['material'], tint: number, turn = 0): FabricPart =>
  ({ kind: 'box', at: [x, y0, z], size: [w, y1 - y0, d], material, tint, turn });
const rod = (x: number, y: number, z: number, d: number, h: number, material: FabricPart['material'], tint: number): FabricPart => ({ kind: 'cylinder', at: [x, y, z], size: [d, h, d], material, tint });

/* ———— the house: 24 × 22 m along the highway's west side; the ground floor is one hall of some 480 m² (two thousand people standing) ———— */
const X0 = -46, X1 = -22, Z0 = 70, Z1 = 92, W = 0.36, CEIL = 4.2, TOP = 4.5, DOOR = 81;
const LOG = 0x7a5e40, INNER = 0xc9bd98, DADO = 0x5c6a54, OAK = 0x6a4a2e, PINE = 0x9a7a50;

/** a stretch of the front (x = X1) with a window in it: the logs under and over, the double frame, the sill, the carved boards about it */
const window = (z: number): FabricPart[] => {
  const h = 0.8, y0 = 1.05, y1 = 3.05, x = X1 - W / 2;
  return [
    box(X1 - W, X1, 0, y0, z - h, z + h, 'log', { tint: LOG }), box(X1 - W, X1, y1, TOP, z - h, z + h, 'log', { tint: LOG }),
    box(x - 0.02, x + 0.02, y0, y1, z - h, z + h, 'glass', { glow: 0.9 }),
    box(x - 0.05, x + 0.05, y0, y1, z - 0.035, z + 0.035, 'timber', { tint: 0xe6e0d0 }), box(x - 0.05, x + 0.05, 2.2, 2.27, z - h, z + h, 'timber', { tint: 0xe6e0d0 }),
    box(X1 - W - 0.14, X1 - W + 0.04, y0 - 0.05, y0, z - h - 0.08, z + h + 0.08, 'timber', { tint: 0xe0d8c4 }),
    ...[-1, 1].flatMap((s) => [box(X1, X1 + 0.05, y0 - 0.1, y1 + 0.1, z + s * (h + 0.09) - 0.09, z + s * (h + 0.09) + 0.09, 'timber', { tint: 0xd8cfb8 }), box(X1 - W - 0.03, X1 - W, y0 - 0.06, y1 + 0.06, z + s * (h + 0.07) - 0.07, z + s * (h + 0.07) + 0.07, 'timber', { tint: 0xe0d8c4 })]),
    box(X1, X1 + 0.09, y1 + 0.08, y1 + 0.3, z - h - 0.24, z + h + 0.24, 'timber', { tint: 0xd8cfb8 }), box(X1, X1 + 0.12, y0 - 0.14, y0 - 0.06, z - h - 0.2, z + h + 0.2, 'timber', { tint: 0xd8cfb8 }),
    /* snow on the sill outside */
    box(X1 + 0.01, X1 + 0.12, y0 - 0.06, y0 - 0.01, z - h - 0.16, z + h + 0.16, 'snow', { tint: 0xe6eaef }),
  ];
};
const WINDOWS = [72.6, 75.6, 78.2, 83.8, 86.4, 89.4];
const walls = (): FabricPart[] => {
  const out: FabricPart[] = [], cuts = [...WINDOWS.map((z): [number, number] => [z - 0.8, z + 0.8]), [DOOR - 0.85, DOOR + 0.85] as [number, number]].sort((a, b) => a[0] - b[0]);
  let z = Z0;
  for (const [a, b] of [...cuts, [Z1, Z1] as [number, number]]) { if (a > z) out.push(box(X1 - W, X1, 0, TOP, z, a, 'log', { tint: LOG })); z = b; }
  return out;
};
/** a plain bench of pine: a board on two legs, `turn` about the upright */
const bench = (x: number, z: number, long: number, turn = 0): FabricPart[] => {
  const c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180), foot = long / 2 - 0.22;
  return [thing(x, z, 0.3, long, 0.42, 0.465, 'timber', PINE, turn), ...[-1, 1].map((k) => thing(x + s * k * foot, z + c * k * foot, 0.26, 0.05, 0, 0.42, 'timber', 0x86683f, turn))];
};
const table = (x: number, z: number, w: number, d: number, tint = OAK): FabricPart[] => [
  thing(x, z, w, d, 0.73, 0.77, 'timber', tint), thing(x, z, w - 0.14, d - 0.14, 0.64, 0.73, 'timber', 0x4e3824),
  ...[-1, 1].flatMap((a) => [-1, 1].map((b) => thing(x + a * (w / 2 - 0.09), z + b * (d / 2 - 0.09), 0.07, 0.07, 0, 0.64, 'timber', 0x4e3824))),
];
const chair = (x: number, z: number, turn: number): FabricPart[] => {
  const r = (turn * Math.PI) / 180, by = (dx: number, dz: number): [number, number] => [x + dx * Math.cos(r) + dz * Math.sin(r), z - dx * Math.sin(r) + dz * Math.cos(r)];
  const [bx, bz] = by(0, 0.19);
  return [thing(x, z, 0.42, 0.42, 0.43, 0.465, 'timber', 0x5a3a24, turn), thing(bx, bz, 0.42, 0.035, 0.62, 0.92, 'timber', 0x5a3a24, turn),
    ...([[-0.18, -0.18, 0.43], [0.18, -0.18, 0.43], [-0.18, 0.18, 0.92], [0.18, 0.18, 0.92]] as const).map(([dx, dz, h]) => { const [px, pz] = by(dx, dz); return thing(px, pz, 0.04, 0.04, 0, h, 'timber', 0x4e3220, turn); })];
};
/** a kerosene lamp on its rod under a tin shade: burnt out (Gapon, p. 66: the lamps went out for want of air) */
const lamp = (x: number, z: number): FabricPart[] => [rod(x, 2.95, z, 0.014, CEIL - 2.95, 'iron', 0x2a2a2c), { kind: 'cone', at: [x, 2.86, z], size: [0.52, 0.17, 0.52], material: 'iron', tint: 0x6a6e6a }, rod(x, 2.62, z, 0.15, 0.1, 'bronze', 0x9a7a3a), rod(x, 2.72, z, 0.055, 0.2, 'ice', 0xe4e6e0)];
/** a tea glass left where it was finished */
const glass = (x: number, y: number, z: number): FabricPart[] => [rod(x, y, z, 0.13, 0.012, 'plaster', 0xe6e2d8), rod(x, y + 0.012, z, 0.062, 0.09, 'plaster', 0x9a5a26)];

const STAGE = { x0: X0 + W, x1: -41.6, z0: 74.6, z1: 87.4, h: 0.42 }, COUNTER = { x0: -43.6, x1: -35.6, z0: 72.1, z1: 72.75, h: 1.02 };
const SIGN = { x: -27.2, z: 85.4 }, AID = { x: -27.2, z: 76.6 };
const BENCHES: [number, number, number, number][] = [];
for (let i = 0; i < 7; i++) for (const [z, long] of [[77.6, 4.4], [84.4, 4.4]] as const) BENCHES.push([-39.6 + i * 1.5, z + (i % 3 - 1) * 0.12, long, [0, 2, -3, 1, 9, -2, -14][i]! * (z > 80 ? 1 : -0.6)]);

export const OTDEL_FABRIC: FabricPart[] = [
  /* the shell: the front of logs with its windows and its door, the three other walls plastered inside, a floor of boards, the ceiling of beams */
  ...walls(), ...WINDOWS.flatMap(window),
  box(X1 - W, X1, 2.5, TOP, DOOR - 0.85, DOOR + 0.85, 'log', { tint: LOG }),
  box(X0, X0 + W, 0, TOP, Z0, Z1, 'log', { tint: LOG }), box(X0 + W, X1 - W, 0, TOP, Z0, Z0 + W, 'log', { tint: LOG }), box(X0 + W, X1 - W, 0, TOP, Z1 - W, Z1, 'log', { tint: LOG }),
  box(X0 + W, X0 + W + 0.03, 0, CEIL, Z0 + W, Z1 - W, 'plaster', { tint: INNER }), box(X0 + W, X1 - W, 0, CEIL, Z0 + W, Z0 + W + 0.03, 'plaster', { tint: INNER }), box(X0 + W, X1 - W, 0, CEIL, Z1 - W - 0.03, Z1 - W, 'plaster', { tint: INNER }),
  box(X0 + W, X0 + W + 0.05, 0, 1.25, Z0 + W, Z1 - W, 'plaster', { tint: DADO }), box(X0 + W, X1 - W, 0, 1.25, Z0 + W, Z0 + W + 0.05, 'plaster', { tint: DADO }), box(X0 + W, X1 - W, 0, 1.25, Z1 - W - 0.05, Z1 - W, 'plaster', { tint: DADO }),
  box(X0 + W, X1 - W, -0.1, 0.005, Z0 + W, Z1 - W, 'board', { tint: 0x7a6146 }), box(X1 - W, X1, -0.1, 0.01, DOOR - 0.85, DOOR + 0.85, 'timber', { tint: 0x5a4632 }),
  box(X0 + W, X1 - W, CEIL, TOP, Z0 + W, Z1 - W, 'board', { tint: 0xb9ab8c }),
  /* the posts of the hall under their beams */
  ...[-38.4, -30].flatMap((x) => [box(x - 0.13, x + 0.13, CEIL - 0.28, CEIL, Z0 + W, Z1 - W, 'timber', { tint: 0x8a7050 }), ...[74.2, 81, 87.8].flatMap((z) => [box(x - 0.13, x + 0.13, 0, CEIL - 0.28, z - 0.13, z + 0.13, 'timber', { tint: 0x8a7050 }), box(x - 0.17, x + 0.17, 0, 0.3, z - 0.17, z + 0.17, 'timber', { tint: 0x6a5438 })])]),
  /* the doors stand open inwards; a porch of three steps' height of trodden snow, a board roof over it on two posts */
  box(X1 - W - 0.82, X1 - W, 0.02, 2.46, DOOR - 0.9, DOOR - 0.84, 'timber', { tint: 0x4e5a48 }), box(X1 - W - 0.82, X1 - W, 0.02, 2.46, DOOR + 0.84, DOOR + 0.9, 'timber', { tint: 0x4e5a48 }),
  box(X1, X1 + 0.06, 0, 2.62, DOOR - 1.0, DOOR - 0.85, 'timber', { tint: 0xd8cfb8 }), box(X1, X1 + 0.06, 0, 2.62, DOOR + 0.85, DOOR + 1.0, 'timber', { tint: 0xd8cfb8 }),
  box(X1, X1 + 1.0, 2.86, 2.94, DOOR - 1.5, DOOR + 1.5, 'shingle', { tint: 0x5e5a50 }), box(X1, X1 + 1.02, 2.94, 3.02, DOOR - 1.52, DOOR + 1.52, 'snow', { tint: 0xe6eaef }),
  /* the signboard with the society's own name in the spelling of its day; that a board hung here, and its hand, are ours */
  box(X1, X1 + 0.05, 3.32, 3.98, DOOR - 3.1, DOOR + 3.1, 'board', { tint: 0x23344a }),
  ...([['СОБРАНІЕ РУССКИХЪ', 3.67], ['ФАБРИЧНО-ЗАВОДСКИХЪ РАБОЧИХЪ', 3.38]] as const).map(([words, y]): FabricPart => ({ kind: 'lettering', words, bold: 0.12, at: [X1 + 0.056, y, DOOR], size: [5.8, 0.25, 0.01], turn: -90, material: 'gilt', tint: 0xd8b45a })),

  /* ———— the stage at the far wall: a low platform, the big table under a green cloth, chairs pushed back ———— */
  box(STAGE.x0, STAGE.x1, 0, STAGE.h, STAGE.z0, STAGE.z1, 'board', { tint: 0x8a6c48 }), box(STAGE.x1, STAGE.x1 + 0.3, 0, 0.21, 80.2, 81.8, 'board', { tint: 0x7a5e3e }),
  thing(-43.2, 81, 1.05, 4.2, STAGE.h + 0.72, STAGE.h + 0.765, 'timber', OAK), thing(-43.2, 81, 1.13, 4.28, STAGE.h + 0.36, STAGE.h + 0.775, 'cloth', 0x2f4a38),
  ...[79.4, 82.6].flatMap((z) => [-1, 1].map((s) => thing(-43.2 + s * 0.4, z, 0.07, 0.07, STAGE.h, STAGE.h + 0.4, 'timber', 0x4e3824))),
  ...[[-44.5, 79.4, 90], [-44.55, 80.6, 78], [-44.4, 81.7, 100], [-44.7, 83.1, 130]].flatMap(([x, z, t]) => chair(x!, z!, t!).map((p) => ({ ...p, at: [p.at[0], p.at[1] + STAGE.h, p.at[2]] as [number, number, number] }))),
  box(-43.5, -43.1, STAGE.h + 0.775, STAGE.h + 0.782, 80.2, 80.5, 'plaster', { tint: 0xe9e2cf }), ...glass(-43.0, STAGE.h + 0.775, 81.6), ...glass(-43.35, STAGE.h + 0.775, 82.2),
  /* on the wall behind it, the paler place where the tsar's portrait hung till this morning: its two hooks and the cord left on one of them */
  box(X0 + W + 0.03, X0 + W + 0.036, 1.62, 3.46, 80.25, 81.75, 'plaster', { tint: 0xe2d8b8 }), ...[80.55, 81.45].map((z) => box(X0 + W + 0.03, X0 + W + 0.09, 3.56, 3.6, z - 0.015, z + 0.015, 'iron', { tint: 0x2a2a2c })),
  box(X0 + W + 0.05, X0 + W + 0.062, 3.02, 3.58, 81.44, 81.452, 'cloth', { tint: 0xb8a878 }),
  /* the icon corner: a shelf, a towel under it */
  box(X0 + W + 0.03, X0 + W + 0.36, 2.0, 2.04, Z1 - W - 0.5, Z1 - W - 0.03, 'timber', { tint: OAK }), box(X0 + W + 0.05, X0 + W + 0.34, 1.62, 2.0, Z1 - W - 0.07, Z1 - W - 0.055, 'cloth', { tint: 0xe9e2d2 }),
  box(X0 + W + 0.05, X0 + W + 0.34, 1.66, 1.72, Z1 - W - 0.074, Z1 - W - 0.07, 'cloth', { tint: 0x9a2a22 }),

  /* ———— the benches of the hall, no longer in line: people got up in a hurry; glasses, a cap left on them ———— */
  ...BENCHES.flatMap(([x, z, long, turn]) => bench(x, z, long, turn)),
  ...glass(-33.6, 0.465, 76.4), ...glass(-36.6, 0.465, 85.9), ...glass(-30.6, 0.465, 78.4),
  rod(-35.05, 0.465, 83.3, 0.24, 0.07, 'cloth', 0x2a2826), rod(-35.05, 0.535, 83.3, 0.2, 0.03, 'cloth', 0x34302c),

  /* ———— the tea counter along the north wall: shelves with glasses, bottles of mineral water in crates ———— */
  box(COUNTER.x0, COUNTER.x1, 0, COUNTER.h - 0.05, COUNTER.z0, COUNTER.z1, 'board', { tint: 0x7a5a3a }), box(COUNTER.x0 - 0.06, COUNTER.x1 + 0.06, COUNTER.h - 0.05, COUNTER.h, COUNTER.z0 - 0.06, COUNTER.z1 + 0.06, 'oak', { tint: 0x6a4428 }),
  ...[1.35, 1.8, 2.25].map((y) => box(-43.4, -35.8, y - 0.035, y, Z0 + W + 0.03, Z0 + W + 0.36, 'timber', { tint: OAK })), ...[-43.4, -39.6, -35.84].map((x) => box(x - 0.03, x + 0.03, 0.9, 2.6, Z0 + W + 0.03, Z0 + W + 0.36, 'timber', { tint: 0x5a3c24 })),
  ...Array.from({ length: 22 }, (_, i) => rod(-43.0 + i * 0.15 + (i > 20 ? 0.1 : 0), 1.35, Z0 + W + 0.17 + (i % 2) * 0.09, 0.062, 0.095, 'ice', 0xeef2f0)),
  ...Array.from({ length: 16 }, (_, i): FabricPart[] => [rod(-39.2 + i * 0.2, 1.8, Z0 + W + 0.18 + (i % 3) * 0.03, 0.075, 0.2, 'plaster', 0x3f6244), rod(-39.2 + i * 0.2, 2.0, Z0 + W + 0.18 + (i % 3) * 0.03, 0.03, 0.08, 'plaster', 0x35543a)]).flat(),
  ...Array.from({ length: 7 }, (_, i) => rod(-42.8 + i * 0.28, 1.8, Z0 + W + 0.2, 0.16, 0.11 + (i % 2) * 0.03, 'plaster', 0xe6e2d8)),
  ...[[-34.7, 71.2, 6], [-34.6, 71.95, -4]].flatMap(([x, z, t]): FabricPart[] => [thing(x!, z!, 0.62, 0.42, 0, 0.3, 'board', 0x8a6c48, t), ...[-0.2, 0, 0.2].flatMap((d) => [-0.1, 0.1].map((e) => rod(x! + d, 0.18, z! + e, 0.075, 0.24, 'plaster', 0x3f6244)))]),
  ...glass(-37.0, COUNTER.h, 72.5), ...glass(-36.7, COUNTER.h, 72.35), ...glass(-36.75, COUNTER.h, 72.62), box(-39.6, -39.25, COUNTER.h, COUNTER.h + 0.02, 72.3, 72.55, 'cloth', { tint: 0xd8d0bc }),

  /* ———— by the door, on one side the table of the petition, on the other the table of the strike's relief ———— */
  ...table(SIGN.x, SIGN.z, 2.0, 0.86), ...chair(SIGN.x + 0.5, SIGN.z + 0.85, 0), ...table(AID.x, AID.z, 1.8, 0.82), ...chair(AID.x, AID.z - 0.82, 180),
  box(SIGN.x + 0.35, SIGN.x + 0.62, 0.77, 0.835, SIGN.z - 0.2, SIGN.z + 0.18, 'plaster', { tint: 0xe6dfca }), box(SIGN.x + 0.68, SIGN.x + 0.9, 0.77, 0.79, SIGN.z - 0.05, SIGN.z + 0.25, 'plaster', { tint: 0xe9e2cf }),
  box(AID.x - 0.75, AID.x - 0.3, 0.77, 0.93, AID.z - 0.16, AID.z + 0.14, 'iron', { tint: 0x3a4238 }), box(AID.x + 0.35, AID.x + 0.7, 0.77, 0.782, AID.z - 0.2, AID.z + 0.12, 'plaster', { tint: 0xe6dfca }),

  /* ———— where the white flag was made: the rest of the cloth over two benches pushed together, scraps on the floor ———— */
  ...bench(-33.4, 90.3, 2.4, 90), ...bench(-33.4, 89.95, 2.4, 90), box(-34.4, -32.7, 0.466, 0.474, 89.8, 90.44, 'cloth', { tint: 0xf0ece2 }), box(-32.72, -32.7, 0.12, 0.47, 89.85, 90.4, 'cloth', { tint: 0xeae5da }),
  thing(-32.1, 89.5, 0.5, 0.13, 0.006, 0.012, 'cloth', 0xeae5da, 24), thing(-34.9, 89.3, 0.28, 0.09, 0.006, 0.012, 'cloth', 0xeae5da, -40),

  /* ———— the round iron stove of the hall, its pipe, its firewood; pegs along the wall with a few coats left on them ———— */
  rod(-24.1, 0, 90.4, 0.95, 0.12, 'brick', 0x8a4a38), rod(-24.1, 0.12, 90.4, 0.8, 2.9, 'iron', 0x26282a), ...[0.9, 1.9, 2.9].map((y) => rod(-24.1, y, 90.4, 0.84, 0.05, 'iron', 0x34363a)), rod(-24.1, 3.02, 90.4, 0.17, CEIL - 3.02, 'iron', 0x26282a),
  thing(-24.5, 90.0, 0.3, 0.05, 0.35, 0.62, 'iron', 0x3a3c3e, 45), box(-25.9, -24.95, 0, 0.42, 90.85, 91.4, 'timber', { tint: 0x8a6a46 }),
  box(-31, -26.5, 1.78, 1.88, Z1 - W - 0.07, Z1 - W - 0.05, 'timber', { tint: OAK }), ...[-30.4, -29.2, -27.4].map((x, i) => box(x - 0.24, x + 0.24, 0.62 + i * 0.06, 1.8, Z1 - W - 0.24, Z1 - W - 0.07, 'cloth', { tint: [0x33302c, 0x4a4038, 0x2c3440][i]! })),
  /* the lamps, burnt out */
  ...[-41.5, -34.2, -26.6].flatMap((x) => [76.4, 85.6].flatMap((z) => lamp(x, z))),
];
/** the storey over the hall: the house's own walls begin above it (bloody-sunday-1905.ts lays the dressed box) */
export const OTDEL_HOUSE = { x0: X0, x1: X1, z0: Z0, z1: Z1, top: TOP, door: DOOR };

export const OTDEL_SPACE: RoomSpace = {
  id: 'otdel', name: 'Нарвский отдел: зал и чайная', kind: 'interior', sees: ['shosse'], bounds: [X0 + W + 0.3, X1 - W - 0.25, Z0 + W + 0.3, Z1 - W - 0.3], ceiling: CEIL - 0.3,
  blocks: [[STAGE.x0, STAGE.x1 + 0.05, STAGE.z0, STAGE.z1], [COUNTER.x0, COUNTER.x1, 70, COUNTER.z1 + 0.05], [SIGN.x - 1.05, SIGN.x + 1.05, SIGN.z - 0.45, SIGN.z + 0.45], [AID.x - 0.95, AID.x + 0.95, AID.z - 0.45, AID.z + 0.45],
    [-34.8, -32.4, 89.6, 91], [-24.7, -23.5, 89.8, 91.2], ...BENCHES.map(([x, z, long]): [number, number, number, number] => [x - 0.2, x + 0.2, z - long / 2, z + long / 2])],
  eye: [-24.6, 1.7, 81.4], aim: [-43, 1.5, 80.4], fov: 64,
  about: { title: 'Нарвский отдел «Собрания»', place: 'Петербург, за Нарвской заставой',
    quest: { title: 'Час назад здесь было людно', steps: [
      { prompt: 'Что сняли со стены? Найдите светлое место на обоях.', need: { looked: 'pustoe-mesto' },
        reveal: once('Портрет царя. Гапон велел нести его впереди: пусть видят, что идут с миром.', 'Гапон, «Записки», с. 71, пересказ редакции.', at('gapon1918', 'с. 71')) },
      { prompt: 'Кто подписал петицию? Перелистайте листы на столе.', need: { item: 'podpisi', state: 1 },
        reveal: once('Те, кто слушал её здесь же и во дворе, с бочки, при свете фонаря. Гапон насчитал десять тысяч человек.', 'Гапон, «Записки», с. 66—67; число — его.', at('gapon1918', 'с. 66—67')) },
      { prompt: 'На что они живут? Посмотрите на пособие забастовщику.', need: { looked: 'posobie' },
        reveal: once('Завод стоит с 3 января. До стачки чернорабочий получал 60 копеек в день, женщина 40.', 'Требования путиловцев от 4 января — сборник «Путиловец…», с. 69.', at('okun1933', 'с. 69')) },
    ], finale: once('Матерям с детьми советовали идти домой: «может быть, будут стрелять». Остальные вышли на шоссе.', 'Гуревич, с. 60; слова Гапона — по сообщениям свидетелей.', at('gurevich1906', 'с. 60', 'S')) },
    lede: yes('Утром здесь раздавали пособия стачечникам и собирали последние подписи под петицией. Потом взяли отсюда портрет царя и пошли с ним к Зимнему дворцу.', at('gurevich1906', 'с. 60'), at('gapon1918', 'с. 71')) },
  doors: [{ to: 'shosse', at: [-23.3, DOOR], label: 'На шоссе' }],
};
export const OTDEL_DOOR: RoomSpace['doors'][number] = { to: 'otdel', at: [-20.9, DOOR], label: 'В отдел «Собрания»' };

export const OTDEL_ITEMS: RoomItem[] = [
  { id: 'obyavlenie-otdel', name: 'Объявление на двери отдела', shape: 'narva-afisha', space: 'shosse', at: [-21.94, 1.05, 79.55], turn: -90, feel: 'paper', lenses: ['history', 'society'],
    caption: yes('Большое объявление на двери: все рабочие Петербурга приглашаются к Зимнему дворцу. Висит второй день, полиция его не трогает.', at('gapon1918', 'с. 70')),
    detail: once('«Факт этот давал мне и моим вожакам повод думать, что или власти не намерены препятствовать нам, или что полиция не знает о намерениях правительства», — вспоминал Гапон.', 'Гапон, «Записки», с. 70; слов объявления он не приводит, лист и его вид — наши.', at('gapon1918', 'с. 70')) },
  { id: 'pustoe-mesto', name: 'Пустое место на стене', shape: 'narva-mesto', space: 'otdel', at: [-45.6, 1.62, 81], turn: -90, feel: 'stone', lenses: ['history', 'art'],
    caption: once('Обои здесь светлее: ещё утром на этом месте висел царский портрет. Его сняли и понесли впереди.', 'Гапон велел принести портрет «из нашего отделения» — подчеркнуть «миролюбивый и пристойный характер» шествия (с. 71). Где он висел, не сказано: место на стене — наше.', at('gapon1918', 'с. 71')),
    detail: once('Портрет сейчас в первом ряду, у ворот. Его увидят солдаты. «Как можно стрелять в крестный ход и портрет Царя!» — крикнет помощник пристава.', 'Гуревич, с. 62: через минуту он упал мёртвым.', at('gurevich1906', 'с. 62', 'S')) },
  { id: 'podpisi', name: 'Последние подписи под петицией', shape: 'narva-podpisi', space: 'otdel', at: [SIGN.x - 0.35, 0.775, SIGN.z], turn: 180, feel: 'paper', lenses: ['history', 'society'],
    caption: yes('Утром здесь ещё собирали подписи под петицией к царю.', at('gurevich1906', 'с. 60', 'S')),
    detail: once('В эти дни петицию читали вслух прямо здесь. От духоты в зале погасли лампы, и чтение перенесли во двор: Гапон встал на бочку, и при свете фонаря его слушали десять тысяч человек.', 'Гапон, «Записки», с. 66—67; число — его. Листы с именами — наши: ни одной подписи мы не воспроизводим.', at('gapon1918', 'с. 66—67')),
    action: { verb: 'Перелистать', done: 'Лист за листом — имена и крестики', states: 2 } },
  { id: 'posobie', name: 'Пособие забастовщику', shape: 'narva-posobie', space: 'otdel', at: [AID.x + 0.05, 0.775, AID.z + 0.05], turn: 0, feel: 'metal', lenses: ['society', 'history'],
    caption: yes('Завод стоит с 3 января, получки нет. Утром в отделе раздавали пособия стачечникам.', at('gurevich1906', 'с. 60', 'S'), at('okun1933', 'с. 69')),
    detail: once('Чернорабочему путиловцу платили 60 копеек в день, женщине — 40. Просят рубль и 75 копеек.', 'Требования путиловцев от 4 января в записке департамента полиции (сборник «Путиловец…», с. 69). Сколько давали пособия, в прочитанном нет.', at('okun1933', 'с. 69')) },
  { id: 'samovar-otdel', name: 'Самовар чайной', shape: 'samovar', space: 'otdel', at: [-41.2, COUNTER.h, 72.42], turn: 180, feel: 'metal', lenses: ['society'],
    caption: once('В чайных Союза подавали только чай и минеральную воду. Крепкое было запрещено.', 'Гапон — о первой чайной Союза, на Выборгской стороне (с. 43); что так же было у Нарвской заставы, — наше заключение. Самовар — наш.', at('gapon1918', 'с. 43')),
    detail: once('Заведующего выбирали сами рабочие на три месяца. Днём он стоял у станка, а чайную открывал в семь вечера — без всякой платы.', 'Гапон, с. 43, о той же чайной.', at('gapon1918', 'с. 43')),
    action: { verb: 'Раздуть самовар', done: 'Угли покраснели', states: 2 } },
  { id: 'kraska', name: 'Ведро с краской и кисть', shape: 'narva-kraska', space: 'otdel', at: [-32.95, 0.476, 90.12], turn: 30, feel: 'metal', lenses: ['history', 'art'],
    caption: once('Здесь утром писали белый флаг: «Солдаты! Не стреляйте в народ». Краска ещё не засохла.', 'Гуревич: приближённые Гапона «сделали большой белый флаг, на котором написали крупными буквами» эти слова (с. 60). Чем писали и где стояло ведро — наше.', at('gurevich1906', 'с. 60', 'S')) },
  { id: 'gazety-otdel', name: '«Наша жизнь» на столе', shape: 'newspaper', space: 'otdel', at: [-43.1, STAGE.h + 0.778, 79.7], turn: 80, feel: 'paper', lenses: ['society', 'science'],
    caption: once('Газеты читали вслух и объясняли. Чаще других — «Наши дни» и «Нашу жизнь».', 'Гуревич, с. 12, — об отделах вообще; номер на столе и его вид — наши.', at('gurevich1906', 'с. 12', 'S')),
    action: { verb: 'Развернуть газету', done: 'Читают вслух — грамотны не все', states: 2 } },
  { id: 'lampada', name: 'Образ в красном углу', shape: 'narva-ikona', space: 'otdel', at: [-45.3, 2.04, 91.42], turn: 215, feel: 'metal', lenses: ['art', 'society'],
    caption: once('«Каждый митинг начинался и кончался молитвой».', 'Гапон, с. 44 (перевод издания 1918 года). Какой образ висел в этом зале, не сказано: он наш.', at('gapon1918', 'с. 44')),
    detail: once('Утром Гапон сказал: «У нас нет икон, и нигде взять». Ему ответили: «Мы, батюшка, можем достать, и нам дадут». Иконы и хоругви принесли из часовни — или взяли силой в церкви.', 'Гуревич, с. 60—61, и Гапон, с. 71, рассказывают по-разному. Домашний образ в углу — наше допущение и спору не помеха: для хода он мал.', at('gurevich1906', 'с. 60—61', 'S'), at('gapon1918', 'с. 71')) },
];

export const OTDEL_CLUTTER: Scatter[] = [
  { kind: 'barrel', at: [[-20.7, 86.2, 0]], note: once('Бочка у стены отдела.', 'С бочки во дворе Гапон при свете фонаря читал петицию «10-тысячной толпе» («Записки», с. 66—67). Эта ли стояла у стены, — наше.', at('gapon1918', 'с. 66—67')) },
  { kind: 'lantern', at: [[-20.6, 77.6, 0]], note: ours('Фонарь у входа.', 'Гапон читал петицию во дворе при свете фонаря (с. 66); этот, у двери, — наш.', at('gapon1918', 'с. 66')) },
];

const DRESSED = 'Одежда и облик — наши: Гапон пишет только, что пришли «одетые по праздничному» (с. 71).';
export const OTDEL_PEOPLE: Figure[] = [
  { id: 'mat', space: 'otdel', dress: 'dress-1917', pose: 'stand', holds: 'infant', at: [-24.2, 83.7], turn: -90, palette: [0x40353f, 0xcfc4ae, 0x77736c], height: 1.6, wears: { coat: 'salop', color: 0x44383a, hat: 'shawl', hatColor: 0x77736c, feet: 'valenki' },
    note: once('Мать с ребёнком. Она осталась.', 'Гуревич: некоторым матерям, подходившим за благословением, Гапон «советовал лучше идти домой, потому что, может быть, будут стрелять» (с. 60). Кто она и что стоит у этого окна, — наше.', at('gurevich1906', 'с. 60', 'S')),
    does: [{ act: 'look-out', at: [-20.2, 80], goal: 'Подошла за благословением, а услышала: идите домой.', mind: '«Может быть, будут стрелять».', note: once('Смотрит в окно на уходящих. Там её муж.', 'Слова Гапона — у Гуревич, с. 60; муж в толпе — наше допущение.', at('gurevich1906', 'с. 60', 'S')) }] },
  { id: 'podpis', space: 'otdel', dress: 'peasant-19c', pose: 'stand', at: [SIGN.x - 0.35, SIGN.z - 0.72], turn: 180, palette: [0x4a4038, 0x3a3632, 0x6a4a3a], height: 1.7, wears: { coat: 'poddyovka', color: 0x3a3a40, hat: 'bare', feet: 'valenki', sash: 0x6a4a3a },
    note: once('Опоздал к шествию и ставит подпись.', 'Гуревич: утром собирались последние подписи под петицией (с. 60). Сам он — собирательный.', at('gurevich1906', 'с. 60', 'S')),
    does: [{ act: 'write', holds: 'pen', goal: 'Подпишет — и бегом догонять своих.', note: ours('Выводит своё имя под петицией.', 'Подписи — Гуревич, с. 60; этот человек — наш.', at('gurevich1906', 'с. 60', 'S')) }] },
  { id: 'kassir', space: 'otdel', dress: 'suit-1917', pose: 'sit', at: [AID.x, AID.z - 0.8], turn: 180, palette: [0x3a3632, 0x2a2826, 0xd8d0c0], height: 1.72,
    note: once('Выборный отдела раздаёт пособия.', 'Гуревич, с. 60; кто раздавал, не сказано.', at('gurevich1906', 'с. 60', 'S')),
    does: [{ act: 'count', holds: 'coins', for: 18, with: 'rabotnitsa', note: once('Отсчитывает деньги.', 'Гуревич, с. 60.', at('gurevich1906', 'с. 60', 'S')) }, { act: 'write', holds: 'pen', for: 10, note: ours('Отмечает в списке.', 'Наше допущение: как вели счёт, в прочитанном нет.') }] },
  { id: 'rabotnitsa', space: 'otdel', dress: 'dress-1917', pose: 'stand', at: [AID.x + 0.1, AID.z + 0.78], turn: 0, palette: [0x35445e, 0xcfc4ae, 0x8a3a30], height: 1.61, wears: { hat: 'kerchief' },
    note: once('Работница пришла за пособием.', 'Пособия стачечникам — Гуревич, с. 60; что это женщина и кто она, — наше.', at('gurevich1906', 'с. 60', 'S')),
    does: [{ act: 'wait', for: 14, with: 'kassir', mind: 'На заводе женщине платят 40 копеек в день.', note: once('Ждёт своей очереди.', 'Плата — в требованиях от 4 января (сборник «Путиловец…», с. 69).', at('okun1933', 'с. 69')) }, { act: 'count', holds: 'coins', for: 12, note: ours('Пересчитывает, что дали.', 'Наше допущение.') }] },
  { id: 'chainaya', space: 'otdel', dress: 'worker-19c', pose: 'stand', at: [-40.4, 71.62], turn: 180, palette: [0xc8c0ae, 0x3a3632, 0x6a4a3a], height: 1.74,
    note: once('Заведующий чайной, выбранный рабочими на три месяца, без платы.', 'Порядок — Гапон, с. 43, о чайной на Выборгской стороне; этот человек — наш.', at('gapon1918', 'с. 43')),
    does: [{ act: 'make', for: 16, goal: 'Завтра ему на завод, если завод откроют.', note: ours('Перетирает стаканы: после ухода остались сотни.', `Наше допущение. ${DRESSED}`, at('gapon1918', 'с. 43')) }, { act: 'listen', for: 9, note: ours('Прислушивается: пение всё дальше.', 'Пели «Спаси, Господи, люди Твоя» (Гуревич, с. 61); слышно ли было отсюда, — наше.', at('gurevich1906', 'с. 61', 'S')) }] },
];
