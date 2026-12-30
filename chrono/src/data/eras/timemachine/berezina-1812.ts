/* Березина у Студянки, 16 (28) ноября 1812 года, около двух часов дня: третий день переправы. На левом берегу у въезда на мост для
   артиллерии и обозов — толпа отставших, повозки, лошади; понтонёры генерала Эбле в ледяной воде у козел; на высотах за Студянкой
   корпус Виктора держит русских, и русские ядра долетают до моста.

   Что держит сцену. А. И. Михайловский-Данилевский, «Описание Отечественной войны 1812 года», ч. 4 (1840), с. 157–180 и план № 93
   «План сражения при Стахове и Студянке» (вклейка после с. 169): Властов «против праваго фланга Виктора подвез 12 орудий и открыл
   из них огонь по мосту на Березине» (с. 174, сверено по снимку листа), «Темнота вечера прекратила сражение» (с. 175), мосты
   жгут утром 17 (29) ноября (с. 178). М. И. Богданович, «История Отечественной войны 1812 года», т. 3 (1860): река у Студянки
   «шириною от тридцати до тридцати пяти сажень» (с. 255), от дождей и оттепели — до пятидесяти, глубиной местами до шести футов;
   два моста «в расстоянии около двухсот сажен один от другого», правый для пехоты и конницы, левый, «более прочный», и для
   артиллерии с обозами (с. 264–265); деревня — на склоне левого берега, «в полутораста шагах от реки» (с. 255); мороз с 12 (24)
   ноября, лёд по реке не останавливался (с. 254). Ф.-П. де Сегюр, адъютант Наполеона (1826, t. II, p. 321–322, 340–341):
   понтонёры «plongés dans les flots jusqu'à la bouche», крюки, откованные из шин брошенных колёс, толпа у моста, деревня, разобранная
   на костры. Облик — акварель очевидца, вюртембергского офицера Х. фон Мартенса «Übergang über die Beresina», 28 ноября 1812 года
   (Штутгарт, J 56 Bü 5; Europeana, CC BY 3.0): снег лежит, небо серое, по реке лёд, два моста на козлах, люди в воде.

   Сдержанно: ни ран, ни тел вблизи; давка — плотная толпа и брошенные повозки, трагедия — словами очевидцев. Где именно стояли мосты,
   сколько было козел, как стояли повозки и люди — наше, с основанием в каждой записи. */

import type { FabricPart, RoomScene, Sourced, SkylineItem, Wears } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

const MD = (pages: string) => at('md-1840-4', `ч. 4, с. ${pages}`);
const PLAN = () => at('md-1840-4', 'ч. 4, план № 93 «План сражения при Стахове и Студянке» (вклейка после с. 169)');
const BGD = (pages: string) => at('bogd-1860-3', `т. 3, с. ${pages}`);
const SEG = (pages: string) => at('segur-1826', `t. II, p. ${pages}`);
const MARTENS = () => at('europeana-martens-berezina', 'Hauptstaatsarchiv Stuttgart, J 56 Bü 5; надпись на листе', 'V');
const FIGURE = 'Фигура эпохи, не портрет: лицо своё, ни с кого не списано. ';

/* ———— the ground (x east, z south; the Berezina runs from north to south, the left bank to the east) ———— */
const D2R = Math.PI / 180;
/** the river at Studyanka, swollen to fifty sazhens (Bogdanovich, p. 264–265): 50 × 2,1336 m */
const W = 106.7;
const WATER = -0.9;                       // the water a little under the low left bank (ours)
const BED = -2.7;                         // «глубина во многих местах до шести футов» (с. 265): 6 ft ≈ 1,83 m under the water
/** the two bridges, «в расстоянии около двух сот саженей»: the left one (for the guns and the wagons) here, the right one upstream */
const SOUTH = 0, NORTH = -426.7;
const DECK = -0.07;                       // the deck's boards flush with the bank, some ninety centimetres over the water (ours), so that one walks onto it
const SPAN = 4.6;                         // between the trestles (ours: some two dozen trestles over fifty sazhens)
/** the Russian battery's crown on the heights beyond the stream (plan № 93): its middle and the height of its ground */
const BAT = { x: 520, z: 1090, y: 5.8 };
/** the rises of the ground (ours, by the hachures of plan № 93): Studyanka's slope up from the river, and the heights beyond the stream
 *  where Vlastov's battery stood, a little lower than the battery's own crown */
const MOUNDS = [{ x: 300, z: -80, w: 440, h: 16, d: 900 }, { x: 520, z: 1050, w: 700, h: 5.6, d: 520 }];
/** the height of the snow at (x, z) as the mounds are drawn (fabric.ts, moundGeometry: the cosine and its lumps), a little low, so that
 *  what stands on a slope never floats over it */
function ground(x: number, z: number): number {
  let y = 0;
  for (const m of MOUNDS) {
    const u = (x - m.x) / (m.w / 2), v = (z - m.z) / (m.d / 2), r = Math.hypot(u, v);
    if (r >= 1) continue;
    const a = Math.atan2(v, u), lump = 1 + 0.07 * Math.sin(3 * a + 1.3) * Math.sin(Math.PI * r) + 0.04 * Math.sin(7 * a + 0.4) * Math.sin(Math.PI * r);
    y = Math.max(y, m.h * lump * (0.5 + 0.5 * Math.cos(Math.PI * r)));
  }
  return Math.round(Math.max(0, y - 0.05) * 100) / 100;
}
/** a place on the ground with its height, for what the scene scatters */
const onGround = ([x, z, t]: [number, number, number]): [number, number, number, number] => [x, z, t, ground(x, z)];
/** where the eye comes down: in the press at the bridge's head, among those who wait their turn; a few paces ahead the gunner with the
 *  child he took from the water and the soldiers at the sledge (the small stories, data/stories/berezina-1812.ts), beyond them the jam on
 *  the deck and the pontonniers in the water, the right bank's forest */
const EYE = { x: 12.5, z: 24.5 }, AIM = { x: -20, z: -12 };
const SNOW = 0xe9ecef, TRODDEN = 0xc9c4ba, DUNG = 0x8a7d6c;

function stream(seed: number): () => number {
  let a = seed;
  return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; };
}
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: FabricPart['material'], more: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...more });

/* the ruts: two to a track, a wagon's breadth apart, from the bridge's head out to the road and over the fields */
const RUTS: FabricPart[] = ([[1.3, SOUTH, 40, SOUTH], [1.3, SOUTH + 1.4, 22, SOUTH + 6], [1.3, SOUTH - 1.4, 22, SOUTH - 7], [6, SOUTH + 3, 30, SOUTH + 26], [14, SOUTH + 1, 40, SOUTH + 14], [14, SOUTH - 1, 40, SOUTH - 12], [40, SOUTH, 66, SOUTH - 6],
  [40, SOUTH + 14, 58, SOUTH + 30], [40, SOUTH - 12, 62, SOUTH - 30]] as [number, number, number, number][]).flatMap(([x0, z0, x1, z1]) => {
  const len = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / len, uz = (z1 - z0) / len, turn = (-Math.atan2(z1 - z0, x1 - x0) * 180) / Math.PI;
  return [-0.72, 0.72].map((o) => box((x0 + x1) / 2 - uz * o, -0.01, (z0 + z1) / 2 + ux * o, len, 0.035, 0.28, 'earth', { tint: DUNG, turn }));
});

/* the mud of the bridge's head: two days of feet, hooves and wheels have trodden the snow into a brown slush down to the earth (ours) */
const MUD: FabricPart[] = [
  { kind: 'dome', at: [11, -0.06, SOUTH + 5], size: [46, 0.1, 58], material: 'earth', tint: 0x948674 },
  { kind: 'dome', at: [4, -0.03, SOUTH], size: [11, 0.06, 14], material: 'earth', tint: 0x6f6355 },
  ...Array.from({ length: 30 }, (_, i): FabricPart => {
    const R = stream(700 + i), w = 1.2 + R() * 3, x = 1.2 + w / 2 + R() * 22, z = -14 + R() * 44;
    return { kind: 'dome', at: [Math.round(x * 10) / 10, -0.025, Math.round(z * 10) / 10], size: [w, 0.06, w * (0.4 + R() * 0.5)], material: i % 4 ? 'earth' : 'snow',
      tint: i % 4 ? [0x7a6c5c, 0x8c7e6c, 0x6a5e50][i % 3]! : 0xc9c1b4, turn: Math.round(R() * 180) };
  }),
];
/* muskets dropped in the mud: the stragglers went «sans armes» (Ségur, t. II, p. 316); where each lies is ours */
const MUSKETS: FabricPart[] = Array.from({ length: 16 }, (_, i) => {
  const R = stream(800 + i), x = 2.5 + R() * 24, z = -13 + R() * 43, turn = Math.round(R() * 180), c = Math.cos(turn * D2R), d = Math.sin(turn * D2R);
  return [box(x, 0.0, z, 1.46, 0.05, 0.055, 'timber', { tint: 0x4a3426, turn }), box(x - c * 0.25, 0.05, z + d * 0.25, 1.05, 0.024, 0.024, 'iron', { tint: 0x3a3a3c, turn })];
}).flat();
/* carts gone over at the bridge's head, their shafts in the mud (ours: «chariots» in the mass at the bridges' entrance, Ségur, t. II, p. 340) */
const OVER: FabricPart[] = ([[18, 9, 30], [11, -12, 120], [26, -4, 70], [20, 27, 160]] as [number, number, number][]).flatMap(([x, z, turn]) => [
  box(x, 0.35, z, 2.6, 0.55, 1.15, 'board', { tint: 0x6a5642, soiled: 0.6, turn, roll: 68 }),
  box(x + 1.9 * Math.cos(turn * D2R), 0.04, z - 1.9 * Math.sin(turn * D2R), 2.4, 0.07, 0.08, 'timber', { tint: 0x4e4032, turn: turn + 8 }),
  box(x + 1.9 * Math.cos(turn * D2R) + 0.4 * Math.sin(turn * D2R), 0.04, z - 1.9 * Math.sin(turn * D2R) + 0.4 * Math.cos(turn * D2R), 2.4, 0.07, 0.08, 'timber', { tint: 0x4e4032, turn: turn - 6 }),
]);
/* slush and dung where the crowd and the horses have stood longest about the bridge's head (ours) */
const SLUSH: FabricPart[] = Array.from({ length: 22 }, (_, i) => {
  const R = stream(400 + i), w = 1.4 + R() * 2.4, x = w / 2 + 0.6 + R() * 34, z = (R() - 0.5) * 44;
  return { kind: 'dome', at: [Math.round(x * 10) / 10, -0.03, Math.round(z * 10) / 10], size: [w, 0.05, w * (0.45 + R() * 0.45)], material: 'snow', tint: i % 3 ? 0xd0cac0 : 0xc0b6a8, turn: Math.round(R() * 180) } as FabricPart;
});

