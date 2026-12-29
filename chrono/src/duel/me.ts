import * as T from 'three';
import type { Files } from './load';
import { axis, RAD, sm, swing, UP, Walker } from './gait';
import { along, onWay } from './ground';
import { MARK, type Stage } from './men';
import { COAT, matter, type Shared } from './matter';
import type { Heard } from '../field3d/shared/duelsound';
import { Stride, wrap } from './walk';

/* The viewer is Danzas: a heavy greatcoat, one good hand, the other in a sling since Brailov. He treads the snow, he is free to go to anyone;
   where the tenth pace falls his hand goes to the buttons by itself. Nothing is written over the picture until the coat lies there. */
export interface Will { /** where he wants to go, by his own eyes: to the right, ahead */ x: number; y: number; /** the finger or the button is held */ press: boolean }
type Story = Generator<undefined, void, undefined>;
const LINE = 'Барьер означен был шинелями секундантов.';                     // his own words to the court: Дело о дуэли, СПб., 1900, с. 100

export class Me {
  readonly walker: Walker; readonly stride: Stride;
  readonly will: Will = { x: 0, y: 0, press: false };
  /** worn, being undone, in the hand, thrown, lying */
  state: 'worn' | 'undo' | 'slip' | 'held' | 'fly' | 'off' = 'worn';
  /** how hard he breathes 0…1, how cold it has become */
  toil = 0; cold = 0;
  /** where the eyes would like to go if the viewer leaves them alone: yaw, pitch, how much */
  drawn: { at: () => T.Vector3; k: number } | null = null;
  readonly eye = new T.Vector3();
  roll = 0;
  /** he draws his head back to see his own buttons */
  private chin = 0;
  readonly breath = { value: new T.Vector3(9, 1, 0) };
  private hand = { at: new T.Vector3(), v: new T.Vector3(), aim: new T.Vector3(), mid: new T.Quaternion(), turn: new T.Quaternion(), k: 0 };
  /** the shoulders go with the arm: where they should turn, where they are, how fast; degrees to his left */
  private twist = { to: 0, at: 0, v: 0 };
  private goal: { at: () => T.Vector3; turn: () => T.Quaternion; k: number; quick: number } | null = null;
  private story: Story | null = null;
  private undone = 0; private shut = 0; private slip = 0; private puff = 0; private long = 2.6; private stood = 0; private wrist = new T.Vector3(); private was = new T.Vector3(); private sway = new T.Vector2(); private swayV = new T.Vector2();
  private readonly rest: { finger: T.Vector3; palm: T.Vector3; eye: T.Vector3 };
  private readonly parts: Record<string, T.Mesh> = {};
  private readonly skin: ReturnType<typeof matter>['mine'];
  /** the body's own directions, as he stands now */
  readonly F = new T.Vector3(0, 0, 1); readonly S = new T.Vector3(1, 0, 0);

  constructor(scene: T.Scene, private readonly f: Files, m: ReturnType<typeof matter>, private readonly s: Shared, walker: Walker, private readonly stage: Stage, private readonly tell: (h: Heard) => void, private readonly say: (line: string) => void) {
    const o = f.place.own;
    this.walker = walker; this.stride = new Stride(walker, stage.ground, 5, .105);
    walker.lags = [.03, .12, .21, .30, .39]; walker.arms = { L: 0, R: .45 };
    this.rest = { finger: new T.Vector3(...o.finger as [number, number, number]), palm: new T.Vector3(...o.palm as [number, number, number]), eye: new T.Vector3(...o.eye as [number, number, number]) };
    this.skin = m.mine; { const a = this.rest.finger.clone().cross(this.rest.palm).normalize(); if (a.z < 0) a.negate(); this.skin.row.value.set(a.x, a.y, a.z, -a.dot(walker.rest.wristR!)); }
    for (const p of f.parts) if (p.kind === 'own') { const q = new T.Mesh(p.geometry, m.own(p)); q.frustumCulled = false; q.name = p.name; this.parts[p.name] = q; scene.add(q); }
    /* the black neckcloth: without it the open collar shows that nobody is inside */
    this.stock.scale.set(1.18, .62, 1.05); this.stock.frustumCulled = false; this.stock.name = 'stock'; scene.add(this.stock);
  }
  private readonly stock = new T.Mesh(new T.SphereGeometry(.082, 28, 16), new T.MeshBasicMaterial({ color: new T.Color(.006, .006, .008) }));
  /** set him on his feet at a place, facing a way */
  stand(x: number, z: number, yaw: number): void {
    const w = this.walker, side = (k: number) => { const px = x + Math.cos(yaw) * k * .12, pz = z - Math.sin(yaw) * k * .12, y = yaw - w.way + k * .1; return { x: px, z: pz, yaw: y, ...this.stage.ground.bed(px, pz, y + w.way) }; };
    w.place(side(1), side(-1));
    for (const q of [w.stand.L, w.stand.R]) this.stage.ground.press(q.x, q.z, q.yaw + w.way, q.deep, 0);
  }
  /** as it is when all is done: the coat lies there */
  after(): void { this.state = 'off'; this.cold = 1; this.s.laid.value = 1; this.s.settled.value = 1; }
  get steps(): number { return this.stride.taken; }

