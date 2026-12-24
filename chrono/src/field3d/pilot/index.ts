import { FrameGate, softwareRenderer } from '../shared/frameGate';
/** Lazy ground on the atlas renderer. Only one neighbourhood is resident at any time. */
import { linked } from '../shared/linked';
import * as THREE from 'three';
import { buildCitizens } from '../shared/citizens';
import { buildProcession } from '../shared/procession';
import { buildSurfaces } from '../shared/surfaces';
import { preference, remember, Resolution, tiers, type Quality } from '../shared/quality';
import { createSoundscape, type SoundFrame } from '../shared/soundscape';
import { buildFortress } from './fortress';
import { buildCathedral } from './cathedral';
import { buildQuarter } from './distance';
import { daylight } from './daylight';
import { details, fromHash, interior, pilotHash, views, type Place, type View } from './views';
import type { PilotSight } from '../shared/sight';
import { pilotCamera } from './camera';
import { guide } from './guide';
import './pilot.css';
import { readFieldData } from '../fielddata';
import { borrow, placeBuildError } from '../shared/borrow';
import { PRODUCT_NAME } from '../../brand';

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
  const { plan } = await readFieldData(window.__CHRONO_TEX ?? 'tex/', 'field/paris-ground.png', {});
  if (!plan) throw new Error('field/paris-data.json');
  return plan;
}

/** The Paris pilot on the globe's canvas. As a 1:1 scene does (field3d/room/index.ts), a pilot that fails while it is being built
 *  gives back what it took from the globe and throws a PlaceBuildError: the page shows the globe again, never a black screen. */
export function mountParis(parent: HTMLElement, renderer: THREE.WebGLRenderer, plan: unknown, onFrame: (calls: number) => void) {
  const loan = borrow(renderer, parent), lifetime = new AbortController();
  try { return build(parent, renderer, plan, onFrame, lifetime); }
  catch (e) { lifetime.abort(); loan.giveBack(); throw placeBuildError(e); }
}

