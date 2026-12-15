/* field3d/sunshadow.ts — the shadows of buildings and trees: the sun's own depth map of the ground round the eye, and on lighter
   devices a soft contact shadow round the buildings' feet.

   The top tier (FieldView's 'high'): one orthographic camera looks along the sun's rays at a square round the point the eye looks
   at (150 m across at a man's height, up to 1.4 km from the air), snapped to its texels so the shadow does not crawl; it draws
   only what casts (the objects on layer 1: the works, the landmarks, the town's houses, the trees turned to the sun) into a
   depth texture. Every field shader reads it through AIR_GLSL's `sunShadow(p)` — the share of the sun that reaches a point
   (five taps, soft at the edge of the square) — and multiplies only the sun's direct light by it. Everything is a function of
   the minute (the sun) and of the camera (itself a function of the minute in a film): a frame jumped to is the frame played to.

   The other tiers: no pass at all. The land darkens softly within a few metres of what stands on it (`contactTexture`: the drawn
   town's footprints, blurred once on opening) — the ground's own occlusion, not the sun's direction. */
import * as THREE from 'three';
import type { Built } from './citycut';

export const CASTS = 1;

export class SunShadow {
  readonly target: THREE.WebGLRenderTarget;
  readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  readonly matrix = new THREE.Matrix4();
  private readonly lastSun = new THREE.Vector3();
  private readonly lastCentre = new THREE.Vector3();
  private radius = 0;
  private readonly up = new THREE.Vector3();
  private readonly zero = new THREE.Vector3();
  private readonly look = new THREE.Matrix4();
  private readonly inverse = new THREE.Matrix4();
  private readonly snapped = new THREE.Vector3();
  private readonly savedEye = new THREE.Vector3();

  invalidate(): void { this.radius = 0; }

  constructor(readonly size: number) {
    this.target = new THREE.WebGLRenderTarget(size, size, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.target.depthTexture = new THREE.DepthTexture(size, size);
    this.target.depthTexture.type = THREE.UnsignedIntType;
    // WebGL2 compares before filtering, preserving occlusion at depth edges.
    this.target.depthTexture.compareFunction = THREE.LessEqualCompare;
    this.target.depthTexture.magFilter = this.target.depthTexture.minFilter = THREE.LinearFilter;
    this.camera.layers.set(CASTS);
  }

  /** Reuse the previous projection and depth together while the sun, footprint
   * and casters are stable. Sub-texel camera motion need not render a pass. */
  update(r: THREE.WebGLRenderer, scene: THREE.Scene, sun: THREE.Vector3, centre: THREE.Vector3, R: number,
    u: Record<string, THREE.IUniform>, k: number, treeRadius?: THREE.IUniform): void {
    const sm = u.uSunShadowK!.value as THREE.Vector4;
    if (k <= 0.001) { sm.x = 0; return; }
    if (Math.abs(this.radius - R) < R / this.size &&
        this.lastCentre.distanceToSquared(centre) < (4 * R / this.size) ** 2 &&
        this.lastSun.dot(sun) > .9999996) {
      sm.x = k;
      return;
    }
    const cam = this.camera, texel = (2 * R) / this.size;
    /* the square's frame: x across the sun's azimuth, y up the sun's slope; the centre snapped to whole texels in that frame */
    const up = Math.abs(sun.y) > 0.98 ? this.up.set(0, 0, -1) : this.up.set(0, 1, 0);
    const look = this.look.lookAt(sun, this.zero, up);
    const inv = this.inverse.copy(look).invert(), c = this.snapped.copy(centre).applyMatrix4(inv);
    c.x = Math.round(c.x / texel) * texel; c.y = Math.round(c.y / texel) * texel;
    c.applyMatrix4(look);
    cam.left = -R; cam.right = R; cam.top = R; cam.bottom = -R; cam.near = 1; cam.far = 3000;
    cam.position.copy(c).addScaledVector(sun, 1500); cam.up.copy(up); cam.lookAt(c);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    this.matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const eye = u.uEye!.value as THREE.Vector3, was = r.getRenderTarget(), keep = treeRadius?.value;
    this.savedEye.copy(eye);
    eye.copy(cam.position);
    // Use Three's empty sampler during the pass to avoid reading the active target.
    sm.x = 0; u.uSunShadow!.value = null;
    if (treeRadius) treeRadius.value = 1e7;
    try {
      r.setRenderTarget(this.target); r.clear(); r.render(scene, cam);
    } finally {
      if (treeRadius) treeRadius.value = keep;
      r.setRenderTarget(was);
      eye.copy(this.savedEye);
      u.uSunShadow!.value = this.target.depthTexture;
    }
    this.lastCentre.copy(centre);
    this.lastSun.copy(sun);
    this.radius = R;
    (u.uSunShadowMat!.value as THREE.Matrix4).copy(this.matrix);
    // Bias follows the world-space texel, not a fixed gap under every
    // object. Widen the penumbra towards grazing light on the same map.
    const bias = Math.min(.65, texel * (.65 + .56 * (1 - sun.y)));
    sm.set(k, bias / (cam.far - cam.near), 1 / this.size, 1 + .48 * (1 - sun.y));
  }

  dispose(): void { this.target.dispose(); }
}

/** The contact shadow round the town's feet: the drawn heights (citycut.ts builtFrom) as a soft dark ring outside each footprint,
 *  in an 8-bit texture over the built ground's box. Null where nothing is built. */
export function contactTexture(b: Built): { tex: THREE.DataTexture; rect: THREE.Vector4 } | null {
  const { cols, rows, h } = b;
  let any = false;
  const occ = new Float32Array(cols * rows);
  for (let k = 0; k < h.length; k++) if (h[k]! > 1.5) { occ[k] = 1; any = true; }
  if (!any) return null;
  /* two box blurs of about 4 m each way: a soft ring a few metres wide */
  const tmp = new Float32Array(cols * rows), R = 2;
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { let s = 0; for (let d = -R; d <= R; d++) s += occ[j * cols + Math.min(cols - 1, Math.max(0, i + d))]!; tmp[j * cols + i] = s / (2 * R + 1); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { let s = 0; for (let d = -R; d <= R; d++) s += tmp[Math.min(rows - 1, Math.max(0, j + d)) * cols + i]!; occ[j * cols + i] = s / (2 * R + 1); }
  }
  const data = new Uint8Array(cols * rows);
  for (let k = 0; k < data.length; k++) data[k] = Math.round(Math.min(1, occ[k]! * 1.6) * 255);
  const tex = new THREE.DataTexture(data, cols, rows, THREE.RedFormat, THREE.UnsignedByteType);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  return { tex, rect: new THREE.Vector4(b.x0, b.z0, b.cell * cols, b.cell * rows) };
}
