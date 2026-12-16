/* A SAMPLE of the parametric kit (field3d/room/baroque.ts), for the dev server only: `#ground-_sample`. Not in ROOM_SCENES, not
   shipped (main.ts loads it under import.meta.env.DEV; a production build drops the branch and this file).

   An Upper-Belvedere-like palace in the manner of Johann Lucas von Hildebrandt (1717–1723) above its terraced garden, at dawn,
   1759, the city's skyline to the north. EVERY MEASURE HERE IS A PLACEHOLDER: plausible proportions, not the building's survey.
   The research of the real measures (façade, storeys, axes, roofs, the garden's levels, the bearings of the churches) is a separate
   task; when it lands, a real scene file takes these numbers' places with sources, and this file stays a test bench of the kit.

   Axes: x east, z south, y up; the palace's garden front faces north (−z), down the garden towards the city. */

import type { Feature, FacadeFeature, RoofFeature, RoomScene, Sourced, StoreySpec, V2, V3 } from '../../../types/sandbox';
import { eavesOf } from '../../../field3d/room/baroque';

const placeholder = (text: string): Sourced => ({ text, provenance: [], evidence: 'reconstruction', basis: 'PLACEHOLDER: образец набора, меры не сверены' });

/* ———— the storeys (placeholders) ———— */
const GROUND: StoreySpec = { height: 5.6, rustic: 0.56, window: { width: 1.7, height: 2.8, sill: 1.1, surround: 0, keystone: true } };
const NOBILE: StoreySpec = { height: 7.2, window: { width: 1.85, height: 4.1, sill: 1.0, surround: 0.22, pediment: 'alternate', keystone: true } };
const MEZZ: StoreySpec = { height: 4.4, window: { width: 1.6, height: 2.3, sill: 0.8, surround: 0.18, arch: true, keystone: true } };
const WING_GROUND: StoreySpec = { ...GROUND, height: 5.2 };
const WING_UPPER: StoreySpec = { height: 6.4, window: { width: 1.75, height: 3.6, sill: 1.0, surround: 0.2, pediment: 'segment', keystone: true } };

const LOD = { far: 420, group: 'palace' };
/** weathered copper (placeholder colour: the roofs' covering and its state in 1759 are for the research to say) */
const VERDIGRIS = 0x6f8f7c;
const ORDER = { kind: 'pilaster' as const, width: 0.95, from: 1, giant: true };

/* ———— the seven blocks of the garden front, west to east: corner pavilion, wing, side pavilion, centre, … (placeholders) ———— */
const centre: FacadeFeature = {
  kind: 'facade', id: 'centre', at: [0, 0, 0], length: 34, depth: 30, plinth: 0.8, storeys: [GROUND, NOBILE, MEZZ], bay: 3.6, axes: 2,
  risalits: [
    { side: 'front', offset: 0, width: 20, project: 2.2, axes: 5, pediment: 'segment', portal: 4.2 },
    { side: 'back', offset: 0, width: 16, project: 3, axes: 3, pediment: 'triangle', portal: 4.6 },
  ],
  order: ORDER, cornice: { height: 1.5, project: 1.05 }, attic: 0, balustrade: false, lod: LOD,
};
const side = (x: number): FacadeFeature => ({
  kind: 'facade', id: `side${x}`, at: [x, 0, -0.5], length: 22, depth: 27, plinth: 0.8, storeys: [GROUND, NOBILE], bay: 3.6,
  order: { kind: 'pilaster', width: 0.85, from: 1 }, cornice: { height: 1.25, project: 0.9 }, attic: 1.5, balustrade: true, figures: 'statue', lod: LOD,
});
const wing = (x: number): FacadeFeature => ({
  kind: 'facade', id: `wing${x}`, at: [x, 0, 0.5], length: 26.2, depth: 22, plinth: 0.8, storeys: [WING_GROUND, WING_UPPER], bay: 3.5,
  order: { kind: 'lesene', width: 0.8, from: 1 }, cornice: { height: 1.1, project: 0.8 }, attic: 0, balustrade: true, figures: 'vase', lod: LOD,
});
const corner = (x: number): FacadeFeature => ({
  kind: 'facade', id: `corner${x}`, at: [x, 0, -1.5], length: 16.4, depth: 23, chamfer: 4.2, plinth: 0.8, storeys: [GROUND, NOBILE], bay: 3.4,
  order: { kind: 'pilaster', width: 0.8, from: 1 }, cornice: { height: 1.25, project: 0.9 }, attic: 1.2, balustrade: false, lod: LOD,
});
const blocks: FacadeFeature[] = [centre, side(-28), side(28), wing(-52.1), wing(52.1), corner(-73.4), corner(73.4)];

