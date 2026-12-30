/* field3d/torzhok-morning/meeting.ts — G-8, step 1: ten seconds by the carriage's door. Kutuzov has just noticed the boy; he asks
   «Как звать тебя, братец?»; the boy answers «Гришка. Коней запрягаю.» Everything is a function of the second: the same frame at any
   seek. Each of them looks first with the eyes, then turns the head, then the breast; an arm starts at the shoulder and ends in the
   fingers. The boy is light and quick and cannot stand still; the old man is heavy and slow and sits. */
import { at as clipAt, isHead, over } from '../living/motion';
import type { Asked, Face, Grip, Led, Pose } from '../living/rig';
import { about, clamp, ID, mix, mul, own, part, reach, smooth, wander, type Q, type V } from '../living/q';
import type { Motion } from '../living/data';
import type { Boy } from './grishka';
import type { Prince } from './kutuzov';
import { LINES, type Voices } from './talk';
import { COACH } from './carriage';

const X: V = [1, 0, 0], Y: V = [0, 1, 0], Z: V = [0, 0, 1];
const bump = (a: number, b: number, c: number, d: number, x: number): number => smooth(a, b, x) * (1 - smooth(c, d, x));
const OPEN: Grip = { f: [0.12, 0.16, 0.2, 0.26], thumb: [0.2, 0.15], apart: 0.55 }, LOOSE: Grip = { f: [0.3, 0.38, 0.46, 0.52], thumb: [0.3, 0.3], apart: 0.5 };
const grip = (a: Grip, b: Grip, k: number): Grip => ({ f: a.f.map((x, i) => x + (b.f[i]! - x) * k) as Grip['f'], thumb: [a.thumb[0] + (b.thumb[0] - a.thumb[0]) * k, a.thumb[1] + (b.thumb[1] - a.thumb[1]) * k], apart: a.apart + (b.apart - a.apart) * k });

/** where each of them is: metres of the yard, the carriage's near wall at z = 0, its door's middle at x = 0, the horses toward +x */
export const PLACE = { coachZ: -COACH.half, prince: { at: [-0.36, COACH.floor, -0.33] as V, turn: Math.PI / 2 }, boy: { at: [1.02, 0, 1.12] as V, turn: -2.42 }, horses: [3.4, 1.35, 0.5] as V };
/** when things happen, by the lengths of the two lines (a recording changes them, and everything after moves with it) */
export function times(v: Voices): { ask: number; asked: number; answer: number; second: number; answered: number; end: number } {
  const q = v.of('kutuzov-1'), a = v.of('grishka-3'), ask = 1.3, asked = ask + q.len, answer = asked + 0.95, second = answer + (a.starts[1] ?? a.len * 0.42), answered = answer + a.len;
  return { ask, asked, answer, second, answered, end: answered + 2.7 };
}
/** a world point in a man's own frame */
const into = (p: V, at: V, turn: number, scale: number): V => { const x = p[0] - at[0], y = p[1] - at[1], z = p[2] - at[2], c = Math.cos(turn), s = Math.sin(turn); return [(c * x - s * z) / scale, y / scale, (s * x + c * z) / scale]; };
type Look = [t: number, to: V];
/** where the eyes are by now, then the head, then the breast: each starts later and takes longer than the one before */
function follow(keys: Look[], eye: V, t: number, lag: number, dur: number): [number, number] {
  let yaw = 0, pitch = 0; keys.forEach(([t0, to], i) => { const d: V = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]], y = Math.atan2(d[0], d[2]), p = Math.atan2(d[1], Math.hypot(d[0], d[2])), k = i === 0 ? 1 : reach(t0 + lag, t0 + lag + dur, t); yaw += (y - yaw) * k; pitch += (p - pitch) * k; });
  return [yaw, pitch];
}
/** the head's turn over a breast already turned by `base`: to the side, then up or down in its own turned frame, then the lean of the head */
const headTurn = (base: number, yaw: number, pitch: number, tilt: number): Q => mul(about(Y, base), mul(mul(about(Y, yaw), mul(about(X, -pitch), about(Z, tilt))), about(Y, -base)));
const necks = (d: Q): Record<string, Q> => ({ nk1: part(d, 0.3), nk2: part(d, 0.3), head: part(d, 0.4) });
/** the shirt lies over the thighs: where they are this frame (living/look.ts `under`) */
function thighsOf(P: { man: { rig: { X: V[]; i: Record<string, number> } }; thighs: { uThigh: { value: { set: (x: number, y: number, z: number, w: number) => unknown }[] }; uKnee: { value: { set: (x: number, y: number, z: number, w: number) => unknown }[] } } }, girth: number): void { const R = P.man.rig; (['L', 'R'] as const).forEach((d, n) => { const a = R.X[R.i['thigh' + d]!]!, b = R.X[R.i['shin' + d]!]!; P.thighs.uThigh.value[n]!.set(a[0], a[1], a[2], 0.112 * girth); P.thighs.uKnee.value[n]!.set(b[0], b[1], b[2], 0.106 * girth); }); }
/** the recorded head let go of (the man who was recorded looked about him; ours has someone to look at) */
const level = (m: Motion, p: Pose, k: number): Pose => ({ ...p, loc: p.loc.map((q, i) => (isHead(m.bones[i]!) ? mix(q, ID, k) : q)) });
const blink = (id: string, t: number, every: number, long: number): number => { let v = 0; for (const n of [Math.floor(t / every) - 1, Math.floor(t / every)]) { const at = (n + 0.15 + 0.7 * own(id, 500 + n)) * every; v = Math.max(v, bump(at, at + 0.38 * long, at + 0.5 * long, at + long, t)); } return v; };

