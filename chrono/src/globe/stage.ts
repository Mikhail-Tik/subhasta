/* globe/stage.ts — the one place where a frame becomes a picture.

   A frame says where the camera is, where the sun stands, what the air is like and how far each line has come; the stage sets
   those and renders. It keeps no story of its own. The only thing it adds is the viewer's own hand: a drag turns the camera a
   little, a pinch brings it nearer, and when the hand lets go the camera eases back to where the film has it. */
import * as THREE from 'three';
import type { EraIndex } from '../core/era';
import type { Frame, Pose } from '../core/frame';
import { D2R, clamp, lerp } from '../core/math';
import { sunDirection } from '../core/sun';
import { Air } from './air';
import { Earth, type Theatre } from './earth';
import { Glow } from './glow';
import { Labels, type Box } from './labels';
import { Linework, type RiverData } from './linework';
import { Ribbons } from './ribbons';
import { EARTH_RADIUS_KM, PALETTE } from './tokens';

export interface StageOptions { textures: string; rivers: RiverData; labels: HTMLElement }

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(35, 1, 0.004, 400);
  private readonly scene = new THREE.Scene();
  private readonly earth = new Earth();
  private readonly air: Air;
  private readonly rivers: Linework;
  private readonly ribbons: Ribbons;
  private readonly labels: Labels;
  private readonly theatre: Theatre | null;
  private readonly places: Map<string, string>;
  private readonly glow: Glow;
  private readonly light: boolean;
  private width = 1; private height = 1;
  private basePixelRatio = 1; private renderScale = 1;
  private slow = 0; private fast = 0;
  /* the viewer's hand on the globe */
  private hand = { bearing: 0, pitch: 0, zoom: 1, held: false, idle: 0 };
  private readonly up = new THREE.Vector3(); private readonly north = new THREE.Vector3(); private readonly east = new THREE.Vector3();
  private readonly target = new THREE.Vector3(); private readonly head = new THREE.Vector3();
  ready = false;

  constructor(private readonly canvas: HTMLCanvasElement, ix: EraIndex, private readonly opts: StageOptions) {
    this.light = matchMedia('(pointer: coarse)').matches || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(PALETTE.obsidian);
    this.basePixelRatio = Math.min(devicePixelRatio || 1, this.light ? 1.75 : 2);
    this.theatre = theatreOf(ix);
    this.air = new Air(this.basePixelRatio);
    this.rivers = new Linework(opts.rivers, this.theatre);
    this.ribbons = new Ribbons(ix);
    this.labels = new Labels(opts.labels, ix.places, ix.placeChapter);
    this.places = new Map(ix.places.map((p) => [p.name, p.id]));
    this.glow = new Glow();
    this.scene.add(this.earth.mesh, this.air.group, this.rivers.group, this.glow.sprite, this.ribbons.group);
    this.resize();
    this.bindHand();
  }

  async load(onStep: (done: number) => void): Promise<void> {
    await this.earth.build(this.renderer, this.opts.textures, this.theatre, this.light, onStep);
    this.ready = true;
  }

  measureLabels(): void { this.labels.measure(); }

  resize(): void {
    const w = Math.max(1, this.canvas.clientWidth), h = Math.max(1, this.canvas.clientHeight);
    this.width = w; this.height = h;
    const pr = this.basePixelRatio * this.renderScale;
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
  }

  /** True while the viewer's hand has the camera off the film's line: the page keeps drawing until it is back. */
  get handActive(): boolean { const h = this.hand; return h.held || Math.abs(h.bearing) > 0.02 || Math.abs(h.pitch) > 0.02 || Math.abs(h.zoom - 1) > 0.002; }

  draw(frame: Frame, dt: number, keep: Box[]): void {
    this.easeHand(dt);
    const pose = this.place(frame.pose);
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
    this.glow.update(frame, pose.distance);
    this.renderer.render(this.scene, this.camera);
    /* the name of the scene's own place is the one in gold; if the scene's place has no label, the chapter's */
    const named = this.places.get(frame.where.name) ?? '';
    const place = named || (frame.key.chapter.places?.find((p) => p.emphasis)?.id ?? '');
    this.labels.update(this.camera, this.width, this.height, pose.distance, frame.chapterIndex, place, keep);
    this.pace(dt);
  }

  /** Sets the camera from a pose. On a tall screen the same ground must fit a narrow frame, so the lens widens and the camera
      steps back; the scene itself is not changed. */
  private place(p: Pose): Pose {
    const aspect = this.width / this.height;
    const tall = clamp((1.3 - aspect) / (1.3 - 0.45));
    const h = this.hand;
    const pose: Pose = {
      lat: p.lat, lng: p.lng, fov: p.fov + 15 * tall,
      distance: p.distance * (1 + 0.85 * tall) * h.zoom,
      pitch: clamp(p.pitch + h.pitch, 4, 76), bearing: p.bearing + h.bearing,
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
    /* on a tall screen the titles sit above and the timeline below: the place of the scene goes a little above the middle */
    if (tall > 0.05) this.camera.setViewOffset(this.width, this.height, 0, this.height * 0.07 * tall, this.width, this.height);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix(); this.camera.updateMatrixWorld();
    return pose;
  }

  /* ---- the viewer's hand ---- */
  private bindHand(): void {
    const el = this.canvas, touches = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    el.addEventListener('pointerdown', (e) => {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture(e.pointerId);
      this.hand.held = true; pinch = 0;
    });
    el.addEventListener('pointermove', (e) => {
      const was = touches.get(e.pointerId);
      if (!was) return;
      const now = { x: e.clientX, y: e.clientY };
      touches.set(e.pointerId, now);
      if (touches.size === 1) {
        this.hand.bearing = clamp(this.hand.bearing - (now.x - was.x) * 0.22, -70, 70);
        this.hand.pitch = clamp(this.hand.pitch - (now.y - was.y) * 0.14, -24, 18);
      } else if (touches.size === 2) {
        const [a, b] = [...touches.values()] as [{ x: number; y: number }, { x: number; y: number }];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) this.hand.zoom = clamp(this.hand.zoom * (pinch / d), 0.45, 2.2);
        pinch = d;
      }
    });
    const end = (e: PointerEvent): void => { touches.delete(e.pointerId); pinch = 0; if (!touches.size) { this.hand.held = false; this.hand.idle = 0; } };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.hand.zoom = clamp(this.hand.zoom * Math.exp(e.deltaY * 0.0012), 0.45, 2.2); this.hand.idle = 0; }, { passive: false });
  }
  /** Lets go of a turned or zoomed camera: after a breath it eases back to the film's line. */
  release(): void { this.hand.idle = 9; }
  private easeHand(dt: number): void {
    const h = this.hand;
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
    this.earth.dispose(); this.air.dispose(); this.rivers.dispose(); this.ribbons.dispose(); this.labels.dispose(); this.glow.dispose();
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
