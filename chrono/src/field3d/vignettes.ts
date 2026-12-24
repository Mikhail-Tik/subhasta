/* field3d/vignettes.ts — the people of a battlefield seen from an arm's length: the same bodies, faces, clothes and small stories as in the 1:1
   scenes (field3d/room/people.ts, core/stories.ts), set among the army's ranks where the viewer stands in the thick of it (BOARD H-38).

   A vignette is a handful of people about a point of the ground, by hours of the battle: who they are, what they do and say is the data's
   (data/stories/<battle>.ts), with its sources; here they are given the ground's own light, air and relief. They are read and built only when
   the eye is near, and drawn only while it is: from farther off the ranks of the army are what one sees. Everything is a function of the
   seconds handed in, like the rest of the field. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Doing, Figure } from '../types/sandbox';
import type { Tales } from '../core/stories';
import { AIR_GLSL } from './common';
import { SURFACE_GLSL } from './materials';
import { gun, P } from './geometry';
import { thingMaterial } from './things';

/** One place of a field with its people. `at`: the point their metres are counted from (x to the east, z to the south). */
export interface Vignette {
  id: string; at: { lat: number; lng: number };
  /** minutes of the day between which they are there */
  from: number; to: number;
  people: Figure[]; tales: Tales;
  /** what they are at work with: a light field gun with its limber, an empty ammunition chest, a fresh grave with a cross of a split stake; metres of the
   *  same frame, `turn` in degrees (0: to the north) */
  things?: { kind: 'gun' | 'chest' | 'grave'; at: [number, number]; turn: number }[];
}
/** the grounds that have such people */
const PLACES: Readonly<Record<string, () => Promise<{ VIGNETTES: readonly Vignette[] }>>> = { borodino: () => import('../data/stories/borodino-1812') };

/** how near (m) they are read, built, and drawn */
const READ = 400, SEEN = 160, HEARD = 16;

export interface VignettesOptions {
  battle: string; year: number;
  light: Record<string, THREE.IUniform>;
  toLocal(lat: number, lng: number): { x: number; z: number };
  heightAt(x: number, z: number): number;
}
/** What is said now, and where over the ground. */
export interface Said { who: string; text: string; x: number; y: number; z: number }

const PARS = /* glsl */ `
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect;
${AIR_GLSL}
${SURFACE_GLSL}`;
const MAIN = /* glsl */ `
  float lit = 1., far = length(w - uEye);
  if (uShadeOn > .5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((w.xz - uHRect.xy) / uHRect.zw + .5) / s).r; }
  gl_FragColor = vec4(inAir(matt(base * 1.08, n, w, lit), w, far), 1.);`;

/** the paint of a Russian field gun of 1805: a green carriage bound with black iron, a barrel of gun metal */
const PAINT: Partial<Record<number, number>> = { [P.wood]: 0x46573c, [P.steel]: 0x24262a, [P.metal]: 0x9c7a3c, [P.boots]: 0x141312 }, IRON = 4, WOOD = 3;
/** a thing's geometry in the ground's light (things.ts `thingMaterial`: colour, and what catches the sun) */
function thing(kind: NonNullable<Vignette['things']>[number]['kind']): THREE.BufferGeometry {
  const paint = (g: THREE.BufferGeometry, colour: number, shine = WOOD): THREE.BufferGeometry => {
    const n = g.getAttribute('position').count, c = new THREE.Color(colour).convertLinearToSRGB(), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(new Float32Array(n).fill(shine), 1)); g.deleteAttribute('uv');
    return g.index ? g.toNonIndexed() : g;
  };
  if (kind === 'gun') {
    const q = gun('light'), part = q.getAttribute('part'), idx = q.index!, pos: number[] = [], nrm: number[] = [], col: number[] = [], shine: number[] = [], a = q.getAttribute('position'), b = q.getAttribute('normal'), c = new THREE.Color();
    for (let i = 0; i < idx.count; i += 3) {
      const three = [0, 1, 2].map((k) => idx.getX(i + k));
      if (three.some((v) => part.getX(v) === P.flash)) continue;
      for (const v of three) { const k = part.getX(v); c.setHex(PAINT[k] ?? 0x5a4a36).convertLinearToSRGB(); pos.push(a.getX(v), a.getY(v), a.getZ(v)); nrm.push(b.getX(v), b.getY(v), b.getZ(v)); col.push(c.r, c.g, c.b); shine.push(k === P.metal || k === P.steel ? IRON : WOOD); }
    }
    q.dispose();
    const g = new THREE.BufferGeometry();
    for (const [name, list, n] of [['position', pos, 3], ['normal', nrm, 3], ['color', col, 3], ['aKind', shine, 1]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
    return g;
  }
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, colour: number, shine?: number, tilt = 0): THREE.BufferGeometry => paint(new THREE.BoxGeometry(w, h, d).rotateZ(tilt).translate(x, y, z), colour, shine);
  if (kind === 'chest') return mergeGeometries([box(0.92, 0.36, 0.5, 0, 0.18, 0, 0x46573c), box(0.96, 0.05, 0.54, 0, 0.375, 0, 0x3d4d35), ...[-0.3, 0.3].map((x) => box(0.045, 0.38, 0.55, x, 0.2, 0, 0x24262a, IRON))])!;
  /* a mound a man long, of clods, and a stake split at the top with a short stick laid into it */
  const mound = new THREE.IcosahedronGeometry(1, 5), q = mound.getAttribute('position'), v = new THREE.Vector3();
  for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); const n = 1 + 0.09 * Math.sin(v.x * 11 + v.z * 7) * Math.sin(v.y * 9 + v.x * 5) + 0.05 * Math.sin(v.z * 23 + v.x * 17); q.setXYZ(i, v.x * 0.42 * n, Math.max(-0.06, v.y * 0.2 * n), v.z * 0.98 * n); }
  mound.computeVertexNormals();
  return mergeGeometries([paint(mound, 0x4e3d2c), box(0.05, 0.95, 0.045, 0, 0.42, -0.98, 0x8a7350, WOOD, 0.05), box(0.4, 0.035, 0.03, -0.03, 0.74, -0.98, 0x9a835c, WOOD, -0.09)])!;
}

