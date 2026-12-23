/* field3d/persons.ts — the commanders on the ground at 1:1: each a single figure by the look his record gives.

   Where a battle's record puts a headquarters (battle.hq), the man himself stands — on foot, seated or in the saddle as his
   record says for that hour (Person.figure.postures, schema 2.4), dressed in what the sources name and no more: a colour the
   sources do not give stays an uncoloured engraving, like a uniform without a plate. By him stand those the sources put there
   at that hour (figure.suite): named where a witness names them, else officers without a name. A man without a look in the
   package is a neutral, uncoloured figure.

   The figures are put together from the army's rounded pieces (geometry.ts: limbs, head, horse) and a few of their own (a
   redingote, a frock coat, a bicorne worn square, a forage cap, a sash, a star, a folding stool). All of them are one mesh and
   one draw call: a figure's hours are an attribute (the shader folds away whoever is not there at this minute), and what moves
   — a head that turns, a horse that nods and swishes its tail — is a function of the battle's time alone. */
import * as THREE from 'three';
import { battleClock } from '../core/battle';
import type { EraIndex } from '../core/era';
import type { Evidence, Person, PersonFigure, Provenance, TacticalBattle } from '../types/chronoglobe';
import { AIR_GLSL, MATERIAL } from './common';
import { B, Builder, JOINT, P, horseBody, manArms, manLegs, rider } from './geometry';
import { likenessOf } from './room/likeness';

/* parts of a single figure beyond the regiment's palette */
const X = { over: 20, sash: 21, hair: 22, star: 23, mane: 24, seat: 25, cockWhite: 26, cockBlue: 27, cockRed: 28, whip: 29, leather: 30, lip: 31, brow: 32, beard: 33 } as const;
const EVIDENCE_RU: Record<Evidence, string> = { documented: 'подтверждено', mentioned: 'упоминается', reconstruction: 'реконструкция' };
type Pose = 'standing' | 'seated' | 'mounted';
type V3 = [number, number, number];
type Colours = Map<number, string | null>;

/** What the engine draws of a look. */
export interface Look {
  colours: Colours; hat: 'bicorne' | 'cap' | 'none'; cockade: boolean; epaulettes: boolean; over: boolean; sash: boolean; star: boolean; whip: boolean;
  girth: number; height: number; hair: boolean; horse: string | null; surtout: boolean;
  /* from the person's likeness record (room/likeness.ts), the same as in the 1:1 scenes (P-7): how far the hair has gone from the crown
     (0..1), a beard's length below the chin (m), a moustache, the breadth of the face (1) */
  bald: number; beard: number; tash: boolean; wide: number;
}
const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

/** A figure standing on the ground during its hours. */
export interface Actor {
  who: string; personId?: string; name: string; chief: boolean; x: number; y: number; z: number; from: number; to: number; pose: Pose;
  text: string; evidence: Evidence; provenance?: Provenance; tall: number;
}

const named = (c?: string | null): string | null => (!c || c === 'unknown' ? null : c.split('/')[0] ?? null);

/** The look of a commander on the ground: the uniform from his record in the package; the head, the height and the build from his
 *  likeness record where there is one, so that he is the man of the 1:1 scenes (P-7). */
export function lookOf(f: PersonFigure | undefined, personId?: string): Look {
  const d = f?.drawing, c: Colours = new Map(), like = personId ? likenessOf(personId) : undefined;
  const coat = named(d?.coat);
  c.set(P.coat, coat); c.set(P.collar, named(d?.collar ?? d?.facing) ?? null); c.set(P.cuffs, named(d?.cuffs) ?? coat); c.set(P.lapels, named(d?.lapels) ?? coat);
  c.set(P.trousers, named(d?.trousers)); c.set(P.headgear, named(d?.headgearColour)); c.set(P.epaulettes, named(d?.epaulettesColour));
  c.set(P.metal, d ? (d.metal === 'silver' ? '#c9ccd0' : '#c9a227') : null);
  c.set(X.over, named(f?.over?.colour)); c.set(X.sash, named(f?.sash?.colour)); c.set(X.hair, named(f?.hair?.colour));
  c.set(P.hide, named(f?.horse?.colour)); c.set(X.mane, named(f?.horse?.colour)); c.set(P.cloth, named(f?.horse?.saddlecloth));
  /* what a thing is made of is not a uniform's colour: skin, leather, steel, wood, a star's silver, a cockade's three colours */
  c.set(P.skin, MATERIAL.skin!); c.set(P.boots, MATERIAL.boots!); c.set(P.steel, MATERIAL.steel!); c.set(P.belts, '#3b2d22'); c.set(X.leather, '#33261c');
  c.set(X.seat, MATERIAL.wood!); c.set(X.whip, '#2a211b'); c.set(X.star, '#d9d9d2');
  c.set(X.lip, '#9a6456'); c.set(X.brow, named(f?.hair?.colour) ?? '#4a4038');
  c.set(X.cockWhite, '#f2f0ea'); c.set(X.cockBlue, '#27408b'); c.set(X.cockRed, '#b3261e');
  const g = f?.build?.girth;
  c.set(X.beard, named(f?.hair?.colour) ?? '#4a4038');
  if (like) {
    c.set(X.hair, hex(like.hair.colour)); c.set(X.brow, hex(like.hair.colour)); c.set(X.beard, hex(like.beard?.colour ?? like.hair.colour));
  }
  return {
    colours: c, hat: d?.headgear === 'bicorne' ? 'bicorne' : d?.headgear === 'forage-cap' ? 'cap' : d ? 'none' : 'bicorne',
    cockade: d?.headgear === 'bicorne' && !!f?.parts.some((q) => q.part === 'headgear' && /кокард/i.test(q.text)),
    epaulettes: !!d?.epaulettes, over: !!f?.over, sash: f?.sash?.worn === 'shoulder', star: !!f?.stars, whip: f?.carried === 'nagaika',
    girth: g === 'stout' ? 1.2 : g === 'slender' ? 0.93 : 1, height: f?.build?.heightCm ? f.build.heightCm / 170 : f?.build?.tall ? 1.05 : 1,
    hair: !!named(f?.hair?.colour), horse: named(f?.horse?.colour), surtout: d?.body === 'surtout',
    bald: 0, beard: 0, tash: false, wide: 1,
    ...(like ? { height: like.height / 1.7, girth: 0.93 + 0.27 * like.stout, hair: true, bald: Math.max(like.hair.bald ?? 0, like.hair.crown ?? 0),
      beard: like.beard?.len ?? 0, tash: !!(like.moustache ?? like.beard), wide: like.face.wide ?? 1 } : {}),
  };
}

