import * as T from 'three';
import { both, parts, solved } from './card';
import type { card, page } from './card';
import { drachms, grains } from './chemistry';
import type { finishes } from './finish';
import { Grains } from './grains';
import { Arm, Way, type Aim } from './hands';
import type { Files } from './load';
import type { sound } from './sound';
import { over, study } from './study';
import { HASTE, SPOONFUL, Trial, WEIGHTS, type Weight } from './trial';
import { DESK, type Walk } from './walk';

/* What lies on the table, what the two hands do with it. The viewer points and presses; the hand goes there, and the experiment
   (trial.ts) answers. Nobody is told that he is wrong. */
const TOP = .76, V = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z);
const from = (b: number[]): T.Vector3 => V(b[0]!, b[2]!, -b[1]!);
/** how a thing sits in the fingers: the images of its own x, y (up) and z (away from the maker's end) in the grip, and its shift along the handle */
export const fit = (x: T.Vector3, y: T.Vector3, z: T.Vector3, at: T.Vector3): T.Matrix4 => new T.Matrix4().makeBasis(x, y, z).setPosition(at);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), neg = (v: T.Vector3): T.Vector3 => v.clone().negate();
interface Rest { tip: T.Vector3; back: T.Vector3 }
/** where the tools lie: their tips, and the way their handles point */
const SPOON_REST: Rest = { tip: V(.075, TOP + .0085, -.292), back: V(.13, .035, .99) }, TONGS_REST: Rest = { tip: V(.572, .8425, -.80), back: V(-.05, .012, 1) }, PEN_REST: Rest = { tip: V(-.318, TOP + .0245, -.158), back: V(.70, .035, -.71) };
const laid = (m: T.Matrix4, r: Rest): T.Matrix4 => { const z = neg(r.back).normalize(), x = new T.Vector3().crossVectors(Y, z).normalize(); return m.makeBasis(x, new T.Vector3().crossVectors(z, x), z).setPosition(r.tip); };
type RightTool = 'spoon' | 'tongs' | 'dish' | 'flask' | 'pen' | null;
/** a weight, or the lead cast to the sealed vessel */
type LeftHeld = Weight | 'lead';
/** the sealed vessel: its ball, and where on the neck it is held and broken (tools/lomonosov/bench.py FR) */
const BALL = .050, NECK = BALL * 1.50, BREAK = BALL * 1.98;
export interface Target { id: string; at: () => T.Vector3; /** where its name is written, if not over the thing itself */ mark?: () => T.Vector3; /** where the ring of the first hint lies, if not round `at` */ ring?: () => T.Vector3; r: number; say: () => [string, string] | null; act: () => void; hold?: boolean; far?: boolean }

export class Bench {
  readonly trial = new Trial();
  readonly R: Arm; readonly L: Arm;
  readonly wr = new Way(); readonly wl = new Way();
  readonly grains: Grains;
  right: RightTool = null; left: LeftHeld | null = null;
  /** what the pointer is over, and whether the button is down on it */
  over: Target | null = null; pressed = false;
  private rightBusy = false; private leftBusy = false;
  private readonly things: Record<string, T.Group> = {};
  private readonly knife: T.Vector3; private readonly arm: number; private readonly panz: number;
  private readonly coals: T.Vector3; private readonly slab: T.Vector3; private readonly cup: T.Vector3; private readonly straw: T.Vector3; private readonly ingot: T.Vector3;
  private readonly flaskM = new T.Matrix4(); private readonly inflask: typeof this.hill;
  /** how far the tongs are closed: on a dish, 0; on the neck of the vessel, 1 */
  private jaw = 0; private rushed = -9; private broke = -1; private unseen = 0; private asked = 0;
  private readonly beds: Record<string, T.Vector3> = {};
  private readonly hill: ReturnType<ReturnType<typeof finishes>['heap']>; private readonly bowl: typeof this.hill; private readonly spoonful: typeof this.hill;
  private readonly targets: Target[] = [];
  private readonly ray = new T.Ray();
  private roll = 0; private stirring = 0; private shy = 0; private crumbs = 0;
  private readonly spoonM = new T.Matrix4(); private readonly tongsM = new T.Matrix4(); private readonly penM = new T.Matrix4(); private readonly dishM = new T.Matrix4();
  private readonly m = new T.Matrix4(); private readonly q = new T.Quaternion();
  private readonly tip = V(0, 0, 0); private readonly was = V(0, 0, 0); private speed = 0;
  private wrote = 0; private pending: (() => void) | null = null;
  private lookLine = ''; private lookFor = 0;
  time = 0;

  constructor(private readonly files: Files, private readonly f: ReturnType<typeof finishes>, scene: T.Scene, glass: T.Scene, private readonly walk: Walk,
    private readonly words: ReturnType<typeof card>, private readonly sheet: ReturnType<typeof page>, private readonly noise: ReturnType<typeof sound>) {
    const p = files.places;
    this.knife = from(p.piv); this.arm = p.arm; this.panz = p.panz; this.coals = from(p.coals); this.slab = from(p.slab).add(V(0, .0142, 0)); this.cup = from(p.cup); this.straw = from(p.flask); this.ingot = from(p.lead);
    for (const [k, b] of Object.entries(p.beds)) this.beds[k] = from(b as number[]).add(V(0, .0005, 0));
    const span: Record<string, T.Vector2> = { dish: new T.Vector2(12, 13), spoon: new T.Vector2(15, 16), tongsA: new T.Vector2(16, 18), tongsB: new T.Vector2(16, 18), held: new T.Vector2(18, 19), none: new T.Vector2(-1, -1) };
    for (const part of files.moving) {
      if (/^(hand|sleeve)/.test(part.item)) continue;
      const g = (this.things[part.item] ??= new T.Group());
      if (part.kind === 'glass') { const m = new T.Mesh(part.geometry, f.material(part)); m.frustumCulled = false; g.add(m); g.matrixAutoUpdate = false; glass.add(g); continue; }
      const m = new T.Mesh(part.geometry, f.live(part, span[part.item] ?? (part.item in WEIGHTS ? span.held! : span.none!)));
      m.frustumCulled = false;
      g.add(m);
    }
    /* two pans of one make */
    const pan2 = new T.Group();
    for (const m of this.things.pan!.children as T.Mesh[]) { const c = new T.Mesh(m.geometry, m.material); c.frustumCulled = false; pan2.add(c); }
    pan2.rotation.y = .4;
    this.things.pan2 = pan2;
    for (const g of Object.values(this.things)) { g.matrixAutoUpdate = false; if (!g.parent) scene.add(g); }
    this.R = new Arm('R', files, f, scene, new T.Vector2(6, 12)); this.L = new Arm('L', files, f, scene, new T.Vector2(0, 6));
    this.hill = f.heap(3, span.dish!); this.bowl = f.heap(5, span.none!); this.spoonful = f.heap(8, new T.Vector2(6, 16)); this.inflask = f.heap(11, new T.Vector2(25, 26));
    scene.add(this.inflask.mesh);
    this.things.dish!.add(this.hill.mesh); this.things.spoon!.add(this.spoonful.mesh);
    this.hill.mesh.position.y = .0049; this.spoonful.mesh.position.set(0, -.0046, 0); this.spoonful.mesh.scale.set(.86, 1, 1.32);
    this.bowl.mesh.position.copy(this.cup);
    scene.add(this.bowl.mesh);
    this.grains = new Grains(f.flicker, f.look);
    scene.add(this.grains.points);
    this.lay();
    this.list();
    this.idle(true);
  }

  /** the scales, the weights in their box and the tools as they lie on the table with nobody at work (hall.ts); the answer moves the beam */
  static still(files: Files, f: ReturnType<typeof finishes>, scene: T.Scene): (tilt: number) => void {
    const p = files.places, knife = from(p.piv), no = new T.Vector2(-1, -1), groups: Record<string, T.Group> = {};
    const lie = { spoon: SPOON_REST, pen: PEN_REST, tongsA: TONGS_REST, tongsB: TONGS_REST } as Record<string, Rest>;
    const add = (key: string, item: string): T.Group => {
      const g = groups[key] = new T.Group();
      g.matrixAutoUpdate = false; scene.add(g);
      for (const part of files.moving) if (part.item === item && part.kind !== 'glass') { const m = new T.Mesh(part.geometry, f.live(part, no)); m.frustumCulled = false; g.add(m); }
      return g;
    };
    for (const k of Object.keys(p.beds)) add(k, k).matrix.makeRotationY((WEIGHTS[k as Weight] ?? 1) * 1.7).setPosition(from(p.beds[k as keyof typeof p.beds] as number[]).add(V(0, .0005, 0)));
    for (const [k, r] of Object.entries(lie)) laid(add(k, k).matrix, r);
    const beam = add('beam', 'beam'), left = add('left', 'pan'), right = add('right', 'pan');
    return (tilt) => {
      const a = Math.cos(tilt) * p.arm, b = Math.sin(tilt) * p.arm;
      beam.matrix.makeRotationZ(-tilt).setPosition(knife);
      left.matrix.makeTranslation(knife.x - a, knife.y + b, knife.z); right.matrix.makeRotationY(.5).setPosition(knife.x + a, knife.y - b, knife.z);
      for (const g of [beam, left, right]) g.matrixWorldNeedsUpdate = true;
    };
  }