/** a roof on a block, set back from its parapet where it has one */
function roofOn(f: FacadeFeature, shape: RoofFeature['shape'], height: number, extra: Partial<RoofFeature> = {}): RoofFeature {
  const back = f.balustrade ? 1.4 : 0;
  return { kind: 'roof', id: `roof-${f.id}`, at: [f.at[0], eavesOf(f), f.at[2]], length: f.length - 2 * back, depth: f.depth - 2 * back,
    chamfer: f.chamfer ? Math.max(0, f.chamfer - back * 0.6) : 0, shape, height, overhang: back ? 0 : 0.5, color: VERDIGRIS, lod: LOD, ...extra };
}
const roofs: RoofFeature[] = [
  roofOn(centre, 'bell', 11.5, { dormers: 2, chimneys: [[-11, 6], [11, 6]], finial: 2.2 }),
  ...[blocks[1]!, blocks[2]!].map((f) => roofOn(f, 'mansard', 7.4, { dormers: 2, chimneys: [[0, 5]] })),
  ...[blocks[3]!, blocks[4]!].map((f) => roofOn(f, 'hipped', 6.2, { dormers: 3, chimneys: [[-6, 0], [6, 0]] })),
  ...[blocks[5]!, blocks[6]!].map((f) => roofOn(f, 'ogee', 10.5, { lantern: { width: 2.6, height: 2.6, cap: 'ogee', capHeight: 3.2 } })),
];

