import * as T from 'three';
import { load1837, readMotion, type Motion } from '../../field3d/living/data';
import { DANZAS, DARCHIAC, gentleman, SKYLIT, type Dressed, type Gentleman } from '../../field3d/living/gentlemen';
import { at, isArm, isHead, isTrunk } from '../../field3d/living/motion';
import { about, clamp, ID, lerp, mix, mul, plus, rot, smooth, unit, wander, type Q, type V } from '../../field3d/living/q';
import type { Asked, Grip, Led, Pose } from '../../field3d/living/rig';
import walksUrl from './walks.bin?url';

/* Those on the bridge walk as recorded men walked (tools/duel/walks.mjs): the feet stand where theirs stood, and the way they go is the way
   those went. Nobody here comes nearer to the eye than five metres. */
const X: V = [1, 0, 0], Y: V = [0, 1, 0], Z: V = [0, 0, 1], wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const EASY: Grip = { f: [.2, .28, .34, .38], tip: .55, thumb: [.35, .25], apart: .3 }, REST: Grip = { f: [.62, .70, .76, .82], tip: .75, thumb: [.6, .4], apart: .05 }, HALF: Grip = { f: [.48, .56, .62, .68], tip: .65, thumb: [.5, .35], apart: .1 };
/** a piece of a walk that is gone over and over: from the same foot on the snow to the same */
const ROUND = { start: [2.90, 3.94], stroll: [.30, 1.42], brisk: [.72, 1.82] } as const;
type Gait = keyof typeof ROUND;

