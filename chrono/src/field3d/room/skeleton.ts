/* field3d/room/skeleton.ts — the bones of a person of a 1:1 scene (BOARD H-1): from a stance (how the body leans, where the weight is, what
   each hand does — poses.ts) and the feet (gait.ts) to a turn and a place for each of fifteen bones. The shader (people.ts) lays the
   figure's one mesh over them: a sleeve and a trouser are whole cloth that bends at the shoulder, the elbow and the knee, not pieces on
   hinges. A hand is brought to a point (a pole, a book, one's own beard) by the arm behind it, so it is where the thing is.
   Pure numbers, no renderer: a stance at a second gives the same bones however the second was reached.
   Axes: the figure's own, metres, feet at y = 0, facing −z; its left hand at −x. */

import { LEG } from './gait';

export type V3 = [number, number, number];
/** a turn: x, y, z, w */
export type Q4 = [number, number, number, number];

export const BONE = { pelvis: 0, chest: 1, head: 2, armL: 3, foreL: 4, handL: 5, armR: 6, foreR: 7, handR: 8, thighL: 9, shinL: 10, footL: 11, thighR: 12, shinR: 13, footR: 14 } as const;
export const BONES = 15;
/** a figure's row in the texture of bones: three texels a bone (the turn; where its joint is and the twist down it; the joint at rest),
 *  then two of the figure's own: the lids, its height over 1.7 m, how far each hand is closed; how far it is let down to a seat; and two of
 *  its hat while a hand has it off the head: its turn and its place (H-20) */
export const ROW = 3 * BONES + 4;

/** The joints of a figure 1.7 m tall at rest. */
export const JOINT = { waist: 1.02, neck: 1.45, shoulder: 1.375, elbow: 1.085, wrist: 0.83, elbowOut: 0.035, wristOut: 0.045, elbowZ: 0.01, wristZ: -0.005 } as const;
/** how far the shoulders stand from the middle: a man's, a woman's */
export const SHOULDER = { man: 0.185, woman: 0.168 } as const;

/* ———— turns ———— */
export const qmul = (a: Q4, b: Q4): Q4 => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const turnX = (a: number): Q4 => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
export const turnY = (a: number): Q4 => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
export const turnZ = (a: number): Q4 => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
export function turned(q: Q4, v: V3): V3 {
  const x = q[0], y = q[1], z = q[2], w = q[3], tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
}
/** part of the way from one turn to another, the short way round */
export function between(a: Q4, b: Q4, k: number): Q4 {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -k : k, r = 1 - k;
  const q: Q4 = [a[0] * r + b[0] * s, a[1] * r + b[1] * s, a[2] * r + b[2] * s, a[3] * r + b[3] * s], l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
}
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const by = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const long = (a: V3): number => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
const unit = (a: V3): V3 => { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));

/** the turn whose rows of axes are given: x → a, y → b, z → c (an orthonormal, right-handed three) */
function axes(a: V3, b: V3, c: V3): Q4 {
  const m00 = a[0], m10 = a[1], m20 = a[2], m01 = b[0], m11 = b[1], m21 = b[2], m02 = c[0], m12 = c[1], m22 = c[2], tr = m00 + m11 + m22;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); return [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s]; }
  if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11); return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
}
const back = (q: Q4): Q4 => [-q[0], -q[1], -q[2], q[3]];
/** The turn that lays a direction `a` on `b` and brings the side `sa` as near to `sb` as that allows. */
export function lay(a: V3, sa: V3, b: V3, sb: V3): Q4 {
  const frame = (d: V3, side: V3): Q4 => { const y = unit(d), x = unit(sub(side, by(y, dot(side, y)))); return axes(x, y, cross(x, y)); };
  return qmul(frame(b, sb), back(frame(a, sa)));
}

/* ———— a stance ———— */

