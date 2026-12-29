import * as T from 'three';
import { softwareRenderer } from '../field3d/shared/frameGate';
import { dream } from './dream';
import { lens } from './lens';
import { portions } from './load';

/* «Менделеев, 1869»: the dream of the table, `#mendeleev-son`. One thought a line, over the picture. */
declare global { interface Window { __men?: { frame(t: number): void; camera: T.PerspectiveCamera; eye: { x: number; y: number; z: number; yaw: number; pitch: number }; lens: ReturnType<typeof lens> } } }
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
  words.innerHTML = `<style>.mn{position:fixed;left:0;right:0;bottom:max(3.4vh,env(safe-area-inset-bottom));z-index:2;pointer-events:none;text-align:center;padding:0 6vw;color:#f3ead8;font:500 clamp(17px,1.35vw,34px)/1.35 'Cormorant Garamond',Georgia,serif;text-shadow:0 0 3px #0b0806,0 1px 6px #0b0806,0 0 22px #0b0806}.mn b{font-weight:600}</style><p class="mn"><b>Легенда.</b> О сне рассказал Иностранцев через полвека, сам Менделеев о нём не писал.</p>`;
  host.append(words);
  /* a tall narrow picture sees the two rows from nearer and higher */
  const eye = innerWidth < innerHeight ? { x: .06, y: 2.25, z: 4.35, yaw: .0, pitch: -.385 } : { x: .16, y: 1.60, z: 3.30, yaw: .012, pitch: -.252 };
  const resize = (): void => {
    const ratio = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect > 1.2 ? 39.5 : 52; camera.updateProjectionMatrix(); view.resize(Math.round(innerWidth * ratio), Math.round(innerHeight * ratio)); world.tall.value = innerHeight * ratio;
  };
  resize(); addEventListener('resize', resize, { signal });
  let down: { x: number; y: number } | null = null, still = false, t0 = 0;
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); }, { signal });
  canvas.addEventListener('pointermove', (e) => { if (!down) return; eye.yaw += (e.clientX - down.x) / innerHeight * 1.2; eye.pitch = Math.max(-1.2, Math.min(.7, eye.pitch + (e.clientY - down.y) / innerHeight)); down = { x: e.clientX, y: e.clientY }; }, { signal });
  canvas.addEventListener('pointerup', () => { down = null; }, { signal });
  const draw = (t: number): void => {
    camera.position.set(eye.x, eye.y + .008 * Math.sin(t * 1.35), eye.z); camera.rotation.set(eye.pitch, eye.yaw, 0, 'YXZ'); camera.updateMatrixWorld();
    world.cloth.uniforms.eye.value.copy(camera.position); view.time.value = t; view.focus.value = camera.position.distanceTo(new T.Vector3(0, .05, .1)) * 1.15; view.soft.value = .40; view.halo.value = .10;
    world.step(t); view.draw(world.scene);
  };
  window.__men = { frame(t) { still = true; draw(t); }, camera, eye, lens: view };
  renderer.setAnimationLoop((now) => { if (still) return; t0 ||= now; draw(4 + (now - t0) / 1000); });
  return { leave() { off.abort('left'); renderer.setAnimationLoop(null); world.dispose(); view.dispose(); renderer.dispose(); renderer.forceContextLoss(); words.remove(); canvas.remove(); delete window.__men; } };
}
