import * as T from 'three';
import { candle } from './candle';
import type { card } from './card';
import type { finishes } from './finish';
import { FRIT, FULL, name, PINCH, type Name } from './glass';
import { Grains } from './grains';
import { Arm, Way, type Aim } from './hands';
import type { Files, ForgeFiles } from './load';
import { Melt, SPOTS, type Answer, type Drop, type Pinch, type Pot } from './melt';
import { BOTTLE, blower, cast, falling, mound, PHIAL, TUMBLER, type Vessel } from './blown';
import { DUST, levelOf, molten } from './molten';
import type { sound } from './sound';
import { over, study } from './study';
import { Bench, fit, type Target } from './things';
import { HEARTH, type Walk } from './walk';

/* The hearth of 1752 under the viewer's own hands: he pours alkali into the blue, puts a pinch of the dried sediment into a pot of white
   frit, blows the coals up, pours a drop on the marble and sees what copper has become. melt.ts answers; nobody is told he is wrong. */
const TOP = .88, V = (x = 0, y = 0, z = 0): T.Vector3 => new T.Vector3(x, y, z), Y = V(0, 1, 0);
/** a place on the hearth from the viewer: `r` to his right, `up` over the stone, `far` from him */
const P = (r: number, up: number, far: number): T.Vector3 => V(2.33 + far, TOP + up, HEARTH.z + r);
/** the sizes the things are used in: small pots for a trial of four drachms, small bellows for one hand */
const POT = .82, BLOW = .62, LIP = .0855 * POT, HOLD = .066 * POT, WIDE = .0320 * POT;
const COALS = P(.40, .06, .65), SLAB = P(-.06, 0, .38), MOSAIC = P(-.58, 0, .38), BOWL = P(-.17, 0, .80);
const STAND = [P(-.215, 0, .555), P(-.105, 0, .565), P(.005, 0, .555)], FIRE = [P(.305, .052, .545), P(.425, .052, .535), P(.36, .070, .66)], EMBERS = P(.37, .052, .455);
const GLASSES = [P(-.345, 0, .575), P(-.465, 0, .56)] as const, FOOT = { lye: P(-.565, 0, .705), spirit: P(-.485, 0, .80) } as const, WAIST = { lye: .046, spirit: .040 } as const, ROUNDS = { lye: .0402, spirit: .0346 } as const, TALL = { lye: .1338, spirit: .1151 } as const, MOUTH = { lye: .0200, spirit: .0172 } as const;
const SAUCER: Record<Pinch, T.Vector3> = { fixed: P(-.21, 0, .355), volatile: P(-.30, 0, .355), purple: P(-.39, 0, .36) };
/** the bellows: the root of their pipe, and the way from there to the handle */
const ROOT = P(.576, .034, .416), WAY = V(-.8, 0, .6), GRIP = .48 * BLOW;
/** the candle stands behind the glasses, away from the coals' heat */
const CANDLE = P(-.315, 0, .86);
const TONGS_AT = { tip: P(.115, .010, .50), back: V(-.97, .012, .24) };
type Bottle = 'lye' | 'spirit';
/** what a centimetre of blue vitriol solution takes out of the light: red most, blue least */
const BLUE: [number, number, number] = [.60, .19, .035];
type Held = 'tongs' | Bottle | 'pinch' | 'bellows' | 'drop' | null;
const PINCHES: Record<Pinch, [string, string]> = { fixed: ['сухой осадок № 65', 'взять щепоть'], volatile: ['сухой осадок № 5', 'взять щепоть'], purple: ['минеральный пурпур, золото', 'взять щепоть'] };
export const CALLED: Record<Name, string> = { sea: 'стекло цвета моря', liver: 'стекло цвета печени', clear: 'прозрачное, а в нём золото', ruby: 'красное стекло с золотом', white: 'белое стекло', dark: 'чёрное: краски слишком много', raw: 'спёкшийся порошок' };
const called = (d: Drop): string => { const n = name(d.glass), c = d.glass.in; return d.glass.crowded ? 'мутное, бурое: золота слишком много' : n === 'clear' && c.purple < .5 ? c.fixed + c.volatile > 0 ? 'почти бесцветное: краски мало' : 'стекло без краски' : CALLED[n]; };
const ANSWERS: [Answer, string][] = [['less', 'меди меньше'], ['other', 'это не медь'], ['oxygen', 'у меди отняли часть кислорода']];
const REPLY: Record<Answer, string> = {
  less: 'Когда краски меньше, стекло светлее, но того же цвета. А здесь цвет другой: дело не в количестве.',
  other: 'Медь и там и там: оба осадка получены из одного медного купороса. Цвет решает не только металл.',
  oxygen: 'Да, цвет решает не только металл. В стекле цвета моря степень окисления меди +2, а в буром у большей части меди +1.',
};

export class Smelt {
  readonly melt = new Melt();
  readonly R: Arm; readonly L: Arm; readonly wr = new Way(1); readonly wl = new Way(-1); readonly grains: Grains;
  right: Held = null; readonly left = null; over: Target | null = null; pressed = false; flash = 0; time = 0;
  /** the pot or the drop in the tongs or the fingers */
  private pot: Pot | null = null; private bit: Drop | null = null;
  /** the left hand has the bottles and the pinches, which stand on its side; the right one the tongs, the bellows, the bowl and the drops */
  private lefty = false; private get arm(): Arm { return this.lefty ? this.L : this.R; } private get way(): Way { return this.lefty ? this.wl : this.wr; }
  private busy = false; private roll = 0; private jaw = 0; private shy = 0; private pumping = 0; private phase = 0; private open = .06; private blowing = 0;
  private pouring: number | null = null; private onto = 0; private sifting = 0; private crumbs = 0; private bowling = 0; private stare = 0; private tried = 0;
  private pending: (() => void) | null = null; private lookLine = ''; private lookFor = 0; private asking = false; private told = false; private deepSaid = false; private replied = 0;
  private readonly targets: Target[] = []; private readonly ray = new T.Ray(); private readonly aimed = V();
  private readonly things: Record<string, T.Group> = {}; private readonly pots: { g: T.Group; hot: T.IUniform; in: ReturnType<ReturnType<typeof molten>['dome']> }[] = [];
  private readonly heaps: Record<Pinch, ReturnType<typeof mound>>; private readonly crumb: ReturnType<ReturnType<typeof molten>['dome']>;
  private readonly glasses; private readonly phials: Record<Bottle, Vessel>; private readonly water; private running = 0; private tail = 0; private turning = 0; private readonly skins = new Map<Drop, ReturnType<ReturnType<typeof molten>['dome']>>(); private readonly flow;
  private readonly tongsM = new T.Matrix4(); private readonly bottleM = { lye: new T.Matrix4(), spirit: new T.Matrix4() }; private readonly bowlM = new T.Matrix4(); private readonly rel = new T.Matrix4();
  private readonly m = new T.Matrix4(); private readonly q = new T.Quaternion(); private readonly dust = { value: [V(), V(), V()] };
  private readonly taper: ReturnType<typeof candle>; private readonly want: { at: T.Vector3; turn: number }[]; private readonly M; private readonly scene: T.Scene;
  readonly coals = COALS;

