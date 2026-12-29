import * as T from 'three';
import type { Files, Part, Pose } from './load';
import type { finishes } from './finish';

/* His arms. The hand is told from the wrist: the fingers hang down −y, the arm goes up +y. A pose is fifteen turns; a grip says where
   in the hand the held thing sits. The shoulder is fixed to the body, the elbow falls where two bones let it. */
const FORE = .262, UPPER = .30, UP = new T.Vector3(0, 1, 0);
const smooth = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };

export interface Aim { at: T.Vector3; turn: T.Quaternion }
interface Hold { turns: T.Quaternion[]; grip: T.Matrix4 }

export class Arm {
  readonly hand = new T.Group();
  private readonly sleeve = new T.Group();
  /** the arm drawn or not (down from the globe: not while the eyes are still under the ceiling, board A-39) */
  show(on: boolean): void { this.hand.visible = this.sleeve.visible = on; }
  private readonly bones = Array.from({ length: 17 }, () => new T.Matrix4());
  private readonly upper = new T.Matrix4();
  private readonly joints: T.Vector3[];
  private readonly poses: Record<string, Hold> = {};
  private readonly now: T.Quaternion[];
  private from: T.Quaternion[]; private to: Hold; private turned = 1;
  /** the grip in use, eased from one hold to the next */
  readonly grip = new T.Matrix4();
  private readonly a = new T.Vector3(); private readonly b = new T.Vector3(); private readonly c = new T.Vector3();
  private readonly q = new T.Quaternion(); private readonly m = new T.Matrix4(); private readonly k = new T.Matrix4(); private readonly one = new T.Vector3(1, 1, 1);
  /** four balls along the forearm and three in the hand, for its shade */
  readonly balls: T.Vector4[] = Array.from({ length: 6 }, () => new T.Vector4());
  /** how much of the sleeve there is past the elbow */
  private rest = .2;
  /** how far the shoulder has leant after the hand */
  readonly lean = new T.Vector3();

  constructor(readonly side: 'L' | 'R', files: Files, f: ReturnType<typeof finishes>, scene: T.Scene, mine: T.Vector2) {
    this.joints = files.rig.joints[side].map((p) => new T.Vector3(p[0], p[1], p[2]));
    for (const [name, p] of Object.entries(files.rig.poses[side])) this.poses[name] = this.read(p);
    this.to = this.poses.rest!;
    this.now = this.to.turns.map((q) => q.clone());
    this.from = this.now.map((q) => q.clone());
    this.grip.copy(this.to.grip);
    for (const p of files.moving) {
      if (p.item === 'hand' + side) this.hand.add(this.mesh(f.live(p, mine, { bones: { value: this.bones } }, { SKIN: '' }), p));
      if (p.item === 'sleeve' + side && p.kind === 'solid') this.rest = (p.geometry.userData.lo as T.Vector3).y + (p.geometry.userData.span as T.Vector3).y - FORE;
      if (p.item === 'sleeve' + side) this.sleeve.add(this.mesh(f.live(p, mine, { upper: { value: this.upper }, elbow: { value: FORE } }, { SLEEVE: '' }), p));
    }
    this.hand.matrixAutoUpdate = this.sleeve.matrixAutoUpdate = false;
    scene.add(this.hand, this.sleeve);
  }
  private mesh(m: T.Material, p: Part): T.Mesh { const x = new T.Mesh(p.geometry, m); x.frustumCulled = false; return x; }
  private read(p: Pose): Hold {
    const grip = new T.Matrix4();
    if (p.at && p.turn) grip.compose(new T.Vector3(p.at[0], p.at[1], p.at[2]), new T.Quaternion(p.turn[0], p.turn[1], p.turn[2], p.turn[3]), new T.Vector3(1, 1, 1));
    else grip.setPosition((this.side === 'L' ? -1 : 1) * .03, -.13, .05);
    return { turns: p.turns.map((t) => new T.Quaternion().setFromEuler(new T.Euler(t[0], t[1], t[2], 'YXZ'))), grip };
  }
  has(name: string): boolean { return name in this.poses; }
  /** the fingers go over to another hold; `at` once, without the way there */
  pose(name: string, at = false): void {
    const to = this.poses[name]!;
    if (to === this.to && !at) return;
    this.from = this.now.map((q) => q.clone());
    this.to = to; this.turned = at ? 1 : 0;
  }
  /** the grip belonging to a hold, in the hand */
  gripOf(name: string): T.Matrix4 { return this.poses[name]!.grip; }

