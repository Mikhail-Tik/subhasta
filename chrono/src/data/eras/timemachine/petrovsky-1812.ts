/* Петровский дворец, утро 5 (17) сентября 1812 года: Наполеон, ушедший накануне из горящего Кремля, смотрит на Москву в огне.

   Что держит сцену. Утро 17 сентября, «вся эта столица показалась ему огромным огненным смерчем» и слова «Ceci nous présage de grands
   malheurs!» — у Сегюра (т. II, с. 55); бегство из Кремля — у него же (с. 50—55) и у Михайловского-Данилевского (ч. 2, с. 343—344);
   колебания — поход на Петербург, письмо к Александру — у Сегюра (с. 56—58). Пушкин видит «Петровский замок, окружён своей дубравой»
   (гл. VII, XXXVII). Лагерь IV корпуса у дворца — по Лабому (1814): 13-я и 15-я дивизии стали вокруг дворца стеречь Петербургскую
   дорогу (с. 190); на рассвете 17-го по ней тянутся погорельцы, сами впряжённые в телеги (с. 214); четыре дня «дождь лил потоками»,
   люди, лошади и повозки стоят биваком в поле, лошади привязаны под деревьями, солдаты наряжены в московскую добычу, лагерь —
   «ярмарка», едят с фарфора, пьют из серебра (с. 221—223). Страницы сверены по сканy 22 декабря 2026 года.

   Исследование — data/research/petrovsky-1812/research.md (22 декабря 2026 года). Силуэт дворца — по акварели вюртембергского
   офицера Х. фон Мартенса, 7 октября 1812 года (Штутгарт, CC BY 3.0; просмотрена в миниатюре Europeana): широкий купол с фонарём над
   серединой, две башни с главами по сторонам, круглые зубчатые башни по краям, два столба ворот впереди. Размеры — наши. Какие кварталы горели в то утро, не установлено: очаги — тип, а не карта пожара; Кремль стоит, его сберёг
   батальон гвардии (Сегюр, с. 58). Москва поставлена по пеленгу и расстоянию от дворца (наш расчёт по справочной точке пакета).

   B-54: английский сад у северо-восточного крыла. Штабы стояли «в английских садах» при загородных дворцах, жили в гротах,
   китайских беседках, киосках и зелёных кабинетах, а лошадей привязывали под акациями и липами, разделяя их стрижеными изгородями
   и клумбами (Лабом, с. 222). В лагерях между дворцом и городом солдаты ели из серебряных блюд чёрную лепёшку из золы и полусырую
   конину, а у ног у них лежали кашемировые шали, сибирские меха и персидская парча (Сегюр, т. II, с. 59). Где был сад, его
   беседка, грот и изгороди — наши. */

import { FRONT_BLOCKS, PALACE_FRONT, PORCH } from './petrovsky-front-1812';
import { GOST, PALACE_BODY, ROOM_CLUTTER, ROOM_FABRIC, ROOM_ITEMS, ROOM_NOTE, ROOM_PEOPLE } from './petrovsky-room-1812';
import type { FabricPart, RoomScene, Sourced, SkylineItem, V2 } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— Moscow from the palace (our reckoning; x east, z south, −z north) ———— */
const PALACE: V2 = [55.7943, 37.5441];
const D2R = Math.PI / 180;
const KREMLIN: V2 = [55.7506, 37.6178];
const toXZ = ([lat, lng]: V2): V2 => [(lng - PALACE[1]) * 111320 * Math.cos(PALACE[0] * D2R), -(lat - PALACE[0]) * 111320];
const polar = ([x, z]: V2): [number, number] => [((Math.atan2(x, -z) / D2R) + 360) % 360, Math.hypot(x, z)];
const K = toXZ(KREMLIN);
const IVAN = polar(K);                        // ≈ 6,7 km, bearing ≈ 137°
const beside = (east: number, south: number) => polar([K[0] + east, K[1] + south]);
const BASE = -6;                              // the town a little below the palace's ground (ours)
/* B-65: the wind from the north, the smoke leaning south: Labaume, p. 210, the night to the 17th, «des flammes qui s'étendaient du nord
   au midi ; agitées par les vents»; Ségur, t. II, p. 46—47, the night to the 16th, «le vent du nord chasse directement ces flammes sur
   le Kremlin», three times turning west. That it held on the morning of the 17th is ours; the lean's angle is ours */
const WIND = 180, LEAN = 34;

function stream(seed: number): () => number {
  let a = seed;
  return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; };
}
/** places in the town about the Kremlin, by a seeded scatter: none inside its walls, none outside the rampart */
function scatter(seed: number, n: number, from: number, to: number): V2[] {
  const R = stream(seed), out: V2[] = [];
  while (out.length < n) {
    const a = R() * Math.PI * 2, r = from + (to - from) * Math.pow(R(), 0.8);
    out.push([K[0] + Math.cos(a) * r, K[1] + Math.sin(a) * r * 0.9]);
  }
  return out;
}

const churches: SkylineItem[] = scatter(1709, 110, 480, 3900).map(([x, z], i) => {
  const R = stream(i * 31 + 7), [b, d] = polar([x, z]), H = 24 + 24 * R();
  return { type: 'onion-church' as const, bearing: b, distance: d, base: BASE, turn: (R() - 0.5) * 16, height: H, width: 10 + 8 * R(),
    heads: R() < 0.24 ? 5 : 1, gilt: R() < 0.42, belfry: R() < 0.55 ? H * (0.95 + 0.5 * R()) : 0 };
});
/* the quarters on fire: thicker in the town's heart, none in the Kremlin (a type, not a map of the fire) */
const fires: SkylineItem[] = scatter(1812, 52, 560, 3700).filter(([x, z]) => {
  /* the line to the Kremlin is left open, so that the glass finds it standing among the fires */
  const [b, d] = polar([x, z]);
  return !(Math.abs(b - IVAN[0]) < 3.5 && d < IVAN[1]);
}).map(([x, z], i) => {
  const R = stream(i * 17 + 3), [b, d] = polar([x, z]);
  return { type: 'blaze' as const, bearing: b, distance: d, base: BASE, size: 120 + 220 * R(), height: 260 + 520 * R(), wind: WIND, lean: LEAN, seed: i + 1 };
});

/* B-59: the heart of the fire, «une vaste trombe de feu qui s'élevait en tourbillonnant jusqu'au ciel» (Ségur, t. II, p. 55): a few
   great blazes in the town about the Kremlin, their flames a front and their smoke one rising whirl over the scattered quarters on
   fire. Their places and sizes: ours (a type of the fire, not its map); the line to the Kremlin stays open as above */
const heart: SkylineItem[] = scatter(2012, 14, 650, 2300).filter(([x, z]) => {
  const [b, d] = polar([x, z]);
  return !(Math.abs(b - IVAN[0]) < 3.5 && d < IVAN[1]);
}).slice(0, 8).map(([x, z], i) => {
  const R = stream(i * 23 + 11), [b, d] = polar([x, z]);
  return { type: 'blaze' as const, bearing: b, distance: d, base: BASE, size: 480 + 380 * R(), height: 950 + 650 * R(), wind: WIND, lean: LEAN * 0.8, seed: 101 + i };
});

const MOSCOW: SkylineItem[] = [
  { type: 'ground', bearing: [0, 359.9], distance: [250, 2600], base: BASE, tint: 0x8a8d5a },
  { type: 'ground', bearing: [170, 100], distance: [2600, 30000], base: BASE, tint: 0x7c8758 },
  { type: 'ground', bearing: [100, 170], distance: [2600, 11500], base: BASE, tint: 0x6f685c },
  { type: 'ground', bearing: [100, 170], distance: [11500, 30000], base: BASE, tint: 0x7c8758 },
  { type: 'town', bearing: [118, 156], distance: [2600, 4200], base: BASE, count: 380, seed: 21, height: [4, 9] },
  { type: 'town', bearing: [108, 166], distance: [4200, 7000], base: BASE, count: 620, seed: 23, height: [5, 11] },
  { type: 'town', bearing: [112, 162], distance: [7000, 10500], base: BASE, count: 520, seed: 29, height: [5, 11] },
  ...churches,
  { type: 'walls', bearing: IVAN[0], distance: IVAN[1], base: BASE, height: 13,
    outline: [[-130, -400], [80, -330], [250, -220], [380, 100], [-410, 150], [-330, 90], [-170, -170]],
    towers: [[0, 60], [2, 71], [3, 46], [4, 61], [5, 54], [6, 80]] },
  { type: 'onion-church', bearing: beside(-75, -25)[0], distance: beside(-75, -25)[1], base: BASE, height: 42, width: 32, heads: 5, gilt: true },
  { type: 'onion-church', bearing: beside(-60, 60)[0], distance: beside(-60, 60)[1], base: BASE, height: 44, width: 30, heads: 5, gilt: false },
  { type: 'onion-church', bearing: beside(-125, 30)[0], distance: beside(-125, 30)[1], base: BASE, height: 34, width: 22, heads: 5, gilt: true },
  { type: 'bell-tower', bearing: IVAN[0], distance: IVAN[1], base: BASE, height: 81, width: 16 },
  ...fires,
  ...heart,
  { type: 'hills', bearing: [160, 192], distance: 9800, base: BASE, height: [30, 56], seed: 12 },
];

/* ———— the palace after Martens's watercolour of 7 October 1812 (its outline; the measures are ours) ———— */
const TABLE = { x: 3.4, z: 2.6, h: 0.74 };
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
const TOWN: [number, number] = [70, 75];
/* the Petersburg road past the palace towards Moscow (bearing ≈ 125°), about 40 m south-west of it; its course is ours */
const ROAD_DIR: V2 = [Math.sin(125 * D2R), -Math.cos(125 * D2R)];
const onRoad = (t: number, side = 0): V2 => [-61 + ROAD_DIR[0] * t - ROAD_DIR[1] * side, -5 + ROAD_DIR[1] * t + ROAD_DIR[0] * side];
const ROAD_TURN = (Math.atan2(-ROAD_DIR[0], -ROAD_DIR[1]) * 180) / Math.PI;     // a thing facing down the road towards Moscow
/* the refugees' cart on the road, facing away from the town; its shafts towards −z of its own turn */
const CART = onRoad(78, 1.2), CART_TURN = ROAD_TURN + 180;
const ahead = (d: number, side = 0): [number, number] => {
  const a = (CART_TURN * Math.PI) / 180, f: V2 = [-Math.sin(a), -Math.cos(a)];
  return [CART[0] + f[0] * d - f[1] * side, CART[1] + f[1] * d + f[0] * side];
};
/* the horse line under the limes, to the left of the way to the town (so that the town stays open to the eye), the horses on
   its far side facing the trees; the bivouac fires in the field towards the town */