/* ———— the garden: three levels (placeholders) ———— */
const L0 = 0, L1 = -7.5, L2 = -15;
const NORTH0 = -62, NORTH1 = -196;
const garden: Feature[] = [
  /* the upper terrace under the palace and its court; its north edge a retaining wall with a balustrade, cut for the stair */
  { kind: 'terrace', id: 'terrace0', outline: [[-100, NORTH0], [-9, NORTH0], [9, NORTH0], [100, NORTH0], [100, 90], [-100, 90]], top: L0, bottom: L1, surface: 'gravel', wall: 'stone', balustrade: [0, 2], piers: 8.5 },
  { kind: 'stair', id: 'stair0', from: [0, L0, NORTH0], to: [0, L1, NORTH0 - 9], width: 17, cheeks: true, balustrade: true, lod: { far: 260, group: 'garden' } },
  /* the middle level and its retaining wall with the cascade's mouth */
  { kind: 'terrace', id: 'terrace1', outline: [[-100, NORTH1], [-16, NORTH1], [16, NORTH1], [100, NORTH1], [100, NORTH0], [-100, NORTH0]], top: L1, bottom: L2, surface: 'gravel', wall: 'stone', balustrade: [0, 2], piers: 9 },
  { kind: 'cascade', id: 'cascade', from: [0, L1, NORTH1], to: [0, L2 + 0.6, NORTH1 - 16], width: 12, steps: 6, wall: { height: 0.9, width: 0.8 } },
  ...[-1, 1].map((s) => ({ kind: 'stair' as const, id: `stair1${s}`, from: [s * 22, L1, NORTH1] as V3, to: [s * 22, L2, NORTH1 - 14] as V3, width: 6, cheeks: true, balustrade: true, lod: { far: 260, group: 'garden' } })),
  /* the upper parterres de broderie in front of the palace */
  ...[-1, 1].map((s) => ({ kind: 'parterre' as const, id: `parterre0${s}`, at: [s * 30, L0, -40] as V3, size: [40, 36] as V2,
    beds: [{ shape: [-17, -14, 17, 14] as [number, number, number, number], fill: 'earth' as const, border: true, broderie: { seed: 17, density: 1.4 } }],
    lod: { far: 300, group: 'garden' } })),
  /* the middle level: gazon coupé and broderie round two basins */
  ...[-1, 1].map((s) => ({ kind: 'parterre' as const, id: `parterre1${s}`, at: [s * 28, L1, -130] as V3, size: [42, 112] as V2,
    beds: [
      { shape: [-16, -50, 16, -20] as [number, number, number, number], fill: 'grass' as const, border: true },
      { shape: [-16, -14, 16, 14] as [number, number, number, number], fill: 'earth' as const, border: true, broderie: { seed: 31 + s, density: 1.2 } },
      { shape: [-16, 20, 16, 50] as [number, number, number, number], fill: 'grass' as const, border: true },
    ],
    lod: { far: 300, group: 'garden' } })),
  { kind: 'basin', id: 'basin1', at: [0, L1, -105], shape: 'quatrefoil', size: [17, 17], rim: { width: 0.7, height: 0.55 }, jets: { height: 7, count: 1 } },
  { kind: 'basin', id: 'basin2', at: [0, L1, -165], shape: 'oval', size: [15, 11], rim: { width: 0.6, height: 0.5 }, jets: { height: 4, count: 6, ring: 3.5 } },
  { kind: 'basin', id: 'basin3', at: [0, L2, NORTH1 - 26], shape: 'rect', size: [22, 12], rim: { width: 0.7, height: 0.6 } },
  /* the lower level */
  ...[-1, 1].map((s) => ({ kind: 'parterre' as const, id: `parterre2${s}`, at: [s * 30, L2, -300] as V3, size: [46, 150] as V2,
    beds: [
      { shape: [-18, -70, 18, -8] as [number, number, number, number], fill: 'grass' as const, border: true },
      { shape: [-18, 8, 18, 70] as [number, number, number, number], fill: 'grass' as const, border: true },
    ],
    lod: { far: 360, group: 'garden' } })),
  { kind: 'basin', id: 'basin4', at: [0, L2, -300], shape: 'circle', size: [16, 16], rim: { width: 0.6, height: 0.5 }, jets: { height: 9, count: 1 } },
  /* the sides: tall clipped palisades and avenue trees behind them */
  ...[-1, 1].flatMap((s) => [
    { kind: 'hedge' as const, id: `palisade0${s}`, path: [[s * 64, L0, -20], [s * 64, L0, NORTH0 + 1]] as V3[], height: 4.5, width: 1.6 },
    { kind: 'hedge' as const, id: `palisade1${s}`, path: [[s * 56, L1, NORTH0 - 1], [s * 56, L1, NORTH1 + 1]] as V3[], height: 7, width: 2 },
    { kind: 'hedge' as const, id: `palisade2${s}`, path: [[s * 60, L2, NORTH1 - 2], [s * 60, L2, -390]] as V3[], height: 7, width: 2 },
  ]),
  { kind: 'tree', id: 'avenue', form: 'avenue', height: 17, width: 10, rows: [-1, 1].flatMap((s) => [
    { from: [s * 72, L1, NORTH0 - 6] as V3, to: [s * 72, L1, NORTH1 + 6] as V3, count: 12 },
    { from: [s * 72, L2, NORTH1 - 8] as V3, to: [s * 72, L2, -400] as V3, count: 18 },
  ]) },
  { kind: 'tree', id: 'yews', form: 'cone', height: 4.2, width: 1.7, rows: [-1, 1].flatMap((s) => [
    { from: [s * 8, L1, -78] as V3, to: [s * 8, L1, -188] as V3, count: 12 },
    { from: [s * 50, L1, -78] as V3, to: [s * 50, L1, -188] as V3, count: 12 },
    { from: [s * 9, L2, -232] as V3, to: [s * 9, L2, -380] as V3, count: 14 },
  ]) },
  { kind: 'tree', id: 'balls', form: 'ball', height: 2.4, width: 1.3, rows: [-1, 1].map((s) => ({ from: [s * 12, L0, -24] as V3, to: [s * 56, L0, -24] as V3, count: 10 })) },
  /* sphinxes on the terrace's head and at the stairs; vases and statues along the middle walk */
  { kind: 'sculpture', id: 'sphinxes', figure: 'sphinx', scale: 1.15, plinth: [1.4, 1.5, 2.8],
    places: [[-12, 12], [12, 12]].flatMap(([x]) => [{ at: [x!, L1, NORTH0 - 12] as V3, turn: 90 }, { at: [x! * 2.4, L2, NORTH1 - 18] as V3, turn: 90 }]) },
  { kind: 'sculpture', id: 'statues', figure: 'statue', scale: 1.1, plinth: [1.1, 1.6, 1.1],
    places: [-1, 1].flatMap((s) => [-88, -120, -150, -182].map((z) => ({ at: [s * 6.5, L1, z] as V3, turn: s * 90 }))) },
  { kind: 'sculpture', id: 'vases', figure: 'vase', scale: 1.2, plinth: [0.9, 1.1, 0.9],
    places: [-1, 1].flatMap((s) => [-250, -350].map((z) => ({ at: [s * 6, L2, z] as V3 }))) },
  { kind: 'obelisk', id: 'obelisk-w', at: [-26, L2, NORTH1 - 30], height: 12, base: 1.6 },
  { kind: 'obelisk', id: 'obelisk-e', at: [26, L2, NORTH1 - 30], height: 12, base: 1.6 },
];