/** a bridge on trestles from the left bank (x 0) to the right (x −W): legs from the bed to the deck, a cap, two braces, the deck of
 *  boards; `width` across, `z` its axis */
function bridge(z: number, width: number, seed: number): FabricPart[] {
  const R = stream(seed), out: FabricPart[] = [];
  const n = Math.round(W / SPAN);
  for (let i = 1; i < n; i++) {
    const x = -i * (W / n) + (R() - 0.5) * 0.4, lean = (R() - 0.5) * 3;
    for (const s of [-1, 1]) {
      const zz = z + s * (width / 2 - 0.15);
      out.push(box(x, BED, zz, 0.24, DECK - 0.12 - BED, 0.24, 'timber', { turn: lean, tint: 0x5a4a38 }));
    }
    out.push(box(x, DECK - 0.24, z, 0.26, 0.2, width + 0.3, 'timber', { tint: 0x4e4032 }));
    out.push(box(x, WATER + 0.35, z, 0.12, 0.12, width - 0.2, 'timber', { tint: 0x4a3c2e }));
  }
  /* the stringers and the deck: boards across, not quite even */
  for (const s of [-1, 0, 1]) out.push(box(-W / 2, DECK - 0.08, z + s * (width / 2 - 0.4), W + 2, 0.12, 0.2, 'timber', { tint: 0x4e4032 }));
  for (let x = 1; x > -W - 1; x -= 0.9) out.push(box(x - 0.4, DECK + 0.02, z + (R() - 0.5) * 0.08, 0.82, 0.07, width, 'board', { tint: 0x7a6650, soiled: 0.5, turn: (R() - 0.5) * 2 }));
  return out;
}

/* ice on the water, drifting: «лед, тронувшийся по реке, не останавливался» (Bogdanovich, p. 254); floes piled at the trestles */
const R0 = stream(1812);
const FLOES: FabricPart[] = Array.from({ length: 150 }, (_, i) => {
  const near = i < 40, z = near ? (R0() < 0.5 ? SOUTH : NORTH) + (R0() - 0.6) * 8 : -900 + R0() * 1800, x = -2 - R0() * (W - 4);
  const s = near ? 1 + R0() * 2.4 : 1.4 + R0() * 4.5;
  return box(x, WATER - 0.05, z, s * (0.7 + R0() * 0.6), 0.14, s * (0.6 + R0() * 0.5), 'ice', { turn: R0() * 180, tint: 0xdde6ea });
});

/* Studyanka: «лежит на склоне левого берега, в полутораста шагах от реки» (Bogdanovich, p. 255) — its log houses taken down for the
   bridges (MD, p. 158) and for the fires (Ségur, p. 341): of most only the lower rounds of logs are left, and the stoves */
const R1 = stream(29);
const HUTS = Array.from({ length: 16 }, (_, i) => ({ x: 112 + (i % 4) * 16 + R1() * 6, z: -70 + Math.floor(i / 4) * 22 + R1() * 6, turn: 90 + (R1() - 0.5) * 10, left: R1() }));
const HUT_PARTS: FabricPart[] = HUTS.flatMap((h) => {
  const rounds = h.left < 0.3 ? 2 : h.left < 0.75 ? 4 : 9, y = ground(h.x, h.z) - 0.1;
  const parts: FabricPart[] = [box(h.x, y, h.z, 5.6, rounds * 0.24, 5.0, 'log', { turn: h.turn, soiled: 0.6 })];
  if (rounds < 9) parts.push(box(h.x + 1.2, y, h.z + 0.8, 1.4, 1.6, 1.6, 'brick', { tint: 0x8a6a58, soiled: 0.8, turn: h.turn }));
  else parts.push({ kind: 'gable', at: [h.x, y + rounds * 0.24, h.z], size: [5.8, 2.0, 5.2], turn: h.turn, material: 'snow', tint: SNOW });
  return parts;
});

/** H-42: a peasant's sledge of poles with straw in it, headed for the bridge: the officer and the soldier of the story pull it (Ségur, p. 349–350); its make is ours */
const SLEDGE: FabricPart[] = [
  ...[-0.34, 0.34].flatMap((s) => [box(10.35, 0, 15.4 + s, 2.1, 0.07, 0.07, 'timber', { tint: 0x5e4c3a }), box(9.25, 0.04, 15.4 + s, 0.16, 0.2, 0.07, 'timber', { tint: 0x5e4c3a }),
    ...[-0.6, 0.1, 0.8].map((x) => box(10.35 + x, 0.06, 15.4 + s, 0.06, 0.2, 0.06, 'timber', { tint: 0x5e4c3a }))]),
  ...[-0.6, 0.1, 0.8].map((x) => box(10.35 + x, 0.25, 15.4, 0.08, 0.05, 0.84, 'timber', { tint: 0x6a5844 })),
  ...[-0.28, 0, 0.28].map((s) => box(10.4, 0.3, 15.4 + s, 1.9, 0.03, 0.22, 'board', { tint: 0x7a6650, soiled: 0.5 })),
  { kind: 'dome', at: [10.5, 0.32, 15.4], size: [1.5, 0.16, 0.8], material: 'thatch', tint: 0xb09a68 },
];

const fabric: FabricPart[] = [
  /* the left bank: the low meadow by the river, then the slope up to the heights; the right bank: the frozen marsh, the forest */
  box(600, -0.4, 100, 1200, 0.4, 3200, 'snow', { tint: SNOW }),
  ...MOUNDS.map((m): FabricPart => ({ kind: 'mound', at: [m.x, 0, m.z], size: [m.w, m.h, m.d], material: 'snow', tint: SNOW })),
  box(-W - 600, -0.6, 100, 1200, 0.4, 3200, 'snow', { tint: 0xe4e7e6 }),
  box(-W / 2, BED - 0.4, 100, W + 4, 0.4, 3200, 'earth', { tint: 0x4a4338 }),
  /* the bank itself: a low step of trodden snow and mud down to the water at the bridges' heads */
  box(1.5, WATER, SOUTH, 3, -WATER - 0.02, 34, 'earth', { tint: DUNG }),
  box(1.5, WATER, NORTH, 3, -WATER - 0.02, 24, 'earth', { tint: DUNG }),
  box(-W - 1.5, WATER, SOUTH, 3, -WATER - 0.22, 14, 'earth', { tint: DUNG }),
  box(-W - 1.5, WATER, NORTH, 3, -WATER - 0.22, 14, 'earth', { tint: DUNG }),
  /* the trodden ground before the bridge for the guns and the wagons, and the track to it from the slope */
  box(20, -0.02, SOUTH, 40, 0.03, 46, 'snow', { tint: TRODDEN }),
  box(70, -0.02, SOUTH - 14, 70, 0.03, 18, 'snow', { tint: TRODDEN, turn: 12 }),
  box(16, -0.02, NORTH, 30, 0.03, 30, 'snow', { tint: TRODDEN }),
  /* the wheels' ruts in the trodden snow, from the road and the fields to the deck (ours: where each wheel ran) */
  ...RUTS,
  ...SLEDGE,
  ...SLUSH,
  ...MUD,
  ...MUSKETS,
  ...OVER,
  ...bridge(SOUTH, 4.2, 7),
  ...bridge(NORTH, 3.4, 11),
  /* B-66: the broken bays of the bridge for the wagons, mended in the night (Bogdanovich, p. 268–270): new boards lie paler */
  box(-38, DECK + 0.03, SOUTH, 5.4, 0.08, 4.2, 'board', { tint: 0xa88c68 }),
  box(-61, DECK + 0.03, SOUTH, 4.6, 0.08, 4.2, 'board', { tint: 0xa88c68 }),
  ...FLOES,
  ...HUT_PARTS,
  /* the battery's crown on the heights: trodden snow, the guns' wheels have cut it (ours) */
  box(BAT.x, 0, BAT.z, 72, BAT.y, 50, 'snow', { tint: SNOW }),
  box(BAT.x, BAT.y - 0.02, BAT.z - 6, 64, 0.03, 10, 'snow', { tint: TRODDEN }),
];

