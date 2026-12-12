import * as THREE from 'three';
import { poseAt, SHOT, type Pose } from '../sceneshot';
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
  function go(to: View, enter = false) {
    const p = camera.position;
    const target = camera.getWorldDirection(direction).multiplyScalar(24).add(p);
    from = enter
      ? { x: 14, y: 89, z: 102, lx: 0, ly: 4, lz: -21, fov: 48 }
      : { x: p.x, y: p.y, z: p.z, lx: target.x, ly: target.y, lz: target.z, fov: lens };
    duration = enter ? 2250 : 1120;
    const cut = reduced.matches || interior(view) || interior(to) || view.place !== to.place;
    until = cut ? 0 : performance.now() + duration;
    view = to;
    look(until ? from : to.pose);
  }
  go(initial, true);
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
      const [, [x, y]] = [...pointers].find(([id]) => id !== e.pointerId)!;
      zoom(.15 * (Math.hypot(old[0] - x, old[1] - y) - Math.hypot(e.clientX - x, e.clientY - y)));
    } else {
      const rate = .0027 * lens / 50;
      camera.rotation.y += (e.clientX - old[0]) * rate;
      camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x + (e.clientY - old[1]) * rate, -1.49, 1.49);
    }
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
  }, { signal });
  canvas.addEventListener('wheel', e => {
    if (!e.ctrlKey) { e.preventDefault(); land(); zoom(e.deltaY * .033); }
  }, { passive: false, signal });
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element)?.closest('input,dialog')) return;
    if (/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(e.code)) {
      e.preventDefault();
      land();
      keys.add(e.code);
    }
  }, { signal });
  window.addEventListener('keyup', e => keys.delete(e.code), { signal });
  window.addEventListener('blur', () => keys.clear(), { signal });
  const down = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
  return {
    camera, go, land,
    update(now: number, dt: number) {
      if (until) {
        if (now >= until) land();
        else look(poseAt(1 - (until - now) / duration * (1 - SHOT.hold), from, view.pose));
      }
      const fwd = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
      const right = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
      const walking = !until && !!(right || fwd);
      if (walking) {
        const a = camera.rotation.y, c = Math.cos(a), s = Math.sin(a), p = camera.position;
        const step = (view.id === 'air' ? 12 : 3.7) * dt / Math.hypot(fwd, right);
        let x = p.x + (right * c - fwd * s) * step;
        let z = p.z - (fwd * c + right * s) * step;
        if (view.place === 'bastille' && view.id !== 'air' && view.id !== 'launay' && p.z < 10 && z < 10)
          x = THREE.MathUtils.clamp(x, -1.45, 1.45);
        [x, z] = constrain(x, z, view);
        p.set(x, p.y, z);
      }
      camera.fov = Math.min(88, lens * Math.max(1, Math.min(1.48, .92 / camera.aspect)));
      camera.updateProjectionMatrix();
      return { walking, moving: !!until };
    },
  };
}
