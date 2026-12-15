import * as THREE from 'three';
import { type Pose } from '../sceneshot';
import { constrain, interior, type View } from './views';

export function pilotCamera(canvas: HTMLCanvasElement, initial: View, signal: AbortSignal) {
  const camera = new THREE.PerspectiveCamera(50, 1, .075, 590);
  camera.rotation.order = 'YXZ';
  const keys = new Set<string>(), pointers = new Map<number, [number, number]>();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let view = initial, from = view.pose, until = 0, duration = 1, lens = 50;
  const direction = new THREE.Vector3();
  function look(p: Pose) {
    camera.position.set(p.x, p.y, p.z);
    camera.lookAt(p.lx, p.ly, p.lz);
    lens = p.fov;
  }
  function zoom(amount: number) {
    lens = THREE.MathUtils.clamp(lens + amount, 23, 79);
  }
  // Aim with quaternions: a half-turn from the street to the square should
  // never point through the floor or add altitude to a pedestrian's path.
  const origin = new THREE.Vector3(), target = new THREE.Vector3();
  const start = new THREE.Quaternion(), end = new THREE.Quaternion();
  const velocity = new THREE.Vector2(), desired = new THREE.Vector2();
  const stepXZ: [number, number] = [0, 0];
  const motion = { walking: false, moving: false };
  let projectedAspect = camera.aspect;
  function go(to: View) {
    const changeSet = interior(view) !== interior(to) || view.place !== to.place ||
      [view.id, to.id].some(id => ['arch','launay'].includes(id));
    velocity.set(0, 0);
    origin.copy(camera.position);
    start.copy(camera.quaternion);
    from = { ...view.pose, fov: lens };
    view = to;
    look(to.pose);
    end.copy(camera.quaternion);
    target.copy(camera.position);
    until = 0;
    if (reduced.matches) return;
    if (changeSet) {
      // A short dissolve and a push-in, not a flight through the outer wall.
      canvas.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 540, easing: 'ease-out' });
      origin.copy(target).addScaledVector(camera.getWorldDirection(direction), -1.1);
      start.copy(end);
      from = { ...to.pose, fov: lens + 3 };
    }
    duration = changeSet ? 700 : Math.min(1550, 780 + origin.distanceTo(target) * 20);
    until = performance.now() + duration;
  }
  look(initial.pose);
  function land() { if (until) look(view.pose); until = 0; }
  canvas.addEventListener('pointerdown', e => {
    land();
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
  }, { signal });
  canvas.addEventListener('lostpointercapture', e => pointers.delete(e.pointerId), { signal });
  canvas.addEventListener('pointermove', e => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    if (pointers.size > 1) {
      for (const point of pointers.values()) {
        if (point === old) continue;
        const [x, y] = point;
        zoom(.15 * (Math.hypot(old[0] - x, old[1] - y) - Math.hypot(e.clientX - x, e.clientY - y)));
        break;
      }
    } else {
      const rate = .0027 * lens / 50;
      camera.rotation.y += (e.clientX - old[0]) * rate;
      camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x + (e.clientY - old[1]) * rate, -1.49, 1.49);
    }
    old[0] = e.clientX;
    old[1] = e.clientY;
  }, { signal });
  canvas.addEventListener('wheel', e => {
    if (!e.ctrlKey) { e.preventDefault(); land(); zoom(e.deltaY * .033); }
  }, { passive: false, signal });
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element)?.closest('input,dialog')) return;
    if (/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(e.code)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      land();
      keys.add(e.code);
    }
  }, { capture: true, signal });
  window.addEventListener('keyup', e => keys.delete(e.code), { signal });
  window.addEventListener('blur', () => keys.clear(), { signal });
  const down = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
  return {
    camera, go, land,
    update(now: number, dt: number) {
      if (until) {
        if (now >= until) land();
        else {
          const t = THREE.MathUtils.smootherstep(1 - (until - now) / duration, 0, 1);
          camera.position.lerpVectors(origin, target, t);
          camera.quaternion.slerpQuaternions(start, end, t);
          lens = THREE.MathUtils.lerp(from.fov, view.pose.fov, t);
        }
      }
      const forward = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
      const strafe = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
      desired.set(strafe, forward).normalize();
      velocity.lerp(desired, 1 - Math.exp(-dt * 14));
      const { x: right, y: fwd } = velocity;
      const walking = !until && velocity.lengthSq() > .0001;
      if (walking) {
        const a = camera.rotation.y, c = Math.cos(a), s = Math.sin(a), p = camera.position;
        const step = (view.id === 'air' ? 12 : 3.7) * dt;
        let x = p.x + (right * c - fwd * s) * step;
        const z = p.z - (fwd * c + right * s) * step;
        if (view.place === 'bastille' && view.id !== 'air' && view.id !== 'launay' && p.z < 10 && z < 10)
          x = THREE.MathUtils.clamp(x, -1.45, 1.45);
        constrain(x, z, view, stepXZ);
        p.set(stepXZ[0], p.y, stepXZ[1]);
      }
      const fov = Math.min(88, lens * Math.max(1, Math.min(1.48, .92 / camera.aspect)));
      if (camera.fov !== fov || projectedAspect !== camera.aspect) {
        projectedAspect = camera.aspect;
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      motion.walking = walking;
      motion.moving = !!until;
      return motion;
    },
  };
}
