/* field3d/scene.ts — a scene after a painting, set up on the measured ground.

   The owner, 8 December 2026: «берём самые известные картины, воссоздаём их, показываем сцену, где можно покрутить и посмотреть,
   почитать про то, что вокруг, и есть опция открыть картину». A scene is a sheet of the time in an open collection (an archive
   sheet of the cartridge) and a layer beside the page (tools/gen_scenes_1812.py): where the artist stood, the groups of men,
   horses, a gun, the fallen, debris and smoke as the sheet draws them, placed in metres east and north of an anchor — a feature of
   the battle, or a town's street (there the axes turn with the street: «north» is along it). The ground under them, the works,
   the houses burnt or whole at the minute, the army of the records, the air of the hour are the ground's own.

   The figures are put together from the army's builders (field3d/geometry.ts) and posed once, bone by bone: firing, ready, a musket
   swung, carrying, climbing; riders at the charge, rearing, falling; men and horses lying. Colour comes from the package's plate
   where the register names one, as a pattern and said so; everything else is an uncoloured engraving, hatched — the sheets
   themselves are black and white. One mesh and one call for all of them, one for their shadows, one for the smoke.

   Everything that moves is a function of the ground's clock (the crowd's uTime, the battle's seconds): a head that turns, a horse
   that tosses its head, a charge that bobs, smoke that rises and thins. Held, the scene is a still; played, the same frame comes
   at the same second whether it was reached by playing or by a jump. */
import * as THREE from 'three';
import type { UniformDrawing } from '../types/chronoglobe';
import type { SceneGroup, SceneRecord } from '../core/scenes';
import { AIR_GLSL, MATERIAL, fromPlate, type Palette } from './common';
import { B, Builder, HORSE, JOINT, P, PLAIN, cutOf, gun, headgear, horseBody, manArms, manHead, manLegs, manTrunk, musket, rider, type Headgear } from './geometry';

/** What the scene needs of the ground (FieldView.world). */
export interface SceneWorld {
  scene: THREE.Scene;
  relief: { heightAt(x: number, z: number): number; toLocal(lat: number, lng: number): { x: number; z: number } };
  shared: Record<string, THREE.IUniform>;
  street?(id: string): { x: number; z: number; bearing: number } | null;
  solid?(x: number, z: number): boolean;
}

/* parts beyond the plate's palette */
const X = { hair: 20, bundle: 21, linen: 22, kerchief: 23, char: 24, iron: 25, beard: 26 } as const;
const OWN: Record<number, string> = { [X.bundle]: '#6d5a43', [X.linen]: '#d9d2c2', [X.char]: '#2a2420', [X.iron]: '#3b3f42', [X.beard]: '#5a4a3a' };
const PART_NAME: Record<number, keyof Palette> = Object.fromEntries(Object.entries(P).map(([k, v]) => [v, k])) as Record<number, keyof Palette>;
type V3 = [number, number, number];
const D2R = Math.PI / 180;

/* a fixed hash: the same place for the same man every time */
const hash = (a: number, b: number): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/* ───────── posing ───────── */
const turn = (pivot: readonly number[], axis: 'x' | 'y' | 'z', a: number): THREE.Matrix4 => {
  const r = axis === 'x' ? new THREE.Matrix4().makeRotationX(a) : axis === 'y' ? new THREE.Matrix4().makeRotationY(a) : new THREE.Matrix4().makeRotationZ(a);
  return new THREE.Matrix4().makeTranslation(pivot[0]!, pivot[1]!, pivot[2]!).multiply(r).multiply(new THREE.Matrix4().makeTranslation(-pivot[0]!, -pivot[1]!, -pivot[2]!));
};
const move = (x: number, y: number, z: number): THREE.Matrix4 => new THREE.Matrix4().makeTranslation(x, y, z);
/** Turns the vertices from `start` on by their bone's matrix (a bone not named stays); `all`, if given, after it for every vertex. */
function bake(b: Builder, start: number, mats: Map<number, THREE.Matrix4>, all?: THREE.Matrix4): void {
  const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (let i = start; i < b.bone.length; i++) {
    const m0 = mats.get(b.bone[i]!), m = m0 && all ? all.clone().multiply(m0) : m0 ?? all;
    if (!m) continue;
    v.set(b.pos[i * 3]!, b.pos[i * 3 + 1]!, b.pos[i * 3 + 2]!).applyMatrix4(m);
    n.set(b.nrm[i * 3]!, b.nrm[i * 3 + 1]!, b.nrm[i * 3 + 2]!).applyMatrix3(nm.setFromMatrix4(m)).normalize();
    b.pos[i * 3] = v.x; b.pos[i * 3 + 1] = v.y; b.pos[i * 3 + 2] = v.z; b.nrm[i * 3] = n.x; b.nrm[i * 3 + 1] = n.y; b.nrm[i * 3 + 2] = n.z;
  }
}
const SH_R = JOINT.shoulderR, SH_L = JOINT.shoulderL, EL_R = JOINT.elbowR, EL_L = JOINT.elbowL;