export interface Caption { who: 'grishka' | 'kutuzov'; text: string; key: string }
export class Meeting {
  readonly T: ReturnType<typeof times>;
  constructor(private readonly m: Motion, readonly boy: Boy, readonly prince: Prince, readonly voices: Voices) { this.T = times(voices); }
  /** the world place of a man's head, after `at` (for the camera and for the sound) */
  head(who: 'grishka' | 'kutuzov'): V { const P = who === 'grishka' ? PLACE.boy : PLACE.prince, s = who === 'grishka' ? this.boy.scale : 1, rig = (who === 'grishka' ? this.boy.person : this.prince.person).man.rig, h = rig.X[rig.i.head!]!, c = Math.cos(P.turn), n = Math.sin(P.turn); return [P.at[0] + s * (c * h[0] + n * h[2]), P.at[1] + s * (h[1] + 0.09), P.at[2] + s * (-n * h[0] + c * h[2])]; }
  caption(t: number): Caption | null { const T = this.T; return t >= T.ask && t < T.asked + 0.25 ? { who: 'kutuzov', text: LINES['kutuzov-1'].text, key: 'kutuzov-1' } : t >= T.answer && t < T.answered + 0.3 ? { who: 'grishka', text: LINES['grishka-3'].text, key: 'grishka-3' } : null; }

  at(t: number): void { this.princeAt(t); this.boyAt(t); }

