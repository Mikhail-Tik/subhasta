/* field3d/room/wet.ts — P-15, the set «a person near by»: cloth that has been in the water. Up to a line on the figure (metres over the soles of a
   figure at rest, 1.7 m tall) and a hand's breadth over it, where the water has crept up, the cloth is darker and has a sheen, the hair darker
   and wet hair shines; the skin keeps its tone. A scene says how high each figure is wet with `BuiltPeople.wet(i, line)` (people.ts); none is,
   unless a scene says so. */
import { MAX_PEOPLE as MAX_FIGURES } from '../../types/sandbox';

/** four figures to a vector: the line of each (0: dry) */
export const WET_SLOTS = Math.ceil(MAX_FIGURES / 4);
export const WET_VERTEX = {
  pars: `uniform vec4 uWet[${WET_SLOTS}];\nvarying float vWet;`,
  /* after CLOTH_VERTEX.main, which has made vRest */
  main: `{ int wf = int(aFig + .5); float line = uWet[wf / 4][wf - 4 * (wf / 4)];
    vWet = line > 0. ? 1. - smoothstep(line - .02, line + .11, vRest.y) : 0.; }`,
};
export const WET_FRAGMENT = {
  pars: 'varying float vWet;',
  /* after the colour of the stuff (vCloth.x: the stuff, cloth.ts STUFF) */
  color: `if (vWet > 0.) { float st = vCloth.x; diffuseColor.rgb *= mix(1., st < .5 ? .93 : st < 1.5 ? .66 : st > 8.5 ? 1. : .45, vWet); }`,
  rough: 'roughnessFactor = mix(roughnessFactor, vCloth.x > 8.5 ? roughnessFactor : .34, vWet);',
};
