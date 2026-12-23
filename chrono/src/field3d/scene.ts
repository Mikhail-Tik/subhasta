/* field3d/scene.ts — a scene after a painting, set up on the measured ground.

   The owner, 8 December 2026: «берём самые известные картины, воссоздаём их, показываем сцену, где можно покрутить и посмотреть,
   почитать про то, что вокруг, и есть опция открыть картину». A scene is a sheet of the time in an open collection (an archive
   sheet of the cartridge) and a layer beside the page (tools/gen_scenes_1812.py): where the artist stood, the groups of men,
   horses, a gun, the fallen, debris and smoke as the sheet draws them, placed in metres east and north of an anchor — a feature of
   the battle, or a town's street (there the axes turn with the street: «north» is along it). The ground under them, the works,
   the houses burnt or whole at the minute, the army of the records, the air of the hour are the ground's own.

   The figures are put together from the army's builders (field3d/geometry.ts) and posed once, bone by bone: firing, ready, a musket
   swung, carrying, climbing; riders at the charge, rearing, falling; men and horses lying; townspeople of 1789 and of Moscow in
   their dress, with pikes, muskets and axes. Colour comes from the package's plate where the register names one, as a pattern and
   said so; what no plate names takes the army's neutral tone of its material (common.ts NEUTRAL), and the townspeople the tones
   the sheet gives them — the sheets themselves are black and white. One mesh and one call for all of them, one for their
   shadows, one for the smoke.

   Everything that moves is a function of the ground's clock (the crowd's uTime, the battle's seconds): a head that turns, a horse
   that tosses its head, a charge that bobs, smoke that rises and thins. Held, the scene is a still; played, the same frame comes
   at the same second whether it was reached by playing or by a jump. */
import * as THREE from 'three';
import type { UniformDrawing } from '../types/chronoglobe';
import type { SceneGroup, SceneRecord } from '../core/scenes';
import { AIR_GLSL, MATERIAL, NEUTRAL, fromPlate, type Palette } from './common';
import { B, Builder, HAIR, HORSE, JOINT, P, PLAIN, cutOf, gun, headgear, horseBody, manArms, manHead, manLegs, manTrunk, musket, rider, type Headgear } from './geometry';
import { armTo } from './shared/manform';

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
/** brings a hand to a point of what it holds (shared/manform.ts armTo), the chest turned by `twist` to the right */
function grasp(m: Map<number, THREE.Matrix4>, side: 1 | -1, at: THREE.Vector3, low: boolean, twist = 0): void {
  const rest = side > 0 ? SH_R : SH_L, sh = new THREE.Vector3(...rest).applyAxisAngle(new THREE.Vector3(0, 1, 0), -twist), a = armTo([at.x - sh.x, at.y - sh.y, at.z - sh.z], side, low);
  const up = new THREE.Matrix4().makeTranslation(sh).multiply(low ? new THREE.Matrix4().makeRotationZ(a[2]) : new THREE.Matrix4().makeRotationY(-a[2])).multiply(new THREE.Matrix4().makeRotationX(a[0])).multiply(move(-rest[0], -rest[1], -rest[2]));
  m.set(side > 0 ? B.upperArmR : B.upperArmL, up); m.set(side > 0 ? B.foreArmR : B.foreArmL, up.clone().multiply(turn(side > 0 ? EL_R : EL_L, 'x', a[1])));
}

