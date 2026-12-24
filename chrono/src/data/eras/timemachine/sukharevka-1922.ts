/* Москва, Сухаревская площадь, утро воскресенья 16 июля 1922 года: второе лето нэпа. Под Сухаревой башней — огромный рынок:
   лотки, телеги, развалы старья и книг, «бывшие» люди продают шубы, менялы считают совзнаки миллионами, по Садовой идёт трамвай.
   Первая сцена 1:1 главы «Что из этого вышло» (e1-after). Рамка — Историко-культурный стандарт: «Великая российская революция
   1917—1922 гг.» и новая экономическая политика; факты, без оценок. После 1918 года даты в одном (новом) стиле.

   Источники, прочитанные 23 декабря 2026 года по снимкам страниц archive.org (отметка V — слова прочитаны на странице):
   В. А. Гиляровский, «Москва и москвичи» (М., 1926), глава «Сухаревка», с. 31—50 (с. 31 и 49 сверены по снимкам); F. A. Mackenzie,
   «Russia before Dawn» (London: T. Fisher Unwin, 1923) — Москва осенью 1921 и летом 1922 года, p. 18—19, 38, 41—42, 100, 207—213, 273 и
   вклейка к p. 82 (p. 38, 42, 211 и вклейка сверены по снимкам); M. Harrison, «Marooned in Moscow» (New York, 1921), p. 96;
   P. N. Miliukov, «Russia To-day and To-morrow» (New York, 1922), p. 199; справочник «Вся Москва» (М.: Универсальное изд-во, 1922),
   с. 123, 205—209 (с. 209 сверена по снимку); «Москва. Путеводитель» (М., 1915), с. 90, 224, 342; «Вся Москва в кармане» (М.; Л., 1926),
   с. 81, 208; «Азбука коммунизма» (Пг., 1920), с. 265 — по записи исследовательской базы. Отметка S — З. С. Каценеленбаум,
   «Денежное обращение России 1914—1924» (М.; Л., 1924), с. 56, 84 (таблица с. 84 сверена по снимку), 95; сборник «Наше денежное
   обращение» (М., 1926), с. 22—23, 25; H. H. Fisher, «The Famine in Soviet Russia 1919—1923» (New York, 1927), p. 52, 292, 373.

   Цены на фунт хлеба летом 1922 года в прочитанном нет; патента на торговлю мы не нашли — он не изображён. Площадь, дома, лотки и
   люди построены как реконструкция и так названы (fabric.reconstructed, gaps). Названных людей в сцене нет. Насилия нет. */

import type { FabricPart, RoomScene, Scatter, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';
import { BUL_CLUTTER, BUL_FABRIC, BUL_ITEMS, BUL_NOTE, BUL_PEOPLE, BUL_SOURCES, BUL_SPACE, BUL_YARD, bulDoor } from './bulgakov-1922';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the square: x east, z south, y up; −z is north. The Sadovaya runs east–west through the square, the tower stands in its
   middle across the line of the Sretenka (south) and the 1st Meshchanskaya (north); the market fills the square around it, a lane
   for carts and the tram is left along each side (Гиляровский, с. 32) ———— */
const TZ = -24;                                  // the tower's centre on the Sretenka's axis (x = 0)
const BX = 16, BZ0 = TZ - 8, BZ1 = TZ + 8;       // the tower's body: half-length east–west, its north and south faces
const PW = 3;                                    // half the width of the gate's passage
const FS = 64, KS = 62, RS = 61.7, RN = -61.7, KN = -62, FN = -64;   // house fronts, kerbs and the roadway's edges, south and north
const T1 = 54.6, T2 = 57.6;                      // the two tram tracks along the south lane
const BRICK = 0x7e3424, WHITE = 0xe8e2d2;
const OCHRE = 0xcfa456, STRAW = 0xd9bf86, PALE = 0xdcd0b4, GREY = 0xb7ad9c, ROSE = 0xc4977c, MINT = 0xb9c4a8;

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: FabricPart['material'], extra: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], material, ...extra });
/** a house of the square: a box dressed with storeys of windows, a cornice and an iron roof */
const house = (x0: number, x1: number, z0: number, z1: number, h: number, floors: number, tint: number, style: 'tenement' | 'plain' | 'classical' = 'tenement'): FabricPart =>
  ({ kind: 'box', at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], size: [x1 - x0, h, z1 - z0], material: 'plaster', tint,
    dress: { style, floors, bays: Math.max(3, Math.round((x1 - x0) / 3.4)), roof: 'hip', roofMaterial: 'iron', plinth: 0.6 } });
/** the turn (degrees) that faces a thing standing at `from` towards `to`: its front is −z before the turn */
const facing = (from: [number, number], to: [number, number]) => (Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])) * 180) / Math.PI;
/** a horse in the shafts of a cart or a droshky standing at [x, z, turn]: 2.3 m ahead of it */
const inShafts = ([x, z, t]: [number, number, number], ahead = 2.3): [number, number, number] =>
  [Math.round((x - Math.sin((t * Math.PI) / 180) * ahead) * 100) / 100, Math.round((z - Math.cos((t * Math.PI) / 180) * ahead) * 100) / 100, t];
/** a trader's trestle table (a board on two trestles under a cloth): the things one takes up lie on it at y = 0.8 */
const TOP = 0.8;
const table = (x: number, z: number, cloth: number): FabricPart[] => [
  box(x - 0.62, x - 0.52, 0, TOP - 0.05, z - 0.36, z + 0.36, 'timber', { tint: 0x5a4430 }),
  box(x + 0.52, x + 0.62, 0, TOP - 0.05, z - 0.36, z + 0.36, 'timber', { tint: 0x5a4430 }),
  box(x - 0.7, x + 0.7, TOP - 0.05, TOP - 0.02, z - 0.42, z + 0.42, 'board', { tint: 0x8a6a46 }),
  box(x - 0.72, x + 0.72, TOP - 0.02, TOP, z - 0.44, z + 0.44, 'cloth', { tint: cloth }),
];
/** a mat (рогожа) spread on the cobbles of the «развал», and a few things of old iron, boots and crockery laid out on it */
const mat = (x: number, z: number, w: number, d: number, seed: number): FabricPart[] => {
  const out: FabricPart[] = [box(x - w / 2, x + w / 2, 0, 0.025, z - d / 2, z + d / 2, 'cloth', { tint: 0x9a8a62 })];
  for (let i = 0; i < 5; i++) {
    const u = hash(seed + i * 1.7), v = hash(seed + i * 3.1), c = [0x4a4744, 0x2e2a26, 0xcfc6b2, 0x6a4a30, 0x5a5e62][i]!;
    const px = x - w / 2 + 0.25 + u * (w - 0.5), pz = z - d / 2 + 0.2 + v * (d - 0.4), s = 0.12 + 0.12 * hash(seed + i);
    out.push(box(px - s, px + s, 0.025, 0.025 + s * 0.9, pz - s * 0.7, pz + s * 0.7, i === 2 ? 'tile' : i === 3 ? 'board' : 'iron', { tint: c }));
  }
  return out;
};
const hash = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };

/** a tram car of the 1910s on track z: the body, the windows, the clerestory roof, the open platforms, the trucks, the pole */
function tram(x: number, z: number): FabricPart[] {
  const L = 10.4, HW = 1.1, out: FabricPart[] = [
    box(x - L / 2 + 1.2, x + L / 2 - 1.2, 0.45, 2.9, z - HW, z + HW, 'board', { tint: 0x8a3a26 }),
    box(x - L / 2 + 1.1, x + L / 2 - 1.1, 2.9, 3.05, z - HW - 0.08, z + HW + 0.08, 'roof', { tint: 0x2e2e30 }),
    box(x - L / 2 + 2.2, x + L / 2 - 2.2, 3.05, 3.3, z - 0.55, z + 0.55, 'roof', { tint: 0x2e2e30 }),
    box(x - L / 2, x - L / 2 + 1.2, 0.45, 0.5, z - HW, z + HW, 'iron', { tint: 0x2a2a2c }),
    box(x + L / 2 - 1.2, x + L / 2, 0.45, 0.5, z - HW, z + HW, 'iron', { tint: 0x2a2a2c }),
    box(x - L / 2, x - L / 2 + 0.06, 0.5, 1.5, z - HW, z + HW, 'board', { tint: 0x8a3a26 }),
    box(x + L / 2 - 0.06, x + L / 2, 0.5, 1.5, z - HW, z + HW, 'board', { tint: 0x8a3a26 }),
    box(x - 2.4, x + 2.4, 0.03, 0.45, z - 0.8, z + 0.8, 'iron', { tint: 0x161618 }),
    /* a cream band under the windows */
    box(x - L / 2 + 1.2, x + L / 2 - 1.2, 1.25, 1.4, z - HW - 0.01, z + HW + 0.01, 'board', { tint: 0xd8ccae }),
  ];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) out.push(box(x - 3.3 + i * 1.32, x - 2.55 + i * 1.32, 1.45, 2.45, z + s * HW - 0.02, z + s * HW + 0.02, 'glass', { glow: 0.12 }));
  out.push(box(x - 0.15, x + 0.15, 3.3, 3.4, z - 0.15, z + 0.15, 'iron', { tint: 0x222224 }));
  out.push(box(x - 0.025, x + 0.025, 3.4, 6.0, z - 0.025, z + 0.025, 'iron', { tint: 0x222224 }));
  return out;
}

/* ———— the Sukharev tower, after the guide of 1915 (с. 342): the gate of 1692—1695 — a high ground storey with the passage, the
   chambers over it with an open gallery round them; the second storey of 1698—1701 (the School of Navigation), and on the gallery
   («гульбище») the slender tower that served as an observatory, with four small tented turrets about its foot; rows of paired and
   single windows with surrounds between twisted colonnettes. Measures are ours (no plan was read) ———— */
