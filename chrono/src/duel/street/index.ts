import * as T from 'three';
import { duelEar } from '../../field3d/shared/duelsound';
import { footing, held } from './ground';
import { Shade } from './light';
import { files } from './load';
import { dome, matter, MOVED } from './matter';
import { picture } from './picture';
import { passers } from './passers';
import { airs, dust } from './weather';

/* «Дуэль Пушкина, глазами Данзаса», место 1, `#duel-ulica`: Цепной мост у Летнего сада, 27 января 1837 года, первый час дня (доска DP-2).
   Что здесь видно и откуда это известно: briefs/duel-ulica-istochniki.md. Люди в санях и на мосту временные, до живого тела. */
export interface Street { scene: T.Scene; camera: T.PerspectiveCamera; look: { yaw: number; pitch: number }; will: { x: number; y: number }; here: T.Vector3; frame(dt: number): void; seek(t: number): void; redraw(): void; leave(): void; score(from: number, to: number): Promise<ArrayBuffer>; bright: T.IUniform<number> }
declare global { interface Window { __street?: Street } }
/** how much stands behind the words, 0 the open sky … 1: from where he comes out the sky is clear over the river and the street, to his right hand and behind him are trees, and on the bridge its portals and chains */
const clutter = (look: { yaw: number; pitch: number }, fov: number, aspect: number, z: number): number => { const left = look.yaw + Math.atan(Math.tan(fov * Math.PI / 360) * aspect * .62), a = Math.abs(Math.atan2(Math.sin(left - .55), Math.cos(left - .55))), up = look.pitch + fov * Math.PI / 180 * .28; return Math.max(.18, z < -.5 && a < 1.2 ? .8 : 0, Math.min(1, (a - .35) / .4), Math.min(1, Math.max(0, (.30 - up) / .16))) * (up > 1.0 ? .3 : 1); };
const FOV = 54, START = { yaw: 20 * Math.PI / 180, pitch: 2.5 * Math.PI / 180 };
/** the last word is his, the rest is told by the one who sat down beside him: А. Аммосов, «Последние дни жизни и кончина А. С. Пушкина», 1863 (изд. 1985, т. 2, с. 370) */
const CALL = ['Данзас, я ехал к тебе, садись со мной в сани', 'и поедем во французское посольство, где ты будешь свидетелем одного разговора.'];

const WHENCE = 'Пушкин. Записал А.\u00a0Аммосов со\u00a0слов Данзаса, 1863 (изд.\u00a01985, с.\u00a0370)';