/* ───────── the pieces ───────── */
const rotX = (pivot: readonly number[], a: number): THREE.Matrix4 => new THREE.Matrix4().makeTranslation(pivot[0]!, pivot[1]!, pivot[2]!)
  .multiply(new THREE.Matrix4().makeRotationX(a)).multiply(new THREE.Matrix4().makeTranslation(-pivot[0]!, -pivot[1]!, -pivot[2]!));
const rotZ = (pivot: readonly number[], a: number): THREE.Matrix4 => new THREE.Matrix4().makeTranslation(pivot[0]!, pivot[1]!, pivot[2]!)
  .multiply(new THREE.Matrix4().makeRotationZ(a)).multiply(new THREE.Matrix4().makeTranslation(-pivot[0]!, -pivot[1]!, -pivot[2]!));

/** Turns the builder's vertices from `start` on by their bone's matrix. */
function pose(b: Builder, start: number, mats: Map<number, THREE.Matrix4>): void {
  const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (let i = start; i < b.bone.length; i++) {
    const m = mats.get(b.bone[i]!);
    if (!m) continue;
    v.set(b.pos[i * 3]!, b.pos[i * 3 + 1]!, b.pos[i * 3 + 2]!).applyMatrix4(m);
    n.set(b.nrm[i * 3]!, b.nrm[i * 3 + 1]!, b.nrm[i * 3 + 2]!).applyMatrix3(nm.setFromMatrix4(m)).normalize();
    b.pos[i * 3] = v.x; b.pos[i * 3 + 1] = v.y; b.pos[i * 3 + 2] = v.z; b.nrm[i * 3] = n.x; b.nrm[i * 3 + 1] = n.y; b.nrm[i * 3 + 2] = n.z;
  }
}

/** The hat: a bicorne worn square to the front («en bataille») with its cockade where the record has one, or a forage cap without a peak. */
function hat(b: Builder, look: Look, top: number, z: number): void {
  if (look.hat === 'bicorne') {
    b.ell([0, top - 0.035, z], [0.1, 0.07, 0.108], B.head, P.headgear, 14, 7);
    b.ell([0, top - 0.012, z - 0.092], [0.2, 0.062, 0.014], B.head, P.headgear, 16, 6);        // the front flap
    b.ell([0, top + 0.012, z + 0.092], [0.205, 0.082, 0.014], B.head, P.headgear, 16, 6);      // the back flap, a little taller
    for (const s of [-1, 1]) b.cap([s * 0.185, top - 0.03, z - 0.08], [s * 0.19, top - 0.02, z + 0.08], 0.012, 0.012, B.head, P.headgear, 6, 1);   // the corners where the flaps meet
    if (look.cockade) {
      b.ell([0.085, top - 0.002, z - 0.106], [0.027, 0.027, 0.004], B.head, X.cockRed, 12, 3);
      b.ell([0.085, top - 0.002, z - 0.109], [0.018, 0.018, 0.004], B.head, X.cockBlue, 10, 3);
      b.ell([0.085, top - 0.002, z - 0.112], [0.009, 0.009, 0.004], B.head, X.cockWhite, 8, 3);
      b.cap([0.085, top - 0.04, z - 0.106], [0.085, top + 0.04, z - 0.106], 0.004, 0.004, B.head, X.leather, 4, 0);        // the loop that holds it
    }
  } else if (look.hat === 'cap') {
    const y = top - 0.075;
    b.lathe([[y, 0.098, 0.106, z + 0.004], [y + 0.045, 0.1, 0.108, z + 0.004], [y + 0.075, 0.123, 0.128, z + 0.004], [y + 0.1, 0.116, 0.12, z + 0.004], [y + 0.108, 0.07, 0.075, z + 0.004]], 0, B.head, P.headgear, 16);
  }
}