const LIME0: V2 = [20, -8], LIME1: V2 = [46, 9];
const LIMES: V2[] = Array.from({ length: 7 }, (_, i) => [LIME0[0] + ((LIME1[0] - LIME0[0]) * i) / 6, LIME0[1] + ((LIME1[1] - LIME0[1]) * i) / 6 + (i % 2) * 0.5]);
const HORSES: [number, number, number][] = Array.from({ length: 9 }, (_, i) => {
  const u = (i + 0.4) / 9, dx = LIME1[0] - LIME0[0], dz = LIME1[1] - LIME0[1], L = Math.hypot(dx, dz), n: V2 = [dz / L, -dx / L];
  return [LIME0[0] + dx * u + n[0] * 2.2, LIME0[1] + dz * u + n[1] * 2.2, (Math.atan2(n[0], n[1]) * 180) / Math.PI + ((i * 37) % 21) - 10];
});
const FIRES: V2[] = [[24, 34], [36, 27], [49, 40], [31, 50], [62, 31], [45, 60], [74, 54], [18, 63], [-4, 52], [58, 72], [86, 40], [30, 78]];
const MESS = { x: 7.6, z: 8.4 };
/* B-56: the two crates of Moscow loot by the mess fire; a grenadier's musket leant against the one, his bearskin set on its lid, the
   Persian cap on the other's lid: not left in the mud under the rain (their places: ours) */
/* (the first crate stands 1,1 m behind the grenadier sitting at the fire, mess-3, so that his musket leans on it and not on him) */
const LOOT = { x: MESS.x + 2.0, z: MESS.z + 0.6, turn: 70 }, LOOT_2 = { x: MESS.x - 1.1, z: MESS.z + 0.6, turn: 20 }, LID = 0.607;
/** a point on the first crate, given in its own frame (x along its 0,8 m side, z along its 0,6 m side) */
const onLoot = (lx: number, lz: number): [number, number] => {
  const c = Math.cos(LOOT.turn * D2R), s = Math.sin(LOOT.turn * D2R);
  return [LOOT.x + lx * c + lz * s, LOOT.z - lx * s + lz * c];
};
/* the musket's foot 0,48 m out from the crate's −z side, so it leans on the lid's edge (shapes/poklonnaya.ts: its front face stands
   0,17 m ahead of its foot at the lid's 0,6 m) */
const LEANT = onLoot(0, -0.478), CAP_ON_LOOT = onLoot(-0.22, 0.05);
const BUNDLE = ahead(-3.6, 1.9);
/* B-45: furs brought from the burning town, thrown down by the soldiers' fire (the place: ours) */
const FURS = { x: 5.3, z: 7.2 };
/* B-54: the English garden by the north-east wing: a Chinese pavilion where a staff lodges, a grotto, hedges of hornbeam between
   the horses tied under limes (Labaume, p. 222; the garden's plan and the places: ours) */
const PAV = { x: 8, z: -42, h: 0.12 };
const PAV_TABLE = { x: PAV.x, z: PAV.z + 0.9, h: PAV.h + 0.72 };
const PAV_BED = { x: PAV.x + 1.25, z: PAV.z - 0.55 };
const SHAWL = { x: PAV.x - 1.15, z: PAV.z - 0.3 };
const GARDEN_LIMES: V2[] = [[21, -28], [21, -34], [21, -40], [21, -46], [21, -52]];
const HALTER = { x: 19.7, z: -38.7 };
const GROTTO = { x: -4, z: -54 };
const LACQUER = 0x8c2c22, PAV_ROOF = 0x2f5a44, PAV_STONE = 0xd8d0bc;
const pavilion: FabricPart[] = [
  { kind: 'cylinder', at: [PAV.x, 0, PAV.z], size: [5.6, PAV.h, 5.6], material: 'stone', tint: PAV_STONE },
  { kind: 'box', at: [PAV.x, 0, PAV.z + 3.0], size: [1.5, 0.06, 0.5], material: 'stone', tint: PAV_STONE },
  /* eight posts lacquered red, the beam round their heads, a low green rail between them but at the entrance (south) */
  ...Array.from({ length: 8 }, (_, i): FabricPart[] => {
    const a = ((i + 0.5) / 8) * Math.PI * 2, b = ((i + 1.5) / 8) * Math.PI * 2, R = 2.4;
    const x = PAV.x + Math.sin(a) * R, z = PAV.z + Math.cos(a) * R, mx = PAV.x + (Math.sin(a) + Math.sin(b)) * R / 2, mz = PAV.z + (Math.cos(a) + Math.cos(b)) * R / 2;
    const turn = ((a + b) / 2) * (180 / Math.PI), span = 2 * R * Math.sin(Math.PI / 8);
    const out: FabricPart[] = [
      { kind: 'cylinder', at: [x, PAV.h, z], size: [0.2, 2.6, 0.2], material: 'timber', tint: LACQUER },
      { kind: 'box', at: [mx, PAV.h + 2.56, mz], size: [span + 0.2, 0.18, 0.14], turn, material: 'timber', tint: LACQUER },
    ];
    if (i !== 7) out.push({ kind: 'box', at: [mx, PAV.h, mz], size: [span - 0.2, 0.5, 0.06], turn, material: 'timber', tint: 0x2e5a3a });
    return out;
  }).flat(),
  /* the roof in two tiers, green, a gilt knob on its point */
  { kind: 'cone', at: [PAV.x, PAV.h + 2.74, PAV.z], size: [7.0, 1.5, 7.0], material: 'roof', tint: PAV_ROOF },
  { kind: 'cylinder', at: [PAV.x, PAV.h + 3.9, PAV.z], size: [1.5, 0.55, 1.5], material: 'timber', tint: LACQUER },
  { kind: 'cone', at: [PAV.x, PAV.h + 4.42, PAV.z], size: [2.8, 1.2, 2.8], material: 'roof', tint: PAV_ROOF },
  { kind: 'dome', at: [PAV.x, PAV.h + 5.5, PAV.z], size: [0.42, 0.3, 0.42], material: 'gilt' },
  { kind: 'cone', at: [PAV.x, PAV.h + 5.75, PAV.z], size: [0.1, 0.8, 0.1], material: 'gilt' },
  /* inside: the staff's table and a camp bed */
  { kind: 'box', at: [PAV_TABLE.x, PAV_TABLE.h - 0.04, PAV_TABLE.z], size: [1.0, 0.04, 0.68], material: 'timber' },
  ...([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sz]): FabricPart =>
    ({ kind: 'box', at: [PAV_TABLE.x + sx * 0.44, PAV.h, PAV_TABLE.z + sz * 0.28], size: [0.04, 0.68, 0.04], material: 'timber' })),
  { kind: 'box', at: [PAV_BED.x, PAV.h, PAV_BED.z], size: [0.8, 0.36, 1.9], material: 'timber', tint: 0x5a4a38 },
  { kind: 'box', at: [PAV_BED.x, PAV.h + 0.36, PAV_BED.z], size: [0.76, 0.08, 1.86], material: 'cloth', tint: 0x6a5c48 },
  /* the grotto: a heap of rock with an arched mouth towards the garden */
  { kind: 'mound', at: [GROTTO.x, 0, GROTTO.z], size: [7.4, 3.4, 5.6], material: 'stone', tint: 0x8a8274 },
  { kind: 'box', at: [GROTTO.x - 1.25, 0, GROTTO.z + 2.6], size: [0.9, 2.1, 1.0], material: 'stone', tint: 0x8a8274 },
  { kind: 'box', at: [GROTTO.x + 1.25, 0, GROTTO.z + 2.6], size: [0.9, 2.1, 1.0], material: 'stone', tint: 0x8a8274 },
  { kind: 'box', at: [GROTTO.x, 2.05, GROTTO.z + 2.6], size: [3.4, 0.75, 1.1], material: 'stone', tint: 0x7a7266 },
  { kind: 'box', at: [GROTTO.x, 0, GROTTO.z + 2.12], size: [1.6, 2.05, 0.12], material: 'stone', tint: 0x141210 },
  /* flowerbeds trodden by the horses */
  { kind: 'box', at: [1.5, -0.02, -30.5], size: [5.2, 0.05, 1.4], material: 'earth', tint: 0x5a4632 },
  { kind: 'box', at: [1.5, -0.02, -34.5], size: [5.2, 0.05, 1.4], material: 'earth', tint: 0x5a4632 },
];
/* H-26: the awning: two halves of canvas over a ridge pole along the table's long side, its hem turned down, four poles and two ridge posts, the ropes to
   their pegs; turned with the table */