/** A man on foot in a pose of the sheet. The musket's bone is modelled upright, butt at its origin. */
function footman(b: Builder, pose: NonNullable<SceneGroup['pose']>, hat: Headgear | 'none', cut = PLAIN, seed = 0): void {
  const start = b.bone.length;
  manLegs(b, 'hero');
  manTrunk(b, 'hero', cut, { pack: pose !== 'climb' });
  manArms(b, 'hero');
  manHead(b, 'hero');
  if (hat !== 'none') headgear(b, hat, 1.695, 'hero', B.head, 0, cut);
  if (pose === 'carry') b.ell([0.02, 1.32, 0.26], [0.2, 0.22, 0.16], B.torso, X.bundle, 10, 6);       // the bundle of the spoils on his back
  else musket(b, 'hero');
  const m = new Map<number, THREE.Matrix4>();
  const head = turn(JOINT.neck, 'y', (seed - 0.5) * 0.5);
  m.set(B.head, head);
  if (pose === 'fire') {
    /* the musket levelled at the right shoulder, the left hand under the barrel, the head down to the stock */
    m.set(B.musket, move(0.12, 1.4, 0.06).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2 + 0.03)));
    const ur = turn(SH_R, 'x', -1.25).multiply(turn(SH_R, 'z', 0.25)); m.set(B.upperArmR, ur); m.set(B.foreArmR, ur.clone().multiply(turn(EL_R, 'x', -0.9)));
    const ul = turn(SH_L, 'x', -1.45).multiply(turn(SH_L, 'z', -0.35)); m.set(B.upperArmL, ul); m.set(B.foreArmL, ul.clone().multiply(turn(EL_L, 'x', -0.25)));
    m.set(B.head, turn(JOINT.neck, 'x', 0.18).multiply(turn(JOINT.neck, 'y', 0.12)));
  } else if (pose === 'swing') {
    /* the musket held by the barrel and swung high: the butt over the head */
    m.set(B.musket, move(0.05, 2.15, 0.25).multiply(new THREE.Matrix4().makeRotationX(Math.PI - 0.55)));
    for (const [sh, el, up, fore] of [[SH_R, EL_R, B.upperArmR, B.foreArmR], [SH_L, EL_L, B.upperArmL, B.foreArmL]] as const) {
      const u = turn(sh, 'x', -2.75); m.set(up, u); m.set(fore, u.clone().multiply(turn(el, 'x', -0.35)));
    }
    m.set(B.torso, turn(JOINT.waist, 'x', 0.18));
  } else if (pose === 'climb') {
    m.set(B.musket, move(0.18, 0.95, 0.22).multiply(new THREE.Matrix4().makeRotationX(0.3)));
    for (const [sh, el, up, fore] of [[SH_R, EL_R, B.upperArmR, B.foreArmR], [SH_L, EL_L, B.upperArmL, B.foreArmL]] as const) {
      const u = turn(sh, 'x', -2.2); m.set(up, u); m.set(fore, u.clone().multiply(turn(el, 'x', -0.4)));
    }
    m.set(B.thighL, turn(JOINT.hipL, 'x', -1.1)); m.set(B.shinL, turn(JOINT.hipL, 'x', -1.1).multiply(turn(JOINT.kneeL, 'x', 1.4)));
  } else if (pose === 'kneel') {
    m.set(B.musket, move(0.22, 0.0, -0.05));
  } else {
    /* ready, standing, walking, carrying: the musket upright at the right side, the butt on the ground */
    m.set(B.musket, move(0.24, 0.02, -0.06));
    const ur = turn(SH_R, 'z', 0.12).multiply(turn(SH_R, 'x', -0.2)); m.set(B.upperArmR, ur); m.set(B.foreArmR, ur.clone().multiply(turn(EL_R, 'x', -0.6)));
    if (pose === 'walk' || pose === 'carry') {
      const s = seed < 0.5 ? 1 : -1;
      m.set(B.thighL, turn(JOINT.hipL, 'x', 0.32 * s)); m.set(B.shinL, turn(JOINT.hipL, 'x', 0.32 * s).multiply(turn(JOINT.kneeL, 'x', s > 0 ? 0.35 : 0.05)));
      m.set(B.thighR, turn(JOINT.hipR, 'x', -0.32 * s)); m.set(B.shinR, turn(JOINT.hipR, 'x', -0.32 * s).multiply(turn(JOINT.kneeR, 'x', s < 0 ? 0.35 : 0.05)));
      m.set(B.footL, m.get(B.shinL)!); m.set(B.footR, m.get(B.shinR)!);
    }
  }
  bake(b, start, m);
}

