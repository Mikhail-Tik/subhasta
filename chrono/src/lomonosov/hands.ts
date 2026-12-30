import * as T from 'three';
import type { Files, Part, Pose } from './load';
import type { finishes } from './finish';

/* His arms. The hand is told from the wrist: the fingers hang down −y, the arm goes up +y. A pose is fifteen turns; a grip says where
   in the hand the held thing sits. The shoulder is fixed to the body, the elbow falls where two bones let it. */
const FORE = .262, UPPER = .30, UP = new T.Vector3(0, 1, 0), FLEX = new T.Vector3(0, 0, 1);
const smooth = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };

/** where on this hand the nails sit and the joints fold, found on its own shape: each nail's middle and half width, the way it points, the way it looks */
function marks(p: Part, joints: readonly T.Vector3[], side: 'L' | 'R'): Record<string, T.IUniform> {
  const s = side === 'L' ? -1 : 1, g = p.geometry, at = g.getAttribute('position'), { lo, span } = g.userData as { lo: T.Vector3; span: T.Vector3 }, v = new T.Vector3();
  const spot: T.Vector4[] = [], way: T.Vector3[] = [], face: T.Vector3[] = [], fold: T.Vector4[] = [];
  for (let f = 0; f < 5; f++) {
    const [a, b, c] = [0, 1, 2].map((i) => joints[f * 3 + i]!) as [T.Vector3, T.Vector3, T.Vector3], y = c.clone().sub(b).normalize();
    /* the back of a finger; the thumb stands across the others and shows its nail up and outward */
    const z = f ? new T.Vector3(-s, 0, 0) : new T.Vector3(-s * .55, .0, .85); z.addScaledVector(y, -z.dot(y)).normalize(); if (!f) z.applyAxisAngle(y, -s * .52); const x = new T.Vector3().crossVectors(y, z);
    let end = 0; const last: T.Vector3[] = [];
    for (let i = 0; i < at.count; i++) { v.set(at.getX(i), at.getY(i), at.getZ(i)).multiply(span).add(lo).sub(c); const l = v.dot(y); if (l > .002 && v.clone().addScaledVector(y, -l).length() < .0125) { end = Math.max(end, l); last.push(v.clone()); } }
    const ring = last.filter((q) => Math.abs(q.dot(y) - end * .62) < .0035), mid = ring.reduce((q, r) => q.add(r), new T.Vector3()).divideScalar(Math.max(1, ring.length)), half = Math.max(.004, ...ring.map((q) => Math.abs(q.clone().sub(mid).dot(x)))), top = Math.max(.003, ...ring.map((q) => q.clone().sub(mid).dot(z)));
    spot.push(new T.Vector4().set(...c.clone().add(mid).addScaledVector(y, end * .62 - mid.dot(y)).addScaledVector(z, top * .8).toArray(), half * .74)); way.push(y); face.push(z);
    fold.push(new T.Vector4(b.x, b.y, b.z, f ? 1 : .7), new T.Vector4(c.x, c.y, c.z, .7), new T.Vector4(a.x, a.y, a.z, f ? .55 : 0));
  }
  return { spot: { value: spot }, way: { value: way }, face: { value: face }, fold: { value: fold } };
}