const TOWER: FabricPart[] = [
  /* the ground storey with the passage through it (north–south), the passage's vault and its floor */
  box(-BX, -PW, 0, 7, BZ0, BZ1, 'brick', { tint: BRICK, dress: { style: 'rus-stone', floors: 1, bays: 4, roof: 'none', plinth: 0.8 } }),
  box(PW, BX, 0, 7, BZ0, BZ1, 'brick', { tint: BRICK, dress: { style: 'rus-stone', floors: 1, bays: 4, roof: 'none', plinth: 0.8 } }),
  box(-PW, PW, 5.6, 7, BZ0, BZ1, 'brick', { tint: BRICK }),
  box(-PW, PW, -0.08, 0.02, BZ0, BZ1, 'cobble'),
  /* white-stone bands over the gate and along the storeys */
  box(-PW - 0.3, PW + 0.3, 5.3, 5.6, BZ1, BZ1 + 0.25, 'limestone', { tint: WHITE }),
  box(-PW - 0.3, PW + 0.3, 5.3, 5.6, BZ0 - 0.25, BZ0, 'limestone', { tint: WHITE }),
  box(-BX - 0.2, BX + 0.2, 6.8, 7.2, BZ0 - 0.2, BZ1 + 0.2, 'limestone', { tint: WHITE }),
  /* the chambers, and the second storey of the School of Navigation */
  box(-BX + 0.8, BX - 0.8, 7.2, 13, BZ0 + 0.8, BZ1 - 0.8, 'brick', { tint: BRICK, dress: { style: 'rus-stone', floors: 1, bays: 8, roof: 'none', plinth: 0.05 } }),
  box(-BX + 0.6, BX - 0.6, 12.8, 13.2, BZ0 + 0.6, BZ1 - 0.6, 'limestone', { tint: WHITE }),
  box(-BX + 2.2, BX - 2.2, 13.2, 19, BZ0 + 1.6, BZ1 - 1.6, 'brick', { tint: BRICK, dress: { style: 'rus-stone', floors: 1, bays: 7, roof: 'none', plinth: 0.05 } }),
  /* the gallery round the second storey: its floor and parapet over the chambers */
  box(-BX + 0.8, BX - 0.8, 13.2, 13.3, BZ0 + 0.8, BZ1 - 0.8, 'stone', { tint: 0x8a7e70 }),
  box(-BX + 0.8, BX - 0.8, 13.3, 14.2, BZ1 - 1.0, BZ1 - 0.8, 'brick', { tint: BRICK }),
  box(-BX + 0.8, BX - 0.8, 13.3, 14.2, BZ0 + 0.8, BZ0 + 1.0, 'brick', { tint: BRICK }),
  /* the gallery of the ground storey round the chambers: its parapet */
  box(-BX, BX, 7.2, 8.2, BZ1 - 0.25, BZ1, 'brick', { tint: BRICK }),
  box(-BX, BX, 7.2, 8.2, BZ0, BZ0 + 0.25, 'brick', { tint: BRICK }),
  box(-BX, -BX + 0.25, 7.2, 8.2, BZ0, BZ1, 'brick', { tint: BRICK }),
  box(BX - 0.25, BX, 7.2, 8.2, BZ0, BZ1, 'brick', { tint: BRICK }),
  /* the «гульбище»: the flat top of the second storey, its white cornice and parapet */
  box(-BX + 1.9, BX - 1.9, 19, 19.4, BZ0 + 1.3, BZ1 - 1.3, 'limestone', { tint: WHITE }),
  box(-BX + 1.9, BX - 1.9, 19.4, 20.3, BZ1 - 1.55, BZ1 - 1.3, 'brick', { tint: BRICK }),
  box(-BX + 1.9, BX - 1.9, 19.4, 20.3, BZ0 + 1.3, BZ0 + 1.55, 'brick', { tint: BRICK }),
  box(-BX + 1.9, -BX + 2.15, 19.4, 20.3, BZ0 + 1.3, BZ1 - 1.3, 'brick', { tint: BRICK }),
  box(BX - 2.15, BX - 1.9, 19.4, 20.3, BZ0 + 1.3, BZ1 - 1.3, 'brick', { tint: BRICK }),
  /* the tower on the gallery: two square tiers, an octagon with the clock, the tent, a small drum and its spire */
  box(-5.5, 5.5, 19.4, 31, TZ - 5.5, TZ + 5.5, 'brick', { tint: BRICK, dress: { style: 'rus-stone', floors: 2, bays: 3, roof: 'none', plinth: 0.05 } }),
  box(-5.8, 5.8, 30.8, 31.4, TZ - 5.8, TZ + 5.8, 'limestone', { tint: WHITE }),
  box(-4.4, 4.4, 31.4, 39.6, TZ - 4.4, TZ + 4.4, 'brick', { tint: BRICK, dress: { style: 'rus-stone', floors: 1, bays: 2, roof: 'none', plinth: 0.05 } }),
  box(-4.7, 4.7, 39.4, 40, TZ - 4.7, TZ + 4.7, 'limestone', { tint: WHITE }),
  { kind: 'cylinder', at: [0, 40, TZ], size: [7.6, 6.4, 7.6], material: 'brick', tint: BRICK, seg: 8 } as FabricPart,
  { kind: 'cylinder', at: [0, 46.2, TZ], size: [8.2, 0.5, 8.2], material: 'limestone', tint: WHITE, seg: 8 } as FabricPart,
  /* the clock's faces on four sides of the octagon («с её огромными часами», Гиляровский, с. 32) */
  box(-1.3, 1.3, 41.9, 44.5, TZ + 3.62, TZ + 3.72, 'plaster', { tint: 0xf2eee4 }),
  box(-1.3, 1.3, 41.9, 44.5, TZ - 3.72, TZ - 3.62, 'plaster', { tint: 0xf2eee4 }),
  box(-3.72, -3.62, 41.9, 44.5, TZ - 1.3, TZ + 1.3, 'plaster', { tint: 0xf2eee4 }),
  box(3.62, 3.72, 41.9, 44.5, TZ - 1.3, TZ + 1.3, 'plaster', { tint: 0xf2eee4 }),
  box(-0.06, 0.06, 43.1, 44.3, TZ + 3.73, TZ + 3.78, 'iron', { tint: 0x1a1a1c }),
  box(-0.06, 0.75, 43.12, 43.24, TZ + 3.73, TZ + 3.78, 'iron', { tint: 0x1a1a1c }),
  { kind: 'pyramid', at: [0, 46.7, TZ], size: [7.4, 11.5, 7.4], material: 'roof', tint: 0x3d5a48 },
  { kind: 'cylinder', at: [0, 57.8, TZ], size: [1.6, 2.2, 1.6], material: 'brick', tint: BRICK, seg: 8 } as FabricPart,
  { kind: 'dome', at: [0, 60, TZ], size: [1.9, 1.4, 1.9], material: 'gilt' },
  { kind: 'cone', at: [0, 61.3, TZ], size: [0.3, 2.8, 0.3], material: 'gilt' },
  /* the four small tented turrets about the tower's foot */
  ...[[-7.4, TZ - 4.6], [7.4, TZ - 4.6], [-7.4, TZ + 4.6], [7.4, TZ + 4.6]].flatMap(([x, z]): FabricPart[] => [
    box(x! - 0.9, x! + 0.9, 19.4, 23.6, z! - 0.9, z! + 0.9, 'brick', { tint: BRICK }),
    { kind: 'pyramid', at: [x!, 23.6, z!], size: [2.0, 3.6, 2.0], material: 'roof', tint: 0x3d5a48 },
    { kind: 'cone', at: [x!, 27.2, z!], size: [0.14, 1.0, 0.14], material: 'gilt' },
  ]),
  /* the great stair to the gallery on the west side, its white parapet */
  ...Array.from({ length: 7 }, (_, i) => box(-BX - (7 - i) * 1.15, -BX, 0, (i + 1), TZ - 3, TZ + 3, 'brick', { tint: BRICK })),
  box(-BX - 8.1, -BX, 0, 7.8, TZ - 3.3, TZ - 3, 'limestone', { tint: WHITE }),
  box(-BX - 8.1, -BX, 0, 7.8, TZ + 3, TZ + 3.3, 'limestone', { tint: WHITE }),
];

