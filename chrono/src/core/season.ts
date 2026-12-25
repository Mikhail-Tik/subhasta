/* core/season.ts — where snow lies on the globe on a date (BOARD L-15). A chapter has one mood for all its scenes, and a chapter may
   run from Madrid in May to the ice of the Gulf of Bothnia in March; so the snow is not the mood's alone. The date gives the line
   of snow, the place is over it or under it, and the mood — what the chapter's sources say of its weather — may bring the line
   down to the scene's place, but only in a season when snow can lie there.

   The line itself is an assumption of ours (a reconstruction): the usual run of the snow cover over the northern half of the world,
   rounded to degrees; no single winter is claimed by it. */
import { clamp, lerp, smoothstep } from './math';

/** The latitude, deep in the continent, north of which snow lies on a day of the year (day, degrees). */
const LINE: readonly (readonly [number, number])[] = [
  [1, 49], [25, 47], [51, 47], [69, 50], [84, 53.5], [100, 58], [121, 65], [140, 70], [161, 76], [196, 88], [244, 82], [263, 74], [283, 68],
  [298, 63], [314, 58], [329, 54], [344, 51.5],
];
/** The mild air of the Atlantic: how many degrees it takes from the cold of a place, and about which meridian. */
export const MILD = { by: 14, lng: -8, width: 24 } as const;
/** Mountains hold snow as if they lay further north: where, half-widths in latitude and longitude, by how many degrees. */
export const HEIGHTS: readonly (readonly [lat: number, lng: number, dLat: number, dLng: number, by: number])[] = [
  [45.3, 6.9, 0.9, 0.9, 36], [46.5, 9.4, 0.6, 1.8, 36], [47.0, 12.6, 0.55, 1.8, 34],        // the Alps, west to east
  [42.7, 0.6, 0.35, 1.3, 30],                                                             // the Pyrenees
  [43.3, 42.2, 0.5, 1.3, 36], [42.5, 45.2, 0.5, 1.3, 36], [39.8, 42.8, 1.2, 2.4, 18],        // the Caucasus, the Armenian highland
  [49.2, 20.0, 0.35, 0.9, 20], [48.4, 23.7, 0.4, 0.9, 13], [47.4, 25.0, 0.6, 0.55, 14],     // the Carpathians, round their arc
  [46.4, 26.0, 0.6, 0.4, 12], [45.5, 25.2, 0.28, 0.8, 18], [45.4, 23.4, 0.3, 0.8, 19],
  [42.7, 24.7, 0.22, 1.3, 15], [42.0, 23.6, 0.35, 0.5, 19],                                 // the Balkan range, Rila
  [44.3, 16.7, 0.45, 0.8, 13], [42.9, 19.2, 0.5, 0.8, 17],                                  // the Dinaric mountains
  [61.3, 8.2, 1.2, 1.3, 18], [67.0, 16.0, 1.8, 2.2, 14],                                   // the Scandinavian mountains
  [61.0, 59.2, 4.0, 1.2, 6],                                                              // the Urals
];
/** Half the breadth of the belt over which the cover thins out, in degrees. */
export const BELT = 3.5;
/** How white the ground is where snow lies whole. */
export const WHITE = 0.8;

export function snowLine(dayOfYear: number): number {
  const d = ((((dayOfYear - 1) % 365) + 365) % 365) + 1;
  let i = LINE.length - 1;
  while (i > 0 && LINE[i]![0] > d) i--;
  const a = LINE[i]!, b = LINE[(i + 1) % LINE.length]!, to = b[0] > a[0] ? b[0] : b[0] + 365;
  return lerp(a[1], b[1], smoothstep(0, 1, (d - a[0]) / (to - a[0])));
}
/** The latitude a place is as cold as, deep in the continent and by the sea's level. */
export function coldOf(lat: number, lng: number): number {
  let c = lat - MILD.by * Math.exp(-(((lng - MILD.lng) / MILD.width) ** 2));
  for (const [y, x, dy, dx, by] of HEIGHTS) c += by * Math.exp(-(((lat - y) / dy) ** 2) - ((lng - x) / dx) ** 2);
  return c;
}
/** How much of the ground is under snow: 0..1. */
export const coverAt = (lat: number, lng: number, line: number): number => smoothstep(line - BELT, line + BELT, coldOf(lat, lng));

