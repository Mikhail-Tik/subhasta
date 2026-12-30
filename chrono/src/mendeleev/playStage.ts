import * as T from 'three';
import { Calm, CALM_PIXELS_4X, calmRatio } from '../field3d/shared/calm';
import { dream, type ActionView } from './dream';
import { paperDesk, sketch } from './guardSketch';
import type { Look } from './hours';
import { lens } from './lens';
import { opening } from './load';
import handUrl from './hand.bin?url&no-inline';
import skinUrl from './hand-skin.webp?url&no-inline';
import normalUrl from './hand-normal.webp?url&no-inline';
import roomUrl from './sleeper.webp?url&no-inline';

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
  let pending:Awaited<ReturnType<typeof opening>>|undefined;
  let loading=false;
  const wait=document.createElement('span');
  wait.className='mp-busy';wait.textContent='Готовим следующую пробу…';
  wait.hidden=true;root.append(wait);
  let frames=0;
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
    pending=undefined;loading=false;wait.hidden=true;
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
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (paper) {
      const ratio = calmRatio(w, h, devicePixelRatio, CALM_PIXELS_4X);
      paper.width = canvas.width = Math.floor(w * ratio);
      paper.height = canvas.height = Math.floor(h * ratio);
    } else if (renderer && calm && room && view) {
      renderer.setDrawingBufferSize(w, h, calm.ratio(w, h));
      view.resize(canvas.width, canvas.height);
      room.tall.value = canvas.height;
    }
  }
  async function prepare(){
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
      // Includes materials that first appeared in the second load.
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
    const links = [handUrl, skinUrl, normalUrl, roomUrl].map(href => {
      const link = document.createElement('link');
      link.rel = 'preload'; link.as = href === handUrl ? 'fetch' : 'image'; link.crossOrigin = 'anonymous';
      link.href = href; document.head.append(link);
      return link;
    });
    try { pending=await opening(signal);room=await dream(renderer,pending.first,true); }
    finally { for (const link of links) link.remove(); }
    signal.throwIfAborted();
    calm = new Calm(gl, { resize, pixels: CALM_PIXELS_4X, signal });
    resize();
    await prepare();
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
  function restOfTable(){
    if(!pending||loading||disposed||!room)return;
    const batch=pending;
    loading=true;
    void batch.later().then(async more=>{
      if(!room||!renderer||!view||disposed||signal.aborted)return;
      if(more.length){
        room.complete(more);
        await prepare();
      }
      pending=undefined;loading=false;
      if(!wait.hidden&&!signal.aborted){wait.hidden=true;changed()}
    }).catch(error=>{
      if(!signal.aborted&&!disposed){fallback(error);changed()}
    });
  }
  const prepared = Math.round(performance.now() - started);
  addEventListener('resize', () => {
    pendingSize = true;
    if (document.hidden) return;
    if (!stopped) resize();
    changed();
  }, { signal });
  canvas.addEventListener('webglcontextlost', () => {
    if (disposed || paper) return;
    fallback('Потеря контекста');
    if (!document.hidden && paper) sketch(paper, camera, world, shot, shot?.clock ?? 0);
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
    canvas, camera, world, resize, begin,
    ready(index:number){
      wait.hidden=!pending||index===0;
      return wait.hidden;
    },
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
          restOfTable();
        } catch (error) { fallback(error); }
      }
      accepted = false;
      if (paper) sketch(paper, camera, world, shot, time);
    },
    stats: () => ({
      ...renderer?.info.render, frames, waiting:!!pending, width: canvas.width, height: canvas.height,
      programs: renderer?.info.programs?.length, prepared, spare: calm?.spare, sketch: !!paper,
    }),
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeGL(); paper?.remove(); canvas.remove();
    },
  };
}
