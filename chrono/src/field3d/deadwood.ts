/* field3d/deadwood.ts — what has fallen in a wood of 1812 (BOARD L-107): trees thrown by the wind with their roots, trees that broke, old
   stumps under moss. A wood nobody tidied has them; where a body of troops stands or passes at any hour of the day no trunk lies across its
   ground (army.ts trodden). Where they lie is reckoned cell by cell (shared/stand.ts deadOf), so it is the same at every coming. All of them
   in one draw: one shape holds a trunk with its broken limbs, a plate of roots and a stump, and each fallen tree shows the parts it has.
   All of it «реконструкция»: no forest survey of 1812 is used. */
import * as THREE from 'three';
import { DAPPLE_GLSL } from './materials';
import type { Dead } from './shared/stand';
import { GRAIN_GLSL, GROUND_GLSL, LIGHT_GLSL } from './trees';

/* the parts: what a corner's `u`, `ang` and `t` mean is said in the shader */
const TRUNK = 0, CAP = 1, LIMB = 2, PLATE = 3, ROOT = 4, STEM = 5, TOP = 6;
const LIMBS: readonly (readonly [number, number, number])[] = [[0.3, 0.7, 0.8], [0.42, 2.3, 0.45], [0.55, 5.4, 1], [0.64, 1.6, 0.7], [0.73, 3.9, 0.55], [0.83, 0.2, 0.75], [0.9, 2.8, 0.4]];

/** the one shape: a corner is (part, u, ang, t); a limb's and a root's corners keep which of them they are in `u` */
export function deadShape(): THREE.InstancedBufferGeometry {
  const a: number[] = [], idx: number[] = [], TAU = Math.PI * 2;
  const sheet = (part: number, us: readonly number[], n: number, put: (u: number, ang: number) => [number, number, number]): void => {
    const at = a.length / 4;
    for (const u of us) for (let i = 0; i <= n; i++) a.push(part, ...put(u, (i / n) * TAU));
    for (let r = 0; r + 1 < us.length; r++) for (let i = 0; i < n; i++) { const p = at + r * (n + 1) + i, q = p + n + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  };
  sheet(TRUNK, [0, 0.06, 0.16, 0.3, 0.45, 0.6, 0.74, 0.88, 1], 8, (u, g) => [u, g, 0]);
  for (const end of [0, 1]) sheet(CAP, [0, 0.55, 1], 8, (t, g) => [end, g, t]);
  LIMBS.forEach((_, i) => sheet(LIMB, [0, 0.5, 1], 4, (t, g) => [i, g, t]));
  for (const face of [0, 1]) sheet(PLATE, [0, 0.4, 0.75, 1], 12, (t, g) => [face, g, t]);
  for (let i = 0; i < 7; i++) sheet(ROOT, [0, 0.5, 1], 4, (t, g) => [i, g, t]);
  sheet(STEM, [0, 0.2, 0.5, 1], 10, (u, g) => [u, g, 0]);
  sheet(TOP, [0, 0.5, 1], 10, (t, g) => [1, g, t]);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((a.length / 4) * 3), 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(a, 4)); g.setIndex(idx); g.instanceCount = 0;
  return g;
}

