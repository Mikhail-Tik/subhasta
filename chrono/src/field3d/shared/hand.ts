/* field3d/shared/hand.ts — a thing taken into the hand, for any place whose camera is the shared eye (F-4).

   «Наблюдать → Взять в руки → Покрутить → Применить» (the author's decision of 16 Dec 2026) began in the 1:1 scenes
   (field3d/room/index.ts); this is the same hand for a ground: the thing rises from where it lies to before the eye on a spring,
   a drag turns it (the turn runs on a little and settles), a wheel or a pinch brings it nearer, and it goes back to its place by
   the same spring. Nothing jumps: every pose is the spring's.

   The hand lights the thing itself — a key from the upper left, a fill, a rim — so that it reads the same at noon and in the
   night of a burning town, and it dims the world behind it with a veil. It is drawn over the picture: a man, a tree or a wall
   that stands between the eye and the thing does not cut it. The place's own light is put back when the thing is home.

   The numbers (how far a thing is held, how it is first turned) are pure and tested (tests/hand.test.ts). */
import * as THREE from 'three';

/** How far before the eye (m) a thing of bounding radius `size` is held. A long thing lies across the picture and fills seven
 *  tenths of its width; a compact one fills under half of the smaller side. Never nearer than a forearm, never farther than
 *  a few steps. */
export function handDistance(size: number, fov: number, aspect: number, long: boolean): number {
  const t = Math.tan((Math.min(100, Math.max(10, fov)) * Math.PI) / 360), a = Math.max(0.4, aspect);
  const d = long ? size / (0.7 * t * a) : size / (0.45 * t * Math.min(1, a));
  /* a long thing on a tall screen (a phone held upright) may not come nearer than its own thickness allows */
  return Math.min(6, Math.max(0.42, d));
}

/** The turn a thing first has in the eye's own frame (x right, y up, z towards the eye). A thing that lies flat — a musket on
 *  its side, a blade — comes up with the face that was up towards the eye, its length across the picture, leaning a little for
 *  depth; a thing that stands (a shot, a canister) keeps its feet down and shows its top. */
export function firstTurn(flat: boolean, out = new THREE.Quaternion()): THREE.Quaternion {
  if (flat) return out.setFromEuler(new THREE.Euler(Math.PI / 2 - 0.24, 0.16, 0.1, 'YXZ'));
  return out.setFromEuler(new THREE.Euler(0.3, -0.5, 0, 'YXZ'));
}

/** One step of a critically damped spring towards `to`: the same curve up and down, no overshoot. */
export function springTo(s: { k: number; v: number }, to: number, dt: number, rate = 11): void {
  const h = Math.min(0.05, Math.max(0, dt)), n = Math.max(1, Math.ceil(dt / 0.05));
  for (let i = 0; i < n; i++) {
    const a = rate * rate * (to - s.k) - 2 * rate * s.v;
    s.v += a * h; s.k += s.v * h;
  }
}

export interface Held {
  mesh: THREE.Mesh;
  /** the thing's bounding radius and the middle of its bounds in its own frame */
  size: number; centre: THREE.Vector3;
  /** it lies flat (its height is small beside its length) and it is long (its length is several times its breadth) */
  flat: boolean; long: boolean;
}

/** The measures of a thing's geometry the hand needs. */
export function measure(g: THREE.BufferGeometry): Pick<Held, 'size' | 'centre' | 'flat' | 'long'> {
  g.computeBoundingBox();
  const b = g.boundingBox!, d = b.getSize(new THREE.Vector3()), across = Math.max(d.x, d.z), along = Math.min(d.x, d.z);
  return { size: d.length() / 2, centre: b.getCenter(new THREE.Vector3()), flat: d.y < 0.3 * across, long: across > 2.6 * Math.max(along, d.y) };
}

/** The light of the hand: vertex colours under a key, a fill and a rim fixed to the eye; `uGain` undoes the picture's exposure,
 *  so the thing is as bright at night as at noon. */