  constructor(private readonly files: Files, forge: ForgeFiles, private readonly f: ReturnType<typeof finishes>, scene: T.Scene, glass: T.Scene, private readonly walk: Walk, private readonly words: ReturnType<typeof card>, private readonly noise: ReturnType<typeof sound>, private readonly on: () => void, room: T.Texture) {
    const no = new T.Vector2(-1, -1); this.scene = scene; this.M = molten(f);
    this.taper = candle(f, CANDLE); scene.add(this.taper.group);
    const group = (key: string): T.Group => { const g = this.things[key] ??= new T.Group(); g.matrixAutoUpdate = false; if (!g.parent) scene.add(g); return g; };
    const put = (key: string, item: string, mine: T.Vector2, more: Record<string, T.IUniform> = {}, hot = false): T.Group => {
      const g = group(key);
      for (const p of forge.parts) if (p.item === item && p.kind !== 'glass') { const m = new T.Mesh(p.geometry, f.live(p, mine, more, hot ? { HOT: '' } : {}, forge.own)); m.frustumCulled = false; g.add(m); }
      return g;
    };
    this.R = new Arm('R', files, f, scene, new T.Vector2(6, 12)); this.L = new Arm('L', files, f, scene, new T.Vector2(0, 6));
    for (let i = 0; i < this.melt.pots.length; i++) {
      const hot = { value: 16 }, mine = new T.Vector2(12 + i, 13 + i), g = put('pot' + i, 'pot', mine, { hot, seat: { value: .55 } }, true), dome = this.M.dome(i * 3 + 1, mine);
      dome.u.under.value.set(.34, .27, .21); g.add(dome.mesh); this.pots.push({ g, hot, in: dome });
    }
    /* the glass itself, and what stands in it (blown.ts): drawn after the room, which it shows */
    const blow = blower(f, room, COALS, TOP);
    this.glasses = GLASSES.map((at, i) => { const v = blow(TUMBLER, [.20, .085, .13], BLUE, .4); v.mesh.matrix.makeRotationY(i * 2.3).setPosition(at); v.part = v.share(levelOf(this.melt.beakers[i]!) + .0066); v.mesh.name = 'tumbler' + i; glass.add(v.mesh); const c = cast(f, COALS); c.mesh.position.copy(at).y += .0006; c.u.at.value.copy(at); scene.add(c.mesh); return { v, cast: c, struck: 0, sunk: 0 }; });
    this.phials = { lye: blow(BOTTLE, [.62, .22, .36], [.030, .018, .040], .74), spirit: blow(PHIAL, [.62, .22, .36], [.010, .006, .008], .66) }; for (const v of Object.values(this.phials)) glass.add(v.mesh);
    this.water = falling(f, room); glass.add(this.water.mesh);
    put('bowl', 'bowl', new T.Vector2(17, 18)); put('slab', 'slab', no).matrix.makeRotationY(Math.PI / 2 + .05).setPosition(SLAB);
    for (const [i, k] of (['lye', 'spirit'] as const).entries()) put('cork' + i, 'cork', no).matrix.makeRotationZ(1.45).setPosition(FOOT[k].clone().add(V(-.012, .0092, i ? .062 : .068)));
    const bellows = new T.Vector2(20, 21); put('low', 'low', bellows); put('top', 'top', bellows); put('hide', 'hide', bellows);
    put('mosaic', 'mosaic', no).matrix.makeRotationY(-Math.PI / 2).setPosition(MOSAIC);
    this.want = forge.items.mosaic!.want!.map(([x, y, a]) => ({ at: V(x, .0118, -y).applyMatrix4(this.things.mosaic!.matrix), turn: a - Math.PI / 2 }));
    const old = (key: string, item: string, mine: T.Vector2): void => { const g = group(key); for (const p of files.moving) if (p.item === item && p.kind !== 'glass') { const m = new T.Mesh(p.geometry, f.live(p, mine)); m.frustumCulled = false; g.add(m); } };
    old('tongsA', 'tongsA', new T.Vector2(21, 23)); old('tongsB', 'tongsB', new T.Vector2(21, 23));
    this.heaps = Object.fromEntries((['fixed', 'volatile', 'purple'] as const).map((k, i) => {
      old('dish' + i, 'dish', no); this.things['dish' + i]!.matrix.makeRotationY(i * 1.9).setPosition(SAUCER[k]);
      const d = mound(f, DUST[k], k === 'purple' ? .0165 : .0240, k === 'purple' ? .0105 : .0155, 20 + i * 5); d.mesh.position.copy(SAUCER[k]).y += .0044; scene.add(d.mesh);
      return [k, d];
    })) as typeof this.heaps;
    const frit = this.M.dome(41, new T.Vector2(17, 18)); frit.u.size.value.setScalar(.0475); frit.u.high.value = .012; frit.mesh.position.y = .0225; this.things.bowl!.add(frit.mesh);
    this.crumb = this.M.dome(7, new T.Vector2(0, 6)); this.crumb.u.dust.value = 1; this.crumb.u.size.value.setScalar(.0058); this.crumb.u.high.value = .0045; scene.add(this.crumb.mesh);
    this.flow = this.M.stream(true); scene.add(this.flow.mesh);
    this.grains = new Grains(f.flicker, this.dust); scene.add(this.grains.points);
    this.lay(); for (const k of ['lye', 'spirit'] as const) this.bottleM[k].makeRotationY(k === 'lye' ? .6 : 2).setPosition(FOOT[k]);
    this.bowlM.makeScale(.82, .82, .82).setPosition(BOWL);
    for (const k of ['lye', 'spirit'] as const) this.L.wrap(k, ROUNDS[k]); this.L.reach = .50;
    this.list(); this.R.pose('rest', true); this.L.pose('rest', true); this.wr.go((o) => this.restAim(1, o), .001); this.wl.go((o) => this.restAim(-1, o), .001);
  }

  /** the same things as they lie on the hearth with nobody at work: for the hall of that year (hall.ts) */
  static still(files: Files, forge: ForgeFiles, f: ReturnType<typeof finishes>, scene: T.Scene, glass: T.Scene, room: T.Texture): (seconds: number) => void {
    const no = new T.Vector2(-1, -1), M = molten(f), put = (item: string, m: T.Matrix4, from = forge.parts, own: Pick<Files['own'], 'colour' | 'rough' | 'normal'> = forge.own): T.Group => {
      const g = new T.Group(); g.matrixAutoUpdate = false; g.matrix.copy(m); scene.add(g);
      for (const p of from) if (p.item === item && p.kind !== 'glass') g.add(new T.Mesh(p.geometry, f.live(p, no, {}, {}, own)));
      return g;
    }, at = (p: T.Vector3, turn = 0, k = 1): T.Matrix4 => new T.Matrix4().makeRotationY(turn).scale(V(k, k, k)).setPosition(p);
    const heap = (p: T.Vector3, what: keyof typeof DUST, wide: number, high: number, seed: number): void => { const d = M.dome(seed, no); d.u.dust.value = what === 'frit' ? 0 : 1; d.u.dustC.value.copy(DUST[what]); d.u.size.value.setScalar(wide); d.u.high.value = high; d.mesh.position.copy(p); scene.add(d.mesh); };
    STAND.forEach((p, i) => { put('pot', at(p, i * 2.1 + 2.62, POT)); heap(p.clone().add(V(0, .028, 0)), 'frit', .0165, .003, i); });
    /* the glasses, the two phials, the dust and the light of the maker's own table (constructor): one quality wherever they are seen from */
    const blow = blower(f, room, COALS, TOP), set = (v: Vessel, turn: number, p: T.Vector3): void => { v.mesh.matrix.makeRotationY(turn).setPosition(p); v.step(1 / 60); glass.add(v.mesh); };
    GLASSES.forEach((p, i) => { const v = blow(TUMBLER, [.20, .085, .13], BLUE, .4); v.part = v.share(.052); set(v, i * 2.3, p); const c = cast(f, COALS); c.mesh.position.copy(p).y += .0006; c.u.at.value.copy(p); scene.add(c.mesh); });
    set(blow(BOTTLE, [.62, .22, .36], [.030, .018, .040], .74), .6, FOOT.lye); set(blow(PHIAL, [.62, .22, .36], [.010, .006, .008], .66), 2, FOOT.spirit);
    (['lye', 'spirit'] as const).forEach((k, i) => { put('cork', new T.Matrix4().makeRotationZ(1.45).setPosition(FOOT[k].clone().add(V(-.012, .0092, i ? .062 : .068)))); });
    const taper = candle(f, CANDLE); scene.add(taper.group);
    put('bowl', at(BOWL, 0, .82)); heap(BOWL.clone().add(V(0, .0185, 0)), 'frit', .039, .010, 41);
    put('slab', at(SLAB, Math.PI / 2 + .05)); put('mosaic', at(MOSAIC, -Math.PI / 2));
    (['fixed', 'volatile', 'purple'] as const).forEach((k, i) => { put('dish', at(SAUCER[k], i * 1.9), files.moving, files.own); const d = mound(f, DUST[k], k === 'purple' ? .0165 : .0240, k === 'purple' ? .0105 : .0155, 20 + i * 5); d.mesh.position.copy(SAUCER[k]).y += .0044; scene.add(d.mesh); });
    const yaw = at(ROOT, Math.atan2(-WAY.x, -WAY.z), BLOW);
    put('low', yaw); put('top', yaw.clone().multiply(new T.Matrix4().makeRotationX(.06))); put('hide', yaw.clone().multiply(new T.Matrix4().makeScale(1, Math.sin(.06) / Math.sin(.30), 1)));
    return (seconds) => taper.step(seconds);
  }

