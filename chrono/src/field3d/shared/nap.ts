/* field3d/shared/nap.ts — BOARD L-63: what is seen of a man of the ranks from a few steps. His form (manform.ts) is a smooth skin; here is what
   lies on it — the folds of the cloth at the elbow, the waist and the knee, its nap, the seam and the buttons of a double-breasted coat, the
   stitched and whitened belts, the pores and the shaven jaw — drawn in the fragment from the point's place in the figure at rest, near the eye
   alone: no triangle and no draw call more. The same thought as the cloth of the 1:1 scenes (room/cloth.ts), on the figure of the field, whose
   joints stand elsewhere. Lengths are metres on a man of 1.70 m. */
import type { UniformPlate } from '../../types/chronoglobe';
import { BIT, EYE } from './horseform';
import { onHead } from './manform';

/** what the vertices of a coat say of it (the figures' `mark`): crossed by two belts; and buttoned over in two rows besides; the latter without belts; a strap of cloth on the shoulder */
export const COAT = { belted: 5, lapped: 6, plain: 7, strap: 8 } as const;
/** Up to where, in metres from the eye, the nap is worked out at all. */
export const NAP = 13;
/** The buttons of a double-breasted coat: how many in a row and where (a reconstruction: the description of 1802 says «двубортный… съ мѣдными
 *  пуговицами» and not how many). `x` — the half-distance of the rows at the top and at the waist, `y` — the first and the last. */
export const ROWS = { n: 6, x: [0.076, 0.047], y: [1.372, 1.032], r: 0.0088 } as const;
/** The two cross belts at their middle line: over the shoulder, at the hip, half as wide as they are (geometry.ts manTrunk lays them so). */
export const CROSS = { shoulder: [0.088, 1.42], hip: [0.155, 0.93], half: 0.028 } as const;

const told = (p: UniformPlate, part: string): string => p.parts.filter((x) => x.part === part).map((x) => x.text).join(' ');
/** Does the plate's own source call the coat double-breasted, or of the infantry's cut, which was so? Where it is silent no buttons are guessed. */
export const lapped = (p: UniformPlate | null | undefined): boolean => !!p && p.drawing.body === 'coatee' && /двубортн|пехотного покроя/i.test(told(p, 'coat'));
const CLOTHS: readonly (readonly [RegExp, string])[] = [[/^красн/i, '#b22b2b'], [/^бел/i, '#ece7da'], [/^ж[её]лт/i, '#c9a24a'], [/^голуб/i, '#7d9bb8'], [/^т[её]мно-?зел/i, '#1f3a2b']];
/** The colour of the shoulder straps where the plate names it for its pattern («…красные погоны»), or null. */
export function strapOf(p: UniformPlate | null | undefined): string | null {
  const said = p ? [...told(p, 'shoulder-straps').matchAll(/([а-яё-]+)\s+погоны/gi)].map((m) => CLOTHS.find(([re]) => re.test(m[1]!))?.[1]).filter((c): c is string => !!c) : [];
  return said[said.length - 1] ?? null;
}

const f = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(x));
const eye = onHead(5.5, 19.5, -0.0012).p;

/** The lower and the upper edge of a cuirass on the figure at rest (geometry.ts rider, less what a rider sits higher). */
export const CUIRASS = { low: 1.0, point: 0.026, arm: 1.255, rise: 0.27, neck: 0.135 } as const;
/** the plate's edges round the body at a point (x, z) of it: above — the neck, the shoulders, the arm holes; below — the waist, drawn to a point before */
export const plateEdge = (x: number, z: number): { top: number; low: number } => { const c = (z * z) / (x * x + z * z || 1); return { top: CUIRASS.arm + CUIRASS.rise * c - CUIRASS.neck * c ** 4, low: CUIRASS.low - (z < 0 ? CUIRASS.point * c ** 6 : 0) }; };

