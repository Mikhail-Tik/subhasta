/* Петроград, Выборгская сторона, утро 23 февраля (8 марта) 1917 года, Международный женский день: у булочной стоит «хвост» за
   хлебом, по улице идут работницы — текстильщицы бросили станки и снимают с работы соседние заводы. Первый день Февральской
   революции. Рамка — Историко-культурный стандарт: «Великая российская революция 1917—1922 гг.»; факты, без оценок; даты в двух стилях.

   Источники, прочитанные 23 декабря 2026 года по снимкам страниц archive.org (отметка V — слова прочитаны на странице):
   А. Г. Шляпников, «Семнадцатый год», кн. 1 (М.; Пг.: Гос. изд-во, 1923) — его рассказ о 23 февраля (с. 74—75), доля работниц на
   заводах Петрограда (с. 8), листок к «Дню работниц» (прил. 17, с. 306—307), а также напечатанные в книге документы полиции:
   «Свод сведений о ходе рабочих беспорядков… 23-го февраля 1917 года» (с. 77—85), донесение градоначальника командующему округом
   № 823 от 23 февраля (с. 335—336) и шифрованная телеграмма Протопопова в Ставку от 25 февраля (с. 136); В. Н. Каюров, «Шесть дней
   Февральской революции» («Пролетарская революция», 1923, № 1, с. 157—159); дневник З. Н. Гиппиус за 23 февраля («Синяя книга»,
   Белград, 1929, с. 71); Н. Н. Суханов, «Записки о революции», кн. 1 (1919), с. 14—16; Дж. Бьюкенен, «My Mission to Russia», т. 2
   (1923), с. 58; доклад М. П. Федорова «Война и дороговизна жизни» (Пг., 1916), с. 54—55; путеводитель К. Бедекера по России (1914) —
   меры веса (с. xxxi) и петербургские городовые и дворники (с. 101); отметка S — Л. Д. Троцкий, «История русской революции», т. 1
   (Берлин, 1931), с. 65, 126—127, 270 (его не было в Петрограде), и сборник «Наше денежное обращение» (М., 1926), с. 11, 46.
   Цена фунта хлеба — по таблицам Дж. Рида (1919, с. 315) и докладу Федорова; на 23 февраля 1917 года её в прочитанном нет.

   Улица, дома, булочная, фабрика и трамвай построены как реконструкция и так названы (fabric.reconstructed, gaps): ни плана этого
   квартала, ни снимка той булочной в прочитанных источниках нет. Названные люди (Каюров, Шляпников) в сцене не изображены. Насилие
   не изображается: о стычках с полицией говорят только строки источников в слое «Источник +». */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the street: x east, z south, y up; −z is north (an assumption: the street's bearing is not read) ————
   North of the street a row of tenements with the bakery on the ground floor of one of them; south of it the wall of a works with
   its gate. Two tram tracks run down the middle of the cobbles, the pavements are flagged, snow lies heaped along the kerbs. */
const FN = -9.3, KN = -6.6, RN = -6.35, RS = 6.35, KS = 6.6, FS = 9.6;     // house fronts, kerbs and the roadway's edges
const T1 = -1.6, T2 = 1.6;                                                    // the two tram tracks
const W = 0.4;                                                                // the bakery's front wall
const BX = 7, BZ = -16.8, CEIL = 4.0, TOP = 4.3;                              // the shop: half-width, back wall, ceiling, storey
const CT = { x0: -5, x1: 5, z0: -12.9, z1: -12.1, h: 0.95 };                 // the counter
const H5 = 19, H4 = 15.5;
const OCHRE = 0xcfa456, STRAW = 0xd9bf86, PALE = 0xdcd0b4, GREY = 0xb7ad9c, ROSE = 0xc4977c, BRICK = 0x9a5440;

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: FabricPart['material'], extra: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], material, ...extra });
/** a tenement: a box dressed with storeys of windows, a cornice and an iron roof */
const house = (x0: number, x1: number, z0: number, z1: number, h: number, floors: number, tint: number, y0 = 0, style: 'tenement' | 'plain' | 'rus-wood' = 'tenement', material: FabricPart['material'] = 'plaster'): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], size: [x1 - x0, h - y0, z1 - z0], material, tint,
    dress: { style, floors, bays: Math.max(3, Math.round((x1 - x0) / 3.4)), roof: style === 'rus-wood' ? 'gable' : 'hip', roofMaterial: style === 'rus-wood' ? 'shingle' : 'iron', plinth: y0 ? 0.05 : 0.6 } });
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;

/** a shop window in the bakery's front: the wall below and above it, the glass, the frame's mullion and a stone sill outside */
const shopWindow = (x0: number, x1: number): FabricPart[] => [
  box(x0, x1, 0, 0.7, FN - W, FN, 'plaster', { tint: ROSE }),
  box(x0, x1, 3.0, TOP, FN - W, FN, 'plaster', { tint: ROSE }),
  box(x0, x1, 0.7, 3.0, FN - 0.22, FN - 0.18, 'glass', { glow: 0.22 }),
  box((x0 + x1) / 2 - 0.04, (x0 + x1) / 2 + 0.04, 0.7, 3.0, FN - 0.26, FN - 0.14, 'timber', { tint: 0x3a2a1e }),
  box(x0, x1, 1.92, 1.98, FN - 0.26, FN - 0.14, 'timber', { tint: 0x3a2a1e }),
  box(x0 - 0.05, x1 + 0.05, 0.7, 0.76, FN, FN + 0.2, 'stone', { tint: 0x8d8a84 }),
];

/** a tram car of the 1910s on track z: the body, the windows, the clerestory roof, the open platforms, the wheels on the rails */
function tram(x: number, z: number): FabricPart[] {
  const L = 10.4, HW = 1.1, out: FabricPart[] = [
    box(x - L / 2 + 1.2, x + L / 2 - 1.2, 0.45, 2.9, z - HW, z + HW, 'board', { tint: 0x7a2c24 }),
    box(x - L / 2 + 1.1, x + L / 2 - 1.1, 2.9, 3.05, z - HW - 0.08, z + HW + 0.08, 'roof', { tint: 0x2e2e30 }),
    box(x - L / 2 + 2.2, x + L / 2 - 2.2, 3.05, 3.3, z - 0.55, z + 0.55, 'roof', { tint: 0x2e2e30 }),
    /* the open platforms at both ends with their dash panels */
    box(x - L / 2, x - L / 2 + 1.2, 0.45, 0.5, z - HW, z + HW, 'iron', { tint: 0x2a2a2c }),
    box(x + L / 2 - 1.2, x + L / 2, 0.45, 0.5, z - HW, z + HW, 'iron', { tint: 0x2a2a2c }),
    box(x - L / 2, x - L / 2 + 0.06, 0.5, 1.5, z - HW, z + HW, 'board', { tint: 0x7a2c24 }),
    box(x + L / 2 - 0.06, x + L / 2, 0.5, 1.5, z - HW, z + HW, 'board', { tint: 0x7a2c24 }),
    /* the trucks under the body */
    box(x - 2.4, x + 2.4, 0.03, 0.45, z - 0.8, z + 0.8, 'iron', { tint: 0x161618 }),
  ];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) out.push(box(x - 3.3 + i * 1.32, x - 2.55 + i * 1.32, 1.45, 2.45, z + s * HW - 0.02, z + s * HW + 0.02, 'glass', { glow: 0.12 }));
  /* the trolley pole's foot on the roof, and the pole standing up to the wire (drawn upright: a box cannot lean) */
  out.push(box(x - 0.15, x + 0.15, 3.3, 3.4, z - 0.15, z + 0.15, 'iron', { tint: 0x222224 }));
  out.push(box(x - 0.025, x + 0.025, 3.4, 6.0, z - 0.025, z + 0.025, 'iron', { tint: 0x222224 }));
  return out;
}

