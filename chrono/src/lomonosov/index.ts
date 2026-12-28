import '@fontsource/cormorant-garamond/600.css';
import * as T from 'three';
import { air } from './air';
import { card } from './card';
import { finishes } from './finish';
import { bench } from './load';
import { optics } from './optics';

/* «Прожить опыт Ломоносова», step 1: one finished frame of the laboratory from his own eyes. `#lomonosov` in place of the film. */

/* the knife edge of the scales, their arm and the lean the light was reckoned at (tools/lomonosov/bench.py PIV, ARM, TILT) */
const KNIFE = new T.Vector3(-.06, 1.166, -.72), ARM = .178, LEAN = 5.2 * Math.PI / 180;
const PAN = { l: new T.Vector3(-.2403, .961, -.72), r: new T.Vector3(.1203, .929, -.72) };
const COALS = new T.Vector3(.485, .80, -.735), DISH = new T.Vector3(.467, .862, -.713);
type Look = { eye: T.Vector3; at: T.Vector3; fov: number; focus: number };
const LOOKS: Record<'bench' | 'scales', Look> = {
  bench: { eye: new T.Vector3(.02, 1.33, .44), at: new T.Vector3(.03, .985, -.70), fov: 41, focus: 1.15 },
  scales: { eye: new T.Vector3(.01, 1.175, -.135), at: new T.Vector3(-.060, 1.038, -.72), fov: 41, focus: .60 },
};

