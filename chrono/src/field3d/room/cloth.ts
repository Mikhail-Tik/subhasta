/* BOARD L-34: what the people of a 1:1 scene are made of. A figure is one mesh and one draw; each of its pieces carries a mark of its
   stuff, and one shader answers for all of them: wool with a nap and a pale edge, linen, polished leather, brass, gold thread, fur,
   hair, skin. The folds lie where a sleeve bends, a coat is drawn in and a skirt hangs. They are a height in metres over the figure at
   rest, so they go with the limb and never swim; they fade out before they are finer than a pixel, and before the light figure takes
   over (people.ts, NEAR). */

export const STUFF = { skin: 0, hair: 1, wool: 2, linen: 3, leather: 4, metal: 5, braid: 6, fur: 7, plain: 8, eye: 9 } as const;
export type Stuff = (typeof STUFF)[keyof typeof STUFF];

/** how a cloth lies: gathered at an elbow, at a knee, drawn in at the waist, hanging from it, falling from the shoulders, wound aslant */
/** L-62: a point of the hair says in the fold's place how thin the hair grows there (0 … 1, none), and a point of a brow the same over BROW */
export const BROW = 2;
/** P-20: a ribbon of combed hair laid over the cap (figure.ts): RIBBON + how thin its hair grows there; its strands run along it, by its
 *  own place across and along it, which it carries in the painted skin's sheet (skinUv, with skinW.x 0: no skin is painted on it) */
export const RIBBON = 4;
/** P-20: the cap under the ribbons, in skinW.y: its place across is the angle about the head's line front to back (m at 8.5 cm), along
 *  it the depth front to back, and its strands wave, gently over the top and short and steep on the sides and behind the ears */
export const HAIR_CAP = 30;
/** a point of a face says there where its eyes are (mm over the soles at rest), how old it is and how blue the shaven jaw (0 … 1 both; the whole of it for a beard) */
export const faceCode = (eyes: number, old: number, shave: number): number => {
  const nine = (v: number): number => Math.round(9 * Math.min(1, Math.max(0, v)));
  return Math.round(eyes * 1000) * 100 + 10 * nine(old) + nine(shave);
};
export const FOLD = { hat: 0, sleeve: 1, leg: 2, body: 3, skirt: 4, cloak: 5, toga: 6 } as const;
export type Fold = (typeof FOLD)[keyof typeof FOLD];

/** the colours that are only ever metal: silver thread, steel, brass and gilding, bronze */
const BRAID = new Set([0xcfd0cc]), METAL = new Set([0x8c8f94, 0x8d9196, 0xb89a4c, 0xc9a24a, 0xc19a45, 0x9c8038, 0x8a6a34, 0xb08a4a]);
const HIDE = new Set([0x1c1a18, 0x2a1f18]), WOOD = new Set([0x5a3a22, 0x6a4a2e]), PELT = new Set([0x2b211b, 0x32271f, 0x7a5c40]);
const DARK = 0x24211f;

/** what a piece is made of, by its colour and the limb it hangs on, where it does not say so itself: `low` for a shin or a foot, `head` for a hat */
export function stuffOf(color: number, where: 'head' | 'low' | 'body', skin: number): Stuff {
  if (color === skin) return STUFF.skin;
  if (BRAID.has(color)) return STUFF.braid;
  if (METAL.has(color)) return STUFF.metal;
  if (HIDE.has(color) || (color === DARK && where !== 'head')) return STUFF.leather;
  if (WOOD.has(color)) return STUFF.plain;
  if (PELT.has(color)) return STUFF.fur;
  /* what is nearly white is linen: shirts, cravats, breeches, head-cloths */
  return ((color >> 16) + ((color >> 8) & 255) + (color & 255)) / 765 > 0.77 ? STUFF.linen : STUFF.wool;
}

