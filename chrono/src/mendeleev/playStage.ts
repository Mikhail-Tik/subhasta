import * as T from 'three';
import { Calm, CALM_PIXELS_4X, calmRatio } from '../field3d/shared/calm';
import { dream, type ActionView } from './dream';
import { paperDesk, sketch } from './guardSketch';
import type { Look } from './hours';
import { lens } from './lens';
import { portions } from './load';
import handUrl from './hand.bin?url&no-inline';
import skinUrl from './hand-skin.webp?url&no-inline';
import normalUrl from './hand-normal.webp?url&no-inline';
import roomUrl from './sleeper.webp?url&no-inline';
import riseUrl from './rise.webp?url&no-inline';

export type Stage = Awaited<ReturnType<typeof playStage>>;

export async function playStage(root: HTMLElement, signal: AbortSignal, changed: () => void) {
  const canvas = document.createElement('canvas');
  canvas.className = 'mp-world';
  canvas.setAttribute('aria-label', 'Зелёное сукно, капля воды, кусочки веществ и склянки.');
  const camera = new T.PerspectiveCamera(42, 16 / 9, .06, 60);
  let renderer: T.WebGLRenderer | undefined, calm: Calm | undefined;
  let view: ReturnType<typeof lens> | undefined;
  let room: Awaited<ReturnType<typeof dream>> | undefined;
  let paper: HTMLCanvasElement | undefined, shot: ActionView | undefined;
  let stopped = false, disposed = false, accepted = false, due = 0, last = 0;
  let frames = 0, prepared: number | undefined;
  let pendingSize = false, shaderError = '';
  const started = performance.now();
  root.prepend(canvas);
  function disposeGL() {
    calm?.dispose(); calm = undefined;
    view?.dispose(); view = undefined;
    room?.dispose(); room = undefined;
    renderer?.dispose();
    if (renderer && !renderer.getContext().isContextLost()) renderer.forceContextLoss();
    renderer = undefined;
  }
  function fallback(reason: unknown) {
    if (disposed || paper) return;
    console.warn('Сон Менделеева. Упрощённый рисунок.', reason);
    paper = document.createElement('canvas');
    Object.assign(paper.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' });
    root.prepend(paper);
    canvas.style.opacity = '0';
    root.dataset.sketch = 'yes';
    try{disposeGL()}catch(error){
      // A lost driver can reject disposal as well as drawing.
      console.warn('Освобождение контекста',error);
      renderer=room=view=calm=undefined;
    }
    resize();
  }
  function resize() {
    pendingSize = false;
    const w = Math.max(1, root.clientWidth), h = Math.max(1, root.clientHeight);
    const ratio = calm?.ratio(w, h) ?? calmRatio(w, h, devicePixelRatio, CALM_PIXELS_4X);
    const width = Math.max(1, Math.floor(w * ratio)), height = Math.max(1, Math.floor(h * ratio));
    const target = paper ?? canvas;
    if (camera.aspect === w / h && target.width === width && target.height === height) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (paper) {
      paper.width = canvas.width = width;
      paper.height = canvas.height = height;
    } else if (renderer && room && view) {
      renderer.setDrawingBufferSize(w, h, ratio);
      view.resize(canvas.width, canvas.height);
      room.tall.value = canvas.height;
    }
  }
  // compileAsync covers colour passes only. Exercise the lamp's real depth pass,
  // including glass, skin, cloth and instanced fragments, before showing the desk.
  function warmShadows(gl: T.WebGLRenderer, scene: T.Scene) {
    const target = new T.WebGLRenderTarget(1, 1);
    const saved = new Map<T.Object3D, [boolean, boolean, number]>();
    const variants = new Set<string>();
    try {
      scene.traverse(object => {
        saved.set(object, [object.visible, object.frustumCulled, object.layers.mask]);
        object.visible = true;
        if (!(object instanceof T.Mesh || object instanceof T.Points)) return;
        const material = Array.isArray(object.material) ? object.material[0] : object.material;
        const key = [object.type, object instanceof T.InstancedMesh, material.side, !!material.map, !!object.customDepthMaterial].join('/');
        if (!object.castShadow || variants.has(key)) {
          object.layers.disableAll();
          return;
        }
        variants.add(key);
        object.frustumCulled = false;
      });
      gl.setRenderTarget(target);
      gl.render(scene, camera);
    } finally {
      for (const [object, [visible, cull, mask]] of saved) {
        object.visible = visible;
        object.frustumCulled = cull;
        object.layers.mask = mask;
      }
      gl.setRenderTarget(null);
      target.dispose();
    }
  }
  async function compile(){
    if(!view||!renderer||!room)return;
    const gl=renderer.getContext();
    const loss=()=>new Error('Потеря контекста');
    if(gl.isContextLost())throw loss();
    // A lost context may never finish KHR_parallel_shader_compile.
    let fail!:()=>void;
    const interrupted=new Promise<never>((_,reject)=>{
      fail=()=>reject(loss());
      canvas.addEventListener('webglcontextlost',fail);
      signal.addEventListener('abort',fail);
    });
    try{
      await Promise.race([view.prepare(room.scene),interrupted]);
      if(shaderError||!renderer||gl.isContextLost())throw new Error(shaderError||loss().message);
      warmShadows(renderer, room.scene);
      if (shaderError || gl.isContextLost()) throw new Error(shaderError || loss().message);
      for(const item of renderer.info.programs??[]){
        const program=item.program as WebGLProgram;
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'Ошибка программы');
      }
    }finally{
      canvas.removeEventListener('webglcontextlost',fail);
      signal.removeEventListener('abort',fail);
    }
  }
  try {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: true });
    if (!gl) throw new Error('WebGL 2 недоступен');
    renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: false });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.info.autoReset = false;
    renderer.debug.checkShaderErrors = true;
    renderer.debug.onShaderError = (context, program) => {
      shaderError = context.getProgramInfoLog(program) || 'Ошибка сборки программы';
    };
    view = lens(renderer, camera);
    // Fetch the hands and the back of the room while the first solids are being unpacked.
    const links = [handUrl, skinUrl, normalUrl, roomUrl, riseUrl].filter(href => !href.startsWith('data:')).map(href => {
      const link = document.createElement('link');
      link.rel = 'preload'; link.as = href === handUrl ? 'fetch' : 'image'; link.crossOrigin = 'anonymous';
      link.href = href; document.head.append(link);
      return link;
    });
    try { room = await dream(renderer, await portions(signal), true); }
    finally { for (const link of links) link.remove(); }
    signal.throwIfAborted();
    calm = new Calm(gl, { resize, pixels: CALM_PIXELS_4X, signal });
    resize();
  } catch (error) {
    if (signal.aborted) { disposeGL(); canvas.remove(); throw error; }
    fallback(error);
  }
  const scene = room ?? paperDesk();
  const world = {
    things: scene.things, desk: scene.desk,
    get raw() { return room; },
    step(t: number, frame?: ActionView) { shot = frame; return scene.step(t, frame); },
  };
  async function prepare() {
    try {
      await compile();
      signal.throwIfAborted();
    } catch (error) {
      if (signal.aborted) { disposeGL(); canvas.remove(); throw error; }
      fallback(error);
    }
    prepared = Math.round(performance.now() - started);
  }
  addEventListener('resize', () => {
    // Setting drawingBufferSize clears the current image. Only do that in
    // the same task as the next draw, even when Calm postpones a frame.
    pendingSize = true;
    if (!document.hidden) changed();
  }, { signal });
  canvas.addEventListener('webglcontextlost', () => {
    if (disposed || paper) return;
    fallback('Потеря контекста');
    if (document.hidden) pendingSize = true;
    else if (paper) sketch(paper, camera, world, shot, shot?.clock ?? 0);
  }, { signal });
  function begin(now: number) {
    // Calm also accepts 75 and 90 Hz displays. Limit those to sixty here.
    if (stopped || disposed || document.hidden || now + .15 < due) return null;
    const dt = calm ? calm.begin(now) : Math.min(.1, (now - (last || now)) / 1000);
    if (dt === null) return null;
    due = Math.max(due + 1000 / 60, now);
    if (due === now) due += 1000 / 60;
    last = now;
    accepted = true;
    if (pendingSize) resize();
    return dt;
  }
  return {
    canvas, camera, world, resize, begin, prepare,
    get needsResize() { return pendingSize; },
    rest() { stopped = true; last = due = 0; calm?.rest(); },
    wake() { stopped = false; calm?.wake(); },
    draw(time: number, look: Look, lid = 0) {
      if (disposed || document.hidden) return;
      frames++;
      camera.position.set(look.x, look.y, look.z);
      camera.rotation.set(look.pitch, look.yaw, look.roll, 'YXZ');
      camera.fov = look.fov;
      camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      if (room && view && renderer && calm) {
        room.cloth.uniforms.eye.value.copy(camera.position);
        const c = Math.cos(look.pitch);
        room.cloth.uniforms.ahead.value.set(-Math.sin(look.yaw) * c, -Math.cos(look.yaw) * c);
        view.time.value = time; view.focus.value = look.focus;
        view.soft.value = look.soft; view.lids.value = lid; view.halo.value = .1;
        renderer.info.reset();
        try {
          view.draw(room.scene, calm.spare);
          if (shaderError) throw new Error(shaderError);
          if (accepted) calm.end();
        } catch (error) { fallback(error); }
      }
      accepted = false;
      if (paper) sketch(paper, camera, world, shot, time);
    },
    stats: () => ({
      ...renderer?.info.render, frames, waiting: prepared === undefined, width: canvas.width, height: canvas.height,
      programs: renderer?.info.programs?.length, prepared, spare: calm?.spare, sketch: !!paper,
    }),
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeGL(); paper?.remove(); canvas.remove();
    },
  };
}