interface Stand { v: Vignette; x: number; z: number; mesh: THREE.Object3D; people: Figure[]; update(t: number): void; now(t: number): { f: Figure; d: Doing; x: number; z: number }[]; dispose(): void }

export class Vignettes {
  readonly group = new THREE.Group();
  private list: readonly Vignette[] | null = null;
  private readonly stands = new Map<string, Stand>();
  private asked = false; private dead = false;
  constructor(private readonly o: VignettesOptions) { this.group.name = 'Люди рядом'; }
  static has(battle: string): boolean { return battle in PLACES; }

  /** `t`: the seconds their doings go by; `minute`: the hour of the battle. */
  update(t: number, minute: number, eye: THREE.Vector3): void {
    if (!this.asked) { this.asked = true; void PLACES[this.o.battle]?.().then((m) => { if (!this.dead) this.list = m.VIGNETTES; }); }
    for (const v of this.list ?? []) {
      const p = this.o.toLocal(v.at.lat, v.at.lng), far = Math.hypot(p.x - eye.x, p.z - eye.z, Math.max(0, eye.y - this.o.heightAt(p.x, p.z) - 40)), here = minute >= v.from && minute < v.to;
      const s = this.stands.get(v.id);
      if (!s) { if (here && far < READ) void this.build(v, p); continue; }
      s.mesh.visible = here && far < SEEN;
      if (s.mesh.visible) s.update(t);
    }
  }
  /** the words being said within hearing of the eye, the nearest first */
  said(t: number, eye: THREE.Vector3): Said[] {
    const out: (Said & { d: number })[] = [];
    for (const s of this.stands.values()) if (s.mesh.visible) for (const { f, d, x, z } of s.now(t)) {
      if (!d.says) continue;
      const far = Math.hypot(x - eye.x, z - eye.z);
      if (far < HEARD) out.push({ who: f.id, text: d.says, x, y: this.o.heightAt(x, z) + (f.height ?? 1.7) + 0.22, z, d: far });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  private building = new Set<string>();
  private stuff: THREE.ShaderMaterial | null = null;
  private async build(v: Vignette, p: { x: number; z: number }): Promise<void> {
    if (this.building.has(v.id)) return;
    this.building.add(v.id);
    const [{ buildPeople }, { withStories }, { beatAt, placeAt }] = await Promise.all([import('./room/people'), import('../core/stories'), import('./room/gait')]);
    if (this.dead) return;
    const people = withStories({ id: v.id, people: v.people } as Parameters<typeof withStories>[0], v.tales).people ?? [];
    const built = buildPeople(people, { year: this.o.year, scene: v.id, field: { uniforms: this.o.light, pars: PARS, main: MAIN, heightAt: (x, z) => this.o.heightAt(p.x + x, p.z + z) } });
    if (!built) return;
    const made: THREE.Mesh[] = [];
    built.mesh.position.set(p.x, 0, p.z);
    built.mesh.updateMatrixWorld(true);
    this.group.add(built.mesh);
    this.stuff ??= thingMaterial(this.o.light);
    for (const q of v.things ?? []) {
      const m = new THREE.Mesh(thing(q.kind), this.stuff), x = p.x + q.at[0], z = p.z + q.at[1];
      /* it stands on the slope as it is: the height of the land before and behind it gives its tilt */
      const a = (q.turn * Math.PI) / 180, fx = -Math.sin(a), fz = -Math.cos(a), front = this.o.heightAt(x + fx, z + fz), back = this.o.heightAt(x - fx, z - fz);
      m.rotation.set(Math.atan2(front - back, 2), a, 0, 'YXZ'); m.position.set(q.at[0], this.o.heightAt(x, z), q.at[1]);
      m.name = q.kind; built.mesh.add(m); made.push(m);
    }
    const none = new Set<string>();
    this.stands.set(v.id, { v, x: p.x, z: p.z, mesh: built.mesh, people, update: (t) => built.update(t, people[0]!.space, none), dispose: () => { built.dispose(); for (const m of made) m.geometry.dispose(); },
      now: (t) => people.flatMap((f) => { const b = f.part ? beatAt(f, t) : null, d = b && b.since > 0.4 && b.left > 0.4 ? f.does![b.does] : undefined, q = placeAt(f, t); return d ? [{ f, d, x: p.x + q.x, z: p.z + q.z }] : []; }) });
  }
  dispose(): void { this.dead = true; for (const s of this.stands.values()) { this.group.remove(s.mesh); s.dispose(); } this.stands.clear(); this.stuff?.dispose(); }
}
