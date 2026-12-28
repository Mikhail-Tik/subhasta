/* field3d/post.ts — the frame as a film frame: the scene is drawn into a half-float target (light above white is kept), then
   one pass lifts what is brighter than white into a soft glow (a muzzle flash, the sun on the fog), and the last pass maps the
   light through a filmic curve, warms the highlights a little, darkens the corners and lays a fine grain.

   The field's shaders light in display values (common.ts): the last pass takes them back to linear light, exposes them, and
   the filmic curve (Three's ACES filmic transform) gives the highlights a shoulder instead of a hard clip. Four draw calls on top of the
   scene's. The grain is a function of the battle's time, so a still frame is the same frame each time it is drawn.

   The active quality profile bounds the output resolution. The field adapts the scene scale before the print.

   The print is graded in the project's palette: the blacks lifted to the obsidian of the night (#07090D), the shadows a breath
   of lazurite (#7FA6C9), the highlights a breath of gold (#D4AF37), the contrast soft and the loudest colours held back (an oil
   painting, not a poster). On the top tier the low sun's light comes through the smoke and the fog in rays: the bright sky
   round the sun is smeared towards it at a quarter of the resolution (one draw call), and only when the sun is on or near the
   screen and the air holds something to light. */
import * as THREE from 'three';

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
/* the rays: from each pixel towards the sun, the bright sky behind what stands in the way, fading with the distance walked */
const RAYS_FS = /* glsl */ `
uniform sampler2D uSrc; uniform vec2 uSunUv; uniform float uAspect; varying vec2 vUv;
float sky(vec2 u) { vec3 c = texture(uSrc, clamp(u, 0.0, 1.0)).rgb; float l = max(c.r, max(c.g, c.b)); return smoothstep(0.72, 1.25, l); }
void main() {
  vec2 dv = (uSunUv - vUv) * (1.0 / 32.0) * 0.92;
  vec2 u = vUv; float w = 1.0, sum = 0.0;
  for (int i = 0; i < 32; i++) { u += dv; sum += sky(u) * w; w *= 0.955; }
  vec2 q = (vUv - uSunUv) * vec2(uAspect, 1.0);
  gl_FragColor = vec4(vec3(sum / 14.0) * exp(-dot(q, q) * 1.6), 1.0);
}`;
const FINAL_FS = /* glsl */ `
uniform sampler2D uScene; uniform sampler2D uBloom; uniform float uBloomK; uniform float uTime; uniform float uGrain;
uniform sampler2D uRays; uniform vec3 uRaysColour; uniform float uRaysK;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 c = texture(uScene, vUv).rgb;
  vec3 lin = pow(max(c, vec3(0.0)), vec3(2.2)) + pow(texture(uBloom, vUv).rgb, vec3(2.2)) * uBloomK;
  if (uRaysK > 0.0) lin += texture(uRays, vUv).r * uRaysColour * uRaysK;
  // A small lift before the toe preserves dark timber and shaded folds.
  #ifdef TONE_MAPPING
    lin = toneMapping(lin + .004);
  #endif
  vec3 o = pow(lin, vec3(1.0 / 2.2));
  float l = dot(o, vec3(0.299, 0.587, 0.114));
  /* Add separation in sunlit masonry without crushing low light detail. */
  o += vec3(.12 * l * (1.0 - l) * (l - .36));
  /* the loudest colours held back: chroma over a quarter is compressed by half, the quiet ones keep theirs */
  vec3 ch = o - vec3(l); float cs = length(ch);
  if (cs > 0.25) o = vec3(l) + ch * ((0.25 + (cs - 0.25) * 0.5) / cs);
  /* the print in the palette: shadows a breath of lazurite, highlights a breath of gold */
  l = dot(o, vec3(0.299, 0.587, 0.114));
  o *= mix(vec3(0.85, 1.03, 1.24), vec3(1.0), 1.0 - 0.13 * (1.0 - smoothstep(0.0, 0.5, l)));
  o *= mix(vec3(1.0), vec3(1.16, 1.01, 0.62), 0.07 * smoothstep(0.45, 1.0, l));
  /* the lens: corners a little darker */
  vec2 q = (vUv - 0.5) * vec2(1.0, 0.82);
  o *= 1.0 - dot(q, q) * 0.29;
  /* the blacks: the obsidian of the night, never a dead black */
  o = vec3(0.027, 0.035, 0.051) + o * (1.0 - vec3(0.027, 0.035, 0.051));
  /* grain: 24 frames a second of the battle's own time */
  /* (the frame's number is folded: by the evening it runs to millions, and a float has no pixels left at that size — the grain fell into streaks) */
  float fr = mod(floor(uTime * 24.0), 97.0), gr = hash(gl_FragCoord.xy + fr * vec2(37.0, 17.0)) + hash(gl_FragCoord.yx * 1.7 + fr) - 1.0;
  o += gr * uGrain * (1.0 - l * 0.7);
  gl_FragColor = vec4(o, 1.0);
}`;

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
  private readonly rays: THREE.ShaderMaterial;
  private r: THREE.WebGLRenderTarget;
  private readonly size = new THREE.Vector2();
  /** the top tier draws the rays (the page sets it with the quality) */
  raysOn = false;
  /** the rays of this frame: the sun on the screen (uv), its colour, how strong (0: none) — set by the view each frame */
  readonly sun = { uv: new THREE.Vector2(0.5, 0.5), colour: new THREE.Color(1, 0.8, 0.6), k: 0 };
  /** the exposure of the print (the view eases it by the hour: the night a little lifted, so the eye reads it) */
  exposure = 0.82;
  /** the share of the screen's pixels the scene is drawn at */
  scale = 1;
  constructor() {
    const opts = { type: THREE.HalfFloatType, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter } as const;
    this.scene = new THREE.WebGLRenderTarget(4, 4, { ...opts, samples: 4 });
    this.a = new THREE.WebGLRenderTarget(4, 4, { ...opts, depthBuffer: false });
    this.b = new THREE.WebGLRenderTarget(4, 4, { ...opts, depthBuffer: false });
    this.r = new THREE.WebGLRenderTarget(4, 4, { ...opts, depthBuffer: false });
    const m = (fs: string, uniforms: Record<string, THREE.IUniform>): THREE.ShaderMaterial =>
      new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
    this.bright = m(BRIGHT_FS, { uSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.blur = m(BLUR_FS, { uSrc: { value: null }, uStep: { value: new THREE.Vector2() } });
    this.rays = m(RAYS_FS, { uSrc: { value: null }, uSunUv: { value: new THREE.Vector2() }, uAspect: { value: 1 } });
    this.final = m(FINAL_FS, {
      uScene: { value: null }, uBloom: { value: null }, uBloomK: { value: 0.39 }, uTime: { value: 0 }, uGrain: { value: 0.018 },
      uRays: { value: null }, uRaysColour: { value: new THREE.Color() }, uRaysK: { value: 0 },
    });
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.quad = new THREE.Mesh(tri, this.final);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
  }

  /** D-59: the scene's programs made before its first frame as the frame will use them: drawn into this pass's own target, so in
   *  the working colour space and with no tone curve; made with the screen as the target they were all made again on the first
   *  frame. The target is set only for the synchronous part of the call, where three.js chooses the programs. */
  warm(r: THREE.WebGLRenderer, scene: THREE.Object3D, camera: THREE.Camera, into: THREE.Scene | null = null): Promise<unknown> {
    const was = r.getRenderTarget();
    let made: Promise<unknown>;
    r.setRenderTarget(this.scene);
    try { made = r.compileAsync(scene, camera, into); } finally { r.setRenderTarget(was); }
    /* B-67: a program is linked in the background, but three.js asks for its link and its uniforms only when it first draws
       something, and that wait falls on the frame where a gun or a man first comes into view (Borodino on foot: 4–5 ms in a
       step's frame). Asked here, behind the haze, every program of the field is ready before the first frame. */
    return made.then(() => { for (const q of r.info.programs ?? []) q.getUniforms(); });
  }

  /** D-74: one frame of the scene drawn into this pass's own target, unseen, behind the haze: the driver makes what it makes only when
   *  something is first drawn (without a GPU some seconds, ANGLE's pipelines on a GPU), and the first frame the viewer sees no longer
   *  carries it. Nothing reaches the canvas. */
  dry(r: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera): void {
    const was = r.getRenderTarget();
    r.setRenderTarget(this.scene);
    try { r.render(scene, camera); } finally { r.setRenderTarget(was); }
  }

  /** Compile the glow, rays and print for the targets and tone curves render()
   *  will use. No renderer state leaks to the globe during the async wait. */
  async warmPasses(r: THREE.WebGLRenderer): Promise<void> {
    const was = r.getRenderTarget(), curve = r.toneMapping, material = this.quad.material;
    const passes: Promise<unknown>[] = [];
    try {
      r.setRenderTarget(this.a);
      for (const m of this.raysOn ? [this.bright, this.blur, this.rays] : [this.bright, this.blur]) {
        this.quad.material = m;
        passes.push(r.compileAsync(this.quadScene, this.cam));
      }
      r.setRenderTarget(was);
      r.toneMapping = THREE.ACESFilmicToneMapping;
      this.quad.material = this.final;
      passes.push(r.compileAsync(this.quadScene, this.cam));
    } finally {
      this.quad.material = material;
      r.toneMapping = curve;
      r.setRenderTarget(was);
    }
    await Promise.all(passes);
  }

  // Allocate the real first targets during preparation, without resizing
  // the shared canvas while it still shows the plan.
  reserve(r: THREE.WebGLRenderer, width: number, height: number): void {
    this.fit(width, height);
    r.initRenderTarget(this.scene);
    r.initRenderTarget(this.a);
    r.initRenderTarget(this.b);
    if (this.raysOn) r.initRenderTarget(this.r);
  }

  private fit(width: number, height: number): void {
    const w = Math.max(2, Math.round(width * this.scale)), h = Math.max(2, Math.round(height * this.scale));
    if (this.scene.width !== w || this.scene.height !== h) {
      this.scene.setSize(w, h);
      this.a.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
      this.b.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
      this.r.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
    }
  }

  render(r: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, time: number): void {
    r.getDrawingBufferSize(this.size);
    this.fit(this.size.x, this.size.y);
    const { width: w, height: h } = this.scene;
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
    /* the rays through the smoke: the top tier, the sun on or near the screen, something in the air */
    const rk = this.raysOn ? this.sun.k : 0;
    if (rk > 0.002) {
      this.quad.material = this.rays;
      this.rays.uniforms.uSrc!.value = this.scene.texture;
      (this.rays.uniforms.uSunUv!.value as THREE.Vector2).copy(this.sun.uv);
      this.rays.uniforms.uAspect!.value = w / h;
      r.setRenderTarget(this.r); r.render(this.quadScene, this.cam);
    }
    this.final.uniforms.uRays!.value = this.r.texture;
    this.final.uniforms.uRaysK!.value = rk > 0.002 ? rk : 0;
    (this.final.uniforms.uRaysColour!.value as THREE.Color).copy(this.sun.colour);
    /* the print */
    this.quad.material = this.final;
    this.final.uniforms.uScene!.value = this.scene.texture;
    this.final.uniforms.uBloom!.value = this.a.texture;
    this.final.uniforms.uTime!.value = time;
    r.setRenderTarget(was);
    // Tone-map the combined HDR light once. The globe shares the renderer.
    const curve = r.toneMapping, exposure = r.toneMappingExposure;
    try {
      r.toneMapping = THREE.ACESFilmicToneMapping;
      r.toneMappingExposure = this.exposure * 1.22;
      r.render(this.quadScene, this.cam);
    } finally {
      r.toneMapping = curve;
      r.toneMappingExposure = exposure;
    }
  }

  dispose(): void {
    this.quad.geometry.dispose();
    this.scene.dispose(); this.a.dispose(); this.b.dispose(); this.r.dispose();
    this.bright.dispose(); this.blur.dispose(); this.final.dispose(); this.rays.dispose();
  }
}
