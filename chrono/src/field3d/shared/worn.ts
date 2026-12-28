/* field3d/shared/worn.ts — BOARD L-90: what the road and the fight have left on a man. The colours of his dress are the plate's; over them each has his
   own measure of the road's dust, of sun-bleached cloth, of whitening gone grey, and, once he has fired, of powder about the mouth (he bites his
   cartridges) and on the hands. A few have lost their headgear, a few wear a bandage. Seen at every distance, not only close by. A function of the man's
   number and of how long his battalion has been in the fire; the shares are ours, a reconstruction (army.ts ARMY_NOTES). The dust itself has its
   witness: Faber du Faur saw the columns before Smolensk raise « des tourbillons de poussière » (1895, p. 85; data/research/v60/scenes_1812.json). */
import { hash11 } from '../drill';

/** the dust of a dry road and the mud of the cold months, as the figures' light takes them, and how much of it there is */
export const ROAD = { dust: [0.56, 0.5, 0.4, 0.85], mud: [0.17, 0.125, 0.085, 0.95] } as const;
/** the ground a man has marched over by the month (1–12): dust from April to October, mud else */
export const roadIn = (month: number): readonly [number, number, number, number] => (month >= 4 && month <= 10 ? ROAD.dust : ROAD.mud);
/** out of a thousand: without headgear from the morning, and so many more after a day in the fire; the same for a bandage; of the hatless, those bandaged about the head */
export const LOST = { from: 0.008, more: 0.045, band: 0.004, wound: 0.022, head: 0.45 } as const;
/** minutes in the fire that blacken a man by two thirds */
export const POWDER = 45;
export const powderAfter = (minutes: number): number => 1 - Math.exp(-Math.max(0, minutes) / POWDER);

export interface Marks { /** 0…1 */ dust: number; soot: number; faded: number; hatless: boolean; /** 0 none, 1 about the head, 2 the left arm, 3 the right */ band: 0 | 1 | 2 | 3 }
export function marksOf(seed: number, fought: number): Marks {
  const hatless = hash11(seed * 61.7) < LOST.from + LOST.more * fought, w = hash11(seed * 67.1), f = hash11(seed * 19.3);
  return { dust: 0.3 + 0.7 * hash11(seed * 13.1), soot: fought * (0.45 + 0.55 * hash11(seed * 17.9)), faded: f * f, hatless,
    band: hatless && w < LOST.head ? 1 : w > 1 - LOST.band - LOST.wound * fought ? (hash11(seed * 71.3) < 0.5 ? 2 : 3) : 0 };
}

