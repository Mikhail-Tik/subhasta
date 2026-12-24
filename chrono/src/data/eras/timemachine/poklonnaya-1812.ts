/* Поклонная гора, 2 (14) сентября 1812 года, около двух часов дня: Великая армия видит Москву, Наполеон ждёт депутации и ключей.

   Что держит сцену. Час и ясный день — у двух очевидцев: Сегюра («Il était deux heures», т. II, с. 31) и Лабома («vers les deux
   heures… par un temps superbe», с. 178), которые смотрели с разных высот. Слова Наполеона и ожидание депутации — у Сегюра (с. 34—36);
   карта, подзорная труба, сигнальный выстрел и движение авангардов — у Михайловского-Данилевского (ч. 2, с. 323); Кутузов у
   Коломенской заставы и донесение Ростопчина — он же (с. 333, 309). Пушкин и Толстой — литературный отклик. Облик Наполеона и гвардии — по записям Музея армии
   и статье Ж.-Ф. Брюна из базы картриджа 1812 года.

   Исследование — data/research/poklonnaya-1812/research.md (21 декабря 2026 года): все места прочитаны по сканам изданий на archive.org
   (отметка V). Плана горы 1812 года и места ставки нет: холм, стол, пушка и расстановка людей — реконструкция. Москва на горизонте
   поставлена по пеленгу и расстоянию с горы (наш расчёт по приблизительным координатам); Кремль и Новодевичий монастырь — схема,
   прочие церкви и дома — тип, а не портрет: их число и места наши.

   B-54: брошенный редут на западном краю вершины. Что утром 1 (13) сентября на горе начали строить укрепления, пишут Ермолов
   (Записки, 1865, с. 208: Кутузов велел строить на Поклонной горе «обширный редут») и Михайловский-Данилевский (ч. 2, с. 284:
   полевые укрепления начал Беннигсен ещё до приезда Кутузова; страница сверена по снимку листа 295 скана); что французы нашли
   работы начатыми и брошенными — Сегюр (т. II, с. 31). Очертание редута, его место, высота бруствера, туры, фашины и колья — наши. */

import type { FabricPart, RoomScene, Sourced, SkylineItem, V2 } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— where Moscow stands from the hill (our reckoning from approximate coordinates; x east, z south, −z north) ———— */
const HILL: V2 = [55.7317, 37.5067];
const D2R = Math.PI / 180;
/** bearing (degrees from north, clockwise) and distance (metres) of a point from the hill */
function from(lat: number, lng: number): [number, number] {
  const n = (lat - HILL[0]) * 111320, e = (lng - HILL[1]) * 111320 * Math.cos(HILL[0] * D2R);
  return [((Math.atan2(e, n) / D2R) + 360) % 360, Math.hypot(e, n)];
}
/** a point given east and south of a placed point (bearing, distance), as its own bearing and distance */
function beside([b, d]: [number, number], east: number, south: number): [number, number] {
  const x = Math.sin(b * D2R) * d + east, z = -Math.cos(b * D2R) * d + south;
  return [((Math.atan2(x, -z) / D2R) + 360) % 360, Math.hypot(x, z)];
}
const IVAN = from(55.7506, 37.6178);          // the bell tower of Ivan the Great: 7,2 km, bearing 73°
const NOVO = from(55.7262, 37.5562);          // the Smolensk cathedral of the Novodevichy convent: 3,2 km, bearing 101°
const GROUND = -40.5;                         // the plain under the hill and the town, metres below the summit (ours)

/** a seeded stream: the same town every visit */
function stream(seed: number): () => number {
  let a = seed;
  return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; };
}

/* the parish churches: about a hundred and twenty, thicker towards the Kremlin, none inside its walls (their places: ours) */
const churches: SkylineItem[] = (() => {
  const R = stream(1812), out: SkylineItem[] = [];
  const [kb, kd] = IVAN, kx = Math.sin(kb * D2R) * kd, kz = -Math.cos(kb * D2R) * kd;
  while (out.length < 118) {
    const a = R() * Math.PI * 2, r = 480 + 3400 * Math.pow(R(), 0.8);
    const x = kx + Math.cos(a) * r, z = kz + Math.sin(a) * r * 0.85, d = Math.hypot(x, z);
    if (d < 3500) continue;
    const H = 24 + 24 * R(), heads = R() < 0.24 ? 5 : 1, gilt = R() < 0.42, belfry = R() < 0.55 ? H * (0.95 + 0.5 * R()) : 0;
    out.push({ type: 'onion-church', bearing: ((Math.atan2(x, -z) / D2R) + 360) % 360, distance: d, base: GROUND, turn: (R() - 0.5) * 16,
      height: H, width: 10 + 8 * R(), heads, gilt, belfry });
  }
  /* the suburb of Dorogomilovo below the hill, outside the rampart */
  for (const [b, d] of [[80, 2950], [87, 2720], [74, 3240]] as const) out.push({ type: 'onion-church', bearing: b, distance: d, base: GROUND, height: 26, width: 11, heads: 1, gilt: false, belfry: 28 });
  return out;
})();

const MOSCOW: SkylineItem[] = [
  /* the ground: fields and meadows all round, the town's roofs and yards where Moscow lies; one level, so no seam shows */
  { type: 'ground', bearing: [0, 359.9], distance: [900, 2600], base: GROUND, tint: 0x8c905c },
  { type: 'ground', bearing: [104, 60], distance: [2600, 3400], base: GROUND, tint: 0x8a8d5c },
  { type: 'ground', bearing: [60, 104], distance: [2600, 3400], base: GROUND, tint: 0x80806a },
  { type: 'ground', bearing: [44, 108], distance: [3400, 11500], base: GROUND, tint: 0x7d786a },
  { type: 'ground', bearing: [108, 44], distance: [3400, 30000], base: GROUND, tint: 0x7c8758 },
  { type: 'ground', bearing: [44, 108], distance: [11500, 30000], base: GROUND, tint: 0x7c8758 },
  /* the houses: wooden and stone, one or two storeys, thickest about the Kremlin */
  { type: 'town', bearing: [66, 98], distance: [2550, 3400], base: GROUND, count: 160, seed: 3, height: [4, 8] },
  { type: 'town', bearing: [54, 104], distance: [3400, 5200], base: GROUND, count: 420, seed: 5, height: [5, 10] },
  { type: 'town', bearing: [50, 100], distance: [5200, 7600], base: GROUND, count: 560, seed: 7, height: [6, 12] },
  { type: 'town', bearing: [52, 94], distance: [7600, 9800], base: GROUND, count: 420, seed: 11, height: [6, 12] },
  { type: 'town', bearing: [58, 86], distance: [9800, 11300], base: GROUND, count: 220, seed: 13, height: [5, 10] },
  ...churches,
  /* the Kremlin: its walls and towers in outline, the cathedrals of its square, the bell tower of Ivan the Great (a scheme) */
  { type: 'walls', bearing: IVAN[0], distance: IVAN[1], base: GROUND, height: 13,
    outline: [[-130, -400], [80, -330], [250, -220], [380, 100], [-410, 150], [-330, 90], [-170, -170]],
    towers: [[0, 60], [2, 71], [3, 46], [4, 61], [5, 54], [6, 80]] },
  { type: 'onion-church', bearing: beside(IVAN, -75, -25)[0], distance: beside(IVAN, -75, -25)[1], base: GROUND, height: 42, width: 32, heads: 5, gilt: true },
  { type: 'onion-church', bearing: beside(IVAN, -60, 60)[0], distance: beside(IVAN, -60, 60)[1], base: GROUND, height: 44, width: 30, heads: 5, gilt: false },
  { type: 'onion-church', bearing: beside(IVAN, -125, 30)[0], distance: beside(IVAN, -125, 30)[1], base: GROUND, height: 34, width: 22, heads: 5, gilt: true },
  { type: 'bell-tower', bearing: IVAN[0], distance: IVAN[1], base: GROUND, height: 81, width: 16 },
  /* B-64: the village of Fili, a kilometre north-north-east, between the hill and the river (bearing 29° from the hill, the same
     unchecked points as the Fili scene's; its yards ours), on its terrace a few metres over the plain by the river (ours) */
  { type: 'town', bearing: [25, 33], distance: [900, 1180], base: GROUND + 6.5, count: 22, seed: 29, height: [4, 6] },
  /* the Novodevichy convent in the river's loop: its walls with corner towers, the cathedral, the tall bell tower by the east wall */
  { type: 'walls', bearing: NOVO[0], distance: NOVO[1], base: GROUND, height: 9,
    outline: [[-125, -175], [130, -170], [140, 170], [-130, 175]], towers: [[0, 24], [1, 24], [2, 24], [3, 24]] },
  { type: 'onion-church', bearing: NOVO[0], distance: NOVO[1], base: GROUND, height: 50, width: 26, heads: 5, gilt: true },
  { type: 'bell-tower', bearing: beside(NOVO, 115, -20)[0], distance: beside(NOVO, 115, -20)[1], base: GROUND, height: 72, width: 11 },
  /* the Sparrow Hills across the river to the south-east, wooded */
  { type: 'hills', bearing: [116, 152], distance: 4300, base: GROUND, height: [40, 66], seed: 12 },
];