/** A rider on his horse: at the charge, rearing, standing, or the horse falling. The sabre in the right hand. */
function horseman(b: Builder, gait: NonNullable<SceneGroup['gait']>, hat: Headgear | 'none', cut = PLAIN, cuirass = false, plume = false, seed = 0): void {
  const start = b.bone.length;
  horseBody(b, 'hero');
  rider(b, 'hero', hat === 'none' ? 'none' : hat, cut, { cuirass });
  if (plume) b.cap([0, 2.56, 0.02], [0.02, 2.95, 0.1], 0.03, 0.05, B.head, P.plume, 8, 2);
  const m = new Map<number, THREE.Matrix4>();
  const F = HORSE.fore, H = HORSE.hind;
  const leg = (up: number, low: number, hoof: number, x: number, z: number, top: number, knee: number, a: number, k: number): void => {
    const u = turn([x, top, z], 'x', a); m.set(up, u);
    const l = u.clone().multiply(turn([x, knee, z], 'x', k)); m.set(low, l); m.set(hoof, l);
  };
  if (gait === 'charge') {
    /* the extended gallop: forelegs reaching, hind legs driving */
    leg(B.legFL, B.legFLlow, B.hoofFL, -F.x, F.z, F.top, F.knee, -0.75, 0.2); leg(B.legFR, B.legFRlow, B.hoofFR, F.x, F.z, F.top, F.knee, -0.35, 0.9);
    leg(B.legHL, B.legHLlow, B.hoofHL, -H.x, H.z, H.top, H.knee, 0.65, -0.3); leg(B.legHR, B.legHRlow, B.hoofHR, H.x, H.z, H.top, H.knee, 0.25, -0.6);
    m.set(B.neck, turn([0, 1.38, -0.62], 'x', 0.18)); m.set(B.hhead, m.get(B.neck)!); m.set(B.tail, turn([0, 1.36, 0.86], 'x', -0.6));
  } else if (gait === 'rear') {
    leg(B.legFL, B.legFLlow, B.hoofFL, -F.x, F.z, F.top, F.knee, -1.35, 1.6); leg(B.legFR, B.legFRlow, B.hoofFR, F.x, F.z, F.top, F.knee, -1.1, 1.9);
    m.set(B.neck, turn([0, 1.38, -0.62], 'x', -0.25)); m.set(B.hhead, m.get(B.neck)!);
  }
  /* the sabre raised in the right hand — in the charge and when the horse rears; a rider at a walk or standing keeps it down */
  if (gait === 'charge' || gait === 'rear') {
    const ur = turn([0.2, 2.15, 0.05], 'x', -2.6).multiply(turn([0.2, 2.15, 0.05], 'z', 0.3));
    m.set(B.upperArmR, ur); m.set(B.foreArmR, ur.clone().multiply(turn([0.22, 1.88, 0.05], 'x', -0.3)));
    m.set(B.musket, ur.clone().multiply(turn([0.22, 1.88, 0.05], 'x', -0.3)).multiply(move(0.22, 1.62, 0.05)).multiply(new THREE.Matrix4().makeRotationX(Math.PI)));
  } else m.set(B.musket, new THREE.Matrix4().makeScale(0, 0, 0).setPosition(0.22, 1.5, 0.05));   /* sheathed: not drawn */
  const all = gait === 'rear' ? turn([0, 0, H.z], 'x', -0.5 - seed * 0.1)
    : gait === 'fall' ? move(0, 0.42, 0).multiply(new THREE.Matrix4().makeRotationZ((seed < 0.5 ? 1 : -1) * 1.35)) : undefined;
  bake(b, start, m, all);
}