  // ——— where things are
  private hook(s: 1 | -1): T.Vector3 { const a = this.trial.tilt; return V(this.knife.x + s * this.arm * Math.cos(a), this.knife.y - s * this.arm * Math.sin(a) * s * s, this.knife.z); }
  /** the pan's own floor; positive tilt: the right pan down */
  pan(s: 1 | -1): T.Vector3 { const h = this.hook(s); h.y = this.knife.y - s * this.arm * Math.sin(this.trial.tilt) - this.panz + .0016; return h; }
  /** the middle of the vessel's ball */
  private flaskPlace(): T.Vector3 {
    const v = this.trial.vessel;
    return v.place === 'pan' ? this.pan(1).add(V(0, BALL, 0)) : v.place === 'coals' ? V(this.coals.x, this.coals.y + .0382 + .0456, this.coals.z) : v.place === 'slab' ? this.slab.clone().add(V(0, BALL, 0)) : v.place === 'hand' ? V(0, 0, 0).setFromMatrixPosition(this.flaskM) : this.straw.clone();
  }
  private leadPlace(): T.Vector3 { return this.trial.lead === 'left' ? this.pan(-1).add(V(0, .0050, 0)) : this.ingot.clone(); }
  private dishPlace(): T.Vector3 {
    const t = this.trial;
    return t.place === 'pan' ? this.pan(1) : t.place === 'coals' ? V(this.coals.x, this.coals.y + .0398, this.coals.z) : t.place === 'slab' ? this.slab.clone() : V(0, 0, 0).setFromMatrixPosition(this.dishM);
  }
  /** weights stand in the dish on the left pan, and round the rim of the right one */
  private weightPlace(k: Weight): T.Vector3 {
    const spot = this.trial.spots[k];
    if (spot === 'box') return this.beds[k]!.clone();
    const mine = (Object.keys(WEIGHTS) as Weight[]).filter((w) => this.trial.spots[w] === spot), i = mine.indexOf(k), big = WEIGHTS[k] >= 10;
    if (spot === 'right') { const a = 1.2 + i * .56; return this.pan(1).add(V(Math.cos(a) * .0505, .0024, Math.sin(a) * .0505)); }
    if (this.trial.lead === 'left') { const a = 1.0 + i * .5; return this.pan(-1).add(V(Math.cos(a) * .0505, .0024, Math.sin(a) * .0505)); }
    const a = i * 2.4 + .5, r = i === 0 ? .0045 : big ? .0118 + .002 * (i % 3) : .0175;
    return this.pan(-1).add(V(Math.cos(a) * r, .0052 + (big ? 0 : .0012), Math.sin(a) * r));
  }
  /** a tool's place in the world: its tip, the way back to the hand, and the grip's own x */
  private tool(arm: Arm, hold: string, tip: T.Vector3, back: T.Vector3, x: T.Vector3, along: number, out: Aim): void {
    const y = back.clone().normalize(), xx = x.clone().addScaledVector(y, -x.dot(y)).normalize(), z = new T.Vector3().crossVectors(xx, y);
    this.m.makeBasis(xx, y, z).setPosition(tip.clone().addScaledVector(y, along));
    arm.aimFor(hold, this.m, out);
  }
  private turned(v: T.Vector3, extra = 0): T.Vector3 { return v.applyAxisAngle(Y, this.walk.yaw * .75 + extra); }
  /** handles, and how each thing sits in them */
  private static readonly SIT = {
    spoon: { hold: 'pinch', along: .118, fit: fit(V(0, 0, 1), V(-1, 0, 0), V(0, -1, 0), V(0, -.118, 0)) },
    tongs: { hold: 'tongs', along: .290, fit: fit(neg(X), neg(Z), neg(Y), V(0, -.290, 0)) },
    pen: { hold: 'pinch', along: .052, fit: fit(neg(Z), neg(X), neg(Y), V(0, -.052, 0)) },
    tweezers: { hold: 'pinch', along: .092, fit: fit(X, Z, neg(Y), V(0, -.092, 0)) },
    dish: { hold: 'rim', along: 0, fit: fit(neg(Z), X, neg(Y), V(-.0125, -.0345, 0)) },
  };
  /** over the case the handle lies low and comes from the right, so that the hand never hides the dish */
  private aimSpoon(tip: T.Vector3, out: Aim, steep = 0): void {
    const far = T.MathUtils.smoothstep(-tip.z, .40, .62), back = this.turned(V(.30 + .20 * far, (.34 + steep) * (1 - far) + .04 * far, .88)), x = V(0, -1, 0).applyAxisAngle(back.clone().normalize(), -this.roll);
    this.tool(this.R, 'pinch', tip, back, x, Bench.SIT.spoon.along, out);
  }
  private aimTongs(tip: T.Vector3, out: Aim): void { this.tool(this.R, 'tongs', tip, this.turned(V(.26, .10, .95)), this.turned(V(.95, .16, -.24)), Bench.SIT.tongs.along, out); }
  private aimDish(at: T.Vector3, out: Aim): void { this.tool(this.R, 'rim', at.clone().add(this.turned(V(.42, 0, .90).normalize().multiplyScalar(.0345))).add(V(0, .0125, 0)), this.turned(V(.42, .10, .90)), V(0, 1, 0), 0, out); }
  /** the cold vessel is carried by its neck between the fingers, the ball in sight under the hand */
  private aimFlask(at: T.Vector3, out: Aim): void { this.tool(this.R, 'rim', at.clone().add(V(0, NECK, 0)), this.turned(V(.46, .30, .84)), this.turned(V(.86, 0, -.50)), 0, out); }
  private aimWeight(k: LeftHeld, at: T.Vector3, out: Aim): void {
    if (k === 'lead') { this.tool(this.L, 'weight', at.clone().add(V(0, .0160, 0)), this.turned(V(-.34, .74, .58)), this.turned(V(.80, .16, -.55)), 0, out); return; }
    const r = this.files.items[k]!.r ?? .004;
    if (WEIGHTS[k] < 10) this.tool(this.L, 'pinch', at.clone().add(V(0, .0012, 0)), this.turned(V(-.21, .56, .80)), this.turned(V(.61, .74, -.29)), Bench.SIT.tweezers.along, out);
    else this.tool(this.L, 'weight', at.clone().add(V(0, r * 1.5, 0)), this.turned(V(-.34, .74, .58)), this.turned(V(.80, .16, -.55)), 0, out);
  }
  /** the hands at rest on the edge of the table, or hanging while one walks */
  private restAim(side: 1 | -1, out: Aim): void {
    const w = this.walk, desk = w.atTable() && w.body.y > .02;
    const y = V(side * .16, desk ? .30 : .55, desk ? .94 : .83).normalize(), up = V(-side * .15, 1, 0);
    up.addScaledVector(y, -up.dot(y)).normalize();
    const x = up.multiplyScalar(-side), z = new T.Vector3().crossVectors(x, y);
    this.q.setFromRotationMatrix(this.m.makeBasis(x, y, z));
    out.turn.copy(new T.Quaternion().setFromAxisAngle(Y, w.yaw)).multiply(this.q);
    out.at.copy(desk ? V(side < 0 ? -.285 : .275, side < 0 ? .031 : .029, side < 0 ? -.290 : -.262) : V(side * .27, 0, -.12)).applyAxisAngle(Y, w.yaw).add(V(w.body.x, desk ? TOP + .052 : w.eye.y - .74, w.body.y));
    out.at.y += (desk ? .0012 : .012) * Math.sin(this.time * 1.35 + side);
  }