  // ——— the hand
  private lay(): void { const z = TONGS_AT.back.clone().negate().normalize(), x = new T.Vector3().crossVectors(Y, z).normalize(); this.tongsM.makeBasis(x, new T.Vector3().crossVectors(z, x), z).setPosition(TONGS_AT.tip); }
  /** a way told from the viewer (right, up, towards him), turned with his head */
  private dir(x: number, y: number, z: number): T.Vector3 { return V(-z, y, x).applyAxisAngle(Y, (this.walk.yaw - HEARTH.yaw) * .75); }
  /** the way back along a handle, and the grip's own x, for whichever hand has it: the left hand is the right one in a mirror */
  private back(x: number, y: number, z: number): T.Vector3 { return this.dir(this.lefty ? -x : x, y, z); }
  private side(x: number, y: number, z: number): T.Vector3 { return this.lefty ? this.dir(x, -y, -z) : this.dir(x, y, z); }
  private tool(hold: string, tip: T.Vector3, back: T.Vector3, x: T.Vector3, along: number, out: Aim): void {
    const y = back.clone().normalize(), xx = x.clone().addScaledVector(y, -x.dot(y)).normalize(), z = new T.Vector3().crossVectors(xx, y);
    this.m.makeBasis(xx, y, z).setPosition(tip.clone().addScaledVector(y, along)); this.arm.aimFor(hold, this.m, out);
  }
  /** the way of the tongs from what they hold: pouring, they come in from the side, off the drop */
  private along(roll: number): T.Vector3 { return this.dir(.24 + .46 * Math.min(1, roll), .30, .93).normalize(); }
  private aimTongs(tip: T.Vector3, out: Aim, roll = 0): void {
    const back = this.along(roll); this.tool('tongs', tip, back, this.dir(.95, .10, -.28).applyAxisAngle(back, roll), .290, out);
  }
  private aimPinch(tip: T.Vector3, out: Aim): void { this.tool('pinch', tip, this.back(.34, .80, .50), this.side(.62, -.62, .48), 0, out); }
  /** a bottle by its lip, tipped to the right by `tilt` */
  private bottleAt(k: Bottle, lip: T.Vector3, tilt: number, out: T.Matrix4): T.Matrix4 {
    const lean = this.dir(0, 0, 1).normalize();
    return out.makeRotationFromQuaternion(this.q.setFromAxisAngle(lean, -tilt)).setPosition(lip).multiply(this.m.makeTranslation(0, -TALL[k], 0));
  }
  private readonly gripB = new T.Matrix4();
  /** a bottle is held by its body, from the side the arm comes from; the wrist goes with the tilt */
  private aimBottle(k: Bottle, bottle: T.Matrix4, out: Aim): void {
    this.L.aimRound(k, V(0, WAIST[k], 0).applyMatrix4(bottle), V(0, 1, 0).transformDirection(bottle), this.comes, out);
  }
  /** where the left elbow is when it is easy for it */
  private readonly comes = V();
  /** which way the fist looks round the handle of the bellows */
  static FISTB: [number, number, number] = [-.2, .95, .1];
  private aimBowl(at: T.Vector3, tilt: number, out: Aim): void {
    const lean = this.dir(0, 0, 1).normalize(), side = this.dir(.80, 0, .60).normalize(), rim = side.clone().multiplyScalar(.0555).add(V(0, .036, 0)).applyAxisAngle(lean, tilt);
    this.tool('rim', at.clone().add(rim), side.clone().add(V(0, .10, 0)).applyAxisAngle(lean, tilt), V(0, 1, 0).applyAxisAngle(lean, tilt), 0, out);
  }
  private handle(): T.Vector3 { return ROOT.clone().addScaledVector(WAY, GRIP * Math.cos(this.open)).add(V(0, GRIP * Math.sin(this.open) + .010, 0)); }
  private board(): T.Vector3 { return this.right === 'bellows' ? this.handle() : ROOT.clone().addScaledVector(WAY, GRIP * .34).add(V(0, .035, 0)); }
  private aimBellows(out: Aim): void { this.tool('round', this.handle(), WAY.clone().multiplyScalar(Math.cos(this.open)).add(V(0, Math.sin(this.open), 0)), this.dir(...Smelt.FISTB), 0, out); }
  private restAim(side: 1 | -1, out: Aim): void {
    const w = this.walk, by = w.atTable(), y = V(side * (by ? side < 0 ? .10 : .24 : .16), by ? .15 : .55, by ? .95 : .83).normalize(), up = V(-side * .15, 1, 0); up.addScaledVector(y, -up.dot(y)).normalize();
    const x = up.multiplyScalar(-side), z = new T.Vector3().crossVectors(x, y);
    this.q.setFromRotationMatrix(this.m.makeBasis(x, y, z)); out.turn.copy(new T.Quaternion().setFromAxisAngle(Y, w.yaw)).multiply(this.q);
    if (by) out.at.copy(V(side * .350, 0, -.212)).applyAxisAngle(Y, HEARTH.yaw + (w.yaw - HEARTH.yaw) * .4).add(V(w.body.x, TOP + .0565, w.body.y));
    else out.at.copy(V(side * .27, 0, -.12)).applyAxisAngle(Y, w.yaw).add(V(w.body.x, w.eye.y - .74, w.body.y));
    out.at.y += (by ? .0012 : .010) * Math.sin(this.time * 1.35 + side);
  }
  private go(aim: (o: Aim) => void, secs: number, rise: number, done: () => void, touch: ((speed: number) => void) | null = null, down = 0): void { this.busy = true; this.way.go(aim, secs, rise, () => { this.busy = false; done(); }, touch, down); }
  private rest(): void { const s = this.lefty ? -1 : 1; this.arm.pose('rest'); this.way.heavy = 0; this.way.hold(.17); this.way.go((o) => this.restAim(s, o), 1.05, .045); }
  /** the next doing is the left hand's, or the right one's */
  private use(left: boolean, hold: string): void { this.lefty = left; if (hold === 'lye' || hold === 'spirit') { this.last = -1; this.turning = 0; } this.arm.pose(hold); }
  private say(s: string, secs = 3.6): void { this.lookLine = s; this.lookFor = secs; }
  /** a bare hand comes near and starts back */
  private burnt(at: T.Vector3): void { this.use(false, 'rim'); this.go((o) => this.aimPinch(at.clone().add(V(0, .06, 0)), o), .5, .03, () => { this.shy = 1; this.go((o) => { this.restAim(1, o); o.at.y += .10; }, .24, .06, () => this.rest()); this.say('Жжётся.'); }); }

  // ——— what the hand holds, and how it lets go
  private free(then: () => void): void {
    if (this.busy) return;
    if (this.right === null) { then(); return; }
    if (this.right === 'tongs') {
      if (this.pot) { const p = this.pot; this.setPot(p, 'stone', () => this.free(then)); return; }
      if (this.bit) { const d = this.bit; this.setDrop(d, 'slab', () => this.free(then)); return; }
      this.go((o) => this.aimTongs(TONGS_AT.tip, o), .7, .05, () => { this.right = null; this.lay(); this.after(then); }, () => this.noise.clink(.5, 900));
    } else if (this.right === 'pinch') { const k = this.melt.held!.what; this.go((o) => this.aimPinch(SAUCER[k].clone().add(V(0, .016, 0)), o), .5, .04, () => { this.melt.held = null; this.right = null; this.after(then); });
    } else if (this.right === 'bellows') { this.right = null; this.after(then);
    } else if (this.right === 'drop') { const d = this.bit!; this.setDrop(d, 'slab', () => this.free(then));
    } else { const k = this.right; this.roll = 0; const home = this.bottleAt(k, FOOT[k].clone().add(V(0, TALL[k], 0)), 0, new T.Matrix4()); this.go((o) => this.aimBottle(k, home, o), 1.20, .030, () => { this.settle(k); this.right = null; this.after(then); }, () => this.noise.clink(.25, 700), .022); }
  }
  private after(then: () => void): void { this.rest(); this.busy = false; then(); }
  private tongs(then: () => void): void {
    if (this.right === 'tongs') { then(); return; }
    this.free(() => { this.use(false, 'tongs'); this.go((o) => this.aimTongs(TONGS_AT.tip, o), .7, .05, () => { this.right = 'tongs'; then(); }, () => this.noise.clink(.5, 1700)); });
  }
  private potPlace(p: Pot): T.Vector3 { return p.at === 'coals' ? FIRE[p.spot]!.clone() : STAND[p.spot]!.clone(); }
  private takePot(p: Pot): void {
    this.tongs(() => this.go((o) => this.aimTongs(this.potPlace(p).add(V(0, HOLD, 0)), o), .85, .05, () => {
      this.jaw = .62; this.noise.clink(.25, 1200);
      this.go((o) => this.aimTongs(this.potPlace(p).add(V(0, HOLD, 0)), o), .18, 0, () => { this.hold(this.m.makeRotationY(p.spot * 2.1 + 2.62).setPosition(this.potPlace(p)).scale(V(POT, POT, POT))); this.pot = p; p.at = 'hand'; });
    }));
  }
  /** what is taken keeps its place in the tongs */
  private hold(world: T.Matrix4): void { this.rel.copy(this.tongsM).invert().multiply(world); }
  private setPot(p: Pot, at: 'stone' | 'coals', then?: () => void): void {
    const to = (at === 'coals' ? FIRE : STAND)[p.spot]!; this.roll = 0;
    this.go((o) => this.aimTongs(to.clone().add(V(0, HOLD, 0)), o), .9, .06, () => { p.at = at; this.pot = null; this.jaw = 0; if (at === 'coals') this.flash = .35; this.go((o) => this.aimTongs(to.clone().add(V(-.05, HOLD + .05, .02)), o), .35, 0, () => then?.()); }, () => this.noise.thud(at === 'coals' ? .5 : .3), .012);
  }
  private dropPlace(d: Drop): T.Vector3 { return d.at === 'slab' ? this.spot(d.spot) : d.at === 'coals' ? EMBERS.clone() : d.at === 'set' ? this.want[d.spot]!.at.clone() : V().setFromMatrixPosition(this.R.held('pinch', this.m)); }
  private spot(i: number): T.Vector3 { return SLAB.clone().add(V((i % 2) * .012 - .004, .0162, (i - 1) * .063)); }
  private takeDrop(d: Drop, bare: boolean): void {
    const have = (): void => { this.bit = d; d.at = 'hand'; this.noise.clink(.16, 3400); };
    if (!bare) { this.tongs(() => this.go((o) => this.aimTongs(this.dropPlace(d).add(V(0, .004, 0)), o), .8, .04, () => { this.jaw = .55; have(); })); return; }
    this.free(() => {
      if (d.glass.heat > 62) { this.burnt(this.dropPlace(d)); return; }
      this.use(false, 'pinch'); this.go((o) => this.aimPinch(this.dropPlace(d).add(V(0, .007, 0)), o), .6, .04, () => { this.right = 'drop'; have(); });
    });
  }
  private setDrop(d: Drop, at: 'slab' | 'coals' | 'set', then?: () => void): void {
    const n = at === 'coals' ? 0 : this.melt.room(at); if (n < 0) { this.say(at === 'slab' ? 'На плите больше нет места.' : 'Все места заняты.'); return; }
    const to = at === 'coals' ? EMBERS.clone() : at === 'slab' ? this.spot(n) : this.want[n]!.at.clone(), bare = this.right === 'drop';
    this.go((o) => (bare ? this.aimPinch(to.clone().add(V(0, .007, 0)), o) : this.aimTongs(to.clone().add(V(0, .004, 0)), o)), .8, .05, () => {
      d.at = at; d.spot = n; this.bit = null; this.jaw = 0; this.noise.clink(at === 'coals' ? .1 : .3, at === 'set' ? 1500 : 2600);
      if (bare) { this.right = null; this.rest(); then?.(); } else this.go((o) => this.aimTongs(to.clone().add(V(-.05, .06, .02)), o), .35, 0, () => then?.());
    });
  }
  private takeBottle(k: Bottle): void {
    this.free(() => { this.use(true, k); const at = this.bottleM[k].clone(); this.wl.hold(.10); this.go((o) => this.aimBottle(k, at, o), 1.0, .05, () => { this.hold2(at, k); this.right = k; this.wl.heavy = .8; this.wl.hold(.20); }, () => this.noise.clink(.12, 900)); });
  }
  private hold2(world: T.Matrix4, k: Bottle): void { this.gripB.copy(this.L.held(k, this.m)).invert().multiply(world); }
  /** set down, it stands upright where it was */
  private settle(k: Bottle): void { this.bottleM[k].makeRotationY(k === 'lye' ? .6 : 2).setPosition(FOOT[k]); }
  private takePinch(k: Pinch): void { this.free(() => { this.use(true, 'pinch'); this.go((o) => this.aimPinch(SAUCER[k].clone().add(V(0, .012, 0)), o), .6, .04, () => { this.melt.take(k); this.right = 'pinch'; this.crumb.u.dustC.value.copy(DUST[k]); }, () => this.noise.scrape(.10)); }); }
  private sprinkle(p: Pot): void {
    if (p.at === 'hand') return;
    const at = this.potPlace(p).add(V(0, LIP + .030, 0));
    this.go((o) => this.aimPinch(at, o), .7, .05, () => { this.sifting = .9; this.busy = true; this.onto = p.spot; });
  }
  /** a pot poured out gets its frit again: the bowl goes over it and back */
  private refill(p: Pot): void {
    this.free(() => { this.use(false, 'rim'); this.go((o) => this.aimBowl(BOWL, 0, o), .8, .05, () => { this.bowling = 1; this.onto = p.spot; const over = this.potPlace(p).add(V(0, LIP + .052, .062)); this.go((o) => this.aimBowl(over, 0, o), .8, .05, () => { this.bowling = 2; this.sifting = 1.5; this.busy = true; }); }); });
  }