/** The head: a face without caricature, of rounded pieces — skull and jaw, the nose with its wings, brows, eyes with their
 *  whites, lips, ears; fuller in a stout man. The crown stands at y0 + 1.695. */
function head(b: Builder, look: Look, y0 = 0, z = 0): void {
  const y = (v: number): number => v + y0, H = B.head, S = P.skin, full = look.girth > 1.1 ? 1.1 : 1, w = look.wide;
  b.cap([0, y(1.45), z], [0, y(1.53), z + 0.005], 0.052 * full, 0.05 * full, H, S, 12, 0);
  b.ell([0, y(1.6), z], [0.076 * w, 0.098, 0.092], H, S, 18, 12);                                          // the skull
  b.ell([0, y(1.545), z - 0.018], [0.064 * full * w, 0.062, 0.076], H, S, 16, 8);                          // the jaw
  b.ell([0, y(1.512), z - 0.066], [0.03 * full, 0.022, 0.022], H, S, 10, 5);                               // the chin
  if (full > 1) b.ell([0, y(1.49), z - 0.035], [0.05, 0.026, 0.045], H, S, 10, 5);                         // a full throat
  for (const s of [-1, 1]) {
    b.ell([s * 0.036, y(1.568), z - 0.044], [0.03 * full, 0.034, 0.034], H, S, 10, 6);                     // the cheek
    b.ell([s * 0.077, y(1.592), z + 0.006], [0.01, 0.028, 0.018], H, S, 8, 4);                             // the ear
    b.ell([s * 0.031, y(1.607), z - 0.079], [0.0125, 0.0065, 0.006], H, X.cockWhite, 8, 4);                // the eye
    b.ell([s * 0.031, y(1.607), z - 0.0835], [0.0055, 0.0055, 0.003], H, P.boots, 6, 3);
    b.cap([s * 0.014, y(1.6215), z - 0.089], [s * 0.05, y(1.624), z - 0.076], 0.0055, 0.004, H, X.brow, 6, 1);   // the brow
    b.ell([s * 0.012, y(1.568), z - 0.098], [0.008, 0.007, 0.008], H, S, 6, 3);                            // the nose's wing
  }
  b.cap([0, y(1.612), z - 0.086], [0, y(1.572), z - 0.106], 0.0085, 0.0125, H, S, 8, 2);                  // the nose
  b.cap([-0.017, y(1.547), z - 0.087], [0.017, y(1.547), z - 0.087], 0.0045, 0.0045, H, X.lip, 6, 1);     // the lips
  if (look.tash) b.cap([-0.024, y(1.556), z - 0.091], [0.024, y(1.556), z - 0.091], 0.0062, 0.0062, H, X.beard, 6, 1);   // the moustache
  if (look.beard > 0) b.ell([0, y(1.528 - look.beard * 0.45), z - 0.052], [0.056 * full * w, 0.034 + look.beard * 0.55, 0.046], H, X.beard, 12, 6);   // the beard
}
/** The hair over the skull: a bald man's leaves the brow and the crown bare, and keeps to the back and the sides. */
function hairCap(b: Builder, look: Look, y: number, z: number): void {
  if (!look.hair) return;
  b.ell([0, y - 0.014 * look.bald, z + 0.022 + 0.03 * look.bald], [0.081 * look.wide, 0.098 * (1 - 0.32 * look.bald), 0.082 * (1 - 0.15 * look.bald)], B.head, X.hair, 12, 7);
}

