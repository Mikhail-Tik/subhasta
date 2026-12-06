/* globe/stage.ts — the one place where a frame becomes a picture.

   A frame says where the camera is, where the sun stands, what the air is like and how far each line has come; the stage sets
   those and renders. It keeps no story of its own. The only thing it adds is the viewer's own hand: a drag turns the camera a
   little, a pinch brings it nearer, a glance goes to another region of the same moment — and when the hand lets go the camera
   eases back to where the film has it. A finger drawn up or down the picture is not the stage's: it scrolls the film. */
import * as THREE from 'three';
import type { EraIndex } from '../core/era';
import { headAt } from '../core/era';
import type { Frame, Pose } from '../core/frame';
import { D2R, EARTH_KM, R2D, angleBetween, clamp, lerp, lerpAngle, llToVec, slerp, smoother, smoothstep, vecToLl } from '../core/math';
import type { BattleUnit, TacticalBattle } from '../types/chronoglobe';
import { Field } from './field';
import { Figures, type FigurePick } from './figures';
import { sunDirection } from '../core/sun';
import { Air } from './air';
import { Earth, type Theatre } from './earth';
import { Glow } from './glow';
import { Labels, type Box } from './labels';
import { Linework, type RiverData } from './linework';
import { Pins, type PinSpec } from './pins';
import { Ribbons } from './ribbons';
import { EARTH_RADIUS_KM, PALETTE } from './tokens';

