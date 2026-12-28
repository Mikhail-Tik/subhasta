/* field3d/shared/eye.ts — the viewer's eye in a place at 1:1: one way of walking, flying and looking for every place.

   It was the eye of the 1:1 scenes (field3d/room/camera.ts); here it knows nothing of rooms. Of the place it stands in it knows
   three things only (Terrain): the height of the ground under a point, where a body may not be, and how high a flight may go.
   A room's space gives them from its floor, walls and ceiling (room/camera.ts `spaceTerrain`); a battlefield will give them from
   its measured relief and a town from its houses (board tasks F-3, F-8) — and walk, fly and look in the same way.

   Walking: at 1.7 m over the ground, keys or a drag; the speed follows a critically damped spring (no start or stop in one frame).
   Flights (to another space, to a thing taken up): a cubic Bézier from where the eye is to where it goes, its two middle points
   raised so that the path rises gently in its middle and comes down to the eye's height — never higher than the place allows.
   Looking at a thing: an orbit about it, turned by a drag, its radius by the wheel, every quantity eased by a spring.
   Flight (F): the eye rises on a spring from 1.7 m to a bird's height (flightHeight), flies where one looks (W/S, A/D, Space up,
   C down, the wheel for height; the arrows ← → and a drag turn — E is the hand's key, a thing taken up), and F again brings it down on the same spring to 1.7 m where it is. A click on the ground walks
   the eye there.
   The eye never jumps: its position is only ever integrated (CLAUDE.md §3). The page's part — the keys' target, the reader's wish
   for less motion, the clock — comes in as EyeHost, so the eye runs the same in a test without a page. */

import * as THREE from 'three';

export const EYE = 1.7;
/** The keys the eye takes for itself (KeyboardEvent.code): steps, turns, a run, the height of a flight. Each is a row of the one
 *  table of keys (field3d/shared/keys.ts; tests/keys.test.ts holds the two together). PageUp and PageDown are not among them:
 *  they step the phases of a battle, in every place that has a battle. */
export const EYE_CODES: readonly string[] = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyC', 'Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ShiftLeft', 'ShiftRight'];
const EYE_KEYS = new Set(EYE_CODES);

/** One step of a critically damped spring towards `to`: returns the new value; `v` (velocity) is updated in place. */
export function spring(x: number, v: { v: number }, to: number, omega: number, dt: number): number {
  const f = 1 + 2 * dt * omega, oo = omega * omega, hoo = dt * oo, hhoo = dt * hoo;
  const det = 1 / (f + hhoo);
  const nx = det * (f * x + dt * v.v + hhoo * to);
  v.v = det * (v.v + hoo * (to - x));
  return nx;
}

/** The point at u (0..1) of the cubic Bézier through a, b, c, d. */
export function bezier(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u: number, out: THREE.Vector3): THREE.Vector3 {
  const s = 1 - u;
  return out.set(0, 0, 0).addScaledVector(a, s * s * s).addScaledVector(b, 3 * s * s * u).addScaledVector(c, 3 * s * u * u).addScaledVector(d, u * u * u);
}

/** The control points of a flight: the middle raised by a share of the distance, held under the ceiling. */
export function flightPath(from: THREE.Vector3, to: THREE.Vector3, ceiling: number): [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3] {
  const d = from.distanceTo(to), lift = Math.min(Math.max(0.25, d * 0.18), 6);
  const top = Math.max(from.y, to.y) + lift, hold = Math.min(top, ceiling - 0.35);
  const b = from.clone().lerp(to, 1 / 3), c = from.clone().lerp(to, 2 / 3);
  b.y = Math.max(b.y, hold); c.y = Math.max(c.y, hold);
  return [from.clone(), b, c, to.clone()];
}

const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** A hop between two views over open country (from over a field to another part of it, up from the ground): the two middle points
 *  of its cubic curve, raised over both ends by a share of the way (up to 700 m), and its time — 0.9 s for a hundred metres,
 *  growing with the logarithm of the way (about three and a half seconds for six kilometres). Never a straight dash. */
export function hopOver(from: THREE.Vector3, to: THREE.Vector3): { b: THREE.Vector3; c: THREE.Vector3; span: number } {
  const d = from.distanceTo(to), top = Math.max(from.y, to.y) + Math.min(d * 0.16, 700);
  const b = from.clone().lerp(to, 1 / 3), c = from.clone().lerp(to, 2 / 3);
  b.y = Math.max(b.y, top); c.y = Math.max(c.y, top);
  return { b, c, span: 0.9 + 1.45 * Math.log10(Math.max(1, d / 100)) };
}
/** The ease of a flight: no speed at either end. */
export const easeFlight = smoother;