  // ——— what may be pressed
  private list(): void {
    const m = this.melt, add = (x: Target): void => { this.targets.push(x); }, bare = (): boolean => this.right === null || this.right === 'bellows';
    /** a clear drop with gold in it wants the fire again, not the fingers */
    const fires = (d: Drop): boolean => name(d.glass) === 'clear' && d.glass.in.purple > .5;
    const tongs = (): boolean => this.right === 'tongs' && !this.pot && !this.bit;
    for (const [i, p] of m.pots.entries()) add({ id: 'pot' + i, r: .036, at: () => this.potPlace(p).add(V(0, .030, 0)), say: () => {
      if (p.at === 'hand') return null;
      const c = p.glass.in, all = c.fixed + c.volatile + c.purple, what = p.left === 0 ? 'пустой тигель' : p.at === 'coals' ? p.glass.runs ? 'стекло течёт' : 'тигель в огне' : all < .5 ? 'тигель с белой фриттой' : c.purple > .5 && c.fixed + c.volatile < .5 ? 'фритта с пурпуром' : c.fixed > 0 && c.volatile > 0 ? 'фритта, два осадка' : c.volatile > 0 ? 'фритта с осадком № 5' : 'фритта с осадком № 65';
      if (this.right === 'pinch') return p.left < 1 ? [what, ''] : [what, 'всыпать'];
      if (this.pot || this.bit || this.right === 'lye' || this.right === 'spirit') return null;
      return [what, p.left === 0 && p.at === 'stone' ? 'насыпать фритты' : 'взять щипцами'];
    }, act: () => { if (this.right === 'pinch') { if (p.left === 1) this.sprinkle(p); } else if (p.left === 0 && p.at === 'stone') this.refill(p); else this.takePot(p); } });
    for (const k of ['fixed', 'volatile', 'purple'] as const) add({ id: k, r: .036, at: () => SAUCER[k].clone().add(V(0, .010, 0)), say: () => this.right === 'pinch' ? m.held?.what === k ? [PINCHES[k][0], 'ссыпать назад'] : null : bare() || tongs() ? PINCHES[k] : null, act: () => { if (this.right === 'pinch') this.free(() => undefined); else this.takePinch(k); } });
    for (const k of ['lye', 'spirit'] as const) add({ id: k, r: .040, at: () => (this.right === k ? FOOT[k] : V().setFromMatrixPosition(this.bottleM[k])).clone().add(V(0, .085, 0)), say: () => this.right === k ? ['', 'поставить'] : bare() || tongs() ? k === 'lye' ? ['щёлок', 'взять'] : ['нашатырный спирт', 'взять'] : null, act: () => { if (this.right === k) this.free(() => undefined); else this.takeBottle(k); } });
    for (const [i, at] of GLASSES.entries()) add({ id: 'glass' + i, r: .046, hold: true, at: () => at.clone().add(V(0, .055, 0)), say: () => {
      const b = m.beakers[i]!, what = b.poured === 0 ? 'раствор медного купороса' : b.fallen > .3 ? b.dissolved > .6 ? 'осадок растворился' : 'осадок с медью' : 'раствор мутнеет';
      return this.right === 'lye' || this.right === 'spirit' ? [what, b.takes(this.right === 'lye' ? 'fixed' : 'volatile') ? 'держите, чтобы лить' : b.poured < FULL ? 'щёлока уже довольно' : 'полон'] : this.right === 'pinch' ? null : [what, ''];
    }, act: () => undefined });
    /* taken where they are seen from the seat, by the boards: their handle is out of the picture until the head turns to it */
    add({ id: 'bellows', r: .085, hold: true, ring: () => this.board(), at: () => this.board(), say: () => this.right === 'pinch' || this.right === 'drop' || this.right === 'lye' || this.right === 'spirit' ? null : ['мехи', this.pot || this.bit ? '' : 'держите, чтобы качать'], act: () => { if (this.pot || this.bit || this.right === 'bellows') return; this.free(() => { this.use(false, 'round'); this.go((o) => this.aimBellows(o), .55, .04, () => { this.right = 'bellows'; this.phase = 0; }); }); } });
    add({ id: 'coals', r: .13, at: () => P(.38, .06, .60), say: () => this.pot ? ['угли', 'поставить в огонь'] : this.bit ? ['угли', this.right === 'drop' ? 'рукой не подойти' : 'вернуть в огонь'] : null, act: () => { if (this.pot) this.setPot(this.pot, 'coals'); else if (this.bit && this.right === 'tongs') { if (!m.drops.some((d) => d.at === 'coals')) this.setDrop(this.bit, 'coals'); } else if (this.bit) { this.shy = 1; this.say('К углям голой рукой не подойти. Возьмите каплю щипцами.'); } } });
    add({ id: 'slab', r: .075, hold: true, at: () => SLAB.clone().add(V(0, .016, 0)), say: () => this.pot ? [this.pot.left ? 'мраморная плита' : 'горшок', !this.pot.left ? 'пуст, поставьте на камень' : this.pot.glass.runs ? m.room('slab') < 0 && this.pouring === null ? 'занята' : 'держите, чтобы лить' : this.pot.left < 1 ? 'в горшке остыло' : 'ещё не течёт'] : this.bit ? ['мраморная плита', 'положить'] : null, act: () => { if (this.bit && !this.pot) this.setDrop(this.bit, 'slab'); } });
    add({ id: 'stand', r: .060, at: () => (this.pot ? STAND[this.pot.spot]! : STAND[1]!).clone().add(V(0, .02, 0)), say: () => this.pot ? ['камень очага', 'поставить'] : null, act: () => { if (this.pot) this.setPot(this.pot, 'stone'); } });
    for (let i = 0; i < SPOTS * 2 + 2; i++) { const it = (): Drop | undefined => m.drops[i]; add({ id: 'drop' + i, r: .024, at: () => { const d = it(); return d && d.at !== 'hand' ? this.dropPlace(d).add(V(0, .004, 0)) : V(0, -9, 0); }, say: () => {
      const d = it(); if (!d || d.at === 'hand' || this.pot || this.bit || !(bare() || tongs())) return null;
      const hot = d.glass.heat > 62; return [d.glass.heat > 420 ? 'капля стекла' : called(d), d.size < .999 && hot ? '' : tongs() || d.at === 'coals' || hot || fires(d) ? 'взять щипцами' : 'взять'];
    }, act: () => { const d = it(); if (d) this.takeDrop(d, !(tongs() || d.at === 'coals' || d.glass.heat > 62 || fires(d))); } }); }
    add({ id: 'mosaic', r: .10, at: () => MOSAIC.clone().add(V(0, .012, 0)), say: () => this.shine > 0 ? null : this.bit ? ['мозаика', this.bit.glass.heat > 120 ? 'капля ещё горяча' : 'вставить своё стекло'] : this.right === null ? ['мозаика', m.done ? '' : `не хватает ${m.set.length === 2 ? 'одного лепестка' : m.set.length === 1 ? 'двух лепестков' : 'трёх лепестков'}`] : null, act: () => { if (this.bit && this.bit.glass.heat <= 120) this.setDrop(this.bit, 'set'); } });
    add({ id: 'tongs', r: .055, at: () => TONGS_AT.tip.clone().addScaledVector(TONGS_AT.back, .22), say: () => this.right === 'tongs' ? this.pot || this.bit ? null : ['', 'положить щипцы'] : bare() ? ['щипцы', 'взять'] : null, act: () => { if (this.right === 'tongs') this.free(() => undefined); else this.tongs(() => undefined); } });
    const see = (id: string, at: T.Vector3, r: number, what: string, line: string): void => add({ id, r, far: true, at: () => at, say: () => this.right && this.right !== 'bellows' ? null : [what, 'рассмотреть'], act: () => this.say(line, 5) });
    see('frit', BOWL.clone().add(V(0, .02, 0)), .05, 'белая фритта', 'Стекло из белого песка и поташа, истолчённое в порошок. Цвет ему даёт щепоть соединения металла.');
    see('furnace', V(3.21, 1.35, -4.0), .42, 'ветряная печь', 'Тяга сама раздувает жар. Здесь плавили стекло.');
    see('athanor', V(3.76, 1.6, -3.0), .4, 'атанор', 'Уголь сыплется сверху сам, и печь держит ровный жар долго.');
    see('coalbox', V(2.56, .6, .66), .6, 'древесный уголь', 'Горит почти без пламени и дыма, но даёт угарный газ: без тяги нельзя.');
    see('table', V(-.1, .9, -1.0), .7, 'стол у окна', 'Точные весы держали подальше от огня. Через четыре года здесь будет другой опыт.');
    see('shelf', V(.95, 1.75, -7.75), .9, 'полки с посудой', 'Стекло трескалось от жара, запас держали большой.');
    see('barrel', V(8.52, .5, -3.05), .4, 'бочка с водой', 'На случай пожара и для холодильника реторты.');
    study((id, at, r, what, line, when, go) => add({ id, r, far: true, at: () => at, mark: over(id, at), say: () => this.right && this.right !== 'bellows' || when && !when() ? null : [what, go?.[0] ?? 'рассмотреть'], act: go?.[1] ?? (() => this.say(line, 5)) }), this.walk, this.files.places.books, this.words.leave);
  }
  find(id: string): Target | undefined { return this.targets.find((x) => x.id === id); }
  pick(ray: T.Ray): Target | null { this.ray.copy(ray); return Bench.nearest(this.targets, ray, this.over); }
  press(x: Target): void {
    this.pressed = true; this.tried = 0;
    if (this.busy) return;
    const c = x.at(), w = this.walk, d = Math.hypot(c.x - w.body.x, c.z - w.body.y);
    if (x.far ? d < 3.2 : w.atTable()) { x.act(); return; }
    if (x.far) { const k = Math.max(0, 1 - 1.5 / d); w.walkTo(w.body.x + (c.x - w.body.x) * k, w.body.y + (c.z - w.body.y) * k, c); } else w.walkTo(HEARTH.x, HEARTH.z, 'desk');
    this.pending = () => x.act();
  }
  release(): void { this.pressed = false; }
  home(): void { this.pending = null; this.walk.lean(-1); this.walk.walkTo(HEARTH.x, HEARTH.z, 'desk'); }
  drop(): void { this.free(() => undefined); }
  /** the pointer carries what is poured, and does not turn the head */
  get pours(): boolean { return (this.right === 'lye' || this.right === 'spirit' || !!this.pot) && this.walk.atTable(); }
  /** the first doings show themselves, until the first drop lies on the marble */
  /** a line is being said of a thing one looked at */
  get telling(): boolean { return this.lookFor > 0; }
  cue(): Target | null {
    const m = this.melt, b = m.beakers[0]!, p = this.pot ?? m.pots.find((x) => x.at === 'coals') ?? m.pots.find((x) => x.glass.in.fixed + x.glass.in.volatile + x.glass.in.purple > 0);
    if (this.busy || m.drops.length) return null;
    const id = b.poured < .8 ? this.right === 'lye' ? 'glass0' : 'lye' : this.right === 'lye' && !p ? 'lye' : !p ? this.right === 'pinch' ? 'pot0' : b.settled > .25 ? 'fixed' : null
      : this.pot ? this.pot.glass.runs ? 'slab' : 'coals' : p.at === 'coals' ? p.glass.runs ? 'pot' + p.spot : this.melt.forge.heat < 1120 && this.right !== 'bellows' ? 'bellows' : null : 'pot' + p.spot;
    return id ? this.find(id) ?? null : null;
  }

