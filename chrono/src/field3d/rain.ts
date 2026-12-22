/* field3d/rain.ts — the rain of the cartridge's air of the hour (core/air.ts: a span of kind «rain», with its label and sources
   on the card): pale streaks falling round the eye, as thick as the span is at that minute.

   The streaks stand in the world, not on the lens: each has its place in a box that tiles the ground (the box round the eye is
   the tile the eye stands in), so the camera moves through the rain. A streak's fall is a function of the clock it is given (the
   battle's seconds, or in a film the film's own seconds — a pure function of the minute), so a frame is the same frame however
   it was reached. One draw call, drawn only while it rains. */
import * as THREE from 'three';

/** The clock what flickers and falls goes by, in this frame: the battle's seconds, or in a film the seconds on the screen. The view
 *  gives it to the rain every frame of a field; the camp fires and the stars (night.ts) read the same uniform. */
export const SCREEN_CLOCK = { value: 0 };
const N = 5200;
const BOX = 90;

export class Rain {
  readonly mesh: THREE.LineSegments;
  private readonly u: Record<string, THREE.IUniform>;

  constructor() {
    const a = new Float32Array(N * 2 * 4);
    for (let i = 0; i < N; i++) {
      const h = (k: number): number => { const x = Math.sin((i * 7.13 + k * 91.7) * 12.9898) * 43758.5453; return x - Math.floor(x); };
      for (let e = 0; e < 2; e++) a.set([h(1), h(2), h(3), e], (i * 2 + e) * 4);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
    geo.setAttribute('aR', new THREE.BufferAttribute(a, 4));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
    this.u = { uEye: { value: new THREE.Vector3() }, uT: { value: 0 }, uK: { value: 0 }, uColour: { value: new THREE.Color(0.7, 0.72, 0.75) } };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: /* glsl */ `
        attribute vec4 aR; uniform vec3 uEye; uniform float uT; uniform float uK;
        varying float vA;
        void main() {
          const float B = ${BOX.toFixed(1)}, H = 46.0;
          vec2 xz = uEye.xz + mod(aR.xy * B - uEye.xz, B) - B * 0.5;
          /* falling at 8.5 m a second, a little slanted; a streak a metre long */
          float y = uEye.y + H * 0.45 - fract(aR.z + uT * 8.5 / H) * H;
          vec3 p = vec3(xz.x - aR.w * 0.12, y + aR.w * 1.05, xz.y + aR.w * 0.05);
          float r = length(xz - uEye.xz);
          vA = uK * (1.0 - smoothstep(B * 0.25, B * 0.5, r)) * (0.55 + 0.45 * aR.w);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColour; varying float vA;
        void main() { gl_FragColor = vec4(uColour, vA * 0.5); }`,
    });
    this.mesh = new THREE.LineSegments(geo, mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; this.mesh.visible = false;
  }

  /** the eye, the clock the streaks fall by, how thick the rain is (0..1), and the light of the hour they catch */
  update(eye: THREE.Vector3, t: number, k: number, light: THREE.Color): void {
    SCREEN_CLOCK.value = t % 3600;
    this.mesh.visible = k > 0.02;
    if (!this.mesh.visible) return;
    (this.u.uEye!.value as THREE.Vector3).copy(eye);
    this.u.uT!.value = t; this.u.uK!.value = Math.min(1, k * 1.6);
    (this.u.uColour!.value as THREE.Color).copy(light).multiplyScalar(1.25);
  }

  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
