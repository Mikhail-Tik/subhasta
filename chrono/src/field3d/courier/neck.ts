import * as T from 'three';
import { card } from '../../znat/card';
import { kon } from '../../znat/kon';
import type { Guide } from './guide';

// Test the moving crest and both sides of the neck in world space. Screen
// coordinates alone cannot distinguish a glance sideways from the saddle.
export function neckCard(host:HTMLElement, canvas:HTMLCanvasElement, camera:T.PerspectiveCamera,
    horse:{mesh:T.Mesh;neck:T.Matrix4}, guide:()=>Guide, hold:(on:boolean)=>void, signal:AbortSignal) {
  const ray=new T.Raycaster(), centre=new T.Vector3(), moved=new T.Vector3();
  const wrap=document.createElement('div');
  wrap.className='cg-reading';
  host.append(wrap);
  const panel=card(wrap,{
    open(){hold(true);canvas.inert=true},
    close(){canvas.inert=false;hold(false)},
  });
  // Register before the pause sheet. Escape first goes back one layer.
  addEventListener('keydown',e=>{
    if(panel.shown&&!e.ctrlKey&&!e.metaKey&&!e.altKey)e.stopImmediatePropagation();
  },{capture:true,signal});
  wrap.addEventListener('pointerdown',e=>{if(e.target===wrap)panel.hide()},{signal});
  signal.addEventListener('abort',()=>{panel.dispose();wrap.remove()},{once:true});
  let from=0;
  canvas.addEventListener('pointerdown',e=>{from=e.timeStamp},{signal});
  let duration=0;
  canvas.addEventListener('pointerup',e=>{duration=e.timeStamp-from},{capture:true,signal});
  return (x:number,y:number)=>{
    const g=guide(), j=g.journey;
    if(!g.started||!j.inSaddle||g.ending||g.atWater||j.watch.holding||
      j.ride.encounters.asking||g.stopped||duration>=235)return false;
    ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera);
    for(let i=0;i<=9;i++){
      const t=i/9, radius=.143-.056*t;
      centre.set(.018,1.462+.349*t,-.542-.456*t);
      moved.copy(centre).applyMatrix4(horse.neck);
      centre.lerp(moved,1-T.MathUtils.smoothstep(centre.z,-.91,-.49)).applyMatrix4(horse.mesh.matrixWorld);
      if(ray.ray.distanceSqToPoint(centre)>radius*radius)continue;
      panel.show(kon,canvas);
      return true;
    }
    return false;
  };
}
