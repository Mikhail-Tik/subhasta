/* Вена с террасы Верхнего Бельведера: воскресенье, 8 (19) августа 1759 года — день благодарственного молебна о победе при Кунерсдорфе.

   Меры дворца и сада сняты с гравированных линеек планов и разрезов Саломона Кляйнера («Residences Memorables…», 1731–1740;
   Баварская государственная библиотека, Public Domain Mark): 1 венский клафтер = 1,8965 м. Всё снятое с листа — реконструкция
   (evidence 'reconstruction'), с допуском ±3–5 % из-за бумаги и сгибов. Даты, высоты собора и церквей — по Wien Geschichte Wiki
   (справочник магистрата Вены). События дня — по газетам 1759 года в цифровом собрании BSB, сверенным по сканам страниц.

   Оси сцены: x — на восток вдоль садового фасада, z — на юг, y — вверх; −z — ось сада к Нижнему Бельведеру и городу, её истинный
   азимут 352,1° (по меткам справочника). Нуль высоты — земля садовой стороны Верхнего Бельведера. */

import type { Feature, FacadeFeature, RoofFeature, RoomScene, Sourced, StoreySpec, V3 } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';
import { eavesOf } from '../../../field3d/room/baroque';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'S'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

const NORTH = 352.1;                                   // the true bearing of the garden's axis towards the Lower Belvedere
const bearing = (trueBearing: number) => (trueBearing - NORTH + 360) % 360;

/* ———— the Upper Belvedere, 1:1 by Kleiner's scale bars ———— */
/* section GH (1736): main floor at 6.9 m, top floor at 15.7 m, main cornice at 22.5 m, the wings' ridge at 28.5 m */
const GROUND: StoreySpec = { height: 6.3, rustic: 0.6, window: { width: 1.8, height: 3.0, sill: 1.2, surround: 0, keystone: true } };
const ARCADE: StoreySpec = { ...GROUND, window: { width: 2.6, height: 4.4, sill: 0, arch: true, open: true, surround: 0, keystone: true } };
const NOBILE: StoreySpec = { height: 8.8, window: { width: 1.9, height: 4.4, sill: 1.0, surround: 0.24, pediment: 'alternate', keystone: true } };
const TOP: StoreySpec = { height: 5.3, window: { width: 1.7, height: 2.5, sill: 0.9, surround: 0.2, arch: true, keystone: true } };
const LOD = { far: 460, group: 'palace' };
/** weathered copper: Bellotto's and Kleiner's sheets show dark roofs; their covering in 1759 is not confirmed (see «Реконструировано») */
const VERDIGRIS = 0x6f8f7c;
const ORDER = { kind: 'pilaster' as const, width: 0.95, from: 1, giant: true };
const STOREYS = [GROUND, NOBILE, TOP];
const CORNICE = { height: 1.5, project: 1.0 };

/* total length 122.8 m over the corner pavilions; pavilions 10.6 m along the front, the ends 32.0 m deep; wings 22.0 m deep; the
   centre's garden projection 7.1 m, 20.1 m at its base and 14.7 m on its face (so its corners are cut by 2.7 m) */
const centre: FacadeFeature = {
  kind: 'facade', id: 'centre', at: [0, 0, -0.8], length: 20.1, depth: 34.6, chamfer: 2.7, plinth: 0.6,
  storeys: [ARCADE, NOBILE, TOP], bay: 3.6, axes: 3,
  risalits: [{ side: 'back', offset: 0, width: 14, project: 2.5, axes: 3, pediment: 'segment', portal: 4.6 }],
  order: ORDER, cornice: CORNICE, attic: 0, balustrade: false, wall: 'plaster', trim: 'travertine', lod: LOD,
};
const wing = (x: number): FacadeFeature => ({
  kind: 'facade', id: `wing${x > 0 ? 'E' : 'W'}`, at: [x, 0, 0], length: 40.75, depth: 22.0, plinth: 0.6, storeys: STOREYS, bay: 3.6,
  order: { kind: 'pilaster', width: 0.8, from: 1 }, cornice: CORNICE, attic: 0, balustrade: true, figures: 'statue', wall: 'plaster', trim: 'travertine', lod: LOD,
});
const corner = (x: number): FacadeFeature => ({
  kind: 'facade', id: `pavilion${x > 0 ? 'E' : 'W'}`, at: [x, 0, 0], length: 10.6, depth: 32.0, chamfer: 3.1, plinth: 0.6, storeys: STOREYS, bay: 3.4,
  order: { kind: 'pilaster', width: 0.8, from: 1 }, cornice: CORNICE, attic: 0, balustrade: false, wall: 'plaster', trim: 'travertine', lod: LOD,
});
const blocks: FacadeFeature[] = [centre, wing(-30.43), wing(30.43), corner(-56.1), corner(56.1)];
const roofOn = (f: FacadeFeature, shape: RoofFeature['shape'], height: number, extra: Partial<RoofFeature> = {}): RoofFeature => {
  const back = f.balustrade ? 1.2 : 0;
  return { kind: 'roof', id: `roof-${f.id}`, at: [f.at[0], eavesOf(f), f.at[2]], length: f.length - 2 * back, depth: f.depth - 2 * back,
    chamfer: f.chamfer ? Math.max(0, f.chamfer - back * 0.6) : 0, shape, height, overhang: back ? 0 : 0.5, color: VERDIGRIS, lod: LOD, ...extra };
};
const roofs: RoofFeature[] = [
  roofOn(centre, 'bell', 9.5, { dormers: 2, finial: 2.0 }),
  /* the wings' ridge at 28.5 m: 6 m above the cornice */
  ...[blocks[1]!, blocks[2]!].map((f) => roofOn(f, 'hipped', 6.0, { dormers: 4, chimneys: [[-12, 0], [12, 0]] })),
  /* the pavilions' roofs to 31.0 m, 32.7 m with the finial */
  ...[blocks[3]!, blocks[4]!].map((f) => roofOn(f, 'dome', 8.5, { finial: 1.7 })),
];

