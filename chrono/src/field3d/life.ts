/* field3d/life.ts — the life of a town's streets, as a function of the date and the minute: walkers and carts along the plan's
   streets, horses standing at the posts, the watchman at his corner, smoke from the chimneys.

   Who is on the street, and how many, is read from the town's file beside the page (tools/gen_life_1812.py from
   data/research/v59/moscow_life.json and petersburg_life.json; what a town's file does not name is not on its streets): the phase of the date — the calm city, the exodus (carriages and carts to the gates), the
   last of the inhabitants hurrying out, the entry of the French columns, the occupation — each with its source and page. What a
   phase does not name is not on the street: after the army has gone through the streets are almost empty, as the source says.
   The night empties them further. The types' look is the albums' (Atkinson and Walker, 1803–1804); a colour no sheet names is
   ours, and the card says so.

   Everything is a function of the minute and a fixed seed: a walker is a trip along one lane of a street, from one corner to the
   next, at his own pace — he appears at a corner and leaves at the next one, never in the middle of a street; the trips that
   happen at a minute are chosen by the hash of the lane, the slot and the trip against the phase's density. Motion follows the
   view's animation clock (the battle's seconds, or a film's own seconds — a function of the minute too).

   Drawing: the figures and horses are the soldiers' own builders (field3d/geometry.ts) without musket or pack, a woman with a
   skirt over them; carts, kibitkas, droshkies and carriages from the same builder's boxes and wheels. One instanced mesh a model
   (seven), one draw call for the chimneys' smoke; only the lanes within 350 m of the eye are walked. */
import * as THREE from 'three';
import { skirtShoes, SKIRT_STRIDE, STRIDE, WALK_GLSL } from './shared/walk';
import { CHARACTER_GLSL } from './shared/finish';
import { PUFF_GLSL, puffTile } from './shared/puffs';
import { AIR_GLSL } from './common';
import { B, Builder, headgear, horseBody, JOINT, manArms, manHead, manLegs, manTrunk, P, PLAIN } from './geometry';
import type { Ground } from './ground';
import type { CityLayer } from './plan1812';

/* ───────── the file beside the page ───────── */
export interface LifeType {
  name: string; source: string; flag: string; evidence: 'documented' | 'mentioned' | 'reconstruction';
  dress: string; does: string; sound: string; taste: string; colour: string; when: string[]; note: string;
  colours: string[][]; carries: string[]; quote?: string;
}
export interface LifeFile {
  phases: { from: string; to: string; phase: string; says: string; street: string; source: string; evidence: string }[];
  types: Record<string, LifeType>;
  senses: { what: string; source: string; evidence: string }[];
  smoke: { note: string; evidence: string };
}
/** What a touch on a figure or a cart tells (the view draws it like its other cards). */
export interface LifeCard { kick: string; title: string; line: string; lines: { head: string; text: string }[]; evidence: 'documented' | 'mentioned' | 'reconstruction'; evidenceText: string }

/* ───────── models ───────── */
type Model = 'man' | 'woman' | 'soldier' | 'monk' | 'horse' | 'dog' | 'telega' | 'kibitka' | 'droshky' | 'carriage';
const MODELS: Model[] = ['man', 'woman', 'soldier', 'monk', 'horse', 'dog', 'telega', 'kibitka', 'droshky', 'carriage'];
const CIVIL = { ...PLAIN, tails: true };

function figure(kind: 'man' | 'woman' | 'soldier' | 'monk'): THREE.InstancedBufferGeometry {
  const b = new Builder(), soldier = kind === 'soldier';
  if (kind === 'woman' || kind === 'monk') skirtShoes(b);
  else manLegs(b, 'near');
  manTrunk(b, 'near', soldier ? PLAIN : CIVIL, { pack: soldier, belts: soldier });
  manArms(b, 'near');
  manHead(b, 'hero');
  if (kind === 'woman') {
    /* a skirt from the waist to the ankles over the legs, a kerchief over the head (the married woman's hair hidden: Atkinson,
       «Female Peasant») */
    b.lathe([[0.1, 0.36, 0.32], [0.55, 0.3, 0.27], [0.92, 0.2, 0.17], [0.98, 0.17, 0.15]], 0, B.root, P.trousers, 12, false, false);
    b.ell([0, 1.66, 0.01], [0.115, 0.115, 0.125], B.head, P.headgear, 8, 5);
    b.ell([0, 1.55, 0.07], [0.13, 0.12, 0.06], B.head, P.headgear, 8, 4);
  } else if (soldier) headgear(b, 'shako', 1.695, 'near', B.head, 0, CIVIL);
  else {
    /* the townsman of Atkinson's sheets: a kaftan to the knees and its sash (a monk's cassock to the heels), a beard, a low felt
       hat (a monk's klobuk) */
    const long = kind === 'monk';
    b.lathe(long ? [[0.06, 0.33, 0.3], [0.55, 0.27, 0.24], [0.95, 0.2, 0.17], [1.0, 0.18, 0.16]] : [[0.46, 0.29, 0.27], [0.75, 0.25, 0.22], [0.95, 0.2, 0.17], [1.0, 0.18, 0.16]], 0, B.root, P.coat, 12, false, false);
    if (!long) b.lathe([[0.93, 0.207, 0.177], [1.0, 0.197, 0.168]], 0, B.root, P.belts, 12, false, false);
    b.ell([0, 1.5, -0.055], [0.062, 0.075, 0.05], B.head, P.plume, 8, 5);
    if (long) b.lathe([[1.64, 0.1, 0.105], [1.84, 0.1, 0.105], [1.85, 0.001, 0.001]], 0, B.head, P.headgear, 10, false, false);
    else b.lathe([[1.652, 0.16, 0.16], [1.664, 0.16, 0.16], [1.67, 0.096, 0.1], [1.78, 0.09, 0.095], [1.8, 0.001, 0.001]], 0, B.head, P.headgear, 12, false, false);
  }
  return b.geometry();
}
function horse(): THREE.InstancedBufferGeometry { const b = new Builder(); horseBody(b, 'near'); return b.geometry(); }
/** a yard dog sitting by the gate (Labaume, p. 210: chained at the gates, «selon l'usage de Moscou»); its look is ours */
function dog(): THREE.InstancedBufferGeometry {
  const b = new Builder(), R = B.root;
  b.ell([0, 0.4, 0.1], [0.15, 0.24, 0.2], R, P.hide, 9, 6).ell([0, 0.66, -0.08], [0.1, 0.11, 0.11], R, P.hide, 8, 5);
  b.ell([0, 0.63, -0.2], [0.045, 0.045, 0.08], R, P.hide, 6, 4).ell([0, 0.64, -0.27], [0.022, 0.02, 0.02], R, P.boots, 5, 3);
  for (const s of [-1, 1]) {
    b.box(0.035, 0.08, 0.025, [s * 0.06, 0.77, -0.06], R, P.hide, [1, 0.3], 0, 0, s * 0.3);
    b.box(0.05, 0.34, 0.05, [s * 0.07, 0.17, -0.06], R, P.hide).ell([s * 0.11, 0.12, 0.16], [0.07, 0.11, 0.14], R, P.hide, 6, 4);
  }
  b.box(0.03, 0.03, 0.26, [0.05, 0.06, 0.34], R, P.hide, [1, 1], -0.2, 0.3);
  return b.geometry();
}
/** a four-wheeled cart, its front to −z: bed, wheels with whole fellies, shafts; the load on it */
function vehicle(kind: 'telega' | 'kibitka' | 'droshky' | 'carriage'): THREE.InstancedBufferGeometry {
  const b = new Builder(), W = B.carriage, WH = B.wheel;
  const r = kind === 'droshky' ? 0.42 : kind === 'carriage' ? 0.62 : 0.5, track = kind === 'droshky' ? 0.62 : 0.72;
  for (const z of [-0.95, 0.95]) for (const s of [-1, 1]) {
    const rr = z < 0 ? r * 0.85 : r;
    b.wheel(rr, 0.09, [track * s, rr, z], WH, P.wood, 14, false).wheel(rr * 0.86, 0.09, [track * s, rr, z], WH, P.wood, 14, false);
    b.wheel(rr * 0.18, 0.2, [track * s, rr, z], WH, P.wood, 8);
    for (let i = 0; i < 4; i++) b.box(0.035, rr * 1.8, 0.035, [track * s, rr, z], WH, P.wood, [1, 1], (i / 4) * Math.PI);
  }
  b.box(track * 2 + 0.1, 0.06, 0.06, [0, r * 0.85, -0.95], W, P.steel).box(track * 2 + 0.1, 0.06, 0.06, [0, r, 0.95], W, P.steel);
  /* the shafts, forward to the horse's collar */
  for (const s of [-1, 1]) b.box(0.06, 0.06, 2.4, [0.42 * s, 0.75, -2.0], W, P.wood, [1, 1], -0.06);
  if (kind === 'telega') {
    b.box(1.1, 0.1, 2.5, [0, 0.95, 0], W, P.wood);
    for (const s of [-1, 1]) b.box(0.06, 0.36, 2.6, [0.6 * s, 1.18, 0], W, P.wood, [1.4, 1], 0, 0, 0.25 * s);
    /* the load: bundles under a cloth */
    b.ell([0, 1.3, 0.1], [0.5, 0.32, 1.05], W, P.cloth, 9, 5).ell([0.15, 1.55, -0.25], [0.3, 0.2, 0.4], W, P.pack, 7, 4);
  } else if (kind === 'kibitka') {
    b.box(1.15, 0.12, 2.4, [0, 0.98, 0.1], W, P.wood).box(1.15, 0.5, 2.3, [0, 1.28, 0.15], W, P.wood, [1, 1]);
    /* the hooped cover of bast or leather */
    b.lathe([[0.15, 0.6, 0.62], [0.9, 0.62, 0.6], [1.5, 0.56, 0.48], [1.85, 0.32, 0.26], [1.95, 0.02, 0.02]], 0, W, P.cloth, 10, false, false);
    b.box(0.9, 0.35, 0.35, [0, 1.3, -1.05], W, P.wood);
  } else if (kind === 'droshky') {
    /* the long low bench the fare sits astride, the driver's seat before it */
    b.box(0.34, 0.24, 1.7, [0, 0.82, 0.15], W, P.cloth).box(0.75, 0.05, 1.9, [0, 0.66, 0.1], W, P.wood);
    for (const s of [-1, 1]) b.box(0.12, 0.05, 1.6, [0.42 * s, 0.6, 0.1], W, P.wood, [1, 1], 0, 0, 0.3 * s);
  } else {
    /* a carriage body slung between its wheels, windows dark, the coachman's box in front */
    b.box(1.35, 1.25, 1.9, [0, 1.65, 0.15], W, P.cloth, [0.92, 0.95]).box(1.4, 0.08, 1.95, [0, 2.3, 0.15], W, P.steel);
    for (const s of [-1, 1]) b.box(0.02, 0.55, 0.7, [0.69 * s, 1.85, 0.15], W, P.steel);
    b.box(0.9, 0.5, 0.6, [0, 1.6, -1.25], W, P.wood).box(1.6, 0.06, 0.08, [0, 0.95, -0.9], W, P.steel);
  }
  return b.geometry();
}

