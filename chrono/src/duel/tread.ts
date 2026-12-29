import * as T from 'three';

/* Dantes treads the snow down. Nothing slides: a foot stands where it was put until it is pulled out, and the body goes over it first.
   All of it is a function of time (no state), so a recording and a live view show the same steps. */
const J = ['pelvis', 'chest', 'neck', 'shoulderL', 'elbowL', 'wristL', 'shoulderR', 'elbowR', 'wristR', 'hipL', 'kneeL', 'ankleL', 'hipR', 'kneeR', 'ankleR'] as const;
export type Joints = Record<(typeof J)[number], number[]>;
/** the order the weights in place.bin count by (tools/duel/rig.py) */
export const BONES = ['pelvis', 'chest', 'head', 'upperL', 'foreL', 'handL', 'upperR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'kneeL', 'kneeR', 'lateL', 'lateR'] as const;

const sm = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const RAD = Math.PI / 180;

export interface Plant { /** along his way, to his left, metres from where he was set; the foot's turn */ f: number; s: number; yaw: number }
interface Step { at: number; long: number; left: boolean; from: Plant; to: Plant; lift: number; hard: number }
/** what the snow feels: a boot torn out or stamped in */
export interface Beat { t: number; x: number; y: number; z: number; stamp: boolean; hard: number }

export const ROUND = 37;                                            // seconds, then all again from the same place

/** the round: six treads forward, turning to the light at the end; he stands and looks; seven back */
export function steps(): Step[] {
  let k = 1837;
  const rand = (): number => { k = Math.imul(k ^ (k >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((k ^ (k >>> 13)) >>> 0) / 4294967296; };
  const L: Plant = { f: 0, s: 0, yaw: 0 }, R: Plant = { f: 0, s: 0, yaw: 0 }, out: Step[] = [];
  const plan: [boolean, number, number, number, number][] = [        // left?, f, s, yaw, the wait before it
    [false, .15, -.01, -4, .7], [true, .24, .02, 5, .15], [false, .36, .0, -3, .35], [true, .40, .0, 4, .1], [true, .47, .03, 9, .25], [false, .52, -.02, 2, .2],
    [true, .44, .05, 52, .5], [false, .50, .09, 40, .2],
    [false, .46, -.01, 6, 6.4], [true, .36, .01, 10, .25], [false, .30, -.02, -5, .3], [true, .20, .02, 4, .15], [false, .19, .01, -2, .1], [true, .06, .0, 6, .4], [false, .0, .0, 0, .3], [true, .0, .0, 0, .25]];
  let t = 0;
  for (const [left, f, s, yaw, wait] of plan) {
    const long = 1.02 + rand() * .34, foot = left ? L : R, to = { f, s, yaw: yaw * RAD };
    t += wait;
    out.push({ at: t, long, left, from: { ...foot }, to, lift: .15 + rand() * .10, hard: .6 + rand() * .4 });
    Object.assign(foot, to); t += long;
  }
  if (t > ROUND - 1) throw new Error(`round ${t}`);
  return out;
}

/** a boot in deep snow: the heel peels, it holds, comes away at once, goes over, is stamped down and sinks. u 0…1 -> how far over, how high, the toe's dip */
export function boot(u: number): { over: number; high: number; dip: number; sink: number } {
  const free = sm(.26, .46, u), down = u < .60 ? 0 : Math.min(1, (u - .60) / .13);
  return {
    over: sm(.30, .66, u),
    high: Math.max(0, .10 * sm(.05, .27, u) + .90 * free - down * down),
    dip: 26 * sm(.02, .24, u) * (1 - sm(.36, .52, u)) - 9 * sm(.44, .58, u) * (1 - sm(.62, .72, u)),
    sink: sm(.70, .82, u),
  };
}

export class Tread {
  readonly bones = BONES.map(() => new T.Matrix4());
  readonly feet = [new T.Vector4(), new T.Vector4()];                // where each sole is and how high over its bed
  private readonly rest: Record<string, T.Vector3>;
  private readonly plan = steps();
  private readonly F: T.Vector3; private readonly S: T.Vector3;
  constructor(joints: Joints, way: number, private readonly sole: number, private readonly ground: (x: number, z: number) => number) {
    this.rest = Object.fromEntries(J.map((n) => [n, new T.Vector3(...joints[n] as [number, number, number])]));
    this.F = new T.Vector3(Math.sin(way), 0, Math.cos(way)); this.S = new T.Vector3(Math.cos(way), 0, -Math.sin(way));
  }

  /** the bed a boot has made for itself: the mean of the snow under it, a little pressed */
  private bed(p: T.Vector3): number {
    let h = 0;
    for (const [a, b] of [[0, 0], [.09, 0], [-.05, 0], [.03, .04], [.03, -.04]] as const) h += this.ground(p.x + this.F.x * a + this.S.x * b, p.z + this.F.z * a + this.S.z * b);
    return h / 5 - .034;
  }

  private foot(left: boolean, t: number): { at: T.Vector3; yaw: number; dip: number; up: number } {
    let p: Plant = { f: 0, s: 0, yaw: 0 }, on: Step | null = null;
    for (const s of this.plan) if (s.left === left && t >= s.at) { if (t < s.at + s.long) on = s; p = s.to; }
    const place = (q: Plant): T.Vector3 => { const a = this.rest[left ? 'ankleL' : 'ankleR']!.clone().addScaledVector(this.F, q.f).addScaledVector(this.S, q.s); a.y = this.bed(a) + this.sole; return a; };
    if (!on) return { at: place(p), yaw: p.yaw, dip: 0, up: 0 };
    const u = (t - on.at) / on.long, b = boot(u), a = place(on.from), c = place(on.to);
    const at = a.lerp(c, b.over), up = b.high * on.lift + .03 * (u > .6 ? 1 - b.sink : 0);
    at.y += up;
    return { at, yaw: on.from.yaw + (on.to.yaw - on.from.yaw) * b.over, dip: b.dip * RAD, up };
  }

  /** over which foot he is: −1 the right, 1 the left; and what the last stamp still does to him */
  private weight(t: number): { side: number; load: number; jolt: number; pull: number; busy: number } {
    let side = 0, load = 0, jolt = 0, pull = 0, busy = 0;
    this.plan.forEach((s, i) => {
      const next = this.plan[i + 1], to = s.left ? -1 : 1, end = s.at + s.long;
      side += (to - side) * sm(s.at - .30, s.at + .24, t);
      if (!next || next.at - end > 1.2) side += (0 - side) * sm(end - .1, end + .9, t);
      const u = (t - s.at) / s.long;
      load += sm(-.25, .05, u) * (1 - sm(.22, .36, u)); pull += sm(.08, .27, u) * (1 - sm(.28, .44, u));
      busy = Math.max(busy, sm(-.5, .1, u) * (1 - sm(1., 1.7, u)));
      const hit = t - (s.at + s.long * .73);
      if (hit > 0 && hit < 1.6) jolt += s.hard * Math.exp(-hit * 6.5) * Math.cos(hit * 15) * sm(0, .05, hit);
    });
    return { side, load, jolt, pull, busy };
  }

  private solve(t: number): { hip: [T.Vector3, T.Vector3]; knee: [T.Vector3, T.Vector3]; ankle: ReturnType<Tread['foot']>[]; pelvis: T.Vector3; yaw: number; w: ReturnType<Tread['weight']>; turn: T.Quaternion } {
    const w = this.weight(t), a = [this.foot(true, t), this.foot(false, t)] as const, r = this.rest;
    const mid0 = r.ankleL!.clone().add(r.ankleR!).multiplyScalar(.5), late = [this.foot(true, t - .16), this.foot(false, t - .16)] as const;
    const mid = late[0].at.clone().add(late[1].at).multiplyScalar(.5), yaw = (late[0].yaw + late[1].yaw) / 2 * .92;
    const pelvis = r.pelvis!.clone();
    pelvis.x += mid.x - mid0.x; pelvis.z += mid.z - mid0.z;
    pelvis.addScaledVector(this.S.clone().applyAxisAngle(UP, yaw), .062 * w.side);
    const bed = (this.bed(a[0].at) + this.bed(a[1].at)) / 2 + this.sole;
    pelvis.y += bed - mid0.y - .020 * w.load + .014 * w.pull - .026 * w.jolt + .003 * Math.sin(t * 2.33) - .010;
    const turn = new T.Quaternion().setFromAxisAngle(UP, yaw).multiply(new T.Quaternion().setFromAxisAngle(this.F, .030 * w.side));
    const hip = (['hipL', 'hipR'] as const).map((n) => r[n]!.clone().sub(r.pelvis!).applyQuaternion(turn).add(pelvis)) as [T.Vector3, T.Vector3];
    /* a leg is only so long: he comes down rather than have it stretch */
    let drop = 0;
    hip.forEach((h, i) => { const n = i ? 'R' : 'L', long = (r[`hip${n}`]!.distanceTo(r[`knee${n}`]!) + r[`knee${n}`]!.distanceTo(r[`ankle${n}`]!)) * .9965, at = a[i]!.at, flat = Math.hypot(h.x - at.x, h.z - at.z); drop = Math.max(drop, h.y - at.y - Math.sqrt(Math.max(0, long * long - flat * flat))); });
    pelvis.y -= drop; hip[0].y -= drop; hip[1].y -= drop;
    const knee = hip.map((h, i) => {
      const n = i ? 'R' : 'L', l1 = r[`hip${n}`]!.distanceTo(r[`knee${n}`]!), l2 = r[`knee${n}`]!.distanceTo(r[`ankle${n}`]!), d = a[i]!.at.clone().sub(h), D = Math.min(d.length(), (l1 + l2) * .9995);
      d.normalize();
      const out = this.F.clone().applyAxisAngle(UP, a[i]!.yaw * .6 + yaw * .4).addScaledVector(this.S, i ? -.10 : .10); out.addScaledVector(d, -out.dot(d)).normalize();
      const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
      return h.clone().addScaledVector(d, x).addScaledVector(out, y);
    }) as [T.Vector3, T.Vector3];
    return { hip, knee, ankle: [...a], pelvis, yaw, w, turn };
  }

  /** `look` is the small turn of his own that every head here has (yaw, pitch, roll) */
  pose(time: number, look: readonly [number, number, number]): void {
    const t = ((time % ROUND) + ROUND) % ROUND, r = this.rest, p = this.solve(t), lag = this.solve(t - .13), M = Object.fromEntries(BONES.map((n, i) => [n, this.bones[i]!])) as Record<(typeof BONES)[number], T.Matrix4>;
    const set = (m: T.Matrix4, from: T.Vector3, to: T.Vector3, q: T.Quaternion): void => { m.makeRotationFromQuaternion(q); const o = from.clone().applyMatrix4(m); m.setPosition(to.x - o.x, to.y - o.y, to.z - o.z); };
    const put = (n: T.Vector3, from: T.Vector3, to: T.Vector3, q: T.Quaternion): T.Vector3 => n.clone().sub(from).applyQuaternion(q).add(to);
    set(M.pelvis, r.pelvis!, p.pelvis, p.turn);
    /* the eyes on the work; when he stands he straightens and looks round at what is left of the light */
    const rest = this.plan[8]!.at - 6.4, gaze = sm(rest + .2, rest + 1.7, t) * (1 - sm(rest + 5.0, rest + 6.2, t)), side = p.w.side;
    const axis = (a: T.Vector3, deg: number): T.Quaternion => new T.Quaternion().setFromAxisAngle(a, deg * RAD);
    const S = this.S.clone().applyAxisAngle(UP, p.yaw), F = this.F.clone().applyAxisAngle(UP, p.yaw);
    const chest = axis(UP, 24 * gaze + 3.5 * side + 2 * Math.sin(t * .6)).multiply(axis(F, -3.2 * side)).multiply(axis(S, -5 * gaze + 4.5 * p.w.pull + 2.4 * p.w.load - 1.6 * p.w.jolt)).multiply(p.turn);
    const breast = put(r.chest!, r.pelvis!, p.pelvis, p.turn);
    set(M.chest, r.chest!, breast, chest);
    const neck = put(r.neck!, r.chest!, breast, chest);
    const head = axis(UP, 47 * gaze + look[0] / RAD * -1).multiply(axis(S, -13 * gaze + look[1] / RAD - 3 * p.w.pull + 2 * p.w.jolt)).multiply(axis(F, 2 * side + look[2] / RAD)).multiply(chest);
    set(M.head, r.neck!, neck, head);
    /* the arms go out against the weight and are thrown by the pull and the stamp */
    for (const [n, s] of [['L', 1], ['R', -1]] as const) {
      const away = Math.max(0, -side * s), lifted = (6 + 17 * away + 9 * p.w.pull + 5 * lag.w.jolt) * p.w.busy - 5 * gaze - 2, sw = (7 * side * s + 6 * lag.w.pull) * p.w.busy + 2 * Math.sin(t * 1.1 + s);
      const up = axis(F, lifted * s).multiply(axis(S, -sw)).multiply(chest), fore = axis(F, (4 * away + 7 * lag.w.pull) * s * p.w.busy).multiply(axis(S, -9 * away * p.w.busy - 5 * lag.w.jolt)).multiply(up);
      const sh = put(r[`shoulder${n}`]!, r.chest!, breast, chest), el = put(r[`elbow${n}`]!, r[`shoulder${n}`]!, sh, up), wr = put(r[`wrist${n}`]!, r[`elbow${n}`]!, el, fore);
      set(M[`upper${n}`], r[`shoulder${n}`]!, sh, up); set(M[`fore${n}`], r[`elbow${n}`]!, el, fore); set(M[`hand${n}`], r[`wrist${n}`]!, wr, axis(F, 6 * away * s).multiply(fore));
    }
    for (const [i, n] of [[0, 'L'], [1, 'R']] as const) {
      const hip0 = r[`hip${n}`]!, knee0 = r[`knee${n}`]!, ank0 = r[`ankle${n}`]!, a = p.ankle[i]!, own = this.F.clone().applyAxisAngle(UP, a.yaw);
      const basis = (d: T.Vector3, f: T.Vector3): T.Matrix4 => { const z = d.clone().normalize(), x = f.clone().cross(z).normalize(); return new T.Matrix4().makeBasis(x, z.clone().cross(x), z); };
      const turn = (d0: T.Vector3, d1: T.Vector3): T.Quaternion => new T.Quaternion().setFromRotationMatrix(basis(d1, own).multiply(basis(d0, this.F).transpose()));
      set(M[`thigh${n}`], hip0, p.hip[i], turn(knee0.clone().sub(hip0), p.knee[i].clone().sub(p.hip[i])));
      set(M[`shin${n}`], knee0, p.knee[i], turn(ank0.clone().sub(knee0), a.at.clone().sub(p.knee[i])));
      set(M[`foot${n}`], ank0, a.at, axis(this.S.clone().applyAxisAngle(UP, a.yaw), a.dip / RAD).multiply(axis(UP, a.yaw / RAD)));
      const still = new T.Quaternion().setFromAxisAngle(UP, p.yaw);
      set(M[`knee${n}`], knee0, p.knee[i], still); set(M[`late${n}`], knee0, lag.knee[i].clone().add(p.pelvis).sub(lag.pelvis), still);
      this.feet[i]!.set(a.at.x + own.x * .055, a.at.y - this.sole, a.at.z + own.z * .055, a.up);
    }
  }

  /** the stamps and pulls of the last seconds, newest first */
  beats(time: number, many: number): Beat[] {
    const n = Math.floor(time / ROUND), all: Beat[] = [];
    for (const c of [n - 1, n]) for (const s of this.plan) for (const stamp of [false, true]) {
      const t = c * ROUND + s.at + s.long * (stamp ? .725 : .30);
      if (t > time || time - t > 3) continue;
      const q = stamp ? s.to : s.from, a = this.rest[s.left ? 'ankleL' : 'ankleR']!.clone().addScaledVector(this.F, q.f + .055).addScaledVector(this.S, q.s);
      all.push({ t, x: a.x, y: this.bed(a) + .02, z: a.z, stamp, hard: s.hard });
    }
    return all.sort((a, b) => b.t - a.t).slice(0, many);
  }
}
const UP = new T.Vector3(0, 1, 0);