export function handMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 }, uGain: { value: 1 } },
    side: THREE.DoubleSide, transparent: true, depthTest: true, depthWrite: true,
    vertexShader: /* glsl */ `attribute vec3 color; varying vec3 vC; varying vec3 vN; varying vec3 vV;
      void main() { vC = color; vN = normalMatrix * normal; vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform float uK; uniform float uGain; varying vec3 vC; varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 n = normalize(vN), v = normalize(-vV);
        if (dot(n, v) < 0.0) n = -n;
        float key = max(dot(n, normalize(vec3(-0.45, 0.7, 0.55))), 0.0), fill = max(dot(n, normalize(vec3(0.6, 0.1, 0.5))), 0.0);
        float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0), spec = pow(max(dot(n, normalize(normalize(vec3(-0.45, 0.7, 0.55)) + v)), 0.0), 28.0);
        /* a dark thing (black felt, black leather) is drawn by its edge: the rim is the stronger the darker the thing */
        float dark = 1.0 - smoothstep(0.02, 0.18, max(vC.r, max(vC.g, vC.b)));
        vec3 c = vC * (0.36 + 1.0 * key + 0.24 * fill) + vec3(1.0, 0.93, 0.8) * (0.14 * spec + (0.09 + 0.22 * dark) * rim) + vec3(0.05, 0.048, 0.044) * dark * (0.4 + key);
        gl_FragColor = vec4(c * mix(0.7, 1.0, uK) * uGain, 1.0);
      }`,
  });
}

const FULL = { w: 1, h: 1, x: 0, y: 0 };

export interface HandOptions {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** the picture's exposure now (the hand's light is divided by it) */
  exposure(): number;
  /** The part of the picture that is free of the thing's card: `w`, `h` — the shares of its width and height left free (1: all);
   *  `x`, `y` — how far the middle of the free part still is from where the camera looks, in half-widths to the right and
   *  half-heights up (0 where the place already turns its camera to the free part). */
  frame?(): { w: number; h: number; x: number; y: number };
}

/** How a long arm lies at the shoulder, in the thing's own frame: the butt plate, the muzzle, and which way is up. */
export interface Shoulder { butt: readonly [number, number, number]; muzzle: readonly [number, number, number]; up: readonly [number, number, number] }

/** Where a piece at the shoulder stands before the eye, in the eye's own frame (x right, y up, −z ahead): the butt at the right
 *  shoulder, under and a little behind the eye; the muzzle just under the middle of the picture. The eye looks over the barrel
 *  from above and from the left, as it does with the cheek not yet laid to the stock: the whole length of the barrel is seen
 *  running from the lower right of the picture to the point aimed at.
 *  `recoil` (0…1): the piece driven back and its muzzle thrown up. */
export function shoulderPose(p: Shoulder, recoil = 0): { position: THREE.Vector3; quaternion: THREE.Quaternion; length: number } {
  const butt = new THREE.Vector3(...p.butt), fm = new THREE.Vector3(...p.muzzle).sub(butt), length = fm.length();
  fm.normalize();
  const um = new THREE.Vector3(...p.up).addScaledVector(fm, -new THREE.Vector3(...p.up).dot(fm)).normalize(), rm = new THREE.Vector3().crossVectors(fm, um);
  /* (the butt low enough that the piece enters the picture from under its edge: the eye's near plane cuts nothing in sight) */
  const B = new THREE.Vector3(0.19, -0.3, 0.1 + 0.07 * recoil), M = new THREE.Vector3(0.012, -0.05 + 0.05 * recoil, -(length - 0.1));
  const ft = M.sub(B).normalize(), ut = new THREE.Vector3(0, 1, 0).addScaledVector(ft, -ft.y).normalize(), rt = new THREE.Vector3().crossVectors(ft, ut);
  /* the turn that takes the thing's own (right, up, ahead) to the eye's */
  const R = new THREE.Matrix4().makeBasis(rt, ut, ft).multiply(new THREE.Matrix4().makeBasis(rm, um, fm).transpose());
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(R);
  return { position: B.sub(butt.applyQuaternion(quaternion)), quaternion, length };
}