const fabric: FabricPart[] = [
  /* the ground beyond the square; the cobbles of the square; the lanes' kerbs and flagged pavements along the houses */
  box(-420, 420, -0.3, -0.1, -420, 420, 'earth', { tint: 0x8d8574 }),
  box(-170, 170, -0.1, 0, RN, RS, 'cobble'),
  box(-170, -9, -0.1, 0, KS, FS, 'stone', { tint: 0x8e8b86 }),
  box(9, 170, -0.1, 0, KS, FS, 'stone', { tint: 0x8e8b86 }),
  box(-170, 170, -0.1, 0, FN, KN, 'stone', { tint: 0x8e8b86 }),
  box(-170, -9, -0.1, 0.06, RS, KS, 'stone', { tint: 0x77746e }),
  box(9, 170, -0.1, 0.06, RS, KS, 'stone', { tint: 0x77746e }),
  box(-170, -9, -0.1, 0.06, KN, RN, 'stone', { tint: 0x77746e }),
  box(9, 20, -0.1, 0.06, KN, RN, 'stone', { tint: 0x77746e }),
  /* the tram rails flush with the cobbles, the overhead wire on its poles (the «Б» line along the Sadovaya, «Вся Москва», 1922, с. 123) */
  ...[T1, T2].flatMap((z) => [-0.76, 0.76].map((d) => box(-170, 170, 0, 0.025, z + d - 0.035, z + d + 0.035, 'iron', { tint: 0x5a5a5c }))),
  ...[T1, T2].map((z) => box(-170, 170, 6.0, 6.03, z - 0.012, z + 0.012, 'iron', { tint: 0x2a2a2c })),
  ...[-150, -120, -90, -60, -30, 30, 60, 90, 120, 150].flatMap((x): FabricPart[] => [
    { kind: 'cylinder', at: [x, 0, KS - 0.35], size: [0.22, 6.6, 0.22], material: 'iron', tint: 0x2c2d2f },
    box(x - 0.03, x + 0.03, 6.03, 6.08, T1 - 1.2, KS - 0.35, 'iron', { tint: 0x2c2d2f }),
  ]),
  /* the Sretenka running south out of the square, the 1st Meshchanskaya north: their roadways */
  box(-9, 9, -0.1, 0, KS, 220, 'cobble'),
  box(-9, 9, -0.1, 0, -220, KN, 'cobble'),

  ...TOWER,

  /* ———— the south side of the square: houses of three and four storeys with shops below, the Sretenka between them ———— */
  house(-34, -9, FS, 84, 15, 4, OCHRE),
  house(-62, -34, FS, 84, 12, 3, PALE),
  house(-92, -62, FS, 84, 15, 4, ROSE),
  house(-122, -92, FS, 84, 12, 3, STRAW),
  house(-160, -122, FS, 84, 15, 4, GREY),
  house(9, 36, FS, 84, 15, 4, STRAW),
  house(36, 64, FS, 84, 12, 3, MINT),
  house(64, 96, FS, 84, 15, 4, PALE),
  house(96, 126, FS, 84, 12, 3, OCHRE),
  house(126, 160, FS, 84, 15, 4, ROSE),
  /* the houses go on along the Sretenka */
  house(-40, -9, 84, 130, 15, 4, GREY),
  house(9, 40, 84, 130, 12, 3, ROSE),
  /* the shop signboards over the ground floors: dark boards, their letters gilt (the words are not reproduced) */
  ...[[-31, -21], [-19, -12], [-58, -40], [-88, -68], [12, 22], [25, 33], [40, 58], [68, 90], [100, 120]].flatMap(([a, b], i): FabricPart[] => [
    box(a!, b!, 3.0, 3.85, FS - 0.1, FS, 'board', { tint: [0x1f3a2c, 0x3a1e1a, 0x22304a, 0x2a2a2a, 0x3a2a14][i % 5] }),
    ...Array.from({ length: Math.floor((b! - a!) / 1.1) }, (_, j) => box(a! + 0.5 + j * 1.1, a! + 1.0 + j * 1.1, 3.22, 3.62, FS - 0.12, FS - 0.1, 'gilt')),
  ]),
  /* shop windows under them */
  ...[-30, -25, -18, -14, -56, -50, -44, -86, -80, -74, 13, 19, 27, 31, 44, 50, 70, 78, 86].map((x) => box(x - 1.6, x + 1.6, 0.7, 2.8, FS - 0.06, FS - 0.02, 'glass', { glow: 0.2 })),

  /* ———— the north side: houses west of the Meshchanskaya; east of it the Sheremetev hospital (the Странноприимный дом), its
     half-round court open to the square, the colonnade and the church's dome ———— */
  house(-34, -9, -84, FN, 15, 4, PALE),
  house(-64, -34, -84, FN, 12, 3, OCHRE),
  house(-96, -64, -84, FN, 15, 4, STRAW),
  house(-130, -96, -84, FN, 12, 3, ROSE),
  house(-165, -130, -84, FN, 15, 4, GREY),
  house(9, 22, -84, FN, 12, 3, MINT),
  { kind: 'box', at: [66, 0, -100], size: [44, 15, 22], material: 'plaster', tint: 0xe6d9a8,
    dress: { style: 'classical', floors: 2, bays: 11, roof: 'hip', roofMaterial: 'iron', plinth: 0.9 } },
  { kind: 'colonnade', at: [66, 0.9, -87.4], size: [30, 11.2, 1.0], material: 'plaster', tint: 0xf0ead8, order: 'doric', count: 12 },
  { kind: 'gable', at: [66, 12.1, -87.4], size: [31, 3.2, 2.2], material: 'plaster', tint: 0xf0ead8 },
  { kind: 'cylinder', at: [66, 15, -100], size: [11, 4, 11], material: 'plaster', tint: 0xe6d9a8, seg: 20 } as FabricPart,
  { kind: 'dome', at: [66, 19, -100], size: [11, 6, 11], material: 'copper' },
  { kind: 'cylinder', at: [66, 25, -100], size: [1.8, 2.4, 1.8], material: 'plaster', tint: 0xe6d9a8 } as FabricPart,
  { kind: 'dome', at: [66, 27.4, -100], size: [2.0, 1.6, 2.0], material: 'gilt' },
  /* the two wings reaching out to the square round the court */
  { kind: 'box', at: [32, 0, -82], size: [22, 12, 16], material: 'plaster', tint: 0xe6d9a8,
    dress: { style: 'classical', floors: 2, bays: 6, roof: 'hip', roofMaterial: 'iron', plinth: 0.9 } },
  { kind: 'box', at: [100, 0, -82], size: [22, 12, 16], material: 'plaster', tint: 0xe6d9a8,
    dress: { style: 'classical', floors: 2, bays: 6, roof: 'hip', roofMaterial: 'iron', plinth: 0.9 } },
  box(44, 88, -0.08, 0.02, -88, FN, 'gravel'),
  house(112, 165, -84, FN, 15, 4, PALE),

  /* ———— the market: the traders' trestle tables of the front row (the things in the hand lie on them), the mats of the «развал» ———— */
  ...table(-15, 33, 0x6a3a2a), ...table(-10, 33, 0x3a4a5a), ...table(4, 33, 0x2e3e2e), ...table(9, 33, 0x8a7a5a),
  ...table(14, 33, 0x5a3a4a), ...table(19, 33, 0x7a6a4a),
  ...mat(-23, 37, 2.4, 1.6, 3), ...mat(31, 37.6, 2.6, 1.6, 7), ...mat(-31, 37.2, 2.2, 1.4, 11), ...mat(37, 27.6, 2.0, 1.4, 17),
  ...mat(-37, 27.4, 2.2, 1.4, 19), ...mat(-46, 9.6, 2.4, 1.5, 23), ...mat(47, 1.2, 2.2, 1.5, 29), ...mat(-12, -6.4, 2.0, 1.3, 31),
  /* a column for bills by the tram lane */
  { kind: 'cylinder', at: [-17.5, 0, 47], size: [1.3, 3.2, 1.3], material: 'plaster', tint: 0xd8d0bc } as FabricPart,
  { kind: 'cone', at: [-17.5, 3.2, 47], size: [1.5, 0.8, 1.5], material: 'roof', tint: 0x3d4a3a },
  /* a tram of the «Б» ring stands on the south track, east of the Sretenka */
  ...tram(44, T2),
];

/* the stalls of the market in rows across the square, the tower behind them; their fronts face the south lane, those north of the
   tower face the north lane */
const ROW = (z: number, xs: number[], turn: number): [number, number, number][] => xs.map((x) => [x, z, turn + Math.round((hash(x * 0.7 + z) - 0.5) * 8)]);
const STALLS: [number, number, number][] = [
  ...ROW(33, [-26, -20, 25, 31], 180),
  ...ROW(24, [-41, -35.5, -30, -24.5, -19, -13.5, -8, 8, 13.5, 19, 24.5, 30, 35.5, 41], 180),
  ...ROW(15, [-52, -46, -40, -34, -28, -22, -16, -10, -4.5, 4.5, 10, 16, 22, 28, 34, 40, 46, 52], 180),
  ...ROW(6, [-62, -55.5, -49, -42.5, -36, -29.5, -23, -16.5, -10, 10, 16.5, 23, 29.5, 36, 42.5, 49, 55.5, 62], 180),
  ...ROW(-5, [-70, -64, -58, -52, -46, -40, -34, -28, -22, 22, 28, 34, 40, 46, 52, 58, 64, 70], 180),
  ...ROW(-42, [-60, -54, -48, -42, -36, -30, -24, -18, -12, 12, 18, 24, 30, 36, 42, 48, 54, 60], 0),
  ...ROW(-48, [-56, -50, -44, -38, -32, -26, -20, 20, 26, 32, 38, 44, 50, 56], 0),
  ...ROW(-15, [-80, -74, -30, -36, 30, 36, 74, 80], 90),
  ...ROW(-28, [-80, -74, -30, -36, 30, 36, 74, 80], 90),
];
/* the people of the crowd in the aisles between the rows: still, one draw for all (their hair and headwear are the crowd's own) */
const AISLES: [number, number, number][] = [[39.6, 60, 2.0], [36.4, 56, 2.3], [29, 70, 2.2], [19.6, 64, 2.0], [10.5, 70, 1.9], [1.0, 76, 1.9], [-9.5, 80, 2.4], [-37, 66, 2.4], [-45, 60, 2.6], [41, 50, 2.4]];
const CROWD: [number, number, number][] = AISLES.flatMap(([z, half, step], k) => {
  const out: [number, number, number][] = [];
  for (let x = -half; x <= half; x += step) {
    const jx = x + (hash(x * 1.3 + k) - 0.5) * 1.6, jz = z + (hash(x * 2.1 + k * 3) - 0.5) * 1.4;
    if (jx > -10 && jx < 4.5 && z > 34) continue;                 // the eye's foreground: the tray, the boys, the bootlace seller
    if (Math.abs(jx) < 1.6 && z > 20) continue;                    // a narrow way from the eye to the tower's gate stays open
    if (z > 34 && [-23, 31, -31].some((m) => Math.abs(jx - m) < 2.2)) continue;   // the mats of the «развал»
    if (Math.abs(jx) < 7 && z < 0 && z > -40) continue;            // the tower's passage
    if (hash(x + k * 7.7) < 0.28) continue;                         // gaps in the crowd
    out.push([Math.round(jx * 100) / 100, Math.round(jz * 100) / 100, Math.round((hash(x * 0.9 + k) - 0.5) * 360)]);
  }
  return out;
});

const CARTS: [number, number, number][] = [[-47, 39.5, 90], [49, 38.5, -90], [-62, 20, 0], [63, 11, 180], [-58, -11, 90], [60, -20, -90], [-20, -56, 90], [24, -56, -90]];
const IZV: [number, number, number][] = [[24, 48.4, -90], [-38, 48.6, 90]];

