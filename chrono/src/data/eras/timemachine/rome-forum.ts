/* Римский форум и Священная дорога: весна 90 года н. э., правление Домициана.

   Почему 90 год. Всё, что стоит в сцене, к этому году уже есть: Колизей открыт Титом в 80 году (Oxford Classical Dictionary,
   «Colosseum»), арка Тита освящена около 81 года, в начале правления Домициана (Э. Шмидт, 2010; Ч. Горгони и соавт., 1993:
   «после 81 года»). Конная статуя Домициана на Форуме — 90/91 год (М. Ройо, 2015), Флавиев дворец на Палатине закончен в 92/93
   году: их в сцене нет, они в «В это же время». День и час — реконструкция для света.

   Источники — записи предметов Метрополитен-музея (Open Access API: V для того, что стоит в записи и видно на фотографии) и
   статьи и статьи словаря с DOI, прочитанные по аннотациям (S). Античные тексты (Светоний, Дион Кассий, Марциал) в печатном
   издании при проверке не прочитаны: цитат нет, Марциал и Тиридат — по исследователям.

   План. Ось сцены s проложена от ростр к арке Тита (около 385 м, азимут около 125°, т. е. на 35° южнее востока) по нашим
   приблизительным координатам: ростры 41,8926° с. ш., 12,4847° в. д.; арка Тита 41,8906°, 12,4885°; Колизей 41,8902°,
   12,4922°. Мера Колизея — по словарю, всё остальное — реконструкция, перечисленная в fabric.reconstructed.

   Схема 2.6 (16 декабря 2026, заметка data/research/v67/streets-upgrade.md): колоннады и аркады с ордерами вместо колонн-цилиндров,
   Колизей с ярусами аркад (тосканский, ионический, коринфский — Бесте, OCD) и ступенями трибун, Палатин и Капитолий — холмы с
   террасами, храмы Божественного Юлия (29 до н. э.) и Согласия, храм Юпитера на Капитолии (восстановлен Домицианом), Священная
   дорога из плит, деревья, лотки, постаменты, дым. Проверка дат: всё, что стоит, построено до 90 года; храм Антонина и Фаустины
   (середина II века), арка Септимия Севера, храм Венеры и Ромы и базилика Максенция — позже, их в сцене нет. Повозок нет — см. gaps.
   Лестница (stair) поднимается к своему −z: её подножие обращено туда же, куда смотрит фасад (+z части). */

import type { FabricPart, RoomScene, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the plan along the Via Sacra: s from the Rostra (west-north-west) to the Arch of Titus (east-south-east), t across it
   (t > 0 — the south-west side: Basilica Julia, Castor, Vesta, the Palatine) ———— */
const A = (35 * Math.PI) / 180, C = Math.cos(A), S = Math.sin(A);
const r1 = (n: number) => Math.round(n * 100) / 100;
const P = (s: number, t: number): [number, number] => [r1(s * C - t * S), r1(s * S + t * C)];
/** a point of the plan at height y: [x, y, z] */
const xyz = (s: number, y: number, t: number): [number, number, number] => { const [x, z] = P(s, t); return [x, y, z]; };
/** the turn (degrees) of a figure at a looking at b: figures face −z at turn 0 */
const facing = (a: [number, number], b: [number, number]): number => r1((Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) * 180) / Math.PI);
type M = FabricPart['material'];
/** a box aligned with the road: ls along it, lt across */
const sbox = (s: number, y: number, t: number, ls: number, h: number, lt: number, material: M, more: Partial<FabricPart> = {}): FabricPart => {
  const [x, z] = P(s, t);
  return { kind: 'box', at: [x, y, z], size: [ls, h, lt], turn: -35, material, ...more };
};
const cyl = (s: number, y: number, t: number, d: number, h: number, material: M): FabricPart => {
  const [x, z] = P(s, t);
  return { kind: 'cylinder', at: [x, y, z], size: [d, h, d], material };
};
/** 2.6: the turn that sends a part's own +z (its front: a porch, the foot of a stair) towards a side of the plan. A part's own x then
 *  runs across that front. */
type Face = '+s' | '-s' | '+t' | '-t';
const TURN: Record<Face, number> = { '+t': -35, '-t': 145, '+s': 55, '-s': -125 };
const UNIT: Record<Face, [number, number]> = { '+t': [0, 1], '-t': [0, -1], '+s': [1, 0], '-s': [-1, 0] };
/** a 2.6 part (column, colonnade, arcade, stair, mound, a dressed box) on the plan, its front towards `face` */
const on = (kind: FabricPart['kind'], s: number, y: number, t: number, size: [number, number, number], material: M, face: Face,
  more: Partial<FabricPart> = {}): FabricPart => ({ kind, at: xyz(s, y, t), size: size.map(r1) as [number, number, number], turn: TURN[face], material, ...more });
/** the walker's block: the axis-aligned box around a rectangle of the plan */
const block = (s: number, t: number, ls: number, lt: number): [number, number, number, number] => {
  const pts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => P(s + a! * ls / 2, t + b! * lt / 2));
  const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
};

/** A temple on its podium (2.6): the podium, the cella, the colonnade of the front (and, for a peripteros, of the sides and the back),
 *  the pitched roof with its ridge from front to back, the stair before the front. `w` runs across the front, `d` from front to back;
 *  `y` — the ground under the podium. Every measure is a reconstruction (fabric.reconstructed). */
interface TempleSpec { s: number; t: number; y?: number; w: number; d: number; face: Face; pod: number; col: number; dia: number;
  order: NonNullable<FabricPart['order']>; front: number; side?: number; back?: boolean; roof: number; stair?: number; cella?: M }
function temple(o: TempleSpec): FabricPart[] {
  const y = o.y ?? 0, [fs, ft] = UNIT[o.face], [ls, lt] = [-ft, fs];
  const pt = (f: number, l: number): [number, number] => [o.s + fs * f + ls * l, o.t + ft * f + lt * l];
  const side: Face = o.face === '+t' || o.face === '-t' ? '+s' : '+t';
  const at = (f: number, l: number, yy: number) => { const [s, t] = pt(f, l); return [s, yy, t] as const; };
  const out: FabricPart[] = [];
  const put = (kind: FabricPart['kind'], [s, yy, t]: readonly [number, number, number], size: [number, number, number], m: M, face: Face, more: Partial<FabricPart> = {}) =>
    out.push(on(kind, s, yy, t, size, m, face, more));
  const top = y + o.pod;
  put('box', at(0, 0, y), [o.w, o.pod, o.d], 'travertine', o.face);
  put('colonnade', at(o.d / 2 - o.dia, 0, top), [o.w - o.dia, o.col, o.dia], 'marble', o.face, { order: o.order, count: o.front });
  if (o.side) {
    for (const k of [-1, 1]) put('colonnade', at(0, k * (o.w / 2 - o.dia), top), [o.d - 2 * o.dia, o.col, o.dia], 'marble', side, { order: o.order, count: o.side });
    if (o.back) put('colonnade', at(-(o.d / 2 - o.dia), 0, top), [o.w - o.dia, o.col, o.dia], 'marble', o.face, { order: o.order, count: o.front });
  }
  const inset = o.side ? 3 * o.dia : 0.6, deep = o.side ? o.d - 6 * o.dia : o.d * 0.62;
  put('box', at(o.side ? 0 : -(o.d - deep) / 2, 0, top), [o.w - 2 * inset, o.col, deep], o.cella ?? 'marble', o.face);
  put('gable', at(0, 0, top + o.col), [o.w + 0.6, o.roof, o.d + 0.6], 'tile', o.face);
  if (o.stair) put('stair', at(o.d / 2 + o.stair / 2, 0, y), [o.w * 0.7, o.pod, o.stair], 'marble', o.face, { count: Math.round(o.pod / 0.3) });
  return out;
}
/** a thing of the clutter at a point of the plan, turned (its front, −z, towards `face`) */
const spot = (s: number, t: number, face?: Face): [number, number, number] => [...P(s, t), face ? (TURN[face] + 180) % 360 : 0];

const ARCH = 192, ROSTRA = -170, COL = { s: 469, t: -140 };

/* The Flavian Amphitheatre (2.6): the oval 187.75 × 155.60 m drawn as a polygon of sixteen sides; on each side three storeys of
   arcades, five arches to a storey (eighty round the oval), with the engaged half-columns Tuscan, Ionic and Corinthian (Beste, OCD),
   and the attic of 14.55 m to 48.5 m; inside, the tiers of the cavea as sixteen flights falling to the arena of 77.50 × 45.60 m. */