  tick(dt: number, look: { yaw: number; pitch: number }): void {
    const t = this.stage.time, h = this.stride.here, w = this.will, busy = this.state === 'slip' || this.state === 'held' || this.state === 'fly', face = look.yaw + Math.PI;
    const n = Math.hypot(w.x, w.y);
    if (n > .1 && !busy) {
      const f = [Math.sin(face), Math.cos(face)] as const, dx = (f[0] * w.y - f[1] * w.x) / n, dz = (f[1] * w.y + f[0] * w.x) / n;      // his right is (−cos, sin)
      if (this.stride.ready(t)) { const turn = Math.max(-.6, Math.min(.6, wrap(face - h.yaw))); this.stride.go(t, dx, dz, h.yaw + turn); }
      this.stood = 0;
    } else if (this.state !== 'worn' && this.state !== 'off' && Math.hypot(h.x - COAT.x, h.z - COAT.y) < .98) {
      /* he makes room for it: a step back to the way */
      const [mx, mz] = onWay(MARK, -.35), d = Math.hypot(mx - h.x, mz - h.z) || 1; this.stride.go(t, (mx - h.x) / d, (mz - h.z) / d, h.yaw, .75);
    } else { this.stride.still(t, face); if (t > this.walker.busyTill) this.stood += dt; }
    /* the mark: d'Archiac has stamped it, or the viewer has paced it out himself; he only has to stand there */
    const [s, l] = along(h.x, h.z);
    if (this.state === 'worn' && this.stage.marked && Math.hypot(s - MARK, l) < 1.45 && this.stood > .5) { this.state = 'undo'; this.story = this.take(); }
    this.story?.next();

    const cold = this.state === 'off' ? 1 : this.state === 'undo' ? this.undone / 6 * .35 : busy ? .7 : 0;
    this.cold += (cold - this.cold) * (1 - Math.exp(-dt * .9));
    this.breathe(dt, look);
  }

  private breathe(dt: number, look: { yaw: number; pitch: number }): void {
    const steps = this.walker.steps, last = steps[steps.length - 1], t = this.stage.time;
    const work = last && t < last.at + last.long ? .25 + .75 * sm(.05, .28, Math.max(last.from.deep, last.to.deep)) : 0;
    this.toil += (work - this.toil) * (1 - Math.exp(-dt * (work > this.toil ? .16 : .07)));
    this.puff += dt;
    if (this.puff > this.long) {
      this.puff = 0; this.long = 3.4 - 1.75 * this.toil - .5 * this.cold;
      const out = .96 + .06 * Math.sin(t * 2.7);
      this.tell({ t: t + .02, voice: 'out', loud: .05 + .12 * this.toil + .06 * this.cold, pan: 0, rate: out + .16 * this.toil });
      this.tell({ t: t + this.long * .55, voice: 'in', loud: .03 + .08 * this.toil + .03 * this.cold, pan: 0, rate: .97 + .10 * this.toil });
    }
    /* the last of it has thinned out before the next one comes */
    this.breath.value.set(this.puff + .05, .75 + .35 * this.toil, (.22 + .34 * this.toil + .62 * this.cold) * (.5 + .5 * sm(-.95, -.60, look.pitch)) * (1 - sm(this.long - .75, this.long - .04, this.puff)));
  }