const MARKET_NOTE = 'Гиляровский: по воскресеньям вокруг башни «кипел торг», вырастали «сотни палаток раскинутых за ночь», на площади колыхалось «море голов», оставляя узкие дорожки для проезда по обеим сторонам Садовой (с. 32); путеводитель 1915 года: «несколько десятков тыс. народу» (с. 224). Это — о Сухаревке до революции; что рынок шёл здесь и в 1922 году, говорят Маккензи (частная торговля легальна, p. 208) и справочник «Вся Москва» 1922 года (артели и пекарни у Сухаревской площади, с. 205—209). Число лотков и людей, их места и товары — наши.';

const clutter: Scatter[] = [
  { kind: 'stall', at: STALLS,
    stall: { goods: ['relics', 'garments', 'books', 'bread', 'relics', 'thread', 'garments', 'books', 'crocks', 'relics', 'greens', 'garments', 'fish'], roof: 'canvas' },
    note: once('Лотки рынка: старьё, книги, обувь, готовое платье, хлеб.', MARKET_NOTE + ' Старьё и «чердачный хлам», обувь, готовое платье и книги у «палаток букинистов» — тоже Гиляровский, очерк «Сухаревка»; остальной товар — наше допущение.', at('giliarovsky1926', 'с. 32'), at('moskva1915', 'с. 224'), at('mackenzie1923', 'p. 208')) },
  { kind: 'stander', at: CROWD,
    note: once('Толпа покупателей между рядами.', MARKET_NOTE, at('giliarovsky1926', 'с. 32'), at('moskva1915', 'с. 224')) },
  { kind: 'tent', at: [[-56, 40, 180], [-66, 30, 160], [58, 41, 190], [68, 30, 200], [-78, 6, 90], [80, -2, -90], [-72, -40, 30], [72, -42, -20]], scale: 0.9, tent: 'booth',
    note: once('Палатки, раскинутые на один торговый день.', 'Гиляровский: «сотни палаток раскинутых за ночь на один только день» (с. 32) — о воскресном торге прежних лет. Вид палаток — общий, не сверен по снимку.', at('giliarovsky1926', 'с. 32')) },
  { kind: 'cart', at: CARTS,
    note: once('Крестьянские телеги с привозом.', 'Газета, которую цитирует Милюков, пишет о деревне, что «везёт на Сухаревку продовольствие» (p. 199); телеги, их места и груз — наши.', at('miliukov1922', 'p. 199')) },
  { kind: 'horse', at: [...CARTS.map((c) => inShafts(c)), ...IZV.map((c) => inShafts(c, 2.05))],
    note: ours('Лошади в оглоблях.', 'Наше допущение, как и телеги и пролётки.') },
  { kind: 'droshky', at: IZV,
    note: once('Извозчичьи пролётки у трамвайной линии.', 'Маккензи о Москве лета 1922 года: извозчик просил за короткую поездку 10—15 миллионов и после долгого торга соглашался на 4—5 (p. 211). Места пролёток — наши.', at('mackenzie1923', 'p. 211')) },
  { kind: 'barrel', at: [[-27.4, 32.2, 0], [26.2, 31.8, 30], [-42.4, 23.4, 10], [42.6, 22.8, 50], [-53.2, 14.2, 0], [53.4, 14.6, 20], [-16.2, 31.9, 0]],
    note: ours('Бочки у лотков.', 'Мелочь рынка, наше допущение.') },
  { kind: 'crate', at: [[-11.6, 32.0, 20], [5.8, 32.0, 70], [10.6, 31.9, 10], [20.6, 32.0, 40], [-25.2, 31.8, 80], [32.4, 32.0, 10], [-36.6, 23.2, 30], [37.2, 23.0, 60], [-29.4, 5.0, 0], [30.2, 4.8, 20]],
    note: ours('Ящики с товаром.', 'Наше допущение.') },
  { kind: 'sack', at: [[-45.6, 38.2, 0], [-45.2, 40.6, 40], [47.6, 37.4, 20], [-61.0, 18.4, 0], [62.2, 12.4, 70], [-48.6, 9.2, 30], [-13.2, -6.0, 0]],
    note: once('Мешки привоза.', 'Мешки с мукой и зерном — наше допущение; что деревня везла продовольствие на Сухаревку, пишет газета в передаче Милюкова (p. 199).', at('miliukov1922', 'p. 199')) },
  { kind: 'lantern', at: [[-80, KS - 0.5, 0], [-50, KS - 0.5, 0], [-20, KS - 0.5, 0], [20, KS - 0.5, 0], [50, KS - 0.5, 0], [80, KS - 0.5, 0], [-50, KN + 0.5, 0], [-20, KN + 0.5, 0], [30, KN + 0.5, 0], [80, KN + 0.5, 0]],
    note: ours('Уличные фонари вдоль проездов.', 'Облик фонарей — общий для московских улиц начала века; снимков площади 1922 года мы не читали.') },
  { kind: 'fence', at: [[46, -66, 0], [54, -66, 0], [78, -66, 0], [86, -66, 0]], scale: 1.2,
    note: ours('Ограда перед двором больницы.', 'Наше допущение: ограды Шереметевской больницы в прочитанном нет.') },
  { kind: 'bench', at: [[-4.6, 47.8, 0], [10.2, 47.9, 0]],
    note: ours('Скамьи у трамвайной остановки.', 'Наше допущение.') },
];

/* the eye stands at the market's south edge by the bread tray, the tower's gate ahead across the rows */
const EYE: [number, number] = [-4.5, 43];

