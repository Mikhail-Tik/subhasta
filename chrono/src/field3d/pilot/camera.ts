/* field3d/pilot/camera.ts — the eye of the Paris pilot: the shared eye (field3d/shared/eye.ts) in the quarter's views.

   The pilot used to have a camera of its own: a straight line between two views, a step of 3.7 m/s, no flight and no walk to a
   touch. It now walks, flies (F) and goes to a touch as every other place does; this file says what the shared eye needs to know
   of the quarter — the level each view stands on, where a walker may be in it (views.ts `constrain`: the bridge, the street, the
   nave, the tower's top), how high a flight may go — and keeps the names the pilot's engine calls (`go`, `land`, `update`).

   A change of view is a flight on the eye's curve. Between two sets (the street and the nave, the tower's top, the buttresses)
   there is a wall in the way: the picture dissolves and the eye comes forward into the new view, as before. */
import * as THREE from 'three';
import { createEye, EYE, type Terrain } from '../shared/eye';
import { constrain, interior, type View } from './views';
import { aimOf, pilotSight, type PilotSight } from '../shared/sight';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** a look-out in the air: arrived there the eye hovers as in a flight */
const aloft = (v: View) => v.id === 'air';
/** the level a view stands on: the street, the organ loft, the tower's platform */
const levelOf = (v: View) => (aloft(v) ? 0 : v.pose.y - EYE);

/** What the shared eye knows of a view of the quarter. */
export function quarterLand(v: View): Terrain {
  const level = levelOf(v), inside = interior(v), tower = v.id === 'launay';
  const out: [number, number] = [0, 0];
  return {
    ground: () => level,
    /* under the vault in the nave, a man's height on the tower's platform, over the roofs outside */
    ceiling: inside ? level + 24 : tower ? level + 2.6 : 60,
    hold(x, z, _height, reach) {
      if (reach === 'fly' && !inside && !tower) return [clamp(x, -65, 65), clamp(z, v.place === 'cathedral' ? -80 : -64, v.place === 'cathedral' ? 92 : 65)];
      /* on the bridge one keeps to it: no step sideways over the ditch */
      if (v.place === 'bastille' && !aloft(v) && !tower && z < 10) x = clamp(x, -1.45, 1.45);
      constrain(x, z, v, out);
      return [out[0], out[1]];
    },
  };
}

export function pilotCamera(canvas: HTMLCanvasElement, initial: View, signal: AbortSignal) {
  const eye = createEye(canvas, signal), camera = eye.camera;
  camera.near = 0.075; camera.far = 590;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const at = new THREE.Vector3(), aim = new THREE.Vector3();
  let view = initial, land = quarterLand(view);
  const pose = (v: View) => { at.set(v.pose.x, v.pose.y, v.pose.z); aim.set(v.pose.lx, v.pose.ly, v.pose.lz); };
  pose(view);
  eye.place(land, at, aim, view.pose.fov);

  function go(to: View) {
    const changeSet = interior(view) !== interior(to) || view.place !== to.place ||
      [view.id, to.id].some(id => ['arch', 'launay'].includes(id));
    view = to; land = quarterLand(to);
    pose(to);
    if (changeSet) {
      /* a short dissolve and a step forward into the view, not a flight through the outer wall */
      if (!reduced.matches) canvas.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 540, easing: 'ease-out' });
      eye.start(land, at, aim, to.pose.fov);
      if (reduced.matches) eye.settle();
    } else eye.enter(land, at, aim, to.pose.fov, aloft(to));
  }

  /* F, as in a 1:1 scene: up into a flight over the quarter and down again where one is */
  window.addEventListener('keydown', e => {
    if (e.code !== 'KeyF' || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element)?.closest?.('input,select,textarea,dialog')) return;
    e.preventDefault();
    eye.toggleFly();
  }, { signal });
  /* a touch on the ground: the eye walks there (the pavement of the view's level, up to sixty metres off) */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), spot = new THREE.Vector3(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  canvas.addEventListener('pointerup', e => {
    if (eye.dragged > 6 || eye.flying) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    floor.constant = -levelOf(view);
    if (ray.ray.intersectPlane(floor, spot) && spot.distanceTo(camera.position) < 60) eye.goTo(spot.x, spot.z);
  }, { signal });

  const motion = { walking: false, moving: false };
  return {
    camera, go,
    /** the eye's view as a few plain numbers (field3d/shared/sight.ts): the named view whose ground it stands on, where it is,
     *  which way it looks, the lens — what a lesson's stop records of the pilot */
    get sight(): PilotSight { return pilotSight(view.id, eye.position, eye.yaw, eye.pitch, eye.lens); },
    /** to a recorded view within the ground of the view now open: the eye flies there on its curve and looks where it looked;
     *  a view from over the roofs is come to as a flight that stays in the air */
    see(s: PilotSight) {
      const to = aimOf(s);
      at.set(s.x, s.y, s.z); aim.set(to[0], to[1], to[2]);
      eye.enter(land, at, aim, s.lens, aloft(view) || s.y > levelOf(view) + EYE + 0.6);
      if (reduced.matches) eye.settle();
    },
    /** the picture stops on the view (a pause, another hour): a flight under way ends where it leads */
    land() { eye.settle(); },
    get flying() { return eye.flying; },
    update(now: number, dt: number) {
      const m = eye.update(now, dt);
      /* a tall screen sees less of the street across: the lens opens for it, as it always did here */
      const wide = Math.min(88, eye.lens * Math.max(1, Math.min(1.48, .92 / camera.aspect)));
      if (wide !== camera.fov) { camera.fov = wide; camera.updateProjectionMatrix(); }
      motion.walking = m.walking; motion.moving = m.moving;
      return motion;
    },
  };
}