  // ——— going, taking, putting
  private idle(at = false): void {
    this.wr.go((o) => this.restAim(1, o), at ? .001 : .55, .02); this.wl.go((o) => this.restAim(-1, o), at ? .001 : .55, .02);
    this.R.pose('rest', at); this.L.pose('rest', at);
  }
  private freeRight(then: () => void): void {
    if (this.right === null) { then(); return; }
    if (this.right === 'spoon') this.putSpoon(then); else if (this.right === 'tongs' && this.trial.place !== 'hand' && this.trial.vessel.place !== 'hand') this.putTongs(then);
  }
  private goRight(aim: (o: Aim) => void, secs: number, rise: number, done: () => void): void {
    this.rightBusy = true;
    this.wr.go(aim, secs, rise, () => { this.rightBusy = false; done(); });
  }
  private readonly spoonRest = SPOON_REST;
  private readonly tongsRest = TONGS_REST;
  private lay(): void {
    laid(this.spoonM, this.spoonRest); laid(this.tongsM, this.tongsRest); laid(this.penM, this.penRest);
  }
  private readonly penRest = PEN_REST;
  private grab(tool: 'spoon' | 'tongs', done?: () => void): void {
    const rest = tool === 'spoon' ? this.spoonRest : this.tongsRest;
    this.R.pose(tool === 'spoon' ? 'pinch' : 'tongs');
    this.goRight((o) => (tool === 'spoon' ? this.aimSpoon(rest.tip, o) : this.aimTongs(rest.tip, o)), .7, .05, () => { this.right = tool; this.noise.clink(tool === 'spoon' ? .25 : .5, 1700); done?.(); });
  }
  private putSpoon(done?: () => void): void {
    this.roll = 0;
    if (this.trial.spoon > .3) { this.goRight((o) => this.aimSpoon(this.cup.clone().add(V(0, .045, 0)), o), .5, .03, () => { this.tipping = 'cup'; this.after = () => this.putSpoon(done); }); return; }
    this.goRight((o) => this.aimSpoon(this.spoonRest.tip, o), .55, .03, () => { this.right = null; this.noise.clink(.2, 1500); this.lay(); if (done) done(); else this.rest(); });
  }
  private putTongs(done?: () => void): void { this.goRight((o) => this.aimTongs(this.tongsRest.tip, o), .7, .05, () => { this.right = null; this.noise.clink(.5, 900); this.lay(); if (done) done(); else this.rest(); }); }
  private rest(): void { this.R.pose('rest'); this.wr.go((o) => this.restAim(1, o), .6, .02); }
  private tipping: 'dish' | 'cup' | 'table' | null = null; private after: (() => void) | null = null;

  private scoop(): void {
    const deep = this.cup.clone().add(V(-.004, .017, .004));
    this.goRight((o) => this.aimSpoon(deep, o, .25), .42, .02, () => {
      if (this.trial.scoop()) this.noise.scrape(.3);
      this.goRight((o) => this.aimSpoon(this.cup.clone().add(V(0, .060, .01)), o), .32, 0, () => undefined);
    });
  }
  private stir(): void {
    this.goRight((o) => this.aimSpoon(this.dishPlace().add(V(0, .014, .004)), o, .1), .55, .05, () => { this.stirring = 1.25; this.rightBusy = true; });
  }
  /** a bare hand comes near and starts back */
  private burnt(at: () => T.Vector3): void {
    this.R.pose('rim');
    this.goRight((o) => this.aimDish(at().add(V(.03, .035, .05)), o), .5, .03, () => { this.shy = 1; this.R.pose('reach'); this.goRight((o) => { this.restAim(1, o); o.at.y += .10; }, .24, .06, () => this.rest()); this.look('Жжётся.'); });
  }
  private takeDish(): void {
    const t = this.trial;
    if (this.right === 'tongs') this.goRight((o) => this.aimTongs(this.dishPlace().add(V(0, .0105, 0)), o), .75, .05, () => { this.dishFrom(); t.put('hand'); this.noise.clink(.35, 1200); });
    else if (this.right === null) {
      if (t.place === 'coals' || t.heat > 62) { this.burnt(() => this.dishPlace()); return; }
      this.R.pose('rim');
      this.goRight((o) => this.aimDish(this.dishPlace(), o), .7, .05, () => { this.right = 'dish'; this.dishFrom(); t.put('hand'); });
    } else this.freeRight(() => this.takeDish());
  }
  private dishFrom(): void { this.dishM.makeTranslation(this.dishPlace()); }
  private placeDish(where: 'pan' | 'coals' | 'slab', at: () => T.Vector3): void {
    const t = this.trial, hand = this.right === 'dish';
    if (hand && where === 'coals') { this.look('К углям голой рукой не подойти.'); this.shy = 1; return; }
    this.goRight((o) => (hand ? this.aimDish(at(), o) : this.aimTongs(at().add(V(0, .0105, 0)), o)), .8, .05, () => {
      t.put(where); this.noise.clink(where === 'pan' ? .3 : .45, where === 'pan' ? 2100 : 800);
      if (where === 'pan') t.swing += .12;
      if (hand) { this.right = null; this.rest(); } else this.goRight((o) => this.aimTongs(at().add(V(.02, .06, .08)), o), .4, 0, () => undefined);
    });
  }
  // ——— the sealed vessel
  private takeFlask(): void {
    const v = this.trial.vessel;
    const have = (): void => { v.place = 'hand'; };
    if (this.right === 'tongs') this.goRight((o) => this.aimTongs(this.flaskPlace().add(V(0, NECK, 0)), o), .85, .06, () => { this.flaskM.makeTranslation(this.flaskPlace()); have(); this.noise.clink(.3, 2600); });
    else if (this.right === null) {
      if (v.place === 'coals' || v.heat > 62) { this.burnt(() => this.flaskPlace().add(V(0, NECK, 0))); return; }
      this.R.pose('rim');
      this.goRight((o) => this.aimFlask(this.flaskPlace(), o), .8, .06, () => { this.right = 'flask'; this.flaskM.makeTranslation(this.flaskPlace()); have(); });
    } else this.freeRight(() => this.takeFlask());
  }
  private placeFlask(where: 'pan' | 'coals' | 'slab' | 'ring'): void {
    const v = this.trial.vessel, hand = this.right === 'flask', at = (): T.Vector3 => { const was = v.place; v.place = where; const p = this.flaskPlace(); v.place = was; return p; };
    if (hand && where === 'coals') { this.look('К углям голой рукой не подойти.'); this.shy = 1; return; }
    this.goRight((o) => (hand ? this.aimFlask(at(), o) : this.aimTongs(at().add(V(0, NECK, 0)), o)), .95, .05, () => {
      if (v.place !== 'hand') return;
      v.place = where; this.noise.clink(where === 'pan' ? .25 : .4, where === 'coals' ? 1100 : 2300);
      if (where === 'pan') this.trial.swing += .10;
      if (hand) { this.right = null; this.rest(); } else this.goRight((o) => this.aimTongs(at().add(V(.05, NECK + .05, .10)), o), .45, 0, () => undefined);
    });
  }
  /** the tongs nip the thread of glass at the end of the neck; it goes with a click */
  private breakTip(): void {
    const at = (): T.Vector3 => this.flaskPlace().add(V(0, BREAK, 0));
    if (this.right !== 'tongs') { this.freeRight(() => this.grab('tongs', () => this.breakTip())); return; }
    this.goRight((o) => this.aimTongs(at(), o), .9, .05, () => {
      this.jaw = 1.15; this.rightBusy = true;
      this.snapping = .45;
    });
  }
  private snapping = 0;
  /** the coals flare up when something falls into them, 1 to 0 */
  flash = 0;
  private sweep: Weight[] = [];
  private takeWeight(k: LeftHeld): void {
    if (this.leftBusy) return;
    this.leftBusy = true;
    this.L.pose(k !== 'lead' && WEIGHTS[k] < 10 ? 'pinch' : 'weight');
    this.wl.go((o) => this.aimWeight(k, k === 'lead' ? this.leadPlace() : this.weightPlace(k), o), this.sweep.length ? .38 : .6, .04, () => {
      this.leftBusy = false; this.left = k; if (k === 'lead') this.trial.lead = 'hand'; else this.trial.spots[k] = 'hand'; this.noise.clink(.12, k === 'lead' ? 700 : 3200);
      if (this.sweep.length) this.putWeight('box');
    });
  }
  private putWeight(spot: 'box' | 'left' | 'right'): void {
    const k = this.left; if (!k || this.leftBusy) return;
    this.leftBusy = true;
    const tr = this.trial, at = (): T.Vector3 => {
      if (k === 'lead') { const was = tr.lead; tr.lead = spot === 'left' ? 'left' : 'table'; const p = this.leadPlace(); tr.lead = was; return p; }
      const was = tr.spots[k]; tr.spots[k] = spot; const p = this.weightPlace(k); tr.spots[k] = was; return p;
    };
    this.wl.go((o) => this.aimWeight(k, at(), o), this.sweep.length ? .38 : .6, .035, () => {
      this.leftBusy = false; this.left = null; if (k === 'lead') tr.lead = spot === 'left' ? 'left' : 'table'; else tr.spots[k] = spot; this.noise.clink(k === 'lead' ? .35 : .2, k === 'lead' ? 620 : spot === 'box' ? 1400 : 3000);
      if (this.sweep.length) { this.sweep.shift(); const n = this.sweep[0]; if (n) { this.takeWeight(n); return; } }
      if (spot !== 'box') this.trial.swing += (spot === 'left' ? -1 : 1) * .05;
      this.L.pose('rest'); this.wl.go((o) => this.restAim(-1, o), .6, .02);
    });
  }
  /** the scales say something that is not in the journal yet */
  private news(): boolean {
    const t = this.trial, g = t.level(), e = t.notes[t.notes.length - 1], v = t.vessel;
    if (g === null) return false;
    if (v.place === 'pan') return !(e?.vessel && e.grains === g && e.burnt === v.oxygen > .2 && (e.vessel === 'open') === !v.sealed);
    return g > 0 && !(e && !e.vessel && e.grains === g && e.burnt === t.oxygen > .5);
  }
  private ready(): boolean { const g = this.trial.level(); return g !== null && (g > 0 || this.trial.vessel.place === 'pan'); }
  /** the pen waits a little for the beam to come to rest */
  private patience = 0;
  private write(): void {
    const t = this.trial;
    if (!this.ready() && t.answer === null) { this.patience = 3; return; }
    this.patience = 0;
    this.freeRight(() => {
      this.R.pose('pinch');
      this.goRight((o) => this.aimPen(this.penRest.tip, o, true), .7, .05, () => {
        this.right = 'pen';
        const before = t.notes.length, e = t.note();
        if (!e) this.look('Весы снова качаются.');
        if (e && t.notes.length > before) this.sheet.write(e, t.first(), t.given);
        this.wrote = .4; this.rightBusy = true;
      });
    });
  }
  private aimPen(tip: T.Vector3, out: Aim, lying = false): void { this.tool(this.R, 'pinch', tip, lying ? V(.62, .50, .60) : V(.34, .78, .52), V(.45, -.62, .5), Bench.SIT.pen.along, out); }
  private look(s: string): void { this.lookLine = s; this.lookFor = 3.4; }

