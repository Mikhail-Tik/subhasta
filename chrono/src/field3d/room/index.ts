/* field3d/room — the engine of the time machine's 1:1 scenes (a laboratory, a study, a reading room, a square): a building and its
   yard from the scene's data, the things one takes up, the quest, the lenses, the horizon of time, the sound. It knows no scene by
   name (CLAUDE.md §7): it reads a RoomScene (types/sandbox.ts). It borrows the page's renderer the way the Paris pilot does and gives
   it back whole on dispose (geometries, materials, shadow maps, audio). */

import * as THREE from 'three';
import type { RoomScene } from '../../types/sandbox';
import { act, look, readState, writeState, glow, type SandboxState } from '../../core/sandbox';
import { declination } from '../../core/sun';
import { FrameGate, softwareRenderer } from '../shared/frameGate';
import { preference, remember, Resolution, tiers, type Quality } from '../shared/quality';
import { buildFabric } from './fabric';
import { SHAPES } from './props';
import { EYE, roomCamera } from './camera';
import { createRoomSound } from './sound';
import { roomUi } from './ui';

const D2R = Math.PI / 180;

/** The sun in the scene's own axes (x east, y up, z south) at a local solar hour; its height in degrees. */
export function sunLocal(dateIso: string, hour: number, lat: number): { dir: THREE.Vector3; altitude: number } {
  const d = new Date(dateIso + 'T00:00:00Z');
  const day = Math.floor((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5);
  const dec = declination(day) * D2R, phi = lat * D2R, h = 15 * (hour - 12) * D2R;
  const east = -Math.cos(dec) * Math.sin(h);
  const north = Math.cos(phi) * Math.sin(dec) - Math.sin(phi) * Math.cos(dec) * Math.cos(h);
  const up = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(h);
  return { dir: new THREE.Vector3(east, up, -north).normalize(), altitude: Math.asin(Math.max(-1, Math.min(1, up))) / D2R };
}

/** The light of the hour: the sky's colour, the sun's strength, how bright a window looks from inside (0..1). */
export function lightOf(altitude: number) {
  const day = THREE.MathUtils.smoothstep(altitude, -6, 12), dusk = Math.max(0, 1 - Math.abs(altitude - 2) / 8);
  const sky = new THREE.Color(0x07090d).lerp(new THREE.Color(0x9aa9b4), day).lerp(new THREE.Color(0xc98d5e), dusk * 0.35);
  /* a northern winter noon is mostly sky: the diffuse light carries the day, the low sun only rakes it */
  return { sky, sun: 2.2 * THREE.MathUtils.smoothstep(altitude, -1, 18), ambient: 0.22 + 1.25 * day, window: 0.06 + 0.94 * day };
}

/** The fire's flicker: a function of time only, so a frame at a second is the same however it was reached. */
export const flicker = (t: number): number => 0.82 + 0.1 * Math.sin(t * 9.1) * Math.sin(t * 3.7 + 1) + 0.08 * Math.sin(t * 23.3) * Math.sin(t * 5.9);

export function mountRoom(parent: HTMLElement, renderer: THREE.WebGLRenderer, data: RoomScene, onFrame: (calls: number) => void) {
  const title = document.title;
  document.title = `${data.title} · ${data.year} | ChronoGlobe`;
  const host = document.createElement('section');
  host.className = 'cg rm-host';
  host.style.cssText = 'position:absolute;inset:0;background:#07090d';
  parent.append(host);
  const lifetime = new AbortController(), { signal } = lifetime;
  const { enabled, type, autoUpdate, needsUpdate } = renderer.shadowMap;
  const canvas = renderer.domElement, home = canvas.parentElement!;
  const label = canvas.getAttribute('aria-label'), classes = canvas.className, tab = canvas.getAttribute('tabindex');
  canvas.className = '';
  home.hidden = home.inert = true;
  renderer.setRenderTarget(null);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  canvas.setAttribute('aria-label', `${data.title}. Взгляд — перетаскивание, шаг — стрелки или WASD, предмет — щелчок.`);
  canvas.tabIndex = 0;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  host.append(canvas);

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(0x9aa9b4, 30, 420);
  scene.fog = fog;
  /* the ground's colour under the sky: snow throws light back up into a yard and through the windows */
  const winter = Number(data.date.slice(5, 7)) <= 3 || Number(data.date.slice(5, 7)) >= 11;
  const hemi = new THREE.HemisphereLight(0xdde5ec, winter ? 0xb9c2c8 : 0x4a4136, 0.5);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2);
  sun.castShadow = true;
  sun.shadow.camera.left = sun.shadow.camera.bottom = -40;
  sun.shadow.camera.right = sun.shadow.camera.top = 40;
  sun.shadow.camera.far = 220;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  const fire = new THREE.PointLight(0xff7a2e, 0, 9, 1.6);
  scene.add(hemi, sun, sun.target, fire);
  const fabric = buildFabric(data.fabric, true);
  scene.add(fabric.group);

  /* the things: one mesh each, a material each (its glow under a lens, its fire) */
  const propMaterial = (fireLit: { value: number }) => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15, emissive: 0xd4af37, emissiveIntensity: 0 });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uFire = fireLit;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFire;\nvarying float vGlow;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * uFire * vec3(1.,.3,.06) * 1.5;');
    };
    m.customProgramCacheKey = () => 'room-prop';
    return m;
  };
  const fireLit = { value: 0 };
  const things = new Map<string, { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>; state: number; centre: THREE.Vector3; size: number }>();
  for (const item of data.items) {
    const geometry = (SHAPES[item.shape] ?? SHAPES.desk!)(0);
    const mesh = new THREE.Mesh(geometry, propMaterial(fireLit));
    mesh.position.set(...item.at);
    mesh.rotation.y = (item.turn ?? 0) * D2R;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = item.id;
    mesh.userData.item = item.id;
    scene.add(mesh);
    const box = new THREE.Box3().setFromObject(mesh), centre = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()).length() / 2;
    things.set(item.id, { mesh, state: 0, centre, size });
  }

  /* winter: snow, a function of time (no simulation state); one draw */
  const month = Number(data.date.slice(5, 7));
  let snow: THREE.Points | null = null;
  if (month <= 3 || month >= 11) {
    const n = 2600, pos = new Float32Array(n * 3), seedArr = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.123;
      pos.set([(a - Math.floor(a)) * 120 - 60, 0, (b - Math.floor(b)) * 120 - 60], i * 3);
      seedArr[i] = (Math.sin(i * 3.17) * 999) % 1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('seed', new THREE.Float32BufferAttribute(seedArr, 1));
    const material = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false,
      vertexShader: 'attribute float seed;uniform float uT;void main(){vec3 p=position;float f=fract(seed*7.13-uT*(.045+.02*seed));p.y=f*24.;p.x+=sin(uT*.6+seed*40.)*.8;p.z+=cos(uT*.5+seed*31.)*.8;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(42./-mv.z,1.,4.);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'void main(){vec2 c=gl_PointCoord-.5;if(dot(c,c)>.25)discard;gl_FragColor=vec4(.95,.97,1.,.8);}',
    });
    snow = new THREE.Points(g, material);
    snow.frustumCulled = false;
    snow.name = 'Снег';
    scene.add(snow);
  }

  const eye = roomCamera(canvas, signal), camera = eye.camera;
  const software = softwareRenderer(renderer.getContext());
  const touch = matchMedia('(pointer: coarse)').matches;
  let resolution = new Resolution(preference(), software, touch);
  const gate = new FrameGate(renderer.getContext() as WebGL2RenderingContext, onFrame);
  let state: SandboxState = readState(data, location.hash), holding = '', hover = '';
  let sound: ReturnType<typeof createRoomSound> | undefined, audible = false;
  let switching = false, seconds = 0, previous = 0, frame = 0, maxCalls = 0, dirty = true, doorAt = 0;
  const paused = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const spaceOf = (id: string) => data.spaces.find((s) => s.id === id) ?? data.spaces[0]!;
  const boundsOf = (id: string) => {
    const s = spaceOf(id);
    return { minX: s.bounds[0], maxX: s.bounds[1], minZ: s.bounds[2], maxZ: s.bounds[3], ceiling: s.ceiling, blocks: s.blocks };
  };
  const v3 = (a: [number, number, number]) => new THREE.Vector3(...a);

  function light() {
    const hour = state.hour ?? data.hour;
    const { dir, altitude } = sunLocal(data.date, hour, data.lat);
    const l = lightOf(altitude);
    scene.background = l.sky;
    fog.color.copy(l.sky);
    const inside = spaceOf(state.space).kind === 'interior';
    fog.near = inside ? 60 : 30; fog.far = inside ? 600 : 260 + 260 * l.window;
    sun.position.copy(dir).multiplyScalar(120);
    sun.intensity = altitude > -1 ? l.sun : 0;
    sun.shadow.camera.updateProjectionMatrix();
    hemi.intensity = l.ambient;
    fabric.setLight(l.window, 0);
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }
  function fireLevel(): number {
    let on = 0;
    for (const item of data.items) if ((item.shape === 'furnace' || item.shape === 'hearth') && (state.acts[item.id] ?? 0) > 0) on = 1;
    return on;
  }
  function applyThings() {
    for (const item of data.items) {
      const t = things.get(item.id)!, s = state.acts[item.id] ?? 0;
      if (t.state !== s) {
        t.mesh.geometry.dispose();
        t.mesh.geometry = (SHAPES[item.shape] ?? SHAPES.desk!)(s);
        t.state = s;
        renderer.shadowMap.needsUpdate = true;
      }
      /* a thin gilt glow, fainter on a big thing so that a hearth under a lens does not turn into a block of gold */
      const k = Math.min(1, 0.5 / Math.max(0.25, t.size));
      t.mesh.material.emissiveIntensity = item.id === holding ? 0 : k * (0.22 * glow(item, state.lens) + (item.id === hover ? 0.16 : 0));
    }
    const furnace = data.items.find((i) => i.shape === 'furnace' || i.shape === 'hearth');
    if (furnace) { const c = things.get(furnace.id)!.centre; fire.position.set(c.x, (furnace.shape === 'hearth' ? 1.3 : c.y + 0.1), c.z + (furnace.shape === 'hearth' ? 0 : -0.9)); }
    dirty = true;
  }
  function take(id: string) {
    const item = data.items.find((i) => i.id === id), t = things.get(id);
    if (!item || !t) return;
    if (item.space !== state.space) commit({ ...state, space: item.space }, false);
    holding = id;
    eye.inspect(t.centre, t.size);
    commit(look(state, id), false);
  }
  /** a new state: the address, the things, the light, the bar; a space changed means a flight to it */
  function commit(next: SandboxState, fly = true) {
    const spaceChanged = next.space !== state.space;
    const hourChanged = next.hour !== state.hour;
    state = next;
    const hash = writeState(data, state);
    if (location.hash !== hash) history.replaceState(null, '', hash);
    if (spaceChanged && fly) {
      const s = spaceOf(state.space);
      if (holding) holding = '';
      eye.enter(boundsOf(s.id), v3(s.eye), v3(s.aim), s.fov);
    }
    if (hourChanged || spaceChanged) light();
    applyThings();
    ui.show(state, holding);
  }
  const ui = roomUi(host, data, signal, {
    lens: (l) => commit({ ...state, lens: l }),
    horizon: (h) => commit({ ...state, horizon: h }),
    hour: (h) => commit({ ...state, hour: h === data.hour ? null : h }),
    space: (id) => commit({ ...state, space: id }),
    take: (id) => take(id),
    act: (id) => commit(act(data, state, id), false),
    drop() { holding = ''; eye.release(); commit(state, false); },
    sound(on) {
      if (on) sound ??= createRoomSound(data.sound);
      audible = on;
      if (sound) void (on ? sound.play() : sound.pause());
    },
    quality(q) { remember(q as Quality); resolution = new Resolution(q as Quality, software, touch); setShadow(); resize(); },
  });
  ui.setQuality(preference());
  function setShadow() {
    const size = tiers[resolution.tier].shadow;
    sun.shadow.mapSize.set(size, size);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    renderer.shadowMap.needsUpdate = true;
  }
  function resize() {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    /* DPR held at 1.5 at most by the tiers (shared/quality.ts), lowered by the frame's own pace */
    renderer.setPixelRatio(resolution.ratio(w, h, window.devicePixelRatio) * resolution.scale);
    renderer.setSize(w, h, false);
    dirty = true;
  }
  setShadow();
  window.addEventListener('resize', resize, { signal });
  resize();
  const first = spaceOf(state.space);
  eye.start(boundsOf(first.id), v3(first.eye), v3(first.aim), first.fov);
  light();
  applyThings();
  ui.show(state, holding);

  /* pointing and taking: a click (not a drag) on a thing takes it up; empty space puts it down */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const meshes = [...things.values()].map((t) => t.mesh);
  const pick = (e: PointerEvent): string => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(meshes, false)[0];
    return hit && hit.distance < 9 ? String(hit.object.userData.item) : '';
  };
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons) return;
    const id = pick(e);
    if (id !== hover) { hover = id; canvas.style.cursor = id ? 'pointer' : ''; applyThings(); }
  }, { signal });
  canvas.addEventListener('pointerup', (e) => {
    if (eye.dragged > 6) return;
    const id = pick(e);
    if (id && id !== holding) take(id);
    else if (!id && holding) { holding = ''; eye.release(); commit(state, false); }
  }, { signal });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && holding) { holding = ''; eye.release(); commit(state, false); } }, { signal });

  const points = new Map<string, { x: number; y: number; visible: boolean; glow: number }>();
  const p = new THREE.Vector3();
  function project() {
    const w = host.clientWidth, h = host.clientHeight;
    for (const item of data.items) {
      const t = things.get(item.id)!;
      p.copy(t.centre); p.y += t.size * 0.9;
      const d = p.distanceTo(camera.position);
      p.project(camera);
      const visible = p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05 && d < 14 && (item.space === state.space || d < 6);
      points.set(item.id, { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h, visible, glow: glow(item, state.lens) });
    }
    ui.project(points, hover);
  }

  function draw(now: number, covered: boolean) {
    if (signal.aborted || switching || document.hidden || covered) { previous = 0; return; }
    if (!gate.ready()) return;
    const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
    previous = now;
    if (!paused) seconds += dt;
    const { walking, moving } = eye.update(now, dt);
    /* doors: walking up to one passes into its space without a cut */
    if (walking && !holding && now - doorAt > 1500) {
      const here = spaceOf(state.space), c = camera.position;
      for (const d of here.doors) if (Math.hypot(c.x - d.at[0], c.z - d.at[1]) < 0.8) { doorAt = now; commit({ ...state, space: d.to }); break; }
    }
    const lit = fireLevel(), f = lit * flicker(seconds);
    fire.intensity = 14 * f;
    fireLit.value = f;
    fabric.setLight(lightOf(sunLocal(data.date, state.hour ?? data.hour, data.lat).altitude).window, f);
    if (snow) (snow.material as THREE.ShaderMaterial).uniforms.uT!.value = seconds;
    if (resolution.sample(dt * 1000)) resize();
    if (sound && audible) sound.update({ space: state.space, walking, fire: lit, seconds });
    if (!moving && !walking && !dirty && !lit && !snow) { gate.submit(0); return; }
    dirty = false;
    camera.updateMatrixWorld();
    project();
    renderer.info.autoReset = false;
    renderer.info.reset();
    const { toneMapping, toneMappingExposure } = renderer;
    try {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      renderer.render(scene, camera);
    } finally {
      renderer.toneMapping = toneMapping;
      renderer.toneMappingExposure = toneMappingExposure;
    }
    const { calls, triangles } = renderer.info.render;
    gate.submit(calls);
    maxCalls = Math.max(maxCalls, calls);
    const ds = canvas.dataset;
    ds.frame = String(++frame);
    ds.calls = String(calls);
    ds.maxCalls = String(maxCalls);
    ds.triangles = String(triangles);
    ds.view = state.space;
    ds.moving = String(moving || walking);
  }
  function dispose() {
    if (signal.aborted) return;
    lifetime.abort();
    gate.dispose();
    sound?.dispose();
    fabric.dispose();
    for (const t of things.values()) { t.mesh.geometry.dispose(); t.mesh.material.dispose(); }
    if (snow) { snow.geometry.dispose(); (snow.material as THREE.Material).dispose(); }
    sun.shadow.dispose();
    fire.dispose();
    scene.clear();
    renderer.info.autoReset = true;
    renderer.setRenderTarget(null);
    renderer.renderLists.dispose();
    Object.assign(renderer.shadowMap, { enabled, type, autoUpdate, needsUpdate });
    canvas.className = classes;
    canvas.style.cssText = '';
    for (const [name, value] of [['aria-label', label], ['tabindex', tab]] as const)
      if (value === null) canvas.removeAttribute(name); else canvas.setAttribute(name, value);
    for (const key of ['calls', 'maxCalls', 'triangles', 'frame', 'view', 'moving']) delete canvas.dataset[key];
    canvas.style.cursor = '';
    home.prepend(canvas);
    home.hidden = home.inert = false;
    host.remove();
    document.title = title;
  }
  window.addEventListener('pagehide', (e) => { if (!e.persisted) dispose(); }, { signal });
  return {
    kind: 'room' as const,
    draw, dispose,
    wait: (on: boolean) => { switching = on; },
    /** the address changed under the scene (a link, the back button): its state is read again */
    route: () => { const next = readState(data, location.hash); if (writeState(data, next) !== writeState(data, state)) commit(next); },
    address: () => writeState(data, state),
    get eyeHeight() { return EYE; },
  };
}