/** A man on foot in a pose of the sheet. The musket's bone is modelled upright, butt at its origin. */
function footman(b: Builder, pose: NonNullable<SceneGroup['pose']>, hat: Headgear | 'none', cut = PLAIN, seed = 0): void {
  const start = b.bone.length;
  manLegs(b, 'hero');
  manTrunk(b, 'hero', cut, { pack: pose !== 'climb' });
  manArms(b, 'hero');
  manHead(b, 'hero', 0, 0, hat !== 'none');
  if (hat !== 'none') headgear(b, hat, 1.695, 'hero', B.head, 0, cut);
  if (pose === 'carry') b.ell([0.02, 1.32, 0.26], [0.2, 0.22, 0.16], B.torso, X.bundle, 10, 6);       // the bundle of the spoils on his back
  else musket(b, 'hero');
  const m = new Map<number, THREE.Matrix4>();
  const head = turn(JOINT.neck, 'y', (seed - 0.5) * 0.5);
  m.set(B.head, head);
  if (pose === 'fire') {
    /* the musket levelled at the right shoulder, the left hand under the barrel, the head down to the stock */
    const at = move(0.115, 1.41, 0).multiply(new THREE.Matrix4().makeRotationX(-1.53)).multiply(new THREE.Matrix4().makeRotationY(Math.PI)), hold = (up: number): THREE.Vector3 => new THREE.Vector3(0, up, 0).applyMatrix4(at);
    m.set(B.musket, at); m.set(B.torso, new THREE.Matrix4().makeRotationY(-0.62));
    grasp(m, 1, hold(0.39).add(new THREE.Vector3(0.028, -0.008, 0)), false, 0.62); grasp(m, -1, hold(0.66).add(new THREE.Vector3(-0.012, -0.034, 0)), false, 0.62);
    m.set(B.head, turn(JOINT.neck, 'x', -0.1).multiply(turn(JOINT.neck, 'z', -0.12)));
  } else if (pose === 'swing') {
    /* the musket held by the barrel and swung high: the butt over the head */
    m.set(B.musket, move(0.05, 2.15, 0.25).multiply(new THREE.Matrix4().makeRotationX(Math.PI - 0.55)));
    for (const [sh, el, up, fore] of [[SH_R, EL_R, B.upperArmR, B.foreArmR], [SH_L, EL_L, B.upperArmL, B.foreArmL]] as const) {
      const u = turn(sh, 'x', 2.75); m.set(up, u); m.set(fore, u.clone().multiply(turn(el, 'x', 0.35)));
    }
    m.set(B.torso, turn(JOINT.waist, 'x', 0.18));
  } else if (pose === 'climb') {
    m.set(B.musket, move(0.18, 0.95, 0.22).multiply(new THREE.Matrix4().makeRotationX(0.3)));
    for (const [sh, el, up, fore] of [[SH_R, EL_R, B.upperArmR, B.foreArmR], [SH_L, EL_L, B.upperArmL, B.foreArmL]] as const) {
      const u = turn(sh, 'x', 2.2); m.set(up, u); m.set(fore, u.clone().multiply(turn(el, 'x', 0.4)));
    }
    m.set(B.thighL, turn(JOINT.hipL, 'x', 1.1)); m.set(B.shinL, turn(JOINT.hipL, 'x', 1.1).multiply(turn(JOINT.kneeL, 'x', -1.4))); m.set(B.footL, m.get(B.shinL)!);
  } else if (pose === 'kneel') {
    m.set(B.musket, move(0.22, 0.0, -0.05));
  } else {
    /* ready, standing, walking, carrying: the musket upright at the right side, the butt on the ground */
    m.set(B.musket, move(0.275, 0.02, -0.05));
    if (pose !== 'carry') grasp(m, 1, new THREE.Vector3(0.303, 0.93, -0.06), true);
    else { const ur = turn(SH_R, 'z', 0.12).multiply(turn(SH_R, 'x', 0.1)); m.set(B.upperArmR, ur); m.set(B.foreArmR, ur.clone().multiply(turn(EL_R, 'x', 0.6))); }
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
    /* rearing: the forearms lifted forward, the knees folded back under them, the head up (a positive turn lifts toward −z) */
    leg(B.legFL, B.legFLlow, B.hoofFL, -F.x, F.z, F.top, F.knee, 1.15, -1.75); leg(B.legFR, B.legFRlow, B.hoofFR, F.x, F.z, F.top, F.knee, 0.85, -1.9);
    m.set(B.neck, turn([0, 1.38, -0.62], 'x', 0.3)); m.set(B.hhead, m.get(B.neck)!);
  }
  /* the sabre raised in the right hand — in the charge and when the horse rears; a rider at a walk or standing keeps it down */
  if (gait === 'charge' || gait === 'rear') {
    const ur = turn([0.2, 2.15, 0.05], 'x', -2.6).multiply(turn([0.2, 2.15, 0.05], 'z', 0.3));
    m.set(B.upperArmR, ur); m.set(B.foreArmR, ur.clone().multiply(turn([0.22, 1.88, 0.05], 'x', -0.3)));
    m.set(B.musket, ur.clone().multiply(turn([0.22, 1.88, 0.05], 'x', -0.3)).multiply(move(0.22, 1.62, 0.05)).multiply(new THREE.Matrix4().makeRotationX(Math.PI)));
  } else m.set(B.musket, new THREE.Matrix4().makeScale(0, 0, 0).setPosition(0.22, 1.5, 0.05));   /* sheathed: not drawn */
  const all = gait === 'rear' ? turn([0, 0, H.z], 'x', 0.5 + seed * 0.1)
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

/* parts of a townsman of 1789 (field3d/scene.ts only): each drawn in the tone the sheet gives it, never in a colour */
const C = { coat: 40, waist: 41, breeches: 42, stocking: 43, hat: 44, neck: 45, hair: 46, shoe: 47, skirt: 48, cap: 49 } as const;
type Arms = NonNullable<SceneGroup['arms']>[number];

/** A townsman, a townswoman or a child — as a sheet of the time draws the townspeople: a man in a long-skirted coat open over the
 *  waistcoat, a neckcloth, breeches, stockings and buckled shoes, a three-cornered or a round hat or his own hair tied behind; a
 *  woman in a skirt to the ankle and a cap. Rounded pieces, the proportions of the army's figures (the head 1/7.5 of the height).
 *  What he carries — a pike, a musket, an axe — is on the bone of the soldier's musket and goes where the pose puts it. */
function townsfolk(b: Builder, kind: 'man' | 'woman' | 'child', seed = 0, pose: NonNullable<SceneGroup['pose']> = 'stand', arms: Arms = 'none', detail: 'hero' | 'near' = 'hero', dress: 'european' | 'russian' = 'european'): void {
  const start = b.bone.length, hero = detail === 'hero', sg = hero ? 10 : 7, russian = dress === 'russian';
  const woman = kind !== 'man';
  /* legs: breeches to below the knee, stockings, shoes; under a skirt only the stockings and shoes show */
  for (const [s, thigh, shin, foot] of [[-1, B.thighL, B.shinL, B.footL], [1, B.thighR, B.shinR, B.footR]] as const) {
    const x = 0.09 * s;
    b.cap([x, 0.93, 0.005], [x, 0.44, 0.0], 0.09, 0.058, thigh, C.breeches, sg, 1);
    b.cap([x, 0.46, 0.0], [x, 0.09, 0.0], 0.054, 0.038, shin, C.stocking, sg, 1);
    b.ell([x, 0.045, -0.045], [0.045, 0.04, 0.125], foot, C.shoe, hero ? 9 : 6, hero ? 5 : 3);
    if (hero && !woman) b.box(0.05, 0.012, 0.035, [x, 0.08, -0.1], foot, P.metal);                         // the buckle
  }
  if (woman) {
    b.lathe([[0.08, 0.3, 0.28], [0.5, 0.26, 0.24], [0.9, 0.18, 0.15], [0.98, 0.16, 0.13]], 0, B.root, C.skirt, sg + 2, false, true);
    b.lathe([[0.95, 0.16, 0.115], [1.12, 0.15, 0.105], [1.26, 0.17, 0.115], [1.38, 0.18, 0.105], [1.45, 0.11, 0.07]], 0, B.torso, C.coat, sg + 2);   // the bodice
    b.box(0.3, 0.16, 0.06, [0, 1.36, -0.07], B.torso, C.neck, [1.1, 1], 0.4);                                   // the fichu over the breast
  } else if (russian) {
    /* a townsman of Moscow as the streets' life draws him (field3d/life.ts, after Atkinson and Walker): a kaftan to below the knee,
       closed and belted, a beard, a low round hat */
    b.lathe([[0.42, 0.24, 0.2], [0.7, 0.2, 0.16], [0.93, 0.17, 0.125], [1.12, 0.165, 0.118], [1.26, 0.178, 0.124], [1.38, 0.195, 0.11], [1.45, 0.12, 0.075]], 0, B.torso, C.coat, hero ? 14 : 9, false, true);
    b.lathe([[0.94, 0.172, 0.126], [0.99, 0.172, 0.126]], 0, B.torso, C.waist, hero ? 12 : 8, false, false);   // the sash
    b.ell([0, 1.5, -0.07], [0.06, 0.075, 0.045], B.head, C.hair, 8, 4);                                         // the beard
  } else {
    /* the coat: the body, the skirts behind to the knee, open in front over the waistcoat; a turned-down collar; the neckcloth */
    b.lathe([[0.86, 0.17, 0.12], [0.97, 0.155, 0.108], [1.12, 0.165, 0.115], [1.26, 0.178, 0.122], [1.38, 0.195, 0.11], [1.45, 0.12, 0.075]], 0, B.torso, C.coat, hero ? 14 : 9);
    b.box(0.17, 0.46, 0.02, [0, 1.12, -0.118], B.torso, C.waist, [1.1, 1]);                                    // the waistcoat
    for (const sd of [-1, 1]) b.box(0.15, 0.52, 0.025, [sd * 0.09, 0.66, 0.08], B.tails, C.coat, [1.3, 1], 0.16, sd * 0.35);   // the skirts
    b.lathe([[1.42, 0.12, 0.09], [1.47, 0.09, 0.075]], 0, B.torso, C.coat, hero ? 12 : 7, false, false);       // the collar
    b.ell([0, 1.44, -0.06], [0.055, 0.04, 0.035], B.torso, C.neck, 6, 3);                                      // the neckcloth
    if (hero) for (let i = 0; i < 5; i++) b.ell([0.045, 1.0 + i * 0.07, -0.13], [0.007, 0.007, 0.005], B.torso, P.metal, 4, 2);
  }
  /* arms in the coat's sleeves, a cuff, a hand */
  for (const [s, upper, fore] of [[-1, B.upperArmL, B.foreArmL], [1, B.upperArmR, B.foreArmR]] as const) {
    const sx = JOINT.shoulderR[0] * s, ex = JOINT.elbowR[0] * s;
    b.cap([sx, JOINT.shoulderR[1], 0], [ex, JOINT.elbowR[1], 0.005], 0.056, 0.045, upper, C.coat, sg, 1);
    b.cap([ex, JOINT.elbowR[1], 0.005], [ex, 0.9, -0.01], 0.045, 0.038, fore, C.coat, sg, 1);
    b.cap([ex, 0.95, -0.01], [ex, 0.89, -0.012], 0.05, 0.046, fore, woman ? C.coat : C.waist, sg, 0);
    b.ell([ex, 0.835, -0.01], [0.031, 0.05, 0.04], fore, P.skin, hero ? 8 : 5, hero ? 5 : 3);
  }
  manHead(b, detail);
  /* the head's dress: a woman's cap; a man's hat by his seed — three-cornered, round, or none and his hair tied behind */
  const brow = 1.62;
  if (woman) b.ell([0, 1.635, 0.012], [0.098, 0.088, 0.108], B.head, C.cap, 10, 6);
  else {
    b.ell([0, 1.605, 0.018], [0.086, 0.098, 0.096], B.head, C.hair, hero ? 10 : 7, 5);                         // the hair
    if (!russian) b.cap([0, 1.58, 0.1], [0, 1.44, 0.115], 0.022, 0.016, B.head, C.hair, 6, 1);                 // the queue
    const hat = russian ? 'round' : seed < 0.5 ? 'tricorne' : seed < 0.8 ? 'round' : 'none';
    if (hat === 'tricorne') {
      b.ell([0, brow + 0.045, 0.005], [0.1, 0.07, 0.11], B.head, C.hat, hero ? 10 : 7, 4);
      for (const a of [0, (2 * Math.PI) / 3, (-2 * Math.PI) / 3]) {
        b.box(0.36, 0.085, 0.018, [Math.sin(a) * 0.11, brow + 0.045, 0.005 + Math.cos(a) * 0.11], B.head, C.hat, [1.12, 1], 0.38, -a);
      }
    } else if (hat === 'round') {
      b.lathe([[brow + 0.01, 0.098, 0.108], [brow + 0.15, 0.092, 0.1]], 0, B.head, C.hat, hero ? 12 : 8, true, false);
      b.lathe([[brow + 0.004, 0.1, 0.11], [brow + 0.01, 0.2, 0.21], [brow + 0.022, 0.2, 0.21], [brow + 0.026, 0.1, 0.11]], 0, B.head, C.hat, hero ? 14 : 9, false, false);
    }
  }
  /* what he carries, modelled upright with its butt at the bone's origin */
  if (arms === 'pike') {
    b.cap([0, 0, 0], [0, 2.7, 0], 0.017, 0.014, B.musket, P.wood, 5, 0);
    b.cap([0, 2.68, 0], [0, 2.98, 0], 0.024, 0.003, B.musket, P.steel, 5, 0, [1, 0.35]);
  } else if (arms === 'axe') {
    b.cap([0, 0, 0], [0, 0.82, 0], 0.016, 0.018, B.musket, P.wood, 5, 0);
    b.box(0.16, 0.11, 0.025, [0.07, 0.76, 0], B.musket, P.steel, [0.55, 1]);
  } else if (arms === 'musket') musket(b, detail);
  const m = new Map<number, THREE.Matrix4>();
  m.set(B.head, turn(JOINT.neck, 'y', (seed - 0.5) * 0.7));
  const hide = new THREE.Matrix4().makeScale(0, 0, 0);
  if (arms === 'none') m.set(B.musket, hide);
  const stride = (k: number): void => {
    const s = seed < 0.5 ? 1 : -1;
    m.set(B.thighL, turn(JOINT.hipL, 'x', k * s)); m.set(B.shinL, turn(JOINT.hipL, 'x', k * s).multiply(turn(JOINT.kneeL, 'x', s > 0 ? k : 0.08)));
    m.set(B.thighR, turn(JOINT.hipR, 'x', -k * s)); m.set(B.shinR, turn(JOINT.hipR, 'x', -k * s).multiply(turn(JOINT.kneeR, 'x', s < 0 ? k : 0.08)));
    m.set(B.footL, m.get(B.shinL)!); m.set(B.footR, m.get(B.shinR)!);
  };
  if (pose === 'swing') {
    /* the axe raised over the head in both hands */
    for (const [sh, el, up, fore] of [[SH_R, EL_R, B.upperArmR, B.foreArmR], [SH_L, EL_L, B.upperArmL, B.foreArmL]] as const) {
      const u = turn(sh, 'x', 2.65); m.set(up, u); m.set(fore, u.clone().multiply(turn(el, 'x', 0.45)));
    }
    m.set(B.musket, move(0.0, 1.95, -0.3).multiply(new THREE.Matrix4().makeRotationX(0.6 + seed * 0.3)));
    m.set(B.torso, turn(JOINT.waist, 'x', -0.12));
  } else if (pose === 'push') {
    /* leaning into a wheel or the trail: the body forward from the hips, both arms out, one leg far back */
    const lean = turn(JOINT.waist, 'x', -0.5);
    m.set(B.torso, lean); m.set(B.head, lean.clone().multiply(turn(JOINT.neck, 'x', 0.35)));
    for (const [sh, el, up, fore] of [[SH_R, EL_R, B.upperArmR, B.foreArmR], [SH_L, EL_L, B.upperArmL, B.foreArmL]] as const) {
      const u = lean.clone().multiply(turn(sh, 'x', 1.5)); m.set(up, u); m.set(fore, u.clone().multiply(turn(el, 'x', 0.2)));
    }
    m.set(B.tails, lean);
    stride(0.5);
  } else {
    /* walking or standing: a pike or a musket upright in the right hand, slanting forward; an axe at the side */
    /* the right hand forward at the waist (about 0.22, 1.08, −0.34): the pole passes through it, slanting forward */
    if (arms !== 'none') { const ur = turn(SH_R, 'x', 0.2); m.set(B.upperArmR, ur); m.set(B.foreArmR, ur.clone().multiply(turn(EL_R, 'x', 1.2))); }
    const t = 0.08 + seed * 0.22;
    if (arms === 'axe') m.set(B.musket, move(0.22, 1.08, -0.34).multiply(new THREE.Matrix4().makeRotationX(Math.PI - 0.5)));
    else if (arms !== 'none') m.set(B.musket, move(0.23, 0.02, -0.34 + 1.08 * Math.tan(t)).multiply(new THREE.Matrix4().makeRotationX(-t)));
    if (seed > 0.7 && arms !== 'none' && arms !== 'axe') {
      /* now and then the pole is shaken over the head, as in the sheet's crowd: the hand high and forward, the pole through it */
      const u = turn(SH_R, 'x', 2.5); m.set(B.upperArmR, u); m.set(B.foreArmR, u.clone());
      m.set(B.musket, move(0.22, 0.94, 0.0).multiply(new THREE.Matrix4().makeRotationX(-0.35)));
    }
    if (pose === 'walk') stride(0.3);
  }
  bake(b, start, m);
  if (kind === 'child') bake(b, start, new Map(), new THREE.Matrix4().makeScale(0.62, 0.62, 0.62));
}
/** the hair of the sheets' men, by the man */
const HAIRS = ['#33251c', '#4a3324', '#6b4a30', '#221a16'] as const;
const BAYS = ['#5e3f29', '#4a3120', '#6e4a30', '#3a2a1e'] as const;
/** The tones of a townsperson's dress — light to dark, as an engraving's hatching gives them (0 black, 1 the paper): each man his
 *  own coat, a lighter waistcoat, stockings light, the hat dark. The sheets are black and white: tone, not colour. */
function townTones(seed: number, kind: 'man' | 'woman' | 'child'): Record<number, number> {
  const pick = (a: readonly number[], h: number): number => a[Math.floor(h * a.length) % a.length]!;
  const h2 = hash(seed, 5), h3 = hash(seed, 9);
  return {
    [C.coat]: pick([0.1, 0.18, 0.26, 0.36, 0.5], seed), [C.waist]: pick([0.78, 0.6, 0.86, 0.42], h2), [C.breeches]: pick([0.3, 0.5, 0.7, 0.2], h3),
    [C.stocking]: kind === 'man' ? pick([0.88, 0.8, 0.55], h2) : 0.7, [C.hat]: 0.16, [C.neck]: 0.92, [C.hair]: pick([0.3, 0.5, 0.82], h3), [C.shoe]: 0.12,
    [C.skirt]: pick([0.4, 0.62, 0.78], h3), [C.cap]: 0.92,
  };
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
  if (vH > 0.0) {
    /* a colour no source names: a neutral tone, as the army draws what no plate colours (common.ts NEUTRAL) — here the tone the
       sheet gives the part (vH: 0 dark … 1 light), warm like the paper; never a guessed colour */
    base = vec3(1.0, 0.975, 0.93) * mix(0.05, 0.8, pow(vH, 1.3));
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
    this.eye = { x: ep.x, z: ep.z, bearing: (art.bearing ?? axisBearing) + (art.turn ?? 0), tilt: art.tilt, eye: art.eye, fov: art.fov };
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
        let palette: Palette = { ...MATERIAL }, horseCoat: string | null = null, waves: 'head' | 'horse' | 'bob' | null = 'head', tones: Record<number, number> | null = null;
        const plate = gr.plate ? plates.get(gr.plate) : undefined;
        /* the army's logic of dress (common.ts): a colour the plate names; what it does not name — or a man without a plate — takes
           the neutral tone of its material (a reconstruction, said on the panel), never a guessed colour */
        if (plate) { const pl = fromPlate(plate); for (const k of Object.keys(NEUTRAL) as (keyof Palette)[]) if (!pl[k]) pl[k] = NEUTRAL[k]!; palette = { ...MATERIAL, ...pl }; }
        else if (gr.kind === 'foot' || gr.kind === 'horse' || gr.kind === 'gun' || gr.kind === 'fallen') palette = { ...MATERIAL, ...NEUTRAL };
        if (gr.kind === 'foot') footman(b, gr.pose ?? 'stand', (gr.hat ?? 'shako') as Headgear | 'none', plate ? cutOf(plate) : PLAIN, h3);
        else if (gr.kind === 'horse') {
          const cuirass = !!plate?.armour;
          horseman(b, gr.gait ?? 'stand', plate ? (plate.headgear === 'helmet-crest' ? 'helmet' : plate.headgear === 'shako' || plate.headgear === 'kiver' ? plate.headgear : 'bicorne') : gr.person ? 'bicorne' : 'helmet', plate ? cutOf(plate) : PLAIN, cuirass, !!gr.plume, h3);
          horseCoat = gr.coat ?? null;
          waves = gr.gait === 'charge' ? 'bob' : gr.gait === 'fall' ? null : 'horse';
        } else if (gr.kind === 'fallen') { fallen(b, k >= n, h3); waves = null; }
        else if (gr.kind === 'civil') {
          const mix = gr.mix ?? ['man'], kind = mix[k % mix.length]!, arms = gr.arms ?? ['none'];
          /* the near ones in full, the rest a little simpler (the same silhouette) */
          const near = Math.hypot(p.x - this.eye.x, p.z - this.eye.z) < 30;
          townsfolk(b, kind, h1, gr.pose ?? 'stand', arms[(k * 7 + gi) % arms.length]!, near ? 'hero' : 'near', gr.dress ?? 'european');
          tones = townTones(h1, kind);
        }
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
        this.lay(body, shade, b, palette, horseCoat, p.x, p.z, yaw, gr.lift ?? 0, waves, gi * 31 + k, gr.kind === 'horse' || (gr.kind === 'fallen' && k >= n), tones);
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
  private lay(body: Sink, shade: Sink, b: Builder, palette: Palette, horseCoat: string | null, x: number, z: number, yaw: number, lift: number, waves: 'head' | 'horse' | 'bob' | null, seed: number, big: boolean, tones: Record<number, number> | null = null): void {
    const g = this.w.relief, y0 = g.heightAt(x, z) + lift, cs = Math.cos(yaw), sn = Math.sin(yaw);
    const world = (p: readonly number[]): V3 => [x + (p[0]! * cs - p[2]! * sn), y0 + p[1]!, z + (p[0]! * sn + p[2]! * cs)];
    const dir = (p: readonly number[]): V3 => [p[0]! * cs - p[2]! * sn, p[1]!, p[0]! * sn + p[2]! * cs];
    const base = body.pos.length / 3, c = new THREE.Color();
    /* a horse whose coat the sheet does not name: a bay, each a shade darker or lighter */
    const coat = horseCoat ?? BAYS[Math.floor(hash(seed, 3) * BAYS.length)]!, grey = c.set(coat).g > 0.3;
    for (let i = 0; i < b.bone.length; i++) {
      const part = b.part[i]!, bone = b.bone[i]!;
      /* the musket's flash is the army's (its shader scales it at the shot): a sheet's still has none — folded away under the ground */
      if (part === P.flash) body.pos.push(x, y0 - 50, z);
      else body.pos.push(...world([b.pos[i * 3]!, b.pos[i * 3 + 1]!, b.pos[i * 3 + 2]!]));
      body.nrm.push(...dir([b.nrm[i * 3]!, b.nrm[i * 3 + 1]!, b.nrm[i * 3 + 2]!]));
      /* a horse whose coat the sheet does not name: a tone of its own, as the sheet's dark and grey horses (seeded) */
      const tone = tones?.[part];
      const named = tone !== undefined ? null : part === P.hide ? (bone === B.head ? HAIRS[Math.floor(hash(seed, 5) * HAIRS.length)]! : coat) : OWN[part] ?? (palette[PART_NAME[part]!] ?? null);
      /* a colour a source names; else the tone the sheet gives (an engraving's hatching): 0.72 where it gives none of its own */
      if (named) {
        c.set(named);
        /* one horse, one coat: a grey's mane and tail are grey, a bay's legs darken to the hoof (as the army's horses, crowd.ts) */
        if (big && grey && part === P.boots && b.mark[i] === HAIR) c.set(coat).multiplyScalar(0.5);
        else if (big && !grey && part === P.hide) c.multiplyScalar(1 - 0.72 * Math.min(1, b.mark[i]!));
        body.col.push(c.r, c.g, c.b); body.hatch.push(0);
      } else { body.col.push(0.6, 0.58, 0.55); body.hatch.push(Math.max(0.04, tone ?? 0.72)); }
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
