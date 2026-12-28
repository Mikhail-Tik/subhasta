/* field3d/things.ts — the things of a ground (the cartridge's `fieldThings`, schema 2.7): what lies on a field to be looked at,
   taken up, turned and used (task F-4; the author's word of 23 Dec 2026: «вводим предметы поля в схему картриджа, начни с
   Бородина. Предметы бери по источникам»).

   A thing is a record of the cartridge, nothing here knows one by name: its shape is built by the engine's shapes
   (field3d/room/props.ts — the same that build a scene's things, read only when a ground has things), it lies on the relief at
   the record's place under the light of the hour, and in the hand it is the shared hand's (field3d/shared/hand.ts). What is
   seen of a thing is a function of the record and of two states the viewer sets: taken up or not, used or not. */
import * as THREE from 'three';
import type { FieldThing } from '../types/chronoglobe';
import type { Worn } from './geometry';
import { AIR_GLSL } from './common';
import { SURFACE_GLSL } from './materials';
import { createHand, measure, type Hand } from './shared/hand';
import { doStep, firearmOf, freshGun, loaded, pull, type Gun, type Pull } from './musket';

export interface Placed {
  thing: FieldThing;
  mesh: THREE.Mesh;
  /** where it lies on the ground (the ground's own metres) and the height of the land under it */
  x: number; y: number; z: number;
  /** its bounding radius, m */
  size: number;
  /** 0 as it lies, 1 with its action done (a bayonet fixed, a canister opened) */
  state: number;
  /** how high over the land (`y`) the thing is: a hand's breadth when it lies, a man's head when he wears it */
  lift: number;
  /** it is on a man now (F-33): he shows it himself, its own mesh is drawn only in the viewer's hand */
  worn: boolean;
  /** where it lies when no man keeps it: the record's spot */
  spot: { x: number; y: number; z: number };
  /** the way its keeper faces (radians clockwise from north), while a man keeps it */
  facing?: number;
  /** the crowd's name for the man who keeps it now */
  on?: { row: number; man: number };
  /** its record names a unit, and no man or gun of that unit stands on the ground at this hour: it lies on its spot meanwhile */
  away: boolean;
  /** a firearm (F-39): how far it is loaded, how many times it was fired — from the first motion made with it */
  gun?: Gun;
}

/** The things one looks through (F-37; the author's word of 24 Dec 2026: «брать подзорную трубу и видеть вдаль») and the field of
 *  each, degrees from top to bottom of the picture: a field spyglass of the time narrows the eye's 45° to 4,5° — about ten times
 *  nearer. The power is ours (a reconstruction: no record of the glass gives it), the same as the glass of the 1:1 scenes. */
export const GLASS_FIELD: Readonly<Record<string, number>> = { 'pokl-spyglass': 4.5 };
/** The field of the glass a thing is, degrees; null — it is not one. */
export const glassOf = (thing: Pick<FieldThing, 'shape'>): number | null => GLASS_FIELD[thing.shape] ?? null;

/** The things that are a plan of the field (F-38; the author's word of 24 Dec 2026: «взять карту… план будет экстраполировать на
 *  реальную землю»): spread out, their signs lie on the land itself. */
export const MAP_SHAPES: ReadonlySet<string> = new Set(['field-map', 'field-map-1812']);
export const isMap = (thing: Pick<FieldThing, 'shape'>): boolean => MAP_SHAPES.has(thing.shape);
/** What a plan lays on the land when it is spread: 'signs' — the lines, arrows and names of the troops at the field's hour (a
 *  plan the package holds only as the land's key, F-38); 'survey' — the sheet's own drawing, as far as the package has it (the
 *  French survey of 1812: its woods and the edge of what it covers, F-42). */
export type MapLay = 'signs' | 'survey';
export const MAP_LAYS: Readonly<Record<string, MapLay>> = { 'field-map': 'signs', 'field-map-1812': 'survey' };

/** A mark the glass may be laid on: a battalion where it stands now, a work, a village — and how wide it is, metres. */
export interface GlassMark { name: string; x: number; z: number; wide?: number }
/** What a glass is laid on: of the marks, the one nearest to the axis of the view within the round of the glass (`field` degrees
 *  across; a wide mark is met as far as it reaches), the nearer of two on one line; its distance in metres. `bearing`: degrees
 *  clockwise from north (x east, z south). `seen` leaves out a mark the land hides (a battalion behind a crest is not what the
 *  glass shows). Null — open land. */
