import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import * as T from 'three';
import { FrameGate, softwareRenderer } from '../field3d/shared/frameGate';
import { air } from './air';
import { card, page } from './card';
import { FILLS, finishes } from './finish';
import { hall } from './hall';
import { Smelt } from './forge';
import { Free } from './free';
import { SHEETS } from './pairs';
import { aheadOf, forgeFiles, laboratoryFiles } from './load';
import { optics } from './optics';
import { sound } from './sound';
import { Bench } from './things';
import { DESK, HEARTH, Walk } from './walk';
import { TUB, WIDE, Water } from './water';

/* «Прожить опыт Ломоносова»: the laboratory from his own eyes, `#lomonosov` in place of the film. The viewer walks where he likes,
   takes the weights, the spoon and the tongs in his own hands, and the copper answers (trial.ts). */
declare global { interface Window { __lab?: { bench: Bench | Smelt | Free; walk: Walk; scene: T.Scene; camera: T.Camera; glass: T.Scene; lens: ReturnType<typeof optics>; renderer: T.WebGLRenderer; frame(dt: number, seen?: number): void; run(seconds: number, seen?: boolean): void; cost(): number; at(x: number, y: number): void; on(id: string): void } } }

/** `from`: where the eyes are when the room opens (page axes: x from the window wall, y up, −z down the hall); they come to the table by
 *  themselves. `leave` stops everything and gives the page back. */
