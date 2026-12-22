/* globe/threads.ts — the threads of synchrony: from the place of the scene to the places of its «В это же время».

   The ribbon beside the caption says what went on elsewhere that day (core/sametime.ts); the threads show where. The same two lines,
   the same rule. A thread is a hair of parchment light lifted off the ground — never a march: no colour of a side, no width that
   could be read as a number, no arrow. It runs out as the scene's titles come in and goes out with them; while the scene is held a
   spark goes along it once. All of it is a function of the frame. Only the cold open (stage.ts, A-1) has a clock of the page's own:
   the threads light one after the other as the camera comes in. One draw call. */
import * as THREE from 'three';
import type { EraIndex } from '../core/era';
import type { Frame } from '../core/frame';
import { type SameLine, sameTimeOf } from '../core/sametime';
import { angleBetween, clamp, llToVec, slerp, smoothstep } from '../core/math';
import type { Box } from './labels';
import { PALETTE } from './tokens';

export const MAX_THREADS = 2;
/** the seconds of the cold open at which a thread starts, how long it runs, and the pause before the next one */
const OPEN = { at: 8, run: 3.4, next: 2.4 } as const;
/** the second by which every thread of the cold open is out */
export const OPEN_ALL = OPEN.at + OPEN.run + OPEN.next * (MAX_THREADS - 1);
const STEPS = 72, GROUND = 1.0022;

export interface ThreadState { grow: number; light: number; spark: number }
/** One thread at a frame: how far it has run out, how bright it is, where its spark is (below 0: none). `open`: the seconds of the
 *  cold open; Infinity when there is none. */
export function threadAt(frame: Pick<Frame, 'flight' | 'held' | 'titles'>, k: number, open = Infinity): ThreadState {
  const start = OPEN.at + OPEN.next * k, lit = Number.isFinite(open) ? smoothstep(start, start + OPEN.run, open) : 1;
  const landing = frame.flight >= 0.5, holding = frame.flight === 0;
  const out = landing ? smoothstep(0.2 * k, 0.8 + 0.2 * k, frame.titles) : 1;
  const s = (frame.held - 0.14 - 0.12 * k) / 0.42;
  return { grow: Math.min(lit, out), light: landing || holding ? 1 : clamp(frame.titles), spark: holding && lit === 1 && s > 0 && s < 1 ? s * s * (3 - 2 * s) : -1 };
}