export function laidOn(eye: { x: number; z: number }, bearing: number, marks: readonly GlassMark[], field: number, seen?: (m: GlassMark) => boolean): { name: string; metres: number; x: number; z: number } | null {
  const b = (bearing * Math.PI) / 180, fx = Math.sin(b), fz = -Math.cos(b);
  let best: { name: string; metres: number; off: number; x: number; z: number } | null = null;
  for (const m of marks) {
    const dx = m.x - eye.x, dz = m.z - eye.z, along = dx * fx + dz * fz;
    if (along < 20) continue;
    const across = Math.abs(dx * fz - dz * fx), d = Math.hypot(dx, dz);
    const off = Math.max(0, Math.atan2(across, along) - Math.atan2((m.wide ?? 0) / 2, d));
    if (off > ((field / 2) * Math.PI) / 180) continue;
    if (best && !(off < best.off - 0.004 || (Math.abs(off - best.off) <= 0.004 && d < best.metres))) continue;
    if (seen && !seen(m)) continue;
    if (!best || off < best.off - 0.004 || (Math.abs(off - best.off) <= 0.004 && d < best.metres)) best = { name: m.name, metres: d, off, x: m.x, z: m.z };
  }
  return best && { name: best.name, metres: best.metres, x: best.x, z: best.z };
}
/** The line under the round of the glass: what it is laid on, how far, on what bearing — «Шевардинский редут · 2,1 км · пеленг 248°». */
export function glassLine(hit: { name: string; metres: number } | null, bearing: number): string {
  const b = `пеленг ${Math.round(((bearing % 360) + 360) % 360) % 360}°`;
  if (!hit) return b;
  const far = hit.metres < 995 ? `${Math.round(hit.metres / 10) * 10} м` : `${(Math.round(hit.metres / 100) / 10).toFixed(1).replace('.', ',')} км`;
  return `${hit.name} · ${far} · ${b}`;
}

/** The man who keeps a thing, as the ground's army gives him (field3d/army.ts `keeper`); `row` and `man` — the crowd's own name
 *  for him. */
export interface Keeper { x: number; y: number; z: number; yaw: number; mounted: boolean; row?: number; man?: number }

/** What the figure of the keeper is drawn without while the viewer holds his thing (F-36; the crowd's `take`, lane L's L-54): his
 *  headgear, what his hand carries, the bayonet alone, his knapsack, the pouch on its belt, the sidearm at his side. Null — the
 *  figure does not show the thing (pistols and a musket at the saddle are not drawn on a rider), so nothing of his changes. */
export function takenOf(thing: Pick<FieldThing, 'shape' | 'kept'>): Worn | null {
  switch (thing.kept?.how) {
    case 'head': return 'headgear';
    case 'back': return 'pack';
    case 'hands': return thing.shape === 'field-bayonet' ? 'bayonet' : 'carried';
    case 'belt': return 'belt';
    case 'side': return 'side';
    default: return null;
  }
}

/** Where on its keeper a thing is (F-33): metres forward, to the right and up from the spot the man stands on; `worn` — he wears
 *  or holds it (a kiver, a musket), as against a shot lying by a gun. A man's measures: his head 1,72 m, a musket at his chest
 *  1,25 m, a knapsack on his back 1,30 m, a pouch on its belt at the right hip, a sidearm at the left; a rider half a man higher,
 *  holsters before the saddle. The numbers are the frame's own (proposed to lanes L and H on the board: a figure's own hand,
 *  shoulder and head will replace them when the figures give them). */
export function attachment(how: NonNullable<FieldThing['kept']>['how'], mounted: boolean): { forward: number; right: number; up: number; worn: boolean } {
  const ride = mounted ? 0.75 : 0;
  switch (how) {
    case 'head': return { forward: 0, right: 0, up: 1.72 + ride, worn: true };
    case 'hands': return mounted ? { forward: 0.1, right: 0.38, up: 1.9, worn: true } : { forward: 0.25, right: 0.05, up: 1.25, worn: true };
    case 'back': return { forward: -0.22, right: 0, up: 1.3 + ride, worn: true };
    case 'belt': return { forward: -0.05, right: 0.2, up: 0.95 + ride, worn: true };
    case 'side': return { forward: 0, right: -0.22, up: 0.9 + ride, worn: true };
    case 'saddle': return mounted ? { forward: 0.45, right: 0.25, up: 1.35, worn: true } : { forward: 0, right: -0.22, up: 0.9, worn: true };
    case 'gun': return { forward: -0.6, right: 1.3, up: 0, worn: false };
    default: return { forward: 0, right: 0, up: 0, worn: false };
  }
}
/** The point of the world a kept thing is at: its keeper's spot moved by the attachment, in his own frame (he faces `yaw`,
 *  radians clockwise from north: forward is (sin, −cos) on the ground's x east and z south). */