  /** posture, hand, eyes; after all have moved */
  pose(dt: number, look: { yaw: number; pitch: number }): void {
    const t = this.stage.time, w = this.walker, h = this.stride.here, off = wrap(look.yaw + Math.PI - h.yaw) / RAD, head = Math.max(-80, Math.min(80, off));
    /* an arm has weight: it gathers way and loses it, goes round and not straight, and the hand turns a little after it has set out */
    const g = this.goal, H = this.hand, hurry = (g?.quick ?? 5) * 1.55;
    if (g) {
      const at = g.at(), q = g.turn();
      if (H.k < .02) { H.at.copy(at); H.aim.copy(at); H.v.set(0, 0, 0); H.turn.copy(q); H.mid.copy(q); }
      for (let i = 0; i < 4; i++) { const d = dt / 4; H.aim.lerp(at, 1 - Math.exp(-d * hurry * 1.8)); H.v.addScaledVector(H.aim.clone().sub(H.at).multiplyScalar(hurry * hurry).addScaledVector(H.v, -1.72 * hurry), d); H.at.addScaledVector(H.v, d); H.mid.slerp(q, 1 - Math.exp(-d * hurry * .95)); H.turn.slerp(H.mid, 1 - Math.exp(-d * hurry * .95)); }
    }
    const W = this.twist; W.v += ((W.to - W.at) * 46 - W.v * 11.5) * dt; W.at += W.v * dt;
    this.hand.k += ((g?.k ?? 0) - this.hand.k) * (1 - Math.exp(-dt * (g ? 4.5 : 3)));
    const shiver = Math.max(0, Math.sin(t * .83) * Math.sin(t * .31 + 1.2) + .15), shake = this.cold * (this.state === 'off' ? 1 : .35) * shiver, trembling = new T.Vector3(Math.sin(t * 53 + 2 * Math.sin(t * 7)) * .0012 + Math.sin(t * 1.3) * .0025, Math.sin(t * 47 + 3 * Math.sin(t * 5.3)) * .0014, Math.sin(t * 41 + 2) * .0010); trembling.x *= shake; trembling.z *= shake; trembling.y = trembling.y * shake + .0035 * Math.sin(t * 6.283 / Math.max(1, this.long));
    const round = Math.min(.055, H.v.length() * .042), over = this.F.clone().multiplyScalar(.6 * round).addScaledVector(UP, .4 * round);
    const r = w.pose(t, [0, 0, 0], { chest: head * .28 + W.at, head: head * .72 - W.at, up: Math.max(-40, Math.min(30, look.pitch / RAD)) * .5 }, this.hand.k > .01 ? { at: this.hand.at.clone().add(trembling).add(over), k: sm(0, 1, this.hand.k), hand: this.hand.turn } : undefined);
    this.F.set(Math.sin(r.yaw + w.way), 0, Math.cos(r.yaw + w.way)); this.S.set(this.F.z, 0, -this.F.x);
    this.wrist.copy(r.wrist);
    /* the eyes: over the neck, forward of it, and lower when he looks down */
    const from = this.rest.eye.clone().sub(w.rest.neck!), q = new T.Quaternion().setFromEuler(new T.Euler(look.pitch * .25, look.yaw, 0, 'YXZ'));
    this.eye.copy(r.neck).add(new T.Vector3(from.x, from.y + .045 * this.chin, -Math.abs(from.z) + .070 * this.chin).applyQuaternion(q));
    this.chin += ((this.state === 'undo' && look.pitch < -.8 ? 1 : 0) - this.chin) * (1 - Math.exp(-dt * 2.2));
    this.eye.y += .0045 * Math.sin(t * 1.7) + .006 * this.toil * Math.sin(t * 6.283 / Math.max(1, this.long));
    this.roll = -.012 * r.side * Math.cos(look.yaw + Math.PI - r.yaw - w.way) + .0016 * Math.sin(t * .43);
    /* clothes */
    const b = this.f.place.own.buttons, u = this.undone, i = Math.min(5, Math.floor(u)), y0 = i === 0 ? 1.75 : b[i - 1]![1]! - .055, y1 = i >= 5 && u >= 5 ? -1 : b[i]![1]! - .055;
    this.skin.undone.value = u <= 0 ? 9 : u >= 6 ? -1 : y0 + (y1 - y0) * Math.min(1, u - i);
    this.skin.slip.value = this.slip; this.skin.chin.value = this.chin; this.skin.tuck.value = this.state === 'undo' ? .45 : this.state === 'slip' ? .45 * (1 - sm(.05, .35, this.slip)) : 0; { const f = this.skin.shut.value, idle = this.shut + .035 * Math.sin(t * .9) * Math.sin(t * .37 + 2); f.x += (idle - f.x) * (1 - Math.exp(-dt * 13)); f.y += (f.x - f.y) * (1 - Math.exp(-dt * 17)); f.z += (f.y - f.z) * (1 - Math.exp(-dt * 17)); f.w += (f.z - f.w) * (1 - Math.exp(-dt * 17)); }
    this.skin.at.value.copy(this.bone('chest', w.rest.chest!)); this.skin.right.value.copy(this.S).negate(); this.skin.ahead.value.copy(this.F);
    this.parts.coat!.visible = this.state !== 'off' && this.gone < 1; this.parts.frock!.visible = this.stock.visible = this.state !== 'worn'; this.stock.position.copy(this.bone('chest', w.rest.neck!)).addScaledVector(this.F, -.012).addScaledVector(UP, -.072); this.stock.rotation.y = r.yaw + w.way;
    if (this.coat) this.coat.visible = this.gone >= 1 || this.state === 'off';
    if (this.state === 'held' || (this.state === 'fly' && this.gone === 0)) this.hang(dt);
    this.skin.hang.value = this.hung;
  }
  coat: T.Object3D | null = null;
  /** the coat in the hand, 0…1; in the air, 0…1 */
  private hung = 0; private gone = 0; private held = { p: new T.Vector3(), q: new T.Quaternion() };
  private bone(n: 'chest' | 'pelvis' | 'handR', v: T.Vector3): T.Vector3 { return v.clone().applyMatrix4(this.walker.bone[n]); }
  /** the coat hangs from the fist: down, across his front, and lags behind the hand */
  private hang(dt: number): void {
    const p = this.fist(), v = p.clone().sub(this.was).divideScalar(Math.max(dt, 1e-3)); this.was.copy(p);
    if (v.length() < 6) { const ax = v.dot(this.S), az = v.dot(this.F); this.swayV.x += (-ax * .30 - this.sway.x) * 34 * dt - this.swayV.x * 3.4 * dt; this.swayV.y += (-az * .30 - this.sway.y) * 34 * dt - this.swayV.y * 3.4 * dt; this.sway.addScaledVector(this.swayV, dt); this.sway.clampLength(0, .45); }
    this.skin.sway.value.copy(this.sway); this.held.p.copy(p); this.held.q.setFromRotationMatrix(this.skin.hold.value.makeBasis(this.S, UP, this.F)); this.skin.hold.value.setPosition(p);
  }
  private fist(): T.Vector3 { return this.bone('handR', this.walker.rest.wristR!.clone().addScaledVector(this.rest.finger, .085).addScaledVector(this.rest.palm, .025)); }