/* ———— the summit: a flattened crown on a broad hill falling to the plain (a reconstruction: no plan of the hill in 1812) ———— */
const TABLE = { x: 6.4, z: -2.6, h: 0.74 };
const DRUM = { x: -8.6, z: 3.0, h: 0.42 };
const STOOL = { x: 2.4, z: 3.6, h: 0.44 };
/* B-45: a drum of the Guard and a grenadier's knapsack by the left end of the ranks (their places: ours) */
const GUARD_DRUM = { x: -2.7, z: -10.9 };
const PACK = { x: -2.5, z: -12.5 };
/* B-56: the grenadiers' muskets stood in a row of stacks beside the rank, while they change into full dress (the place: ours) */
const STACKS = { x: -5.0, z: -11.9 };
const STACK_FOOT = 0.38;                                  // the foot of a stacked musket from its stack's middle (shapes/poklonnaya.ts)
/* B-54: the unfinished redoubt on the west edge of the crown, its salient towards the Mozhaysk road (its outline and place: ours).
   Two faces run back from the salient; the south face is thrown up to a man's waist, the north one only begun, the rest of its
   line marked by stakes and a cord; the ditch before them is fresh earth. */
const SALIENT: [number, number] = [-45, 0];
const FACE_S: [number, number] = [0.5234, 0.8521], FACE_N: [number, number] = [0.5234, -0.8521];
const FACE_LEN = 15.27, FACE_N_BUILT = 9;
const onFace = ([ux, uz]: [number, number], t: number, inward = 0): [number, number] => {
  /* inward: towards the redoubt's inside (east), across the face */
  const n: [number, number] = uz > 0 ? [uz, -ux] : [-uz, ux];
  return [SALIENT[0] + ux * t + n[0] * inward, SALIENT[1] + uz * t + n[1] * inward];
};
const faceTurn = ([ux, uz]: [number, number]) => (Math.atan2(ux, uz) * 180) / Math.PI;
const at3 = ([x, z]: [number, number], y = 0): [number, number, number] => [x, y, z];
const SPADE = onFace(FACE_N, 8.6, 2.6);
const GABION = onFace(FACE_S, 13, 2.2);
const RED_EARTH = 0x6a5238, DITCH = 0x4e3c2a;
const redoubt: FabricPart[] = [
  /* the south face, waist-high, and the begun north face, lower and shorter; a heap over the joint at the salient */
  { kind: 'gable', at: at3(onFace(FACE_S, FACE_LEN / 2)), size: [3.4, 0.85, FACE_LEN], turn: faceTurn(FACE_S), material: 'earth', tint: RED_EARTH },
  { kind: 'gable', at: at3(onFace(FACE_N, FACE_N_BUILT / 2)), size: [2.8, 0.55, FACE_N_BUILT], turn: faceTurn(FACE_N), material: 'earth', tint: RED_EARTH },
  /* the bank thrown up by spadefuls: humps of loose earth along each face over its core, so it reads as dug and not as a board */
  ...[1.5, 4.0, 6.5, 9.0, 11.5, 14.0].map((t, i): FabricPart => ({ kind: 'mound', at: at3(onFace(FACE_S, t, (i % 2 ? 0.15 : -0.1))), size: [3.6, 1.05 + (i % 3) * 0.06, 5.0], turn: faceTurn(FACE_S), material: 'earth', tint: RED_EARTH })),
  ...[1.5, 4.0, 6.5, 8.2].map((t, i): FabricPart => ({ kind: 'mound', at: at3(onFace(FACE_N, t, (i % 2 ? -0.1 : 0.12))), size: [3.0, 0.72 - (i === 3 ? 0.12 : 0), 4.2], turn: faceTurn(FACE_N), material: 'earth', tint: RED_EARTH })),
  { kind: 'mound', at: [SALIENT[0] + 0.6, 0, SALIENT[1]], size: [3.6, 1.0, 3.2], material: 'earth', tint: RED_EARTH },
  /* the ditch before the faces: the turf cut away, fresh earth */
  { kind: 'box', at: at3(onFace(FACE_S, FACE_LEN / 2, -3.0), -0.02), size: [2.4, 0.03, FACE_LEN + 1.5], turn: faceTurn(FACE_S), material: 'earth', tint: DITCH },
  { kind: 'box', at: at3(onFace(FACE_N, FACE_N_BUILT / 2, -2.7), -0.02), size: [2.2, 0.03, FACE_N_BUILT + 1.5], turn: faceTurn(FACE_N), material: 'earth', tint: DITCH },
  /* where the north face stops: loose heaps of earth, the line marked on by stakes and a cord */
  ...[10.0, 11.6, 13.1].map((t): FabricPart => ({ kind: 'mound', at: at3(onFace(FACE_N, t)), size: [1.9, 0.45, 1.5], material: 'earth', tint: RED_EARTH })),
  ...[9.4, 10.9, 12.4, 13.9, 15.2].map((t): FabricPart => ({ kind: 'cylinder', at: at3(onFace(FACE_N, t, -1.4)), size: [0.05, 0.55, 0.05], material: 'timber' })),
  { kind: 'box', at: at3(onFace(FACE_N, 12.3, -1.4), 0.44), size: [0.008, 0.008, 5.8], turn: faceTurn(FACE_N), material: 'cloth', tint: 0xd8d0b8 },
  /* gabions ready at the inner foot of the south face, fascines of brushwood lying by the north one */
  ...[3, 5, 7, 9, 11].map((t): FabricPart => ({ kind: 'cylinder', at: at3(onFace(FACE_S, t, 2.1)), size: [0.62, 0.86, 0.62], material: 'log', tint: 0x9a7c4e })),
  ...[3, 5, 7, 9, 11].map((t): FabricPart => ({ kind: 'cylinder', at: at3(onFace(FACE_S, t, 2.1), 0.8), size: [0.55, 0.07, 0.55], material: 'earth', tint: RED_EARTH })),
  ...[[-35.6, -4.2, 22], [-35.0, -3.5, 18], [-34.6, -5.3, 26]].map(([x, z, turn]): FabricPart => ({ kind: 'box', at: [x!, 0, z!], size: [0.34, 0.3, 2.8], turn: turn!, material: 'thatch', tint: 0x6a5838 })),
];
const fabric: FabricPart[] = [
  { kind: 'mound', at: [0, GROUND, 0], size: [1300, 40, 1300], material: 'grass' },
  /* the crown, carried west (B-54) to hold the redoubt */
  { kind: 'box', at: [-10.5, -2, 0], size: [79, 2, 58], material: 'grass' },
  { kind: 'box', at: [0, GROUND - 0.06, 0], size: [2000, 0.05, 2000], material: 'grass' },
  /* B-64: the great road over the crown, on which the Guard has come up out of the forest (Bourgogne, p. 13—14): where it ran over
     the hill is not recorded, its line is ours; it runs on the crown's south edge, a little beyond the staff's ground, so that
     the men on it are drawn as a crowd farther off and the frame stays light (B-65) */
  { kind: 'box', at: [-10.5, -0.02, 25.6], size: [79, 0.03, 6.4], material: 'earth', tint: 0x8a7a5c },
  /* bare earth trodden by the staff about the table, in patches (ours) */
  { kind: 'box', at: [6.2, -0.03, -2.4], size: [6.5, 0.03, 4.2], turn: 18, material: 'earth' },
  { kind: 'box', at: [4.2, -0.03, -1.2], size: [3.8, 0.03, 2.6], turn: -24, material: 'earth' },
  { kind: 'box', at: [11.4, -0.03, 2.4], size: [4.2, 0.03, 2.4], turn: 8, material: 'earth' },
  /* a field table, a drum, a camp stool (their look: ours) */
  { kind: 'box', at: [TABLE.x, TABLE.h - 0.04, TABLE.z], size: [0.78, 0.04, 1.12], material: 'timber' },
  ...([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sz]): FabricPart =>
    ({ kind: 'box', at: [TABLE.x + sx * 0.33, 0, TABLE.z + sz * 0.5], size: [0.04, TABLE.h - 0.04, 0.04], material: 'timber' })),
  { kind: 'cylinder', at: [DRUM.x, 0, DRUM.z], size: [0.44, DRUM.h, 0.44], material: 'bronze', tint: 0xb39552 },
  { kind: 'cylinder', at: [DRUM.x, 0, DRUM.z], size: [0.46, 0.06, 0.46], material: 'timber', tint: 0x2b3f78 },
  { kind: 'cylinder', at: [DRUM.x, DRUM.h - 0.06, DRUM.z], size: [0.46, 0.06, 0.46], material: 'timber', tint: 0x2b3f78 },
  { kind: 'cylinder', at: [DRUM.x, DRUM.h, DRUM.z], size: [0.4, 0.004, 0.4], material: 'paper', tint: 0xe6dcc2 },
  { kind: 'box', at: [STOOL.x, STOOL.h - 0.03, STOOL.z], size: [0.42, 0.03, 0.34], material: 'cloth', tint: 0x5a4632 },
  ...([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sz]): FabricPart =>
    ({ kind: 'box', at: [STOOL.x + sx * 0.17, 0, STOOL.z + sz * 0.13], size: [0.03, STOOL.h - 0.03, 0.03], material: 'timber' })),
  ...redoubt,
];