export const sukharevka1922: RoomScene = {
  schemaVersion: '2.31',
  id: 'sukharevka-1922',
  place: 'Москва',
  title: 'Сухаревка: рынок нэпа',
  year: 1922,
  date: '1922-07-16',
  hour: 9.5,
  lat: 55.772,
  lng: 37.6328,
  north: 0,
  calendar: 'gregorian',
  dateLine: 'Лето 1922 года, воскресное утро',
  lede: once('Москва, лето 1922 года. Под Сухаревой башней снова шумит рынок: нэп разрешил торговать. Деньги считают миллионами, а «бывшие» продают шубы, чтобы купить еды.',
    'Рынок у башни — Гиляровский (с. 32); законная частная торговля летом 1922 года, цены в миллионах и продажа старой одежды — Маккензи (p. 208, 211); вещи «бывших» на рынках Москвы — он же (p. 18). Сухаревку 1922 года прямо не описывает ни один прочитанный очевидец.',
    at('giliarovsky1926', 'с. 32'), at('mackenzie1923', 'p. 18, 208, 211')),
  spaces: [
    { id: 'square', name: 'Сухаревская площадь', kind: 'street', bounds: [-95, 95, RN + 0.4, RS - 0.3], ceiling: 90,
      blocks: [[-BX - 8.1, -PW, BZ0, BZ1], [PW, BX, BZ0, BZ1], [38.4, 49.6, T2 - 1.2, T2 + 1.2], [-17.5 - 0.8, -17.5 + 0.8, 46.2, 47.8],
        ...[-15, -10, 4, 9, 14, 19].map((x): [number, number, number, number] => [x - 0.75, x + 0.75, 32.5, 33.5]),
        ...CARTS.map(([x, z]): [number, number, number, number] => [x - 2, x + 2, z - 2, z + 2])],
      eye: [EYE[0], 1.7, EYE[1]], aim: [2.5, 18, TZ], fov: 58,
      doors: [bulDoor(44, T2 + 1.9)] },
    BUL_SPACE,
  ],
  fabric: {
    parts: [...fabric, ...BUL_FABRIC, ...BUL_YARD],
    features: [{ kind: 'skyline', id: 'moscow-1922', items: [
      { type: 'blocks', bearing: [200, 340], distance: [190, 900], base: -0.1, count: 110, height: [8, 18], seed: 41 },
      { type: 'blocks', bearing: [20, 160], distance: [190, 900], base: -0.1, count: 110, height: [8, 18], seed: 43 },
      { type: 'blocks', bearing: [330, 30], distance: [220, 1000], base: -0.1, count: 70, height: [6, 15], seed: 47 },
      { type: 'blocks', bearing: [160, 200], distance: [260, 1000], base: -0.1, count: 50, height: [8, 16], seed: 53 },
      { type: 'onion-church', bearing: 230, distance: 520, base: -0.1, height: 26, width: 10, heads: 1, belfry: 30 },
      { type: 'onion-church', bearing: 128, distance: 640, base: -0.1, height: 24, width: 11, heads: 5, gilt: false, belfry: 28 },
      { type: 'onion-church', bearing: 300, distance: 760, base: -0.1, height: 22, width: 9, heads: 1, belfry: 24 },
      { type: 'onion-church', bearing: 175, distance: 1100, base: -0.1, height: 30, width: 12, heads: 5, gilt: true },
      { type: 'bell-tower', bearing: 202, distance: 2580, base: -0.1, height: 81, width: 13 },
    ] }],
    measure: ours('Сухаревская площадь на Садовом кольце: в середине — башня над бывшими Сретенскими воротами Земляного города, вокруг — рынок, по краям — дома, на северо-востоке — Шереметевская больница.',
      'Путеводитель 1915 года: башня построена как крепостные ворота в 1692—1695 годах, второй этаж и «ратушная» башня с четырьмя шатровыми башенками — в 1698—1701 годах для навигационной школы (с. 342), названа в честь Сухарева стрелецкого полка (с. 90); справочник 1926 года: стоит над прежними Сретенскими воротами Земляного города (с. 81). Плана площади и мер башни в прочитанном нет: размеры, цвет и расстановка — наши.',
      at('moskva1915', 'с. 90, 342'), at('vsyamoskva1926', 'с. 81')),
    reconstructed: [
      BUL_NOTE,
      'Башня построена по словесному описанию путеводителя 1915 года (с. 342), без плана и обмеров: длина корпуса 32 м, высота до креста около 64 м, проезд 6 м, цвет — красный кирпич с белокаменными поясами — наше допущение. Часы на восьмерике — по словам Гиляровского «с её огромными часами» (с. 32); где именно стоял циферблат, мы не читали.',
      'Большая лестница на гульбище с западной стороны — допущение; в прочитанном её нет.',
      'Шереметевская больница: полукруглый двор, колоннада и купол церкви — по общему облику здания; путеводитель 1926 года называет его «прекрасный „красный двор“, окруженный портиками и колоннадами» (с. 81), плана мы не видели. Стоит ли она точно на северо-востоке площади, по прочитанному не проверено.',
      'Дома по краям площади, их этажи, цвет и вывески — допущение; буквы вывесок не воспроизведены.',
      'Ряды лотков, палатки, развалы на рогожах, телеги и пролётки расставлены нами; число людей на рынке в 1922 году не известно.',
      'Трамвай: что по Садовой через Сухаревскую площадь шла линия «Б» («Садовое кольцо»), сказано в справочнике 1922 года (с. 123); облик вагона и его место — наши.',
      'Погода: в прочитанном нет записи о 16 июля 1922 года; ясное летнее утро — допущение, как и сам день (воскресенье, торговый день старой Сухаревки по Гиляровскому, с. 32).',
      'Небо Москвы на горизонте (церкви, колокольня Ивана Великого в 2,6 км к юго-юго-западу) — допущение по направлению на Кремль; что колокола московских церквей звонили, пишет Маккензи (p. 19).',
    ],
  },
  items: [
    ...BUL_ITEMS,
    {
      id: 'sovznaki', name: 'Пачка совзнаков', shape: 'smolny-ticket', space: 'square', at: [-10.3, TOP, 33.15], turn: 172, feel: 'paper', lenses: ['society', 'history'],
      caption: yes('Десять тысяч рублей прежними знаками — один рубль образца 1922 года. Но сотню новых рублей всё равно зовут «миллионом».',
        at('nashe1926', 'с. 22—23', 'S')),
      detail: yes('На десятитысячной 1919 года — «Пролетарии всех стран, соединяйтесь!» на девяти языках. В конце 1921-го миллиард рублей купюрами по 50 и 100 тысяч был мешком в пуд-два весом.',
        at('mackenzie1923', 'вклейка к p. 82'), at('katsenelenbaum1924', 'с. 56', 'S')),
    },
    {
      id: 'zoloto', name: 'Золотая десятирублёвка', shape: 'coin', space: 'square', at: [4.2, TOP, 33.15], turn: 186, feel: 'metal', lenses: ['science', 'society'],
      caption: yes('Царская золотая десятка. В январе 1922 года в Москве за неё давали 1 769 000 рублей бумажками, в июле — уже 20 670 000.',
        at('katsenelenbaum1924', 'с. 84', 'S')),
      detail: once('Это средние цены месяца на вольном рынке. Фунт стерлингов летом стоил около 18 миллионов рублей, пишет Маккензи, и Москва стала «одним из самых дорогих городов мира».',
        'Таблица Каценеленбаума (с. 84; данные до октября 1922 года — из статьи С. Чалхушьяна) и Маккензи (p. 211; перевод редакции).',
        at('katsenelenbaum1924', 'с. 84', 'S'), at('mackenzie1923', 'p. 211')),
      action: { verb: 'Перевернуть монету', done: 'Монета перевёрнута', states: 2 },
    },
    {
      id: 'kartochka', name: 'Продовольственная карточка', shape: 'smolny-card', space: 'square', at: [8.8, TOP, 33.2], turn: 176, feel: 'paper', lenses: ['history', 'society'],
      caption: once('Карточка уже никому не нужна: к лету 1922 года пайки почти отменены, и еду покупают сами — «как в других странах».',
        'Только Маккензи (1923, p. 208): пайки остались лишь у «небольшого класса чиновников»; перевод редакции. Карточка на столе — наша: образца мы не видели.',
        at('mackenzie1923', 'p. 208')),
      detail: once('А в 1920 году пайки по карточкам часто не выдавали вовремя, и за нужным шли на Сухаревку — «нелегальный рынок Москвы» — по спекулятивным ценам.',
        'Маргерит Харрисон со слов московских знакомых (Marooned in Moscow, 1921, p. 96); перевод редакции.',
        at('harrison1921', 'p. 96')),
      action: { verb: 'Поднять карточку', done: 'Пайков больше нет', states: 2 },
    },
    {
      id: 'gazeta', name: '«Экономическая жизнь»', shape: 'newspaper', space: 'square', at: [14.2, TOP, 33.15], turn: 182, feel: 'paper', lenses: ['history', 'art'],
      caption: once('Официальная газета признавала: товары идут на рынок с советских же складов. «Мы сами кормим Сухаревку».',
        'Цитата из «Экономической жизни» в книге П. Н. Милюкова «Russia To-day and To-morrow» (1922, p. 199), по-английски, без номера и даты; номера газеты мы не видели, обратный перевод — редакции.',
        at('miliukov1922', 'p. 199')),
      detail: once('«…и сводим на нет нашу борьбу с деревенскими кулаками, которые везут на Сухаревку продовольствие в обмен на наше же сукно и металл». Это писали ещё при запрете вольной торговли.',
        'Милюков приводит слова газеты в главе о годах, когда вольный рынок «не существовал на бумаге» (p. 198—199); перевод редакции.',
        at('miliukov1922', 'p. 198—199')),
      action: { verb: 'Развернуть газету', done: 'Заметка о Сухаревке', states: 2 },
    },
    {
      id: 'vozzvanie', name: 'Листок о помощи голодающим', shape: 'fili-afisha', space: 'square', at: [19, TOP, 33.15], turn: 178, feel: 'paper', lenses: ['history', 'society'],
      caption: yes('В Поволжье голод. Ещё летом 1921 года Горький просил Европу и Америку: «Дайте хлеба и лекарств».',
        at('fisher1927', 'p. 52', 'S')),
      detail: yes('Американская администрация помощи (ARA) в августе 1922 года кормит больше всего людей за всю свою работу в России — 10 491 297: 4 173 339 детей и 6 317 958 взрослых.',
        at('fisher1927', 'p. 292, 373', 'S')),
      action: { verb: 'Сложить листок', done: 'Листок сложен', states: 2 },
    },
    {
      id: 'knigi', name: 'Книги букиниста', shape: 'books', space: 'square', at: [-15.2, TOP, 33.15], turn: 184, feel: 'paper', lenses: ['art', 'history'],
      caption: once('Книжная биржа Москвы «завершалась на Сухаревке»: здесь каждый букинист знал каждого покупателя — что ему надо и как он платит.',
        'Гиляровский (1926, с. 40) — о Сухаревке до революции.',
        at('giliarovsky1926', 'с. 40')),
      detail: once('В 1926 году Гиляровский вспоминает старых книжников — и одного, «который ещё торгует и теперь». Торговали ли букинисты здесь летом 1922 года, он не пишет.',
        'Гиляровский, с. 41; книги на столе — наши.',
        at('giliarovsky1926', 'с. 41')),
      action: { verb: 'Открыть верхнюю', done: 'Книга открыта', states: 2 },
    },
    {
      id: 'mekha', name: 'Шуба и меха «бывших»', shape: 'petr-furs', space: 'square', at: [-22.8, 0.03, 37.1], turn: 200, feel: 'cloth', lenses: ['society', 'art'],
      caption: once('На больших рынках Москвы комиссионеры продают шубы, платья, безделушки «бывших»: вещами платят за еду.',
        'Маккензи о Москве осенью 1921 года (p. 18; перевод редакции); Сухаревку он не называет. Шуба на рогоже — наша.',
        at('mackenzie1923', 'p. 18')),
      detail: once('И летом 1922-го барышня-конторщица, пишет Маккензи, прибавляет к жалованью, «продавая старую одежду и дорогие ей драгоценности».',
        'Маккензи, p. 211; перевод редакции.',
        at('mackenzie1923', 'p. 211')),
      action: { verb: 'Развернуть шубу', done: 'Шуба на меху', states: 2 },
    },
    {
      id: 'kalach', name: 'Лоток с калачами и бубликами', shape: 'dost-tray', space: 'square', at: [-3.48, 0, 37.95], turn: -8, feel: 'wood', lenses: ['society', 'science'],
      caption: once('Хлебом снова торгуют с лотка: летом 1922 года частная торговля законна, и продуктами тоже.',
        'Маккензи (p. 208; перевод редакции). Лоток, калачи и бублики — наше допущение по облику московской уличной торговли; описания лотков 1922 года в прочитанном нет.',
        at('mackenzie1923', 'p. 208')),
      detail: once('Цены фунта хлеба летом 1922-го мы не нашли. Осенью 1921-го московская учительница говорила: фунт — 5000 рублей, жалованья хватает на семь фунтов в месяц.',
        'Слова учительницы в передаче Маккензи (p. 41; перевод редакции).',
        at('mackenzie1923', 'p. 41')),
      action: { verb: 'Купить калач', done: 'Калач куплен', states: 2 },
    },
    {
      id: 'vyveska', name: 'Вывеска «Старая Аркадия»', shape: 'smolny-plaque', space: 'square', at: [-25, 3.1, FS - 0.14], turn: 0, feel: 'metal', lenses: ['art', 'society'],
      caption: yes('«Старая Аркадия» на Сретенке у Малой Сухаревской площади — в списке пищевых артелей справочника «Вся Москва» 1922 года.',
        at('vsyamoskva1922', 'с. 209')),
      detail: yes('В том же списке — «Образцовое хозяйство» на Малой Сухаревской площади и «Парижский пекарь» в Большом Сухаревском переулке.',
        at('vsyamoskva1922', 'с. 205, 206')),
    },
  ],
  quest: {
    title: 'Сколько стоит рубль',
    steps: [
      { prompt: 'Почему у меняльщика такая пачка? Посмотрите на совзнаки.', need: { looked: 'sovznaki' },
        reveal: yes('Декрет 3 ноября 1921 года отбросил четыре нуля: 10 000 рублей прежними знаками — один рубль новыми. Счёт не прижился: сто новых рублей по-прежнему звали «миллионом».',
          at('nashe1926', 'с. 22', 'S')) },
      { prompt: 'Что держит цену лучше бумаги? Переверните золотую монету.', need: { item: 'zoloto', state: 1 },
        reveal: yes('За полгода цена золотой десятки в бумажных рублях выросла почти в двенадцать раз: с 1 769 000 в январе до 20 670 000 в июле 1922 года.',
          at('katsenelenbaum1924', 'с. 84', 'S')) },
      { prompt: 'Откуда на рынке столько шуб? Разверните шубу на рогоже.', need: { item: 'mekha', state: 1 },
        reveal: once('«В прошлом месяце мы жили на наш шифоньер, — сказала Маккензи жена профессора. — До того — на гостиный гарнитур. Долго жили на рояль».',
          'Маккензи, p. 42 (Москва 1921 года; перевод редакции).',
          at('mackenzie1923', 'p. 42')) },
    ],
    finale: once('«Новая экономическая политика зашла дальше, чем многие смели надеяться», — пишет Маккензи о лете 1922 года: лавки открылись, улицы полны народа до поздней ночи.',
      'Маккензи, p. 207 (перевод редакции): Москва лета 1922 года против весны 1921-го.',
      at('mackenzie1923', 'p. 207')),
  },
  eggs: [
    { id: 'doch-voyny', item: 'knigi', title: 'Сухаревка — дочь войны',
      reveal: yes('Рынок родился после 1812 года: Ростопчин велел продавать вещи, «откуда бы они взяты ни были», раз в неделю и «только на площади против Сухаревой башни».',
        at('giliarovsky1926', 'с. 31')) },
    { id: 'chervonets', item: 'zoloto', title: 'Червонец',
      reveal: yes('Осенью Госбанк выпустит червонец — банкноту, равную 1 золотнику 78,24 доли чистого золота, как прежние десять рублей. Первые червонцы — 27 ноября 1922 года.',
        at('nashe1926', 'с. 25', 'S'), at('katsenelenbaum1924', 'с. 95', 'S')) },
    { id: 'mala', item: 'sovznaki', title: '«Мала! Мала!»',
      reveal: once('Носильщик на вокзале, пишет Маккензи, презрительно смотрел на миллион рублей «на чай»: «Мала! Мала!» — и протягивал руку за добавкой.',
        'Маккензи, p. 211 (Москва летом 1922 года; русские слова — в его латинской записи «Mala! Mala!»).',
        at('mackenzie1923', 'p. 211')) },
  ],
  horizon: {
    then: once('Москва снова столица: вместо 1 700 000 жителей до революции — добрых 2 500 000. А жилищ стало меньше: 160 000 вместо 240 000 до войны.',
      'Цифры Маккензи (p. 209; перевод редакции), источника он не называет.',
      at('mackenzie1923', 'p. 209')),
    today: {
      ...yes('В 1925 году башню отреставрируют; в 1926-м в ней работает Московский коммунальный музей — по средам и субботам с 4 до 8 вечера.',
        at('vsyamoskva1926', 'с. 81, 208')),
      asof: '1926',
    },
    vector: {
      forecast: yes('Осенью 1919 года «Азбука коммунизма» обещала: «Коммунистическое общество не будет знать денег».',
        at('abc1920', 'гл. XV, § 121, с. 265')),
      outcome: yes('Деньги остались — и стали твёрже: декрет 11 октября 1922 года ввёл червонец, привязанный к золоту, и с 27 ноября Госбанк выпустил его в оборот.',
        at('nashe1926', 'с. 25', 'S'), at('katsenelenbaum1924', 'с. 95', 'S')),
    },
  },
  sametime: [
    { id: 'ara', date: '1922-08', place: 'Поволжье',
      line: yes('Американская помощь голодающим на пике: в июне она кормит 7 321 991 человека, в июле — 8 966 892, в августе — 10 491 297.', at('fisher1927', 'p. 292', 'S')) },
    { id: 'roulette', date: '1922-07', place: 'Петроград',
      line: once('Открыты игорные дома — «на пользу голодающим»: город берёт себе от 60 до 75 процентов выручки. Скоро их закроют все, кроме одного.', 'Маккензи, p. 212—213 (перевод редакции).', at('mackenzie1923', 'p. 212—213')) },
    { id: 'port', date: '1922-07', place: 'Петроград, порт',
      line: once('Навигация открылась 16 мая; к концу июля пришло 206 судов — и только восемь нашли груз в обратный путь.', 'Маккензи, p. 213 (перевод редакции).', at('mackenzie1923', 'p. 213')) },
    { id: 'nizhny', date: '1922-08', place: 'Нижний Новгород',
      line: once('Власть решила возродить Нижегородскую ярмарку — знак возвращения частной торговли. До революции она семьсот лет была главным торгом России.', 'Маккензи, p. 273 (перевод редакции).', at('mackenzie1923', 'p. 273')) },
    { id: 'restaurants', date: '1922', place: 'Москва',
      line: once('Открываются дорогие рестораны: «Эмпайр» — от Центрального совета профсоюзов, затем «Эрмитаж», лучший ресторан царской Москвы.', 'Маккензи, p. 211 (перевод редакции).', at('mackenzie1923', 'p. 211')) },
    { id: 'labour', date: '1922', place: 'Лондон',
      line: once('Летом 1922 года Лейбористская партия отказывается принять в свои ряды коммунистов.', 'Маккензи, p. 100 (перевод редакции).', at('mackenzie1923', 'p. 100')) },
  ],
  sound: [
    { id: 'crowd', space: 'square', gain: 0.32, note: once('Гул воскресного торга.', 'По воскресеньям здесь толклись «десятки тысяч народа» (Гиляровский, с. 32) — до революции; звук синтезирован.', at('giliarovsky1926', 'с. 32')) },
    { id: 'steps', space: 'square', gain: 0.18, note: ours('Шаги и стук колёс по булыжнику.', 'Мостовая и телеги — наше допущение; звук синтезирован.') },
    { id: 'bells', space: 'square', gain: 0.12, note: once('Колокола московских церквей.', 'Маккензи: церкви открыты, их колокола «каждый день» зовут к службе (p. 19) — о Москве 1921 года; звук синтезирован.', at('mackenzie1923', 'p. 19')) },
    { id: 'clock', space: 'square', gain: 0.08, note: once('Часы на башне.', 'Гиляровский: «вековая Сухарева Башня, с её огромными часами» (с. 32); шли ли часы в 1922 году, не известно; звук синтезирован.', at('giliarovsky1926', 'с. 32')) },
    { id: 'wind', space: 'square', gain: 0.1, note: ours('Летний ветер над площадью.', 'Погода дня не прочитана; звук синтезирован.') },
  ],
  people: [
    ...BUL_PEOPLE,
    /* the front row of the traders, behind their tables, and their buyers */
    { id: 'su-menyala', space: 'square', dress: 'worker-1917', pose: 'work', at: [-10, 32.1], turn: 180, palette: [0x2e2b28, 0x3e3a36, 0x2e2b28], height: 1.72,
      note: ours('Меняла с пачкой совзнаков.', 'Наше допущение: кто менял деньги на Сухаревке, в прочитанном не сказано; что в 1922 году считали миллионами, — «Наше денежное обращение», с. 22—23.', at('nashe1926', 'с. 22—23', 'S')) },
    { id: 'su-pokupatelnitsa', space: 'square', dress: 'dress-1917', pose: 'talk', at: [-10.3, 34.4], turn: facing([-10.3, 34.4], [-10, 32.1]), palette: [0x3a3a44, 0xcfc4ae, 0x8a3a2a], height: 1.62,
      note: ours('Покупательница пересчитывает сдачу.', 'Наше допущение.') },
    { id: 'su-nepman', space: 'square', dress: 'suit-1917', pose: 'talk', at: [4, 32.1], turn: 180, palette: [0x4a4238, 0x2c2a28, 0xe8e4da], height: 1.76,
      note: once('Нэпман за столом с золотом.', 'Маккензи: летом 1922 года многие делали «большие деньги, в основном спекуляцией» (p. 211). Костюм, стол и монета — наши.', at('mackenzie1923', 'p. 211')) },
    { id: 'su-starik-kupets', space: 'square', dress: 'frockcoat-19c', pose: 'talk', at: [4.4, 34.5], turn: facing([4.4, 34.5], [4, 32.1]), palette: [0x2a2a2e, 0x3a3a3e, 0xd8d0c0], height: 1.7,
      note: ours('Старик торгуется за десятку.', 'Наше допущение.') },
    { id: 'su-kartochnitsa', space: 'square', dress: 'dress-1917', pose: 'stand', at: [9, 32.1], turn: 180, palette: [0x2a2624, 0x8a7a64, 0x5a6a3a], height: 1.58,
      note: ours('Торговка разной мелочью.', 'Наше допущение.') },
    { id: 'su-gazetchik', space: 'square', dress: 'worker-1917', pose: 'work', at: [14, 32.1], turn: 180, palette: [0x4a443e, 0x3a342e, 0x4a443e], height: 1.53,
      note: ours('Подросток торгует газетами.', 'Наше допущение: подростки-торговцы были на улицах Москвы — снимок «Дети — уличные торговцы напротив гостиницы „Метрополь“, Москва, 1921» в книге Маккензи (вклейка к p. 82).', at('mackenzie1923', 'вклейка к p. 82')),
      does: [{ act: 'sell', holds: 'newspaper', with: 'su-chitatel', note: ours('Протягивает газету прохожему.', 'Подростки-торговцы на улицах Москвы — снимок у Маккензи (вклейка к p. 82); что этот торговал газетами, — наше.', at('mackenzie1923', 'вклейка к p. 82')) }] },
    { id: 'su-chitatel', space: 'square', dress: 'suit-1917', pose: 'read', at: [14.4, 34.4], turn: facing([14.4, 34.4], [14, 33]), palette: [0x3a3c40, 0x2c2e32, 0xe8e4da], height: 1.74,
      note: ours('Прохожий читает газету с лотка.', 'Наше допущение.'),
      does: [{ act: 'read', holds: 'newspaper', note: ours('Читает газету, купленную с лотка.', 'Наше допущение, как и сама фигура: какие газеты продавали на Сухаревке, источник не пишет.') }] },
    { id: 'su-sborshchitsa', space: 'square', dress: 'dress-1917', pose: 'talk', at: [19, 32.1], turn: 180, palette: [0x24262a, 0xe0d6c4, 0xb03028], height: 1.65,
      note: ours('Сборщица на помощь голодающим.', 'Наше допущение: сбор на рынке не описан. Что сборы шли в пользу голодающих, видно у Маккензи (игорные дома Петрограда, p. 212).', at('mackenzie1923', 'p. 212')) },
    { id: 'su-bukinist', space: 'square', dress: 'blouse-1880s', pose: 'work', at: [-15, 32.1], turn: 180, palette: [0x5a4e40, 0x3a3430, 0x2a2420], height: 1.68,
      note: once('Старый букинист.', 'Гиляровский о сухаревских букинистах и об одном, «который ещё торгует и теперь» (с. 40—41) — в 1926 году; облик — наш.', at('giliarovsky1926', 'с. 40—41')) },
    { id: 'su-student', space: 'square', dress: 'suit-1917', pose: 'read', at: [-14.7, 34.5], turn: facing([-14.7, 34.5], [-15, 33]), palette: [0x2a3040, 0x22262e, 0xd8d0c0], height: 1.8, years: 21,
      note: ours('Студент листает книгу.', 'Наше допущение.') },
    /* the «развал»: a lady of the old world with her furs, a buyer haggling */
    { id: 'su-byvshaya', space: 'square', dress: 'gown-19c', pose: 'stand', at: [-23.6, 36.0], turn: facing([-23.6, 36.0], [-21.9, 38.1]), palette: [0x2c2a34, 0x3e3438, 0x6a2a3a], height: 1.66,
      note: once('Дама из «бывших» продаёт шубу.', 'Маккензи: на рынках Москвы продавали шубы и платья «некогда состоятельных» (p. 18), жена профессора жила «на шифоньер» (p. 42). Кто она — наше.', at('mackenzie1923', 'p. 18, 42')) },
    { id: 'su-baryshnik', space: 'square', dress: 'suit-1917', pose: 'talk', at: [-21.9, 38.1], turn: facing([-21.9, 38.1], [-23.6, 36.0]), palette: [0x5a5048, 0x3a3430, 0xc8bca6], height: 1.71,
      note: once('Перекупщик сбивает цену.', 'Гиляровский: продающего «окружат барышники», вырвут вещь за бесценок и «тут же на глазах перепродадут втридорога» (с. 33) — о старой Сухаревке.', at('giliarovsky1926', 'с. 33')) },
    { id: 'su-shnurki', space: 'square', dress: 'frockcoat-19c', pose: 'stand', at: [-8.4, 36.8], turn: 160, palette: [0x34302c, 0x2a2826, 0xe0dace], height: 1.75,
      note: once('Старый господин продаёт шнурки.', 'Маккензи встретил уличного торговца шнурками для ботинок, который оказался членом последней Думы (p. 38); где это было, он не пишет. Здесь — наше.', at('mackenzie1923', 'p. 38')) },
    /* the bread tray and the boys about it */
    { id: 'su-kalachnitsa', space: 'square', dress: 'dress-1917', pose: 'work', at: [-3.4, 37.4], turn: 172, palette: [0x403630, 0x9a8a70, 0xd8d0c0], height: 1.6,
      note: ours('Торговка калачами у лотка.', 'Наше допущение, как и лоток.') },
    { id: 'su-besprizornik-1', space: 'square', dress: 'worker-1917', pose: 'walk', at: [-1.2, 40.2], path: [[-8.4, 41.2], [2.6, 39.6]], palette: [0x5a5248, 0x4a4238, 0x5a5248], height: 1.5,
      note: ours('Беспризорный мальчишка бродит у лотка.', 'Наше допущение. В Москве 1922 года было 800 интернатов, «большей частью для сирот» (Маккензи, p. 210); беспризорных на этом рынке источник не описывает.', at('mackenzie1923', 'p. 210')) },
    { id: 'su-besprizornik-2', space: 'square', dress: 'worker-1917', pose: 'stand', at: [-5.6, 39.6], turn: facing([-5.6, 39.6], [-3.2, 38.3]), palette: [0x3e3a34, 0x2e2a26, 0x3e3a34], height: 1.52,
      note: ours('Второй мальчишка смотрит на калачи.', 'Наше допущение.') },
    { id: 'su-militsioner', space: 'square', dress: 'worker-1917', pose: 'stand', at: [6.4, 41.2], turn: facing([6.4, 41.2], [6, 30]), palette: [0x1e2228, 0x1a1c20, 0xa82a22], height: 1.78,
      note: ours('Милиционер у трамвайной линии.', 'Наше допущение: формы московской милиции 1922 года мы не нашли; тёмная куртка, фуражка и красная повязка — по общему облику 1917—1922 годов.') },
    { id: 'su-izvozchik', space: 'square', dress: 'peasant-19c', pose: 'stand', at: [22.4, 49.4], turn: facing([22.4, 49.4], [18, 44]), palette: [0x2a2a30, 0x3a3634, 0x6a5a40], height: 1.74, years: 52, wears: { coat: 'poddyovka', color: 0x232a3a, hat: 'peakcap', hatColor: 0x1e2026, sash: 0x6a2a24, feet: 'boots' },
      note: once('Извозчик ждёт седока.', 'Маккензи: его московский извозчик в прошлом был экспортным купцом с конторами в Париже и Лондоне, купил пролётку — «гораздо более лёгкая жизнь» (p. 38).', at('mackenzie1923', 'p. 38')) },
    /* the peasants with their carts, the porters and passers-by of the aisles */
    { id: 'su-krestyanin-1', space: 'square', dress: 'peasant-19c', pose: 'work', at: [-46.2, 37.6], turn: facing([-46.2, 37.6], [-47, 39.5]), palette: [0xd8ccb0, 0x5a5048, 0xa03a2a], height: 1.72,
      note: once('Крестьянин разгружает телегу.', 'Газета в передаче Милюкова: деревня везёт продовольствие на Сухаревку (p. 199). Облик — наш.', at('miliukov1922', 'p. 199')) },
    { id: 'su-krestyanka', space: 'square', dress: 'dress-1917', pose: 'carry', holds: 'basket', at: [-30, 28.6], path: [[-13, 28.2], [-30, 28.6]], palette: [0x6a4a3a, 0xc8bca6, 0xc0402e], height: 1.6,
      note: ours('Крестьянка несёт корзину.', 'Наше допущение.') },
    { id: 'su-krestyanin-2', space: 'square', dress: 'peasant-19c', pose: 'carry', holds: 'sack', at: [20, 28.9], path: [[36, 28.6], [20, 28.9]], palette: [0xb8ac90, 0x4a4440, 0x6a5a3a], height: 1.69,
      note: ours('Мужик тащит мешок.', 'Наше допущение.') },
    { id: 'su-nosilshik', space: 'square', dress: 'worker-19c', pose: 'carry', holds: 'sack', at: [30, 19.6], path: [[10, 19.8], [30, 19.6]], palette: [0x3a3330, 0x4a4440, 0xd8d0c0], height: 1.77,
      note: ours('Носильщик с мешком.', 'Наше допущение.') },
    { id: 'su-matros', space: 'square', dress: 'sailor-1917', pose: 'walk', at: [-21, 19.4], path: [[-40, 19.7], [-21, 19.4]], palette: [0x1c1f26, 0x1c1f26, 0xe8e4da], height: 1.76,
      note: ours('Матрос идёт по рынку.', 'Наше допущение.') },
    { id: 'su-rabochiy', space: 'square', dress: 'worker-1917', pose: 'carry', holds: 'bundle', at: [8, 10.6], path: [[-12, 10.4], [8, 10.6]], palette: [0x2e2b28, 0x4e4a46, 0x2e2b28], height: 1.73,
      note: once('Рабочий с узлом.', 'Маккензи: рабочий получал 35 миллионов в месяц и брался в свободное время за любую подработку, чтобы не голодать (p. 211). Узел — наш.', at('mackenzie1923', 'p. 211')) },
    { id: 'su-pokupatelnitsa-2', space: 'square', dress: 'dress-1917', pose: 'stand', holds: 'jar', at: [-24.6, 25.4], turn: facing([-24.6, 25.4], [-24.5, 24]), palette: [0x2e2a28, 0x8d7d66, 0x3e3a4a], height: 1.63,
      note: ours('Покупательница с кувшином у лотка.', 'Наше допущение.') },
    { id: 'su-ogorodnitsa', space: 'square', dress: 'dress-1917', pose: 'work', at: [-19.2, 23.0], turn: 180, palette: [0x52463a, 0xc8bca6, 0x2c3e5a], height: 1.6,
      note: ours('Торговка овощами за лотком.', 'Наше допущение.') },
    { id: 'su-lavochnik', space: 'square', dress: 'worker-19c', pose: 'work', at: [13.6, 23.0], turn: 180, palette: [0x34302c, 0x4a4440, 0xe6dfcf], height: 1.7,
      note: ours('Лавочник в фартуке.', 'Наше допущение.') },
    { id: 'su-dama', space: 'square', dress: 'gown-19c', pose: 'walk', at: [-36, 10.6], path: [[-20, 10.8], [-36, 10.6]], palette: [0x3a3440, 0x2a2428, 0xd9cfc0], height: 1.64,
      note: ours('Дама с прежних времён идёт вдоль рядов.', 'Наше допущение.') },
    { id: 'su-demobil', space: 'square', dress: 'greatcoat-1917', pose: 'stand', at: [32.8, 36.2], turn: facing([32.8, 36.2], [31, 37.6]), palette: [0x6b6a5c, 0x4d4a3c, 0x3a3328], height: 1.78,
      note: ours('Демобилизованный в шинели у развала.', 'Наше допущение: что он продаёт шинель, источник не пишет.') },
    { id: 'su-babka', space: 'square', dress: 'dress-1917', pose: 'stand', at: [30.2, 38.8], turn: facing([30.2, 38.8], [31, 37.6]), palette: [0x2a2a2e, 0x6a6058, 0x4a4038], height: 1.55,
      note: ours('Старуха торгует с рогожи.', 'Наше допущение.') },
  ],
  view: 'city',
  clutter: [...clutter, ...BUL_CLUTTER],
  groves: [
    { tree: 'lime', at: [[30, -70], [40, -70], [92, -70], [102, -70], [-150, 66], [150, -66]], height: 11,
      note: ours('Липы у больницы и вдоль домов.', 'Наше допущение: деревьев площади 1922 года мы не читали.') },
  ],
  smoke: [[-60, 13.5, 74], [40, 16, -78], [-110, 13.5, -74], [100, 16, 74]],
  sources: [
    ...BUL_SOURCES,
    { id: 'giliarovsky1926', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'В. А. Гиляровский',
      title: 'Москва и москвичи: воспоминания. М., 1926', year: 1926,
      url: 'https://archive.org/details/giljarovskijvamoskvaimoskvichivospomi34',
      note: 'Очевидец старой Сухаревки («Я много лет часами ходил по площади», с. 33). Глава «Сухаревка», с. 31—55; с. 31 (л. 34) и 49 (л. 52) сверены по снимкам, с. 32, 33, 40, 41 — по распознанному тексту. Это рассказ о рынке до революции; о 1922 годе в главе нет ни строки. Прочитано 23.12.2026.' },
    { id: 'mackenzie1923', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'F. A. Mackenzie',
      title: 'Russia before Dawn. London: T. Fisher Unwin, 1923', year: 1923,
      url: 'https://archive.org/details/russiabeforedawn00mack',
      note: 'Британский журналист, бывал в Москве с осени 1921 по декабрь 1922 года (посвящение: «Moscow, December 1922»). Страницы — по колонтитулам на снимках (номера page_numbers.json с ними не совпадают): p. 18—19, 38, 41—42 (осень 1921), 100, 207—213 (лето 1922), 273, вклейка к p. 82. P. 38, 42, 211 и вклейка сверены по снимкам л. 49, 53, 240, 98. Пересказ и цитаты — перевод редакции. Прочитано 23.12.2026.' },
    { id: 'harrison1921', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'Marguerite E. Harrison',
      title: 'Marooned in Moscow: The Story of an American Woman Imprisoned in Russia. New York: George H. Doran, [1921]', year: 1921,
      url: 'https://archive.org/details/maroonedinmoscow00harr',
      note: 'Американская журналистка в Москве 1920 года. P. 96 (л. 102) — по распознанному тексту; перевод редакции. Прочитано 23.12.2026.' },
    { id: 'miliukov1922', sourceType: 'memoir', host: 'facsimile', authorOrInstitution: 'P. N. Miliukov',
      title: 'Russia To-day and To-morrow. New York: The Macmillan Company, 1922', year: 1922,
      url: 'https://archive.org/details/russiatodayandto011403mbp',
      note: 'Лидер кадетов в эмиграции; на p. 199 он цитирует по-английски газету «Экономическая жизнь» о Сухаревке, без номера и даты. P. 198—199 (л. 217—218) — по распознанному тексту; обратный перевод — редакции. Прочитано 23.12.2026.' },
    { id: 'vsyamoskva1922', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Универсальное издательство',
      title: 'Вся Москва: настольный справочник. М.: Универсальное изд-во, 1922', year: 1922,
      url: 'https://archive.org/details/vsjamoskvanastolnyjspravochnikm19238',
      note: 'Справочник 1922 года: линия трамвая «Б» (Садовое кольцо) через Сухаревскую площадь (с. 123); список артелей, раздел «Пищевые» (с. 201—209): «Образцовое хозяйство» — М. Сухаревская пл. (с. 205), «Парижский пекарь» — Сретенка, Б. Сухаревский (с. 206), «Старая Аркадия» — Сретенка, М. Сухаревск. пл. (с. 209, сверено по снимку л. 212; с. 123, 205, 206 — по распознанному тексту). Прочитано 23.12.2026.' },
    { id: 'moskva1915', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Е. А. Звягинцев, М. Н. Коваленский, М. С. Сергеев, К. В. Сивков (ред.); Историческая комиссия Общества распространения технических знаний',
      title: 'Москва. Путеводитель. М.: Т-во И. Н. Кушнерев и К°, 1915', year: 1915,
      url: 'https://archive.org/details/moskvaputevoditelm191551',
      note: 'Путеводитель эпохи: Сухарева башня — архитектура и даты (с. 342, сверено по снимку л. 363), её имя (с. 90), воскресная Сухаревка (с. 224—225). Дореформенная орфография осовременена. Прочитано 23.12.2026.' },
    { id: 'vsyamoskva1926', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Государственное издательство',
      title: 'Вся Москва в кармане: справочник-путеводитель. М.; Л.: Гос. изд-во, 1926', year: 1926,
      url: 'https://archive.org/details/vsjamoskvavkarmanespravochnikputevodi41',
      note: 'Сухаревская площадь и башня, реставрация 1925 года, Шереметевская больница (с. 81); Московский коммунальный музей в Сухаревой башне (с. 208). По распознанному тексту, прочитано 23.12.2026.' },
    { id: 'nashe1926', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Валютное управление Народного комиссариата финансов СССР',
      title: 'Наше денежное обращение: сборник материалов по истории денежного обращения в 1914—1925 гг. М., 1926', year: 1926,
      url: 'https://archive.org/details/nashedenezhnoeobrascheniesbornikmateria625',
      note: 'Изложение задним числом — отметка S. С. 22—23 (л. 37—38) прочитаны 23.12.2026 по распознанному тексту, с. 22 сверена по снимку (data/research/v90/raw/life.json, голос rev-voice-life-29); с. 25 — по той же записи (rev-voice-life-30).' },
    { id: 'katsenelenbaum1924', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'З. С. Каценеленбаум',
      title: 'Денежное обращение России 1914—1924. М.; Л.: Экономическая жизнь, 1924', year: 1924,
      url: 'https://archive.org/details/katsenelenbaumzsdenezhnoeobrascheniero54',
      note: 'Монография — отметка S. С. 84 (л. 89, таблица цены золотой десятирублёвки в Москве по месяцам 1920—1923 гг.) сверена по снимку; с. 56 (л. 61) — по распознанному тексту; с. 95 — по записи исследовательской базы (life.json). Прочитано 23.12.2026.' },
    { id: 'fisher1927', sourceType: 'academic_monograph', host: 'facsimile', authorOrInstitution: 'H. H. Fisher',
      title: 'The Famine in Soviet Russia 1919—1923: The Operations of the American Relief Administration. New York: The Macmillan Company, 1927', year: 1927,
      url: 'https://archive.org/details/famineinsovietru00fish',
      note: 'История ARA, написанная по её архиву, — отметка S. P. 52 (воззвание Горького от 13 июля 1921 г., напечатано 23 июля), p. 292 и 373 (число получавших паёк) — по распознанному тексту, 23.12.2026; перевод редакции.' },
    { id: 'abc1920', sourceType: 'archival_doc', host: 'facsimile', authorOrInstitution: 'Н. Бухарин, Е. Преображенский',
      title: 'Азбука коммунизма: популярное объяснение программы Российской коммунистической партии большевиков. Петербург: Гос. изд-во, 1920', year: 1920,
      url: 'https://archive.org/details/buharinniazbukakommunizmapopuljarnoeo73',
      note: 'Предисловие подписано 15 октября 1919 г. Гл. XV, § 121, с. 265 — по записи исследовательской базы (data/research/v90/raw/F.json, голос rev-voice-e1-after-2, сверено по снимку л. 270).' },
  ],
  weather: { cover: 0.3, snow: false,
    note: ours('Летнее утро — по дате.', 'Погоды 16 июля 1922 года в Москве прочитанные источники не записали.') },
  gaps: [
    'Сухаревку именно лета 1922 года не описывает ни один прочитанный очевидец: Гиляровский пишет о старом рынке до революции, Харрисон — о «нелегальной» Сухаревке 1920 года, Маккензи — о Москве 1921—1922 годов, но не о самой площади. Сцена собрана из этих свидетельств и справочника «Вся Москва» 1922 года.',
    'Цены на фунт хлеба и бублик летом 1922 года в Москве мы не нашли: на лотке — слова московской учительницы осенью 1921 года (Маккензи, p. 41). Есть только цены лета 1922-го на золото (Каценеленбаум, с. 84), извозчика, обед и жалованье (Маккензи, p. 211).',
    'Патент на торговлю не показан: его образца и текста положения о промысловом налоге 1921 года в открытых копиях мы не нашли.',
    'Монета на столе — общая модель серебристого тона с профилем на лицевой стороне, а не изображение золотой десятки Николая II.',
    'Червонца на рынке нет: его выпустили только 27 ноября 1922 года — он в пасхалке и во «Векторе».',
    'Карточка, газета, листок о голодающих и вывеска — наши вещи, их образцов мы не видели; слова на них — из источников, буквы не воспроизведены. Номер «Экономической жизни» с заметкой о Сухаревке не найден: слова газеты — в английском переводе у Милюкова.',
    'Лица у людей рынка свои, ни с кого не списаны: названных людей в сцене нет, их записей в полосе «Портреты» эта сцена не требует. У женщин в платках волос не видно, у мужчин причёски и головные уборы разные: картузы, фуражки, бескозырка, непокрытые головы.',
    'Формы московской милиции 1922 года мы не нашли: у милиционера — общая тёмная куртка с повязкой.',
    'Беспризорники, карманники и облавы на рынке не изображены как события: воровство, о котором пишет Гиляровский (с. 50), и насилие в сцене не показаны.',
    'День (воскресенье, 16 июля) и час выбраны нами: Гиляровский называет воскресенье днём торга старой Сухаревки (с. 32); был ли рынок в 1922 году ежедневным, мы не читали.',
  ],
};