/** What one arm does. Angles hang it from the shoulder; `at` brings the wrist to a point instead. For the right arm; the left is its mirror. */
export interface Arm {
  /** the shoulder's swing forward, its lift outward, the turn of the arm about itself inward, the elbow's bend (radians) */
  fore: number; out: number; turn: number; bend: number;
  /** the wrist: bent towards the palm, turned about the forearm inward */
  wrist: number; roll: number;
  /** the fingers: 0 open … 1 closed on a shaft */
  curl: number;
  /** the point the wrist is brought to: on the body at rest (it goes with the chest), or in the figure's own axes when `free` */
  at?: V3; free?: boolean;
  /** `at`, `fingers` and `palm` are on the head at rest and go with it, turned as it is (a hand at the brim) */
  onHead?: boolean;
  /** where the fingers point and the palm looks, in the same axes; where the elbow is let hang (outward, up, back) */
  fingers?: V3; palm?: V3; elbow?: V3;
}
export interface Stance {
  /** the body bends forward over the hips; the upper back is rounded; it leans to its right; the chest turns to its left */
  lean: number; stoop: number; roll: number; turn: number;
  /** the pelvis: to its right (m), tilted down on its left, turned to the left, let down (m), forward (m) */
  shift: number; tilt: number; hips: number; drop: number; fore: number;
  /** the head: turned to its left, lifted, cocked to its right; carried forward of the shoulders (m) */
  yaw: number; nod: number; cock: number; reach: number;
  /** the shoulders raised (m): a shrug, the cold */
  shrug: number;
  left: Arm; right: Arm;
}
export const hang = (over: Partial<Arm> = {}): Arm => ({ fore: 0.02, out: 0.05, turn: 0.15, bend: 0.2, wrist: 0.05, roll: 0.1, curl: 0.24, ...over });
export const upright = (over: Partial<Stance> = {}): Stance => ({ lean: 0, stoop: 0, roll: 0, turn: 0, shift: 0, tilt: 0, hips: 0, drop: 0, fore: 0, yaw: 0, nod: 0, cock: 0, reach: 0, shrug: 0,
  left: hang(), right: hang(), ...over });

/** the turns and the places of the bones, and how far the fingers of the left and the right hand are closed */
export interface Bones { q: Q4[]; t: V3[]; curl: [number, number] }

/** an arm: its three turns and where its shoulder is, in the figure's axes */
function armBones(a: Arm, side: number, chestQ: Q4, chestT: V3, s: number, out: number, shrug: number, headQ: Q4 = chestQ, headT: V3 = chestT): { q: [Q4, Q4, Q4]; t: [V3, V3, V3] } {
  const js: V3 = [side * out, JOINT.shoulder, 0], je: V3 = [side * (out + JOINT.elbowOut), JOINT.elbow, JOINT.elbowZ], jw: V3 = [side * (out + JOINT.wristOut), JOINT.wrist, JOINT.wristZ];
  const on = (p: V3): V3 => add(chestT, turned(chestQ, by([p[0], p[1] - JOINT.waist, p[2]], s)));
  const flip = (v: V3): V3 => [v[0] * side, v[1], v[2]];
  const up = sub(je, js), low = sub(jw, je), X: V3 = [1, 0, 0];
  if (!a.at) {
    /* the shoulder rides up as the arm is lifted */
    const S = on([js[0], js[1] + shrug + 0.03 * clamp((Math.max(a.fore, a.out) - 0.7) / 1.2), 0]);
    const qa = qmul(qmul(qmul(chestQ, turnZ(side * a.out)), turnX(a.fore)), turnY(side * a.turn)), qf = qmul(qa, turnX(a.bend));
    const E = add(S, turned(qa, by(up, s))), W = add(E, turned(qf, by(low, s))), qh = qmul(qmul(qf, turnY(side * a.roll)), turnZ(side * a.wrist));
    return { q: [qa, qf, qh], t: [S, E, W] };
  }
  const frame = (v: V3): V3 => (a.free ? flip(v) : turned(a.onHead ? headQ : chestQ, flip(v)));
  const lift = clamp(((a.at[1] - JOINT.shoulder) / 0.45 + 0.35) / 1.35);
  const S = on([js[0] - side * 0.01 * clamp(-a.at[0] / 0.15), js[1] + shrug + 0.045 * lift, -0.012 * clamp(-a.at[2] / 0.4)]);
  const goal: V3 = a.free ? by(flip(a.at), s) : a.onHead ? add(headT, turned(headQ, by([side * a.at[0], a.at[1] - JOINT.neck, a.at[2]], s))) : on(flip(a.at));
  const l1 = long(up) * s, l2 = long(low) * s, way = sub(goal, S), far = long(way), D = clamp(far, Math.abs(l1 - l2) + 0.02, 0.9985 * (l1 + l2)), u = unit(way);
  const pole = frame(a.elbow ?? [0.55, -1, 0.35]), side1 = unit(sub(pole, by(u, dot(pole, u))));
  const c = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), E = add(add(S, by(u, l1 * c)), by(side1, l1 * Math.sqrt(1 - c * c))), W = add(S, by(u, D));
  /* the elbow is a hinge: its axis stands across the plane of the arm */
  const d1 = unit(sub(E, S)), d2 = unit(sub(W, E)), hinge = unit(cross(d1, d2)), qa = lay(up, X, d1, hinge), qf = lay(low, X, d2, hinge);
  /* the hand: as the table says, or in line with the forearm */
  const qh = a.fingers && a.palm ? lay([0, -1, 0], [-side, 0, 0], frame(a.fingers), frame(a.palm)) : qmul(qmul(qf, turnY(side * a.roll)), turnZ(side * a.wrist));
  return { q: [qa, qf, qh], t: [S, E, W] };
}