const f = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(x));
/** a man's hair by his number 0…1: black, dark, brown, fair, grey */
export const HAIR_GLSL = /* glsl */ `
vec3 hairOf(float h) { return h < 0.3 ? vec3(0.13, 0.095, 0.075) : h < 0.62 ? vec3(0.23, 0.155, 0.105) : h < 0.82 ? vec3(0.36, 0.25, 0.16) : h < 0.94 ? vec3(0.52, 0.4, 0.26) : vec3(0.47, 0.45, 0.43); }
`;
/** the same for the vertex: x — the dust, y — the powder, z — how faded, w — the bandage, and 10 more for one without his headgear */
export const WORN_GLSL = /* glsl */ `
vec4 marksOf(float seed, float fought) {
  bool lost = hash11(seed * 61.7) < ${f(LOST.from)} + ${f(LOST.more)} * fought; float w = hash11(seed * 67.1), old = hash11(seed * 19.3);
  float band = lost && w < ${f(LOST.head)} ? 1.0 : w > 1.0 - ${f(LOST.band)} - ${f(LOST.wound)} * fought ? (hash11(seed * 71.3) < 0.5 ? 2.0 : 3.0) : 0.0;
  return vec4(0.3 + 0.7 * hash11(seed * 13.1), fought * (0.45 + 0.55 * hash11(seed * 17.9)), old * old, band + (lost ? 10.0 : 0.0));
}
`;
/** In the fragment's main, after the cloth itself is worked over (nap.ts): what lies on it. `base` is the colour, `n` the normal, vNap the point at rest. */
export const wornMain = (B: Record<'head' | 'thighL' | 'footR' | 'upperArmL' | 'foreArmL' | 'upperArmR' | 'foreArmR' | 'musket' | 'body' | 'tail' | 'hhead', number>, P: Record<'coat' | 'collar' | 'lapels' | 'trousers' | 'cloth' | 'cuffs' | 'headgear' | 'skin' | 'belts' | 'boots' | 'pack' | 'hide' | 'armour' | 'wood', number>): string => /* glsl */ `
  if (vWorn.x > 0.0) {
    vec3 q = vNap.xyz; int k = int(vPart + 0.5), b = int(mod(vNap.w + 0.5, 100.0)); float own = fract(vTone * 91.7), band = mod(vWorn.w, 10.0);
    bool beast = false;
#ifdef NAP_HORSE
    beast = b >= ${B.body} && b <= ${B.tail} || b >= ${B.hhead - 4};
#endif
    bool woven = k == ${P.coat} || k == ${P.collar} || k == ${P.lapels} || k == ${P.cuffs} || k == ${P.trousers} || k == ${P.cloth};
    float spots = npNoise(q * vec3(7.0, 5.0, 7.0) + own * 40.0);
    /* a bare head: the hair in strands, and falling over the brow in a ragged line (the figure's own crown is smooth: under a hat nobody sees it) */
    if (vWorn.w > 9.5 && b == ${B.head} && (k == ${P.skin} || k == ${P.hide})) {
      float lock = npNoise(vec3(q.x * 120.0 + 60.0 * q.y, q.y * 22.0, q.z * 70.0) + own * 30.0), fringe = 1.632 + 0.02 * lock + 0.007 * sin(own * 60.0) - 2.6 * q.x * q.x;
      if (k == ${P.hide}) { if (q.y > 1.6) base *= 0.62 + 0.75 * lock; }
      else if (q.y > fringe) base = hairOf(vWorn.z) * (0.62 + 0.75 * lock);
      else base *= 1.0 - 0.25 * npDown(0.0, 0.008, fringe - q.y);
    }
    if (!beast) {
      /* the sun has drawn the colour out of the cloth, on the shoulders most; white things are white no longer */
      float grey = dot(base, vec3(0.3, 0.59, 0.11));
      if (woven && b != ${B.head}) base = mix(base, vec3(grey) * vec3(1.16, 1.1, 0.98) + 0.012, vWorn.z * (0.2 + 0.22 * max(n.y, 0.0)));
      if (k == ${P.belts} || k == ${P.trousers} || k == ${P.cloth}) base *= mix(vec3(1.0), vec3(0.8, 0.75, 0.65), smoothstep(0.35, 0.65, grey) * (0.25 + 0.65 * own) * (0.55 + 0.9 * spots));
    }
    /* the dust: thick to the knee, thin above it, on all that lies level; none on a face that has been wiped */
    float cover = k == ${P.skin} || k == ${P.hide} && !beast ? 0.1 : (beast ? 0.5 : 0.9) * npDown(0.1, beast ? 1.0 : 0.75, q.y + 0.24 * (spots - 0.5)) + 0.08 + 0.3 * max(n.y, 0.0);
    if (k == ${P.belts} || k == ${P.armour}) cover *= 0.6;
    /* mud does not lie, it splashes: drops up to the thigh, run together about the ankles */
    if (uRoad.r < 0.3 && k != ${P.skin}) {
      float low = npDown(beast ? 0.4 : 0.44, beast ? 1.2 : 0.92, q.y), drop = npNoise(q * vec3(130.0, 80.0, 130.0) + own * 17.0) + 0.25 * npNoise(q * vec3(21.0, 14.0, 21.0) + own * 5.0);
      cover += (beast ? 0.5 : 0.75) * low * (0.35 * low + smoothstep(0.98 - 0.34 * low, 1.12 - 0.3 * low, drop));
    }
    base = mix(base, uRoad.rgb, clamp(cover * uRoad.a * vWorn.x * (0.45 + 0.9 * spots), 0.0, 0.72));
    /* the knees and elbows of the oldest coats are patched */
    if (!beast && own < 0.16 && woven && q.z < 0.0 && b >= ${B.thighL} && b <= ${B.footR} && (own < 0.08 ? q.x > 0.0 : q.x < 0.0)) {
      vec2 e = vec2(abs(q.x) - 0.095, q.y - 0.5) - vec2(0.0, 0.02 * sin(own * 90.0)); float in_ = max(abs(e.x + 0.25 * e.y) - 0.042, abs(e.y) - 0.05);
      base = mix(base, mix(uRoad.rgb * 0.55, base * 0.62, own * 6.0), npDown(-0.002, 0.002, in_));
    }
    /* powder: round the mouth, where the cartridge is bitten; on the hands; a little on the breast and the right cheek */
    float smut = 0.0;
    if (k == ${P.skin} && b == ${B.head}) smut = 0.5 * npDown(0.1, 1.0, length((q - vec3(0.018 + 0.016 * own, 1.53, -0.085)) / vec3(0.045 + 0.02 * own, 0.03 + 0.025 * fract(own * 7.0), 0.07))) + 0.42 * npDown(0.2, 1.0, length((q - vec3(0.06, 1.57, -0.04)) / vec3(0.045, 0.055, 0.07))) + 0.14;
    else if (k == ${P.skin}) smut = 0.62;
    else if (k == ${P.cuffs} || k == ${P.belts}) smut = 0.16 * smoothstep(1.1, 1.35, q.y) + 0.06;
    if (!beast && smut > 0.0) base = mix(base, vec3(0.055, 0.05, 0.046), clamp(vWorn.y * smut * (0.3 + 1.1 * npNoise(q * 38.0 + own * 9.0)), 0.0, 0.8));
    /* a strip of linen, wound three times: about the head, about an arm */
    if (band > 0.5 && !beast) {
      vec3 h = q; float in_ = 1.0, turn = 0.0; bool cap = false;
      if (band < 1.5 && b == ${B.head}) { turn = q.y - 0.12 * q.x + 0.1 * q.z; in_ = abs(turn - 1.632) - 0.024; cap = true; }
      else if (band > 1.5 && (band < 2.5 ? b == ${B.upperArmL} || b == ${B.foreArmL} : b == ${B.upperArmR} || b == ${B.foreArmR})) { turn = q.y + 0.35 * q.x; in_ = abs(q.y - 1.215) - 0.042; }
      if (in_ < 0.0) {
        base = vec3(0.6, 0.565, 0.49) * (0.72 + 0.28 * abs(sin(turn * 190.0))) * (0.85 + 0.3 * spots);
        float at = length((q - (cap ? vec3(0.05, 1.635, -0.07) : vec3(band < 2.5 ? -0.25 : 0.25, 1.215, -0.02))) / vec3(0.035, 0.022, 0.04));
        base = mix(base, vec3(0.2, 0.035, 0.025), 0.75 * npDown(0.55, 1.05, at + 0.35 * (npNoise(q * 60.0) - 0.5)));
      }
    }
  }
`;