const fabric: FabricPart[] = [
  /* the ground beyond the street, snow; the cobbles of the roadway, the granite kerbs, the flagged pavements */
  box(-320, 320, -0.3, -0.1, -320, 320, 'snow', { tint: 0xdfe4ea }),
  box(-140, 140, -0.1, 0, RN, RS, 'cobble'),
  box(-140, 140, -0.1, 0, FN, KN, 'stone', { tint: 0x8e8b86 }),
  box(-140, 140, -0.1, 0, KS, FS, 'stone', { tint: 0x8e8b86 }),
  box(-140, 140, -0.1, 0.06, KN, RN, 'stone', { tint: 0x77746e }),
  box(-140, 140, -0.1, 0.06, RS, KS, 'stone', { tint: 0x77746e }),
  /* the tram rails, flush with the cobbles, and the overhead wire on its poles */
  ...[T1, T2].flatMap((z) => [-0.76, 0.76].map((d) => box(-140, 140, 0, 0.025, z + d - 0.035, z + d + 0.035, 'iron', { tint: 0x5a5a5c }))),
  ...[T1, T2].map((z) => box(-140, 140, 6.0, 6.03, z - 0.012, z + 0.012, 'iron', { tint: 0x2a2a2c })),
  ...[-120, -96, -72, -48, -24, 24, 48, 72, 96, 120].flatMap((x): FabricPart[] => [
    { kind: 'cylinder', at: [x, 0, KN - 0.35], size: [0.22, 6.6, 0.22], material: 'iron', tint: 0x2c2d2f },
    { kind: 'cylinder', at: [x, 0, KS + 0.35], size: [0.22, 6.6, 0.22], material: 'iron', tint: 0x2c2d2f },
    box(x - 0.03, x + 0.03, 6.03, 6.08, KN - 0.35, KS + 0.35, 'iron', { tint: 0x2c2d2f }),
  ]),
  /* snow heaped along the kerbs, swept from the pavements; gaps at the bakery's door, the works' gate and the crossings */
  ...[[-138, -26], [-20, -2.4], [2.4, 16], [22, 138]].map(([a, b]) => box(a!, b!, 0, 0.32, RN, RN + 0.6, 'snow', { tint: 0xe6eaef })),
  ...[[-138, -26], [-20, 7.2], [17.6, 138]].map(([a, b]) => box(a!, b!, 0, 0.32, RS - 0.6, RS, 'snow', { tint: 0xe6eaef })),

  /* ———— the north row: tenements of four and five storeys, a wooden house of two; the bakery's house in the middle ———— */
  house(-62, -34, -30, FN, H5, 5, PALE),
  house(-34, -7.4, -30, FN, H4, 4, OCHRE),
  house(7.4, 30, -30, FN, H4, 4, STRAW),
  house(30, 44, -26, FN - 4, 8.2, 2, 0x8a6a48, 0, 'rus-wood', 'log'),
  box(30, 44, 0, 2.1, FN - 4.05, FN - 3.95, 'board', { tint: 0x6a4e34 }),
  house(44, 62, -30, FN, H5, 5, GREY),
  /* the street runs on beyond the scene's walk, east and west, between more houses of the same kind */
  house(62, 88, -30, FN, H4, 4, OCHRE),
  house(88, 112, -30, FN, H5, 5, PALE),
  house(112, 140, -30, FN, H4, 4, ROSE),
  house(-88, -62, -30, FN, H4, 4, STRAW),
  house(-112, -88, -30, FN, H5, 5, GREY),
  house(-140, -112, -30, FN, H4, 4, OCHRE),
  /* the bakery's house: four storeys over the shop (the shop's storey is built open, below), its back rooms behind the shop */
  house(-7.4, 7.4, -30, FN, H4, 3, ROSE, TOP),
  box(-7.4, 7.4, 0, TOP, -30, BZ - W, 'plaster', { tint: ROSE }),
  /* the shop: the floor of boards, the side and back walls, the ceiling */
  box(-BX, BX, -0.1, 0, BZ, FN - W, 'board', { tint: 0x6a5038 }),
  box(-0.7, 0.7, -0.1, 0, FN - W, FN, 'stone', { tint: 0x77746e }),
  box(-BX - W, -BX, 0, TOP, BZ - W, FN, 'plaster', { tint: ROSE }),
  box(BX, BX + W, 0, TOP, BZ - W, FN, 'plaster', { tint: ROSE }),
  box(-BX, BX, 0, TOP, BZ - W, BZ, 'plaster', { tint: 0xd9cdb3 }),
  box(-BX, BX, CEIL, TOP, BZ, FN - W, 'plaster', { tint: 0xe7e0d0 }),
  /* inside, the walls whitewashed above a dado of brown paint */
  box(-BX + 0.02, -BX + 0.06, 0, 1.2, BZ, FN - W, 'plaster', { tint: 0x6b4a32 }),
  box(BX - 0.06, BX - 0.02, 0, 1.2, BZ, FN - W, 'plaster', { tint: 0x6b4a32 }),
  /* the front: a pier, the left window, the door between two narrow piers, the right window, a pier */
  box(-BX - W, -5.2, 0, TOP, FN - W, FN, 'plaster', { tint: ROSE }),
  ...shopWindow(-5.2, -1.0),
  box(-1.0, -0.7, 0, TOP, FN - W, FN, 'plaster', { tint: ROSE }),
  box(-0.7, 0.7, 2.6, TOP, FN - W, FN, 'plaster', { tint: ROSE }),
  box(0.7, 1.0, 0, TOP, FN - W, FN, 'plaster', { tint: ROSE }),
  ...shopWindow(1.0, 5.2),
  box(5.2, BX + W, 0, TOP, FN - W, FN, 'plaster', { tint: ROSE }),
  /* the door's leaves stand open against the reveals */
  box(-0.72, -0.66, 0, 2.55, FN - W + 0.02, FN - W + 0.72, 'timber', { tint: 0x3e2a1c }),
  box(0.66, 0.72, 0, 2.55, FN - W + 0.02, FN - W + 0.72, 'timber', { tint: 0x3e2a1c }),
  /* the signboard over the front: dark green, with gilt letters (their words are not read: «Булочная» is our assumption) */
  box(-6.2, 6.2, 3.1, 3.9, FN, FN + 0.1, 'board', { tint: 0x1f3a2c }),
  ...Array.from({ length: 8 }, (_, i) => box(-2.6 + i * 0.68, -2.2 + i * 0.68, 3.32, 3.68, FN + 0.1, FN + 0.12, 'gilt')),
  /* the counter of the shop, the shelves along the back wall almost bare, a few loaves of rye on the lowest; the empty bread trays */
  box(CT.x0, CT.x1, 0, CT.h, CT.z0, CT.z1, 'oak', { tint: 0x5a3a24 }),
  ...[0.9, 1.5, 2.1, 2.7].map((y) => box(-6.2, 6.2, y - 0.04, y, BZ, BZ + 0.48, 'oak', { tint: 0x6a4a2e })),
  ...[-6.2, -2.1, 2.1, 6.2].map((x) => box(x - 0.04, x + 0.04, 0, 2.74, BZ, BZ + 0.48, 'oak', { tint: 0x5a3a24 })),
  ...[3.0, 3.6, 4.25].map((x, i) => box(x, x + 0.42, 0.9, 1.06 + i * 0.01, BZ + 0.1, BZ + 0.36, 'earth', { tint: 0x3e2617 })),
  box(-5.4, -3.2, 1.5, 1.53, BZ + 0.04, BZ + 0.44, 'board', { tint: 0x8a6a46 }),
  box(-1.6, 1.4, 2.1, 2.13, BZ + 0.04, BZ + 0.44, 'board', { tint: 0x8a6a46 }),
  box(-6.0, -4.9, 0, 0.62, -15.9, -14.9, 'timber', { tint: 0x4a3626 }),
  box(-6.05, -4.85, 0.62, 0.66, -15.95, -14.85, 'board', { tint: 0x8a6a46 }),

  /* ———— the south side: the works — a brick block of three storeys, the gate, a second block, the chimney behind ———— */
  house(-62, 8, FS, 34, 14, 3, BRICK, 0, 'plain', 'brick'),
  house(16.4, 62, FS, 34, 12, 3, BRICK, 0, 'plain', 'brick'),
  house(62, 100, FS, 34, H4, 4, PALE),
  house(100, 140, FS, 34, H5, 5, STRAW),
  house(-100, -62, FS, 34, H5, 5, OCHRE),
  house(-140, -100, FS, 34, H4, 4, GREY),
  box(8, 9.2, 0, 4.4, FS, FS + 1.2, 'brick', { tint: 0x8a4a38 }),
  box(15.2, 16.4, 0, 4.4, FS, FS + 1.2, 'brick', { tint: 0x8a4a38 }),
  box(7.9, 9.3, 4.4, 4.6, FS - 0.1, FS + 1.3, 'stone', { tint: 0x77746e }),
  box(15.1, 16.5, 4.4, 4.6, FS - 0.1, FS + 1.3, 'stone', { tint: 0x77746e }),
  /* the gate's iron leaves swung open inwards, the yard beyond it trodden, a low shed across the yard */
  box(9.2, 9.26, 0, 3.4, FS + 1.2, FS + 4.0, 'iron', { tint: 0x2a2b2d }),
  box(15.14, 15.2, 0, 3.4, FS + 1.2, FS + 4.0, 'iron', { tint: 0x2a2b2d }),
  box(9.2, 15.2, -0.1, -0.02, FS, 34, 'earth', { tint: 0x8a857c }),
  box(6, 20, 0, 6, 34, 42, 'brick', { tint: 0x8a4a38, dress: { style: 'plain', floors: 1, bays: 4, roof: 'gable', roofMaterial: 'iron' } }),
  { kind: 'cylinder', at: [-14, 0, 40], size: [3.2, 38, 3.2], material: 'brick', tint: 0x8a4a38 },
  { kind: 'cylinder', at: [-14, 38, 40], size: [3.6, 1.0, 3.6], material: 'brick', tint: 0x6a3a2a },

  /* a tram car stopped on the northern track: its motorman stands by the front platform */
  ...tram(24.2, T1),
];

