import * as T from 'three';
import { CALM_PIXELS_4X, Calm } from '../field3d/shared/calm';
import { film } from './film';
import { hero } from './hero';
import type { Metal } from './metal';
import { plates, unfold, type Set3, type Way } from './plates';
import { ease, place, rest, seat, type Moment } from './pose';
import { water } from './water';
import { fizz } from './fizz';

/** the canvas and all that is drawn on it */
export async function stage(root: HTMLElement, signal: AbortSignal, metal: Metal, fixed = 0, light?: { mesh: T.Object3D; finale: T.Vector2; drops?: T.Vector4; source: T.Vector4; pulse: T.Vector4; spill: string }) {
  const renderer = new T.WebGLRenderer({ antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.autoClear = false; renderer.info.autoReset = false; renderer.setClearColor(0x000000, 1);
  renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); root.dataset.drawing = 'lost'; }, { signal });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 16 / 9, .008, 6);
  const shared: Record<string, T.IUniform> = {
    forward: { value: 0 }, flick: { value: 1 }, time: { value: 0 }, airCut: { value: null }, airDish: { value: null },
    disc: { value: new T.Vector4() }, discFlat: { value: new T.Vector4(1, 1, 1, 0) }, rodA: { value: Array.from({ length: 4 }, () => new T.Vector4()) }, rodB: { value: Array.from({ length: 4 }, () => new T.Vector4()) },
  };
  if (light) { scene.add(light.mesh); shared.finale = { value: light.finale }; shared.source = { value: light.source }; shared.pulse = { value: light.pulse }; }
  const wayOf = (): Way => (root.clientWidth < root.clientHeight ? 'p' : 'l');
  const look = await film(renderer, signal, light?.drops), things = hero(shared, metal.look, light?.spill), foam = fizz(shared);
  scene.add(things.own, things.glaze, foam.group);
  const ways: Partial<Record<Way, { set: Set3; pool: ReturnType<typeof water> }>> = {};
  let way = wayOf();
  async function open(w: Way): Promise<void> {
    if (ways[w]) return;
    const set = await plates(w, shared, signal, metal.pictures, light?.spill);
    if (!shared.airCut!.value) {
      const [a, b] = [unfold(renderer, set.airCut), unfold(renderer, set.airDish)]; shared.airCut!.value = a.texture; shared.airDish!.value = b.texture;
    }
    const pool = water(set, shared, light?.spill); ways[w] = { set, pool }; scene.add(set.group); set.group.visible = false;
  }
  await open(way);
  let calm: Calm | undefined, w = 0, h = 0;
  const resize = (): void => {
    const a = Math.max(1, root.clientWidth), b = Math.max(1, root.clientHeight), scale = fixed || calm!.ratio(a, b);
    renderer.setDrawingBufferSize(a, b, scale); w = renderer.domElement.width; h = renderer.domElement.height; look.size(w, h);
    const now = wayOf(); if (now !== way) { if (ways[now]) way = now; else void open(now).then(() => { way = now; }).catch(() => {}); }
  };
  if (!fixed) calm = new Calm(renderer.getContext() as WebGL2RenderingContext, { resize, pixels: CALM_PIXELS_4X, signal });
  resize(); addEventListener('resize', resize, { signal });
  root.append(renderer.domElement);

  /** part of the picture that a card covers: the rest of it shows the thing, 0..1 of the way */
  let aside = 0;
  const focus = new T.Vector3();
  function draw(m: Moment, flick: number): void {
    const here = ways[way]!; for (const k of Object.values(ways)) k!.set.group.visible = k === here;
    const forward = ease(m.look);
    shared.forward!.value = forward; shared.flick!.value = flick; shared.time!.value = m.time;
    seat(camera, way, forward, root.clientWidth / root.clientHeight, m);
    if (camera.view) camera.clearViewOffset();
    if (aside > 0) {
      const k = ease(aside), a = camera.aspect;
      let dx = way === 'l' ? .20 : 0, dy = way === 'p' ? .335 + .07 * forward : 0;
      if (light && m.ball) {
        // Keep a moving point, including its flame, in the uncovered area.
        focus.set(m.ball.x, m.ball.y, light.source.z + .009).project(camera);
        if (way === 'l') dx = .5 * focus.x + (a > 2 ? .24 : .18);
        else dy = .5 * (1 - focus.y) - .215;
      }
      camera.setViewOffset(a, 1, dx * a * k, dy * k, a, 1);
    }
    place(things, way, m, shared);
    things.reflect();
    here.pool.upload();
    here.set.group.children.forEach((o) => { if (o.userData.face) o.rotation.z = Math.atan2(camera.position.x - o.position.x, -(camera.position.y - o.position.y)); });
    foam.face(camera, h);
    renderer.info.reset();
    renderer.setRenderTarget(look.main); renderer.clear(true, true, true); renderer.render(scene, camera);
    look.develop((m.time * 60) % 97, calm?.spare ?? 0);
  }
  /* every program the work will ask for is made now, behind the curtain: the ball must not stop the picture to be born */
  renderer.setRenderTarget(look.main); await renderer.compileAsync(scene, camera); renderer.setRenderTarget(null);
  foam.feed(.05, 0, 0, 0, 0, .004, 1); foam.step(0, () => 0);
  draw({ ...rest(), cut: 1, tip: 1, knife: .5, carry: 1, look: 1, bead: .8, ball: { x: 0, y: 0, r: .0039, heat: 1 } }, 1); foam.clear(); foam.step(0, () => 0);
  draw(rest(), 1);
  return {
    canvas: renderer.domElement, camera,
    /** where the metal is now */
    metal: (v: T.Vector3): T.Vector3 => (things.ball.visible ? things.ball : things.piece).getWorldPosition(v), draw, foam, renderer,
    get pool() { return ways[way]!.pool.pool; },
    get way() { return way; }, set aside(k: number) { aside = k; }, get aside() { return aside; },
    begin: (now: number): number | null => (calm ? calm.begin(now) : 1 / 60), end: (): void => calm?.end(), rest: (): void => calm?.rest(), wake: (): void => calm?.wake(),
    dispose(): void {
      calm?.dispose(); look.dispose();
      scene.traverse((o) => { if (o instanceof T.Mesh || o instanceof T.Points) { o.geometry.dispose(); for (const u of Object.values((o.material as T.ShaderMaterial).uniforms ?? {})) if (u.value instanceof T.Texture) u.value.dispose(); (o.material as T.Material).dispose(); } });
      renderer.dispose(); renderer.domElement.remove();
    },
  };
}
export type Stage = Awaited<ReturnType<typeof stage>>;