/* ———— the country seen: the plan № 93 read off the scan (10,1 m a pixel, north up), Studyanka at its village ———— */
const SKY: SkylineItem[] = [
  { type: 'ground', bearing: [0, 359.9], distance: [1300, 3200], base: 0, tint: 0xdfe3e4 },
  { type: 'ground', bearing: [0, 359.9], distance: [3200, 30000], base: 0, tint: 0xc8ccca },
  /* the forest on the right bank, through which the road to Zembin runs, and the woods about the heights on the left */
  { type: 'hills', bearing: [190, 340], distance: 2200, base: 0, height: [18, 30], seed: 21 },
  { type: 'hills', bearing: [60, 150], distance: 3000, base: 0, height: [20, 34], seed: 23 },
  /* Brili across the river, the hamlet of Zanivki in the wood, Veselovo upstream, Bychi to the south-east (the plan's places) */
  { type: 'town', bearing: [282, 290], distance: [1300, 1500], base: 0, count: 14, seed: 41, height: [3, 5] },
  { type: 'town', bearing: [236, 243], distance: [1600, 1800], base: 0, count: 6, seed: 43, height: [3, 5] },
  { type: 'town', bearing: [8, 13], distance: [4300, 4600], base: 0, count: 10, seed: 47, height: [3, 5] },
  { type: 'town', bearing: [133, 139], distance: [3600, 3800], base: 0, count: 8, seed: 53, height: [3, 5] },
];

/* ———— the crowd ———— */
const R2 = stream(77);
/* where the small stories are told (data/stories/berezina-1812.ts: the child, the sledge, the officer on the crate): the crowd leaves
   them room; and a little room ahead of the eye, so that the first look reaches them */
const STORY_SPOTS: [number, number, number][] = [[8.35, 20.3, 2.2], [10.1, 15.4, 2.4], [9.0, 10.6, 2.2]];
const clear = (x: number, z: number, r: number): boolean => Math.hypot(x - EYE.x, z - EYE.z) > Math.max(r, 1.4)
  && STORY_SPOTS.every(([sx, sz, sr]) => Math.hypot(x - sx, z - sz) > sr)
  && !(Math.hypot(x - EYE.x, z - EYE.z) < 5 && Math.abs(Math.atan2(z - EYE.z, x - EYE.x) - Math.atan2(AIM.z - EYE.z, AIM.x - EYE.x)) < 0.3);
/* the throng at the bridge's head: «все пространство между Студянкою и берегом покрылось ими» (Bogdanovich, p. 270); a lane is kept
   to the deck by the guards (Ségur, p. 340) */
const THRONG: [number, number, number][] = [];
for (let i = 0; i < 260; i++) {
  const x = 4 + Math.pow(R2(), 0.8) * 70, z = (R2() - 0.5) * (20 + x * 0.9);
  if (x < 14 && Math.abs(z - SOUTH) < 3.2) continue;          // the lane to the deck
  if (!clear(x, z, 1.4)) continue;          // where the eye comes down, and the people nearest it
  THRONG.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(facing([x, z], [0, SOUTH]) + (R2() - 0.5) * 50)]);
}
/* the jam on the bridge for the wagons: when Vlastov's balls fell on it, «в средину столпившихся обозов… нельзя было подаваться ни
   взадъ ни впередъ» (Mikhailovsky-Danilevsky, p. 174): people stand packed between the wagons stuck on the deck */
const JAM_CARTS: [number, number, number][] = [[-14, SOUTH + 0.2, 90], [-31, SOUTH - 0.3, 92], [-52, SOUTH + 0.1, 88]];
/* six of the stragglers stand in the jam on the deck: the crowd on the deck is dressed like them, not like the pontonniers below */
const ON_DECK: [number, number][] = [[-5, SOUTH + 0.9], [-9.5, SOUTH - 0.8], [-21.5, SOUTH + 0.7], [-38.5, SOUTH - 0.9], [-44.5, SOUTH + 0.8], [-60, SOUTH - 0.6]];
const JAM: [number, number, number][] = [];
for (let x = -1.6; x > -64; x -= 0.62) {
  for (const side of [-1, 1]) {
    const z = SOUTH + side * (0.45 + R2() * 1.1);
    if (JAM_CARTS.some(([cx, cz]) => x > cx - 5 && x < cx + 3 && Math.abs(z - cz) < 1.0)) continue;   // the wagon and its horse
    if (R2() < 0.18 || ON_DECK.some(([dx, dz]) => Math.hypot(x - dx, z - dz) < 0.7)) continue;
    JAM.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(90 + (R2() - 0.5) * 50)]);
  }
}
/* the press spreads south of the lane over the meadow, round the eye and the stories (ours: Bogdanovich, p. 270 — the whole space covered) */
for (let i = 0; i < 70; i++) {
  const x = 2 + R2() * 22, z = 14 + R2() * 18;
  if (!clear(x, z, 1.5)) continue;
  THRONG.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(facing([x, z], [0, SOUTH]) + (R2() - 0.5) * 50)]);
}
/* and the press at the bridge's head on both sides of the lane the guards keep */
for (let i = 0; i < 110; i++) {
  const x = 2 + R2() * 14, side = R2() < 0.5 ? -1 : 1, z = SOUTH + side * (3.5 + Math.pow(R2(), 1.4) * 11);
  if (!clear(x, z, 1.4)) continue;
  THRONG.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(facing([x, z], [0, SOUTH]) + (R2() - 0.5) * 40)]);
}
const SITTING: [number, number, number][] = [];
const FIRES: [number, number, number][] = [];
for (let i = 0; i < 14; i++) {
  const x = 60 + R2() * 70, z = -90 + R2() * 150;
  FIRES.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(R2() * 360)]);
  for (let k = 0; k < 3; k++) {
    const a = R2() * Math.PI * 2;
    SITTING.push([Math.round((x + Math.cos(a) * 1.6) * 100) / 100, Math.round((z + Math.sin(a) * 1.6) * 100) / 100, Math.round(facing([x + Math.cos(a) * 1.6, z + Math.sin(a) * 1.6], [x, z]))]);
  }
}
/* wagons, carts and carriages, horses among them: «множество лошадей и повозок» (Bogdanovich, p. 270) */
const WAGONS: [number, number, number][] = Array.from({ length: 36 }, () => {
  const x = 16 + R2() * 90, z = -60 + R2() * 110;
  return [Math.round(x * 10) / 10, Math.round(z * 10) / 10, Math.round(facing([x, z], [0, SOUTH]) + (R2() - 0.5) * 60)] as [number, number, number];
}).filter(([x, z]) => !(x < 22 && Math.abs(z) < 6) && Math.hypot(x - EYE.x, z - EYE.z) > 6);
const HORSES: [number, number, number][] = WAGONS.slice(0, 22).map(([x, z, t]) => [Math.round((x - Math.sin(t * D2R) * 3.2) * 10) / 10, Math.round((z - Math.cos(t * D2R) * 3.2) * 10) / 10, t]);

/* H-42: round those of the small stories (data/stories/berezina-1812.ts) the throng stands back a step: everyone too near is moved out to the edge of the circle, none is left out */
const ROOM_FOR: [number, number, number][] = [[8.6, 20.2, 2.6], [9.9, 15.2, 3.0], [9.1, 10.8, 2.7]];
for (const p of THRONG) for (const [x, z, r] of ROOM_FOR) {
  const d = Math.hypot(p[0] - x, p[1] - z) || 0.01;
  if (d < r) { const k = (r + (d % 0.4)) / d; p[0] = Math.round(Math.max(1.6, x + (p[0] - x) * k) * 100) / 100; p[1] = Math.round((z + (p[1] - z) * k) * 100) / 100; }
}
/* the stragglers among the throng: «des spectres couverts de lambeaux, de pelisses de femmes, de morceaux de tapis, ou de sales manteaux
   roussis et troués par les feux» (Ségur, t. II, p. 316); the crowd about them is dressed like them (throng.ts) */