const DEAD_VS = /* glsl */ `
${GROUND_GLSL}
uniform vec3 uEye;
attribute vec4 aPart; attribute vec4 aAt; attribute vec4 aHow;   /* aAt: x, z, yaw, how long; aHow: the butt's half-breadth, kind + how old, what, its lot */
varying vec3 vW; varying vec3 vN; varying vec4 vPart; varying vec4 vHow; varying float vUp;
float hh(float v) { return fract(sin(v * 91.7 + 3.1) * 43758.5453); }
const vec3 LIMBS[7] = vec3[7](${LIMBS.map((l) => `vec3(${l.map((v) => v.toFixed(2)).join(', ')})`).join(', ')});
void main() {
  float part = aPart.x, u = aPart.y, ang = aPart.z, t = aPart.w, r = aHow.x, what = aHow.z, lot = aHow.w, L = aAt.w;
  bool lies = part < 4.5;
  if ((lies && what > 1.5) || ((part == 3.0 || part == 4.0) && what > 0.5) || (!lies && what < 0.5)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 d = vec3(sin(aAt.z), 0.0, -cos(aAt.z)), s = vec3(cos(aAt.z), 0.0, sin(aAt.z)), up = vec3(0.0, 1.0, 0.0);
  vec2 foot = aAt.xy; vec3 p, n; float top = 0.0;
  if (lies) {
    vec2 tip = foot + d.xz * L;
    vec3 A = vec3(foot.x, ground(foot), foot.y), B = vec3(tip.x, ground(tip), tip.y), ax = normalize(B - A), uv = normalize(cross(s, ax));
    if (uv.y < 0.0) uv = -uv;
    float plate = 0.55 + r * 2.6, lift = what < 0.5 ? plate * 0.5 : 0.0;
    float U = part < 0.5 ? u : part < 1.5 ? u : part < 2.5 ? LIMBS[int(u + 0.5)].x : 0.0;
    float R = r * (1.0 - 0.52 * U);
    /* the trunk lies along the ground a little sunk, with a slow bend of its own; a thrown one is held up at its butt by its roots */
    vec3 mid = mix(A, B, U) + uv * (R * (0.74 - 0.3 * aHow.y + 0.3 * floor(aHow.y)) + lift * (1.0 - U) * (1.0 - U)) + s * 0.022 * L * sin(U * 3.6 + lot * 6.28);
    vec3 round_ = s * cos(ang) + uv * sin(ang);
    if (part < 0.5) { p = mid + round_ * R * (1.0 + 0.06 * sin(ang * 3.0 + U * 9.0 + lot * 40.0)); n = round_; }
    else if (part < 1.5) {
      /* its ends: sawn never, broken always — a crown of splinters */
      float out_ = u < 0.5 ? -1.0 : 1.0, spl = (0.25 + 0.75 * hh(floor(ang * 1.27 + 0.5) + lot * 17.0 + u)) * (what > 0.5 || u > 0.5 ? 0.34 : 0.0);
      p = mid + round_ * R * t + ax * out_ * spl * (1.0 - abs(t - 0.55) * 1.6) * (u > 0.5 ? 0.6 : 1.0); n = normalize(ax * out_ + round_ * 0.4 * t);
    } else if (part < 2.5) {
      /* what is left of its limbs: short, bent towards the top; one that points into the ground is broken off at the bark */
      vec3 l = LIMBS[int(u + 0.5)]; float g = l.y + lot * 6.28; vec3 o = s * cos(g) + uv * sin(g);
      float len = l.z * (0.5 + 0.9 * hh(lot * 31.0 + u)) * step(0.12, lot + 0.3 * hh(u)) * (sin(g) < -0.25 ? 0.12 : 1.0);
      vec3 q = normalize(cross(ax, o)), e = normalize(o + ax * 0.75);
      vec3 rr = q * cos(ang) + normalize(cross(q, e)) * sin(ang);
      p = mid + o * R * 0.7 + (e + ax * 0.35 * t) * t * len + rr * (0.036 + 0.05 * R) * (1.0 - 0.72 * t); n = rr;
    } else {
      /* the plate of roots stands on its edge at the butt, earth still between them */
      float wide = plate * (0.72 + 0.16 * sin(ang * 3.0 + lot * 20.0) + 0.12 * sin(ang * 7.0 + lot * 50.0));
      if (part < 3.5) {
        float out_ = u < 0.5 ? -1.0 : 1.0;
        p = mid + round_ * wide * t + ax * out_ * (u < 0.5 ? 0.24 : 0.16) * (1.0 - t * t) * (0.7 + 0.6 * hh(floor(ang * 1.9) + t * 5.0 + lot)); n = normalize(ax * out_ * (1.0 - 0.6 * t) + round_ * t);
      } else {
        float g = u * 0.9 + lot * 6.28 + 0.5 * hh(u + lot * 9.0); vec3 o = s * cos(g) + uv * sin(g), q = cross(ax, o);
        vec3 rr = q * cos(ang) + ax * sin(ang);
        p = mid + o * plate * (0.25 + t * (0.75 + 0.7 * hh(u * 3.0 + lot))) - ax * (0.2 + 0.5 * hh(u + 4.0 * lot)) * t * t + rr * 0.055 * (1.0 - 0.8 * t); n = rr;
      }
    }
    top = p.y - ground(p.xz);
  } else {
    /* a stump: of a tree that broke, high and splintered, a step behind its trunk; an old one, low and rotted down */
    vec2 at = what < 1.5 ? foot - d.xz * (0.5 + 0.5 * lot) : foot;
    float H = what < 1.5 ? 0.7 + 1.1 * lot : 0.26 + 0.42 * lot, R = r * 1.12;
    vec3 round_ = vec3(cos(ang), 0.0, sin(ang));
    float flute = 1.0 + (0.7 + 0.35 * cos(ang * 4.0 + lot * 30.0)) * exp(-u * H * 6.5);
    /* it broke with one side high and splinters on it; an old stump is worn down almost level */
    float jag = what < 1.5 ? 0.34 * cos(ang - lot * 6.28) + 0.3 * (hh(floor(ang * 1.6 + 0.5) + lot * 23.0) - 0.4) : 0.05 * cos(ang * 2.0 + lot * 9.0);
    float y = u * H + jag * smoothstep(0.5, 1.0, u);
    if (part < 5.5) { p = round_ * R * flute; n = normalize(round_ + up * 0.5 * (flute - 1.0)); }
    else { p = round_ * R * t; y = H + jag * t - 0.1 * (1.0 - t) * (what < 1.5 ? 2.0 : 1.0); n = normalize(up + round_ * 0.5 * (hh(ang + lot) - 0.5)); }
    p += vec3(at.x, ground(at) - 0.06 + y, at.y); top = y;
  }
  vW = p; vN = n; vPart = vec4(part, lies ? u * L : top, ang, t); vHow = aHow; vUp = top;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

const DEAD_FS = /* glsl */ `
uniform vec4 uHRect; uniform float uReach;
${LIGHT_GLSL}
${GRAIN_GLSL}
varying vec3 vW; varying vec3 vN; varying vec4 vPart; varying vec4 vHow; varying float vUp;
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
${DAPPLE_GLSL}
void main() {
  vec3 ray = vW - uEye; float d = length(ray);
  if (grain(gl_FragCoord.xy) < smoothstep(uReach * 0.8, uReach, d)) discard;
  float part = floor(vPart.x + 0.5), kind = floor(vHow.y), old = fract(vHow.y), along = vPart.y, lot = vHow.w;
  vec3 n = normalize(vN);
  vec2 sk = vec2(vPart.z * 1.6, along);
  vec3 bark = kind < 0.5 ? vec3(0.31, 0.27, 0.24) : kind < 1.5 ? mix(vec3(0.36, 0.3, 0.26), vec3(0.52, 0.34, 0.22), smoothstep(2.0, 7.0, along)) : vec3(0.68, 0.67, 0.62);
  float grain_ = kind > 1.5 ? 0.86 + 0.24 * n2(sk * vec2(1.0, 4.0)) : 0.62 + 0.62 * (0.6 * n2(sk * vec2(5.0, 2.4)) + 0.4 * n2(sk * vec2(13.0, 6.0)));
  if (kind > 1.5) grain_ *= 1.0 - 0.6 * smoothstep(0.68, 0.8, n2(sk * vec2(2.2, 24.0))) * (1.0 - smoothstep(12.0, 30.0, d));
  vec3 base = bark * grain_ * mix(1.0, 0.78, old);
  /* where the bark has dropped off an old trunk the bare grey wood shows, with the ways of beetles in it */
  vec3 wood = mix(vec3(0.6, 0.47, 0.3), vec3(0.42, 0.39, 0.34), smoothstep(0.05, 0.5, old)) * (0.8 + 0.3 * n2(sk * vec2(16.0, 1.3)));
  if (part == 0.0 && kind < 1.5) base = mix(base, wood, smoothstep(0.62, 0.7, n2(sk * vec2(0.9, 0.5) + lot * 30.0)) * smoothstep(0.35, 0.6, old));
  if (part == 1.0 || part == 6.0) {
    base = wood * (0.72 + 0.4 * n2(vec2(vPart.w * 9.0, vPart.z * 2.0)));
    if (part == 6.0 && vHow.z > 1.5) base = mix(base * 0.8, vec3(0.16, 0.12, 0.09), smoothstep(0.55, 0.0, vPart.w) * 0.8);   /* an old stump is hollow with rot */
  }
  if (part == 3.0) base = mix(vec3(0.2, 0.15, 0.105), vec3(0.33, 0.26, 0.18), n2(vec2(vPart.z * 4.0, vPart.w * 7.0) + lot * 9.0)) * (0.75 + 0.4 * n2(vW.xz * 11.0 + vW.y * 9.0));
  if (part == 4.0) base = vec3(0.27, 0.2, 0.145) * (0.8 + 0.4 * n2(sk * 7.0));
  /* moss lies on what looks up and has lain long */
  float moss = smoothstep(0.1, 0.75, n.y) * smoothstep(0.3, 0.8, old + 0.45 * (n2(vW.xz * 2.6) - 0.5)) * smoothstep(0.25, 0.6, n2(vW.xz * 7.0 + 3.0) + 0.25 * old);
  if (part != 1.0) base = mix(base, mix(vec3(0.19, 0.25, 0.09), vec3(0.3, 0.36, 0.13), n2(vW.xz * 23.0)), 0.9 * moss * (part == 3.0 ? 0.4 : 1.0));
  /* leaves that came down on it */
  base = mix(base, vec3(0.58, 0.46, 0.17), step(0.86, n2(vW.xz * 17.0 + 11.0)) * smoothstep(0.45, 0.8, n.y) * (1.0 - smoothstep(8.0, 20.0, d)));
#ifdef WINTER_SQUARE
  base = mix(base, vec3(0.8, 0.86, 0.93), 0.92 * smoothstep(0.15, 0.6, n.y));
#endif
  float lit = sunlit(vW.xz) * sunShadow(vW + uSun * 0.5);
  lit = max(lit, 0.6 * dapple(vW.xz, 13.0) * smoothstep(0.0, 0.2, uSun.y));
  /* the side it lies on is in its own shade */
  float shade = 0.42 + 0.58 * smoothstep(-0.02, 0.34, vUp);
  vec3 amb = mix(uGround, uSky, n.y * 0.5 + 0.5) * (1.0 + 0.4 * (1.0 - smoothstep(20.0, 90.0, d))) * shade;
  vec3 col = base * (amb * 0.85 + uSunColour * max(dot(n, uSun), 0.0) * 0.89 * lit * mix(0.6, 1.0, shade));
  gl_FragColor = vec4(inAir(col, vW, d), 1.0);
}`;

export interface Lies { fallenRound(x: number, z: number, R: number): Dead[] }
export class Deadwood {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private readonly at = new THREE.Vector3(1e9, 1e9, 0);
  private readonly reach = { value: 0 };
  constructor(private readonly wood: Lies, shared: Record<string, THREE.IUniform>) {
    this.mesh = new THREE.Mesh(deadShape(), new THREE.ShaderMaterial({ uniforms: { ...shared, uReach: this.reach }, vertexShader: DEAD_VS, fragmentShader: DEAD_FS, side: THREE.DoubleSide }));
    this.mesh.name = 'Валежник и пни'; this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = -1;
  }
  get count(): number { return this.mesh.geometry.instanceCount; }
  /** Lists what lies round the eye again when it crosses into another square of 12 m; `reach` — how far it is drawn, m. */
  update(eye: THREE.Vector3, reach: number): void {
    const x = Math.round(eye.x / 12) * 12, z = Math.round(eye.z / 12) * 12;
    this.reach.value = reach;
    if (x === this.at.x && z === this.at.y && reach === this.at.z) return;
    this.at.set(x, z, reach);
    const g = this.mesh.geometry, L = this.wood.fallenRound(x, z, reach + 9).sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z)), n = L.length;
    this.mesh.visible = n > 0; g.instanceCount = n;
    if (!n) return;
    let a = g.getAttribute('aAt') as THREE.InstancedBufferAttribute | undefined, h = g.getAttribute('aHow') as THREE.InstancedBufferAttribute | undefined;
    if (!a || !h || a.count < n) {
      if (a) g.dispose();   // a longer list: the old buffers go with the geometry's binding
      const room = Math.ceil(n * 1.5) + 16;
      g.setAttribute('aAt', (a = new THREE.InstancedBufferAttribute(new Float32Array(room * 4), 4))); g.setAttribute('aHow', (h = new THREE.InstancedBufferAttribute(new Float32Array(room * 4), 4)));
    }
    L.forEach((d, i) => { a!.setXYZW(i, d.x, d.z, d.yaw, d.long); h!.setXYZW(i, d.r, d.kind + Math.min(0.99, d.old), d.what, d.lot); });
    a.needsUpdate = h.needsUpdate = true;
  }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