export async function street(host: HTMLElement): Promise<Street> {
  const q = new URLSearchParams(location.search), slow = q.has('still') || q.has('walk'), off = new AbortController(), signal = off.signal;
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }), canvas = renderer.domElement;
  renderer.toneMapping = T.NoToneMapping;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', background: '#8fa6bd', cursor: 'grab', touchAction: 'none', outline: 'none', opacity: '0', transition: slow ? '' : 'opacity 2s ease' });
  canvas.tabIndex = 0; canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Реконструкция. 27 января 1837 года, первый час дня, Цепной мост через Фонтанку у Летнего сада. Ясно, ветер, солнце стоит низко справа. Вы, Данзас, идёте пешком; левая рука на перевязи. У моста остановились сани, и из них вас окликает Пушкин. За мостом улицу замыкает Преображенский собор Стасова; его цвет и расстояние до него: реконструкция. Проведите пальцем, чтобы осмотреться; держите палец или нажмите W, чтобы идти.');
  host.style.background = '#8fa6bd';
  const bar = document.createElement('div'); Object.assign(bar.style, { position: 'fixed', left: '50%', top: '62%', width: '9rem', height: '1px', transform: 'translateX(-50%)', background: 'rgba(255,255,255,.25)' });
  const fill = bar.appendChild(document.createElement('div')); Object.assign(fill.style, { width: '0', height: '100%', background: 'rgba(255,255,255,.85)', transition: 'width .4s' }); host.append(bar);
  const f = await files((s) => { fill.style.width = `${s * 100}%`; });

  const scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, 16 / 9, .06, 1400), lens = picture(renderer), time = { value: 0 }, gust = { value: 1 }, sun = new T.Vector3(...(f.place.sun as [number, number, number]));
  camera.rotation.order = 'YXZ';
  const shade = new Shade(sun, time, MOVED), m = matter(f, shade, time), MOVING = new Set(['horse', 'me']), HIDDEN = new Set(['glass']), solids: T.Mesh[] = [];
  let self: T.Mesh | null = null, facing = START.yaw;                     // he does not see himself yet, but the snow does: his shadow goes with him
  scene.add(dome(m.uniforms));
  for (const p of f.parts) {
    if (p.name.startsWith('go-')) continue;
    const o = new T.Mesh(p.geometry, p.name === 'glass' ? m.glass : m.solid); o.name = p.name; if (p.name === 'glass') o.renderOrder = 10; if (p.name === 'horse') o.frustumCulled = false; if (p.name === 'me') { o.visible = false; self = o; } solids.push(o); scene.add(o);
  }
  const busy = passers(f.parts, shade, time, m.going), about = new Set<T.Object3D>(busy.meshes); scene.add(...busy.meshes, ...busy.under);
  const u = { ...m.uniforms, gust }, how = { value: new T.Vector3(9, 1.2, 0) }, carry = { value: new T.Matrix4() };
  const roof = (x: number, y: number, z: number): number[] => [x, z, -y];
  scene.add(airs(u, [
    { at: [1.36, 1.42, 3.36], out: [.10, -1.], beat: 3.1, off: .4, size: 1.25 }, { at: [1.72, 1.17, 8.45], out: [.75, .55], beat: 3.7, off: 1.9 }, { at: [1.75, 1.18, 7.42], out: [.3, -.9], beat: 3.3, off: .9 },
  ], [roof(-31, 66, 9.6), roof(-52, 65.5, 9.7), roof(-73, 66, 9.6), roof(20, 64, 14.6), roof(29.5, 64.4, 14.8), roof(45, 64, 10), roof(74, 64, 14.8), roof(-27, 92, 9.7), roof(-27, 124, 9.8), roof(-96, 65, 14.5), roof(-128, 65, 14.6), roof(108, 65, 14.5)], how, carry));
  const grains = dust(u); scene.add(grains);
  /* the still shade is taken once */
  shade.draw(renderer, scene, 'near', (o) => solids.includes(o as T.Mesh) && !MOVING.has(o.name) && !HIDDEN.has(o.name));
  shade.draw(renderer, scene, 'far', (o) => solids.includes(o as T.Mesh) && !MOVING.has(o.name) && !HIDDEN.has(o.name) && o.name !== 'ground');

  const air = duelEar(signal, slow), floor = footing(f), here = new T.Vector3(f.place.eye[0], 0, f.place.eye[2]), eyeUp = f.place.eye[1]!;
  here.y = floor(here.x, here.z);
  /* his words stand in the sky, clear of faces and hands, with who wrote them down under them */
  const line = document.createElement('p'), words = document.createElement('span'), whence = document.createElement('small'); line.setAttribute('role', 'status'); line.append(words, whence);
  Object.assign(line.style, { position: 'fixed', left: 'max(4.5vw, 1.25rem)', top: 'max(8vh, 3.4rem)', margin: '0', maxWidth: 'min(26ch, calc(100vw - 2.5rem))', textAlign: 'left', textWrap: 'balance', font: '500 clamp(1.7rem, 2.9vw, 3.4rem)/1.16 "Cormorant Garamond", "PT Serif", Georgia, serif', color: '#fffdf8', textShadow: '0 0 2px rgba(14,30,58,.55), 0 1px 10px rgba(14,30,58,.55), 0 0 42px rgba(14,30,58,.75)', opacity: '0', pointerEvents: 'none' });
  Object.assign(whence.style, { display: 'block', marginTop: '.55em', font: '500 clamp(.95rem, 1.15vw, 1.3rem)/1.3 "Cormorant Garamond", "PT Serif", Georgia, serif', letterSpacing: '.01em', opacity: '.92', maxWidth: '30ch', textWrap: 'balance' });
  whence.textContent = WHENCE;
  /* over boughs, chains and house fronts thin letters are lost: there a soft dusk lies behind them and what is under it runs together; before the open sky it is not needed */
  const veil = document.createElement('span'); veil.setAttribute('aria-hidden', 'true'); line.prepend(veil); Object.assign(line.style, { isolation: 'isolate' });
  const fade = 'radial-gradient(closest-side, #000 48%, transparent 100%)'; Object.assign(veil.style, { position: 'absolute', inset: '-3.8rem -1rem -3.6rem -5rem', zIndex: '-1', background: 'rgba(20,34,58,.50)', backdropFilter: 'blur(11px)', maskImage: fade, opacity: '0' }); veil.style.setProperty('-webkit-backdrop-filter', 'blur(11px)'); veil.style.setProperty('-webkit-mask-image', fade);

  const from = { ...START, yaw: START.yaw + (innerWidth < innerHeight ? .19 : 0) }, look = { ...from }, want = { ...from }, will = { x: 0, y: 0 }, go = new T.Vector2(), keys = new Set<string>();
  let hold: { x: number; y: number; at: number; far: number; go: boolean } | null = null, raf = 0, last = 0, seen = false, now = 0, walked = 0, foot = 0, breathAt = 0, calledAt = 2.5;
  canvas.addEventListener('pointerdown', (e) => { hold = { x: e.clientX, y: e.clientY, at: performance.now(), far: 0, go: false }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; canvas.focus({ preventScroll: true }); }, { signal });
  canvas.addEventListener('pointermove', (e) => { if (!hold) return; const k = camera.fov * Math.PI / 180 / innerHeight; want.yaw += (e.clientX - hold.x) * k; want.pitch = Math.max(-1.42, Math.min(1.3, want.pitch + (e.clientY - hold.y) * k)); hold.far += Math.hypot(e.clientX - hold.x, e.clientY - hold.y); hold.x = e.clientX; hold.y = e.clientY; }, { signal });
  for (const n of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(n, () => { hold = null; canvas.style.cursor = 'grab'; }, { signal });
  const KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
  addEventListener('keydown', (e) => { if (!KEYS.has(e.code) || e.metaKey || e.ctrlKey || e.altKey) return; keys.add(e.code); e.preventDefault(); }, { signal });
  addEventListener('keyup', (e) => { keys.delete(e.code); }, { signal }); addEventListener('blur', () => { keys.clear(); hold = null; }, { signal });

  let fine = 1, slack = 0;
  const size = (): void => {
    const r = slow ? 1 : Math.min(devicePixelRatio, 2) * fine, w = innerWidth, h = innerHeight; renderer.setPixelRatio(r); renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h >= 1.5 ? FOV : Math.min(80, 2 * Math.atan(Math.tan(FOV * Math.PI / 360) * 1.5 / (w / h)) * 180 / Math.PI); camera.updateProjectionMatrix(); lens.resize(Math.round(w * r), Math.round(h * r));
    ((grains.material as T.ShaderMaterial).uniforms.tall!).value = h * r;
  };
  addEventListener('resize', size, { signal }); size();

  const live = (dt: number): void => {
    now += dt; time.value = now; lens.time.value = now; gust.value = .8 + .34 * Math.sin(now * .37 + 1.1) * Math.sin(now * .83) + .20 * Math.sin(now * .19 + 2);
    busy.tick(dt);
    /* he gathers way and loses it; he does not start and stop like a cart on rails */
    const k = 1 - Math.exp(-dt * 3.4), s = 1.28; go.x += (will.x * s * .75 - go.x) * k; go.y += (will.y * s * (will.y < 0 ? .6 : 1) - go.y) * k;
    const c = Math.cos(look.yaw), d = Math.sin(look.yaw), vx = go.x * c - go.y * d, vz = -go.x * d - go.y * c, ox = here.x, oz = here.z;
    [here.x, here.z] = held(here.x + vx * dt, here.z + vz * dt, ox, oz);
    const went = Math.hypot(here.x - ox, here.z - oz), fast = went / Math.max(dt, 1e-4); walked += went; here.y += (floor(here.x, here.z) - here.y) * (1 - Math.exp(-dt * 9));
    const step = Math.floor(walked / .68); if (step !== foot) { foot = step; const r = Math.sin(step * 91.7) * .5 + .5; air.hear({ t: now, voice: 'tread', loud: .5 + .2 * r, pan: step % 2 ? .16 : -.16, rate: .92 + .2 * r }); }
    /* breath: slow while he stands */
    const beat = fast > .4 ? 2.7 : 3.6; if (now - breathAt > beat) { breathAt = now; air.hear({ t: now, voice: 'out', loud: .07, pan: 0, rate: 1 }); air.hear({ t: now + 1.5, voice: 'in', loud: .05, pan: 0, rate: 1 }); }
    how.value.set(now - breathAt, 1.2, .8 * Math.min(1, (beat - (now - breathAt)) / .5));
    const p = walked / .68 * Math.PI, w = Math.min(1, fast / 1.1);
    camera.position.set(here.x + c * .016 * Math.sin(p) * w + .005 * Math.sin(now * .7), here.y + eyeUp - .024 * Math.abs(Math.sin(p)) * w + .004 * Math.sin(now * 1.7), here.z - d * .016 * Math.sin(p) * w);
    camera.rotation.set(look.pitch + .0016 * Math.sin(now * .9), look.yaw + .002 * Math.sin(now * .61), -.004 * Math.sin(p) * w); camera.updateMatrixWorld(); carry.value.copy(camera.matrixWorld);
    if (self) { facing += Math.atan2(Math.sin(look.yaw - facing), Math.cos(look.yaw - facing)) * (1 - Math.exp(-dt * (w > .2 ? 5 : 1.6))); self.position.set(here.x + c * .02 * Math.sin(p) * w, here.y - .02 * Math.abs(Math.sin(p)) * w, here.z); self.rotation.set(0, facing, -.012 * Math.sin(p) * w); self.updateMatrixWorld(); }
    const said = now - calledAt, part = said < 5.4 ? 0 : 1, t = said - part * 5.4; if (words.textContent !== CALL[part]) words.textContent = CALL[part]!; veil.style.opacity = String(clutter(look, camera.fov, camera.aspect, here.z)); line.style.opacity = String(t < 0 || t > 5 + part ? 0 : Math.min(1, t / .9, (5 + part - t) / .9));
    air.follow(now, gust.value * .62, look.yaw, 0);
  };
  const draw = (): void => { shade.draw(renderer, scene, 'passing', (o) => about.has(o)); shade.about(new T.Vector3(Math.min(here.x - 2.2, 3.4), 0, Math.max(-60, here.z > 0 && here.z < 16 ? here.z * .5 + 3.4 : here.z)), sun); shade.draw(renderer, scene, 'moving', (o) => MOVING.has(o.name)); lens.draw(scene, camera); };
  const show = (): void => { draw(); if (!seen) { seen = true; bar.remove(); canvas.style.opacity = '1'; } };
  const frame = (dt: number): void => {
    if (!slow) {
      const on = (a: string): number => (keys.has(a) ? 1 : 0); if (hold && !hold.go && hold.far < 9 && performance.now() - hold.at > 380) hold.go = true;
      will.x = on('KeyD') - on('KeyA'); will.y = Math.max(-1, Math.min(1, on('KeyW') + on('ArrowUp') - on('KeyS') - on('ArrowDown') + (hold?.go ? 1 : 0))); want.yaw += (on('ArrowLeft') - on('ArrowRight')) * dt * 1.5;
    }
    const k = 1 - Math.exp(-dt * 7); look.yaw += (want.yaw - look.yaw) * k; look.pitch += (want.pitch - look.pitch) * k; live(dt); show();
  };
  const loop = (t: number): void => { raf = requestAnimationFrame(loop); if (document.hidden) { last = t; return; } const dt = Math.min(.1, (t - last) / 1000); last = t; frame(dt); slack = dt > .024 ? slack + dt : Math.max(0, slack - dt * .5); if (slack > 1.4 && fine > .55) { fine *= .84; slack = 0; size(); } };
  host.append(canvas, line);
  const view: Street = {
    scene, camera, look: want, will, here, frame, bright: lens.bright, redraw: draw, score: (a, b) => air.score(a, b),
    seek(t) { Object.assign(look, want); here.y = floor(here.x, here.z); while (now < t - 1e-6) live(Math.min(1 / 30, t - now)); live(0); show(); },
    leave() { cancelAnimationFrame(raf); off.abort(); air.stop(); scene.traverse((o) => { if (o instanceof T.Mesh || o instanceof T.Points) { o.geometry.dispose(); (o.material as T.Material).dispose(); } }); f.sky.dispose(); m.noise.dispose(); shade.dispose(); lens.dispose(); renderer.dispose(); canvas.remove(); line.remove(); delete window.__street; },
  };
  window.__street = view;
  if (slow) view.seek(q.has('still') ? Number(q.get('still')) || 1.2 : 1 / 30); else { frame(0); last = performance.now(); raf = requestAnimationFrame(loop); }
  return view;
}