/** What the eye knows of the place it is in. */
export interface Terrain {
  /** the walking level under a point, metres */
  ground(x: number, z: number): number;
  /** the top of a flight over the place, metres */
  ceiling: number;
  /** A point moved to where a body may be. `height` — the eye's height the place tests against what stands on it (a wall, a table,
   *  a house); `reach` — 'walk': on the walkable ground, 'fly': within a flight's wider limits; `solid` false asks for the limits
   *  only, leaving out what stands on the ground. */
  hold(x: number, z: number, height: number, reach: 'walk' | 'fly', solid?: boolean): [number, number];
  /** Open country (a battlefield, a town on its relief): the heights of a flight — where a take-off rises to, the ceiling — are
   *  counted from the ground under the eye, and a flight keeps its height over the land as the land rises and falls. Absent or
   *  false (a room's space, a yard): they are counted from the place's own zero. */
  aboveGround?: boolean;
  /** the height of the walker's eye over the ground here, metres; 1.7 if absent */
  eye?: number;
}

/** A level ground with no limits: what the eye stands on until a place is given. */
export const OPEN: Terrain = { ground: () => 0, ceiling: 3, hold: (x, z) => [x, z] };

/** The height a flight rises to by default: over the roofs outdoors, under the ceiling within. */
export const flightHeight = (t: { ceiling: number }): number => (t.ceiling > 20 ? Math.min(t.ceiling - 1, 34) : Math.max(EYE, t.ceiling - 0.45));

/** The page's part of the eye: where the keys are heard, whether the reader asked for less motion, the clock of a flight. */
export interface EyeHost {
  keys: { addEventListener(type: 'keydown' | 'keyup' | 'blur', listener: (e: never) => void, options?: AddEventListenerOptions): void };
  reduced(): boolean;
  now(): number;
}
function pageHost(): EyeHost {
  const less = matchMedia('(prefers-reduced-motion: reduce)');
  return { keys: window as unknown as EyeHost['keys'], reduced: () => less.matches, now: () => performance.now() };
}

/** Where the eye stands to look at a thing up close: `r` from it, on the side the eye comes from and a little above it under the
 *  ceiling — or, for a picture on a wall (`facing`, the way its face looks, x and z), straight out of its face and level with
 *  its middle, so that it is seen whole and square and never from the far side of its wall (U-16: a picture of the next room
 *  taken up from the room before was looked at from behind its wall). `tilt`: how far from above, radians, with a `facing` (S-11). */
export function standoff(pos: { x: number; z: number }, centre: THREE.Vector3, size: number, ceilingY: number, facing?: readonly [number, number], tilt = 0): { az: number; el: number; r: number; to: THREE.Vector3 } {
  const r = Math.max(0.35, size * 2.2);
  const dir = facing ? new THREE.Vector3(facing[0], 0, facing[1]) : new THREE.Vector3(pos.x - centre.x, 0, pos.z - centre.z);
  if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1);
  dir.normalize();
  /* B-55: looked down on from above, but under a room's ceiling (an icon shelf high in a corner sent the eye through it) */
  const az = Math.atan2(dir.x, dir.z), el = facing && !tilt ? 0 : Math.min(tilt || 0.42, Math.asin(THREE.MathUtils.clamp((ceilingY - centre.y) / r, -0.3, 1)));
  const to = new THREE.Vector3(centre.x + Math.sin(az) * Math.cos(el) * r, centre.y + Math.sin(el) * r, centre.z + Math.cos(az) * Math.cos(el) * r);
  return { az, el, r, to };
}