export interface Arrival {
  from?: { x: number; y: number; z: number; yaw: number; pitch: number }; seconds?: number;
  /** sat down from the hall of another year (field3d/room/seat.ts): unseen until `when`; `since` is that year */
  when?: Promise<void>; since?: number;
  /** the viewer stands up from the table; without it the page goes to the hall of 1752, and one who came down the ladder (`from`) goes up by its rail */
  up?: () => void;
  /** the hearth of 1752 and its glass, in place of the table of 1756 */
  hearth?: boolean;
  /** the viewer's own table on the same hearth: any two of five substances (free.ts) */
  free?: boolean;
  /** the trial he came to that table for, by the name of its sheet (pairs.ts SHEETS); `chrono:trial` tells when it is written down */
  sheet?: string;
  /** goes over to the room's other work, once this one is done */
  on?: () => void;
}
/** where the hearth's own light comes from in the hall (hall.ts) */
const FIRE = new T.Vector3(3.9, 1.0, -3.4);
/** the way in from the room of 1752 */
export const door = {
  ahead(): void { void aheadOf(); },
  open: (layer: HTMLElement, o: { when: Promise<void>; up: () => void; since: number; hearth?: boolean }) => laboratory(layer, o),
  room: hall,
};
/** the other place of that room: the hearth, where the glass of 1752 is made (forge.ts) */
export const hearth = {
  ahead(): void { void aheadOf(); },
  open: (layer: HTMLElement, o: { when: Promise<void>; up: () => void; since: number; on?: () => void }) => laboratory(layer, { ...o, hearth: true }),
};
export async function laboratory(host: HTMLElement, arrival: Arrival = {}): Promise<{ leave(): void; hide(): void; show(): void }> {
  const off = new AbortController(), signal = off.signal, over = !!arrival.when, hearth = !!arrival.hearth || !!arrival.free;
  if (over) host.style.visibility = 'hidden';
  /* over a room the keys are heard where the focus is: in the layer, not in the window, whose keys are the room's */
  const keys: Pick<Window, 'addEventListener'> = over ? host as unknown as Window : window;
  const stand = arrival.up ?? ((): void => { location.hash = '#ground-lomonosov-lab-1752'; location.reload(); });
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = T.NoToneMapping;
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', background: '#17110c', cursor: 'grab', touchAction: 'none', outline: 'none' });
  canvas.setAttribute('aria-label', arrival.free ? 'Свободный стол в лаборатории Ломоносова: пять веществ, стакан, весы, угли. Набор и порядок придумали мы.' : hearth ? 'Реконструкция. Лаборатория, зима 1752 года, глазами Ломоносова: очаг, угли, тигли, мраморная плита, мозаика.' : 'Реконструкция. Лаборатория, 1756 год, глазами Ломоносова: весы, медь, угли, окно слева.');
  canvas.tabIndex = 0;
  const camera = new T.PerspectiveCamera(58, 16 / 9, .045, 26), scene = new T.Scene(), weak = softwareRenderer(renderer.getContext()), lens = optics(renderer, camera, weak);
  const [files, wares] = await Promise.all([laboratoryFiles(renderer), hearth ? forgeFiles(renderer) : null]);
  const c = files.places.coals, coals = new T.Vector3(c[0], c[2], -c[1]!);
  const sheet = page(), ink = new T.CanvasTexture(sheet.canvas);
  ink.anisotropy = 8;
  const f = finishes(files, lens.room, coals, ink, hearth ? FIRE : undefined), glass = new T.Scene();
  const same = new Map<string, [T.Material, T.Material]>();
  for (const p of files.still) {
    if (hearth && ((p.year ?? 0) > 1752 || p.kind === 'write')) continue;
    const key = p.kind + p.set + (p.year ?? ''), two = (p.kind === 'solid' || p.kind === 'metal') ? same.get(key) ?? same.set(key, [f.material(p), f.depth(p)]).get(key)! : [f.material(p), f.depth(p)] as const;
    const m = new T.Mesh(p.geometry, two[0]);
    if ((p.kind === 'solid' || p.kind === 'metal') && (p.set === 'a' || hearth)) f.reach(m);
    /* depth first: what a board hides is then never lit */
    if (p.kind !== 'glass' && p.kind !== 'sheet' && p.kind !== 'write') { const d = new T.Mesh(p.geometry, two[1]); d.renderOrder = -9; scene.add(d); }
    if ((p.kind === 'glass' && !FILLS.has(p.mat)) || p.kind === 'sheet') glass.add(m); else scene.add(m);
    m.renderOrder = p.kind === 'sheet' ? 5 : p.kind === 'write' ? 2 : p.set === 'b' || p.set === 'c' ? 1 : 0;
  }
  air(scene, f.time, f.flicker, coals, coals.clone().add(new T.Vector3(0, .05, 0)));
  const tub = new Water(TUB, WIDE, f.air, f.time);
  scene.add(tub.mesh);

  const walk = new Walk(hearth ? HEARTH : DESK), words = card(host, signal, { up: arrival.from && !arrival.up ? undefined : stand, home: () => { bench.home(); canvas.focus({ preventScroll: true }); }, since: arrival.since, keys, hearth, free: !!arrival.free, want: SHEETS[arrival.sheet ?? '']?.says }, () => bench.sums()), noise = sound();
  const bench: Bench | Smelt | Free = wares && arrival.free ? new Free(files, wares, f, scene, glass, walk, words, noise, lens.room, arrival.sheet) : wares ? new Smelt(files, wares, f, scene, glass, walk, words, noise, arrival.on ?? ((): void => { location.hash = '#lomonosov'; location.reload(); }), lens.room) : new Bench(files, f, scene, glass, walk, words, sheet, noise), fire = 'coals' in bench && !(bench instanceof Bench) ? bench.coals : coals;
  host.prepend(canvas);
  let ratio = Math.min(devicePixelRatio, 2);
  const resize = (): void => {
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect >= 1.45 ? 58 : Math.min(86, 2 * Math.atan(Math.tan(29 * Math.PI / 180) * 1.45 / camera.aspect) * 180 / Math.PI);
    camera.updateProjectionMatrix();
    const w = Math.round(innerWidth * ratio), h = Math.round(innerHeight * ratio);
    lens.resize(w, h);
    f.pixel.value.set(1 / w, 1 / h);
    f.wide.value = Math.tan(camera.fov * Math.PI / 360) / h;
    ((bench.grains.points.material as T.ShaderMaterial).uniforms.tall!).value = h;
  };
  resize();
  addEventListener('resize', resize, { signal });

  /* pointer: a press on a thing takes it, a pull on anything else turns the head, a press on the floor walks there */
  const at = new T.Vector2(0, -.2), ray = new T.Raycaster(), v = new T.Vector3();
  let down: { x: number; y: number; moved: boolean; far: Bench['over'] } | null = null, touched = false;
  const seeing = (e: PointerEvent): void => { at.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); };
  const find = (): void => { ray.setFromCamera(at, camera); bench.over = bench.pick(ray.ray); };
  canvas.addEventListener('pointerdown', (e) => {
    noise.wake(); canvas.focus({ preventScroll: true });
    seeing(e); find();
    if (!touched) { touched = true; setTimeout(() => words.quiet(), 9000); }
    try { canvas.setPointerCapture(e.pointerId); } catch { /* a pointer that has already gone */ }
    if (e.button === 2) { bench.drop(); return; }
    /* a near thing is taken at once; a far one on letting go, so that a pull that begins on it still turns the head */
    const far = bench.over?.far ? bench.over : null;
    if (bench.over && !far) bench.press(bench.over);
    down = { x: e.clientX, y: e.clientY, moved: bench.over !== null && !far, far };
    if (!bench.over && bench.right === 'spoon') bench.pressed = true;
  }, { signal });
  canvas.addEventListener('pointermove', (e) => {
    seeing(e);
    if (down && (!bench.over || down.far) && !bench.pours) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (down.moved || Math.hypot(dx, dy) > 4) { down.moved = true; walk.look(-dx / innerHeight * 1.9, -dy / innerHeight * 1.5); down.x = e.clientX; down.y = e.clientY; }
    }
    if (e.pointerType !== 'touch') walk.glance(at.x, -at.y);
  }, { signal });
  const up = (e: PointerEvent): void => {
    if (down?.far && !down.moved && e.type === 'pointerup') { bench.press(down.far); bench.release(); down = null; return; }
    bench.release();
    if (down && !down.moved && !bench.over && !bench.right && !bench.left && e.type === 'pointerup') {
      ray.setFromCamera(at, camera);
      const o = ray.ray.origin, d = ray.ray.direction, t = d.y < -.05 ? -o.y / d.y : 0;
      if (t > 0 && t < 9) { const p = new T.Vector2(o.x + d.x * t, o.z + d.z * t), q = p.clone(); walk.free(q); if (q.distanceTo(p) < .5) walk.walkTo(q.x, q.y); }
    }
    down = null;
  };
  canvas.addEventListener('pointerup', up, { signal });
  canvas.addEventListener('pointercancel', up, { signal });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (walk.leaning < .05 && e.deltaY < 0) { ray.setFromCamera(at, camera); const o = bench.over; walk.aim.copy(o ? o.at() : ray.ray.at(.95, v)); }
    walk.lean(-Math.sign(e.deltaY) * Math.min(.34, Math.abs(e.deltaY) / 300));
  }, { passive: false, signal });
  keys.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(Key[WASD]|Arrow|Shift)/.test(e.code)) { walk.keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); words.quiet(); }
    if (e.repeat) return;
    if (e.code === 'Escape' || e.code === 'KeyQ') bench.drop();
    if (e.code === 'KeyT' || e.code === 'Home') bench.home();
    if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); find(); if (bench.over) bench.press(bench.over); }
  }, { signal });
  keys.addEventListener('keyup', (e) => { walk.keys.delete(e.code); if (e.code === 'KeyE' || e.code === 'Space') bench.release(); }, { signal });
  addEventListener('blur', () => { walk.keys.clear(); bench.release(); }, { signal });

  const onPage = (p: T.Vector3): [number, number] => { v.copy(p).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  let time = 0, since = 0, still = false, focus = 1, away = over;
  const HOME = hearth ? new T.Vector3(HEARTH.x + .45, 1.34, HEARTH.z) : new T.Vector3(-.12, 1.36, -.42);
  /* down from the globe: the eyes come in from where the descent left them */
  const start = arrival.from, whole = start ? arrival.seconds ?? 2.6 : 0;
  let coming = 0;
  function tick(dt: number): void {
    time += dt; since += dt;
    lens.time.value = time;
    /* the study has one window: turned from it the eyes open wider, and narrow again in the hall */
    { const b = walk.body, x = 1.3 - b.x, z = -10.75 - b.y, l = Math.hypot(x, z) || 1, to = b.y < -8.2 ? 1.5 - .42 * Math.max(0, (-Math.sin(walk.yaw) * x - Math.cos(walk.yaw) * z) / l) : 1; lens.open.value += (to - lens.open.value) * (1 - Math.exp(-dt * 1.5)); }
    /* coals breathe slowly, the forge behind quicker */
    f.flicker.value = 1 + .055 * Math.sin(time * 2.1) + .04 * Math.sin(time * 5.3 + 1) + .03 * Math.sin(time * 11.7 + 2) + bench.flash * 1.3;
    walk.step(dt, time, still);
    walk.place(camera);
    camera.updateMatrixWorld();
    if (!bench.pressed) find(); else ray.setFromCamera(at, camera);
    bench.step(dt, time, ray.ray);
    walk.place(camera);
    if (start && coming > 0) {
      coming = Math.max(0, coming - dt);
      const u = 1 - coming / Math.max(whole, .001), k = u * u * u * (u * (u * 6 - 15) + 10), q = new T.Quaternion().setFromEuler(new T.Euler(start.pitch, start.yaw, 0, 'YXZ'));
      camera.position.lerpVectors(v.set(start.x, start.y, start.z), camera.position.clone(), k); camera.quaternion.slerpQuaternions(q, camera.quaternion.clone(), k);
    }
    /* the arms are his, at the table: drawn once the eyes have all but sat down, not as two arms with no one under the ceiling */
    const sat = !start || coming <= whole * .12;
    bench.R.show(sat); bench.L.show(sat);
    camera.updateMatrixWorld();
    if (sheet.step(dt)) ink.needsUpdate = true;
    noise.step(time, Math.max(.12, Math.min(1, 1.1 / walk.eye.distanceTo(fire))));
    const o = bench.over, held = !!bench.right || !!bench.left;
    canvas.style.cursor = o ? 'pointer' : down ? 'grabbing' : held ? 'crosshair' : 'grab';
    const s = o?.say();
    /* the first thing to take shows itself: its name stands over it, and a ring of light, until the first weight is written down */
    const cue = !(o && s) && !bench.pressed && since > 2.2 && walk.seated() ? bench.cue() : null, c = cue?.say();
    /* one sign at a time: beside the way back to the table no far thing says its name */
    const home = walk.seated() || walk.homing ? null : onPage(HOME), ahead = v.z < 1, name = o && s && !bench.pressed ? onPage((o.mark ?? o.at)()) : null;
    const crowded = !!(home && ahead && name && o?.far && Math.abs(name[0] - home[0]) < innerWidth * .2 && Math.abs(name[1] - home[1]) < innerHeight * .1);
    words.name(crowded ? null : name ?? (cue && c ? onPage((cue.mark ?? cue.at)()) : null), (cue && c ? c : s)?.[0], (cue && c ? c : s)?.[1]);
    words.ring(cue && c ? onPage((cue.ring ?? cue.at)()) : null);
    bench.tags(onPage);
    /* away from the table, or turned from it: where it is, and one touch to be back */
    words.back(home, ahead); words.afar(!!home && !walk.atTable(), bench.telling);
  }
  function draw(dt: number): void {
    const near = o3(bench);
    focus += (near - focus) * (dt > 0 ? 1 - Math.exp(-dt * 5) : 1);
    lens.focus.value = focus;
    lens.soft.value = walk.atTable() ? 1 : .25;
    v.copy(fire).project(camera);
    const far = camera.position.distanceTo(fire), size = 1.05 / far;
    lens.heat.value.set((v.x + 1) / 2, (v.y + 1) / 2, .085 * size * 16 / 9 / camera.aspect, v.z < 1 ? .20 * size : .0001);
    tub.draw(renderer, scene, camera);
    lens.draw(scene, glass);
  }
  const o3 = (b: Bench | Smelt | Free): number => Math.max(.3, b.over && !b.over.far ? b.over.at().distanceTo(camera.position) : walk.atTable() ? 1.0 - walk.leaning * .45 : 2.4);

  for (let i = 0; i < 40; i++) tick(1 / 60);
  coming = whole; since = 0;
  draw(0);
  /* the room comes up out of the dark, never at a jump */
  const params = new URLSearchParams(location.search);
  /* the coals are heard at once by one who has already touched the page on the way here */
  const up4 = (): void => { since = 0; if (navigator.userActivation?.hasBeenActive) noise.wake(); canvas.focus({ preventScroll: true }); words.open(); };
  if (over) void arrival.when!.then(() => {
    if (signal.aborted) return;
    away = false; host.style.visibility = '';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) host.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, easing: 'ease-in-out' });
    up4();
  });
  else up4();
  if (!over && !params.has('still') && !matchMedia('(prefers-reduced-motion: reduce)').matches) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, easing: 'ease-out' });
  /* over the globe's page its own `__chrono` stays */
  const alone = !window.__chrono;
  if (alone) window.__chrono = { stage: { renderer }, firstFrame: true, seek(t: number) { still = true; time = t; tick(0); draw(0); } };
  const mine: NonNullable<Window['__lab']> = window.__lab = {
    scene, glass, lens, renderer, camera,
    bench, walk,
    /** for the checks: the same steps as by the clock, one picture at the end */
    /** milliseconds of one picture, waited for to its last point */
    cost() { const gl = renderer.getContext(), t = performance.now(); draw(0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - t; },
    frame(dt, seen = dt) { still = true; tick(dt); draw(seen); },
    run(seconds, seen = true) { still = true; for (let i = 0; i < Math.round(seconds * 60); i++) tick(1 / 60); if (seen) draw(0); },
    at(x, y) { at.set(x, y); },
    on(id) { const x = bench.find(id); if (x) { const p = onPage(x.at()); at.set(p[0] / innerWidth * 2 - 1, 1 - p[1] / innerHeight * 2); } },
  };
  let last = 0, slow = 0, count = 0;
  const gate = new FrameGate(renderer.getContext() as WebGL2RenderingContext);
  renderer.setAnimationLoop((now) => {
    if (still || away) return;
    /* the next picture is asked for when the last one is on the screen: on a weak card they never pile up behind the viewer's hand */
    if (!gate.ready()) return;
    const took = last ? (now - last) / 1000 : 0, dt = Math.min(.1, took);
    last = now;
    /* a weak machine draws fewer points, not fewer pictures; the size changes before the drawing: a canvas sized after it stays empty for a frame */
    if (dt > 0) { slow += took; count++; }
    if (count === 45 || slow > 1.2 && count > 3) { const ms = slow / count * 1000; count = slow = 0; if (ms > 24 && ratio > (weak ? .36 : .62)) { ratio *= ms > 120 ? .7 : .84; resize(); } }
    tick(dt); draw(dt);
    gate.submit(0);
  });
  const maps = (): T.Texture[] => [files.a, files.b, files.c, files.own, ...(wares ? [wares.own] : [])].flatMap((m) => Object.values(m) as T.Texture[]).concat(files.probe, files.yard, ink, files.air.map((g) => g.map));
  return {
    /** the viewer has stood up: the table waits as it was left */
    hide() {
      away = true; noise.hush(true); walk.keys.clear(); bench.release();
      /* the card's memory goes back to the room, or to its other work; the next picture takes it again */
      for (const t of maps()) t.dispose();
      for (const s of [scene, glass]) s.traverse((o) => (o as T.Mesh).geometry?.dispose());
      lens.resize(1, 1);
    },
    show() { window.__lab = mine; resize(); away = false; last = 0; noise.hush(false); since = 0; canvas.focus({ preventScroll: true }); words.open(); },
    /** everything given back: the maps, the shapes and the canvas's own context */
    leave() {
      /* a plain reason: the browser's own error keeps the call's stack, and with it the whole hall this table stood in */
      off.abort('left'); gate.dispose(); renderer.setAnimationLoop(null); noise.stop();
      for (const s of [scene, glass]) { s.traverse((o) => { const m = o as T.Mesh; m.geometry?.dispose(); for (const x of [m.material ?? []].flat()) x.dispose(); }); s.clear(); }
      for (const t of maps()) t.dispose();
      files.still.length = files.moving.length = 0; tub.dispose(); lens.dispose();
      renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); words.remove(); if (window.__lab === mine) delete window.__lab;
      if (alone) delete window.__chrono;
    },
  };
}