/* ———— the garden, 515 m from the Upper Belvedere's wings to the Lower's garden front, 115 m wide; ≈ 23 m of fall ———— */
const FRONT = -11;                 // the wings' garden face
const LOWER_FRONT = FRONT - 515.4; // the Lower Belvedere's garden face
const GREAT = LOWER_FRONT + 323.5, FIRST = LOWER_FRONT + 188.3;   // the great cascade and the first, from the Lower Belvedere
const L0 = 0, L1 = -12, L2 = -23;  // the split of the 23 m between the two cascades is ours
const HALF = 57.6;
const G = { far: 320, group: 'garden' };
const garden: Feature[] = [
  { kind: 'terrace', id: 'upper', outline: [[-HALF, GREAT], [-11, GREAT], [11, GREAT], [HALF, GREAT], [HALF, 40], [-HALF, 40]], top: L0, bottom: L1, surface: 'gravel', wall: 'travertine', balustrade: [0, 2], piers: 8.5 },
  { kind: 'cascade', id: 'great-cascade', from: [0, L0, GREAT], to: [0, L1 + 0.5, GREAT - 17], width: 20, steps: 7, wall: { height: 1.0, width: 0.9 } },
  ...[-1, 1].map((s) => ({ kind: 'stair' as const, id: `great-stair${s}`, from: [s * 22, L0, GREAT] as V3, to: [s * 22, L1, GREAT - 15] as V3, width: 6, cheeks: true, balustrade: true, lod: G })),
  { kind: 'terrace', id: 'middle', outline: [[-HALF, FIRST], [-9, FIRST], [9, FIRST], [HALF, FIRST], [HALF, GREAT], [-HALF, GREAT]], top: L1, bottom: L2, surface: 'gravel', wall: 'travertine', balustrade: [0, 2], piers: 9 },
  { kind: 'cascade', id: 'first-cascade', from: [0, L1, FIRST], to: [0, L2 + 0.5, FIRST - 15], width: 16, steps: 6, wall: { height: 0.9, width: 0.8 } },
  ...[-1, 1].map((s) => ({ kind: 'stair' as const, id: `first-stair${s}`, from: [s * 20, L1, FIRST] as V3, to: [s * 20, L2, FIRST - 14] as V3, width: 5, cheeks: true, balustrade: true, lod: G })),
  /* the parterres: broderie under the palace, lawns lower down (their patterns are ours; Kleiner's garden plates are still to measure) */
  ...[-1, 1].map((s) => ({ kind: 'parterre' as const, id: `upper-parterre${s}`, at: [s * 28, L0, -70] as V3, size: [44, 92] as [number, number],
    beds: [
      { shape: [-18, -40, 18, -4] as [number, number, number, number], fill: 'earth' as const, border: true, broderie: { seed: 23 + s, density: 1.4 } },
      { shape: [-18, 4, 18, 40] as [number, number, number, number], fill: 'earth' as const, border: true, broderie: { seed: 41 + s, density: 1.3 } },
    ], lod: G })),
  ...[-1, 1].map((s) => ({ kind: 'parterre' as const, id: `upper-lawn${s}`, at: [s * 28, L0, -160] as V3, size: [44, 70] as [number, number],
    beds: [{ shape: [-18, -30, 18, 30] as [number, number, number, number], fill: 'grass' as const, border: true }], lod: G })),
  ...[-1, 1].map((s) => ({ kind: 'parterre' as const, id: `middle-parterre${s}`, at: [s * 28, L1, (GREAT + FIRST) / 2 - 8] as V3, size: [44, 100] as [number, number],
    beds: [
      { shape: [-18, -44, 18, -6] as [number, number, number, number], fill: 'grass' as const, border: true },
      { shape: [-18, 6, 18, 44] as [number, number, number, number], fill: 'earth' as const, border: true, broderie: { seed: 57 + s, density: 1.1 } },
    ], lod: G })),
  ...[-1, 1].map((s) => ({ kind: 'parterre' as const, id: `lower-parterre${s}`, at: [s * 28, L2, (FIRST + LOWER_FRONT) / 2 - 8] as V3, size: [44, 150] as [number, number],
    beds: [
      { shape: [-18, -70, 18, -8] as [number, number, number, number], fill: 'grass' as const, border: true },
      { shape: [-18, 8, 18, 70] as [number, number, number, number], fill: 'grass' as const, border: true },
    ], lod: { far: 380, group: 'lower-garden' } })),
  { kind: 'basin', id: 'upper-basin', at: [0, L0, -115], shape: 'quatrefoil', size: [16, 16], rim: { width: 0.7, height: 0.55 }, jets: { height: 6, count: 1 } },
  { kind: 'basin', id: 'middle-basin', at: [0, L1, (GREAT + FIRST) / 2], shape: 'oval', size: [15, 11], rim: { width: 0.6, height: 0.5 }, jets: { height: 4, count: 6, ring: 3.5 } },
  { kind: 'basin', id: 'lower-basin', at: [0, L2, (FIRST + LOWER_FRONT) / 2], shape: 'circle', size: [16, 16], rim: { width: 0.6, height: 0.5 }, jets: { height: 8, count: 1 } },
  /* the bosquets' walls of clipped green along both sides */
  ...[-1, 1].flatMap((s) => [
    { kind: 'hedge' as const, id: `palisade-upper${s}`, path: [[s * 53, L0, -24], [s * 53, L0, GREAT + 1]] as V3[], height: 6, width: 1.8 },
    { kind: 'hedge' as const, id: `palisade-middle${s}`, path: [[s * 53, L1, GREAT - 1], [s * 53, L1, FIRST + 1]] as V3[], height: 7, width: 2 },
    { kind: 'hedge' as const, id: `palisade-lower${s}`, path: [[s * 53, L2, FIRST - 2], [s * 53, L2, LOWER_FRONT + 20]] as V3[], height: 7, width: 2 },
  ]),
  { kind: 'tree', id: 'yews', form: 'cone', height: 3.8, width: 1.5, rows: [-1, 1].flatMap((s) => [
    { from: [s * 7, L0, -28] as V3, to: [s * 7, L0, GREAT + 8] as V3, count: 16 },
    { from: [s * 7, L1, GREAT - 22] as V3, to: [s * 7, L1, FIRST + 8] as V3, count: 10 },
    { from: [s * 7, L2, FIRST - 20] as V3, to: [s * 7, L2, LOWER_FRONT + 20] as V3, count: 16 },
  ]) },
  { kind: 'sculpture', id: 'statues', figure: 'statue', scale: 1.1, plinth: [1.1, 1.6, 1.1],
    places: [-1, 1].flatMap((s) => [-40, -95, -140, -185].map((z) => ({ at: [s * 11, L0, z] as V3, turn: s * 90 }))) },
  { kind: 'sculpture', id: 'vases', figure: 'vase', scale: 1.2, plinth: [0.9, 1.1, 0.9],
    places: [-1, 1].flatMap((s) => [GREAT - 30, GREAT - 80, FIRST - 40, FIRST - 110].map((z) => ({ at: [s * 11, z > FIRST ? L1 : L2, z] as V3 }))) },
];