export function keptAt(k: Keeper, how: NonNullable<FieldThing['kept']>['how']): { x: number; y: number; z: number; lift: number; worn: boolean } {
  const a = attachment(how, k.mounted), fx = Math.sin(k.yaw), fz = -Math.cos(k.yaw), rx = Math.cos(k.yaw), rz = Math.sin(k.yaw);
  return { x: k.x + fx * a.forward + rx * a.right, y: k.y, z: k.z + fz * a.forward + rz * a.right, lift: a.up, worn: a.worn };
}
/** Which of a unit's figures keeps a thing: its gun, a rider, a man on foot. */
export const keeperKind = (how: NonNullable<FieldThing['kept']>['how']): 'foot' | 'horse' | 'gun' => (how === 'gun' ? 'gun' : how === 'saddle' ? 'horse' : 'foot');

/** The thing a look falls on: the nearest of those whose middle the ray passes within a hand's breadth of — and a little more
 *  with distance, so that a thing some way off is found by a finger as one at the feet is. −1: none within `reach`. */
export function thingAt(list: readonly (Pick<Placed, 'x' | 'y' | 'z' | 'size'> & { lift?: number })[], origin: { x: number; y: number; z: number }, dir: { x: number; y: number; z: number }, reach = 45): number {
  let best = -1, bestD = Infinity;
  for (let i = 0; i < list.length; i++) {
    const t = list[i]!, cy = t.y + Math.max(t.lift ?? 0, Math.min(0.25, t.size * 0.5));
    const ox = t.x - origin.x, oy = cy - origin.y, oz = t.z - origin.z;
    const along = ox * dir.x + oy * dir.y + oz * dir.z;
    if (along <= 0 || along > reach) continue;
    const off = Math.sqrt(Math.max(0, ox * ox + oy * oy + oz * oz - along * along));
    if (off <= Math.max(0.35, t.size * 0.7) + along * 0.014 && along < bestD) { best = i; bestD = along; }
  }
  return best;
}

/** Where a man stands to look at a thing: `back` metres from it, on the side he comes from, turned to it. */
export function standBy(thing: { x: number; z: number }, eye: { x: number; z: number }, back = 2): { x: number; z: number; bearing: number } {
  let dx = eye.x - thing.x, dz = eye.z - thing.z;
  const d = Math.hypot(dx, dz);
  /* straight over it (or on it): he steps back to the south, as a map is read */
  if (d < 0.05) { dx = 0; dz = 1; } else { dx /= d; dz /= d; }
  const x = thing.x + dx * back, z = thing.z + dz * back;
  return { x, z, bearing: ((Math.atan2(thing.x - x, -(thing.z - z)) * 180) / Math.PI + 360) % 360 };
}

/** Where a man stands to look at a thing another man wears: face to face with him, `back` metres before him — or behind him,
 *  for what he carries on his back — turned to him. `facing`: the way the keeper faces, radians clockwise from north. */
export function standBefore(thing: { x: number; z: number }, facing: number, back = 2.2, behind = false): { x: number; z: number; bearing: number } {
  const f = behind ? -1 : 1, x = thing.x + Math.sin(facing) * back * f, z = thing.z - Math.cos(facing) * back * f;
  return { x, z, bearing: ((Math.atan2(thing.x - x, -(thing.z - z)) * 180) / Math.PI + 360) % 360 };
}

/** How far down (degrees, negative) an eye `eye` metres over the land looks at a thing `back` metres off and `drop` metres lower. */
export function lookDown(eye: number, back: number, drop = 0): number {
  return -Math.min(70, Math.max(8, (Math.atan2(eye + drop, back) * 180) / Math.PI));
}
/** …and at a thing a man wears: `rise` metres over (or under) the eye — level at his kiver, a little down at his belt. */
export function lookAtWorn(back: number, rise: number): number {
  return Math.min(20, Math.max(-70, (Math.atan2(rise, back) * 180) / Math.PI));
}

