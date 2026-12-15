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
  private readonly none: THREE.DepthTexture;
  private readonly noneTarget: THREE.WebGLRenderTarget;
  constructor(readonly size = 2048) {
    this.target = new THREE.WebGLRenderTarget(size, size, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.target.depthTexture = new THREE.DepthTexture(size, size);
    this.target.depthTexture.type = THREE.UnsignedIntType;
    this.camera.layers.set(CASTS);
    /* while the map is drawn every shader samples this one instead (no texture is read and written in one pass) */
    this.noneTarget = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true });
    this.none = new THREE.DepthTexture(1, 1);
    this.noneTarget.depthTexture = this.none;
  }

  /** Draws the map for the sun `sun` over a square of half-side `R` round `centre`. `u` — the shared uniforms (uSunShadow*,
   *  uEye): the eye is set on the sun's side for the pass (the trees turn to it) and given back. `before` runs just before the
   *  pass (the trees' fading radius lifted), `after` just after. */
  update(r: THREE.WebGLRenderer, scene: THREE.Scene, sun: THREE.Vector3, centre: THREE.Vector3, R: number, u: Record<string, THREE.IUniform>, k: number, before?: () => void, after?: () => void): void {
    const sm = u.uSunShadowK!.value as THREE.Vector4;
    if (k <= 0.001) { sm.x = 0; return; }
    const cam = this.camera, texel = (2 * R) / this.size;
    /* the square's frame: x across the sun's azimuth, y up the sun's slope; the centre snapped to whole texels in that frame */
    const up = Math.abs(sun.y) > 0.98 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
    const look = new THREE.Matrix4().lookAt(sun, new THREE.Vector3(), up);
    const inv = look.clone().invert(), c = centre.clone().applyMatrix4(inv);
    c.x = Math.round(c.x / texel) * texel; c.y = Math.round(c.y / texel) * texel;
    c.applyMatrix4(look);
    cam.left = -R; cam.right = R; cam.top = R; cam.bottom = -R; cam.near = 1; cam.far = 3000;
    cam.position.copy(c).addScaledVector(sun, 1500); cam.up.copy(up); cam.lookAt(c);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    this.matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const eye = u.uEye!.value as THREE.Vector3, saved = eye.clone(), was = r.getRenderTarget();
    eye.copy(cam.position);
    sm.x = 0; u.uSunShadow!.value = this.none;
    before?.();
    r.setRenderTarget(this.target); r.clear(); r.render(scene, cam);
    after?.();
    r.setRenderTarget(was);
    eye.copy(saved);
    u.uSunShadow!.value = this.target.depthTexture;
    (u.uSunShadowMat!.value as THREE.Matrix4).copy(this.matrix);
    /* the bias: about 0.35 m of depth over the camera's 3 km; a texel, for the five taps */
    sm.set(k, 0.35 / 2999, 1 / this.size, 0);
  }

  dispose(): void { this.target.dispose(); this.target.depthTexture?.dispose(); this.noneTarget.dispose(); this.none.dispose(); }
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