/* ———— the Lower Belvedere closing the garden (one storey under a mansard: ours; its length is a doubtful reading of the plan) ———— */
const lower: FacadeFeature = {
  kind: 'facade', id: 'lower-belvedere', at: [0, L2, LOWER_FRONT - 7.5], turn: 180, length: 116.9, depth: 15, plinth: 0.6, bay: 3.5,
  storeys: [{ height: 7.2, window: { width: 1.8, height: 3.8, sill: 0.9, surround: 0.2, pediment: 'segment', keystone: true } }],
  risalits: [{ side: 'front', offset: 0, width: 22, project: 2.4, axes: 5, pediment: 'triangle', portal: 4 }],
  order: { kind: 'lesene', width: 0.7 }, cornice: { height: 1.1, project: 0.8 }, balustrade: true, figures: 'vase', wall: 'plaster', trim: 'travertine',
  lod: { far: 320, group: 'lower' },
};
const lowerRoof: RoofFeature = { kind: 'roof', id: 'roof-lower', at: [0, L2 + eavesOf(lower), LOWER_FRONT - 7.5], turn: 180, length: 114, depth: 12.6,
  shape: 'mansard', height: 5, overhang: 0, color: VERDIGRIS, lod: { far: 320, group: 'lower' } };

/* ———— the city to the north, by true bearings and distances from the Upper Belvedere (map pins of the City of Vienna's handbook) ———— */
const skyline: Feature = {
  kind: 'skyline', id: 'vienna-1759', proxy: 720, visibility: 3400,
  items: [
    { type: 'hills', bearing: [bearing(255), bearing(300)], distance: 9000, base: -40, height: [80, 280], seed: 4 },
    { type: 'hills', bearing: [bearing(300), bearing(352)], distance: 10500, base: -40, height: [110, 340], seed: 9 },
    /* the suburbs either side of the garden: Wieden to the west, Landstraße to the east (low houses and gardens: ours) */
    { type: 'blocks', bearing: [bearing(250), bearing(322)], distance: [300, 700], base: -10, count: 300, height: [6, 12], seed: 21 },
    { type: 'blocks', bearing: [bearing(24), bearing(100)], distance: [300, 700], base: -10, count: 300, height: [6, 12], seed: 22 },
    { type: 'blocks', bearing: [bearing(280), bearing(62)], distance: [620, 1500], base: -24, count: 650, height: [8, 16], seed: 3 },
    { type: 'blocks', bearing: [bearing(318), bearing(8)], distance: [1500, 2500], base: -30, count: 900, height: [14, 24], seed: 8 },
    { type: 'gothic', bearing: bearing(343), distance: 1967, base: -30, tower: 136.44, nave: [107, 26, 34], northTower: 68.3 },
    { type: 'baroque-church', bearing: bearing(318), distance: 1007, base: -26, dome: 72, drum: 13, front: 80, columns: 33 },
    { type: 'dome-church', bearing: bearing(7), distance: 492, base: -14, dome: 48, width: 24 },
  ],
};

const GARDENERS = 'Садовники на рассвете — допущение: большой барочный сад требовал ухода, но кто работал в нём утром 19 августа 1759 года, не записано. Платье — простой суконный кафтан по крою кафтана ок. 1750 года (The Metropolitan Museum of Art, 11.51.2), без парика; рубахи и камзола без кафтана у фигур пока нет — это приближение.';