/** A man or a horse lying on the ground. */
function fallen(b: Builder, horse: boolean, seed: number): void {
  const start = b.bone.length;
  if (horse) { horseBody(b, 'hero'); bake(b, start, new Map(), move(0, 0.36, 0).multiply(new THREE.Matrix4().makeRotationZ((seed < 0.5 ? 1 : -1) * 1.48))); return; }
  manLegs(b, 'near'); manTrunk(b, 'near', PLAIN, { pack: true }); manArms(b, 'near'); manHead(b, 'near');
  const m = new Map<number, THREE.Matrix4>();
  m.set(B.upperArmR, turn(SH_R, 'z', 1.2)); m.set(B.foreArmR, turn(SH_R, 'z', 1.2).multiply(turn(EL_R, 'x', -0.5)));
  m.set(B.thighL, turn(JOINT.hipL, 'x', -0.4)); m.set(B.shinL, turn(JOINT.hipL, 'x', -0.4).multiply(turn(JOINT.kneeL, 'x', 0.8)));
  bake(b, start, m, move(0, 0.13, 0).multiply(new THREE.Matrix4().makeRotationX(seed < 0.5 ? -Math.PI / 2 : Math.PI / 2)).multiply(new THREE.Matrix4().makeRotationY(seed * 6.28)));
}

/** A townsman, a townswoman or a child, as the streets' life draws them (field3d/life.ts), standing. */
function townsfolk(b: Builder, kind: 'man' | 'woman' | 'child'): void {
  const start = b.bone.length;
  manLegs(b, 'near'); manTrunk(b, 'near', { ...PLAIN, tails: true }, { pack: false }); manArms(b, 'near'); manHead(b, 'hero');
  if (kind === 'woman' || kind === 'child') {
    b.lathe([[0.1, 0.36, 0.32], [0.55, 0.3, 0.27], [0.92, 0.2, 0.17], [0.98, 0.17, 0.15]], 0, B.root, P.trousers, 12, false, false);
    b.ell([0, 1.66, 0.01], [0.115, 0.115, 0.125], B.head, X.kerchief, 10, 6);
  } else {
    b.ell([0, 1.5, -0.07], [0.06, 0.07, 0.04], B.head, X.beard, 8, 4);
    b.lathe([[1.69, 0.105, 0.11], [1.76, 0.095, 0.1], [1.78, 0.06, 0.065]], 0, B.head, P.headgear, 10);
  }
  if (kind === 'child') bake(b, start, new Map(), new THREE.Matrix4().makeScale(0.62, 0.62, 0.62));
}

