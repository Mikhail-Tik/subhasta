/* field3d/post.ts — the frame as a film frame: the scene is drawn into a half-float target (light above white is kept), then
   one pass lifts what is brighter than white into a soft glow (a muzzle flash, the sun on the fog), and the last pass maps the
   light through a filmic curve, warms the highlights a little, darkens the corners and lays a fine grain.

   The field's shaders light in display values (common.ts): the last pass takes them back to linear light, exposes them, and
   the filmic curve (ACES, Narkowicz's fit) gives the highlights a shoulder instead of a hard clip. Four draw calls on top of the
   scene's. The grain is a function of the battle's time, so a still frame is the same frame each time it is drawn.

   The resolution follows the frame's cost: when frames run long, the scene is drawn smaller (down to 0.6 of the screen) and
   scaled up; it creeps back when there is room. Three settings the page may fix instead: 'high' (1), 'mid' (0.8), 'low' (0.6). */
import * as THREE from 'three';

const TRI = new THREE.BufferGeometry();
TRI.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const VS = 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const BRIGHT_FS = /* glsl */ `
uniform sampler2D uSrc; uniform vec2 uTexel; varying vec2 vUv;
vec3 tap(vec2 o) { vec3 c = texture(uSrc, vUv + o * uTexel).rgb; float l = max(c.r, max(c.g, c.b)); return c * smoothstep(0.92, 1.6, l); }
void main() {
  /* a 4×4 box from four bilinear taps, kept only above white */
  vec3 c = tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0));
  gl_FragColor = vec4(c * 0.25, 1.0);
}`;
const BLUR_FS = /* glsl */ `
uniform sampler2D uSrc; uniform vec2 uStep; varying vec2 vUv;
void main() {
  vec3 c = texture(uSrc, vUv).rgb * 0.227;
  c += (texture(uSrc, vUv + uStep * 1.385).rgb + texture(uSrc, vUv - uStep * 1.385).rgb) * 0.316;
  c += (texture(uSrc, vUv + uStep * 3.231).rgb + texture(uSrc, vUv - uStep * 3.231).rgb) * 0.070;
  gl_FragColor = vec4(c, 1.0);
}`;
const FINAL_FS = /* glsl */ `
uniform sampler2D uScene; uniform sampler2D uBloom; uniform float uExposure; uniform float uBloomK; uniform float uTime; uniform float uGrain;
varying vec2 vUv;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 c = texture(uScene, vUv).rgb;
  vec3 lin = pow(max(c, vec3(0.0)), vec3(2.2)) + pow(texture(uBloom, vUv).rgb, vec3(2.2)) * uBloomK;
  vec3 o = pow(aces(lin * uExposure), vec3(1.0 / 2.2));
  float l = dot(o, vec3(0.299, 0.587, 0.114));
  /* the print: highlights a touch warm, shadows a touch cool */
  o *= mix(vec3(0.975, 1.0, 1.03), vec3(1.03, 1.0, 0.955), smoothstep(0.15, 0.85, l));
  /* the lens: corners a little darker */
  vec2 q = (vUv - 0.5) * vec2(1.0, 0.82);
  o *= 1.0 - dot(q, q) * 0.62;
  /* grain: 24 frames a second of the battle's own time */
  float gr = hash(gl_FragCoord.xy + floor(uTime * 24.0) * vec2(37.0, 17.0)) + hash(gl_FragCoord.yx * 1.7 + floor(uTime * 24.0)) - 1.0;
  o += gr * uGrain * (1.0 - l * 0.7);
  gl_FragColor = vec4(o, 1.0);
}`;

export type Quality = 'auto' | 'high' | 'mid' | 'low';

