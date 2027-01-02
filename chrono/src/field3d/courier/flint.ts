import { Vector3, type PerspectiveCamera } from 'three';
import type { Guide } from './guide';

// Endpoints of the grounded field-musket in camp.ts, in screen pixels.
// Its portrait projection is offscreen. It is also reachable from «В лагере».
function ground(camera: PerspectiveCamera, along: number) {
  const p = new Vector3(1.91+along*Math.cos(.91),.05,.57-along*Math.sin(.91)).project(camera);
  return p.set((1+p.x)*innerWidth*.5,(1-p.y)*innerHeight*.5,p.z);
}

export function flint(host: HTMLElement, canvas: HTMLCanvasElement, camera: PerspectiveCamera,
    guide: () => Guide, hold: (on: boolean) => void, signal: AbortSignal, free: () => boolean = () => false) {
  let opened = false, closeView: (()=>void) | undefined;
  function open(afterClose?: () => void) {
    if (signal.aborted || opened) return false;
    const previous = document.activeElement;
    opened = canvas.inert = true;
    hold(true);
    const close = () => {
      if (!opened || signal.aborted) return;
      closeView = undefined;
      opened = canvas.inert = false;
      if (afterClose) afterClose();
      else hold(false);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({preventScroll:true});
    };
    closeView = close;
    void import('./flintView').then(({ inspect }) => {
      if (!signal.aborted && closeView === close) closeView = inspect(host, close, signal);
    }).catch(error => {
      console.error('Гонец · показ ружья', error);
      if (closeView === close) close();
    });
    return true;
  }
  // This capture runs before the ride's pause sheet and shortcut handler,
  // including the brief interval in which the separate viewer is loading.
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!opened) {
      const g=guide();
      if (e.code !== 'KeyG' || e.repeat || !free() || canvas.inert || g.ending || g.speaking ||
          g.journey.watch.holding || g.journey.ride.water.holding) return;
      open();
    }
    e.stopImmediatePropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!e.repeat) closeView?.();
    }
  }, { capture: true, signal });
  function hit(x: number, y: number) {
    if (guide().started || opened) return false;
    const a = ground(camera, -.73), b = ground(camera, .73);
    if (Math.abs(a.z)>1 || Math.abs(b.z)>1) return false;
    const dx = b.x-a.x, dy = b.y-a.y;
    const t = Math.min(1,Math.max(0,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));
    return Math.hypot(x-a.x-t*dx,y-a.y-t*dy) <= Math.max(22,.028*innerHeight) && open();
  }
  return { open, hit };
}
