/* field3d/living/rig.ts — H-52: the bones of the living body. A recorded pose goes in (motion.ts); the legs are then set on the spots where
   the feet stand, the arms led to what the hands are to hold, keeping the elbow where the living man had it; the turn of the hand is spread
   down the forearm as in a real arm; the fingers close one by one. Everything is a function of the pose alone. */
import type { Body, Motion } from './data';
import { about, aim, clamp, cross, dot, frame, ID, inv, len, lerp, minus, mix, mul, part, plus, rot, smooth, times, twist, unit, type Q, type V } from './q';

export interface Pose { at: V; loc: Q[]; feet: number[] }
/** what a hand is led to: the wrist's place and turn in the man's own frame, and how much (0 … 1) */
export interface Led { at: V; turn: Q; k: number; /** how much the elbow is drawn down and a little out, where a tired arm keeps it */ low?: number; /** how much it is held out to the side, away from the face */ wide?: number; /** which way the elbow points, by the breast's own axes: longer than an arm it alone decides, shorter it only draws */ elbow?: V }
/** how far each finger is closed (0 open … 1 a fist), forefinger to little finger; the thumb across and bent; the fingers apart */
export interface Grip { f: [number, number, number, number]; tip?: number; thumb: [across: number, bent: number]; apart: number }
export interface Face { lids: number; squint: number; brow: number; jaw: number; eyes: [yaw: number, pitch: number] }
export interface Asked { led: { L?: Led; R?: Led }; grip: { L: Grip; R: Grip }; add: Record<string, Q>; face: Face; breath: number; /** how each foot is turned, where a scene says it itself */ feet?: { L: Q; R: Q } }