/** The fragment's functions. `B` and `P` are the numbers of the bones and the parts (geometry.ts), handed in so that this file needs none of it. */
export const napGlsl = (B: Record<'root' | 'torso' | 'head' | 'thighL' | 'shinR' | 'upperArmL' | 'foreArmR' | 'tails' | 'musket' | 'barrel' | 'wheel' | 'body' | 'neck' | 'legFL' | 'legHRlow' | 'tail' | 'hhead', number>, P: Record<'armour' | 'coat' | 'collar' | 'cuffs' | 'lapels' | 'trousers' | 'headgear' | 'skin' | 'belts' | 'boots' | 'pack' | 'wood' | 'cloth' | 'hide' | 'epaulettes' | 'sash' | 'cords', number>): string => /* glsl */ `
/* the point at rest, and its bone (−1: nothing of a man) with ten times ten the coat's mark */
varying vec4 vNap;
float npHash(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float npNoise(vec3 p) {
  vec3 i = floor(p), u = fract(p); u = u * u * (3. - 2. * u);
  return mix(mix(mix(npHash(i), npHash(i + vec3(1., 0., 0.)), u.x), mix(npHash(i + vec3(0., 1., 0.)), npHash(i + vec3(1., 1., 0.)), u.x), u.y),
             mix(mix(npHash(i + vec3(0., 0., 1.)), npHash(i + vec3(1., 0., 1.)), u.x), mix(npHash(i + vec3(0., 1., 1.)), npHash(i + vec3(1.)), u.x), u.y), u.z);
}
/* 1 below the first bound, 0 above the second (a smoothstep with its bounds the wrong way round is undefined) */
float npDown(float lo, float hi, float x) { return 1. - smoothstep(lo, hi, x); }
float npBell(float x, float at, float w) { x = (x - at) / w; return exp(-x * x); }
/* the back of a fold is round, the hollow between two is narrow */
float npFold(float x) { float s = sin(x); return sqrt(s * s + .03); }
bool npCloth(int k) { return k == ${P.coat} || k == ${P.collar} || k == ${P.cuffs} || k == ${P.lapels} || k == ${P.trousers} || k == ${P.cloth} || k == ${P.sash} || k == ${P.epaulettes}; }
#ifndef NAP_GUN
/* how far a point of the breast or the back is from the middle line of the nearer cross belt */
float npBelt(vec3 q) {
  const vec2 s = vec2(${f(-CROSS.shoulder[0])}, ${f(CROSS.shoulder[1])}), e = vec2(${f(CROSS.hip[0])}, ${f(CROSS.hip[1])});
  vec2 d = normalize(e - s), a = q.xy - s, b = vec2(-q.x, q.y) - s;
  return min(abs(a.x * d.y - a.y * d.x), abs(b.x * d.y - b.y * d.x));
}
/* the nearest button of the two rows: how far, in its own radii */
float npButton(vec3 q) {
  if (q.z > -.02) return 9.;
  float t = clamp(floor((${f(ROWS.y[0])} - q.y) / ${f((ROWS.y[0] - ROWS.y[1]) / (ROWS.n - 1))} + .5), 0., ${f(ROWS.n - 1)}) / ${f(ROWS.n - 1)};
  return length(vec2(abs(q.x) - mix(${f(ROWS.x[0])}, ${f(ROWS.x[1])}, t), q.y - mix(${f(ROWS.y[0])}, ${f(ROWS.y[1])}, t))) / ${f(ROWS.r)};
}
/* the edge of the breast laid over: a finger outside the wearer's right row */
float npEdge(vec3 q) { float t = (${f(ROWS.y[0])} - q.y) / ${f(ROWS.y[0] - ROWS.y[1])}; return q.x - mix(${f(ROWS.x[0] + 0.017)}, ${f(ROWS.x[1] + 0.017)}, t); }
/* the crease from the wing of the nose to the corner of the mouth, deeper on an older man; the mouth itself; a line under the eye */
float npLines(vec3 q, float old) {
  float x = abs(q.x), t = clamp((1.566 - q.y) / .036, 0., 1.), front = npDown(-.066, -.05, q.z);
  float cheek = npBell(x, .0185 + .013 * t * (2. - t), .0026) * smoothstep(1.53, 1.543, q.y) * npDown(1.558, 1.57, q.y) * (.12 + .5 * old);
  float mouth = npBell(q.y, 1.5317 + 1.6 * x * x, .0011) * npDown(.02, .0265, x);
  float under = npBell(q.y, ${f(eye[1] - 0.0115)} + 6. * (x - ${f(eye[0])}) * (x - ${f(eye[0])}), .0013) * npDown(.009, .016, abs(x - ${f(eye[0])})) * (.25 + .6 * old);
  return front * max(max(cheek, mouth), under);
}
#ifdef NAP_HORSE
bool npHorse(int b) { return b >= ${B.body} && b <= ${B.tail} || b >= ${B.hhead - 4}; }
/* a horse: the short coat lies back and down; the ribs, the cords of the neck and of the legs show under it; mane and tail fall in strands */
float npBeast(vec3 q, int b, int k, float g, float fine) {
  /* (told by the place on the horse and not by the bone: a triangle over a joint runs through every number between its two bones) */
  if (k == ${P.hide}) {
    float ribs = q.y > .9 ? npBell(q.y, 1.13, .13) * smoothstep(-.3, -.18, q.z) * npDown(.2, .36, q.z) * smoothstep(.12, .2, abs(q.x)) * sin(q.z * 88. + q.y * 14.) : 0.;
    float cords = mix(.0016 * npNoise(vec3(q.x * 60., q.y * 7., q.z * 60.) + g), .0042 * npNoise(q * vec3(9., 11., 13.) + g), smoothstep(.7, .95, q.y));
    return cords + .0011 * ribs + (b == ${B.hhead} ? .0013 * npNoise(q * 34. + g) : 0.) + .00042 * fine * npNoise(q * vec3(420., 150., 150.));
  }
  if (k == ${P.boots} && (b == ${B.tail} || b == ${B.neck})) {
    vec3 s = b == ${B.tail} ? vec3(170., 7., 170.) : vec3(60., 16., 190.);
    return .0042 * npNoise(q * s + g) + .0016 * npNoise(q * s * vec3(2.7, 2., 2.7) + g);
  }
  /* the cloth under the saddle and the breeches gripping it; leather */
  if (k == ${P.cloth}) return .0019 * npFold(q.z * 24. + 1.5 * sin(q.y * 9. + g)) + .0004 * fine * npNoise(q * 240.);
  if (k == ${P.trousers}) return .0021 * npFold(q.y * 40. + q.z * 24. + 1.8 * sin(q.x * 22. + g)) * (.3 + npNoise(q * 12. + g)) + .0003 * fine * npNoise(q * 230.);
  return .0006 * npNoise(q * 60. + g) + .00015 * fine * npNoise(q * 420.);
}
#endif
float npHeight(vec3 q, int b, int k, float mark, float fig, float fine) {
  float h = 0., g = fig * 41.;
#ifdef NAP_HORSE
  if (npHorse(b) || k == ${P.hide} && b != ${B.head}) return npBeast(q, b, k, g, fine);
#endif
  if (k == ${P.skin}) {
    if (fine > 0.) h = .00011 * npNoise(q * 330.) * fine;
    if (b == ${B.head}) h += .00008 * fine * npNoise(q * 880.) - .0008 * npLines(q, fract(fig * 7.3));
    return h;
  }
  if (npCloth(k)) {
    float a;
    if (b >= ${B.upperArmL} && b <= ${B.foreArmR}) {
      /* a sleeve: gathered at the elbow, most on its inner side, and under the arm */
      a = .14 + npBell(q.y, 1.12, .075) * (1. - 9. * clamp(q.z, -.05, .05)) + .5 * npBell(q.y, 1.33, .05);
      h = .0066 * a * npFold(q.y * 58. + 2.1 * sin(q.x * 27. + q.y * 9. + g) + 1.7 * sin(q.z * 31. - q.y * 13. + g * 1.7));
    } else if (k == ${P.trousers}) {
      a = .14 + npBell(q.y, .48, .07) + .5 * npBell(q.y, .83, .06);
      h = .0046 * a * npFold(q.y * 50. + 1.9 * sin(q.x * 26. + q.y * 7. + g) + 2. * sin(q.z * 25. - q.y * 9. + g));
    } else if (b == ${B.root} && k == ${P.coat}) {
      /* the skirts of a kaftan hang: their folds run down and open towards the hem */
      h = .0055 * npDown(.72, 1., q.y) * npFold(atan(q.z, q.x) * 9. + 1.2 * sin(q.y * 6. + g) + 1.1 * sin(atan(q.z, q.x) * 4. + g));
    } else if (b == ${B.tails}) h = .003 * npFold(q.x * 46. + 1.2 * sin(q.y * 7. + g));
    else if (b == ${B.torso} && k != ${P.cloth}) {
      /* the body: drawn in at the waist, pulled aslant from under the arms and from under the belts */
      float side = abs(q.x);
      a = .1 + .75 * npBell(q.y, 1.03, .05) + .8 * npBell(q.y, 1.29, .08) * smoothstep(.07, .15, side);
      h = .0056 * a * npFold(q.y * 46. - side * 40. + 1.8 * sin(q.x * 15. + q.y * 8. + g) + 1.4 * sin(q.z * 21. + g));
    } else if (k == ${P.cloth}) h = .0022 * npFold(q.x * 60. + 2. * sin(q.y * 40. + g));
    h *= .3 + 1.1 * smoothstep(.25, .7, npNoise(q * vec3(11., 15., 11.) + g));
    if (mark > ${f(COAT.belted + 0.5)} && mark < ${f(COAT.plain + 0.5)} && q.z < 0.) {
      float d = npButton(q);
      h += .0016 * npDown(-.0004, .0014, npEdge(q)) * smoothstep(1.0, 1.02, q.y) + (d < 1. ? .0032 * sqrt(1. - d * d) : -.0007 * npDown(1., 2.6, d));
    }
    if (fine > 0.) h += .00034 * fine * npNoise(q * vec3(210., 260., 210.) + g);
  } else if (k == ${P.belts}) {
    /* buff leather: a stitched edge, the cracks of the whitening */
    float e = b == ${B.torso} ? npBelt(q) : 1.;
    h = .0005 * npNoise(q * 70.) - .0007 * npBell(e, ${f(CROSS.half - 0.005)}, .0011) * (.55 + .45 * sin(q.y * 1500.) * fine) + .00016 * fine * npNoise(q * 420.);
  } else if (k == ${P.headgear}) h = .00034 * fine * npNoise(q * 260. + g) + .0006 * npNoise(q * 28. + g);
  else if (k == ${P.boots}) h = .0014 * (.2 + npBell(q.y, .13, .05)) * npFold(q.y * 105. + 1.2 * sin(q.x * 40. + g) + 1.3 * sin(q.z * 30.)) * step(q.y, .45) + .0003 * npNoise(q * 90. + g);
  else if (k == ${P.pack}) h = .0006 * npNoise(q * vec3(300., 90., 300.) + g) + .0012 * npNoise(q * 24. + g);
  else if (k == ${P.wood}) h = .0003 * npNoise(q * vec3(420., 14., 420.));
  else if (k == ${P.armour}) {
    /* the cuirass: a turned edge above and below with its rivets, the ridge down the middle of the breast */
    float c = q.z * q.z / (q.x * q.x + q.z * q.z), c4 = c * c * c * c, a = atan(q.x, -q.z);
    float e = min(abs(q.y - ${f(CUIRASS.arm)} - ${f(CUIRASS.rise)} * c + ${f(CUIRASS.neck)} * c4), abs(q.y - ${f(CUIRASS.low)} + ${f(CUIRASS.point)} * c4 * c * c * step(q.z, 0.)));
    h = .0026 * npDown(.004, .009, e) + .0035 * npDown(0., .035, abs(q.x)) * step(q.z, 0.) + .0024 * npDown(.55, 1., length(vec2((fract(a * 4.4563) - .5) * .036, e - .0165) / .0042)) + .0004 * npNoise(q * 26. + g);
  } else if (k == ${P.cords}) h = .0009 * fine * abs(sin((q.x + q.y) * 520.));
  else if (k == ${P.hide}) h = .0011 * npNoise(vec3(q.x * 260., q.y * 40., q.z * 260.) + g);
  return h;
}
#else
/* a gun: the grain of its oak, iron and bronze not quite even */
float npHeight(vec3 q, int b, int k, float mark, float fig, float fine) {
  return k == ${P.wood} ? .0009 * npNoise(q * vec3(210., 210., 17.)) : .0003 * npNoise(q * 38.) + .0002 * fine * npNoise(q * 300.);
}
#endif
`;

