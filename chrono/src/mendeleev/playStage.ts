import * as T from 'three';
import { Calm, CALM_PIXELS_4X } from '../field3d/shared/calm';
import { dream } from './dream';
import { type Look } from './hours';
import { lens } from './lens';
import { portions } from './load';

export type Stage = Awaited<ReturnType<typeof playStage>>;

export async function playStage(root: HTMLElement, signal: AbortSignal, changed: () => void) {
  const renderer = new T.WebGLRenderer({ antialias:false, powerPreference:'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.className = 'mp-world';
  canvas.setAttribute('aria-label', 'Зелёное сукно, капля воды, кусочки веществ и склянки.');
  const camera = new T.PerspectiveCamera(42, 16 / 9, .06, 60);
  const view = lens(renderer, camera, true);
  const world = await dream(renderer, await portions(), true);
  const calm = new Calm(renderer.getContext() as WebGL2RenderingContext, { resize, pixels:CALM_PIXELS_4X, signal });
  function resize() {
    const w = Math.max(1,root.clientWidth), h = Math.max(1,root.clientHeight);
    renderer.setDrawingBufferSize(w,h,calm.ratio(w,h));
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    view.resize(canvas.width,canvas.height);
    world.tall.value=canvas.height;
  }
  resize();
  addEventListener('resize',()=>{resize(); changed()},{signal});
  root.prepend(canvas);
  return {
    canvas, camera, world, resize,
    begin:(now:number)=>calm.begin(now),
    rest:()=>calm.rest(), wake:()=>calm.wake(),
    draw(time:number,look:Look,lid=0) {
      camera.position.set(look.x,look.y,look.z);
      camera.rotation.set(look.pitch,look.yaw,look.roll,'YXZ');
      camera.fov=look.fov;
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
      world.cloth.uniforms.eye.value.copy(camera.position);
      const c=Math.cos(look.pitch);
      world.cloth.uniforms.ahead.value.set(-Math.sin(look.yaw)*c,-Math.cos(look.yaw)*c);
      view.time.value=time;view.focus.value=look.focus;
      view.soft.value=look.soft;view.lids.value=lid;view.halo.value=.1;
      renderer.info.autoReset=false;
      renderer.info.reset();
      view.draw(world.scene);
      calm.end();
    },
    stats:()=>({ ...renderer.info.render, width:canvas.width, height:canvas.height }),
    dispose(){calm.dispose(); world.dispose(); view.dispose(); renderer.dispose(); canvas.remove();}
  };
}
