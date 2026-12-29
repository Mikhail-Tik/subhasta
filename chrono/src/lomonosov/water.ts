import * as T from 'three';
import { AIR } from './finish';

/* Water in the tub by the hearth, and what it mirrors. No looking-glass is named in any list of the laboratory that we read, so nobody
   sees himself here but in water, in glass and in brass. The picture in the water is drawn anew from under it, only while the viewer
   stands over it. What is on the layer MIRRORED is seen in it alone: the place kept for the viewer's own head and body, which others
   make (lanes P and H); until they are here the water shows the room and nobody. */
export const MIRRORED = 5;
/** where one stands to look into it, and how near it begins to draw */
const NEAR = 2.6, SIZE = 512;

/** the tub's water: its middle and how wide it is (tools/lomonosov/study.py TUB) */
export const TUB = new T.Vector3(2.20, .30, -5.02), WIDE = .222;

export class Water {
  readonly mesh: T.Mesh;
  private readonly to = new T.WebGLRenderTarget(SIZE, SIZE, { type: T.HalfFloatType });
  private readonly eye = new T.PerspectiveCamera();
  private readonly see = new T.Matrix4(); private readonly plane = new T.Plane(); private readonly slant = new T.Vector4(); private readonly q = new T.Vector4();
  private readonly u: Record<string, T.IUniform>;
  constructor(readonly at: T.Vector3, r: number, air: Record<string, T.IUniform>, time: T.IUniform) {
    this.eye.layers.enable(MIRRORED);
    this.u = { ...air, time, seen: { value: this.to.texture }, see: { value: this.see }, live: { value: 0 }, r: { value: r } };
    this.mesh = new T.Mesh(new T.CircleGeometry(r, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader: 'varying vec3 vP; varying vec2 vC; uniform float r; void main() { vC = position.xz / r; vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }',
      fragmentShader: /* glsl */ `uniform sampler2D seen; uniform mat4 see; uniform float time, live; varying vec3 vP; varying vec2 vC;
        ${AIR}
        void main() {
          vec3 v = normalize(cameraPosition - vP);
          /* steps on the floor keep it from ever lying quite still: two slow swells that never meet the same way twice */
          vec2 s = vec2(sin(vP.x * 31. + time * 1.13 + 2. * sin(vP.z * 17.)), sin(vP.z * 27. - time * .87 + 2.3 * sin(vP.x * 13. + 1.))) * .0035;
          float edge = smoothstep(.93, 1., length(vC));
          vec3 n = normalize(vec3(s.x - vC.x * edge * .35, 1., s.y - vC.y * edge * .35));
          float F = .021 + .979 * pow(1. - clamp(dot(n, v), 0., 1.), 5.);
          vec4 a = airAt(vP + vec3(0., .05, 0.), vec3(0., 1., 0.));
          vec3 lit = a.rgb + vec3(1.9, .86, .30) * a.a, way = reflect(-v, n);
          vec4 p = see * vec4(vP + vec3(n.x, 0., n.z) * .9, 1.);
          vec3 room = texture2D(seen, p.xy / p.w).rgb, far = airAt(vP + way * .8, -way).rgb * .5;
          /* wet staves below, dark with age: the wood is seen through a hand of water */
          float stave = .8 + .2 * smoothstep(.02, .10, abs(fract(vP.x * 11.) - .5));
          vec3 deep = lit * vec3(.030, .024, .015) * stave * (1. - .55 * dot(vC, vC));
          gl_FragColor = vec4(mix(deep, mix(far, room, live), F) , 1.);
        }`,
    }));
    this.mesh.position.copy(at);
  }
  /** before the room itself is drawn */
  draw(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera): void {
    const c = this.eye, up = camera.position.y - this.at.y, far = camera.position.distanceTo(this.at), to = this.at.clone().project(camera);
    const on = up > .1 && far < NEAR && to.z < 1 && Math.abs(to.x) < 1.6 && Math.abs(to.y) < 1.6;
    this.u.live!.value = on ? T.MathUtils.smoothstep(NEAR - far, 0, .5) : 0;
    if (!on) return;
    /* the same eye under the water, looking up; its near plane is the water itself, so that the tub does not hide the room */
    const d = camera.getWorldDirection(new T.Vector3()), top = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    c.fov = camera.fov; c.aspect = camera.aspect; c.near = camera.near; c.far = camera.far; c.updateProjectionMatrix();
    c.position.set(camera.position.x, 2 * this.at.y - camera.position.y, camera.position.z);
    c.up.set(top.x, -top.y, top.z); d.y = -d.y; c.lookAt(d.add(c.position)); c.updateMatrixWorld();
    this.see.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    this.plane.set(new T.Vector3(0, 1, 0), -this.at.y - .10).applyMatrix4(c.matrixWorldInverse);
    const e = c.projectionMatrix.elements, s = this.slant.set(this.plane.normal.x, this.plane.normal.y, this.plane.normal.z, this.plane.constant), q = this.q;
    q.set((Math.sign(s.x) + e[8]!) / e[0]!, (Math.sign(s.y) + e[9]!) / e[5]!, -1, (1 + e[10]!) / e[14]!);
    s.multiplyScalar(2 / s.dot(q)); e[2] = s.x; e[6] = s.y; e[10] = s.z + 1; e[14] = s.w;
    const was = renderer.getRenderTarget(); this.mesh.visible = false;
    renderer.setRenderTarget(this.to); renderer.clear(); renderer.render(scene, c);
    renderer.setRenderTarget(was); this.mesh.visible = true;
  }
  dispose(): void { this.to.dispose(); this.mesh.geometry.dispose(); (this.mesh.material as T.Material).dispose(); }
}