export class Post {
  private scene: THREE.WebGLRenderTarget;
  private a: THREE.WebGLRenderTarget;
  private b: THREE.WebGLRenderTarget;
  private readonly quadScene = new THREE.Scene();
  private readonly cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad: THREE.Mesh;
  private readonly bright: THREE.ShaderMaterial;
  private readonly blur: THREE.ShaderMaterial;
  private readonly final: THREE.ShaderMaterial;
  private readonly size = new THREE.Vector2();
  /** the share of the screen's pixels the scene is drawn at */
  scale = 1;
  quality: Quality = 'auto';
  private slow = 0;
  private fast = 0;

  constructor() {
    const opts = { type: THREE.HalfFloatType, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter } as const;
    this.scene = new THREE.WebGLRenderTarget(4, 4, { ...opts, samples: 4 });
    this.a = new THREE.WebGLRenderTarget(4, 4, { ...opts, depthBuffer: false });
    this.b = new THREE.WebGLRenderTarget(4, 4, { ...opts, depthBuffer: false });
    const m = (fs: string, uniforms: Record<string, THREE.IUniform>): THREE.ShaderMaterial =>
      new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
    this.bright = m(BRIGHT_FS, { uSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.blur = m(BLUR_FS, { uSrc: { value: null }, uStep: { value: new THREE.Vector2() } });
    this.final = m(FINAL_FS, { uScene: { value: null }, uBloom: { value: null }, uExposure: { value: 0.82 }, uBloomK: { value: 0.55 }, uTime: { value: 0 }, uGrain: { value: 0.028 } });
    this.quad = new THREE.Mesh(TRI, this.final);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
  }

  /** Tells the frame's cost (ms); with 'auto' the scale follows it. */
  cost(ms: number): void {
    if (this.quality !== 'auto') { this.scale = this.quality === 'high' ? 1 : this.quality === 'mid' ? 0.8 : 0.6; return; }
    if (ms > 19) { this.slow++; this.fast = 0; } else if (ms < 13) { this.fast++; this.slow = 0; } else { this.slow = 0; this.fast = 0; }
    if (this.slow > 20) { this.scale = Math.max(0.6, this.scale - 0.1); this.slow = 0; }
    if (this.fast > 90) { this.scale = Math.min(1, this.scale + 0.1); this.fast = 0; }
  }

  render(r: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, time: number): void {
    r.getDrawingBufferSize(this.size);
    const w = Math.max(2, Math.round(this.size.x * this.scale)), h = Math.max(2, Math.round(this.size.y * this.scale));
    if (this.scene.width !== w || this.scene.height !== h) {
      this.scene.setSize(w, h);
      this.a.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
      this.b.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
    }
    const was = r.getRenderTarget();
    r.setRenderTarget(this.scene);
    r.clear();
    r.render(scene, camera);
    /* the glow */
    this.quad.material = this.bright;
    this.bright.uniforms.uSrc!.value = this.scene.texture;
    (this.bright.uniforms.uTexel!.value as THREE.Vector2).set(1 / w, 1 / h);
    r.setRenderTarget(this.a); r.render(this.quadScene, this.cam);
    this.quad.material = this.blur;
    this.blur.uniforms.uSrc!.value = this.a.texture;
    (this.blur.uniforms.uStep!.value as THREE.Vector2).set(1 / this.a.width, 0);
    r.setRenderTarget(this.b); r.render(this.quadScene, this.cam);
    this.blur.uniforms.uSrc!.value = this.b.texture;
    (this.blur.uniforms.uStep!.value as THREE.Vector2).set(0, 1 / this.a.height);
    r.setRenderTarget(this.a); r.render(this.quadScene, this.cam);
    /* the print */
    this.quad.material = this.final;
    this.final.uniforms.uScene!.value = this.scene.texture;
    this.final.uniforms.uBloom!.value = this.a.texture;
    this.final.uniforms.uTime!.value = time;
    r.setRenderTarget(was);
    r.render(this.quadScene, this.cam);
  }

  dispose(): void {
    this.scene.dispose(); this.a.dispose(); this.b.dispose();
    this.bright.dispose(); this.blur.dispose(); this.final.dispose();
  }
}