export interface Told { who: Gentleman; gait: Gait; /** where he sets out and where he looks to */ from: [number, number]; yaw: number; tempo: number; sling?: boolean; mirror?: boolean }
export class Passer {
  readonly dressed: Dressed; readonly group: T.Group;
  /** where his hips are, in the scene; how he goes: 0 walks, 1 is stopping, 2 stands */
  readonly here = new T.Vector3(); /** where his breath comes from; his soles: where, how high over the snow, how turned */ readonly mouth = new T.Vector3(); readonly soles = [new T.Vector4(), new T.Vector4()]; state: 0 | 1 | 2 = 0;
  /** where he looks, when something calls him, and how much */
  readonly sees = new T.Vector3(); heed = 0; private called = 0; private care = 0; private eyes = 0;
  private t: number; private base: V = [0, 0, 0]; private was: { base: V; t: number; k: number } | null = null; private stood = 0; private age = 0; private turn = 0; private readonly sling: T.Mesh | null = null; /** the face, the gloves: near at hand they are drawn whole while the coat is not */ private readonly fine: [T.Mesh, T.BufferGeometry, T.BufferGeometry[]][] = [];
  constructor(readonly told: Told, body: Awaited<ReturnType<typeof load1837>>, private readonly walks: Motion, private readonly floor: (x: number, z: number) => number) {
    this.dressed = gentleman(body.body, body.motion, told.who); this.group = this.dressed.person.man.group; this.group.userData.boned = true; this.group.name = `on foot ${told.who.looks.id}`; this.t = ROUND[told.gait][0];
    { const m = this.dressed.person.man; m.look(0); const whole = m.meshes.map((o) => o.geometry); m.look(1); const mid = m.meshes.map((o) => o.geometry); m.look(2); const far = m.meshes.map((o) => o.geometry); for (const n of ['skin', 'gloves']) { const c = body.body.parts[n]?.lods[0]?.length, i = whole.findIndex((g) => g.index?.count === c); if (i >= 0) this.fine.push([m.meshes[i]!, whole[i]!, [whole[i]!, mid[i]!, far[i]!]]); } m.look(1); }
    if (told.sling) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(3 * 144), 3)); g.setIndex([[0, 10, 9], [90, 9, 3], [117, 9, 3]].flatMap(([o, r, c]) => Array.from({ length: (r! - 1) * (c! - 1) }, (_, k) => { const y = Math.floor(k / (c! - 1)), x = k % (c! - 1), b = o! + y * c! + x; return [b, b + 1, b + c!, b + 1, b + c! + 1, b + c!]; }).flat())); this.sling = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0x0b0a0d, roughness: 1, side: T.DoubleSide })); this.sling.frustumCulled = false; this.group.add(this.sling); }
  }
  /** the recorded pose at a second, turned so that it goes straight on */
  private read(clip: string, t: number): Pose {
    const p = at(this.walks, clip, t, this.told.mirror), a = -this.bias(clip), q = about(Y, a), go = (x: number, z: number): [number, number] => { const v = rot(q, [x, 0, z]); return [v[0], v[2]]; };
    const [x, z] = go(p.at[0], p.at[2]), [lx, lz] = go(p.feet[0]!, p.feet[2]!), [rx, rz] = go(p.feet[4]!, p.feet[6]!);
    return { at: [x, p.at[1], z], loc: p.loc.map((l, i) => (i ? l : mul(q, l))), feet: [lx, p.feet[1]!, lz, p.feet[3]! + a, rx, p.feet[5]!, rz, p.feet[7]! + a] };
  }
  private readonly ways = new Map<string, number>();
  private bias(clip: string): number { let a = this.ways.get(clip); if (a === undefined) { const [s, e] = clip === 'halt' ? [.1, 1.6] : ROUND[clip as Gait], p = at(this.walks, clip, s, this.told.mirror).at, q = at(this.walks, clip, e, this.told.mirror).at; this.ways.set(clip, a = Math.atan2(q[0] - p[0], q[2] - p[2])); } return a; }
  private static shift(p: Pose, b: V): Pose { return { at: plus(p.at, b), loc: p.loc, feet: p.feet.map((x, i) => (i % 4 === 0 ? x + b[0] : i % 4 === 2 ? x + b[2] : x)) }; }
  private static blend(a: Pose, b: Pose, k: number): Pose { return { at: lerp(a.at, b.at, k), loc: a.loc.map((q, i) => mix(q, b.loc[i]!, k)), feet: a.feet.map((x, i) => x + (i % 4 === 3 ? wrap(b.feet[i]! - x) : b.feet[i]! - x) * k) }; }
  /** he will stop with the next right step */
  stop(): void { if (!this.state) this.state = 1; }
  /** once he is stopping: where his hips will be when he stands, along his way (z, he walks along it); and by how much longer or shorter his last three steps are */
  get end(): number { return this.told.from[1] + (this.base[2] + this.read('halt', 2.80).at[2]) * this.dressed.person.man.rig.size; } more = 0;
  /** Danzas's step towards the sleigh: to the side, along the bridge, metres; how far he turns to it */ static readonly STEP: [number, number, number] = [-.22, .42, -.36];
  /** the soles he has set down since he began to halt: the last three of his way, and the two towards the sleigh */ get paces(): number { return this.state < 2 ? 0 : [1.05, 1.60, 2.10, 4.17, 4.80].filter((t) => this.stood >= t).length; }
  tick(dt: number, eye: T.Vector3, seen: (p: T.Vector3) => boolean): void {
    const { gait, tempo, from, yaw } = this.told, [a, b] = ROUND[gait], man = this.dressed.person.man, rig = man.rig; this.age += dt;
    let p: Pose; const time = this.age, id = this.told.who.looks.id;
    if (this.state < 2) {
      const next = this.t + dt * tempo, foot = 3.40;                                       /* the right foot is flat at 3.40 s of the walk and at .30 s of the halt */
      if (this.state === 1 && gait === 'start' && this.t <= foot && next > foot) { const h = this.read('halt', .30), w = Passer.shift(this.read('start', foot), this.base); this.was = { base: this.base, t: next, k: 1 }; this.base = [w.at[0] - h.at[0], 0, w.at[2] - h.at[2]]; this.state = 2; this.stood = .30 + next - foot; }
      else { this.t = next; if (this.t >= b) { const e = this.read(gait, b), s = this.read(gait, a); this.base = plus(this.base, [e.at[0] - s.at[0], 0, e.at[2] - s.at[2]]); this.t -= b - a; } }
    } else this.stood += dt * tempo;
    let soles: { L: Q; R: Q } | undefined;
    if (this.state < 2) {
      p = Passer.shift(this.read(gait, this.t), this.base); const seam = smooth(b - .22, b, this.t);
      if (seam > 0 && a - (b - this.t) >= 0) { const e = this.read(gait, b), s = this.read(gait, a); p = Passer.blend(p, Passer.shift(this.read(gait, a - (b - this.t)), plus(this.base, [e.at[0] - s.at[0], 0, e.at[2] - s.at[2]])), seam); }
    } else {
      const end = 2.80; p = Passer.shift(this.read('halt', Math.min(end, this.stood)), this.base);
      if (this.more) {                                                                         /* (each foot goes farther only while it is in the air, and the hips go evenly with them) */
        const d = this.more / rig.size, s = this.stood, R = d * (.5 * smooth(.55, 1.05, s) + .5 * smooth(1.80, 2.10, s)), L = d * smooth(1.08, 1.62, s), feet = [...p.feet]; feet[2]! += L; feet[6]! += R; p = { ...p, feet, at: [p.at[0], p.at[1], p.at[2] + d * smooth(.6, 2.15, s)] };
      }
      if (this.told.sling) {                                                                    /* he stands as one stands who has served twenty years: the feet apart, the left a little before, the toes out */
        const s = this.stood, R = smooth(.60, 1.05, s), L = smooth(1.10, 1.62, s), feet = [...p.feet]; feet[4]! -= .060 * R; feet[7]! -= .16 * R; feet[0]! += .052 * L; feet[2]! += .075 * L; feet[3]! += .20 * L; p = { ...p, feet };
      }
      if (this.was) { this.was.t += dt * tempo; this.was.k -= dt / .30; if (this.was.k > 0) p = Passer.blend(p, Passer.shift(this.read('start', this.was.t), this.was.base), smooth(0, 1, this.was.k)); else this.was = null; }
      /* he stands, and lives: the recorded wait of another man in his trunk, his head and his arm */
      const s1 = this.stood - end - .55, busy = this.told.sling ? smooth(-.25, .05, s1) * (1 - smooth(1.75, 2.3, s1)) : 0;
      const k = smooth(end - .7, end + .6, this.stood); if (k > 0) {
        /* the weight goes over to one leg, stays there, goes over to the other: never at the same beat. When a foot is free it steps on the spot, for it is cold */
        const T0 = time * .62 + .8 * Math.sin(time * .23 + 1), lean1 = Math.tanh(2.1 * Math.sin(T0)), going = Math.cos(T0), w = at(rig.motion, 'oldWait', 2.7 + (time * .9) % 9), w0 = at(rig.motion, 'oldWait', 2.7), names = rig.motion.bones, feet = [...p.feet];
        for (const n of [0, 1]) { const free = n ? lean1 : -lean1, u = (1 - busy) * clamp((Math.abs(going) < .62 ? 1 : 0) * smooth(.62, .95, free), 0, 1), up = u * Math.max(0, 1 - Math.abs(going) / .62); feet[n * 4 + 1]! += k * .030 * up * up * (3 - 2 * up); feet[n * 4 + 2]! += k * (1 - busy) * .026 * Math.sin(Math.floor(T0 / Math.PI) * 2.3 + n) * smooth(-.5, .8, going * (n ? 1 : -1)); }
        const side = .048 * k * (1 - busy) * lean1, down = -.010 * k * (1 - lean1 * lean1); p = { ...p, feet, at: plus(p.at, [side + .008 * k * wander(id, 1, time, 2.4), down, k * (.014 * wander(id, 2, time, 1.9) - .010)]), loc: p.loc.map((q0, i) => { const n = names[i]!, tip = .062 * k * (1 - busy) * lean1, q = i === 0 ? mul(q0, about(Z, tip)) : n === 'sp2' ? mul(q0, about(Z, -1.35 * tip)) : n === 'nk1' ? mul(q0, about(Z, -.25 * tip)) : q0, s = (isTrunk(n) || isArm(n) ? .85 : isHead(n) ? .4 : 0) * k; if (!s) return q; const u = w0.loc[i]!, v = w.loc[i]!, d = mul([-u[0], -u[1], -u[2], u[3]] as Q, v); return mix(q, mul(q, d), s); }) }; }
      /* he has known him: the weight goes over to the left leg, the right foot goes towards the sleigh, the whole man after it, and the left foot comes up */
      if (this.told.sling && s1 > -.1) {
        const d = 1 / rig.size, [X1, Z1, T1] = Passer.STEP, far = (a: number, b: number): number => smooth(a, b, s1), R = far(.30, .82), L = far(.90, 1.46), up = (a: number, b: number): number => { const u = clamp((s1 - a) / (b - a), 0, 1); return Math.sin(Math.PI * u) ** 1.4; }, body = .18 * far(.12, .5) + .82 * far(.36, 1.40), feet = [...p.feet];
        feet[4]! += X1 * d * R; feet[6]! += Z1 * d * R; feet[5]! += .075 * up(.28, .84); feet[7]! += T1 * 1.1 * R; feet[0]! += X1 * d * L; feet[2]! += Z1 * d * L; feet[1]! += .055 * up(.90, 1.52); feet[3]! += T1 * .8 * L;
        /* (the foot left behind rolls over its ball: the heel comes up first, or the whole man would have to squat to reach it; the foot that comes down sets the heel first) */
        const roll: [number, number] = [.66 * far(.48, .94) * (1 - far(.96, 1.28)) - .16 * up(1.16, 1.54), .42 * up(.20, .54) - .18 * up(.50, .88)];
        for (const n of [0, 1]) { const a = Math.max(0, roll[n]!), t = feet[n * 4 + 3]!, on = d * (.13 * (1 - Math.cos(a)) + .08 * Math.sin(a)); feet[n * 4]! += on * Math.sin(t); feet[n * 4 + 2]! += on * Math.cos(t); feet[n * 4 + 1]! += .13 * Math.sin(a) - .08 * (1 - Math.cos(a)); }
        if (s1 > .1 && s1 < 1.6) soles = { L: mul(about(Y, feet[3]!), about(X, roll[0])), R: mul(about(Y, feet[7]!), about(X, roll[1])) };
        const on1 = far(0, .30) * (1 - far(.66, 1.05)), on2 = far(.72, 1.1) * (1 - far(1.5, 1.95)), turn1 = T1 * (.15 * far(.1, .4) + .85 * far(.3, 1.25)), bow = .045 * far(.1, .5) * (1 - far(.9, 1.6));
        p = { ...p, feet, at: plus(p.at, [X1 * d * body + .050 * on1 - .030 * on2, -.020 * up(.56, 1.16) - .004 * on1, Z1 * d * body + .012 * on1]), loc: p.loc.map((q0, i) => (i === 0 ? mul(about(Y, turn1), mul(q0, mul(about(X, bow), about(Z, .035 * on1 - .03 * on2)))) : q0)) };
      }
    }
    const G = this.group, c = Math.cos(yaw), s = Math.sin(yaw), x = p.at[0] * rig.size, z = p.at[2] * rig.size; this.here.set(from[0] + x * c + z * s, 0, from[1] - x * s + z * c); const y = this.floor(this.here.x, this.here.z); this.here.y = y + 1;
    G.visible = seen(this.here); if (!G.visible) return; const far = eye.distanceTo(this.here); if (!this.told.sling) man.look(far < 9 ? 1 : 2); for (const [o, fine, plain] of this.told.sling ? [] : this.fine) o.geometry = far < 7.5 ? fine : plain[Math.min(man.view, plain.length - 1)]!;
    G.position.set(from[0], y - .02, from[1]); G.rotation.set(0, yaw, 0);
    /* he hears: the eyes go first, then the head, then the breast; and he turns his whole self a little when he has stopped */
    /* the wind and the snow make him frown; a friend's voice lifts the brows, and then he is glad */ { const f = this.dressed.person.mood.uFeel.value, wonder = this.care * Math.max(0, 1 - this.called / 1.6); if (this.heed) this.called += dt; const glad = this.told.sling ? this.care * smooth(.6, 2.2, this.called) * (.36 + .10 * Math.sin(time * .7)) : 0; f.set(glad, this.told.sling ? .10 : .16, .24 + .5 * wonder, 0); }
    this.eyes += (this.heed - this.eyes) * (1 - Math.exp(-dt * 11)); this.care += (this.heed - this.care) * (1 - Math.exp(-dt * 4.2));
    const to = Math.atan2(this.sees.x - this.here.x, this.sees.z - this.here.z), off = clamp(wrap(to - yaw), -1.5, 1.5), up = Math.atan2(this.sees.y - this.here.y - .65, Math.hypot(this.sees.x - this.here.x, this.sees.z - this.here.z)); { const f = rot(rig.W[rig.i.head!]!, Z), now = Math.atan2(f[0], f[2]); this.turn += (clamp(this.turn + wrap(off - now), -1.6, 1.6) * this.care - this.turn) * (1 - Math.exp(-dt * 5)); } /* (until his face, as the record holds it, looks there) */
    const h = this.turn, idle = (1 - this.care) * (.16 * wander(id, 7, time, 2.6) + .05), blink = Math.max(0, 1 - Math.abs((time * .29 + .3) % 1 - .5) / .025), br = Math.sin(time * 1.9) * .6;
    const up1 = this.told.sling ? 1 : 0;                                                          /* (the breast out, the shoulders back) */
    const ask: Asked = { led: {}, grip: { L: EASY, R: EASY }, breath: br, add: { sp2: mul(about(Y, .10 * h), about(X, -.035 * up1)), sp4: mul(about(Y, .16 * h), about(X, -.075 * up1)), nk1: about(Y, .18 * h + .3 * idle), head: mul(about(Y, .42 * h + .5 * idle), about(X, -.5 * up * this.care + .03 * wander(id, 9, time, 1.4))) },
      face: { lids: (this.told.sling ? .0 : .15) + .8 * blink, squint: this.told.sling ? .04 : .25, brow: .1 + .25 * this.care, jaw: this.told.sling ? .02 : .06, eyes: [clamp(off * this.eyes - h, -.5, .5), 0] } };
    if (soles) ask.feet = soles;
    if (this.told.sling) { rig.solve(p, ask); const q = rig.W[rig.i.sp4!]!, nk = rig.X[rig.i.nk1!]!, led: Led = { at: plus(nk, rot(q, [-.005, -.335, .262])), turn: rig.hold('L', unit(rot(q, [-.93, .20, .02])), unit(rot(q, [.05, .12, -1]))), k: 1, low: .55, wide: .35 }; ask.led.L = led; ask.grip.L = REST; ask.grip.R = HALF; }
    rig.solve(p, ask);
    { const m = rig.X[rig.i.head!]!, f = rot(rig.W[rig.i.head!]!, [0, .02, .13]), put = (v: V, o: T.Vector3): T.Vector3 => o.set(from[0] + v[0] * c + v[2] * s, y - .02 + v[1], from[1] - v[0] * s + v[2] * c); put(plus(m, f), this.mouth); (['L', 'R'] as const).forEach((d, n) => { const a = rig.X[rig.i[`foot${d}`]!]!, w = put(plus(a, [Math.sin(p.feet[n * 4 + 3]!) * .07, 0, Math.cos(p.feet[n * 4 + 3]!) * .07]), new T.Vector3()); this.soles[n]!.set(w.x, Math.max(0, a[1] - .10), w.z, p.feet[n * 4 + 3]!); }); }
    const { uThigh, uKnee } = this.dressed.person.thighs, long = this.group.userData.long as boolean; (['L', 'R'] as const).forEach((d, n) => { const A = rig.X[rig.i[`thigh${d}`]!]!, B = rig.X[rig.i[`shin${d}`]!]!; uThigh.value[n]!.set(A[0], A[1], A[2], long ? .128 : .110); uKnee.value[n]!.set(B[0], B[1], B[2], long ? .135 : .100); });
    this.dressed.wear(dt); if (this.sling) this.lay(this.sling);
  }
  /** a black kerchief folded to a corner: the forearm lies in it from the knuckles to the elbow, its two ends go up over the breast and are lost under the collar */
  private lay(m: T.Mesh): void {
    const { rig } = this.dressed.person.man, q = rig.W[rig.i.sp4!]!, nk = rig.X[rig.i.nk1!]!, el = rig.X[rig.i.foreL!]!, ha = rig.X[rig.i.handL!]!, on = (v: V): V => plus(nk, rot(q, v)), a = m.geometry.getAttribute('position') as T.BufferAttribute; let n = 0; const put = (v: V): void => { a.setXYZ(n++, ...v); };
    const ax = unit([el[0] - ha[0], el[1] - ha[1], el[2] - ha[2]]), long = Math.hypot(el[0] - ha[0], el[1] - ha[1], el[2] - ha[2]), out0: V = rot(q, [0, 0, 1]), k = out0[0] * ax[0] + out0[1] * ax[1] + out0[2] * ax[2], out = unit([out0[0] - ax[0] * k, out0[1] - ax[1] * k, out0[2] - ax[2] * k]), up: V = [ax[1] * out[2] - ax[2] * out[1], ax[2] * out[0] - ax[0] * out[2], ax[0] * out[1] - ax[1] * out[0]], s = up[1] < 0 ? -1 : 1;
    const cradle = (u: number, w: number): V => { const f = -1.25 + w * 3.8, r = (.060 + .030 * u) * (1 + .10 * Math.sin(u * 9 + w * 5)), c = plus(ha, ax, long * (-.17 + 1.19 * u)), hang = Math.max(0, Math.sin(f)) * (.012 + .055 * u); return plus(plus(plus(c, out, Math.cos(f) * r), up, -s * (Math.sin(f) * r + hang)), up, 0); };
    for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) put(cradle(i / 9, j / 8));
    const band = (from: V, to: V, half: number, belly: number): void => { const d = unit([to[0] - from[0], to[1] - from[1], to[2] - from[2]]), wide: V = [(d[1] * out0[2] - d[2] * out0[1]) * half, (d[2] * out0[0] - d[0] * out0[2]) * half, (d[0] * out0[1] - d[1] * out0[0]) * half]; for (let i = 0; i < 9; i++) { const e = i / 8, c = plus(lerp(from, to, e), out0, belly * Math.sin(e * Math.PI)), w = (1 - .45 * e); for (let j = 0; j < 3; j++) put(plus(plus(c, wide, (j - 1) * w), out0, j === 1 ? .006 : 0)); } };
    band(plus(cradle(.10, 0), up, -s * .015), on([-.055, .030, .095]), .040, .036); band(plus(cradle(.80, 0), up, -s * .015), on([.075, .020, .085]), .046, .044);
    a.needsUpdate = true; m.geometry.computeVertexNormals();
  }
}
const gentle = (id: string, seed: number, high: number, more: Partial<Gentleman['suit']>, looks: Partial<Gentleman['looks']>): Gentleman => { const { own: _, ...rest } = DARCHIAC.looks; return { high, hat: 'top', suit: { ...DARCHIAC.suit, coat: 'greatcoat', ...more }, looks: { ...rest, id, seed, ...looks } }; };
/** Danzas: a sapper's lieutenant-colonel, his left arm in a sling; what he had on that day nobody wrote down */
const OFFICER: Gentleman = { ...DANZAS, hat: 'forage', suit: { ...DANZAS.suit, color: 0x565a50, collar: 0x23302a }, looks: { ...DANZAS.looks, beard: .5, shaven: 'moustache' } };
export const TOLD: Told[] = [
  { who: OFFICER, gait: 'start', from: [4.62, -19.8], yaw: 0, tempo: 1, sling: true },
  { who: gentle('clerk', 31, 1.68, { color: 0x4a3b2c, collar: 0x241a12, trousers: 0x2b2a2c }, { shape: { thin: .3 }, hair: 0x6a4a30, skin: 0xdab296, shaven: 'whiskers', old: .1 }), gait: 'brisk', from: [-4.62, 1.5], yaw: Math.PI, tempo: 1.04 },
  { who: gentle('merchant', 47, 1.71, { color: 0x23262e, collar: 0x15110e, trousers: 0x1f1d1c }, { shape: { fat: .5 }, hair: 0x7d766c, tips: 0xa39c90, skin: 0xd9a88c, shaven: 'whiskers', old: .5 }), gait: 'stroll', from: [-4.72, -47], yaw: 0, tempo: .93, mirror: true },
];
/** the driver on his box: one sees his back. He sits as deep as a standing man would if the sleigh were a well: from the belt up he is all there */
export class Driver {
  readonly group: T.Group; private readonly dressed: Dressed; private readonly sash: T.Mesh; private t = 3;
  constructor(body: Awaited<ReturnType<typeof load1837>>) {
    this.dressed = gentleman(body.body, body.motion, gentle('driver', 71, 1.72, { color: 0x18233a, collar: 0x18233a, trousers: 0x1c1c20, gloves: 0x4a3524, buttons: 0x121a28 }, { shape: { strong: .5, fat: .25 }, hair: 0x4b3524, tips: 0x7a5a3a, skin: 0xc98f70, shaven: 'whiskers', old: .4 }));
    this.group = new T.Group(); this.group.name = 'driver'; this.group.userData.boned = true; this.group.matrixAutoUpdate = false; const g = this.dressed.person.man.group; g.rotation.y = Math.PI; this.group.add(g); this.dressed.person.man.look(1);
    for (const m of this.dressed.person.man.meshes) if (['cape', 'trousers37', 'boots', 'greatButtons', 'stock'].some((n) => m.geometry.getAttribute('position').count === body.body.parts[n]?.n)) m.visible = false;                                  /* a gentleman's cape is not for him */
    /* a coachman's hat is lower than a gentleman's and wider in the crown */
    const h = this.dressed.hat; if (h) { for (const o of h.children) o.scale.set(1.04, .66, 1.04); (((h.children[0] as T.Mesh).material) as T.MeshPhysicalMaterial).setValues({ color: 0x17120f, roughness: .95, sheen: .25 }); }
    this.sash = new T.Mesh(new T.CylinderGeometry(.158, .166, .07, 32, 3, true).scale(1, 1, .84), new T.MeshStandardMaterial({ color: 0x6e1c16, roughness: .95, side: T.DoubleSide })); g.add(this.sash);
/* the coat under the belt spreads over the box in folds; above it, it goes on up under the breast of the coat, so that from over his shoulder nothing is hollow */
    const skirt = new T.LatheGeometry([[.05, .075], [.120, .062], [.142, .036], [.146, .0], [.156, -.036], [.186, -.052], [.228, -.066], [.268, -.092], [.290, -.130], [.296, -.24]].map(([x, y]) => new T.Vector2(x, y)), 72), at = skirt.getAttribute('position') as T.BufferAttribute;
    for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), a = Math.atan2(z, x), low = Math.min(1, Math.max(0, (-.037 - y) / .06)), k = 1 + low * (.045 * Math.sin(a * 7 + .6 + 1.3 * Math.sin(a * 2)) + .030 * Math.sin(a * 12 + 2.1)); at.setXYZ(i, x * k, y + low * .012 * Math.sin(a * 9 + 1.7 * Math.sin(a * 3)), z * k * (.84 + .04 * low)); }
    skirt.computeVertexNormals(); this.sash.add(new T.Mesh(skirt, new T.MeshStandardMaterial({ color: 0x18233a, roughness: .97, side: T.DoubleSide })));
  }
  /** `give`: how the sleigh throws him, forward and to the side; `hold`: how hard he draws the reins, 0…1; `nod`: the horse's step */
  tick(dt: number, seat: T.Matrix4, give: [number, number], hold: number, nod: number, look: number): void {
    const man = this.dressed.person.man, rig = man.rig; this.t += dt; const t = this.t, sway = (t * .8) % 17, w1 = at(rig.motion, 'oldWait', 2.7 + (sway < 8.5 ? sway : 17 - sway)), w0 = at(rig.motion, 'oldWait', 2.7), id = 'driver', back = .10 * hold;
    /* (of the recorded unrest only what it adds to its own beginning, and his hips stay on the box) */ const w: Pose = { ...w0, loc: w0.loc.map((q, i) => (i === 0 ? about(X, .02) : i < 7 ? mix(ID, mul([-q[0], -q[1], -q[2], q[3]], w1.loc[i]!), .7) : q)) };
    const p: Pose = { ...w, at: [0, w.at[1], 0], feet: [.10, 0, 0, .1, -.10, 0, 0, -.1] }, turn = .16 * wander(id, 4, t, 2.3) + look;
    const ask: Asked = { led: {}, grip: { L: { f: [.8, .85, .9, .9], tip: .8, thumb: [.7, .5], apart: .1 }, R: { f: [.8, .85, .9, .9], tip: .8, thumb: [.7, .5], apart: .1 } }, breath: Math.sin(t * 1.7) * .7, face: { lids: .2, squint: .3, brow: .1, jaw: .05, eyes: [0, 0] },
      add: { sp1: mul(about(X, .10 + .5 * give[0] - back), about(Z, .5 * give[1])), sp2: mul(about(X, .06 + .3 * give[0] - .5 * back), about(Z, .3 * give[1])), sp4: about(X, .05), nk1: about(X, -.06), head: mul(about(Y, turn), mul(about(X, -.10 - .4 * give[0] + .02 * wander(id, 5, t, .9)), about(Z, -.35 * give[1]))) } };
    rig.solve(p, ask); const q = rig.W[rig.i.sp4!]!, nk = rig.X[rig.i.nk1!]!;
    for (const [s, g] of [['L', 1], ['R', -1]] as const) ask.led[s] = { at: plus(nk, rot(q, [g * .085, -.37 + .05 * hold + .008 * nod * g, .33 - .13 * hold + .012 * nod])), turn: rig.hold(s, unit(rot(q, [-.35 * g, -.15, .9])), unit(rot(q, [-g, -.1, -.1]))), k: 1, low: .6 };
    rig.solve(p, ask); this.dressed.wear(0); const b = rig.X[rig.i.sp1!]!; this.sash.position.set(b[0], b[1] - .005, b[2] + .004); this.group.matrix.copy(seat); this.group.matrixWorldNeedsUpdate = true;
  }
  /** from the hips to the ground: how deep he sinks */
  static readonly DEEP = .30;
}
export async function wardrobe(): Promise<{ body: Awaited<ReturnType<typeof load1837>>; walks: Motion }> { SKYLIT.value = .002; /* (hardly any of that dusk's own light: only that flesh is not drawn under a coat) */ const [body, walks] = await Promise.all([load1837(), fetch(walksUrl).then((r) => r.arrayBuffer()).then(readMotion)]); return { body, walks }; }
export { ID, Z };