/* ───────── the mesh ───────── */
const VS = /* glsl */ `
attribute vec3 color; attribute float aHatch; attribute vec3 aPivot; attribute vec3 aAxis; attribute vec3 aWave;
uniform float uTime;
varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vH;
vec3 rot(vec3 p, vec3 k, float a) { float c = cos(a), s = sin(a); return p * c + cross(k, p) * s + k * dot(k, p) * (1.0 - c); }
void main() {
  vec3 p = position, n = normal;
  if (aWave.x != 0.0) {
    /* a function of the ground's clock: a head that looks about, a horse that tosses its head, a charge that bobs */
    float a = aWave.x * (sin(uTime * aWave.y + aWave.z) * 0.7 + sin(uTime * aWave.y * 0.37 + aWave.z * 1.7) * 0.3);
    if (aAxis.y > 1.5) p.y += a; else { p = aPivot + rot(p - aPivot, aAxis, a); n = rot(n, aAxis, a); }
  }
  vC = color; vN = n; vH = aHatch; vW = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const FS = /* glsl */ `
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
${AIR_GLSL}
varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vH;
void main() {
  vec3 base = vC;
  if (vH > 0.5) {
    /* a colour no source names: an uncoloured engraving, hatched */
    float s = (vW.x + vW.z) * 16.0 + vW.y * 22.0, w = fwidth(s);
    float line = smoothstep(0.4 - w, 0.4 + w, abs(fract(s) - 0.5)), far_ = smoothstep(0.2, 0.6, w);
    base = mix(vec3(0.7, 0.68, 0.64), vec3(0.42, 0.4, 0.37), line * (1.0 - far_) * 0.8 + far_ * 0.12);
  }
  vec3 n = normalize(vN);
  float lit = 1.0;
  if (uShadeOn > 0.5) { vec2 sz = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / sz).r; }
  vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5);
  vec3 col = base * (amb * 1.05 + uSunColour * max(dot(n, uSun), 0.0) * 0.95 * lit);
  gl_FragColor = vec4(inAir(col, vW, length(vW - uEye)), 1.0);
}`;
const SHADE_FS = /* glsl */ `varying vec3 vC; void main() { float r = length(vC.xy); gl_FragColor = vec4(0.05, 0.05, 0.04, 0.4 * (1.0 - smoothstep(0.3, 1.0, r))); }`;
/* the smoke: one quad a puff, turned to the eye; where it is and how thick is a function of the clock and its seed */
const SMOKE_VS = /* glsl */ `
attribute vec4 aPuff;   // x, y, z of its seat; its size
attribute float aSeed;
uniform float uTime; uniform vec3 uEye;
varying vec2 vUv; varying float vA; varying vec3 vW;
void main() {
  float period = 46.0 + aSeed * 30.0, ph = fract(uTime / period + aSeed);
  vec3 c = aPuff.xyz + vec3(ph * 7.0 * (aSeed - 0.3), ph * aPuff.w * 0.9, ph * 4.0 * (0.5 - aSeed));
  float size = aPuff.w * (0.6 + ph * 0.9);
  vec3 f = normalize(uEye - c), r = normalize(cross(vec3(0.0, 1.0, 0.0), f)), u = cross(f, r);
  float a = aSeed * 6.2831 + ph * 0.6, cs = cos(a), sn = sin(a);
  vec2 q = vec2(position.x * cs - position.y * sn, position.x * sn + position.y * cs);
  vec3 w = c + (r * q.x + u * q.y) * size;
  vUv = position.xy; vA = smoothstep(0.0, 0.18, ph) * (1.0 - smoothstep(0.55, 1.0, ph)); vW = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const SMOKE_FS = /* glsl */ `
uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
${AIR_GLSL}
varying vec2 vUv; varying float vA; varying vec3 vW;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
void main() {
  float r = length(vUv);
  float d = (1.0 - smoothstep(0.35, 1.0, r)) * (0.55 + 0.45 * n2(vUv * 3.0 + 7.0));
  vec3 col = mix(vec3(0.62, 0.61, 0.58), uSky * 0.9 + uSunColour * 0.25, 0.4);
  gl_FragColor = vec4(inAir(col, vW, length(vW - uEye)), d * vA * 0.75);
}`;

interface Sink { pos: number[]; nrm: number[]; col: number[]; hatch: number[]; pivot: number[]; axis: number[]; wave: number[]; idx: number[] }
const sink = (): Sink => ({ pos: [], nrm: [], col: [], hatch: [], pivot: [], axis: [], wave: [], idx: [] });

/** Where a scene stands on this ground: the artist's eye, the place to turn round, and the figures. */
export class SceneStage {
  readonly group = new THREE.Group();
  /** the artist's eye: where, which way, how high, with what lens */
  readonly eye: { x: number; z: number; bearing: number; tilt: number; eye: number; fov: number };
  /** what to turn round: the middle of the figures */
  readonly focus: { x: number; z: number };
  /** the notes the register gives for its groups, in order (the panel lists them under «Что на листе») */
  readonly notes: string[] = [];
  private readonly owned: { dispose(): void }[] = [];

  constructor(private readonly w: SceneWorld, readonly rec: SceneRecord, plates: ReadonlyMap<string, UniformDrawing>) {
    const g = w.relief, a = rec.anchor!, art = rec.artist!;
    /* the anchor and its axes: a feature's point with east and north; a street's best eye with the street ahead */
    let ax: number, az: number, axisBearing = 0;
    const st = a.street && w.street ? w.street(a.street) : null;
    if (st) { ax = st.x; az = st.z; axisBearing = st.bearing; } else { const q = g.toLocal(a.lat, a.lng); ax = q.x; az = q.z; }
    const cs = Math.cos(axisBearing * D2R), sn = Math.sin(axisBearing * D2R);
    const place = (e: number, n: number): { x: number; z: number } => ({ x: ax + e * cs + n * sn, z: az - (n * cs - e * sn) });
    const ep = place(art.e, art.n);
    this.eye = { x: ep.x, z: ep.z, bearing: art.bearing ?? axisBearing, tilt: art.tilt, eye: art.eye, fov: art.fov };
    const body = sink(), shade = sink(), puffs: number[] = [], seeds: number[] = [];
    let sx = 0, sz = 0, count = 0;
    (rec.groups ?? []).forEach((gr, gi) => {
      if (gr.note) this.notes.push(gr.note);
      const n = gr.n ?? 1, [rx, rz] = gr.spread ?? [0, 0];
      for (let k = 0; k < (gr.kind === 'fallen' ? n + (gr.horses ?? 0) : n); k++) {
        const h1 = hash(gi + 1, k + 1), h2 = hash(k + 3, gi + 7), h3 = hash(gi * 3 + k, 11);
        /* a place in the group's ellipse, the same every time */
        const r = n > 1 ? Math.sqrt(h1) : 0, t = h2 * Math.PI * 2;
        /* the ellipse's first axis along `angle` (a bearing; east when none), so a line of men can stand across the view */
        const ex = Math.cos(t) * r * rx, ez = Math.sin(t) * r * rz, ang = ((gr.angle ?? 90) - 90) * D2R;
        let p = place(gr.at[0] + ex * Math.cos(ang) + ez * Math.sin(ang), gr.at[1] - ex * Math.sin(ang) + ez * Math.cos(ang));
        if (w.solid) for (let i = 0; i < 6 && w.solid(p.x, p.z); i++) p = { x: p.x + (this.eye.x - p.x) * 0.25, z: p.z + (this.eye.z - p.z) * 0.25 };
        const yaw = ((gr.facing ?? 0) + axisBearing + (h3 - 0.5) * 14) * D2R;
        if (gr.kind === 'smoke') {
          const y = g.heightAt(p.x, p.z) + (gr.height ?? 6) * (0.4 + 0.6 * h3);
          puffs.push(p.x, y, p.z, (gr.size ?? 8) * (0.7 + 0.6 * h1)); seeds.push(h2);
          continue;
        }
        const b = new Builder();
        let palette: Palette = { ...MATERIAL }, horseCoat: string | null = null, waves: 'head' | 'horse' | 'bob' | null = 'head';
        const plate = gr.plate ? plates.get(gr.plate) : undefined;
        if (plate) palette = fromPlate(plate);
        if (gr.kind === 'foot') footman(b, gr.pose ?? 'stand', (gr.hat ?? 'shako') as Headgear | 'none', plate ? cutOf(plate) : PLAIN, h3);
        else if (gr.kind === 'horse') {
          const cuirass = !!plate?.armour;
          horseman(b, gr.gait ?? 'stand', plate ? (plate.headgear === 'helmet-crest' ? 'helmet' : plate.headgear === 'shako' || plate.headgear === 'kiver' ? plate.headgear : 'bicorne') : gr.person ? 'bicorne' : 'helmet', plate ? cutOf(plate) : PLAIN, cuirass, !!gr.plume, h3);
          horseCoat = gr.coat ?? null;
          waves = gr.gait === 'charge' ? 'bob' : gr.gait === 'fall' ? null : 'horse';
        } else if (gr.kind === 'fallen') { fallen(b, k >= n, h3); waves = null; }
        else if (gr.kind === 'civil') { const mix = gr.mix ?? ['man']; townsfolk(b, mix[k % mix.length]!); }
        else if (gr.kind === 'debris') {
          /* a burnt beam or a sheet of roof iron lying askew */
          if (h3 < 0.6) b.box(0.22, 0.2, 2.6 + h1 * 2.4, [0, 0.11, 0], B.root, X.char, [1, 1], 0, 0, 0);
          else b.box(1.4, 0.03, 1.1, [0, 0.05, 0], B.root, X.iron, [1, 1], 0.2, 0, 0.15);
          waves = null;
        } else if (gr.kind === 'gun') {
          const geo = gun('light'), pa = geo.getAttribute('position'), na = geo.getAttribute('normal'), ba = geo.getAttribute('bone'), qa = geo.getAttribute('part');
          const base = b.pos.length / 3;
          for (let i = 0; i < pa.count; i++) {
            if (qa.getX(i) === P.flash) { b.pos.push(0, -50, 0); } else b.pos.push(pa.getX(i), pa.getY(i), pa.getZ(i));
            b.nrm.push(na.getX(i), na.getY(i), na.getZ(i)); b.bone.push(ba.getX(i)); b.part.push(qa.getX(i));
          }
          const ix = geo.getIndex()!;
          for (let i = 0; i < ix.count; i++) b.idx.push(base + ix.getX(i));
          geo.dispose(); waves = null;
        }
        this.lay(body, shade, b, palette, horseCoat, p.x, p.z, yaw, gr.lift ?? 0, waves, gi * 31 + k, gr.kind === 'horse' || (gr.kind === 'fallen' && k >= n));
        sx += p.x; sz += p.z; count++;
      }
    });
    this.focus = rec.orbit?.at ? place(rec.orbit.at[0], rec.orbit.at[1]) : count ? { x: sx / count, z: sz / count } : { x: ax, z: az };
    const geo = (s: Sink): THREE.BufferGeometry => {
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(s.pos, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(s.nrm, 3));
      q.setAttribute('color', new THREE.Float32BufferAttribute(s.col, 3)); q.setAttribute('aHatch', new THREE.Float32BufferAttribute(s.hatch, 1));
      q.setAttribute('aPivot', new THREE.Float32BufferAttribute(s.pivot, 3)); q.setAttribute('aAxis', new THREE.Float32BufferAttribute(s.axis, 3));
      q.setAttribute('aWave', new THREE.Float32BufferAttribute(s.wave, 3)); q.setIndex(s.idx);
      this.owned.push(q);
      return q;
    };
    if (body.idx.length) {
      const mat = new THREE.ShaderMaterial({ uniforms: w.shared, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide });
      const sm = new THREE.ShaderMaterial({ uniforms: w.shared, vertexShader: VS, fragmentShader: SHADE_FS, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      this.owned.push(mat, sm);
      const shadows = new THREE.Mesh(geo(shade), sm), figures = new THREE.Mesh(geo(body), mat);
      shadows.renderOrder = 1; shadows.frustumCulled = false; figures.frustumCulled = false;
      this.group.add(shadows, figures);
    }
    if (puffs.length) {
      const q = new THREE.InstancedBufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
      q.setAttribute('aPuff', new THREE.InstancedBufferAttribute(new Float32Array(puffs), 4)); q.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(seeds), 1));
      q.instanceCount = seeds.length;
      const m = new THREE.ShaderMaterial({ uniforms: w.shared, vertexShader: SMOKE_VS, fragmentShader: SMOKE_FS, transparent: true, depthWrite: false });
      const mesh = new THREE.Mesh(q, m);
      mesh.frustumCulled = false; mesh.renderOrder = 3;
      this.owned.push(q, m);
      this.group.add(mesh);
    }
    w.scene.add(this.group);
  }

  /** Lays a built figure into the mesh at its place, turned to `yaw` (radians from north), with its colours and its motion. */
  private lay(body: Sink, shade: Sink, b: Builder, palette: Palette, horseCoat: string | null, x: number, z: number, yaw: number, lift: number, waves: 'head' | 'horse' | 'bob' | null, seed: number, big: boolean): void {
    const g = this.w.relief, y0 = g.heightAt(x, z) + lift, cs = Math.cos(yaw), sn = Math.sin(yaw);
    const world = (p: readonly number[]): V3 => [x + (p[0]! * cs - p[2]! * sn), y0 + p[1]!, z + (p[0]! * sn + p[2]! * cs)];
    const dir = (p: readonly number[]): V3 => [p[0]! * cs - p[2]! * sn, p[1]!, p[0]! * sn + p[2]! * cs];
    const base = body.pos.length / 3, c = new THREE.Color();
    for (let i = 0; i < b.bone.length; i++) {
      const part = b.part[i]!, bone = b.bone[i]!;
      body.pos.push(...world([b.pos[i * 3]!, b.pos[i * 3 + 1]!, b.pos[i * 3 + 2]!]));
      body.nrm.push(...dir([b.nrm[i * 3]!, b.nrm[i * 3 + 1]!, b.nrm[i * 3 + 2]!]));
      const named = part === P.hide ? horseCoat : OWN[part] ?? (palette[PART_NAME[part]!] ?? null);
      if (named) { c.set(named); body.col.push(c.r, c.g, c.b); body.hatch.push(0); } else { body.col.push(0.6, 0.58, 0.55); body.hatch.push(1); }
      if (waves === 'head' && bone === B.head) { body.pivot.push(...world(JOINT.neck)); body.axis.push(0, 1, 0); body.wave.push(0.2, 0.31, seed * 1.3); }
      else if (waves === 'horse' && (bone === B.neck || bone === B.hhead)) { body.pivot.push(...world([0, 1.38, -0.62])); body.axis.push(...dir([1, 0, 0])); body.wave.push(0.09, 0.8, seed * 0.7); }
      else if (waves === 'bob') { body.pivot.push(0, 0, 0); body.axis.push(0, 2, 0); body.wave.push(0.08, 5.2, seed * 0.9); }
      else { body.pivot.push(0, 0, 0); body.axis.push(0, 1, 0); body.wave.push(0, 0, 0); }
    }
    for (const i of b.idx) body.idx.push(base + i);
    /* its soft shadow on the ground */
    const rx = big ? 0.8 : 0.5, rz = big ? 1.5 : 0.55, s0 = shade.pos.length / 3;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const wx = x + (u * rx * cs - v * rz * sn), wz = z + (u * rx * sn + v * rz * cs);
      shade.pos.push(wx, g.heightAt(wx, wz) + 0.05 + lift, wz); shade.nrm.push(0, 1, 0); shade.col.push(u, v, 0); shade.hatch.push(0);
      shade.pivot.push(0, 0, 0); shade.axis.push(0, 1, 0); shade.wave.push(0, 0, 0);
    }
    shade.idx.push(s0, s0 + 2, s0 + 1, s0, s0 + 3, s0 + 2);
  }

  /** The painting is one moment of the ground's clock: its people stand while the clock is within half an hour of it, and the
      ground's own life goes on without them outside that — so a frame is still a function of the clock alone. */
  at(minute: number): void { this.group.visible = this.rec.minute === undefined || Math.abs(minute - this.rec.minute) <= 30; }
  dispose(): void { this.group.removeFromParent(); for (const d of this.owned) d.dispose(); }
}