  // ——— what may be pressed
  private list(): void {
    const t = this.trial, add = (x: Target): void => { this.targets.push(x); };
    add({ id: 'dish', r: .044, hold: true, at: () => this.dishPlace().add(V(0, .010, 0)), say: () => {
      if (t.place === 'hand') return null;
      const what = t.load < .5 ? 'пустая чашка' : t.sand > .1 && t.burnt < .03 ? 'чашка: медь с песком' : t.burnt < .03 ? t.of.matter.dish : 'та же чашка';
      if (this.right === 'spoon' && t.spoon > .3) return [what, 'держите, чтобы сыпать'];
      if (this.right === 'spoon' && t.place === 'coals') return [what, 'помешать'];
      return [what, this.right === 'tongs' ? 'взять щипцами' : 'взять рукой'];
    }, act: () => { if (this.right === 'spoon' && t.spoon > .3) return; if (this.right === 'spoon' && t.place === 'coals') this.stir(); else this.takeDish(); } });
    const v = t.vessel, V1 = (): typeof v => t.vessel;
    const carrying = (): boolean => (t.place === 'hand' && (this.right === 'tongs' || this.right === 'dish')) || V1().place === 'hand';
    const set = (where: 'pan' | 'coals' | 'slab', at: () => T.Vector3): void => { if (V1().place === 'hand') this.placeFlask(where); else this.placeDish(where, at); };
    /** what stands there already */
    const taken = (where: 'pan' | 'coals' | 'slab'): boolean => t.place === where || V1().place === where;
    add({ id: 'pan', r: .070, at: () => this.pan(1), say: () => carrying() ? ['правая чаша весов', taken('pan') ? 'занята' : 'поставить'] : this.left && this.left !== 'lead' ? ['правая чаша весов', 'положить гирю'] : null, act: () => { if (carrying()) { if (!taken('pan')) set('pan', () => this.pan(1)); } else if (this.left && this.left !== 'lead') this.putWeight('right'); } });
    add({ id: 'grate', r: .10, at: () => V(this.coals.x, this.coals.y + .04, this.coals.z), say: () => carrying() ? ['угли', taken('coals') ? 'занято' : 'поставить в огонь'] : !taken('coals') ? ['угли в жаровне', ''] : null, act: () => { if (carrying() && !taken('coals')) set('coals', () => V(this.coals.x, this.coals.y + .0398, this.coals.z)); } });
    add({ id: 'slab', r: .062, at: () => this.slab.clone(), say: () => carrying() ? ['каменная плитка', taken('slab') ? 'занята' : 'поставить остывать'] : null, act: () => { if (!taken('slab')) set('slab', () => this.slab.clone()); } });
    add({ id: 'ring', r: .052, at: () => this.straw.clone().add(V(0, -.045, 0)), say: () => V1().place === 'hand' ? ['соломенное кольцо', 'поставить'] : null, act: () => this.placeFlask('ring') });
    add({ id: 'flask', r: .054, at: () => this.flaskPlace(), mark: () => this.flaskPlace().add(V(0, .06, 0)), say: () => {
      const x = V1();
      if (x.place === 'hand' || x.place === 'gone' || carrying()) return null;
      const what = x.sealed ? 'запаянный сосуд' : 'вскрытый сосуд';
      return [what, this.right === 'tongs' ? 'взять щипцами' : this.right === 'spoon' ? '' : 'взять рукой'];
    }, act: () => { if (this.right !== 'spoon') this.takeFlask(); } });
    add({ id: 'tip', r: .020, at: () => this.flaskPlace().add(V(0, BREAK, 0)), say: () => V1().place === 'pan' && V1().sealed && !carrying() && !this.left ? ['кончик горлышка', 'надломить щипцами'] : null, act: () => this.breakTip() });
    add({ id: 'lead', r: .020, at: () => this.leadPlace().add(V(0, .008, 0)), say: () => t.lead === 'hand' || this.left ? null : ['свинец под вес сосуда', t.lead === 'left' ? 'снять' : 'взять'], act: () => this.takeWeight('lead') });
    add({ id: 'spoon', r: .045, ring: () => this.spoonRest.tip.clone(), at: () => this.spoonRest.tip.clone().addScaledVector(this.spoonRest.back, .07), say: () => this.right === 'spoon' ? ['', 'положить ложку'] : carrying() || this.right === 'pen' ? null : ['железная ложка', 'взять'], act: () => { if (this.right === 'spoon') this.putSpoon(); else this.freeRight(() => this.grab('spoon')); } });
    add({ id: 'tongs', r: .055, at: () => this.tongsRest.tip.clone().addScaledVector(this.tongsRest.back, .27), say: () => this.right === 'tongs' ? (carrying() ? null : ['', 'положить щипцы']) : carrying() || this.right === 'pen' ? null : ['щипцы', 'взять'], act: () => { if (this.right === 'tongs') this.putTongs(); else this.freeRight(() => this.grab('tongs')); } });
    add({ id: 'cup', r: .040, hold: true, at: () => this.cup.clone().add(V(0, .018, 0)), say: () => this.right === 'spoon' ? [t.of.matter.filings, t.spoon < SPOONFUL * .55 ? 'зачерпнуть' : 'держите, чтобы ссыпать назад'] : [t.of.matter.filings, carrying() ? '' : 'взять ложку'], act: () => { if (this.right === 'spoon') { if (t.spoon < SPOONFUL * .55) this.scoop(); } else if (!carrying()) this.freeRight(() => this.grab('spoon')); } });
    for (const k of Object.keys(WEIGHTS) as Weight[]) add({ id: k, r: WEIGHTS[k] >= 10 ? .0125 : .011, at: () => this.weightPlace(k).add(V(0, .006, 0)), say: () => t.spots[k] === 'hand' ? null : this.left ? null : [drachms(WEIGHTS[k]), t.spots[k] === 'box' ? 'взять' : 'снять'], act: () => this.takeWeight(k) });
    add({ id: 'panL', r: .062, at: () => this.pan(-1), say: () => this.left ? ['левая чаша весов', this.left === 'lead' ? 'положить свинец' : 'положить гирю'] : t.on('left') > 0 ? ['левая чаша весов', 'снять все гири'] : null, act: () => {
      if (this.left) { this.putWeight('left'); return; }
      this.sweep = (Object.keys(WEIGHTS) as Weight[]).filter((k) => t.spots[k] === 'left');
      if (this.sweep[0]) this.takeWeight(this.sweep[0]);
    } });
    add({ id: 'box', r: .085, at: () => this.beds.g40!.clone().add(V(.01, 0, .01)), say: () => this.left && this.left !== 'lead' ? ['ящик с гирями', 'вернуть'] : null, act: () => this.putWeight('box') });
    add({ id: 'ingot', r: .030, at: () => this.ingot.clone(), say: () => this.left === 'lead' ? ['стол', 'положить свинец'] : null, act: () => this.putWeight('box') });
    add({ id: 'book', r: .105, mark: () => V(-.24, TOP + .05, -.375), at: () => V(-.155, TOP + .02, -.215), say: () => carrying() ? null : ['лабораторный журнал', t.answer !== null ? `записать: меди было ${grains(t.answer)}` : this.news() ? 'записать вес' : ''], act: () => { if (!carrying()) this.write(); } });
    const see = (id: string, x: number, y: number, z: number, r: number, what: string, line: string): void => add({ id, r, far: true, at: () => V(x, y, -z), say: () => this.right || this.left ? null : [what, line ? 'рассмотреть' : ''], act: () => { if (line) this.look(line); } });
    see('drops', .155, .775, .375, .075, 'капли цветного стекла', 'Осадки металлов сплавляли с белым стеклом. От меди выходило зелёное, голубое и бурое.');
    see('conical', 0, .87, 1.13, .06, 'осадок в рюмке', 'Муть оседает вниз, сверху остаётся чистая вода.');
    see('retort', -.47, .93, 1.52, .12, 'реторта', 'Из неё перегоняли кислоты: пар остывал в длинном горле.');
    see('mortar', -.13, .80, 1.02, .055, 'ступка', 'Всё, что пойдёт в огонь, сперва растирали в пыль.');
    see('vitriol', .25, .81, 1.02, .045, 'медный купорос', 'Синий от меди и воды. Без воды он белый.');
    see('books', -.86, 1.20, 1.36, .13, 'книги', 'Телячья кожа и пергамен. Что именно он держал у окна, неизвестно.');
    see('window', -1.0, 2.0, 1.17, .5, 'окно', 'Свет нужен слева: рука с гирей не бросает тень на чашу.');
    see('furnace', 3.21, 1.35, 4.0, .42, 'ветряная печь', 'Тяга сама раздувает жар. Здесь плавили стекло.');
    see('athanor', 3.76, 1.6, 3.0, .4, 'атанор', 'Уголь сыплется сверху сам, и печь держит ровный жар долго.');
    see('fire', 2.98, .95, 1.75, .3, 'горн на очаге', 'Жар до белого, если работать мехами.');
    see('stars', 2.66, .91, 2.32, .24, 'место Клементьева', 'Лаборатор Клементьев ищет зелёный огонь для фейерверков. Отчёт за 1756 год, т. 10, с. 393.');
    see('bellows', 2.78, 1.0, 3.35, .2, 'мехи', 'Больше воздуха, жарче огонь.');
    see('table2', 8.11, .85, 6.19, .6, 'второй стол', 'Два сосновых стола заказаны 15 октября 1748 года. Пишут и считают здесь, у другого окна.');
    see('shelf', .95, 1.75, 7.75, .9, 'полки с посудой', 'Стекло трескалось от жара, запас держали большой.');
    see('crucibles', -.36, .82, 3.0, .45, 'тигли', 'Глина с песком. Каждый живёт несколько плавок.');
    see('coalbox', 2.56, .6, -.66, .6, 'древесный уголь', 'Горит без пламени и почти без дыма.');
    see('barrel', 8.52, .5, 3.05, .4, 'бочка с водой', 'На случай пожара и для холодильника реторты.');
    see('logs', 4.9, .3, -.83, .55, 'берёзовые дрова', '');
    see('bigmortar', .98, .7, -.77, .25, 'чугунная ступа', 'Для руды и битого стекла.');
    see('coat', -.42, 1.3, -1.08, .3, 'кафтан на колышке', 'У печей работали в рубахе.');
    study((id, at, r, what, line, when, go) => add({ id, r, far: true, at: () => at, mark: over(id, at), say: () => this.right || this.left || when && !when() ? null : [what, go?.[0] ?? 'рассмотреть'], act: go?.[1] ?? (() => this.look(line)) }), this.walk, this.files.places.books, this.words.leave);
  }
  find(id: string): Target | undefined { return this.targets.find((x) => x.id === id); }
  /** what the ray meets, the nearest to its line first */
  pick(ray: T.Ray): Target | null { this.ray.copy(ray); return Bench.nearest(this.targets, ray, this.over); }
  static nearest(all: readonly Target[], ray: T.Ray, had: Target | null): Target | null {
    let best: Target | null = null, score = 1;
    const p = V(0, 0, 0);
    for (const x of all) {
      const c = x.at(), along = c.clone().sub(ray.origin).dot(ray.direction);
      if (along < .05 || (!x.far && along > 7)) continue;
      const d = ray.closestPointToPoint(c, p).distanceTo(c), s = d / (x.r * Math.max(1, along / 1.3)) * (x === had ? .6 : 1) + (x.r > .3 ? .35 : 0) + along * .02;
      if (s < score && x.say()) { score = s; best = x; }
    }
    return best;
  }
  press(x: Target): void {
    this.pressed = true;
    if (this.rightBusy && !/^g\d|^lead|^ingot|panL|box/.test(x.id)) return;
    if (this.sweep.length) return;
    /* out of reach: walk up to it first */
    const c = x.at(), w = this.walk, d = Math.hypot(c.x - w.body.x, c.z - w.body.y);
    if (x.far && !w.atTable() && d < 3.2) { x.act(); return; }
    if (x.far && d < 2.2) { x.act(); return; }
    if (!x.far && w.atTable() && w.body.y > 0 && d < 1.25) { x.act(); return; }
    if (x.far) { const k = Math.max(0, 1 - 1.5 / d); w.walkTo(w.body.x + (c.x - w.body.x) * k, w.body.y + (c.z - w.body.y) * k, c); } else w.walkTo(Math.max(-.2, Math.min(.2, c.x - .15)), DESK.z, 'desk');
    this.pending = () => x.act();
  }
  release(): void { this.pressed = false; }
  /** the pointer carries filings, and does not turn the head */
  get pours(): boolean { return this.right === 'spoon' && this.trial.spoon > .3 && this.walk.atTable(); }
  sums(): string[] { const n = this.trial.notes, x = solved(n); return x.length ? x : parts(n); }
  /** back to one's place at the table, from wherever one stands */
  home(): void { this.pending = null; this.walk.lean(-1); this.walk.walkTo(DESK.x, DESK.z, 'desk'); }
  /** what the hand may do next, shown by itself until the first weight is written: the spoon, the filings, the dish */
  /** a line is being said of a thing one looked at */
  get telling(): boolean { return this.lookFor > 0; }
  cue(): Target | null {
    const t = this.trial;
    if (t.notes.length || this.rightBusy || this.left) return null;
    if (this.right === 'spoon') return this.find(t.spoon < .3 ? t.level() !== null && t.load > 1 ? 'book' : 'cup' : 'dish') ?? null;
    return this.right ? null : this.find(t.level() !== null && t.load > 1 ? 'book' : 'spoon') ?? null;
  }
  /** put back whatever is in the hands */
  drop(): void {
    if (this.left) this.putWeight('box');
    if (this.rightBusy) return;
    if (this.right === 'spoon') this.putSpoon(); else if (this.right === 'flask' || this.trial.vessel.place === 'hand') this.placeFlask('ring'); else if (this.right === 'tongs') { if (this.trial.place === 'hand') this.placeDish('slab', () => this.slab.clone()); else this.putTongs(); } else if (this.right === 'dish') this.placeDish('slab', () => this.slab.clone());
  }