/** the feet a stance stands on: the ankles in the figure's axes with the pitch of the sole, and the way each foot points */
export interface Stand { ankles: readonly [readonly [number, number, number, number], readonly [number, number, number, number]]; yaws: readonly [number, number] }
/** one who sits: how far the pelvis is let down (m of the figure), each foot forward (radians of the shin), the knees apart */
export interface Seat { down: number; feet: readonly [number, number]; apart: number;
  /** on the knees: the thighs upright, the shins along the ground behind */
  kneel?: boolean;
  /** 2.35: how far down they are, 0 … 1, while they get up or sit down (absent: down) */
  k?: number }

/** The bones of a stance on its feet, or on its seat. `s` — the figure's height over 1.7 m, `out` — SHOULDER. */
export function bonesOf(st: Stance, on: Stand, s: number, out: number, seat?: Seat): Bones {
  if (seat?.k !== undefined && seat.k < 1) {
    /* on the way: the feet on the ground, the pelvis let down between them, the knees bent as far as that asks; at the end it is the seat's own */
    const k = Math.max(0, seat.k), ease = (x: number): number => { const e = clamp(x, 0, 1); return e * e * (3 - 2 * e); }, end = bonesOf(st, on, s, out, { ...seat, k: undefined });
    if (seat.kneel) {
      /* the right foot goes back and its knee to the ground, then the left */
      const share = [ease((k - 0.42) / 0.5), ease(k / 0.5)] as const;
      on = { yaws: on.yaws, ankles: on.ankles.map((a, i) => { const e = share[i]!, to = end.t[9 + 3 * i + 2]!; return [a[0] + (to[0] - a[0]) * e, a[1] + (to[1] - a[1]) * e + 0.07 * s * Math.sin(Math.PI * e), a[2] + (to[2] - a[2]) * e, a[3] + (2.25 - a[3]) * e]; }) as unknown as Stand['ankles'] };
    }
    const go = bonesOf({ ...st, drop: st.drop + (seat.down - st.drop) * (seat.kneel ? ease((k - 0.12) / 0.8) : k) }, on, s, out), m = ease((k - 0.72) / 0.28);
    if (m <= 0) return go;
    return { ...end, q: go.q.map((a, i) => between(a, end.q[i]!, m)), t: go.t.map((a, i) => a.map((x, j) => x + (end.t[i]![j]! - x) * m) as unknown as V3) };
  }
  const q: Q4[] = [], t: V3[] = [], L = (LEG.hip - LEG.ankle) * s;
  const qp = qmul(qmul(turnY(st.hips), turnZ(st.tilt)), turnX(-0.35 * st.lean));
  const hipOf = (i: number): V3 => turned(qp, [(i ? 1 : -1) * LEG.hipX * s, 0, 0]);
  let P: V3;
  if (seat) P = [st.shift, LEG.hip * s - seat.down, st.fore];
  else {
    /* as high as both legs let it, a soft least of what each allows (gait.ts) */
    let sum = 1;
    const soft = 0.0045;
    for (const i of [0, 1]) {
      const a = on.ankles[i]!, h = hipOf(i), dx = a[0] - st.shift - h[0], dz = a[2] - st.fore - h[2], flat = Math.min(L * L * 0.92, dx * dx + dz * dz);
      sum += Math.exp((LEG.hip * s + h[1] - a[1] - Math.sqrt((L * 0.9985) ** 2 - flat)) / soft);
    }
    P = [st.shift, LEG.hip * s - Math.max(soft * Math.log(sum), st.drop), st.fore];
  }
  q[0] = qp; t[0] = P;
  /* the chest over the waist */
  const qc = qmul(qmul(turnZ(-st.roll), turnX(-st.lean - 0.6 * st.stoop)), turnY(st.turn));
  const T = add(P, turned(qp, [0, (JOINT.waist - LEG.hip) * s, 0]));
  q[1] = qc; t[1] = T;
  const neck = add(T, turned(qc, [0, (JOINT.neck - JOINT.waist) * s, -(st.reach + 0.05 * st.stoop) * s]));
  q[2] = qmul(qmul(turnY(st.yaw), turnX(st.nod)), turnZ(-st.cock)); t[2] = neck;
  for (const [i, arm] of [st.left, st.right].entries()) {
    const b = armBones(arm, i ? 1 : -1, qc, T, s, out, st.shrug, q[2], t[2]), k = i ? 6 : 3;
    for (let j = 0; j < 3; j++) { q[k + j] = b.q[j]!; t[k + j] = b.t[j]!; }
  }
  for (const i of [0, 1]) {
    const side = i ? 1 : -1, H = add(P, hipOf(i)), k = 9 + 3 * i;
    const hip: V3 = [side * LEG.hipX, LEG.hip, 0], knee: V3 = [side * LEG.hipX * 0.92, LEG.knee, 0.005], ankle: V3 = [side * LEG.ankleX, LEG.ankle, 0.01], a = sub(knee, hip), b = sub(ankle, knee);
    if (seat?.kneel) {
      const q1 = qmul(turnZ(side * seat.apart), turnX(0.05 + 0.35 * st.lean)), q2 = turnX(-1.5), K = add(H, turned(q1, by(a, s)));
      q[k] = q1; t[k] = H; q[k + 1] = q2; t[k + 1] = K; q[k + 2] = turnX(-2.25); t[k + 2] = add(K, turned(q2, by(b, s)));
      continue;
    }
    if (seat) {
      const q1 = qmul(turnZ(side * (0.02 + seat.apart)), turnX(1.45)), q2 = qmul(q1, turnX(-1.5 + seat.feet[i]!)), K = add(H, turned(q1, by(a, s))), f = seat.feet[i]!;
      q[k] = q1; t[k] = H; q[k + 1] = q2; t[k + 1] = K;
      q[k + 2] = qmul(q2, qmul(turnZ(-side * (0.02 + seat.apart)), turnX(-f * (f > 0 ? 0.55 : 1)))); t[k + 2] = add(K, turned(q2, by(b, s)));
      continue;
    }
    /* the knee is found from the lengths of the thigh and the shin, bent the way the foot points */
    const at = on.ankles[i]!, yaw = on.yaws[i]!, A: V3 = [at[0], at[1], at[2]], l1 = long(a) * s, l2 = long(b) * s, d = sub(A, H), D = clamp(long(d), Math.abs(l1 - l2) + 1e-3, 0.99995 * (l1 + l2)), u = unit(d);
    const c = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), f: V3 = [-Math.sin(yaw * 0.6), 0, -Math.cos(yaw * 0.6)], ahead = unit(sub(f, by(u, dot(f, u))));
    const K = add(add(H, by(u, l1 * c)), by(ahead, l1 * Math.sqrt(1 - c * c))), front: V3 = [0, 0, -1];
    q[k] = lay(a, front, sub(K, H), ahead); t[k] = H;
    q[k + 1] = lay(b, front, sub(A, K), ahead); t[k + 1] = K;
    q[k + 2] = qmul(turnY(yaw), turnX(-at[3])); t[k + 2] = A;
  }
  return { q, t, curl: [st.left.curl, st.right.curl] };
}