const awning: FabricPart[] = (() => {
  const T = 40, c = Math.cos(T * D2R), s = Math.sin(T * D2R), put = (lx: number, lz: number): [number, number] => [TABLE.x - 0.35 + lx * c + lz * s, TABLE.z - 0.35 - lx * s + lz * c];
  const L = 4.6, D = 1.75, EAVE = 2.18, RIDGE = 2.72, out: FabricPart[] = [];
  const box = (lx: number, lz: number, y: number, w: number, h: number, d: number, material: FabricPart['material'], tint: number): void => { const [x, z] = put(lx, lz); out.push({ kind: 'box', at: [x, y, z], size: [w, h, d], turn: T, material, tint }); };
  /* each slope in seven steps no higher than the cloth is thick: it reads as one sagging sheet */
  const N = 14, tone = [0xb9ae92, 0xb4a98d];
  for (const side of [-1, 1]) for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N, sag = 0.07 * Math.sin(u * Math.PI);
    box(0, side * D * u, RIDGE - (RIDGE - EAVE) * u - sag, L, 0.045, D / N + 0.012, 'cloth', tone[i % 2 ? 1 : 0]!);
  }
  for (const side of [-1, 1]) box(0, side * (D + 0.01), EAVE - 0.13, L, 0.17, 0.018, 'cloth', 0xa99e82);
  for (const x of [-L / 2 + 0.06, L / 2 - 0.06]) for (const z of [-D + 0.04, 0, D - 0.04]) { const [px, pz] = put(x, z); out.push({ kind: 'cylinder', at: [px, 0, pz], size: [0.05, z ? EAVE : RIDGE + 0.06, 0.05], material: 'timber', tint: 0x7a6040 }); }
  return out;
})();
/** a point of the palace in its own axes: u along its front (south-west to north-east), n out of its front towards the camp */
const PAL = (u: number, n: number, y: number): [number, number, number] => [-38 + (u + n) * Math.SQRT1_2, y, -38 + (n - u) * Math.SQRT1_2];
/** the domes are green on Martens's sheet */
const DOME = 0x6f8a6a;
const fabric: FabricPart[] = [
  { kind: 'box', at: [0, -0.06, 0], size: [500, 0.05, 500], material: 'grass' },
  /* the palace behind, north-west, its front to the camp: a long body; over its middle a drum and a broad dome with a lantern; at
     either side of it a square tower crowned by a drum and a small dome; at either end a round tower with corbels and merlons
     instead of a roof; two tall gate pillars before it. The outline is Martens's (7 October 1812), the measures are ours */
  /* H-26: the body is cut where the emperor's room is, its three windows are open to the light */
  ...PALACE_BODY, ...ROOM_FABRIC,
  { kind: 'box', at: [...PAL(0, 0, 13.1)], size: [44.4, 0.5, 16.4], turn: 45, material: 'stone', tint: 0xe8e1d2 },
  { kind: 'cylinder', at: [-38, 13, -38], size: [13, 6, 13], material: 'brick' },
  { kind: 'cylinder', at: [-38, 18.6, -38], size: [13.8, 0.5, 13.8], material: 'stone', tint: 0xe8e1d2 },
  { kind: 'dome', at: [-38, 19, -38], size: [13.4, 7, 13.4], material: 'roof', tint: DOME },
  { kind: 'cylinder', at: [-38, 25.4, -38], size: [2.6, 2.6, 2.6], material: 'brick' },
  { kind: 'dome', at: [-38, 28, -38], size: [2.9, 1.5, 2.9], material: 'roof', tint: DOME },
  { kind: 'cone', at: [-38, 29.4, -38], size: [0.4, 2.6, 0.4], material: 'iron' },
  /* H-26: the front in its Gothic dress: pointed windows, bands of white stone, the porch on its jug pillars (petrovsky-front-1812.ts); the drum's windows
     (their number and size ours; Martens shows two storeys of arched openings) */
  ...PALACE_FRONT,
  ...Array.from({ length: 10 }, (_, i): FabricPart[] => {
    const a = (i / 10) * Math.PI * 2, turn = (a * 180) / Math.PI, spot = (side: number, out: number, y: number): [number, number, number] => [-38 + Math.sin(a) * out + Math.cos(a) * side, y, -38 + Math.cos(a) * out - Math.sin(a) * side];
    return [{ kind: 'box', at: spot(0, 6.45, 14.3), size: [1.2, 3, 0.3], turn, material: 'iron', tint: 0x39444c }, ...[-0.72, 0.72].map((d): FabricPart => ({ kind: 'box', at: spot(d, 6.5, 14.1), size: [0.24, 3.3, 0.42], turn, material: 'stone', tint: 0xe8e1d2 })),
      ...[-0.3, 0, 0.3].map((d): FabricPart => ({ kind: 'box', at: spot(d, 6.6, 14.3), size: [0.05, 3, 0.05], turn, material: 'timber', tint: 0xcfc8b8 })), ...[15.05, 15.8, 16.55].map((y): FabricPart => ({ kind: 'box', at: spot(0, 6.6, y), size: [1.2, 0.05, 0.05], turn, material: 'timber', tint: 0xcfc8b8 })),
      { kind: 'box', at: spot(0, 6.5, 14.0), size: [1.9, 0.18, 0.5], turn, material: 'stone', tint: 0xe8e1d2 }, { kind: 'cylinder', at: spot(0, 6.42, 17.1), size: [1.7, 0.5, 0.7], turn, material: 'stone', tint: 0xe8e1d2 }, { kind: 'cone', at: spot(0, 6.42, 17.6), size: [1.4, 0.75, 0.6], turn, material: 'stone', tint: 0xe8e1d2 }];
  }).flat(),
  ...[-10, 10].flatMap((u): FabricPart[] => [
    { kind: 'box', at: PAL(u, 5.6, u > 0 ? 13 : 0), size: [4.4, u > 0 ? 5 : 18, 4.4], turn: 45, material: 'brick' },
    { kind: 'cylinder', at: PAL(u, 5.6, 18), size: [3.7, 2.4, 3.7], material: 'brick' },
    /* H-26: the towers' white bands, a pointed blind window on each face to the camp */
    ...[13.35, 17.6].map((y): FabricPart => ({ kind: 'box', at: PAL(u, 5.6, y), size: [4.7, 0.3, 4.7], turn: 45, material: 'stone', tint: 0xe8e1d2 })), { kind: 'cylinder', at: PAL(u, 5.6, 20.1), size: [4.1, 0.3, 4.1], material: 'stone', tint: 0xe8e1d2 },
    { kind: 'box', at: PAL(u, 7.8, 14.3), size: [1.5, 2.2, 0.12], turn: 45, material: 'stone', tint: 0xe8e1d2 }, { kind: 'box', at: PAL(u, 7.84, 14.45), size: [0.9, 1.9, 0.12], turn: 45, material: 'iron', tint: 0x39444c }, { kind: 'cone', at: PAL(u, 7.8, 16.5), size: [1.5, 0.8, 0.2], turn: 45, material: 'stone', tint: 0xe8e1d2 },
    { kind: 'dome', at: PAL(u, 5.6, 20.4), size: [3.9, 2.6, 3.9], material: 'roof', tint: DOME },
    { kind: 'cone', at: PAL(u, 5.6, 22.9), size: [0.5, 2.2, 0.5], material: 'iron' },
  ]),
  ...[-22, 22].flatMap((u): FabricPart[] => [
    { kind: 'cylinder', at: PAL(u, 0, 0), size: [7, 16.4, 7], material: 'brick' },
    { kind: 'cylinder', at: PAL(u, 0, 16.2), size: [8, 1.1, 8], material: 'brick' },
    ...[0.75, 6.02, 6.62, 12.7, 15.9].map((y): FabricPart => ({ kind: 'cylinder', at: PAL(u, 0, y), size: [7.36, 0.2, 7.36], material: 'stone', tint: 0xe8e1d2 })),
    ...Array.from({ length: 12 }, (_, i): FabricPart => {
      const a = (i / 12) * Math.PI * 2, [x, , z] = PAL(u, 0, 0);
      return { kind: 'box', at: [x + Math.sin(a) * 3.65, 17.3, z + Math.cos(a) * 3.65], size: [1.05, 1.3, 0.6], turn: (a * 180) / Math.PI, material: 'brick' };
    }),
  ]),
  ...[-7, 7].flatMap((u): FabricPart[] => [
    { kind: 'box', at: PAL(u, 36, 0), size: [1.5, 8.5, 1.5], turn: 45, material: 'brick' },
    { kind: 'box', at: PAL(u, 36, 8.5), size: [1.9, 0.4, 1.9], turn: 45, material: 'stone', tint: 0xe8e1d2 },
    { kind: 'cone', at: PAL(u, 36, 8.9), size: [1.3, 2.6, 1.3], material: 'brick' },
  ]),
  /* the field table */
  { kind: 'box', at: [TABLE.x, TABLE.h - 0.04, TABLE.z], size: [1.1, 0.04, 0.75], turn: 40, material: 'timber' },
  ...([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sz]): FabricPart => {
    const c = Math.cos(40 * D2R), s = Math.sin(40 * D2R), lx = sx * 0.5, lz = sz * 0.33;
    return { kind: 'box', at: [TABLE.x + lx * c + lz * s, 0, TABLE.z - lx * s + lz * c], size: [0.04, TABLE.h - 0.04, 0.04], material: 'timber' };
  }),
  /* H-26: a sheet of tent canvas on poles over the table, so that the map does not lie in the rain (ours) */
  ...awning,
  ...pavilion,
];

const FIGURE = 'Фигура эпохи, не портрет: лицо своё, ни с кого не списано. ';
const KNOWN = 'Лицо, рост и приметы — по портрету эпохи (см. «Облик +»). ';
const REFUGEE = FIGURE + 'Одежда горожанина — по типу эпохи, наше допущение. ';
const WOMAN = FIGURE + 'Платок и длинное платье — общий тип одежды простой женщины, наше допущение: покрой и цвета 1812 года по источнику не сверены. ';
const GUARD = FIGURE + 'Пеший гренадер Старой гвардии — по записи Музея армии и статье Ж.-Ф. Брюна. Караул у дворца — наше допущение. ';
/* B-41: what each grenadier of the guard is doing (ours) — not one caption for all eight */
/* B-41: the refugees at the cart and the grenadiers at their fire, each at his own work (Labaume pp. 214, 223; who does what is ours) */
const REFUGEE_WHO = ['Погорелец в оглоблях тянет телегу: лошадей у них отняли солдаты.', 'Второй погорелец налегает на оглоблю плечом.', 'Погорелец сзади толкает телегу.'];
const MESS_WHO = ['Гренадер ест с фарфоровой тарелки, принесённой из города.', 'Гренадер стоит у костра с серебряным кубком.', 'Гренадер сидит у огня, разложив добычу на барабане.'];
const GUARD_WHO = ['Гренадер у дворца смотрит на зарево над Москвой.', 'Гренадер в карауле у ворот: сюда из горящего Кремля перешёл император.', 'Гренадер провожает взглядом погорельцев на Петербургской дороге.', 'Гренадер кивает соседу на город в дыму.', 'Гренадер стоит неподвижно, ружьё у ноги: гвардия стережёт ставку.', 'Гренадер устало опирается на ружьё после бессонной ночи.', 'Гренадер оглядывается на дворец: его башни видны над деревьями.', 'Гренадер в конце строя ждёт смены караула.'];
const GUARD_AT = () => [at('musee-grenadier', 'текст о манекене', 'S'), at('brun-garde', 'разделы о медвежьей шапке и униформе', 'S')];
const STAFF = FIGURE + 'Мундир генерала — по мундиру дивизионного генерала 1800 года из Музея армии; кто стоял с Наполеоном в то утро, источники не перечисляют. ';

