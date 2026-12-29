/* field3d/living/follow.ts — H-53: a living man goes where a scene's own walker goes. The scene keeps its story: which foot steps where and when,
   where he looks, what a hand is at. From it come the soles, the hips, the way of the breast and the head and the places of the hands; how a
   body does it (the trunk, the arms that balance, the fingers, the breath, the eyes that go first) comes from the recordings and from here. */
import type { Man } from './man';
import { adding, at, isArm, isHead, isTrunk, over } from './motion';
import { about, clamp, inv, lerp, minus, mix, mul, norm, own, part, plus, reach, rot, smooth, times, wander, type Q, type V } from './q';
import type { Asked, Grip, Led, Pose } from './rig';

/** as much of a scene's walker as is needed (lane DP's `Walker` in duel/gait.ts has it all; places in the scene, metres) */
export interface Going {
  way: number; sole: number; rest: Record<string, { x: number; y: number; z: number }>;
  bone: Record<'pelvis' | 'chest' | 'head' | 'footL' | 'footR', { elements: ArrayLike<number> }>;
  hips: { x: number; y: number; z: number }; legs: { x: number; y: number; z: number }[];
  steps: { at: number; long: number; left: boolean }[];
  hands: Record<'L' | 'R', { of: 'head' | 'chest'; at: readonly [number, number, number]; fingers: readonly [number, number, number]; palm: readonly [number, number, number]; out: number; k: number } | null>;
}
export interface Way { id: string; /** which waiting is his, from which second of it, left for right */ wait: [clip: string, from: number, to: number, mirror: boolean]; /** how much of the recorded unrest is his, how far his arms go */ unrest: number; swing: number; /** how hard he breathes at rest */ breath: number; stoop: number }
const EASY: Grip = { f: [0.16, 0.24, 0.3, 0.34], tip: 0.55, thumb: [0.35, 0.25], apart: 0.35 }, FLAT: Grip = { f: [0.05, 0.07, 0.09, 0.13], tip: 0.4, thumb: [0.2, 0.15], apart: 0.3 }, CUP: Grip = { f: [0.26, 0.27, 0.3, 0.34], tip: 0.5, thumb: [0.55, 0.35], apart: 0.1 }, PINCH: Grip = { f: [0.34, 0.4, 0.5, 0.6], tip: 0.5, thumb: [0.75, 0.3], apart: 0.2 };
const gripOf: Record<string, Grip> = { hat: PINCH, warm: CUP, rub: FLAT, collar: PINCH, there: { ...FLAT, f: [0.03, 0.25, 0.4, 0.5] }, shade: FLAT };
const quat = (e: ArrayLike<number>): Q => { /* the turn in a matrix of three's kind */ const a = e[0]!, b = e[4]!, c = e[8]!, d = e[1]!, f = e[5]!, g = e[9]!, h = e[2]!, i = e[6]!, k = e[10]!, t = a + f + k; if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); return [(i - g) * s, (c - h) * s, (d - b) * s, 0.25 / s]; } if (a > f && a > k) { const s = 2 * Math.sqrt(1 + a - f - k); return [0.25 * s, (b + d) / s, (c + h) / s, (i - g) / s]; } if (f > k) { const s = 2 * Math.sqrt(1 + f - a - k); return [(b + d) / s, 0.25 * s, (g + i) / s, (c - h) / s]; } const s = 2 * Math.sqrt(1 + k - a - f); return [(c + h) / s, (g + i) / s, 0.25 * s, (d - b) / s]; };
const Y: V = [0, 1, 0], X: V = [1, 0, 0], Z: V = [0, 0, 1], up = (a: number): Q => about(Y, a), wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