export const viennaBelvedere1759: RoomScene = {
  schemaVersion: '2.18',
  id: 'vienna-belvedere-1759',
  place: 'Вена',
  title: 'Вена с террасы Бельведера',
  year: 1759,
  date: '1759-08-19',
  hour: 5.4,
  lat: 48.1915,
  lng: 16.3809,
  north: NORTH,
  calendar: 'gregorian',
  dateLine: '8 (19) августа 1759 года',
  lede: yes('Рассвет над садом Бельведера. Через несколько часов двор поедет к собору Святого Стефана благодарить за победу русских и австрийцев при Кунерсдорфе.',
    at('aug1759b', 'Augspurgische Extra-Zeitung, Num. 202, 28.08.1759, «Wien, den 22. August», скан 297', 'V')),
  spaces: [
    { id: 'terrace', name: 'Терраса и партер', kind: 'yard', floor: L0, bounds: [-HALF + 3, HALF - 3, GREAT + 2, FRONT - 1.5], ceiling: 45,
      blocks: [[-10.4, 10.4, -18.5, 20], [-61.8, -50.4, -16.4, 16], [50.4, 61.8, -16.4, 16], [-18.2, -8.8, -21.2, -20], [-8.6, 8.6, -123.6, -106.4]],
      eye: [-16, 1.7, -24], aim: [-40, -14, -900], fov: 52,
      doors: [{ to: 'middle', at: [-22, GREAT + 2.5], label: 'Вниз, к каскаду' }] },
    { id: 'middle', name: 'У большого каскада', kind: 'yard', floor: L1, bounds: [-HALF + 4, HALF - 4, FIRST + 2, GREAT - 18], ceiling: 45,
      eye: [-14, L1 + 1.7, GREAT - 34], aim: [0, 6, GREAT + 40], fov: 48,
      doors: [{ to: 'terrace', at: [-22, GREAT - 17.5], label: 'Наверх' }, { to: 'lower', at: [-20, FIRST + 2.5], label: 'К Нижнему Бельведеру' }] },
    { id: 'lower', name: 'Нижний партер', kind: 'yard', floor: L2, bounds: [-HALF + 4, HALF - 4, LOWER_FRONT + 6, FIRST - 16], ceiling: 45,
      eye: [22, L2 + 1.7, LOWER_FRONT + 60], aim: [0, 18, 0], fov: 42, doors: [{ to: 'middle', at: [-20, FIRST - 15.5], label: 'Наверх' }] },
    { id: 'bellotto', name: 'Окно Беллотто', kind: 'yard', floor: 6.9, bounds: [-59, -53, -17, -16], ceiling: 15,
      eye: [-56.1, 8.6, -16.6], aim: [-140, -20, -800], fov: 46, doors: [] },
  ],
  fabric: {
    parts: [
      { kind: 'box', at: [0, L2 - 0.6, -330], size: [1500, 0.6, 1300], material: 'grass' },
      /* the neighbours' gardens beside each level, so that the garden's walls stand on ground and not over a drop (ours) */
      ...[-1, 1].flatMap((s) => [
        { kind: 'box' as const, at: [s * (HALF + 150), L0 - 0.5, (40 + GREAT) / 2] as V3, size: [300, 0.5, 40 - GREAT] as V3, material: 'grass' as const },
        { kind: 'box' as const, at: [s * (HALF + 150), L1 - 0.5, (GREAT + FIRST) / 2] as V3, size: [300, 0.5, GREAT - FIRST] as V3, material: 'grass' as const },
        /* the garden's walls, 115.2 m apart (Kleiner's general plan); their height is ours */
        { kind: 'box' as const, at: [s * (HALF + 0.3), L0, (40 + GREAT) / 2] as V3, size: [0.6, 3.5, 40 - GREAT] as V3, material: 'plaster' as const },
        { kind: 'box' as const, at: [s * (HALF + 0.3), L1, (GREAT + FIRST) / 2] as V3, size: [0.6, 3.5, GREAT - FIRST] as V3, material: 'plaster' as const },
        { kind: 'box' as const, at: [s * (HALF + 0.3), L2, (FIRST + LOWER_FRONT) / 2] as V3, size: [0.6, 3.5, FIRST - LOWER_FRONT] as V3, material: 'plaster' as const },
      ]),
      /* a stone table on the terrace where the morning's papers lie (ours) */
      { kind: 'box', at: [-13.5, 0, -20.6], size: [9, 0.88, 1.0], material: 'travertine' },
      { kind: 'box', at: [-13.5, 0.88, -20.6], size: [9.3, 0.07, 1.2], material: 'travertine' },
    ],
    features: [...blocks, ...roofs, lower, lowerRoof, ...garden, skyline],
    measure: ours('Верхний Бельведер: 122,8 м по угловым павильонам, крылья глубиной 22 м, карниз 22,5 м, конёк 28,5 м. Сад: 515 м на 115 м, перепад около 23 м.',
      'Сняты по гравированным линейкам Кляйнера (1 венский клафтер = 1,8965 м): генплан 1731, планы этажей 1731, разрез GH 1736; допуск ±3–5 %. Перепад — Wien Geschichte Wiki.',
      at('kleiner-1731', 'Taf. 2 (Bild 12), Taf. 4 «Plan du premier Etage» (Bild 19)', 'V'), at('kleiner-1736b', 'Taf. V «Coupe de la Ligne GH» (Bild 25)', 'V'),
      at('wgw-garten', '«Belvederegarten», 2. Absatz: «um etwa 23 Meter höher»')),
    reconstructed: [
      'Число осей окон, наличники, ордер и форма кровель — по облику гравюр Кляйнера, без счёта осей по листам фасадов.',
      'Медные кровли с патиной: покрытие 1759 года не подтверждено документом.',
      'Раздел перепада 23 м между двумя каскадами (12 и 11 м), рисунок партеров, бассейны и боскеты — наши; листы Кляйнера с каскадами и партерами ещё не измерены.',
      'Садовые стены: расстояние между ними (115,2 м) — по генплану Кляйнера; их высота (3,5 м) и соседние сады — наши.',
      'Нижний Бельведер: длина 116,9 м — сомнительное чтение генплана; этаж и кровля — допущение.',
      'Город за садом — обобщённые кварталы; собор Святого Стефана, Карлскирхе и церковь салезианок поставлены по азимутам меток справочника (±30–60 м), высоты — по справочнику, уровни земли — допущение.',
      'Сфинксы, статуи и вазы сада: источник о них не найден; фигуры условные. Каменный стол на террасе — наш, для предметов.',
      'Рассвет 19 августа 1759 года — расчёт по солнцу; погода дня в Вене не найдена.',
    ],
  },
  items: [
    { id: 'easel', name: 'Мольберт', shape: 'easel', space: 'terrace', at: [-50.5, 0, -20], turn: 200, lenses: ['art', 'history'],
      caption: yes('С этого крыла, из северо-западного павильона, Беллотто в 1759–1760 годах написал «Вену с Бельведера» для Марии Терезии.',
        at('wgw-canaletto', '«Canaletto-Blick», 1. Absatz'), at('khm-gg1669', 'Inv. GG 1669, 1759–1760, 135,5 × 213 см', 'V')),
      detail: yes('Музей истории искусств пишет, что дворец Шварценберг на картине сильно завышен в пропорциях. Вид с этой точки сегодня охраняется градостроительной концепцией Вены как «вид Каналетто».',
        at('khm-gg1669', 'Werktext, 1. Absatz'), at('wgw-canaletto', '«Canaletto-Blick», 1. Absatz')),
      action: { verb: 'Наметить вид', done: 'Вид намечен', states: 2 } },
    { id: 'gazette', name: 'Газета', shape: 'newspaper', space: 'terrace', at: [-14, 0.95, -20.5], lenses: ['history', 'society'],
      caption: yes('«Вчера, 16-го, граф Йозеф Кинский с 20 трубящими почтальонами проскакал через город в Шёнбрунн» — Münchner-Zeitungen, 1759.',
        at('mz1759', 'Num. CXXXVI, 24.08.1759, скан 81', 'V')),
      detail: yes('Воскресенье, 19 августа, около 11 утра: император и императрица с эрцгерцогами и эрцгерцогинями парадным выездом прибыли к Святому Стефану на Te Deum о победе 12 августа «bey Franckfort an der Oder».',
        at('aug1759b', 'Augspurgische Extra-Zeitung, Num. 202, 28.08.1759, «Wien, den 22. August», скан 297', 'V')),
      action: { verb: 'Развернуть', done: 'Газета развёрнута', states: 2 } },
    { id: 'posthorn', name: 'Почтовый рожок', shape: 'posthorn', space: 'terrace', at: [-12.6, 0.95, -20.6], lenses: ['history', 'society'],
      caption: yes('16 августа около часа дня гонца вели через Вену 20 трубящих почтальонов: так весть о победе дошла до Шёнбрунна.',
        at('mz1759', 'Num. CXXXVI, 24.08.1759, скан 81', 'V'), at('aug1759b', 'Num. 198, 23.08.1759, скан 281', 'V')) },
    { id: 'snuffbox', name: 'Табакерка', shape: 'snuffbox', space: 'terrace', at: [-11.4, 0.95, -20.4], lenses: ['art', 'society'],
      caption: yes('За радостную весть Мария Терезия подарила графу Кинскому табакерку с эмалью по золоту и перстень с бриллиантом.',
        at('aug1759b', 'Num. 202, 28.08.1759, скан 297', 'V')),
      action: { verb: 'Открыть', done: 'Крышка открыта', states: 2 } },
    { id: 'plan', name: 'План Кляйнера', shape: 'manuscript', space: 'terrace', at: [-17.4, 0.95, -20.4], lenses: ['science', 'art'],
      caption: ours('Генплан Кляйнера 1731 года с линейкой в 80 клафтеров: по нему сцена отмерила сад — 515 м на 115.',
        'Масштаб снят с гравированной линейки листа; допуск ±3–5 %.', at('kleiner-1731', 'Taf. 2 (Bild 12), Maßstab unten rechts', 'V')),
      action: { verb: 'Развернуть план', done: 'План развёрнут', states: 2 } },
    { id: 'book', name: 'Книга из библиотеки принца Евгения', shape: 'books', space: 'terrace', at: [-9.6, 0.95, -20.4], lenses: ['history', 'art'],
      caption: yes('Строитель Бельведера принц Евгений Савойский умер в 1736 году; в 1752 году Мария Терезия купила дворец у его наследницы.',
        at('wgw-oberes', '«Oberes Belvedere», Abschnitt «Nutzung»')),
      action: { verb: 'Раскрыть', done: 'Книга раскрыта', states: 2 } },
    { id: 'ode', name: 'Ода Ломоносова', shape: 'manuscript', space: 'terrace', at: [-15.8, 0.95, -21.1], turn: 15, lenses: ['art', 'history'],
      caption: yes('Ту же победу в Петербурге празднует Ломоносов: «Российски стопы досягают / Чрез трупы к Франкфуртским стенам».',
        at('lomonosov_pss8', 'т. 8, с. 653, строфа 13', 'V')) },
    { id: 'orange', name: 'Померанец в кадке', shape: 'orangetree', space: 'lower', at: [-30, L2, LOWER_FRONT + 22], lenses: ['science', 'society'],
      caption: yes('У Нижнего Бельведера с 1714 года стоит оранжерея для цитрусов: на лето её деревянную стену и крышу снимали.',
        at('wgw-orangerie', '«Orangerie (Belvedere)», 2.–3. Absatz')),
      detail: ours('Деревья в кадках вынесены в сад по обычаю барочных оранжерей; что они стояли здесь в августе 1759 года, документом не подтверждено.',
        'Устройство оранжереи 1714 года — Wien Geschichte Wiki; расстановка — допущение.') },
  ],
  quest: {
    title: 'Весть с Одера',
    steps: [
      { prompt: 'Как в 1759 году новость обгоняла слухи? Найдите на парапете то, чем гонец расчищал себе дорогу.', need: { looked: 'posthorn' },
        reveal: yes('Подполковник граф Кинский с 20 трубящими почтальонами в четверг 16 августа к часу дня доскакал до Шёнбрунна.', at('mz1759', 'Num. CXXXVI, 24.08.1759, скан 81', 'V')) },
      { prompt: 'Что будет сегодня в городе? Разверните газету.', need: { item: 'gazette', state: 1 },
        reveal: yes('Около 11 утра двор едет к Святому Стефану на Te Deum, и пушки на валах кругом всего города трижды выпалят.', at('aug1759b', 'Num. 202, 28.08.1759, скан 297', 'V')) },
      { prompt: 'Найдите, откуда художник смотрел на этот город, и наметьте вид.', need: { item: 'easel', state: 1 },
        reveal: yes('Беллотто писал этот вид в 1759–1760 годах из северо-западного павильона; дворец Шварценберг на картине он сильно завысил.',
          at('wgw-canaletto', '«Canaletto-Blick», 1. Absatz'), at('khm-gg1669', 'Werktext, 1. Absatz')) },
    ],
    finale: yes('Во время службы гарнизон трижды дал мушкетный залп, а пушки на валах кругом всего города трижды выпалили — Вена праздновала Кунерсдорф.',
      at('aug1759b', 'Augspurgische Extra-Zeitung, Num. 202, 28.08.1759, «Wien, den 22. August», скан 297', 'V')),
  },
  eggs: [
    { id: 'laudon', item: 'snuffbox', title: 'Не только табакерка',
      reveal: yes('В тот же день наградили и генерала: барон Лаудон, чей корпус бился при Кунерсдорфе рядом с армией Салтыкова, произведён в фельдцейхмейстеры.', at('aug1759b', 'Num. 202, 28.08.1759, скан 297', 'V')) },
    { id: 'library', item: 'book', title: 'Пятнадцать тысяч томов',
      reveal: yes('Библиотека принца Евгения — около 15 000 томов — с 1737 года стоит в Парадном зале Придворной библиотеки; там она и сегодня.', at('gw_onb', '«Österreichische Nationalbibliothek»')) },
    { id: 'turc', item: 'easel', title: 'Художник в театре',
      reveal: yes('Беллотто не только писал виды: он сделал офорт со спектакля «Le Turc généreux» в Старом Бургтеатре, датированный 1759 годом.', at('gw_burgtheater', '«Altes Burgtheater», Bildunterschrift')) },
  ],
  horizon: {
    then: yes('Бельведер строил Иоганн Лукас фон Хильдебрандт для принца Евгения: Нижний — 1712–1716, Верхний — 1717–1723. С 1752 года дворец принадлежит Марии Терезии.',
      at('wgw-belvedere', '«Belvedere», 2.–3. Absatz'), at('wgw-oberes', '«Oberes Belvedere», Abschnitt «Nutzung»')),
    today: {
      ...yes('Сегодня во дворцах — Австрийская галерея Бельведер. Вид, который писал отсюда Беллотто, охраняется градостроительной концепцией Вены как «вид Каналетто».',
        at('belv-geschichte', '«Geschichte und Architektur»'), at('wgw-canaletto', '«Canaletto-Blick», 1. Absatz')),
      asof: '2026-03-26',
    },
  },
  sametime: [
    { id: 'kunersdorf', date: '1759-08-12', place: 'Кунерсдорф под Франкфуртом-на-Одере',
      line: yes('1 (12) августа русская армия Салтыкова с корпусом Лаудона разбивает армию Фридриха II, которой король командует лично.', at('aug1759b', 'Num. 198, 23.08.1759, «Wien, den 17. August», скан 281', 'V')) },
    { id: 'ode', date: '1759-09', place: 'Петербург',
      line: yes('Ломоносов заканчивает оду к 5 (16) сентября; печать тиражом 570 экземпляров закончена 10 (21) сентября.', at('lel1961', 'Летопись… 1961, с. 317–318')) },
    { id: 'quebec', date: '1759-09-18', place: 'Квебек',
      line: yes('Французы разбиты 13 сентября; 18-го город и замок сдаются англичанам. В Лондоне весть получили 16 октября.', at('aug1759c', 'Num. 255, 30.10.1759, «London, den 19. Oct.», скан 108', 'V')) },
    { id: 'sweden', date: '1760-05-11', place: 'Стокгольм',
      line: yes('30 апреля (11 мая) 1760 года Шведская академия наук избирает Ломоносова своим членом.', at('lel1961', 'Летопись… 1961, с. 332')) },
    { id: 'parma', date: '1760-10', place: 'Вена',
      line: yes('Изабелла Пармская, невеста эрцгерцога Иосифа, въезжает в Вену через Каринтийские ворота под двумя триумфальными арками.', at('aug1760b', 'Num. 244, 14.10.1760, «Wien, den 8. Oct.», скан 371', 'V')) },
    { id: 'students', date: '1760-10-30', place: 'Петербург',
      line: yes('19 (30) октября Ломоносов велит пустить на лекции Академического университета студентов, приехавших из Московского университета.', at('lel1961', 'Летопись… 1961, с. 342')) },
    { id: 'haydn', date: '1760-11-26', place: 'Вена, собор Святого Стефана',
      line: yes('Йозеф Гайдн венчается с Анной Марией Келлер.', at('gw_haydn', '«Joseph Haydn», Kopfabsatz')) },
  ],
  sound: [
    { id: 'water', space: '*', gain: 0.35, note: ours('Плеск фонтанов и шум каскадов.', 'Сад с двумя каскадами и 12 фонтанами — Wien Geschichte Wiki «Belvederegarten»; звук синтезирован.') },
    { id: 'wind', space: '*', gain: 0.25, note: ours('Утренний ветер над садом.', 'Погода дня не найдена; звук синтезирован.') },
    { id: 'steps', space: '*', gain: 0.45, note: ours('Шаги по гравию дорожек.', 'Гравийные дорожки партера — допущение по облику гравюр Кляйнера; звук синтезирован.') },
    { id: 'bells', space: '*', gain: 0.2, note: ours('Далёкие колокола города.', 'Колокол Пуммерин (1711) висел в южной башне Святого Стефана; что он звонил в этот день, газета не пишет — только залпы.') },
    { id: 'crowd', space: '*', gain: 0.12, note: ours('Гул просыпающегося города за садом.', 'Допущение; звук синтезирован.') },
  ],
  sources: [
    { id: 'metcoat1750', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art, Costume Institute',
      title: 'Coat, ca. 1750. French. Silk. Acc. no. 11.51.2', url: 'https://www.metmuseum.org/art/collection/search/98263' },
    { id: 'aug1759b', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Augspurgische Ordinari-Post-Zeitung (Augsburg); цифровая копия: Баварская государственная библиотека',
      title: 'Augspurgische Ordinari-Post-Zeitung, 1759, 6–9, с «Augspurgische Extra-Zeitung», BSB bsb10505126', year: 1759,
      url: 'https://www.digitale-sammlungen.de/de/view/bsb10505126?page=297' },
    { id: 'aug1759c', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Augspurgische Ordinari-Post-Zeitung; цифровая копия: BSB',
      title: 'Augspurgische Ordinari-Post-Zeitung, 1759, 10–12, BSB bsb10505127', year: 1759, url: 'https://www.digitale-sammlungen.de/de/view/bsb10505127?page=108' },
    { id: 'aug1760b', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Augspurgische Ordinari-Post-Zeitung; цифровая копия: BSB',
      title: 'Augspurgische Ordinari-Post-Zeitung, 1760, 7–12, BSB bsb10505129', year: 1760, url: 'https://www.digitale-sammlungen.de/de/view/bsb10505129?page=371',
      note: 'Газета пишет «Montags den 8. October», но 8 октября 1760 года — среда; понедельник был 6-го.' },
    { id: 'mz1759', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Münchner-Zeitungen (München: J. J. Vötter); цифровая копия: BSB',
      title: 'Münchner-Zeitungen, von denen Kriegs-, Friedens- und Staatsbegebenheiten… 1759, 7–12, BSB bsb10505657', year: 1759,
      url: 'https://www.digitale-sammlungen.de/de/view/bsb10505657?page=81' },
    { id: 'kleiner-1731', sourceType: 'map_dataset', host: 'facsimile', authorOrInstitution: 'Salomon Kleiner (рис.), Jacob Wangner и др. (грав.); BSB, Public Domain Mark',
      title: 'Residences Memorables de l\'incomparable Heros de nôtre Siecle…, ч. 1: генеральные планы и профили', year: 1731,
      url: 'https://www.digitale-sammlungen.de/de/view/bsb00075286' },
    { id: 'kleiner-1736b', sourceType: 'map_dataset', host: 'facsimile', authorOrInstitution: 'Salomon Kleiner (рис.), Johann August Corvinus (грав.); BSB, Public Domain Mark',
      title: 'Residences Memorables…, ч. 5: планы, фасады и разрезы «avec la mesure exacte de chaque partie»', year: 1736,
      url: 'https://www.digitale-sammlungen.de/de/view/bsb00075294' },
    { id: 'khm-gg1669', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Музей истории искусств, Вена, Картинная галерея',
      title: 'Бернардо Беллотто, прозв. Каналетто. «Вена с Бельведера», 1759–1760, инв. GG 1669', url: 'https://www.khm.at/kunstwerke/wien-vom-belvedere-aus-gesehen-205',
      note: 'Изображение картины в продукт не берётся: музей разрешает его только для частного использования (CLAUDE.md §9).' },
    { id: 'belv-geschichte', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Австрийская галерея Бельведер',
      title: 'Geschichte und Architektur', url: 'https://www.belvedere.at/das-belvedere/geschichte-und-architektur' },
    { id: 'wgw-belvedere', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Магистрат Вены, Венский городской и земельный архив: Wien Geschichte Wiki',
      title: 'Belvedere', year: 2022, url: 'https://www.geschichtewiki.wien.gv.at/Belvedere' },
    { id: 'wgw-oberes', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Wien Geschichte Wiki', title: 'Oberes Belvedere', year: 2025,
      url: 'https://www.geschichtewiki.wien.gv.at/Oberes_Belvedere' },
    { id: 'wgw-garten', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Wien Geschichte Wiki (по Ф. Чайке)', title: 'Belvederegarten', year: 2023,
      url: 'https://www.geschichtewiki.wien.gv.at/Belvederegarten' },
    { id: 'wgw-orangerie', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Wien Geschichte Wiki', title: 'Orangerie (Belvedere)', year: 2025,
      url: 'https://www.geschichtewiki.wien.gv.at/Orangerie_(Belvedere)' },
    { id: 'wgw-canaletto', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Wien Geschichte Wiki', title: 'Canaletto-Blick', year: 2026,
      url: 'https://www.geschichtewiki.wien.gv.at/Canaletto-Blick' },
    { id: 'gw_onb', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Wien Geschichte Wiki', title: 'Österreichische Nationalbibliothek', year: 2025,
      url: 'https://www.geschichtewiki.wien.gv.at/Österreichische_Nationalbibliothek' },
    { id: 'gw_burgtheater', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Wien Geschichte Wiki', title: 'Altes Burgtheater', year: 2025,
      url: 'https://www.geschichtewiki.wien.gv.at/Altes_Burgtheater' },
    { id: 'gw_haydn', sourceType: 'academic_monograph', host: 'official_site', authorOrInstitution: 'Wien Geschichte Wiki', title: 'Joseph Haydn', year: 2024,
      url: 'https://www.geschichtewiki.wien.gv.at/Joseph_Haydn' },
    { id: 'lel1961', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'АН СССР, Институт истории естествознания и техники',
      title: 'Летопись жизни и творчества М. В. Ломоносова. М.; Л.: Изд-во АН СССР', year: 1961, url: 'https://feb-web.ru/feb/lomonos/lel-abc/lel-302-.htm' },
    { id: 'lomonosov_pss8', sourceType: 'literary_work', host: 'academic_edition', authorOrInstitution: 'М. В. Ломоносов',
      title: 'Полное собрание сочинений. Т. 8: Поэзия, ораторская проза, надписи. М.; Л.: Изд-во АН СССР', year: 1959,
      url: 'https://feb-web.ru/feb/lomonos/texts/lo0/lo8/lo8-648-.htm' },
  ],
  people: [
    { id: 'lackey', space: 'terrace', dress: 'kaftan-18c', pose: 'work', at: [-12.4, -22.3], turn: 180, palette: [0x7a2a2a, 0xd8c38a, 0xeae6dc], height: 1.74,
      note: ours('Лакей раскладывает на столе утреннюю почту.', 'Слуга и его ливрея — допущение; покрой кафтана — по кафтану ок. 1750 года (The Metropolitan Museum of Art, 11.51.2). Газеты на столе — те, что в предметах сцены.', at('metcoat1750', '11.51.2')) },
    { id: 'gardener-1', space: 'terrace', dress: 'student-18c', pose: 'work', at: [-27, -38], turn: 30, palette: [0x5a5a42, 0xd8cdb4, 0x3a3226], height: 1.7,
      note: ours('Садовник ровняет гравий дорожки.', GARDENERS, at('metcoat1750', '11.51.2')) },
    { id: 'gardener-2', space: 'terrace', dress: 'student-18c', pose: 'work', at: [24, -52], turn: -60, palette: [0x4a5040, 0xd8cdb4, 0x3a3226], height: 1.68,
      note: ours('Садовник подстригает бордюр партера.', GARDENERS, at('metcoat1750', '11.51.2')) },
    { id: 'gardener-3', space: 'terrace', dress: 'student-18c', pose: 'walk', holds: 'buckets', at: [-33, -30], path: [[-33, -90]], palette: [0x6a5a44, 0xd8cdb4, 0x3a3226], height: 1.72,
      note: ours('Садовник несёт вёдра с водой.', GARDENERS, at('metcoat1750', '11.51.2')) },
    { id: 'gardener-4', space: 'middle', dress: 'student-18c', pose: 'work', at: [-22, GREAT - 40], turn: 90, palette: [0x55503e, 0xd8cdb4, 0x3a3226], height: 1.71,
      note: ours('Садовник у большого каскада.', GARDENERS, at('metcoat1750', '11.51.2')) },
    { id: 'gardener-5', space: 'middle', dress: 'student-18c', pose: 'walk', at: [20, GREAT - 30], path: [[20, GREAT - 90]], palette: [0x4e4a3a, 0xd8cdb4, 0x3a3226], height: 1.69,
      note: ours('Садовник идёт вниз по саду.', GARDENERS, at('metcoat1750', '11.51.2')) },
    { id: 'gardener-6', space: 'lower', dress: 'student-18c', pose: 'work', at: [-27.2, LOWER_FRONT + 25.2], turn: 220, palette: [0x5a5a42, 0xd8cdb4, 0x3a3226], height: 1.7,
      note: ours('Садовник поливает померанцы в кадках.', GARDENERS + ' Что кадки стояли здесь в августе 1759 года, документом не подтверждено (см. «Померанец в кадке»).', at('metcoat1750', '11.51.2')) },
    { id: 'gardener-7', space: 'lower', dress: 'student-18c', pose: 'walk', holds: 'buckets', at: [-36, LOWER_FRONT + 60], path: [[-36, LOWER_FRONT + 30]], palette: [0x6a5a44, 0xd8cdb4, 0x3a3226], height: 1.66,
      note: ours('Садовник несёт воду к оранжерее.', GARDENERS, at('metcoat1750', '11.51.2')) },
  ],
  weather: { cover: 0.28, haze: 0.08, wind: { k: 0.2 },
    note: ours('Ясный летний рассвет.', 'Погода этого дня в Вене не найдена: небо и лёгкая дымка — наше допущение.') },
  gaps: [
    'Двора и Марии Терезии в сцене нет: весть о победе 16 августа гонец вёз в Шёнбрунн (Münchner-Zeitungen, 1759), а около 11 часов этого дня двор едет к Святому Стефану (Augspurgische Extra-Zeitung, Num. 202). Садовники и лакей — допущение; их платье по иконографии Вены 1759 года не сверено, рубахи и камзола без кафтана у фигур пока нет.',
    'Картина Беллотто в сцену не вставлена: музей разрешает изображение только для частного использования. Нужна лицензия Музея истории искусств.',
    'Контуры зданий по OpenStreetMap и высоты над уровнем моря не получены: сервис не ответил.',
    'Листы Кляйнера с каскадами, Камергартеном, Нижним Бельведером и зверинцем ещё не измерены — партеры и каскады пока наши.',
    '«Wiener Diarium» за август 1759 года не прочитан (сайт ANNO закрыт проверкой); день восстановлен по газетам Аугсбурга и Мюнхена.',
    'Мировые события в «В это же время» — только сверенные; взятие Берлина в 1760 году пока прочитано лишь в OCR и не показано.',
  ],
};
