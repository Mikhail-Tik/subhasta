/* field3d/shared/wade.ts — BOARD L-123: the water about those who go through a river on foot (shared/ford.ts). Where a column wades the smooth water is broken:
   foam stands among the men, behind the last of them the water is stirred for a few metres yet, and the current carries small waves
   down from the column. One strip of a mesh lies on the river's surface over the ford (field3d/city.ts buildWater draws the river itself) and is there only while
   somebody is in the water. The rings that go out from a man near the eye are the crowd's own (field3d/crowd.ts, the blot at his feet, lifted to the surface). All of
   it is ours, a reconstruction of how water goes about people. */
import * as THREE from 'three';
import { AIR_GLSL } from '../common';
import type { Deck } from '../crossing';
import type { Ground } from '../ground';
import { EDGE, LIFT } from '../river';
import { SURFACE_GLSL } from './surfaces';

/** A column that goes over the ford: when its head comes to the first foot (seconds of the battle), its pace, its length, whether it goes from `fa` to `fb`. */
export interface Wader { from: number; v: number; long: number; ahead: boolean }
/** how far to either side of the ford's middle the strip lies, m; how many columns may be in the water at once */
const SIDE = 18, MOST = 3;

/** The river's own surface at a place, and the share of the water there. */
export function surfaceAt(g: Ground, x: number, z: number): { y: number; share: number } {
  const r = g.river!, i = Math.min(g.cols - 2, Math.max(0, Math.floor((x - g.x0) / g.dx))), j = Math.min(g.rows - 2, Math.max(0, Math.floor((z - g.z0) / g.dz))), fx = (x - g.x0) / g.dx - i, fz = (z - g.z0) / g.dz - j;
  let s = 0, w = 0, share = 0;
  for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) {
    const k = (j + b) * g.cols + i + a, q = (a ? fx : 1 - fx) * (b ? fz : 1 - fz), L = r.level[k]!;
    share += r.share[k]! * q; if (!Number.isNaN(L)) { s += L * q; w += q; }
  }
  return { y: (w > 0 ? s / w : NaN) + LIFT - g.curve * (x * x + z * z), share };
}
/** Which side of a line over the river its water goes to: 1 — to the right of (ux, uz), −1 — to its left. The level falls that way (the relief's own). */
export function downstream(g: Ground, x: number, z: number, ux: number, uz: number): 1 | -1 {
  const r = g.river!;
  let sa = 0, sl = 0, sal = 0, saa = 0, n = 0;
  for (let j = 0; j < g.rows; j++) for (let i = 0; i < g.cols; i++) {
    const k = j * g.cols + i, X = g.x0 + i * g.dx - x, Z = g.z0 + j * g.dz - z;
    if (r.share[k]! < 0.55 || Number.isNaN(r.level[k]!) || Math.hypot(X, Z) > 1500) continue;
    const a = -uz * X + ux * Z, L = r.level[k]!; n++; sa += a; sl += L; sal += a * L; saa += a * a;
  }
  return n * sal - sa * sl > 0 && saa > 0 ? -1 : 1;
}

export class Wade {
  readonly mesh: THREE.Mesh;
  private readonly men = Array.from({ length: MOST }, () => new THREE.Vector4());
  private readonly sec = { value: 0 };
  private readonly t0: number;
  /** the middle of the ford and the water's surface there */
  readonly middle: { x: number; y: number; z: number };
  constructor(g: Ground, readonly deck: Deck, readonly columns: readonly Wader[], light: Record<string, THREE.IUniform>) {
    const { fa, ux, uz } = deck, len = Math.hypot(deck.fb.x - fa.x, deck.fb.z - fa.z), down = downstream(g, (deck.a.x + deck.b.x) / 2, (deck.a.z + deck.b.z) / 2, ux, uz), n = Math.ceil(len / 3), m = 6;
    const pos: number[] = [], at: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const s = (len * i) / n, c = SIDE * ((2 * j) / m - 1), x = fa.x + ux * s - uz * down * c, z = fa.z + uz * s + ux * down * c, q = surfaceAt(g, x, z);
      pos.push(x, (Number.isNaN(q.y) ? g.heightAt(x, z) - 1 : q.y) + 0.025, z); at.push(s, c, q.share);
      if (i < n && j < m) { const k = i * (m + 1) + j; idx.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aAt', new THREE.Float32BufferAttribute(at, 3)); geo.setIndex(idx); geo.computeBoundingSphere();
    const mx = (deck.a.x + deck.b.x) / 2, mz = (deck.a.z + deck.b.z) / 2; this.middle = { x: mx, y: surfaceAt(g, mx, mz).y, z: mz };
    this.t0 = Math.min(...columns.map((q) => q.from));
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: VS, fragmentShader: FS,
      uniforms: { ...light, uSec: this.sec, uMen: { value: this.men }, uFrame: { value: new THREE.Vector4(ux, uz, down, len) } } });
    this.mesh = new THREE.Mesh(geo, mat); this.mesh.renderOrder = 2; this.mesh.visible = false;
  }
  /** The columns in the water at a second: how far the head and the tail of each have come from the foot of the ford they came by. */
  at(sec: number): void {
    const len = (this.mesh.material as THREE.ShaderMaterial).uniforms.uFrame!.value.w as number;
    let k = 0;
    for (const q of this.columns) {
      const head = (sec - q.from) * q.v, tail = head - q.long;
      if (head > 0 && tail < len + 9 && k < MOST) this.men[k++]!.set(head, tail, q.ahead ? 1 : -1, 1);
    }
    for (let j = k; j < MOST; j++) this.men[j]!.set(0, 0, 1, 0);
    this.sec.value = sec - this.t0; this.mesh.visible = k > 0;
  }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

