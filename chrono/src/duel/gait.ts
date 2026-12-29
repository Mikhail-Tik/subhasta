import * as T from 'three';

/* How they walk in this snow. Nothing slides: a foot stands where it was put until it is pulled out, and the body goes over it first. A walker
   is a list of steps in time; his whole posture at any moment follows from the steps about that moment, so a recording and a live view agree. */
const J = ['pelvis', 'chest', 'neck', 'shoulderL', 'elbowL', 'wristL', 'shoulderR', 'elbowR', 'wristR', 'hipL', 'kneeL', 'ankleL', 'hipR', 'kneeR', 'ankleR'] as const;
export type Joints = Record<(typeof J)[number], number[]>;
/** the order the weights in place.bin count by (tools/duel/rig.py) */
export const BONES = ['pelvis', 'chest', 'head', 'upperL', 'foreL', 'handL', 'upperR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'kneeL', 'kneeR', 'lateL', 'lateR'] as const;
type Bone = (typeof BONES)[number];

export const sm = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const RAD = Math.PI / 180, UP = new T.Vector3(0, 1, 0);

/** an ankle's place, the turn of the foot from how he was set, the height of the bed it stands on, how deep that is */
export interface Foot { x: number; z: number; yaw: number; y: number; deep: number }
export interface Step { /** when he made up his mind to it: nothing of it is seen before */ born: number; at: number; long: number; left: boolean; from: Foot; to: Foot; lift: number; hard: number }
/** what the snow feels: a boot torn out or stamped in */
export interface Beat { t: number; x: number; y: number; z: number; stamp: boolean; hard: number; deep: number; yaw: number; /** how far round it starts, metres */ wide?: number }
/** where he looks beyond his work, degrees: the breast's turn, the head's on top of it, and up */
export interface Look { chest: number; head: number; up: number }
/** a hand that has something to do: a place in the frame of his head or his breast (to his left, up, ahead; metres from the middle of the eyes or
    from the pit of the throat), which way the fingers and the palm look there, how far the elbow stands out; k 0…1 how much */
export interface Reach { of: 'head' | 'chest'; at: readonly [number, number, number]; fingers: readonly [number, number, number]; palm: readonly [number, number, number]; out: number; k: number }

/** a boot on its way, u 0…1 -> how far over, how high, the toe's dip. `r`: 0 on a trodden way, 1 to the knee in whole snow. There it is no swing:
    the heel peels, the snow holds it, it is drawn out slowly, carried over at a man's pace for such snow, breaks the crust and goes on sinking,
    slower and slower as the snow under it packs */
export function boot(u: number, r = 1): { over: number; high: number; dip: number } {
  const free = sm(.26 - .06 * r, .46 + .02 * r, u), x = Math.min(1, Math.max(0, (u - .60 - .02 * r) / (.13 + .13 * r))), fall = r * x ** 1.5 * (2.5 - 1.5 * x) + (1 - r) * x * x;
  return {
    over: sm(.20 - .05 * r, .72, u),
    high: Math.max(0, .10 * sm(.05, .27, u) + .90 * free - fall),
    dip: 26 * sm(.02, .24, u) * (1 - sm(.36, .54, u)) - 9 * sm(.46, .60, u) * (1 - sm(.64, .74, u)),
  };
}
const rough = (s: Step): number => sm(.05, .25, Math.max(s.from.deep, s.to.deep));
/** when in a step the sole meets its bed: in whole snow it is a while before it stands */
export const hitOf = (s: Step): number => .725 + .075 * rough(s);

/** two bones from a to b with the joint bent towards `pole` */
export function bend(a: T.Vector3, b: T.Vector3, l1: number, l2: number, pole: T.Vector3): T.Vector3 {
  const d = b.clone().sub(a), D = Math.min(d.length(), (l1 + l2) * .9995); d.normalize();
  const out = pole.clone(); out.addScaledVector(d, -out.dot(d)).normalize();
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return a.clone().addScaledVector(d, x).addScaledVector(out, y);
}
/** the turn that takes a bone lying along d0 (front f0) to one along d1 (front f1) */
export function swing(d0: T.Vector3, f0: T.Vector3, d1: T.Vector3, f1: T.Vector3): T.Quaternion {
  const basis = (d: T.Vector3, f: T.Vector3): T.Matrix4 => { const z = d.clone().normalize(), x = f.clone().cross(z).normalize(); return new T.Matrix4().makeBasis(x, z.clone().cross(x), z); };
  return new T.Quaternion().setFromRotationMatrix(basis(d1, f1).multiply(basis(d0, f0).transpose()));
}
export const axis = (a: T.Vector3, deg: number): T.Quaternion => new T.Quaternion().setFromAxisAngle(a, deg * RAD);
const set = (m: T.Matrix4, from: T.Vector3, to: T.Vector3, q: T.Quaternion): void => { m.makeRotationFromQuaternion(q); const o = from.clone().applyMatrix4(m); m.setPosition(to.x - o.x, to.y - o.y, to.z - o.z); };
const put = (n: T.Vector3, from: T.Vector3, to: T.Vector3, q: T.Quaternion): T.Vector3 => n.clone().sub(from).applyQuaternion(q).add(to);

const GRID = .04, SOFT = .30;
/** a slow unrest that never repeats, -1…1 */
const drift = (t: number, n: number): number => (Math.sin(t * .61 + n * 2.1) + Math.sin(t * 1.07 + n * 4.7) * .6 + Math.sin(t * .29 + n) * .8) / 2.4;
export class Walker {
  readonly bones = BONES.map(() => new T.Matrix4());
  readonly bone = Object.fromEntries(BONES.map((n, i) => [n, this.bones[i]!])) as Record<Bone, T.Matrix4>;
  /** where each sole is, and how high over its bed */
  readonly feet = [new T.Vector4(), new T.Vector4()];
  readonly hips = new T.Vector3();
  /** hip, knee, ankle, left then right */
  readonly legs = Array.from({ length: 6 }, () => new T.Vector3(0, -9, 0));
  readonly steps: Step[] = [];
  /** he lifts his feet no higher than he must */
  spare = false;
  readonly stand: { L: Foot; R: Foot };                              // where the feet will be when all steps are taken
  readonly rest: Record<string, T.Vector3>;
  readonly F: T.Vector3; readonly S: T.Vector3;
  /** how freely each arm goes: 1 to catch the balance, 0 when the hand is at something */
  arms = { L: 1, R: 1 };
  /** how the hips go with the feet: evenly over a few moments, and rather before them than after: in deep snow one leans over the leg that stands, then the other comes */
  lags = [-.26, -.17, -.08, .01, .10, .19];
  /** what each hand is at just now */
  hands: { L: Reach | null; R: Reach | null } = { L: null, R: null };
  /** the middle of his eyes, as he was drawn; without it he has no use for his hands (the viewer's own are led otherwise) */
  eyes: T.Vector3 | null = null;
  /** his own way of going: how wide the arms swing, how far he leans into it, a number for his small unrest */
  manner = { swing: 1, lean: 1, seed: 0 };
  private told = 0;
  private readonly first: { L: Foot; R: Foot };
  constructor(joints: Joints, readonly way: number, readonly sole: number) {
    this.rest = Object.fromEntries(J.map((n) => [n, new T.Vector3(...joints[n] as [number, number, number])]));
    this.F = new T.Vector3(Math.sin(way), 0, Math.cos(way)); this.S = new T.Vector3(Math.cos(way), 0, -Math.sin(way));
    const foot = (a: T.Vector3): Foot => ({ x: a.x, z: a.z, yaw: 0, y: a.y - sole, deep: .1 });
    this.first = { L: foot(this.rest.ankleL!), R: foot(this.rest.ankleR!) };
    this.stand = { L: { ...this.first.L }, R: { ...this.first.R } };
  }
  /** set him down elsewhere, before any step */
  place(L: Foot, R: Foot): void { this.steps.length = 0; this.told = 0; Object.assign(this.first.L, L); Object.assign(this.first.R, R); this.stand.L = { ...L }; this.stand.R = { ...R }; }
  get busyTill(): number { const s = this.steps[this.steps.length - 1]; return s ? s.at + s.long : -9; }
  step(at: number, long: number, left: boolean, to: Foot, lift: number, hard: number, born = at): Step {
    const from = this.stand[left ? 'L' : 'R'], s: Step = { born: Math.min(born, at), at, long, left, from: { ...from }, to: { ...to }, lift, hard };
    this.needs.clear(); this.steps.push(s); this.stand[left ? 'L' : 'R'] = { ...to };
    if (this.steps.length > 90) { for (const q of this.steps.splice(0, 40)) this.first[q.left ? 'L' : 'R'] = { ...q.to }; this.told = Math.max(0, this.told - 40); }
    return s;
  }

  private foot(left: boolean, t: number): { at: T.Vector3; yaw: number; dip: number; up: number; /** the bed he reckons with, slower than the foot */ bed: number } {
    let p = this.first[left ? 'L' : 'R'], on: Step | null = null;
    for (const s of this.steps) { if (s.left !== left) continue; if (t < s.at) break; if (t < s.at + s.long) on = s; else on = null; p = s.to; }
    const v = (q: Foot): T.Vector3 => new T.Vector3(q.x, q.y + this.sole, q.z);
    if (!on) return { at: v(p), yaw: p.yaw, dip: 0, up: 0, bed: p.y + this.sole };
    const u = (t - on.at) / on.long, r = rough(on), b = boot(u, r), a = v(on.from), c = v(on.to);
    const out = this.spare ? sm(.02, .30, Math.hypot(on.to.x - on.from.x, on.to.z - on.from.z)) * .75 + .25 : 1;        // to stamp again in his own hole he need not lift the boot out of it
    const low = this.spare ? .80 : 1, top = Math.max(a.y + on.from.deep * out * low, c.y + on.to.deep * out * low) + on.lift * (1 - .35 * r), k = b.high;
    const at = a.lerp(c, b.over); at.y = at.y * (1 - k) + Math.max(at.y, top) * k;
    const up = at.y - (on.from.y + (on.to.y - on.from.y) * b.over) - this.sole;
    return { at, yaw: on.from.yaw + (on.to.yaw - on.from.yaw) * b.over, dip: b.dip * RAD * (.55 + .45 * r), up, bed: on.from.y + (on.to.y - on.from.y) * sm(.22, 1, u) + this.sole };
  }

  /** when the sole of a step touches: the snow, if it comes down from above it; its bed, if he stamps in his own hole */
  touch(s: Step): number {
    const high = (u: number): number => this.foot(s.left, s.at + s.long * u).at.y - this.sole - s.to.y, line = high(.58) > s.to.deep + .015 ? s.to.deep : .006;
    let a = .58, b = .88; if (high(a) <= line) return s.at + s.long * hitOf(s);
    for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (high(m) > line) a = m; else b = m; }
    return s.at + s.long * b;
  }

  /** over which foot he is: −1 the right, 1 the left; and what the last stamp still does to him */
  private weight(t: number): { side: number; load: number; jolt: number; pull: number; busy: number; /** how deep it is where he goes */ deep: number } {
    let side = 0, load = 0, jolt = 0, pull = 0, busy = 0, deep_ = 0;
    const from = Math.max(0, this.steps.findIndex((s) => s.at + s.long > t - 3));
    for (let i = from; i < this.steps.length; i++) {
      const s = this.steps[i]!, next = this.steps[i + 1], to = s.left ? -1 : 1, end = s.at + s.long;
      if (s.at - .4 > t) break;
      /* a thing begins when it should, or when he decides on it if that is later; so his body never jumps */
      const deep = .35 + .65 * sm(.03, .25, s.from.deep), u = (t - s.at) / s.long, begin = (e: number, f: number, least: number): number => { const a = Math.max(s.at + e, s.born); return sm(a, Math.max(s.at + f, a + least), t); };
      side += (to - side) * begin(-.30, .24, .42);
      side *= 1 - sm(end - .1, end + .9, Math.min(t, next?.born ?? t));
      load += deep * begin(-.25 * s.long, .05 * s.long, .22) * (1 - sm(.26, .42, u)); pull += deep * sm(.08, .27, u) * (1 - sm(.28, .44, u));
      deep_ += (Math.max(s.from.deep, s.to.deep) - deep_) * begin(-.2, .5, .6);
      busy = Math.max(busy, begin(-.5 * s.long, .1 * s.long, .35) * (1 - sm(1., 1.7, u)));
      const hit = t - (s.at + s.long * (hitOf(s) + .005));
      if (hit > 0 && hit < 1.6) jolt += s.hard * Math.exp(-hit * 6.5) * Math.cos(hit * 15) * sm(0, this.spare ? .06 : .13, hit);
    }
    return { side, load, jolt, pull, busy, deep: deep_ };
  }

  /** a leg is only so long: he comes down rather than have it stretch, and begins to come down before the foot is there */
  private readonly needs = new Map<number, number>();
  private need(j: number): number {
    let n = this.needs.get(j); if (n !== undefined) return n;
    const { hip, ankle } = this.solve(j * GRID, true), r = this.rest; n = 0;
    hip.forEach((h, i) => { const s = i ? 'R' : 'L', long = (r[`hip${s}`]!.distanceTo(r[`knee${s}`]!) + r[`knee${s}`]!.distanceTo(r[`ankle${s}`]!)) * .9965, at = ankle[i]!.at, flat = Math.hypot(h.x - at.x, h.z - at.z); n = Math.max(n!, h.y - at.y - Math.sqrt(Math.max(0, long * long - flat * flat))); });
    if (this.needs.size > 400) this.needs.clear();
    this.needs.set(j, n); return n;
  }
  private dropped(t: number): number { let d = 0; for (let j = Math.ceil((t - SOFT) / GRID); j * GRID < t + SOFT; j++) d = Math.max(d, this.need(j) * Math.cos((j * GRID - t) / SOFT * Math.PI / 2) ** 2); return d; }

  private solve(t: number, plain = false): { hip: [T.Vector3, T.Vector3]; knee: [T.Vector3, T.Vector3]; ankle: ReturnType<Walker['foot']>[]; pelvis: T.Vector3; yaw: number; w: ReturnType<Walker['weight']>; turn: T.Quaternion } {
    const w = this.weight(t), a = [this.foot(true, t), this.foot(false, t)] as const, r = this.rest;
    const mid0 = r.ankleL!.clone().add(r.ankleR!).multiplyScalar(.5), mid = new T.Vector3(); let yaw = 0;
    for (const l of this.lags) for (const left of [true, false]) { const q = this.foot(left, t - l); mid.addScaledVector(q.at, .5 / this.lags.length); yaw += q.yaw * .5 / this.lags.length; }
    const off = r.pelvis!.clone().sub(mid0).applyAxisAngle(UP, yaw), pelvis = new T.Vector3(mid.x + off.x, 0, mid.z + off.z);
    pelvis.addScaledVector(this.S.clone().applyAxisAngle(UP, yaw), .062 * (w.side + (this.eyes ? (1 - w.busy) * .55 * drift(t * .8, this.manner.seed) : 0)));
    const bed = Math.max(Math.min(a[0].bed, a[1].bed), (a[0].bed + a[1].bed) / 2 - .06);
    pelvis.y = bed + off.y - .020 * w.load + .014 * w.pull - .026 * w.jolt + .003 * Math.sin(t * 2.33) - .010;
    const turn = new T.Quaternion().setFromAxisAngle(UP, yaw - (this.eyes ? .09 : 0) * this.apart({ ankle: a, yaw } as unknown as ReturnType<Walker['solve']>)).multiply(new T.Quaternion().setFromAxisAngle(this.F, .030 * w.side));
    const hip = (['hipL', 'hipR'] as const).map((n) => r[n]!.clone().sub(r.pelvis!).applyQuaternion(turn).add(pelvis)) as [T.Vector3, T.Vector3];
    const drop = plain ? 0 : this.dropped(t);
    pelvis.y -= drop; hip[0].y -= drop; hip[1].y -= drop;
    const knee = hip.map((h, i) => { const n = i ? 'R' : 'L'; return bend(h, a[i]!.at, r[`hip${n}`]!.distanceTo(r[`knee${n}`]!), r[`knee${n}`]!.distanceTo(r[`ankle${n}`]!), this.F.clone().applyAxisAngle(UP, a[i]!.yaw * .6 + yaw * .4).addScaledVector(this.S.clone().applyAxisAngle(UP, yaw), i ? -.10 : .10)); }) as [T.Vector3, T.Vector3];
    return { hip, knee, ankle: [...a], pelvis, yaw, w, turn };
  }

  /** how far the left foot is before the right, in strides, -1…1 */
  private apart(p: ReturnType<Walker['solve']>): number { const F = this.F, y = p.yaw, fx = F.x * Math.cos(y) + F.z * Math.sin(y), fz = F.z * Math.cos(y) - F.x * Math.sin(y); return Math.max(-1, Math.min(1, ((p.ankle[0]!.at.x - p.ankle[1]!.at.x) * fx + (p.ankle[0]!.at.z - p.ankle[1]!.at.z) * fz) / .62)); }

  /** `own` is the small turn of his own that every head here has (yaw, pitch, roll); `look` where he turns from his work.
      `reach`: a place the right wrist goes to instead of swinging, how much, and how the hand is turned from its rest */
  pose(t: number, own: readonly [number, number, number], look: Look, reach?: { at: T.Vector3; k: number; hand: T.Quaternion }): { yaw: number; neck: T.Vector3; wrist: T.Vector3; load: number; pull: number; jolt: number; side: number } {
    const r = this.rest, p = this.solve(t), lag = this.solve(t - .13), M = this.bone, me = !this.eyes, { swing: wide, lean, seed } = me ? { swing: 1, lean: 0, seed: 0 } : this.manner;
    const stride = this.apart(p), late = this.apart(lag), rest = 1 - p.w.busy;
    set(M.pelvis, r.pelvis!, p.pelvis, p.turn);
    const side = p.w.side + (me ? 0 : rest * .55 * drift(t * .8, seed)), S = this.S.clone().applyAxisAngle(UP, p.yaw), F = this.F.clone().applyAxisAngle(UP, p.yaw), away = Math.min(1, Math.abs(look.chest) / 24);
    /* he goes into the snow with his breast first, and upright again when he stands */
    const bow = me ? 0 : lean * (2 + 9 * p.w.busy * sm(.05, .25, p.w.deep) + 3 * p.w.busy) + 1.3 * drift(t, seed + 3), air = me ? 0 : .7 * Math.sin(t * 1.55 + seed);
    const chest = axis(UP, look.chest + 3.5 * side + 2 * Math.sin(t * .6 + seed) + (me ? 0 : 6.5 * stride)).multiply(axis(F, -3.2 * side)).multiply(axis(S, bow - air - 5 * away * (me ? 1 : .4) + 4.5 * p.w.pull + 2.4 * p.w.load - 1.6 * p.w.jolt)).multiply(p.turn);
    const breast = put(r.chest!, r.pelvis!, p.pelvis, p.turn);
    set(M.chest, r.chest!, breast, chest);
    const neck = put(r.neck!, r.chest!, breast, chest);
    const head = axis(UP, look.head - own[0] / RAD - (me ? 0 : 5 * stride)).multiply(axis(S, -look.up + own[1] / RAD - .62 * bow - 3 * p.w.pull + 2 * p.w.jolt)).multiply(axis(F, (me ? 2 : 2.6) * side + own[2] / RAD)).multiply(chest);
    set(M.head, r.neck!, neck, head);
    const wrist = new T.Vector3();
    for (const [n, s] of [['L', 1], ['R', -1]] as const) {
      const able = this.arms[n], away_ = Math.max(0, -side * s), free = able * p.w.busy;
      let up: T.Quaternion, fore: T.Quaternion, turn_: number;
      if (me) {                                                     // the arms go out against the weight and are thrown by the pull and the stamp
        const lifted = (6 + 17 * away_ + 9 * p.w.pull + 5 * lag.w.jolt) * free - (5 * away + 2) * able, sw = (7 * side * s + 6 * lag.w.pull) * free + 2 * Math.sin(t * 1.1 + s) * able;
        up = axis(F, lifted * s).multiply(axis(S, -sw)).multiply(chest); fore = axis(F, (4 * away_ + 7 * lag.w.pull) * s * free).multiply(axis(S, -9 * away_ * free - 5 * lag.w.jolt * able)).multiply(up); turn_ = 6 * away_ * s * able;
      } else {                                                      // each arm goes with the other leg; it hangs from the shoulder, the elbow gives, and only a hard pull throws it out
        const own_ = n === 'L' ? 1 : .82, go = -stride * s * wide * own_, after = -late * s * wide * own_, slack = drift(t * .9, seed + 7 * s);
        const lifted = -13 + 2.5 * slack + (7 * away_ * own_ + 10 * lag.w.pull * (n === 'L' ? 1 : .6)) * free, sw = 23 * go * able + 3 * slack - .55 * bow;
        up = axis(F, lifted * s).multiply(axis(S, -sw)).multiply(axis(UP, -7 * s * able)).multiply(chest);
        fore = axis(S, -(5 + 5 * slack + 24 * Math.max(0, after) * able + 13 * free + 9 * lag.w.pull * able)).multiply(axis(F, -4 * s)).multiply(up); turn_ = -3 * s;
      }
      const S0 = r[`shoulder${n}`]!, E0 = r[`elbow${n}`]!, W0 = r[`wrist${n}`]!, sh = put(S0, r.chest!, breast, chest);
      let el = put(E0, S0, sh, up), wr = put(W0, E0, el, fore), qu = up, qf = fore, qh = axis(F, turn_).multiply(fore);
      const pole0 = E0.clone().sub(S0.clone().add(W0).multiplyScalar(.5)).normalize(), h = this.hands[n];
      let to: T.Vector3 | null = null, pole = UP, turned = qh;
      if (h && this.eyes && h.k > .002) {
        const [frame, from, base] = h.of === 'head' ? [head, this.eyes, put(this.eyes, r.neck!, neck, head)] as const : [chest, r.neck!, neck] as const, v = (a: readonly [number, number, number]): T.Vector3 => this.S.clone().multiplyScalar(a[0]).addScaledVector(UP, a[1]).addScaledVector(this.F, a[2]).applyQuaternion(frame);
        void from;
        const f0 = W0.clone().sub(E0).normalize(), p0 = this.S.clone().multiplyScalar(-s), k = sm(0, 1, h.k), aim = v(h.at);
        to = wr.clone().lerp(base.clone().add(aim), k); to.addScaledVector(F, .10 * Math.sin(Math.PI * k));                       // round before the body, not through it
        pole = S.clone().multiplyScalar(s * h.out).addScaledVector(UP, -1 + h.out * .55).addScaledVector(F, -.25);
        turned = qh.clone().slerp(swing(f0, p0, v(h.fingers), v(h.palm)), k);
        pole.lerp(el.clone().sub(sh.clone().add(wr).multiplyScalar(.5)).normalize(), 1 - k);
      } else if (n === 'R' && reach && reach.k > 0) {
        to = wr.clone().lerp(reach.at, reach.k); pole = UP.clone().multiplyScalar(-1).addScaledVector(S, -.55).addScaledVector(F, -.25); turned = qh.clone().slerp(reach.hand, reach.k);
      }
      if (to) {
        el = bend(sh, to, S0.distanceTo(E0), E0.distanceTo(W0), pole);
        const d = to.clone().sub(el).normalize(); wr = el.clone().addScaledVector(d, E0.distanceTo(W0));
        const now = el.clone().sub(sh.clone().add(wr).multiplyScalar(.5)).normalize();
        qu = swing(E0.clone().sub(S0), pole0, el.clone().sub(sh), now); qf = swing(W0.clone().sub(E0), pole0, wr.clone().sub(el), now);
        qh = turned;
      }
      if (n === 'R') wrist.copy(wr);
      set(M[`upper${n}`], S0, sh, qu); set(M[`fore${n}`], E0, el, qf); set(M[`hand${n}`], W0, wr, qh);
    }
    for (const [i, n] of [[0, 'L'], [1, 'R']] as const) {
      const hip0 = r[`hip${n}`]!, knee0 = r[`knee${n}`]!, ank0 = r[`ankle${n}`]!, a = p.ankle[i]!, f = this.F.clone().applyAxisAngle(UP, a.yaw);
      set(M[`thigh${n}`], hip0, p.hip[i], swing(knee0.clone().sub(hip0), this.F, p.knee[i].clone().sub(p.hip[i]), f));
      set(M[`shin${n}`], knee0, p.knee[i], swing(ank0.clone().sub(knee0), this.F, a.at.clone().sub(p.knee[i]), f));
      set(M[`foot${n}`], ank0, a.at, axis(this.S.clone().applyAxisAngle(UP, a.yaw), a.dip / RAD).multiply(axis(UP, a.yaw / RAD)));
      const still = new T.Quaternion().setFromAxisAngle(UP, p.yaw);
      /* cloth hangs from the knee that comes up and is pushed forward by it; it is not carried up like a tray */
      const hangs = (k: T.Vector3, hip: T.Vector3): T.Vector3 => { const down = knee0.y - r.pelvis!.y, now = k.y - hip.y; return new T.Vector3(k.x, hip.y + down + (now - down) * .30, k.z); };
      set(M[`knee${n}`], knee0, hangs(p.knee[i], p.pelvis), still); set(M[`late${n}`], knee0, hangs(lag.knee[i], lag.pelvis).add(p.pelvis).sub(lag.pelvis), still);
      this.feet[i]!.set(a.at.x + f.x * .055, a.at.y - this.sole, a.at.z + f.z * .055, a.up);
    }
    for (const i of [0, 1] as const) { this.legs[i * 3]!.copy(p.hip[i]); this.legs[i * 3 + 1]!.copy(p.knee[i]); this.legs[i * 3 + 2]!.copy(p.ankle[i]!.at); }
    this.hips.copy(p.pelvis);
    return { yaw: p.yaw, neck, wrist, load: p.w.load, pull: p.w.pull, jolt: p.w.jolt, side };
  }

  private beat(s: Step, stamp: boolean): Beat { const q = stamp ? s.to : s.from, yaw = q.yaw + this.way; return { t: s.at + s.long * (stamp ? hitOf(s) : .30), x: q.x + Math.sin(yaw) * .055, y: q.y + .02 + (stamp ? 0 : Math.min(.12, q.deep * .5)), z: q.z + Math.cos(yaw) * .055, stamp, hard: s.hard, deep: q.deep, yaw }; }
  /** the stamps and pulls of the last seconds */
  beats(time: number): Beat[] { return this.steps.filter((s) => s.at < time && s.at > time - 4.5).flatMap((s) => [this.beat(s, false), this.beat(s, true)]).filter((b) => b.t <= time && time - b.t < 2.5); }
  /** each sole that has come down since this was last asked, once */
  landed(time: number, tell: (b: Beat, s: Step) => void): void { while (this.told < this.steps.length) { const s = this.steps[this.told]!; if (s.at + s.long * hitOf(s) > time) return; this.told++; tell(this.beat(s, true), s); } }
}