export interface Aim { at: T.Vector3; turn: T.Quaternion }
interface Hold { turns: T.Quaternion[]; grip: T.Matrix4; /** the same fingers opened round the thing, before they close on it */ open?: T.Quaternion[] }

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
  private from: T.Quaternion[]; private to: Hold;
  /** each finger's own way: how far it has opened, how far it has closed; the forefinger and the thumb come first, the little finger last */
  private readonly wide = [1, 1, 1, 1, 1]; private readonly shut = [1, 1, 1, 1, 1]; private since = 9; private letting = false;
  /** how the hand hangs in time: the cloth swings after it */
  private readonly was = new T.Vector3(); private readonly speed = new T.Vector3(); private readonly swing = new T.Vector3(); private readonly swung = new T.Vector3(); private clock = 0;
  private readonly sway = { value: new T.Vector3() };
  /** the elbow of the last picture, and where it was reached from */
  readonly elbow = new T.Vector3();
  /** the farthest the wrist goes from the shoulder before the body bends after it: the elbow stays bent */
  reach = FORE + UPPER - .012;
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
    /* at rest the hand lies loose on its finger-tips, none of them in the stone: the fingers long and apart, the little one bent most, the thumb away; the two hands not alike */
    { const s = side === 'L' ? -1 : 1, k = side === 'L' ? 0 : .05; this.poses.rest = { turns: this.fingers([[.12, s * .05, s * (-.43 + k)], [.04, s * .04, s * -.10], [.06, 0, s * -.06],
      [.095, 0, s * (-.03 + k)], [0, 0, s * -.16], [0, 0, s * -.34], [.030, 0, s * .04], [0, 0, s * (-.12 + k)], [0, 0, s * -.32], [-.045, 0, s * (.08 + k)], [0, 0, s * -.05], [0, 0, s * -.28], [-.140, 0, s * .12], [0, 0, s * (.02 + k)], [0, 0, s * -.24]]).turns, grip: this.poses.rest!.grip }; }
    /* writing, the hand rides on the paper: the two last fingers are drawn in under it, not through it */
    { const p = files.rig.poses[side].pinch, h = this.poses.pinch; if (p && h) this.poses.quill = { ...h, ...this.fingers(p.turns.map((v, i) => { const more = ({ 6: .10, 9: .30, 10: .10, 12: .22, 13: .20 } as Record<number, number>)[i] ?? 0; return [v[0]!, v[1]!, v[2]! + (side === 'L' ? -1 : 1) * more]; })) }; }
    this.to = this.poses.rest!;
    this.now = this.to.turns.map((q) => q.clone());
    this.from = this.now.map((q) => q.clone());
    this.grip.copy(this.to.grip);
    for (const p of files.moving) {
      if (p.item === 'hand' + side) this.hand.add(this.mesh(f.live(p, mine, { bones: { value: this.bones }, ...marks(p, this.joints, side) }, { SKIN: '' }), p));
      if (p.item === 'sleeve' + side && p.kind === 'solid') this.rest = (p.geometry.userData.lo as T.Vector3).y + (p.geometry.userData.span as T.Vector3).y - FORE;
      if (p.item === 'sleeve' + side) this.sleeve.add(this.mesh(f.live(p, mine, { upper: { value: this.upper }, elbow: { value: FORE }, sway: this.sway }, { SLEEVE: '' }), p));
    }
    this.hand.matrixAutoUpdate = this.sleeve.matrixAutoUpdate = false;
    scene.add(this.hand, this.sleeve);
  }
  private mesh(m: T.Material, p: Part): T.Mesh { const x = new T.Mesh(p.geometry, m); x.frustumCulled = false; return x; }
  private read(p: Pose): Hold {
    const grip = new T.Matrix4();
    if (p.at && p.turn) grip.compose(new T.Vector3(p.at[0], p.at[1], p.at[2]), new T.Quaternion(p.turn[0], p.turn[1], p.turn[2], p.turn[3]), new T.Vector3(1, 1, 1));
    else grip.setPosition((this.side === 'L' ? -1 : 1) * .03, -.13, .05);
    return { ...this.fingers(p.turns), grip, ...(p.at ? {} : { open: undefined as never }) };
  }
  /** the turns of the fingers, and the same hand a third open: the thumb away, the fingers longer */
  private fingers(t: number[][]): { turns: T.Quaternion[]; open: T.Quaternion[] } {
    const q = (x: number, y: number, z: number): T.Quaternion => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ')), s = this.side === 'L' ? -1 : 1;
    return {
      turns: t.map((v) => q(v[0]!, v[1]!, v[2]!)),
      open: t.map((v, i) => i < 3 ? q(v[0]! + (i ? -.04 : .10), v[1]!, v[2]! * .45) : q(v[0]!, v[1]!, v[2]! * [.50, .52, .55][i % 3]! + s * -.02)),
    };
  }
  /** a hold of its own for a round thing of this radius, taken by its side: every finger bends until it lies on it */
  wrap(name: string, radius: number, low = -.086): void {
    const s = this.side === 'L' ? -1 : 1, thick = [.0125, .0105, .0095], c = new T.Vector2(s * (radius + .0165), low), turns: number[][] = [];
    /* the thumb goes round the other side, a little lower than the forefinger */
    const k = Math.min(1, Math.max(0, (radius - .02) / .03));
    turns.push([.50 + .16 * k, s * -.10, s * (.62 - .30 * k)], [.10, s * .05, s * (.26 - .06 * k)], [.12, 0, s * (.24 - .06 * k)]);
    for (let f = 1; f < 5; f++) {
      const j = [0, 1, 2].map((i) => this.joints[f * 3 + i]!), long = [j[1]!.distanceTo(j[0]!), j[2]!.distanceTo(j[1]!), .024], rest = [j[1]!.clone().sub(j[0]!), j[2]!.clone().sub(j[1]!), j[2]!.clone().sub(j[1]!)].map((v) => Math.atan2(v.x * s, -v.y));
      const p = new T.Vector2(j[0]!.x, j[0]!.y); let bent = 0;
      for (let i = 0; i < 3; i++) {
        let a = 0;
        /* bend until the middle of the bone would sink into the thing */
        for (; a < 1.5; a += .01) {
          const w = rest[i]! + bent + a, q = new T.Vector2(p.x + s * Math.sin(w) * long[i]! * .62, p.y - Math.cos(w) * long[i]! * .62);
          if (q.distanceTo(c) < radius + thick[i]!) break;
        }
        a = Math.max(0, a - .01); bent += a;
        const w = rest[i]! + bent; p.x += s * Math.sin(w) * long[i]!; p.y -= Math.cos(w) * long[i]!;
        turns.push([i ? 0 : [.05, .01, -.05, -.12][f - 1]!, 0, s * a]);
      }
    }
    const y = new T.Vector3(0, 0, 1), x = new T.Vector3(-s, 0, 0), z = new T.Vector3().crossVectors(x, y);
    this.poses[name] = { ...this.fingers(turns), grip: new T.Matrix4().makeBasis(x, y, z).setPosition(c.x, c.y, .004) };
  }
  /** the hand's place on a round thing: its middle, its own way up, and the arm coming from where the elbow is */
  aimRound(name: string, at: T.Vector3, axis: T.Vector3, from: T.Vector3, out: Aim): Aim {
    const y = axis.clone().normalize(), u = from.clone().sub(at); u.addScaledVector(y, -u.dot(y)).normalize();
    const z = u.multiplyScalar(this.side === 'L' ? -1 : 1), x = new T.Vector3().crossVectors(y, z);
    return this.aimFor(name, new T.Matrix4().makeBasis(x, y, z).setPosition(at), out);
  }
  /** where the elbow comes to for a wrist there: two bones, and the side it leans to */
  private bend(W: T.Vector3, shoulder: T.Vector3, out: T.Vector3, E: T.Vector3): number {
    const d = this.b.copy(W).sub(shoulder), L = Math.min(d.length(), FORE + UPPER - .012); d.normalize();
    const x = (UPPER * UPPER - FORE * FORE + L * L) / (2 * L), h = Math.sqrt(Math.max(1e-5, UPPER * UPPER - x * x));
    E.copy(this.c.copy(out).addScaledVector(d, -out.dot(d)).normalize()).multiplyScalar(h).addScaledVector(d, x).add(shoulder);
    return L;
  }
  has(name: string): boolean { return name in this.poses; }
  /** the fingers go over to another hold; `at` once, without the way there */
  pose(name: string, at = false): void {
    const to = this.poses[name]!;
    if (to === this.to && !at) return;
    this.from = this.now.map((q) => q.clone());
    /* let go: the fingers open round the thing first, and only then hang */
    this.letting = !!this.to.open && !to.open && !at; this.last = this.to;
    this.to = to; this.since = at ? 9 : 0; this.wide.fill(at ? 1 : 0); this.shut.fill(at ? 1 : 0);
  }
  private last: Hold | null = null;
  /** the fingers at this moment: `near` 0 to 1 is the hand's way to the thing */
  private grasp(near: number, dt: number): void {
    this.since += dt;
    const { to, from } = this, order = [1, 0, 2, 3, 4];
    for (let f = 0; f < 5; f++) {
      const late = order[f]!;
      if (to.open) {
        /* widest at two thirds of the way, nearly closed at the touch, and then one after another they press */
        this.wide[f] = Math.max(this.wide[f]!, Math.min(1, near / (.58 + .03 * late)));
        const come = Math.min(.62, Math.max(0, (near - .74 - .015 * late) / .26) * .62);
        if (near >= 1) this.shut[f] = Math.min(1, this.shut[f]! + dt * (this.since > late * .035 ? 1 : 0) / .17); else this.shut[f] = Math.max(this.shut[f]!, come);
        const a = smooth(this.wide[f]!), b = smooth(this.shut[f]!);
        for (let i = f * 3; i < f * 3 + 3; i++) this.now[i]!.slerpQuaternions(from[i]!, to.open[i]!, a).slerp(to.turns[i]!, b);
      } else {
        const t0 = (4 - late) * .022, o = this.letting ? smooth((this.since - t0) / .17) : 0, a = smooth((this.since - t0 - (this.letting ? .13 : 0)) / .46);
        for (let i = f * 3; i < f * 3 + 3; i++) { this.now[i]!.copy(from[i]!); if (this.letting) this.now[i]!.slerp(this.last!.open![i]!, o); this.now[i]!.slerp(to.turns[i]!, a); }
        /* at rest they are never quite still, and never together */
        const w = a * (.030 * Math.sin(this.clock * (.61 + f * .13) + f * 1.9) + .022 * Math.sin(this.clock * (1.07 - f * .09) + f * 4.1 + (this.side === 'L' ? 2 : 0)));
        for (let i = f * 3 + (f ? 0 : 1); i < f * 3 + 3; i++) this.now[i]!.multiply(this.q.setFromAxisAngle(FLEX, w * (i % 3 ? .8 : 1)));
      }
    }
  }
  /** the grip belonging to a hold, in the hand */
  gripOf(name: string): T.Matrix4 { return this.poses[name]!.grip; }

  private arrived = 1;
  /** the hand stands at `aim`, the shoulder at `shoulder`; `out` is the side the elbow leans to */
  set(aim: Aim, shoulder: T.Vector3, out: T.Vector3, dt: number, near = 1): void {
    this.clock += dt;
    if (near >= 1 && this.arrived < 1) this.since = 0;
    this.arrived = near;
    this.grasp(near, dt);
    this.hand.matrix.compose(aim.at, aim.turn, this.one);
    this.hand.matrixWorldNeedsUpdate = true;
    /* the elbow */
    const W = aim.at, S = this.a.copy(shoulder), d = this.b.copy(W).sub(S), L = d.length();
    if (L > this.reach) { this.lean.copy(d).multiplyScalar(1 - this.reach / L); S.add(this.lean); } else this.lean.set(0, 0, 0);
    const E = new T.Vector3(); this.bend(W, S, out, E); this.elbow.copy(E);
    /* the body bends after a far reach, but the sleeve still comes from the shoulder itself, behind the eye */
    const axis = E.clone().sub(W).normalize(), bone = shoulder.clone().addScaledVector(this.lean, .5).sub(E), long = Math.max(1, (bone.length() + .06) / this.rest);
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
    /* the cloth is heavier below the arm and comes after it when it starts and when it stops */
    if (dt > 0) {
      const v = this.a.copy(W).sub(this.was).divideScalar(dt); if (v.length() > 6) v.set(0, 0, 0);
      this.was.copy(W); const pull = v.clone().sub(this.speed).multiplyScalar(-1 / Math.max(dt, .004)); this.speed.copy(v);
      this.swung.addScaledVector(this.swing, -170 * dt).addScaledVector(pull.clampLength(0, 9), .26 * dt).multiplyScalar(Math.exp(-7 * dt)); this.swing.addScaledVector(this.swung, dt).clampLength(0, .028);
    }
    const inv = s.clone().invert(), away = bone.clone().transformDirection(inv);
    this.q.setFromUnitVectors(UP, away);
    this.sway.value.copy(this.swing).add(new T.Vector3(0, -.013, 0)); { const l = this.sway.value.length(); this.sway.value.transformDirection(inv).multiplyScalar(l); }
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

/** a way from where the hand is to where it goes. A living hand gathers speed fast and spends it slowly, stops a little short and
    corrects itself; its path is a bow, not a line, and the wrist turns on the way, not after it */
export class Way {
  private readonly a = new T.Vector3(); private readonly qa = new T.Quaternion(); private readonly v0 = new T.Vector3();
  private t = 1; private secs = 1; private rise = 0; private done: (() => void) | null = null; private down = 0; private touch: ((speed: number) => void) | null = null; private stay = 0;
  private goal: ((out: Aim) => void) | null = null;
  readonly now: Aim = { at: new T.Vector3(), turn: new T.Quaternion() };
  private readonly g: Aim = { at: new T.Vector3(), turn: new T.Quaternion() };
  private readonly v = new T.Vector3(); private readonly w = new T.Vector3(); private readonly q = new T.Quaternion();
  constructor(/** which way the elbow leans, and the bow of the path with it: −1 the left hand, 1 the right */ private readonly side = 0) {}
  get busy(): boolean { return this.t < 1; }
  /** 0 to 1: how much of the way is behind */
  get near(): number { return this.t; }
  /** the greatest speed of following, metres in a second */
  most = 1.3;
  /** 0 to 1: what is held has weight; the hand starts later with it and swings past a little */
  heavy = 0;
  /** speed of the hand, metres in a second */
  speed = 0;
  /** stands so long before the next way or the next following: the fingers close, or let go */
  hold(secs: number): void { this.stay = secs; }
  /** `touch` is told the moment the hand comes to the thing (four millimetres from its end the skin is on it), and how fast it comes, metres in a second:
   *  what sounds then sounds with the touch, not after it. `down`: a thing is set on the stone from so high, straight down, and meets it with a small speed of its own */
  go(goal: (out: Aim) => void, secs: number, rise = .05, done: (() => void) | null = null, touch: ((speed: number) => void) | null = null, down = 0): void {
    this.a.copy(this.now.at); this.qa.copy(this.now.turn); this.v0.copy(this.v).multiplyScalar(secs).clampLength(0, .25);
    this.goal = goal; this.secs = secs; this.rise = rise; this.t = 0; this.done = done; this.touch = touch; this.down = down;
  }
  /** follow without a journey, softly */
  follow(goal: (out: Aim) => void): void { if (this.t >= 1) this.goal = goal; }
  step(dt: number, soft = 11): void {
    if (!this.goal) return;
    const was = this.q0.copy(this.now.at);
    if (this.stay > 0) { this.stay -= dt; this.v.multiplyScalar(Math.exp(-dt * 16)); this.now.at.addScaledVector(this.v, dt); this.a.copy(this.now.at); this.speed = this.v.length(); return; }
    this.goal(this.g);
    if (this.t < 1) {
      this.t = Math.min(1, this.t + dt / this.secs);
      const t = this.t, k = .955 * smooth(Math.pow(t / .84, .86)) + .045 * smooth((t - .60) / .40), m = 4 * k * (1 - k);
      const way = this.b.copy(this.g.at).sub(this.a), long = Math.hypot(way.x, way.z);
      this.now.at.copy(this.a).addScaledVector(way, k).addScaledVector(this.v0, t * Math.pow(1 - t, 3));
      /* the bow: higher in the first half, out to the side of its own elbow */
      this.now.at.y += this.rise * m * (1.18 - .36 * k);
      if (this.down > 0) { const c = Math.max(0, (t - .64) / .36); this.now.at.y += this.down * smooth(t / .6) * (1 - c * c * (1.6 - .6 * c)); }
      if (this.side && long > .05) { const o = this.side * Math.min(.045, long * .13) * m / long; this.now.at.x += -way.z * o; this.now.at.z += way.x * o; }
      this.now.turn.slerpQuaternions(this.qa, this.g.turn, smooth((t - .04) / .82));
      if (dt > 0) this.v.copy(this.now.at).sub(was).divideScalar(dt);
      if (this.touch && (this.t >= 1 || t > .5 && this.now.at.distanceTo(this.g.at) < (this.down > 0 ? .0010 : .004))) { const f = this.touch; this.touch = null; f(this.v.length()); }
      if (this.t >= 1) { this.w.set(0, 0, 0); const d = this.done; this.done = null; d?.(); }
    } else if (dt > 0) {
      /* a hand has weight: a spring with a greatest pull and a greatest speed */
      const o = soft * (1 - .32 * this.heavy), z = 1 - .16 * this.heavy;
      const pull = this.b.copy(this.g.at).sub(this.now.at).multiplyScalar(o * o).addScaledVector(this.v, -2 * z * o).clampLength(0, 26 - 10 * this.heavy);
      this.v.addScaledVector(pull, dt).clampLength(0, this.most); this.now.at.addScaledVector(this.v, dt);
      const q = this.q.copy(this.now.turn).invert().premultiply(this.g.turn); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      const l = Math.hypot(q.x, q.y, q.z), a = l > 1e-6 ? 2 * Math.atan2(l, q.w) / l : 0;
      this.w.multiplyScalar(1 - Math.min(1, 2 * z * o * dt)).addScaledVector(this.b.set(q.x, q.y, q.z), a * o * o * dt);
      const r = this.w.length() * dt; if (r > 1e-7) this.now.turn.premultiply(q.setFromAxisAngle(this.b.copy(this.w).normalize(), r)).normalize();
    }
    this.speed = this.v.length();
  }
  private readonly q0 = new T.Vector3(); private readonly b = new T.Vector3();
}