/** a street lantern: a post and a glazed box on it, as the town's own (city.ts, buildLanterns) */
function lampPost(): THREE.InstancedBufferGeometry {
  const b = new Builder(), W = B.carriage;
  b.box(0.14, 3.3, 0.14, [0, 1.65, 0], W, P.steel).box(0.3, 0.3, 0.3, [0, 0.15, 0], W, P.steel);
  b.box(0.36, 0.5, 0.36, [0, 3.55, 0], W, P.cloth, [1.25, 1]).box(0.5, 0.07, 0.5, [0, 3.83, 0], W, P.steel).box(0.3, 0.2, 0.3, [0, 3.96, 0], W, P.steel, [0.3, 1]);
  return b.geometry();
}

/* ───────── the shaders: the bones of a walker, a sitter, a horse's walk; the light of the field ───────── */
const VS = /* glsl */ `
attribute float bone; attribute float part;
attribute vec4 aAt;     // x, y, z, yaw (clockwise from north)
attribute vec4 aDo;     // x: walking cycles (horse phase in radians), y: pose (0 stand or walk, 1 sit), z: walking (0..1), w: local gesture clock
attribute vec3 aC0; attribute vec3 aC1; attribute vec3 aC2;
uniform float uFigure;
varying vec3 vN; varying vec3 vW; varying vec4 vC;
${WALK_GLSL}
vec3 rx(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c); }
vec3 aboutX(vec3 p, vec3 o, float a) { return rx(p - o, a) + o; }
void main() {
  vec3 p = position, n = normal; float b = bone + 0.5;
  float ph = aDo.x, walk = aDo.z, sit = aDo.y;
  if (uFigure < 0.5) {
    float reach = cos(6.2831853 * ph), stride = walk * ${STRIDE};
    vec2 beat = vec2(reach, sin(6.2831853 * ph))*stride;
    float dip = pelvisDip(stride, reach);
    bool thigh = bone == ${B.thighL}. || bone == ${B.thighR}.;
    if (sit > .5) {
      // The driver rests on the seat with both shins hanging down.
      if (thigh) {
        p = aboutX(p, vec3(${JOINT.hipL}), 1.45); n = rx(n, 1.45);
      } else if (bone == ${B.shinL}. || bone == ${B.shinR}. || bone == ${B.footL}. || bone == ${B.footR}.) {
        vec3 knee = vec3(${JOINT.kneeL});
        p += aboutX(knee, vec3(${JOINT.hipL}), 1.45) - knee;
      }
    } else if (walk > .0 && stepLeg(p,n,bone,ph,stride,dip)) {
      p.x -= .034 * sign(p.x) * (1. - smoothstep(.08,.9,p.y));
    }
    if (bone >= ${B.upperArmL}. && bone <= ${B.foreArmR}.) {
      float side = bone <= ${B.foreArmL}. ? -1. : 1.;
      float arm = side * (.19*beat.x + .053*beat.y) + .5 * sit;
      if (bone == ${B.foreArmL}. || bone == ${B.foreArmR}.) {
        float flex = .19 + side * (.056*beat.x+.09*beat.y);
        p = aboutX(p, vec3(${JOINT.elbowL}), flex); n = rx(n, flex);
      }
      p = aboutX(p, vec3(${JOINT.shoulderL}), arm); n = rx(n, arm);
    }
    if (uFigure < -.5) {
      float rest = sin(.63*aDo.w)*(1.-walk)*(1.-sit);
      if (bone == ${B.head}.) {
        float look = .148*sin(.81*aDo.w) + .11*rest;
        mat2 turn = mat2(cos(look),sin(look),-sin(look),cos(look));
        p.xz = turn*p.xz; n.xz = turn*n.xz;
      }
      balanceBody(p,n,beat,sin(1.53*aDo.w),.028*rest,-.044*walk+.025*rest);
    } else if (walk > .0) {
      p.x += .022 * beat.y * smoothstep(.35, .93, p.y);
      p.z -= .043 * max(0.,p.y-.9);
    }
    p.y -= .42 * sit + dip;
  } else {
    /* a horse at the walk: the four legs in the lateral sequence; standing, a slow nod of the head */
    float off = b > ${B.legFL}.0 && b < ${B.hoofHR + 1}.0 ? 0.0 : -1.0;
    if (off == 0.0) {
      bool fore = (b > ${B.legFL}.0 && b < ${B.legFRlow + 1}.0) || (b > ${B.hoofFL}.0 && b < ${B.hoofFR + 1}.0);
      bool left = (b > ${B.legFL}.0 && b < ${B.legFLlow + 1}.0) || (b > ${B.legHL}.0 && b < ${B.legHLlow + 1}.0) || (b > ${B.hoofFL}.0 && b < ${B.hoofFL + 1}.0) || (b > ${B.hoofHL}.0 && b < ${B.hoofHL + 1}.0);
      float q = fore ? (left ? 0.0 : 3.1416) : (left ? 4.712 : 1.571);
      float a = 0.32 * sin(ph + q) * walk;
      vec3 top = fore ? vec3(0.0, 1.04, -0.56) : vec3(0.0, 1.08, 0.6);
      p = aboutX(p, top, a); n = rx(n, a);
    }
    if (b > ${B.neck}.0 && b < ${B.neck + 1}.0 || b > ${B.hhead}.0 && b < ${B.hhead + 1}.0) { float a = 0.05 * sin(ph * 0.5); p = aboutX(p, vec3(0.0, 1.45, -0.75), a); }
  }
  float c = cos(aAt.w), s = sin(aAt.w);
  vec3 w = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c) + aAt.xyz;
  vN = vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c);
  vW = w;
  /* the colours by part: coat, legs (trousers, skirt, a cart's load), head (hat, kerchief); the rest of the figure's own */
  float pt = part + 0.5;
  vec3 col = aC0 * 0.7;
  if (pt > ${P.coat}.0 && pt < ${P.lapels + 1}.0) col = aC0;
  else if (pt > ${P.trousers}.0 && pt < ${P.trousers + 1}.0) col = aC1;
  else if (pt > ${P.headgear}.0 && pt < ${P.plume + 1}.0) col = aC2;
  else if (pt > ${P.skin}.0 && pt < ${P.skin + 1}.0) col = vec3(0.78, 0.62, 0.51);
  else if (pt > ${P.boots}.0 && pt < ${P.boots + 1}.0) col = vec3(0.12, 0.11, 0.1);
  else if (pt > ${P.belts}.0 && pt < ${P.belts + 1}.0) col = aC1 * 0.6 + vec3(0.25, 0.08, 0.05);
  else if (pt > ${P.wood}.0 && pt < ${P.wood + 1}.0) col = vec3(0.42, 0.31, 0.2);
  else if (pt > ${P.steel}.0 && pt < ${P.steel + 1}.0) col = vec3(0.22, 0.22, 0.23);
  else if (pt > ${P.cloth}.0 && pt < ${P.cloth + 1}.0) col = uFigure > 0.5 ? vec3(0.18, 0.13, 0.1) : aC1;
  else if (pt > ${P.pack}.0 && pt < ${P.pack + 1}.0) col = aC2;
  else if (pt > ${P.hide}.0 && pt < ${P.hide + 1}.0) col = uFigure < 0.5 ? mix(vec3(0.17, 0.12, 0.09), vec3(0.36, 0.25, 0.16), fract(dot(aC0, vec3(7.3, 11.1, 5.7)))) : aC0;
  /* w: wool 0, hide 1. Other materials keep their own finish. */
  float fibre = part < ${P.skin - 0.5} || abs(part - ${P.cloth + 0.5}) < 1.0 ? step(${P.hide - 0.5}, part) : -1.0;
  vC = vec4(col, fibre);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const FS = /* glsl */ `
