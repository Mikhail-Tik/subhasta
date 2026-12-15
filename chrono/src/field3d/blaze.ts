/* field3d/blaze.ts — a town on fire, as the cartridge's fire records place it: flames, the smoke the wind carries, the glow at night.

   A seat of fire is a record's place and no closer than the record says (a point, a quarter; a record that names only «the town»
   becomes seats spread over the built ground by the plan's tool, and the card says so). Each seat burns between its record's hours,
   rising and falling over half an hour (an assumption). Everything is a function of the battle's time: a particle's phase is its own
   number and the clock, so a moment sought by the scale shows the same frame as the moment played.
   One draw call: points sized in metres; flames add their light, smoke covers (premultiplied alpha); a wide soft glow sits over each
   seat and grows as the sun goes down. Budget: at most 96 seats × 28 particles. */
import * as THREE from 'three';
import { NOISE_GLSL } from './shared/finish';
import type { Ground } from './ground';
import type { BlazeSeat } from './plan1812';

const PER = 28;

export class Blaze {
  readonly mesh: THREE.Points;
  private readonly u: Record<string, THREE.IUniform>;

  constructor(g: Ground, seats: BlazeSeat[]) {
    const list = seats.slice(0, 96), n = list.length * PER;
    const pos = new Float32Array(n * 3), a = new Float32Array(n * 4), b = new Float32Array(n * 4);
    let k = 0;
    for (const [si, s] of list.entries()) for (let i = 0; i < PER; i++, k++) {
      const h1 = Math.sin((si * 131 + i) * 12.9898) * 43758.5453, r1 = h1 - Math.floor(h1), h2 = Math.sin((si * 131 + i) * 78.233) * 43758.5453, r2 = h2 - Math.floor(h2);
      const ang = r1 * Math.PI * 2, rad = Math.sqrt(r2) * s.r, x = s.x + Math.cos(ang) * rad, z = s.z + Math.sin(ang) * rad;
      pos[k * 3] = x; pos[k * 3 + 1] = g.heightAt(x, z); pos[k * 3 + 2] = z;
      /* kind: 0 the glow (one a seat), 1 flame, 2 smoke */
      a[k * 4] = i === 0 ? 0 : i < 10 ? 1 : 2; a[k * 4 + 1] = r1 * 7.31 + r2; a[k * 4 + 2] = s.r; a[k * 4 + 3] = s.strength;
      b[k * 4] = s.from * 60; b[k * 4 + 1] = s.to * 60; b[k * 4 + 2] = s.drift[0]; b[k * 4 + 3] = s.drift[1];
      if (i === 0) { pos[k * 3] = s.x; pos[k * 3 + 1] = g.heightAt(s.x, s.z); pos[k * 3 + 2] = s.z; }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aA', new THREE.BufferAttribute(a, 4));
    geo.setAttribute('aB', new THREE.BufferAttribute(b, 4));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    this.u = { uSec: { value: 0 }, uAnim: { value: 0 }, uPx: { value: 800 }, uNight: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `
        attribute vec4 aA; attribute vec4 aB; uniform float uSec; uniform float uAnim; uniform float uPx; uniform float uNight;
        varying float vKind; varying float vLife; varying float vOn; varying float vSeed;
        void main() {
          float on = smoothstep(aB.x - 900.0, aB.x + 900.0, uSec) * (1.0 - smoothstep(aB.y - 900.0, aB.y + 900.0, uSec)) * aA.w;
          vKind = aA.x; vOn = on; vSeed = fract(aA.y);
          vec3 p = position; float size = 1.0; vLife = 0.0;
          if (aA.x < 0.5) { p.y += 30.0 + aA.z * 0.3; size = aA.z * (2.4 + 2.6 * uNight); }
          else if (aA.x < 1.5) { float t = fract(uAnim / (2.2 + fract(aA.y) * 1.6) + aA.y); vLife = t; p.y += t * (14.0 + 22.0 * fract(aA.y * 3.7)) * (0.6 + aA.w); p.x += sin(uAnim * 1.7 + aA.y * 40.0) * 1.5; size = (16.0 + 16.0 * fract(aA.y * 5.1)) * (1.0 - 0.6 * t); }
          else { float t = fract(uAnim / (60.0 + fract(aA.y) * 50.0) + aA.y); vLife = t; float up = t * (260.0 + 240.0 * fract(aA.y * 2.3)); p.y += 12.0 + up; p.xz += aB.zw * t * (60.0 + fract(aA.y) * 50.0) + vec2(sin(aA.y * 50.0), cos(aA.y * 31.0)) * t * 40.0; size = 40.0 + 260.0 * t; }
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          /* the seat's wide glow is a light seen from outside: it fades as the eye walks into the burning quarter */
          if (aA.x < 0.5) vOn *= smoothstep(aA.z * 0.8, aA.z * 3.0, -mv.z);
          /* a flame or a puff at the lens would fill the frame: they fade within a few tens of metres of the eye */
          else vOn *= smoothstep(aA.x < 1.5 ? 6.0 : 15.0, aA.x < 1.5 ? 30.0 : 60.0, -mv.z);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = on <= 0.001 ? 0.0 : min(1400.0, size * uPx / max(1.0, -mv.z));
        }`,
      fragmentShader: /* glsl */ `
        ${NOISE_GLSL}
        uniform float uNight; varying float vKind; varying float vLife; varying float vOn; varying float vSeed;
        void main() {
          vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot(q, q);
          if (d > 1.0) discard;
          // Keep the distant glow smooth. Break the circular edges
          // of the overlapping smoke billows with advected turbulence.
          if (vKind > .5) {
            vec2 st = q * vec2(2.4,1.7) + vec2(vSeed*31., vLife*2.);
            float curl = surfNoise(st);
            float fold = surfNoise(st*2.7+curl);
            d = clamp(d + (.7*curl + .3*fold - .43)*.82, 0., 1.);
          }
          float soft = (1.0 - d) * (1.0 - d);
          if (vKind < 0.5) { gl_FragColor = vec4(vec3(1.0, 0.36, 0.1) * soft * vOn * (0.03 + 0.11 * uNight), 0.0); return; }
          if (vKind < 1.5) { vec3 c = mix(vec3(1.42, .83, .24), vec3(1.2, 0.22, 0.05), vLife); gl_FragColor = vec4(c * soft * vOn * (1.0 - vLife * 0.7) * (0.75 + 0.6 * uNight), 0.0); return; }
          float a = soft * vOn * 0.34 * (1.0 - vLife) * smoothstep(0.0, 0.08, vLife);
          vec3 smoke = mix(vec3(0.22, 0.18, 0.15), vec3(0.54, 0.51, 0.47), vLife) * (1.0 - 0.75 * uNight) + vec3(0.55, 0.16, 0.04) * uNight * (1.0 - vLife) * 0.6;
          gl_FragColor = vec4(smoke * a, a);
        }`,
    });
    this.mesh = new THREE.Points(geo, mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6;
  }
  /** the battle's second, pixels a metre at a metre's distance, the sun's height (its direction's y); `anim` the clock the
   *  flames flicker and the smoke rises by — the battle's own seconds, or in a film the film's seconds on the screen (a pure
   *  function of the minute too), so the fire does not boil into noise when the film runs the clock three hundred times over */
  update(sec: number, pxPerUnit: number, sunY: number, anim = sec): void {
    this.u.uSec!.value = sec; this.u.uAnim!.value = anim; this.u.uPx!.value = pxPerUnit;
    this.u.uNight!.value = Math.min(1, Math.max(0, (0.1 - sunY) / 0.25));
  }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