/** The hand of a place. `take` a thing up, `turn` it by a drag, `zoom` it, `put` it back; `update` once a frame. */
export function createHand(o: HandOptions) {
  const { camera, scene } = o;
  let held: Held | null = null, ground: THREE.Material | THREE.Material[] | null = null;
  let want = 0, zoomK = 1;
  const spring = { k: 0, v: 0 };
  const home = new THREE.Vector3(), homeQ = new THREE.Quaternion(), q = new THREE.Quaternion(), spin = new THREE.Vector2();
  const tmp = new THREE.Vector3(), fwd = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), wq = new THREE.Quaternion(), dq = new THREE.Quaternion();
  const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0);
  const material = handMaterial();
  /* raised to the eye (aside): 0 before the eye, 1 at it */
  let atEye = false;
  const eyed = { k: 0, v: 0 };
  /* levelled at the shoulder (a musket, F-39): 0 before the eye, 1 at the shoulder; its recoil, a pulse that dies away */
  let levelled: Shoulder | null = null;
  const sh = { k: 0, v: 0 }, recoil = { k: 0, v: 0 };
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x07090d, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
  veil.name = 'Вуаль руки'; veil.renderOrder = 20; veil.visible = false; veil.frustumCulled = false;
  scene.add(veil);
  /* the thing in hand is drawn after the veil and over the picture: the depth before it is cleared, its own stays */
  const overPicture = (renderer: THREE.WebGLRenderer): void => { renderer.clearDepth(); };

  function home_(): void {
    if (!held) return;
    const m = held.mesh;
    m.position.copy(home); m.quaternion.copy(homeQ);
    if (ground) m.material = ground;
    m.renderOrder = 0; m.onBeforeRender = () => undefined; m.frustumCulled = true;
    held = null; ground = null; want = 0; spring.k = 0; spring.v = 0; veil.visible = false; atEye = false; eyed.k = 0; eyed.v = 0;
    levelled = null; sh.k = 0; sh.v = 0; recoil.k = 0; recoil.v = 0;
    (veil.material as THREE.MeshBasicMaterial).opacity = 0;
  }

  return {
    /** the thing now in the hand or on its way back to its place */
    get held(): THREE.Mesh | null { return held?.mesh ?? null; },
    /** it is up, or coming up (false once it was told to go back) */
    get holding(): boolean { return !!held && want === 1; },
    /** how far up it has come, 0…1 */
    get k(): number { return spring.k; },
    take(h: Held): void {
      if (held && held.mesh !== h.mesh) home_();
      /* the same thing measured anew (its shape changed in the hand): it stays up, held by its new middle */
      if (held) held = h;
      if (!held) {
        held = h; ground = h.mesh.material;
        home.copy(h.mesh.position); homeQ.copy(h.mesh.quaternion);
        h.mesh.material = material; h.mesh.renderOrder = 21; h.mesh.onBeforeRender = overPicture; h.mesh.frustumCulled = false;
        firstTurn(h.flat, q);
        spin.set(0, h.flat ? 0 : 0.5);
        zoomK = 1;
      }
      want = 1; veil.visible = true;
    },
    put(): void { if (held) want = 0; },
    /** the thing is raised to the eye (a glass looked through, F-37): it leaves the picture and the veil lifts, yet it stays in
     *  the hand; lowered, it stands before the eye again */
    aside(on: boolean): void { atEye = on; },
    /** a long arm is levelled at the shoulder (F-39), or brought down again (null): it lies along the line of sight, the veil
     *  lifts and the picture is seen over the barrel */
    shoulder(p: Shoulder | null): void { levelled = p; },
    /** how far it has come to the shoulder, 0…1 */
    get levelled(): number { return Math.min(1, Math.max(0, sh.k)); },
    /** the piece has gone off: it is driven back into the shoulder and its muzzle is thrown up — a pulse that dies away */
    kick(): void { recoil.v += 14; },
    /** the place the thing goes back to has moved (the man who keeps it has walked on): it returns to where he is now */
    rehome(position: THREE.Vector3): void { if (held) home.copy(position); },
    /** back in its place at once (the place closes, another thing is taken up) */
    settle(): void { home_(); },
    /** a drag of `dx`, `dy` pixels turns the thing about the eye's up and right; the turn runs on and settles */
    turn(dx: number, dy: number): void {
      if (!held || want !== 1) return;
      q.premultiply(dq.setFromAxisAngle(AY, dx * 0.008)).premultiply(dq.setFromAxisAngle(AX, dy * 0.008)).normalize();
      spin.set(dy * 0.5, dx * 0.5);
    },
    /** nearer (`f` < 1) or farther */
    zoom(f: number): void { if (held) zoomK = Math.min(1.9, Math.max(0.5, zoomK * f)); },
    /** once a frame, after the camera stands: true while a thing is up or on its way */
    update(dt: number): boolean {
      if (!held) return false;
      springTo(spring, want, dt);
      if (want === 0 && spring.k < 0.004 && Math.abs(spring.v) < 0.05) { home_(); return false; }
      const k = Math.min(1, Math.max(0, spring.k)), m = held.mesh;
      springTo(eyed, atEye && want === 1 ? 1 : 0, dt, 14);
      const e = Math.min(1, Math.max(0, eyed.k));
      /* the turn runs on after the finger lets go, and dies away */
      if (spin.lengthSq() > 1e-6) {
        q.premultiply(dq.setFromAxisAngle(AY, spin.y * dt)).premultiply(dq.setFromAxisAngle(AX, spin.x * dt)).normalize();
        spin.multiplyScalar(Math.exp(-dt * 2.4));
      }
      camera.getWorldDirection(fwd);
      right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
      /* the card takes a part of the picture: the thing is held before the rest, and fitted to the rest */
      const f = o.frame?.() ?? FULL, fw = Math.min(1, Math.max(0.3, f.w)), fh = Math.min(1, Math.max(0.3, f.h));
      const t = Math.tan((camera.fov * Math.PI) / 360);
      /* raised to the eye it comes up close and is gone from the picture */
      const d = handDistance(held.size, (Math.atan(t * fh) * 360) / Math.PI, (camera.aspect * fw) / fh, held.long) * zoomK * (1 - 0.7 * e);
      wq.copy(camera.quaternion).multiply(q);
      /* the middle of the thing's bounds stands before the eye, a little under the middle of the free picture */
      tmp.copy(camera.position).addScaledVector(fwd, d).addScaledVector(right, f.x * d * t * camera.aspect).addScaledVector(up, (f.y - 0.04 * fh) * d * t);
      const c = held.centre.clone().applyQuaternion(wq);
      tmp.sub(c);
      m.position.lerpVectors(home, tmp, k);
      /* on its way it lifts a little over the straight line, as a hand lifts it */
      m.position.addScaledVector(up, Math.sin(Math.PI * k) * 0.12 * Math.min(1, d));
      m.quaternion.slerpQuaternions(homeQ, wq, k);
      material.uniforms.uK!.value = k;
      material.uniforms.uGain!.value = 1.42 / Math.max(0.2, o.exposure());
      /* the veil: behind the thing, across the whole picture */
      const far = d + held.size * 1.3 + 0.3;
      veil.position.copy(camera.position).addScaledVector(fwd, far);
      veil.quaternion.copy(camera.quaternion);
      veil.scale.set(far * t * camera.aspect * 2.6, far * t * 2.6, 1);
      /* at the shoulder: from before the eye to along the line of sight */
      springTo(sh, levelled && want === 1 ? 1 : 0, dt, 9);
      springTo(recoil, 0, dt, 9);
      const s = Math.min(1, Math.max(0, sh.k));
      if (levelled && s > 0.001) {
        const at = shoulderPose(levelled, Math.max(0, recoil.k));
        m.position.lerp(at.position.applyQuaternion(camera.quaternion).add(camera.position), s * k);
        m.quaternion.slerp(at.quaternion.premultiply(camera.quaternion), s * k);
      }
      (veil.material as THREE.MeshBasicMaterial).opacity = 0.6 * k * (1 - e) * (1 - s);
      if (e > 0.6) m.visible = false;
      return true;
    },
    dispose(): void {
      home_();
      scene.remove(veil);
      veil.geometry.dispose(); (veil.material as THREE.Material).dispose(); material.dispose();
    },
  };
}
export type Hand = ReturnType<typeof createHand>;