const SIDES = ['L', 'R'] as const;
export class Rig {
  /** a tall man's steps are longer, a short one's hips lower */
  readonly size: number;
  readonly n: number; readonly J: V[]; readonly W: Q[]; readonly X: V[]; readonly out: Float32Array;
  readonly i: Record<string, number>; private readonly parent: number[];
  /** each hand at rest: the line of its fingers, the way its palm looks */
  readonly palm: Record<'L' | 'R', { along: V; out: V }>;
  constructor(readonly body: Body, readonly motion: Motion, by: number[]) {
    this.n = body.bones.length; this.i = body.index; const i = this.i;
    this.J = body.joints.map((j, b) => [0, 1, 2].map((k) => j[k]! + by.reduce((s, w, q) => s + w * body.jointsBy[q]![b]![k]!, 0)) as V);
    this.size = this.J[0]![1] / body.joints[0]![1]!;
    this.W = this.J.map(() => ID); this.X = this.J.map((j) => j); this.out = new Float32Array(this.n * 16);
    this.parent = body.bones.map(([, p]) => (p === null ? -1 : i[p]!));
    this.palm = Object.fromEntries(SIDES.map((s) => { const J = this.J, h = J[i['hand' + s]!]!, along = unit(minus(J[i['f31' + s]!]!, h)); let out = unit(cross(minus(J[i['f51' + s]!]!, h), minus(J[i['f21' + s]!]!, h))); if (out[0] * (s === 'L' ? -1 : 1) - out[1] < 0) out = times(out, -1); return [s, { along, out }]; })) as Rig['palm'];
  }
  /** where a joint would be if it hung on that bone */
  private child(b: number, p: number): V { return plus(this.X[p]!, rot(this.W[p]!, minus(this.J[b]!, this.J[p]!))); }
  /** the hand's turn that lays its fingers along one line and its palm toward another */
  hold(s: 'L' | 'R', fingers: V, palm: V): Q { const p = this.palm[s]; return frame(p.along, p.out, fingers, palm); }
  solve(pose: Pose, ask: Asked): void {
    const { W, X, J, i } = this, m = this.motion, L = pose.loc, set = (b: number, w: Q): void => { const p = this.parent[b]!; W[b] = w; X[b] = p < 0 ? X[b]! : this.child(b, p); };
    const mw: Q[] = []; X[0] = times(pose.at, this.size);
    m.bones.forEach((name, k) => { const p = m.parents[k]!; let w = p < 0 ? L[k]! : mul(mw[p]!, L[k]!); const e = ask.add[name]; if (e) w = mul(e, w); mw[k] = w; });
    const at = (name: string): Q => mw[m.bones.indexOf(name)]!;
    /* the hips come down as far as the legs need to reach the ground: nobody stands on air. (Eased over a few millimetres, so that the
       knees are never locked and never spring.) */
    { const hq = at('hips'), need = SIDES.map((s, k) => { const th = i['thigh' + s]!, sh = i['shin' + s]!, ft = i['foot' + s]!, H = plus(X[0]!, rot(hq, minus(J[th]!, J[0]!))), full = 0.996 * (len(minus(J[sh]!, J[th]!)) + len(minus(J[ft]!, J[sh]!))), dx = Math.hypot(H[0] - pose.feet[4 * k]! * this.size, H[2] - pose.feet[4 * k + 2]! * this.size); return H[1] - J[ft]![1] - pose.feet[4 * k + 1]! - Math.sqrt(Math.max(0.01, full * full - dx * dx)); }), soft = 0.004;
      X[0] = plus(X[0]!, [0, -soft * Math.log(1 + Math.exp(need[0]! / soft) + Math.exp(need[1]! / soft)), 0]); }
    /* the trunk; the breath lifts the breast and the collarbones and draws the belly out a little */
    const br = ask.breath, spine: [string, Q][] = [['hips', at('hips')], ['sp1', at('sp1')], ['sp2', at('sp2')], ['sp3', mul(about([1, 0, 0], -0.012 * br), mix(at('sp2'), at('sp4'), 0.5))], ['sp4', mul(about([1, 0, 0], -0.02 * br), at('sp4'))], ['nk1', at('nk1')], ['nk2', at('nk2')], ['head', at('head')]];
    for (const [b, w] of spine) set(i[b]!, w);
    for (const s of SIDES) {
      const g = s === 'L' ? 1 : -1;
      /* ---- the leg: the ankle on its spot ---- */
      const o = s === 'L' ? 0 : 4, th = i['thigh' + s]!, sh = i['shin' + s]!, ft = i['foot' + s]!, to = i['toe' + s]!, lift = pose.feet[o + 1]!, goal: V = [pose.feet[o]! * this.size, J[ft]![1] + lift, pose.feet[o + 2]! * this.size];
      set(th, at('thigh' + s)); set(sh, at('shin' + s)); set(ft, at('foot' + s));
      this.two(th, sh, ft, goal, 1, times(rot(W[th]!, [0, 0, 1]), 0.12)); /* (a knee nearly straight still knows which way it bends) */
      const flat = about([0, 1, 0], pose.feet[o + 3]!), free = smooth(0.004, 0.035, lift); if (ask.feet) { set(ft, ask.feet[s]); set(to, mix(ask.feet[s], flat, 0.4)); } else { set(ft, mix(flat, at('foot' + s), free)); set(to, mix(flat, at('toe' + s), 0.6 * free)); }
      /* ---- the arm ---- */
      const cl = i['clav' + s]!, so = i['shou' + s]!, ar = i['arm' + s]!, fo = i['fore' + s]!, ha = i['hand' + s]!, led = ask.led[s];
      set(cl, mul(about([0, 0, 1], g * 0.02 * br), at('clav' + s))); set(so, W[cl]!); set(ar, at('arm' + s)); set(fo, at('fore' + s)); set(ha, at('hand' + s));
      if (led && led.k > 0) {
        /* (a reach the arm is too short for is helped by the collarbone, as a man helps himself) */
        const near = lerp(X[ha]!, led.at, led.k), reach = len(minus(J[fo]!, J[ar]!)) + len(minus(J[ha]!, J[fo]!)), far = len(minus(near, X[ar]!)), easy = Math.max(0.93 * reach, len(minus(X[ha]!, X[ar]!)));
        if (far > easy) { const e = part(aim(minus(X[ar]!, X[cl]!), plus(minus(X[ar]!, X[cl]!), times(unit(minus(near, X[ar]!)), Math.min(0.06, far - easy)))), 1); set(cl, mul(e, W[cl]!)); set(so, W[cl]!); const wa = W[ar]!, wf = W[fo]!; set(ar, wa); set(fo, wf); set(ha, W[ha]!); }
        this.two(ar, fo, ha, near, 1, plus(times([g * 0.35, -1, -0.15], 0.09 * (led.low ?? 0)), rot(W[i.sp4!]!, plus(times([g, 0.05, -0.55], 0.42 * (led.wide ?? 0)), led.elbow ?? [0, 0, 0])))); set(ha, mix(at('hand' + s), led.turn, led.k));
      }
      /* the turn about the arm's own line comes on gradually down it; the roll of the hand is shared by the forearm */
      const a0 = unit(minus(J[fo]!, J[ar]!)), b0 = unit(minus(J[ha]!, J[fo]!)), wa = W[ar]!, wf = W[fo]!, wh = W[ha]!, tw = twist(mul(inv(W[cl]!), wa), a0), roll = twist(mul(inv(wa), wf), b0), hand = twist(mul(inv(wf), wh), b0);
      X[i['armT' + s]!] = plus(X[ar]!, rot(wa, minus(J[i['armT' + s]!]!, J[ar]!))); W[i['armT' + s]!] = wa;
      X[i['foreT' + s]!] = plus(X[fo]!, rot(wf, minus(J[i['foreT' + s]!]!, J[fo]!))); W[i['foreT' + s]!] = mul(wf, part(hand, 0.62));
      W[ar] = mul(wa, part(tw, -0.62)); W[so] = mix(W[cl]!, W[ar]!, 0.22); W[fo] = mul(wf, part(mul(roll, part(hand, -0.12)), -0.8));
      /* ---- the fingers ---- */
      const G = ask.grip[s], p = this.palm[s];
      for (let f = 2; f <= 5; f++) {
        const c = G.f[f - 2]!, b1 = i[`f${f}1${s}`]!, b2 = i[`f${f}2${s}`]!, b3 = i[`f${f}3${s}`]!, d = unit(minus(J[b2]!, J[b1]!)), ax = unit(cross(d, p.out)), sp = (f - 3.4) * -0.16 * (G.apart - 0.5) * g * (1 - c);
        const q1 = mul(about(p.out, sp), about(ax, 1.35 * c - 0.08)), q2 = mul(q1, about(ax, 1.55 * c + 0.08)), q3 = mul(q2, about(ax, (G.tip ?? 0.75) * 1.1 * c + 0.05)); set(b1, mul(wh, q1)); set(b2, mul(wh, q2)); set(b3, mul(wh, q3));
      }
      const t1 = i['f11' + s]!, t2 = i['f12' + s]!, t3 = i['f13' + s]!, td = unit(minus(J[t2]!, J[t1]!)), mid = plus(lerp(J[i['f21' + s]!]!, J[i['f31' + s]!]!, 0.5), p.out, 0.045), ta = unit(cross(td, unit(minus(mid, J[t2]!)))), [ac, be] = G.thumb;
      const u1 = mul(about(p.along, -g * 0.55 * ac), about(ta, 0.35 * ac)), u2 = mul(u1, about(ta, 0.75 * be)), u3 = mul(u2, about(ta, 0.95 * be)); set(t1, mul(wh, u1)); set(t2, mul(wh, u2)); set(t3, mul(wh, u3));
    }
    /* ---- the face: the eyes turn first, the lids go with them ---- */
    const F = ask.face, hq = W[i.head!]!, [ey, ep] = F.eyes; set(i.jaw!, mul(hq, about([1, 0, 0], 0.22 * F.jaw)));
    for (const s of SIDES) {
      const e = mul(about([0, 1, 0], ey), about([1, 0, 0], -ep)); set(i['eye' + s]!, mul(hq, e));
      set(i['lid' + s]!, mul(hq, about([1, 0, 0], 0.62 * F.lids + 0.12 * F.squint - 0.45 * ep))); set(i['bag' + s]!, mul(hq, about([1, 0, 0], -0.12 * F.lids - 0.1 * F.squint - 0.15 * ep)));
    }
    this.write();
  }
  /** two bones brought to a goal: the middle joint stays on the side where the living man's was */
  private two(a: number, b: number, c: number, goal: V, soft: number, draw?: V): void {
    const { J, W, X } = this, l1 = len(minus(J[b]!, J[a]!)), l2 = len(minus(J[c]!, J[b]!)), A = X[a]!, way = minus(goal, A), far = clamp(len(way), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.9992 * soft), u = unit(way), old = draw ? plus(this.carried(minus(X[b]!, A), minus(X[c]!, A), u), draw) : minus(X[b]!, A);
    let side = minus(old, times(u, dot(old, u))); if (len(side) < 1e-4) side = cross(u, [1, 0, 0]); side = unit(side);
    const x = (l1 * l1 - l2 * l2 + far * far) / (2 * far), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), B = plus(plus(A, u, x), side, y), C = plus(A, u, far), wa = W[a]!, wb = W[b]!, end = X[c]!, mid = X[b]!;
    W[a] = mul(aim(minus(mid, A), minus(B, A)), wa); X[b] = B; W[b] = mul(aim(minus(end, mid), minus(C, B)), wb); X[c] = C;
  }
  /** the elbow goes along as the whole arm is swung to where the hand must be: it never changes sides on the way */
  private carried(elbow: V, hand: V, u: V): V { const l = unit(hand), off = minus(elbow, times(l, dot(elbow, l))); return rot(aim(l, u), off); }
  private write(): void {
    const { out, W, X, J } = this;
    for (let b = 0; b < this.n; b++) {
      const [x, y, z, w] = W[b]!, j = J[b]!, p = X[b]!, o = 16 * b, xx = 2 * x * x, yy = 2 * y * y, zz = 2 * z * z, xy = 2 * x * y, xz = 2 * x * z, yz = 2 * y * z, wx = 2 * w * x, wy = 2 * w * y, wz = 2 * w * z;
      const a = 1 - yy - zz, c = xy - wz, d = xz + wy, e = xy + wz, f = 1 - xx - zz, g = yz - wx, h = xz - wy, i = yz + wx, k = 1 - xx - yy;
      out[o] = a; out[o + 1] = e; out[o + 2] = h; out[o + 3] = 0; out[o + 4] = c; out[o + 5] = f; out[o + 6] = i; out[o + 7] = 0; out[o + 8] = d; out[o + 9] = g; out[o + 10] = k; out[o + 11] = 0;
      out[o + 12] = p[0] - a * j[0] - c * j[1] - d * j[2]; out[o + 13] = p[1] - e * j[0] - f * j[1] - g * j[2]; out[o + 14] = p[2] - h * j[0] - i * j[1] - k * j[2]; out[o + 15] = 1;
    }
  }
}