/* the queue («хвост») along the north pavement, from the bakery's door westward: the people of the crowd, still, facing the door
   (one draw for all of them; their hair and headwear are the crowd's own — bare heads, caps, papakhas, headscarves) */
const hash = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const QUEUE: [number, number, number][] = Array.from({ length: 46 }, (_, i): [number, number, number] => {
  const x = -9.8 - i * 0.56 - (i > 30 ? 0.6 : 0), z = -7.9 + (hash(i + 0.4) - 0.5) * 0.5 + (i % 2 ? 0.45 : 0);
  return [Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(-90 + (hash(i + 2.2) - 0.5) * 60)];
}).filter(([x]) => x > -34.5);
/* a few by the works' gate, waiting to see who comes out */
const AT_GATE: [number, number, number][] = [[18.6, 8.3, 150], [19.3, 7.7, 200], [20.2, 8.6, 230], [5.8, 8.1, 120], [6.5, 8.8, 90]];

const QUEUE_NOTE = 'Полиция 23 февраля: на Выборгской стороне «за последние дни многие совершенно не могли получить хлеба» (Свод сведений, в книге Шляпникова, с. 77); Бьюкенен: люди часами стояли в очередях у булочных и уходили ни с чем (т. 2, p. 58). Длина этой очереди, её люди и их одежда — наши.';

const clutter: Scatter[] = [
  { kind: 'stander', at: QUEUE,
    note: once('Хвост у булочной.', QUEUE_NOTE, at('police1917', 'с. 77'), at('buchanan1923', 'p. 58')) },
  { kind: 'stander', at: AT_GATE,
    note: ours('Люди у заводских ворот.', 'Кто стоял у ворот, источник не пишет; полиция сообщает, что толпы в этот день «снимали с работ работавших товарищей» (Свод сведений, с. 77).', at('police1917', 'с. 77')) },
  { kind: 'lantern', at: [[-40, KN + 0.5, 0], [-12, KN + 0.5, 0], [12, KN + 0.5, 0], [36, KN + 0.5, 0], [-28, KS - 0.5, 0], [0, KS - 0.5, 0], [30, KS - 0.5, 0]],
    note: ours('Уличные фонари.', 'Облик улицы наш: снимков этого квартала 1917 года мы не читали. Фонари — по общему облику петроградских улиц 1910-х годов.') },
  { kind: 'barrel', at: [[-6.4, -8.9, 0], [6.6, -8.95, 40]],
    note: ours('Бочки у булочной.', 'Мелочь улицы, наше допущение.') },
  { kind: 'crate', at: [[6.2, -8.4, 10], [-11.6, -9.0, 80]],
    note: ours('Пустые ящики из-под хлеба.', 'Наше допущение: как привозили хлеб в эту булочную, не записано.') },
  { kind: 'cart', at: [[-44, -4.4, 95]],
    note: ours('Пустые сани-розвальни у обочины.', 'Наше допущение: подвод и саней в источниках этого утра нет; форма — общая для повозки.') },
  { kind: 'horse', at: [[-40.8, -4.6, 95]],
    note: ours('Лошадь в оглоблях.', 'Наше допущение, как и повозка.') },
  { kind: 'chandelier', at: [[-3, -13.2, 0, 3.3], [3, -13.2, 0, 3.3]], scale: 0.22,
    note: ours('Лампы под потолком булочной.', 'Электрическое освещение лавки — наше допущение по облику петроградских магазинов 1910-х годов; об освещении этой булочной ничего не известно.') },
];

/* the column of women from the textile mills, coming down the roadway from the east to the works' gate to call the men out */
const COLUMN: [number, number][] = [[44.0, 2.6], [45.4, 1.6], [46.6, 3.4], [48.0, 2.2], [49.2, 3.0], [50.4, 1.8], [51.6, 2.9], [52.8, 2.2]];
const toGate = (p: [number, number], i: number): [number, number][] => [p, [22 + (i % 3) * 0.9, 3.0 + (i % 4) * 0.8], [11.2 + (i % 3) * 0.9, 7.6 + (i % 2) * 0.7]];
const COLUMN_NOTE = 'Шляпников: «По Выборгским улицам ходили толпы демонстрировавших работниц. По пути к городу они снимали работающих и с криками „долой войну“ и „хлеба“ направлялись к центру города» (Семнадцатый год, кн. 1, с. 74); полиция: «снимая с работ работавших товарищей» (Свод сведений, с. 77). Число, лица и одежда — наши.';