function build(parent: HTMLElement, renderer: THREE.WebGLRenderer, plan: unknown, onFrame: (calls: number) => void, lifetime: AbortController) {
  const title = document.title;
  document.title = `Париж · 1789 | ${PRODUCT_NAME}`;
  const host = document.createElement('section');
  host.className = 'cg pg';
  parent.append(host);
  const { signal } = lifetime;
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
  const touch = matchMedia('(pointer: coarse)').matches;
  let resolution = new Resolution(preference(), software, touch);
  let dirty = true, reading = false;
  const listener: SoundFrame = { seconds: 0, walking: false, church: false, indoors: false, reports: false, crowd: Infinity, wheels: Infinity, water: Infinity };
  // Limit the GPU queue to a single submitted frame on slow WebGL devices.
  const gate = new FrameGate(renderer.getContext() as WebGL2RenderingContext, onFrame);
  let switching = false;
  let wet = true, audible = false, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hour = 15.5, seconds = 0, previous = 0, frame = 0, maxCalls = 0;
  const mix = () => {
    if (!sound) return;
    if (!audible || paused || reading || document.hidden) void sound.pause();
    else void sound.play();
  };
  let shadowHour = -1;
  function light() {
    dirty = true;
    // Static casters only. Camera movement within the quarter changes no shadow.
    if (shadowHour !== hour) renderer.shadowMap.needsUpdate = true;
    shadowHour = hour;
    sky.set(hour, view.place === 'cathedral', interior(view));
    set.setLight?.(hour);
    set.surfaces.setWet(wet);
  }
  function go(next: View) {
    if (view.place !== next.place) {
      shadowHour = -1;
      set.dispose();
      set = quarter(next.place, plan);
      scene.add(set.root);
      /* a frame that may not touch its address: the quarter changes all the same, the link stays as it was */
      if (location.hash !== pilotHash(next.place)) { try { history.replaceState(null, '', pilotHash(next.place)); } catch { /* the link stays */ } }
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
  const quality = document.createElement('select');
  quality.setAttribute('aria-label', 'Качество картинки');
  quality.add(new Option('Авто', 'auto'));
  for (const [key, profile] of Object.entries(tiers)) quality.add(new Option(profile.label, key));
  quality.value = preference();
  host.querySelector('.pg-bar')!.append(quality);
  const sheet = host.querySelector('dialog')!;
  function setQuality() {
    const q = quality.value as Quality;
    remember(q);
    resolution = new Resolution(q, software, touch);
    sky.shadowSize(tiers[resolution.tier].shadow);
    renderer.shadowMap.needsUpdate = true;
    resize();
  }
  quality.addEventListener('change', setQuality, { signal });
  ui.attach(scene);
  ui.show(view);
  light();
  function resize() {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    camera.aspect = w / h;
    dirty = true;
    const pixels = resolution.ratio(w, h, window.devicePixelRatio);
    renderer.setPixelRatio(pixels * (paused ? 1 : resolution.scale));
    renderer.setSize(w, h, false);
  }
  setQuality();
  window.addEventListener('resize', resize, { signal });
  canvas.addEventListener('pointermove', e => { if (e.buttons) dirty = true; }, { signal });
  for (const event of ['wheel', 'pointerdown', 'keydown', 'click'])
    host.addEventListener(event, () => { dirty = true; }, { signal });
  /* D-8: the shaders compiled before the first frame, off the page's thread where the GPU allows it */
  let warm = false;
  /* D-57: the programs are made with the curve the frame draws with (ACES, set in draw): made with the globe's flat curve they
     were all made twice, here and again on the first frame */
  const curve = renderer.toneMapping;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  let compiled: Promise<unknown>;
  try { compiled = renderer.compileAsync(scene, camera).catch(() => undefined); } finally { renderer.toneMapping = curve; }
  /* D-64: and linked before the first frame, one program to a task, where the GPU links them only when asked (linked.ts) */
  void Promise.race([compiled, new Promise((r) => setTimeout(r, 4000))]).then(() => linked(renderer, () => !signal.aborted)).then(() => { warm = true; });   // made within 4 s
  function draw(now: number, covered: boolean) {
    if (signal.aborted || switching || document.hidden || !warm) return;
    if (reading !== (covered || sheet.open)) {
      reading = covered || sheet.open;
      previous = 0;
      mix();
    }
    if (!gate.ready() || reading) return;
    const dt = previous ? Math.min(1, (now - previous) / 1000) : 0;
    previous = now;
    const { walking, moving } = eye.update(now, Math.min(.125, dt));
    if (paused && !dirty && !moving && !walking) return;
    dirty = moving || walking;
    if (!paused) {
      seconds += dt;
      if (resolution.sample(dt * 1000)) resize();
    }
    set.update(seconds, hour, camera);
    sky.update(seconds);
    const church = view.place === 'cathedral', indoors = interior(view), p = camera.position;
    if (sound && audible && !paused) {
      listener.seconds = seconds;
      listener.walking = walking;
      listener.church = church;
      listener.indoors = indoors;
      listener.reports = !church && hour >= 13 && hour < 17.5;
      listener.crowd = indoors ? Infinity : Math.hypot(p.x, p.y, p.z - 18);
      listener.wheels = indoors ? Infinity : p.distanceTo(set.anchors.cart);
      listener.water = church ? Math.abs(62 - p.x) : wet ? p.distanceTo(set.anchors.water) : Infinity;
      sound.update(listener);
    }
    camera.updateMatrixWorld();
    ui.project(camera, set.anchors, moving);
    renderer.info.autoReset = false;
    renderer.info.reset();
    // The atlas applies its own print pass. Scope the filmic response to
    // this draw, including the case where rendering a material throws.
    const { toneMapping, toneMappingExposure } = renderer;
    try {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = sky.exposure;
      renderer.render(scene, camera);
    } finally {
      renderer.toneMapping = toneMapping;
      renderer.toneMappingExposure = toneMappingExposure;
    }
    const { calls, triangles } = renderer.info.render;
    gate.submit(calls);
    maxCalls = Math.max(maxCalls, calls);
    const data = canvas.dataset;
    data.frame = String(++frame);
    if (data.calls !== String(calls)) data.calls = String(calls);
    if (data.maxCalls !== String(maxCalls)) data.maxCalls = String(maxCalls);
    if (data.triangles !== String(triangles)) data.triangles = String(triangles);
    if (data.view !== view.id) data.view = view.id;
    if (data.moving !== String(moving)) data.moving = String(moving);
    if (data.hour !== String(hour)) data.hour = String(hour);
    if (data.paused !== String(paused)) data.paused = String(paused);
    if (data.audible !== String(audible)) data.audible = String(audible);
    if (data.wet !== String(wet)) data.wet = String(wet);
  }
  function visibility() {
    previous = 0;
    mix();
  }
  document.addEventListener('visibilitychange', visibility, { signal });
  function dispose() {
    if (signal.aborted) return;
    lifetime.abort();
    gate.dispose();
    sound?.dispose();
    set.dispose();
    scene.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
    scene.traverse(o => { if (o instanceof THREE.DirectionalLight) o.shadow.dispose(); });
    renderer.info.autoReset = true;
    renderer.setRenderTarget(null);
    scene.clear();
    renderer.renderLists.dispose();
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
  return {
    draw, dispose, wait: (on: boolean) => { switching = on; }, route: () => go(fromHash()),
    /** The eye's view as a few plain numbers, and the way back to a recorded one (field3d/shared/sight.ts; task F-28): the named
     *  view opens if it is another (its quarter with it), and the eye flies on to where it stood and looks where it looked.
     *  False for a view the pilot does not have. */
    get sight(): PilotSight { return eye.sight; },
    see(s: PilotSight): boolean {
      const to = [...views, ...details].find((v) => v.id === s.space);
      if (!to) return false;
      if (to.id !== view.id) go(to);
      eye.see(s);
      dirty = true;
      return true;
    },
  };
}