  private princeAt(t: number): void {
    const { T, m } = this, P = this.prince.person, rig = P.man.rig, J = rig.J, i = rig.i, id = 'kutuzov', say = this.voices.of('kutuzov-1'), u = t - T.ask, jaw = say.open(u), speaking = bump(T.ask - 0.1, T.ask + 0.15, T.asked - 0.1, T.asked + 0.2, t);
    /* he sits on the edge of the hind seat, turned to the door's light, heavy on his right forearm. Under it a slow recorded waiting, a
       third of its pace, gives the trunk the small life of a man who is not a statue */
    const rec = clipAt(m, 'oldWait', 4 + 0.3 * t), still = clipAt(m, 'oldWait', 4); let p: Pose = level(m, over(m, rec, still, (b) => (/^(thigh|shin|foot|toe|hips)/.test(b) ? 1 : 0.55)), 1);
    const hipY = COACH.seat - COACH.floor + 0.13, breathe = Math.sin(t * 1.25 + 0.6), breath = 1.25 * breathe + 1.6 * bump(T.ask - 0.75, T.ask - 0.1, T.ask + 0.3, T.asked, t);
    p = { ...p, at: [0.004 * wander(id, 1, t, 3.1), hipY / rig.size + 0.002 * breathe, 0.003 * wander(id, 2, t, 2.7)], feet: [0.11, 0, 0.42, 0.12, -0.1, 0, 0.4, -0.1] };
    /* ---- the look: the boy; when the boy points at the horses, the eyes go there and come back, the head hardly follows ---- */
    const boyHead = this.boyHeadGuess, toBoy = into(boyHead, PLACE.prince.at, PLACE.prince.turn, 1), toHorses = into(PLACE.horses, PLACE.prince.at, PLACE.prince.turn, 1), eye: V = [0, hipY + (J[i.eyeL!]![1] - J[0]![1]) - 0.03, 0.16];
    const glance = T.second + 0.75, keys: Look[] = [[-9, toBoy], [glance, toHorses], [glance + 0.85, toBoy]], headKeys: Look[] = [[-9, toBoy], [glance, [toBoy[0] * 0.75 + toHorses[0] * 0.25, toBoy[1], toBoy[2] * 0.75 + toHorses[2] * 0.25]], [glance + 0.85, toBoy]];
    const [ey, ep] = follow(keys, eye, t, 0, 0.16), [hy0, hp0] = follow(headKeys, eye, t, 0.2, 1.15), set = -0.42 /* the trunk's own turn to the window */;
    /* (the head is carried a little short of the eyes: an old man looks out of the corners rather than turn all the way) */
    const nod = 0.055 * bump(T.asked - 0.75, T.asked - 0.35, T.asked - 0.2, T.asked + 0.5, t) + 0.07 * bump(T.answered + 0.5, T.answered + 1.05, T.answered + 1.2, T.answered + 2.1, t), tilt = 0.05 * smooth(T.ask - 0.4, T.ask + 0.6, t) + 0.02 * wander(id, 5, t, 2.9);
    const hy = (hy0 - set) * 0.82 + 0.015 * wander(id, 3, t, 3.3), hp = hp0 * 0.45 - nod + 0.012 * wander(id, 4, t, 2.3), lean = 0.035 * smooth(T.ask - 0.6, T.ask + 0.5, t) /* he comes a little forward to the boy as he speaks */;
    const add: Record<string, Q> = {
      thighL: about(X, -1.35), thighR: about(X, -1.38),
      sp1: mul(about(Y, 0.4 * set), about(X, 0.03 + lean)), sp2: mul(about(Y, 0.3 * set), about(X, 0.03)), sp4: mul(about(Y, 0.3 * set), about(X, 0.06 + 0.5 * lean)),
      ...necks(headTurn(set, hy, hp + 0.12, tilt)) };
    /* ---- the hands: the left on his knee; the right forearm on the door's sill, and with the question the hand opens toward the boy:
            the upper arm first, the wrist turning last ---- */
    const sill = into([0.14, COACH.window.y[0] + 0.062, -0.03], PLACE.prince.at, PLACE.prince.turn, 1), lift = reach(T.ask + 0.1, T.ask + 0.75, t) * (1 - reach(T.asked + 0.15, T.asked + 1.3, t)), turnOut = reach(T.ask + 0.3, T.ask + 0.95, t) * (1 - reach(T.asked + 0.3, T.asked + 1.4, t));
    /* (the hand stays on the sill, below his face: it only opens) */
    const right: Led = { at: [sill[0] + 0.02 * lift, sill[1] + 0.012 * lift, sill[2] + 0.02 * lift], turn: rig.hold('R', [-0.35 - 0.2 * turnOut, -0.12 + 0.1 * turnOut, 1], [0.1 - 0.5 * turnOut, -1 + 0.55 * turnOut, 0.1]), k: 1, low: 0.6 };
    const left: Led = { at: [0.13, hipY + 0.085, 0.3], turn: rig.hold('L', [-0.25, -0.15, 1], [0, -1, 0.2]), k: 1, low: 0.8 };
    /* ---- the face: tired and kind; the smile comes into the eyes before the mouth; the right eye half shut always ---- */
    const warm = 0.3 + 0.35 * smooth(T.ask - 0.6, T.ask + 0.5, t) + 0.3 * bump(T.asked - 0.9, T.asked - 0.3, T.asked + 0.5, T.asked + 1.4, t) + 0.2 * smooth(T.answer + 0.2, T.answer + 1.1, t) + 0.22 * smooth(T.second + 0.9, T.second + 2.0, t), asks = bump(T.ask - 0.2, T.ask + 0.5, T.asked - 0.1, T.asked + 0.9, t);
    P.mood.uFeel.value.set(Math.min(1.2, warm) * (1 - 0.15 * jaw), 0, 0.3 * asks, 0);
    const shut = Math.max(blink(id, t, 4.3, 0.34), bump(glance - 0.05, glance + 0.1, glance + 0.16, glance + 0.36, t), bump(glance + 0.8, glance + 0.95, glance + 1.0, glance + 1.25, t));
    const face: Face = { lids: Math.max(0.1, shut), squint: 0.04 + 0.16 * warm, brow: 0.25 * asks, jaw: 0.5 * jaw + 0.02, eyes: [clamp((ey - set - hy) * 0.9, -0.55, 0.55), clamp(ep - hp, -0.4, 0.4)] };
    const ask: Asked = { led: { L: left, R: right }, grip: { L: LOOSE, R: grip(LOOSE, OPEN, turnOut) }, add, face, breath: breath + 0.4 * speaking * Math.sin(u * 9) };
    rig.solve(p, ask); this.hurtEye(shut); this.prince.wear();
  }
  /** the hurt right eye: its lid lies lower than the other's and its look goes a little wide of the other's (the rig sets both alike) */
  private hurtEye(shut: number): void { const rig = this.prince.person.man.rig, i = rig.i, W = rig.W; W[i.lidR!] = mul(W[i.lidR!]!, about(X, 0.11 * (1 - shut))); W[i.eyeR!] = mul(W[i.eyeR!]!, mul(about(Y, -0.07), about(X, 0.03))); (rig as unknown as { write: () => void }).write(); }

