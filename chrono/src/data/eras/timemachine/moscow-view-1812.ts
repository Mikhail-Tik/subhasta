/* timemachine/moscow-view-1812.ts — Moscow of 1812 as it is seen from a place to the west of it (L-71; taken out of poklonnaya-1812.ts
   without a change). It stands by bearing and distance, our reckoning from approximate coordinates that no gazetteer has checked. The
   Kremlin and the Novodevichy convent are schemes: the run of the walls, the number and the height of the towers are approximate. The
   other churches and the houses are a type, not a portrait: their number and their places are ours. The town was laid out once, from the
   Poklonnaya hill (`MOSCOW_FROM_HILL`); another scene sees the same houses and churches from its own place (`moscowFrom`). */

import type { SkylineItem, V2 } from '../../../types/sandbox';

/** the crown of the Poklonnaya hill; bearings go clockwise from north, x east, z south (−z north) */
export const HILL: V2 = [55.7317, 37.5067];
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
export const IVAN = from(55.7506, 37.6178);          // the bell tower of Ivan the Great: 7,2 km, bearing 73°
const NOVO = from(55.7262, 37.5562);          // the Smolensk cathedral of the Novodevichy convent: 3,2 km, bearing 101°
export const GROUND = -40.5;                         // the plain under the hill and the town, metres below the summit (ours)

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

export const MOSCOW_FROM_HILL: SkylineItem[] = [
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

/** The same town from another place: every house-lined sector, church and wall at its own bearing and distance from there. `base`: how
 *  the town's ground lies to that scene's floor, metres. The ground itself and the village of Fili are the hill's alone. */
export function moscowFrom([lat, lng]: V2, base: number): SkylineItem[] {
  const [b0, d0] = from(lat, lng), ex = Math.sin(b0 * D2R) * d0, ez = -Math.cos(b0 * D2R) * d0;
  const seen = (b: number, d: number): [number, number] => { const x = Math.sin(b * D2R) * d - ex, z = -Math.cos(b * D2R) * d - ez; return [((Math.atan2(x, -z) / D2R) + 360) % 360, Math.hypot(x, z)]; };
  return MOSCOW_FROM_HILL.filter((it) => it.type !== 'ground' && it.base === GROUND).map((it): SkylineItem => {
    if (!Array.isArray(it.bearing)) { const [bearing, distance] = seen(it.bearing as number, it.distance as number); return { ...it, bearing, distance, base } as SkylineItem; }
    /* a sector: its corners and the middles of its sides from the new place (the town lies to the east: no bearing goes through north) */
    const [a, b] = it.bearing, ds = Array.isArray(it.distance) ? it.distance : [it.distance], at = [0, 0.25, 0.5, 0.75, 1].flatMap((t) => ds.map((d) => seen(a + (b - a) * t, d)));
    const bearing: [number, number] = [Math.min(...at.map((q) => q[0])), Math.max(...at.map((q) => q[0]))];
    const distance = ds.length > 1 ? [Math.min(...at.map((q) => q[1])), Math.max(...at.map((q) => q[1]))] : at.reduce((m, q) => m + q[1], 0) / at.length;
    return { ...it, bearing, distance, base } as SkylineItem;
  });
}