/* ———— from one thing to another ———— */
const n = (a: number, b: number, k: number): number => a + (b - a) * k;
/** The body of a stance part of the way to another; the arms stay the first one's (they are led over by their bones: `led`). */
export function leaning(a: Stance, b: Stance, k: number): Stance {
  if (k <= 0) return a;
  const o = { ...a };
  for (const key of ['lean', 'stoop', 'roll', 'turn', 'shift', 'tilt', 'hips', 'drop', 'fore', 'yaw', 'nod', 'cock', 'reach', 'shrug'] as const) o[key] = n(a[key], b[key], Math.min(1, k));
  return o;
}
/** An arm of the bones led part of the way to another way of holding it: each turn the short way round, the joints following. */
export function led(b: Bones, side: -1 | 1, arm: Arm, k: number, s: number, out: number, shrug = 0): void {
  if (k <= 0) return;
  const to = armBones(arm, side, b.q[1]!, b.t[1]!, s, out, shrug, b.q[2]!, b.t[2]!), j = side > 0 ? 6 : 3;
  const up: V3 = [side * JOINT.elbowOut * s, (JOINT.elbow - JOINT.shoulder) * s, JOINT.elbowZ * s], low: V3 = [side * (JOINT.wristOut - JOINT.elbowOut) * s, (JOINT.wrist - JOINT.elbow) * s, (JOINT.wristZ - JOINT.elbowZ) * s];
  for (let m = 0; m < 3; m++) b.q[j + m] = between(b.q[j + m]!, to.q[m]!, k);
  b.curl[side > 0 ? 1 : 0] = n(b.curl[side > 0 ? 1 : 0], arm.curl, Math.min(1, k));
  b.t[j] = mix(b.t[j]!, to.t[0], Math.min(1, k)); b.t[j + 1] = add(b.t[j]!, turned(b.q[j]!, up)); b.t[j + 2] = add(b.t[j + 1]!, turned(b.q[j + 1]!, low));
}

