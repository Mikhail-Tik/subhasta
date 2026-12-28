import * as T from 'three';
import { CHANCE, HEAP_COLOUR, NOISE } from './finish';

/* Single filings: the thread that runs off the spoon, and what is spilt and stays where it fell. */
const MOST = 1400;
export class Grains {
  private readonly at = new Float32Array(MOST * 3); private readonly look = new Float32Array(MOST * 3);
  private readonly v = new Float32Array(MOST * 3); private readonly floor = new Float32Array(MOST); private readonly lost = new Uint8Array(MOST);
  private n = 0; private live = 0;
  private readonly pa: T.BufferAttribute; private readonly la: T.BufferAttribute;
  readonly points: T.Points;
  constructor(light: { value: number }, look: { value: T.Vector3[] }) {
    const g = new T.BufferGeometry();
    this.at.fill(-9);
    this.pa = new T.BufferAttribute(this.at, 3); this.la = new T.BufferAttribute(this.look, 3);
    g.setAttribute('position', this.pa); g.setAttribute('state', this.la);
    this.points = new T.Points(g, new T.ShaderMaterial({
      uniforms: { chance: CHANCE, look, flicker: light, tall: { value: 1080 } },
      vertexShader: /* glsl */ `attribute vec3 state; uniform float tall; varying vec3 vK;
        void main() { vK = state; vec4 q = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp(.00085 * tall * projectionMatrix[1][1] * .5 / max(-q.z, .05), 1.25, 6.); }`,
      fragmentShader: /* glsl */ `varying vec3 vK; uniform float flicker; ${NOISE} ${HEAP_COLOUR}
        void main() { vec2 p = gl_PointCoord - .5; if (abs(p.x) + abs(p.y) > .58) discard;
          float s; vec3 c = heapBase(vK.y, vK.x, s); gl_FragColor = vec4(c * (.55 + 1.5 * vK.y * s + .3 * (1. - p.y)) + glow(vK.z), 1.); }`,
    }));
    this.points.frustumCulled = false;
  }
  /** one filing leaves `p` and falls to `floor`; `keep` leaves it lying there */
  drop(p: T.Vector3, spread: number, burnt: number, heat: number, floor: number, keep: boolean, push?: T.Vector3): void {
    const i = this.n; this.n = (this.n + 1) % MOST; this.live = Math.min(MOST, this.live + 1);
    const r = (): number => (Math.random() - .5) * 2;
    this.at.set([p.x + r() * spread, p.y + r() * spread * .4, p.z + r() * spread], i * 3);
    this.v.set([r() * .05 + (push?.x ?? 0), r() * .03 + (push?.y ?? 0), r() * .05 + (push?.z ?? 0)], i * 3);
    this.look.set([burnt, Math.random(), heat], i * 3);
    this.floor[i] = floor + Math.random() * .0008; this.lost[i] = keep ? 1 : 0;
  }
  /** `ground` tells what lies under a point: the table's top or the floor of the hall */
  step(dt: number, ground: (x: number, z: number, y: number) => number): void {
    for (let i = 0; i < this.live; i++) {
      const j = i * 3, y = this.at[j + 1]!;
      if (y < -1) continue;
      if (this.look[j + 2]! > 20) this.look[j + 2]! *= Math.exp(-dt * 2.5);
      if (this.v[j]! === 0 && this.v[j + 1]! === 0 && this.v[j + 2]! === 0) continue;
      this.v[j + 1]! -= 9.8 * dt;
      this.at[j]! += this.v[j]! * dt; this.at[j + 1]! += this.v[j + 1]! * dt; this.at[j + 2]! += this.v[j + 2]! * dt;
      const f = this.lost[i] ? Math.max(ground(this.at[j]!, this.at[j + 2]!, y), 0) + .0006 : this.floor[i]!;
      if (this.at[j + 1]! <= f) {
        if (!this.lost[i]) { this.at[j + 1] = -9; this.v.fill(0, j, j + 3); continue; }
        this.at[j + 1] = f;
        if (Math.abs(this.v[j + 1]!) > .5) { this.v[j + 1]! *= -.18; this.v[j]! = this.v[j]! * .5 + (Math.random() - .5) * .12; this.v[j + 2]! = this.v[j + 2]! * .5 + (Math.random() - .5) * .12; } else this.v.fill(0, j, j + 3);
      }
    }
    this.pa.needsUpdate = this.la.needsUpdate = true;
  }
}