  /** fingers this way, palm that way, in his own frame: to his left, up, ahead */
  private turned(finger: [number, number, number], palm: [number, number, number], twist = 0): T.Quaternion {
    const v = (a: [number, number, number]): T.Vector3 => new T.Vector3().addScaledVector(this.S, a[0]).addScaledVector(UP, a[1]).addScaledVector(this.F, a[2]).normalize(), d = v(finger);
    return axis(d, twist).multiply(swing(this.rest.finger, this.rest.palm, d, v(palm)));
  }
  private place(left: number, up: number, ahead: number, of: 'chest' | 'pelvis' = 'chest'): T.Vector3 { return this.bone(of, this.walker.rest[of]!).addScaledVector(this.S, left).addScaledVector(UP, up).addScaledVector(this.F, ahead); }
  private *until(s: number, also?: (u: number) => void): Story { const a = this.stage.time; for (;;) { const u = (this.stage.time - a) / s; also?.(Math.min(1, u)); if (u >= 1) return; yield; } }
  private sound(voice: Heard['voice'], loud: number, rate = 1, late = 0, pan = .15): void { this.tell({ t: this.stage.time + late, voice, loud, pan, rate }); }

  /** the coat: six buttons with one hand, off, and down on the snow. It can be left half undone; from the shoulders on it goes by itself */
  private *take(): Story {
    const away = (): boolean => { const h = this.stride.here, [s, l] = along(h.x, h.z); return this.stood === 0 || Math.hypot(s - MARK, l) > 1.7; };
    for (;;) {
      const i = Math.floor(this.undone + 1e-3); if (i >= 6) break;
      if (away()) { this.goal = null; this.drawn = null; this.shut = 0; while (away() || this.stood < .5) yield; }
      const b = this.f.place.own.buttons[i]!, low = i > 2, blind = i > 1;
      /* he takes the edge between finger and thumb and draws it off his breast till the button gives; the first two he watches, the rest the fingers find by themselves */
      let twist = 0, off = 0;
      /* the eyes go down first, the hand after them */
      if (!blind) this.drawn = { at: () => this.bone('chest', new T.Vector3(...b as [number, number, number])).addScaledVector(this.F, .08).addScaledVector(UP, -.07), k: 3.4 };
      if (i === 0) yield* this.until(.34);
      const finger: [number, number, number] = low ? [.72, .10, .10] : [.78, .12 - .08 * i, -.52], palm: [number, number, number] = low ? [-.15, -.35, -1] : [-.22, -.85, -.50];
      this.goal = { k: 1, quick: blind ? 12 : i === 0 ? 5.6 : 8, turn: () => this.turned(finger, palm, twist), at: () => this.bone(low ? 'pelvis' : 'chest', new T.Vector3(...b as [number, number, number])).sub(new T.Vector3().addScaledVector(this.S, finger[0]).addScaledVector(UP, finger[1]).addScaledVector(this.F, finger[2]).normalize().multiplyScalar(.150)).addScaledVector(this.F, .004 + .034 * off).addScaledVector(this.S, -.034 * off).addScaledVector(UP, .02 * off) };
      if (i === 2) this.drawn = { at: () => new T.Vector3(.75, 1.05, -4.0), k: 3.2 };
      /* open to the button, closed on it */
      yield* this.until(i === 0 ? .82 : blind ? .15 : .34, (k) => { this.shut = k < (blind ? .2 : .62) ? .16 : .70; });
      /* it gives at the second try; quicker if the viewer holds on */
      let u = 0; this.sound('cloth', .10, 1.3 + .1 * i);
      while (u < 1) { u += (this.last ?? 1 / 60) * (blind ? 5.4 : this.will.press ? 2.9 : 2.2); twist = 22 * Math.sin(u * 9.4) * (1 - u * .4); off = sm(.1, .5, u) * (1 - .45 * Math.sin(Math.min(1, u) * 6.3) ** 2); yield; }
      this.sound('button', .30, .92 + .05 * i); this.sound('cloth', .16, 1 + .07 * i, .05);
      const from = i; yield* this.until(blind ? .10 : .24, (k) => { this.undone = from + sm(0, 1, k); off = 1 + .5 * k; });
      this.undone = i + 1;
    }
    /* off the left shoulder first, that arm cannot help; then round the back into the right hand */
    this.state = 'slip'; this.shut = 1; this.twist.to = 11; this.sound('cloth', .42, .8); this.sound('cloth', .36, .66, .55); this.sound('cloth', .3, .9, 1.1);
    let u = 0;
    const path = (): T.Vector3 => { const a = sm(0, .34, u), c = sm(.34, 1, u); return this.place(.10 - .18 * a - .36 * c, .27 + .05 * a - .28 * c, .22 + .10 * a * (1 - c) - .30 * c); };
    this.goal = { k: 1, quick: 9, at: path, turn: () => { const c = sm(.3, 1, u); return this.turned([.8 * (1 - c) - .2 * c, .5 - 1.1 * c, -.1 - .2 * c], [-.1 + .9 * c, 0, -1 + .8 * c]); } };
    /* the head comes up as the shoulders go back; what he sees is the one who waits */
    this.drawn = { at: () => new T.Vector3(.75, 1.24, -4.0), k: 5 };
    yield* this.until(.45);
    yield* this.until(1.45, (k) => { u = k; this.slip = sm(.12, 1, k); this.twist.to = k < .36 ? 11 : -13; });
    this.state = 'held'; this.was.copy(this.fist()); this.sway.set(0, -.3);
    /* round from behind and out before him; there it hangs a moment, heavier than one thinks */
    let v = 0;
    this.goal = { k: 1, quick: 7, at: () => this.place(-.26 - .24 * Math.sin(Math.PI * v) - .02 * v, -.01 + .13 * v - .05 * Math.sin(Math.PI * Math.min(1, v * 1.5)), -.08 + .50 * v), turn: () => this.turned([-.2 + .5 * v, -.6 - .1 * v, .2 + .6 * v], [.8, -.2, -.2]) };
    this.drawn = { at: () => this.fist().add(new T.Vector3(0, -.28, 0)).addScaledVector(this.F, .1).lerp(new T.Vector3(.75, .15, -4.0), .35), k: 1.5 };
    this.sound('cloth', .32, .75);
    yield* this.until(1.15, (k) => { v = sm(0, 1, k); this.twist.to = -13 * (1 - v); this.hung = sm(0, .38, k); });
    const t = this.stage.time; let let_ = false; while (this.stage.time < t + 3.2 && !let_) { if (this.stage.time > t + .7 && (this.will.press || this.will.y > .3)) let_ = true; yield; }
    /* thrown: back a little, forward, and gone */
    let q = 0; this.state = 'fly'; this.drawn = { at: () => new T.Vector3(COAT.x - .1, .05, COAT.y - .1), k: 2.2 };
    this.goal = { k: 1, quick: 15, at: () => this.place(-.28 - .14 * sm(0, .5, q) + .26 * sm(.5, 1, q), .12 - .10 * sm(0, .5, q) + .26 * sm(.5, 1, q), .42 - .26 * sm(0, .5, q) + .34 * sm(.5, 1, q)), turn: () => this.turned([.3, -.7 + .8 * sm(.5, 1, q), .8], [.7, -.5, 0]) };
    this.sound('cloth', .5, .7, .25);
    yield* this.until(.80, (k) => { q = k; this.twist.to = k < .48 ? -15 : 17; });
    this.shut = 0; this.sound('cloth', .45, .6, .1);
    /* empty, the arm sinks after the throw and stays half stretched while he looks where it falls */
    this.goal = { k: 1, quick: 3.4, at: () => this.place(-.16, -.16, .40), turn: () => this.turned([.35, -.35, .85], [.5, -.85, 0]) };
    let down = false; const g = this.stage.ground, o = this.f.place.own.lie, collar = new T.Vector3(...o[0] as [number, number, number]), up = collar.clone().sub(new T.Vector3(...o[1] as [number, number, number])).setY(0).normalize();
    /* it opens in the air and comes down on its back, the hem first */
    const p0 = this.held.p.clone(), q0 = this.held.q.clone(), q1 = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(up.clone().cross(UP), up, UP)), top = collar.clone().add(new T.Vector3(0, .22, 0));
    yield* this.until(.52, (k) => {
      this.gone = Math.min(.999, k + .001);
      const p = p0.clone().lerp(top, k); p.y += .42 * 4 * k * (1 - k) * .55; const wide = 1 + .35 * k;
      this.skin.hold.value.compose(p, q0.clone().slerp(q1, sm(.1, 1, k)), new T.Vector3(wide, 1, 1 + .2 * k));
    });
    this.gone = 1;
    yield* this.until(.36, (k) => {
      this.s.settled.value = k;
      this.s.laid.value = sm(.0, .55, k); g.laid = this.s.laid.value;
      if (k > .35 && !down) { down = true; this.sound('fall', .85, 1, .12, .25); this.fell = this.stage.time; }
    });
    this.s.settled.value = 1; this.s.laid.value = 1; g.laid = 1; this.state = 'off'; this.stage.me.off = true; this.goal = null; this.shut = .15; this.twist.to = 0;
    yield* this.until(1.1);
    this.say(LINE); this.drawn = null; this.walker.arms.R = .7;
    yield* this.until(3); this.shut = .55;
    for (;;) yield;
  }
  /** when the coat touched the snow */
  fell = -99;
  /** the last frame's length, for what is counted by frames */
  last: number | null = null;
}