export interface StageOptions {
  textures: string; rivers: RiverData; labels: HTMLElement;
  /** A region's pin was touched. */
  pick(regionId: string): void;
  /** A finger drew up or down the picture (pixels), and then let go (pixels per millisecond). */
  swipe(dy: number): void;
  swipeEnd(velocity: number): void;
  /** A leader, a column or a fight was touched on the globe; a unit on a battlefield. */
  pickFigure(p: FigurePick): void;
  pickBattleUnit(u: BattleUnit, battle: TacticalBattle): void;
}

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
  private readonly light: boolean;
  private width = 1; private height = 1;
  private basePixelRatio = 1; private renderScale = 1;
  private slow = 0; private fast = 0;
  /* the viewer's hand on the globe */
  private hand = { bearing: 0, pitch: 0, zoom: 1, held: false, idle: 0 };
  /* a glance at another place of the same moment, and the room an open panel takes from the picture */
  private look = { lat: 0, lng: 0, on: false, w: 0 };
  private readonly projected = new THREE.Vector3();
  private pan: { from: ReturnType<typeof llToVec>; to: ReturnType<typeof llToVec>; elapsed: number; duration: number } | null = null;
  private inset = { right: 0, bottom: 0, toRight: 0, toBottom: 0 };
  /* the battlefield's own panel: at the left on a wide screen, at the foot on a narrow one */
  private fieldInset = { left: 0, bottom: 0 };
  private readonly up = new THREE.Vector3(); private readonly north = new THREE.Vector3(); private readonly east = new THREE.Vector3();
  private readonly target = new THREE.Vector3(); private readonly head = new THREE.Vector3();
  /* the viewer's choice of how near and whom to follow, the battlefield, and the camera's own pose while it is not the film's */
  private level: Level = 'globe';
  private followed: FollowTarget | null = null;
  private readonly field: Field;
  private readonly figures: Figures;
  private route: THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial> | null = null;
  private cam: Pose | null = null;
  battleMinutes = 0;
  private fieldOpacity = 0;
  private settled = false;
  /** The camera's distance in kilometres in the last frame, for the altimeter. */
  distanceKm = 0;
  ready = false;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly ix: EraIndex, private readonly opts: StageOptions) {
    this.light = matchMedia('(pointer: coarse)').matches || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(PALETTE.obsidian);
    this.basePixelRatio = Math.min(devicePixelRatio || 1, this.light ? 1.75 : 2);
    this.theatre = theatreOf(ix);
    this.air = new Air();
    this.rivers = new Linework(opts.rivers, this.theatre);
    this.ribbons = new Ribbons(ix);
    this.labels = new Labels(opts.labels, ix.places, ix.placeChapter);
    this.pins = new Pins(opts.labels, opts.pick);
    this.places = new Map(ix.places.map((p) => [p.name, p.id]));
    this.glow = new Glow();
    this.field = new Field(opts.labels, ix, opts.pickBattleUnit);
    this.figures = new Figures(opts.labels, ix, opts.pickFigure);
    this.scene.add(this.earth.mesh, this.air.group, this.rivers.group, this.glow.sprite, this.ribbons.group);
    this.resize();
    this.bindHand();
  }

  get currentLevel(): Level { return this.level; }
  get following(): FollowTarget | null { return this.followed; }
  get battle(): TacticalBattle | null { return this.field.battle; }
  /** How near the ground: the camera flies there along an arc and stays until another level is chosen. */
  setLevel(level: Level): void { this.level = level; if (level === 'globe') this.followed = null; this.hand.idle = 9; }
  /** The camera follows a leader or a column through the film's days (from near the ground, unless a level is chosen). */
  follow(target: FollowTarget | null): void { this.followed = target; if (target && this.level === 'globe') this.level = 'ground'; this.hand.idle = 9; }
  /** Down onto a battlefield, at an hour (minutes since midnight of its first day); null goes back up. */
  setBattle(battle: TacticalBattle | null, minutes?: number): void {
    this.field.set(battle);
    if (battle) this.battleMinutes = minutes ?? 0;
    this.hand.idle = 9;
  }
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
    const film = frame.pose, b = this.field.battle;
    /* the battlefield is seen almost from above, like the plan on a table, a little tilted so that the ground keeps its depth */
    if (b) return { lat: b.centre.lat - b.extentKm * 0.0006, lng: b.centre.lng, distance: b.extentKm * 2.15, pitch: 22, bearing: 0, fov: 35 };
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
    const from = llToVec(c.lat, c.lng), to = llToVec(goal.lat, goal.lng), gap = angleBetween(from, to) * EARTH_KM;
    const at = vecToLl(slerp(from, to, k));
    const rise = goal.distance + gap * 0.9;
    c.lat = at.lat; c.lng = at.lng;
    c.distance = Math.exp(lerp(Math.log(c.distance), Math.log(gap > 5 ? Math.max(rise, goal.distance) : goal.distance), k));
    c.pitch = lerp(c.pitch, goal.pitch, k); c.bearing = lerpAngle(c.bearing, goal.bearing, k); c.fov = lerp(c.fov, goal.fov, k);
    if (!want && gap < 0.5 && Math.abs(Math.log(c.distance / goal.distance)) < 0.01 && Math.abs(c.pitch - goal.pitch) < 0.3) { this.cam = null; return frame.pose; }
    /* there: the page may stop drawing until something moves again */
    this.settled = !!want && gap < 0.01 && Math.abs(Math.log(c.distance / goal.distance)) < 0.001 && Math.abs(c.pitch - goal.pitch) < 0.02
      && Math.abs(((c.bearing - goal.bearing + 540) % 360) - 180) < 0.02 && Math.abs(c.fov - goal.fov) < 0.02;
    return { ...c };
  }
  /** True while the director's camera is still on its way. */
  get steering(): boolean { return this.cam !== null && !this.settled; }

  async load(onStep: (done: number) => void): Promise<void> {
    await this.earth.build(this.renderer, this.opts.textures, this.theatre, this.light, onStep);
    this.ready = true;
  }

  measureLabels(): void { this.labels.measure(); this.pins.measure(); this.figures.measure(); }

  /** The regions that speak in this chapter, and the one the reading room is open at. */
  setPins(specs: PinSpec[], active: string | null): void { this.pins.set(specs, active); }
  /** Turns the camera to another place of the same moment; the film's own line waits until the hand lets go. */
  glance(lat: number, lng: number): void { this.pan = null; this.look.lat = lat; this.look.lng = lng; this.look.on = true; }
  /** Where a geographic point appears in the current frame. The far side of the globe has no screen label. */
  projectPlace(lat: number, lng: number): { x: number; y: number } | null {
    const v = this.projected.set(...llToVec(lat, lng));
    if (this.camera.position.dot(v) <= 1) return null;
    v.multiplyScalar(1.00002).project(this.camera);
    if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1 || v.z > 1) return null;
    return { x: (v.x + 1) * this.width / 2, y: (1 - v.y) * this.height / 2 };
  }
  /** A camera transition between readings of a place. This line traces the camera, never a historical journey. */
  visit(lat: number, lng: number): void {
    if (!this.look.on) { this.glance(lat, lng); return; }
    const from = llToVec(this.look.lat, this.look.lng), to = llToVec(lat, lng);
    const angle = angleBetween(from, to);
    if (angle < 1e-6) { this.glance(lat, lng); return; }
    this.pan = { from, to, elapsed: 0, duration: Math.min(3.2, 1 + angle * 1.5) };
  }
  /** An open panel covers this much of the picture: the scene moves aside so that its place stays in view. */
  setInset(right: number, bottom: number): void { this.inset.toRight = right; this.inset.toBottom = bottom; }
  /** The battlefield's panel covers this much of the picture, from the left or from the foot. */
  setFieldInset(left: number, bottom: number): void { this.fieldInset.left = left; this.fieldInset.bottom = bottom; }
  zoomBy(deltaY: number): void { this.hand.zoom = clamp(this.hand.zoom * Math.exp(deltaY * 0.0022), 0.45, 2.2); this.hand.idle = 0; }

  resize(): void {
    const w = Math.max(1, this.canvas.clientWidth), h = Math.max(1, this.canvas.clientHeight);
    this.width = w; this.height = h;
    const pr = this.basePixelRatio * this.renderScale;
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
  }

  /** True while the viewer's hand has the camera off the film's line: the page keeps drawing until it is back. */
  get handActive(): boolean {
    const h = this.hand, i = this.inset;
    return !!this.pan || h.held || Math.abs(h.bearing) > 0.02 || Math.abs(h.pitch) > 0.02 || Math.abs(h.zoom - 1) > 0.002 || this.look.on !== (this.look.w > 0.999)
      || (this.look.w > 0.001 && this.look.w < 0.999) || Math.abs(i.right - i.toRight) > 0.5 || Math.abs(i.bottom - i.toBottom) > 0.5;
  }

  draw(frame: Frame, dt: number, keep: Box[]): void {
    this.easeHand(dt);
    const pose = this.place(this.steer(frame, dt));
    this.distanceKm = pose.distance;
    /* a battlefield's plate comes up as the camera comes down to it; the rest of the map steps back */
    const b = this.field.battle;
    this.fieldOpacity = b ? smoothstep(b.extentKm * 9, b.extentKm * 4.2, pose.distance) : 0;
    const onField = this.fieldOpacity > 0.5;
    this.rivers.group.visible = !onField; this.ribbons.group.visible = !onField;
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
    eu.snow!.value = frame.air.snow; eu.saturation!.value = frame.air.saturation; eu.exposure!.value = frame.air.exposure;
    this.rivers.update(pose.distance, frame.air.snow);
    this.ribbons.update(frame, pose.distance);
    if (this.route) { const sc = clamp(pose.distance / 1500, 0.06, 1.4); this.route.material.dashSize = 0.0035 * sc; this.route.material.gapSize = 0.0022 * sc; }
    this.glow.update(frame, pose.distance);
    this.renderer.render(this.scene, this.camera);
    this.field.draw(this.camera, this.width, this.height, this.battleMinutes, this.fieldOpacity);
    /* the name of the scene's own place is the one in gold; if the scene's place has no label, the chapter's */
    const named = this.places.get(frame.where.name) ?? '';
    const place = named || (frame.key.chapter.places?.find((p) => p.emphasis)?.id ?? '');
    const all: Box[] = onField ? [{ x: 0, y: 0, w: this.width, h: this.height }] : keep;
    const flags = this.pins.update(this.camera, this.width, this.height, onField ? 0 : frame.titles, keep);
    const marks = this.figures.update(frame, this.camera, this.width, this.height, pose.distance, flags.length ? keep.concat(flags) : keep, onField);
    this.labels.update(this.camera, this.width, this.height, pose.distance, frame.chapterIndex, place, all.concat(flags, marks));
    this.pace(dt);
  }

  /** Sets the camera from a pose. On a tall screen the same ground must fit a narrow frame, so the lens widens and the camera
      steps back; the scene itself is not changed. */
  private place(p: Pose): Pose {
    const aspect = this.width / this.height;
    const tall = clamp((1.3 - aspect) / (1.3 - 0.45));
    const h = this.hand;
    /* a glance: the target goes to the other place along the great circle, and the camera steps back by the length of the hop */
    let lat = p.lat, lng = p.lng, back = 1;
    if (this.look.w > 0.001) {
      const from = llToVec(p.lat, p.lng), to = llToVec(this.look.lat, this.look.lng), w = smoother(this.look.w);
      const at = vecToLl(slerp(from, to, w));
      lat = at.lat; lng = at.lng;
      back = 1 + 0.75 * w * clamp(angleBetween(from, to) * EARTH_KM / Math.max(300, p.distance * 1.6));
    }
    const near = this.cam !== null || this.field.battle !== null;
    const pose: Pose = {
      lat, lng, fov: p.fov + 15 * tall,
      /* a battlefield's plan is square: on a tall screen it needs no stepping back */
      distance: p.distance * (1 + 0.85 * tall * (this.field.battle ? 0.12 : 1)) * h.zoom * back,
      pitch: clamp(p.pitch + h.pitch, 4, near ? 80 : 76), bearing: p.bearing + h.bearing,
    };
    const la = pose.lat * D2R, lo = pose.lng * D2R, c = Math.cos(la);
    this.target.set(c * Math.cos(lo), Math.sin(la), -c * Math.sin(lo));
    this.up.copy(this.target);
    this.north.set(0, 1, 0).addScaledVector(this.up, -this.up.y).normalize();
    this.east.crossVectors(this.north, this.up).normalize();
    const b = pose.bearing * D2R, pt = pose.pitch * D2R, d = pose.distance / EARTH_RADIUS_KM;
    this.head.copy(this.north).multiplyScalar(Math.cos(b)).addScaledVector(this.east, Math.sin(b));
    this.camera.position.copy(this.target).addScaledVector(this.up, d * Math.cos(pt)).addScaledVector(this.head, -d * Math.sin(pt));
    this.camera.up.copy(this.up);
    this.camera.lookAt(this.target);
    this.camera.fov = pose.fov; this.camera.aspect = aspect;
    /* near the ground the near plane comes in with the camera, or the ground itself would be cut away */
    this.camera.near = clamp(d * 0.2, 0.00004, 0.004);
    /* on a tall screen the titles sit above and the timeline below: the place of the scene goes a little above the middle;
       an open panel moves the scene aside by half its own size */
    const fi = this.field.battle ? this.fieldInset : { left: 0, bottom: 0 };
    const dx = (this.inset.right - fi.left) / 2, dy = Math.max(this.height * 0.07 * tall, this.inset.bottom / 2, fi.bottom / 2);
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) this.camera.setViewOffset(this.width, this.height, dx, dy, this.width, this.height);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix(); this.camera.updateMatrixWorld();
    return pose;
  }

  /* ---- the viewer's hand ---- */
  private bindHand(): void {
    const el = this.canvas, touches = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    /* one finger on a touch screen: drawn up or down it scrolls the film, drawn sideways it turns the camera. The first few
       pixels decide which. A mouse always turns the camera: it has a wheel for the film. */
    let axis: 'none' | 'film' | 'turn' = 'none', travel = { x: 0, y: 0 }, speed = 0, stamp = 0;
    el.addEventListener('pointerdown', (e) => {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture(e.pointerId);
      this.hand.held = true; pinch = 0;
      axis = e.pointerType === 'touch' ? 'none' : 'turn'; travel = { x: 0, y: 0 }; speed = 0; stamp = e.timeStamp;
    });
    el.addEventListener('pointermove', (e) => {
      const was = touches.get(e.pointerId);
      if (!was) return;
      const now = { x: e.clientX, y: e.clientY };
      touches.set(e.pointerId, now);
      if (touches.size === 1) {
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
        this.hand.bearing = clamp(this.hand.bearing - (now.x - was.x) * 0.22, -70, 70);
        this.hand.pitch = clamp(this.hand.pitch - (now.y - was.y) * 0.14, -24, 18);
      } else if (touches.size === 2) {
        axis = 'turn';
        const [a, b] = [...touches.values()] as [{ x: number; y: number }, { x: number; y: number }];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) this.hand.zoom = clamp(this.hand.zoom * (pinch / d), 0.45, 2.2);
        pinch = d;
      }
    });
    const end = (e: PointerEvent): void => {
      touches.delete(e.pointerId); pinch = 0;
      if (touches.size) return;
      this.hand.held = false; this.hand.idle = 0;
      if (axis === 'film') this.opts.swipeEnd(e.timeStamp - stamp < 90 ? speed : 0);
      axis = 'none';
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  /** Lets go of a turned or zoomed camera and of a glance: after a breath it eases back to the film's line. */
  release(): void { this.pan = null; this.hand.idle = 9; this.look.on = false; }
  private easeHand(dt: number): void {
    if (this.pan) {
      const p = this.pan;
      p.elapsed += dt;
      const at = vecToLl(slerp(p.from, p.to, smoother(clamp(p.elapsed / p.duration))));
      this.look.lat = at.lat; this.look.lng = at.lng;
      if (p.elapsed >= p.duration) this.pan = null;
    }
    const h = this.hand, k2 = 1 - Math.exp(-dt / 0.16);
    this.look.w = clamp(this.look.w + (this.look.on ? 1 : -1) * dt / 0.9);
    this.inset.right = lerp(this.inset.right, this.inset.toRight, k2); this.inset.bottom = lerp(this.inset.bottom, this.inset.toBottom, k2);
    if (h.held) return;
    h.idle += dt;
    if (h.idle < 1.6) return;
    const k = 1 - Math.exp(-dt / 0.55);
    h.bearing = lerp(h.bearing, 0, k); h.pitch = lerp(h.pitch, 0, k); h.zoom = lerp(h.zoom, 1, k);
  }

  /* ---- sixty frames a second: if a device cannot hold them, it draws fewer pixels, not fewer frames ---- */
  private pace(dt: number): void {
    if (dt <= 0 || dt > 0.25) return;
    if (dt > 1 / 42) { this.slow++; this.fast = 0; } else if (dt < 1 / 57) { this.fast++; this.slow = Math.max(0, this.slow - 1); }
    if (this.slow > 24 && this.renderScale > 0.55) { this.renderScale = Math.max(0.55, this.renderScale - 0.12); this.slow = 0; this.resize(); }
    else if (this.fast > 420 && this.renderScale < 1) { this.renderScale = Math.min(1, this.renderScale + 0.06); this.fast = 0; this.resize(); }
  }

  get stats(): { scale: number; calls: number; triangles: number } {
    return { scale: this.renderScale, calls: this.renderer.info.render.calls, triangles: this.renderer.info.render.triangles };
  }

  dispose(): void {
    this.earth.dispose(); this.air.dispose(); this.rivers.dispose(); this.ribbons.dispose(); this.labels.dispose(); this.pins.dispose(); this.glow.dispose();
    this.field.dispose(); this.figures.dispose(); this.setRoute(null);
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