const COL_TIERS: [number, number, NonNullable<FabricPart['order']>][] = [[0, 10.5, 'tuscan'], [10.5, 11.85, 'ionic'], [22.35, 11.6, 'corinthian']];
function amphitheatre(): FabricPart[] {
  const out: FabricPart[] = [], a = 187.75 / 2, b = 155.6 / 2, n = 16, depth = 5.2, run = 50;
  const [cx, cz] = P(COL.s, COL.t);
  const v = (k: number): [number, number] => { const f = (2 * Math.PI * (k + 0.5)) / n; return P(COL.s + a * Math.cos(f), COL.t + b * Math.sin(f)); };
  for (let k = 0; k < n; k++) {
    const [x1, z1] = v(k), [x2, z2] = v(k + 1), dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
    let turn = (Math.atan2(-dz, dx) * 180) / Math.PI;
    const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
    /* the part's own +z must point to the arena (the foot of the cavea's flight) */
    const zx = Math.sin((turn * Math.PI) / 180), zz = Math.cos((turn * Math.PI) / 180);
    if (zx * (cx - mx) + zz * (cz - mz) < 0) turn += 180;
    const ix = Math.sin((turn * Math.PI) / 180), iz = Math.cos((turn * Math.PI) / 180);
    const T = r1(turn), w = r1(len + 0.4);
    for (const [y, h, order] of COL_TIERS) out.push({ kind: 'arcade', at: [r1(mx), y, r1(mz)], size: [w, h, depth], turn: T, material: 'travertine', order, count: 5 });
    out.push({ kind: 'box', at: [r1(mx), 33.95, r1(mz)], size: [w, 14.55, depth], turn: T, material: 'travertine' });
    const off = depth / 2 + run / 2;
    out.push({ kind: 'stair', at: [r1(mx + ix * off), 0, r1(mz + iz * off)], size: [w, 40, run], turn: T, material: 'travertine', count: 14 });
  }
  /* the arena's sand: three overlapping discs make its oval */
  for (const ds of [-16, 0, 16]) out.push(cyl(COL.s + ds, 0, COL.t, 45.6, 0.3, 'sand'));
  return out;
}

const vestaRing = Array.from({ length: 12 }, (_, i) => (i * 30 * Math.PI) / 180);
const fabric: FabricPart[] = [
  /* the ground; the Palatine to the south-west, a hill with a smooth crown and the terrace of the palace on it; the Capitoline to the
     west-north-west with the Area Capitolina and Domitian's temple of Jupiter */
  { kind: 'box', at: [150, -0.14, 0], size: [1600, 0.1, 1600], material: 'earth' },
  on('mound', 140, -0.1, 205, [400, 36, 250], 'grass', '+t'),
  sbox(130, 22, 200, 150, 14, 80, 'grass'),
  sbox(100, 36, 185, 80, 17, 40, 'brick', { tint: 0xc9a27a, dress: { style: 'classical', floors: 3, bays: 16, roof: 'flat', plinth: 1.2 } }),
  on('mound', -330, -0.1, 10, [200, 40, 280], 'grass', '+t'),
  sbox(-335, 8, 40, 90, 32.1, 100, 'travertine'),
  ...temple({ s: -335, t: 35, y: 40, w: 52, d: 60, face: '+t', pod: 4, col: 16, dia: 1.9, order: 'corinthian', front: 6, side: 9, roof: 7, stair: 6 }),
  /* the square of the Forum (paving) */
  sbox(-105, -0.06, -2, 140, 0.06, 64, 'travertine'),
  /* the Rostra: a marble platform with bronze prows on its face */
  sbox(ROSTRA, 0, 0, 12, 3.4, 24, 'marble'),
  ...[-9, -5.4, -1.8, 1.8, 5.4, 9].map((t) => sbox(ROSTRA + 6.3, 1.4, t, 0.8, 0.7, 0.5, 'bronze')),
  /* the Temple of Saturn behind the Rostra: high podium, six columns to the Forum, the stair */
  ...temple({ s: -206, t: 22, w: 22, d: 40, face: '+s', pod: 9, col: 12.8, dia: 1.4, order: 'ionic', front: 6, roof: 4, stair: 5 }),
  /* the Temple of Concord at the foot of the Capitoline, its wide cella across */
  ...temple({ s: -214, t: -26, w: 40, d: 24, face: '+s', pod: 6, col: 13, dia: 1.3, order: 'corinthian', front: 6, roof: 4, stair: 4 }),
  /* the Curia: the senate house on the north side, its bronze door to the Comitium */
  on('box', -165, 0, -50, [21, 20, 27], 'plaster', '+s', { tint: 0xd8cdb8, dress: { style: 'classical', floors: 1, bays: 3, roof: 'gable', roofMaterial: 'tile', plinth: 1 } }),
  sbox(-165, 0, -36.4, 4, 7, 0.3, 'bronze'),
  /* the Basilica Aemilia (north): the hall and its two storeys of arcades to the Forum; the step before them */
  on('box', -100, 0, -60, [90, 18, 30], 'marble', '-t', { dress: { style: 'classical', floors: 0, roof: 'gable', roofMaterial: 'tile' } }),
  on('arcade', -100, 0, -41.5, [90, 9, 6], 'marble', '-t', { order: 'tuscan', count: 16 }),
  on('arcade', -100, 9, -41.5, [90, 7.5, 6], 'marble', '-t', { order: 'ionic', count: 16 }),
  sbox(-100, 0, -37.6, 90, 0.45, 1.2, 'stone'),
  /* the Basilica Julia (south): the hall and its two storeys of arcades; the step */
  on('box', -100, 0, 58, [100, 18, 39], 'marble', '+t', { dress: { style: 'classical', floors: 0, roof: 'gable', roofMaterial: 'tile' } }),
  on('arcade', -100, 0, 35.5, [100, 9, 6], 'marble', '+t', { order: 'tuscan', count: 18 }),
  on('arcade', -100, 9, 35.5, [100, 8, 6], 'marble', '+t', { order: 'tuscan', count: 18 }),
  sbox(-100, 0, 31.8, 100, 0.45, 1.2, 'stone'),
  /* the Temple of Castor: podium, eight columns to the road, eleven a side, the back, the stair */
  ...temple({ s: -34, t: 57, w: 30, d: 40, face: '-t', pod: 7, col: 14.3, dia: 1.45, order: 'corinthian', front: 8, side: 11, back: true, roof: 5, stair: 5 }),
  /* the Temple of Divus Iulius at the east end of the square, facing the Rostra */
  ...temple({ s: -50, t: 17, w: 20, d: 24, face: '-s', pod: 5.5, col: 11.5, dia: 1.1, order: 'ionic', front: 6, roof: 3.6, stair: 4 }),
  /* the round Temple of Vesta: base, twelve columns, the round cella, the ring of the entablature, the bronze roof */
  cyl(2, 0, 30, 15, 3, 'travertine'),
  ...vestaRing.map((a) => ({ kind: 'column' as const, at: xyz(2 + 6.2 * Math.cos(a), 3, 30 + 6.2 * Math.sin(a)), size: [0.6, 7, 0.6] as [number, number, number], material: 'marble' as const, order: 'corinthian' as const })),
  cyl(2, 3, 30, 9.6, 7, 'marble'),
  cyl(2, 10, 30, 14, 0.8, 'marble'), { kind: 'cone', at: xyz(2, 10.8, 30), size: [15, 4, 15], material: 'bronze' },
  /* the shops along the Via Sacra up to the Velia, two storeys, and the porticoes before them */
  sbox(95, 0, -19.5, 170, 8, 10, 'brick', { tint: 0xb9714f, dress: { style: 'roman', floors: 2, bays: 24, roof: 'flat', roofMaterial: 'tile' } }),
  sbox(110, 0, 19.5, 140, 8, 10, 'brick', { tint: 0xb9714f, dress: { style: 'roman', floors: 2, bays: 20, roof: 'flat', roofMaterial: 'tile' } }),
  on('colonnade', 96, 0, -12.6, [164, 5.8, 0.55], 'travertine', '+t', { order: 'tuscan', count: 21 }),
  on('colonnade', 110, 0, 12.6, [136, 5.8, 0.55], 'travertine', '-t', { order: 'tuscan', count: 17 }),
  sbox(96, 5.8, -13.6, 166, 0.3, 2.6, 'tile'), sbox(110, 5.8, 13.6, 138, 0.3, 2.6, 'tile'),
  /* the Arch of Titus over the road: two piers, the span over the bay, the attic, engaged columns on both faces */
  sbox(ARCH, 0, -4.71, 4.75, 11, 4.07, 'marble'), sbox(ARCH, 0, 4.71, 4.75, 11, 4.07, 'marble'),
  sbox(ARCH, 8.3, 0, 4.75, 2.7, 5.36, 'marble'), sbox(ARCH, 11, 0, 5.05, 4.4, 13.5, 'marble'),
  ...[-2.5, 2.5].flatMap((ds) => [-6.3, -3.1, 3.1, 6.3].map((t): FabricPart => ({ kind: 'column', at: xyz(ARCH + ds, 1.2, t), size: [0.8, 8.6, 0.8], material: 'marble', order: 'corinthian' }))),
  /* the Flavian Amphitheatre */
  ...amphitheatre(),
  /* the benches by the Curia and by the Arch */
  sbox(-152, 0, -35, 3.2, 0.45, 0.8, 'stone'),
  sbox(ARCH - 6, 0, 7.5, 1, 0.6, 1, 'stone'),
];

