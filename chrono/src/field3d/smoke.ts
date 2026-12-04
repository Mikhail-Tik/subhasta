/* field3d/smoke.ts — powder smoke: a cloud for every volley and every shot, drifting with the wind.

   Nothing is simulated from frame to frame. A cloud is born at a known moment (a volley's time, a gun's shot) at a known place,
   and where each of its puffs is, how big and how faint, is a function of its age alone: it rises, spreads, drifts downwind
   and thins out. So the smoke over the field at 7:42 is the same whether the film played up to it or jumped there. */
import * as THREE from 'three';

export interface Emission {
  /** when (s), where (local metres), facing (radians from north) and how wide the front that fired */
  t: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  width: number;
  /** puffs along the front, their size (m) and how long they last (s); `push` throws them forward (m) as from a gun's muzzle */
  count: number;
  size: number;
  life: number;
  push: number;
}

const VS = /* glsl */ `
attribute vec4 aOrigin;
attribute vec4 aPuff;
attribute vec2 aDir;
uniform float uTime;
uniform vec2 uWind;
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
varying vec3 vW;
varying vec3 vSunV;
uniform vec3 uSun;
float h(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
void main() {
  float age = uTime - aOrigin.w, life = aPuff.z;
  if (age < 0.0 || age > life) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float seed = aPuff.x;
  float grow = 1.0 - exp(-age / 3.0);
  /* thrown forward at first, then lifted and carried by the wind; a little turbulence of its own */
  vec3 c = aOrigin.xyz + vec3(aDir.x, 0.0, aDir.y) * aPuff.w * (1.0 - exp(-age * 2.5))
         + vec3(uWind.x, 0.0, uWind.y) * age * (0.75 + 0.5 * h(seed * 3.0))
         + vec3((h(seed * 5.0) - 0.5) * 3.0 * grow, 1.2 + age * (0.25 + 0.2 * h(seed * 7.0)), (h(seed * 11.0) - 0.5) * 3.0 * grow);
  float size = aPuff.y * (0.35 + 1.9 * grow) * (0.8 + 0.4 * h(seed * 13.0));
  vec4 mv = viewMatrix * vec4(c, 1.0);
  mv.xy += position.xy * size;
  vUv = position.xy;
  vAlpha = min(1.0, age * 6.0) * pow(1.0 - age / life, 1.6) * (0.55 + 0.3 * h(seed * 17.0));
  vSeed = seed;
  vW = c;
  vSunV = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
  gl_Position = projectionMatrix * mv;
}`;
const FS = /* glsl */ `
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
varying vec3 vW;
varying vec3 vSunV;
uniform vec3 uSun;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5), b = fract(sin(dot(i + vec2(1, 0), vec2(127.1, 311.7))) * 43758.5);
  float c = fract(sin(dot(i + vec2(0, 1), vec2(127.1, 311.7))) * 43758.5), d = fract(sin(dot(i + vec2(1, 1), vec2(127.1, 311.7))) * 43758.5);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
void main() {
  float r = length(vUv);
  float billow = n2(vUv * 2.2 + vSeed * 17.0) * 0.6 + n2(vUv * 4.7 - vSeed * 9.0) * 0.4;
  float a = vAlpha * (1.0 - smoothstep(0.35, 1.0, r + (billow - 0.5) * 0.55));
  if (a < 0.01) discard;
  /* a ball of smoke lit from the sun's side, grey-blue in its own shade; against the sun it glows at its thin edge */
  vec3 n = normalize(vec3(vUv * 1.1, sqrt(max(0.05, 1.0 - r * r))));
  float lit = clamp(0.5 + 0.5 * dot(n, vSunV), 0.0, 1.0) * (0.75 + 0.25 * billow);
  float glow = pow(max(-vSunV.z, 0.0), 3.0) * (1.0 - a) * 1.4;
  vec3 shade = uSky * 0.55 + vec3(0.18);
  vec3 col = mix(shade, vec3(0.92, 0.91, 0.89) * (0.55 + 0.45 * uSunColour), lit) + uSunColour * glow * 0.6;
  float d = length(vW - uEye);
  col = mix(col, uFog, clamp(1.0 - exp(-uFogDensity * uFogDensity * d * d), 0.0, 1.0));
  gl_FragColor = vec4(col, a);
}`;

export class Smoke {
  readonly mesh: THREE.Mesh;
  private readonly origin: THREE.InstancedBufferAttribute;
  private readonly puff: THREE.InstancedBufferAttribute;
  private readonly dir: THREE.InstancedBufferAttribute;
  private readonly geometry = new THREE.InstancedBufferGeometry();
  private shown = '';
  readonly uniforms: Record<string, THREE.IUniform>;

  constructor(shared: Record<string, THREE.IUniform>, readonly max = 8000) {
    const g = this.geometry;
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.origin = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    this.puff = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    this.dir = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2);
    g.setAttribute('aOrigin', this.origin); g.setAttribute('aPuff', this.puff); g.setAttribute('aDir', this.dir);
    g.instanceCount = 0;
    /* calm air: the records give no wind for the day, so the smoke rises and spreads where it was made */
    this.uniforms = { uTime: shared.uTime!, uSun: shared.uSun!, uSunColour: shared.uSunColour!, uSky: shared.uSky!, uFog: shared.uFog!, uFogDensity: shared.uFogDensity!, uEye: shared.uEye!, uWind: { value: new THREE.Vector2(0, 0) } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: this.uniforms, transparent: true, depthWrite: false }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
  }

  /** The clouds alive at `time`, from the emissions of the scene; the buffer is refilled only when the set of clouds changes. */
  update(time: number, emissions: Emission[]): void {
    const live = emissions.filter((e) => time >= e.t && time - e.t <= e.life);
    const key = live.map((e) => e.t.toFixed(2) + e.x.toFixed(0)).join('|');
    if (key === this.shown) return;
    this.shown = key;
    const o = this.origin.array as Float32Array, p = this.puff.array as Float32Array, d = this.dir.array as Float32Array;
    let i = 0;
    for (const e of live) {
      const fx = Math.sin(e.yaw), fz = -Math.cos(e.yaw), rx = Math.cos(e.yaw), rz = Math.sin(e.yaw);
      for (let k = 0; k < e.count && i < this.max; k++, i++) {
        const along = e.count > 1 ? (k / (e.count - 1) - 0.5) * e.width : 0;
        const seed = (Math.sin(e.t * 12.9898 + k * 78.233 + e.x) * 43758.5453) % 1;
        o.set([e.x + rx * along + fx * 1.5, e.y, e.z + rz * along + fz * 1.5, e.t + Math.abs(seed) * 0.4], i * 4);
        p.set([Math.abs(seed) * 97.0, e.size, e.life, e.push], i * 4);
        d.set([fx, fz], i * 2);
      }
    }
    this.geometry.instanceCount = i;
    this.origin.needsUpdate = true; this.puff.needsUpdate = true; this.dir.needsUpdate = true;
  }

  dispose(): void { this.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
