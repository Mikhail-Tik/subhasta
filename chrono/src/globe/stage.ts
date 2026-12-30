/* globe/stage.ts — the one place where a frame becomes a picture.

   A frame says where the camera is, where the sun stands, what the air is like and how far each line has come; the stage sets
   those and renders. It keeps no story of its own. The only thing it adds is the viewer's own hand: a drag turns the camera a
   little, a glance goes to another region of the same moment — and when the hand lets go the camera eases back to where the
   film has it. A finger drawn up or down the picture is not the stage's: it scrolls the film.

   «Облёт», the free camera: a pinch, a double tap, a long drag or the button hand the camera to the viewer for good. A drag
   turns the Earth under it (the point under the finger stays under the finger), the wheel and a pinch bring it from orbit down to
   a few kilometres, two fingers turn and tilt it, a double tap flies to the point. Flights go on a damped spring and rise over a
   long way; nothing eases back by itself — «К фильму» brings the film's camera back on the same spring. Time is still the
   film's: everything drawn is a function of t, only the camera is the viewer's. */
import * as THREE from 'three';
import type { EraIndex } from '../core/era';
import { headAt } from '../core/era';
import type { Frame, Pose } from '../core/frame';
import { D2R, EARTH_KM, R2D, angleBetween, clamp, lerp, llToVec, slerp, smoother, smoothstep, vecToLl } from '../core/math';
import type { BattleUnit, TacticalBattle } from '../types/chronoglobe';
import type { Field } from './field';
import { Figures, type FigurePick } from './figures';
import { sunDirection } from '../core/sun';
import { Air } from './air';
import { Earth, type Theatre } from './earth';
import { Glow } from './glow';
import { Labels, type Box } from './labels';
import { Linework, type RiverData } from './linework';
import { Pins, type PinSpec } from './pins';
import { Ribbons } from './ribbons';
import { Spots, spotsOf, type Spot } from './spots';
import { OPEN_ALL, Threads } from './threads';
import { EARTH_RADIUS_KM, PALETTE } from './tokens';
import { DESKTOP_SHARP, Pace, SizeLater } from '../field3d/shared/quality';
import { diveAt, diveStep, lowOver, SLOW_FRAME, springStep } from './flight';

export interface StageOptions {
  textures: string; rivers: RiverData; labels: HTMLElement;
  /** A region's pin was touched. */
  pick(regionId: string): void;
  /** asks for one more frame: a group of pins opened or shut (A-32) */
  redraw?(): void;
  /** A finger drew up or down the picture (pixels), and then let go (pixels per millisecond). */
  swipe(dy: number): void;
  swipeEnd(velocity: number): void;
  /** A leader, a column or a fight was touched on the globe; a unit on a battlefield. */
  pickFigure(p: FigurePick): void;
  pickBattleUnit(u: BattleUnit, battle: TacticalBattle): void;
  /** In free flight a place with something to see was touched. */
  spot?(s: Spot): void;
  /** A single tap on the picture (the page puts a place's card away). */
  tap?(): void;
}

/* the free camera's reach: from orbit down to a few kilometres over the ground */
const FREE_MIN_KM = 3, FREE_MAX_KM = 30000;