/* ———— a hat in the hand (H-20) ———— */
/** a turn and a place that carry a point of the figure at rest to where it is: x → place + turn · x */
export interface Carried { q: Q4; t: V3 }
/** how the hat lies in the right hand that has just taken hold of it on the head: the hand's own frame, whatever the body does after */
export function gripOf(arm: Arm, s: number, out: number): Carried {
  const b = bonesOf(upright(), { ankles: [[-LEG.ankleX * s, LEG.ankle * s, 0, 0], [LEG.ankleX * s, LEG.ankle * s, 0, 0]], yaws: [0, 0] }, s, out);
  led(b, 1, arm, 1, s, out);
  const r = back(b.q[8]!), h = onHead(b, s);
  return { q: qmul(r, h.q), t: turned(r, sub(h.t, b.t[8]!)) };
}
const onHead = (b: Bones, s: number): Carried => ({ q: b.q[2]!, t: sub(b.t[2]!, turned(b.q[2]!, [0, JOINT.neck * s, 0])) });
/** where the hat is: on the head, or in the hand as it was gripped */
export function hatOf(b: Bones, grip: Carried, s: number, off: number): Carried {
  const h = onHead(b, s), q = b.q[8]!;
  return off <= 0 ? h : { q: between(h.q, qmul(q, grip.q), off), t: mix(h.t, add(b.t[8]!, turned(q, grip.t)), Math.min(1, off)) };
}