/** A man on foot, standing or seated on a folding stool: an officer's trunk without a soldier's kit, with what his record adds. */
function manOnFoot(b: Builder, look: Look, how: 'standing' | 'seated'): void {
  const J = JOINT, start = b.bone.length, seated = how === 'seated', pad = look.over ? 0.02 : 0;
  manLegs(b, 'near');
  /* the coat: chest and shoulders, and its skirts (a frock coat's all round, a coat's tails behind) */
  b.lathe([[0.95, 0.152, 0.105, -0.004], [1.12, 0.168, 0.118, -0.01], [1.26, 0.182, 0.125, -0.008], [1.38, 0.2, 0.112, 0.0], [1.455, 0.12, 0.075, 0.0]], 0, B.torso, P.coat, 16);
  if (look.surtout && !look.over) b.lathe(seated ? [[0.8, 0.185, 0.14], [0.9, 0.17, 0.125], [0.97, 0.153, 0.106]] : [[0.5, 0.2, 0.15], [0.7, 0.19, 0.14], [0.86, 0.168, 0.12], [0.97, 0.153, 0.106]], 0, B.root, P.coat, 16);
  else b.lathe([[0.84, 0.165, 0.116], [0.97, 0.153, 0.106]], 0, B.root, look.over ? X.over : P.trousers, 14);
  b.lathe([[1.43, 0.07, 0.068], [1.51, 0.068, 0.066]], 0, B.torso, P.collar, 12, false, false);
  if (!look.over) {
    for (let i = 0; i < 8; i++) b.ell([0, 1.0 + i * 0.055, -0.118 - Math.sin((i / 7) * Math.PI) * 0.012], [0.008, 0.008, 0.005], B.torso, P.metal, 6, 3);
    if (look.epaulettes) for (const s of [-1, 1]) {
      b.ell([s * 0.19, 1.43, 0.0], [0.062, 0.018, 0.056], B.torso, P.epaulettes, 10, 4);
      b.lathe([[1.36, 0.07, 0.06], [1.43, 0.055, 0.05]], s * 0.205, B.torso, P.epaulettes, 10, false, false);
    }
  } else {
    /* the redingote: from the collar to below the knee, wide in the armhole (the epaulettes stay on under it), two rows of buttons */
    b.lathe([[0.95, 0.176, 0.13, -0.004], [1.12, 0.19, 0.14, -0.01], [1.27, 0.203, 0.146, -0.008], [1.39, 0.222, 0.13, 0.0], [1.46, 0.135, 0.09, 0.0]], 0, B.torso, X.over, 16);
    b.lathe(seated ? [[0.78, 0.2, 0.16], [0.9, 0.185, 0.145], [0.96, 0.176, 0.13]] : [[0.36, 0.235, 0.19], [0.6, 0.22, 0.178], [0.86, 0.19, 0.15], [0.96, 0.176, 0.13]], 0, B.root, X.over, 16);
    b.lathe([[1.42, 0.088, 0.084], [1.5, 0.094, 0.09]], 0, B.torso, X.over, 12, false, false);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.ell([s * 0.06, 1.02 + i * 0.1, -0.133 - Math.sin(((i + 0.5) / 4) * Math.PI) * 0.01], [0.011, 0.011, 0.006], B.torso, P.metal, 6, 3);
    for (const [s, upper, fore] of [[-1, B.upperArmL, B.foreArmL], [1, B.upperArmR, B.foreArmR]] as const) {
      const sx = J.shoulderR[0] * s, ex = J.elbowR[0] * s;
      b.cap([sx, J.shoulderR[1], 0], [ex, J.elbowR[1], 0.005], 0.072, 0.058, upper, X.over, 10, 1);
      b.cap([ex, J.elbowR[1], 0.005], [ex, 0.915, -0.01], 0.057, 0.05, fore, X.over, 10, 1);
    }
  }
  if (look.sash) {
    /* the sash over the right shoulder to the left hip, its knot at the hip */
    b.box(0.07, 0.62, 0.014, [0, 1.17, -(0.128 + pad)], B.torso, X.sash, [1, 1], 0, 0, -0.52);
    b.box(0.07, 0.62, 0.014, [0, 1.17, 0.128 + pad], B.torso, X.sash, [1, 1], 0, 0, 0.52);
    b.ell([-0.165, 0.94, 0.0], [0.04, 0.05, 0.05], B.root, X.sash, 8, 4);
  }
  if (look.star) b.ell([-0.085, 1.27, -(0.127 + pad)], [0.032, 0.032, 0.007], B.torso, X.star, 10, 3);
  if (look.whip) {
    /* the Cossack whip on its strap over the left shoulder, the handle and the lash at the right hip */
    b.box(0.018, 0.64, 0.012, [0, 1.17, -(0.135 + pad)], B.torso, X.whip, [1, 1], 0, 0, 0.5);
    b.box(0.018, 0.64, 0.012, [0, 1.17, 0.135 + pad], B.torso, X.whip, [1, 1], 0, 0, -0.5);
    b.cap([0.19, 0.95, 0.0], [0.21, 0.72, -0.02], 0.012, 0.01, B.root, X.whip, 6, 1);
    b.cap([0.21, 0.72, -0.02], [0.22, 0.48, 0.02], 0.006, 0.003, B.root, X.whip, 5, 0);
  }
  manArms(b, 'hero');
  head(b, look);
  hairCap(b, look, 1.585, 0);
  hat(b, look, 1.695, 0);
  /* the pose: every bone about its joint */
  const m = new Map<number, THREE.Matrix4>();
  const girth = new THREE.Matrix4().makeScale(1 + (look.girth - 1) * 0.6, 1, look.girth);
  if (seated) {
    const drop = new THREE.Matrix4().makeTranslation(0, -0.42, 0);
    const torso = drop.clone().multiply(rotX(J.waist, -0.16)), head = torso.clone().multiply(rotX(J.neck, -0.3));
    m.set(B.root, drop.clone().multiply(girth)); m.set(B.tails, drop); m.set(B.torso, torso.clone().multiply(girth)); m.set(B.head, head);
    for (const [s, thigh, shin, foot, upper, fore] of [[-1, B.thighL, B.shinL, B.footL, B.upperArmL, B.foreArmL], [1, B.thighR, B.shinR, B.footR, B.upperArmR, B.foreArmR]] as const) {
      const hip: V3 = [0.095 * s, 0.9, 0], knee: V3 = [0.095 * s, 0.48, 0], sh: V3 = [0.19 * s, 1.41, 0], el: V3 = [0.215 * s, 1.12, 0];
      const t = drop.clone().multiply(rotZ(hip, s * 0.1)).multiply(rotX(hip, Math.PI / 2 - 0.06));
      m.set(thigh, t); m.set(shin, t.clone().multiply(rotX(knee, -Math.PI / 2 + 0.1))); m.set(foot, m.get(shin)!);
      const u = torso.clone().multiply(rotX(sh, 0.5));
      m.set(upper, u); m.set(fore, u.clone().multiply(rotX(el, 0.75)));
    }
  } else {
    m.set(B.root, girth); m.set(B.torso, girth);
    for (const [s, upper, fore] of [[-1, B.upperArmL, B.foreArmL], [1, B.upperArmR, B.foreArmR]] as const) {
      const sh: V3 = [0.19 * s, 1.41, 0], el: V3 = [0.215 * s, 1.12, 0];
      const u = rotZ(sh, s * 0.06 * look.girth).multiply(rotX(sh, -0.12));
      m.set(upper, u); m.set(fore, u.clone().multiply(rotX(el, 0.3)));
    }
  }
  pose(b, start, m);
  if (seated) {
    /* a folding stool: two crossed pairs of legs and the seat between them */
    for (const s of [-1, 1]) {
      b.cap([s * 0.2, 0.02, -0.17], [s * 0.2, 0.44, 0.17], 0.016, 0.016, B.root, X.seat, 6, 1);
      b.cap([s * 0.2, 0.02, 0.17], [s * 0.2, 0.44, -0.17], 0.016, 0.016, B.root, X.seat, 6, 1);
    }
    b.ell([0, 0.45, 0.0], [0.23, 0.022, 0.2], B.root, X.leather, 12, 4);
  }
}

