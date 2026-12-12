import { FrameGate, softwareRenderer } from '../shared/frameGate';
/** Lazy ground on the atlas renderer. Only one neighbourhood is resident at any time. */
import * as THREE from 'three';
import { buildCitizens } from '../shared/citizens';
import { buildProcession } from '../shared/procession';
import { buildSurfaces } from '../shared/surfaces';
import { createSoundscape } from '../shared/soundscape';
import { buildFortress } from './fortress';
import { buildCathedral } from './cathedral';
import { buildQuarter } from './distance';
import { daylight } from './daylight';
import { fromHash, interior, pilotHash, type Place, type View } from './views';
import { pilotCamera } from './camera';
import { guide } from './guide';
import './pilot.css';

function quarter(place: Place, plan: unknown) {
  const root = new THREE.Group();
  const castle = place === 'bastille' ? buildFortress(root, plan) : undefined;
  const setLight = castle ? undefined : buildCathedral(root);
  const surfaces = buildSurfaces(root, castle);
  buildQuarter(root, place);
  const citizens = buildCitizens(root, place);
  const traffic = buildProcession(root, place);
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const anchors: Record<string, THREE.Vector3> = {
    ...citizens.positions, ...traffic.positions,
    plan: v(-15, 16, -11.7), guard: v(0, 5.1, -12.8), crowd: v(-3.45, 2.55, 15.8),
    dispatch: v(2, 3, 21), air: v(-7.6, 5.2, 11), weather: v(-12, 29, -55), water: v(9.6, -6.6, -4.4),
    wage: v(-14.7, 2.65, 26.9), routine: v(-15, 3.8, 20.7),
    cathedral: v(0, 5, 1), rose: v(0, 26.5, 1), nave: v(-6.5, 17, -37), seine: v(78, -2.6, 8),
  };
  return {
    root, anchors, surfaces, setLight,
    update(seconds: number, hour: number, camera: THREE.Camera) {
      citizens.update(seconds, hour, camera);
      traffic.update(seconds, hour);
      surfaces.update(seconds, hour);
    },
    dispose() {
      root.removeFromParent();
      const materials = new Set<THREE.Material>();
      root.traverse(o => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          o.geometry.dispose();
          if (o instanceof THREE.InstancedMesh) o.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => materials.add(m));
        }
      });
      materials.forEach(m => m.dispose());
    },
  };
}

export async function loadParisPlan() {
  const file = (window.__CHRONO_TEX ?? 'tex/') + 'field/paris-plan1812.json';
  const response = await fetch(file);
  if (!response.ok) throw new Error(file);
  return response.json() as Promise<unknown>;
}