/* ———— the lower palace closing the garden (a long single storey under a mansard; placeholder) ———— */
const lower: FacadeFeature = {
  kind: 'facade', id: 'lower', at: [0, L2, -455], turn: 180, length: 150, depth: 15, plinth: 0.6, bay: 3.4,
  storeys: [{ height: 7, window: { width: 1.7, height: 3.6, sill: 0.9, surround: 0.18, pediment: 'segment', keystone: true } }],
  risalits: [{ side: 'front', offset: 0, width: 22, project: 2, axes: 5, pediment: 'triangle', portal: 3.8 }],
  order: { kind: 'lesene', width: 0.7 }, cornice: { height: 1, project: 0.8 }, balustrade: true, figures: 'vase', lod: { far: 300, group: 'lower' },
};
const lowerRoof: RoofFeature = { kind: 'roof', id: 'roof-lower', at: [0, L2 + eavesOf(lower), -455], turn: 180, length: 147, depth: 12, shape: 'mansard', height: 5, overhang: 0, lod: { far: 300, group: 'lower' } };

/* ———— the city to the north (bearings and distances from the terrace: placeholders after the map) ———— */
const skyline: Feature = {
  kind: 'skyline', id: 'vienna', proxy: 720, visibility: 3400,
  items: [
    { type: 'hills', bearing: [255, 300], distance: 9000, base: -40, height: [80, 280], seed: 4 },
    { type: 'hills', bearing: [300, 352], distance: 10500, base: -40, height: [110, 340], seed: 9 },
    { type: 'hills', bearing: [352, 30], distance: 14000, base: -40, height: [60, 140], seed: 12 },
    { type: 'blocks', bearing: [280, 62], distance: [520, 1400], base: -18, count: 650, height: [8, 16], seed: 3 },
    { type: 'blocks', bearing: [318, 8], distance: [1500, 2500], base: -25, count: 900, height: [14, 24], seed: 8 },
    { type: 'gothic', bearing: 343, distance: 1980, base: -25, tower: 136.4, nave: [107, 26, 34], northTower: 68 },
    { type: 'baroque-church', bearing: 317, distance: 1010, base: -20, dome: 72, drum: 13, front: 80, columns: 47 },
    { type: 'dome-church', bearing: 18, distance: 420, base: -8, dome: 42, width: 24 },
    { type: 'dome-church', bearing: 330, distance: 1450, base: -24, dome: 50, width: 26, turn: 20 },
  ],
};