/** A thing's state as a ground gives and takes it (a lesson's stop, a link): which thing's card is open, whether the thing is in
 *  the hand, whether its action is done. */
export interface ThingState { id: string; hand: boolean; used: boolean }
/** The state as a short string for an address or a file, and back: «borodino-musket-1808», «…,h», «…,u», «…,h,u». */
export function thingCode(s: ThingState): string { return [s.id, ...(s.hand ? ['h'] : []), ...(s.used ? ['u'] : [])].join(','); }
export function thingFrom(code: string): ThingState | null {
  const [id, ...flags] = code.split(',');
  if (!id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || flags.length > 2 || flags.some((f) => f !== 'h' && f !== 'u') || new Set(flags).size !== flags.length) return null;
  return { id, hand: flags.includes('h'), used: flags.includes('u') };
}

export interface ThingsOptions {
  things: readonly FieldThing[];
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** the ground's light and air (the uniforms its works are drawn with) */
  light: Record<string, THREE.IUniform>;
  toLocal(lat: number, lng: number): { x: number; z: number };
  heightAt(x: number, z: number): number;
  exposure(): number;
  /** the man (or the gun) of a unit that keeps a thing now, the one nearest to the thing's recorded place — the ground's army
   *  knows him; null: no one does */
  keeper?(unitId: string, kind: 'foot' | 'horse' | 'gun', near: { x: number; z: number }): Keeper | null;
  /** the viewer has a man's thing in the hand: the crowd draws that one man without it; null — it is his again */
  taken?(from: { row: number; man: number; what: Worn } | null): void;
  /** the part of the picture free of the thing's card (field3d/shared/hand.ts) */
  frame?(): { w: number; h: number; x: number; y: number };
}

/** The light of a thing lying on the ground: the ground's own — the sun and the sky of the hour, the shade of the relief, the air
 *  between — as its works are lit (field3d/works.ts), on the thing's own turned faces; metal catches the sun; and near the eye a
 *  thin gilt edge says that it can be taken up. */