const VS = /* glsl */ `
attribute vec3 aAt;
varying vec3 vP; varying vec3 vW;
void main() { vP = aAt; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = /* glsl */ `
uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
uniform float uSec; uniform vec4 uMen[${MOST}]; uniform vec4 uFrame;
${AIR_GLSL}
${SURFACE_GLSL}
varying vec3 vP; varying vec3 vW;
void main() {
  float d = length(vW - uEye), span = length(fwidth(vP.xy)), fine = 1. - smoothstep(.1, .5, span);
  vec2 slope = vec2(0.); float foam = 0.;
  for (int i = 0; i < ${MOST}; i++) {
    vec4 m = uMen[i];
    if (m.w < .5) continue;
    /* behind the head of the column and across it, downstream positive: the men stand still in this frame */
    float s = m.z > 0. ? vP.x : uFrame.w - vP.x;
    vec2 q = vec2(m.x - s, vP.y), o = vec2(0.);
    float body = smoothstep(-1.4, .3, q.x) * (1. - smoothstep(m.x - m.y, m.x - m.y + 9., q.x));
    if (body <= 0.) continue;
    /* short waves that cross each other among them */
    float bob = surfNoise(q * 1.9 + vec2(.0, .8) * uSec) * 6.283;
    o += vec2(cos(5.1 * q.x + bob - 3.7 * uSec), cos(5.7 * q.y - bob + 2.9 * uSec)) * .42 * (1. - smoothstep(3.6, 6.2, abs(q.y)));
    /* what the legs have stirred up, and the small waves the current takes down from them */
    float churn = surfNoise(q * vec2(1.7, 2.6) - vec2(0., .7) * uSec) * .6 + surfNoise(q * 4.3 + uSec * 1.1) * .4;
    float among = 1. - smoothstep(3.4, 5.4, abs(q.y)), fan = smoothstep(3., 5., q.y) * (1. - smoothstep(7., ${(SIDE - 1).toFixed(1)}, q.y));
    float roll = 2.3 * q.y - 2.1 * uSec + 5. * surfNoise(q * vec2(.33, .2) + 3.);
    o += vec2(0., .3 * fan * cos(roll));
    slope += vec2(m.z * -o.x, o.y) * body * .34 * fine;
    foam += body * (fine * (among * smoothstep(.56, .82, churn) * .6 + fan * .1 * smoothstep(.66, .86, churn)) + (1. - fine) * .2 * among);
  }
  float wet = smoothstep(${EDGE.toFixed(2)}, ${(EDGE + 0.04).toFixed(2)}, vP.z), a = max(min(length(slope) * 2.6, .72), min(foam, .8)) * wet;
  if (a < .01) discard;
  vec2 grad = uFrame.xy * slope.x + vec2(-uFrame.y, uFrame.x) * uFrame.z * slope.y;
  vec3 n = normalize(vec3(-grad.x, 1., -grad.y)), v = normalize(uEye - vW), ray = reflect(-v, n);
  vec3 sky = mix(mix(uFarAir, uFog, clamp(.5 + .5 * dot(ray.xz, uSun.xz), 0., 1.)), uSky * vec3(.67, .84, 1.), smoothstep(0., .62, abs(ray.y)));
  vec3 col = mix(vec3(.14, .25, .26) * uSky, sky, waterFresnel(max(0., dot(n, v))));
  float lit = sunShadow(vW + vec3(0., .2, 0.)) * smoothstep(-.01, .05, uSun.y);
  col += uSunColour * waterGlint(clamp(dot(ray, uSun), 0., 1.)) * lit * .5;
  col = mix(col, sky * .82 + uSunColour * (.1 + .14 * lit), min(foam, 1.) * .8);
  gl_FragColor = vec4(inAir(col, vW, d), a);
}`;
