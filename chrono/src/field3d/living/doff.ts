/* field3d/living/doff.ts — H-52: a man by the road knows the courier: his eyes find the rider first, then the head, then the body; the hand
   starts, thinks better of it, goes; it takes the cap by the edge, brings it down before the belt; the fingers work round the edge while
   he waits; he bows; puts the cap on, pulls it down, and looks after the man who has passed.
   Under it all goes a recording of a man waiting; the reach, the carrying and the bow are recordings too (CMU). What is ours: that the hand
   comes to the very edge of the cap, that the cap goes with the hand, the fingers, the eyes, the breath, and each man's own time. */
import type { Motion } from './data';
import type { Cap, CapState } from './cap';
import { adding, at, isArm, isHead, isLeg, isTrunk, over } from './motion';
import type { Asked, Grip, Led, Pose, Rig } from './rig';
import { about, clamp, cross, ID, inv, len, lerp, minus, mix, mul, own, plus, reach, rot, smooth, times, unit, wander, type Q, type V } from './q';

/** the three ways a cap comes off here: by its front edge, drawn forward and down; by the crown, lifted and pressed to the breast; from the
    back of the head, swept forward over the brow into the other hand */
export type Way = 'edge' | 'crown' | 'nape';
export interface Manner { id: string; way: Way; /** how long after the cap is down he bows */ bows: number; /** the hand that leads */ lead: 'L' | 'R'; /** how slowly he does things (1 as recorded) */ slow: number; base: string; /** which second of the recorded waiting goes at which second of his: quiet standing drawn out, steps at their own tempo */ through: [t: number, clip: number][]; mirror: boolean; /** how deep he bows */ bow: number; stoop: number; /** when he sees the rider */ sees: number; /** how long he fingers the cap */ holds: number; /** one hand or both on the cap while he waits */ both: boolean; tremble?: number }
interface Hand { at: V; turn: Q }
type Arm = [clip: string, second: number, share: number, /** the elbow drawn down (by itself: as much as the share) */ low?: number];
export interface Moment { pose: Pose; ask: Asked; cap: CapState; feel: [glad: number, worry: number, wonder: number, knit: number]; /** how far the cap has come off the head, m (over 0.3: off) */ off: number; /** what the cap does to the hair as it comes off, in the head's own frame, m */ tug: V }
const EASY: Grip = { f: [0.22, 0.27, 0.32, 0.37], thumb: [0.25, 0.22], apart: 0.45 }, OPEN: Grip = { f: [0.1, 0.08, 0.1, 0.16], tip: 0.5, thumb: [0.08, 0.08], apart: 0.62 }, PALM: Grip = { f: [0.2, 0.18, 0.22, 0.28], tip: 0.7, thumb: [0.3, 0.15], apart: 0.55 }, HOLD: Grip = { f: [0.42, 0.46, 0.5, 0.54], tip: 0.55, thumb: [0.75, 0.42], apart: 0.4 };
const grips = (a: Grip, b: Grip, k: (f: number) => number): Grip => { const m = (x: number, y: number, f: number): number => x + (y - x) * k(f); return { f: [m(a.f[0], b.f[0], 0), m(a.f[1], b.f[1], 1), m(a.f[2], b.f[2], 2), m(a.f[3], b.f[3], 3)], tip: m(a.tip ?? 0.75, b.tip ?? 0.75, 1), thumb: [m(a.thumb[0], b.thumb[0], 0.5), m(a.thumb[1], b.thumb[1], 0.5)], apart: m(a.apart, b.apart, 1) }; };
const bump = (a: number, b: number, c: number, d: number, x: number): number => smooth(a, b, x) * (1 - smooth(c, d, x));

export class Doff {
  readonly T: Record<'see' | 'try' | 'go' | 'touch' | 'lift' | 'held' | 'join' | 'joined' | 'bow' | 'bowed' | 'up' | 'on' | 'free' | 'down', number>;
  private readonly smooths: number; private readonly g: number; private readonly other: 'L' | 'R';
  constructor(private readonly rig: Rig, private readonly m: Motion, private readonly w: Manner, private readonly cap: Cap, private readonly crown: V, private readonly eyes: V) {
    this.g = w.lead === 'L' ? 1 : -1; this.other = w.lead === 'L' ? 'R' : 'L';
    const k = w.slow, see = w.sees, tr = see + 0.62 * k, go = tr + 0.72 * k, touch = go + (w.way === 'crown' ? 0.92 : 0.72) * k, lift = touch + (w.way === 'crown' ? 0.3 : 0.17) * k, held = lift + (w.way === 'nape' ? 0.7 : 0.8) * k, join = lift + (w.way === 'nape' ? -0.1 : 0.12) * k, joined = held + 0.08 * k, up = held + w.holds, on = up + 1.12 * k, free = on + 0.85 * k, down = free + 1.2 * k, bow = held + w.bows;
    /* the free hand puts the hair right: at once where the cap has ruffled it, else before it goes on again */
    this.smooths = w.way === 'crown' ? held + 0.35 : up - 1.9 * k;
    this.T = { see, try: tr, go, touch, lift, held, join, joined, bow, bowed: bow + 2.5 * k, up, on, free, down };
  }
  /** the recorded waiting, with the arms of another piece on it */
  private base(t: number): Pose { return at(this.m, this.w.base, along(this.w.through, t), this.w.mirror); }
  private arms(p: Pose, clip: string, ct: number): Pose { return over(this.m, p, at(this.m, clip, ct, this.g > 0), (b) => (isArm(b) ? 1 : 0)); }
  private hands(p: Pose, ask: Asked): { L: Hand; R: Hand } { this.rig.solve(p, { ...ask, led: {} }); const { X, W, i } = this.rig; return { L: { at: X[i.handL!]!, turn: W[i.handL!]! }, R: { at: X[i.handR!]!, turn: W[i.handR!]! } }; }

