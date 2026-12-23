/* field3d/shared/daylight.ts — one light of the hour for the scenes on foot and for the fields (board task L-5).

   The fields light in display values: a surface shows its colour × (sky + sun·cosine), and the picture is taken to linear light for
   the filmic curve (common.ts airOf, post.ts). A 1:1 scene lights in linear light. Here the same table is read into it: the lamp of
   the sky is what the field's shade shows, and the sun is what the field's sunlit face shows over it — so a man's shadow at two in
   the afternoon is as deep, and a wall at sunset as gold, whichever engine draws the place. A function of the sun's height alone. */
import * as THREE from 'three';
import { airOf } from '../common';

const { smoothstep } = THREE.MathUtils;
/** Display value to linear light, as post.ts takes the field's picture. */
const linear = (c: THREE.Color, k = 1): THREE.Color => new THREE.Color(k * c.r ** 2.2, k * c.g ** 2.2, k * c.b ** 2.2);
const bright = (c: THREE.Color): number => 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
/** The sky's blue held back by half: the field's print does this to the whole picture (post.ts), a scene to its lamp of the sky. */
const muted = (c: THREE.Color): THREE.Color => { const l = bright(c); return c.lerp(new THREE.Color(l, l, l), 0.5); };
/** The night of a scene is lit for the eye used to it: the lamp of the sky does not fall below this. */
const NIGHT = new THREE.Color(0.02, 0.03, 0.06), DUSK = new THREE.Color(0.06, 0.075, 0.13);

export interface OpenAir {
  /** the sun's light on a face turned to it (none once it has set), and the sky's from above and off the ground — linear, their strength within */
  sun: THREE.Color; sky: THREE.Color; ground: THREE.Color;
  /** the sky drawn: overhead, the horizon on the sun's side and away from it; the haze of distance */
  top: THREE.Color; horizon: THREE.Color; anti: THREE.Color; fog: THREE.Color;
  /** how strong the painted surroundings show in polish and metal */
  shine: number;
  /** how far the eye has opened to the dark: the picture's exposure against the day's (1 by day, OPEN once the dusk has gone) — a face and a
   *  coat are then read across a square, on a projector too, and what a fire lights stands out against what it does not (L-23) */
  eye: number;
}
const OPEN = 1.68;

/** The light in the open with the sun at `dir` (unit, y up). Snow gives the sky's light back from below; `grey` is how far the day is
 *  from a fair one (0 … 0.6, the fields' rain in common.ts airOf): the sun dims, the sky goes grey. */
export function openAir(dir: THREE.Vector3, snow = false, grey = 0): OpenAir {
  const air = airOf(dir, { smoke: 0, haze: 0, rain: grey, fire: 0 }), m = Math.max(0.45, dir.y);
  /* a scene's paints are linear and come out darker than the field's under the same curve: the light makes it up; and the eye opens to
     a low sun, as the field's ground does (ground.ts: the sun's light against what it gives open ground at that hour) */
  const gain = 1.75 * (1 + 0.32 * (1 - smoothstep(dir.y, 0.06, 0.42)) * smoothstep(dir.y, -0.2, 0));
  const lit = air.sky.clone().add(air.sunColour.clone().multiplyScalar(m));
  const over = (bright(linear(lit, gain)) - bright(linear(air.sky, gain))) / m * smoothstep(dir.y, -0.018, 0.01);
  /* the sun keeps the table's own colour, whatever sky it is added to */
  const hue = new THREE.Color(air.sunColour.r ** 1.4, air.sunColour.g ** 1.4, air.sunColour.b ** 1.4);
  const sun = over > 0 ? hue.multiplyScalar(over / bright(hue)) : new THREE.Color(0, 0, 0);
  const shade = muted(linear(air.sky, gain)), ground = linear(air.bounce, gain).lerp(shade, snow ? 0.7 : 0);
  const least = NIGHT.clone().lerp(DUSK, smoothstep(dir.y, -0.23, -0.1));
  for (const k of ['r', 'g', 'b'] as const) { shade[k] = Math.max(shade[k], least[k]); ground[k] = Math.max(ground[k], least[k] * 0.35); }
  return { sun, sky: shade, ground, top: linear(air.top), horizon: linear(air.horizon), anti: linear(air.anti), fog: linear(air.horizon.clone().lerp(air.anti, 0.6)), shine: 0.07 + 0.18 * (1 - air.night), eye: 1 + (OPEN - 1) * (1 - smoothstep(dir.y, -0.12, 0.03)) };
}