type Straggler = [number, number, 'stand' | 'walk' | 'talk' | 'carry', Wears, string];
const STRAGGLERS: Straggler[] = [
  [12, -4, 'walk', { coat: 'salop', color: 0x6a4a5a, hat: 'shawl', hatColor: 0x8a6a4a, hands: 'mittens', kit: 'off' }, 'Солдат в женском салопе пробирается к мосту.'],
  [16, 6, 'stand', { coat: 'shuba', color: 0x5a4632, fur: 0x3a2e24, hat: 'furcap', kit: 'off' }, 'Солдат в чужой шубе ждёт своей очереди.'],
  [20, -10, 'carry', { coat: 'overcoat', color: 0x4a4440, hat: 'kerchief', hatColor: 0x7a6a5a, kit: 'off' }, 'Солдат несёт узел с добром из Москвы.'],
  [24, 3, 'talk', { coat: 'overcoat', color: 0x3e3a36, hat: 'forage', kit: 'off', bound: ['head'] }, 'Раненый спрашивает, пропустят ли его на мост.'],
  [27, 12, 'stand', { coat: 'tulup', color: 0x8a7458, hat: 'bare', hands: 'mittens', kit: 'off' }, 'Солдат в крестьянском тулупе греет руки дыханием.'],
  [30, -2, 'walk', { coat: 'shuba', color: 0x4a3a2c, fur: 0x2e2620, hat: 'shawl', hatColor: 0x5a4a5a, kit: 'off' }, 'Солдат в шубе протискивается между повозками.'],
  [8.45, 11.35, 'stand', { coat: 'overcoat', color: 0x5a5048, hat: 'furcap', hands: 'mittens', kit: 'off' }, 'Старый солдат при больном офицере. Он не уходит.'],
  [18, 15, 'talk', { coat: 'salop', color: 0x4a5a6a, hat: 'kerchief', hatColor: 0xa08a6a, kit: 'off' }, 'Двое уговаривают третьего идти к мосту.'],
  [36, -12, 'stand', { coat: 'overcoat', color: 0x46403a, hat: 'forage', kit: 'off', bound: ['arm'] }, 'Раненый с подвязанной рукой ждёт у повозки.'],
  [10.05, 10.95, 'stand', { coat: 'tulup', color: 0x7a6650, hat: 'furcap', kit: 'off' }, 'Солдат остался при своём офицере.'],
  [8.65, 15.6, 'stand', { coat: 'shuba', color: 0x5e4a36, fur: 0x3a3028, hat: 'shawl', hatColor: 0x6a5a4a, kit: 'off' }, 'Солдат в чужой шубе впрягся в сани с раненым.'],
  [52, -6, 'carry', { coat: 'overcoat', color: 0x4e4842, hat: 'bare', hands: 'mittens', kit: 'off' }, 'Солдат несёт охапку досок от разобранной избы.'],
];
/* the pontonniers at the bridge for the wagons: in the water by the trestles of its first bays */
const BOX_BANK = { x: 3.6, z: SOUTH - 3.4, h: 0.62 };    // a tool box of the pontonniers by the bridge's head: the things on its lid
const PONTONNIERS: [number, number, number][] = [
  [-9.4, SOUTH - 2.6, 1.0], [-13.6, SOUTH + 2.6, 1.1], [-18.3, SOUTH - 2.5, 1.2], [-22.9, SOUTH + 2.7, 1.25],
  [-27.6, SOUTH - 2.6, 1.3], [-36.9, SOUTH + 2.6, 1.3], [-41.5, SOUTH - 2.7, 1.3], [-59.6, SOUTH + 2.6, 1.25],
];
const PONT_WHO = [
  'Понтонёр держит бревно у козел, пока товарищ вбивает скобу.', 'Понтонёр отталкивает льдину от ног козел.',
  'Понтонёр по грудь в воде подаёт доску наверх.', 'Понтонёр выпрямляет покосившуюся ногу козел.',
  'Понтонёр вбивает скобу в насадку козел.', 'Понтонёр держится за козлы: вода ледяная.',
  'Понтонёр подтягивает верёвку от насадки к берегу.', 'Понтонёр у починенного пролёта проверяет доски.',
];
const PONT_NOTE = 'Понтонёры «бросались между льдин в воду по грудь, работали день и ночь» — Богданович, т. 3, с. 265; «plongés dans les flots jusqu\'à la bouche» — Сегюр, t. II, p. 322. ' +
  'Что было на них в воде, источники не говорят: рубахи и тёмные штаны — наше. Чем занят каждый — наше.';

/* ———— the Russian battery: Vlastov «против праваго фланга Виктора подвез 12 орудий и открыл из них огонь по мосту» (МД, с. 174);
   on plan № 93 the Russian guns stand beyond the stream some 1,2 km south-south-east of Studyanka, on the heights by the river ———— */
const GUNS: [number, number, number][] = Array.from({ length: 12 }, (_, i) => {
  const x = BAT.x - 27.5 + i * 5, z = BAT.z - 8 + Math.abs(i - 5.5) * 0.6;
  return [x, z, Math.round(facing([x, z], [0, SOUTH]))] as [number, number, number];
});
/* Z-9. Переносимые вещи заданы в мировых координатах. У ящика
   (streets.ts, crate) крышка на 60 см выше площадки батареи.
   Допущение. Пальник и труба лежат вдоль сторон плана. */
const BOX = { x: BAT.x + 3.2, z: BAT.z + 2.6, top: BAT.y + 0.6, turn: 4 };
const onLid = (side: number, rest: number): [number, number, number] => {
  const angle = BOX.turn * Math.PI / 180;
  return [BOX.x + side * Math.cos(angle), BOX.top + rest, BOX.z - side * Math.sin(angle)];
};
/* what a morning of firing leaves about the guns: trodden snow round each, the ruts of the limbers back to the teams (ours) */
const fwd = (t: number): [number, number] => [-Math.sin(t * D2R), -Math.cos(t * D2R)];
const BATTERY_GROUND: FabricPart[] = GUNS.flatMap(([x, z, t]) => {
  const [fx, fz] = fwd(t);
  return [
    { kind: 'dome', at: [x - fx * 1.5, BAT.y - 0.03, z - fz * 1.5], size: [6.5, 0.06, 9], material: 'snow', tint: 0xc0b8ab, turn: t } as FabricPart,
    /* the wheels went back and forth over the same ground: short broken ruts, pale where the snow is pressed, not a rail */
    ...[-0.75, 0.75].flatMap((o, k) => [5.2, 8.4, 11.8].map((back, j): FabricPart => {
      const w = 0.09 * Math.sin(j * 2.3 + k + x * 0.1);
      return box(x - fx * back + fz * (o + w), BAT.y - 0.012, z - fz * back - fx * (o + w), 0.2, 0.034, 2.6 + 0.4 * j, 'snow', { tint: 0xb3a896, turn: t + 3 * Math.sin(j + k * 1.7 + z) });
    })),
  ];
});
/* the gun crews beyond the one figure at each gun: numbers at the muzzle, the wheels, the trail and the ammunition box behind; how many
   to a gun and where each stands is ours */
const CREWS: [number, number, number, number][] = GUNS.flatMap(([x, z, t], i) => {
  const [fx, fz] = fwd(t), side = i % 2 ? 1 : -1;
  return ([[1.6, -0.9 * side], [0.2, 1.5], [0.2, -1.5], [-2.9, 0.4], [-4.6, -0.6]] as [number, number][]).map(([f, o]): [number, number, number, number] =>
    [Math.round((x + fx * f - fz * o) * 100) / 100, Math.round((z + fz * f + fx * o) * 100) / 100, Math.round(t + (f < 0 ? 0 : o > 0 ? 25 : -25)), BAT.y]);
});
const AMMO: [number, number, number, number][] = GUNS.map(([x, z, t]) => { const [fx, fz] = fwd(t); return [Math.round((x - fx * 6.5) * 100) / 100, Math.round((z - fz * 6.5) * 100) / 100, t, BAT.y]; });      // an ammunition box behind the guns: the things on its lid
fabric.push(...BATTERY_GROUND);
const GUN_WHO = ['Канонир наводит орудие на мост.', 'Канонир подаёт заряд.', 'Канонир прибивает заряд банником.', 'Канонир держит пальник.',
  'Канонир смотрит, куда легло ядро.', 'Канонир откатывает орудие на место.'];
const GUNNER = FIGURE + 'Мундиров полевой пешей артиллерии у фигур пока нет: канониры одеты по листу Висковатова для гвардейской конной артиллерии (ч. 16, рис. 2189). ';
/* Victor's lines before Studyanka facing south, and the Russian lines beyond the stream facing north (plan № 93): a crowd far off */
const R3 = stream(93);
const LINES_FR: [number, number, number][] = [], LINES_RU: [number, number, number][] = [];
for (const [x0, z0, n] of [[150, 330, 40], [260, 360, 40], [380, 380, 36]] as [number, number, number][])
  for (let i = 0; i < n; i++) LINES_FR.push([x0 + (i % 20) * 1.1, z0 + Math.floor(i / 20) * 1.4 + R3() * 0.3, 180 + Math.round((R3() - 0.5) * 8)]);
for (const [x0, z0, n] of [[200, 820, 40], [330, 800, 40], [440, 830, 36]] as [number, number, number][])
  for (let i = 0; i < n; i++) LINES_RU.push([x0 + (i % 20) * 1.1, z0 + Math.floor(i / 20) * 1.4 + R3() * 0.3, Math.round((R3() - 0.5) * 8)]);