  /** the hand stands at `aim`, the shoulder at `shoulder`; `out` is the side the elbow leans to */
  set(aim: Aim, shoulder: T.Vector3, out: T.Vector3, dt: number): void {
    if (this.turned < 1) this.turned = Math.min(1, this.turned + dt / .26);
    const t = smooth(this.turned);
    for (let i = 0; i < 15; i++) this.now[i]!.slerpQuaternions(this.from[i]!, this.to.turns[i]!, t);
    this.hand.matrix.compose(aim.at, aim.turn, this.one);
    this.hand.matrixWorldNeedsUpdate = true;
    /* the elbow */
    const W = aim.at, S = this.a.copy(shoulder), d = this.b.copy(W).sub(S);
    let L = d.length();
    const most = FORE + UPPER - .012;
    if (L > most) { this.lean.copy(d).multiplyScalar(1 - most / L); S.add(this.lean); d.copy(W).sub(S); L = most; } else this.lean.set(0, 0, 0);
    d.normalize();
    const x = (UPPER * UPPER - FORE * FORE + L * L) / (2 * L), h = Math.sqrt(Math.max(1e-5, UPPER * UPPER - x * x));
    const pole = this.c.copy(out).addScaledVector(d, -out.dot(d)).normalize();
    const E = pole.multiplyScalar(h).addScaledVector(d, x).add(S);
    /* the body bends after a far reach, but the sleeve still comes from the shoulder itself, behind the eye */
    const axis = E.clone().sub(W).normalize(), bone = shoulder.clone().sub(E), long = Math.max(1, (bone.length() + .06) / this.rest);
    bone.normalize();
    /* the forearm's own turn: the hand's, swung over to where the elbow is */
    const up = UP.clone().applyQuaternion(aim.turn);
    this.q.setFromUnitVectors(up, axis);
    const inHand = aim.turn.clone().invert().multiply(this.q).multiply(aim.turn);
    this.bones[0]!.identity();
    this.bones[16]!.makeRotationFromQuaternion(inHand);
    const j = this.joints, m = this.m, k = this.k;
    for (let f = 0; f < 5; f++) {
      m.identity();
      for (let i = 0; i < 3; i++) {
        const n = f * 3 + i, p = j[n]!, o = i ? j[n - 1]! : null;
        k.makeRotationFromQuaternion(this.now[n]!);
        k.setPosition(p.x - (o?.x ?? 0), p.y - (o?.y ?? 0), p.z - (o?.z ?? 0));
        m.multiply(k);
        this.bones[n + 1]!.copy(m).multiply(k.makeTranslation(-p.x, -p.y, -p.z));
      }
    }
    /* the sleeve lies along the forearm, its top side up; past the elbow it follows the upper arm */
    const top = UP.clone().addScaledVector(axis, -axis.y);
    if (top.lengthSq() < 1e-3) top.copy(out);
    top.normalize();
    const z = top.negate(), xx = new T.Vector3().crossVectors(axis, z);
    const s = this.sleeve.matrix.makeBasis(xx, axis, z).setPosition(W);
    this.sleeve.matrixWorldNeedsUpdate = true;
    const inv = s.clone().invert(), away = bone.clone().transformDirection(inv);
    this.q.setFromUnitVectors(UP, away);
    /* stretched a little past the elbow, so that its open end stays behind the eye */
    this.upper.makeTranslation(0, FORE, 0).multiply(k.makeRotationFromQuaternion(this.q)).multiply(k.makeScale(1, long, 1)).multiply(k.makeTranslation(0, -FORE, 0));
    const b = this.balls, palm = new T.Vector3(0, -.055, 0).applyMatrix4(this.hand.matrix), tip = new T.Vector3((this.side === 'L' ? -1 : 1) * .025, -.12, .03).applyMatrix4(this.hand.matrix);
    b[0]!.set(palm.x, palm.y, palm.z, .040); b[1]!.set(tip.x, tip.y, tip.z, .028);
    for (let i = 0; i < 4; i++) { const r = .03 + i * .085; b[i + 2]!.set(W.x + axis.x * r, W.y + axis.y * r, W.z + axis.z * r, .046 + i * .006); }
  }
  /** where a thing sits when it is held in `name` and the hand stands as it does */
  held(name: string, out: T.Matrix4): T.Matrix4 { return out.multiplyMatrices(this.hand.matrix, this.poses[name]!.grip); }
  /** the hand's place for a thing at `thing` held in `name` */
  aimFor(name: string, thing: T.Matrix4, out: Aim): Aim {
    this.m.copy(this.poses[name]!.grip).invert().premultiply(thing);
    this.m.decompose(out.at, out.turn, this.c);
    return out;
  }
}

/** a way from where the hand is to where it goes: eased, and lifted over what lies between */
export class Way {
  private readonly a = new T.Vector3(); private readonly qa = new T.Quaternion();
  private t = 1; private secs = 1; private rise = 0; private done: (() => void) | null = null;
  private goal: ((out: Aim) => void) | null = null;
  readonly now: Aim = { at: new T.Vector3(), turn: new T.Quaternion() };
  private readonly g: Aim = { at: new T.Vector3(), turn: new T.Quaternion() };
  private readonly v = new T.Vector3();
  get busy(): boolean { return this.t < 1; }
  /** the greatest speed of following, metres in a second */
  most = 1.3;
  /** speed of the hand, metres in a second */
  speed = 0;
  go(goal: (out: Aim) => void, secs: number, rise = .05, done: (() => void) | null = null): void {
    this.a.copy(this.now.at); this.qa.copy(this.now.turn);
    this.goal = goal; this.secs = secs; this.rise = rise; this.t = 0; this.done = done;
  }
  /** follow without a journey, softly */
  follow(goal: (out: Aim) => void): void { if (this.t >= 1) this.goal = goal; }
  step(dt: number, soft = 11): void {
    if (!this.goal) return;
    this.goal(this.g);
    this.v.copy(this.now.at);
    if (this.t < 1) {
      this.t = Math.min(1, this.t + dt / this.secs);
      const k = smooth(this.t);
      this.now.at.lerpVectors(this.a, this.g.at, k);
      this.now.at.y += this.rise * 4 * k * (1 - k);
      this.now.turn.slerpQuaternions(this.qa, this.g.turn, k);
      if (this.t >= 1) { const d = this.done; this.done = null; d?.(); }
    } else {
      const k = 1 - Math.exp(-dt * soft);
      /* a hand has weight: it gathers speed, and has a greatest one */
      const way = this.g.at.clone().sub(this.now.at).multiplyScalar(k), step = Math.min(this.most, this.speed + 13 * dt + .05) * dt;
      this.now.at.add(way.clampLength(0, step)); this.now.turn.slerp(this.g.turn, k);
    }
    this.speed = dt > 0 ? this.v.distanceTo(this.now.at) / dt : 0;
  }
}
