import * as T from 'three';
import { files, type Who } from './load';
import { matter, skyline, type Shared } from './matter';
import { bump } from './motion';
import { picture } from './picture';
import { heaven } from './sky';
import { crumbs, thrown } from './snow';
import { wind } from './sound';
import { BONES, Tread, type Joints } from './tread';
import { breath, spindrift } from './weather';

/* «Дуэль Пушкина, глазами Данзаса», `#duel`: ten minutes to five, the greatcoat is off and lies on the snow (board DP-1: the first frame).
   Nothing is said and nothing is asked; the viewer stands and looks about. What he sees and where it is written: briefs/duel-pushkina.md. */
export interface Duel { scene: T.Scene; camera: T.PerspectiveCamera; renderer: T.WebGLRenderer; look: { yaw: number; pitch: number }; eye: T.Vector3; frame(dt: number): void; seek(t: number): void; leave(): void }
declare global { interface Window { __duel?: Duel } }

export const FOV = 58, REST = { yaw: 0, pitch: 0 };
/** how far one may turn standing in a trodden strip an arshin wide: all the way round, up to the moon and down to one's boots */
export const PITCH = [-1.15, .95] as const;

const HIPS = new T.Vector3();

export async function duel(host: HTMLElement): Promise<Duel> {
  const q = new URLSearchParams(location.search), still = q.has('still');
  const off = new AbortController(), signal = off.signal;
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = T.NoToneMapping;
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', background: '#0b1020', cursor: 'grab', touchAction: 'none', outline: 'none', opacity: '0', transition: still ? '' : 'opacity 2.4s ease' });
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Реконструкция. 27 января 1837 года, без десяти пять, снег у Комендантской дачи. На снегу лежит ваша шинель. За ней тропа. Пушкин сидит на сугробе в медвежьей шубе, Дантес утаптывает снег, виконт д’Аршиак придерживает шляпу и смотрит на дорогу.');
  host.style.background = '#0b1020';
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '50%', top: '62%', width: '9rem', height: '1px', transform: 'translateX(-50%)', background: 'rgba(214,170,140,.16)' });
  const fill = bar.appendChild(document.createElement('div'));
  Object.assign(fill.style, { width: '0', height: '100%', background: 'rgba(224,140,96,.8)', transition: 'width .4s' });
  host.append(bar);

  const f = await files(renderer, (share) => { fill.style.width = `${share * 100}%`; });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, 16 / 9, .06, 1200), lens = picture(renderer);
  const s: Shared = { time: { value: 0 }, gust: { value: 1 }, bones: { value: BONES.map(() => new T.Matrix4()) }, feet: { value: [new T.Vector4(), new T.Vector4()] }, hips: { value: new T.Vector3() } }, m = matter(f, s);
  camera.rotation.order = 'YXZ';
  scene.add(heaven(s.time));
  const g = f.place.ground, at = f.snow.getAttribute('position'), nearest = (n: number, get: (i: number) => number, v: number): number => {
    let a = 0, b = n - 1; const up = get(b) > get(a);
    while (b - a > 1) { const c = (a + b) >> 1; if ((get(c) < v) === up) a = c; else b = c; }
    return a;
  };
  /* where a place lies in the web: thread and share of the way to the next one */
  const cell = (x: number, z: number): [number, number, number, number] => { const i = nearest(g.nx, (q) => at.getX(q), x), j = nearest(g.ny, (q) => at.getZ(q * g.nx), z), x0 = at.getX(i), z0 = at.getZ(j * g.nx); return [i, (x - x0) / (at.getX(i + 1) - x0), j, (z - z0) / (at.getZ((j + 1) * g.nx) - z0)]; };
  const ground = (x: number, z: number): number => { const [i, a, j, b] = cell(x, z), y = (p: number, r: number): number => at.getY(r * g.nx + p); return (y(i, j) * (1 - a) + y(i + 1, j) * a) * (1 - b) + (y(i, j + 1) * (1 - a) + y(i + 1, j + 1) * a) * b; };
  const lit = (x: number, z: number): [number, number] => { const [i, a, j, b] = cell(x, z); return [g.u[0]! + (i + a) * g.u[1]!, g.v[0]! + (j + b) * g.v[1]!]; };
  const web = new T.Mesh(f.snow, m.snow());
  web.frustumCulled = false; web.renderOrder = -5;
  scene.add(web, skyline(f, s, ground));
  for (const p of f.parts) {
    const o = new T.Mesh(p.geometry, p.kind === 'solid' ? m.solid(p) : p.kind === 'hair' || p.kind === 'eye' ? m.hair(p) : m.wood(p));
    o.name = p.name; o.renderOrder = p.kind === 'needles' ? 2 : p.kind === 'bark' ? 1 : 0;
    scene.add(o);
  }
  const grains = spindrift(s), him = f.place.people.dantes, tread = new Tread(him.joints as Joints, him.way, him.sole!, ground), spray = thrown(s, tread);
  s.bones.value = tread.bones; s.feet.value = tread.feet;
  scene.add(crumbs(f, ground, lit), grains, spray.points, breath(f, s));

  const eye = new T.Vector3(...f.place.eye as [number, number, number]);
  const air = wind(s, signal);
  const look = { ...REST }, want = { ...REST };
  let held: { x: number; y: number } | null = null, raf = 0, last = 0, seen = false;
  const clampLook = (): void => { want.pitch = Math.min(PITCH[1], Math.max(PITCH[0], want.pitch)); };
  canvas.addEventListener('pointerdown', (e) => { held = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; canvas.focus({ preventScroll: true }); }, { signal });
  canvas.addEventListener('pointermove', (e) => {
    if (!held) return;
    const k = camera.fov * Math.PI / 180 / innerHeight;
    want.yaw += (e.clientX - held.x) * k; want.pitch += (e.clientY - held.y) * k; clampLook();
    held = { x: e.clientX, y: e.clientY };
  }, { signal });
  for (const n of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(n, () => { held = null; canvas.style.cursor = 'grab'; }, { signal });
  canvas.addEventListener('keydown', (e) => {
    const d = ({ ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] } as Record<string, [number, number]>)[e.key];
    if (d) { want.yaw += d[0]; want.pitch += d[1]; clampLook(); e.preventDefault(); }
  }, { signal });

  const size = (): void => {
    const r = still ? 1 : Math.min(devicePixelRatio, 2), w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(r); renderer.setSize(w, h, false);
    camera.aspect = w / h;
    /* a tall screen keeps the coat, the way and the man on the drift in one frame */
    camera.fov = w / h >= 1.5 ? FOV : Math.min(82, 2 * Math.atan(Math.tan(FOV * Math.PI / 360) * 1.5 / (w / h)) * 180 / Math.PI);
    camera.updateProjectionMatrix();
    lens.resize(Math.round(w * r), Math.round(h * r));
    for (const p of [grains, spray.points]) ((p.material as T.ShaderMaterial).uniforms.tall!).value = h * r;
  };
  addEventListener('resize', size, { signal }); size();

  /* each keeps to his own business: small turns, never two at once and never quite the same */
  const own: Record<Who, (t: number) => [number, number, number, number]> = {
    pushkin: (t) => [.055 * Math.sin(t * .31 + .4) + .10 * bump(t, 13, 4.2, 2.6), .012 * Math.sin(t * .47) - .02 * bump(t, 13, 4.2, 2.6), .008 * Math.sin(t * .23), Math.sin(t * 1.61)],
    dantes: (t) => [.05 * Math.sin(t * .52 + 2), .030 * Math.sin(t * .8), .012 * Math.sin(t * .6 + 1), Math.sin(t * 2.33)],
    darchiac: (t) => [-.16 * bump(t, 17, 7.5, 3.4) + .02 * Math.sin(t * .4), .014 * Math.sin(t * .63), .01 * Math.sin(t * .5), Math.sin(t * 1.85)],
  };
  const pose = (t: number): void => {
    s.time.value = t; lens.time.value = t;
    s.gust.value = .72 + .38 * Math.sin(t * .37 + 1.1) * Math.sin(t * .83) + .22 * Math.sin(t * .19 + 2);
    for (const [w, fn] of Object.entries(own) as [Who, (t: number) => [number, number, number, number]][]) {
      const [a, b, c, d] = fn(t); m.heads[w].chest.value = d;
      if (w === 'dantes') tread.pose(t, [a, b, c]); else m.heads[w].turn.value.set(a, b, c);
    }
    s.hips.value.copy(HIPS.set(...him.joints!.pelvis as [number, number, number]).applyMatrix4(tread.bones[0]!));
    spray.follow(t);
    /* one stands and breathes */
    camera.position.set(eye.x + .006 * Math.sin(t * .7), eye.y + .0045 * Math.sin(t * 1.7), eye.z + .004 * Math.sin(t * .53));
    camera.rotation.set(look.pitch + .0018 * Math.sin(t * .9), look.yaw + .0022 * Math.sin(t * .61), .0016 * Math.sin(t * .43));
  };
  const frame = (dt: number): void => {
    const k = 1 - Math.exp(-dt * 7);
    look.yaw += (want.yaw - look.yaw) * k; look.pitch += (want.pitch - look.pitch) * k;
    pose(s.time.value + dt);
    air.follow(look.yaw);
    lens.draw(scene, camera);
    if (!seen) { seen = true; bar.remove(); canvas.style.opacity = '1'; }
  };
  const loop = (now: number): void => { raf = requestAnimationFrame(loop); if (document.hidden) { last = now; return; } const dt = Math.min(.1, (now - last) / 1000); last = now; frame(dt); };
  host.append(canvas);
  const view: Duel = {
    scene, camera, renderer, look: want, eye, frame,
    seek(t) { look.yaw = want.yaw; look.pitch = want.pitch; pose(t); lens.draw(scene, camera); if (!seen) { seen = true; bar.remove(); canvas.style.opacity = '1'; } },
    leave() { cancelAnimationFrame(raf); off.abort(); air.stop(); scene.traverse((o) => { if (o instanceof T.Mesh || o instanceof T.Points) { o.geometry.dispose(); (o.material as T.Material).dispose(); } }); for (const t of [f.far, f.needles, ...Object.values(f.light)]) t.dispose(); lens.dispose(); renderer.dispose(); canvas.remove(); delete window.__duel; },
  };
  window.__duel = view;
  if (still) view.seek(6);
  else { frame(0); last = performance.now(); raf = requestAnimationFrame(loop); }
  return view;
}