export function thingMaterial(shared: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: shared, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec3 color; attribute float aKind; varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
      void main() { vC = color; vN = normalize(mat3(modelMatrix) * normal); vK = aKind; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
      uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
      ${AIR_GLSL}
      ${SURFACE_GLSL}
      varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK;
      void main() {
        vec3 n = normalize(vN), e = normalize(uEye - vW), c = vC * 1.25;
        if (dot(n, e) < 0.0) n = -n;
        float d = length(vW - uEye);
        if (vK > 3.5) c *= 0.9 + 0.45 * pow(max(dot(n, normalize(uSun + e)), 0.0), 14.0);
        float lit = 1.0;
        if (uShadeOn > 0.5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / s).r; }
        vec3 col = matt(c, n, vW, lit);
        col += vec3(0.83, 0.69, 0.22) * 0.09 * pow(1.0 - max(dot(n, e), 0.0), 2.0) * (1.0 - smoothstep(12.0, 90.0, d));
        gl_FragColor = vec4(inAir(col, vW, d), 1.0);
      }`,
  });
}

/** how far off (m) a thing is drawn: beyond it a musket is less than a pixel, and its draw call is not spent */
const SEEN = 260;
const KIND = { metal: 4, other: 3 } as const;

export class FieldThings {
  readonly list: Placed[] = [];
  readonly group = new THREE.Group();
  private readonly material: THREE.ShaderMaterial;
  private readonly hand: Hand;
  private shapes: Record<string, (state: number) => THREE.BufferGeometry> | null = null;
  private dead = false;
  private readonly tmp = new THREE.Vector3();
  private takenKey = '';
  private levelled = '';

  constructor(private readonly o: ThingsOptions) {
    this.group.name = 'Вещи поля';
    this.material = thingMaterial(o.light);
    this.hand = createHand({ scene: o.scene, camera: o.camera, exposure: o.exposure, ...(o.frame ? { frame: o.frame } : {}) });
    o.scene.add(this.group);
  }

  /** The shapes are read (a part of the page that a ground without things never asks for) and the things laid on the land. */
  async build(): Promise<void> {
    if (!this.o.things.length) return;
    const { SHAPES, FEEL } = await import('./room/props');
    if (this.dead) return;
    this.shapes = SHAPES;
    for (const thing of this.o.things) {
      const build = SHAPES[thing.shape];
      if (!build) continue;
      const q = this.o.toLocal(thing.at.lat, thing.at.lng), y = this.o.heightAt(q.x, q.z);
      const mesh = new THREE.Mesh(this.dress(build(0), thing.feel ?? FEEL[thing.shape]), this.material);
      mesh.position.set(q.x, y + 0.012, q.z);
      mesh.rotation.y = ((thing.turn ?? 0) * Math.PI) / 180;
      mesh.name = thing.id;
      mesh.visible = false;
      this.group.add(mesh);
      this.list.push({ thing, mesh, x: q.x, y, z: q.z, size: measure(mesh.geometry).size, state: 0, lift: 0.12, worn: false, away: false, spot: { x: q.x, y, z: q.z } });
    }
  }
  /** a shape's geometry made fit for the ground's light: which of its faces are metal (they catch the sun) */
  private dress(g: THREE.BufferGeometry, feel: string | undefined): THREE.BufferGeometry {
    const n = g.getAttribute('position').count;
    g.setAttribute('aKind', new THREE.Float32BufferAttribute(new Float32Array(n).fill(feel === 'metal' ? KIND.metal : KIND.other), 1));
    return g;
  }

  byId(id: string): Placed | undefined { return this.list.find((p) => p.thing.id === id); }
  /** the thing under a look, among those near enough to be seen */
  at(origin: THREE.Vector3, dir: THREE.Vector3, reach = 45): Placed | null {
    const i = thingAt(this.list, origin, dir, reach);
    return i < 0 ? null : this.list[i]!;
  }
  /** the id of the thing in the hand ('' when none is up) */
  /** a plan of the field spread out (its action done) — in the hand or lying where it was laid; '' — none */
  get spread(): string { return this.list.find((p) => p.state === 1 && isMap(p.thing))?.thing.id ?? ''; }
  /** the spread plan that lays this on the land; '' — none */
  spreadOf(lay: MapLay): string { return this.list.find((p) => p.state === 1 && MAP_LAYS[p.thing.shape] === lay)?.thing.id ?? ''; }
  /** the glass raised to the eye: a thing one looks through, in the hand and put to its use; '' — none */
  get looking(): string {
    const id = this.holding, p = id ? this.byId(id) : undefined;
    return p && p.state === 1 && glassOf(p.thing) !== null ? id : '';
  }
  get holding(): string { return this.hand.holding ? this.hand.held?.name ?? '' : ''; }
  /** the firearm levelled at the shoulder (F-39): in the hand, loaded or just fired, brought up; '' — none */
  get aiming(): string { return this.levelled && this.holding === this.levelled ? this.levelled : ''; }
  /** how far a firearm is loaded (a fresh, empty piece before the first motion); null for a thing that is no firearm */
  gun(id: string): Gun | null {
    const p = this.byId(id);
    if (!p || !firearmOf(p.thing)) return null;
    return (p.gun ??= freshGun());
  }
  /** one motion of loading more — made with the piece in the hand and down from the shoulder */
  load(id: string): Gun | null {
    const p = this.byId(id), g = this.gun(id);
    if (!p || !g || this.holding !== id || this.levelled) return g;
    return (p.gun = doStep(g));
  }
  /** to the shoulder (only a loaded piece in the hand), or down again */
  level(id: string, on: boolean): boolean {
    const p = this.byId(id), f = p && firearmOf(p.thing), g = this.gun(id);
    if (!on) { if (this.levelled === id || !id) { this.levelled = ''; this.hand.shoulder(null); } return false; }
    if (!p || !f || !g || this.holding !== id || !loaded(g)) return false;
    this.levelled = id; this.hand.shoulder(f);
    return true;
  }
  /** the trigger pulled with the piece at the shoulder: a shot (the hand takes the recoil), a miss of fire, or nothing */
  fire(id: string): Pull | null {
    const p = this.byId(id), g = this.gun(id);
    if (!p || !g || this.aiming !== id) return null;
    const r = pull(g, id);
    p.gun = r.gun;
    if (r.fired) this.hand.kick();
    return r;
  }
  /** a thing is up, or on its way back to its place */
  get busy(): boolean { return this.hand.held !== null; }

  take(id: string): boolean {
    const p = this.byId(id);
    if (!p) return false;
    this.hand.take({ mesh: p.mesh, ...measure(p.mesh.geometry) });
    return true;
  }
  put(): void { this.level('', false); this.hand.put(); }
  turn(dx: number, dy: number): void { this.hand.turn(dx, dy); }
  zoom(f: number): void { this.hand.zoom(f); }
  /** «Применить»: the thing's action done, or undone; its shape is built anew in that state. Returns the state it now has. */
  use(id: string): number {
    const p = this.byId(id), build = p && this.shapes?.[p.thing.shape];
    if (!p || !build || !p.thing.action) return 0;
    p.state = p.state ? 0 : 1;
    const was = p.mesh.geometry;
    p.mesh.geometry = this.dress(build(p.state), p.thing.feel ?? (p.thing.shape.includes('shot') ? 'metal' : undefined));
    was.dispose();
    p.size = measure(p.mesh.geometry).size;
    /* in the hand it stays in the hand, now measured anew (a musket with its bayonet is held a little farther) */
    if (this.hand.held === p.mesh) this.hand.take({ mesh: p.mesh, ...measure(p.mesh.geometry) });
    return p.state;
  }

  /** Once a frame, after the camera stands. True while a thing is in the hand or on its way.
   *  A thing a man keeps (F-33) goes with him: where he stands at this second of the battle's clock, there it is — on his head,
   *  in his hands, on his back; he shows it himself, so its own mesh is drawn only when the viewer has taken it. A shot goes with
   *  its gun and lies by it. Where no man of the unit stands (before it comes, after it has gone), the thing lies on its spot. */
  update(dt: number): boolean {
    const c = this.o.camera.position, held = this.hand.held;
    for (const p of this.list) {
      const kept = p.thing.kept, k = kept?.by && this.o.keeper ? this.o.keeper(kept.by, keeperKind(kept.how), p.spot) : null;
      p.away = !!kept?.by && !!this.o.keeper && !k;
      if (k && kept) {
        const at = keptAt(k, kept.how);
        p.x = at.x; p.y = at.y; p.z = at.z; p.lift = Math.max(0.12, at.lift); p.worn = at.worn; p.facing = k.yaw;
        if (k.row !== undefined && k.man !== undefined) p.on = { row: k.row, man: k.man }; else delete p.on;
        /* its place to come back to: on the man (the hand is told while it holds the thing), or on the ground by the gun */
        this.tmp.set(at.x, at.y + at.lift + (at.worn ? 0 : 0.012), at.z);
        if (p.mesh === held) this.hand.rehome(this.tmp); else p.mesh.position.copy(this.tmp);
      } else if (p.worn || p.x !== p.spot.x || p.z !== p.spot.z) {
        p.x = p.spot.x; p.y = p.spot.y; p.z = p.spot.z; p.lift = 0.12; p.worn = false; delete p.facing; delete p.on;
        this.tmp.set(p.x, p.y + 0.012, p.z);
        if (p.mesh === held) this.hand.rehome(this.tmp); else p.mesh.position.copy(this.tmp);
      }
      p.mesh.visible = p.mesh === held || (!p.worn && Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) < SEEN);
    }
    /* the thing in the hand was on a man: he is drawn without it till it is back on him (one hand, one thing, one man) */
    /* a glass put to its use is at the eye: out of the picture, the world behind it undimmed */
    this.hand.aside(!!this.looking);
    /* a piece at the shoulder comes down with the hand (the thing was put back, another was taken) */
    if (this.levelled && this.holding !== this.levelled) this.level('', false);
    const mine = held ? this.list.find((p) => p.mesh === held) : undefined, what = mine?.worn && mine.on ? takenOf(mine.thing) : null;
    const from = what ? { row: mine!.on!.row, man: mine!.on!.man, what } : null, key = from ? `${from.row}:${from.man}:${from.what}` : '';
    if (key !== this.takenKey) { this.takenKey = key; this.o.taken?.(from); }
    return this.hand.update(dt);
  }

  dispose(): void {
    this.dead = true;
    if (this.takenKey) this.o.taken?.(null);
    this.hand.dispose();
    this.o.scene.remove(this.group);
    for (const p of this.list) p.mesh.geometry.dispose();
    this.material.dispose();
    this.list.length = 0;
  }
}