const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
const EAST: [number, number] = [70, -20];
const FIGURE = 'Фигура эпохи, не портрет: лицо своё, ни с кого не списано. ';
const KNOWN = 'Лицо, рост и приметы — по портрету эпохи (см. «Облик +»). ';
const GUARD = FIGURE + 'Пеший гренадер Старой гвардии: синий мундир с белыми лацканами, красные эполеты, медвежья шапка, белые гетры до колен и ружьё 1777 года — по записи Музея армии и статье Ж.-Ф. Брюна. Строй на горе — наш. ';
/* B-41: what each grenadier of the two ranks is doing at this minute (ours) — not one caption for the whole rank */
const RANK_1_WHO = ['Гренадер первой шеренги смотрит на купола Москвы: город открылся с горы впервые.', 'Гренадер стоит, ружьё прикладом у сапога, и ждёт команды спускаться к заставе.', 'Гренадер вполголоса говорит с соседом, не сводя глаз с города.', 'Гренадер поправляет ремень медвежьей шапки под подбородком.', 'Гренадер стоит неподвижно, как на смотру: в двух шагах ставка императора.', 'Гренадер щурится от ясного дня, разглядывая колокольни за рекой.', 'Гренадер оглядывается на дорогу, по которой подходят колонны.', 'Гренадер правого фланга держит равнение на соседа.'];
const RANK_2_WHO = ['Гренадер второй шеренги смотрит на город через плечо переднего.', 'Гренадер опирается на ружьё после долгого перехода.', 'Гренадер поправляет ранец на спине.', 'Гренадер переминается с ноги на ногу: стоять приходится долго.', 'Гренадер прислушивается к разговору генералов у стола.', 'Гренадер провожает взглядом адъютанта, скачущего вниз по склону.', 'Гренадер на краю шеренги смотрит туда же, куда и все, — на Москву.'];
const GUARD_AT = () => [at('musee-grenadier', 'текст о манекене', 'S'), at('brun-garde', 'разделы о медвежьей шапке и униформе', 'S'), at('musee-fusil', 'Inv. M 459')];
const STAFF = FIGURE + 'Мундир генерала — по мундиру дивизионного генерала из Музея армии: синее сукно, алый воротник и обшлага, дубовые листья, шитые золочёным серебром. Это образец 1800 года; кто был со штабом на горе, источники не перечисляют. ';
const STAFF_AT = () => at('musee-general', 'Inv. Ca 14; P 601.1');

