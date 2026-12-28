/* field3d/room/wet.ts — P-15, the set «a person near by»: cloth that has been in the water. Up to a line on the figure (metres over the soles of a
   figure at rest, 1.7 m tall) the cloth is much darker, has a sheen and clings: a skirt, a shirt's hem, trousers draw in to the legs. The line is
   not level: the water has crept up the weave higher here than there, and a hand's breadth over it the cloth is damp, darker still than dry.
   The skin keeps its tone; wet hair darkens and shines. A scene says how high each figure is wet with `BuiltPeople.wet(i, line)` (people.ts);
   none is, unless a scene says so; and only a scene built with `buildPeople(figures, { wet: true })` compiles the wet cloth at all. Everything here is a function of the figure's rest shape and its line, so a scene played back or wound
   to any moment shows the same. */
import { MAX_PEOPLE as MAX_FIGURES } from '../../types/sandbox';

/** four figures to a vector: the line of each (0: dry) */
export const WET_SLOTS = Math.ceil(MAX_FIGURES / 4);
export const WET_VERTEX = {
  /* (a scene with no water in it builds its people dry, buildPeople({ wet: false }): no line, no cling, nothing to compile) */
  dry: 'vec3 wetCling(vec3 p, float fig, float stuff) { return p; }',
  pars: `uniform vec4 uWet[${WET_SLOTS}];\nvarying float vWetLine;
float wetLineOf(float fig) { int wf = int(fig + .5); return uWet[wf / 4][wf - 4 * (wf / 4)]; }
/* the wet cloth below the hips drawn in toward the nearer leg: much where it hangs free (a skirt, a long shirt), little where it already
   lies on the leg (trousers); the stuff is in aStuff.x (cloth.ts STUFF: 2 wool, 3 linen, 8 plain) */
vec3 wetCling(vec3 p, float fig, float stuff) {
  float line = wetLineOf(fig);
  if (!(line > 0.) || !(stuff > 1.5 && stuff < 3.5 || stuff > 7.5 && stuff < 8.5) || p.y > .98) return p;
  float under = 1. - smoothstep(line - .06, line + .04, p.y), side = p.x < 0. ? -1. : 1.;
  vec2 leg = vec2(side * .092, .004), off = p.xz - leg;
  float free = smoothstep(.07, .18, length(off));
  vec2 q = leg + off * (1. - under * (.06 + .2 * free) * smoothstep(.98, .86, p.y));
  return vec3(q.x, p.y, q.y);
}`,
  /* after CLOTH_VERTEX.main, which has made vRest */
  main: 'vWetLine = wetLineOf(aFig);',
};
export const WET_FRAGMENT = {
  pars: 'varying float vWetLine;',
  /* after the colour of the stuff (vCloth.x: the stuff, cloth.ts STUFF): the line wanders by some 5 cm about the weave, drawn near by */
  color: (near: boolean): string => `float vWet = 0., vDamp = 0.;
  if (vWetLine > 0.) {
    float wander = ${near ? 'clNear > 0. ? .05 * (clNoise(vRest * vec3(7., 2.2, 7.) + vCloth.z * 3.) - .5) + .016 * (clNoise(vRest * 38. + vCloth.z) - .5) : 0.' : '0.'};
    float at = vRest.y - wander;
    vWet = 1. - smoothstep(vWetLine - .012, vWetLine + .012, at);
    vDamp = 1. - smoothstep(vWetLine, vWetLine + .1, at);
    float st = vCloth.x, dark = st < .5 ? .94 : st < 1.5 ? .6 : st > 8.5 ? 1. : st > 4.5 && st < 5.5 ? .9 : .5;
    diffuseColor.rgb *= mix(1., dark, vWet) * mix(1., .9, vDamp * (1. - vWet));
  }`,
  rough: 'float vWetR = 0.; if (vWetLine > 0.) { vWetR = 1. - smoothstep(vWetLine - .012, vWetLine + .012, vRest.y); } if (vWetLine > 0. && vCloth.x < 8.5) roughnessFactor = mix(roughnessFactor, vCloth.x > 4.5 && vCloth.x < 5.5 ? roughnessFactor : .52, vWetR);',
};