  /** the boy's head before he is solved this frame: where the old man looks (the boy hardly leaves his place) */
  private get boyHeadGuess(): V { const s = this.boy.scale, rig = this.boy.person.man.rig; return [PLACE.boy.at[0], s * (rig.J[rig.i.eyeL!]![1] - 0.02), PLACE.boy.at[2]]; }

  private boyAt(t: number): void {
    const { T, m } = this, B = this.boy, P = B.person, rig = P.man.rig, J = rig.J, i = rig.i, id = 'grishka', say = this.voices.of('grishka-3'), u = t - T.answer, jaw = say.open(u), speaking = bump(T.answer - 0.05, T.answer + 0.1, T.answered - 0.1, T.answered + 0.15, t);
    /* a recorded waiting (the seconds of it in which both feet keep their places), gone through forward and back at about
       its own pace: the weight goes from leg to leg, the hips and the shoulders after it, and the soles stay where they are */
    let p: Pose = level(m, clipAt(m, 'bus', 2.95 + 1.85 * Math.sin(0.68 * t - 0.9), true), 0.85);
    /* asked, he rises on his toes for a breath and comes down; saying his name he grows by a finger's breadth */
    const up = 0.016 * bump(T.asked + 0.15, T.asked + 0.42, T.asked + 0.5, T.asked + 0.9, t) + 0.007 * bump(T.answer - 0.1, T.answer + 0.2, T.second - 0.2, T.second + 0.3, t), breathe = Math.sin(t * 2.9 + 1), breath = 0.9 * breathe + 1.9 * bump(T.answer - 0.55, T.answer - 0.08, T.answer + 0.2, T.second - 0.2, t) + 1.3 * bump(T.second - 0.4, T.second - 0.05, T.second + 0.3, T.answered, t);
    p = { ...p, at: [p.at[0], p.at[1] + up / B.scale + 0.0015 * breathe, p.at[2]] };
    /* ---- the look: up at the old man; a quick look at the horses he is about to name, and back; down for a moment when it is said ---- */
    const eye: V = [p.at[0], p.at[1] * rig.size + (J[i.eyeL!]![1] - J[0]![1]), p.at[2] * rig.size + 0.07], prince = into(this.head('kutuzov'), PLACE.boy.at, PLACE.boy.turn, B.scale), horses = into(PLACE.horses, PLACE.boy.at, PLACE.boy.turn, B.scale), ground: V = [prince[0] * 0.5, 0.75, prince[2] * 0.5];
    const g1 = T.second - 0.36, g2 = T.second + 0.22, g3 = T.answered + 0.55, g4 = g3 + 0.7, keys: Look[] = [[-9, prince], [T.asked + 0.02, [prince[0] + 0.25, prince[1] - 0.05, prince[2]]], [T.asked + 0.5, prince], [g1, horses], [g2, prince], [g3, ground], [g4, prince]];
    /* (the head goes less than half the way to the horses: he will not take his eyes off the old man for long) */
    const part0 = (to: V): V => [prince[0] + 0.42 * (to[0] - prince[0]), prince[1] + 0.5 * (to[1] - prince[1]), prince[2] + 0.42 * (to[2] - prince[2])], headKeys: Look[] = keys.map(([k0, to]) => [k0, to === horses || to === ground ? part0(to) : to]);
    const [ey, ep] = follow(keys, eye, t, 0, 0.11), [hy0, hp0] = follow(headKeys, eye, t, 0.08, 0.4), [cy] = follow(headKeys, eye, t, 0.2, 0.7);
    const proud = smooth(T.answer - 0.3, T.answer + 0.25, t) * (1 - 0.6 * smooth(T.answered + 0.4, T.answered + 1.4, t)), beat = 0.07 * bump(T.answer + 0.05, T.answer + 0.2, T.answer + 0.28, T.answer + 0.6, t) + 0.05 * bump(T.second + 0.75, T.second + 0.95, T.second + 1.05, T.second + 1.5, t);
    const chest = 0.16 * cy, hy = (hy0 - chest) * 0.85 + 0.02 * wander(id, 3, t, 1.1), hp = hp0 * 0.72 + 0.06 * proud - beat + 0.015 * wander(id, 4, t, 0.9), tilt = 0.06 * wander(id, 5, t, 1.6) - 0.07 * bump(T.asked + 0.1, T.asked + 0.5, T.answer - 0.1, T.answer + 0.3, t);
    const add: Record<string, Q> = { sp2: about(Y, 0.4 * chest), sp4: mul(about(Y, 0.6 * chest), about(X, -0.05 * proud)), ...necks(headTurn(chest, hy, hp, tilt)) };
    /* ---- «Коней запрягаю»: the look has gone to the horses; then the shoulder, the elbow, and the hand last, the thumb toward them. It
            comes down more slowly than it went up, by the way of the elbow ---- */
    const s0 = T.second - 0.3, rise = reach(s0 + 0.12, s0 + 0.62, t), fall = reach(T.second + 0.95, T.second + 1.75, t), k = rise * (1 - fall), sh = J[i.armR!]!, flick = reach(s0 + 0.4, s0 + 0.78, t) * (1 - fall);
    const hx = horses[0] - sh[0], hz = horses[2] - sh[2], hl = Math.hypot(hx, hz) || 1, dir: V = [hx / hl, 0, hz / hl], wob = 0.012 * Math.sin((t - s0) * 7) * k * (1 - flick * 0.5);
    /* (a boy's gesture, not an orator's: the elbow stays by his side, the forearm swings out, the fist with its thumb jerks twice toward the horses) */
    const jerk = 0.035 * (bump(s0 + 0.5, s0 + 0.62, s0 + 0.7, s0 + 0.9, t) + 0.7 * bump(s0 + 0.95, s0 + 1.05, s0 + 1.12, s0 + 1.3, t));
    const right: Led = { at: [sh[0] + dir[0] * (0.015 + 0.03 * flick + 1.6 * jerk) + 0.02, sh[1] - 0.2 + 0.03 * flick + wob, sh[2] + dir[2] * (0.015 + 0.03 * flick + 1.6 * jerk) + 0.2], turn: rig.hold('R', [dir[0], 0.35, dir[2] + 0.3], [-0.2, 0.3, 1]), k, low: 1 };
    const point: Grip = { f: [0.55, 0.8, 0.9, 0.95], thumb: [0.0, 0.0], apart: 0.4 };
    /* ---- the face ---- */
    const awe = 0.55 * (1 - smooth(T.answer - 0.2, T.answer + 0.6, t)) + 0.5 * bump(T.asked - 0.05, T.asked + 0.3, T.asked + 0.6, T.answer + 0.2, t), glad = 0.12 + 0.3 * smooth(T.asked + 0.3, T.answer, t) + 0.3 * smooth(T.second, T.answered, t) + 0.25 * smooth(g4, g4 + 0.6, t);
    P.mood.uFeel.value.set(glad * (1 - 0.3 * jaw), 0.12 * (1 - smooth(T.asked, T.answer, t)), clamp(awe), 0);
    const shut = Math.max(blink(id, t, 2.3, 0.2), bump(g1 - 0.03, g1 + 0.05, g1 + 0.09, g1 + 0.2, t), bump(g3, g3 + 0.08, g3 + 0.12, g3 + 0.26, t), bump(T.asked + 0.02, T.asked + 0.09, T.asked + 0.13, T.asked + 0.25, t));
    const face: Face = { lids: Math.max(shut, 0.02 - 0.05 * awe), squint: 0.14 * glad, brow: 0.5 * awe + 0.2 * proud, jaw: 0.42 * jaw, eyes: [clamp(ey - chest - hy, -0.6, 0.6), clamp(ep - hp, -0.45, 0.45)] };
    /* (the left hand is never quiet: the fingers close on nothing and open again) */
    const fid = 0.5 + 0.5 * wander(id, 8, t, 0.55);
    const ask: Asked = { led: k > 0 ? { R: right } : {}, grip: { L: grip(OPEN, { f: [0.6, 0.7, 0.75, 0.8], thumb: [0.5, 0.4], apart: 0.3 }, fid), R: grip(LOOSE, point, flick) }, add, face, breath: breath + 0.5 * speaking * Math.sin(u * 11) };
    rig.solve(p, ask); thighsOf(P, 0.64);
  }
}