/** A horse, with its rider when one is in the saddle. */
function horseAndMan(b: Builder, look: Look, ridden: boolean): void {
  const start = b.bone.length;
  horseBody(b, 'hero');
  /* the horse's own hair and its harness are not the rider's boots: the mane and the tail take the coat's colour, the leather its own */
  for (let i = start; i < b.bone.length; i++) {
    if (b.part[i] !== P.boots) continue;
    const bone = b.bone[i]!;
    if (bone === B.neck || bone === B.tail) b.part[i] = X.mane; else if (bone === B.body) b.part[i] = X.leather;
  }
  if (!ridden) return;
  const from = b.bone.length;
  rider(b, 'hero', 'none', { lapels: false, epaulettes: look.epaulettes && !look.over, plume: false, tails: true });
  /* the breast takes the coat's colour; the trooper's head gives way to the man's own (a vertex on the sabre's bone is left out of the mesh) */
  for (let i = from; i < b.bone.length; i++) { if (b.part[i] === P.lapels) b.part[i] = P.coat; if (b.bone[i] === B.head) b.bone[i] = B.musket; }
  head(b, look, 0.785, 0.05);
  const z = 0.05;
  if (look.over) {
    b.lathe([[1.6, 0.21, 0.17, z + 0.02], [1.85, 0.19, 0.14, z], [2.0, 0.205, 0.146, z - 0.005], [2.13, 0.225, 0.132, z], [2.215, 0.13, 0.09, z]], 0, B.torso, X.over, 16);
    b.lathe([[2.17, 0.088, 0.084, z], [2.25, 0.094, 0.09, z]], 0, B.torso, X.over, 12, false, false);
    for (const s of [-1, 1]) b.cap([s * 0.15, 1.72, 0.1], [s * 0.275, 1.5, -0.3], 0.092, 0.075, B.body, X.over, 10, 1);       // the skirts over the thighs
    for (const [s, upper, fore] of [[-1, B.upperArmL, B.foreArmL], [1, B.upperArmR, B.foreArmR]] as const) {
      b.cap([s * 0.2, 2.15, z], [s * 0.22, 1.88, z], 0.07, 0.058, upper, X.over, 10, 1);
      b.cap([s * 0.22, 1.88, z], [s * 0.22, 1.66, z - 0.01], 0.057, 0.05, fore, X.over, 10, 1);
    }
  } else if (look.surtout) for (const s of [-1, 1]) b.cap([s * 0.15, 1.72, 0.1], [s * 0.27, 1.53, -0.26], 0.086, 0.07, B.body, P.coat, 10, 1);
  const pad = look.over ? 0.025 : 0;
  if (look.sash) {
    b.box(0.07, 0.52, 0.014, [0, 1.95, z - (0.125 + pad)], B.torso, X.sash, [1, 1], 0, 0, -0.55);
    b.box(0.07, 0.52, 0.014, [0, 1.95, z + 0.125 + pad], B.torso, X.sash, [1, 1], 0, 0, 0.55);
  }
  if (look.star) b.ell([-0.085, 2.04, z - (0.124 + pad)], [0.032, 0.032, 0.007], B.torso, X.star, 10, 3);
  if (look.whip) { b.cap([0.225, 1.6, z - 0.02], [0.25, 1.42, z - 0.1], 0.012, 0.01, B.foreArmR, X.whip, 6, 1); b.cap([0.25, 1.42, z - 0.1], [0.27, 1.2, z - 0.06], 0.006, 0.003, B.foreArmR, X.whip, 5, 0); }
  hairCap(b, look, 2.37, z);
  hat(b, look, 2.48, z);
  /* hands to the reins; a stout man's girth */
  const m = new Map<number, THREE.Matrix4>();
  m.set(B.torso, new THREE.Matrix4().makeTranslation(0, 0, z).multiply(new THREE.Matrix4().makeScale(1 + (look.girth - 1) * 0.6, 1, look.girth)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -z)));
  for (const [s, fore] of [[-1, B.foreArmL], [1, B.foreArmR]] as const) m.set(fore, rotZ([s * 0.22, 1.88, z], s * -0.35).multiply(rotX([s * 0.22, 1.88, z], 1.05)));
  pose(b, from, m);
}