export function createEye(canvas: HTMLCanvasElement, signal: AbortSignal, host: EyeHost = pageHost()) {
  const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 900);
  camera.rotation.order = 'YXZ';
  const pos = new THREE.Vector3(0, EYE, 0);
  let yaw = 0, pitch = 0, fov = 55, wantYaw = 0, wantPitch = 0, wantFov = 55;
  /** the narrowest lens the wheel and a pinch may reach: 24°, or less while a glass is raised (2.9) */
  let minFov = 24;
  /** 2.9: where a raised glass looks: the eye keeps it in view while it steps to its place */
  let peerAt: THREE.Vector3 | null = null;
  const vYaw = { v: 0 }, vPitch = { v: 0 }, vFov = { v: 0 }, vx = { v: 0 }, vz = { v: 0 };
  let speedZ = 0;
  let land: Terrain = OPEN;
  /* a flight */
  let path: THREE.Vector3[] | null = null, t0 = 0, span = 1, endYaw = 0, endPitch = 0, startYaw = 0, startPitch = 0;
  /* looking at a thing */
  type Orbit = { centre: THREE.Vector3; az: number; el: number; r: number; wantAz: number; wantEl: number; wantR: number;
    vAz: { v: number }; vEl: { v: number }; vR: { v: number } };
  let orbit: Orbit | null = null, pendingOrbit: Orbit | null = null;
  /* where the walker stood when they took a thing up: putting it down brings them back there */
  const before = new THREE.Vector3(), beforeAim = new THREE.Vector3();
  let holdingSince = false;
  const keys = new Set<string>(), pointers = new Map<number, [number, number]>();
  const tmp = new THREE.Vector3();
  let dragged = 0;
  /* flight: the height the eye wants and its spring; landing is a flight towards 1.7 m that ends in a walk */
  let flying = false, landing = false, wantAlt = EYE;
  /** the eye's height where one walks: the ground under it and 1.7 m */
  const eyeY = () => land.ground(pos.x, pos.z) + (land.eye ?? EYE);
  /** what a flight's heights are counted from: the ground under the eye over open country, the place's zero in a room */
  const base = () => (land.aboveGround ? land.ground(pos.x, pos.z) : 0);
  /** B-55: the highest the eye goes when it looks at a thing: 0,2 m under the place's ceiling */
  const underCeiling = () => base() + land.ceiling - 0.2;
  /* over open country a flight keeps its height over the land: the ground under the eye a frame ago */
  let groundWas = 0;
  /** a point of the walkable ground nearest to (x, z): its limits only */
  const within = (x: number, z: number): [number, number] => land.hold(x, z, EYE, 'walk', false);
  const vy = { v: 0 };
  /* a walk to a point clicked on the floor */
  let goal: THREE.Vector2 | null = null;
  /* a flight that ends in the air (a look-out over the roofs): the eye hovers there as in a flight, instead of coming down to walk */
  let hoverAtEnd = false;
  /* the thing in hand: the eye holds still and the drags turn the thing */
  let frozen = false;
  /* a pinch with the thing in hand goes to the hand (index.ts): k < 1 brings it nearer */
  let onPinch: ((k: number) => void) | null = null;
  /* the arrival from the globe (field3d/room/arrival.ts): legs flown one after another, the look turning from the ground below to
     where the space looks; a touch or a key hurries what is left of it */
  type Glide = { path: THREE.Vector3[]; look: [THREE.Vector3, THREE.Vector3]; span: number; sky: boolean };
  let glides: Glide[] = [], glideT = 0, glideIndex = 0, hurry = 1;
  /* D-71: the arrival goes by the clock, not by the frames' capped steps: where a frame takes seconds (no graphics card) a descent of
     six seconds was drawn a tenth of a second a frame and took a minute and a half; now it takes its own time in fewer frames, at most
     GLIDE_STEP of it in one frame. On a machine that draws sixty frames a second nothing changes. */
  let glideAt = 0;
  const GLIDE_STEP = 1500;
  let onGlide: (index: number) => void = () => {};
  const lookAt = new THREE.Vector3();

  const aimAt = (from: THREE.Vector3, at: THREE.Vector3): [number, number] => {
    const dx = at.x - from.x, dy = at.y - from.y, dz = at.z - from.z;
    return [Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))];
  };
  /** the shortest turn from a to b */
  const unwrap = (a: number, b: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));

  function fly(to: THREE.Vector3, aim: THREE.Vector3, ms = 1500) {
    orbit = null; pendingOrbit = null; hoverAtEnd = false;
    const [y, p] = aimAt(to, aim);
    if (host.reduced()) {
      /* a reduced-motion reader still travels, in a short straight glide */
      path = [pos.clone(), pos.clone().lerp(to, 1 / 3), pos.clone().lerp(to, 2 / 3), to.clone()];
      span = 380;
    } else {
      path = flightPath(pos, to, base() + land.ceiling);
      const d = pos.distanceTo(to);
      span = Math.min(2400, Math.max(ms * 0.6, 700 + d * 45));
      /* over open country a hop may be kilometres long: it takes a little longer the farther it goes (6 km — about four seconds) */
      if (land.aboveGround && d > 38) span = Math.max(span, 2400 + 900 * Math.log10(d / 38));
    }
    t0 = host.now();
    startYaw = yaw; startPitch = pitch;
    endYaw = unwrap(yaw, y); endPitch = p;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (glides.length) hurry = 5;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    dragged = 0;
  }, { signal });
  canvas.addEventListener('lostpointercapture', (e) => pointers.delete(e.pointerId), { signal });
  canvas.addEventListener('pointermove', (e) => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    const dx = e.clientX - old[0], dy = e.clientY - old[1];
    dragged += Math.abs(dx) + Math.abs(dy);
    if (pointers.size > 1) {
      /* two fingers: a pinch (their spread changes more than they move together) zooms — the thing in hand, the orbit, or the
         lens; otherwise forward and back, as a walk */
      const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1];
      const was = other ? Math.hypot(old[0] - other[0], old[1] - other[1]) : 0;
      const now = other ? Math.hypot(e.clientX - other[0], e.clientY - other[1]) : 0;
      if (other && was > 24 && Math.abs(now - was) > 0.6 * Math.abs(dy)) {
        const k = THREE.MathUtils.clamp(was / Math.max(1, now), 0.8, 1.25);
        if (frozen) onPinch?.(k);
        else if (orbit) orbit.wantR = THREE.MathUtils.clamp(orbit.wantR * k, 0.25, 3);
        else if (!flying) wantFov = THREE.MathUtils.clamp(wantFov * k, minFov, 75);
      } else speedZ = THREE.MathUtils.clamp(speedZ - dy * 0.05, -1, 1);
    } else if (frozen) {
      /* the thing in hand takes the drag (field3d/room/index.ts) */
    } else if (orbit) {
      orbit.wantAz -= dx * 0.008;
      orbit.wantEl = THREE.MathUtils.clamp(orbit.wantEl + dy * 0.006, -0.35, 1.25);
    } else {
      const rate = 0.0028 * fov / 55;
      wantYaw -= dx * rate;
      wantPitch = THREE.MathUtils.clamp(wantPitch - dy * rate, -1.35, 1.35);
    }
    old[0] = e.clientX; old[1] = e.clientY;
  }, { signal });
  canvas.addEventListener('pointerup', () => { if (pointers.size <= 1) speedZ = 0; }, { signal });
  canvas.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;
    e.preventDefault();
    if (frozen) return;
    if (orbit) orbit.wantR = THREE.MathUtils.clamp(orbit.wantR * (1 + e.deltaY * 0.0012), 0.25, 3);
    else if (flying && !landing) wantAlt = THREE.MathUtils.clamp(wantAlt - e.deltaY * 0.02 * Math.max(1, (pos.y - base()) / 8), base() + 0.8, base() + land.ceiling - 0.35);
    else wantFov = THREE.MathUtils.clamp(wantFov + e.deltaY * 0.03 * Math.max(0.2, wantFov / 55), minFov, 75);
  }, { passive: false, signal });
  host.keys.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element)?.closest('input,select,textarea,dialog,[contenteditable]')) return;
    if (glides.length) hurry = 5;
    /* E is the hand's key in every place (a thing taken up): the eye leaves it alone; the arrows and a drag turn */
    if (EYE_KEYS.has(e.code)) {
      keys.add(e.code);
      goal = null;
      /* the walking keys are the scene's alone (as in the Paris pilot): S must not open the reading room under it, nor the
         arrows step the film behind it */
      if (!e.code.startsWith('Shift')) { e.preventDefault(); e.stopImmediatePropagation(); }
    }
  }, { capture: true, signal });
  host.keys.addEventListener('keyup', (e: KeyboardEvent) => keys.delete(e.code), { signal });
  host.keys.addEventListener('blur', () => keys.clear(), { signal });
  const down = (...codes: string[]) => Number(codes.some((c) => keys.has(c)));

  return {
    camera,
    /** how far the last pointer moved since it went down: a click is a drag of a few pixels at most */
    get dragged() { return dragged; },
    get orbiting() { return !!orbit; },
    get position() { return pos; },
    get flying() { return flying; },
    get altitude() { return pos.y; },
    /** where the eye looks: the turn about the vertical (0 — along −z, growing to the left) and the tilt (up positive), radians */
    get yaw() { return yaw; },
    get pitch() { return pitch; },
    /** the lens as the eye holds it, degrees (a place may open it wider for a tall screen and set the camera's own) */
    get lens() { return fov; },
    /** The eye is put where another camera stood, looking where it looked, with its lens: the picture does not change (a place
     *  hands its view over to the eye). Whatever the eye was doing is let go. */
    place(t: Terrain, at: THREE.Vector3, look: THREE.Vector3, lens: number) {
      land = t;
      orbit = null; pendingOrbit = null; path = null; glides = []; goal = null; holdingSince = false; frozen = false;
      flying = landing = false; peerAt = null; minFov = 24;
      pos.copy(at);
      [yaw, pitch] = aimAt(at, look);
      wantYaw = yaw; wantPitch = pitch; fov = wantFov = lens;
      vYaw.v = vPitch.v = vFov.v = vx.v = vz.v = vy.v = 0; speedZ = 0;
      keys.clear();
      /* put in the air, it hovers there as in a flight until it is asked to go somewhere; put at a man's height, it stands */
      flying = at.y - eyeY() > 0.5;
      wantAlt = flying ? at.y : eyeY();
      groundWas = land.ground(pos.x, pos.z);
      camera.position.copy(pos);
      camera.rotation.set(pitch, yaw, 0);
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    },
    /** F: up into a flight, or down to the walker's eye where one is */
    toggleFly(): boolean {
      if (orbit || pendingOrbit || frozen || glides.length) return flying;
      /* taking off the eye tilts down to the scene below; coming down it looks ahead again */
      if (!flying || landing) { flying = true; landing = false; wantAlt = base() + flightHeight(land); groundWas = land.ground(pos.x, pos.z); path = null; goal = null; wantPitch = land.ceiling > 20 ? -0.5 : -0.25; }
      else { landing = true; wantAlt = eyeY(); wantPitch = 0; }
      return !landing;
    },
    /** walk to a point on the ground (a click): the eye goes there on the walking spring; a key takes over */
    goTo(x: number, z: number) {
      if (flying || orbit || frozen || glides.length) return;
      goal = new THREE.Vector2(...within(x, z));
    },
    /** 2.9: a glass raised to the eye: whatever the eye was looking at is let go, it steps to `from` (if given), turns to `at` and the
     *  lens narrows to `lens`; `at` null lowers the glass to `lens` */
    peer(at: THREE.Vector3 | null, lens: number, from?: [number, number]) {
      if (at) {
        orbit = null; pendingOrbit = null; path = null; glides = []; holdingSince = false; frozen = false;
        if (from) goal = new THREE.Vector2(...within(from[0], from[1]));
        const [y, p] = aimAt(from ? new THREE.Vector3(from[0], pos.y, from[1]) : pos, at);
        wantYaw = unwrap(yaw, y); wantPitch = p;
        minFov = Math.min(24, lens * 0.5);
        peerAt = at.clone();
      } else { minFov = 24; peerAt = null; }
      wantFov = lens;
    },
    /** a blow to the eye's tilt (the recoil of a piece fired from the shoulder, F-39): `up` radians a second, taken up and let go by
     *  the look's own spring — the picture starts and comes back, nothing jumps */
    kick(up: number) { vPitch.v += up; },
    /** the thing in hand: the eye holds still while the drags turn the thing */
    freeze(on: boolean) { frozen = on; if (on) { keys.clear(); goal = null; } },
    /** where a pinch goes while the eye is frozen (the thing in hand) */
    pinch(fn: ((k: number) => void) | null) { onPinch = fn; },
    /** a new place (a room's space, a yard): the eye flies to its first pose there. `hover` — the pose is a look-out in the air:
     *  arrived, the eye stays at that height as in a flight (F brings it down) instead of coming down to walk. */
    enter(t: Terrain, eye: THREE.Vector3, aim: THREE.Vector3, lens: number, hover = false) {
      glides = [];
      land = t;
      flying = landing = false; wantAlt = eyeY(); goal = null;
      holdingSince = false;
      wantFov = lens;
      fly(eye, aim);
      hoverAtEnd = hover;
    },
    /** Through a doorway on foot (field3d/shared/threshold.ts): the next space's limits are taken at once — the way lies through
     *  the door — and the eye goes on in a straight walk to a point in it, in `ms`, and looks on ahead: no lift, no hop, the lens
     *  as it was. */
    cross(t: Terrain, to: THREE.Vector3, aim: THREE.Vector3, ms: number) {
      glides = [];
      land = t;
      flying = landing = false; goal = null;
      holdingSince = false;
      orbit = null; pendingOrbit = null; hoverAtEnd = false;
      const [y, p] = aimAt(to, aim);
      path = [pos.clone(), pos.clone().lerp(to, 1 / 3), pos.clone().lerp(to, 2 / 3), to.clone()];
      span = host.reduced() ? 380 : ms;
      t0 = host.now();
      startYaw = yaw; startPitch = pitch;
      endYaw = unwrap(yaw, y); endPitch = p;
      wantAlt = to.y;
    },
    /** The flight under way is ended where it leads, at once: for a place that stops its picture (a pause, a reader who asked for
     *  no motion) and must stop it on the view, not half-way to it. Nothing is done when no flight is under way. */
    settle() {
      if (!path) return;
      pos.copy(path[3]!);
      yaw = wantYaw = endYaw; pitch = wantPitch = endPitch;
      fov = wantFov; vFov.v = 0;
      path = null;
      if (pendingOrbit) { orbit = pendingOrbit; pendingOrbit = null; }
      if (hoverAtEnd) { flying = true; landing = false; wantAlt = pos.y; groundWas = land.ground(pos.x, pos.z); vy.v = 0; hoverAtEnd = false; }
      camera.position.copy(pos);
      camera.rotation.set(pitch, yaw, 0);
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    },
    /** the first frame of a visit: the eye starts a few metres back and comes forward (no cut into the scene) */
    start(t: Terrain, eye: THREE.Vector3, aim: THREE.Vector3, lens: number) {
      land = t;
      fov = wantFov = lens;
      const [y, p] = aimAt(eye, aim);
      yaw = wantYaw = y; pitch = wantPitch = p;
      const back = new THREE.Vector3(Math.sin(y), 0, Math.cos(y)).multiplyScalar(2.2);
      pos.copy(eye).add(back);
      pos.y = eye.y + 0.35;
      fly(eye, aim, 1800);
    },
    /** The arrival from the globe: the eye flies the plan's legs one after another (a descent out of the sky, and when the scene
     *  opens in a room, across the yard and in at its door). `crossed(i)` is told as each leg ends. */
    arrive(t: Terrain, legs: { path: [number, number, number][]; look: [[number, number, number], [number, number, number]]; ms: number }[], lens: number, crossed: (index: number) => void) {
      land = t;
      orbit = null; pendingOrbit = null; path = null; goal = null;
      flying = landing = false; wantAlt = eyeY();
      const v = (a: [number, number, number]) => new THREE.Vector3(a[0], a[1], a[2]);
      glides = legs.map((l, i) => ({ path: l.path.map(v), look: [v(l.look[0]), v(l.look[1])], span: host.reduced() ? Math.min(l.ms, 700) : l.ms, sky: i === 0 }));
      glideT = 0; glideIndex = 0; hurry = 1; onGlide = crossed; glideAt = 0;
      const first = glides[0]!;
      pos.copy(first.path[0]!);
      [yaw, pitch] = aimAt(pos, first.look[0]);
      wantYaw = yaw; wantPitch = pitch;
      /* a little wider lens high up, the space's own on the ground */
      fov = lens + 8; wantFov = lens;
      /* the camera stands at the start of the way at once (as `place` leaves it): a frame drawn before the first step shows the
         sky the way down begins in, not the spot the eye was put on a moment ago */
      camera.position.copy(pos);
      camera.rotation.set(pitch, yaw, 0);
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    },
    /** How far the descent out of the sky has come, 0..1 (1 once it has landed or when there was none). */
    get descended(): number {
      if (!glides.length || glideIndex > 0 || !glides[0]!.sky) return 1;
      return Math.min(1, glideT / glides[0]!.span);
    },
    /** True while the arrival is still flying its legs. */
    get arriving(): boolean { return glides.length > 0; },
    /** Another place without a flight: the eye has walked into it on its own (the arrival's threshold). */
    setTerrain(t: Terrain) { land = t; },
    /** take a thing up: the eye comes to it along a raised curve and then orbits it */
    inspect(centre: THREE.Vector3, size: number, facing?: readonly [number, number], across = false, tilt = 0) {
      glides = [];
      flying = landing = false; goal = null;
      const { az, el, r, to } = standoff(pos, centre, size, underCeiling(), facing, tilt);
      /* `across`: the thing is in another space of the place; put down, the eye steps back from it in that space, not into the
         room it came from */
      if (!holdingSince) { before.copy(across ? to : path ? path[3]! : pos); beforeAim.copy(centre); holdingSince = true; }
      fly(to, centre, 1100);
      pendingOrbit = { centre: centre.clone(), az, el, r, wantAz: az, wantEl: el, wantR: r, vAz: { v: 0 }, vEl: { v: 0 }, vR: { v: 0 } };
    },
    /** put the thing down: back to the walking eye, a step back from it */
    release() {
      if (!orbit && !pendingOrbit) return;
      const centre = (orbit ?? pendingOrbit)!.centre;
      orbit = null; pendingOrbit = null;
      holdingSince = false;
      const to = before.clone().setY(eyeY());
      [to.x, to.z] = within(to.x, to.z);
      fly(to, beforeAim.lengthSq() ? beforeAim : centre, 900);
    },
    update(now: number, dt: number): { walking: boolean; moving: boolean } {
      let moving = false;
      if (glides.length) {
        /* the arrival: each leg a smooth curve; on the descent the look stays on the ground ahead and turns up to the space's own
           view in the last two thirds; in the yard and at the door it turns all the way */
        const g = glides[0]!;
        glideT += (glideAt ? Math.min(GLIDE_STEP, Math.max(0, now - glideAt)) : dt * 1000) * hurry;
        glideAt = now;
        const u = Math.min(1, glideT / g.span), e = smoother(u);
        bezier(g.path[0]!, g.path[1]!, g.path[2]!, g.path[3]!, e, tmp);
        pos.copy(tmp);
        const k = g.sky ? smoother(Math.max(0, (u - 0.3) / 0.7)) : smoother(u);
        lookAt.lerpVectors(g.look[0], g.look[1], k);
        const [y, p] = aimAt(pos, lookAt);
        yaw = wantYaw = unwrap(yaw, y); pitch = wantPitch = p;
        moving = true;
        if (u >= 1) {
          glides.shift(); glideT = 0; glideIndex++;
          const done = glideIndex - 1;
          try { onGlide(done); } catch (error) { console.error(error); }
          if (!glides.length) { hurry = 1; vx.v = vz.v = 0; }
        }
      } else if (path) {
        const u = Math.min(1, (now - t0) / span), e = smoother(u);
        bezier(path[0]!, path[1]!, path[2]!, path[3]!, e, tmp);
        pos.copy(tmp);
        /* over open country the curve never goes into a hill between its ends */
        if (land.aboveGround) pos.y = Math.max(pos.y, land.ground(pos.x, pos.z) + 1.2);
        yaw = wantYaw = startYaw + (endYaw - startYaw) * e;
        pitch = wantPitch = startPitch + (endPitch - startPitch) * e;
        moving = true;
        if (u >= 1) {
          path = null;
          if (pendingOrbit) { orbit = pendingOrbit; pendingOrbit = null; }
          if (hoverAtEnd) { flying = true; landing = false; wantAlt = pos.y; groundWas = land.ground(pos.x, pos.z); vy.v = 0; hoverAtEnd = false; }
        }
      } else if (orbit) {
        const o = orbit;
        o.az = spring(o.az, o.vAz, o.wantAz, 9, dt);
        o.el = spring(o.el, o.vEl, o.wantEl, 9, dt);
        o.r = spring(o.r, o.vR, o.wantR, 9, dt);
        pos.set(o.centre.x + Math.sin(o.az) * Math.cos(o.el) * o.r, o.centre.y + Math.sin(o.el) * o.r, o.centre.z + Math.cos(o.az) * Math.cos(o.el) * o.r);
        pos.y = Math.min(pos.y, underCeiling());
        [wantYaw, wantPitch] = aimAt(pos, o.centre);
        wantYaw = unwrap(yaw, wantYaw);
        yaw = spring(yaw, vYaw, wantYaw, 14, dt);
        pitch = spring(pitch, vPitch, wantPitch, 14, dt);
        moving = Math.abs(o.vAz.v) + Math.abs(o.vEl.v) + Math.abs(o.vR.v) > 1e-3;
      } else if (!frozen) {
        yaw = spring(yaw, vYaw, wantYaw, flying ? 10 : 16, dt);
        pitch = spring(pitch, vPitch, wantPitch, flying ? 10 : 16, dt);
      }
      fov = spring(fov, vFov, wantFov, 10, dt);
      /* walking: a spring towards the speed the keys ask for — 1.4 m/s a pace, 3.2 with Shift */
      let walking = false;
      if (!path && !orbit && flying && !frozen) {
        /* a flight: where one looks, faster the higher one is; the height on its own spring */
        wantYaw += (down('ArrowLeft') - down('ArrowRight')) * 1.6 * dt;
        const boost = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2.5 : 1;
        const speed = Math.min(36, 3 + 0.4 * Math.max(0, pos.y - eyeY())) * boost;
        const fwd = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + speedZ, side = down('KeyD') - down('KeyA');
        if (land.aboveGround) { const g = land.ground(pos.x, pos.z); if (!landing) wantAlt += g - groundWas; groundWas = g; }
        if (!landing) wantAlt = THREE.MathUtils.clamp(wantAlt + (down('Space') - down('KeyC')) * Math.max(2.5, pos.y * 0.5) * dt
          + fwd * Math.sin(pitch) * speed * dt, land.ground(pos.x, pos.z) + 0.8, base() + land.ceiling - 0.35);
        const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch);
        const wx = (side * c - fwd * s * cp) * speed, wz = (-fwd * c * cp - side * s) * speed;
        const k = 1 - Math.exp(-dt * 4);
        vx.v += (wx - vx.v) * k; vz.v += (wz - vz.v) * k;
        const nx = pos.x + vx.v * dt, nz = pos.z + vz.v * dt;
        /* coming down over land that rises or falls: the eye lands on the ground it is over now, not where it took off */
        if (landing) wantAlt = eyeY();
        pos.y = spring(pos.y, vy, wantAlt, 2.6, dt);
        const [bx, bz] = land.hold(nx, nz, pos.y, 'fly');
        pos.x = bx; pos.z = bz;
        if (landing) {
          /* coming down: back onto the walkable ground, and a walk again at 1.7 m */
          const [hx, hz] = within(pos.x, pos.z);
          pos.x += (hx - pos.x) * (1 - Math.exp(-dt * 3));
          pos.z += (hz - pos.z) * (1 - Math.exp(-dt * 3));
          if (Math.abs(pos.y - eyeY()) < 0.03 && Math.abs(vy.v) < 0.05) { flying = landing = false; pos.y = eyeY(); vy.v = 0; }
        }
        moving = true;
        walking = Math.hypot(vx.v, vz.v) > 0.05;
      } else if (!path && !orbit && !frozen && !glides.length) {
        /* not on an arrival's leg: there the curve alone has the eye (a walk's pull back to a man's height would drag every
           frame of the descent down by a share that grows with the frame's length — a lower way down on a slower machine) */
        wantYaw += (down('ArrowLeft') - down('ArrowRight')) * 1.6 * dt;
        const run = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 3.2 : 1.4;
        const fwd = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + speedZ, side = down('KeyD') - down('KeyA');
        const c = Math.cos(yaw), s = Math.sin(yaw);
        let wx = (side * c - fwd * s) * run, wz = (-fwd * c - side * s) * run;
        if (goal && !fwd && !side) {
          /* a walk to the clicked point: an easy pace that slows as it arrives, the eye turning the way it goes */
          const dx = goal.x - pos.x, dz = goal.y - pos.z, d = Math.hypot(dx, dz);
          if (d < 0.08) goal = null;
          else {
            const v = Math.min(1.4, d * 1.2);
            wx = (dx / d) * v; wz = (dz / d) * v;
            if (peerAt) { const [py, pp] = aimAt(pos, peerAt); wantYaw = unwrap(yaw, py); wantPitch = pp; }
            else if (d > 0.6) wantYaw = unwrap(yaw, Math.atan2(-dx, -dz));
          }
        }
        const k = 1 - Math.exp(-dt * 7);
        vx.v += (wx - vx.v) * k; vz.v += (wz - vz.v) * k;
        const nx = pos.x + vx.v * dt, nz = pos.z + vz.v * dt;
        const [bx, bz] = land.hold(nx, nz, pos.y - land.ground(pos.x, pos.z), 'walk');
        if (goal && (bx !== nx || bz !== nz)) goal = null;
        pos.x = bx; pos.z = bz;
        if (pos.x !== nx) vx.v = 0;
        if (pos.z !== nz) vz.v = 0;
        /* back to the eye's height after a flight, on the same spring */
        pos.y += (eyeY() - pos.y) * (1 - Math.exp(-dt * 6));
        walking = Math.hypot(vx.v, vz.v) > 0.05;
        moving = moving || walking || Math.abs(vYaw.v) + Math.abs(vPitch.v) + Math.abs(vFov.v) > 1e-3;
      }
      camera.position.copy(pos);
      camera.rotation.set(pitch, yaw, 0);
      if (Math.abs(camera.fov - fov) > 1e-3) { camera.fov = fov; camera.updateProjectionMatrix(); }
      return { walking, moving };
    },
  };
}