/** In the fragment's main, after its colour `base` and its normal `n` are known: both are worked over. `brass` comes out as how much of the point is a button. */
export const napMain = (B: Record<'torso' | 'head' | 'barrel' | 'wheel' | 'body' | 'legFL' | 'legHRlow' | 'tail' | 'hhead', number>, P: Record<'skin' | 'belts' | 'boots' | 'trousers' | 'metal' | 'coat' | 'wood' | 'hide' | 'steel' | 'cloth', number>): string => /* glsl */ `
  float brass = 0., wet = 0.;
  {
    vec3 q = vNap.xyz, qx = dFdx(q), qy = dFdy(q), wx = dFdx(vW), wy = dFdy(vW);
    float far = length(vW - uEye), on = vNap.w < -.5 ? 0. : 1. - smoothstep(${f(NAP * 0.6)}, ${f(NAP)}, far);
    if (on > 0.) {
      int k = int(vPart + .5); float mark = floor(vNap.w / 100. + .01); int b = int(vNap.w - 100. * mark + .5);
      float px = max(length(qx), length(qy)), fine = 1. - smoothstep(.0012, .0026, px), fig = fract(vTone * 37.7);
      /* the height here and a pixel to either side: in a loop, so that the function stands in the program once and not three times */
      float hs[3];
      for (int i = 0; i < 3; i++) hs[i] = npHeight(q + (i == 1 ? qx : i == 2 ? qy : vec3(0.)), b, k, mark, fig, fine);
      float h = hs[0];
      vec2 dh = (vec2(hs[1], hs[2]) - h) * on * (1. - smoothstep(.007, .02, px));
      vec3 r1 = cross(wy, n), r2 = cross(n, wx); float det = dot(wx, r1);
      if (abs(det) > 1e-12) n = normalize(abs(det) * n - sign(det) * (dh.x * r1 + dh.y * r2));
      float mottle = npNoise(q * 34. + fig * 9.) - .5;
#ifndef NAP_GUN
#ifdef NAP_HORSE
      if (npHorse(b) || k == ${P.hide} && b != ${B.head}) {
        float ax = abs(q.x);
        if (k == ${P.hide}) {
          /* the hide is never of one tone; a grey is dappled; the dust of the road to the knee; the white some have on the face and above the hoof */
          float light = smoothstep(.4, .5, base.r) * smoothstep(.36, .5, base.b);
          base *= 1. + on * (.2 * mottle + .14 * (npNoise(q * 7. + fig * 9.) - .5));
          /* the dapples: pale rounds in a darker net, most on the croup and the flanks */
          base *= 1. - on * .3 * light * smoothstep(.2, .85, 1. - npNoise(q.yzx * 25. + 2.4 * npNoise(q * 15. + fig * 5.) + fig * 3.)) * smoothstep(.55, 1.05, q.y) * (.35 + .65 * smoothstep(-.7, .3, q.z));
          float own = fract(fig * 13.7);
          if (b == ${B.hhead} && light < .5) {
            float s = q.y - 1.72, line = own < .28 ? length(vec2(ax * 1.3, s)) - .026 : own < .45 ? max(ax - .017 - .006 * sin(q.y * 40. + fig * 9.), max(q.y - 1.76, 1.47 - q.y)) : 1.;
            base = mix(base, vec3(.72, .69, .64), on * npDown(-.003, .004, line + .006 * mottle) * smoothstep(.0, .03, -q.z - 1.19 + (1.74 - q.y) * -.72 + .075));
          }
          if (light < .5 && fract(own * 7. + floor(q.z) * .37 + step(0., q.x) * .53) < .3) base = mix(base, vec3(.7, .67, .62), on * npDown(.2, .235, q.y + .02 * mottle));
          base = mix(base, vec3(.42, .37, .29), on * .3 * npDown(.12, .55, q.y + .15 * mottle));
          /* the lids: a dark rim about the eye, a fold over it */
          if (b == ${B.hhead}) { vec2 e = vec2(q.z - (${f(EYE[2])}), q.y - ${f(EYE[1])}); base *= 1. - on * (.62 * npDown(.018, .034, length(e * vec2(.85, 1.1))) + .22 * npBell(length((e - vec2(.004, -.006)) * vec2(.8, 1.)), .039, .004) * step(0., e.y)); }
        } else if (b == ${B.hhead} && k == ${P.boots} && distance(vec3(ax, q.yz), vec3(${EYE.map((x) => f(x)).join(', ')})) < .03) {
          /* the eye: brown, with a long pupil lying level, and wet */
          vec2 e = vec2(q.z - (${f(EYE[2])}), q.y - ${f(EYE[1])});
          base = mix(base, mix(vec3(.075, .034, .016), vec3(.006), npDown(.7, 1.1, length(e / vec2(.011, .006)))), on); wet = on;
        } else if (b == ${B.hhead} && k == ${P.steel}) { float r = length(q.zy - vec2(${f(BIT[2])}, ${f(BIT[1])})); if (r < .0135 || r > .0205) discard; }   // the ring of the bit: the cheek is seen through it
        else if (k == ${P.cloth} && q.z < -.21 && q.y > 1.6 - .85 * ax) base *= 1. - on * .72 * npDown(.006, .0085, min(abs(ax - .075), abs(ax - .165)));   // the straps about the rolled cloak
        else if (vOwn.w > .5 && vOwn.w < 1.5 && (b == ${B.tail} || k == ${P.boots})) base *= 1. + on * (.55 * (h / .0045 - .5) + .1 * mottle);
        else if (npCloth(k)) base *= 1. + on * .14 * mottle;
      } else
#endif
      if (npCloth(k)) {
        /* the hollow between two folds gives less light back; the dust of the road on what is near the ground */
        base *= 1. + on * (.3 * min(0., h / .0036 - .3) * smoothstep(.0002, .0012, h + .0006) + .12 * mottle);
        if (k == ${P.trousers}) base = mix(base, vec3(.42, .37, .29), on * .34 * npDown(.3, .62, q.y + .12 * mottle));
      }
      if (mark > ${f(COAT.belted - 0.5)} && mark < ${f(COAT.plain + 0.5)}) {
        if (mark < ${f(COAT.lapped + 0.5)}) base *= 1. - on * .42 * npDown(${f(CROSS.half - 0.002)}, ${f(CROSS.half + 0.016)}, npBelt(q));
        if (mark > ${f(COAT.belted + 0.5)} && q.z < 0.) {
          float d = npButton(q), soft = max(px / ${f(ROWS.r)}, .06);
          base *= 1. - on * (.5 * npDown(1., 1.7, d) + .4 * npBell(npEdge(q), .0012, .0016) * smoothstep(1., 1.02, q.y));
          brass = on * npDown(1. - soft, 1. + soft, d);
          base = mix(base, texelFetch(uPalette, ivec2(${P.metal}, int(vRow + .5)), 0).rgb * vTone, brass);
        }
      }
      if (k == ${P.belts}) base *= 1. + on * (.16 * mottle - .1 * smoothstep(.55, .8, npNoise(q * 95. + fig * 5.)) - .2 * npBell(b == ${B.torso} ? npBelt(q) : 1., ${f(CROSS.half - 0.005)}, .0011));
      if (k == ${P.skin}) {
        /* skin is never of one tone; the mouth, the creases, the shaven jaw blue with what grows under the skin */
        base *= 1. + on * (.6 * npNoise(q * 62. + fig * 9.) + .4 * npNoise(q * 210. + fig * 9.) - .5) * vec3(.12, .22, .21);
        if (b == ${B.head}) {
          float old = fract(fig * 7.3), x = abs(q.x);
          base *= 1. - on * vec3(.34, .46, .46) * npLines(q, old);
          base = mix(base, base * vec3(.93, .7, .66), on * .3 * npDown(.0045, .0085, abs(q.y - 1.5317)) * npDown(.016, .026, x) * npDown(-.07, -.06, q.z));
          float jaw = npDown(1.538, 1.556, q.y - .35 * max(0., x - .035)) * smoothstep(1.47, 1.49, q.y) * npDown(0., .03, q.z) * smoothstep(.7, 1.4, length(vec2(x / .026, (q.y - 1.5317) / .0095)));
          base *= 1. - on * jaw * (.25 + .75 * fract(fig * 3.1)) * (.35 + mix(.5, npNoise(q * 1050.), fine)) * vec3(.3, .25, .2);
          base *= 1. - on * .5 * npDown(.6, 1.3, length(vec2(x - .0085, q.y - 1.5575) / vec2(.0042, .0026))) * npDown(-.1, -.09, q.z);
          /* the socket: darkest under the lid */
          base *= 1. - on * vec3(.3, .36, .36) * npDown(.9, 1.9, length(vec2(x - ${f(eye[0])}, q.y - ${f(eye[1] + 0.002)}) / vec2(.0125, .0075))) * npDown(-.05, -.03, q.z);
        }
      }
      if (k == ${P.boots} && b == ${B.head}) {
        /* the eye: the white, the iris, the pupil, the lid's shade over it */
        vec2 e = vec2(abs(q.x) - ${f(eye[0])}, q.y - ${f(eye[1])});
        if (length(e / vec2(.014, .008)) < 1. && q.z > ${f(eye[2] - 0.012)}) {
          float r = length(e - vec2(-.0004, .0004)), aa = max(px, .0002); vec3 iris = fig < .45 ? vec3(.2, .13, .08) : fig < .75 ? vec3(.26, .32, .36) : vec3(.27, .29, .19);
          vec3 c = mix(vec3(.74, .7, .66), iris, npDown(.0046 - aa, .0046 + aa, r)); c = mix(c, vec3(.03), npDown(.0021 - aa, .0021 + aa, r));
          base = mix(base, c * (1. - .55 * smoothstep(.0005, .0045, e.y)), on);
        }
      }
#else
      /* the gun: oak darker along its grain, iron and bronze handled and weathered, the dust of the road on both */
      float grain = k == ${P.wood} ? npNoise(q * vec3(90., 90., 8.)) - .5 : npNoise(q * 12.) - .5;
      base = mix(base * (1. + on * (.42 * grain + .2 * mottle)), vec3(.42, .37, .29), on * (b == ${B.barrel} ? .08 : .3) * smoothstep(.5, .85, npNoise(q * 9. + 3.)));
#endif
    }
  }
`;