  // ——— every frame
  private carry(max: number, high: number): T.Vector3 {
    /* the held thing goes where the pointer is, over the table; out in the hall it stays before the breast */
    const o = this.ray.origin, d = this.ray.direction, w = this.walk;
    let t = d.y < -.02 ? (TOP + high - o.y) / d.y : 9;
    const p = o.clone().addScaledVector(d, Math.min(t, max));
    if (!w.atTable()) p.copy(V(.13, -.36, -.52).applyAxisAngle(Y, w.yaw)).add(w.eye);
    this.aimed.copy(p);
    if (this.over && !this.over.far && w.atTable()) p.lerp(this.over.at().add(V(0, high * .85, 0)), .8);
    /* not through the case: its top and back stay in the way */
    if (p.z < -.60 && p.x > -.36 && p.x < .25) p.y = Math.min(p.y, 1.18);
    p.y = Math.max(p.y, TOP + .02);
    return p;
  }
  step(dt: number, t: number, ray: T.Ray): void {
    this.time = t; this.ray.copy(ray); this.flash *= Math.exp(-dt * 3.2);
    const tr = this.trial, w = this.walk;
    if (this.patience > 0) { this.patience -= dt; if (this.ready()) this.write(); else if (this.patience <= 0) this.look('Весы ещё не стоят ровно.'); }
    if (this.pending && w.moving < .12 && !w.going) { const p = this.pending; this.pending = null; if (w.reached) p(); }
    tr.step(dt, t);
    /* what the right hand holds follows the pointer */
    if (!this.rightBusy) {
      if (this.right === 'spoon') {
        const over = this.over?.id === 'dish' ? 'dish' : this.over?.id === 'cup' ? 'cup' : this.over && !this.over.far ? null : 'table';
        const want = this.tipping ?? (this.pressed && tr.spoon > .05 && over && !(over === 'cup' && tr.spoon < SPOONFUL * .55 && this.roll < .1) ? over : null);
        this.roll += ((want ? 1.05 : 0) - this.roll) * (1 - Math.exp(-dt * 7));
        if (want) {
          const place = want === 'dish' ? this.dishPlace().add(V(0, .040, 0)) : want === 'cup' ? this.cup.clone().add(V(0, .050, 0)) : null;
          if (place) this.wr.follow((o) => this.aimSpoon(place, o)); else this.wr.follow((o) => this.aimSpoon(this.carry(.95, .06), o));
          if (this.roll > .55) {
            const n = tr.pour(dt, want); this.crumbs += n * 4.2;
            const f = want === 'dish' ? this.dishPlace().y + .008 : want === 'cup' ? this.cup.y + .014 : TOP, lip = this.tip.clone().add(this.turned(V(-.006, -.003, -.004)));
            for (; this.crumbs > 1; this.crumbs--) this.grains.drop(lip, .0032, 0, 16, f, want === 'table');
            if (n > 0) this.noise.pour(dt);
          }
          if (tr.spoon < .05) { this.tipping = null; const a = this.after; this.after = null; a?.(); }
        } else this.wr.follow((o) => this.aimSpoon(this.carry(.95, .075), o));
      } else if (this.right === 'tongs') this.wr.follow((o) => this.aimTongs(this.carry(1.15, tr.vessel.place === 'hand' ? .19 : .12), o));
      else if (this.right === 'dish') this.wr.follow((o) => this.aimDish(this.carry(.8, .10), o));
      else if (this.right === 'flask') this.wr.follow((o) => this.aimFlask(this.carry(.8, .11), o));
    }
    const v = tr.vessel;
    if (this.snapping > 0) {
      const was = this.snapping; this.snapping -= dt;
      if (was > .16 && this.snapping <= .16) { this.noise.clink(.5, 4100); tr.snap(); this.rushed = v.pressure < .97 ? t : -9; }
      if (this.snapping <= 0) { this.jaw = 0; this.goRight((o) => this.aimTongs(this.flaskPlace().add(V(.06, BREAK + .04, .10)), o), .5, 0, () => undefined); }
    }
    if (Math.abs(v.flow) > .02) {
      this.noise.hiss(dt, Math.min(1, Math.abs(v.flow) / 1.1));
      /* the rush stirs what lies in the ball */
      if (v.flow > .12 && Math.random() < dt * 60 * v.flow) { const c = this.flaskPlace(); this.grains.drop(c.clone().add(V(0, .012 * Math.random(), 0)), .022, v.burnt * 1.4, v.heat, c.y - BALL + .006, false); }
    }
    if (v.place === 'gone' && this.broke < 0) this.shatter(t);
    this.another(dt, t); this.mixes(dt);
    if (this.stirring > 0) {
      this.stirring -= dt;
      const a = t * 9;
      this.wr.follow((o) => this.aimSpoon(this.dishPlace().add(V(Math.cos(a) * .011, .0125, Math.sin(a) * .011)), o, .1));
      if (Math.random() < dt * 9) this.noise.scrape(.12);
      if (this.stirring <= 0) { tr.stir(); this.rightBusy = false; }
    }
    if (this.wrote > 0) {
      const l = this.lineAt();
      this.wr.follow((o) => this.aimPen(l, o));
      if (this.sheet.writing) { this.wrote = .35; if (Math.random() < dt * 16) this.noise.scratch(); } else this.wrote -= dt;
      if (this.wrote <= 0) this.goRight((o) => this.aimPen(this.penRest.tip, o, true), .6, .03, () => { this.right = null; this.lay(); this.rest(); });
    }
    if (this.left && !this.leftBusy) { const k = this.left; this.wl.follow((o) => this.aimWeight(k, this.carry(.9, .09).add(V(-.01, 0, 0)), o)); }
    /* the hand keeps an even pace by itself; only a viewer who jerks the pointer jerks what he carries */
    this.rush += (Math.min(9, this.aimed.distanceTo(this.aimedWas) / Math.max(dt, 1e-3)) - this.rush) * Math.min(1, dt * 14); this.aimedWas.copy(this.aimed);
    this.wr.most = this.wl.most = Math.min(2.7, 1.3 + Math.max(0, this.rush - 1.7) * .8);
    this.wr.step(dt); this.wl.step(dt);
    this.shy = Math.max(0, this.shy - dt * 2);
    this.arms(dt);
    this.place(t);
    /* a jerk scatters what is carried loose */
    const whose = `${this.right}${tr.place === 'hand'}`;
    if (whose !== this.whose) { this.whose = whose; this.was.copy(this.tip); this.speed = 0; }
    this.speed += (this.was.distanceTo(this.tip) / Math.max(dt, 1e-3) - this.speed) * Math.min(1, dt * 18);
    this.was.copy(this.tip);
    const open = this.right === 'spoon' && tr.spoon > .2 && this.roll < .3 ? 'spoon' : tr.place === 'hand' && tr.load > .2 ? 'dish' : null;
    if (open && !this.wr.busy && this.speed > 1.45 && dt < .09) {
      const n = tr.jolt(open, (this.speed - 1.45) * dt * (open === 'spoon' ? 26 : 150));
      this.crumbs += n * 11;
      const push = this.wr.now.at.clone().sub(this.last).multiplyScalar(.6 / Math.max(dt, 1e-3)).clampLength(0, .9);
      for (; this.crumbs > 1; this.crumbs--) this.grains.drop(this.tip, .012, open === 'dish' ? tr.burnt : 0, open === 'dish' ? tr.heat : 16, 0, true, push);
      if (n > .05) this.noise.pour(dt);
    }
    this.last.copy(this.wr.now.at);
    this.grains.step(dt, (x, z, y) => y > TOP - .01 && x > -.56 && x < .335 && z > -1.86 && z < 0 ? (Math.abs(x - this.slab.x) < .065 && Math.abs(z - this.slab.z) < .065 ? this.slab.y : TOP) : 0);
    this.story(dt);
  }
  private readonly last = V(0, 0, 0); private readonly aimed = V(0, 0, 0); private readonly aimedWas = V(0, 0, 0); private rush = 0; private whose = '';
  /** where the pen's nib is on the page */
  private lineAt(): T.Vector3 {
    const [jx, jy, , ja] = this.files.places.journal as [number, number, number, number], a = ja * Math.PI / 180, u = .30 + .42 * ((this.time * .55) % 1), v = .5 - (.52 + .054 * Math.min(8, Math.max(0, this.trial.notes.length * 1.6 - 1)));
    const x = u * .185, y = v * .262, bx = jx + Math.cos(a) * x - Math.sin(a) * y, by = jy + Math.sin(a) * x + Math.cos(a) * y;
    return V(bx, TOP + .032 + .0012 * Math.abs(Math.sin(this.time * 14)), -by);
  }
  private arms(dt: number): void {
    const w = this.walk, side = (s: 1 | -1): T.Vector3 => V(s * .235, -.31, .10).applyAxisAngle(Y, w.yaw).add(w.eye);
    /* reaching into the case the arm goes straight in by the open front, the elbow under it */
    const pole = (s: 1 | -1, at: T.Vector3): T.Vector3 => { const inn = T.MathUtils.smoothstep(-at.z, .30, .55) * (at.x < .3 ? 1 : 0); return V(s * (.62 - .55 * inn), -.90, .10).applyAxisAngle(Y, w.yaw); };
    this.R.set(this.wr.now, side(1), pole(1, this.wr.now.at), dt);
    this.L.set(this.wl.now, side(-1), pole(-1, this.wl.now.at), dt);
    /* the body leans after the arm that reaches */
    const k = 1 - Math.exp(-dt * 6), l = this.R.lean.lengthSq() > this.L.lean.lengthSq() ? this.R.lean : this.L.lean;
    w.pull.lerp(V(w.pull.x * .34 * .9 + l.x, Math.min(0, l.y) * .4, w.pull.z * .34 * .9 + l.z).clampLength(0, .34), k);
  }
  /** the fire has burst the vessel: a crack like a shot, the copper gone into the coals */
  private shatter(t: number): void {
    this.broke = t; this.noise.crack(); this.shy = 1;
    this.walk.shock = 1; this.flash = 1;
    const p = V(this.coals.x, this.coals.y + .08, this.coals.z);
    /* what was in it flies, still glowing, and lies where it falls */
    for (let i = 0; i < 420; i++) {
      const a = i * 2.39996, up = .3 + 1.7 * ((i * .618) % 1), out = (.35 + 1.25 * ((i * .7548) % 1)), push = V(Math.cos(a) * out, up, Math.sin(a) * out), onTable = p.x + push.x * .3 < .28;
      this.grains.drop(p, .035, .3 + .5 * ((i * .37) % 1), 1500 - 500 * ((i * .57) % 1), onTable ? TOP : .002, true, push);
    }
  }
  /** Klementyev seals another one: it stands on the straw when the viewer looks there again */
  private another(dt: number, t: number): void {
    if (this.trial.vessel.place !== 'gone' && !(this.trial.vessel.place === 'ring' && !this.trial.vessel.sealed)) { this.unseen = 0; return; }
    const c = this.walk, d = this.straw.clone().sub(c.eye), away = Math.abs(Math.atan2(Math.sin(Math.atan2(-d.x, -d.z) - c.yaw), Math.cos(Math.atan2(-d.x, -d.z) - c.yaw)));
    if (away > 1.0) this.unseen += dt; else if (this.unseen < 2) this.unseen = 0;
    if (this.unseen > 2 && t - this.broke > 8) { this.trial.renew(); this.unseen = 0; this.broke = -1; this.rushed = -9; this.look(this.trial.of.say.another); }
  }
  /** he mixes copper with sand and sets the dish on the stone while the viewer is elsewhere; after an answer, another one */
  private mixes(dt: number): void {
    const t = this.trial, busy = t.place !== 'slab' || this.rightBusy || this.right !== null;
    if (busy || !(t.given ? t.ofMix('answer') : t.of1756('open'))) { this.gone = 0; return; }
    const c = this.walk, d = this.slab.clone().sub(c.eye), a = Math.atan2(-d.x, -d.z) - c.yaw, away = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    this.gone = away > 1.0 ? this.gone + dt : 0;
    if (this.gone > 1.6) { const all = t.of.mixed; t.bring(all[this.mixed++ % all.length]!); this.gone = 0; this.asked = 0; }
  }
  private gone = 0; private mixed = 0;
  private readonly balls = (i: number, p: T.Vector3 | null, r = 0): void => { this.f.balls.value[i]!.set(p?.x ?? 0, p?.y ?? 0, p?.z ?? 0, p ? r : 0); };
  private place(t: number): void {
    const tr = this.trial, th = this.things, set = (g: T.Group, m: T.Matrix4): void => { g.matrix.copy(m); g.matrixWorldNeedsUpdate = true; };
    set(th.beam!, this.m.makeRotationZ(-tr.tilt).setPosition(this.knife));
    const hookAt = (s: 1 | -1): T.Vector3 => V(this.knife.x + s * this.arm * Math.cos(tr.tilt), this.knife.y - s * this.arm * Math.sin(tr.tilt), this.knife.z);
    /* the pans hang plumb; they swing a very little after the beam moves */
    const sway = Math.max(-.02, Math.min(.02, tr.swing * .06));
    set(th.pan!, this.m.makeRotationZ(sway).setPosition(hookAt(-1))); set(th.pan2!, this.m.makeRotationZ(sway).multiply(new T.Matrix4().makeRotationY(.5)).setPosition(hookAt(1)));
    set(th.tare!, this.m.makeTranslation(this.pan(-1)));
    const S = Bench.SIT, held = (arm: Arm, s: { hold: string; fit: T.Matrix4 }, out: T.Matrix4): T.Matrix4 => arm.held(s.hold, out).multiply(s.fit);
    if (this.right === 'spoon') held(this.R, S.spoon, this.spoonM);
    if (this.right === 'tongs') held(this.R, S.tongs, this.tongsM);
    if (this.right === 'pen') held(this.R, S.pen, this.penM);
    set(th.spoon!, this.spoonM); {
      /* the arms turn a little about the spring at their end; nearly shut on a neck, a dish's breadth apart otherwise */
      const want = tr.vessel.place === 'hand' && this.right === 'tongs' ? .92 : this.jaw, shut = this.shut += (want - this.shut) * .22;
      for (const [k, s] of [['tongsA', -1], ['tongsB', 1]] as const) set(th[k]!, new T.Matrix4().copy(this.tongsM).multiply(this.m.makeRotationY(-s * shut * .082).setPosition(0, 0, -.352)));
    } set(th.pen!, this.penM);
    if (tr.place !== 'hand') this.dishM.makeTranslation(this.dishPlace());
    else if (this.right === 'tongs') { const p = V(0, 0, 0).setFromMatrixPosition(this.tongsM), b = Z.clone().transformDirection(this.tongsM); this.dishM.makeRotationY(Math.atan2(b.x, b.z)).setPosition(p.x, p.y - .0105, p.z); } else held(this.R, S.dish, this.dishM);
    set(th.dish!, this.dishM);
    const v = tr.vessel;
    if (v.place !== 'hand') this.flaskM.makeTranslation(this.flaskPlace());
    else if (this.right === 'tongs') { const p = V(0, 0, 0).setFromMatrixPosition(this.tongsM); this.flaskM.makeTranslation(p.x, p.y - NECK, p.z); }
    else { const p = V(0, 0, 0).setFromMatrixPosition(this.R.held('rim', this.m)); this.flaskM.makeTranslation(p.x, p.y - NECK, p.z); }
    set(th.flask!, this.flaskM); th.flask!.visible = v.place !== 'gone';
    /* the tip: on the neck, then lying in the pan by the ball */
    if (v.sealed) set(th.tip!, this.flaskM); else { /* wherever the vessel goes, its tip goes too: beside it, or in the same fingers */ const c = V(0, 0, 0).setFromMatrixPosition(this.flaskM); set(th.tip!, v.place === 'hand' ? this.m.makeRotationZ(.35).setPosition(c.add(V(.030, -.012, .006))) : this.m.makeRotationZ(1.45).setPosition(c.add(V(BREAK, .0045 - BALL, .050)))); }
    th.tip!.visible = v.place !== 'gone' || tr.tip;
    th.shards!.visible = this.broke >= 0; set(th.shards!, this.m.makeTranslation(this.coals.x, this.coals.y, this.coals.z));
    const c = V(0, 0, 0).setFromMatrixPosition(this.flaskM);
    this.inflask.mesh.visible = v.place !== 'gone'; this.inflask.mesh.position.set(c.x, c.y - BALL + .0032, c.z);
    this.inflask.u.radius.value = .0205; this.inflask.u.height.value = .0016; this.inflask.u.rim.value = .0052; this.inflask.u.burnt.value = v.burnt; this.inflask.u.heat.value = v.heat;
    set(th.lead!, this.m.makeTranslation(tr.lead === 'hand' ? V(0, 0, 0).setFromMatrixPosition(this.L.held('weight', new T.Matrix4())).add(V(0, -.0160, 0)) : this.leadPlace()));
    const tweezers = this.left !== null && this.left !== 'lead' && WEIGHTS[this.left] < 10 || this.leftBusy && this.pinching;
    this.pinching = tweezers;
    th.tweezers!.visible = tweezers;
    if (tweezers) set(th.tweezers!, held(this.L, S.tweezers, new T.Matrix4()));
    for (const k of Object.keys(WEIGHTS) as Weight[]) {
      if (tr.spots[k] !== 'hand') { const p = this.weightPlace(k); set(th[k]!, this.m.makeRotationY(WEIGHTS[k] * 1.7).setPosition(p)); continue; }
      if (WEIGHTS[k] < 10) { const g = held(this.L, S.tweezers, this.m), p = V(0, 0, 0).setFromMatrixPosition(g); set(th[k]!, new T.Matrix4().makeRotationY(this.walk.yaw + WEIGHTS[k]).setPosition(p.x, p.y - .0015, p.z)); } else {
        const p = V(0, 0, 0).setFromMatrixPosition(this.L.held('weight', this.m)), r = this.files.items[k]!.r ?? .004;
        set(th[k]!, new T.Matrix4().makeRotationY(WEIGHTS[k]).setPosition(p.x, p.y - r * 1.5, p.z));
      }
    }
    /* the hills of filings: a cubic centimetre holds about 42 grains of copper filings */
    const hillOf = (h: typeof this.hill, grains: number, flat: number, most: number): void => { const v = grains / 42, r = Math.min(most, Math.cbrt(v / flat) / 100); h.u.radius.value = r; h.u.height.value = v / 1e6 / (1.45 * r * r + 1e-9); h.mesh.visible = grains > .15; };
    hillOf(this.hill, tr.load, .62, .0265); hillOf(this.spoonful, tr.spoon, .5, .0104);
    this.hill.u.sand.value = tr.load > .1 ? tr.sand / tr.load : 0; this.hill.u.burnt.value = tr.burnt; this.hill.u.heat.value = tr.heat;
    const full = tr.cup / 420;
    this.bowl.u.radius.value = .0215 + .0125 * full; this.bowl.u.height.value = .004; this.bowl.mesh.position.y = this.cup.y + .0075 + .0145 * full; this.bowl.mesh.visible = tr.cup > 1;
    this.tip.setFromMatrixPosition(this.right === 'spoon' ? this.spoonM : tr.place === 'hand' ? this.dishM : this.right === 'tongs' ? this.tongsM : this.R.hand.matrix);
    /* the soft shades */
    for (let i = 0; i < 6; i++) { this.f.balls.value[i]!.copy(this.L.balls[i]!); this.f.balls.value[i + 6]!.copy(this.R.balls[i]!); }
    const d = V(0, 0, 0).setFromMatrixPosition(this.dishM);
    this.balls(12, d.add(V(0, .004, 0)), .034);
    this.balls(13, this.pan(-1).add(V(0, -.034, 0)), .040); this.balls(14, this.pan(1).add(V(0, -.034, 0)), .040);
    const along = (m: T.Matrix4, z: number): T.Vector3 => V(0, 0, z).applyMatrix4(m);
    this.balls(15, along(this.spoonM, 0), .0095); this.balls(16, along(this.tongsM, -.12), .014); this.balls(17, along(this.tongsM, -.24), .014);
    this.balls(18, this.left && this.left !== 'lead' ? V(0, 0, 0).setFromMatrixPosition(th[this.left]!.matrix) : null, .007);
    for (let i = 0; i < 6; i++) { const k = (['g120', 'g60', 'g40', 'g30', 'g20', 'g10'] as const)[i]!; this.balls(19 + i, tr.spots[k] === 'hand' ? null : this.weightPlace(k).add(V(0, .005, 0)), .0055); }
    this.balls(25, v.place === 'gone' ? null : c, BALL * .55);
    this.f.time.value = t;
  }
  private pinching = false; private shut = 0;