/* ———— the row of the texture ———— */
/** the joints of the bones at rest, of a figure 1.7 m tall whose shoulders stand `out` from the middle */
export function jointsOf(out: number): V3[] {
  const arm = (k: number): V3[] => [[k * out, JOINT.shoulder, 0], [k * (out + JOINT.elbowOut), JOINT.elbow, JOINT.elbowZ], [k * (out + JOINT.wristOut), JOINT.wrist, JOINT.wristZ]];
  const leg = (k: number): V3[] => [[k * LEG.hipX, LEG.hip, 0], [k * LEG.hipX * 0.92, LEG.knee, 0.005], [k * LEG.ankleX, LEG.ankle, 0.01]];
  return [[0, LEG.hip, 0], [0, JOINT.waist, 0], [0, JOINT.neck, 0], ...arm(-1), ...arm(1), ...leg(-1), ...leg(1)];
}
/** the way the upper arm and the forearm run at rest: they twist about it */
export const RUN = { up: unit([JOINT.elbowOut, JOINT.elbow - JOINT.shoulder, JOINT.elbowZ]), fore: unit([JOINT.wristOut - JOINT.elbowOut, JOINT.wrist - JOINT.elbow, JOINT.wristZ - JOINT.elbowZ]) } as const;
/** how far `q` turns a bone about its own run `u` beyond the shortest way there from `from` */
function twist(from: Q4, q: Q4, u: V3): number {
  const r = qmul(back(from), q), d = turned(r, u), c = dot(u, d);
  if (c < -0.999) return 0;
  const a = cross(u, d), l = Math.hypot(a[0], a[1], a[2], 1 + c), w: Q4 = [a[0] / l, a[1] / l, a[2] / l, (1 + c) / l], k = qmul(back(w), r);
  const angle = 2 * Math.atan2(dot([k[0], k[1], k[2]], u), k[3]);
  return angle > Math.PI ? angle - 2 * Math.PI : angle < -Math.PI ? angle + 2 * Math.PI : angle;
}
/** The bones laid into a row of the texture at `o`. A sleeve does not wring at the shoulder: the twist of an arm is given over to its
 *  length, and so is the forearm's to the wrist. */
export function layOut(b: Bones, to: Float32Array, o: number): void {
  for (let i = 0; i < BONES; i++) {
    const q = b.q[i]!, t = b.t[i]!, side = i < 6 ? -1 : 1, run = (v: V3): V3 => [side * v[0], v[1], v[2]];
    to[o + 12 * i] = q[0]; to[o + 12 * i + 1] = q[1]; to[o + 12 * i + 2] = q[2]; to[o + 12 * i + 3] = q[3];
    to[o + 12 * i + 4] = t[0]; to[o + 12 * i + 5] = t[1]; to[o + 12 * i + 6] = t[2];
    to[o + 12 * i + 7] = i === 3 || i === 6 ? -twist(b.q[1]!, q, run(RUN.up)) : i === 4 || i === 7 ? twist(q, b.q[i + 1]!, run(RUN.fore)) : 0;
  }
  to[o + 12 * BONES + 2] = b.curl[0]; to[o + 12 * BONES + 3] = b.curl[1];
}

/* ———— the shader's side of it ———— */
/** how a vertex follows the bones: `aSkin.x` = one bone + 16 · another + 256 · its kind, `y` the share of the other, `z` by the kind:
 *  the part of the twist down an arm, the middle of an eye. A hat goes with the head but in a hand (people.ts); the lower lip and the dark between the lips, `y` how
 *  far a point goes down with an open mouth (V-8) */