const VERT = /* glsl */ `
attribute vec3 ahead;
attribute float side, along, line;
uniform vec2 uRes;
uniform vec3 uGrow[${MAX_THREADS}];
varying float vAlong, vSide;
varying vec3 vState;
void main(){
  vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0), b = projectionMatrix * modelViewMatrix * vec4(position + ahead * .004, 1.0);
  vec2 d = (b.xy / max(b.w, 1e-4) - a.xy / max(a.w, 1e-4)) * uRes;
  d = length(d) > 1e-6 ? normalize(d) : vec2(1., 0.);
  a.xy += vec2(-d.y, d.x) * side * 5. / uRes * a.w;      /* 2.5 px each way: a hair and the light about it */
  vAlong = along; vSide = side; vState = line < .5 ? uGrow[0] : uGrow[1];
  gl_Position = a;
}`;
const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColor;
varying float vAlong, vSide;
varying vec3 vState;
void main(){
  float grow = vState.x, light = vState.y, spark = vState.z;
  if (grow <= 0. || vAlong > grow) discard;
  float r = abs(vSide) * 2.5, hair = 1. - smoothstep(.45, 1.15, r), halo = exp(-r * r * .7);
  float head = grow < 1. ? exp(-(grow - vAlong) * 26.) : 0.;
  float run = spark >= 0. ? exp(-pow((vAlong - spark) * 24., 2.)) * smoothstep(0., .08, spark) * (1. - smoothstep(.9, 1., spark)) : 0.;
  float ends = smoothstep(0., .06, vAlong);              /* it leaves its own place quietly */
  float a = (hair * (.5 + .34 * vAlong) + halo * .13) * ends + (head + run) * (hair * .7 + halo * .55);
  gl_FragColor = vec4(mix(uColor, vec3(1., .93, .74), clamp(head + run, 0., 1.)), clamp(a, 0., 1.) * light);
}`;

const hit = (a: Box, b: Box): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class Threads {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private scene = '';
  private lines: SameLine[] = [];
  private readonly states: ThreadState[] = [];
  private readonly names: { el: HTMLElement; text: HTMLElement; v: THREE.Vector3; w: number; h: number; on: boolean }[] = [];
  private readonly p = new THREE.Vector3();
  private readonly toCam = new THREE.Vector3();

  constructor(root: HTMLElement, private readonly ix: EraIndex) {
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uRes: { value: new THREE.Vector2(1, 1) }, uColor: { value: new THREE.Color(PALETTE.parchment) }, uGrow: { value: Array.from({ length: MAX_THREADS }, () => new THREE.Vector3(0, 0, -1)) } },
    }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 7;
    for (let k = 0; k < MAX_THREADS; k++) {
      const el = document.createElement('div'), text = document.createElement('span');
      el.className = 'cg-lab cg-lab-place'; el.setAttribute('aria-hidden', 'true');      // the ribbon says the same, in words
      text.className = 'cg-lab-name'; el.append(text); root.append(el);
      this.names.push({ el, text, v: new THREE.Vector3(), w: 0, h: 0, on: false });
    }
  }

  /** The threads' places, for a test and for the page's own questions. */
  get places(): string[] { return this.lines.map((l) => l.place); }

  update(frame: Frame, width: number, height: number, hide: boolean, open = Infinity): void {
    const key = `${frame.key.index}|${this.ix.has('synchrony') ? 1 : 0}`;
    if (key !== this.scene) { this.scene = key; this.take(frame); }
    this.mesh.visible = !hide && this.lines.length > 0;
    if (!this.mesh.visible) return;
    const u = this.mesh.material.uniforms, g = u.uGrow!.value as THREE.Vector3[];
    (u.uRes!.value as THREE.Vector2).set(width, height);
    for (let k = 0; k < MAX_THREADS; k++) {
      const s = this.states[k] = threadAt(frame, k, open);
      g[k]!.set(k < this.lines.length ? s.grow : 0, s.light, s.spark);
    }
    this.mesh.visible = g.some((s) => s.x > 0 && s.y > 0.004);
  }

  /** The names at the far ends, after the marks and before the names of the map: each only where it is free. The boxes they took. */
  label(camera: THREE.PerspectiveCamera, width: number, height: number, keep: Box[]): Box[] {
    const taken: Box[] = [];
    this.names.forEach((n, k) => {
      const s = this.states[k];
      let on = this.mesh.visible && k < this.lines.length && !!s && s.grow > 0.97 && s.light > 0.5;
      if (on) on = this.toCam.copy(camera.position).sub(n.v).normalize().dot(this.p.copy(n.v).normalize()) > 0.12;
      if (on) {
        this.p.copy(n.v).project(camera);
        const x = (this.p.x + 1) / 2 * width, y = (1 - this.p.y) / 2 * height;
        const box = (left: boolean): Box => ({ x: left ? x - n.w + 6 : x - 6, y: y - n.h / 2 - 3, w: n.w, h: n.h + 6 });
        const free = (b: Box): boolean => b.x >= 16 && b.x + b.w <= width - 16 && b.y >= 8 && b.y + b.h <= height - 8 && !keep.some((t) => hit(b, t)) && !taken.some((t) => hit(b, t));
        const left = !free(box(false));
        on = this.p.z < 1 && (!left || free(box(true)));
        if (on) { taken.push(box(left)); n.el.classList.toggle('cg-lab-left', left); n.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`; }
      }
      if (on !== n.on) { n.on = on; n.el.classList.toggle('cg-lab-on', on); }
    });
    return taken;
  }

  /** The lines of the scene in front, and their hair. */
  private take(frame: Frame): void {
    const here = frame.where.coord ?? frame.at;
    this.lines = sameTimeOf(this.ix, frame.key.day, here, frame.key.chapterIndex, MAX_THREADS).filter((l) => l.at);
    const pos: number[] = [], ahead: number[] = [], side: number[] = [], along: number[] = [], line: number[] = [], index: number[] = [];
    const a = llToVec(here.lat, here.lng);
    this.lines.forEach((l, k) => {
      const b = llToVec(l.at!.lat, l.at!.lng), w = angleBetween(a, b), lift = Math.min(0.17, Math.max(0.0012, w * 0.17)), base = pos.length / 3;
      const point = (t: number): THREE.Vector3 => { const v = slerp(a, b, t); return new THREE.Vector3(v[0], v[1], v[2]).multiplyScalar(GROUND + lift * Math.sin(Math.PI * t)); };
      for (let i = 0; i <= STEPS; i++) {
        const t = i / STEPS, p = point(t), q = i < STEPS ? point(t + 1 / STEPS).sub(p) : p.clone().sub(point(t - 1 / STEPS));
        q.normalize();
        for (const s of [-1, 1]) { pos.push(p.x, p.y, p.z); ahead.push(q.x, q.y, q.z); side.push(s); along.push(t); line.push(k); }
        if (i < STEPS) { const o = base + i * 2; index.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
      }
      const n = this.names[k]!;
      n.v.set(b[0], b[1], b[2]).multiplyScalar(1.002);
      if (n.text.textContent !== l.place) { n.text.textContent = l.place; n.w = 0; }
      if (!n.w) { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('ahead', new THREE.Float32BufferAttribute(ahead, 3));
    g.setAttribute('side', new THREE.Float32BufferAttribute(side, 1)); g.setAttribute('along', new THREE.Float32BufferAttribute(along, 1)); g.setAttribute('line', new THREE.Float32BufferAttribute(line, 1));
    g.setIndex(index);
    this.mesh.geometry.dispose(); this.mesh.geometry = g;
  }

  dispose(): void { this.mesh.geometry.dispose(); this.mesh.material.dispose(); for (const n of this.names) n.el.remove(); }
}