export const poklonnaya1812: RoomScene = {
  schemaVersion: '2.18',
  id: 'poklonnaya-1812',
  place: 'Москва',
  title: 'Поклонная гора: Москва без ключей',
  year: 1812,
  date: '1812-09-14',
  hour: 14,
  lat: HILL[0],
  lng: HILL[1],
  north: 0,
  calendar: 'julian',
  dateLine: '2 (14) сентября 1812 года, два часа дня',
  person: { name: 'Наполеон I', life: 'император французов' },
  lede: yes('2 (14) сентября 1812 года, около двух часов дня, ясно. С Поклонной горы французы впервые видят Москву. Наполеон ждёт ключей от города.',
    at('segur-1826', 't. II, p. 31, 34'), at('labaume-1814', 'p. 178'), at('md-1840', 'с. 323')),
  spaces: [
    { id: 'hill', name: 'Вершина Поклонной горы', kind: 'yard', bounds: [-24, 24, -24, 24], ceiling: 14,
      blocks: [[TABLE.x - 0.5, TABLE.x + 0.5, TABLE.z - 0.7, TABLE.z + 0.7], [10.0, 13.2, 1.6, 3.4], [DRUM.x - 0.35, DRUM.x + 0.35, DRUM.z - 0.35, DRUM.z + 0.35],
        [GUARD_DRUM.x - 0.3, GUARD_DRUM.x + 0.3, GUARD_DRUM.z - 0.3, GUARD_DRUM.z + 0.3],
        [STACKS.x - 1.5, STACKS.x + 1.5, STACKS.z - 0.55, STACKS.z + 0.55]],
      /* B-64: who waits, and for what, in one look. The eye comes down a dozen paces behind the staff, straight west of the emperor,
         and looks where they look: Napoleon at his table, his back to us, right of the middle and in the clear; his generals about him,
         the sentries of the Guard further on, the ranks of the Guard at the left; past them, below, Moscow across the whole width, the
         Kremlin left of the middle and in the clear between the figures (bearing 73°, 7,2 km). The figures are of a man's height and
         the city of its true angle: from the hill's own height a standing man covers the town's lower edge, as on Vereshchagin's canvas
         of the same hour. The lens is a little long (26°). */
      eye: [-6.0, 1.7, -2.0], aim: [53.09, 0.02, -12.42], fov: 26,
      doors: [{ to: 'redoubt', at: [-23.2, 2.4], label: 'К брошенному редуту' }] },
    /* B-54: the unfinished redoubt on the west edge of the crown (its outline and place: ours) */
    { id: 'redoubt', name: 'Брошенный редут', kind: 'yard', bounds: [-49, -22, -20, 20], ceiling: 14,
      blocks: [
        ...[1.6, 4.2, 6.8, 9.4, 12.0, 14.4].map((t): [number, number, number, number] => { const [x, z] = onFace(FACE_S, t); return [x - 1.2, x + 1.2, z - 1.2, z + 1.2]; }),
        ...[1.6, 4.2, 6.8, 8.6].map((t): [number, number, number, number] => { const [x, z] = onFace(FACE_N, t); return [x - 1.0, x + 1.0, z - 1.0, z + 1.0]; }),
        [SALIENT[0] - 1.2, SALIENT[0] + 2.2, SALIENT[1] - 1.6, SALIENT[1] + 1.6],
        ...[3, 5, 7, 9, 11].map((t): [number, number, number, number] => { const [x, z] = onFace(FACE_S, t, 2.1); return [x - 0.35, x + 0.35, z - 0.35, z + 0.35]; }),
      ],
      eye: [-27.5, 1.7, 2.4], aim: [-44, 0.6, -1], fov: 54,
      doors: [{ to: 'hill', at: [-23.8, 2.4], label: 'На вершину, к ставке' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'moscow-1812', proxy: 720, visibility: 16000, items: MOSCOW }],
    measure: yes('Имя горы двое французов объясняют одинаково: увидев с вершины святой город, москвичи кланяются ему и крестятся. Сержанту Бургоню это сказал пленный русский священник.',
      at('segur-1826', 't. II, p. 31'), at('bourgogne-1910', 'p. 14')),
    reconstructed: [
      'Холм — широкая гора с плоской вершиной, на 40 м выше равнины: обмеров горы 1812 года нет, высота дана приблизительно по рельефу.',
      'Где стоял Наполеон, где была ставка и где выстроилась гвардия, источники не говорят: стол, барабан, табурет, пушка и строй — наши.',
      'Колонна гвардии на дороге и сама дорога через вершину — наши: что гвардия поднялась на гору из леса и стояла, переодеваясь в парадную форму, — у Бургоня (с. 13—14). Деревня Фили в километре к северо-северо-востоку — по тем же несверенным координатам, что Поклонная в сцене Филей; её дворы наши.',
      'Москва поставлена по пеленгу и расстоянию с горы: Кремль — в 7,2 км (73°), Новодевичий монастырь — в 3,2 км (101°); координаты приблизительные, план 1812 года не сверен.',
      'Кремль и Новодевичий монастырь — схема: очертание стен, число и высоты башен приблизительны. Прочие церкви и дома — тип, а не портрет; их число и места наши.',
      'Главы церквей — золочёные или свинцово-серые: так у Лабома («les coupoles dorées, ou couvertes en plomb et en ardoises»). Цвет крыш и стен домов наш.',
      'Москва-река и бульвары на таком удалении не показаны; Воробьёвы горы стоят условной лесистой грядой.',
      'Поля, перелески и холмы вокруг горы — наши: плана местности 1812 года у сцены нет; они нигде не заслоняют того, что показано по источникам.',
      'Редут на западном краю вершины — наш: что на горе утром 1 (13) сентября начали строить укрепления, пишут Ермолов (с. 208) и Михайловский-Данилевский (ч. 2, с. 284), а что французы нашли работы брошенными — Сегюр (т. II, с. 31); очертание, место и высота бруствера, туры, фашины, колья и бечёвка — наши.',
    ],
  },
  items: [
    {
      id: 'spyglass', name: 'Подзорная труба', shape: 'pokl-spyglass', space: 'hill', at: [TABLE.x - 0.1, TABLE.h + 0.004, TABLE.z + 0.38], turn: 70,
      lenses: ['history', 'science'], feel: 'metal',
      caption: once('Наполеон спешился, рассматривал карту и «в зрительную трубу глядел на окрестности», — пишет Михайловский-Данилевский.',
        'А. И. Михайловский-Данилевский, «Описание Отечественной войны 1812 года», ч. 2 (1840), с. 323: история по документам, не свидетельство очевидца.',
        at('md-1840', 'ч. 2, с. 323')),
      detail: ours('Труба на столе — полевая подзорная труба эпохи в латунной оправе; та, что была у Наполеона на горе, не описана. В трубу видно Кремль в 7 км.',
        'Облик и размеры трубы наши; Кремль поставлен по нашему расчёту пеленга (73°) и расстояния (7,2 км) с горы.'),
      action: { verb: 'Посмотреть в трубу', done: 'Москва в трубе', states: 2 },
      sight: { at: [Math.sin(IVAN[0] * D2R) * IVAN[1], 12, -Math.cos(IVAN[0] * D2R) * IVAN[1]], fov: 4.5, label: 'Кремль · 7 км · пеленг 73°', from: [6.1, -1.3] },
    },
    {
      id: 'plan', name: 'План Москвы', shape: 'pokl-plan', space: 'hill', at: [TABLE.x + 0.04, TABLE.h + 0.004, TABLE.z - 0.12], turn: 90,
      lenses: ['history', 'science'], feel: 'paper',
      caption: once('От горы дорога спускается к Дорогомиловской заставе. Там, у Камер-Коллежского вала, Наполеон будет ждать депутацию.',
        'Михайловский-Данилевский, ч. 2, с. 324; у Толстого — то же место (т. III, с. 323). Какой план был у Наполеона, не записано: на столе наша схема.',
        at('md-1840', 'ч. 2, с. 324'), at('tolstoy-1912', 'т. III, с. 323')),
      detail: ours('План — наша схема: Москва-река, Кремль в кольце стен, Камер-Коллежский вал вокруг города и дорога с запада через Дорогомилово.',
        'Карта, по которой работал штаб, не описана; схема составлена по общему устройству Москвы начала XIX века.'),
      action: { verb: 'Наметить путь', done: 'Путь через Дорогомиловскую заставу', states: 2 },
    },
    {
      id: 'gun', name: 'Пушка для сигнала', shape: 'pokl-gun', space: 'hill', at: [11.6, 0, 2.5], turn: 0,
      lenses: ['history', 'science'], feel: 'metal',
      caption: once('Не дождавшись депутатов, Наполеон приказал дать сигнальный выстрел: по нему двинулись авангарды всех корпусов.',
        'Михайловский-Данилевский, ч. 2, с. 323. Какое орудие стреляло и где оно стояло, не сказано: пушка на лафете — наша.',
        at('md-1840', 'ч. 2, с. 323')),
      detail: once('Мюрат пошёл к Дорогомиловской заставе, Понятовский — к Калужской, вице-король Евгений — к Пречистенской и Тверской.',
        'Михайловский-Данилевский, ч. 2, с. 323 (заставы названы по его тексту).',
        at('md-1840', 'ч. 2, с. 323')),
      action: { verb: 'Дать сигнальный выстрел', done: 'Авангарды тронулись', states: 2 },
    },
    {
      /* B-56: no longer on the ground: the middle stack's third musket (it leans to the stack's middle, its foot 0,38 m out) */
      id: 'musket', name: 'Ружьё образца 1777 года', shape: 'pokl-musket-stand', space: 'hill', at: [STACKS.x, 0, STACKS.z + STACK_FOOT], turn: 90,
      lenses: ['history', 'science'], feel: 'wood',
      caption: yes('Со штыком ружьё выше солдата: 1,92 м. Это пехотное ружьё образца 1777 года, без штыка — 1,52 м и 4,6 кг.',
        at('musee-fusil', 'Inv. M 459')),
      detail: yes('Точно бьёт до 150 м, действенно — до 200–250 м; кремнёвый замок в среднем даёт одну осечку на пятнадцать выстрелов.',
        at('musee-fusil', 'Inv. M 459')),
      action: { verb: 'Примкнуть штык', done: 'Штык примкнут', states: 2 },
    },
    {
      /* B-56: the row of stacks the musket is taken from */
      id: 'faisceaux', name: 'Ружья в козлах', shape: 'pokl-faisceaux', space: 'hill', at: [STACKS.x, 0, STACKS.z], turn: 90,
      lenses: ['history', 'society'], feel: 'wood',
      caption: yes('На привале ружья ставят в козлы: так их видели у бивачных огней и в ночь перед Бородином, и на отступлении.',
        at('labaume-1814', 'p. 132'), at('segur-1826', 't. II, p. 403')),
      detail: once('Ночью перед Бородином «почти угасшие огни уснувших солдат ещё бросали несколько лучей света на их ружья, составленные в козлы».',
        'Э. Лабом, 1814, с. 132, перевод редакции; в подлиннике: «sur leurs armes rangées en faisceaux».', at('labaume-1814', 'p. 132')),
    },
    {
      id: 'bearskin', name: 'Медвежья шапка', shape: 'pokl-bearskin', space: 'hill', at: [DRUM.x, DRUM.h + 0.002, DRUM.z], turn: 30,
      lenses: ['history', 'art'], feel: 'cloth',
      caption: yes('Медвежья шапка — знак гренадера гвардии. По красным эполетам и султану гренадера отличали от егеря с красно-зелёными.',
        at('musee-grenadier', 'текст о манекене', 'S'), at('brun-garde', 'раздел об униформе', 'S')),
      detail: once('«Теоретически из медвежьего меха», к концу Империи шапку шили и из козьего, — пишет историк Ж.-Ф. Брюн.',
        'Ж.-Ф. Брюн, статья о гвардии (Fondation Napoléon, 2025), раздел о медвежьей шапке; перевод редакции. Барабан под шапкой — наш.',
        at('brun-garde', 'раздел о медвежьей шапке', 'S')),
    },
    {
      id: 'sketchbook', name: 'Альбом офицера', shape: 'pokl-sketchbook', space: 'hill', at: [STOOL.x, STOOL.h + 0.003, STOOL.z], turn: 15,
      lenses: ['art', 'society'], feel: 'paper',
      caption: yes('Москва с высоты: «тысяча золочёных и круглых колоколен, которые, озарённые солнцем, издали походили на столько же светящихся шаров».',
        at('labaume-1814', 'p. 178'), at('segur-1826', 't. II, p. 31')),
      detail: once('Так писал капитан Эжен Лабом, видевший Москву около двух часов, в великолепную погоду, с соседней высоты. Дома, по его словам, были деревянные, каменные и кирпичные.',
        'Э. Лабом, «Relation circonstanciée de la campagne de Russie» (1814), с. 178—179, перевод редакции; в подлиннике: «par un temps superbe, un millier de clochers dorés et arrondis, qui, frappés par les rayons du soleil, ressemblaient de loin à autant de globes lumineux». Высота — та, где встал штаб IV корпуса, пока строили мост через Москву-реку. Альбом на табурете — наш.',
        at('labaume-1814', 'p. 178–179')),
      action: { verb: 'Раскрыть альбом', done: 'Набросок города', states: 2 },
    },
    {
      id: 'watch', name: 'Карманные часы', shape: 'pokl-watch', space: 'hill', at: [TABLE.x + 0.2, TABLE.h + 0.004, TABLE.z + 0.36], turn: -20,
      lenses: ['society', 'history'], feel: 'metal',
      caption: once('Два часа дня. Через час, под дробь всех барабанов, гвардия войдёт в пустой город.',
        'Два часа — у Сегюра («Было два часа») и у Лабома (около двух часов, с другой высоты); три часа и барабаны у заставы — у одного Бургоня, с. 14.',
        at('segur-1826', 't. II, p. 31'), at('labaume-1814', 'p. 178'), at('bourgogne-1910', 'p. 14')),
      detail: ours('Часы на столе — золотые карманные часы эпохи с цепочкой; чьи они, неизвестно.',
        'Облик часов наш; час — по двум очевидцам (Сегюр, Лабом).'),
      action: { verb: 'Открыть крышку', done: 'Два часа пополудни', states: 2 },
    },
    {
      id: 'drum', name: 'Барабан гвардии', shape: 'pokl-drum', space: 'hill', at: [GUARD_DRUM.x, 0, GUARD_DRUM.z], turn: 15,
      lenses: ['history', 'art'], feel: 'wood',
      caption: once('У заставы раскатится дробь всех барабанов гвардии и команда «Смирно!»: это сигнал входить в город.',
        'Мемуары сержанта гвардии А. Бургоня (изд. 1910 г.), с. 14, перевод редакции: «Un roulement de tous les tambours de la Garde se fait entendre, suivi du commandement de Garde à vous! C\'est le signal d\'entrer en ville». Один рассказчик.',
        at('bourgogne-1910', 'p. 14')),
      detail: once('«Было три часа пополудни; мы вступаем сомкнутой колонной по взводам, музыка впереди», — вспоминает Бургонь.',
        'А. Бургонь, с. 14, перевод редакции («Il était trois heures après midi; nous faisons notre entrée en marchant en colonne serrée par pelotons, musique en tête»). Облик барабана — медь, синие обручи, белые шнуры — тип эпохи, наш.',
        at('bourgogne-1910', 'p. 14')),
      action: { verb: 'Ударить дробь', done: 'Гвардия, смирно!', states: 2 },
    },
    {
      id: 'pack', name: 'Ранец гренадера', shape: 'pokl-pack', space: 'hill', at: [PACK.x, 0, PACK.z], turn: -20,
      lenses: ['history', 'society'], feel: 'cloth',
      caption: once('«Пока мы смотрели на город, пришёл приказ надеть парадную форму», — вспоминает сержант императорской гвардии Бургонь.',
        'А. Бургонь, «Mémoires du sergent Bourgogne» (изд. 1910 г.), с. 13, перевод редакции: «Pendant que nous étions à contempler cette ville, l\'ordre de se mettre en grande tenue arrive».',
        at('bourgogne-1910', 'p. 13')),
      detail: once('«Мы, императорская гвардия, прошли больше тысячи двухсот льё без отдыха». Его путь начался в Португалии: это больше 4600 км.',
        'А. Бургонь, с. 13 («plus de douze cents lieues sans nous reposer»), перевод редакции; о пути «от Португалии до Москвы» — подпись к первой главе, с. 12. Пересчёт в километры наш (почтовое льё ≈ 3,9 км). Белые гетры и перчатки парадной формы — по тексту Музея армии о манекене гренадера; что лежало в ранце, Бургонь не пишет: это наше.',
        at('bourgogne-1910', 'p. 12–13'), at('musee-grenadier', 'текст о манекене', 'S')),
      action: { verb: 'Достать парадную форму', done: 'Белые гетры и перчатки', states: 2 },
    },
    /* B-54: the abandoned works of the redoubt */
    {
      id: 'spade', name: 'Брошенная лопата', shape: 'pokl-spade', space: 'redoubt', at: [SPADE[0], 0, SPADE[1]], turn: 120,
      lenses: ['history', 'society'], feel: 'metal',
      caption: yes('Утром 1 (13) сентября здесь начали насыпать редут: армия думала дать бой у Москвы. Назавтра французы нашли работы брошенными.',
        at('ermolov-1865', 'с. 208'), at('md-1840', 'ч. 2, с. 284'), at('segur-1826', 't. II, p. 31')),
      detail: once('Кто велел строить, источники расходятся: Ермолов пишет, что «обширный редут» на Поклонной горе приказал Кутузов, едва приехав; Михайловский-Данилевский — что полевые укрепления начал Беннигсен ещё до его приезда.',
        'Записки А. П. Ермолова (1865), с. 208; Михайловский-Данилевский, ч. 2, с. 284 (сверено по снимку листа 295); орфография осовременена. У Сегюра: «des ouvrages étaient ébauchés, mais tout avait été abandonné» (т. II, с. 31). Лопата у бруствера — наша: каким инструментом копали, не записано.',
        at('ermolov-1865', 'с. 208'), at('md-1840', 'ч. 2, с. 284'), at('segur-1826', 't. II, p. 31')),
      action: { verb: 'Копнуть', done: 'Земля на бруствере', states: 2 },
    },
    {
      id: 'gabion', name: 'Плетёный тур', shape: 'pokl-gabion', space: 'redoubt', at: [GABION[0], 0, GABION[1]], turn: 40,
      lenses: ['history', 'science'], feel: 'wood',
      caption: once('Пока строили редуты, генералы спорили, принять ли бой у Москвы. Кутузов молчал: пусть и «подушка» не знает его намерений.',
        'Михайловский-Данилевский, ч. 2, с. 284: Кутузов «всегда держался правила одного древняго полководца, не хотевшаго, чтобы и подушка его знала о его намерениях»; орфография осовременена.',
        at('md-1840', 'ч. 2, с. 284')),
      detail: ours('Тур — плетёная корзина без дна: её ставили на бруствер и набивали землёй, чтобы держался откос. Как строили этот редут, не описано.',
        'Облик тура и способ работы — наше допущение по обычной полевой фортификации эпохи: источники сцены о турах на Поклонной горе молчат.'),
      action: { verb: 'Насыпать землю', done: 'Тур полон', states: 2 },
    },
  ],
  quest: {
    title: 'Ключи от Москвы',
    steps: [
      { prompt: 'Город внизу. Посмотрите на него в подзорную трубу.', need: { item: 'spyglass', state: 1 },
        reveal: yes('«Москва! Москва!» — закричали солдаты, как моряки кричат «Земля! Земля!» после долгого плавания.',
          at('segur-1826', 't. II, p. 31–32'), at('labaume-1814', 'p. 178')) },
      { prompt: 'Где ждать ключей от города? Наметьте путь на плане.', need: { item: 'plan', state: 1 },
        reveal: once('«Вот наконец этот знаменитый город!» — сказал Наполеон и прибавил: «Пора было!» Он ждал депутацию.',
          'Ф.-П. де Сегюр, т. II, с. 34, перевод редакции; Михайловский-Данилевский (с. 323) приводит те же слова по-французски.',
          at('segur-1826', 't. II, p. 34'), at('md-1840', 'ч. 2, с. 323')) },
      { prompt: 'Депутации всё нет. Дайте сигнальный выстрел.', need: { item: 'gun', state: 1 },
        reveal: once('«Пробыв долго в сем положении и не видя депутатов из Москвы, он приказал сделать сигнальный выстрел…»',
          'Михайловский-Данилевский, ч. 2, с. 323; орфография осовременена.', at('md-1840', 'ч. 2, с. 323')) },
    ],
    finale: once('Депутации не было. Спустившись с горы к Дорогомиловской заставе, Наполеон узнал, что жители ушли: «Москва пуста! Невероятное событие!»',
      'Ф.-П. де Сегюр, т. II, с. 36, перевод редакции: слова сказаны у Дорогомиловской заставы, после спуска с горы; о депутации, которая не пришла, — он же (с. 34—36) и Михайловский-Данилевский (с. 323—324).',
      at('segur-1826', 't. II, p. 36'), at('md-1840', 'ч. 2, с. 323–324')),
  },
  eggs: [
    { id: 'pushkin', item: 'plan', title: '«Напрасно ждал Наполеон…»',
      reveal: yes('«Напрасно ждал Наполеон, / Последним счастьем упоенный, / Москвы коленопреклоненной / С ключами старого Кремля…» — Пушкин, «Евгений Онегин».',
        at('pushkin-onegin-1874', 'гл. VII, строфа XXXVII, с. 197')) },
    { id: 'murat', item: 'watch', title: 'Часы Мюрата',
      reveal: once('У аванпостов Мюрат взял часы у своих офицеров и раздал их казакам. Один казак назвал его «гетманом».',
        'Ф.-П. де Сегюр, т. II, с. 35, перевод редакции; один рассказчик.', at('segur-1826', 't. II, p. 35')) },
    { id: 'tolstoy', item: 'spyglass', title: 'Десять утра у Толстого',
      reveal: once('В «Войне и мире» Наполеон смотрит на Москву с горы «в 10 часов утра». Сегюр и Лабом пишут: около двух часов дня.',
        'Л. Н. Толстой, «Война и мир», т. III (1912), с. 319; Сегюр, т. II, с. 31; Лабом, с. 178. Роман расходится с очевидцами.',
        at('tolstoy-1912', 'т. III, с. 319'), at('segur-1826', 't. II, p. 31'), at('labaume-1814', 'p. 178')) },
  ],
  horizon: {
    then: once('Накануне, 1 (13) сентября, на совете в Филях Кутузов решил оставить Москву без боя, чтобы сохранить армию. Теперь неприятель у стен пустого города.',
      'Совет и решение Кутузова («Приказываю отступать») — Михайловский-Данилевский, ч. 2, с. 285—290; журнал военных действий — по статье Безотосного «Совет в Филях»; пустой город — Сегюр, т. II, с. 36.',
      at('md-1840', 'ч. 2, с. 285—290'), at('bezotosny', 'с. 140—144', 'S'), at('segur-1826', 't. II, p. 36')),
    today: {
      ...once('Рядом, на Кутузовском проспекте, 38, стоит «Кутузовская изба» — филиал музея-панорамы «Бородинская битва»: изба воссоздана в 1887 году.',
        'Музей-панорама «Бородинская битва»: история музея и пресс-релиз 2025 года; какое место горы 1812 года ближе к ней, мы не сверяли.',
        at('panorama-history', 'хронология: 1887', 'S'), at('panorama-press', 'пресс-релиз 2025 года', 'S')),
      asof: '2026-12-21',
    },
    vector: {
      forecast: once('Перед вступлением французов Ростопчин доносил: «Головою ручаюсь, что Бонапарте найдет Москву столь же опустелою, как Смоленск».',
        'Донесение Ф. В. Ростопчина в пересказе Михайловского-Данилевского, ч. 2, с. 309; орфография осовременена.', at('md-1840', 'ч. 2, с. 309')),
      outcome: once('Так и вышло. Убедившись, что город пуст, Наполеон пожал плечами: «Ах, русские ещё не знают, что сделает с ними взятие их столицы!»',
        'Что город пуст — Сегюр, т. II, с. 36, и Михайловский-Данилевский, ч. 2, гл. XVII; слова Наполеона — у одного Сегюра, т. II, с. 37, перевод редакции: «Ah! les Russes ne savent pas encore l\'effet que produira sur eux la prise de leur capitale!»',
        at('segur-1826', 't. II, p. 36–37'), at('md-1840', 'ч. 2, гл. XVII, с. 333 (содержание главы)')),
    },
  },
  sametime: [
    { id: 'kutuzov', date: '1812-09-14', place: 'Коломенская застава',
      line: once('Русская армия прошла через Москву: Кутузов стоит у Коломенской заставы, пока Наполеон ждёт у Дорогомиловской.',
        'Михайловский-Данилевский, ч. 2, с. 333.', at('md-1840', 'ч. 2, с. 333')) },
    { id: 'labaume', date: '1812-09-14', place: 'IV корпус, соседняя высота',
      line: once('Офицеры IV корпуса с другой высоты видят тот же город: «тысяча золочёных и круглых колоколен» издали похожа «на столько же светящихся шаров».',
        'Э. Лабом, с. 178, перевод редакции.', at('labaume-1814', 'p. 178')) },
    { id: 'volkonsky', date: '1812-09-14', place: 'Москва',
      line: yes('«Итак, 2-го город без полицыи, наполнен мародерами, кои все начали грабить…» — Д. М. Волконский о Москве в этот день.',
        at('volkonsky', 'запись о 2 сентября, с. 143', 'S')) },
    { id: 'redoubt', date: '1812-09-13', place: 'Поклонная гора',
      line: once('Накануне утром на этой горе Кутузов велел строить редут. Ермолов усомнился в позиции; Кутузов пощупал ему пульс: «Здоров ли ты?» Тогда Ермолов сказал: здесь драться он «не будет, или будет разбит непременно».',
        'Записки А. П. Ермолова (1865), с. 208; орфография осовременена. Один рассказчик.', at('ermolov-1865', 'с. 208')) },
    { id: 'fili', date: '1812-09-13', place: 'Фили',
      line: once('Вечером накануне в избе крестьянина Фролова Кутузов решил: Москву оставить, армию сберечь.',
        'Совет и слова Кутузова — Михайловский-Данилевский, ч. 2, с. 285—290; журнал военных действий на 1 сентября — по статье В. М. Безотосного «Совет в Филях»; имя хозяина — по музею-панораме.',
        at('md-1840', 'ч. 2, с. 285—290'), at('bezotosny', 'с. 140—143', 'S')) },
  ],
  sound: [
    { id: 'wind', space: '*', gain: 0.45, note: ours('Ровный ветер на открытой вершине.', 'Ясный день — по Сегюру и Лабому; силы ветра они не называют, звук синтезирован.',
      at('segur-1826', 't. II, p. 31'), at('labaume-1814', 'p. 178')) },
    { id: 'crowd', space: 'hill', gain: 0.32, note: ours('Гул войск, подходящих к горе, и крики в рядах.', '«Moscou! Moscou!» — Сегюр, с. 31—32; слов не разобрать, звук синтезирован.',
      at('segur-1826', 't. II, p. 31–32')) },
    { id: 'steps', space: 'hill', gain: 0.3, note: ours('Шаги по сухой траве вершины.', 'Сухой ясный день — по Лабому; звук синтезирован.', at('labaume-1814', 'p. 178')) },
  ],
  sources: [
    { id: 'segur-1826', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Philippe-Paul de Ségur', year: 1826,
      title: 'Histoire de Napoléon et de la grande-armée pendant l\'année 1812. T. II. Paris: Baudouin frères, 1826 (кн. VIII, гл. IV)',
      url: 'https://archive.org/details/histoiredenapo02sg',
      note: 'Сегюр — адъютант Наполеона в походе; книга написана после войны. Цитаты — в переводе редакции.' },
    { id: 'labaume-1814', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Eugène Labaume', year: 1814,
      title: 'Relation circonstanciée de la campagne de Russie. Paris: C. L. F. Panckoucke, 1814 (кн. V)',
      url: 'https://archive.org/details/relationcircons00laba',
      note: 'Лабом — капитан-географ штаба IV корпуса; смотрел на Москву с другой высоты. Цитаты — в переводе редакции.' },
    { id: 'ermolov-1865', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'А. П. Ермолов', year: 1865,
      title: 'Записки Алексея Петровича Ермолова. Ч. 1: 1801—1812 гг. М., 1865',
      url: 'https://archive.org/details/zapiskialeksejapetrovichaermolovach141',
      note: 'Ермолов — начальник штаба 1-й армии. С. 208 прочитана по снимку страницы (лист = страница + 3). Цитаты — в современной орфографии.' },
    { id: 'bourgogne-1910', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Adrien Bourgogne', year: 1910,
      title: 'Mémoires du sergent Bourgogne (1812—1813), publiés d\'après le manuscrit original par Paul Cottin et Maurice Hénault. 6e éd. Paris: Hachette, 1910 (гл. I—II)',
      url: 'https://archive.org/details/bub_gal_ark_12148_bpt6k292243',
      note: 'А. Бургонь (1785—1867) — сержант императорской гвардии в походе 1812 года; воспоминания написаны после войны и изданы по рукописи. Скан экземпляра Национальной библиотеки Франции (Gallica, ark:/12148/bpt6k292243). Цитаты — в переводе редакции.' },
    { id: 'md-1840', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. И. Михайловский-Данилевский', year: 1840,
      title: 'Описание Отечественной войны 1812 года, по высочайшему повелению сочиненное. Ч. 2. СПб., 1840',
      url: 'https://archive.org/details/opisanieotechestvennojvojny1812godapovy10',
      note: 'Официальная история по документам; автор — адъютант Кутузова в 1812 году. Цитаты — в современной орфографии.' },
    { id: 'pushkin-onegin-1874', sourceType: 'literary_work', host: 'facsimile', authorOrInstitution: 'А. С. Пушкин', year: 1874,
      title: 'Евгений Онегин. Роман в стихах. 3-е изд. Берлин: B. Behr\'s Buchhandlung, 1874',
      url: 'https://archive.org/details/pushkin-evgeny-onegin-.-1874-bmk-brz', note: 'Строфа дана в современной орфографии.' },
    { id: 'tolstoy-1912', sourceType: 'literary_work', host: 'facsimile', authorOrInstitution: 'Л. Н. Толстой', year: 1912,
      title: 'Война и мир. Т. III. М.: изд. И. Д. Сытина, под ред. П. И. Бирюкова, 1912 (т. 3, ч. 3, гл. XIX—XX)',
      url: 'https://archive.org/details/tolstoi_lev_voina_i_mir_tom_3' },
    { id: 'musee-fusil', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Musée de l\'Armée (Paris)', year: 1777,
      title: 'Fiche objet «Le fusil d\'infanterie modèle 1777», Inv. M 459',
      url: 'https://www.musee-armee.fr/fileadmin/user_upload/Documents/Support-Visite-Fiches-Objets/Fiches-Louis-XIV-Napo-Bonaparte/MA_fusil-1777.pdf' },
    { id: 'musee-grenadier', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Musée de l\'Armée (Paris)',
      title: 'Livret-jeux «Grenadier» (текст о манекене гренадера гвардии)',
      url: 'https://www.musee-armee.fr/fileadmin/user_upload/Livrets_Jeux/activite-jeux-Grenadier.pdf' },
    { id: 'musee-napoleon', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Musée de l\'Armée (Paris)',
      title: 'Fiche objet «Chapeau, habit, veste» de Napoléon Ier: Inv. 2809 PO (шляпа русского похода), Inv. 4893 DEP (мундир конного егеря гвардии)',
      url: 'https://www.musee-armee.fr/fileadmin/user_upload/Ressources_pedagogiques/2026/FicheObjet_Chapeau_Habit_veste.pdf' },
    { id: 'musee-general', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Musée de l\'Armée (Paris)',
      title: 'Fiche objet «Habit de général de division porté par Bonaparte à la bataille de Marengo, 14 juin 1800», Inv. Ca 14; P 601.1',
      url: 'https://www.musee-armee.fr/fileadmin/user_upload/Ressources_pedagogiques/2026/FicheObjet_Habit_General_DivisionVF26.pdf' },
    { id: 'brun-garde', sourceType: 'academic_monograph', host: 'academic_edition', authorOrInstitution: 'Jean-François Brun (Université de Saint-Étienne), Fondation Napoléon', year: 2025,
      title: '«La Garde impériale : la gloire jusqu\'au tombeau (4/4)», napoleon.org',
      url: 'https://www.napoleon.org/histoire-des-2-empires/articles/la-garde-imperiale-lorgueil-du-bonnet-a-poil-4-5/' },
    { id: 'bezotosny', sourceType: 'academic_monograph', host: 'museum', authorOrInstitution: 'В. М. Безотосный; Государственный Бородинский военно-исторический музей-заповедник',
      title: 'Совет в Филях (статья; выходные данные сборника в файле не напечатаны)', url: 'https://www.borodino.ru/wp-content/uploads/2021/12/13-Bezotosnyj.pdf' },
    { id: 'volkonsky', sourceType: 'memoir', host: 'library', authorOrInstitution: 'Д. М. Волконский', year: 1990,
      title: 'Дневник. 1812—1814 гг. // 1812 год… Военные дневники / Сост. А. Г. Тартаковский. М.: Советская Россия, 1990',
      note: 'Прочитано в электронной копии издания с отметками его страниц; узел копии не в белом списке, поэтому ссылка не ставится. С печатным экземпляром не сверено.' },
    { id: 'panorama-history', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Музей-панорама «Бородинская битва»',
      title: 'История музея: хронология «Кутузовской избы» (1883, 1886, 1887, 1912, 1953, 2012)', url: 'https://www.1812panorama.ru/museum/history' },
    { id: 'panorama-press', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Музей-панорама «Бородинская битва»', year: 2025,
      title: 'Музей «Кутузовская изба». Изба Военного Совета. Начало XIX века. Пресс-релиз', url: 'http://1812panorama.ru/sites/default/files/KI-press-2025.pdf' },
    { id: 'panorama-maloyaroslavets', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'Музей-панорама «Бородинская битва»',
      title: '1812 год на карте Российской Империи: виртуальная выставка (© 2011). Раздел «…Где остановилось завоевание мира…» (Малоярославец)',
      url: 'https://www.1812panorama.ru/virtual/maloiarosl.html' },
  ],
  view: 'city',
  groves: [
    { tree: 'birch', at: [[-21, -18], [-23.5, -12], [-26, 21], [-22, 16]], height: 16,
      note: ours('Берёзы на краю вершины.', 'Растительность горы 1812 года не описана; берёзы — наше допущение по облику подмосковных холмов.') },
    { tree: 'oak', area: { bounds: [-320, -160, -300, 300], count: 40, seed: 14 }, height: 18, y: -14,
      note: ours('Дубы и берёзы на западном склоне.', 'Лес на склоне — наше допущение.') },
  ],
  clutter: [
    { kind: 'tent', at: [[-17, -15, 20], [-18.5, -6, 10]], tent: 'army', note: ours('Палатки у западного края вершины.', 'Был ли лагерь на горе, источники не говорят; палатки — наше допущение.') },
    { kind: 'barrel', at: [[-1.4, -10.9, 0], [-0.9, -12.0, 0]], note: ours('Бочонки с водой у строя.', 'Наше допущение.') },
    /* B-64: the Guard halted on the road over the crown, four files deep, their faces to the town: «Pendant que nous étions à contempler
       cette ville, l'ordre de se mettre en grande tenue arrive» (Bourgogne, p. 14); its guns and wagons behind it, on the road (ours) */
    { kind: 'stander', at: Array.from({ length: 52 }, (_, r) => [0, 1, 2, 3].map((f): [number, number, number] =>
        [Math.round((-44 + r * 1.05 + (f % 2) * 0.18) * 100) / 100, Math.round((24.3 + f * 0.85) * 100) / 100, -90 + ((r * 7 + f * 13) % 9) - 4]))
        .flat().filter(([x, z]) => Math.hypot(x + 26, z - 21) > 1.3),
      note: once('Гвардия стоит на дороге колонной: велено переодеться в парадную форму.', 'Сержант гвардии А. Бургонь, с. 13—14, перевод редакции: гвардия поднялась на гору из «большого леса» около половины второго, первые кричали отставшим «Moscou! Moscou!», и пока смотрели на город, пришёл приказ «se mettre en grande tenue». Один очевидец. Колонна в четыре ряда и её место — наши.',
        at('bourgogne-1910', 'p. 13–14')) },
    { kind: 'cannon', at: [[-47.5, 28.0, 90], [-43.5, 28.2, 90], [-39.5, 28.0, 90]],
      note: ours('Пушки гвардии на дороге за колонной.', 'Наше допущение: при гвардии шла её артиллерия; сколько орудий и где они стояли, источники сцены не говорят.') },
    { kind: 'cart', at: [[-34.5, 28.1, 90], [-29.5, 28.3, 92], [-24.8, 28.1, 88]],
      note: ours('Повозки на дороге.', 'Наше допущение: за войсками шли зарядные ящики и обоз; места наши.') },
    { kind: 'horse', at: [[1.0, -7.2, 20]],
      note: once('Лошадь Наполеона: он сошёл с неё.', 'Наполеон «сошёл с лошади, рассматривал карту, и в зрительную трубу глядел на окрестности» — Михайловский-Данилевский, ч. 2, с. 323; масть и место лошади наши.',
        at('md-1840', 'ч. 2, с. 323')) },
    { kind: 'horse', at: [[-6.2, 12.2, 80], [-4.8, 13.8, 96], [-3.2, 15.2, 72], [-8.0, 14.6, 88]],
      note: ours('Лошади свиты.', 'Свита и конвой на горе — наше допущение: кто сопровождал Наполеона, источники сцены не перечисляют.') },
  ],
  people: [
    { id: 'napoleon', space: 'hill', dress: 'fr-guard-chasseur', pose: 'read', at: [5.55, -2.6], turn: facing([5.55, -2.6], [TABLE.x, TABLE.z]), height: 1.69,
      note: ours('Наполеон у походного стола, над картой.', KNOWN + 'Шляпа без галуна и мундир полковника конных егерей гвардии, изначально зелёный, с эполетами, шитыми золотом, — по записи Музея армии (Inv. 2809 PO, 4893 DEP). Спешился и рассматривал карту — Михайловский-Данилевский, с. 323; место у стола наше.',
        at('musee-napoleon', 'Inv. 2809 PO, 4893 DEP'), at('md-1840', 'ч. 2, с. 323')) },
    { id: 'general-1', space: 'hill', dress: 'fr-general', pose: 'talk', at: [6.9, -4.15], turn: facing([6.9, -4.15], [5.55, -2.6]), height: 1.74,
      note: ours('Генерал штаба говорит с императором.', STAFF + 'Поза наша.', STAFF_AT()) },
    { id: 'general-2', space: 'hill', dress: 'fr-general', pose: 'stand', at: [4.4, -4.2], turn: facing([4.4, -4.2], EAST), height: 1.78,
      note: ours('Генерал смотрит на город: оттуда ждут депутацию с ключами.', STAFF + 'Поза наша.', STAFF_AT()) },
    { id: 'general-3', space: 'hill', dress: 'fr-general', pose: 'stand', at: [7.9, -0.9], turn: facing([7.9, -0.9], EAST), height: 1.72,
      note: ours('Генерал у края вершины разглядывает дорогу к Дорогомиловской заставе.', STAFF + 'Поза наша.', STAFF_AT()) },
    { id: 'general-4', space: 'hill', dress: 'fr-general', pose: 'talk', at: [3.7, -1.1], turn: facing([3.7, -1.1], [4.4, -4.2]), height: 1.7,
      note: ours('Двое генералов переговариваются.', STAFF + 'Поза наша.', STAFF_AT()) },
    ...Array.from({ length: 8 }, (_, i) => ({
      id: `rank-1-${i + 1}`, space: 'hill', dress: 'fr-guard-grenadier' as const, pose: 'stand' as const, at: [0.4 + i * 1.25, -11.2] as [number, number],
      turn: -75 + ((i * 37) % 7) - 3, height: 1.74 + ((i * 13) % 5) * 0.02,
      note: ours(RANK_1_WHO[i]!, GUARD + 'Где стояла гвардия, не записано; чем занят каждый — наше допущение.', ...GUARD_AT()),
    })),
    ...Array.from({ length: 7 }, (_, i) => ({
      id: `rank-2-${i + 1}`, space: 'hill', dress: 'fr-guard-grenadier' as const, pose: 'stand' as const, at: [1.0 + i * 1.25, -12.45] as [number, number],
      turn: -75 + ((i * 29) % 7) - 3, height: 1.76 + ((i * 7) % 5) * 0.02,
      note: ours(RANK_2_WHO[i]!, GUARD + 'Где стояла гвардия, не записано; чем занят каждый — наше допущение.', ...GUARD_AT()),
    })),
    { id: 'sentry-1', space: 'hill', dress: 'fr-guard-grenadier', pose: 'stand', at: [9.8, -5.4], turn: facing([9.8, -5.4], EAST), height: 1.8,
      note: ours('Часовой у ставки: к столу с картой пускают только штаб.', GUARD + 'Караул у стола — наше допущение.', ...GUARD_AT()) },
    { id: 'sentry-2', space: 'hill', dress: 'fr-guard-grenadier', pose: 'stand', at: [12.6, -4.4], turn: facing([12.6, -4.4], EAST), height: 1.78,
      note: ours('Второй часовой стоит лицом к Москве, ружьё у ноги.', GUARD + 'Караул у стола — наше допущение.', ...GUARD_AT()) },
    { id: 'patrol', space: 'hill', dress: 'fr-guard-grenadier', pose: 'walk', at: [-12, 7.6], path: [[-12, 7.6], [12, 7.2]], height: 1.75,
      note: ours('Гренадер идёт дозором вдоль вершины.', GUARD + 'Сцена наша.', ...GUARD_AT()) },
    /* B-54: two grenadiers at the abandoned redoubt */
    { id: 'redoubt-1', space: 'redoubt', dress: 'fr-guard-grenadier', pose: 'stand', at: [-40.4, 1.4], turn: facing([-40.4, 1.4], [-80, 0]) + 4, height: 1.77,
      note: ours('Гренадер смотрит с недостроенного бруствера на запад, на Можайскую дорогу: по ней подходит армия.',
        GUARD + 'Передовые занимали вершины, чтобы найти русскую армию (Сегюр, т. II, с. 31); кто стоял у редута, не записано.', ...GUARD_AT(), at('segur-1826', 't. II, p. 31')) },
    { id: 'redoubt-2', space: 'redoubt', dress: 'fr-guard-grenadier', pose: 'walk', at: [-32.5, -8.5], path: [[-32.5, -8.5], [-31.5, 8.5]], height: 1.74,
      note: ours('Гренадер обходит брошенные работы: туры, фашины, колья разбивки.', GUARD + 'Сцена наша.', ...GUARD_AT()) },
  ],
  weather: { cover: 0.1, wind: { k: 0.4 },
    note: { ...yes('Ясный солнечный день.', at('segur-1826', 't. II, p. 31'), at('labaume-1814', 'p. 178')), basis: 'солнце — Сегюр и Лабом; ровный ветер — наше допущение.' } },
  gaps: [
    'Наполеон — по портретам Давида и Адама (см. «Облик +»). Генералы и гренадеры — фигуры эпохи, не портреты: лица у всех разные и ни с кого не списаны.',
    'Наполеон одет по записи Музея армии о мундире полковника конных егерей гвардии и шляпе русского похода; лацканы, обшлага и шитьё мундира запись не описывает — они наши.',
    'Генералы одеты по мундиру дивизионного генерала 1800 года из Музея армии: кто был со штабом на горе и в чём, источники не перечисляют.',
    'Лошадь Наполеона стоит рядом: по Михайловскому-Данилевскому, на горе он спешился (ч. 2, с. 323); её масть и место наши. Коня, на котором он ехал в тот день, источники сцены не описывают.',
    'Где стояли ставка, пушка и гвардия, никто не записал: стол, барабан, табурет, пушка, строй и палатки — наша расстановка.',
    'Ружья гренадер стоят в козлах у строя, пока те надевают парадную форму: так армия ставила ружья на привале (Лабом, с. 132; Сегюр, т. II, с. 403); сколько ружей в козлах, как они сцеплены (у верхнего кольца, штыки в ножнах на перевязях) и где стоят козлы — наше допущение.',
    'Москва на горизонте — по нашему расчёту пеленга и расстояния: Кремль и Новодевичий монастырь — схема, прочие церкви и дома — тип; число церквей Москвы 1812 года мы по источнику не сверили («тысяча колоколен» у Лабома — образ, не счёт).',
    'Москва-река, бульвары и сады на таком удалении не показаны; Воробьёвы горы стоят условной лесистой грядой.',
    'Холм поставлен приблизительно: координаты исследовательской базы не сверены с планом 1812 года.',
    'Картина В. В. Верещагина «Перед Москвой. В ожидании депутации бояр»: изображения в открытой лицензии мы не нашли — кнопки «Открыть картину» здесь нет.',
  ],
};