  at(t: number, seen: (t: number) => V): Moment {
    const { T, w, g, m, rig } = this, lead = w.lead, other = this.other, k = w.slow, id = w.id, J = rig.J, i = rig.i;
    /* ---- the trunk: he waits; the reach and the bow are laid over the waiting ---- */
    let p = this.base(t); const rest = at(m, 'cap', 0, g > 0), bowT = 0.15 + 2.95 * clamp((t - T.bow) / (T.bowed - T.bow));
    const armUp2 = bump(T.up, T.on, T.free, T.down, t), swing = 0.75 + 1.3 * smooth(T.up, T.free, t);
    /* going up: the whole of a man who puts his hair right (81_01), begun by the body before the hand; coming down: the same man's lowering (81_18).
       Going back on: a man who puts a cap on (79_28) */
    const pre = T.go - 0.28 * k, fixT = 0.05 + 1.15 * clamp((t - pre) / (T.touch - pre)) + 0.3 * clamp((t - T.touch) / (T.lift - T.touch)), wUp = bump(pre, pre + 0.2 * k, T.lift, T.lift + 0.32 * k, t), lowT = 0.4 + 1.0 * clamp((t - T.lift) / (T.held - T.lift)), wLow = bump(T.lift, T.lift + 0.32 * k, T.held, T.held + 0.5 * k, t);
    const layers: [Pose, Pose, number][] = []; if (wUp > 0) layers.push([at(m, 'fix', fixT, g > 0), at(m, 'fix', 0.05, g > 0), wUp]); const low0 = wLow > 0 ? at(m, 'lower', lowT, g > 0) : null; if (low0) layers.push([low0, at(m, 'lower', 1.6, g > 0), wLow]); if (armUp2 > 0) layers.push([at(m, 'cap', swing, g > 0), rest, 0.8 * armUp2]);
    for (const [a, b, s] of layers) p = adding(m, p, a, b, (n) => (isTrunk(n) ? 1 : n === 'hips' ? 0.7 : 0) * s);
    if (t > T.bow && t < T.bowed) { const from = at(m, 'bow', 0, w.mirror), to = at(m, 'bow', bowT, w.mirror), s = bump(T.bow, T.bow + 0.2, T.bowed - 0.5, T.bowed, t); p = adding(m, p, to, from, (b) => (b === 'hips' || isTrunk(b) ? w.bow : isHead(b) ? w.bow * 0.8 : 0) * s); }
    /* (his own head's waiting is let go of when there is something to look at) */
    const aware = smooth(T.see, T.see + 0.4, t), tr = p, still = at(m, w.base, w.through[0]![1], w.mirror); p = over(m, tr, still, (b) => (isHead(b) ? 0.75 * aware : isArm(b) ? 0.25 : 0));
    /* (what the head does in those pieces, whole: it goes to meet the hand) */
    for (const [a, b, s] of layers) p = adding(m, p, a, b, (n) => (isHead(n) ? (a === low0 ? 0.3 : 0.85) : 0) * s);
    const breath = Math.sin(t * (1.55 / Math.sqrt(k)) + 6.28 * own(id, 40)) * (0.8 + 0.5 * smooth(T.see, T.go, t)) + /* a breath in before the hand goes, let out as it comes down */ 1.7 * bump(T.go - 0.55 * k, T.go + 0.1 * k, T.touch, T.held, t) - 1.0 * bump(T.lift + 0.2 * k, T.held, T.held + 0.4, T.held + 1.5, t);
    /* the weight: from the leg he stood on to the other as the arm goes up, and back when he has stood a while; never quite settled */
    const stand = -g * (-0.5 + 1.4 * smooth(T.go - 0.35 * k, T.lift + 0.1 * k, t) - 1.5 * smooth(T.held + 0.9, T.held + 2.1 * k, t) + 1.3 * smooth(T.bowed - 0.3, T.bowed + 1.1, t) - 1.1 * smooth(T.up - 0.2, T.on, t)) + 0.35 * wander(id, 3, t, 2.6);
    p.at = plus(p.at, [0.006 * wander(id, 1, t, 2.2) + 0.024 * stand, 0.0012 * breath, 0.004 * wander(id, 2, t, 1.8)]);
    /* ---- where he looks: the eyes go at once, the head after them, the breast last and least ---- */
    const X = [1, 0, 0] as V, Y = [0, 1, 0] as V, rider = seen(t), eye = plus(p.at, [0, this.eyes[1] - J[0]![1], 0.08]);
    const roam = (q: number): V => { const s = 1.4 + 1.3 * own(id, 60), n = Math.floor(q / s), y = 1.3 * (own(id, 200 + n) - 0.5), d = own(id, 300 + n); return [Math.sin(y) * 6, d < 0.35 ? -0.6 : 0.9 + 0.8 * d, Math.cos(y) * 6]; };
    const downAt = (q: number): number => Math.max(bump(T.lift + 0.25, T.lift + 0.6, T.held + 0.45, T.held + 0.75, q), bump(T.bow + 1.9 * k, T.bow + 2.2 * k, T.bowed + 0.35, T.bowed + 0.6, q), bump(T.held + 0.18 * w.holds, T.held + 0.18 * w.holds + 0.2, T.held + 0.27 * w.holds, T.held + 0.27 * w.holds + 0.2, q), bump(T.up - 0.35, T.up - 0.1, T.up + 0.2, T.up + 0.4, q));
    /* (by the turn of the head and not by places: from a rider far off to the cap in the hands the eyes go evenly) */
    const angle = (v: V): [number, number] => { const d = minus(v, eye); return [Math.atan2(d[0], d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))]; }, turnTo = (a: [number, number], b: [number, number], u: number): [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const look = (q: number): [number, number] => turnTo(turnTo(angle(roam(q)), angle(rider), smooth(T.see, T.see + 0.09, q)), angle([0, 0.95, 0.42]), q > T.see ? downAt(q) : 0), /* (while the cap goes on he looks before him, then after the man who has passed) */ before = (q: number): number => 0.8 * bump(T.up - 0.1, T.up + 0.45 * k, T.on + 0.25 * k, T.free + 0.1 * k, q);
    const lag = (d: number): [number, number] => { let a = 0, b = 0; for (let n = 0; n < 6; n++) { const q = t - d * (0.35 + 0.26 * n), [x, y] = turnTo(look(q), [0, -0.12], before(q)); a += x / 6; b += y / 6; } return [a, b]; };
    const [ey, ep] = turnTo(look(t), [0, -0.12], before(t)), [hy, hp] = lag(0.3 * k), [ty] = lag(0.75 * k), turned = 0.32 * clamp(ty, -1.1, 1.1) * aware, share = 0.35 + 0.4 * aware, headYaw = share * clamp(hy, -1.25, 1.25) * (1 - (Math.sign(hy) === -g ? 0.45 : 0.12) * Math.max(bump(T.go, T.touch - 0.1, T.lift, T.held, t), bump(T.up + 0.3 * k, T.on - 0.1, T.free, T.down, t))) - turned, headPitch = clamp(-0.72 * hp * (0.4 + 0.6 * aware), -0.35, 0.5);
    const dip = 0.3 * bump(T.on - 0.35 * k, T.on, T.free - 0.15, T.free + 0.35, t) + { edge: 0.15, crown: 0.13, nape: 0.24 }[w.way] * (bump(T.go, T.touch, T.lift + 0.2 * k, T.held + 0.35 * k, t) - 0.35 * bump(T.lift - 0.04, T.lift + 0.1 * k, T.lift + 0.14 * k, T.lift + 0.4 * k, t)), nod = 0.05 * wander(id, 9, t, 0.9), tilt = 0.05 * wander(id, 10, t, 1.7) - g * (w.way === 'nape' ? 0.02 : 0.09) * bump(T.go + 0.05, T.touch, T.lift - 0.05, T.lift + 0.3 * k, t) + 0.06 * g * bump(T.see + 0.5, T.see + 1.1, T.bow, T.bow + 0.5, t);
    const Z = [0, 0, 1] as V, st = w.stoop, sway = (n: number, s: number, slow: number): number => s * wander(id, 50 + n, t, slow), hitch = (w.way === 'crown' ? 0.24 : 0.15) * bump(T.go - 0.14 * k, T.go + 0.3 * k, T.lift, T.held - 0.1 * k, t) - 0.05 * bump(T.held - 0.15 * k, T.held + 0.12, T.held + 0.5, T.held + 1.4, t);
    const add: Record<string, Q> = { hips: mul(about(Y, 0.3 * turned), about(Z, 0.05 * stand)), sp1: mul(about(Y, 0.2 * turned), mul(about(Z, -0.035 * stand + sway(0, 0.008, 1.9)), about(X, 0.25 * st + sway(1, 0.01, 1.7)))), sp2: mul(about(Y, 0.25 * turned + sway(2, 0.012, 2.3)), mul(about(Z, -0.035 * stand), about(X, 0.4 * st))), sp4: mul(about(Y, 0.25 * turned + sway(3, 0.02, 1.4)), mul(about(Z, sway(4, 0.012, 1.6)), about(X, 0.35 * st + sway(5, 0.012, 1.2)))),
      ['clav' + lead]: about(Z, g * (hitch + sway(6, 0.02, 1.1))), ['clav' + other]: about(Z, -g * (sway(7, 0.02, 1.3) - 0.03 * bump(T.go, T.touch, T.lift, T.held, t))), nk1: mul(about(Y, 0.3 * headYaw), about(X, 0.4 * (headPitch + dip) - 0.35 * st)), nk2: mul(about(Y, 0.3 * headYaw), about([0, 0, 1], tilt)), head: mul(about(Y, 0.4 * headYaw), about(X, 0.6 * (headPitch + dip) + nod - 0.55 * st)) };
    const wink = this.blinks(t);
    /* ---- the face: he notices; he is in doubt, the eyes narrowed and the brows together; he knows him, and the whole face opens before the hand
       has gone anywhere; humble while he waits with a bare head; a word at the bow; lighter when it is over ---- */
    const known = T.go - 0.42 * k, peer = bump(T.see + 0.3, T.see + 0.5, known - 0.14, known + 0.06, t), glance = 1 - downAt(t), waits = bump(T.held + 0.2, T.held + 0.9, T.up - 0.2, T.up + 0.4, t), word = t - T.bow - 0.75 * k;
    const wonder = 0.6 * bump(T.see + 0.05, T.see + 0.16, T.see + 0.3, T.see + 0.5, t) + bump(known - 0.06, known + 0.14, known + 0.5, known + 1.3, t) + waits * (0.32 * glance * (0.6 + 0.5 * wander(id, 91, t, 1.1))) + 0.25 * bump(T.down, T.down + 0.5, T.down + 1.5, T.down + 2.6, t);
    const knit = (w.tremble ? 1.05 : 0.8) * peer + 0.45 * bump(T.on - 0.05, T.on + 0.15, T.free - 0.25, T.free, t) + 0.22 * waits * clamp(0.4 + wander(id, 92, t, 1.6));
    const glad = 0.95 * smooth(known + 0.08, known + 0.5, t) * (1 - 0.68 * smooth(T.lift + 0.3, T.held + 0.5, t)) + 0.4 * bump(T.bow - 0.5, T.bow, T.bowed - 0.4, T.bowed + 0.6, t) + 0.35 * bump(T.free, T.free + 0.4, T.down + 0.8, T.down + 2, t);
    const worry = 0.42 * waits * (1 - 0.7 * bump(T.bow - 0.4, T.bow, T.bowed, T.bowed + 0.6, t)) * (0.75 + 0.35 * wander(id, 93, t, 1.3)), words = word > 0 && word < 0.95 * k ? 0.42 * Math.sin((Math.PI * word) / (0.95 * k)) * Math.abs(Math.sin((3 * Math.PI * word) / (0.95 * k) + 0.4 * own(id, 94))) : 0;
    const ask: Asked = { led: {}, grip: { L: EASY, R: EASY }, add, breath, face: { lids: clamp(wink + 0.12 * smooth(0.05, 0.5, -ep) - 0.34 * wonder * (1 - wink) + 0.16 * knit, -0.35, 1), squint: 0.14 + 0.7 * peer + 0.35 * glad, brow: 0, jaw: 0.5 * bump(known - 0.05, known + 0.12, known + 0.5, known + 0.95, t) + words, eyes: [0, 0] } };
    /* ---- the cap on the head ---- */
    this.rig.solve(p, ask); const natural = { L: { at: rig.X[i.handL!]!, turn: rig.W[i.handL!]! }, R: { at: rig.X[i.handR!]!, turn: rig.W[i.handR!]! } }, hq = rig.W[i.head!]!, hx = rig.X[i.head!]!, breast = rig.W[i.sp2!]!, belly = rig.X[i.sp1!]!;
    const face = rot(hq, [0, 0, 1]), gy = Math.atan2(face[0], face[2]), gp = Math.asin(clamp(face[1], -1, 1)); ask.face.eyes = [clamp(ey - gy, -0.55, 0.55) + 0.012 * wander(id, 20, t, 0.35), clamp(ep - gp, -0.4, 0.35) + 0.01 * wander(id, 21, t, 0.4)];
    const tug = 0.011 * bump(T.on + 0.12 * k, T.on + 0.34 * k, T.free - 0.12 * k, T.free, t), set = smooth(T.on - 0.12 * k, T.on + 0.4 * k, t), slope = (0.17 + 0.05 * (own(id, 50) - 0.5)) * (t < T.up ? 1 : 1.25 - 0.3 * set), askew = 0.12 * (own(id, 51) - 0.5) * 2 * (t < T.up ? 1 : -0.6);
    const worn: CapState = { at: plus(hx, rot(hq, plus(minus(this.crown, J[i.head!]!), [0, (t > T.up ? 0.016 * (1 - set) : 0) - 0.4 * tug, 0]))), turn: mul(hq, mul(about([1, 0, 0], -slope), about([0, 0, 1], askew))), worn: 1, spread: 0.115, crush: 0, spin: 0 };
    /* ---- the cap held before the belt, its crown away from him and down; the edge fed round through the fingers ---- */
    const n = this.fingering(t), yaw = Math.atan2(rot(breast, [0, 0, 1])[0], rot(breast, [0, 0, 1])[2]), rec = at(m, 'knead', 1 + ((t - T.held) % 7.5 + 7.5) % 7.5, g > 0), wave = (s: number): number => 0.012 * wander(id, 30 + s, t, 0.8);
    const lay = unit([0.10 * wander(id, 33, t, 2.1), -0.52 + 0.14 * wander(id, 34, t, 1.9), 0.82]), sideways = unit(minus([1, 0.06 * wander(id, 35, t, 1.5), 0], times(lay, lay[0]))), basis = this.turnOf(sideways, lay), yq = about(Y, yaw), low = this.w.both ? 0 : 0.06;
    const held: CapState = { at: plus(belly, rot(yq, [wave(0) + (this.w.both ? 0 : -g * 0.07), 0.055 + low + wave(1) + 0.006 * breath, 0.285 + wave(2) - 0.015 * n.crush + (this.w.both ? 0 : -0.05)])), turn: mul(yq, basis), worn: 0, spread: 0.119 + 0.004 * wander(id, 36, t, 0.7) - 0.012 * n.crush, crush: n.crush, spin: n.spin };
    /* where a hand takes the cap's edge: by the angle from its front, the fingers outside on the crown, the thumb within */
    const take = (s: CapState, a: number, along: V, palm: V, deep: number, side: 'L' | 'R'): Hand => { const e = plus(s.at, rot(s.turn, this.cap.edge(s, a))), f = unit(rot(s.turn, along)), h = rig.hold(side, f, rot(s.turn, palm)), out = rot(h, rig.palm[side].out); return { at: plus(plus(e, f, -deep), out, -0.024), turn: h }; };
    const onHead = (s: CapState, side: 'L' | 'R', a: number): Hand => { const q = side === 'L' ? 1 : -1; /* (by its front the hand comes from below, the thumb under the edge, and not flat like a salute) */ const f = smooth(0.9, 0.4, a), m = (x: V, y: V): V => lerp(x, y, f); return take(s, q * a, m([-q * 0.5, 0.62, -0.62], [-q * 0.42, 0.86, -0.3]), m([-q * 0.35, -0.5, -0.8], [-q * 0.25, -0.2, -0.95]), 0.112 - 0.008 * f, side); };
    const inHand = (s: CapState, side: 'L' | 'R', shift: number): Hand => { const q = side === 'L' ? 1 : -1; return take(s, q * 1.5708 + shift, [-q * 0.42, 0.72, 0.42], [-q * 0.9, -0.1, -0.28], 0.108, side); };
    const between = (a: Hand, b: Hand, u: number): Hand => ({ at: lerp(a.at, b.at, u), turn: mix(a.turn, b.turn, u) });
    /** a recorded way of the hands, with its beginning and its end moved to where they must be */
    const way = (clip: string, c0: number, c1: number, u: number, s: 'L' | 'R', from: Hand | null, to: Hand | null): Hand => {
      const h = this.hands(this.arms(p, clip, c0 + (c1 - c0) * u), ask)[s], a = from ? this.hands(this.arms(p, clip, c0), ask)[s] : null, z = to ? this.hands(this.arms(p, clip, c1), ask)[s] : null, e = u * u * (3 - 2 * u);
      let q = h.at, r = h.turn; if (from && a) { q = plus(q, minus(from.at, a.at), 1 - e); r = mul(part1(mul(from.turn, inv(a.turn)), 1 - e), r); } if (to && z) { q = plus(q, minus(to.at, z.at), e); r = mul(part1(mul(to.turn, inv(z.turn)), e), r); } return { at: q, turn: r };
    };
    /* by the crown: from above on the head; on the breast the palm lies on it */
    const onCrown = (s: CapState, side: 'L' | 'R', pressed: number): Hand => { const q = side === 'L' ? 1 : -1, e = plus(s.at, rot(s.turn, [q * 0.012 * (1 - pressed), 0.118 - 0.05 * pressed, 0.01 * (1 - pressed)])), f = unit(lerp(rot(s.turn, [-q * 0.84, -0.16, -0.5]), rot(breast, [-q * 0.86, 0.5, 0.08]), pressed)), h = rig.hold(side, f, lerp(rot(s.turn, [0, -1, 0.05]), rot(breast, [0, -0.08, -1]), pressed)), out = rot(h, rig.palm[side].out); return { at: plus(plus(e, f, -0.1 + 0.015 * pressed), out, -0.03), turn: h }; };
    /* from the back of the head: the fingers under the edge behind */
    const onNape = (s: CapState, side: 'L' | 'R'): Hand => { const q = side === 'L' ? 1 : -1; return take(s, q * (Math.PI - 0.5), [-q * 0.72, 0.62, 0.12], [-q * 0.2, 0.1, 0.95], 0.1, side); };
    const pressed: CapState = { at: plus(rig.X[i.sp4!]!, rot(rig.W[i.sp4!]!, [g * (0.035 + 0.008 * wander(id, 37, t, 1.5)), -0.015 + 0.012 * wander(id, 38, t, 1.2) + 0.004 * breath, 0.155 + 0.003 * breath])), turn: mul(rig.W[i.sp4!]!, mul(this.turnOf([1, 0, 0], unit([g * 0.1, 0.22, 1])), about([0, 1, 0], g * (0.5 + 0.06 * wander(id, 39, t, 1.4))))), worn: 0, spread: 0.115, crush: 0.45 + 0.2 * wander(id, 41, t, 0.9), spin: 0 };
    const down0 = w.way === 'crown' ? pressed : held, grab = (s: CapState): Hand => (w.way === 'edge' ? onHead(s, lead, A0) : w.way === 'crown' ? onCrown(s, lead, 0) : onNape(s, lead)), keep = (s: CapState): Hand => (w.way === 'crown' ? onCrown(s, lead, 1) : inHand(s, lead, n.lead));
    /* the cap does not fly off: the hair and the band hold it, it gives at the edge the hand pulls and turns about the far one, slowly and then at once */
    const pry = (s0: CapState, u: number): CapState => {
      const s = 0.45 * u + 0.55 * u * u * u; if (w.way === 'crown') return { ...s0, at: plus(s0.at, rot(s0.turn, [g * 0.006 * s, 0.038 * s, -0.006 * s])), turn: mul(s0.turn, about([1, 0, 0], 0.16 * s)), worn: 1 - 0.35 * s, spread: 0.105, crush: 0.7 * smooth(0, 0.6, u) };
      const a = w.way === 'edge' ? g * A0 : g * (Math.PI - 0.5), P = this.cap.edge(s0, a), far = this.cap.edge(s0, a + Math.PI), d = unit(minus(P, far)), R = about(cross(d, [0, 1, 0]), (w.way === 'edge' ? 0.36 : 0.85) * s);
      return { ...s0, at: plus(s0.at, rot(s0.turn, plus(minus(far, rot(R, far)), d, 0.016 * s))), turn: mul(s0.turn, R), worn: 1 - 0.3 * s, spread: 0.112, crush: 0.3 * s };
    };
    const A0 = 0.3, /* (it goes on with the hands at its sides, so that they do not shut the eyes) */ A1 = 1.2, offset = (s: CapState, h: Hand): { at: V; turn: Q } => ({ at: rot(inv(h.turn), minus(s.at, h.at)), turn: mul(inv(h.turn), s.turn) });
    let L: Hand = natural[lead], O: Hand = natural[other], kL = 0, kO = 0, cap = worn, gL = EASY, gO = EASY;
    const settle = (s: number): number => 0.006 * Math.exp(-6 * s) * Math.sin(16 * s);
    if (t < T.go) { /* the hand starts and stops: is it he? */ const u = bump(T.try, T.try + 0.3 * k, T.try + 0.38 * k, T.go, t); if (u > 0) { L = { at: plus(natural[lead].at, [-g * 0.02 * u, 0.055 * u, 0.06 * u]), turn: natural[lead].turn }; kL = 1; gL = grips(EASY, OPEN, () => 0.45 * u); } }
    else if (t < T.touch) { const u = clamp((t - T.go) / (T.touch - T.go)), e = this.haste(u), goal = grab(worn), q = way('fix', 0.35, 1.2, e, lead, null, goal); if (w.way === 'nape') { q.at = plus(q.at, rot(hq, [g * 0.1 * bump(0.25, 0.7, 0.75, 1, u), 0.02 * bump(0.3, 0.7, 0.8, 1, u), 0])); } L = between(natural[lead], q, smooth(0, 0.3, u));  kL = 1; gL = grips(EASY, OPEN, () => smooth(0.25, 0.7, u)); }
    else if (t < T.lift) { /* the fingers find the edge, and it gives */ const u = clamp((t - T.touch) / (T.lift - T.touch)); cap = pry(worn, u); L = grab(cap); L = { at: plus(L.at, rot(hq, [0, 0, 0.004 * bump(0, 0.15, 0.2, 0.5, u)])), turn: mul(about(rot(L.turn, X), -0.12 * bump(0.1, 0.5, 0.7, 1, u)), L.turn) }; kL = 1; gL = grips(OPEN, HOLD, (f) => smooth(0, 0.1 * k, t - T.touch + 0.05 - 0.028 * f)); }
    else if (t < T.held) {
      const u = clamp((t - T.lift) / (T.held - T.lift)), e = this.haste(u), from = pry(worn, 1), a = grab(from), z = keep(down0), o0 = offset(from, a), o1 = offset(down0, z); L = way('lower', 0.4, 1.4, e, lead, a, z);
      if (w.way === 'nape') { /* over the crown and down before the face */ const s = smooth(0, 1, u), side = g; L = { at: plus(lerp(a.at, z.at, s), rot(hq, [side * 0.05 * bump(0, 0.3, 0.5, 0.9, u), 0.2 * bump(0, 0.3, 0.36, 0.85, u), 0.17 * bump(0.1, 0.5, 0.6, 1, u)])), turn: mix(a.turn, z.turn, smooth(0.15, 0.85, u)) }; }
      else L = { at: plus(L.at, rot(breast, [0, w.way === 'crown' ? 0.05 * bump(0, 0.25, 0.3, 0.7, u) : 0.015 * bump(0, 0.2, 0.25, 0.6, u), (w.way === 'crown' ? 0.13 : 0.06) * bump(0.05, 0.4, 0.5, 1, u)])), turn: L.turn };
      /* (down along the breast and not round by the side) */
      if (w.way !== 'nape') { const c = plus(rig.X[i.sp4!]!, rot(rig.W[i.sp4!]!, [g * (w.way === 'edge' ? 0.13 : 0.1), w.way === 'edge' ? 0.12 : 0.26, w.way === 'edge' ? 0.42 : 0.36])), q = 1 - e, z2 = plus(plus(times(a.at, q * q), c, 2 * q * e), z.at, e * e); L = { at: plus(lerp(L.at, z2, 0.75), rot(hq, w.way === 'edge' ? [0, 0.05 * bump(0, 0.18, 0.28, 0.6, u), 0.17 * bump(0, 0.28, 0.4, 0.8, u)] : [0, 0.045 * bump(0, 0.2, 0.26, 0.6, u), 0.13 * bump(0.02, 0.3, 0.36, 0.7, u)])), turn: L.turn }; }
      kL = 1; gL = grips(HOLD, w.way === 'crown' ? PALM : HOLD, () => smooth(0.6, 1, u)); const v = smooth(0.15, 0.9, u);
      /* (the cap hangs from the fingers and comes after them) */
      cap = { at: plus(L.at, rot(L.turn, lerp(o0.at, o1.at, v))), turn: mul(L.turn, mul(mix(o0.turn, o1.turn, v), about([1, 0, 0], 0.22 * bump(0, 0.25, 0.35, 0.8, u) - 0.1 * bump(0.7, 0.9, 0.93, 1, u)))), worn: 0.7 * (1 - smooth(0, 0.35, u)), spread: 0.119 - 0.02 * bump(0.1, 0.4, 0.6, 1, u), crush: 0.35 * bump(0, 0.3, 0.6, 1, u) + (w.way === 'crown' ? 0.45 * smooth(0.5, 1, u) : 0), spin: 0 };
    } else if (t < T.up) { cap = down0; L = keep(down0); kL = 1; gL = w.way === 'crown' ? PALM : grips(HOLD, OPEN, () => 0.5 * n.loose[0]); gL = this.working(gL, t, 0, n.crush); L = { at: plus(L.at, [0, settle(t - T.held), 0]), turn: mul(about(rot(L.turn, X), 0.05 * wander(id, 44, t, 0.6)), L.turn) }; }
    else if (t < T.on) {
      const u = clamp((t - T.up) / (T.on - T.up)), e = reach(0, 1, u), a = keep(down0), z = onHead(worn, lead, A1), o0 = offset(down0, a), o1 = offset(worn, z); L = way('cap', 0.78, 1.12, e, lead, a, z); L = { at: plus(L.at, [0, 0.055 * bump(0.45, 0.82, 0.86, 1, u), 0.05 * bump(0.1, 0.45, 0.6, 1, u)]), turn: L.turn }; kL = 1; gL = HOLD;
      const v = smooth(0.1, 0.8, u); cap = { at: plus(L.at, rot(L.turn, lerp(o0.at, o1.at, v))), turn: mul(L.turn, mix(o0.turn, o1.turn, v)), worn: smooth(0.62, 1, u), spread: 0.119 - 0.004 * u, crush: n.crush * (1 - u), spin: n.spin * (1 - smooth(0.2, 0.9, u)) };
    } else if (t < T.free) { const s = { ...worn, spin: 0 }; cap = s; L = onHead(s, lead, A1 + 0.12 * smooth(T.on, T.on + 0.2 * k, t)); kL = 1; gL = grips(HOLD, OPEN, (f) => 0.35 * bump(T.on, T.on + 0.12, T.on + 0.2, T.on + 0.3, t) + smooth(T.free - 0.16 * k, T.free, t - 0.02 * f)); }
    else if (t < T.down) { const u = clamp((t - T.free) / (T.down - T.free)), e = this.haste(u), a = onHead(worn, lead, A1 + 0.12), q = way('cap', 2.12, 2.6, e, lead, a, null); L = between(q, natural[lead], smooth(0.5, 1, u)); kL = 1; gL = grips(OPEN, EASY, (f) => smooth(0.1 + 0.05 * f, 0.7, u)); }
    /* ---- the other hand comes to help; with one-handed men it only smooths the hair or waits ---- */
    if (w.both) {
      if (t >= T.join && t < T.joined) { const u = clamp((t - T.join) / (T.joined - T.join)), e = reach(0, 1, u), z = inHand(held, other, 0); O = between(natural[other], z, e); O = { at: plus(O.at, [-g * 0.045 * Math.sin(Math.PI * e), 0, 0.03 * Math.sin(Math.PI * e)]), turn: O.turn }; kO = 1; gO = u < 0.8 ? grips(EASY, OPEN, () => smooth(0.2, 0.7, u)) : grips(OPEN, HOLD, (f) => smooth(0.8 + 0.03 * f, 1, u)); }
      else if (t >= T.joined && t < T.up) { O = inHand(held, other, n.other); kO = 1; gO = this.working(grips(HOLD, OPEN, () => 0.5 * n.loose[1]), t, 1, n.crush); O = { at: O.at, turn: mul(about(rot(O.turn, X), 0.05 * wander(id, 45, t, 0.55)), O.turn) }; }
      else if (t >= T.up && t < T.on) { const u = clamp((t - T.up) / (T.on - T.up)), a = inHand(cap, other, 0), z = onHead(cap, other, A1 + 0.1); O = between(a, z, smooth(0.25, 0.85, u)); kO = 1; gO = HOLD; }
      else if (t >= T.on && t < T.free + 0.12 * k) { O = onHead(worn, other, A1 + 0.1); kO = 1; gO = grips(HOLD, OPEN, (f) => smooth(T.free - 0.06 * k, T.free + 0.1 * k, t - 0.02 * f)); }
      else if (t >= T.free + 0.12 * k && t < T.down + 0.2 * k) { const u = clamp((t - T.free - 0.12 * k) / (T.down + 0.08 * k - T.free)), e = this.haste(u), a = onHead(worn, other, A1 + 0.1), q = way('cap', 2.12, 2.6, e, other, a, null); O = between(q, natural[other], smooth(0.5, 1, u)); kO = 1; gO = grips(OPEN, EASY, (f) => smooth(0.1 + 0.05 * f, 0.7, u)); }
    } else { /* he passes the free hand over his hair before the cap goes on */ const a = this.smooths, u = clamp((t - a) / (1.9 * k)); if (u > 0 && u < 1) { const q = g > 0 ? -1 : 1, top = (v: number): Hand => { const s = plus(hx, rot(hq, [q * (0.05 + 0.02 * v), 0.155 - 0.05 * v * v, 0.07 - 0.13 * v])), f = rot(hq, unit([-q * 0.35, 0.25 - 0.9 * v, -0.85])); const h = rig.hold(other, f, rot(hq, [-q * 0.35, -0.95, -0.1])); return { at: plus(plus(s, f, -0.1), rot(h, rig.palm[other].out), -0.03), turn: h }; }; const sw = smooth(0.26, 0.64, u); O = between(natural[other], top(sw), smooth(0, 0.3, u) * (1 - smooth(0.62, 0.95, u))); O = { at: plus(O.at, [q * 0.08 * bump(0, 0.15, 0.2, 0.32, u) + q * 0.13 * bump(0.6, 0.76, 0.8, 0.98, u), 0, 0.06 * bump(0, 0.15, 0.2, 0.32, u) + 0.12 * bump(0.6, 0.76, 0.8, 0.98, u)]), turn: O.turn }; kO = 1; gO = grips(EASY, { f: [0.2, 0.18, 0.2, 0.24], thumb: [0.1, 0.1], apart: 0.5 }, () => bump(0, 0.3, 0.75, 1, u)); } }
    /* ---- how the arms themselves go (where the elbow is): the recorded pieces, one passing into the next without a seam ---- */
    const U = (a: number, b: number): number => clamp((t - a) / (b - a)), E = (a: number, b: number): number => this.haste(U(a, b)), knead = 1 + (((t - T.held) % 7.5) + 7.5) % 7.5, none: Arm = ['cap', 0.62, 0];
    const leading: [number, Arm][] = [[-99, none], [T.go, ['fix', 0.35 + 0.85 * E(T.go, T.touch), smooth(0, 0.4, U(T.go, T.touch)), (w.way === 'edge' ? 1.6 : 0) * smooth(0.2, 0.8, U(T.go, T.touch))]], [T.lift, ['lower', 0.4 + E(T.lift, T.held), 1 - 0.55 * smooth(0.5, 1, U(T.lift, T.held)), (w.way === 'edge' ? 1.6 : 0) * (1 - smooth(0.4, 1, U(T.lift, T.held)))]], [T.held, ['knead', knead, 0.45]], [T.up, ['cap', 0.78 + 0.34 * E(T.up, T.on), 0.45 + 0.55 * smooth(0, 0.5, U(T.up, T.on))]], [T.free, ['cap', 2.12 + 0.48 * E(T.free, T.down), 1 - smooth(0.3, 0.95, U(T.free, T.down))]]];
    const a1 = this.smooths, helping: [number, Arm][] = w.both ? [[-99, none], [T.join, ['knead', knead, 0.45 * U(T.join, T.joined)]], [T.up, ['cap', 0.78 + 0.34 * E(T.up, T.on), 0.45 + 0.55 * smooth(0, 0.5, U(T.up, T.on))]], [T.free, ['cap', 2.12 + 0.48 * E(T.free, T.down), 1 - smooth(0.3, 0.95, U(T.free, T.down))]]] : [[-99, none], [a1, ['cap', 1.1, 0.8 * bump(0, 0.3, 0.76, 1, U(a1, a1 + 1.9 * k)), 1.6 * bump(0, 0.3, 0.88, 1, U(a1, a1 + 1.9 * k))]]];
    let low1 = 0, low2 = 0; const aside = Math.max(bump(T.up + 0.15 * k, T.on - 0.1 * k, T.free, T.down - 0.2 * k, t), { edge: 0, crown: 1.1, nape: 0.5 }[w.way] * bump(T.go + 0.2 * k, T.touch - 0.05, T.lift + 0.2 * k, T.held, t));
    for (const [list, s] of [[leading, lead], [helping, other]] as const) {
      let n = list.length - 1; while (n > 0 && t < list[n]![0]) n--; const h = 0.2, near = n > 0 && t - list[n]![0] < h ? n : n < list.length - 1 && list[n + 1]![0] - t < h ? n + 1 : 0, piece = ([c, ct, a]: Arm): Pose => (a > 0 ? over(m, p, at(m, c, ct, g > 0), (b) => (isArm(b, s) ? a : 0)) : p);
      let r = piece(list[n]![1]), low = drawn(list[n]![1]); if (near) { const B = list[near]![0], q = smooth(B - h, B + h, t); r = blendPose(m, piece(list[near - 1]![1]), piece(list[near]![1]), q, s); low = drawn(list[near - 1]![1]) * (1 - q) + drawn(list[near]![1]) * q; } p = r; if (s === lead) low1 = low; else low2 = low;
    }
    if (w.tremble) { const s = w.tremble * 0.0016; for (const h of [L, O]) h.at = plus(h.at, [s * Math.sin(t * 31 + 1), s * Math.sin(t * 37), s * Math.sin(t * 29 + 2)]); if (kL && cap !== worn) cap = { ...cap, at: plus(cap.at, [s * Math.sin(t * 31 + 1), s * Math.sin(t * 37), 0]) }; }
    const ledL: Led = { ...L, k: kL, low: low1, wide: aside }, ledO: Led = { ...O, k: kO, low: low2, wide: w.both && t > T.held ? aside : 0 }; ask.led = lead === 'L' ? { L: ledL, R: ledO } : { R: ledL, L: ledO }; ask.grip = lead === 'L' ? { L: gL, R: gO } : { R: gL, L: gO };
    rig.solve(p, ask); void rec; void ID; void isLeg; void cross;
    const off = t < T.touch || t >= T.on ? 0 : Math.max(0, len(minus(cap.at, worn.at)) - 0.004);
    const pull = w.way === 'edge' ? [g * 0.25, 0.55, 0.8] : w.way === 'crown' ? [0, 1, 0.1] : [0, 0.6, 0.8], since = t - T.lift, hairs = times(pull as V, t < T.touch || t > T.up ? 0 : since < 0 ? 0.014 * clamp((t - T.touch) / (T.lift - T.touch)) ** 2 : 0.014 * Math.exp(-5.5 * since) * Math.cos(17 * since) + 0.0035 * smooth(0, 0.3, since));
    return { pose: p, ask, cap, off, tug: hairs, feel: [glad, worry, wonder, knit] };
  }
  /** a turn that lays +X along one line and +Y (the crown) along another */
  private turnOf(x: V, y: V): Q { const z = cross(x, y), m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]] as const, w = Math.sqrt(Math.max(1e-9, 1 + m[0] + m[4] + m[8])) / 2; if (w > 0.2) return [(m[7] - m[5]) / (4 * w), (m[2] - m[6]) / (4 * w), (m[3] - m[1]) / (4 * w), w]; const a = Math.sqrt(Math.max(1e-9, 1 + m[0] - m[4] - m[8])) / 2; return [a, (m[1] + m[3]) / (4 * a), (m[2] + m[6]) / (4 * a), (m[7] - m[5]) / (4 * a)]; }
  /** how the edge goes round: one hand lets go a little and takes further on, both turn the cap back, the other follows; now and then only a
      squeeze, or nothing for a while. The times are each man's own. */
  private fingering(t: number): { spin: number; lead: number; other: number; loose: [number, number]; crush: number } {
    const { T, w, g } = this; let a = T.joined + 0.35, spin = 0; const none = { spin: 0, lead: 0, other: 0, loose: [0, 0] as [number, number], crush: 0.12 };
    if (t < a || t > T.up + 1.2) return { ...none, crush: 0.12 };
    for (let n = 0; n < 40; n++) {
      const d = (0.95 + 1.0 * own(w.id, 500 + n)) * w.slow, kind = own(w.id, 600 + n), u = (t - a) / d, step = -g * (0.24 + 0.2 * own(w.id, 700 + n)), turning = kind < 0.58 && w.both && a + d < T.up;
      if (u < 1) {
        if (turning) { const go = smooth(0.02, 0.3, u), round = smooth(0.36, 0.7, u), end = smooth(0.74, 0.97, u); return { spin: spin + step * round, lead: -step * go * (1 - round), other: step * round * (1 - end), loose: [bump(0, 0.08, 0.24, 0.32, u), bump(0.72, 0.8, 0.92, 1, u)], crush: 0.12 + 0.1 * Math.sin(Math.PI * u) }; }
        if (kind < 0.86) return { ...none, spin, crush: 0.12 + (0.45 + 0.4 * own(w.id, 800 + n)) * bump(0.05, 0.35, 0.5, 0.95, u) };
        return { ...none, spin };
      }
      if (turning) spin += step; a += d;
    }
    return { ...none, spin };
  }
  /** fingers are never quite still on a thing */
  private working(q: Grip, t: number, hand: number, crush: number): Grip { const f = q.f.map((x, i) => clamp(x + 0.07 * wander(this.w.id, 70 + 5 * hand + i, t, 0.45) + 0.12 * crush)) as Grip['f']; return { ...q, f, thumb: [q.thumb[0], clamp(q.thumb[1] + 0.12 * wander(this.w.id, 80 + hand, t, 0.5) + 0.15 * crush)] }; }
  /** a recorded piece has its own haste and rest already: it is only eased in and out */
  private haste(u: number): number { return 0.45 * u + 0.55 * u * u * (3 - 2 * u); }
  private blinks(t: number): number {
    const { T, w } = this, one = (a: number): number => { const s = t - a; return s < 0 || s > 0.24 ? 0 : s < 0.07 ? smooth(0, 0.07, s) : 1 - smooth(0.09, 0.24, s); }; let a = 0.6 * own(w.id, 90), v = Math.max(one(T.see - 0.02), one(T.bow + 0.35), one(T.bowed - 0.3), one(T.on - 0.1)); for (let n = 0; n < 30 && a < t; n++) { a += 1.6 + 3.4 * own(w.id, 100 + n); v = Math.max(v, one(a)); if (own(w.id, 140 + n) > 0.82) v = Math.max(v, one(a + 0.32)); } return v;
  }
}
/** a smooth way through points that never turns back (Fritsch and Carlson) */
function along(P: [number, number][], t: number): number {
  let i = 0; while (i < P.length - 2 && P[i + 1]![0] < t) i++; const s = (k: number): number => (P[k + 1]![1] - P[k]![1]) / (P[k + 1]![0] - P[k]![0]), m = (k: number): number => { if (k <= 0) return s(0); if (k >= P.length - 1) return s(P.length - 2); const a = s(k - 1), b = s(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const [x0, y0] = P[i]!, [x1, y1] = P[i + 1]!, h = x1 - x0, u = clamp((t - x0) / h), u2 = u * u, u3 = u2 * u; return y0 * (2 * u3 - 3 * u2 + 1) + h * m(i) * (u3 - 2 * u2 + u) + y1 * (3 * u2 - 2 * u3) + h * m(i + 1) * (u3 - u2);
}
const blendPose = (m: Motion, a: Pose, b: Pose, k: number, s: 'L' | 'R'): Pose => over(m, a, b, (n) => (isArm(n, s) ? k : 0));
const drawn = (a: Arm): number => a[3] ?? a[2];
const part1 = (q: Q, k: number): Q => mix(ID, q, k);