export const KIND = { flesh: 0, skirt: 1, lid: 2, finger: 3, thumb: 4, prop: 5, hat: 6, lip: 7 } as const;
/** a hand as it is modelled is this far closed; the shader closes and opens it from there */
export const CURL = 0.24;
export const skinCode = (a: number, b: number, kind = 0): number => a + 16 * b + 256 * kind;
/** the bone that is none: what stands on the ground by itself */
export const GROUND = 15;
const n4 = (x: number): string => x.toFixed(4), v3 = (v: V3): string => `vec3(${v.map(n4).join(', ')})`;
/** GLSL: `limbed` — a point of the figure at rest carried by its bones, `turnQ` the turn its normal takes. `uBones` holds a row a figure. */
export const BONES_GLSL = /* glsl */ `
uniform highp sampler2D uBones;
vec4 boneAt(int f, int i) { return texelFetch(uBones, ivec2(i, f), 0); }
vec3 qTurn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 qMul(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
vec4 qPart(vec4 a, vec4 b, float k) { return normalize(mix(a, dot(a, b) < 0. ? -b : b, k)); }
/* the turn and the joint of a bone, the twist of an arm let off by the part z */
void boneOf(int f, int i, float z, out vec4 q, out vec4 t, out vec3 j) {
  q = boneAt(f, 3 * i); t = boneAt(f, 3 * i + 1); j = boneAt(f, 3 * i + 2).xyz;
  if (z != 0. && t.w != 0.) {
    vec3 u = i == 3 || i == 6 ? ${v3(RUN.up)} : ${v3(RUN.fore)}; if (i < 6) u.x = -u.x;
    float h = .5 * t.w * z; q = qMul(q, vec4(u * sin(h), cos(h)));
  }
}
/* the fingers closed on a thing or opened: the whole finger bends along its length; the thumb goes over it */
void closed(inout vec3 p, inout vec4 q, vec3 j, float inn, float by, float s, bool thumb) {
  if (thumb) {
    vec3 k = j + vec3(inn * .004, -.027, -.021) * s, d = p - k; float a = by * .55, c = cos(a * inn), n = sin(a * inn);
    p = k + vec3(c * d.x - n * d.y, n * d.x + c * d.y, d.z); q = vec4(0., 0., sin(a * inn * .5), cos(a * inn * .5));
    return;
  }
  float al = j.y - .083 * s - p.y;
  if (al <= 0. || abs(by) < .004) return;
  float T = by * 3.1, L = .076 * s, h = T * al / L, R = L / T, x0 = j.x + inn * .004 * s, m = (p.x - x0) * inn;
  p.y = j.y - .083 * s - (R - m) * sin(h); p.x = x0 + inn * (R - (R - m) * cos(h));
  q = vec4(0., 0., sin(inn * h * .5), cos(inn * h * .5));
}
vec3 limbed(vec3 p, int f, vec3 skin, float s, vec4 own, vec4 sat, out vec4 turnQ) {
  int code = int(skin.x + .5), a = code & 15, b = (code >> 4) & 15, kind = code >> 8;
  turnQ = vec4(0., 0., 0., 1.);
  if (a == ${GROUND}) return p;
  vec4 qa, ta, first = turnQ; vec3 ja;
  boneOf(f, a, a == 3 || a == 4 || a == 6 || a == 7 ? skin.z : 0., qa, ta, ja);
  /* what is in the hands is there while it is used: it comes out of the hand and goes back into it */
  if (kind == ${KIND.prop}) { vec3 from = a == 1 ? vec3(0., 1.12, -.26) * s : ja - vec3(0., .06 * s, 0.); p = from + (p - from) * (abs(sat.y - skin.z) < .5 ? sat.z : 0.); }
  else if (kind == ${KIND.finger} || kind == ${KIND.thumb}) closed(p, first, ja, a == 5 ? 1. : -1., (a == 5 ? own.z : own.w) - ${n4(CURL)}, s, kind == ${KIND.thumb});
  if (skin.y <= 0.) { turnQ = qMul(qa, first); return ta.xyz + qTurn(qa, p - ja); }
  vec4 qb, tb; vec3 jb;
  boneOf(f, b, b == 3 || b == 6 ? 1. : 0., qb, tb, jb);
  /* about the joint between them, by a turn part of the way: a bent sleeve keeps its breadth */
  turnQ = qPart(qa, qb, skin.y);
  return mix(ta.xyz + qTurn(qa, jb - ja), tb.xyz, skin.y) + qTurn(turnQ, p - jb);
}`;
/** how far one who kneels is let down (m of a figure 1.7 m tall): the knees on the ground in their cloth */
export const KNEEL = LEG.knee - 0.062;