  /** the few words: what the scales are saying, and one line that leads on */
  private story(dt: number): void {
    const t = this.trial, w = this.words, n = t.notes, first = t.first(), last = t.after();
    this.lookFor -= dt;
    if (this.lookFor > 0) { w.say(this.lookLine); return; }
    const l = t.of.say, here = t.place === 'pan', v = t.vessel, cool = v.heat < 60;
    if (v.place === 'gone') { w.say(l.burst); return; }
    if (t.given && v.place !== 'hand' && v.place !== 'coals' && v.place !== 'pan') {
      const raw = t.ofMix('raw'), fired = t.ofMix('fired'), mine = t.ofMix('answer');
      if (mine) { this.asked += dt; w.say(this.asked > 8 ? l.exam : mine.touched ? l[mine.touched].replace('{n}', grains(t.given.copper)) : mine.grains === t.given.copper ? l.right : l.wrong.replace('{n}', grains(t.given.copper))); return; }
      this.asked = 0;
      w.say(fired && raw ? l.ask : t.place === 'coals' ? t.burnt > .25 ? l.turned : raw ? '' : l.unwritten
        : t.burnt > .02 ? here && t.level() !== null ? l.again : l.now : raw ? l.sand : here && t.level() !== null ? l.level : l.mixed);
      return;
    }
    if (v.place !== 'ring' || n.some((e) => e.vessel)) {
      const on = v.place === 'pan', noted = (what: 'sealed' | 'fired' | 'open'): boolean => !!t.of1756(what);
      const open = t.of1756('open'); this.asked = open ? this.asked + dt : 0;
      w.say(!v.sealed ? this.time - this.rushed < 7 ? l.rush : open ? this.asked > 12 ? l.calls : open.grains > 0 ? l.gained : open.grains < 0 ? l.less : l.even : on && t.level() !== null ? l.again : on ? Math.abs(t.odds(this.time)) > .45 ? l.other : '' : l.cool
        : v.place === 'coals' ? v.o2 <= 0 ? l.partly : l.heating
        : v.oxygen > .2 ? on && cool && noted('fired') ? l.tip : on && cool && t.level() !== null ? l.steady : l.cool
        : on && t.level() !== null ? l.scales : l.closed);
      return;
    }
    let s = l.start;
    if (t.copper > 1 && here && !first) s = t.level() !== null ? l.level : l.pour;
    if (!first && t.burnt > .02) s = l.unwritten;
    if (first) s = l.fire;
    if (first && t.place === 'coals') s = t.burnt > .25 ? l.turned : '';
    if (first && t.burnt > .02 && t.place !== 'coals') s = here ? (t.level() !== null ? l.again : l.other) : l.same;
    if (first && last) { this.asked += dt; s = last.grains > first.grains ? this.asked > 9 ? l.beside : t.burnt < .9 ? l.dull : l.more : last.grains < first.grains ? l.less : l.even; }
    w.say(s);
  }
  /** the figures by the pans, for the page to place: only what the viewer himself has laid there */
  tags(on: (p: T.Vector3) => [number, number]): void {
    const t = this.trial, w = this.words, near = this.walk.atTable() && this.walk.body.y > -.35 && !this.sheet.writing;
    const g = t.on('left'), level = t.level();
    const lead = t.lead === 'left';
    w.left(near && (g > 0 || lead) ? on(this.pan(-1).add(V(0, -.010, .068))) : null, lead ? 'свинец' : 'гири', lead ? g > 0 ? `и ${grains(g)}` : 'под вес сосуда' : both(g));
    const beside = t.on('right'), v = t.vessel, glassy = v.place === 'pan';
    const what = glassy ? (v.sealed ? 'запаянный сосуд' : 'вскрытый сосуд') + (beside > 0 ? ` и гиря ${grains(beside)}` : '') : t.load < .5 ? '' : (t.sand > .1 ? t.burnt < .02 ? 'медь с песком' : 'медь с песком из огня' : t.burnt < .02 ? t.of.matter.name : `та же ${t.of.matter.name} из огня`) + (beside > 0 ? ` и гиря ${grains(beside)}` : '');
    const odds = t.odds(this.time);
    w.right(near && what && t.loaded ? on(this.pan(1).add(V(0, -.010, .068))) : null, what, level !== null ? 'столько же' : Math.abs(odds) < .45 ? 'качаются' : odds > 0 ? 'тяжелее' : 'легче');
    const inside = v.place === 'coals', mins = Math.round((inside ? v.fired : t.fired) * HASTE / 60);
    w.pot(near && (t.place === 'coals' || inside) && mins > 0 ? on(V(this.coals.x, this.coals.y + .01, this.coals.z + .10)) : null, 'в огне', mins < 60 ? `${mins} мин` : `${Math.floor(mins / 60)} ч ${mins % 60} мин`);
  }
}