export const berezina1812: RoomScene = {
  schemaVersion: '2.35',
  id: 'berezina-1812',
  place: 'Студянка на Березине',
  title: 'Березина: у моста под Студянкой',
  year: 1812,
  date: '1812-11-28',
  hour: 14,
  lat: 54.33,
  lng: 28.35,
  north: 0,
  calendar: 'julian',
  dateLine: '16 (28) ноября 1812 года, день',
  person: { name: 'Ж.-Б. Эбле', life: 'генерал, начальник понтонёров Великой армии' },
  lede: yes('16 (28) ноября 1812 года. Третий день переправы. С высот бьют русские пушки, у моста давка, понтонёры Эбле стоят в ледяной воде.',
    MD('174'), SEG('322, 340')),
  spaces: [
    { id: 'bank', name: 'У моста для обозов', kind: 'yard', bounds: [-70, 90, -70, 70], ceiling: 40,
      blocks: [[-70, 1.2, -70, SOUTH - 2.2], [-70, 1.2, SOUTH + 2.2, 70], [BOX_BANK.x - 0.5, BOX_BANK.x + 0.5, BOX_BANK.z - 0.4, BOX_BANK.z + 0.4]],
      /* Z-9. Допущение. С кромки у понтонёров виден ящик со скобами, дальше
         идём вдоль берега. EYE и AIM выше оставлены для расстановки толпы. */
      eye: [1.8, 1.7, -6.25], aim: [1.3, 0.42, SOUTH], fov: 54, doors: [{ to: 'battery', at: [60, 44], label: 'К русской батарее Властова' }] },
    /* the Russian side: Vlastov's battery on the heights beyond the stream, its guns laid on the bridge */
    { id: 'battery', name: 'Батарея Властова', kind: 'yard', bounds: [BAT.x - 34, BAT.x + 34, BAT.z - 22, BAT.z + 22], ceiling: 40, floor: BAT.y,
      blocks: [[BOX.x - 0.55, BOX.x + 0.55, BOX.z - 0.4, BOX.z + 0.4]],
      /* Z-9. Допущение. Проход к орудиям между планом слева и Властовым справа. */
      eye: [BAT.x + 6.9, BAT.y + 1.7, BAT.z + 4.8], aim: [BAT.x + 1, BAT.y + 0.44, BAT.z - 1], fov: 50, doors: [{ to: 'bank', at: [BAT.x + 30, BAT.z + 18], label: 'К мосту под Студянкой' }] },
  ],
  fabric: {
    parts: fabric,
    features: [{ kind: 'skyline', id: 'berezina-1812', proxy: 900, visibility: 3800, items: SKY }],
    measure: yes('Березина у Студянки разлилась от дождей и оттепели до пятидесяти сажен, глубиной местами до шести футов; по ней идёт лёд.',
      BGD('254, 264–265')),
    reconstructed: [
      'Река, берега и склон — по плану № 93 (Михайловский-Данилевский, ч. 4) и Богдановичу (т. 3, с. 255, 264–265): ширина реки, расстояние между мостами и место деревни — по ним; высота берега, уклон склона и лес — наши.',
      'Мосты на козлах — по типу: Сегюр пишет, что козлы строили из брёвен польских изб (t. II, p. 321). Число козел, ширина настила и его доски — наши; светлые доски — пролёты, починенные ночью (Богданович, т. 3, с. 268, 270).',
      'Студянка разобрана: брёвна пошли на мосты (Михайловский-Данилевский, с. 158) и на костры (Сегюр, t. II, p. 341). Сколько изб и что от них осталось — наше.',
      'Снег на земле, серое небо и лёд на реке — по акварели Х. фон Мартенса, датированной 28 ноября 1812 года (Штутгарт, J 56 Bü 5), которую мы видели в миниатюре 400 пикселей.',
      'Толпа, повозки, лошади и костры расставлены нами: сколько людей стояло у моста в этот час, не записано.',
      'Брили, Занивки, Веселово и Быча поставлены по пеленгу и расстоянию с плана № 93; привязка плана к местности — приблизительная, до километра.',
    ],
  },
  items: [
    {
      id: 'crampon', name: 'Железная скоба', shape: 'ber-crampon', space: 'bank', at: [BOX_BANK.x - 0.18, BOX_BANK.h + 0.004, BOX_BANK.z + 0.06], turn: 20,
      lenses: ['science', 'history'], feel: 'metal',
      caption: yes('Эбле сберёг ящик с шинами от брошенных колёс и велел наковать из них скоб. «Он пожертвовал всем, чтобы сохранить это: оно спасло армию».',
        SEG('321–322')),
      detail: once('Сегюр: Эбле пришёл к Студянке 25 ноября в пять вечера с двумя походными кузницами, двумя повозками угля, шестью ящиками инструмента и гвоздей и несколькими ротами понтонёров.',
        'Ф.-П. де Сегюр, Histoire de Napoléon… (1826), t. II, p. 321, перевод редакции; у Богдановича то же: «две походные кузницы, две повозки, нагруженные углем, и шесть фур с гвоздями, железом и различными инструментами» (т. 3, с. 264).',
        SEG('321'), BGD('264')),
      action: { verb: 'Вбить скобу', done: 'Скоба держит брус', states: 2 },
    },
    {
      id: 'ball', name: 'Русское ядро', shape: 'mal-ball', space: 'bank', at: [12.4, 0, SOUTH + 7.6], turn: 0,
      lenses: ['history'], feel: 'metal',
      caption: yes('С высот за Студянкой русская батарея Властова бьёт по мосту: «наши ядра ложились на мост, в средину столпившихся обозов».',
        MD('174')),
      detail: yes('Властов «против праваго фланга Виктора подвез 12 орудий и открыл из них огонь по мосту на Березине». Чтобы облегчить переправу, Виктору надо было выиграть время и отдалить русскую батарею.',
        MD('174')),
    },
    {
      id: 'log', name: 'Бревно избы', shape: 'ber-log', space: 'bank', at: [24.2, 0, SOUTH + 16.4], turn: 64,
      lenses: ['history', 'society'], feel: 'wood',
      caption: yes('Ночью мосты были свободны, но отставшие не пошли: деревню Студянку разобрали на костры и остались у огня.',
        SEG('341')),
      detail: once('Сегюр: «В ночь с 27 на 28 беспорядок прекратился беспорядком обратным. Мосты опустели, деревня Студянка привлекла всех отставших; в одно мгновение её разобрали, она исчезла и обратилась в бесчисленные бивачные огни. Холод и голод удержали там этих несчастных».',
        'Ф.-П. де Сегюр, Histoire de Napoléon… (1826), t. II, p. 341, перевод редакции; брёвна на мосты — Михайловский-Данилевский, ч. 4, с. 158.',
        SEG('341'), MD('158')),
      action: { verb: 'Положить в огонь', done: 'Бревно горит', states: 2 },
    },
    {
      id: 'axe', name: 'Топор понтонёра', shape: 'ber-axe', space: 'bank', at: [BOX_BANK.x + 0.12, BOX_BANK.h + 0.004, BOX_BANK.z - 0.14], turn: -8,
      lenses: ['science', 'history'], feel: 'metal',
      caption: yes('Ещё в Смоленске Эбле велел каждому понтонёру взять с собой инструмент и несколько скоб: обоз понтонов сожгли в Орше.',
        SEG('321'), BGD('264')),
      detail: yes('Наполеон в Орше велел сжечь понтонный парк. Эбле сохранил две походные кузницы, две повозки угля и шесть фур с гвоздями, железом и инструментом: без них мостов бы не построили.',
        BGD('264')),
      action: { verb: 'Затесать брус', done: 'Брус затёсан', states: 2 },
    },
    {
      id: 'bread', name: 'Сухарь', shape: 'ber-bread', space: 'bank', at: [24.6, 0.004, SOUTH + 15.2], turn: 30,
      lenses: ['society', 'history'], feel: 'cloth',
      caption: yes('Безоружные и отставшие не шли к мостам: бродили по окрестностям, «надеясь найти где-либо кусок хлеба».',
        BGD('268')),
      detail: once('Для переправы безоружных и отставших «были сделаны чрезвычайные усилия, но ничто не могло побудить к дальнейшему походу этих несчастных».',
        'Богданович, т. 3, с. 268; хлеб на тряпице — наше.', BGD('268')),
      action: { verb: 'Разломить', done: 'Сухарь разломлен', states: 2 },
    },
    {
      id: 'sketchbook', name: 'Альбом офицера', shape: 'ber-sketchbook', space: 'bank', at: [BOX_BANK.x + 0.05, BOX_BANK.h + 0.004, BOX_BANK.z + 0.2], turn: 6,
      lenses: ['art', 'history'], feel: 'paper',
      caption: yes('Вюртембергский офицер Христиан фон Мартенс зарисовал переправу: два моста на козлах, лёд, снег. На листе — «28 Novembr 1812».',
        MARTENS()),
      detail: once('Акварель — лист альбома «Москва и отступление» (Штутгарт, J 56 Bü 5). Альбом в руках — наш: где Мартенс рисовал и стоял ли он у этого моста, не записано.',
        'Запись Europeana и миниатюра листа (400 × 251 пиксель); рисунок на листе альбома — наше впечатление от акварели, не копия.', MARTENS()),
      action: { verb: 'Перевернуть лист', done: 'Подпись под рисунком', states: 2 },
    },
    {
      id: 'spyglass', name: 'Подзорная труба', shape: 'pokl-spyglass', space: 'battery', at: onLid(0.28, 0.003), turn: BOX.turn + 90,
      lenses: ['history', 'science'], feel: 'metal',
      caption: yes('Отсюда видны мост и толпа у него: Властов подвёз 12 орудий против правого фланга Виктора и открыл огонь по мосту.',
        MD('174')),
      detail: yes('Виктор атаковал центр Властова, чтобы отдалить батарею; его поддержала батарея с правого берега. Подошёл Берг, «Французы не устояли», Виктор отошёл полукругом, имея мосты в тылу.',
        MD('174–175')),
      action: { verb: 'Посмотреть в трубу', done: 'Мост в трубе', states: 2 },
      sight: { at: [-30, 0.6, SOUTH], fov: 2.4, label: 'Мост для обозов у Студянки · около 1,3 км', from: [BOX.x + 0.6, BOX.z - 0.8] },
    },
    {
      id: 'linstock', name: 'Пальник', shape: 'mal-linstock', space: 'battery', at: onLid(-0.28, 0.0051), turn: BOX.turn + 90,
      lenses: ['science', 'history'], feel: 'wood',
      caption: ours('Пальник — древко с железной головкой, в ней тлеет фитиль. Им поджигали порох в запале орудия.',
        'Пальник и фитиль — по типу полевой артиллерии эпохи; в прочитанных источниках сцены не описаны.'),
      detail: yes('«Наши подвезли батарейную роту, открывшую жестокий огонь; под ее выстрелами выступили из резерва конница и пехота». Темнота вечера прекратила сражение.',
        MD('175')),
      action: { verb: 'Зажечь фитиль', done: 'Фитиль тлеет', states: 2 },
    },
    {
      id: 'plan', name: 'План переправы', shape: 'ber-plan', space: 'battery', at: onLid(0, 0.0005), turn: BOX.turn,
      lenses: ['history', 'science'], feel: 'paper',
      caption: ours('Лист — наша схема по плану № 93: Березина, Студянка и два моста, дорога на Зембин, Виктор, Витгенштейн, Чичагов у Стахова.',
        'План № 93 из атласа к ч. 4 Михайловского-Данилевского (лист 192 скана), упрощённо, не копия; места по пикселям скана, 10,1 м в пикселе.', PLAN()),
      detail: yes('На правом берегу у Стахова весь день дерутся в лесу: французы прикрывают путь на Зембин и «несколько десятков тысяч безоружных» на левом берегу.',
        MD('172')),
      action: { verb: 'Провести путь', done: 'Путь на Зембин', states: 2 },
    },
  ],
  quest: {
    title: 'Мост под Студянкой',
    steps: [
      { prompt: 'Мост держится на козлах в ледяной воде. Возьмите скобу у края настила: из чего её отковали?', need: { item: 'crampon', state: 1 },
        reveal: yes('Из шин брошенных колёс: Эбле вёз их на всякий случай. Понтонёры работали «по грудь» в воде между льдинами.', SEG('321–322'), BGD('265')) },
      { prompt: 'Почему на мосту давка? Найдите в снегу у въезда ядро.', need: { looked: 'ball' },
        reveal: yes('12 русских орудий бьют по мосту с высот; повозки сбились, и нельзя «подаваться ни взад, ни вперед».', MD('174')) },
      { prompt: 'Ночью мост был свободен. Подбросьте в огонь бревно: почему отставшие не перешли?', need: { item: 'log', state: 1 },
        reveal: once('Холод и голод держали их у костров разобранной деревни; переходить они бросились днём, все разом.',
          'Ф.-П. де Сегюр, Histoire de Napoléon… (1826), t. II, p. 340–341, перевод редакции.', SEG('340–341')) },
    ],
    finale: yes('Утром 17 (29) ноября, «в половине 9-го», на высотах у Студянки показались донские пики, и «мгновенно дано повеление зажечь мосты».', MD('178')),
  },
  eggs: [
    { id: 'martens', item: 'sketchbook', title: 'Тот же альбом',
      reveal: yes('В том же альбоме Мартенса — Петровский дворец, 7 октября 1812 года: «в котором Наполеон жил во время пожара».',
        at('europeana-martens', 'Hauptstaatsarchiv Stuttgart, J 56 Bü 5; надпись на листе', 'V')) },
    { id: 'six', item: 'crampon', title: '«Шести дней не хватит»',
      reveal: once('Эбле пересчитал повозки на берегу и сказал Наполеону: шести дней не хватит, чтобы все они прошли. Ней крикнул: «Так сжечь их тотчас!»',
        'Ф.-П. де Сегюр, Histoire de Napoléon… (1826), t. II, p. 340–341, перевод редакции; Бертье отговорил Наполеона.', SEG('340–341')) },
  ],
  horizon: {
    then: yes('Мосты начали строить 14 (26) ноября: около часа дня был готов правый, к четырём — левый, для артиллерии и обозов.',
      BGD('265–266')),
    today: {
      ...yes('Акварель Христиана фон Мартенса «Übergang über die Beresina», 28 ноября 1812 года, хранится в архиве Штутгарта.', MARTENS()),
      asof: '2026-12-24',
    },
    vector: {
      forecast: once('Эбле предупредил Наполеона: шести дней не хватит, чтобы обозы с берега прошли по мостам.',
        'Ф.-П. де Сегюр, Histoire de Napoléon… (1826), t. II, p. 340–341, перевод редакции.', SEG('340–341')),
      outcome: yes('Утром 17 (29) ноября мосты зажгли; многие остались на левом берегу.', MD('178')),
    },
  },
  sametime: [
    { id: 'borisov', date: '1812-11-28', place: 'Борисов',
      line: yes('Партизан Сеславин — Витгенштейну: «я город Борисов занял и открыл сообщение с армиею адмирала Чичагова».',
        at('doblest-1944', 'док. № 68, с. 111; ф. ВУА, д. 3488, л. 233')) },
    { id: 'petersburg', date: '1812-11-27', place: 'Петербург',
      line: yes('Крылов печатает басню «Ворона и Курица»: «Когда Смоленский Князь, / Противу дерзости искусством воружась…»',
        at('krylov-pss', 'т. 3, с. 10')) },
    { id: 'stakhov', date: '1812-11-28', place: 'Стахов',
      line: yes('На правом берегу у Стахова армии весь день дерутся в лесу стрелками: французы прикрывают путь на Зембин.', MD('172')) },
  ],
  sound: [
    { id: 'water', space: '*', gain: 0.35, note: ours('Вода и лёд у козел.', 'Лёд по реке — Богданович, т. 3, с. 254; звук синтезирован.', BGD('254')) },
    { id: 'crowd', space: '*', gain: 0.4, note: once('Гул толпы у моста.', 'Сегюр: от толпы поднимался «то глухой гул, то громкий крик» (t. II, p. 340, перевод редакции); звук синтезирован.', SEG('340')) },
    { id: 'wind', space: '*', gain: 0.25, note: ours('Ветер над рекой.', 'Ветер 16 (28) ноября не записан; звук синтезирован.') },
    { id: 'hammers', space: 'bank', gain: 0.2, note: ours('Топоры и молотки понтонёров.', 'Понтонёры чинили мосты — Богданович, т. 3, с. 268, 270; звук синтезирован.', BGD('268, 270')) },
  ],
  sources: [
    { id: 'md-1840-4', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. И. Михайловский-Данилевский', year: 1840,
      title: 'Описание Отечественной войны 1812 года, по высочайшему повелению сочиненное. Ч. 4. СПб., 1840 (гл. «Сражение у Студянки», с. 157–180; план № 93)',
      url: 'https://archive.org/details/opisanieotechestvennojvojny1812godapovy46',
      note: 'Страницы сверены по колонтитулам на изображениях листов скана (с. 174–175 — по снимку листа). Цитаты — в современной орфографии.' },
    { id: 'bogd-1860-3', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'М. И. Богданович', year: 1860,
      title: 'История Отечественной войны 1812 года, по достоверным источникам. Т. 3. СПб., 1860 (гл. о переправе через Березину, с. 253–283)',
      url: 'https://archive.org/details/istorijaotechestvennojvojny1812godapodo58',
      note: 'Страницы — по колонтитулам текстового слоя скана. Цитаты — в современной орфографии.' },
    { id: 'segur-1826', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Philippe-Paul de Ségur', year: 1826,
      title: 'Histoire de Napoléon et de la grande-armée pendant l\'année 1812. T. II. Paris: Baudouin frères, 1826 (кн. XI, гл. IV–VIII)',
      url: 'https://archive.org/details/histoiredenapo02sg',
      note: 'Сегюр — адъютант Наполеона в походе; книга написана после войны. Страницы — по колонтитулам текстового слоя. Цитаты — в переводе редакции.' },
    { id: 'europeana-martens-berezina', sourceType: 'archival_doc', host: 'library', authorOrInstitution: 'Landesarchiv Baden-Württemberg, Hauptstaatsarchiv Stuttgart; Europeana',
      title: 'Christian von Martens. «Übergang über die Beresina», Aquarell, 28.11.1812. Nachlass Familie von Martens, Bd. 2 «Moskau und der Rückzug». J 56 Bü 5 (CC BY 3.0)',
      url: 'https://www.europeana.eu/item/542/item_NVNFTG4KR6UFQJKQCX6VKSUMPQ32OBNG',
      note: 'Прочитана запись Europeana; изображение просмотрено в миниатюре Europeana (400 × 251 пиксель) 24 декабря 2026 года: надпись «Übergang über die Beresina», «28 Novembr», «1812» читается на листе.' },
    { id: 'doblest-1944', sourceType: 'archival_doc', host: 'library', authorOrInstitution: 'Главное архивное управление НКВД СССР (публикация документов военного архива)', year: 1944,
      title: 'О доблести и героизме русских солдат и офицеров / Под ред. Н. Коробкова. М.: Госполитиздат, 1944. Гл. IV: Отечественная война 1812 года',
      url: 'https://www.booksite.ru/fulltext/182541/text.pdf',
      note: 'Рапорт А. Н. Сеславина П. Х. Витгенштейну, 16 (28) ноября 1812 года, по записи исследовательской базы (data/research/v39, сверено дважды).' },
    { id: 'krylov-pss', sourceType: 'literary_work', host: 'academic_edition', authorOrInstitution: 'И. А. Крылов', year: 1946,
      title: 'Полное собрание сочинений. М.: Гос. изд-во худож. лит., 1945–1946. Т. 3: Басни. Стихотворения. Письма',
      url: 'https://rvb.ru/18vek/krylov/01text/vol3/01fables/040.htm',
      note: 'Басня «Ворона и Курица» напечатана в «Сыне отечества» в ноябре 1812 года (цензурное разрешение 15 ноября). По записи исследовательской базы.' },
    { id: 'europeana-martens', sourceType: 'archival_doc', host: 'library', authorOrInstitution: 'Landesarchiv Baden-Württemberg, Hauptstaatsarchiv Stuttgart; Europeana',
      title: 'Christian von Martens. «Petrowskoi Palast bei Moskau, in welchem Napoleon während des Brandes wohnte», Vorderansicht; Aquarell, 7.10.1812. J 56 Bü 5 (CC BY 3.0)',
      url: 'https://www.europeana.eu/item/542/item_COSZ3N5QPGFHLI5N3RXLCS6F52Z5TMWE', note: 'По записи сцены Петровского дворца (прочитана 22 декабря 2026 года).' },
    { id: 'viskovatov-10', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. В. Висковатов', year: 1900,
      title: 'Историческое описание одежды и вооружения российских войск. Изд. 2-е. Ч. 10. СПб., 1900', url: 'https://archive.org/details/istoricheskoeopisanieodezhdyivooruzhenij12' },
    { id: 'viskovatov-16', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'А. В. Висковатов', year: 1901,
      title: 'Историческое описание одежды и вооружения российских войск. Изд. 2-е. Ч. 16. СПб., 1901 (отд. XLII «Гвардейская Конная Артиллерия», с. 15–21)', url: 'https://archive.org/details/istoricheskoeopisanieodezhdyivooruzhenij16' },
  ],
  view: 'river',
  water: [
    { id: 'berezina', kind: 'river', bounds: [-W, 0, -1400, 1600], level: WATER, flow: [180, 0.5], shores: ['w', 'e'], tint: 0x3c4a50,
      note: yes('Березина у Студянки: шире пятидесяти сажен, по ней идёт лёд.', BGD('254, 264–265')) },
  ],
  groves: [
    { tree: 'pine', area: { bounds: [-1100, -380, -1200, 1400], count: 420, seed: 61 }, height: 22,
      note: once('Лес на правом берегу, через который идёт дорога на Зембин.', 'Лес показан на плане № 93; деревья и места наши.', PLAN()) },
    { tree: 'birch', area: { bounds: [-400, -200, -900, 900], count: 60, seed: 63 }, height: 14,
      note: ours('Берёзы на краю болота правого берега.', 'Наше допущение; берёза у переправы есть на акварели Х. фон Мартенса.', MARTENS()) },
    { tree: 'spruce', area: { bounds: [420, 1400, -1400, 600], count: 260, seed: 67 }, height: 20,
      note: once('Лес за высотами левого берега.', 'Лес показан на плане № 93; деревья и места наши.', PLAN()) },
    { tree: 'birch', area: { bounds: [40, 70, 18, 60], count: 3, seed: 69 }, height: 12,
      note: ours('Берёзы у въезда на мост.', 'Берёза у переправы — на акварели Х. фон Мартенса (28 ноября 1812 года); её место наше.', MARTENS()) },
  ],
  clutter: [
    { kind: 'stander', at: THRONG,
      note: once('Отставшие у моста.', 'Отставшие и раненые «нахлынули толпами, ведя за собою множество лошадей и повозок; все пространство между Студянкою и берегом покрылось ими» — Богданович, т. 3, с. 270.', BGD('270')) },
    { kind: 'sitter', at: SITTING.map(onGround),
      note: once('Люди у костров на склоне.', 'Студянка «обратилась в бесчисленные бивачные огни» — Сегюр, t. II, p. 341, перевод редакции; люди и их места наши.', SEG('341')) },
    { kind: 'campfire', at: FIRES.map(onGround),
      note: once('Костры из брёвен Студянки.', 'Сегюр, t. II, p. 341, перевод редакции; места костров наши.', SEG('341')) },
    { kind: 'stander', at: JAM,
      note: once('Затор на мосту для обозов.', 'Когда русские ядра легли на мост, «в средину столпившихся обозов», «нельзя было подаваться ни взад ни вперед» — Михайловский-Данилевский, ч. 4, с. 174. Кто где стоит — наше.', MD('174')) },
    { kind: 'cart', at: JAM_CARTS,
      note: once('Повозки, застрявшие на мосту.', 'Михайловский-Данилевский, ч. 4, с. 174; сколько повозок на настиле и где — наше.', MD('174')) },
    { kind: 'horse', at: JAM_CARTS.map(([x, z, t]): [number, number, number] => [Math.round((x - Math.sin(t * D2R) * 3.2) * 10) / 10, Math.round((z - Math.cos(t * D2R) * 3.2) * 10) / 10, t]),
      note: once('Лошади повозок на мосту.', 'Михайловский-Данилевский, ч. 4, с. 174: ядра поражали «людей и лошадей»; упряжки — наше.', MD('174')) },
    { kind: 'cart', at: WAGONS.map(onGround),
      note: once('Повозки и экипажи у моста.', 'Эбле пересчитал повозки на берегу: шести дней не хватило бы, чтобы все прошли — Сегюр, t. II, p. 340–341; места повозок наши.', SEG('340–341')) },
    { kind: 'horse', at: HORSES.map(onGround),
      note: once('Лошади у повозок.', '«Множество лошадей и повозок» — Богданович, т. 3, с. 270; места лошадей наши.', BGD('270')) },
    { kind: 'cartwheel', at: ([[30, -8, 70], [44, 12, 20], [18, -26, 130], [56, -30, 100], [26, 24, 160]] as [number, number, number][]).map(onGround),
      note: ours('Брошенные колёса.', 'Наше допущение: шины с брошенных колёс Эбле пустил на скобы (Сегюр, t. II, p. 321).', SEG('321')) },
    { kind: 'crate', at: [[5.2, SOUTH - 4.8, 70], [9.0, 10.6, 24], [36, 6, 30], [48, -16, 80]],
      note: ours('Ящики с инструментом понтонёров и брошенная поклажа.', 'Ящики с гвоздями и инструментом — Сегюр, t. II, p. 321; их места наши.', SEG('321')) },
    { kind: 'crate', at: [[BOX_BANK.x, BOX_BANK.z, 8], [BOX.x, BOX.z, BOX.turn, BAT.y], [BOX.x - 6, BOX.z + 2, 30, BAT.y], [BOX.x + 9, BOX.z + 1.5, -20, BAT.y]],
      note: ours('Ящики: инструмент понтонёров у моста, заряды за русскими орудиями.', 'Наше допущение; ящики с инструментом и гвоздями — Сегюр, t. II, p. 321.', SEG('321')) },
    { kind: 'cannon', at: GUNS.map(([x, z, t]): [number, number, number, number] => [x, z, t, BAT.y]),
      note: yes('Двенадцать орудий Властова.', MD('174')) },
    { kind: 'horse', at: GUNS.filter((_, i) => i % 3 === 0).map(([x, z, t]): [number, number, number, number] => [x + 1.5, z + 16, t + 180, BAT.y]),
      note: ours('Упряжки за орудиями.', 'Наше допущение: орудия подвезли (Михайловский-Данилевский, ч. 4, с. 174); лошади и их места наши.') },
    { kind: 'cannon', at: ([[150, -10, 180], [162, -4, 182], [174, 2, 178], [186, 8, 184]] as [number, number, number][]).map(onGround),
      note: once('Батареи Виктора на высотах у Студянки.', 'Виктор отстреливался «из батарей» (Михайловский-Данилевский, ч. 4, с. 175); их места на высоте наши.', MD('175')) },
    { kind: 'stander', at: LINES_FR.map(onGround),
      note: once('Корпус Виктора перед Студянкой.', 'Виктор «отвел войска назад и поставил их в полукружие, имея мосты в своем тылу» — Михайловский-Данилевский, ч. 4, с. 175; строй и места по плану № 93, упрощённо.', MD('175'), PLAN()) },
    { kind: 'stander', at: LINES_RU.map(onGround),
      note: once('Войска Властова и Берга за ручьём.', 'Михайловский-Данилевский, ч. 4, с. 174–175; строй и места по плану № 93, упрощённо.', MD('174–175'), PLAN()) },
    { kind: 'stander', at: CREWS,
      note: ours('Расчёты орудий.', 'Наше допущение: сколько номеров у каждого орудия и где кто стоит, источники по этой батарее не говорят; батарея — Михайловский-Данилевский, ч. 4, с. 174.', MD('174')) },
    { kind: 'crate', at: AMMO,
      note: ours('Зарядные ящики за орудиями.', 'Наше допущение: где стояли ящики со снарядами у этой батареи, источники не говорят; огонь по мосту — Михайловский-Данилевский, ч. 4, с. 174.', MD('174')) },
    { kind: 'sack', scale: 0.72, at: [[5.2, 9.8, 20], [9.6, 2.6, 140], [3.4, 8.4, 75], [16, -5, 10], [14.6, 19.2, 200], [6.4, 26.5, 120]],
      note: ours('Узлы и котомки.', 'Наше допущение: отставшие несли узлы с тем, что уцелело из Москвы; где лежит каждый — наше.', SEG('316')) },
    { kind: 'sack', scale: 1.25, at: [[14.5, 4.6, 50], [8.8, -9.5, 170], [20, 12, 95], [17.5, 22.5, 30]],
      note: ours('Мешки с обозных повозок.', 'Наше допущение: обозы у моста — Богданович, т. 3, с. 270; что было в мешках и где их бросили — наше.', BGD('270')) },
    { kind: 'sack', at: [[12.2, 14.2, 30], [11.4, 13.6, 110], [21, 19, 60], [6.2, 12.5, 200], [30, 16, 10], [26, -18, 140], [44, -20, 80]],
      note: ours('Брошенная поклажа: мешки и узлы.', 'Наше допущение: у мостов скопилось «множество лошадей и повозок» (Богданович, т. 3, с. 270), поклажу бросали; где лежит каждый мешок — наше.', BGD('270')) },
    { kind: 'barrel', at: [[10.6, 12.4, 0], [24, 21, 40], [38, 18, 0]],
      note: ours('Бочки из обоза.', 'Наше допущение: что везли в обозах и где бросили, источники по месту не говорят; обозы у моста — Богданович, т. 3, с. 270.', BGD('270')) },
    { kind: 'woodpile', at: [[6.5, SOUTH - 9, 90], [6.8, SOUTH + 8.6, 90]],
      note: once('Брёвна и доски для починки моста.', 'Козлы строили из брёвен польских изб — Сегюр, t. II, p. 321; штабель и его место наши.', SEG('321')) },
  ],
  smoke: [
    ...FIRES.map(([x, z]): [number, number, number] => [x, ground(x, z) + 1.2, z]),
    ...GUNS.filter((_, i) => i % 2 === 0).map(([x, z]): [number, number, number] => [x, BAT.y + 1.2, z - 2.5]),
  ],
  people: [
    { id: 'eble', space: 'bank', dress: 'fr-general', pose: 'talk', at: [3.2, SOUTH - 5.6], turn: facing([3.2, SOUTH - 5.6], [-12, SOUTH]), height: 1.8,
      note: once('Генерал Эбле у моста.', FIGURE + 'Эбле был при мостах и пересчитывал повозки на берегу (Сегюр, t. II, p. 340–341); где он стоял в этот час, не записано.', SEG('340–341')) },
    ...PONTONNIERS.map(([x, z, depth], i) => ({
      id: `pontonnier-${i + 1}`, space: 'bank', dress: 'worker-19c' as const, pose: 'work' as const, at: [x, z] as [number, number],
      turn: facing([x, z], [x, SOUTH]), depth, height: 1.68 + (i % 3) * 0.04, palette: [[0x8f8a80, 0x9a9184, 0x7e786e][i % 3]!, 0x3a3a40, 0x5a4a3a] as [number, number, number],   // shirts of undyed linen, gone grey in the water
      note: once(PONT_WHO[i]!, FIGURE + PONT_NOTE, BGD('265'), SEG('322')),
    })),
    /* the guards at the bridge's head keep a lane to the deck: «repoussés par les gardes et par les pontoniers» */
    ...([[2.4, SOUTH - 3.0], [2.4, SOUTH + 3.0], [5.6, SOUTH - 3.4], [5.6, SOUTH + 3.4]] as [number, number][]).map(([x, z], i) => ({
      id: `guard-${i + 1}`, space: 'bank', dress: 'fr-guard-grenadier' as const, pose: (i % 2 ? 'talk' : 'stand') as 'talk' | 'stand', at: [x, z] as [number, number],
      turn: facing([x, z], [20, SOUTH]), height: 1.74 + (i % 2) * 0.04,
      note: once(i % 2 ? 'Караульный не пускает на мост мимо очереди.' : 'Караульный держит проход к настилу.',
        FIGURE + 'У входа на мосты толпу сдерживали караулы и понтонёры — Сегюр, t. II, p. 340, перевод редакции. Мундиров линейной пехоты у фигур пока нет: караул одет как гренадеры гвардии.', SEG('340')),
    })),
    ...STRAGGLERS.map(([x, z, pose, wears, who], i) => ({
      id: `straggler-${i + 1}`, space: 'bank', dress: (i % 3 === 1 ? 'fr-guard-chasseur' : 'fr-guard-grenadier') as 'fr-guard-chasseur' | 'fr-guard-grenadier', pose,
      at: [x, z] as [number, number], ...(pose === 'walk' ? { path: [[Math.max(6, x - 14), z * 0.4]] as [number, number][] } : {}),
      turn: facing([x, z], [0, SOUTH]), height: 1.66 + (i % 4) * 0.04, wears,
      note: once(who, FIGURE + 'Отставшие шли к мостам «в лохмотьях, в женских шубах, в кусках ковров, в грязных прожжённых шинелях» — Сегюр, t. II, p. 316, перевод редакции; толпа у моста — Богданович, т. 3, с. 270. Кто во что одет и чем занят — наше.',
        SEG('316'), BGD('270')),
    })),
    ...ON_DECK.map(([x, z], i) => {
      const wears = STRAGGLERS[(i * 5 + 2) % STRAGGLERS.length]![3];
      return {
        id: `deck-${i + 1}`, space: 'bank', dress: (i % 2 ? 'fr-guard-chasseur' : 'fr-guard-grenadier') as 'fr-guard-chasseur' | 'fr-guard-grenadier',
        pose: (i % 3 === 2 ? 'talk' : 'stand') as 'talk' | 'stand', at: [x, z] as [number, number], turn: facing([x, z], [-W, z]) + ((i % 3) - 1) * 14,
        height: 1.64 + (i % 3) * 0.05, wears,
        note: once(['Отставший зажат между повозками на мосту.', 'Отставший ждёт, когда тронутся передние.', 'Отставший оглядывается на высоты, откуда бьют пушки.'][i % 3]!,
          FIGURE + 'На мосту для обозов «нельзя было подаваться ни взад ни вперед» — Михайловский-Данилевский, ч. 4, с. 174; одежда отставших — Сегюр, t. II, p. 316, перевод редакции. Кто где стоит — наше.',
          MD('174'), SEG('316')),
      };
    }),
    /* the Russian battery: Vlastov with his glass, an officer, a gunner at each gun */
    { id: 'vlastov', space: 'battery', dress: 'general-1812', pose: 'stand', at: [BOX.x + 1.6, BOX.z - 1.2], turn: facing([BOX.x + 1.6, BOX.z - 1.2], [0, SOUTH]), height: 1.74,
      note: once('Генерал Властов смотрит, куда ложатся ядра.', FIGURE + 'Властов вёл авангард Витгенштейна и сам поставил орудия против правого фланга Виктора — Михайловский-Данилевский, ч. 4, с. 173–174; где он стоял, не записано. Генеральский мундир — по листу Висковатова (ч. 10, рис. 1307).',
        MD('173–174'), at('viskovatov-10', 'рис. 1307 «Штаб-офицер и генерал гренадерских полков, 1808–1811»')) },
    { id: 'battery-officer', space: 'battery', dress: 'guard-horse-officer-1812', pose: 'talk', at: [BAT.x - 4, BAT.z - 2], turn: facing([BAT.x - 4, BAT.z - 2], [BAT.x - 14, BAT.z - 8]), height: 1.76,
      note: ours('Командир батареи передаёт приказ вдоль орудий.', FIGURE + 'Мундиров полевой пешей артиллерии у фигур пока нет: офицер одет по листу Висковатова для гвардейской конной артиллерии (ч. 16, рис. 2190).',
        at('viskovatov-16', 'с. 19; рис. 2190')) },
    ...GUNS.map(([x, z, t], i) => {
      const a = (t + 180) * D2R, side = i % 2 ? 1 : -1, gx = x + Math.sin(a) * 1.6 + Math.cos(a) * 0.9 * side, gz = z + Math.cos(a) * 1.6 - Math.sin(a) * 0.9 * side;
      return { id: `gunner-${i + 1}`, space: 'battery', dress: 'guard-horse-gunner-1812' as const, pose: (i % 3 === 1 ? 'work' : 'stand') as 'work' | 'stand',
        at: [Math.round(gx * 100) / 100, Math.round(gz * 100) / 100] as [number, number], turn: t, height: 1.68 + (i % 4) * 0.03,
        note: ours(GUN_WHO[i % GUN_WHO.length]!, GUNNER + 'Что делает каждый номер расчёта — наше допущение. Батарея — Михайловский-Данилевский, ч. 4, с. 174.',
          at('viskovatov-16', 'с. 19; рис. 2189 «Канонир Гвардейской Конной Артиллерии, 1812–1814»'), MD('174')) };
    }),
  ],
  weather: { cover: 0.97, haze: 0.18, wind: { k: 0.45 }, snow: true,
    note: once('Серый день, лежит снег, по реке идёт лёд.',
      'Снег и лёд — на акварели Х. фон Мартенса, датированной 28 ноября 1812 года; мороз с 12 (24) ноября — Богданович, т. 3, с. 254. Облачность и сила ветра — наши.',
      MARTENS(), BGD('254')) },
  gaps: [
    'Эбле, понтонёры и караульные — фигуры эпохи, не портреты. Мундиров линейной пехоты и понтонёров у фигур пока нет: караул одет как гренадеры гвардии, понтонёры — в рубахах.',
    'Мёртвых, раненых и упавших в реку сцена не показывает: о них — только слова очевидцев в карточках.',
    'Где именно стояли мосты у Студянки и сколько было козел, мы знаем только из плана № 93 и Богдановича (около двухсот сажен между мостами); точная привязка — до километра.',
    'Битва на высотах за Студянкой — Виктор против Властова и Берга — пока видна только дымом орудий вдали.',
  ],
};