export function mountParis(parent: HTMLElement, renderer: THREE.WebGLRenderer, plan: unknown, onFrame: (calls: number) => void) {
  const title = document.title;
  document.title = 'Париж · 1789 | ChronoGlobe';
  const host = document.createElement('section');
  host.className = 'cg pg';
  parent.append(host);
  const lifetime = new AbortController(), { signal } = lifetime;
  const { enabled, type, autoUpdate, needsUpdate } = renderer.shadowMap;
  const canvas = renderer.domElement, home = canvas.parentElement!;
  const label = canvas.getAttribute('aria-label'), classes = canvas.className, tab = canvas.getAttribute('tabindex');
  canvas.className = '';
  home.hidden = home.inert = true;
  renderer.setRenderTarget(null);
  renderer.info.autoReset = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  canvas.setAttribute('aria-label', 'Париж. Поворот мышью, шаг стрелками, приближение колесом.');
  canvas.tabIndex = 0;
  host.replaceChildren(canvas);
  const scene = new THREE.Scene(), sky = daylight(scene);
  let view = fromHash(), set = quarter(view.place, plan);
  scene.add(set.root);
  const eye = pilotCamera(canvas, view, signal), camera = eye.camera;
  let sound: ReturnType<typeof createSoundscape> | undefined;
  const software = softwareRenderer(renderer.getContext());
  let dirty = true, slow = 0, quality = software ? .62 : 1;
  // Limit the GPU queue to a single submitted frame on slow WebGL devices.
  const gate = new FrameGate(renderer.getContext() as WebGL2RenderingContext, onFrame);
  let switching = false;
  let wet = true, audible = false, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hour = 15.5, seconds = 0, previous = 0, frame = 0, raf = 0, maxCalls = 0;
  const mix = () => {
    if (!sound) return;
    if (!audible || paused || document.hidden) void sound.pause();
    else void sound.play();
  };
  function light() {
    dirty = true;
    renderer.shadowMap.needsUpdate = true;
    sky.set(hour, view.place === 'cathedral', interior(view));
    set.setLight?.(hour);
    set.surfaces.setWet(wet);
  }
  function go(next: View) {
    if (view.place !== next.place) {
      set.dispose();
      set = quarter(next.place, plan);
      scene.add(set.root);
      if (location.hash !== pilotHash(next.place)) history.replaceState(null, '', pilotHash(next.place));
    }
    dirty = true;
    eye.go(next);
    view = next;
    ui.show(next);
    light();
  }
  const ui = guide(host, signal, {
    go, paused,
    hour(h) { hour = h; seconds = (h - 6) * 60; eye.land(); light(); },
    wet(on) { dirty = true; wet = on; set.surfaces.setWet(on); },
    pause(on) { paused = on; resize(); if (on) eye.land(); mix(); },
    sound(on) {
      if (on) sound ??= createSoundscape();
      audible = on;
      mix();
    },
  });
  ui.attach(scene);
  ui.show(view);
  light();
  function resize() {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    camera.aspect = w / h;
    dirty = true;
    const pixels = Math.min(1.75, devicePixelRatio, Math.sqrt(2150000 / (w * h)));
    renderer.setPixelRatio(paused ? pixels : Math.min(pixels, quality * Math.min(1.45, Math.sqrt(1550000 / (w * h)))));
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener('resize', resize, { signal });
  canvas.addEventListener('pointermove', e => { if (e.buttons) dirty = true; }, { signal });
  for (const event of ['wheel', 'pointerdown', 'keydown', 'click'])
    host.addEventListener(event, () => { dirty = true; }, { signal });
  function draw(now: number) {
    raf = requestAnimationFrame(draw);
    if (switching || !gate.ready()) return;
    const dt = previous ? Math.min(1, (now - previous) / 1000) : 0;
    previous = now;
    const { walking, moving } = eye.update(now, Math.min(.125, dt));
    if (paused && !dirty && !moving && !walking) return;
    dirty = moving || walking;
    if (!paused) {
      seconds += dt;
      // Adapt in motion only. A paused view is always a full-resolution still.
      if (dt > .055 && quality > .56 && ++slow >= 3) {
        quality = Math.max(.55, quality * .71);
        resize();
        slow = 0;
      }
    }
    set.update(seconds, hour, camera);
    sky.update(seconds);
    const church = view.place === 'cathedral', indoors = interior(view), p = camera.position;
    if (sound && audible && !paused) sound.update({
      seconds, walking, church, indoors, reports: !church && hour >= 13 && hour < 17.5,
      crowd: indoors ? Infinity : Math.hypot(p.x, p.y, p.z - 18),
      wheels: indoors ? Infinity : p.distanceTo(set.anchors.cart),
      water: church ? Math.abs(62 - p.x) : wet ? p.distanceTo(set.anchors.water) : Infinity,
    });
    camera.updateMatrixWorld();
    ui.project(camera, set.anchors, moving);
    renderer.info.autoReset = false;
    renderer.info.reset();
    renderer.render(scene, camera);
    const { calls, triangles } = renderer.info.render;
    gate.submit(calls);
    maxCalls = Math.max(maxCalls, calls);
    Object.assign(canvas.dataset, { calls, maxCalls, triangles, frame: ++frame, view: view.id, moving, hour, paused, audible, wet });
  }
  function visibility() {
    cancelAnimationFrame(raf);
    previous = 0;
    mix();
    if (!document.hidden) raf = requestAnimationFrame(draw);
  }
  document.addEventListener('visibilitychange', visibility, { signal });
  function dispose() {
    if (signal.aborted) return;
    lifetime.abort();
    cancelAnimationFrame(raf);
    gate.dispose();
    sound?.dispose();
    set.dispose();
    scene.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
    scene.traverse(o => { if (o instanceof THREE.DirectionalLight) o.shadow.dispose(); });
    renderer.info.autoReset = true;
    renderer.setRenderTarget(null);
    Object.assign(renderer.shadowMap, { enabled, type, autoUpdate, needsUpdate });
    canvas.className = classes;
    for (const [name, value] of [['aria-label', label], ['tabindex', tab]] as const)
      if (value === null) canvas.removeAttribute(name); else canvas.setAttribute(name, value);
    for (const key of ['calls','maxCalls','triangles','frame','view','moving','hour','paused','audible','wet']) delete canvas.dataset[key];
    home.prepend(canvas);
    home.hidden = home.inert = false;
    host.remove();
    document.title = title;
  }
  window.addEventListener('pagehide', e => { if (!e.persisted) dispose(); }, { signal });
  visibility();
  return { dispose, wait: (on: boolean) => { switching = on; }, route: () => go(fromHash()) };
}