export async function laboratory(host: HTMLElement): Promise<void> {
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = T.NoToneMapping;
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', background: '#17110c', cursor: 'grab' });
  canvas.setAttribute('aria-label', 'Реконструкция. Лаборатория, осень 1756 года, глазами Ломоносова: весы, медь на углях, стекло, окно слева.');
  const camera = new T.PerspectiveCamera(41, 16 / 9, .08, 24), scene = new T.Scene(), lens = optics(renderer, camera);
  const b = await bench(renderer), f = finishes(b, lens.room);
  const groups: Record<string, T.Group> = {}, glass = new T.Group();
  for (const name of ['still', 'beam', 'panL', 'panR', 'left', 'right']) { const g = new T.Group(); groups[name] = g; scene.add(g); }
  for (const p of b.list) {
    const m = new T.Mesh(p.geometry, f.material(p));
    m.frustumCulled = false;
    (p.kind === 'glass' || p.kind === 'sheet' ? glass : groups[p.group]!).add(m);
    if (p.kind === 'sheet') m.renderOrder = 5;
  }
  scene.add(glass);
  air(scene, f.time, f.flicker, COALS, DISH);
  /* each hand turns about its own elbow */
  const joint = (g: T.Group, x: number, y: number, z: number): T.Group => {
    const j = new T.Group();
    j.position.set(x, y, z); g.position.set(-x, -y, -z);
    scene.remove(g); j.add(g); scene.add(j);
    return j;
  };
  const elbowL = joint(groups.left!, -.60, .88, -.28), elbowR = joint(groups.right!, .47, .86, .16), knife = joint(groups.beam!, KNIFE.x, KNIFE.y, KNIFE.z);

  /* the gaze: a hand's breadth of freedom about the look, and the step to the scales and back */
  let near = 0, nearTo = 0, gx = 0, gy = 0, tx = 0, ty = 0;
  const params = new URLSearchParams(location.search);
  if (params.get('look') === 'scales') near = nearTo = 1;
  const step = (): void => { nearTo = nearTo ? 0 : 1; };
  const words = card(host, step);
  host.prepend(canvas);
  canvas.addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; });
  canvas.addEventListener('pointerleave', () => { tx = ty = 0; });
  canvas.addEventListener('click', step);
  const resize = (): void => {
    const ratio = Math.min(devicePixelRatio, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    lens.resize(Math.round(innerWidth * ratio), Math.round(innerHeight * ratio));
    f.pixel.value.set(1 / Math.round(innerWidth * ratio), 1 / Math.round(innerHeight * ratio));
  };
  resize();
  addEventListener('resize', resize);

  const eye = new T.Vector3(), at = new T.Vector3(), v = new T.Vector3(), ease = (x: number): number => x * x * (3 - 2 * x);
  const onPage = (x: number, y: number, z: number): [number, number] => { v.set(x, y, z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  function draw(t: number, still = false): void {
    f.time.value = lens.time.value = t;
    /* coals breathe slowly, the forge behind quicker */
    f.flicker.value = 1 + .055 * Math.sin(t * 2.1) + .04 * Math.sin(t * 5.3 + 1) + .03 * Math.sin(t * 11.7 + 2);
    /* fine scales never quite rest */
    const tilt = .011 * Math.sin(t * .92) * (.7 + .3 * Math.sin(t * .13));
    knife.rotation.z = -tilt;
    const drop = ARM * (Math.sin(LEAN + tilt) - Math.sin(LEAN));
    groups.panL!.position.y = drop; groups.panR!.position.y = -drop;
    elbowL.rotation.set(.0042 * Math.sin(t * .83), .0035 * Math.sin(t * .61 + 1), .002 * Math.sin(t * 1.9));
    elbowR.rotation.set(.0036 * Math.sin(t * .71 + 2), .0030 * Math.sin(t * .53), .0018 * Math.sin(t * 1.7 + 1));
    const k = ease(near), A = LOOKS.bench, B = LOOKS.scales;
    eye.lerpVectors(A.eye, B.eye, k); at.lerpVectors(A.at, B.at, k);
    const breath = still ? 0 : .0016 * Math.sin(t * 1.35);
    camera.position.set(eye.x + gx * .035 * (1 - k * .5), eye.y + breath - gy * .02, eye.z);
    at.x += gx * .16 * (1 - k * .55); at.y -= gy * .09 * (1 - k * .5);
    camera.lookAt(at);
    /* a narrow window keeps both pans in sight */
    const wide = A.fov + (B.fov - A.fov) * k;
    camera.fov = camera.aspect >= 1.5 ? wide : 2 * Math.atan(Math.tan(wide * Math.PI / 360) * 1.5 / camera.aspect) * 180 / Math.PI;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    lens.focus.value = A.focus + (B.focus - A.focus) * k;
    const c = v.copy(COALS).project(camera), cx = (c.x + 1) / 2, cy = (c.y + 1) / 2;
    lens.heat.value.set(cx, cy, .085 * 16 / 9 / camera.aspect, .30);
    lens.draw(scene, glass);
    words.put(onPage(PAN.l.x, PAN.l.y + drop - .012, PAN.l.z + .05), onPage(PAN.r.x, PAN.r.y - drop - .012, PAN.r.z + .05));
  }

  let held: number | null = params.has('still') ? 7 : null, last = 0, time = 0;
  draw(held ?? 0, held !== null);
  /* the room comes up out of the dark, never at a jump */
  if (held === null && !matchMedia('(prefers-reduced-motion: reduce)').matches) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, easing: 'ease-out' });
  window.__chrono = {
    stage: { renderer }, firstFrame: true,
    /** a still for the eye to judge: the second, the look (or how far along the step to the scales), where the gaze is turned (−1 to 1) */
    seek(t: number, view: 'bench' | 'scales' | number = 'bench', x = 0, y = 0) { held = t; near = nearTo = typeof view === 'number' ? view : view === 'scales' ? 1 : 0; gx = tx = x; gy = ty = y; draw(t, true); },
  };
  renderer.setAnimationLoop((now) => {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0;
    last = now;
    if (held !== null) return;
    time += dt;
    near += Math.sign(nearTo - near) * Math.min(Math.abs(nearTo - near), dt / 1.5);
    gx += (tx - gx) * Math.min(1, dt * 3.2); gy += (ty - gy) * Math.min(1, dt * 3.2);
    draw(time);
  });
}