  // ——— every frame
  private carry(high: number): T.Vector3 {
    const o = this.ray.origin, d = this.ray.direction, w = this.walk, t = d.y < -.02 ? (TOP + high - o.y) / d.y : 9, p = o.clone().addScaledVector(d, Math.min(t, 1.15));
    if (!w.atTable()) p.copy(V(.13, -.36, -.52).applyAxisAngle(Y, w.yaw)).add(w.eye);
    if (this.over && !this.over.far && w.atTable()) p.lerp(this.over.at().setY(TOP + high), .8);
    p.x = Math.max(p.x, HEARTH.x + .20); p.y = Math.max(p.y, TOP + .03);
    return this.aimed.copy(p).clone();
  }
  step(dt: number, t: number, ray: T.Ray): void {
    this.time = t; this.ray.copy(ray); this.flash *= Math.exp(-dt * 2.4); this.shy = Math.max(0, this.shy - dt * 2);
    const m = this.melt, w = this.walk, over = !this.pressed ? '' : this.right === 'bellows' ? 'bellows' : this.over?.id ?? ''; /* the head goes to the bellows, and they off the pointer: what is held is pumped all the same */
    if (this.pending && w.moving < .12 && !w.going) { const p = this.pending; this.pending = null; if (w.reached) p(); }
    /* the bellows: down and up while the button is held; the coals do not cool between two strokes */
    let blow = 0;
    if (this.right === 'bellows') {
      if (over === 'bellows') this.pumping = .5; else this.pumping -= dt;
      if (this.pumping > 0) {
        const was = this.phase; this.phase = (this.phase + dt / 1.15) % 1;
        const down = this.phase < .42, k = down ? this.phase / .42 : 1 - (this.phase - .42) / .58; this.open = .34 - .29 * k * k * (3 - 2 * k);
        if (this.phase < was) this.noise.breathe(.5);
        blow = down ? 1 : .72;
      } else if (this.pumping < -.7) { this.right = null; this.rest(); } else this.wr.follow((o) => this.aimBellows(o));
      if (this.right === 'bellows') this.wr.follow((o) => this.aimBellows(o));
    } else this.open += (.06 - this.open) * (1 - Math.exp(-dt * 1.6));
    /* the head goes with the arm to the bellows */
    if (this.right === 'bellows' && this.pumping > 0) this.headed = 1.6; else this.headed = Math.max(0, this.headed - dt);
    if (this.headed > 0 && !w.going) { const e = 1 - Math.exp(-dt * 2.4), to = this.right === 'bellows' ? 1 : 0; w.yaw += (HEARTH.yaw - .24 * to - w.yaw) * e; w.pitch += (HEARTH.pitch - .05 * to - w.pitch) * e; }
    this.blowing += (blow - this.blowing) * (1 - Math.exp(-dt * 4));
    m.step(dt, blow);
    const white = Math.min(1, Math.max(0, (m.forge.heat - 740) / 480)); this.f.blow.value = white; this.noise.draught(this.blowing * .75 + white * .25);
    if (blow > 0 && Math.random() < dt * 14 * white) this.spark();

    if (!this.busy) {
      if (this.right === 'lye' || this.right === 'spirit') this.bottle(dt, this.right, over);
      else if (this.right === 'tongs') this.potOver(dt, over);
      else if (this.right === 'pinch') this.way.follow((o) => this.aimPinch(this.carry(.085), o));
      else if (this.right === 'drop') this.way.follow((o) => this.aimPinch(this.carry(.07), o));
    } else if (this.sifting > 0) this.sift(dt);
    if (this.pouring !== null && (over !== 'slab' || !this.pot)) { this.pouring = null; this.stare = 3.2; }
    if (!this.pot || this.pouring === null) this.flow.mesh.visible = false;
    /* the head stays over the drop while it turns from fire to glass, and comes back by itself */
    if (this.stare > 0) { const d = m.drops[m.drops.length - 1]; if (d && d.at === 'slab' && d.glass.heat > 120) this.stare = 2.4; this.stare -= dt; if (this.stare <= 0) w.lean(-1); }
    /* the end: the eyes go down to the mosaic, and light falls on the three pieces the viewer has made */
    if (this.shine > 0) { this.shine -= dt; if (this.right && !this.busy) this.free(() => undefined); this.walk.heed(MOSAIC.clone().add(V(.02, .012, 0)), 1, .27); if (this.shine <= 0) this.walk.lean(-.35); }
    { const u = this.f.lamp.value, to = this.told ? 1.5 : 0; u.set(MOSAIC.x, MOSAIC.y + .05, MOSAIC.z, u.w + (to - u.w) * (1 - Math.exp(-dt * 1.1))); }
    w.aside = this.lefty && this.roll > .2 ? .27 : 0;
    this.wr.most = this.wl.most = 1.8; this.wr.step(dt); this.wl.step(dt);
    this.taper.step(this.time); this.arms(dt); this.place(); this.flowing(dt); this.grains.step(dt, (x, _z, y) => (y > TOP - .02 && x > 2.56 ? TOP : 0)); this.story(dt);
  }
  private spark(): void { this.dust.value.forEach((v) => v.set(.9, .5, .2)); const a = Math.random() * 6.28, r = .16 * Math.sqrt(Math.random()); this.grains.drop(COALS.clone().add(V(Math.cos(a) * r, .03, Math.sin(a) * r)), .004, 0, 1300, TOP, false, V((Math.random() - .5) * .4, .7 + Math.random() * .8, (Math.random() - .5) * .4)); }
  private bottle(dt: number, k: Bottle, over: string): void {
    const i = over.startsWith('glass') ? Number(over[5]) : -1, b = i >= 0 ? this.melt.beakers[i]! : null, go = !!b && b.takes(k === 'lye' ? 'fixed' : 'volatile'), v = this.phials[k];
    /* it is tipped until the liquid comes to the lip, and a little more; the fuller it is, the sooner */
    const far = go ? Math.max(-2.4, Math.min(1.5, (.0030 - v.over) * 60 - 0)) : -5.2 * this.roll, brisk = go ? 7 : 9;
    this.turning += (far - this.turning) * (1 - Math.exp(-dt * brisk)); this.roll = Math.max(0, Math.min(1.75, this.roll + this.turning * dt)); if (this.roll === 0) this.turning = Math.max(0, this.turning);
    const g = go ? i : this.roll > .22 && this.last >= 0 ? this.last : -1; if (go) this.last = i;
    const lip = g >= 0 ? this.lipOver(k, g) : this.carry(.19);
    this.way.follow((o) => this.aimBottle(k, this.bottleAt(k, lip, this.roll, new T.Matrix4()), o));
    if (go && b) { this.walk.heed(GLASSES[i]!.clone().add(V(-.01, .085, -.035)), .93, .43); this.stare = 1.6; }
  }
  private last = -1;
  /** where the lip is held so that the stream from its lowest point falls into the middle of the glass */
  private lipOver(k: Bottle, i: number): T.Vector3 {
    const right = this.dir(1, 0, 0).setY(0).normalize();
    return GLASSES[i]!.clone().add(V(0, .188, 0)).addScaledVector(right, -.019 - MOUTH[k] * Math.cos(this.roll)).add(V(0, MOUTH[k] * Math.sin(this.roll), 0));
  }
  /** the liquids, every moment: how much runs, where it falls, what it does there */
  private flowing(dt: number): void {
    const k = this.right === 'lye' || this.right === 'spirit' ? this.right : null, v = k ? this.phials[k] : null, m = this.melt;
    for (const x of Object.values(this.phials)) x.step(dt);
    const runs = v && k ? Math.min(1.25, Math.pow(Math.max(0, v.over) / .0034, 1.5)) : 0, w = this.water, u = w.u; let into = -1;
    this.running += (runs - this.running) * (1 - Math.exp(-dt * 16));
    if (v && k && runs > .02) {
      /* it leaves the lip the way the bottle leans, not faster than it can */
      const way = V(0, 1, 0).transformDirection(this.bottleM[k]).setY(0).normalize(); u.a.value.copy(v.mouth); u.v0.value.copy(way.multiplyScalar(.10 + .09 * this.running)).add(V(0, -.05, 0)); u.wide.value = .0036 * Math.sqrt(Math.max(.12, this.running));
      if (!w.mesh.visible) { u.from.value = 0; u.to.value = .004; w.mesh.visible = true; }
      this.tail = 0; u.from.value = 0;
    } else if (w.mesh.visible) this.tail += dt;
    if (w.mesh.visible) {
      const a = u.a.value, i = GLASSES.reduce((n, p, j) => Math.hypot(p.x - a.x, p.z - a.z) < Math.hypot(GLASSES[n]!.x - a.x, GLASSES[n]!.z - a.z) ? j : n, 0), at = GLASSES[i]!, b = m.beakers[i]!, level = at.y + .0066 + levelOf(b), T0 = w.fall(a.y - level), hit = a.clone().addScaledVector(u.v0.value, T0);
      u.from.value = this.tail; u.to.value = Math.min(T0, u.to.value + dt);
      const down = u.to.value >= T0 - 1e-4 && Math.hypot(hit.x - at.x, hit.z - at.z) < .030;
      if (this.tail > T0) w.mesh.visible = false;
      else if (down) {
        into = i; const g = this.glasses[i]!, inv = g.v.mesh.matrix.clone().invert(), p = hit.clone().setY(level).applyMatrix4(inv).multiplyScalar(100), s = u.v0.value.clone().add(V(0, -9.81 * T0, 0)).negate().transformDirection(inv);
        (g.v.u.strike!.value as T.Vector2).set(p.x, p.z); (g.v.u.flow!.value as T.Vector4).set(p.x, p.y, p.z, u.wide.value * 100 * .55); (g.v.u.falls!.value as T.Vector4).set(s.x, s.y, s.z, 0);
        const share = dt / (k === 'spirit' ? 2.8 : 4.2) * this.running;
        if (k && b.takes(k === 'lye' ? 'fixed' : 'volatile')) { b.pour(k === 'lye' ? 'fixed' : 'volatile', share); v!.part = Math.max(.2, v!.part - share * .085); }
        g.struck = Math.min(1, g.struck + dt * 6); this.noise.trickle(dt);
      }
    }
    for (const [i, g] of this.glasses.entries()) {
      const b = m.beakers[i]!, x = g.v.u;
      if (into !== i) { g.struck *= Math.exp(-dt * 1.3); (x.flow!.value as T.Vector4).w = 0; }
      const ripe = x.ripple!.value as number; x.ripple!.value = ripe + ((into === i ? 1 : 0) - ripe) * (1 - Math.exp(-dt * (into === i ? 9 : 2.2)));
      g.sunk += dt * (.34 * (1 - b.settled) + .02); x.sunk!.value = g.sunk; x.fresh!.value = g.struck; x.fallen!.value = b.mud; x.settled!.value = b.settled;
      const deep = Math.max(0, b.blue - 1); (x.takes!.value as T.Vector3).set(BLUE[0] * b.blue + .3 * deep, BLUE[1] * b.blue + .5 * deep, BLUE[2] * b.blue); (g.cast.u.takes.value as T.Vector3).copy(x.takes!.value as T.Vector3); g.cast.u.cloudy.value = b.mud;
      (x.sediment!.value as T.Vector3).copy(b.kind === 'volatile' ? DUST.volatile : DUST.fixed);
      g.v.part = g.v.share(levelOf(b) + .0066); g.v.step(dt);
    }
  }
  private potOver(dt: number, over: string): void {
    const p = this.pot;
    if (!p) { this.wr.follow((o) => this.aimTongs(this.carry(this.bit ? .10 : .11), o)); return; }
    const m = this.melt;
    if (over === 'slab') {
      if (this.pouring === null && p.glass.runs && p.left > 0 && !this.wr.busy) { const n = m.room('slab'); if (n < 0) { if (!this.tried++) this.say('На плите больше нет места. Уберите каплю.'); } else this.pouring = n; }
      if (this.pouring === null && !p.glass.runs && p.left > 0 && !this.tried++) this.say(p.glass.melt > .3 ? 'Густо, не течёт. Нужно больше жара.' : 'Это ещё порошок. Ему нужен огонь.');
    }
    const n = this.pouring, on = n !== null;
    this.roll += ((on ? 1.86 : 0) - this.roll) * (1 - Math.exp(-dt * (on ? 2.6 : 5)));
    if (on) {
      const back = this.along(this.roll), side = new T.Vector3().crossVectors(back, Y).normalize(), up = new T.Vector3().crossVectors(side, back).normalize(), c = Math.cos(this.roll), s = Math.sin(this.roll);
      const lip = up.clone().multiplyScalar(LIP - HOLD).addScaledVector(side, WIDE), turned = lip.clone().multiplyScalar(c).addScaledVector(new T.Vector3().crossVectors(back, lip), s).addScaledVector(back, back.dot(lip) * (1 - c)), at = this.spot(n!);
      this.wr.follow((o) => this.aimTongs(at.clone().add(V(0, .050, 0)).sub(turned), o, this.roll)); this.walk.heed(at.clone().add(V(0, .01, 0)), .82); this.stare = 3.2;
      if (this.roll > 1.45 && p.glass.runs && p.left > 0) {
        const pm = this.things['pot' + p.spot]!.matrix, inv = pm.clone().invert(), low = V(0, -1, 0).transformDirection(inv), r = Math.hypot(low.x, low.z) || 1, from = V(low.x / r * .0318, .0850, low.z / r * .0318).applyMatrix4(pm);
        const was = p.left, d = m.pour(p, n!, dt / 1.9); if (was === 1) this.noise.thud(.16);
        this.flow.mesh.visible = true; this.flow.u.a.value.copy(from); this.flow.u.b.value.copy(at).y += .004; this.flow.u.heat.value = p.glass.heat + 40; this.flow.u.wide.value.set(.0052, .0026).multiplyScalar(.6 + .4 * Math.min(1, p.left * 3)); void d;
        if (p.left === 0) this.pouring = null;
      } else this.flow.mesh.visible = false;
    } else { /* while the drop is looked at, the pot stands off to the side of it */
      const d = this.stare > 0 || this.asking ? m.drops[m.drops.length - 1] : undefined, by = d?.at === 'slab' ? this.spot(d.spot).add(V(-.03, .10, .21)) : this.carry(.15);
      this.wr.follow((o) => this.aimTongs(by, o, this.roll));
    }
  }
  private sift(dt: number): void {
    const p = this.melt.pots[this.onto]!, bowl = this.bowling === 2, c = bowl ? DUST.frit : DUST[this.melt.held?.what ?? 'fixed']; this.dust.value.forEach((v) => v.copy(c));
    const to = this.potPlace(p).add(V(0, LIP + .052, .062)), k = bowl ? Math.min(1, (1.5 - this.sifting) / .5) : 0;
    if (bowl) this.wr.follow((o) => this.aimBowl(to, .95 * k, o));
    this.sifting -= dt; this.crumbs += dt * (bowl ? k > .8 ? 700 : 0 : 260);
    const from = bowl ? V(0, .046, -.0700).applyMatrix4(this.bowlM) : V().setFromMatrixPosition(this.L.held('pinch', this.m)).add(V(0, -.004, 0)); if (bowl) { const l = this.potPlace(p); from.set(l.x, l.y + LIP + .05, l.z); }
    for (; this.crumbs > 1; this.crumbs--) this.grains.drop(from, bowl ? .0065 : .0035, 0, 16, this.potPlace(p).y + .022, false);
    if (Math.random() < dt * 9) this.noise.pour(.03);
    if (this.sifting > 0) return;
    this.busy = false;
    if (bowl) { this.melt.refill(p); this.go((o) => this.aimBowl(BOWL, 0, o), .8, .05, () => { this.bowling = 0; this.rest(); }, () => this.noise.clink(.2, 600), .012); } else { this.melt.sprinkle(p); this.right = null; this.rest(); }
  }
  private arms(dt: number): void {
    const w = this.walk, side = (s: 1 | -1): T.Vector3 => (s < 0 ? V(-.215 - .07 * this.wide - w.past, -.32 - .05 * this.wide, .09 + .05 * this.wide) : V(.235 - w.past, -.31, .10)).applyAxisAngle(Y, w.yaw).add(w.eye), /* the head goes aside, the shoulders stay */ /* pouring, the elbow rises to the side, as an arm turned palm down has it */
      out = this.wide += (Math.min(1, this.lefty ? this.roll : 0) - this.wide) * (1 - Math.exp(-dt * 4)), pole = (s: 1 | -1): T.Vector3 => V(s * (.62 + (s < 0 ? 1.6 * out : 0)), -.90 + (s < 0 ? .95 * out : 0), .10).applyAxisAngle(Y, w.yaw);
    this.R.set(this.wr.now, side(1), pole(1), dt, this.wr.near); this.L.set(this.wl.now, side(-1), pole(-1), dt, this.wl.near); this.comes.copy(side(-1)).addScaledVector(this.L.lean, .8).add(V(-.10, -.02, 0).applyAxisAngle(Y, w.yaw));
    const l = this.R.lean.lengthSq() > this.L.lean.lengthSq() ? this.R.lean : this.L.lean;
    w.pull.lerp(V(w.pull.x * .306 + l.x, Math.min(0, l.y) * .4, w.pull.z * .306 + l.z).clampLength(0, .34), 1 - Math.exp(-dt * 6));
  }
  private readonly ball = (i: number, p: T.Vector3 | null, r = 0): void => { this.f.balls.value[i]!.set(p?.x ?? 0, p?.y ?? 0, p?.z ?? 0, p ? r : 0); };
  private shut = 0; private wide = 0; private headed = 0; private shine = 0;
  private place(): void {
    const th = this.things, m = this.melt, set = (g: T.Group, x: T.Matrix4): void => { g.matrix.copy(x); g.matrixWorldNeedsUpdate = true; };
    if (this.right === 'tongs') this.R.held('tongs', this.tongsM).multiply(TONGS_FIT);
    this.shut += (this.jaw - this.shut) * .22;
    for (const [k, s] of [['tongsA', -1], ['tongsB', 1]] as const) set(th[k]!, new T.Matrix4().copy(this.tongsM).multiply(this.m.makeRotationY(-s * this.shut * .082).setPosition(0, 0, -.352)));
    if (this.right === 'lye' || this.right === 'spirit') this.L.held(this.right, this.bottleM[this.right]).multiply(this.gripB);
    for (const k of ['lye', 'spirit'] as const) this.phials[k].mesh.matrix.copy(this.bottleM[k]);
    if (this.bowling) { /* by its rim, as it was taken */ const g = this.R.held('rim', this.m), y = V(1, 0, 0).transformDirection(g), back = V(0, 1, 0).transformDirection(g); back.addScaledVector(y, -back.dot(y)).normalize(); const at = V().setFromMatrixPosition(g).addScaledVector(back, -.0555).addScaledVector(y, -.036); this.bowlM.makeBasis(new T.Vector3().crossVectors(y, back), y, back).scale(V(.82, .82, .82)).setPosition(at); }
    else this.bowlM.makeScale(.82, .82, .82).setPosition(BOWL);
    set(th.bowl!, this.bowlM);
    /* the bellows about the root of their pipe */
    const yaw = this.m.makeRotationY(Math.atan2(-WAY.x, -WAY.z)).setPosition(ROOT).multiply(new T.Matrix4().makeScale(BLOW, BLOW, BLOW)).clone();
    set(th.low!, yaw); set(th.top!, yaw.clone().multiply(this.m.makeRotationX(this.open))); set(th.hide!, yaw.clone().multiply(this.m.makeScale(1, Math.sin(this.open) / Math.sin(.30), 1)));
    for (const [i, p] of m.pots.entries()) {
      const v = this.pots[i]!, x = p.at === 'hand' && this.pot === p ? this.m.multiplyMatrices(this.tongsM, this.rel) : this.m.makeRotationY(i * 2.1 + 2.62).setPosition(this.potPlace(p));
      set(v.g, p.at === 'hand' ? x : x.scale(V(POT, POT, POT))); v.hot.value = p.at === 'coals' ? p.glass.heat * .92 : p.glass.heat;
      /* powder stands higher than the glass it becomes */
      const h = (.0085 + (.0300 - .0135 * p.glass.melt) * (.25 + .75 * p.left)); v.in.mesh.visible = p.left > 0; v.in.mesh.position.y = h - .0045;
      v.in.u.size.value.setScalar(.0165 + (h - .0105) * .175 + .0006); v.in.u.high.value = .0045 * (1 - .45 * p.glass.melt); v.in.of(p.glass); v.in.u.deep.value = 9 * p.left;
    }
    this.crumb.mesh.visible = this.right === 'pinch' && this.sifting < .45 && (this.sifting > 0 || !!m.held);
    if (this.crumb.mesh.visible) this.crumb.mesh.position.setFromMatrixPosition(this.L.held('pinch', this.m)).y -= .0035;
    for (const [d, s] of this.skins) if (!m.drops.includes(d)) { this.scene.remove(s.mesh); (s.mesh.material as T.Material).dispose(); this.skins.delete(d); }
    for (const d of m.drops) {
      let s = this.skins.get(d); if (!s) { s = this.M.dome(Math.random() * 40, new T.Vector2(24, 25)); s.mesh.matrixAutoUpdate = false; this.skins.set(d, s); this.scene.add(s.mesh); }
      const k = Math.cbrt(Math.max(.02, d.size)), home = d.at === 'set'; s.of(d.glass);
      s.u.square.value += ((home ? 1 : 0) - s.u.square.value) * .2; s.u.size.value.set(home ? .0128 : .0205 * k, home ? .0088 : .0205 * k); s.u.high.value = home ? .0060 : .0076 * k; s.u.deep.value = home ? 4.5 : 0;
      s.u.under.value.set(...(d.at === 'coals' ? [.10, .06, .04] : d.at === 'set' ? [.66, .62, .55] : d.at === 'hand' ? [.40, .38, .35] : [.72, .71, .67]) as [number, number, number]);
      const p = this.right === 'tongs' && this.bit === d ? V().setFromMatrixPosition(this.tongsM).add(V(0, -.004, 0)) : d.at === 'hand' ? this.dropPlace(d).add(V(0, -.006, 0)) : this.dropPlace(d);
      s.mesh.matrix.makeRotationY(home ? this.want[d.spot]!.turn : d.spot * 1.3).setPosition(p); s.mesh.matrixWorldNeedsUpdate = true;
    }
    this.f.balls.value.forEach((b, i) => { if (i < 6) b.copy(this.L.balls[i]!); else if (i < 12) b.copy(this.R.balls[i - 6]!); });
    for (let i = 0; i < 3; i++) this.ball(12 + i, V(0, .042, 0).applyMatrix4(th['pot' + i]!.matrix), .0205);
    GLASSES.forEach((g, i) => this.ball(15 + i, g.clone().add(V(0, .035, 0)), .026)); this.ball(17, V(0, .022, 0).applyMatrix4(this.bowlM), .045);
    this.ball(18, V(0, .05, 0).applyMatrix4(this.bottleM.lye), .040); this.ball(19, V(0, .04, 0).applyMatrix4(this.bottleM.spirit), .034); this.ball(20, ROOT.clone().addScaledVector(WAY, .15), .062);
    this.ball(21, V(0, 0, -.12).applyMatrix4(this.tongsM), .014); this.ball(22, V(0, 0, -.24).applyMatrix4(this.tongsM), .014); this.ball(23, null); this.ball(24, this.bit ? V(this.bit.at === 'hand' ? 1 : 1).setFromMatrixPosition(this.skins.get(this.bit)?.mesh.matrix ?? this.tongsM) : null, .014); this.ball(25, null);
    this.f.time.value = this.time;
  }