${CHARACTER_GLSL}
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${AIR_GLSL}
varying vec3 vN; varying vec3 vW; varying vec4 vC;
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float sun = clamp((dot(n, uSun) + 0.15) / 1.15, 0.0, 1.0) * sunShadow(vW + n * 0.1);
  vec3 col = vC.rgb * (mix(uGround, uSky, n.y * 0.5 + 0.5) * 0.95 + uSunColour * sun * 0.9);
  if (vC.a >= 0.0) col = fibreFinish(col, n, uEye - vW, vC.a);
  gl_FragColor = vec4(inAir(col, vW, length(vW - uEye)), 1.0);
}`;

/* ───────── the smoke of the chimneys ───────── */
const SMOKE_VS = /* glsl */ `
attribute vec4 aS;   // x: the puff's own number, y: how strong the stove is now (0..1), z: the chimney's top, w: unused
uniform float uT; uniform float uPx; uniform vec2 uWind; uniform vec3 uSun;
varying float vA; varying float vLife; varying float vSeed; varying vec3 vSunV;
void main() {
  float life = fract(uT / 26.0 + aS.x), k = aS.y;
  /* the draught lifts it, the wind bends it over */
  vec3 p = position + vec3(uWind.x * (0.5 + 0.5 * life) * life * 26.0, 0.6 + 15.0 * (1.0 - exp(-1.7 * life)) / 0.817, uWind.y * (0.5 + 0.5 * life) * life * 26.0)
         + vec3(sin(aS.x * 40.0 + uT * 0.3 + life * 4.0), 0.0, cos(aS.x * 31.0 + uT * 0.27 + life * 3.0)) * life * 1.5;
  vLife = life; vSeed = fract(aS.x * 5.3); vA = k * smoothstep(0.0, 0.08, life) * (1.0 - life);
  vSunV = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = k <= 0.01 ? 0.0 : min(600.0, (1.6 + life * 9.5) * uPx / max(1.0, -mv.z));
}`;
const SMOKE_FS = /* glsl */ `
${PUFF_GLSL}
uniform vec3 uSunColour; uniform vec3 uSky; uniform float uT; varying float vA; varying float vLife; varying float vSeed; varying vec3 vSunV;
void main() {
  vec4 b = puffBody(vec2(gl_PointCoord.x * 2.0 - 1.0, 1.0 - gl_PointCoord.y * 2.0), vSeed, vLife * 0.8, uT * 0.05 * (vSeed - 0.5), uT * 0.2);
  float a = b.w * vA * 0.5; if (a < 0.004) discard;
  vec3 sky = uSky * 0.55 + vec3(0.06);
  gl_FragColor = vec4(puffLight(vec3(0.68, 0.7, 0.74), b, vSunV, uSunColour * 0.6, sky, sky * 0.6) * a, a);
}`;

/* ───────── the street lanterns: a warm point and its halo, a slight flicker of the oil flame ───────── */
const LAMP_VS = /* glsl */ `
attribute float aSeed; uniform float uT; uniform float uPx; uniform float uLit;
varying float vK;
void main() {
  vec4 mv = viewMatrix * vec4(position, 1.0);
  float d = max(1.0, -mv.z);
  vK = uLit * (0.88 + 0.12 * sin(uT * (5.0 + aSeed * 3.0) + aSeed * 40.0)) * (1.0 - smoothstep(250.0, 500.0, d));
  gl_Position = projectionMatrix * mv;
  gl_PointSize = vK <= 0.01 ? 0.0 : clamp(2.6 * uPx / d, 2.0, 90.0);
}`;
const POOL_VS = /* glsl */ `
attribute vec4 aP; uniform float uT; uniform float uLit; varying vec2 vQ; varying float vK;
void main() { vQ = position.xz / 7.0; vK = uLit * (0.9 + 0.1 * sin(uT * (5.0 + aP.w * 3.0) + aP.w * 40.0));
  gl_Position = projectionMatrix * viewMatrix * vec4(position + aP.xyz, 1.0); }`;
const POOL_FS = /* glsl */ `
varying vec2 vQ; varying float vK;
void main() { float d = dot(vQ, vQ); if (d > 1.0) discard; float a = exp(-d * 4.5) * 0.28 * vK; gl_FragColor = vec4(vec3(1.0, 0.66, 0.32) * a, 1.0); }`;
const LAMP_FS = /* glsl */ `
varying float vK;
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot(q, q); if (d > 1.0) discard;
  float a = (exp(-d * 18.0) * 1.6 + exp(-d * 3.5) * 0.28) * vK; gl_FragColor = vec4(vec3(1.0, 0.7, 0.36) * a, a); }`;

/* ───────── who walks where ───────── */
interface Lane { pts: { x: number; z: number }[]; cum: number[]; len: number; named: boolean; out: boolean; square: boolean; cx: number; cz: number; id: number;
  /** metres from the walkers' way out to the carts' (0: they share it) */ road: number }
function pointAt(L: Lane, s: number): { x: number; z: number } {
  let lo = 1, hi = L.cum.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (L.cum[mid]! < s) lo = mid + 1; else hi = mid; }
  const a = L.pts[lo - 1]!, b = L.pts[lo]!, f = (s - L.cum[lo - 1]!) / Math.max(1e-6, L.cum[lo]! - L.cum[lo - 1]!);
  return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f };
}
/** a point at `s` metres along a lane, and its heading over the six metres about it (so a walker turns a corner, not snaps,
 *  and a column's files keep their places round it) */
function along(L: Lane, s: number): { x: number; z: number; yaw: number; fx: number; fz: number } {
  const p = pointAt(L, s), a = pointAt(L, Math.max(0, s - 3)), b = pointAt(L, Math.min(L.len, s + 3)), dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1;
  return { x: p.x, z: p.z, yaw: Math.atan2(dx, -dz), fx: dx / d, fz: dz / d };
}
/** the same place `r` metres out from the houses' side, over the roadway */
function aside<T extends { x: number; z: number; fx: number; fz: number }>(w: T, r: number): T { return r ? { ...w, x: w.x + w.fz * r, z: w.z - w.fx * r } : w; }
interface Agent { model: Model; type: string; x: number; z: number; yaw: number; ph: number; walk: number; sit: number; col: number[][]; carry: string; r: number; lift?: number }
const h1 = (a: number, b = 0, c = 0): number => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
const hex = (s: string): number[] => [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255];
const REACH = 350;
/* the street's density by the phase (walkers and carts per 100 m of a lane on a named street; a quarter's own side street has
   half the walkers and a third of the carts), its mix of types. The calm city is busy; in the exodus the carts go out in a
   household's train (a carriage or a kibitka, then the telegas with its goods) and ordinary life thins; after the army has
   gone the streets are almost empty (Bakhrushin, p. 23); on the day of the entry the columns come in; then a few soldiers
   about the houses, two or three together, and the last inhabitants */
const STREET: Record<string, { walk: number; cart: number; soldiers: number; mix: string[]; carts: Model[] }> = {
  city: { walk: 2.2, cart: 0.45, soldiers: 0, mix: ['peasant', 'peasant', 'baba', 'baba', 'merchant', 'dvornik', 'kalachnik', 'monk', 'merchant-wife', 'peasant'], carts: ['telega', 'telega', 'droshky', 'carriage', 'droshky'] },
  /* the cold months: no summer cart, no cabman's droshky (the sheets draw them for summer); the sbiten seller is out */
  winter: { walk: 1.7, cart: 0, soldiers: 0, mix: ['peasant', 'sbitenshchik', 'baba', 'merchant', 'dvornik', 'peasant', 'kalachnik', 'baba', 'sbitenshchik', 'peasant'], carts: [] },
  exodus: { walk: 1.3, cart: 0.6, soldiers: 0, mix: ['peasant', 'baba', 'baba', 'merchant', 'dvornik', 'peasant'], carts: ['carriage', 'kibitka', 'telega', 'kibitka', 'carriage'] },
  'last-exodus': { walk: 0.45, cart: 0.6, soldiers: 0, mix: ['peasant', 'baba', 'baba'], carts: ['telega', 'kibitka', 'telega'] },
  entry: { walk: 0.03, cart: 0, soldiers: 1.0, mix: ['baba'], carts: [] },
  occupation: { walk: 0.06, cart: 0, soldiers: 0.35, mix: ['baba', 'peasant'], carts: [] },
};
/** whose card a cart carries */
const DRIVES: Partial<Record<Model, string>> = { droshky: 'izvozchik', carriage: 'carriage', kibitka: 'kibitka', telega: 'telega' };

export class Life {
  readonly group = new THREE.Group();
  private readonly meshes = new Map<Model, { geo: THREE.InstancedBufferGeometry; mesh: THREE.Mesh; at: THREE.InstancedBufferAttribute; doo: THREE.InstancedBufferAttribute; c0: THREE.InstancedBufferAttribute; c1: THREE.InstancedBufferAttribute; c2: THREE.InstancedBufferAttribute; cap: number }>();
  private readonly lanes: Lane[] = [];
  private readonly chimneys: { x: number; z: number; y: number; burn: number }[];
  private readonly smoke: THREE.Points;
  private readonly smokeU: Record<string, THREE.IUniform>;
  private readonly lamps: THREE.Points;
  private readonly posts: THREE.Mesh | null = null;
  private readonly pools: THREE.Mesh;
  private readonly lampU: Record<string, THREE.IUniform>;
  private readonly materials: THREE.ShaderMaterial[] = [];
  private agents: Agent[] = [];
  private readonly day0: number;
  /** the phase of the street now, for the card «Вид и слои» */
  phaseNow = '';
  /** the phases' streets with only those the town's record names */
  private readonly street: typeof STREET;

  constructor(private readonly g: Ground, city: CityLayer, private readonly data: LifeFile, shared: Record<string, THREE.IUniform>, dateStart: string,
    chimneys: { x: number; z: number; y: number; burn: number }[], private readonly solid: (x: number, z: number) => boolean = () => false,
    private readonly manors: readonly { x: number; z: number; ux: number; uz: number; nx: number; nz: number }[] = []) {
    const has = (type: string): boolean => !!this.data.types[type];
    this.street = Object.fromEntries(Object.entries(STREET).map(([k, q]) => [k, { ...q, soldiers: has('french-soldier') ? q.soldiers : 0, mix: q.mix.filter(has), carts: q.carts.filter((c) => has(DRIVES[c]!)) }]));
    this.day0 = Date.parse(`${dateStart}T00:00:00Z`) / 60000;
    this.chimneys = chimneys;
    for (const m of MODELS) {
      const geo = m === 'man' || m === 'woman' || m === 'soldier' || m === 'monk' ? figure(m) : m === 'horse' ? horse() : m === 'dog' ? dog() : vehicle(m);
      const cap = m === 'man' ? 520 : m === 'woman' ? 320 : m === 'soldier' ? 520 : m === 'monk' ? 40 : m === 'horse' ? 200 : m === 'dog' ? 60 : 110;
      const mk = (n: number): THREE.InstancedBufferAttribute => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
      const at = mk(4), doo = mk(4), c0 = mk(3), c1 = mk(3), c2 = mk(3);
      geo.setAttribute('aAt', at); geo.setAttribute('aDo', doo); geo.setAttribute('aC0', c0); geo.setAttribute('aC1', c1); geo.setAttribute('aC2', c2);
      geo.instanceCount = 0;
      const mat = new THREE.ShaderMaterial({ uniforms: { ...shared, uFigure: { value: m === 'horse' ? 1 : m === 'man' || m === 'woman' || m === 'monk' ? -1 : 0 } }, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide });
      this.materials.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.meshes.set(m, { geo, mesh, at, doo, c0, c1, c2, cap });
    }
    /* the lanes: both sides of every named street; outside each street-facing edge of a quarter, two metres off its red line */
    let id = 0;
    /* a plan that names no street (Petersburg, 1776) has its quarters' fronts for streets: each is walked and lit like a named one, its carts
       keep to the roadway, on the right of it («разъезжаются вправо»: Atkinson and Walker, «The Droshka») */
    const fronts = city.streets.length === 0, posts: number[] = [];
    const lane = (raw: { x: number; z: number }[], named: boolean, square = false): void => {
      /* resampled every 8 m; where a house, a wall or a church stands on the way the lane ends there and starts again after it */
      let pts: { x: number; z: number }[] = [];
      for (let k = 1; k < raw.length; k++) {
        const a = raw[k - 1]!, b = raw[k]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 8));
        for (let j = k === 1 ? 0 : 1; j <= n; j++) {
          const q = { x: a.x + ((b.x - a.x) * j) / n, z: a.z + ((b.z - a.z) * j) / n };
          if (solid(q.x, q.z)) { if (pts.length > 1) lane1(pts, named, square); pts = []; } else pts.push(q);
        }
      }
      if (pts.length > 1) lane1(pts, named, square);
    };
    const lane1 = (pts: { x: number; z: number }[], named: boolean, square: boolean): void => {
      const cum = [0];
      for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1]! + Math.hypot(pts[k]!.x - pts[k - 1]!.x, pts[k]!.z - pts[k - 1]!.z));
      const len = cum[cum.length - 1]!;
      if (len < 25) return;
      const cx = pts.reduce((s, q) => s + q.x, 0) / pts.length, cz = pts.reduce((s, q) => s + q.z, 0) / pts.length;
      const a = pts[0]!, z = pts[pts.length - 1]!;
      /* outbound: the lane leads away from the town's middle (the exodus goes out by it) */
      const out = Math.hypot(z.x, z.z) > Math.hypot(a.x, a.z) + 10;
      let road = 0;
      if (fronts && !square) {
        let free = 26;
        for (let k = 0; k < pts.length; k++) {
          const p = pts[Math.max(0, k - 1)]!, q = pts[Math.min(pts.length - 1, k + 1)]!, d = Math.hypot(q.x - p.x, q.z - p.z) || 1, ox = (q.z - p.z) / d, oz = -(q.x - p.x) / d;
          for (let r = 2; r < free; r += 1.5) if (solid(pts[k]!.x + ox * r, pts[k]!.z + oz * r)) free = r;
        }
        road = Math.min(6, Math.max(0, free / 2 - 2.4));
      }
      this.lanes.push({ pts, cum, len, named, out: out && !square, square, cx, cz, id: id++, road });
    };
    for (const s of city.streets) {
      if (s.id.includes('embankment')) continue;
      /* the middle line every 8 m; each side's lane keeps 1.8 m off the houses (where they stand nearer than the plan's width,
         the lane comes in towards the middle, never nearer than a metre to it) */
      const mid: { x: number; z: number; nx: number; nz: number }[] = [];
      for (let k = 1; k < s.line.length; k++) {
        const a = s.line[k - 1]!, b = s.line[k]!, L = Math.hypot(b.x - a.x, b.z - a.z) || 1, n = Math.max(1, Math.ceil(L / 8));
        for (let j = k === 1 ? 0 : 1; j <= n; j++) mid.push({ x: a.x + ((b.x - a.x) * j) / n, z: a.z + ((b.z - a.z) * j) / n, nx: -(b.z - a.z) / L, nz: (b.x - a.x) / L });
      }
      for (const side of [-1, 1]) {
        const offs = mid.map((q) => {
          let o = s.width / 2 - 1.8;
          while (o > 1 && (solid(q.x + q.nx * (o + 1.6) * side, q.z + q.nz * (o + 1.6) * side) || solid(q.x + q.nx * o * side, q.z + q.nz * o * side))) o -= 0.5;
          return o;
        });
        for (let k = 1; k < offs.length; k++) offs[k] = Math.min(offs[k]!, offs[k - 1]! + 1.2);
        for (let k = offs.length - 2; k >= 0; k--) offs[k] = Math.min(offs[k]!, offs[k + 1]! + 1.2);
        const pts = mid.map((q, k) => {
          const o = Math.min(offs[Math.max(0, k - 1)]!, offs[k]!, offs[Math.min(offs.length - 1, k + 1)]!) * side;
          return { x: q.x + q.nx * o, z: q.z + q.nz * o };
        });
        lane(side > 0 ? pts : pts.reverse(), true);
      }
    }
    for (const blk of city.blocks) {
      const P0 = blk.p, n = P0.length;
      let area2 = 0;
      for (let k = 0; k < n; k++) { const a = P0[k]!, b = P0[(k + 1) % n]!; area2 += a.x * b.z - b.x * a.z; }
      const sgn = area2 > 0 ? 1 : -1;
      for (let k = 0; k < n; k++) {
        if (blk.f[k] !== '1') continue;
        const a = P0[k]!, b = P0[(k + 1) % n]!, L = Math.hypot(b.x - a.x, b.z - a.z);
        if (L < 30) continue;
        const ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, ox = uz * sgn * 2.2, oz = -ux * sgn * 2.2;
        const way = [{ x: a.x + ox + ux * 3, z: a.z + oz + uz * 3 }, { x: b.x + ox - ux * 3, z: b.z + oz - uz * 3 }];
        lane(fronts && sgn < 0 ? way.reverse() : way, fronts && L > 40);
      }
    }
    /* a square: three lanes along its long axis (the town's market by day; the columns' way on the day of the entry — the way
       is ours, the card says so) */
    for (const q of city.squares) {
      const P0 = q.poly; if (!P0 || P0.length < 3) continue;
      const cx = P0.reduce((a, v) => a + v.x, 0) / P0.length, cz = P0.reduce((a, v) => a + v.z, 0) / P0.length;
      let sxx = 0, szz = 0, sxz = 0;
      for (const v of P0) { sxx += (v.x - cx) ** 2; szz += (v.z - cz) ** 2; sxz += (v.x - cx) * (v.z - cz); }
      const th = 0.5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(th), uz = Math.sin(th);
      let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
      for (const v of P0) { const s = (v.x - cx) * ux + (v.z - cz) * uz, t = -(v.x - cx) * uz + (v.z - cz) * ux; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
      /* from the end nearer the town's north (the Voskresenskie gates' side on Red Square) */
      const dir = cz + s0 * uz < cz + s1 * uz ? 1 : -1, a0 = dir > 0 ? s0 + 18 : s1 - 18, a1 = dir > 0 ? s1 - 18 : s0 + 18;
      for (const f of [0.32, 0.5, 0.68]) {
        const t = t0 + (t1 - t0) * f, pts: { x: number; z: number }[] = [];
        for (let k = 0; k <= 6; k++) { const s = a0 + ((a1 - a0) * k) / 6; pts.push({ x: cx + s * ux - t * uz, z: cz + s * uz + t * ux }); }
        lane(pts, true, true);
      }
    }
    /* the lanterns along the named streets, on the houses' side, every 60 m (lit by the dvorniks: Atkinson and Walker, Vol. III,
       «Dvornick» — so only while the dvorniks are in the town) */
    const lamps: number[] = [];
    for (const L of this.lanes) {
      if (!L.named || L.square || (fronts && Math.hypot(L.cx, L.cz) > 1500)) continue;
      for (let s = 20 + (L.id % 2) * 30; s < L.len - 10; s += 60) { const q = along(L, s); lamps.push(q.x - q.fz * 1.1, this.g.heightAt(q.x, q.z) + 3.3, q.z + q.fx * 1.1, h1(L.id, s, 51)); if (fronts) posts.push(q.x - q.fz * 1.1, this.g.heightAt(q.x, q.z), q.z + q.fx * 1.1, q.yaw); }
    }
    /* the named streets have their posts from the town (city.ts, buildLanterns); the fronts get theirs here (reconstruction) */
    if (posts.length) {
      const pgeo = lampPost(), n = posts.length / 4, fill = (v: number[]): THREE.InstancedBufferAttribute => new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, () => v).flat()), v.length);
      pgeo.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(posts), 4)); pgeo.setAttribute('aDo', fill([0, 0, 0, 0]));
      pgeo.setAttribute('aC0', fill([0.2, 0.2, 0.2])); pgeo.setAttribute('aC1', fill([0.5, 0.56, 0.58])); pgeo.setAttribute('aC2', fill([0.2, 0.2, 0.2]));
      pgeo.instanceCount = n;
      const pmat = new THREE.ShaderMaterial({ uniforms: { ...shared, uFigure: { value: 0 } }, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide });
      this.materials.push(pmat);
      this.posts = new THREE.Mesh(pgeo, pmat);
      this.posts.frustumCulled = false;
      this.group.add(this.posts);
    }
    const lg = new THREE.BufferGeometry(), lp = new Float32Array((lamps.length / 4) * 3), la = new Float32Array(lamps.length / 4);
    for (let i = 0; i < lamps.length / 4; i++) { lp.set([lamps[i * 4]!, lamps[i * 4 + 1]!, lamps[i * 4 + 2]!], i * 3); la[i] = lamps[i * 4 + 3]!; }
    lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('aSeed', new THREE.BufferAttribute(la, 1));
    lg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    this.lampU = { uT: { value: 0 }, uPx: { value: 800 }, uLit: { value: 0 } };
    const lm = new THREE.ShaderMaterial({ uniforms: this.lampU, vertexShader: LAMP_VS, fragmentShader: LAMP_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.materials.push(lm);
    this.lamps = new THREE.Points(lg, lm);
    this.lamps.frustumCulled = false; this.lamps.renderOrder = 6;
    this.group.add(this.lamps);
    /* the pool of light each throws on the street below it */
    const pg = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2);
    pg.index = quad.index; pg.setAttribute('position', quad.getAttribute('position'));
    const pa = new Float32Array(lamps.length);
    for (let i = 0; i < lamps.length / 4; i++) pa.set([lamps[i * 4]!, lamps[i * 4 + 1]! - 3.3 + 0.12, lamps[i * 4 + 2]!, lamps[i * 4 + 3]!], i * 4);
    pg.setAttribute('aP', new THREE.InstancedBufferAttribute(pa, 4)); pg.instanceCount = lamps.length / 4;
    const pm = new THREE.ShaderMaterial({ uniforms: this.lampU, vertexShader: POOL_VS, fragmentShader: POOL_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.materials.push(pm);
    this.pools = new THREE.Mesh(pg, pm);
    this.pools.frustumCulled = false; this.pools.renderOrder = 4;
    this.group.add(this.pools);
    /* the chimneys' smoke: one puff stream per chimney, the strength set per frame */
    const N = 6, pos = new Float32Array(chimneys.length * N * 3), aS = new Float32Array(chimneys.length * N * 4);
    chimneys.forEach((c, i) => { for (let k = 0; k < N; k++) { pos.set([c.x, c.y, c.z], (i * N + k) * 3); aS.set([h1(i, k) + k / N, 0, c.y, 0], (i * N + k) * 4); } });
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('aS', new THREE.BufferAttribute(aS, 4).setUsage(THREE.DynamicDrawUsage));
    sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    this.smokeU = { uT: { value: 0 }, uPx: { value: 800 }, uWind: { value: new THREE.Vector2(0, 0) }, uSun: shared.uSun!, uSunColour: shared.uSunColour!, uSky: shared.uSky!, uPuffs: { value: puffTile() } };
    const sm = new THREE.ShaderMaterial({ uniforms: this.smokeU, vertexShader: SMOKE_VS, fragmentShader: SMOKE_FS, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    this.materials.push(sm);
    this.smoke = new THREE.Points(sg, sm);
    this.smoke.frustumCulled = false; this.smoke.renderOrder = 5;
    this.group.add(this.smoke);
  }

  /** The share of windows lit at a minute (the town's shader draws a candle in that share): the evening of the inhabited town,
   *  fewer in the exodus, almost none once the inhabitants have gone (Bakhrushin, pp. 23, 27: those left hid) — reconstruction
   *  of the share by the record's phases; none by day. */
  windows(m: number, night: number): number {
    const ph = this.phaseAt(m)?.phase ?? 'occupation', hr = (((m % 1440) + 1440) % 1440) / 60;
    const k = ph === 'city' || ph === 'winter' ? 0.3 : ph === 'exodus' ? 0.18 : ph === 'last-exodus' ? 0.05 : 0.015;
    const late = hr >= 23 || hr < 5 ? 0.3 : 1;
    return k * late * Math.min(1, Math.max(0, (night - 0.3) / 0.4));
  }

  /** The phase of the street at a minute of the town's clock. */
  phaseAt(m: number): LifeFile['phases'][number] | null {
    const t = this.day0 + m;
    for (const p of this.data.phases) {
      const a = Date.parse(p.from.length > 10 ? `${p.from}:00Z` : `${p.from}T00:00:00Z`) / 60000, z = Date.parse(p.to.length > 10 ? `${p.to}:59Z` : `${p.to}T23:59:59Z`) / 60000;
      if (t >= a && t <= z) return p;
    }
    return null;
  }

  /** Everyone at a minute (`m`, the town's clock), moving by `anim` (seconds), round the eye; `night` 0..1; `pxPerUnit` for
   *  the smoke's size; `wind` metres a second east and south (the records' wind, else none). */
  update(m: number, anim: number, minuteOf: (t: number) => number, eye: THREE.Vector3, night: number, pxPerUnit: number, wind: [number, number]): void {
    const ph = this.phaseAt(m), phase = ph?.phase ?? 'occupation';
    this.phaseNow = phase;
    const dark = 1 - 0.92 * night;
    const D = this.street;
    const MAX = { walk: 2.2, cart: 0.6, soldier: 1.0 } as const;
    const out: Agent[] = [];
    /* the density at a trip's own start: its phase, the night by the hour (dawn about 5–7, dusk 18:30–20:30) */
    const rateAt = (mm: number, cls: 'walk' | 'cart' | 'soldier', L: Lane): number => {
      const q = D[this.phaseAt(mm)?.phase ?? 'occupation'] ?? D.occupation!, hr = (((mm % 1440) + 1440) % 1440) / 60;
      const nt = 1 - Math.min(1, Math.max(0, (hr - 5) / 2)) * (1 - Math.min(1, Math.max(0, (hr - 18.5) / 2)));
      const dk = 1 - 0.92 * nt;
      return cls === 'walk' ? q.walk * dk * (L.named ? 1 : 0.5) : cls === 'cart' ? q.cart * dk * (L.named ? 1 : 0.35) : q.soldiers * (1 - 0.7 * nt) * (L.named ? 1 : 0.4);
    };
    const d = D[phase] ?? D.occupation!;
    for (const L of this.lanes) {
      if (Math.hypot(L.cx - eye.x, L.cz - eye.z) > REACH + L.len / 2) continue;
      /* the columns come in by the named streets towards the middle and across the squares */
      const column = L.square || (L.named && !L.out);
      for (const cls of ['walk', 'cart', 'soldier'] as const) {
        const v = cls === 'cart' ? 1.5 : cls === 'soldier' ? 1.1 : 1.2;
        /* each lane has its slots (as many as the busiest phase needs); a slot makes one trip after another, corner to corner; a
           trip is as long as the lane and its group (a column's ranks, a train's carts), so the last of them leaves at the corner */
        const ext = cls === 'soldier' && column ? 34 : cls === 'cart' ? 24 : cls === 'soldier' ? 3 : 0;
        const slots = Math.max(1, Math.ceil(MAX[cls] * (L.len / 100) * (cls === 'soldier' && column ? 1 : 2.1)));
        for (let k = 0; k < slots; k++) {
          const sv = v * (cls === 'soldier' && column ? 1 : 0.85 + 0.3 * h1(L.id, k, 3)), trip = (L.len + ext) / sv, P = trip * (1.6 + h1(L.id, k, 5)), off = h1(L.id, k, 7) * P;
          const n = Math.floor((anim + off) / P), u = (anim + off - n * P) / trip;
          if (u >= 1) continue;
          /* a trip happens when its hash is under the density at its start — the phase and the hour of the minute it set off —
             so nobody vanishes in the middle of a street when the density changes */
          const m0 = minuteOf(n * P - off), q = this.phaseAt(m0)?.phase ?? 'occupation';
          /* the exodus's carts take only the lanes that lead out of the town */
          if (cls === 'cart' && (q === 'exodus' || q === 'last-exodus') && !L.out) continue;
          if (h1(L.id * 1.3 + k, n, cls === 'cart' ? 11 : cls === 'soldier' ? 13 : 17) * MAX[cls] >= rateAt(m0, cls, L)) continue;
          const head = u * (L.len + ext);
          const seed = h1(L.id, k, n + 0.5);
          const dq = D[q] ?? d;
          if (cls === 'cart') {
            if (!dq.carts.length) continue;
            /* a train in the exodus: the first a carriage or a kibitka, then one or two telegas, ten metres apart */
            const exo = q === 'exodus' || q === 'last-exodus', nv = exo ? 1 + Math.floor(h1(seed, 9) * 3) : 1;
            for (let j = 0; j < nv; j++) {
              const sj = head - j * 10;
              if (sj < 0 || sj > L.len) continue;
              const w = aside(along(L, sj), L.road);
              if (Math.hypot(w.x - eye.x, w.z - eye.z) > REACH) continue;
              const model: Model = j === 0 ? dq.carts[Math.floor(seed * dq.carts.length)]! : 'telega';
              const type = model === 'droshky' ? 'izvozchik' : model === 'carriage' ? 'carriage' : model === 'kibitka' ? 'kibitka' : q === 'city' && seed > 0.6 ? 'cart-carrier' : 'telega';
              this.cart(out, model, type, w.x, w.z, w.yaw, anim * sv + j * 3.1, q, h1(seed, j), false, true, aside(along(L, sj + 2.9), L.road));
              /* the last morning: «дорога была заставлена в несколько рядов обозами» (Bakhrushin, p. 23) — a second row abreast */
              if (q === 'last-exodus' && sj > 6 && h1(seed, j, 77) < 0.7) {
                const v2 = along(L, sj - 4), hv = along(L, sj - 4 + 2.9), lx = v2.fz * 2.7, lz = -v2.fx * 2.7;
                if (!this.solid(v2.x + lx, v2.z + lz)) this.cart(out, 'telega', 'telega', v2.x + lx, v2.z + lz, v2.yaw, anim * sv + j * 2.3 + 1, q, h1(seed, j, 79), false, true, { x: hv.x + lx, z: hv.z + lz, yaw: hv.yaw });
              }
            }
          } else if (cls === 'soldier') {
            /* the entry: a column, three files, 8–24 ranks, in step; otherwise one to three soldiers together */
            const col = column && q === 'entry', ranks = col ? 8 + Math.floor(h1(seed, 4) * 17) : 1, files = col ? 3 : 1 + Math.floor(h1(seed, 6) * 2.99);
            const t = this.data.types['french-soldier'], cc = (t?.colours.length ? t.colours[Math.floor(h1(seed, 2) * t.colours.length)]! : ['#27408b', '#e8e4dc', '#1d1d1d']).map(hex);
            for (let r = 0; r < ranks; r++) for (let fl = 0; fl < files; fl++) {
              const sj = head - (col ? r * 1.3 : fl * 0.7);
              if (sj < 0 || sj > L.len) continue;
              const w = along(L, sj), lat = col ? (fl - 1) * 0.85 : (fl - (files - 1) / 2) * 0.9;
              const x = w.x - w.fz * lat, z = w.z + w.fx * lat;
              if (Math.hypot(x - eye.x, z - eye.z) > REACH) continue;
              out.push({ model: 'soldier', type: 'french-soldier', x, z, yaw: w.yaw, ph: (anim * sv) / STRIDE + (col ? 0 : seed + fl * .17), walk: 1, sit: 0, col: cc, carry: !col && q === 'occupation' && h1(seed, fl, 8) > 0.5 ? 'узел с добром' : '', r: 0.5 });
            }
          } else {
            if (head > L.len) continue;
            const w = along(L, head);
            if (Math.hypot(w.x - eye.x, w.z - eye.z) > REACH) continue;
            const type = dq.mix[Math.floor(seed * dq.mix.length)]!;
            const t = this.data.types[type];
            const col = (t?.colours.length ? t.colours[Math.floor(h1(seed, 2) * t.colours.length)]! : ['#6a5a4a', '#cfc8b8', '#3a3028']).map(hex);
            const model = type === 'baba' || type === 'merchant-wife' ? 'woman' : type === 'monk' ? 'monk' : 'man';
            const stride = model === 'man' ? STRIDE : SKIRT_STRIDE;
            out.push({ model, type, x: w.x, z: w.z, yaw: w.yaw, ph: head / stride + seed, walk: stride / STRIDE, sit: 0, col, carry: '', r: 0.5 });
          }
        }
      }
    }
    if (phase === 'city' || phase === 'exodus' || phase === 'winter') for (const L of this.lanes) {
      if (!L.named || L.square || Math.hypot(L.cx - eye.x, L.cz - eye.z) > REACH + L.len / 2) continue;
      /* the standing: a cart at the post now and then along the named streets, a man at its side unloading it (in the exodus,
         loading it); a cabman waiting at the corner on his droshky */
      if (d.cart > 0) for (let s = 30; s < L.len - 30; s += 70) {
        if (h1(L.id, s, 21) > 0.45 * dark) continue;
        const w = along(L, s), x = w.x + w.fz * 1.4, z = w.z - w.fx * 1.4;
        if (Math.hypot(x - eye.x, z - eye.z) > REACH) continue;
        if (this.solid(x + w.fx * 2.9, z + w.fz * 2.9) || this.solid(x + w.fz * 1.15, z - w.fx * 1.15) || this.solid(x, z)) continue;
        this.cart(out, 'telega', phase === 'exodus' ? 'telega' : 'cart-carrier', x, z, w.yaw, anim * 0.05 + s, phase, h1(L.id, s, 23), true, false);
        const t = this.data.types['cart-carrier'], col = (t?.colours[0] ?? ['#5d5446', '#cfc8b8', '#2e2a26']).map(hex);
        out.push({ model: 'man', type: 'cart-carrier', x: x + w.fz * 1.15, z: z - w.fx * 1.15, yaw: w.yaw - Math.PI / 2, ph: 0, walk: 0, sit: 0, col, carry: phase === 'exodus' ? 'перины и поклажа' : '', r: 0.5 });
      }
      if (d.cart > 0 && h1(L.id, 27) < 0.6 * dark) {
        const w = along(L, 16), x = w.x + w.fz * 1.6, z = w.z - w.fx * 1.6;
        if (Math.hypot(x - eye.x, z - eye.z) <= REACH && !this.solid(x + w.fx * 2.9, z + w.fz * 2.9)) this.cart(out, 'droshky', 'izvozchik', x, z, w.yaw, anim * 0.05 + L.id, phase, h1(L.id, 29), true, true);
      }
      /* the watchman at the corner, day and night */
      const a = L.pts[0]!;
      if (Math.hypot(a.x - eye.x, a.z - eye.z) > REACH) continue;
      const t = this.data.types.budochnik;
      out.push({ model: 'man', type: 'budochnik', x: a.x, z: a.z, yaw: h1(L.id, 31) * 6.28, ph: 0, walk: 0, sit: 0, col: (t?.colours[0] ?? ['#3e4a3a', '#2e2e2e', '#2a2a2a']).map(hex), carry: '', r: 0.5 });
    }
    if (this.data.types.dog) for (let i = 0; i < this.manors.length; i++) {
      const M = this.manors[i]!;
      if (h1(i, 91) > 0.5 || Math.hypot(M.x - eye.x, M.z - eye.z) > REACH) continue;
      const x = M.x - M.nx * 13.5 + M.ux * 2.3, z = M.z - M.nz * 13.5 + M.uz * 2.3;
      if (this.solid(x, z)) continue;
      const t = this.data.types.dog, col = (t?.colours[Math.floor(h1(i, 93) * (t?.colours.length ?? 1))] ?? ['#3a2e24', '#3a2e24', '#2a2018']).map(hex);
      out.push({ model: 'dog', type: 'dog', x, z, yaw: Math.atan2(-M.nx, M.nz), ph: 0, walk: 0, sit: 0, col, carry: '', r: 0.45 });
    }
    this.agents = out;
    this.fill(anim);
    /* the chimneys: the morning's and the evening's stoves (reconstruction), none in a burnt house, few in the occupied town */
    const hour = (((m % 1440) + 1440) % 1440) / 60;
    const stove = Math.max(Math.exp(-(((hour - 7.5) / 1.6) ** 2)), Math.exp(-(((hour - 18.5) / 1.8) ** 2))) * 0.9 + (phase === 'winter' ? 0.45 : 0.12);
    const people = phase === 'city' || phase === 'winter' ? 1 : phase === 'exodus' ? 0.6 : phase === 'last-exodus' ? 0.3 : 0.15;
    const aS = this.smoke.geometry.getAttribute('aS') as THREE.BufferAttribute, arr = aS.array as Float32Array, N = 6;
    this.chimneys.forEach((c, i) => {
      const near = Math.hypot(c.x - eye.x, c.z - eye.z) < 900, on = near && m < c.burn && h1(i, 41) < people ? stove : 0;
      for (let k = 0; k < N; k++) arr[(i * N + k) * 4 + 1] = on;
    });
    aS.needsUpdate = true;
    this.smokeU.uT!.value = anim; this.smokeU.uPx!.value = pxPerUnit;
    this.lampU.uT!.value = anim; this.lampU.uPx!.value = pxPerUnit;
    const lit = phase === 'city' || phase === 'exodus' || phase === 'winter' ? Math.min(1, Math.max(0, (night - 0.25) / 0.5)) : 0;
    this.lampU.uLit!.value = lit; this.lamps.visible = this.pools.visible = lit > 0.01;
    (this.smokeU.uWind!.value as THREE.Vector2).set(wind[0], wind[1]);
  }

  private cart(out: Agent[], model: Model, type: string, x: number, z: number, yaw: number, dist: number, phase: string, seed: number, still = false, driver = !still, hp?: { x: number; z: number; yaw: number }): void {
    const t = this.data.types[type], col = (t?.colours.length ? t.colours[Math.floor(seed * t.colours.length)]! : ['#4a3a2a', '#8a7a5a', '#6a5a42']).map(hex);
    const fx = Math.sin(yaw), fz = -Math.cos(yaw);
    /* what it carries: the exodus — featherbeds and baggage (Bakhrushin, p. 23); otherwise the type's own (the card says its basis) */
    const carry = phase === 'exodus' || phase === 'last-exodus' ? 'перины и поклажа' : t?.carries[Math.floor(seed * Math.max(1, t?.carries.length ?? 1))] ?? '';
    const loadCol = phase === 'exodus' || phase === 'last-exodus' ? [[0.82, 0.78, 0.7], [0.62, 0.32, 0.26]] : [[0.62, 0.56, 0.42], [0.5, 0.44, 0.34]];
    out.push({ model, type, x, z, yaw, ph: 0, walk: 0, sit: 0, col: [col[0]!, loadCol[0]!, loadCol[1]!], carry, r: 1.6 });
    /* the horse in the shafts, its collar at the shafts' end */
    /* (a moving cart's horse walks the lane itself, ahead of the cart, and turns where it turns) */
    const hx = hp ? hp.x : x + fx * 2.9, hz = hp ? hp.z : z + fz * 2.9, bay = 0.75 + 0.5 * h1(seed, 3);
    out.push({ model: 'horse', type, x: hx, z: hz, yaw: hp ? hp.yaw : yaw, ph: still ? dist * 0.3 : dist / 0.42, walk: still ? 0 : 1, sit: 0, col: [[0.36 * bay, 0.22 * bay, 0.13 * bay], [0.1, 0.08, 0.07], [0.1, 0.08, 0.07]], carry, r: 1.3 });
    /* the driver on his seat (a cabman waits on his) */
    const seat = model === 'carriage' ? [1.25, 1.35] : model === 'kibitka' ? [1.05, 0.95] : model === 'droshky' ? [0.75, 0.45] : [0.95, 0.65];
    if (driver) out.push({ model: 'man', type: model === 'droshky' ? 'izvozchik' : type, x: x + fx * seat[0]!, z: z + fz * seat[0]!, yaw, ph: 0, walk: 0, sit: 1, col: col.length > 1 ? col : [col[0]!, col[0]!, col[0]!], carry, r: 0.5, lift: seat[1]! });
  }

  /** the instances from the agents of this frame: each on the ground under it */
  private fill(anim: number): void {
    const n = new Map<Model, number>();
    for (const m of MODELS) n.set(m, 0);
    for (const a of this.agents) {
      const M = this.meshes.get(a.model)!, i = n.get(a.model)!;
      if (i >= M.cap) continue;
      M.at.setXYZW(i, a.x, this.g.heightAt(a.x, a.z) + (a.lift ?? 0), a.z, a.yaw);
      M.doo.setXYZW(i, a.ph, a.sit, a.walk, anim + a.yaw + .047 * a.ph);
      M.c0.setXYZ(i, a.col[0]![0]!, a.col[0]![1]!, a.col[0]![2]!); M.c1.setXYZ(i, a.col[1]![0]!, a.col[1]![1]!, a.col[1]![2]!); M.c2.setXYZ(i, a.col[2]![0]!, a.col[2]![1]!, a.col[2]![2]!);
      n.set(a.model, i + 1);
    }
    for (const [m, M] of this.meshes) {
      M.geo.instanceCount = n.get(m)!;
      for (const at of [M.at, M.doo, M.c0, M.c1, M.c2]) at.needsUpdate = true;
    }
  }

  /** The figure or cart a ray from the eye meets first (within 80 m), as a card. */
  pick(o: THREE.Vector3, d: THREE.Vector3): LifeCard | null {
    let best: Agent | null = null, tb = 80;
    for (const a of this.agents) {
      const y = this.g.heightAt(a.x, a.z), dx = a.x - o.x, dz = a.z - o.z, t = dx * d.x + dz * d.z, L2 = d.x * d.x + d.z * d.z;
      const tt = t / Math.max(1e-6, L2), px = o.x + d.x * tt, pz = o.z + d.z * tt, py = o.y + d.y * tt;
      if (tt <= 0 || tt * Math.sqrt(L2 + d.y * d.y) > tb) continue;
      if (Math.hypot(px - a.x, pz - a.z) < a.r + 0.2 && py > y - 0.3 && py < y + (a.model === 'horse' || a.r > 1 ? 2.6 : 1.9)) { best = a; tb = tt * Math.sqrt(L2 + d.y * d.y); }
    }
    if (!best) return null;
    const t = this.data.types[best.type];
    if (!t) return null;
    const lines: LifeCard['lines'] = [];
    if (best.carry) {
      lines.push({ head: best.r > 1 ? 'Что везёт' : 'Что несёт', text: `${best.carry}${best.carry === 'перины и поклажа' ? ' — так уезжали в последние дни' : best.carry === 'узел с добром' ? ' — грабёж оставшихся жителей' : ''}` });
      lines.push({ head: 'Откуда', text: best.carry === 'перины и поклажа' ? 'Поклажа: Бахрушин 1913, с. 23.' : best.carry === 'узел с добром' ? 'Грабёж: Бахрушин 1913, с. 28; узел — реконструкция.' : 'Поклажа — реконструкция.' });
    }
    if (t.does) lines.push({ head: 'Что делает', text: t.does });
    if (t.dress) lines.push({ head: 'Одежда', text: t.dress });
    lines.push({ head: 'Цвет', text: t.colour });
    if (t.sound) lines.push({ head: 'Звук', text: t.sound });
    if (t.taste) lines.push({ head: 'Вкус', text: `${t.taste}` });
    lines.push({ head: 'Запах', text: 'дым печей, дёготь колёс, конский пот' }, { head: 'Откуда запах', text: 'Реконструкция: источник запахов не называет.' });
    if (t.quote) lines.push({ head: 'Свидетельство', text: t.quote });
    lines.push({ head: 'Источник', text: t.source });
    const ph = this.data.phases.find((p) => p.phase === this.phaseNow);
    if (ph) lines.push({ head: 'Улица в этот день', text: ph.says }, { head: 'Источник дня', text: ph.source });
    const line = t.does ? `${t.name}: ${t.does.split(';')[0]}.` : `${t.name}.`;
    return { kick: 'На улице 1812 г.', title: t.name, line, lines, evidence: t.evidence, evidenceText: t.evidence === 'mentioned' && t.note ? t.note : 'тип — по листу или странице; место и путь — реконструкция' };
  }

  dispose(): void {
    for (const M of this.meshes.values()) M.geo.dispose();
    this.posts?.geometry.dispose(); this.smoke.geometry.dispose(); this.lamps.geometry.dispose(); this.pools.geometry.dispose();
    for (const m of this.materials) m.dispose();
    puffTile().dispose();
  }
}