export const romeForum: RoomScene = {
  schemaVersion: '2.18',
  id: 'rome-forum',
  place: 'Рим',
  title: 'Римский форум и Священная дорога',
  year: 90,
  date: '0090-04-15',
  hour: 10,
  lat: 41.8916,
  lng: 12.4866,
  calendar: 'julian',
  dateLine: '90 год н. э., весна',
  person: { name: 'Домициан, император', life: 'правил в 81—96 годах' },
  lede: yes('90 год, Римом правит Домициан. Священная дорога ведёт с Форума к новой арке Тита, а за ней встаёт Колизей, открытый десять лет назад.',
    at('richmond2016', 'статья «via Sacra», аннотация', 'S'), at('schmidt2010', 'аннотация', 'S'), at('beste2016', 'статья «Colosseum», аннотация', 'S')),
  spaces: [
    { id: 'forum', name: 'Форум и Священная дорога', kind: 'street', bounds: [-165, 177, -128, 136], ceiling: 120,
      blocks: [block(ROSTRA, 0, 12, 24), block(2, 30, 15, 15), block(ARCH, -4.71, 4.75, 4.07), block(ARCH, 4.71, 4.75, 4.07),
        block(-34, 54.5, 30, 45), block(-51, 17, 30, 20), block(-152, -35, 3.2, 0.8), block(ARCH - 6, 7.5, 1, 1)],
      eye: xyz(-140, 1.7, 6), aim: xyz(200, 8, 0), fov: 55,
      doors: [] },
  ],
  fabric: {
    parts: fabric,
    /* B-52: the Forum lies in the middle of the city: tenement blocks (insulae, several storeys) on every side beyond the hills, seen
       in a free flight — a type, not a plan; the gap below says so */
    features: [{ kind: 'skyline', id: 'roma-90', items: [
      { type: 'blocks', bearing: [0, 360], distance: [260, 900], count: 200, height: [10, 18], seed: 90 },
      { type: 'blocks', bearing: [0, 360], distance: [900, 2200], count: 260, height: [9, 16], seed: 91 },
    ] }],
    measure: yes('Колизей — овал 187,75 × 155,60 м, фасад из травертина 48,5 м: три яруса аркад с полуколоннами тосканского, ионического и коринфского ордеров и аттик с коринфскими пилястрами. На Форуме — курия, базилики Юлия и Эмилия, ростры, храмы Кастора, Сатурна, Весты, Согласия и Божественного Юлия (освящён в 29 году до н. э.).',
      at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('thomas2001', 'аннотация диссертации', 'S'),
      at('phillips2011', 'с. 371—388, аннотация', 'S'), at('kiss2024', 'аннотация', 'S')),
    reconstructed: [
      'Положение ростр, арки Тита и Колизея — по нашим приблизительным координатам, без сверки с обмерным планом; ось Форума и дороги упрощена до одной прямой (на 35° южнее востока).',
      'Размеры и высоты храмов, базилик, курии и ростр, число колонн — реконструкция: обмерных планов при проверке не прочитали. Курия — простой объём: нынешнее здание — перестройка Диоклетиана (Миддлтон, 1886).',
      'Ордера храмов и базилик — допущение: прочитанные аннотации их не называют. Кастор, Согласие, Веста и Юпитер Капитолийский даны коринфскими, Сатурн и Божественный Юлий — ионическими, аркады базилик — с тосканскими полуколоннами, как нижний ярус Колизея.',
      'Арка Тита: 13,5 × 4,75 м, высота 15,4 м, пролёт 5,36 × 8,3 м — по общим справочным цифрам, источником при проверке не сверены. Её полуколонны — сложного (композитного) ордера, одни из самых ранних точно датированных (Д. Стронг, 1960, по Д. С. Робертсону); композитной капители у движка нет, и они нарисованы коринфскими.',
      'Колизей — многоугольник в шестнадцать сторон по нашим приблизительным координатам; по пять арок на ярус в каждой стороне (восемьдесят по кругу) — допущение: в прочитанной аннотации числа арок нет. Ордера полуколонн по ярусам — по Х.-Ю. Бесте (OCD); высоты ярусов (10,5, 11,85, 11,6 м) и аттика (14,55 м) — допущение при общей высоте 48,5 м. Ряды трибун — шестнадцать ступенчатых маршей к арене: условность.',
      'Лавки и портики вдоль Священной дороги — по общему описанию словаря (лавки ювелиров после пожара 64 года); их ритм, два этажа, черепичная кровля и цвет штукатурки — допущение.',
      'Мостовая Форума из травертина и мостовая Священной дороги из каменных плит с бордюрами, медная кровля храма Весты, бронзовые носы кораблей на рострах — допущение.',
      'Палатин и Капитолий — холмы с гладкой вершиной. На Палатине — терраса и дом Тиберия (Domus Tiberiana — часть дворцового комплекса Домициана: Д. Ночера, 2018); его объём и цвет — допущение. На Капитолии — площадка и храм Юпитера, восстановленный Домицианом из пентелийского мрамора (Романо и соавт., 2012); размеры, ордер и ориентация храма — допущение.',
      'Храм Весты круглый, как на ауреусах Веспасиана с храмом Весты (С. Арсенас и Дж. Уотсон, 2023); круглая целла, число колонн и их ордер — допущение.',
      'Храмы Божественного Юлия (освящён в 29 году до н. э.: Д. Филлипс, 2011) и Согласия (обновлён при Августе: Ж. Кисс, 2024) — по общему типу римского храма на подиуме; их размеры, ордер и ориентация — допущение.',
      'Кровли храмов, базилик и курии — черепичные, по общему типу римских построек; материал и цвет черепицы — допущение.',
      'Дым над храмом Весты — огонь её культа (Миддлтон, 1886, о храме и культе Весты); дым у жертвенника перед храмом Юпитера — допущение.',
      'День и час (15 апреля 90 года по григорианскому счёту, 10:00) выбраны для света.',
    ],
  },
  items: [
    {
      id: 'coin-titus', name: 'Сестерций Тита', shape: 'coin', space: 'forum', at: xyz(-96, 0.45, 31.8),
      lenses: ['history', 'society'], feel: 'metal',
      caption: yes('Сестерций Тита, 80—81 годы: бронза, 3,4 см. На обороте — колесница и буквы S P Q R: «Сенат и народ римский».',
        at('met-titus', 'запись предмета 08.170.117 и фотография оборота')),
      detail: yes('В эти годы Тит открывает амфитеатр, который его отец Веспасиан начал строить в 71—72 годах на добычу, взятую в Иерусалиме.',
        at('beste2016', 'статья «Colosseum», аннотация', 'S')),
      action: { verb: 'Перевернуть монету', done: 'Монета перевёрнута', states: 2 },
    },
    {
      id: 'aureus', name: 'Ауреус Веспасиана', shape: 'coin', space: 'forum', at: xyz(-80, 0.45, -37.6), lenses: ['history'], feel: 'metal',
      caption: yes('Золотой ауреус Веспасиана, 77—78 годы, 2 см. Веспасиан правил в 69—79 годах; его сыновья — Тит и Домициан.',
        at('met-aureus', 'запись предмета 99.35.163'), at('schmidt2010', 'аннотация', 'S')),
      detail: yes('Амфитеатр Флавиев Веспасиан финансировал в 71—72 годах из богатств, взятых при завоевании Иерусалима; Домициан достроил квартал вокруг него.',
        at('beste2016', 'статья «Colosseum», аннотация', 'S')),
      action: { verb: 'Перевернуть монету', done: 'Монета перевёрнута', states: 2 },
    },
    {
      id: 'bust', name: 'Мраморный портрет', shape: 'bust', space: 'forum', at: xyz(-120, 0, -34.5), turn: 145, lenses: ['art'], feel: 'stone',
      caption: yes('Мраморный портрет мужчины, 81—96 годы — время Домициана; 41,9 см. Метрополитен-музей, 09.221.5.',
        at('met-bust', 'запись предмета 09.221.5')),
      detail: ours('Портрет поставлен у базилики Эмилия нами: где он стоял в древности, запись музея не говорит.', 'Запись Метрополитен-музея 09.221.5 (датировка 81—96 гг.); место — допущение.'),
    },
    {
      id: 'lamp', name: 'Масляная лампа', shape: 'lamp', space: 'forum', at: xyz(-104, 0.45, 31.8), lenses: ['society', 'science'], feel: 'glass',
      caption: yes('Стеклянная масляная лампа второй половины I века, 11,1 см. Метрополитен-музей, 74.51.286.',
        at('met-lamp', 'запись предмета 74.51.286')),
      detail: ours('Лампа на ступенях базилики — наша деталь: так торговцы могли светить себе в тёмной галерее.', 'Запись Метрополитен-музея 74.51.286; место и назначение — допущение.'),
      action: { verb: 'Зажечь лампу', done: 'Лампа горит', states: 2 },
    },
    {
      id: 'inkwell', name: 'Чернильница и стиль', shape: 'inkwell', space: 'forum', at: xyz(-153, 0.45, -35), lenses: ['society'], feel: 'clay',
      caption: yes('Глиняная чернильница и бронзовый стиль I—II веков. Рядом курия — дом, где заседает сенат.',
        at('met-inkwell', 'запись предмета 26.60.34'), at('thomas2001', 'аннотация диссертации', 'S')),
    },
    {
      id: 'scroll', name: 'Свиток эпиграмм', shape: 'scroll', space: 'forum', at: xyz(-151, 0.45, -35), lenses: ['art', 'history'], feel: 'paper',
      caption: yes('Марциал приехал в Рим около 64 года. К открытию Колизея в 80-м он написал «Книгу зрелищ», потом — двенадцать книг эпиграмм.',
        at('roman2016', 'статья «Martial, Latin poet», аннотация', 'S')),
      detail: ours('Свиток — наш образ книги: в каком виде Марциал выпускал свои книги, прочитанные нами источники не говорят.', 'Статья словаря о Марциале (Oxford Classical Dictionary).'),
      action: { verb: 'Развернуть свиток', done: 'Свиток развёрнут', states: 2 },
    },
    {
      id: 'marble', name: 'Пентелийский мрамор', shape: 'slab', space: 'forum', at: xyz(ARCH - 6, 0.6, 7.5), lenses: ['science', 'history'], feel: 'stone',
      caption: yes('Арка Тита почти целиком из белого мрамора горы Пентеликон под Афинами — так показали изотопные анализы проб.',
        at('gorgoni1993', 'аннотация', 'S'), at('romano2012', 'аннотация', 'S')),
      detail: yes('Пентелийский мрамор Домициан брал и для восстановленного Капитолия, портика Октавии, своей арки: так он связывал Рим с Афинами, городом своей покровительницы Афины-Минервы.',
        at('romano2012', 'аннотация', 'S')),
    },
  ],
  quest: {
    title: 'Дорога триумфа',
    steps: [
      { prompt: 'Найдите белый мраморный блок у арки в конце Священной дороги.', need: { looked: 'marble' },
        reveal: yes('Рельефы арки показывают триумф 71 года над Иудеей. Арку освятили около 81 года, в начале правления Домициана, в память о брате.',
          at('schmidt2010', 'аннотация', 'S'), at('gorgoni1993', 'аннотация', 'S')) },
      { prompt: 'Переверните сестерций на ступенях базилики Юлия.', need: { item: 'coin-titus', state: 1 },
        reveal: yes('Колизей построен на добычу Иудейской войны: Веспасиан начал, Тит открыл в 80 году. Овал 187,75 × 155,60 м, до 55 000 зрителей.',
          at('beste2016', 'статья «Colosseum», аннотация', 'S')) },
      { prompt: 'Включите линзу «ИЗО и литература».', need: { lens: 'art' },
        reveal: yes('Марциал видел, как строили амфитеатр, и ставил его выше пирамид, чудес Вавилона и храма Артемиды Эфесской.',
          at('stekelenburg1990', 'аннотация', 'S')) },
    ],
    finale: yes('В 66 году здесь, у ростр Августа, парфянский царевич Тиридат I склонился перед Нероном и получил корону Армении на глазах у римского народа.',
      at('clark2021', 'аннотация, с. 269—296', 'S'), at('nabel2020', 'аннотация', 'S')),
  },
  eggs: [
    { id: 'colossus', item: 'aureus', title: 'Откуда имя «Колизей»',
      reveal: yes('Амфитеатр прозвали Колизеем по колоссальной статуе рядом с ним. А конная статуя Домициана на Форуме, по М. Ройо, вторила Колоссу Нерона.',
        at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('royo2015', 'аннотация, с. 61—86', 'S')) },
    { id: 'pius', item: 'marble', title: 'Арка через 1700 лет',
      reveal: yes('Арку Тита восстановили в 1823 году при папе Пии VII.', at('mason2019', 'аннотация', 'S')) },
    { id: 'bookshop', item: 'scroll', title: 'Книжные лавки Марциала',
      reveal: yes('В Аргилете, между базиликой Эмилия и курией, были лавки книготорговцев Атректа и Секунда — к ним заходил Марциал.',
        at('bordoni2023', 'аннотация', 'S')) },
  ],
  horizon: {
    then: yes('90 год: правит Домициан (81—96). Арка Тита освящена около 81 года, Колизей открыт в 80-м; в 90—91 годах на Форуме встанет конная статуя императора.',
      at('schmidt2010', 'аннотация', 'S'), at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('royo2015', 'аннотация', 'S')),
    today: {
      ...yes('С 2012 года в Институте строительной физики Фраунгофера рассчитывают, как звучали Форум и курия Юлия. Арку Тита восстановили в 1823 году; Колизей — крупнейший амфитеатр римского мира.',
        at('zhou2020', 'аннотация', 'S'), at('mason2019', 'аннотация', 'S'), at('beste2016', 'статья «Colosseum», аннотация', 'S')),
      asof: '2020',
    },
    vector: {
      forecast: yes('Марциал в стихах к открытию амфитеатра ставит его выше пирамид, чудес Вавилона и храма Артемиды.',
        at('stekelenburg1990', 'аннотация', 'S'), at('roman2016', 'статья «Martial, Latin poet», аннотация', 'S')),
      outcome: yes('Амфитеатром Колизей служил до 523 года, последней звериной травли; и в XIX веке, сохранив половину громады, он поражал лорда Байрона.',
        at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('stekelenburg1990', 'аннотация', 'S')),
    },
  },
  sametime: [
    { id: 'erebuni', date: '-000781', place: 'Эребуни (Ереван)',
      line: yes('Около 782 года до н. э. Аргишти I основал Эребуни — за 29 лет до варроновой даты основания Рима, 753 года до н. э.',
        at('deschamps2022', 'аннотация', 'S'), at('johnston2026', 'аннотация', 'S')) },
    { id: 'tiridates', date: '0066', place: 'Рим, Форум',
      line: yes('Нерон коронует Тиридата I царём Армении: на Форуме, у ростр Августа, перед римским народом.', at('clark2021', 'аннотация', 'S')) },
    { id: 'colosseum', date: '0080', place: 'Рим',
      line: yes('Тит открывает амфитеатр Флавиев; Марциал пишет к играм «Книгу зрелищ».',
        at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('roman2016', 'статья «Martial, Latin poet», аннотация', 'S')) },
    { id: 'alexandria', date: '0086', place: 'Александрия',
      line: yes('С 86/87 года монеты Александрии чеканят триумфальную арку, с 91/92 — маяк Фарос, впервые за три века его жизни.', at('sheedy2010', 'аннотация', 'S')) },
    { id: 'equus', date: '0090', place: 'Рим, Форум',
      line: yes('В 90/91 году на Форуме ставят конную статую Домициана: площадь становится преддверием его дворца на Палатине.', at('royo2015', 'аннотация', 'S')) },
    { id: 'palace', date: '0092', place: 'Рим, Палатин',
      line: yes('В 92/93 году закончен Флавиев дворец на Палатине.', at('royo2015', 'аннотация', 'S')) },
  ],
  sound: [
    { id: 'crowd', space: 'forum', gain: 0.6, note: ours('Гул толпы, голос с ростр.', 'Акустика ростр и Форума рассчитана исследователями (Копий и Пильх, 2019; Чжоу и соавт., 2020); голоса синтезированы.',
      at('kopij2019', 'аннотация', 'S'), at('zhou2020', 'аннотация', 'S')) },
    { id: 'steps', space: 'forum', gain: 0.45, note: ours('Шаги по каменной мостовой.', 'Мостовая — допущение (см. «Реконструировано»); звук синтезирован.') },
    { id: 'wind', space: 'forum', gain: 0.25, note: ours('Весенний ветер между холмами.', 'Записи погоды нет; звук синтезирован.') },
  ],
  people: [
    { id: 'orator', space: 'forum', dress: 'roman-toga', pose: 'talk', at: P(-160, 2), turn: 55, palette: [0xe9e2d0, 0xd8cdb6, 0x6b2737], height: 1.7,
      note: ours('Гражданин в тоге говорит у ростр.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); цвет ткани и полоса — допущение.') },
    { id: 'listener', space: 'forum', dress: 'roman-tunic', pose: 'stand', at: P(-150, 9), turn: -125, palette: [0xb59b72, 0xd9caa8, 0x6d5a3a],
      note: ours('Слушатель в тунике.', 'Туника — по статуе тогата (Метрополитен-музей, 04.15), где она видна под тогой; цвет — допущение.') },
    { id: 'walker', space: 'forum', dress: 'roman-toga', pose: 'walk', at: P(-120, -4), path: [P(-120, -4), P(40, -2), P(170, 2)], palette: [0xe4dcc8, 0xd3c7ae, 0x7b6a4c],
      note: ours('Гражданин идёт по Священной дороге к арке.', 'Тога — по статуе Метрополитен-музея 04.15; маршрут и цвет — допущение.') },
    { id: 'matron', space: 'forum', dress: 'roman-stola', pose: 'walk', at: P(-100, 24), path: [P(-100, 24), P(-70, 28), P(-30, 30)], palette: [0x8c4a3c, 0xe3d6bd, 0xb89a5a], height: 1.62,
      note: ours('Горожанка с высокой причёской из локонов.', 'Причёска и драпировка — по портрету Коминии Тихе на погребальном алтаре ок. 90—100 гг. (Метрополитен-музей, 38.27); цвета — допущение.') },
    { id: 'porter', space: 'forum', dress: 'roman-tunic', pose: 'carry', at: P(20, 4), path: [P(20, 4), P(150, 5)], palette: [0x9b8158, 0xcbb991, 0x5a4a32],
      note: ours('Носильщик с поклажей поднимается к Велии.', 'Туника — по статуе Метрополитен-музея 04.15; работа и цвета — допущение.') },
    { id: 'vendor', space: 'forum', dress: 'roman-tunic', pose: 'work', at: P(-110, 29.5), turn: 55, palette: [0x7f6a4a, 0xd5c6a2, 0x8a3b2b],
      note: ours('Торговец на ступенях базилики Юлия.', 'Ступени и галерея базилики (Томас, 2001); торговля на ступенях и облик торговца — допущение.') },
    /* B-2: more people of the Forum at their business (all ours: who stood here on 15 April 90 is not recorded) */
    { id: 'pair-1', space: 'forum', dress: 'roman-toga', pose: 'talk', at: P(-142, -6), turn: 140, palette: [0xe6dfcc, 0xd6cbb2, 0x6b2737], height: 1.72,
      note: ours('Двое граждан в тогах беседуют у ростр.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); беседа и цвета — допущение.') },
    { id: 'pair-2', space: 'forum', dress: 'roman-toga', pose: 'talk', at: P(-139, -8), turn: -40, palette: [0xe2dac6, 0xd0c4aa, 0x7b6a4c], height: 1.68,
      note: ours('Собеседник у ростр слушает и отвечает, держа край тоги левой рукой.', 'Тога — по статуе 04.15 (Метрополитен-музей); цвета — допущение.') },
    { id: 'water', space: 'forum', dress: 'roman-tunic', pose: 'carry', holds: 'jar', at: P(-60, 12), path: [P(-60, 12), P(-20, 10), P(30, 8)], palette: [0xa58a60, 0xcfbf98, 0x5a4a32], height: 1.66,
      note: ours('Слуга несёт кувшин.', 'Туника — по статуе 04.15 (Метрополитен-музей), где она видна под тогой; ноша и путь — допущение.') },
    { id: 'reader', space: 'forum', dress: 'roman-toga', pose: 'read', at: P(-128, -24), turn: 160, palette: [0xe9e2d0, 0xd8cdb6, 0x7b6a4c], height: 1.7,
      note: ours('Гражданин читает свиток у курии.', 'Лавки книготорговцев в Аргилете, между базиликой Эмилия и курией, — у Марциала (см. пасхалку «Книжные лавки Марциала»); человек со свитком и его место — допущение. Тога — по статуе 04.15 (Метрополитен-музей).') },
    { id: 'buyer', space: 'forum', dress: 'roman-stola', pose: 'talk', at: P(-112, 27.5), turn: -125, palette: [0x5a6a7a, 0xe0d4bb, 0xb89a5a], height: 1.6,
      note: ours('Горожанка торгуется у ступеней базилики Юлия.', 'Причёска и драпировка — по портрету Коминии Тихе (Метрополитен-музей, 38.27); торговля на ступенях — допущение, как и у торговца рядом.') },
    /* B-31: the square ahead of the eye at its business (all ours: who stood here on 15 April 90 is not recorded) */
    { id: 'group-1', space: 'forum', dress: 'roman-toga', pose: 'talk', at: P(-112, -10), turn: facing(P(-112, -10), P(-109.5, -11)), palette: [0xe8e1cd, 0xd5c9b0, 0x6b2737], height: 1.71,
      note: ours('Трое граждан в тогах спорят посреди площади.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); спор и цвета — допущение.') },
    { id: 'group-2', space: 'forum', dress: 'roman-toga', pose: 'talk', at: P(-109.5, -12.5), turn: facing(P(-109.5, -12.5), P(-111, -10)), palette: [0xe2dac5, 0xd2c6ac, 0x7b6a4c], height: 1.68,
      note: ours('Второй из троих.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); цвета — допущение.') },
    { id: 'group-3', space: 'forum', dress: 'roman-tunic', pose: 'stand', at: P(-108.5, -9.2), turn: facing(P(-108.5, -9.2), P(-111, -11)), palette: [0x6f5b80, 0xd6c8a6, 0x5a4a32], height: 1.66,
      note: ours('Третий, в тунике, слушает.', 'Туника — по статуе тогата (Метрополитен-музей, 04.15), где она видна под тогой; цвет — допущение.') },
    { id: 'lady', space: 'forum', dress: 'roman-stola', pose: 'walk', at: P(-118, 15), path: [P(-118, 15), P(-60, 21), P(-12, 25)], palette: [0x3f5d6e, 0xe6dac2, 0xb89a5a], height: 1.62,
      note: ours('Горожанка идёт к храму Весты.', 'Причёска и драпировка — по портрету Коминии Тихе на погребальном алтаре ок. 90—100 гг. (Метрополитен-музей, 38.27); путь и цвета — допущение.') },
    { id: 'maid', space: 'forum', dress: 'roman-tunic', pose: 'carry', holds: 'basket', at: P(-120, 16.6), path: [P(-120, 16.6), P(-62, 22.6), P(-14, 26.6)], palette: [0xa8896a, 0xd8caa8, 0x5a4a32], height: 1.56,
      note: ours('Служанка с корзиной идёт следом.', 'Туника — по статуе тогата (Метрополитен-музей, 04.15), где она видна под тогой; ноша и путь — допущение.') },
    { id: 'carrier-1', space: 'forum', dress: 'roman-tunic', pose: 'carry', holds: 'sack', at: P(-30, -3), path: [P(-30, -3), P(-126, -1.5)], palette: [0x8d7350, 0xcbb991, 0x4d3f2b], height: 1.69,
      note: ours('Носильщик с мешком идёт с Велии к рострам.', 'Туника — по статуе тогата (Метрополитен-музей, 04.15), где она видна под тогой; ноша и путь — допущение.') },
    { id: 'carrier-2', space: 'forum', dress: 'roman-tunic', pose: 'carry', holds: 'sack', at: P(-27.5, -4.6), path: [P(-27.5, -4.6), P(-123.5, -3.1)], palette: [0x7a6448, 0xc7b58c, 0x4d3f2b], height: 1.72,
      note: ours('Второй носильщик.', 'Туника — по статуе тогата (Метрополитен-музей, 04.15), где она видна под тогой; ноша и путь — допущение.') },
    { id: 'sitter', space: 'forum', dress: 'roman-tunic', pose: 'sit', at: P(-97, 29.2), turn: facing(P(-97, 29.2), P(-97, 0)), palette: [0x5b6e56, 0xd3c5a2, 0x5a4a32], height: 1.67,
      note: ours('Человек отдыхает на ящике у ступеней базилики Юлия.', 'Ступени базилики (Томас, 2001); туника — по статуе тогата (метрополитен-музей, 04.15), где она видна под тогой; поза и цвет — допущение.') },
    { id: 'seller-2', space: 'forum', dress: 'roman-tunic', pose: 'work', at: P(-104, -27), turn: facing(P(-104, -27), P(-104, 0)), palette: [0x86523a, 0xd1c29e, 0x5a4a32], height: 1.66,
      note: ours('Торговец на ступенях базилики Эмилия.', 'Туника — по статуе тогата (Метрополитен-музей, 04.15), где она видна под тогой; торговля на ступенях и облик — допущение.') },
    { id: 'buyer-2', space: 'forum', dress: 'roman-toga', pose: 'talk', at: P(-103.5, -24.6), turn: facing(P(-103.5, -24.6), P(-104, -27)), palette: [0xe6dfcc, 0xd6cbb2, 0x7b6a4c], height: 1.7,
      note: ours('Покупатель приценивается.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); торговля — допущение.') },
    { id: 'reader-2', space: 'forum', dress: 'roman-toga', pose: 'read', at: P(-63, 8.5), turn: facing(P(-63, 8.5), P(-140, 6)), palette: [0xe9e2d0, 0xd8cdb6, 0x6b2737], height: 1.69,
      note: ours('Гражданин читает свиток у ступеней храма Божественного Юлия.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); свиток и место — допущение.') },
    { id: 'comer', space: 'forum', dress: 'roman-toga', pose: 'walk', at: P(60, 1), path: [P(60, 1), P(-118, 2.5)], palette: [0xe3dbc7, 0xd1c5ab, 0x6b2737], height: 1.73,
      note: ours('Гражданин идёт от арки Тита к рострам.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); маршрут и цвет — допущение.') },
    { id: 'pair-3', space: 'forum', dress: 'roman-toga', pose: 'talk', at: P(-76, -8), turn: facing(P(-76, -8), P(-73.6, -9.6)), palette: [0xe7e0cc, 0xd5cab0, 0x7b6a4c], height: 1.7,
      note: ours('Двое беседуют у дороги.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); беседа и цвета — допущение.') },
    { id: 'pair-4', space: 'forum', dress: 'roman-stola', pose: 'talk', at: P(-73.6, -9.6), turn: facing(P(-73.6, -9.6), P(-76, -8)), palette: [0x7d3b46, 0xe3d6bd, 0xb89a5a], height: 1.61,
      note: ours('Его собеседница.', 'Причёска и драпировка — по портрету Коминии Тихе на погребальном алтаре ок. 90—100 гг. (Метрополитен-музей, 38.27); цвета — допущение.') },
    { id: 'matron-2', space: 'forum', dress: 'roman-stola', pose: 'walk', at: P(-92, -19), path: [P(-92, -19), P(-40, -14), P(10, -12)], palette: [0x9a7b3e, 0xe2d5bb, 0xb89a5a], height: 1.63,
      note: ours('Горожанка идёт вдоль базилики Эмилия.', 'Причёска и драпировка — по портрету Коминии Тихе на погребальном алтаре ок. 90—100 гг. (Метрополитен-музей, 38.27); путь и цвета — допущение.') },
    { id: 'near-1', space: 'forum', dress: 'roman-toga', pose: 'talk', at: P(-125.5, -7.5), turn: facing(P(-125.5, -7.5), P(-123.6, -9)), palette: [0xe5ddc9, 0xd3c8ae, 0x6b2737], height: 1.7,
      note: ours('Двое граждан беседуют в двадцати шагах от ростр.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); беседа и цвета — допущение.') },
    { id: 'near-2', space: 'forum', dress: 'roman-toga', pose: 'talk', at: P(-123.6, -9), turn: facing(P(-123.6, -9), P(-125.5, -7.5)), palette: [0xe0d8c3, 0xcfc3a9, 0x7b6a4c], height: 1.74,
      note: ours('Второй гражданин в стороне от ростр кивает собеседнику.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); цвета — допущение.') },
    { id: 'crosser', space: 'forum', dress: 'roman-stola', pose: 'carry', holds: 'basket', at: P(-126, 20), path: [P(-126, 20), P(-128, -22)], palette: [0x6e5a3a, 0xe2d6be, 0xb89a5a], height: 1.6,
      note: ours('Горожанка с корзиной пересекает площадь.', 'Причёска и драпировка — по портрету Коминии Тихе на погребальном алтаре ок. 90—100 гг. (Метрополитен-музей, 38.27); ноша и путь — допущение.') },
  ],
  view: 'city',
  /* 2.6: the trees, the things about the street, the road and the smoke */
  groves: [
    { tree: 'cypress', at: [0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200].map((s) => P(s, 83)), height: 16,
      note: ours('Ряд кипарисов у подножия Палатина.', 'Садовое и ландшафтное убранство Рима Домициана (Д. Ночера, 2018) и деревья императорских садов (А. Мази и соавт., 2023 — садов Ламии) названы в аннотациях без видов; кипарис — наше допущение.',
        at('nocera2018', 'аннотация', 'S'), at('masi2023', 'с. 111—120, аннотация', 'S')) },
    { tree: 'cypress', at: [P(-238, -60), P(-236, -76), P(-240, -92)], height: 14,
      note: ours('Кипарисы у подножия Капитолия.', 'То же основание, что у кипарисов Палатина: вид дерева — допущение.', at('nocera2018', 'аннотация', 'S')) },
    { tree: 'stone-pine', at: [P(220, 40), P(238, 30), P(250, 55), P(232, 62), P(345, -10), P(360, 10), P(330, 25)], height: 15,
      note: ours('Пинии на Велии и в долине амфитеатра.', 'Квартал амфитеатра Домициан достроил (Бесте, OCD); деревья его садов в прочитанных источниках не названы — пиния наше допущение.',
        at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('nocera2018', 'аннотация', 'S')) },
    { tree: 'apple', at: [[...P(-125, -17), 9]],
      note: ours('Смоковница у комиция.', 'Живые деревья стояли на самом Форуме: смоковница Ficus Ruminalis изображена на рельефах «Anaglypha Traiani» (Н. Браун, 2020). Смоковницы у движка нет — дерево нарисовано широкой кроной плодового дерева; место — допущение.',
        at('brown2020', 'т. 124, № 4, с. 607—630, аннотация', 'S')) },
  ],
  clutter: [
    { kind: 'stall', at: [spot(40, -9.6, '+t'), spot(75, -9.6, '+t'), spot(110, -9.6, '+t'), spot(145, -9.6, '+t'), spot(60, 9.6, '-t'), spot(100, 9.6, '-t'), spot(140, 9.6, '-t')],
      stall: { goods: ['bronze', 'fruit', 'cloth', 'bronze', 'fruit'], roof: 'canvas' },
      note: ours('Лотки торговцев у лавок Священной дороги.', 'После пожара 64 года Священная дорога — проспект с лавками ювелиров (Ричмонд и Паттерсон, OCD); лотки перед лавками, их число, вид и товар (посуда и лампы, плоды, ткани) — допущение.',
        at('richmond2016', 'статья «via Sacra», аннотация', 'S')) },
    { kind: 'amphora', at: [spot(43, -10.7), spot(44.2, -10.9), spot(78, -10.5), spot(112.5, -10.8), spot(62.5, 10.7), spot(63.6, 10.4), spot(141.5, 10.6), spot(-118, 30.4), spot(-116.8, 30.6)],
      note: ours('Амфоры у лавок и на ступенях базилики.', 'Торговля у лавок Священной дороги (Ричмонд и Паттерсон, OCD); амфоры, их форма и число — допущение.',
        at('richmond2016', 'статья «via Sacra», аннотация', 'S')) },
    { kind: 'stele', at: [spot(-122, -20), spot(-140, -26), spot(-95, -25), spot(-75, -22), spot(-130, 22), spot(-85, 20)],
      note: ours('Постаменты статуй на площади Форума.', 'На рельефах «Anaglypha Traiani» рядом со смоковницей — статуя Марсия на постаменте (Н. Браун, 2020); остальные постаменты и их места — допущение.',
        at('brown2020', 'аннотация', 'S')) },
    { kind: 'sack', at: [spot(152, 8), spot(153.1, 8.5), spot(30, -10.4)],
      note: ours('Мешки с поклажей носильщика.', 'Носильщик в сцене — допущение (см. «Люди»); груз — тоже.') },
    { kind: 'crate', at: [spot(151, 9.3), spot(154.6, 9.1), spot(-97, 29.5)],
      note: ours('Ящики у лавки.', 'Лавки Священной дороги (Ричмонд и Паттерсон, OCD); ящики — допущение.', at('richmond2016', 'статья «via Sacra», аннотация', 'S')) },
  ],
  roads: [
    { line: [P(-55, 0), P(ARCH, 0), P(250, -15), P(340, -70)], width: 6, surface: 'flagstone', kerbs: true,
      note: ours('Священная дорога: с Форума через Велию к амфитеатру.', 'Дорога от Форума к Велии и её «вершина» у арки Тита — по статье «via Sacra» (Ричмонд и Паттерсон, OCD); мостовая из каменных плит с бордюрами, ширина и изгиб к Колизею — допущение.',
        at('richmond2016', 'статья «via Sacra», аннотация', 'S')) },
  ],
  smoke: [xyz(2, 14.8, 30), xyz(-335, 41, 78)],
  sources: [
    { id: 'met-titus', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Bronze sestertius of Titus. Roman, Early Imperial, Flavian, 80—81 CE. 3.4 cm. Acc. 08.170.117',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/248039' },
    { id: 'met-aureus', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Gold aureus of Vespasian. Roman, Early Imperial, Flavian, 77—78 CE. 2 cm. Acc. 99.35.163',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/246877' },
    { id: 'met-bust', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Marble portrait bust of a man. Roman, Early Imperial, Flavian, 81—96 CE. H. 41.9 cm. Acc. 09.221.5',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/248142' },
    { id: 'met-lamp', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Glass oil lamp. Roman, Early Imperial, ca. 2nd half of 1st century CE. 11.1 cm. Acc. 74.51.286',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/239871' },
    { id: 'met-inkwell', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Terracotta inkwell and bronze stylus. Roman, Imperial, 1st—2nd century CE. Acc. 26.60.34',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/252501' },
    { id: 'met-togatus', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Marble statue of a togatus (man wearing a toga). Roman, 1st century CE. H. 182.9 cm. Acc. 04.15',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/247105' },
    { id: 'met-tyche', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Marble funerary altar of Cominia Tyche. Roman, Flavian or Trajanic, ca. 90—100 CE. H. 101.6 cm. Acc. 38.27',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/253569' },
    { id: 'beste2016', sourceType: 'academic_monograph', authorOrInstitution: 'H.-J. Beste',
      title: 'Colosseum // Oxford Classical Dictionary. Oxford University Press, 2016 (онлайн-издание)', year: 2016,
      note: 'DOI 10.1093/acrefore/9780199381135.013.1733; прочитана аннотация статьи (OpenAlex).' },
    { id: 'roman2016', sourceType: 'academic_monograph', authorOrInstitution: 'L. Roman',
      title: 'Martial, Latin poet // Oxford Classical Dictionary. Oxford University Press, 2016 (онлайн-издание)', year: 2016,
      note: 'DOI 10.1093/acrefore/9780199381135.013.3987; прочитана аннотация статьи (OpenAlex).' },
    { id: 'richmond2016', sourceType: 'academic_monograph', authorOrInstitution: 'I. A. Richmond, J. Patterson',
      title: 'via Sacra // Oxford Classical Dictionary. Oxford University Press, 2016 (онлайн-издание)', year: 2016,
      note: 'DOI 10.1093/acrefore/9780199381135.013.6782; прочитана аннотация статьи (OpenAlex).' },
    { id: 'schmidt2010', sourceType: 'academic_monograph', authorOrInstitution: 'E. A. Schmidt',
      title: 'The Flavian Triumph and the Arch of Titus: The Jewish God in Flavian Rome. University of California, 2010', year: 2010,
      note: 'eScholarship, item 9xw0k5kh; прочитана аннотация (OpenAlex).' },
    { id: 'gorgoni1993', sourceType: 'academic_monograph', authorOrInstitution: 'C. Gorgoni, P. Pallante, L. Lazzarini',
      title: 'Identification of ancient white marbles in Rome. I: the arch of Titus', year: 1993,
      note: 'Репозиторий Università Iuav di Venezia, hdl 11578/72; прочитана аннотация (OpenAlex). Издание статьи по записи не установлено.' },
    { id: 'romano2012', sourceType: 'academic_monograph', authorOrInstitution: 'I. B. Romano, S. H. Pike, E. K. Gazda',
      title: 'The use and symbolism of Pentelic marble in Domitianic Rome', year: 2012,
      note: 'Dialnet, artículo 7549152; прочитана аннотация (OpenAlex). Издание статьи по записи не установлено.' },
    { id: 'mason2019', sourceType: 'academic_monograph', authorOrInstitution: 'S. Mason',
      title: 'Josephus: Importance for Early Christianity', year: 2019,
      note: 'Research database University of Groningen; прочитана аннотация (OpenAlex).' },
    { id: 'clark2021', sourceType: 'academic_monograph', authorOrInstitution: 'T. Clark',
      title: 'Processing into Dominance: Nero, the Crowning of Tiridates I, and a New Narrative of Rome’s Supremacy in the East // Journal of Ancient History. 2021. Vol. 9, no. 2. P. 269—296', year: 2021,
      note: 'DOI 10.1515/jah-2020-0030; прочитана аннотация (OpenAlex).' },
    { id: 'nabel2020', sourceType: 'academic_monograph', authorOrInstitution: 'J. Nabel',
      title: 'Tiridates in the Forum, Peroz on His Knees: Religion and Reputation in Ancient Iranian Diplomacy // Anabasis. Studia Classica et Orientalia. 2020', year: 2020,
      note: 'Прочитана аннотация (OpenAlex; журнал Жешувского университета).' },
    { id: 'stekelenburg1990', sourceType: 'academic_monograph', authorOrInstitution: 'A. V. van Stekelenburg',
      title: 'The Colosseum from Late Antiquity till the End of the Middle Ages: A Case of Lost Identity // Akroterion. 1990. Vol. 35, no. 3—4', year: 1990,
      note: 'DOI 10.7445/35-3-4-565; прочитана аннотация (OpenAlex).' },
    { id: 'royo2015', sourceType: 'academic_monograph', authorOrInstitution: 'M. Royo',
      title: 'Triumphal Milestones: The equus maximus in foro and the Domitianic Project on the Palatine Hill // Cityscaping. Berlin: De Gruyter, 2015. P. 61—86', year: 2015,
      note: 'DOI 10.1515/9783110400960-005; прочитана аннотация (OpenAlex).' },
    { id: 'sheedy2010', sourceType: 'academic_monograph', authorOrInstitution: 'K. A. Sheedy',
      title: 'Scenes from Alexandria in the time of Domitian', year: 2010,
      note: 'Macquarie University, research record 7199fde0; прочитана аннотация (OpenAlex).' },
    { id: 'thomas2001', sourceType: 'academic_monograph', authorOrInstitution: 'M. L. Thomas',
      title: 'Constructing dynastic legitimacy: imperial building programs in the Forum Romanum from Augustus to Diocletian. Diss. University of Texas at Austin, 2001', year: 2001,
      note: 'Texas ScholarWorks, hdl 2152/11337; прочитана аннотация (OpenAlex).' },
    { id: 'bordoni2023', sourceType: 'academic_monograph', authorOrInstitution: 'C. Bordoni',
      title: 'Librerie di area occidentale. Archeologia // Dalib — dal libro alla biblioteca. Firenze: DILEF, 2023', year: 2023,
      note: 'DOI 10.35948/dilef/dalib/39; прочитана аннотация (OpenAlex).' },
    { id: 'zhou2020', sourceType: 'academic_monograph', authorOrInstitution: 'X. Zhou, P. Leistner, B. Müller, P. Scholz, V. Stappmanns',
      title: 'Wie klang es auf dem Forum Romanum? Fraunhofer-Institut für Bauphysik IBP, 2020', year: 2020,
      note: 'Fraunhofer-Publica 499709, DOI 10.24406/publica-6547; прочитана аннотация (OpenAlex).' },
    { id: 'kopij2019', sourceType: 'academic_monograph', authorOrInstitution: 'K. Kopij, A. Pilch',
      title: 'The Acoustics of Contiones, or How Many Romans Could Have Heard Speakers // Open Archaeology. 2019', year: 2019,
      note: 'DOI 10.1515/opar-2019-0021; прочитана аннотация (OpenAlex).' },
    { id: 'middleton1886', sourceType: 'academic_monograph', authorOrInstitution: 'J. H. Middleton',
      title: 'The Rostra and the Graecostasis, with the Umbilicus Romae and the Milliarium Aureum // Archaeologia. 1886. Vol. 49, no. 2. P. 424—433', year: 1886,
      note: 'DOI 10.1017/s0261340900006378; прочитана аннотация (OpenAlex).' },
    { id: 'phillips2011', sourceType: 'academic_monograph', authorOrInstitution: 'D. A. Phillips',
      title: 'The Temple of Divus Iulius and the Restoration of Legislative Assemblies under Augustus // Phoenix. 2011. Vol. 65, no. 3—4. P. 371—388', year: 2011,
      note: 'DOI 10.1353/phx.2011.0035; прочитана аннотация (OpenAlex), выходные данные — Crossref.' },
    { id: 'kiss2024', sourceType: 'academic_monograph', authorOrInstitution: 'Zs. E. Kiss',
      title: 'Eclecticism in Augustan Temple Architecture // Iconarp International Journal of Architecture and Planning. 2024', year: 2024,
      note: 'DOI 10.15320/iconarp.2024.295; прочитана аннотация (OpenAlex): обновления храмов Согласия и Кастора, новый храм Божественного Юлия.' },
    { id: 'strong1960', sourceType: 'academic_monograph', authorOrInstitution: 'D. E. Strong',
      title: 'Some Early Examples of the Composite Capital // The Journal of Roman Studies. 1960. Vol. 50, no. 1—2. P. 119—128', year: 1960,
      note: 'DOI 10.2307/298294; прочитана аннотация (OpenAlex): ранние датированные композитные капители — Колизей (80 г.) и арка Тита.' },
    { id: 'brown2020', sourceType: 'academic_monograph', authorOrInstitution: 'N. G. Brown',
      title: 'The Living and the Monumental on the Anaglypha Traiani // American Journal of Archaeology. 2020. Vol. 124, no. 4. P. 607—630', year: 2020,
      note: 'DOI 10.3764/aja.124.4.0607; прочитана аннотация (OpenAlex), выходные данные — Crossref.' },
    { id: 'nocera2018', sourceType: 'academic_monograph', authorOrInstitution: 'D. Nocera',
      title: 'Beyond the Emperor’s Disgrace: Reconstructing the Architectural, Topographical, and Landscape Design of Domitian’s Rome. Diss. University of Pennsylvania, 2018', year: 2018,
      note: 'ScholarlyCommons, University of Pennsylvania; прочитана аннотация (OpenAlex).' },
    { id: 'masi2023', sourceType: 'academic_monograph', authorOrInstitution: 'A. Masi, C. Vignola, A. Lazzara, C. Moricca, M. Serlorenzi',
      title: 'The first extensive study of an Imperial Roman Garden in the city of Rome: the Horti Lamiani // Vegetation History and Archaeobotany. 2024. Vol. 33, no. 1. P. 111—120', year: 2023,
      note: 'DOI 10.1007/s00334-023-00960-y (онлайн 11.10.2023); прочитана аннотация (OpenAlex), выходные данные — Crossref.' },
    { id: 'arcenas2023', sourceType: 'academic_monograph', authorOrInstitution: 'S. L. Arcenas, G. C. Watson',
      title: 'Establishing a Dynasty in Ideology and Practice: the Aedes Vestae Aurei of Vespasian // Papers of the British School at Rome. 2023. Vol. 91. P. 35—92', year: 2023,
      note: 'DOI 10.1017/s006824622300003x; прочитана аннотация (OpenAlex).' },
    { id: 'middleton1886v', sourceType: 'academic_monograph', authorOrInstitution: 'J. H. Middleton',
      title: 'The Temple and Atrium of Vesta and the Regia // Archaeologia. 1886. Vol. 49', year: 1886,
      note: 'DOI 10.1017/s0261340900006366; прочитано начало статьи (OpenAlex): о культе Весты и её жрицах.' },
    { id: 'petrechko2025', sourceType: 'academic_monograph', authorOrInstitution: 'О. Петречко',
      title: 'Somnus in urbe: the problem of sleep in ancient Rome // Українські історичні студії. 2025. Вип. 18/60. С. 11—16', year: 2025,
      note: 'DOI 10.24919/3083-6158.18/60.1; прочитана аннотация (OpenAlex): ночное движение телег мешало сну горожан.' },
    { id: 'deschamps2022', sourceType: 'academic_monograph', authorOrInstitution: 'S. Deschamps, F. Fichet de Clairfontaine, B. Helly, A. Rideaud, M. Badalyan, A. Avagyan',
      title: 'Identification et caractérisation des phénomènes sismiques : la forteresse ourartéenne d’Erebuni au cours du premier quart du VIIe siècle av. J.-C. (Arménie) // Living with Seismic Phenomena in the Mediterranean and Beyond between Antiquity and the Middle Ages. Oxford: Archaeopress, 2022. P. 301—316',
      year: 2022, note: 'DOI 10.2307/jj.14638138.32; прочитана аннотация (OpenAlex).' },
    { id: 'johnston2026', sourceType: 'academic_monograph', authorOrInstitution: 'P. A. Johnston, A. Mastrocinque, G. Stern',
      title: 'Origines gentium: The origins of Greeks, Etruscans, Romans, and others // Acta Antiqua Academiae Scientiarum Hungaricae. 2026. Vol. 65, no. 3—4. P. 261—264',
      year: 2026, note: 'DOI 10.1556/068.2025.00198; прочитана аннотация (OpenAlex).' },
  ],
  weather: { cover: 0.2, snow: false,
    note: ours('Ясное весеннее утро над Форумом — наше допущение.', 'Погоды этого дня 90 года прочитанные источники не дают.') },
  gaps: [
    'Город вокруг Форума — многоэтажные дома-инсулы по всем сторонам — реконструкция, тип, а не план: их число, места и высоты наши (B-52).',
    'Античные тексты (Светоний, «Нерон», 13; Дион Кассий, кн. 63; Марциал, «Книга зрелищ») в печатном издании при проверке не прочитаны — поэтому в сцене нет ни одной цитаты.',
    'План и высоты зданий Форума — реконструкция: обмерные планы и фотографии (Библиотека Конгресса) при проверке не открылись.',
    'Нет храма Веспасиана, Регии и дома весталок: прочитанные источники их не описывают.',
    'Флавиев дворец на Палатине в 90 году ещё строится — закончен в 92/93 году (Ройо, 2015); стройки и лесов в сцене нет.',
    'Повозок в сцене нет. Исследователи пишут о ночном движении телег по Риму (О. Петречко, 2025, по аннотации); текст закона о повозках (Гераклейская таблица, CIL I² 593) при проверке не прочитан, поэтому дневной запрет мы не излагаем — и телег днём на Форум не ставим.',
    'Виды деревьев Форума и Палатина I века прочитанные аннотации не называют, кроме смоковницы у комиция (Н. Браун, 2020): кипарисы и пинии — допущение.',
    'Конной статуи Домициана (90/91) и колоссальной статуи у амфитеатра в сцене нет: года и места их установки в пределах весны 90 года не уточнены.',
    'Курия внутри не показана: нынешнее здание — перестройка Диоклетиана, а облик курии I века по прочитанным источникам не восстановить.',
  ],
};