  // ——— the few words
  private story(dt: number): void {
    const m = this.melt, w = this.words, b = m.beakers[0]!, hot = m.pots.find((p) => p.at === 'coals'), last = m.drops[m.drops.length - 1], ask = m.pair && m.answer !== 'oxygen';
    this.lookFor -= dt; this.replied = Math.max(0, this.replied - dt);
    if (ask !== this.asking && (ask ? this.stare <= 0 : true)) { this.asking = ask; w.choose(ask ? ANSWERS.map(([a, text]) => [text, () => { m.choose(a); this.replied = a === 'oxygen' ? 12 : 6; }] as const) : []); }
    if (m.done && !this.told && !ask) { this.told = true; this.shine = 9; w.choose([['Дальше: стол у окна, осень 1756 года', this.on]]); }
    if (this.lookFor > 0) { w.say(this.lookLine); return; }
    if (m.lost > 0) { w.say('Жар слишком силён: капля растеклась и ушла в угли. Отлейте другую.'); return; }
    if (this.replied > 0 && m.answer) { w.say(REPLY[m.answer]); return; }
    if (last && last.at === 'slab' && last.was === null) { w.say(last.glass.heat > 640 ? 'Капля стынет. Смотрите.' : ''); return; }
    if (m.done) { w.say('Это сделали вы. Три ваших стекла в мозаике.'); return; }
    if (this.asking) { w.say('Два осадка из одного купороса, а стёкла разные. Что изменилось?'); return; }
    const gold = m.drops.find((d) => d.glass.in.purple > .5 && d.at !== 'set'), n = gold ? name(gold.glass) : null;
    if (gold?.at === 'coals') { w.say(gold.glass.struck > .3 ? 'Краснеет! Вынимайте щипцами.' : 'Ждите. Мехи не нужны: хватит красных углей.'); return; }
    if (hot) { w.say(hot.glass.runs ? 'Потекло. Берите щипцами и лейте на мрамор.' : m.forge.heat < 980 ? 'Угли красные, стеклу этого мало. Качайте мехи.' : hot.glass.melt > .2 ? 'Плавится. Держите жар.' : 'Держите жар.'); return; }
    if (this.pot) { w.say(this.pot.left === 0 ? 'Тигель пуст. Поставьте его на камень.' : this.pot.glass.runs ? 'Лейте на мрамор.' : 'В угли.'); return; }
    if (n === 'ruby' || m.set.length) { const all = m.set.length || m.drops.length >= SPOTS; w.say(n === 'ruby' ? `Золото было внутри всё время.${all ? ' Теперь вставьте свои стёкла в мозаику.' : ''}` : 'Вставьте свои стёкла в мозаику.'); return; }
    if (n === 'clear') { w.say(m.forge.heat > 1000 ? 'В этом стекле пурпур с золотом, а оно прозрачное. Не вышло? Дайте углям покраснеть.' : 'В этом стекле пурпур с золотом, а оно прозрачное. Не вышло? Верните каплю в огонь.'); return; }
    if (m.answer === 'oxygen') { w.say('Третий тигель: щепоть минерального пурпура, в пурпуре золото.'); return; }
    if (last?.was) { const x = last.was; w.say(x === 'sea' ? 'Медь стала морем. А осадок от нашатырного спирта, № 5?' : x === 'liver' ? 'Бурое, как печень. А осадок от щёлока, № 65?' : x === 'dark' ? last.glass.crowded ? 'Золота слишком много: стекло вышло бурым. Хватит одной щепоти.' : 'Краски слишком много: стекло почти чёрное.' : 'Стекло без краски остаётся бесцветным. Нужна щепоть.'); return; }
    const deep = m.beakers.find((x) => x.dissolved > .6);
    if (deep && !this.deepSaid) { this.deepSaid = true; this.say('Нашатырного спирта с избытком: осадок растворился, раствор стал густо-синим.', 6); return; }
    const charged = m.pots.find((p) => p.glass.mass > FRIT + .5);
    if (charged) { w.say(`Щепоть ${charged.glass.in.purple > .5 ? 'пурпура' : 'осадка'} на горсть белого стекла. Теперь щипцами в угли.`); return; }
    if (this.right === 'pinch') { w.say('Всыпьте в тигель с белой фриттой.'); return; }
    w.say(b.poured < .1 ? 'В стакане раствор медного купороса. Долейте щёлок.' : b.fallen < .55 ? '' : b.settled < .45 ? 'Был синий раствор. Откуда зелёное?' : 'Ионы меди ушли из раствора в осадок. Вот такой же, уже высушенный: возьмите щепоть.');
  }
  /** what the coals say of their heat, as one who works with them would */
  tags(on: (p: T.Vector3) => [number, number]): void {
    const h = this.melt.forge.heat, near = this.walk.atTable() && (this.right === 'bellows' || this.melt.pots.some((p) => p.at === 'coals'));
    const at = on(COALS.clone().add(V(.04, .13, -.02))), seen = near && at[0] > innerWidth * .04 && at[0] < innerWidth * .97 && at[1] > innerHeight * .02;
    this.words.pot(seen ? at : null, 'жар', h < 820 ? 'тёмно-красный' : h < 940 ? 'вишнёвый' : h < 1060 ? 'оранжевый' : h < 1160 ? 'жёлтый' : 'почти белый');
  }
  /** the sums of what the viewer has done, for whoever asks (key I) */
  sums(): string[] {
    const m = this.melt, out: string[] = [];
    const had = (k: 'fixed' | 'volatile'): boolean => m.beakers.some((b) => b.kind === k && b.fallen > .4);
    if (had('fixed')) out.push('Из учебника: Cu²⁺ + 2OH⁻ = Cu(OH)₂↓, осадок голубой. А в стакане светло-зелёный, как в журнале. Вероятно, в щёлоке был и поташ: 2Cu²⁺ + 2OH⁻ + CO₃²⁻ = (CuOH)₂CO₃↓. Выпал осадок, значит, реакция идёт практически до конца.');
    if (had('volatile')) out.push('Аммиак в воде — слабое основание, поэтому в ионном уравнении его пишут целиком: Cu²⁺ + 2NH₃·H₂O = Cu(OH)₂↓ + 2NH₄⁺. В журнале этот осадок серо-зеленоватый: состав его был сложнее.');
    if (this.deepSaid) out.push('Густо-синий раствор в избытке аммиака: Cu(OH)₂ + 4NH₃ = [Cu(NH₃)₄](OH)₂. Так узнают ионы меди(II). В разбавленном щёлоке осадок остаётся.');
    if (m.seen.has('sea')) out.push('В огне осадок отдаёт воду и углекислый газ: (CuOH)₂CO₃ = 2CuO + CO₂↑ + H₂O. Из 222 частей по массе остаётся 160 частей чёрного оксида меди(II). Расплавленное стекло растворяет его и становится зелёно-голубым.');
    if (m.answer === 'oxygen') out.push('Наша схема, у Ломоносова её нет: 6CuO + 2NH₃ = 3Cu₂O + N₂ + 3H₂O. Cu⁺² + 1e⁻ → Cu⁺¹, умножаем на 6. 2N⁻³ − 6e⁻ → N₂⁰, умножаем на 1. Окислитель — медь Cu⁺² в CuO, восстановитель — азот N⁻³ в NH₃.');
    if (m.drops.some(({ glass: { in: c } }) => c.fixed === PINCH && !c.volatile && !c.purple)) out.push(`Задача по вашей капле. ${FRIT} гран фритты сплавили с 3 гранами осадка (CuOH)₂CO₃. Сколько оксида меди(II) в стекле и какова его массовая доля? Решение: m(CuO) = 3 · 160 : 222 ≈ 2,16 грана; масса стекла 240 + 2,16 = 242,16 грана; доля 2,16 : 242,16 · 100 % ≈ 0,9 %.`);
    return out;
  }
}
const TONGS_FIT = fit(V(-1, 0, 0), V(0, 0, -1), V(0, -1, 0), V(0, -.290, 0));