export const sampleBaroque: RoomScene = {
  id: '_sample',
  place: 'Образец',
  title: 'Образец: дворец барокко на рассвете',
  year: 1759,
  date: '1759-05-20',
  hour: 5.6,
  lat: 48.191,
  lng: 16.381,
  calendar: 'gregorian',
  dateLine: 'образец набора · меры не сверены',
  lede: placeholder('Образец параметрического набора: дворец в манере Хильдебрандта над садом в три уровня, город на севере. Все меры — заглушки.'),
  spaces: [
    { id: 'garden', name: 'Средний партер', kind: 'yard', floor: L1, bounds: [-54, 54, NORTH1 + 2, NORTH0 - 10], ceiling: 40,
      eye: [-34, L1 + 1.7, -150], aim: [-4, 12, -6], fov: 50, doors: [{ to: 'terrace', at: [0, NORTH0 - 10.5], label: 'На верхнюю террасу' }] },
    { id: 'terrace', name: 'Верхняя терраса', kind: 'yard', floor: L0, bounds: [-62, 62, NORTH0 + 1, -18], ceiling: 40,
      eye: [-14, 1.7, -58], aim: [-60, -40, -760], fov: 52, doors: [{ to: 'garden', at: [0, NORTH0 + 1.5], label: 'В сад' }] },
    { id: 'lower', name: 'Нижний партер', kind: 'yard', floor: L2, bounds: [-58, 58, -400, NORTH1 - 12], ceiling: 40,
      eye: [24, L2 + 1.7, -330], aim: [0, 10, -10], fov: 42, doors: [] },
    { id: 'air', name: 'С высоты', kind: 'yard', floor: 60, bounds: [-300, 300, -600, 300], ceiling: 200,
      eye: [-150, 61.7, -330], aim: [0, 0, -60], fov: 50, doors: [] },
    { id: 'city', name: 'Город', kind: 'yard', floor: 30, bounds: [-300, 300, -600, 300], ceiling: 200,
      eye: [0, 31.7, -40], aim: [-120, 0, -700], fov: 50, doors: [] },
    { id: 'near', name: 'У фасада', kind: 'yard', floor: L0, bounds: [-62, 62, NORTH0 + 1, -18], ceiling: 40,
      eye: [-26, 1.7, -36], aim: [8, 13, -14], fov: 58, doors: [] },
  ],
  fabric: {
    parts: [
      /* the ground beyond the garden, down to the city */
      { kind: 'box', at: [0, L2 - 0.6, -330], size: [1500, 0.6, 1300], material: 'grass' },
    ],
    features: [...blocks, ...roofs, lower, lowerRoof, ...garden, skyline],
    measure: placeholder('Все меры дворца, сада и пеленги города — заглушки образца; исследование мер идёт отдельно.'),
    reconstructed: ['Образец: ни одна мера не сверена.'],
  },
  items: [
    { id: 'plan', name: 'План сада', shape: 'manuscript', space: 'terrace', at: [4, 1.25, NORTH0 + 0.6], lenses: ['art'], caption: placeholder('Заглушка предмета образца.') },
  ],
  quest: { title: 'Образец', steps: [
    { prompt: 'Посмотрите на план', need: { looked: 'plan' }, reveal: placeholder('Шаг 1 образца.') },
    { prompt: 'Линза ИЗО', need: { lens: 'art' }, reveal: placeholder('Шаг 2 образца.') },
    { prompt: 'Линза истории', need: { lens: 'history' }, reveal: placeholder('Шаг 3 образца.') },
  ], finale: placeholder('Конец образца.') },
  eggs: [],
  horizon: { then: placeholder('Тогда: образец.'), today: { ...placeholder('Сегодня: образец.'), asof: '2026-12-16' } },
  sametime: [],
  sound: [{ id: 'water', space: '*', gain: 0.3, note: placeholder('Вода фонтанов: реконструкция образца.') }],
  sources: [],
  gaps: ['Образец набора: меры, пеленги и даты не сверены.'],
};
