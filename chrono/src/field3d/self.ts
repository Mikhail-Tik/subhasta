/* field3d/self.ts — BOARD F-44: the viewer's own body where he stands in the ranks — his musket and his two hands on it.

   A man in close ranks has his musket at his side and does not see his hands while he looks ahead. One who waits leans on it: the
   butt on the ground before his right foot, both hands on the barrel under the muzzle, the bayonet standing up before him. That
   is the pose here («вольная стойка», a reconstruction: no source tells how a private of that battalion held his musket while he
   waited). It breathes; nothing else moves. The body's frame: x to the right, y up, −z ahead, the eye at the zero.

   The hands are the project's one pair (shared/hands.ts). Where the musket stands and how the hands lie on it is pure and tested
   (tests/self.test.ts). */
import * as THREE from 'three';
import { createHands, type HandPose, type Hands, type HandsData, inPlaceLight, type PlaceLight } from './shared/hands';

type V3 = readonly [number, number, number];
/** A long arm's own measures (field3d/musket.ts): the butt plate, the muzzle, which way the barrel's top faces. */
export interface Piece { butt: V3; muzzle: V3; up: V3 }
export interface Lean { butt: V3; muzzle: V3; right: HandPose; left: HandPose }

/** the fist: from the wrist to the middle of what it holds, along the fingers and out of the palm, m */
const GRIP_ALONG = 0.082, GRIP_OUT = 0.031;
/** where the butt stands before the eye's own point, m (−z is ahead), and how far the piece leans back to him, radians */
export const STANDS = -0.27, LEANS = 0.05;
/** how far to his right the piece stands, m: before the right breast, clear of what he looks at */
export const ASIDE = 0.17;
/** how far the fist is cocked on the staff, radians: the wrist under the knuckles */
const COCK = 0.4;

/** Leaning on the musket. `eye`: the eye over the ground, m; `length`: the piece from butt to muzzle; `t`: seconds (the breath).
 *  The butt stands before the right foot, the piece leans back to the breast; the right hand holds the barrel a hand's breadth under
 *  the muzzle, the left under the right, both with the thumb up. */
export function leaning(eye: number, length: number, t = 0): Lean {
  const breath = Math.sin(t * 1.15), sway = Math.sin(t * 0.37 + 1.3);
  /* (the knapsack of the man before him is two spans from his breast: the piece stands in between, nearer to himself) */
  const butt: V3 = [ASIDE + 0.02, -eye, STANDS], top: V3 = [ASIDE + 0.004 * sway, -eye + length * Math.cos(LEANS) + 0.004 * breath, STANDS + length * Math.sin(LEANS) + 0.003 * breath];
  const d = [top[0] - butt[0], top[1] - butt[1], top[2] - butt[2]] as const, n = Math.hypot(...d), u: V3 = [d[0] / n, d[1] / n, d[2] / n];
  const on = (below: number): V3 => [top[0] - u[0] * below, top[1] - u[1] * below, top[2] - u[2] * below];
  /* a hand that holds an upright staff from its own side: the palm to the staff, the fingers going round its far side, the thumb up. A fist
     does not hold a staff square: it lies aslant in the palm, so the wrist hangs under the fist (`COCK`) and the forearm comes up to it
     from the elbow at the side */
  const hold = (below: number, s: 1 | -1, o: { round: number; out: number; back: number }): HandPose => {
    const p = on(below), dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
    const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    /* the palm faces across to the staff, a little towards the body (`round`); square to the staff */
    const n0: V3 = [-Math.cos(o.round), 0, Math.sin(o.round)], k = dot(n0, u), n = unit([n0[0] - k * u[0], n0[1] - k * u[1], n0[2] - k * u[2]]);
    /* (reckoned as a right hand; the left is this in the mirror) */
    const f0 = cross(n, u), c = Math.cos(COCK), sn = Math.sin(COCK), f: V3 = [f0[0] * c + u[0] * sn, f0[1] * c + u[1] * sn, f0[2] * c + u[2] * sn];
    const m = (v: V3): V3 => [s * v[0], v[1], v[2]], F = m(f), N = m(n);
    const wrist: V3 = [p[0] - F[0] * GRIP_ALONG - N[0] * GRIP_OUT, p[1] - F[1] * GRIP_ALONG - N[1] * GRIP_OUT, p[2] - F[2] * GRIP_ALONG - N[2] * GRIP_OUT];
    return { wrist, fingers: F, palm: N, elbow: [wrist[0] + s * o.out, wrist[1] - 0.2, wrist[2] + o.back], curl: [0.62, 1.08, 1.12, 1.14, 1.16] };
  };
  return { butt, muzzle: top, right: hold(0.2, 1, { round: 0.3, out: 0.1, back: 0.15 }), left: hold(0.3, -1, { round: 0.7, out: 0.2, back: 0.1 }) };
}