/* ───────── the mesh ───────── */
const VS = /* glsl */ `
attribute vec3 color; attribute float aHatch; attribute vec2 aWin; attribute vec3 aPivot; attribute vec3 aAxis; attribute vec3 aWave;
uniform float uTime;
varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vH;
vec3 turn(vec3 p, vec3 k, float a) { float c = cos(a), s = sin(a); return p * c + cross(k, p) * s + k * dot(k, p) * (1.0 - c); }
void main() {
  float m = uTime / 60.0;
  if (m < aWin.x || m >= aWin.y) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 p = position, n = normal;
  if (aWave.x != 0.0) {
    /* what moves is a function of the battle's time: a head that looks about, a horse that nods, a tail that swishes */
    float a = aWave.x * (sin(uTime * aWave.y + aWave.z) * 0.7 + sin(uTime * aWave.y * 0.37 + aWave.z * 1.7) * 0.3);
    p = aPivot + turn(p - aPivot, aAxis, a); n = turn(n, aAxis, a);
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
    /* a colour no source names: an uncoloured engraving, hatched, as the army's figures without a plate */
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
const SHADOW_FS = /* glsl */ `
uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vH;
void main() { float r = length(vC.xy); gl_FragColor = vec4(0.05, 0.05, 0.04, 0.42 * (1.0 - smoothstep(0.3, 1.0, r))); }`;

interface Sink { pos: number[]; nrm: number[]; col: number[]; hatch: number[]; win: number[]; pivot: number[]; axis: number[]; wave: number[]; idx: number[] }
const sink = (): Sink => ({ pos: [], nrm: [], col: [], hatch: [], win: [], pivot: [], axis: [], wave: [], idx: [] });

export interface PersonsOptions {
  battle: TacticalBattle; ix: EraIndex;
  heightAt(x: number, z: number): number;
  toLocal(lat: number, lng: number): { x: number; z: number };
  /** which way a man of a side looks from a point: towards the other side (radians, 0 north, clockwise) */
  facing(x: number, z: number, side?: string): number;
  shared: Record<string, THREE.IUniform>;
}

export class Persons {
  readonly group = new THREE.Group();
  readonly actors: Actor[] = [];
  private readonly owned: { dispose(): void }[] = [];
  private readonly o: PersonsOptions;

  constructor(o: PersonsOptions) {
    this.o = o;
    const body = sink(), shade = sink();
    const b = o.battle, at = battleClock(b);
    const whos = [...new Set(b.hq.map((q) => q.who))];
    const end = Math.max(1440, ...b.phases.map((p) => at(p.time, p.date))) + 600;
    for (const who of whos) {
      const recs = b.hq.filter((q) => q.who === who).sort((p, q) => at(p.time, p.date) - at(q.time, q.date));
      const person = recs.map((q) => (q.personId ? o.ix.people.get(q.personId) : undefined)).find((p) => p) ?? this.byName(who);
      const fig = person?.figure, look = lookOf(fig, person?.id);
      recs.forEach((rec, i) => {
        /* a record stands from its hour (the first of them from the battle's morning) to the next */
        const a0 = i === 0 ? Math.min(at(rec.time, rec.date), 180) - 600 : at(rec.time, rec.date), a1 = i + 1 < recs.length ? at(recs[i + 1]!.time, recs[i + 1]!.date) : end;
        const p0 = o.toLocal(rec.coord.lat, rec.coord.lng), yaw = o.facing(p0.x, p0.z, person?.side);
        /* a few dozen paces behind the record's point, out of the work or the battery that stands on it */
        const back = 32, cx = p0.x - Math.sin(yaw) * back, cz = p0.z + Math.cos(yaw) * back;
        const spans: { from: number; to: number; pose: Pose; text: string; evidence: Evidence; provenance?: Provenance }[] = [];
        for (const q of (fig?.postures ?? []).filter((q) => q.battleId === b.id)) spans.push({ from: at(q.from), to: at(q.to), pose: q.pose, text: q.text, evidence: q.evidence, provenance: q.provenance });
        spans.sort((p, q) => p.from - q.from);
        /* the hours no record speaks of: standing, said to be our assumption */
        const full: typeof spans = [];
        let t = a0;
        const gap = (from: number, to: number): void => { if (to > from) full.push({ from, to, pose: 'standing', text: 'Как он стоял в этот час, записи пакета не говорят: фигура стоит пешей — допущение.', evidence: 'reconstruction' }); };
        for (const sp of spans) { const f = Math.max(sp.from, a0), e = Math.min(sp.to, a1); if (e <= f) continue; gap(t, f); full.push({ ...sp, from: f, to: e }); t = e; }
        gap(t, a1);
        for (const sp of full) {
          const tall = this.put(body, shade, look, sp.pose, cx, cz, yaw, sp.from, sp.to, who.length * 1.37);
          this.actors.push({ who, personId: person?.id, name: person?.short ?? who, chief: true, x: cx, y: o.heightAt(cx, cz), z: cz, from: sp.from, to: sp.to, pose: sp.pose, text: sp.text, evidence: sp.evidence, provenance: sp.provenance, tall });
          /* his horse held a few paces behind him while he is on foot, when his record describes one */
          if (sp.pose !== 'mounted' && look.horse) {
            const hx = cx - Math.sin(yaw) * 5.5 + Math.cos(yaw) * 3.2, hz = cz + Math.cos(yaw) * 5.5 + Math.sin(yaw) * 3.2;
            this.put(body, shade, look, 'horse', hx, hz, yaw + 0.5, sp.from, sp.to, 3.1 + i);
          }
        }
        /* those the sources put beside him, in an arc behind his left and right */
        const suite = (fig?.suite ?? []).filter((q) => q.battleId === b.id);
        const places: { from: number; to: number }[][] = [];
        for (const q of suite) {
          const f = Math.max(at(q.from), a0), e = Math.min(at(q.to), a1);
          if (e <= f) continue;
          for (let k = 0; k < (q.count ?? 1); k++) {
            /* the first place of the arc that is free during these hours */
            let slot = 0;
            while ((places[slot] ?? []).some((w) => f < w.to && w.from < e)) slot++;
            (places[slot] ??= []).push({ from: f, to: e });
            const side = slot % 2 ? 1 : -1, ring = Math.floor(slot / 2), ang = side * (0.55 + ring * 0.42), r = 3.4 + ring * 0.9 + (slot % 3) * 0.35;
            const sx = cx + Math.sin(yaw + Math.PI + ang) * r, sz = cz - Math.cos(yaw + Math.PI + ang) * r;
            const other = q.personId ? o.ix.people.get(q.personId) : undefined;
            const tall = this.put(body, shade, lookOf(other?.figure, other?.id), 'standing', sx, sz, yaw - side * 0.25 * (1 + ring * 0.4), f, e, slot * 2.3 + 0.7);
            this.actors.push({ who, personId: other?.id, name: q.name, chief: false, x: sx, y: o.heightAt(sx, sz), z: sz, from: f, to: e, pose: 'standing', text: q.text, evidence: q.evidence, provenance: q.provenance, tall });
          }
        }
      });
    }
    const make = (s: Sink, fs: string, transparent: boolean): THREE.Mesh => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(s.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(s.nrm, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(s.col, 3)); g.setAttribute('aHatch', new THREE.Float32BufferAttribute(s.hatch, 1));
      g.setAttribute('aWin', new THREE.Float32BufferAttribute(s.win, 2)); g.setAttribute('aPivot', new THREE.Float32BufferAttribute(s.pivot, 3));
      g.setAttribute('aAxis', new THREE.Float32BufferAttribute(s.axis, 3)); g.setAttribute('aWave', new THREE.Float32BufferAttribute(s.wave, 3));
      g.setIndex(s.idx);
      const m = new THREE.ShaderMaterial({ uniforms: o.shared, vertexShader: VS, fragmentShader: fs, transparent, side: THREE.DoubleSide, depthWrite: !transparent, polygonOffset: transparent, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const mesh = new THREE.Mesh(g, m);
      mesh.frustumCulled = false;
      this.owned.push(g, m);
      return mesh;
    };
    if (body.idx.length) { const sh = make(shade, SHADOW_FS, true); sh.renderOrder = 1; this.group.add(sh, make(body, FS, false)); }
  }

  private byName(who: string): Person | undefined {
    for (const p of this.o.ix.people.values()) if ((p.short.split(' ').pop() ?? '') === who) return p;
    return undefined;
  }

  /** Builds one figure and lays it into the mesh at its place and hours; returns its height. */
  private put(body: Sink, shade: Sink, look: Look, how: Pose | 'horse', x: number, z: number, yaw: number, from: number, to: number, seed: number): number {
    const b = new Builder();
    if (how === 'mounted') horseAndMan(b, look, true); else if (how === 'horse') horseAndMan(b, look, false); else manOnFoot(b, look, how);
    const y0 = this.o.heightAt(x, z), k = how === 'horse' ? 1 : look.height, cs = Math.cos(yaw), sn = Math.sin(yaw);
    const world = (p: readonly number[]): V3 => [x + (p[0]! * cs - p[2]! * sn) * k, y0 + p[1]! * k, z + (p[0]! * sn + p[2]! * cs) * k];
    const dir = (p: readonly number[]): V3 => [p[0]! * cs - p[2]! * sn, p[1]!, p[0]! * sn + p[2]! * cs];
    const mounted = how === 'mounted', horse = how !== 'standing' && how !== 'seated';
    /* what moves: the man's head about his neck; the horse's neck and head about the withers, its tail about the dock */
    const neck: V3 = how === 'seated' ? [0, 1.03, -0.08] : mounted ? [0, 2.25, 0.05] : [0, 1.47, 0];
    const keep: number[] = [];
    let top = 0;
    for (let i = 0; i < b.bone.length; i++) {
      const bone = b.bone[i]!, part = b.part[i]!;
      keep.push(bone === B.musket || bone === B.rammer ? -1 : body.pos.length / 3);
      if (bone === B.musket || bone === B.rammer) continue;
      const p: V3 = [b.pos[i * 3]!, b.pos[i * 3 + 1]!, b.pos[i * 3 + 2]!];
      body.pos.push(...world(p)); body.nrm.push(...dir([b.nrm[i * 3]!, b.nrm[i * 3 + 1]!, b.nrm[i * 3 + 2]!]));
      top = Math.max(top, p[1] * k);
      const c = look.colours.get(part);
      /* a colour no source names takes the neutral tone of the army's figures without a plate (crowd.ts), not a hatching:
         the card says it is a reconstruction (the owner's decision of 8 December 2026 — nothing on the screen reads as unfinished) */
      if (c) { const col = new THREE.Color(c); body.col.push(col.r, col.g, col.b); body.hatch.push(0); } else { const n = new THREE.Color('#6f6b64'); body.col.push(n.r, n.g, n.b); body.hatch.push(0); }
      body.win.push(from, to);
      if (bone === B.head) { body.pivot.push(...world(neck)); body.axis.push(0, 1, 0); body.wave.push(how === 'seated' ? 0.14 : 0.42, 0.37, seed); }
      else if (horse && (bone === B.neck || bone === B.hhead)) { body.pivot.push(...world([0, 1.38, -0.62])); body.axis.push(...dir([1, 0, 0])); body.wave.push(0.07, 0.9, seed * 1.9); }
      else if (horse && bone === B.tail) { body.pivot.push(...world([0, 1.36, 0.86])); body.axis.push(...dir([0, 0.3, 1])); body.wave.push(0.22, 2.1, seed * 0.6); }
      else { body.pivot.push(0, 0, 0); body.axis.push(0, 1, 0); body.wave.push(0, 0, 0); }
    }
    for (let i = 0; i < b.idx.length; i += 3) {
      const a = keep[b.idx[i]!]!, c = keep[b.idx[i + 1]!]!, d = keep[b.idx[i + 2]!]!;
      if (a >= 0 && c >= 0 && d >= 0) body.idx.push(a, c, d);
    }
    /* the soft shadow under it, laid on the ground */
    const rx = horse ? 0.75 : 0.55, rz = horse ? 1.5 : 0.6, s0 = shade.pos.length / 3;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const wx = x + (u * rx * cs - v * rz * sn), wz = z + (u * rx * sn + v * rz * cs);
      shade.pos.push(wx, this.o.heightAt(wx, wz) + 0.05, wz); shade.nrm.push(0, 1, 0); shade.col.push(u, v, 0); shade.hatch.push(0); shade.win.push(from, to);
      shade.pivot.push(0, 0, 0); shade.axis.push(0, 1, 0); shade.wave.push(0, 0, 0);
    }
    shade.idx.push(s0, s0 + 2, s0 + 1, s0, s0 + 3, s0 + 2);
    return top;
  }

  /** Who stands on the ground at this minute. */
  at(minutes: number): Actor[] { return this.actors.filter((a) => minutes >= a.from && minutes < a.to); }

  /** The card of a headquarters' man at this minute: who he is, how he stands and by what record, what he wears part by part
   *  with the label of each detail, who is beside him. */
  summary(who: string, minutes: number): { title: string; rank: string; lines: { head: string; text: string; evidence?: Evidence; source?: string }[] } | null {
    const here = this.at(minutes).filter((a) => a.who === who), chief = here.find((a) => a.chief);
    if (!chief) return null;
    const ix = this.o.ix, person = chief.personId ? ix.people.get(chief.personId) : undefined;
    const src = (p?: Provenance): string | undefined => { if (!p) return undefined; const s = ix.provenance(p); return `${s.author_or_institution ? `${s.author_or_institution}. ` : ''}${s.title.split(' — ')[0]}. ${s.citation_detail} · ${s.certainty}`; };
    const lines: { head: string; text: string; evidence?: Evidence; source?: string }[] = [];
    lines.push({ head: chief.pose === 'mounted' ? 'Верхом' : chief.pose === 'seated' ? 'Сидит' : 'Пеший', text: chief.text, evidence: chief.evidence, source: src(chief.provenance) });
    lines.push({ head: 'Место', text: 'Фигура стоит в 32 м за точкой записи ставки, лицом к противнику: место в пределах погрешности записи — допущение.', evidence: 'reconstruction' });
    const PART: Record<string, string> = { coat: 'Мундир', waistcoat: 'Жилет и штаны', trousers: 'Панталоны', headgear: 'Головной убор', overcoat: 'Верхнее платье', sash: 'Шарф', orders: 'Ордена', hair: 'Волосы', build: 'Рост и сложение', horse: 'Конь', face: 'Лицо', other: 'При нём' };
    for (const q of person?.figure?.parts ?? []) lines.push({ head: PART[q.part] ?? 'Деталь', text: q.text, evidence: q.evidence, source: src(q.provenance) });
    if (!person?.figure) lines.push({ head: 'Облик', text: 'Описания облика с изданием и страницей в пакете нет: фигура не раскрашена.', evidence: 'reconstruction' });
    for (const a of here.filter((x) => !x.chief).filter((x, i, all) => all.findIndex((y) => y.name === x.name) === i)) lines.push({ head: `Рядом: ${a.name}`, text: a.text, evidence: a.evidence, source: src(a.provenance) });
    return { title: person?.name ?? who, rank: person?.rank ?? '', lines };
  }

  dispose(): void { for (const d of this.owned) d.dispose(); }
}

export const evidenceRu = (e: Evidence): string => EVIDENCE_RU[e];