export const vyborgBread1917: RoomScene = {
  schemaVersion: '2.31',
  id: 'vyborg-bread-1917',
  place: 'Петроград',
  title: 'Выборгская сторона: хлебный хвост',
  year: 1917,
  date: '1917-03-08',
  hour: 10.5,
  lat: 59.959,
  lng: 30.349,
  north: 0,
  calendar: 'julian',
  dateLine: '23 февраля (8 марта) 1917 года, утро',
  lede: yes('Выборгская сторона, 23 февраля (8 марта) 1917 года, Женский день. У булочной с утра стоит хвост: хлеба хватает не всем. А по улице уже идут работницы — текстильщицы бросили станки.',
    at('police1917', 'с. 77'), at('kayurov1923', 'с. 158'), at('shlyapnikov1923', 'с. 74')),
  spaces: [
    { id: 'street', name: 'Улица Выборгской стороны', kind: 'street', bounds: [-55, 55, FN + 0.3, FS - 0.3], ceiling: 60,
      blocks: [[CT.x0, CT.x1, FN - 3, FN], [18.2, 30.2, T1 - 1.2, T1 + 1.2], [-45.5, -39.5, -5.6, -3.4], [8, 9.2, FS - 0.2, FS], [15.2, 16.4, FS - 0.2, FS]],
      eye: [-17, 1.7, 3.0], aim: [14, 2.4, -2.2], fov: 54,
      doors: [{ to: 'bakery', at: [0, FN + 0.4], label: 'В булочную' }] },
    { id: 'bakery', name: 'Булочная', kind: 'interior',
      about: { title: 'Булочная, где кончился хлеб', place: 'Петроград, Выборгская сторона', when: '23 февраля (8 марта) 1917 года, утро',
        lede: once('Полки почти пусты, а хвост на улице не кончается. Хлеб в городе есть, но до рабочих он не доходит.', 'Градоначальник: хлеб «быстро расхватывается» пришедшими раньше, «позже же приходившим рабочим уже ничего не оставалось» (с. 336). Булочная и её полки — наши.', at('police1917', 'с. 336')),
        quest: { title: 'Куда делся хлеб?', steps: [
          { prompt: 'Чего все боятся? Поднимите карточку.', need: { item: 'kartochka', state: 1 },
            reveal: yes('Карточек ещё нет, есть слух: фунт взрослому, полфунта ребёнку. Кто успел, берёт про запас.', at('police1917', 'с. 335—336')) },
          { prompt: 'Сколько это — фунт? Свесьте его.', need: { item: 'vesy', state: 1 },
            reveal: yes('Русский фунт — 410 граммов. Городу нужно 50 000 пудов хлеба в день.', at('baedeker1914', 'с. xxxi'), at('fedorov1916', 'с. 54—55')) },
          { prompt: 'Что унесут домой? Развяжите узелок.', need: { item: 'uzelok', state: 1 },
            reveal: yes('Многие, «простояв часами в очередях у булочных, так ничего и не получили».', at('buchanan1923', 'p. 58')) },
        ], finale: once('Эти очереди «в сущности и явились толчком к забастовке», — напишет рабочий Каюров.', 'Один свидетель: В. Н. Каюров, с. 158.', at('kayurov1923', 'с. 158')) } }, bounds: [-BX + 0.4, BX - 0.4, BZ + 0.6, FN - W - 0.3], ceiling: CEIL - 0.05,
      blocks: [[CT.x0 - 0.05, CT.x1 + 0.05, CT.z0 - 0.05, CT.z1 + 0.05], [-6.1, -4.8, -16.0, -14.8], [-BX, BX, BZ, BZ + 0.5]],
      eye: [4.6, 1.7, -10.4], aim: [-1.0, 1.2, -14.5], fov: 62,
      doors: [{ to: 'street', at: [0, FN - W - 0.4], label: 'На улицу' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'vyborg', items: [
      { type: 'blocks', bearing: [200, 340], distance: [180, 700], base: -0.1, count: 90, height: [10, 20], seed: 23 },
      { type: 'blocks', bearing: [20, 160], distance: [180, 700], base: -0.1, count: 90, height: [8, 18], seed: 29 },
      { type: 'blocks', bearing: [330, 30], distance: [200, 900], base: -0.1, count: 60, height: [6, 14], seed: 31 },
    ] }],
    measure: ours('Улица рабочего квартала Выборгской стороны: доходные дома с булочной в нижнем этаже, напротив — кирпичный завод с воротами, посередине два трамвайных пути.',
      'Выборгская часть — «с её фабриками» (Бедекер, 1914, с. 101); трамвай «двадцатка» шёл с Выборгской стороны через Литейный мост (Шляпников, с. 75); трамваи останавливали на углу Финского переулка и Нижегородской улицы (Свод сведений, с. 84). Какая это улица, мер, домов и вывесок источники не дают: всё построено как допущение.',
      at('baedeker1914', 'с. 101'), at('shlyapnikov1923', 'с. 75'), at('police1917', 'с. 84')),
    reconstructed: [
      'Улица наша: ширина 18,9 м, мостовая из булыжника, тротуары из плит, два трамвайных пути с проводом над ними — по общему облику петроградских улиц 1910-х годов; ни плана квартала, ни снимков его в прочитанных источниках нет. Стороны света наши.',
      'Булочная в нижнем этаже четырёхэтажного дома: две витрины, дверь, вывеска с позолотой, прилавок, полки с несколькими ковригами ржаного — наше допущение. Имени хозяина и надписи на вывеске нет: буквы не воспроизведены.',
      'Дома в четыре-пять этажей, один деревянный в два этажа; цвет фасадов — допущение.',
      'Завод напротив — кирпичный корпус в три этажа с воротами, двором и трубой: какой это завод, не сказано. Каюров узнал о забастовке текстильщиц в коридоре завода «Эриксон» (с. 158) — где именно стоял этот завод, мы не читали.',
      'Трамвайный вагон тёмно-красного цвета с открытыми площадками — облик наш; что в этот день трамваи останавливали, сказано в полицейском своде (с. 77, 84), но около часа дня, а не утром.',
      'Зимняя одежда людей (пальто и салопы, платки, валенки, рукавицы) — наша: снимка этой очереди в прочитанном нет.',
      'Снег у обочин и мороз — допущение по соседним дням: 26 февраля Гиппиус пишет «Морозно и светло» (с. 77), Шульгин — «морозный день, ясный» (с. 98); погоды 23 февраля в прочитанном нет.',
      'Утренний час (10:30) выбран для света: полиция пишет, что с утра рабочие Выборгского района «стали прекращать работы и толпами выходить на улицу» (с. 77).',
    ],
  },
  items: [
    {
      id: 'obyavlenie', name: 'Листок на двери булочной', shape: 'smolny-sign', space: 'street', at: [-6.3, 1.35, FN + 0.03], turn: 180, feel: 'paper', lenses: ['society', 'history'],
      caption: ours('«Хлеб распродан». Так в этот день говорили в булочных тем, кто простоял очередь.',
        'Слова — из полицейского свода 23 февраля: у булочной Филиппова на Большом проспекте Петербургской стороны около трёх часов дня толпе «после заявления, что весь хлеб распродан», не досталось ничего (Свод сведений, с. 83). Была ли на двери записка и что в ней стояло, источник не пишет: листок наш.',
        at('police1917', 'с. 83')),
      detail: yes('Градоначальник в тот же день: за двое суток хлеб «быстро расхватывается ранее пришедшими в лавку покупателями, очевидно, в запас, позже же приходившим рабочим уже ничего не оставалось».',
        at('police1917', 'с. 336')),
    },
    {
      id: 'kartochka', name: 'Карточка на хлеб — пока слух', shape: 'smolny-card', space: 'bakery', at: [0.6, CT.h, -12.35], turn: 12, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('Карточек ещё нет: город их только обсуждает. Но слух уже пошёл — по фунту на взрослого, полфунта на ребёнка.',
        at('police1917', 'с. 335')),
      detail: yes('Градоначальник пишет командующему округом: обсуждение карточек «и муссирование его печатью» вызвали волнения «в особенности в рабочей среде». Троцкий считает днём решения о карточках 16 февраля.',
        at('police1917', 'с. 335—336'), at('trotsky1931', 'т. 1, с. 65', 'S')),
      action: { verb: 'Поднять карточку', done: 'Фунт — взрослому, полфунта — ребёнку', states: 2 },
    },
    {
      id: 'vesy', name: 'Весы булочной', shape: 'nov-scales', space: 'bakery', at: [-2.2, CT.h, -12.5], turn: 4, feel: 'metal', lenses: ['science', 'society'],
      caption: yes('Хлеб вешают фунтами: русский фунт — 410 граммов, пуд — 40 фунтов, 16,38 кг.',
        at('baedeker1914', 'с. xxxi (лист 35 распознанного текста)')),
      detail: once('Цену фунта ставила такса градоначальника. В 1916 году город рассчитывал печь хлеб по 3,75 копейки за фунт и продавать его «по крайней мере на 1 к. с фунта дешевле» таксы. Петрограду нужно было 50 000 пудов хлеба в день.',
        'Доклад М. П. Федорова Петроградской думе (1916, с. 54—55). Какой была такса 23 февраля 1917 года, в прочитанном нет; по таблицам у Рида фунт чёрного хлеба в Москве стоил 2½ копейки в августе 1914 года и 12 копеек в августе 1917-го (1919, с. 315).',
        at('fedorov1916', 'с. 54—55'), at('reed1919', 'с. 315')),
      action: { verb: 'Свесить фунт', done: 'Фунт — 410 граммов', states: 2 },
    },
    {
      id: 'kreditka', name: 'Рублёвый кредитный билет', shape: 'smolny-ticket', space: 'bakery', at: [1.5, CT.h, -12.42], turn: -8, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('Рублёвок не хватает: Госбанк печатает их целыми сериями под одним номером, а с конца 1916 года — на тонкой бумаге и худшей краской.',
        at('nashe1926', 'с. 46', 'S')),
      detail: yes('К Февралю рубль стоил около 27 довоенных копеек. «Керенки» в 20 и 40 рублей появятся только осенью 1917 года, при Временном правительстве.',
        at('nashe1926', 'с. 11', 'S')),
    },
    {
      id: 'marka', name: 'Марка вместо медяка', shape: 'smolny-stamp', space: 'bakery', at: [1.95, CT.h, -12.3], turn: 20, feel: 'paper', lenses: ['society', 'science'],
      caption: yes('Медь и серебро ушли из оборота. С конца 1915 года сдачу дают бонами и марками — от копейки до полтинника.',
        at('nashe1926', 'с. 46', 'S')),
      detail: yes('Боны и марки выпускало Казначейство «на одинаковых основаниях с разменной монетой». Рублёвые кредитки в те же месяцы Госбанк выпускал «целыми сериями за одним номером».',
        at('nashe1926', 'с. 46', 'S')),
    },
    {
      id: 'gazeta', name: '«Русская воля»', shape: 'newspaper', space: 'street', at: [3.3, 0.76, FN + 0.14], turn: 180, feel: 'paper', lenses: ['history', 'art'],
      caption: yes('Власти успокаивают газетами: в «Русской воле» и «Вечернем времени» печатают статьи, «разъясняющие истинное положение дела».',
        at('police1917', 'с. 336')),
      detail: yes('Градоначальник просит ещё и цензуру: не пропускать статей о возможном сокращении хлеба, «так как это вызывает повышение требования на продукты». Такого номера газеты мы не читали: на подоконнике — наша газета.',
        at('police1917', 'с. 336')),
      action: { verb: 'Развернуть газету', done: 'Статья о хлебе', states: 2 },
    },
    {
      id: 'listok', name: 'Листок «Товарищи-работницы!»', shape: 'fili-afisha', space: 'street', at: [-3.4, 0.76, FN + 0.1], turn: 96, feel: 'paper', lenses: ['art', 'history'],
      caption: yes('Листок к Дню работниц: «Страшная дороговизна растёт во всех городах, голод стучится во все окна… Мы часами стоим в очередях».',
        at('shlyapnikov1923', 'прил. 17, с. 307')),
      detail: once('«Уже десятый год женщины всех стран отмечают день 23 февраля, как женский рабочий день». Шляпников пишет, что по городу кое-где ходил один такой листок — Междурайонного комитета.',
        'Текст листка — Шляпников, прил. 17, с. 306—307; в заголовке приложения издатель назвал его листком «Петербургского Международного Комитета», а в тексте книги — Междурайонного (с. 74). Подлинника мы не видели.',
        at('shlyapnikov1923', 'с. 74, 306—307')),
      action: { verb: 'Сложить и спрятать', done: 'Листок сложен', states: 2 },
    },
    {
      id: 'uzelok', name: 'Узелок в платке', shape: 'petr-bundle', space: 'bakery', at: [-1.25, 0.95, -12.36], turn: -25, feel: 'cloth', lenses: ['society', 'art'],
      caption: ours('Платок, связанный узлом. С таким стояли в очереди — и уносили домой то, что удалось купить.',
        'Платки и узлы в очереди — наше допущение по облику городской толпы 1917 года; в прочитанных источниках одежда этой очереди не описана. Модель — узелок с горшком и сапогами из сцены 1812 года; в нём есть и коврига.'),
      detail: yes('Бьюкенен записал: многие, «простояв часами в очередях у булочных, так ничего и не получили». А работницам, пишет Шляпников, было тяжелее всех: многие из них «были одновременно и хозяйками дома».',
        at('buchanan1923', 'p. 58'), at('shlyapnikov1923', 'с. 74')),
      action: { verb: 'Развязать узелок', done: 'Коврига, горшок и сапоги', states: 2 },
    },
    {
      id: 'znamya', name: 'Красное знамя', shape: 'banner', space: 'street', at: [14.92, 0, FS - 0.15], turn: 200, feel: 'cloth', lenses: ['art', 'history'],
      caption: yes('Красные знамёна появились в этот день в разных частях города. Надписи на них: хлеба — и не надо ни самодержавия, ни войны.',
        at('trotsky1931', 'т. 1, с. 127', 'S')),
      detail: yes('Министр Протопопов 25 февраля телеграфирует в Ставку: забастовка «вспыхнула» 23-го из-за слухов о хлебных нормах; шествия идут «частью с красными флагами».',
        at('police1917', 'с. 136')),
      action: { verb: 'Развернуть знамя', done: 'Знамя развёрнуто', states: 2 },
    },
  ],
  quest: {
    title: 'С чего начался Февраль',
    steps: [
      { prompt: 'Почему очередь? Прочтите листок на двери булочной.', need: { looked: 'obyavlenie' },
        reveal: yes('Хлеб пекут, но его скупают «в запас» те, кто пришёл раньше. Рабочим после смены уже ничего не остаётся, пишет градоначальник 23 февраля.',
          at('police1917', 'с. 336')) },
      { prompt: 'Что пугает людей? Найдите на прилавке карточку и поднимите её.', need: { item: 'kartochka', state: 1 },
        reveal: yes('Слух о карточках: по фунту на взрослого, по полфунта на ребёнка. «На этой почве», пишет градоначальник, забастовало больше 15 000 рабочих Выборгской стороны.',
          at('police1917', 'с. 335—336')) },
      { prompt: 'Кто вышел первым? Разверните знамя у заводских ворот.', need: { item: 'znamya', state: 1 },
        reveal: yes('Первыми забастовали текстильщицы и прислали делегаток к металлистам. Большевики Выборгского района звали к выдержке, но поддержали стачку — «скрепя сердце».',
          at('kayurov1923', 'с. 158')) },
    ],
    finale: yes('К вечеру встали 50 заводов и фабрик: 87 534 рабочих по счёту участковой полиции, 78 448 — по данным охранного отделения. Это был первый день Февральской революции.',
      at('police1917', 'с. 78')),
  },
  eggs: [
    { id: 'dvadcatka', item: 'listok', title: 'Трамвай «двадцатка»',
      reveal: yes('Вечером Шляпников ехал в город на трамвае № 20. На Литейном мосту полиция проверяла вагоны «по одежке и рукам»: рабочих выгоняли. У него мозоли «уже с год, как исчезли» — его пропустили.',
        at('shlyapnikov1923', 'с. 75')) },
    { id: 'ayvaz', item: 'vesy', title: 'Свой хлеб «Айваза»',
      reveal: yes('На заводе «Айваз» администрация сама пекла рабочим до 1500 фунтов хлеба в день. Завод всё равно забастовал в два часа дня — «под влиянием подстрекательства работающих там женщин», пишет полиция.',
        at('police1917', 'с. 85')) },
    { id: 'dedication', item: 'znamya', title: 'Посвящение',
      reveal: yes('Свои воспоминания о шести днях Февраля рабочий вожак Выборгского района В. Н. Каюров посвятил «женщинам-работницам Выборгского района».',
        at('kayurov1923', 'с. 157')) },
  ],
  horizon: {
    then: yes('На заводах Петроградского района к октябрю 1916 года — 371 317 рабочих, из них 119 937 женщин: почти каждый третий у станка — работница.',
      at('shlyapnikov1923', 'с. 8')),
    today: {
      ...yes('Сегодня школа изучает эти дни в рамке Историко-культурного стандарта — как начало Великой российской революции 1917—1922 годов.',
        at('bogdanova', 'заглавие', 'S')),
      asof: '2017',
    },
    vector: {
      forecast: yes('Двумя днями раньше барышня-машинистка сказала Суханову: «По моему, это начало революции!» Он ей не поверил.',
        at('sukhanov1919', 'с. 14—16')),
      outcome: yes('Через четыре дня перешли на сторону восставших полки гарнизона, а 2 (15) марта во Пскове Николай II отрёкся от престола.',
        at('trotsky1931', 'т. 1, с. 150—151', 'S'), at('shulgin1925', 'с. 177, 180')),
    },
  },
  sametime: [
    { id: 'gippius', date: '1917-03-08', place: 'Петроград, Сергиевская улица',
      line: yes('Зинаида Гиппиус записывает в дневник: «Сегодня беспорядки… Общая версия, что началось на Выборгской, из-за хлеба».', at('gippius1929', 'с. 71')) },
    { id: 'duma', date: '1917-03-08', place: 'Петроград, Таврический дворец',
      line: yes('В Думе бурное заседание: правительство громят за то, что оно не может накормить Петроград, — пишет британский посол Бьюкенен.', at('buchanan1923', 'p. 58')) },
    { id: 'tramway', date: '1917-03-08', place: 'Петроград, Васильевский остров',
      line: yes('В трамвайном парке кондукторы и вагоновожатые требуют хлеба: на 1670 служащих в лавки парка накануне привезли только 5 пудов.', at('police1917', 'с. 84')) },
    { id: 'filippov', date: '1917-03-08', place: 'Петроград, Петербургская сторона',
      line: yes('Около трёх часов у булочной Филиппова на Большом проспекте очереди объявляют: «весь хлеб распродан». Двести человек остаются ни с чем.', at('police1917', 'с. 83')) },
    { id: 'nevsky', date: '1917-03-08', place: 'Петроград, Невский проспект',
      line: yes('В 4 часа 40 минут к Казанскому мосту подходит толпа около тысячи человек, «преимущественно женщин и подростков», с криками «Давайте хлеба!».', at('police1917', 'с. 78')) },
    { id: 'world', date: '1917', place: 'Женщины всех стран',
      line: yes('Листок Дня работниц напоминает: этот день первыми стали отмечать американки, «а к ним уже постепенно присоединились женщины всего мира».', at('shlyapnikov1923', 'прил. 17, с. 306')) },
  ],
  sound: [
    { id: 'crowd', space: 'street', gain: 0.24, note: ours('Говор очереди.', 'Очереди «стояли часами» (Бьюкенен, p. 58); о чём в них говорили, не записано; звук синтезирован.', at('buchanan1923', 'p. 58')) },
    { id: 'steps', space: 'street', gain: 0.2, note: once('Шаги колонны работниц по мёрзлой мостовой.', 'Работницы ходили «толпами» по выборгским улицам (Шляпников, с. 74); звук синтезирован.', at('shlyapnikov1923', 'с. 74')) },
    { id: 'wind', space: 'street', gain: 0.22, note: ours('Морозный ветер.', 'Погода 23 февраля не прочитана; мороз — по соседним дням (Гиппиус, с. 77); звук синтезирован.', at('gippius1929', 'с. 77')) },
    { id: 'clock', space: 'bakery', gain: 0.12, note: ours('Ходики в пустой булочной.', 'Часы в лавке — наше допущение; звук синтезирован.') },
  ],
  people: [
    /* the queue's head, at the bakery's door: workers' wives and working women, an old man, a boy, a lady */
    { id: 'q-first', space: 'street', dress: 'dress-1917', pose: 'stand', at: [-1.3, -8.55], turn: facing([-1.3, -8.55], [0, -9.4]), palette: [0x2a2624, 0x8a7a64, 0x9a3a2c], height: 1.6, wears: { coat: 'salop', color: 0x3a3230, hat: 'shawl', hatColor: 0x8f3a30, hands: 'mittens', feet: 'valenki' },
      note: once('Первая в очереди — пришла затемно.', QUEUE_NOTE, at('police1917', 'с. 77'), at('buchanan1923', 'p. 58')) },
    { id: 'q-2', space: 'street', dress: 'dress-1917', pose: 'stand', at: [-2.0, -7.85], turn: -80, palette: [0x3a3a44, 0xcfc4ae, 0xd8d0c0], height: 1.64, wears: { coat: 'overcoat', color: 0x343c4c, hat: 'kerchief', hatColor: 0xd8d0c0, feet: 'boots' },
      note: ours('Работница в очереди.', 'Зимняя одежда — пальто, платок, валенки — наша, по морозу соседних дней; не сверена по снимку. ' + QUEUE_NOTE, at('police1917', 'с. 77')) },
    { id: 'q-lady', space: 'street', dress: 'dress-1917', pose: 'stand', at: [-2.8, -8.3], turn: -95, palette: [0x2c2a34, 0x4a4040, 0x6a2a3a], height: 1.66, wears: { coat: 'overcoat', color: 0x4a3038, fur: 0x2a211d, hat: 'shawl', hatColor: 0xb8b0a4, hands: 'gloves' },
      note: once('В хвосте не только работницы.', 'Троцкий: к думе с требованием хлеба шла «масса женщин, притом не только работниц» (т. 1, с. 127); его не было в Петрограде. Облик дамы — наш.', at('trotsky1931', 'т. 1, с. 127', 'S')) },
    { id: 'q-talk-1', space: 'street', dress: 'dress-1917', pose: 'talk', at: [-3.6, -7.6], turn: facing([-3.6, -7.6], [-4.2, -8.3]), palette: [0x4a3a2e, 0x8a7a64, 0x6e6a52], height: 1.58, wears: { coat: 'salop', color: 0x4a4034, hat: 'shawl', hatColor: 0x6e6a52, hands: 'mittens', feet: 'valenki' },
      note: ours('Соседки по очереди разговаривают.', 'Наше допущение. ' + QUEUE_NOTE, at('police1917', 'с. 77')) },
    { id: 'q-talk-2', space: 'street', dress: 'dress-1917', pose: 'talk', at: [-4.2, -8.3], turn: facing([-4.2, -8.3], [-3.6, -7.6]), palette: [0x24262a, 0xb8ad98, 0xe0d6c4], height: 1.62, wears: { coat: 'overcoat', color: 0x2c2e34, hat: 'shawl', hatColor: 0xcfc4b0, feet: 'boots' },
      note: ours('Разговор в хвосте.', 'Наше допущение. Слухи о карточках «вызвали волнения в особенности в рабочей среде» (градоначальник, с. 335—336).', at('police1917', 'с. 335—336')) },
    { id: 'q-old', space: 'street', dress: 'blouse-1880s', pose: 'stand', at: [-5.1, -7.75], turn: -100, palette: [0x4a4038, 0x3a3430, 0x2a2420], height: 1.68, wears: { coat: 'overcoat', color: 0x4a423a, hat: 'lamb', hatColor: 0x3a3430, feet: 'valenki' },
      note: ours('Старик в очереди.', 'Наше допущение: кто стоял в хвостах, источники поимённо не называют.') },
    { id: 'q-basket', space: 'street', dress: 'dress-1917', pose: 'stand', holds: 'basket', at: [-6.0, -8.2], turn: -75, palette: [0x2e2a28, 0x8d7d66, 0xa8402e], height: 1.6, wears: { coat: 'salop', color: 0x3e3a3c, hat: 'kerchief', hatColor: 0x9c4434, feet: 'valenki' },
      note: ours('Работница с корзиной.', 'Наше допущение. ' + QUEUE_NOTE, at('police1917', 'с. 77')) },
    { id: 'q-boy', space: 'street', dress: 'worker-1917', pose: 'stand', at: [-6.8, -7.6], turn: -110, palette: [0x3a342e, 0x4a443e, 0x3a342e], height: 1.52, wears: { coat: 'poddyovka', color: 0x4a4036, hat: 'cap', hatColor: 0x33302c, feet: 'valenki' },
      note: once('Подросток — стоит за мать.', 'Подростки были в толпах этого дня: к Казанскому мосту шла толпа «преимущественно женщин и подростков» (Свод сведений, с. 78); что он стоит за мать — наше.', at('police1917', 'с. 78')) },
    { id: 'q-infant', space: 'street', dress: 'dress-1917', pose: 'carry', holds: 'infant', at: [-7.6, -8.1], turn: -90, palette: [0x3e3428, 0x9a8a70, 0x5a4e3e], height: 1.62, wears: { coat: 'salop', color: 0x54483a, hat: 'shawl', hatColor: 0x7a7064, feet: 'valenki' },
      note: once('Солдатка с ребёнком на руках.', 'Троцкий: среди бастовавших текстильщиц, «надо думать, не мало солдатских жён» (т. 1, с. 127); его оценка, не подсчёт. Ребёнок на руках — наше.', at('trotsky1931', 'т. 1, с. 127', 'S')) },
    { id: 'q-cabman', space: 'street', dress: 'peasant-19c', pose: 'stand', at: [-8.4, -7.7], turn: -85, palette: [0x2a3040, 0x3a3a38, 0x6a5a40], height: 1.72, wears: { coat: 'tulup', color: 0x6a5138, hat: 'furcap', hatColor: 0x4a3a2c, hands: 'mittens', feet: 'valenki', sash: 0x7a3a2c },
      note: ours('Мужик в армяке — тоже за хлебом.', 'Наше допущение по облику городской толпы.') },
    { id: 'q-last', space: 'street', dress: 'dress-1917', pose: 'stand', at: [-9.2, -8.15], turn: -95, palette: [0x52463a, 0xc8bca6, 0x2c3e5a], height: 1.66, wears: { coat: 'overcoat', color: 0x5a4c40, hat: 'kerchief', hatColor: 0x3a4a66, feet: 'boots' },
      note: ours('Работница в очереди.', 'Наше допущение. ' + QUEUE_NOTE, at('police1917', 'с. 77')) },
    /* the bakery: the baker behind his counter, two women at it */
    { id: 'baker', space: 'bakery', dress: 'worker-19c', pose: 'work', at: [-0.4, -13.7], turn: 180, palette: [0xd8d0c0, 0x5a4e40, 0xece6d8], height: 1.72,
      note: ours('Булочник за пустым прилавком.', 'Наше допущение: белая рубаха и фартук — облик работника лавки; кто торговал в этой булочной, не сказано.') },
    { id: 'buyer-1', space: 'bakery', dress: 'dress-1917', pose: 'talk', at: [-1.6, -11.5], turn: facing([-1.6, -11.5], [-0.6, -13.6]), palette: [0x2a2a30, 0xb8ad98, 0x8a3a2a], height: 1.6, wears: { coat: 'salop', color: 0x34323a, hat: 'shawl', hatColor: 0x8a4a38, feet: 'valenki' },
      note: ours('Покупательница спорит у прилавка.', 'Наше допущение. Градоначальник: хлеб «быстро расхватывается» пришедшими раньше (с. 336).', at('police1917', 'с. 336')) },
    { id: 'buyer-2', space: 'bakery', dress: 'dress-1917', pose: 'stand', at: [1.9, -11.2], turn: 10, palette: [0x403630, 0x8a7a64, 0xd8d0c0], height: 1.63, wears: { coat: 'overcoat', color: 0x4a4038, hat: 'kerchief', hatColor: 0xc8c0b0, feet: 'boots' },
      note: ours('Покупательница ждёт.', 'Наше допущение.') },
    /* the street: the policeman by the door, the yard man, the soldier and the student who watch, the tram's crew */
    { id: 'gorodovoy', space: 'street', dress: 'greatcoat-1917', pose: 'stand', at: [3.4, -7.4], turn: facing([3.4, -7.4], [-4, -8]), palette: [0x1a1a1c, 0x161618, 0x2f6a3c], height: 1.8,
      note: once('Городовой у булочной.', 'Бедекер: городовые носят «чёрную форму с зелёным приборным сукном» (1914, с. 101); в этот день полиция рассеивала толпы на Выборгской стороне (Свод сведений, с. 77). Шинель фигуры — общая, шашки и бляхи нет.', at('baedeker1914', 'с. 101'), at('police1917', 'с. 77')) },
    { id: 'dvornik', space: 'street', dress: 'peasant-19c', pose: 'work', at: [11.4, -8.4], turn: facing([11.4, -8.4], [11.4, -6.6]), palette: [0x8a7656, 0x6a5a44, 0xe6dfcf], height: 1.7, wears: { coat: 'tulup', color: 0x86694a, hat: 'furcap', hatColor: 0x54442f, hands: 'mittens', feet: 'valenki' },
      note: once('Дворник в полушубке сгребает снег.', 'Бедекер: дворники, «одетые в полушубки», — и привратник, и «младший полицейский чин» (1914, с. 101). Что этот дворник сгребает снег — наше.', at('baedeker1914', 'с. 101')) },
    { id: 'soldier', space: 'street', dress: 'greatcoat-1917', pose: 'stand', at: [21.2, -7.6], turn: facing([21.2, -7.6], [30, 4]), palette: [0x6b6a5c, 0x4d4a3c, 0x3a3328], height: 1.76,
      note: ours('Солдат запасного полка смотрит на колонну.', 'Наше допущение. Троцкий: «запасной» солдат военного времени — не старый солдат кадровой армии (т. 1, с. 127).', at('trotsky1931', 'т. 1, с. 127', 'S')) },
    { id: 'student', space: 'street', dress: 'suit-1917', pose: 'walk', at: [-40, 8.2], path: [[-40, 8.2], [-14, 8.0], [2, 8.1]], palette: [0x26303e, 0x2a2c30, 0xe0dcd2], height: 1.78, wears: { coat: 'overcoat', color: 0x2c3440, hat: 'peakcap', hatColor: 0x2c4468 },
      note: once('Студент идёт смотреть, что случилось.', 'Троцкий: на следующий день в толпе были «синие фуражки студентов» (т. 1, с. 128); его не было в Петрограде. Шинель — наша.', at('trotsky1931', 'т. 1, с. 128', 'S')) },
    /* two men of the works, out of the gate and walking west down the roadway's edge */
    ...([[11.0, 5.0, 0x2e2a26, 0x3e3a36, 1.75], [12.2, 4.4, 0x8a7656, 0x5a4a38, 1.7]] as const).map(([x, z, a, b, h], i) => ({
      id: `out-${i + 1}`, space: 'street', dress: (i ? 'peasant-19c' : 'worker-1917') as 'worker-1917', pose: 'walk' as const, at: [x, z] as [number, number],
      path: [[x, z], [-14, z + 0.1], [-44, z]] as [number, number][], palette: [a, b, i ? 0x6a5a48 : 0x2a2622] as [number, number, number], height: h,
      note: once('Рабочие уходят с завода.', 'Полиция: с утра рабочие Выборгского района «стали прекращать работы и толпами выходить на улицу» (Свод сведений, с. 77). Кто эти двое, куда идут и как одеты (один в пиджаке и картузе, другой в полушубке) — наше.', at('police1917', 'с. 77')),
    })),
    { id: 'motorman', space: 'street', dress: 'greatcoat-1917', pose: 'talk', at: [30.8, -2.0], turn: facing([30.8, -2.0], [31.6, -0.6]), palette: [0x2a2c30, 0x26282c, 0x5a5a5e], height: 1.72,
      note: once('Вагоновожатый у остановленного вагона.', 'Полиция: демонстранты останавливали трамваи и «отнимали у вагоновожатых ключи от электрических двигателей» (Свод сведений, с. 77) — около часа дня. Форма вожатого не сверена.', at('police1917', 'с. 77')) },
    { id: 'tram-worker', space: 'street', dress: 'worker-1917', pose: 'talk', at: [31.6, -0.6], turn: facing([31.6, -0.6], [30.8, -2.0]), palette: [0x2e2a26, 0x3e3a36, 0xa82a22], height: 1.74, wears: { coat: 'poddyovka', color: 0x3a342c, hat: 'cap', hatColor: 0x2c2824, feet: 'boots' },
      note: once('Рабочий требует остановить трамвай.', 'Свод сведений, с. 77, 84: трамваи останавливали на Выборгской стороне. Одежда — наша.', at('police1917', 'с. 77, 84')) },
    /* the column coming down the roadway from the east to the works' gate */
    ...COLUMN.map(([x, z], i) => ({
      id: `column-${i + 1}`, space: 'street', dress: (i === 4 ? 'worker-1917' : i === 7 ? 'blouse-1880s' : 'dress-1917') as 'dress-1917', pose: 'walk' as const, at: [x, z] as [number, number], path: toGate([x, z], i),
      palette: ([[0x2a2624, 0x8a7a64, 0xb8382a], [0x34343c, 0xc8bca6, 0xe0d8c8], [0x4a3a2e, 0x8d7d66, 0x3e3a4a], [0x24262a, 0xb8ad98, 0xa83a30],
        [0x3a342e, 0x4a443e, 0x9a2a22], [0x3e3428, 0x9a8a70, 0xd8cfb8], [0x2c2a30, 0xcfc4ae, 0x7a3a5a], [0x3a3632, 0x4a4038, 0x2a2420], [0x52463a, 0xc8bca6, 0xc0402e]] as [number, number, number][])[i]!,
      height: [1.6, 1.64, 1.58, 1.62, 1.74, 1.66, 1.56, 1.7, 1.61][i]!,
      wears: ([{ coat: 'salop', color: 0x35302e, hat: 'kerchief', hatColor: 0xa83a2c, feet: 'valenki' }, { coat: 'overcoat', color: 0x3a3c46, hat: 'shawl', hatColor: 0xd0c8b8, feet: 'boots' },
        { coat: 'salop', color: 0x54463a, hat: 'shawl', hatColor: 0x4a4658, feet: 'valenki' }, { coat: 'overcoat', color: 0x2c2e33, hat: 'kerchief', hatColor: 0x96382f, feet: 'boots' },
        { coat: 'poddyovka', color: 0x3e382f, hat: 'cap', hatColor: 0x2a2622, feet: 'boots' }, { coat: 'salop', color: 0x4a4034, hat: 'shawl', hatColor: 0xc8bfa8, feet: 'valenki' },
        { coat: 'overcoat', color: 0x37343c, hat: 'kerchief', hatColor: 0x70405a, feet: 'boots' }, { coat: 'overcoat', color: 0x46403a, hat: 'lamb', hatColor: 0x2e2824, feet: 'valenki' }] as const)[i]!,
      note: once(i === 4 ? 'Рабочий идёт с колонной работниц.' : i === 7 ? 'Пожилой рабочий примкнул к колонне.' : 'Работница в колонне: идут снимать с работы соседний завод.', COLUMN_NOTE,
        at('shlyapnikov1923', 'с. 74'), at('police1917', 'с. 77')),
    })),
    /* at the gate: a delegate of the women talks to a man of the works */
    { id: 'delegatka', space: 'street', dress: 'dress-1917', pose: 'talk', at: [12.0, 9.0], turn: facing([12.0, 9.0], [13.2, 9.5]), palette: [0x2a2a2e, 0xd8d0c0, 0xb03028], height: 1.64, wears: { coat: 'overcoat', color: 0x33333a, hat: 'kerchief', hatColor: 0xa8322a, feet: 'boots' },
      note: yes('Делегатка текстильщиц у ворот: работницы «выслали к металлистам делегаток с призывом о поддержке стачки». Ворота и место — наши.',
        at('kayurov1923', 'с. 158'), at('trotsky1931', 'т. 1, с. 126', 'S')) },
    { id: 'metallist', space: 'street', dress: 'worker-1917', pose: 'talk', at: [13.2, 9.5], turn: facing([13.2, 9.5], [12.0, 9.0]), palette: [0x2e2b28, 0x3e3a36, 0x2e2b28], height: 1.76, wears: { coat: 'poddyovka', color: 0x34302c, hat: 'cap', hatColor: 0x26231f, feet: 'boots' },
      note: once('Рабочий завода выслушивает делегатку.', 'Каюров: делегатки пришли «с заявлением о поддержке нами металлистов» (с. 158). Кто их встречал у ворот, он не пишет.', at('kayurov1923', 'с. 158')) },
  ],
  view: 'city',
  clutter,
  smoke: [[-14, 39.2, 40], [20, 17.5, -24], [-48, 21, -22]],
  sources: [
    { id: 'shlyapnikov1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'А. Г. Шляпников',
      title: 'Семнадцатый год. Кн. 1: (Январь, февраль и три дня марта). М.; Пг.: Гос. изд-во, 1923', year: 1923,
      url: 'https://archive.org/details/shljapnikovagsemnadtsatyjgodmpg149',
      note: 'Член Бюро ЦК РСДРП(б), очевидец: 23 февраля провёл на квартире Бюро на Сердобольской улице. Страницы — по колонтитулу на снимках листов (номер листа копии больше страницы на 5—7 из-за вклеенных факсимиле): с. 8 (л. 13), 74—75 (л. 81—82), 306—307 (л. 321—322); прочитано и сверено по снимкам 23.12.2026.' },
    { id: 'police1917', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Петроградское градоначальство; Отделение по охранению общественной безопасности и порядка в столице; министр внутренних дел А. Д. Протопопов (документы в книге А. Г. Шляпникова)',
      title: 'Свод сведений о ходе рабочих беспорядков в городе Петрограде, возникших 23-го февраля 1917 года; донесение градоначальника командующему войсками Петроградского военного округа № 823 от 23 февраля 1917 г.; телеграмма Протопопова в Ставку № 179 от 25 февраля 1917 г. // Шляпников А. Г. Семнадцатый год. Кн. 1. М.; Пг., 1923. С. 77—85, 136, 335—336',
      year: 1923, url: 'https://archive.org/details/shljapnikovagsemnadtsatyjgodmpg149',
      note: 'Полицейский свод (с. 77—85; с. 77 и 335—336 сверены по снимкам л. 84, 350, 351; с. 78, 83—85 — по распознанному тексту л. 85, 90—92), телеграмма Протопопова (с. 136, л. 143; колонтитул «— 136 —» сверен по снимку 24.12.2026, распознанный текст читает его как 186). Документы власти: язык и оценки — их. Прочитано 23.12.2026.' },
    { id: 'kayurov1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. Н. Каюров',
      title: 'Шесть дней Февральской революции // Пролетарская революция. 1923. № 1 (13). С. 157—179', year: 1923,
      url: 'https://archive.org/details/proletarskaya-revolyutsiya-1923-no.-1-13_202610',
      note: 'Рабочий завода «Эриксон», член Выборгского районного комитета большевиков, очевидец. С. 158 сверена по снимку л. 169; с. 157 и 159 — по распознанному тексту л. 168, 170. Прочитано 23.12.2026.' },
    { id: 'gippius1929', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'З. Н. Гиппиус',
      title: 'Синяя книга. Петербургский дневник 1914—1918. Белград, 1929', year: 1929,
      url: 'https://archive.org/details/1914-1918-1929',
      note: 'Запись «23 Февраля. Четверг» (с. 71) сверена по снимку л. 70; запись 26 февраля (с. 77) — по записи исследовательской базы (data/research/v90/raw/life.json). Дореформенная орфография осовременена.' },
    { id: 'sukhanov1919', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Н. Н. Суханов',
      title: 'Записки о революции. Кн. 1: Мартовский переворот. Пб.: изд. З. И. Гржебина, 1919', year: 1919,
      url: 'https://archive.org/details/zapiskiorevoljutsiikn1martovskijpere43',
      note: 'Очевидец. С. 14—16 (разговор 21 февраля и следующие дни) прочитаны по распознанному тексту 23.12.2026.' },
    { id: 'buchanan1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Sir George Buchanan',
      title: 'My Mission to Russia and Other Diplomatic Memories. Vol. 2. London; New York: Cassell, 1923', year: 1923,
      url: 'https://archive.org/details/mymissiontorussi02buch',
      note: 'Посол Великобритании в Петрограде. P. 58 — по записи исследовательской базы (data/research/v90/raw/D.json, сверено по снимку n81) и распознанному тексту; пересказ — перевод редакции.' },
    { id: 'trotsky1931', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Л. Д. Троцкий',
      title: 'История русской революции. Т. 1: Февральская революция. Берлин: Гранит, 1931', year: 1931,
      url: 'https://archive.org/details/istorijarusskojrevoljutsiit1fevralsk17',
      note: 'Троцкого не было в Петрограде в феврале 1917 года: для этих дней — история участника эпохи (отметка S). С. 126—128 прочитаны 23.12.2026; с. 65, 150—151, 270 — по записям исследовательской базы (life.json, D.json).' },
    { id: 'baedeker1914', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'K. Baedeker',
      title: 'Russia, with Teheran, Port Arthur, and Peking. Handbook for Travellers. Leipzig: Karl Baedeker, 1914', year: 1914,
      url: 'https://archive.org/details/russiawithtehera00baed',
      note: 'Путеводитель эпохи: меры веса (с. xxxi), Петербург — части города, дворники и городовые (с. 101, сверено по снимку n194). Прочитано 23.12.2026; перевод редакции.' },
    { id: 'fedorov1916', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'М. П. Федоров, председатель Петроградской городской финансовой комиссии',
      title: 'Война и дороговизна жизни 1916 г.: доклад. Пг.: Городская типография, 1916', year: 1916,
      url: 'https://archive.org/details/vojnaidorogoviznazhizni1916g74',
      note: 'С. 54—55 (городская выпечка хлеба, такса градоначальника) — по распознанному тексту, с. 55 сверена по снимку л. 60. Прочитано 23.12.2026.' },
    { id: 'reed1919', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'John Reed',
      title: 'Ten Days that Shook the World. New York: Boni and Liveright, 1919', year: 1919,
      url: 'https://archive.org/details/B-001-003-825',
      note: 'Таблицы цен (с. 315) — по записи исследовательской базы (data/research/v90/raw/life.json, сверено по изображению n377): Москва, август 1914 и август 1917 года.' },
    { id: 'nashe1926', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Валютное управление Народного комиссариата финансов СССР',
      title: 'Наше денежное обращение: сборник материалов по истории денежного обращения в 1914—1925 гг. М., 1926', year: 1926,
      url: 'https://archive.org/details/nashedenezhnoeobrascheniesbornikmateria625',
      note: 'Изложение задним числом — отметка S. С. 46 прочитана 23.12.2026 по распознанному тексту; с. 11 — по записи исследовательской базы (life.json, сверено по изображению n26).' },
    { id: 'shulgin1925', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. В. Шульгин',
      title: 'Дни: записки. Л.: Прибой, 1925', year: 1925,
      url: 'https://archive.org/details/shulginvvdnizapiskil192590',
      note: 'Отречение во Пскове (с. 177, 180) — по сцене «Псков» и записи исследовательской базы (D.json); морозный день 26 февраля — с. 98.' },
    { id: 'bogdanova', sourceType: 'academic_monograph', authorOrInstitution: 'A. Bogdanova',
      title: 'The Study of the Great Russian Revolution in the Light of Historical and Cultural Standard and the Newest Educational Literature on History in Secondary School',
      year: 2017, note: 'DOI 10.5281/zenodo.1116638; заглавие и аннотация прочитаны (OpenAlex) 16.12.2026 для сцены «Смольный»; здесь — только заглавие.' },
  ],
  weather: { cover: 0.2, snow: true,
    note: ours('Морозное ясное утро — по соседним дням.', 'О погоде 23 февраля записи мы не нашли; 26 февраля Гиппиус пишет «Морозно и светло» (с. 77).', at('gippius1929', 'с. 77')) },
  gaps: [
    'Какая это улица, неизвестно: сцена собрана из того, что источники говорят о Выборгской стороне 23 февраля, а не по плану определённого квартала.',
    'Цены фунта хлеба на 23 февраля 1917 года в прочитанном нет: на весах — такса 1916 года по Федорову и московские таблицы у Рида.',
    'Хлебных карточек 23 февраля ещё не было — только слухи о них; карточка на прилавке изображает слух. Образца петроградской хлебной карточки 1917 года мы не нашли.',
    '«Керенок» в феврале 1917 года ещё не было: они вышли осенью («Наше денежное обращение», с. 11); на прилавке — рублёвый кредитный билет и марка. Облик билета и марки упрощён: изображения не воспроизведены.',
    'Пропуск рабочего на завод не показан: его образца в прочитанном нет.',
    'Безымянные люди очереди — фигуры эпохи, не портреты: лицо у каждого своё, ни с кого не списано. У женщин в платках волос не видно, у мужчин и в толпе причёски и головные уборы разные. Шашки, бляхи и шнура у городового фигура не передаёт.',
    'Сцена утренняя, а остановку трамваев, стычки с полицией и колонны к мостам полиция отмечает около часа дня и позже; стычки и удары не изображены совсем.',
    'Листок «Товарищи-работницы!» издатель книги Шляпникова приписывает в заголовке «Петербургскому Международному Комитету», а сам Шляпников в тексте — Междурайонному.',
    'Число бастовавших в источниках расходится: 87 534 (участковая полиция), 78 448 (охранное отделение), около 90 тысяч (Протопопов, Троцкий), 15 000 на Выборгской стороне (градоначальник днём).',
    'Узелок лежит на прилавке булочной перед покупательницей: в руке его фигура держать не умеет. Знамя стоит на крестовине у столба заводских ворот: кто его вынес, источники не пишут, а нести знамя фигуры не умеют.',
  ],
};