export const petrovsky1812: RoomScene = {
  schemaVersion: '2.31',
  id: 'petrovsky-1812',
  place: 'Москва',
  title: 'Петровский дворец: Москва в огне',
  year: 1812,
  date: '1812-09-17',
  hour: 8,
  lat: PALACE[0],
  lng: PALACE[1],
  north: 0,
  calendar: 'julian',
  dateLine: '5 (17) сентября 1812 года, утро',
  person: { name: 'Наполеон I', life: 'император французов' },
  lede: once('5 (17) сентября 1812 года, утро. Накануне Наполеон бежал из горящего Кремля в Петровский дворец. Теперь он смотрит на Москву: город весь в огне.',
    'Ф.-П. де Сегюр, т. II, с. 53—55; путь из Кремля — Михайловский-Данилевский, ч. 2, с. 343—344.',
    at('segur-1826', 't. II, p. 53–55'), at('md-1840', 'ч. 2, с. 343–344')),
  spaces: [
    { id: 'court', name: 'Перед Петровским дворцом', kind: 'yard', bounds: [-37, 48, -37, 50], ceiling: 14,
      /* H-26: one may walk up to the palace; the garden beyond its wing is a place of its own */
      blocks: [...FRONT_BLOCKS, [-12.5, 48, -37, -24], ...[-7, 7].map((u): [number, number, number, number] => { const [x, , z] = PAL(u, 36, 0); return [x - 1, x + 1, z - 1, z + 1]; }), [TABLE.x - 0.7, TABLE.x + 0.7, TABLE.z - 0.7, TABLE.z + 0.7], [FURS.x - 0.45, FURS.x + 0.45, FURS.z - 0.45, FURS.z + 0.45],
        [LOOT.x - 0.7, LOOT.x + 0.7, LOOT.z - 0.7, LOOT.z + 0.7], [LOOT_2.x - 0.5, LOOT_2.x + 0.5, LOOT_2.z - 0.5, LOOT_2.z + 0.5]],
      eye: [-7.5, 1.7, -5.2], aim: [40, 3, 38], fov: 52, doors: [{ to: 'garden', at: [6, -23.4], label: 'В английский сад, к беседке штаба' }, { to: 'gostinaya', at: PORCH, label: 'Во дворец, в комнату Наполеона' }] },
    /* H-26: the blue drawing room on the first floor over the ground, where he slept */
    GOST,
    /* B-54: the English garden by the north-east wing (its plan: ours) */
    { id: 'garden', name: 'Английский сад у дворца', kind: 'yard', bounds: [-12, 27, -58, -22], ceiling: 14,
      blocks: [
        [PAV_TABLE.x - 0.55, PAV_TABLE.x + 0.55, PAV_TABLE.z - 0.38, PAV_TABLE.z + 0.38],
        [PAV_BED.x - 0.45, PAV_BED.x + 0.45, PAV_BED.z - 1.0, PAV_BED.z + 1.0],
        [GROTTO.x - 3.7, GROTTO.x + 3.7, GROTTO.z - 2.8, GROTTO.z + 2.0],
        ...[-31, -37, -43, -49].map((z): [number, number, number, number] => [15.5, 24.5, z - 0.4, z + 0.4]),
        [-8.4, -7.6, -56, -28],
      ],
      eye: [6.5, 1.7, -25.2], aim: [8, 1.8, -42], fov: 56,
      doors: [{ to: 'court', at: [6, -22.6], label: 'Ко двору дворца' }] },
  ],
  fabric: {
    parts: fabric,
    features: [
      { kind: 'skyline', id: 'moscow-fire-1812', proxy: 720, visibility: 9000, items: MOSCOW },
      /* B-54: the clipped hornbeam («charmilles») of the garden: a long hedge on its west side, short ones between the horses */
      { kind: 'hedge', id: 'charmille-west', path: [[-8, 0, -28], [-8, 0, -56]], height: 1.6, width: 0.8 },
      ...[-31, -37, -43, -49].map((z) => ({ kind: 'hedge' as const, id: `charmille-${-z}`, path: [[16, 0, z], [24, 0, z]] as [number, number, number][], height: 1.4, width: 0.7 })),
    ],
    measure: yes('«Вот, окружён своей дубравой, / Петровский замок» — так Пушкин видит дворец, где Наполеон пережидал пожар.',
      at('pushkin-onegin-1874', 'гл. VII, строфа XXXVII, с. 197')),
    reconstructed: [
      ROOM_NOTE,
      'Фасад: красный кирпич, белый камень, стрельчатые окна и пузатые столбы крыльца — общий рисунок дворца М. Ф. Казакова, каким он дошёл до нас после восстановления; число окон, размеры и узор поясов — наши.',
      'Силуэт дворца — по акварели Х. фон Мартенса (7 октября 1812 года): купол с фонарём, две башни с главами, зубчатые круглые башни по краям, столбы ворот. Размеры, кирпичный цвет стен и белые карнизы — наши: на миниатюре цвета стен не различить, зелёные главы — по ней.',
      'Где стоял Наполеон, когда смотрел на город, не записано: Сегюр говорит лишь, что он «обратил первые взгляды на Москву». Стол, караул и место — наши.',
      'Москва поставлена по пеленгу и расстоянию от дворца: Кремль — в 6,7 км (137°); точка дворца — справочная, до километра.',
      'Какие кварталы горели утром 17 сентября, по часам не установлено: очаги огня — тип, а не карта пожара. Кремль стоит: его сберёг батальон гвардии (Сегюр, с. 58).',
      'Ветер с севера — по Лабому (с. 210: в ночь на 17-е пламя «тянулось с севера на юг», перевод редакции) и Сегюру (т. II, с. 46—47: в ночь на 16-е «северный ветер» гнал огонь на Кремль и трижды поворачивал к западу). Что он держался и утром 17-го, — наше допущение. Дым клонится на юг: от дворца, если смотреть на Кремль, вправо и прочь.',
      'Дубрава вокруг дворца — по Пушкину; её деревья, их число и места наши.',
      'Петербургская дорога идёт мимо дворца к Москве (Сегюр, т. II, с. 53; Лабом, с. 190); её ход в сцене — наш.',
      'Лагерь — по Лабому (с. 190, 221—223): биваки в поле, лошади под деревьями, повозки. Число костров, лошадей и их места — наши.',
      'Английский сад у северо-восточного крыла — наш: что штабы стояли в английских садах при дворцах, жили в гротах и китайских беседках, а лошадей привязывали под липами и акациями между стрижеными изгородями, пишет Лабом (с. 222); план сада, беседка, грот, изгороди и клумбы — наши.',
      'Поля, перелески и холмы за дубравой и лагерем — наши: плана местности 1812 года у сцены нет; они нигде не заслоняют того, что показано по источникам.',
    ],
  },
  items: [
    ...ROOM_ITEMS,
    {
      id: 'spyglass', name: 'Подзорная труба', shape: 'pokl-spyglass', space: 'court', at: [TABLE.x - 0.2, TABLE.h + 0.004, TABLE.z + 0.1], turn: 130,
      lenses: ['history', 'science'], feel: 'metal',
      caption: once('Утром 17 сентября «вся эта столица показалась ему огромным огненным смерчем, который крутился до самого неба».',
        'Ф.-П. де Сегюр, т. II, с. 55, перевод редакции.', at('segur-1826', 't. II, p. 55')),
      detail: ours('В трубу виден Кремль в 6,7 км: он стоит, его сберёг батальон гвардии. Вокруг горят кварталы.',
        'Кремль уцелел — Сегюр, т. II, с. 58; пеленг и расстояние — наш расчёт; какие кварталы горели, не установлено.',
        at('segur-1826', 't. II, p. 58')),
      action: { verb: 'Посмотреть в трубу', done: 'Москва горит', states: 2 },
      sight: { at: [K[0], 60, K[1]], fov: 6, label: 'Кремль · 6,7 км · пеленг 137°', from: [2.6, 1.8] },
    },
    {
      id: 'plan', name: 'План Москвы', shape: 'pokl-plan', space: 'court', at: [TABLE.x + 0.15, TABLE.h + 0.004, TABLE.z - 0.1], turn: 40,
      lenses: ['history', 'science'], feel: 'paper',
      caption: once('Из Кремля пробивались через огонь: Арбатская часть, Дорогомиловская ямская слобода, плавучий мост у Хорошева, поле мимо Ваганькова.',
        'Михайловский-Данилевский, ч. 2, с. 343—344: Тверская горела, ближней дорогой ехать было нельзя.', at('md-1840', 'ч. 2, с. 343–344')),
      detail: once('Сегюр: «Мы шли по огненной земле, под огненным небом, между двумя стенами огня».',
        'Ф.-П. де Сегюр, т. II, с. 54, перевод редакции; у Михайловского-Данилевского те же слова (с. 343). Схема на плане — наша.',
        at('segur-1826', 't. II, p. 54'), at('md-1840', 'ч. 2, с. 343')),
      action: { verb: 'Провести путь из Кремля', done: 'Путь через Хорошево', states: 2 },
    },
    {
      id: 'letter', name: 'Письмо к Александру I', shape: 'petr-letter', space: 'court', at: [TABLE.x - 0.05, TABLE.h + 0.004, TABLE.z - 0.32], turn: 52,
      lenses: ['history', 'society'], feel: 'paper',
      caption: once('Наполеон ждёт мира. По Сегюру, его письмо к Александру уже прошло аванпосты; по Михайловскому-Данилевскому, его пошлют позже, из Кремля.',
        'Ф.-П. де Сегюр, т. II, с. 58, перевод редакции: письмо «только что прошло» русские аванпосты, ответа ждут через восемь дней. Михайловский-Данилевский, ч. 3, с. 51—58: письмо повезёт из Кремля И. А. Яковлев 9 (21) сентября. Источники расходятся; текст письма в сцене не приводится, лист на столе — наш.', at('segur-1826', 't. II, p. 58')),
      detail: once('Он объявляет поход на Петербург, но Бертье и Бессьер убеждают его: для такого похода нет ни времени, ни припасов, ни дорог.',
        'Ф.-П. де Сегюр, т. II, с. 56, перевод редакции.', at('segur-1826', 't. II, p. 56')),
      action: { verb: 'Сложить письмо', done: 'Письмо сложено', states: 2 },
    },
    {
      id: 'watch', name: 'Карманные часы', shape: 'pokl-watch', space: 'court', at: [TABLE.x + 0.36, TABLE.h + 0.004, TABLE.z + 0.18], turn: -10,
      lenses: ['society', 'history'], feel: 'metal',
      caption: once('В Петровском дворце Наполеон прожил три-четыре дня. Пожары свирепствовали до 7 (19) сентября и начали утихать 8 (20)-го.',
        'Михайловский-Данилевский, ч. 2, с. 344 (числа по старому стилю), — «четыре дня»; сроки возвращения в Кремль источники дают по-разному: у него же в ч. 3, с. 51, — через три дня, 7 (19) сентября; у Бургоня, с. 27, — «le 18 au matin»; у Лабома, с. 223, — 20—21-го.', at('md-1840', 'ч. 2, с. 344'), at('bourgogne-1910', 'p. 27'), at('labaume-1814', 'p. 223')),
      detail: once('Приехали к ночи 16 сентября; на следующее утро Наполеон первым делом посмотрел на Москву.',
        'Ф.-П. де Сегюр, т. II, с. 55. Часы на столе — наши.', at('segur-1826', 't. II, p. 55')),
      action: { verb: 'Открыть крышку', done: 'Утро 17 сентября', states: 2 },
    },
    {
      id: 'musket', name: 'Ружьё образца 1777 года', shape: 'pokl-musket-stand', space: 'court', at: [LEANT[0], 0, LEANT[1]], turn: LOOT.turn - 90,
      lenses: ['history', 'science'], feel: 'wood',
      caption: yes('Со штыком ружьё выше солдата: 1,92 м. Пехотное ружьё образца 1777 года, без штыка — 1,52 м и 4,6 кг, точно бьёт до 150 м.',
        at('musee-fusil', 'Inv. M 459')),
      detail: yes('С таким ружьём гвардия охраняла и Кремль: батальон, оставленный там, сберёг его от огня.',
        at('md-1840', 'ч. 2, с. 343'), at('segur-1826', 't. II, p. 58'), at('musee-fusil', 'Inv. M 459')),
      action: { verb: 'Примкнуть штык', done: 'Штык примкнут', states: 2 },
    },
    {
      id: 'bearskin', name: 'Медвежья шапка', shape: 'pokl-bearskin', space: 'court', at: [CAP_ON_LOOT[0], LID, CAP_ON_LOOT[1]], turn: 20,
      lenses: ['art', 'history'], feel: 'cloth',
      caption: once('В Кремле утром 16 сентября гренадеры Старой гвардии взялись за ружья; вечером из горящего Кремля уходили через потерну к Москве-реке.',
        'Ф.-П. де Сегюр, т. II, с. 49 и 53, перевод редакции.', at('segur-1826', 't. II, p. 49, 53')),
      detail: once('Медвежья шапка — «ourson»: теоретически из медвежьего меха, к концу Империи её шили и из козьего.',
        'Ж.-Ф. Брюн, статья о гвардии (Fondation Napoléon, 2025), перевод редакции.', at('brun-garde', 'раздел о медвежьей шапке', 'S')),
    },
    {
      id: 'plate', name: 'Фарфор и серебро', shape: 'petr-plate', space: 'court', at: [MESS.x, 0, MESS.z], turn: 200,
      lenses: ['society', 'history'], feel: 'clay',
      caption: once('В поле, под дождём, солдат «ел с фарфоровых тарелок, пил из серебряных сосудов»: всё это принесено из Москвы.',
        'Э. Лабом, 1814, с. 223, перевод редакции; тарелка, стакан и барабан вместо стола — наши.', at('labaume-1814', 'p. 223')),
      detail: once('Лагерь «походил уже не на армию, а на большую ярмарку»: каждый солдат, «превратившись в купца», продавал за бесценок драгоценные вещи.',
        'Э. Лабом, с. 223, перевод редакции. Ходить в город запрещали, но солдаты возвращались к Кремлю и рылись под развалинами (с. 222—223).',
        at('labaume-1814', 'p. 222–223')),
      action: { verb: 'Опрокинуть стакан', done: 'Серебро в тарелке', states: 2 },
    },
    {
      id: 'tallcap', name: 'Высокая шапка', shape: 'petr-tallcap', space: 'court', at: [LOOT_2.x, LID, LOOT_2.z], turn: 30,
      lenses: ['art', 'society'], feel: 'cloth',
      caption: once('Солдаты в лагере одеты по-татарски, по-казацки, по-китайски: кто в польской шапке, кто в высокой шапке персов, башкир или калмыков.',
        'Э. Лабом, с. 222, перевод редакции; эта шапка, её мех и сукно — наши.', at('labaume-1814', 'p. 222')),
      detail: once('Наряды взяты в Москве: от дождя солдаты надели то, что прежде продавалось на московском базаре.',
        'Э. Лабом, с. 222, пересказ.', at('labaume-1814', 'p. 222')),
      action: { verb: 'Перевернуть', done: 'Красная подкладка', states: 2 },
    },
    {
      id: 'bundle', name: 'Узел погорельца', shape: 'petr-bundle', space: 'court', at: [BUNDLE[0], 0, BUNDLE[1]], turn: 15,
      lenses: ['society', 'history'], feel: 'cloth',
      caption: once('На рассвете по дороге тянутся жители: на плохих телегах везут всё, что спасли из сгоревших домов.',
        'Э. Лабом, с. 214, перевод редакции; что лежит в узле — наше.', at('labaume-1814', 'p. 214')),
      detail: once('Лошадей у них отняли солдаты: мужчины и даже женщины сами тащат телеги, а на телегах лежат больная мать или разбитый параличом старик.',
        'Э. Лабом, с. 214, перевод редакции.', at('labaume-1814', 'p. 214')),
      action: { verb: 'Развязать узел', done: 'Всё, что спасли', states: 2 },
    },
    {
      id: 'furs', name: 'Меха из города', shape: 'petr-furs', space: 'court', at: [FURS.x, 0, FURS.z], turn: -35,
      lenses: ['society', 'history'], feel: 'cloth',
      caption: yes('Из горящей Москвы солдаты несли меха охапками: накидывали на плечи лучшие шубы без разбору, многие — женские и детские.',
        at('labaume-1814', 'p. 205'), at('bourgogne-1910', 'p. 30')),
      detail: once('Тушить было нечем: «Ростопчин велел вывезти все пожарные трубы; несколько ещё нашлось, но неисправных», — пишет сержант гвардии Бургонь.',
        'А. Бургонь, «Mémoires du sergent Bourgogne» (изд. 1910 г.), с. 30, перевод редакции: «Rostopchin avait fait emmener toutes les pompes. Il s\'en trouva encore quelques-unes, mais hors de service». Меха у костра — наша расстановка: Бургонь спал на них в городе, Лабом видел их на плечах грабителей (с. 205).',
        at('bourgogne-1910', 'p. 30')),
      action: { verb: 'Развернуть шубу', done: 'Шуба на меху', states: 2 },
    },
    /* B-54: the staff's garden */
    {
      id: 'dish', name: 'Серебряное блюдо', shape: 'petr-dish', space: 'garden', at: [PAV_TABLE.x - 0.1, PAV_TABLE.h + 0.004, PAV_TABLE.z], turn: 15,
      lenses: ['society', 'history'], feel: 'metal',
      caption: once('В серебряных блюдах у бивачных огней была лишь чёрная лепёшка, испечённая в золе, да полусырая конина.',
        'Ф.-П. де Сегюр, т. II, с. 59, перевод редакции: «des plats d\'argent dans lesquels ils n\'avaient à manger qu\'une pâte noire, cuite sous la cendre, et des chairs de cheval à demi grillées et sanglantes»; о лагерях между дворцом и городом. Блюдо и его узор — наши.',
        at('segur-1826', 't. II, p. 59')),
      detail: once('Лабом, стоявший у этого же дворца, пишет иначе: изобилие и «хороший стол» утешали армию, хотя дождь лил на спину, а ноги стояли в грязи.',
        'Э. Лабом, 1814, с. 222—223, перевод редакции («l\'abondance dont jouissait l\'armée lui faisait oublier ses fatigues… par la bonne chère»). Очевидцы расходятся: Сегюр видел голод посреди роскоши, Лабом — сытость.',
        at('labaume-1814', 'p. 222–223')),
      action: { verb: 'Разломить лепёшку', done: 'Чёрный мякиш', states: 2 },
    },
    {
      id: 'shawl', name: 'Кашемировая шаль', shape: 'petr-shawl', space: 'garden', at: [SHAWL.x, PAV.h + 0.002, SHAWL.z], turn: -10,
      lenses: ['art', 'society'], feel: 'cloth',
      caption: once('У ног солдат лежали кашемировые шали, редчайшие сибирские меха и персидская парча — на мокрой соломе, в грязи.',
        'Ф.-П. де Сегюр, т. II, с. 59, перевод редакции: «A leurs pieds étaient étendus ou amoncelés les schalls de cachemire, les plus rares fourrures de la Sibérie, des étoffes d\'or de la Perse». Цвет и узор этой шали — наши.',
        at('segur-1826', 't. II, p. 59')),
      detail: once('«Странное смешение изобилия и голода, богатства и грязи, роскоши и нищеты!» — подытожил Сегюр.',
        'Ф.-П. де Сегюр, т. II, с. 59, перевод редакции: «Singulier assemblage d\'abondance et de disette, de richesse et de saleté, de luxe et de misère!»',
        at('segur-1826', 't. II, p. 59')),
      action: { verb: 'Развернуть шаль', done: 'Кайма с «огурцами»', states: 2 },
    },
    {
      id: 'halter', name: 'Повод у липы', shape: 'petr-halter', space: 'garden', at: [HALTER.x, 0, HALTER.z], turn: 0,
      lenses: ['history', 'society'], feel: 'cloth',
      caption: once('Штабы жили в английских садах при дворцах, а лошадей привязывали под акациями и липами, отделяя их живой изгородью или клумбой.',
        'Э. Лабом, 1814, с. 222, перевод редакции: «tous les chevaux, attachés sous des acacias ou des tilleuls, étaient séparés les uns des autres par des charmilles ou des plates-bandes». Повод и кол — наши.',
        at('labaume-1814', 'p. 222')),
      detail: once('Офицеры штабов ночевали «в гротах, китайских беседках, киосках или зелёных кабинетах»: четыре дня, с 17 по 20 сентября, лил дождь, а домов у дворца было мало.',
        'Э. Лабом, с. 221—222, перевод редакции («sous des grottes, des pavillons chinois, des kiosques, ou des cabinets de verdure»).',
        at('labaume-1814', 'p. 221–222')),
      action: { verb: 'Отвязать повод', done: 'Повод в руке', states: 2 },
    },
  ],
  quest: {
    title: 'Пожар Москвы',
    steps: [
      { prompt: 'Что стало с городом за ночь? Посмотрите в подзорную трубу.', need: { item: 'spyglass', state: 1 },
        reveal: once('Город горит по-прежнему. Наполеон долго и мрачно молчит: «усилие, которое он сделал, чтобы дойти до Москвы, истощило все его средства войны».',
          'Ф.-П. де Сегюр, т. II, с. 55, перевод редакции: «L\'effort qu\'il venait de faire pour atteindre Moscou avait usé tous ses moyens de guerre». Слова Наполеона в то утро — в «Векторе».', at('segur-1826', 't. II, p. 55')) },
      { prompt: 'Как он попал сюда из Кремля? Проведите путь на плане.', need: { item: 'plan', state: 1 },
        reveal: once('Ворота Кремля перекрыл огонь. Вышли через потерну к Москве-реке и узкой горящей улицей пробились из города.',
          'Ф.-П. де Сегюр, т. II, с. 53—54; путь по городу — Михайловский-Данилевский, ч. 2, с. 343—344.',
          at('segur-1826', 't. II, p. 53–54'), at('md-1840', 'ч. 2, с. 343–344')) },
      { prompt: 'Чего он ждёт? Сложите письмо к Александру.', need: { item: 'letter', state: 1 },
        reveal: once('Он ждёт ответа на письмо и решает вернуться в Кремль: «Наполеон и Москва» вместе, думает он, всё решат.',
          'Ф.-П. де Сегюр, т. II, с. 58, пересказ.', at('segur-1826', 't. II, p. 58')) },
    ],
    finale: once('Ответа не будет. Михайловский-Данилевский пишет: Наполеон «не принял никаких мер» прекратить грабёж, и армия грабила до самого ухода.',
      'Михайловский-Данилевский: о грабеже — ч. 2, с. 365, орфография осовременена; что ответа на письмо не будет — ч. 3, с. 63 и 72.', at('md-1840', 'ч. 2, с. 365')),
  },
  eggs: [
    { id: 'pushkin', item: 'spyglass', title: '«Глядел на грозный пламень он»',
      reveal: yes('«Не праздник, не приёмный дар, / Она готовила пожар / Нетерпеливому герою. / Отселе, в думу погружён, / Глядел на грозный пламень он».',
        at('pushkin-onegin-1874', 'гл. VII, строфа XXXVII, с. 197')) },
    { id: 'scythes', item: 'letter', title: '«Это скифы!»',
      reveal: once('Накануне, в Кремле, у окна: «Какое страшное зрелище! Это они сами! Сколько дворцов! Какая необычайная решимость! Что за люди! Это скифы!»',
        'Ф.-П. де Сегюр, т. II, с. 50, перевод редакции; один рассказчик.', at('segur-1826', 't. II, p. 50')) },
    { id: 'masquerade', item: 'tallcap', title: 'Маскарад и похороны',
      reveal: once('«Наша армия походила на карнавал; потому потом и говорили, что отступление, начавшееся маскарадом, кончилось похоронами».',
        'Э. Лабом, с. 222, перевод редакции.', at('labaume-1814', 'p. 222')) },
  ],
  horizon: {
    then: once('После Бородина и совета в Филях русская армия оставила Москву. В день вступления неприятеля в Замоскворечье, в четырёх местах, показался дым, потом поднялось пламя.',
      'Совет в Филях — Безотосный; начало пожара — Михайловский-Данилевский, ч. 2, с. 337.',
      at('bezotosny', 'с. 140—144', 'S'), at('md-1840', 'ч. 2, с. 337')),
    today: {
      ...yes('Вюртембергский офицер Христиан фон Мартенс нарисовал этот дворец 7 октября 1812 года: «в котором Наполеон жил во время пожара». Акварель хранится в архиве Штутгарта.',
        at('europeana-martens', 'Hauptstaatsarchiv Stuttgart, J 56 Bü 5; надпись на листе', 'V')),
      asof: '2026-12-22',
    },
    vector: {
      forecast: once('«Ceci nous présage de grands malheurs!» — «Это предвещает нам великие бедствия!» — сказал Наполеон, глядя на пожар.',
        'Ф.-П. де Сегюр, т. II, с. 55, перевод редакции.', at('segur-1826', 't. II, p. 55')),
      outcome: yes('7 (19) октября 1812 года Наполеон во главе основных сил Великой армии оставил Москву.',
        at('panorama-maloyaroslavets', 'раздел «…Где остановилось завоевание мира…»')),
    },
  },
  sametime: [
    { id: 'camp', date: '1812-09-17', place: 'Лагерь IV корпуса у дворца',
      line: once('Вокруг дворца стали 13-я и 15-я дивизии IV корпуса — стеречь Петербургскую дорогу; зарево Москвы каждую ночь освещает их лагерь.',
        'Э. Лабом, с. 190 и 217, перевод редакции.', at('labaume-1814', 'p. 190, 217')) },
    { id: 'kremlin', date: '1812-09-16', place: 'Кремль',
      line: once('Накануне в Кремле: «Огонь в Кремле!» — горит Арсенальная башня, метельщики на железных крышах сметают хлопья огня.',
        'Ф.-П. де Сегюр, т. II, с. 50—52, перевод редакции.', at('segur-1826', 't. II, p. 50–52')) },
    { id: 'battalion', date: '1812-09-16', place: 'Кремль',
      line: once('В Кремле остался один батальон 2-го егерского полка гвардии: он уберёг дворец от огня, и 18-го утром Наполеон вернулся туда.',
        'А. Бургонь, с. 27, перевод редакции; гвардейские полки в это время встают у Петровского дворца (он же, с. 27).', at('bourgogne-1910', 'p. 27')) },
    { id: 'kutuzov', date: '1812-09-17', place: 'Между Москвой и Калугой',
      line: once('Кутузов, отступивший на восток, поворачивает к югу и встаёт между Москвой и Калугой.',
        'Ф.-П. де Сегюр, т. II, с. 56—57 — как об этом узнал Наполеон.', at('segur-1826', 't. II, p. 56–57')) },
  ],
  sound: [
    { id: 'wind', space: '*', gain: 0.55, note: ours('Сильный ветер.', '«Vent d\'équinoxe… redoublait de violence» — Сегюр, т. II, с. 51 (о вечере 16-го); утро 17-го — наше допущение; звук синтезирован.',
      at('segur-1826', 't. II, p. 51')) },
    { id: 'rain', space: '*', gain: 0.3, note: once('Дождь.', 'Э. Лабом, с. 221: «la pluie tombait par torrent», 17—20 сентября, без часа; звук синтезирован.', at('labaume-1814', 'p. 221')) },
    { id: 'fire', space: 'court', gain: 0.18, note: ours('Далёкий гул пожара.', 'На таком расстоянии слышен ли пожар, источники не говорят; звук синтезирован.') },
    { id: 'crowd', space: 'court', gain: 0.22, note: ours('Голоса лагеря вокруг дворца.', 'Лагерь IV корпуса у дворца — Лабом, с. 190; звук синтезирован.', at('labaume-1814', 'p. 190')) },
  ],
  sources: [
    { id: 'segur-1826', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Philippe-Paul de Ségur', year: 1826,
      title: 'Histoire de Napoléon et de la grande-armée pendant l\'année 1812. T. II. Paris: Baudouin frères, 1826 (кн. VIII, гл. VI—VII)',
      url: 'https://archive.org/details/histoiredenapo02sg', note: 'Сегюр — адъютант Наполеона в походе. Цитаты — в переводе редакции.' },
    { id: 'constant-1830', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Louis Constant Wairy', year: 1830,
      title: 'Mémoires de Constant, premier valet de chambre de l\'empereur, sur la vie privée de Napoléon. T. V. Paris: Ladvocat, 1830',
      url: 'https://archive.org/details/mmoiresdeconst05wairuoft', note: 'Констан Вери — первый камердинер Наполеона. Записки обработаны издателем: историки берут их с осторожностью. Цитаты — в переводе редакции.' },
    { id: 'caulaincourt-1935', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Armand de Caulaincourt', year: 1935,
      title: 'With Napoleon in Russia: The Memoirs of General de Caulaincourt, Duke of Vicenza. New York: William Morrow, 1935',
      url: 'https://archive.org/details/in.ernet.dli.2015.58850', note: 'Коленкур — обер-шталмейстер Наполеона, до 1811 года посол в Петербурге. Пересказ редакции по английскому изданию.' },
    { id: 'mos-petrovsky', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Официальный сайт мэра Москвы', year: 2025,
      title: 'Рассказ об экскурсии по Петровскому путевому дворцу (mos.ru)', note: 'Прочитано 24 декабря 2026 года на mos.ru. О голубой гостиной и походной кровати рассказывает экскурсовод; документа он не называет.' },
    { id: 'md-1840', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. И. Михайловский-Данилевский', year: 1840,
      title: 'Описание Отечественной войны 1812 года, по высочайшему повелению сочиненное. Ч. 2. СПб., 1840 (гл. XVII)',
      url: 'https://archive.org/details/opisanieotechestvennojvojny1812godapovy10',
      note: 'Страницы сверены по индексу листов скана. Цитаты — в современной орфографии.' },
    { id: 'pushkin-onegin-1874', sourceType: 'literary_work', host: 'facsimile', authorOrInstitution: 'А. С. Пушкин', year: 1874,
      title: 'Евгений Онегин. Роман в стихах. 3-е изд. Берлин: B. Behr\'s Buchhandlung, 1874',
      url: 'https://archive.org/details/pushkin-evgeny-onegin-.-1874-bmk-brz', note: 'Строфа дана в современной орфографии.' },
    { id: 'labaume-1814', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Eugène Labaume', year: 1814,
      title: 'Relation circonstanciée de la campagne de Russie. Paris: C. L. F. Panckoucke, 1814 (кн. V—VI)',
      url: 'https://archive.org/details/relationcircons00laba',
      note: 'Лабом — капитан-географ штаба IV корпуса. Страницы 190, 205, 214, 217, 221—223 сверены по скану. Цитаты — в переводе редакции.' },
    { id: 'bourgogne-1910', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Adrien Bourgogne', year: 1910,
      title: 'Mémoires du sergent Bourgogne (1812—1813), publiés d\'après le manuscrit original par Paul Cottin et Maurice Hénault. 6e éd. Paris: Hachette, 1910 (гл. II)',
      url: 'https://archive.org/details/bub_gal_ark_12148_bpt6k292243',
      note: 'А. Бургонь (1785—1867) — сержант императорской гвардии в походе 1812 года; воспоминания написаны после войны и изданы по рукописи. Скан экземпляра Национальной библиотеки Франции (Gallica, ark:/12148/bpt6k292243). Страницы 27 и 30 сверены по скану. Цитаты — в переводе редакции.' },
    { id: 'europeana-martens', sourceType: 'archival_doc', host: 'library', authorOrInstitution: 'Landesarchiv Baden-Württemberg, Hauptstaatsarchiv Stuttgart; Europeana',
      title: 'Christian von Martens. «Petrowskoi Palast bei Moskau, in welchem Napoleon während des Brandes wohnte», Vorderansicht; Aquarell, 7.10.1812. J 56 Bü 5 (CC BY 3.0)',
      url: 'https://www.europeana.eu/item/542/item_COSZ3N5QPGFHLI5N3RXLCS6F52Z5TMWE', note: 'Прочитана запись Europeana; изображение просмотрено в миниатюре Europeana (400 × 250 пикселей) 22 декабря 2026 года: надпись «Petrowskoi Palast bei Moskau in welchem Napoleon während des Brandes wohnte», «1812», «7 Octbr» читается на листе.' },
    { id: 'musee-fusil', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Musée de l\'Armée (Paris)', year: 1777,
      title: 'Fiche objet «Le fusil d\'infanterie modèle 1777», Inv. M 459',
      url: 'https://www.musee-armee.fr/fileadmin/user_upload/Documents/Support-Visite-Fiches-Objets/Fiches-Louis-XIV-Napo-Bonaparte/MA_fusil-1777.pdf' },
    { id: 'musee-grenadier', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Musée de l\'Armée (Paris)',
      title: 'Livret-jeux «Grenadier» (текст о манекене гренадера гвардии)',
      url: 'https://www.musee-armee.fr/fileadmin/user_upload/Livrets_Jeux/activite-jeux-Grenadier.pdf' },
    { id: 'musee-napoleon', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Musée de l\'Armée (Paris)',
      title: 'Fiche objet «Chapeau, habit, veste» de Napoléon Ier: Inv. 2809 PO, Inv. 4893 DEP',
      url: 'https://www.musee-armee.fr/fileadmin/user_upload/Ressources_pedagogiques/2026/FicheObjet_Chapeau_Habit_veste.pdf' },
    { id: 'musee-general', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Musée de l\'Armée (Paris)',
      title: 'Fiche objet «Habit de général de division porté par Bonaparte à la bataille de Marengo, 14 juin 1800», Inv. Ca 14; P 601.1',
      url: 'https://www.musee-armee.fr/fileadmin/user_upload/Ressources_pedagogiques/2026/FicheObjet_Habit_General_DivisionVF26.pdf' },
    { id: 'brun-garde', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Jean-François Brun (Université de Saint-Étienne), Fondation Napoléon', year: 2025,
      title: '«La Garde impériale : la gloire jusqu\'au tombeau (4/4)», napoleon.org',
      url: 'https://www.napoleon.org/histoire-des-2-empires/articles/la-garde-imperiale-lorgueil-du-bonnet-a-poil-4-5/' },
    { id: 'bezotosny', sourceType: 'academic_monograph', host: 'museum', authorOrInstitution: 'В. М. Безотосный; Государственный Бородинский военно-исторический музей-заповедник',
      title: 'Совет в Филях (статья; выходные данные сборника в файле не напечатаны)', url: 'https://www.borodino.ru/wp-content/uploads/2021/12/13-Bezotosnyj.pdf' },
    { id: 'panorama-maloyaroslavets', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Музей-панорама «Бородинская битва»',
      title: '1812 год на карте Российской Империи: виртуальная выставка (© 2011). Раздел «…Где остановилось завоевание мира…» (Малоярославец)',
      url: 'https://www.1812panorama.ru/virtual/maloiarosl.html' },
  ],
  view: 'garden',
  roads: [
    { line: [onRoad(-160), onRoad(0), onRoad(60), onRoad(140), onRoad(320)], width: 10, surface: 'dirt', ruts: true,
      note: yes('Петербургская дорога: дворец стоит на ней в одном лье от Москвы; IV корпус поставлен здесь «стеречь большую Петербургскую дорогу».',
        at('segur-1826', 't. II, p. 53'), at('labaume-1814', 'p. 190')) },
  ],
  groves: [
    { tree: 'oak', area: { bounds: [-120, -40, -160, 40], count: 60, seed: 31 }, height: 20,
      note: once('Дубрава вокруг дворца.', 'Пушкин, «Евгений Онегин», гл. VII, XXXVII: «окружён своей дубравой»; деревья, их число и места наши.',
        at('pushkin-onegin-1874', 'гл. VII, строфа XXXVII, с. 197')) },
    { tree: 'oak', area: { bounds: [-40, 120, -160, -60], count: 50, seed: 33 }, height: 19,
      note: ours('Дубы к северу и востоку от дворца.', 'По Пушкину — «дубрава»; места наши.') },
    { tree: 'birch', at: [[16, -18], [-18, 14], [21, -12]], height: 15, note: ours('Берёзы у двора.', 'Наше допущение.') },
    { tree: 'lime', at: GARDEN_LIMES, height: 14,
      note: once('Липы сада, под которыми стоят лошади штаба.', 'Лошадей у штабов привязывали «под акациями или липами» — Э. Лабом, с. 222, перевод редакции; эти липы и их места наши.',
        at('labaume-1814', 'p. 222')) },
    { tree: 'lime', at: LIMES, height: 15,
      note: once('Липы, под которыми привязаны лошади.', 'У штабов вокруг загородных дворцов «все лошади были привязаны под акациями или липами» — Э. Лабом, с. 222, перевод редакции; эти липы и их места наши.',
        at('labaume-1814', 'p. 222')) },
  ],
  clutter: [
    ...ROOM_CLUTTER,
    { kind: 'tent', at: [[34, -30, 0], [44, -22, 15]], tent: 'army',
      note: ours('Палатки штаба.', 'Лабом пишет, что войска стояли биваком в поле (с. 221—222), а штабы — в садах при дворцах (с. 222); эти две палатки — наше допущение.',
        at('labaume-1814', 'p. 221–222')) },
    { kind: 'campfire', at: FIRES.map(([x, z], i): [number, number, number] => [x, z, i * 47]), scale: 1.1,
      note: once('Бивачные огни IV корпуса в поле.', 'Дождь «лил потоками», домов у дворца мало: «люди, лошади и повозки стояли биваком посреди полей» — Э. Лабом, с. 221—222, перевод редакции. Костры и их места — наши.',
        at('labaume-1814', 'p. 221–222')) },
    { kind: 'horse', at: HORSES,
      note: once('Лошади под липами.', '«Все лошади были привязаны под акациями или липами» — Э. Лабом, с. 222, перевод редакции; их масть, число и места — наши.',
        at('labaume-1814', 'p. 222')) },
    { kind: 'horse', at: [[-24, 30, 130], [52, 46, 40], [40, 58, 250], [68, 38, 300], [20, 46, 200]],
      note: ours('Лошади у биваков.', 'Люди, лошади и повозки стояли биваком в поле — Э. Лабом, с. 221—222; эти лошади наши.', at('labaume-1814', 'p. 221–222')) },
    { kind: 'cart', at: [[CART[0], CART[1], CART_TURN]],
      note: once('Телега погорельцев на дороге.', '«Мужчины и даже женщины сами тащили телеги»: лошадей у них отняли солдаты — Э. Лабом, с. 214, перевод редакции; телега наша.',
        at('labaume-1814', 'p. 214')) },
    { kind: 'crate', at: [[LOOT_2.x, LOOT_2.z, LOOT_2.turn], [LOOT.x, LOOT.z, LOOT.turn]],
      note: once('Ящики с московской добычей у костра.', 'Солдаты возвращались из города «нагруженные съестным и товарами» — Э. Лабом, с. 223, перевод редакции; ящики наши.',
        at('labaume-1814', 'p. 223')) },
    { kind: 'campfire', at: [[MESS.x + 0.4, MESS.z + 2.4, 0]],
      note: ours('Костёр у столика из барабана.', 'Наше допущение по описанию лагеря у Лабома (с. 221—223).', at('labaume-1814', 'p. 221–223')) },
    /* H-26: the fire is fed with the furniture of Moscow */
    { kind: 'armchair-empire', at: [[7.2, 11.9, 144]],
      note: once('Кресло красного дерева у солдатского костра.', '«…assis dans des fauteuils» («сидели в креслах») — Сегюр, т. II, с. 59, перевод редакции, о лагерях у города; вид кресла — по общему типу 1800-х годов, место наше.', at('segur-1826', 't. II, p. 59')) },
    { kind: 'sofa-empire', at: [[9.74, 11.78, 62]],
      note: once('Шёлковый диван посреди поля.', '«…couchés sur des canapés de soie» («лежали на шёлковых диванах») — Сегюр, т. II, с. 59, перевод редакции; вид дивана — по общему типу 1800-х годов, место наше.', at('segur-1826', 't. II, p. 59')) },
    { kind: 'door-gilt', at: [[8.15, 12.05, 4]],
      note: once('Золочёная дверь в огне.', 'Костры «поддерживали мебелью красного дерева, оконными рамами и золочёными дверями» — Сегюр, т. II, с. 59, перевод редакции; эта дверь наша.', at('segur-1826', 't. II, p. 59')) },
    { kind: 'shawl-heap', at: [[10.55, 10.75, 30]],
      note: once('Шали и меха в грязи.', 'У ног солдат «были расстелены или свалены в кучу кашемировые шали, редчайшие сибирские меха, золотые ткани Персии» — Сегюр, т. II, с. 59, перевод редакции; эта куча наша.', at('segur-1826', 't. II, p. 59')) },
    { kind: 'cart', at: [[-22, 6, 60], [28, -26, 120], [56, 35, 10], [27, 57, 300], [80, 48, 200]],
      note: once('Повозки лагеря.', '«Люди, лошади и повозки стояли биваком посреди полей» — Э. Лабом, с. 221—222, перевод редакции; повозки и их места наши.',
        at('labaume-1814', 'p. 221–222')) },
    { kind: 'barrel', at: [[-8.5, 9.2, 0], [-7.9, 9.8, 0]], note: ours('Бочонки у караула.', 'Наше допущение.') },
    { kind: 'horse', at: [[19.2, -34, -95], [19.4, -40, -82], [19.1, -46, -100]],
      note: once('Лошади штаба под липами сада, разделённые изгородями.', '«Все лошади, привязанные под акациями или липами, были отделены друг от друга живыми изгородями или клумбами» — Э. Лабом, с. 222, перевод редакции; их масть, число и места наши.',
        at('labaume-1814', 'p. 222')) },
  ],
  smoke: [[-28, 0.2, 30], [40, 0.2, -24]],
  people: [
    { id: 'napoleon', space: 'court', dress: 'fr-guard-chasseur', pose: 'stand', at: [2.3, 1.4], turn: facing([2.3, 1.4], TOWN), height: 1.69,
      note: ours('Наполеон смотрит на горящую Москву.', KNOWN + 'Мундир полковника конных егерей гвардии и шляпа — по записи Музея армии (Inv. 4893 DEP, 2809 PO). Что утром 17-го он смотрел на город, — Сегюр, с. 55; откуда именно — не записано.',
        at('musee-napoleon', 'Inv. 2809 PO, 4893 DEP'), at('segur-1826', 't. II, p. 55')) },
    { id: 'berthier', space: 'court', dress: 'fr-general', pose: 'talk', at: [1.0, 2.9], turn: facing([1.0, 2.9], [2.3, 1.4]), height: 1.7,
      note: ours('Генерал штаба обращается к императору.', STAFF + 'Сегюр называет в эти дни Бертье и Бессьера (с. 56); облик у фигуры — Бертье, по его портрету (см. «Облик +»), а что в то утро у императора стоял именно он, — наше допущение.', at('musee-general', 'Inv. Ca 14; P 601.1'), at('segur-1826', 't. II, p. 56')) },
    { id: 'general-2', space: 'court', dress: 'fr-general', pose: 'stand', at: [4.6, 0.6], turn: facing([4.6, 0.6], TOWN), height: 1.76,
      note: ours('Генерал смотрит на горящую Москву.', STAFF, at('musee-general', 'Inv. Ca 14; P 601.1')) },
    ...Array.from({ length: 8 }, (_, i) => ({
      id: `guard-${i + 1}`, space: 'court', dress: 'fr-guard-grenadier' as const, pose: 'stand' as const,
      at: [-1.8 + i * 1.15, -6.6 - i * 1.0] as [number, number], turn: facing([-1.8 + i * 1.15, -6.6 - i * 1.0], TOWN) + ((i * 37) % 7) - 3,
      height: 1.74 + ((i * 13) % 5) * 0.02, note: ours(GUARD_WHO[i]!, GUARD + 'Чем занят каждый — наше допущение.', ...GUARD_AT()),
    })),
    { id: 'sentry', space: 'court', dress: 'fr-guard-grenadier', pose: 'walk', at: [-12, 9], path: [[-12, 9], [2.6, 11.4]], height: 1.76,
      note: ours('Часовой обходит двор дворца, где ночует император.', GUARD, ...GUARD_AT()) },
    /* the refugees on the road at daybreak: two men in the shafts, one pushing behind, one resting with his bundle (Labaume, p. 214) */
    ...([[2.7, -0.42], [2.7, 0.42], [-1.9, 0]] as [number, number][]).map(([d, side], i) => {
      const [x, z] = ahead(d, side);
      return { id: `refugee-${i + 1}`, space: 'court', dress: 'peasant-18c' as const, pose: 'work' as const, at: [x, z] as [number, number], turn: CART_TURN,
        height: 1.66 + i * 0.04,
        note: once(REFUGEE_WHO[i]!, REFUGEE + '«Солдаты отняли у них лошадей»: люди сами впрягаются в телеги — Э. Лабом, с. 214, перевод редакции.', at('labaume-1814', 'p. 214')) };
    }),
    /* «мужчины и даже женщины сами тащили телеги» (Labaume, p. 214): a woman pushing beside the man behind the cart, and one walking
       beside it with her baby */
    { id: 'refugee-5', space: 'court', dress: 'rus-woman', pose: 'work', at: ahead(-1.9, 0.62), turn: CART_TURN, height: 1.6, palette: [0x7a6a58, 0x5a3a30, 0xcfc4ae],
      note: once('Погорелица толкает телегу вместе с мужчиной.', WOMAN + '«Мужчины и даже женщины сами тащили телеги» — Э. Лабом, с. 214, перевод редакции.', at('labaume-1814', 'p. 214')) },
    { id: 'refugee-6', space: 'court', dress: 'rus-woman', pose: 'carry', holds: 'infant', at: ahead(0.6, 1.7), turn: CART_TURN + 6, height: 1.58, palette: [0x8a7a62, 0x6a3a2e, 0xd6ccb6],
      note: ours('Погорелица с младенцем идёт за телегой.', WOMAN + 'Женщины среди погорельцев на дороге — у Лабома: «мужчины и даже женщины сами тащили телеги» (с. 214, перевод редакции); младенец на руках — наше допущение.', at('labaume-1814', 'p. 214')) },
    { id: 'refugee-4', space: 'court', dress: 'peasant-18c', pose: 'carry', holds: 'bundle', at: ahead(-3.1, 2.7), turn: CART_TURN - 140, height: 1.7,
      note: once('Погорелец с узлом: всё, что осталось от дома.', REFUGEE + '«Без крова, без помощи эти несчастные бродили по полям, укрывались в лесах» — Э. Лабом, с. 214, перевод редакции.', at('labaume-1814', 'p. 214')) },
    { id: 'seller', space: 'court', dress: 'fr-guard-grenadier', pose: 'talk', at: ahead(-3.4, 4.0), turn: facing(ahead(-3.4, 4.0), ahead(-3.1, 2.7)), height: 1.75,
      note: once('Солдат продаёт погорельцу его же добро.', FIGURE + 'Победители Москвы «продавали у них на глазах вещи, взятые из их же домов» — Э. Лабом, с. 214, перевод редакции. Продавцами у Лабома были солдаты IV корпуса; мундир гренадера гвардии здесь — приближение.', at('labaume-1814', 'p. 214'), ...GUARD_AT()) },
    /* soldiers at their fire by the drum laid as a table */
    ...[0, 1, 2].map((k) => {
      const a = 2.2 + k * 1.5, x = MESS.x + 0.4 + Math.cos(a) * 1.4, z = MESS.z + 2.4 + Math.sin(a) * 1.4;
      return { id: `mess-${k + 1}`, space: 'court', dress: 'fr-guard-grenadier' as const, pose: (k === 1 ? 'stand' : 'sit') as 'stand' | 'sit', at: [x, z] as [number, number],
        turn: facing([x, z], [MESS.x + 0.4, MESS.z + 2.4]), height: 1.72 + k * 0.03, ...(k === 0 ? { wears: { kit: 'off' as const } } : {}),
        note: ours(MESS_WHO[k]!, GUARD + 'Чем занят каждый — наше допущение. ' + 'Едят с фарфора и пьют из серебра, принесённых из города, — Э. Лабом, с. 223; эти люди и их костёр наши.', at('labaume-1814', 'p. 223'), ...GUARD_AT()) };
    }),
    /* B-54: in the staff's garden: an officer reading at the pavilion's steps, a soldier with the horses under the limes */
    { id: 'aide', space: 'garden', dress: 'fr-general', pose: 'read', at: [PAV.x + 0.7, PAV.z + 3.7], turn: facing([PAV.x + 0.7, PAV.z + 3.7], [PAV.x + 3, PAV.z + 12]), height: 1.73,
      note: ours('Офицер штаба читает донесение у ступеней китайской беседки: здесь его штаб пережидает дождь.',
        STAFF + 'Что штабы жили в китайских беседках и гротах садов, пишет Лабом (с. 222); кто жил в этой беседке, не записано.', at('musee-general', 'Inv. Ca 14; P 601.1'), at('labaume-1814', 'p. 222')) },
    { id: 'groom', space: 'garden', dress: 'fr-guard-grenadier', pose: 'work', at: [20.3, -39.05], turn: facing([20.3, -39.05], [20.45, -40.1]), height: 1.71,
      note: ours('Солдат задаёт корм лошади, привязанной под липой.', GUARD + 'Лошади под липами — Лабом, с. 222; кто за ними ходил, не записано.', ...GUARD_AT(), at('labaume-1814', 'p. 222')) },
    ...ROOM_PEOPLE,
  ],
  weather: { cover: 0.92, falls: { kind: 'rain', k: 0.7 }, haze: 0.08, wind: { k: 0.8, from: 0 },
    note: once('Дождь «лил потоком», над горящей Москвой — ветер равноденствия, с севера.',
      'дождь 17—20 сентября — Э. Лабом, с. 221 (часа он не называет); ветер — Сегюр, т. II, с. 51, о вечере накануне; с севера — Лабом, с. 210 (пламя «тянулось с севера на юг», ночь на 17-е), и Сегюр, т. II, с. 46—47 («северный ветер», ночь на 16-е). Что дождь шёл и ветер держался именно в это утро, — наше допущение.',
      at('labaume-1814', 'p. 221'), at('segur-1826', 't. II, p. 51'), at('labaume-1814', 'p. 210'), at('segur-1826', 't. II, p. 46–47')) },
  gaps: [
    'Ружьё гренадера прислонено к ящику с московской добычей, его медвежья шапка лежит на крышке, высокая шапка — на другом ящике: так их расставили мы, в грязь под дождём вещи не клали.',
    'Наполеон и Бертье — по портретам эпохи (см. «Облик +»). Другой генерал, гренадеры и горожане — фигуры эпохи, не портреты: лица у всех разные и ни с кого не списаны.',
    'Дворец поставлен по акварели Х. фон Мартенса (7 октября 1812 года), которую мы видели только в миниатюре 400 пикселей: силуэт по ней, размеры, окна и кладка — наши. Двора с полукруглой оградой и служб в сцене нет.',
    'Очаги пожара — тип, а не карта: какие кварталы горели утром 17 сентября, не установлено. Кремль цел: его сберёг батальон гвардии.',
    'Кто поджигал Москву, в сцене не решается: Сегюр пишет о поджигателях по приказу русских начальников, Михайловский-Данилевский — о пожаре, «возжённом Русскими», и о грабеже армии Наполеона. Мы приводим их слова как их слова.',
    'Что ветер с севера держался и утром 17 сентября, — наше допущение: Лабом и Сегюр пишут о ночах на 16-е и 17-е. Угол наклона дыма — наш.',
    'Лабом пишет, что все четыре дня, 17—20 сентября, «дождь лил потоком» (с. 221), но часов не называет: дождь именно в это утро — наше допущение.',
    'Больных и стариков на телегах, о которых пишет Лабом (с. 214), сцена не показывает.',
    'Гренадеры гвардии стоят здесь и за солдат IV корпуса: мундиров линейной пехоты у фигур пока нет.',
  ],
};