/** roughness and metalness of each stuff, in the order of STUFF */
/* P-8, H-10: hair matt, its sheen a band across the strands (CLOTH_EDGE), not the shine of a plastic helmet (was 0.5) */
const ROUGH = [0.6, 0.8, 0.94, 0.84, 0.34, 0.3, 0.46, 1, 0.74, 0.12], METALNESS = [0, 0, 0, 0, 0, 0.55, 0.5, 0, 0, 0];
const table = (name: string, of: readonly number[]): string =>
  `float ${name}(float s) { return ${of.map((v, i) => (i < of.length - 1 ? `s < ${i}.5 ? ${v.toFixed(2)} : ` : v.toFixed(2))).join('')}; }`;

export const CLOTH_VERTEX = { pars: 'attribute vec3 aStuff; varying vec3 vRest; varying vec4 vCloth;', main: 'vRest = position / aStuff.z; vCloth = vec4(aStuff.xy, aFig, aStuff.z);' };

/** vCloth: the stuff, how it lies (FOLD), the figure, its height over 1.7 m */
export const clothPars = (near: boolean): string => /* glsl */ `
varying vec3 vRest; varying vec4 vCloth;
${table('clRough', ROUGH)}
${table('clMetal', METALNESS)}
float clNear = 0.;
${near ? /* glsl */ `
float clHash(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float clNoise(vec3 p) {
  vec3 i = floor(p), f = p - i; f *= f * (3. - 2. * f);
  return mix(mix(mix(clHash(i), clHash(i + vec3(1., 0., 0.)), f.x), mix(clHash(i + vec3(0., 1., 0.)), clHash(i + vec3(1., 1., 0.)), f.x), f.y),
    mix(mix(clHash(i + vec3(0., 0., 1.)), clHash(i + vec3(1., 0., 1.)), f.x), mix(clHash(i + vec3(0., 1., 1.)), clHash(i + vec3(1.)), f.x), f.y), f.z);
}
/* folds gather in one place and are lost in the next, never a row of equal ones: counted once a pixel */
float clSoft = 1.;
float clBell(float x, float at, float w) { x = (x - at) / w; return exp(-x * x); }
/* a fold: a round back and a narrow valley, 0 … 1 */
float clFold(float x) { float s = sin(x); return sqrt(s * s + .03); }
/* L-62: the furrows of years about the eyes' middle (q, m): across the brow, over the nose, at the eyes' outer corners; 0 … 1 deep */
float clYears(vec3 q, float old, float g) {
  float w = smoothstep(.12, .85, old), x = abs(q.x), front = 1. - smoothstep(-.055, -.025, q.z), h = 0.;
  if (w <= 0. || front <= 0. || q.y < -.03 || q.y > .085) return 0.;
  float line = .5 + .5 * cos(q.y * 640. + 1.1 * sin(q.x * 44. + g) + .7 * sin(q.x * 97. + g * 2.)); line *= line; line *= line;
  h = line * line * clBell(q.y, .05, .015) * (1. - smoothstep(.026, .05, x)) * smoothstep(.3, .55, clNoise(vec3(q.x * 34. + g, q.y * 105., g)));
  h = max(h, .5 * clBell(x, .0064 + .0012 * sin(g) + .12 * (q.y - .02), .0016) * clBell(q.y, .019, .006));
  vec2 r = vec2(x - .043, q.y + .002); float far = length(r), a = atan(r.y, r.x), ray = .5 + .5 * cos(a * 8.5 + g); ray *= ray; ray *= ray;
  h = max(h, .8 * ray * smoothstep(.007, .011, far) * (1. - smoothstep(.014, .025, far)) * (1. - smoothstep(.75, 1.05, abs(a))));
  return h * w * front;
}
/* the height of the stuff over the body (m) at the point p of the figure at rest, 1.7 m tall; fine: how much of the nap a pixel still shows */
float clHeight(vec3 p, float stuff, float lies, float fig, float fine) {
  float h = 0., g = fig * 2.4;
  if (stuff > 1.5 && stuff < 3.5) {
    float k;
    if (lies > .5 && lies < 1.5) {
      /* a sleeve: gathered at the elbow, most on its inner side, and under the arm */
      /* P-15: not rings round a pipe: about the elbow the folds run aslant, from above and from below towards its inner side (a V), in
         groups and not all alike; along the forearm and the upper arm only a few soft ones; under the arm they run aslant to the armpit */
      float ang = atan(p.z - .005, abs(p.x) - .205), up = sign(p.y - 1.085);
      float bunch = .45 + .55 * smoothstep(.35, .7, clNoise(vec3(p.y * 11. + g, ang * 1.3, g * .7)));
      k = .045 + clBell(p.y, 1.085, .07) * (1. - 9. * clamp(p.z, -.05, .05)) * bunch;
      h = .0058 * k * clFold(p.y * 52. + up * 2.6 * ang + 1.6 * sin(ang * 3. + p.y * 17. + g) + 1.1 * sin(p.z * 31. - p.y * 13. + g * 1.7));
      h += .0058 * .45 * clBell(p.y, 1.31, .05) * clFold(p.y * 40. - 3.2 * ang + 1.4 * sin(ang * 2. + g));
    } else if (lies > 1.5 && lies < 2.5) {
      k = .16 + clBell(p.y, .5, .07) + .8 * clBell(p.y, .13, .08) + .55 * clBell(p.y, .86, .06);
      h = .0046 * k * clFold(p.y * 50. + 1.9 * sin(p.x * 26. + p.y * 7. + g) + 2. * sin(p.z * 25. - p.y * 9. + g));
    } else if (lies > 5.5) {
      /* a toga is wound: long folds from the left shoulder down to the right */
      h = .0062 * clFold(p.x * 30. + p.y * 24. + 1.6 * sin(p.y * 5. + g) + 1.2 * sin(p.z * 9. + p.x * 7.));
    } else if (lies > 4.5) {
      /* a cloak falls straight from the shoulders and opens below */
      float a = atan(p.z, p.x);
      h = .0075 * smoothstep(1.46, 1.1, p.y) * clFold(a * 6.5 + .7 * sin(p.y * 4. + g) + 1.2 * sin(a * 3. + g));
    } else if (lies > 3.5) {
      /* a skirt hangs: its folds run down and open towards the hem */
      float a = atan(p.z, p.x);
      h = .005 * smoothstep(1.02, .7, p.y) * clFold(a * 9. + 1.2 * sin(p.y * 6. + g) + 1.1 * sin(a * 4. + g));
    } else if (lies > 2.5) {
      /* the body: drawn in at the waist, pulled aslant from under the arms */
      float side = abs(p.x);
      k = .1 + .7 * clBell(p.y, 1.05, .045) + .85 * clBell(p.y, 1.27, .08) * smoothstep(.07, .15, side);
      h = .0046 * k * clFold(p.y * 46. - side * 40. + 1.8 * sin(p.x * 15. + p.y * 8. + g) + 1.4 * sin(p.z * 21. + g));
    } else h = .0014 * clFold(p.y * 48. + 2. * sin(p.x * 25. + g) + 1.5 * sin(p.z * 29.));
    h *= clSoft;
    if (fine > 0.) h += .00034 * fine * clNoise(p * vec3(210., 260., 210.) + fig);
  } else if (stuff < .5) {
    if (fine > 0.) {
      h = .00011 * clNoise(p * 330.);
      if (lies > 1000.) h += .00007 * clNoise(p * 880.) - .0006 * clYears(p - vec3(0., floor(lies * .01) * .001, 0.), floor(mod(lies, 100.) * .1) / 9., g);
      /* P-16: none down the throat to the collar: there, turned down from the light, the pores read as a dark grit */
      if (lies > 1000.) h *= smoothstep(-.13, -.095, p.y - floor(lies * .01) * .001);
      h *= fine;
    }
  }
  /* P-20: a ribbon of combed hair (RIBBON) is drawn by its strands' colour and cut, not raised */
  else if (stuff < 1.5 && lies > 3.5) h = 0.;
  else if (stuff < 1.5) {
    /* H-10: hair falls from a whorl on the crown: locks a finger wide, in them strands of a few millimetres and, near by, single hairs */
    float a = atan(p.z - .02, p.x) + 1.6 * smoothstep(1.655, 1.715, p.y) + .12 * sin(p.y * 42. + g); vec2 r = vec2(cos(a), sin(a));
    /* P-9: the locks lie shallower (they were cut like carving close by); the fine strands keep their depth, so it still reads as hair */
    float n = .0015 * clNoise(vec3(r * 9., p.y * 11. + g)) + .0008 * clNoise(vec3(r * 27., p.y * 17. + g)) + .0007 * mix(.5, clNoise(vec3(r * 74., p.y * 24. + g)), fine > 0. ? fine : .6);
    h = mix(n, .0015, .75 * smoothstep(1.672, 1.705, p.y));
  }
  else if (stuff < 4.5) h = .0022 * clBell(p.y, .13, .05) * clFold(p.y * 105. + 1.2 * sin(p.x * 40. + g) + 1.3 * sin(p.z * 30.)) + .0005 * clNoise(p * 60.);
  /* braid: the cords run round the arm's line; (P-20) on the shoulders, where braid lies over that line (a sash over the shoulder, a strap),
     they gathered there to a point in a starburst, so up there they fade out close to it */
  else if (stuff > 5.5 && stuff < 6.5) { vec2 q = vec2(abs(p.x) - .2, p.z); float a = atan(q.y, q.x); h = .0011 * abs(sin(a * 36.)) * mix(1., smoothstep(.03, .12, length(q)), smoothstep(1.24, 1.3, p.y)); }
  else if (stuff > 6.5 && stuff < 7.5) h = .005 * clNoise(p * vec3(120., 46., 120.) + fig);
  return h;
}` : ''}
`;

/** after `<color_fragment>`: how near the figure is, and what the hollows and the nap do to its colour */
export const clothColor = (near: boolean, NEAR: number): string => near ? /* glsl */ `
{
  float s = floor(vCloth.x + .5), px = length(fwidth(vRest));
  /* P-16: skin is never seen from inside: where a neck's skin folds under the jaw and down to the collar its inside, lit as though it faced
     out, came through at the fold's edges in bright dotted straight seams down the throat */
  /* (P-17: not let through, but drawn as skin in shade: let through, every hair's breadth where a fold's or a crossing's inside showed was a
     hole to what lies behind, black dots down the side of the throat, on our own necks as on the detailed (Torzhok, Kyiv)) */
  bool skinInside = s < .5 && !gl_FrontFacing && vRest.y < 1.53 && vRest.y > 1.4;
  clNear = 1. - smoothstep(${(NEAR * 0.6).toFixed(1)}, ${(NEAR * 0.97).toFixed(2)}, length(vViewPosition));
  /* L-62: hair ends in strands: where it grows thin a strand is there or not, and between two the skin is seen; a brow's hairs lie aslant */
  /* P-16: a moustache or a beard, on the face in front below the eyes (not the hair at a woman's throat): its hairs fan out from under the nose */
  float fh = s > .5 && s < 1.5 && vCloth.y < 1.5 ? step(vRest.z, -.065) * step(vRest.y, 1.565) * step(abs(vRest.x), .06) : 0.;
  if (clNear > 0. && s > .5 && s < 1.5 && (vCloth.y > .004 || fh > .5)) {
    float rib = step(3.5, vCloth.y), brow = step(1.5, vCloth.y) * (1. - rib);
    float thin = clamp(vCloth.y - 2. * brow - 4. * rib, 0., 1.), g = vCloth.z * 2.4, st, base, hairA = 1.;
    /* P-16: a brow and a moustache are of hairs all through, not a strip with a ragged edge: hairs apart in the thick of it too, each a
       little darker or lighter than the next, and the skin under them shaded by those too fine to be seen one by one (in fine hairs too:
       of one tone, that shade stood out as a strip with an edge) */
    if (brow > .5) {
      float x = abs(vRest.x);
      /* (P-17: hairs finer, and between them a soft shade of their own colour over the skin, thickest in the brow's body: of separate dark
         strokes on bare skin, a brow read as drawn on with a pencil; from three metres it reads now as one tone) */
      /* (P-17: and each hair lies as a brow's grow: up at its head over the nose, aslant up and out along its body, out and a little down at
         its tail by the temple; all one slant from end to end, a brow read as strokes ruled with one pen; sparser at its head and its tail) */
      float th = mix(mix(1.3, .42, smoothstep(.011, .026, x)), -.12, smoothstep(.038, .056, x));
      vec2 pb = vec2(x, vRest.y); float acr = dot(pb, vec2(-sin(th), cos(th))), alo = dot(pb, vec2(cos(th), sin(th)));
      st = .55 * clNoise(vec3(acr * 5200., alo * 300., g)) + .45 * clNoise(vec3(acr * 2600., alo * 150., g + 7.));
      diffuseColor.rgb *= .88 + .24 * clNoise(vec3(acr * 5200., 5., g + 3.));
      base = max(.46 * (1. - smoothstep(.12, .95, thin)) * 2. * clNoise(vec3(acr * 6400., alo * 360., g + 11.)), .46 * (1. - smoothstep(.3, .95, thin))); thin = max(thin, .34 + .1 * smoothstep(.04, .058, x) + .08 * (1. - smoothstep(.01, .02, x))); hairA = .84;
    }
#ifdef CL_RIBBONS
    /* (P-20: only where the painted skin's sheet is drawn, which carries a ribbon's own place: the people near by, not a throng) */
    else if (rib > .5) {
      /* P-20: a ribbon of combed hair: its strands run along it (vSkinUv: across it and along it, in metres; vSkinW.y: which ribbon),
         some lighter and some darker, and between them the cap shows through */
      vec2 rq = vSkinUv; float rn = vSkinW.y * 1.7, cap = step(29.5, vSkinW.y);
      /* (the hair waves across its way: gently on a ribbon and over the top, short and steep on the cap's sides and behind the ears,
         where Vendramini's and Cardelli's Kutuzov is curled; the crests a little lighter, the troughs darker; the one going over into the
         other across a wide band, else the top read as a lighter strip with an edge) */
      /* (each lock a centimetre across waves on its own, its neighbour out of step and a little longer or shorter: one wave over the
         whole side read as corrugated iron) */
      float lk = clNoise(vec3(rq.x * 95., 3.7, g + rn)), lk2 = clNoise(vec3(rq.x * 160., 7.1, g + rn));
      float sidew = cap * smoothstep(.035, .14, abs(rq.x)), wf = mix(380., 560., sidew) * (.8 + .4 * lk2), wa = mix(.0009, .0017, sidew) * (.6 + .8 * lk);
      float wph = rq.y * wf + 9. * lk + 1.4 * sin(rq.x * 300. + g);
      rq.x += wa * sin(wph);
      float n2 = clNoise(vec3(rq.x * 1000., rq.y * 26., g + rn)), n3 = clNoise(vec3(rq.x * 1900., rq.y * 32., g + rn + 2.));
      st = .34 * clNoise(vec3(rq.x * 330., rq.y * 17., g + rn + 1.)) + .33 * n2 + .33 * n3;
      diffuseColor.rgb *= (.8 + .3 * n3) * (.9 + .2 * clNoise(vec3(rq.x * 600., rq.y * 8., g + rn + 4.))) * (1. + mix(.08, .13, sidew) * cos(wph));
      /* (no haze of half-seen hair under a ribbon's strands: drawn by coverage, half a hair is a scatter of dots; but the cap keeps
         its haze where its hair is thick, and its far side, else through its strands at the temple the inside of the head showed black) */
      base = cap * .45 * (1. - thin) * 2. * clNoise(vec3(rq.x * 2600., rq.y * 120., g + 5.));
      if (!gl_FrontFacing && cap < .5) discard;
      if (!gl_FrontFacing) diffuseColor.rgb *= .55;
    }
#endif
    else if (fh > .5) {
      vec2 q = vec2(vRest.x, 1.572 - vRest.y); float a = atan(q.x, q.y), d = length(q);
      /* (P-17: and a moustache the same: finer hairs over a soft shade of their colour) */
      /* (P-17: finer and closer still: up close its hairs stood apart as strokes) */
      st = .55 * clNoise(vec3(a * 150., d * 260., g)) + .45 * clNoise(vec3(a * 320., d * 480., g + 4.));
      diffuseColor.rgb *= .88 + .24 * clNoise(vec3(a * 150., 3., g + 9.));
      base = max(.48 * (1. - smoothstep(0., .9, thin)) * 2. * clNoise(vec3(a * 380., d * 700., g + 13.)), .46 * (1. - smoothstep(.25, .9, thin))); thin = max(thin, .26); hairA = .9;
    } else {
      float a = atan(vRest.z - .02, vRest.x) + 1.6 * smoothstep(1.655, 1.715, vRest.y) + .12 * sin(vRest.y * 42. + g); vec2 r = vec2(cos(a), sin(a));
      /* P-16: at the very line the locks give way to single hairs, short and apart, not teeth of a comb */
      float n88 = clNoise(vec3(r * 88., vRest.y * 26. + g)), n170 = clNoise(vec3(r * 170., vRest.y * 32. + g));
      st = mix(.34 * clNoise(vec3(r * 27., vRest.y * 17. + g)) + .33 * n88 + .33 * n170, .3 * n88 + .7 * clNoise(vec3(r * 170., vRest.y * 90. + g + 2.)), smoothstep(.2, .8, thin));
      base = .45 * (1. - thin) * 2. * clNoise(vec3(r * 340., vRest.y * 140. + g + 5.));
      /* P-16: near by, the scalp's hair is not seen from its underside: where its sheet curls over at a bald bay's edge or the temple, its
         side turned to the skull showed through the strands as black holes; the skin or the strands beyond show there instead */
      if (!gl_FrontFacing && vRest.y > 1.56) discard;
    }
    st = clamp((st - .5) * 1.7 + .5, 0., 1.);
    float w = mix(.1, .55, smoothstep(.0006, .0035, px)) * (rib > .5 ? .35 : 1.), t = mix(-w, 1. + w, thin);
    diffuseColor.a *= mix(1., max(hairA * smoothstep(t - w, t + w, st), base), clNear);
    if (diffuseColor.a < .06) discard;
  }
  /* skin is never of one tone: it is redder here and paler there; the furrows are darker; a shaven jaw is blue with what grows under the skin */
  if (clNear > 0. && s < .5) {
    float code = floor(vCloth.y + .5), sharp = 1. - smoothstep(.0009, .0024, px);
    float blot = .6 * clNoise(vRest * 62. + vCloth.z) + .4 * clNoise(vRest * 210. + vCloth.z) - .5;
    diffuseColor.rgb *= 1. + clNear * blot * vec3(.1, .2, .19);
    if (code > 1000.) {
      vec3 q = vRest - vec3(0., floor(code * .01) * .001, 0.); float x = abs(q.x), shave = mod(code, 10.) / 9.;
      diffuseColor.rgb *= 1. - clNear * sharp * vec3(.2, .3, .3) * clYears(q, floor(mod(code, 100.) * .1) / 9., vCloth.z * 2.4);
      if (shave > 0. && q.y < .004) {
        float edge = -.042 + .044 * smoothstep(.034, .07, x) - .01 * clBell(x, .03, .012), on = (1. - smoothstep(edge - .012, edge + .003, q.y)) * smoothstep(-.082, -.062, q.y) * (1. - smoothstep(.0, .03, q.z));
        on *= smoothstep(.75, 1.35, length(vec2(x / .023, (q.y + .061) / .0085)));
        float dots = mix(.5, clNoise(vRest * 1050.), sharp);
        /* (9: he wears a beard, and what grows before the ear is a short beard, not a shaven cheek; P-16: the shave stops under the jaw, not
           down the throat to the collar, where it read as dirt) */
        diffuseColor.rgb *= 1. - clNear * shave * on * (shave > .95 ? (.62 + .5 * dots) * vec3(.48, .52, .54) : (.35 + dots) * vec3(.31, .26, .2));
      }
    }
  }
  if (clNear > 0. && (s < 4.5 || (s > 5.5 && s < 7.5))) {
    if (s > 1.5 && s < 3.5) clSoft = (s > 2.5 ? 1.15 : 1.) * (.3 + 1.1 * smoothstep(.25, .7, clNoise(vRest * vec3(11., 15., 11.) + vCloth.z * 2.4)));
    float h = clHeight(vRest, s, floor(vCloth.y + .5), vCloth.z, 0.);
    /* the hollow between two folds gives less light back; hair and fur are never of one tone */
    float hollow = s < .5 ? 0. : s < 1.5 ? (h / .003 - .5) : s < 3.5 ? min(0., h / .0036 - .3) * smoothstep(.0002, .0012, h + .0006) : s > 6.5 ? h / .005 - .5 : 0.;
    float mottle = s > 1.5 && s < 3.5 ? clNoise(vRest * 34. + vCloth.z) - .5 : 0.;
    diffuseColor.rgb *= 1. + clNear * (.32 * hollow * (1. - smoothstep(.006, .02, px)) + .1 * mottle);
  }
  if (skinInside) diffuseColor.rgb *= .6;
}` : '';

/** after `<normal_fragment_maps>`: the slope of that height, in metres on both sides, so that a fold is as deep near by as farther off */
export const clothNormal = (near: boolean): string => near ? /* glsl */ `
{
  float s = floor(vCloth.x + .5), b = floor(vCloth.y + .5);
  vec3 dx = dFdx(vRest), dy = dFdy(vRest), px3 = dFdx(-vViewPosition), py3 = dFdy(-vViewPosition);
  if (clNear > 0. && (s < 4.5 || (s > 5.5 && s < 7.5))) {
    float px = max(length(dx), length(dy));
    float fine = 1. - smoothstep(.0012, .0026, px), h0 = clHeight(vRest, s, b, vCloth.z, fine);
    vec2 dh = vec2(clHeight(vRest + dx, s, b, vCloth.z, fine), clHeight(vRest + dy, s, b, vCloth.z, fine)) - h0;
    dh *= vCloth.w * clNear * (1. - smoothstep(.007, .02, px));
    vec3 r1 = cross(py3, normal), r2 = cross(normal, px3);
    float det = dot(px3, r1);
    normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2));
  }
}` : '';

export const CLOTH_ROUGH = 'roughnessFactor = clRough(floor(vCloth.x + .5));', CLOTH_METAL = 'metalnessFactor = clMetal(floor(vCloth.x + .5));';
/** after `<lights_fragment_end>`: the nap of wool stands up at the edge of a sleeve and catches the light there; hair shines in a soft band
 *  across its fall, not in a spot as a helmet does (H-10; Kajiya and Kay's light on a strand, the strand taken to hang) */
export const CLOTH_EDGE = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
if (vCloth.x > .5 && vCloth.x < 1.5) {
  vec3 hang = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); hang = normalize(hang - normal * dot(hang, normal) + vec3(1e-4));
  vec3 mid = normalize(directionalLights[0].direction + geometryViewDir); float along = dot(hang, mid), lit = clamp(dot(normal, directionalLights[0].direction) * 1.4 + .15, 0., 1.);
  reflectedLight.directSpecular += .11 * pow(max(0., 1. - along * along), 24.) * lit * directionalLights[0].color * (.25 + diffuseColor.rgb);
}
#endif
if (vCloth.x > 1.5 && vCloth.x < 3.5) {
  float edge = 1. - clamp(dot(normal, geometryViewDir), 0., 1.); edge *= edge * edge;
  reflectedLight.indirectDiffuse += (vCloth.x < 2.5 ? .05 : .025) * edge * irradiance * RECIPROCAL_PI * (.4 + diffuseColor.rgb);
}`;