/** Where a piece stands whose butt and muzzle are given, the top of its barrel turned to `facing`: the matrix that takes the piece's own
 *  frame to the body's. */
export function pieceAt(piece: Piece, butt: V3, muzzle: V3, facing: V3 = [0, 0, 1], out = new THREE.Matrix4()): THREE.Matrix4 {
  const b0 = new THREE.Vector3(...piece.butt), fm = new THREE.Vector3(...piece.muzzle).sub(b0).normalize();
  const um = new THREE.Vector3(...piece.up).addScaledVector(fm, -new THREE.Vector3(...piece.up).dot(fm)).normalize(), rm = new THREE.Vector3().crossVectors(fm, um);
  const b = new THREE.Vector3(...butt), ft = new THREE.Vector3(...muzzle).sub(b).normalize();
  const ut = new THREE.Vector3(...facing).addScaledVector(ft, -new THREE.Vector3(...facing).dot(ft)).normalize(), rt = new THREE.Vector3().crossVectors(ft, ut);
  const R = new THREE.Matrix4().makeBasis(rt, ut, ft).multiply(new THREE.Matrix4().makeBasis(rm, um, fm).transpose());
  const q = new THREE.Quaternion().setFromRotationMatrix(R);
  return out.compose(b.sub(b0.applyQuaternion(q)), q, new THREE.Vector3(1, 1, 1));
}

export interface SelfOptions {
  hands: HandsData; light: PlaceLight;
  /** the piece: its shape's geometry (the vertices' own colours) and its measures */
  musket: THREE.BufferGeometry; piece: Piece;
  /** the sleeve's cloth and the cuff's facing, as the dress of the men about him has them */
  cloth: number; cuff: number;
  /** the eye over the ground, m */
  eye: number;
}
/** The viewer's own musket and hands. The group goes with the eye's place and the body's bearing — not with the head: he turns his head and
 *  looks down at them. */
export class Self {
  readonly group = new THREE.Group();
  private readonly hands: Hands; private readonly arm: THREE.Mesh; private readonly wood: THREE.Material; private readonly length: number;
  constructor(private readonly o: SelfOptions) {
    this.group.name = 'Свои руки и ружьё';
    this.hands = createHands(o.hands, { light: o.light, cloth: o.cloth, cuff: o.cuff });
    this.wood = inPlaceLight(o.light, { colours: true, key: 'arms', gleam: true });
    /* the shape's colours are those the things of a ground are drawn by (things.ts: the colour itself, a quarter brighter, is what the light
       falls on); the people's material takes a colour through the screen's curve first — so they are put through it the other way here */
    const col = o.musket.getAttribute('color');
    for (let i = 0; i < col.count * 3; i++) (col.array as Float32Array)[i] = Math.min(1, (col.array as Float32Array)[i]! * 1.25) ** 2.2;
    col.needsUpdate = true;
    this.arm = new THREE.Mesh(o.musket, this.wood); this.arm.matrixAutoUpdate = false; this.arm.frustumCulled = false;
    this.length = new THREE.Vector3(...o.piece.muzzle).distanceTo(new THREE.Vector3(...o.piece.butt));
    this.group.add(this.hands.group, this.arm);
  }
  /** `eye`: where the eye is; `bearing`: the compass bearing the body faces, degrees; `ground`: the land's height under him; `t`: seconds. */
  update(eye: THREE.Vector3, bearing: number, ground: number, t: number): void {
    this.group.position.copy(eye); this.group.rotation.set(0, (-bearing * Math.PI) / 180, 0);
    const pose = leaning(eye.y - ground, this.length, t);
    pieceAt(this.o.piece, pose.butt, pose.muzzle, [0, 0, 1], this.arm.matrix); this.arm.matrixWorldNeedsUpdate = true;
    this.hands.set('right', pose.right); this.hands.set('left', pose.left);
  }
  dispose(): void { this.hands.dispose(); this.wood.dispose(); this.o.musket.dispose(); this.group.removeFromParent(); }
}
