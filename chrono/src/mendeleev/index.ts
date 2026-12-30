import * as T from 'three';
import { softwareRenderer } from '../field3d/shared/frameGate';
import { dream } from './dream';
import { COMES, NIGHT, LOOKS, lids, lookAt, smooth, type Look } from './hours';
import { lens } from './lens';
import { portions } from './load';
import { rendered, sound } from './sound';

/* «Менделеев, 1869»: the dream of the table, `#mendeleev-son`. One thought a line, over the picture. */
declare global { interface Window { __men?: { rendered: typeof rendered; frame(t: number): void; camera: T.PerspectiveCamera; eye: { yaw: number; pitch: number }; lens: ReturnType<typeof lens> } } }
const SAID: readonly [number, number, string][] = [
  [NIGHT.stands - 2.0, NIGHT.stands + 2.0, '<b>Легенда.</b> О сне рассказал Иностранцев через полвека, сам Менделеев о нём не писал.'],
  [COMES.Cl! + 4.9, NIGHT.end - .5, 'Сколько черт, столько атомов водорода или хлора берёт один атом.'],
];
export async function mendeleev(host: HTMLElement): Promise<{ leave(): void }> {
  const off = new AbortController(), signal = off.signal, asked = new URLSearchParams(location.search);
  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = T.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const canvas = renderer.domElement, plain = asked.has('plain') || softwareRenderer(renderer.getContext()) && !asked.has('full');
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', background: '#0b0807', touchAction: 'none', cursor: 'grab' });
  canvas.setAttribute('aria-label', 'Сон о таблице. Зелёное сукно стола, на нём вещества двумя рядами, лампа и тот, кто спит.'); canvas.tabIndex = 0;
  const camera = new T.PerspectiveCamera(40, 16 / 9, .06, 60), view = lens(renderer, camera, plain), world = await dream(renderer, await portions(), plain);
  host.replaceChildren(canvas);
  const words = document.createElement('div');
  words.innerHTML = `<style>.mn{position:fixed;left:0;right:0;bottom:max(3.4vh,env(safe-area-inset-bottom));z-index:2;pointer-events:none;text-align:center;padding:0 6vw;color:#f3ead8;text-wrap:balance;font:500 clamp(20px,2.55vw,58px)/1.22 'Cormorant Garamond',Georgia,serif;text-shadow:0 0 3px #0b0806,0 1px 6px #0b0806,0 0 22px #0b0806}.mn b{font-weight:600}</style><p class="mn" style="opacity:0"></p>`;
  host.append(words);
  /* the eye is carried; whoever drags the picture turns it as he likes. A tall narrow picture sees the two rows from farther and higher */
  const tallOne = (): boolean => innerWidth < innerHeight, eye = { yaw: 0, pitch: 0 }, look: Look = { ...LOOKS[0]! }, line = words.querySelector<HTMLElement>('.mn')!;
  const resize = (): void => {
    const ratio = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix(); view.resize(Math.round(innerWidth * ratio), Math.round(innerHeight * ratio)); world.tall.value = innerHeight * ratio;
  };
  resize(); addEventListener('resize', resize, { signal });
  let down: { x: number; y: number } | null = null, still = false, t0 = 0;
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); }, { signal });
  canvas.addEventListener('pointermove', (e) => { if (!down) return; eye.yaw += (e.clientX - down.x) / innerHeight * 1.2; eye.pitch = Math.max(-1.0, Math.min(.9, eye.pitch + (e.clientY - down.y) / innerHeight)); down = { x: e.clientX, y: e.clientY }; }, { signal });
  canvas.addEventListener('pointerup', () => { down = null; }, { signal });
  const draw = (t: number): void => {
    lookAt(t, look); const jolt = world.step(t), tall = tallOne(), up = tall ? smooth(NIGHT.opens + 1, NIGHT.stands, t) : 0;
    camera.position.set(look.x * (1 - .5 * up), look.y + .62 * up + .010 * Math.sin(t * 1.35) + jolt, look.z + 1.0 * up); camera.rotation.set(look.pitch - .13 * up + eye.pitch + jolt * .3, look.yaw * (1 - .7 * up) + eye.yaw, look.roll, 'YXZ');
    const fov = tall ? look.fov * 1.32 : look.fov; if (Math.abs(camera.fov - fov) > 1e-4) { camera.fov = fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld();
    world.cloth.uniforms.eye.value.copy(camera.position); { const c = Math.cos(camera.rotation.x); world.cloth.uniforms.ahead.value.set(-Math.sin(camera.rotation.y) * c, -Math.cos(camera.rotation.y) * c); } view.time.value = t; view.focus.value = look.focus + .9 * up; view.soft.value = look.soft; view.lids.value = lids(t); view.halo.value = .10 + .9 * smooth(6.0, 8.0, t) * (1 - smooth(NIGHT.opens + .6, NIGHT.stands, t));
    const now = t < 30 ? 0 : 1, [from, to] = SAID[now]!, said = smooth(from, from + .7, t) * (1 - smooth(to, to + .6, t)); if (line.dataset.n !== String(now)) { line.dataset.n = String(now); line.innerHTML = SAID[now]![2]; } if (Math.abs(+line.style.opacity - said) > .004) line.style.opacity = said.toFixed(3);
    view.draw(world.scene);
  };
  window.__men = { rendered, frame(t) { still = true; draw(t); }, camera, eye, lens: view };
  /* the picture does not wait for the sound: the first touch opens it, and it falls in */
  const heard = sound(); let film = 0; for (const e of ['pointerdown', 'keydown'] as const) addEventListener(e, () => void heard.wake(() => film), { signal });
  renderer.setAnimationLoop((now) => { if (still) return; t0 ||= now; film = (now - t0) / 1000; draw(film); });
  return { leave() { off.abort('left'); renderer.setAnimationLoop(null); heard.stop(); world.dispose(); view.dispose(); renderer.dispose(); renderer.forceContextLoss(); words.remove(); canvas.remove(); delete window.__men; } };
}