/** How near the ground the camera is: the whole theatre of the war, a front, or the road an army walks. */
export type Level = 'globe' | 'theatre' | 'ground';
export type FollowTarget = { kind: 'person' | 'line'; id: string };
const LEVEL_KM: Record<Exclude<Level, 'globe'>, { distance: number; pitch: number }> = { theatre: { distance: 620, pitch: 50 }, ground: { distance: 170, pitch: 69 } };

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(35, 1, 0.004, 400);
  private readonly scene = new THREE.Scene();
  private readonly earth = new Earth();
  private readonly air: Air;
  private readonly rivers: Linework;
  private readonly ribbons: Ribbons;
  private readonly labels: Labels;
  private readonly pins: Pins;
  private readonly theatre: Theatre | null;
  private readonly places: Map<string, string>;
  private readonly glow: Glow;
  /** the threads of synchrony (globe/threads.ts), and the seconds of the cold open they have lived through */
  private readonly threads: Threads;
  private opened = Infinity;
  private readonly layers: THREE.Object3D[] = [];
  private readonly light: boolean;
  private width = 1; private height = 1;
  private renderScale = 1;
  /* a change of the drawing's size clears the canvas: one more frame is owed, or a resting page would stay blank */
  private owed = false;
  /* the viewer's hand on the globe */
  private hand = { bearing: 0, pitch: 0, zoom: 1, held: false, idle: 0 };
  /* A-1, the cold open: on a fresh visit (no address of a moment), until anyone touches anything, the camera comes in from far
     out over 16 s and then breathes — a slow sway of a few degrees — for the first minute. It is the page's, not the film's: the
     film's pose is unchanged, the first touch, play or seek hands what is left of it to the hand, which eases it back. */
  private intro = { on: false, t: 0, t0: Number.NaN };
  private static readonly INTRO_IN = 16;
  private static readonly INTRO_ALL = 60;
  /* a glance at another place of the same moment, and the room an open panel takes from the picture */
  private look = { lat: 0, lng: 0, on: false, w: 0 };
  private inset = { right: 0, bottom: 0, top: 0, toRight: 0, toBottom: 0, toTop: 0 };
  /* the battlefield's own panel: at the left on a wide screen, at the foot on a narrow one */
  private fieldInset = { left: 0, bottom: 0 };
  private readonly up = new THREE.Vector3(); private readonly north = new THREE.Vector3(); private readonly east = new THREE.Vector3();
  private readonly target = new THREE.Vector3(); private readonly head = new THREE.Vector3();
  /* the viewer's choice of how near and whom to follow, the battlefield, and the camera's own pose while it is not the film's */
  private level: Level = 'globe';
  private followed: FollowTarget | null = null;
  /* the plan of a battlefield: a part of its own, read on the way down to a field (readyField); its place among the titles is kept */
  private field: Field | null = null;
  private fieldAsk: Promise<void> | null = null;
  private readonly fieldSlot: Comment;
  private readonly figures: Figures;
  private route: THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial> | null = null;
  private cam: Pose | null = null;
  /* «Облёт»: the viewer's own pose (want) and the one drawn (now), brought together on a spring; `rise` for a flight to a place */
  private free: { want: Pose; now: Pose; tau: number; rise: boolean } | null = null;
  /** the dive to a 1:1 scene (`dive`): a scripted flight from the pose drawn to a few kilometres over the place */
  private diving: { from: Pose; to: Pose; t: number; last: number; slow: number; span: number; film: boolean; done: () => void } | null = null;
  /** the pose of the last frame before the screen's own allowances (a tall screen's wider lens): where free flight starts */
  private lastRaw: Pose | null = null;
  private readonly probe = new THREE.PerspectiveCamera(35, 1, 0.004, 400);
  private readonly ray = new THREE.Raycaster();
  private readonly q = new THREE.Quaternion();
  /** the point of the Earth a free drag holds, and whether the drag turns the camera instead (right button, Shift, off the Earth) */
  private grab: THREE.Vector3 | null = null;
  private spin = false;
  /** the places with something to see, marked while the viewer flies free */
  readonly spots: Spots;
  /** Told when free flight begins (true) or ends (false). */
  onFree: (on: boolean) => void = () => {};
  battleMinutes = 0;
  /** the lesson: at most five names on the globe */
  lesson = false;
  private fieldOpacity = 0;
  /** how far the eye has stepped back to fit the plan above a sheet (1: not at all): the plan's fade does not count it */
  private fit = 1;
  private settled = false;
  /** The camera's distance in kilometres in the last frame, for the altimeter. */
  distanceKm = 0;
  ready = false;
  private frameInfo = { calls: 0, triangles: 0 };

  constructor(private readonly canvas: HTMLCanvasElement, private readonly ix: EraIndex, private readonly opts: StageOptions) {
    this.light = matchMedia('(pointer: coarse)').matches || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(PALETTE.obsidian);
    this.theatre = theatreOf(ix);
    this.air = new Air();
    this.rivers = new Linework(opts.rivers, this.theatre);
    this.ribbons = new Ribbons(ix);
    this.labels = new Labels(opts.labels, ix.places, ix.placeChapter);
    this.pins = new Pins(opts.labels, opts.pick, () => opts.redraw?.());
    this.places = new Map(ix.places.map((p) => [p.name, p.id]));
    this.glow = new Glow();
    this.fieldSlot = opts.labels.appendChild(document.createComment('the plan of a battlefield'));
    this.figures = new Figures(opts.labels, ix, opts.pickFigure);
    this.spots = new Spots(opts.labels, spotsOf(ix), (s) => opts.spot?.(s));
    this.threads = new Threads(opts.labels, ix);
    this.scene.add(this.earth.mesh, this.air.group, this.rivers.group, this.glow.sprite, this.ribbons.group, this.threads.mesh);
    this.resize();
    this.bindHand();
    {
      const asked = /[?&]intro\b/.test(location.search);
      const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      /* a test drives the page from the first frame: the cold open stays out of its way unless it asks for it */
      this.intro.on = (asked || (!location.hash && !navigator.webdriver)) && !calm;
      if (this.intro.on) this.opened = 0;
    }
  }

  /** The descent (ui/descent.ts): the people's marks first, no threads of synchrony drawn (a link is shown when asked for). */
  descent = false;
  /** a ladder's town, where the close tiles draw the measured water (tools/globe_water.py): the rivers' lines, drawn from a coarser
   *  map, would run beside the real banks, so they are not drawn there, and the earth asks for its level 7 (main.ts sets it on that
   *  rung only) */
  riversQuiet = false;
  /** The descent's country (ui/descent.ts): the ribbons that count men stand forward at a readable width. */
  set minard(on: boolean) { this.ribbons.minard = on; this.hand.idle = 9; }
  get currentLevel(): Level { return this.level; }
  get following(): FollowTarget | null { return this.followed; }
  get battle(): TacticalBattle | null { return this.field?.battle ?? null; }
  /** The plan's code is in (enterField waits for readyField before it goes down). */
  get fieldIn(): boolean { return this.field !== null; }
  readyField(): Promise<void> {
    return (this.fieldAsk ??= import('./field').then(({ Field }) => { this.field ??= new Field(this.fieldSlot, this.ix, this.opts.pickBattleUnit); },
      (e: unknown) => { this.fieldAsk = null; throw e; }));
  }
  /** How near the ground: the camera flies there along an arc and stays until another level is chosen. */
  setLevel(level: Level): void { this.leaveFree(); this.level = level; if (level === 'globe') this.followed = null; this.hand.idle = 9; }
  /** The camera follows a leader or a column through the film's days (from near the ground, unless a level is chosen). */
  follow(target: FollowTarget | null): void { this.leaveFree(); this.followed = target; if (target && this.level === 'globe') this.level = 'ground'; this.hand.idle = 9; }
  /** Down onto a battlefield, at an hour (minutes since midnight of its first day); null goes back up. */
  setBattle(battle: TacticalBattle | null, minutes?: number): void {
    if (battle) this.leaveFree();
    if (battle && !this.field) throw new Error('the plan is not in yet: readyField() first');
    this.field?.set(battle);
    if (battle) this.battleMinutes = minutes ?? 0;
    this.hand.idle = 9;
  }
  /** Hook for «Связи» (globe/arcs.ts, mounted by main.ts): a layer another module owns and disposes; the stage only holds it in the scene. */
  addLayer(layer: THREE.Object3D): void { this.scene.add(layer); this.layers.push(layer); }
  /** A person's road, drawn on the globe as a dashed line through his stops; null takes it away. */
  setRoute(points: { lat: number; lng: number }[] | null): void {
    if (this.route) { this.scene.remove(this.route); this.route.geometry.dispose(); this.route.material.dispose(); this.route = null; }
    if (!points || points.length < 2) return;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = llToVec(points[i]!.lat, points[i]!.lng), b = llToVec(points[i + 1]!.lat, points[i + 1]!.lng);
      const n = Math.max(1, Math.ceil(angleBetween(a, b) / 0.004));
      for (let k = 0; k < n; k++) { const v = slerp(a, b, k / n); pts.push(new THREE.Vector3(v[0], v[1], v[2]).multiplyScalar(1.0019)); }
    }
    const last = llToVec(points[points.length - 1]!.lat, points[points.length - 1]!.lng);
    pts.push(new THREE.Vector3(last[0], last[1], last[2]).multiplyScalar(1.0019));
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    this.route = new THREE.Line(g, new THREE.LineDashedMaterial({ color: PALETTE.gold, dashSize: 0.0035, gapSize: 0.0022, transparent: true, opacity: 0.95, depthWrite: false }));
    this.route.computeLineDistances(); this.route.renderOrder = 8; this.route.frustumCulled = false;
    this.scene.add(this.route);
  }

  /** Where a followed leader or column is on a day, and a point a little ahead of it. */
  private followedAt(day: number): { at: { lat: number; lng: number }; ahead: { lat: number; lng: number } | null } | null {
    const f = this.followed;
    if (!f) return null;
    if (f.kind === 'person') {
      const now = this.ix.personAt(f.id, day), soon = this.ix.personAt(f.id, day + 2);
      if (!now) return null;
      return { at: now.at, ahead: soon && (Math.abs(soon.at.lat - now.at.lat) + Math.abs(soon.at.lng - now.at.lng) > 0.01) ? soon.at : null };
    }
    const track = this.ix.tracks.find((k) => k.id === f.id);
    const h = track ? headAt(track, day) : null;
    return h ? { at: h.at, ahead: h.ahead } : null;
  }
  /** The pose the viewer's choice asks for, or null: then the film has the camera. */
  private director(frame: Frame): Pose | null {
    const film = frame.pose, b = this.battle;
    /* the battlefield is seen almost from above, like the plan on a table, a little tilted so that the ground keeps its depth */
    if (b) return { lat: b.centre.lat - b.extentKm * 0.0005, lng: b.centre.lng, distance: b.extentKm * 1.8, pitch: 22, bearing: 0, fov: 35 };
    if (this.level === 'globe' && !this.followed) return null;
    const f = this.followedAt(frame.day);
    const at = f?.at ?? { lat: film.lat, lng: film.lng };
    const lv = this.level === 'globe' ? null : LEVEL_KM[this.level];
    let bearing = film.bearing;
    if (f?.ahead && lv) {
      const a = at.lat * D2R, c = f.ahead.lat * D2R, dl = (f.ahead.lng - at.lng) * D2R;
      bearing = Math.atan2(Math.sin(dl) * Math.cos(c), Math.cos(a) * Math.sin(c) - Math.sin(a) * Math.cos(c) * Math.cos(dl)) * R2D;
    } else if (this.cam) bearing = this.cam.bearing;
    return { lat: at.lat, lng: at.lng, distance: lv?.distance ?? Math.min(film.distance, 1500), pitch: lv?.pitch ?? film.pitch, bearing, fov: film.fov };
  }
  /** The camera goes to the chosen pose on a damped spring, rising over a long way, and hands back to the film when close. */
  private steer(frame: Frame, dt: number): Pose {
    const want = this.director(frame);
    const goal = want ?? frame.pose;
    if (!this.cam) { if (!want) return frame.pose; this.cam = { ...frame.pose }; }
    const c = this.cam, k = 1 - Math.exp(-Math.min(0.1, dt) / 0.55);
    const gap = springStep(c, goal, k, true);
    if (!want && gap < 0.5 && Math.abs(Math.log(c.distance / goal.distance)) < 0.01 && Math.abs(c.pitch - goal.pitch) < 0.3) { this.cam = null; return frame.pose; }
    /* there: the page may stop drawing until something moves again */
    this.settled = !!want && gap < 0.01 && Math.abs(Math.log(c.distance / goal.distance)) < 0.001 && Math.abs(c.pitch - goal.pitch) < 0.02
      && Math.abs(((c.bearing - goal.bearing + 540) % 360) - 180) < 0.02 && Math.abs(c.fov - goal.fov) < 0.02;
    return { ...c };
  }
  /** True while the director's camera is still on its way. */
  get steering(): boolean { return this.cam !== null && !this.settled; }
  /** True while a tile of the relief came in or is fading: the page keeps drawing until the picture rests. */
  get refining(): boolean { return this.earth.refining; }
  /** True while a tile the frame wants is still on its way (the tools wait for it before a picture is compared). */
  get tilesPending(): boolean { return this.earth.pending; }

  async load(onStep: (done: number) => void): Promise<void> {
    await this.earth.build(this.renderer, this.opts.textures, this.theatre, this.light, onStep);
    this.ready = true;
  }

  measureLabels(): void { this.labels.measure(); this.pins.measure(); this.figures.measure(); this.spots.measure(); }

  /** The regions that speak in this chapter, and the one the reading room is open at. */
  setPins(specs: PinSpec[], active: string | null): void { this.pins.set(specs, active); }
  /** Turns the camera to another place of the same moment; the film's own line waits until the hand lets go. In free flight the
   *  camera flies there and stays. */
  glance(lat: number, lng: number): void {
    if (this.free) { this.flyFree(lat, lng); return; }
    this.look.lat = lat; this.look.lng = lng; this.look.on = true;
  }
  /** An open panel covers this much of the picture: the scene moves aside so that its place stays in view. */
  /** What an open sheet covers: at the right (a side sheet), at the bottom (a sheet from below, with the bar over it), and the top
   *  strip above, which counts only while a sheet from below is open (the picture then lives in the band between them). */
  setInset(right: number, bottom: number, top = 0): void { this.inset.toRight = right; this.inset.toBottom = bottom; this.inset.toTop = top; }
  /** The battlefield's panel covers this much of the picture, from the left or from the foot. */
  setFieldInset(left: number, bottom: number): void { this.fieldInset.left = left; this.fieldInset.bottom = bottom; }
  /** A wheel turned (or a trackpad pinched) over the picture: over a battle's plan a nudge of its scale; anywhere else the free
   *  camera, which comes nearer the point under the pointer. */
  zoomBy(deltaY: number, x?: number, y?: number): void {
    if (this.battle) { this.hand.zoom = clamp(this.hand.zoom * Math.exp(deltaY * 0.0022), 0.45, 2.2); this.hand.idle = 0; return; }
    this.zoomAt(x ?? this.width / 2, y ?? this.height / 2, Math.exp(deltaY * 0.0022), false);
  }

  /* ───────── «Облёт»: the free camera ───────── */
  get freeFlight(): boolean { return this.free !== null; }
  /** How high the free camera is now, km (null off free flight): the descent's cloud thins once the rise is high enough (A-37). */
  get freeHeight(): number | null { return this.free ? this.free.now.distance : null; }
  /** The camera becomes the viewer's, from exactly where it is (the nudge of the hand and a glance included). */
  enterFree(): void {
    if (this.free || this.battle) return;
    const p: Pose = this.lastRaw ? { ...this.lastRaw } : { lat: 54.5, lng: 33, distance: 6000, pitch: 20, bearing: 0, fov: 35 };
    this.free = { want: { ...p }, now: { ...p }, tau: 0.12, rise: false };
    Object.assign(this.hand, { bearing: 0, pitch: 0, zoom: 1, idle: 0 });
    this.look.on = false; this.look.w = 0;
    this.level = 'globe'; this.followed = null; this.cam = null;
    this.onFree(true);
  }
  /** «К фильму»: the film's camera comes back on the spring every flight takes, from where the viewer left it. */
  leaveFree(): void {
    if (!this.free) return;
    if (this.diving) { const d = this.diving; this.diving = null; d.done(); }
    this.cam = { ...this.free.now };
    this.free = null; this.grab = null;
    this.hand.idle = 9;
    this.onFree(false);
  }
  /** The pose the viewer's free flight is at or is going to (null outside free flight): what a lesson's stop records of the
   *  globe (lane U). Kilometres and degrees to what the eye can tell apart, so a pose written down and flown to again is the
   *  same picture. */
  get freeSight(): Pose | null {
    const p = this.free?.want;
    if (!p) return null;
    const r = (v: number, d: number): number => Number(v.toFixed(d));
    return { lat: r(p.lat, 4), lng: r(p.lng, 4), distance: r(p.distance, p.distance < 100 ? 2 : 0), pitch: r(p.pitch, 1), bearing: r(((p.bearing % 360) + 360) % 360, 1), fov: r(p.fov, 1) };
  }
  /** A flight to a point: a damped spring that rises over a long way and comes down to the place. With a `bearing` the camera
   *  turns to look along it as it comes (a recorded pose: `freeSight`). */
  flyFree(lat: number, lng: number, distance?: number, pitch?: number, bearing?: number): void {
    this.enterFree();
    const f = this.free;
    if (!f) return;
    if (bearing !== undefined && Number.isFinite(bearing)) f.want.bearing = bearing;
    Object.assign(f.want, { lat, lng, distance: clamp(distance ?? f.want.distance, FREE_MIN_KM, FREE_MAX_KM), pitch: pitch ?? f.want.pitch });
    f.want.pitch = Math.min(f.want.pitch, this.maxPitch(f.want.distance));
    f.tau = 0.55; f.rise = true;
  }
  /** The dive into a 1:1 scene of the time machine: from wherever the camera is, one cinematic curve — eased at both ends, rising
   *  over a long hop, the tilt coming down towards the horizon in its second half — to a few kilometres over the place. It ends in
   *  free flight at rest there; the promise settles as it arrives (or at once, with nothing drawn, when there is no globe). */
  dive(lat: number, lng: number, ms = 2800): Promise<void> {
    if (this.battle) return Promise.resolve();
    /* whose camera it was when the dive began (a dive given up hands it back: `undive`) */
    const film = this.diving ? this.diving.film : !this.free;
    this.enterFree();
    const f = this.free;
    if (!f) return Promise.resolve();
    const from: Pose = { ...f.now }, to: Pose = { lat, lng, distance: FREE_MIN_KM, pitch: 64, bearing: from.bearing, fov: from.fov };
    this.diving?.done();
    Object.assign(f.want, to);
    return new Promise((done) => { this.diving = { from, to, t: 0, last: 0, slow: 0, span: ms, film, done }; });
  }
  /** A dive given up on its way (the place was not wanted after all): the camera goes back, on the spring every flight takes and
   *  from where it is, to where the dive began — the film's line if the film had the camera, the viewer's own pose if he did. */
  undive(): void {
    const d = this.diving, f = this.free;
    if (!d || !f) return;
    this.diving = null; d.done();
    if (d.film) { this.leaveFree(); return; }
    Object.assign(f.want, d.from);
    f.tau = 0.55; f.rise = true;
  }
  /** Back up from a place at 1:1 (main.ts): the camera is put low over the place — the picture was the place's own until this
   *  frame, so nothing is seen to jump (globe/flight.ts) — and goes on from there on the spring every flight takes: in free
   *  flight up to `distance` over the place, otherwise to what the director or the film asks (a battle's plan, the film's line). */
  riseFrom(lat: number, lng: number, distance = 900, pitch = 30): void {
    const b = this.battle, f = b ? null : this.free;
    const far = clamp(distance, FREE_MIN_KM, FREE_MAX_KM);
    /* the height it is going to, where that is known now: a battle's plan lies lower than the rise begins elsewhere */
    const low = lowOver(lat, lng, this.lastRaw, b ? b.extentKm * 2.15 : f ? far : Infinity);
    if (this.diving) { const d = this.diving; this.diving = null; d.done(); }
    if (f) {
      Object.assign(f.now, low);
      Object.assign(f.want, low, { distance: far, pitch: Math.min(pitch, this.maxPitch(far)) });
      f.tau = 0.55; f.rise = false;
    } else this.cam = low;
    Object.assign(this.hand, { bearing: 0, pitch: 0, zoom: 1, idle: 9 });
    this.look.on = false; this.look.w = 0;
    this.settled = false;
  }
  /** How far the dive has come, 0..1; 1 with no dive. */
  get diveProgress(): number { return this.diving ? clamp(this.diving.t / this.diving.span) : 1; }
  /** Nearer or farther about a point of the screen: the point of the Earth under it stays under it. */
  zoomAt(x: number, y: number, factor: number, direct = true): void {
    this.enterFree();
    const f = this.free;
    if (!f) return;
    const before = this.hitAt(x, y, f.want);
    f.want.distance = clamp(f.want.distance * factor, FREE_MIN_KM, FREE_MAX_KM);
    f.want.pitch = Math.min(f.want.pitch, this.maxPitch(f.want.distance));
    if (before) { const after = this.hitAt(x, y, f.want); if (after) this.turnPose(f.want, after, before); }
    f.rise = false; f.tau = 0.12;
    if (direct) Object.assign(f.now, f.want);
  }
  /** The pose the viewer wants in free flight (null outside it). */
  private freePose(): Pose | null { return this.free?.want ?? null; }
  /** High over the Earth the camera looks down; near the ground it may look along it. */
  private maxPitch(distanceKm: number): number { return distanceKm < 1500 ? 80 : distanceKm < 5000 ? 66 : 52; }
  /** The free camera on its spring: direct gestures set both poses at once, a flight eases. */
  private stepFree(dt: number): Pose {
    const f = this.free!, c = f.now, g = f.want;
    const d = this.diving;
    if (d) {
      /* the dive, on its own clock: one curve from the pose it began at to the place (globe/flight.ts) */
      const now = performance.now(), real = d.last ? (now - d.last) / 1000 : dt;
      d.last = now; d.slow = real > SLOW_FRAME ? d.slow + 1 : 0;
      d.t += diveStep(dt, real, d.slow) * 1000;
      const u = clamp(d.t / d.span);
      diveAt(d.from, d.to, u, c);
      if (u >= 1) { Object.assign(c, d.to); Object.assign(g, d.to); this.diving = null; d.done(); }
      return c;
    }
    /* at rest the pose is left exactly as it is: no drift, nothing eases back */
    if (!this.freeMoving) { f.rise = false; return c; }
    const k = 1 - Math.exp(-Math.min(0.1, dt) / f.tau);
    const gap = springStep(c, g, k, f.rise);
    if (gap < 0.002 && Math.abs(Math.log(c.distance / g.distance)) < 0.0005) f.rise = false;
    return c;
  }
  private get freeMoving(): boolean {
    const f = this.free;
    if (!f) return false;
    if (this.diving) return true;
    const c = f.now, g = f.want;
    return angleBetween(llToVec(c.lat, c.lng), llToVec(g.lat, g.lng)) * EARTH_KM > 0.001 || Math.abs(Math.log(c.distance / g.distance)) > 0.0005
      || Math.abs(c.pitch - g.pitch) > 0.01 || Math.abs(((c.bearing - g.bearing + 540) % 360) - 180) > 0.01;
  }
  /** Turns a pose as one rigid piece so that the direction `from` (a point of the Earth) comes to where `to` is: the camera and
   *  its heading turn with the Earth, so the point a finger holds stays under the finger. */
  private turnPose(p: Pose, from: THREE.Vector3, to: THREE.Vector3): void {
    this.q.setFromUnitVectors(from, to);
    const t = new THREE.Vector3(...llToVec(p.lat, p.lng));
    const north = new THREE.Vector3(0, 1, 0).addScaledVector(t, -t.y).normalize(), east = new THREE.Vector3().crossVectors(north, t).normalize();
    const b = p.bearing * D2R, head = north.clone().multiplyScalar(Math.cos(b)).addScaledVector(east, Math.sin(b));
    t.applyQuaternion(this.q); head.applyQuaternion(this.q);
    const ll = vecToLl([t.x, t.y, t.z]);
    p.lat = ll.lat; p.lng = ll.lng;
    north.set(0, 1, 0).addScaledVector(t, -t.y).normalize(); east.crossVectors(north, t).normalize();
    p.bearing = Math.atan2(head.dot(east), head.dot(north)) * R2D;
  }
  /** The point of the Earth under a point of the screen, seen from a pose (the one drawn, when none is given); null in the sky. */
  private hitAt(x: number, y: number, pose?: Pose): THREE.Vector3 | null {
    const r = this.canvas.getBoundingClientRect();
    const cam = pose ? this.aim(this.probe, pose).camera : this.camera;
    this.ray.setFromCamera(new THREE.Vector2(((x - r.left) / this.width) * 2 - 1, -((y - r.top) / this.height) * 2 + 1), cam);
    const o = this.ray.ray.origin, d = this.ray.ray.direction;
    const b = o.dot(d), disc = b * b - (o.lengthSq() - 1);
    if (disc < 0) return null;
    const t = -b - Math.sqrt(disc);
    return t > 0 ? o.clone().addScaledVector(d, t).normalize() : null;
  }

  resize(): void {
    const w = Math.max(1, this.canvas.clientWidth), h = Math.max(1, this.canvas.clientHeight);
    this.width = w; this.height = h;
    /* a 4K television or a large Retina window: no more points than the places at 1:1 may ask for */
    const pr = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(DESKTOP_SHARP.pixels / (w * h))) * Math.min(1, this.renderScale);
    if (this.renderer.getPixelRatio() !== pr) this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
  }

  /** True while the viewer's hand has the camera off the film's line, or the free camera is still on its way: the page keeps
   *  drawing until it rests. */
  get handActive(): boolean {
    const h = this.hand, i = this.inset;
    return h.held || Math.abs(h.bearing) > 0.02 || Math.abs(h.pitch) > 0.02 || Math.abs(h.zoom - 1) > 0.002 || this.look.on !== (this.look.w > 0.999)
      || (this.look.w > 0.001 && this.look.w < 0.999) || Math.abs(i.right - i.toRight) > 0.5 || Math.abs(i.bottom - i.toBottom) > 0.5 || this.freeMoving || this.owed
      || this.intro.on;
  }

  draw(frame: Frame, dt: number, keep: Box[]): void {
    /* a new size asked for by the last frame's pace (or held) takes effect here, before this frame is drawn (D-23) */
    if (this.sizeLater.take()) this.resize();
    this.owed = false;
    this.easeHand(dt);
    this.stepIntro(frame, dt);
    const pose = this.place(this.free && !this.battle ? this.stepFree(dt) : this.steer(frame, dt));
    this.distanceKm = pose.distance;
    /* the relief's tiles this camera wants: read, faded in, the others faded out (globe/earth.ts) */
    this.earth.update(this.camera, pose.distance);
    /* a battlefield's plate comes up as the camera comes down to it; the rest of the map steps back */
    const b = this.battle;
    this.fieldOpacity = b ? smoothstep(b.extentKm * 9, b.extentKm * 4.2, pose.distance / this.fit) : 0;
    const onField = this.fieldOpacity > 0.5;
    this.rivers.group.visible = !onField && !this.riversQuiet; this.ribbons.group.visible = !onField;
    this.earth.deep = this.riversQuiet;
    if (this.route) this.route.visible = !onField;
    const s = sunDirection(frame.sun.dayOfYear, frame.sun.hour, frame.sun.lng);
    const eu = this.earth.uniforms, au = this.air.uniforms;
    (eu.sun!.value as THREE.Vector3).set(s[0], s[1], s[2]);
    (au.sun!.value as THREE.Vector3).set(s[0], s[1], s[2]);
    (eu.camP!.value as THREE.Vector3).copy(this.camera.position);
    (au.camP!.value as THREE.Vector3).copy(this.camera.position);
    (eu.haze!.value as THREE.Vector3).set(...frame.air.haze);
    (eu.tint!.value as THREE.Vector3).set(...frame.air.tint);
    (au.rim!.value as THREE.Vector3).set(...frame.air.rim);
    eu.snowLine!.value = frame.air.snowLine; eu.saturation!.value = frame.air.saturation;
    /* close to the ground the relief's dark print is lifted: the same texture, more light on it (no new data) */
    eu.exposure!.value = frame.air.exposure * (1 + 1.05 * smoothstep(900, 60, pose.distance));
    this.rivers.update(pose.distance, frame.air.snow);
    this.ribbons.update(frame, pose.distance);
    if (this.route) { const sc = clamp(pose.distance / 1500, 0.06, 1.4); this.route.material.dashSize = 0.0035 * sc; this.route.material.gapSize = 0.0022 * sc; }
    this.glow.update(frame, pose.distance);
    /* the threads light with the cold open's clock; a touch ends it, and what is left of them runs out in a second or two. They give
       way to a plan, to a lesson's five names and to the lines of «Связи» */
    if (this.opened < OPEN_ALL) { this.opened = this.intro.on ? this.intro.t : this.opened + Math.min(dt, 0.1) * 6; this.owed = true; }
    this.threads.update(frame, this.width, this.height, onField || this.lesson || this.descent || this.layers.some((l) => l.children.length > 0), this.opened < OPEN_ALL ? this.opened : Infinity);
    this.renderer.render(this.scene, this.camera);
    this.field?.draw(this.camera, this.width, this.height, this.battleMinutes, this.fieldOpacity);
    /* the name of the scene's own place is the one in gold; if the scene's place has no label, the chapter's */
    const named = this.places.get(frame.where.name) ?? '';
    const place = named || (frame.key.chapter.places?.find((p) => p.emphasis)?.id ?? '');
    const all: Box[] = onField ? [{ x: 0, y: 0, w: this.width, h: this.height }] : keep;
    /* in free flight the places with something to see are marked; no name is set under a mark */
    /* A-37: in the descent the people come first — the sovereigns' medallions take their room before the marks of places */
    /* …and no gold name of the film's scene takes the room of the people (titles 0: the film's own captions are off in the descent) */
    const first = this.descent ? this.figures.update({ ...frame, titles: 0 }, this.camera, this.width, this.height, pose.distance, keep, onField, Infinity) : null;
    const spots = this.spots.update(this.camera, this.width, this.height, !!this.free && !onField, first ? keep.concat(first) : keep);
    /* the lesson keeps five names at most: no pins, the two commanders-in-chief, the scene's place and the great towns */
    const flags = this.pins.update(this.camera, this.width, this.height, onField || this.lesson ? 0 : frame.titles, keep.concat(spots, first ?? []));
    const marks = first ?? this.figures.update(frame, this.camera, this.width, this.height, pose.distance, keep.concat(flags, spots), onField, this.lesson ? 2 : Infinity);
    const far = this.threads.label(this.camera, this.width, this.height, keep.concat(flags, marks, spots));
    this.labels.update(this.camera, this.width, this.height, pose.distance, frame.chapterIndex, place, all.concat(flags, marks, spots, far), this.lesson ? Math.max(1, 5 - marks.length) : Infinity);
    this.frameInfo.calls = this.renderer.info.render.calls;
    this.frameInfo.triangles = this.renderer.info.render.triangles;
    this.pace(dt);
  }

  /** The pose of the frame, with the viewer's hand on it: the nudge and a glance on the film's camera; the free camera as it is. */
  private place(p: Pose): Pose {
    let raw: Pose;
    if (this.free && !this.battle) raw = p;
    else {
      const h = this.hand;
      /* a glance: the target goes to the other place along the great circle, and the camera steps back by the length of the hop */
      let lat = p.lat, lng = p.lng, back = 1;
      if (this.look.w > 0.001) {
        const from = llToVec(p.lat, p.lng), to = llToVec(this.look.lat, this.look.lng), w = smoother(this.look.w);
        const at = vecToLl(slerp(from, to, w));
        lat = at.lat; lng = at.lng;
        back = 1 + 0.75 * w * clamp(angleBetween(from, to) * EARTH_KM / Math.max(300, p.distance * 1.6));
      }
      const near = this.cam !== null || this.battle !== null;
      const o = this.introOffset();
      raw = { lat, lng, fov: p.fov, distance: p.distance * h.zoom * back * o.zoom, pitch: clamp(p.pitch + h.pitch + o.pitch, 4, near ? 80 : 76), bearing: p.bearing + h.bearing + o.bearing };
    }
    this.lastRaw = raw;
    return this.aim(this.camera, raw).pose;
  }
  /** Sets a camera from a pose. On a tall screen the same ground must fit a narrow frame, so the lens widens and the camera
      steps back; the scene itself is not changed. The same for the picture's camera and for the one that finds a point under a
      finger, so that the two agree. */
  private aim(cam: THREE.PerspectiveCamera, raw: Pose): { camera: THREE.PerspectiveCamera; pose: Pose } {
    const aspect = this.width / this.height;
    const tall = clamp((1.3 - aspect) / (1.3 - 0.45));
    /* a battlefield's plan is square: on a tall screen it needs no stepping back */
    /* a battle's plan under a sheet from below: the eye steps back so the whole sheet of the plan fits the band between the top
       strip and the sheet (on a phone its top went under the strip) */
    const band = this.height - this.inset.bottom - this.inset.top;
    const fit = this.fit = this.battle && this.inset.bottom > 1 ? clamp(this.height / Math.max(120, band), 1, 2.4) : 1;
    const pose: Pose = { ...raw, fov: raw.fov + 15 * tall, distance: raw.distance * (1 + 0.85 * tall * (this.battle ? 0.12 : 1)) * fit };
    const la = pose.lat * D2R, lo = pose.lng * D2R, c = Math.cos(la);
    this.target.set(c * Math.cos(lo), Math.sin(la), -c * Math.sin(lo));
    this.up.copy(this.target);
    this.north.set(0, 1, 0).addScaledVector(this.up, -this.up.y).normalize();
    this.east.crossVectors(this.north, this.up).normalize();
    const b = pose.bearing * D2R, pt = pose.pitch * D2R, d = pose.distance / EARTH_RADIUS_KM;
    this.head.copy(this.north).multiplyScalar(Math.cos(b)).addScaledVector(this.east, Math.sin(b));
    cam.position.copy(this.target).addScaledVector(this.up, d * Math.cos(pt)).addScaledVector(this.head, -d * Math.sin(pt));
    cam.up.copy(this.up);
    cam.lookAt(this.target);
    cam.fov = pose.fov; cam.aspect = aspect;
    /* near the ground the near plane comes in with the camera, or the ground itself would be cut away */
    cam.near = clamp(d * 0.2, 0.00004, 0.004);
    /* on a tall screen the titles sit above and the timeline below: the place of the scene goes a little above the middle;
       an open panel moves the scene aside by half its own size */
    const fi = this.battle ? this.fieldInset : { left: 0, bottom: 0 };
    const dx = (this.inset.right - fi.left) / 2, dy = Math.max(this.height * 0.07 * tall, (this.inset.bottom - this.inset.top) / 2, fi.bottom / 2);
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) cam.setViewOffset(this.width, this.height, dx, dy, this.width, this.height);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    return { camera: cam, pose };
  }

  /* ---- the viewer's hand ---- */
  private bindHand(): void {
    const el = this.canvas, touches = new Map<number, { x: number; y: number }>();
    /* two fingers: how far apart, at what angle, where their middle is — the pinch, the twist and the tilt of the free camera */
    let pinch = 0, angle = 0, mid = { x: 0, y: 0 };
    /* one finger on a touch screen: drawn up or down it scrolls the film, drawn sideways it turns the camera. The first few
       pixels decide which. A mouse always turns the camera: it has a wheel for the film. In free flight one finger turns the Earth
       whichever way it is drawn. */
    let axis: 'none' | 'film' | 'turn' = 'none', travel = { x: 0, y: 0 }, speed = 0, stamp = 0, path = 0, began = 0, moved = 0;
    let lastTap = { t: -1e9, x: 0, y: 0 };
    const pair = (): [{ x: number; y: number }, { x: number; y: number }] => [...touches.values()] as [{ x: number; y: number }, { x: number; y: number }];
    el.addEventListener('pointerdown', (e) => {
      /* the canvas lent to the Paris pilot or to a 1:1 scene of the time machine answers their hands, not the globe's */
      if (el.closest('.pg,.rm-host')) return;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture(e.pointerId);
      this.hand.held = true; pinch = 0;
      if (touches.size === 1) {
        axis = this.free || e.pointerType !== 'touch' ? 'turn' : 'none'; travel = { x: 0, y: 0 }; speed = 0; stamp = e.timeStamp; path = 0; began = e.timeStamp; moved = 0;
        this.spin = e.button === 2 || e.shiftKey || e.ctrlKey;
        this.grab = this.free && !this.spin ? this.hitAt(e.clientX, e.clientY, this.free.want) : null;
      } else {
        const [a, b] = pair();
        pinch = Math.hypot(a.x - b.x, a.y - b.y); angle = Math.atan2(b.y - a.y, b.x - a.x); mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        this.grab = null; moved += 10;
      }
    });
    el.addEventListener('pointermove', (e) => {
      const was = touches.get(e.pointerId);
      if (!was) return;
      const now = { x: e.clientX, y: e.clientY };
      touches.set(e.pointerId, now);
      moved += Math.abs(now.x - was.x) + Math.abs(now.y - was.y);
      if (touches.size === 1) {
        if (this.free) { this.dragFree(was, now); return; }
        if (axis === 'none') {
          travel.x += now.x - was.x; travel.y += now.y - was.y;
          if (Math.hypot(travel.x, travel.y) < 9) return;
          axis = Math.abs(travel.y) > Math.abs(travel.x) * 1.15 ? 'film' : 'turn';
        }
        if (axis === 'film') {
          const dt = Math.max(1, e.timeStamp - stamp); stamp = e.timeStamp;
          speed = lerp(speed, (now.y - was.y) / dt, 0.5);
          this.opts.swipe(now.y - was.y);
          return;
        }
        /* a long drag is more than a nudge: the camera becomes the viewer's, and the same drag goes on turning the Earth */
        path += Math.hypot(now.x - was.x, now.y - was.y);
        if (!this.battle && (path > Math.min(this.width, this.height) * 0.45 || Math.abs(this.hand.bearing) >= 69.5)) {
          this.enterFree();
          const f = this.freePose();
          this.grab = f && !this.spin ? this.hitAt(now.x, now.y, f) : null;
          return;
        }
        this.hand.bearing = clamp(this.hand.bearing - (now.x - was.x) * 0.22, -70, 70);
        this.hand.pitch = clamp(this.hand.pitch - (now.y - was.y) * 0.14, -24, 18);
      } else if (touches.size === 2) {
        axis = 'turn';
        const [a, b] = pair();
        const d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        if (this.battle) {
          /* over a battle's plan two fingers only bring it nearer */
          if (pinch) this.hand.zoom = clamp(this.hand.zoom * (pinch / d), 0.45, 2.2);
        } else if (pinch) {
          /* a pinch is more than a nudge: apart = nearer about the fingers' middle; a twist turns; both up tilt to the horizon */
          this.zoomAt(m.x, m.y, pinch / Math.max(1, d));
          const f = this.free;
          if (f) {
            f.want.bearing -= ((((ang - angle) * R2D) + 540) % 360) - 180;
            f.want.pitch = clamp(f.want.pitch - (m.y - mid.y) * 0.25, 0, this.maxPitch(f.want.distance));
            Object.assign(f.now, f.want);
          }
        }
        pinch = d; angle = ang; mid = m;
      }
    });
    const end = (e: PointerEvent): void => {
      const tap = touches.size === 1 && moved < 8 && e.timeStamp - began < 450 && e.type === 'pointerup';
      touches.delete(e.pointerId); pinch = 0;
      if (touches.size) return;
      this.hand.held = false; this.hand.idle = 0; this.grab = null;
      if (axis === 'film') this.opts.swipeEnd(e.timeStamp - stamp < 90 ? speed : 0);
      axis = 'none';
      if (!tap || this.battle) return;
      /* a double tap (or a double click): the free camera flies to the point, nearer */
      if (e.timeStamp - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
        lastTap = { t: -1e9, x: 0, y: 0 };
        const p = this.hitAt(e.clientX, e.clientY);
        if (p) { const ll = vecToLl([p.x, p.y, p.z]); this.flyFree(ll.lat, ll.lng, (this.free?.want.distance ?? this.lastRaw?.distance ?? 3000) * 0.4); }
      } else { lastTap = { t: e.timeStamp, x: e.clientX, y: e.clientY }; this.opts.tap?.(); }
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    /* the right button turns and tilts the free camera: no menu over the picture */
    el.addEventListener('contextmenu', (e) => { if (this.free) e.preventDefault(); });
  }
  /** One finger in free flight: the Earth turns under it; off the Earth, or with the right button or Shift, the camera turns about
   *  its point and tilts. */
  private dragFree(was: { x: number; y: number }, now: { x: number; y: number }): void {
    const f = this.free!;
    f.rise = false;
    if (this.grab && !this.spin) {
      const c = this.hitAt(now.x, now.y, f.want);
      if (c) { this.turnPose(f.want, c, this.grab); Object.assign(f.now, f.want); return; }
    }
    f.want.bearing -= (now.x - was.x) * 0.25;
    f.want.pitch = clamp(f.want.pitch - (now.y - was.y) * 0.2, 0, this.maxPitch(f.want.distance));
    Object.assign(f.now, f.want);
  }
  /** The cold open's offset at its time: from 2.4 × as far, turned 24° and tilted 10° flatter, onto the film's pose; then the breath. */
  private introOffset(): { zoom: number; bearing: number; pitch: number } {
    if (!this.intro.on) return { zoom: 1, bearing: 0, pitch: 0 };
    const t = this.intro.t, u = smoother(clamp(t / Stage.INTRO_IN));
    const breath = t > Stage.INTRO_IN ? 2.4 * Math.sin((t - Stage.INTRO_IN) * 2 * Math.PI / 38) * smoothstep(Stage.INTRO_IN, Stage.INTRO_IN + 6, t)
      * (1 - smoothstep(Stage.INTRO_ALL - 8, Stage.INTRO_ALL, t)) : 0;
    return { zoom: lerp(2.4, 1, u), bearing: lerp(-24, 0, u) + breath, pitch: lerp(-10, 0, u) };
  }
  /** The cold open runs while the film stands at its first moment and nobody has touched the globe; any other camera (free, a
   *  battle, a dive) or a play or a seek ends it, and what is left of it is handed to the hand, which eases it back. */
  private stepIntro(frame: Frame, dt: number): void {
    const i = this.intro;
    if (!i.on) return;
    if (Number.isNaN(i.t0)) i.t0 = frame.t;
    const over = frame.t !== i.t0 || this.free !== null || this.battle !== null || this.cam !== null || this.hand.held || this.look.on || i.t >= Stage.INTRO_ALL;
    if (over) {
      const o = this.introOffset();
      i.on = false;
      Object.assign(this.hand, { zoom: this.hand.zoom * o.zoom, bearing: this.hand.bearing + o.bearing, pitch: this.hand.pitch + o.pitch, idle: Math.max(this.hand.idle, 1.6) });
      return;
    }
    i.t += Math.min(dt, 0.1);
  }
  /** Lets go of a turned or zoomed camera and of a glance: after a breath it eases back to the film's line. */
  release(): void { this.hand.idle = 9; this.look.on = false; }
  private easeHand(dt: number): void {
    const h = this.hand, k2 = 1 - Math.exp(-dt / 0.16);
    this.look.w = clamp(this.look.w + (this.look.on ? 1 : -1) * dt / 0.9);
    this.inset.right = lerp(this.inset.right, this.inset.toRight, k2); this.inset.bottom = lerp(this.inset.bottom, this.inset.toBottom, k2); this.inset.top = lerp(this.inset.top, this.inset.toTop, k2);
    if (h.held) return;
    h.idle += dt;
    if (h.idle < 1.6) return;
    const k = 1 - Math.exp(-dt / 0.55);
    h.bearing = lerp(h.bearing, 0, k); h.pitch = lerp(h.pitch, 0, k); h.zoom = lerp(h.zoom, 1, k);
  }

  /* ---- sixty frames a second: if a device cannot hold them, it draws fewer pixels, not fewer frames ---- */
  /** Holds the picture's resolution (a measurement compares two frames: the resolution that follows the device's pace must not
   *  move between them); null lets it follow again. */
  holdScale(scale: number | null): void {
    this.held = scale;
    const want = scale ?? this.pacer.scale;   // let go: back to what the device's pace asks
    if (want !== this.renderScale) { this.renderScale = want; this.sizeLater.ask(); this.owed = true; }
  }
  /** The pace measured anew from the full picture (A-37: once a heavy scene has been built under a cloud and the cloud is gone,
   *  the drop it caused is not left standing for the climb back to undo slowly); a held scale stays held. */
  freshPace(): void {
    if (this.held !== null) return;
    this.pacer.reset();
    if (this.renderScale !== 1) { this.renderScale = 1; this.sizeLater.ask(); this.owed = true; }
  }
  private held: number | null = null;
  private readonly sizeLater = new SizeLater();
  /* judged against the display's own refresh (field3d/shared/quality.ts, Pace): a 30 or 50 Hz projector is not a slow machine */
  private readonly pacer = new Pace({ floor: .55, step: .12, up: .06, slowRun: 24, fastRun: 420 });
  private pace(dt: number): void {
    if (this.held !== null || !this.pacer.sample(dt * 1000)) return;
    this.renderScale = this.pacer.scale; this.sizeLater.ask(); this.owed = true;
  }

  /** The last frame's draw calls and triangles (a tile of the relief baked between two frames is not the frame's). */
  get stats(): { scale: number; calls: number; triangles: number } { return { scale: this.renderScale, ...this.frameInfo }; }

  dispose(): void {
    this.earth.dispose(); this.air.dispose(); this.rivers.dispose(); this.ribbons.dispose(); this.labels.dispose(); this.pins.dispose(); this.glow.dispose(); this.threads.dispose();
    this.field?.dispose(); this.fieldSlot.remove(); this.figures.dispose(); this.spots.dispose(); this.setRoute(null);
    this.renderer.dispose();
  }
}

/** The ground the era's camera ever looks at, with a margin: it is baked sharper than the rest of the earth. */
function theatreOf(ix: EraIndex): Theatre | null {
  const t = ix.beats.map((b) => b.camera.target);
  if (!t.length) return null;
  const lng = t.map((p) => p.lng), lat = t.map((p) => p.lat);
  return { west: Math.min(...lng) - 6, east: Math.max(...lng) + 6, south: Math.min(...lat) - 6, north: Math.max(...lat) + 6 };
}