/** Whether a place lies in its winter on a day of the year: snow over more than half of its ground. */
export const inWinter = (dayOfYear: number, lat: number, lng: number): boolean => coverAt(lat, lng, snowLine(dayOfYear)) > 0.5;

/** The line of a scene: the season's own, brought down to the scene's place as far as its mood asks for snow and the season allows. */
export function sceneSnow(dayOfYear: number, lat: number, lng: number, wish: number): { line: number; cover: number } {
  const line = snowLine(dayOfYear), cold = coldOf(lat, lng), own = coverAt(lat, lng, line);
  const want = clamp(wish / WHITE) * (1 - smoothstep(6, 11, line - cold));
  if (want <= own) return { line, cover: own };
  const x = 0.5 - Math.sin(Math.asin(1 - 2 * want) / 3);       // smoothstep undone
  return { line: cold + BELT - 2 * BELT * x, cover: want };
}

const f = (x: number): string => (Number.isInteger(x) ? `${x}.` : `${x}`);
/** The same for the globe's shader: `snowCover(lat, lng, line, torn, rough)`, from the same numbers. `torn` (degrees) tears the edge of the
 *  cover; it is added to the cold of the place, never to its latitude: a mountain range is narrower than the tear, and a shifted latitude
 *  finds the range along the noise's own contours, as rings (BOARD L-41). `rough` (degrees) is the relief's say, in the mountains only:
 *  the ridges and the slopes lit from the north-west hold snow longer than the valleys. */
export const SNOW_GLSL = /* glsl */ `
float snowCover(float lat, float lng, float line, float torn, float rough){
  vec2 e = vec2((lng - ${f(MILD.lng)}) / ${f(MILD.width)}, 0.);
  float c = lat - ${f(MILD.by)} * exp(-e.x * e.x), m = 0.;
${HEIGHTS.map(([y, x, dy, dx, by]) => `  e = vec2((lat - ${f(y)}) / ${f(dy)}, (lng - ${f(x)}) / ${f(dx)}); m += ${f(by)} * exp(-dot(e, e));`).join('\n')}
  return smoothstep(line - ${f(BELT)}, line + ${f(BELT)}, c + m + torn + rough * min(m * .1, 1.));
}`;

/** How burnt and gone to straw the grass of the open country is on a day of the year, 0..1, in the middle latitudes of the north: green
 *  from the spring, dry from the hay harvest on, driest before the snow, and last year's straw until the new grass covers it. A
 *  reconstruction: the usual run of a meadow's year, no single summer is claimed by it. */
const STRAW: readonly (readonly [number, number])[] = [[1, 0.9], [95, 0.8], [128, 0.12], [160, 0], [186, 0.12], [222, 0.45], [257, 0.62], [288, 0.8], [320, 0.92]];
export function dryness(dayOfYear: number): number {
  const d = ((((dayOfYear - 1) % 365) + 365) % 365) + 1;
  let i = STRAW.length - 1;
  while (i > 0 && STRAW[i]![0] > d) i--;
  const a = STRAW[i]!, b = STRAW[(i + 1) % STRAW.length]!, to = b[0] > a[0] ? b[0] : b[0] + 365;
  return lerp(a[1], b[1], smoothstep(0, 1, (d - a[0]) / (to - a[0])));
}

export type Season = 'leaf' | 'autumn' | 'bare';
/** The leaves on a day of the year at a latitude (the rule and its bounds: field3d/room/treekit.ts seasonOf): in leaf, turning (`k`, how far
 *  the autumn has come, 0..1) or bare. One rule for the 1:1 scenes, the battlefields and their woods afar. */
export function foliageOn(dayOfYear: number, lat: number): { season: Season; k: number } {
  const doy = lat < 0 ? ((dayOfYear + 182 - 1) % 365) + 1 : ((((dayOfYear - 1) % 365) + 365) % 365) + 1;
  const a = Math.min(Math.max(Math.abs(lat), 35), 66);
  const bare = 296 + (57 - a) * 3.2, turned = bare - 22, turning = bare - 58;
  const leaf = 128 + (a - 55) * 3, buds = leaf - 18;
  if (doy >= bare || doy < buds) return { season: 'bare', k: 1 };
  if (doy >= turning) return { season: 'autumn', k: Math.min(1, (doy - turning) / (turned - turning)) };
  return { season: 'leaf', k: 0 };
}
