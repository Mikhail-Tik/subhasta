import * as T from 'three';

const BONED = new T.MeshBasicMaterial({ side: T.DoubleSide });
/** what the sun does not reach: two still pictures from the sun's place (the near place fine, both banks coarse) and a small one, drawn anew
 *  each frame, of all that moves. Axes: u along the river of light's width, v up; the sun is 14 degrees over the roofs, so a shadow is four times the height. */
export class Shade {
  readonly near: T.WebGLRenderTarget; readonly far: T.WebGLRenderTarget; readonly moving: T.WebGLRenderTarget; readonly passing: T.WebGLRenderTarget;
  readonly cams: Record<'near' | 'far' | 'moving' | 'passing', T.OrthographicCamera>;
  readonly uniforms: Record<string, T.IUniform>;
  depth = (time: T.IUniform<number>, ask: string, gait = new T.Vector3()): T.ShaderMaterial => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { time, gait: { value: gait } }, vertexShader: `attribute vec4 facing; uniform float time; ${ask} void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(moved(position, facing.w), 1.); }`, fragmentShader: 'void main() { gl_FragColor = vec4(1.); }' });
  readonly material: T.ShaderMaterial;
  constructor(sun: T.Vector3, time: T.IUniform<number>, moved: string) {
    this.material = this.depth(time, moved); this.material.polygonOffset = true; this.material.polygonOffsetFactor = 1.5; this.material.polygonOffsetUnits = 3;
    const make = (w: number, h: number): T.WebGLRenderTarget => { const t = new T.WebGLRenderTarget(w, h, { depthBuffer: true }); t.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = T.NearestFilter; return t; };
    this.near = make(4096, 2048); this.far = make(4096, 2048); this.moving = make(1536, 1024); this.passing = make(2048, 1024);
    const cam = (c: [number, number, number], w: number, h: number): T.OrthographicCamera => {
      const o = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 1, 460), at = new T.Vector3(...c); o.position.copy(at).addScaledVector(sun, 230); o.up.set(0, 1, 0); o.lookAt(at); o.updateMatrixWorld(); return o;
    };
    this.cams = { near: cam([.5, 2.6, 6.2], 27, 13.5), far: cam([0, 8, -48], 170, 85), moving: cam([1.5, 1.4, 8.5], 14, 9), passing: cam([0, 4, -20], 150, 75) };
    const m = (c: T.OrthographicCamera): T.Matrix4 => new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    this.uniforms = { nearD: { value: this.near.depthTexture }, farD: { value: this.far.depthTexture }, moveD: { value: this.moving.depthTexture }, passD: { value: this.passing.depthTexture }, passM: { value: m(this.cams.passing) }, nearM: { value: m(this.cams.near) }, farM: { value: m(this.cams.far) }, moveM: { value: m(this.cams.moving) } };
  }
  draw(renderer: T.WebGLRenderer, scene: T.Scene, which: 'near' | 'far' | 'moving' | 'passing', show: (o: T.Object3D) => boolean): void {
    /* (one who hangs on bones casts his shadow by three's own depth, which knows them) */
    const boned: [T.Mesh, T.Material | T.Material[]][] = [];
    const kept = scene.children.map((o) => o.visible), was = renderer.getRenderTarget();
    scene.children.forEach((o) => { o.visible = (o instanceof T.Mesh || o.userData.boned === true) && show(o); if (o.visible && o.userData.boned) o.traverse((q) => { if (q instanceof T.Mesh) { boned.push([q, q.material as T.Material]); q.material = BONED; } }); });
    const own = new Map<T.Mesh, T.Material>(); for (const o of scene.children) if (o.visible && o instanceof T.Mesh) { own.set(o as T.Mesh, (o as T.Mesh).material as T.Material); (o as T.Mesh).material = (o.userData.depth as T.Material | undefined) ?? this.material; }
    renderer.setRenderTarget(this[which]); renderer.clear(); renderer.render(scene, this.cams[which]); for (const [o, k] of own) o.material = k; for (const [o, k] of boned) o.material = k;
    renderer.setRenderTarget(was); scene.children.forEach((o, i) => { o.visible = kept[i]!; });
  }
  /** follow him: the small picture lies about where he is */
  about(p: T.Vector3, sun: T.Vector3): void {
    const c = this.cams.moving; c.position.set(p.x, 1.4, p.z).addScaledVector(sun, 230); c.updateMatrixWorld(); (this.uniforms.moveM!.value as T.Matrix4).multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
  }
  dispose(): void { for (const t of [this.near, this.far, this.moving, this.passing]) { t.depthTexture?.dispose(); t.dispose(); } this.material.dispose(); }
}

export const SHADED = /* glsl */ `
  uniform sampler2D nearD, farD, moveD, passD; uniform mat4 nearM, farM, moveM, passM;
  float grit(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  float look(sampler2D d, mat4 m, vec3 p, float bias, float wide, float turn) {
    vec3 q = (m * vec4(p, 1.)).xyz * .5 + .5;
    if (q.x < .002 || q.x > .998 || q.y < .002 || q.y > .998 || q.z > 1.) return 1.;
    vec2 px = wide / vec2(textureSize(d, 0)); float s = 0.;
    for (int i = 0; i < 9; i++) { float r = sqrt((float(i) + .5) / 9.), a = float(i) * 2.399963 + turn; vec2 o = vec2(cos(a), sin(a)) * r * px; s += step(q.z - bias, texture2D(d, q.xy + o).r); }
    return s / 9.;
  }
  float sunlit(vec3 p, vec3 n) {
    float turn = grit(gl_FragCoord.xy) * 6.2831853; vec3 o = p + n * .012;
    vec2 a = abs((nearM * vec4(p, 1.)).xy); float in1 = max(a.x, a.y);
    float s = in1 < .985 ? look(nearD, nearM, o, .00004, 2.2, turn) : 1.;
    if (in1 > .93) s = mix(s, look(farD, farM, p + n * .05, .00016, 1.6, turn), smoothstep(.93, .985, in1));
    s = min(s, look(moveD, moveM, o, .00006, 2.4, turn)); return min(s, look(passD, passM, p + n * .04, .00012, 1.4, turn));
  }`;