export class Follow {
  /** where the head pointed a moment ago: the eyes are ahead of it */
  private was: { t: number; yaw: number; pitch: number } | null = null; private lead = [0, 0]; private stepping = 0; private toil = 0; private ph = 0; private before = 0; private broke = 0;
  constructor(readonly man: Man, readonly way: Way) {}
  /** the scene's walker as he is posed at second t; `deed` names what his hands are at (men.ts) */
  at(w: Going, t: number, dt: number, deed: string | null = null): void {
    const { rig, group } = this.man, m = rig.motion, { id } = this.way, i = rig.i, J = rig.J, size = rig.size;
    const toMe = (b: keyof Going['bone'], yaw: number): Q => mul(up(-yaw), mul(quat(w.bone[b].elements), up(w.way)));
    const yaw = (() => { const f = rot(mul(quat(w.bone.pelvis.elements), up(w.way)), Z); return Math.atan2(f[0], f[2]); })();
    const soles = (w.rest.ankleL!.y + w.rest.ankleR!.y) / 2 - w.sole, y0 = w.hips.y - (w.rest.pelvis!.y - soles), O: V = [w.hips.x, y0, w.hips.z];
    group.position.set(...O); group.rotation.set(0, yaw, 0);
    const mine = (p: { x: number; y: number; z: number }): V => rot(up(-yaw), [p.x - O[0], p.y - O[1], p.z - O[2]]);
    /* ---- the feet ---- */
    const feet: number[] = [], turn: { L: Q; R: Q } = { L: [0, 0, 0, 1], R: [0, 0, 0, 1] };
    for (const [k, s] of [[2, 'L'], [5, 'R']] as const) { const a = mine(w.legs[k]!), q = toMe(s === 'L' ? 'footL' : 'footR', yaw), f = rot(q, Z), g = s === 'L' ? 1 : -1, y = Math.atan2(f[0], f[2]) + g * 0.12; feet.push(a[0] / size, a[1] - w.sole, a[2] / size, y); turn[s] = mul(up(y), about(X, -Math.asin(clamp(f[1], -1, 1)))); }
    /* ---- where in a stride he is: the recorded steps over uneven ground go with his own ---- */
    let ph = 0, on = 0; for (let k = w.steps.length - 1; k >= 0; k--) { const s = w.steps[k]!; if (t < s.at - 0.25) continue; const u = (t - s.at) / s.long; on = smooth(-0.25, 0.1, t - s.at) * (1 - smooth(0.95, 1.7, u)); ph = (s.left ? 0.5 : 0) + 0.5 * smooth(-0.06, 1.02, u); break; }
    this.stepping += (on - this.stepping) * (1 - Math.exp(-dt * 9)); this.toil += (on - this.toil) * (1 - Math.exp(-dt * (on > this.toil ? 0.25 : 0.08))); const go = this.stepping;
    const [clip, c0, c1, mir] = this.way.wait, span = c1 - c0, back = (t * 0.93 + 3 * own(id, 1)) % (2 * span), idle = at(m, clip, c0 + (back < span ? back : 2 * span - back), mir), still = at(m, clip, c0, mir);
    /* (a stride of the record: the right foot goes from 0.5 s, the left from 1.42 s, and it closes at 2.63 s) */
    const stride = (ph: number): Pose => { const st = ph < 0.5 ? 0.5 + ph * 2 * 0.92 : 1.42 + (ph - 0.5) * 2 * 1.21, seam = smooth(2.2, 2.63, st), one = at(m, 'snow', st); if (seam <= 0) return one; const first = at(m, 'snow', Math.max(0, st - 2.13)); return { ...one, loc: one.loc.map((q, b) => mix(q, first.loc[b]!, seam)) }; };
    /* (one who treads twice with the same foot, or in place, breaks the order of the record: the arms go over from the one to the other in half a second) */
    const leap = Math.abs(ph - this.ph - Math.round(ph - this.ph)); if (leap > 0.12) { this.before = this.ph; this.broke = 1; } this.ph = ph; this.broke = Math.max(0, this.broke - dt / 0.5);
    let walk = stride(ph); if (this.broke > 0) { const was = stride(this.before), k = smooth(0, 1, this.broke); walk = { ...walk, loc: walk.loc.map((q, b) => mix(q, was.loc[b]!, k)) }; }
    const evens = this.even(rig.motion);
    /* ---- the leg left behind: before the hips sink for it, its heel comes up and it stands on the ball of the foot, sunk or not ---- */
    (['L', 'R'] as const).forEach((s, n) => {
      const o = 4 * n, th = J[i['thigh' + s]!]!, sh = J[i['shin' + s]!]!, ft = J[i['foot' + s]!]!, full = 0.985 * (Math.hypot(...minus(sh, th)) + Math.hypot(...minus(ft, sh))), dx = th[0] - feet[o]! * size, dy = J[0]![1] + (th[1] - J[0]![1]) - ft[1] - feet[o + 1]!, dz = -feet[o + 2]! * size, behind = smooth(0.05, 0.25, dz), over = Math.hypot(dx, dy, dz) - full; if (over <= 0 || behind <= 0) return;
      const h = 0.105 * (1 - Math.exp((-1.25 * over) / 0.105)) * behind; feet[o + 1]! += h; feet[o + 2]! += (0.35 * h) / size; turn[s] = mul(turn[s], about(X, Math.asin(clamp(h / 0.17, 0, 0.7))));
    });
    /* ---- the trunk goes as the scene's walker leans and turns; in it the recorded life ---- */
    const Qp = toMe('pelvis', yaw), Qc = toMe('chest', yaw), Qh = toMe('head', yaw), rel = norm(mul(inv(Qp), Qc)), nod = norm(mul(inv(Qc), Qh)), li = m.bones.indexOf('hips');
    let p: Pose = { at: [0.012 * wander(id, 1, t, 2.4) * (1 - go), J[0]![1] / size - 0.004, 0.006 * wander(id, 2, t, 1.9)], feet, loc: idle.loc.map((q, b) => { const n = m.bones[b]!; if (b === li) return mul(Qp, about(Z, 0.02 * wander(id, 3, t, 2.7))); if (isTrunk(n)) return part(rel, n === 'sp1' ? 0.28 : n === 'sp2' ? 0.32 : 0.4); if (isHead(n)) return part(nod, n === 'nk1' ? 0.28 : n === 'nk2' ? 0.27 : 0.45); return q; }) };
    p = adding(m, p, idle, still, (n) => (isTrunk(n) ? 0.8 : isHead(n) ? 0.3 : 0) * this.way.unrest * (1 - go));
    p = adding(m, p, walk, evens, (n) => (isTrunk(n) ? 0.75 : isHead(n) ? 0.35 : 0) * go);
    p = over(m, p, walk, (n) => (isArm(n) ? go * this.way.swing : 0));
    const breath = Math.sin(t * (1.45 + 0.9 * this.toil) + 6.28 * own(id, 40)) * (this.way.breath + 0.9 * this.toil) + 0.25 * wander(id, 41, t, 1.3);
    const st0 = this.way.stoop, sway = (n: number, s: number, slow: number): number => s * wander(id, 50 + n, t, slow), add: Record<string, Q> = { sp1: about(X, 0.25 * st0 + sway(1, 0.01, 1.7)), sp2: about(X, 0.35 * st0), sp4: mul(about(Y, sway(3, 0.025, 1.6)), about(X, 0.4 * st0 + sway(5, 0.012, 1.2))), nk1: about(X, -0.3 * st0), head: mul(about(X, -0.7 * st0 + sway(6, 0.02, 1.1)), about(Z, sway(7, 0.03, 1.9))), clavL: about(Z, sway(8, 0.025, 1.2)), clavR: about(Z, sway(9, 0.025, 1.4)) };
    /* ---- the eyes: they are where the head will be a quarter of a second later; and they are never quite still ---- */
    const f = rot(Qh, Z), hy = Math.atan2(f[0], f[2]) + yaw, hp = Math.asin(clamp(f[1], -1, 1)); if (this.was && dt > 1e-6) { const k = 1 - Math.exp(-dt * 10), v = [wrap(hy - this.was.yaw) / dt, (hp - this.was.pitch) / dt]; this.lead[0]! += (clamp(0.3 * v[0]!, -0.5, 0.5) - this.lead[0]!) * k; this.lead[1]! += (clamp(0.3 * v[1]!, -0.3, 0.3) - this.lead[1]!) * k; } this.was = { t, yaw: hy, pitch: hp };
    const n0 = Math.floor(t / 1.7 + own(id, 60)), dart: [number, number] = [0.1 * (own(id, 200 + n0) - 0.5), 0.06 * (own(id, 300 + n0) - 0.5)], blinkAt = (Math.floor(t / 3.3 + own(id, 61)) + 0.2 + 0.6 * own(id, 400 + Math.floor(t / 3.3 + own(id, 61))) - own(id, 61)) * 3.3, wink = Math.max(0, 1 - Math.abs(t - blinkAt) / 0.085);
    const ask: Asked = { led: {}, feet: turn, grip: { L: EASY, R: EASY }, add, breath, face: { lids: clamp(wink + 0.2, 0, 1), squint: 0.06, brow: 0.12, jaw: 0.1 + 0.1 * Math.max(0, breath) * this.toil, eyes: [this.lead[0]! + dart[0] + 0.01 * wander(id, 20, t, 0.35), clamp(this.lead[1]! + dart[1] - 0.03, -0.35, 0.3)] } };
    /* ---- the hands ---- */
    const busy = (['L', 'R'] as const).filter((s) => w.hands[s] && w.hands[s]!.k > 0.002);
    if (busy.length) {
      rig.solve(p, ask); const hq = rig.W[i.head!]!, cq = rig.W[i.sp4!]!, eyes = lerp(rig.X[i.eyeL!]!, rig.X[i.eyeR!]!, 0.5), pit = plus(rig.X[i.nk1!]!, rot(cq, [0, -0.02, 0.045])), hang = { L: { at: rig.X[i.handL!]!, turn: rig.W[i.handL!]! }, R: { at: rig.X[i.handR!]!, turn: rig.W[i.handR!]! } };
      for (const s of busy) {
        /* (a hand at the brim: the elbow hangs before him and a little out, never behind the head) */ const h = w.hands[s]!, brim = h.of === 'head' && h.out > 0.6, /* (one who shades his eyes: the wrist bends as far as a wrist does) */ flat = brim && Math.abs(h.fingers[0]) > 0.6, g = s === 'L' ? 1 : -1, Q0 = h.of === 'head' ? hq : cq, base = h.of === 'head' ? eyes : pit, k = reach(0, 1, h.k), goal = plus(base, rot(Q0, times(h.at as unknown as V, size))), hand = rig.hold(s, rot(Q0, flat ? [h.fingers[0], h.fingers[1] + 0.5, h.fingers[2]] : (h.fingers as unknown as V)), rot(Q0, h.palm as unknown as V)), arc = Math.sin(Math.PI * k);
        /* (close before the breast on its way, the wrist behind the elbow) */
        const place = plus(lerp(hang[s].at, goal, k), rot(cq, [g * -0.03 * arc, 0, 0.1 * arc]));
        const led: Led = { at: place, turn: mix(hang[s].turn, hand, smooth(0.15, 0.95, k)), k: smooth(0, 0.12, h.k), ...(brim ? { elbow: times(flat ? [g * 0.85, -0.75, 0.3] : [g * 0.62, -0.75, 0.6], 0.75 * k) } : { wide: 0.9 * h.out * k, low: (1 - h.out) * k }) }; ask.led[s] = led;
        const to = gripOf[deed ?? ''] ?? EASY, c = smooth(0.35, 0.95, h.k), wob = (n: number): number => 0.05 * wander(id, 70 + n + (s === 'L' ? 9 : 0), t, 0.7);
        ask.grip[s] = { f: EASY.f.map((x, n) => clamp(x + (to.f[n]! - x) * smooth(0.04 * n, 0.8 + 0.05 * n, c) + wob(n))) as Grip['f'], tip: 0.55, thumb: [EASY.thumb[0] + (to.thumb[0] - EASY.thumb[0]) * c, EASY.thumb[1] + (to.thumb[1] - EASY.thumb[1]) * c], apart: EASY.apart + (to.apart - EASY.apart) * c };
      }
      /* (a raised hand takes its shoulder and a little of the back with it, and the head comes to meet it) */
      const lift = (s: 'L' | 'R'): number => { const h = w.hands[s]; return h && h.of === 'head' ? reach(0, 1, h.k) : h ? 0.4 * reach(0, 1, h.k) : 0; }, l = lift('L'), r = lift('R');
      add.clavL = mul(about(Z, 0.12 * l), add.clavL!); add.clavR = mul(about(Z, -0.12 * r), add.clavR!); add.sp2 = mul(about(Z, 0.04 * (l - r)), add.sp2!); add.nk2 = mul(about(X, 0.06 * Math.max(l, r)), about(Z, 0.07 * (r - l)));
    }
    for (const s of ['L', 'R'] as const) if (!ask.led[s]) ask.grip[s] = { ...EASY, f: EASY.f.map((x, n) => clamp(x + 0.06 * wander(id, 80 + n + (s === 'L' ? 9 : 0), t, 1.1) + 0.1 * go)) as Grip['f'] };
    rig.solve(p, ask);
  }
  private level: Pose | null = null;
  /** the middle of the recorded walk, from which its movement is told */
  private even(m: Man['rig']['motion']): Pose { if (this.level) return this.level; let p = at(m, 'snow', 0.5); for (let k = 1; k < 12; k++) { const q = at(m, 'snow', 0.5 + (2.13 * k) / 12); p = { ...p, loc: p.loc.map((a, b) => mix(a, q.loc[b]!, 1 / (k + 1))) }; } return (this.level = p); }
}
