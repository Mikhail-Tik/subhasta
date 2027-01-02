// Independent museum views. No other lesson or scene needs to be loaded.
import * as T from 'three';
import { Calm, CALM_PIXELS_4X } from '../../field3d/shared/calm';
import { glaze } from './glaze';
import { type Exhibit, ease, PI } from './tools';
import { ship } from './ship';
import { scales,engine,press } from './machines';
import { letter,crown,compass,scope } from './cabinet';

export const models={ship,scales,press,compass,crown,letter,engine,scope};

export function exhibit(kind:string,material:T.Material):Exhibit {
  return (Object.hasOwn(models,kind)?models[kind as keyof typeof models]:letter)(material);
}

export interface View {
  phase(n:number):void;
  turn(dx:number,dy:number):void;
  zoom(by:number):void;
  reset():void;
  dispose():void;
}

export interface WorkView extends View {
  drive(n:number):void;
  project(x:number,y:number,z:number):[number,number];
}

type Frame={center:T.Vector3;width:number;height:number};
const direction=(yaw:number,pitch:number)=>new T.Vector3(
  Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));

// Fit the actual silhouette, not the largest possible oriented bounding box.
// One framing for each stop. Crossing from a hull to tall rigging gently pulls
// back the camera, while rotating or zooming never changes the framing.
function silhouette(m:Exhibit,stage:number){
  m.pose(stage);
  m.root.updateMatrixWorld(true);
  const center=new T.Box3().setFromObject(m.root).getCenter(new T.Vector3());
  const eye=direction(m.yaw,m.pitch);
  const x=new T.Vector3(0,1,0).cross(eye).normalize(),y=eye.clone().cross(x);
  const point=new T.Vector3();
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
  m.root.traverseVisible(node=>{
    if(!(node instanceof T.Mesh))return;
    const pos=node.geometry.getAttribute('position');
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(node.matrixWorld).sub(center);
      const u=point.dot(x),v=point.dot(y);
      l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);t=Math.max(t,v);
    }
  });
  return {center:center.addScaledVector(x,(r+l)/2).addScaledVector(y,(t+b)/2),width:r-l,height:t-b};
}

export function mount(canvas:HTMLCanvasElement,kind:string,phase:number):WorkView {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl)throw new Error('Для осмотра вещи нужен WebGL 2');
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  renderer.setClearColor(0x000000,0);
  const lens=new T.OrthographicCamera(),scene=new T.Scene(),surface=glaze(),life=new AbortController();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const item=exhibit(kind,surface.material);
  const frames:Frame[]=Array.from({length:4},(_,p)=>silhouette(item,p));
  const sphere=new T.Box3().setFromObject(item.root).getBoundingSphere(new T.Sphere());
  const radius=Math.max(sphere.radius,...frames.map(f=>Math.hypot(f.width,f.height)*.54));
  surface.project(sphere.center,radius*1.02);
  const shadow=new T.Mesh(new T.PlaneGeometry(2,2),surface.ground);
  shadow.rotation.x=-PI/2;
  shadow.position.y=-.012;
  shadow.scale.set(item.footprint[0]*1.64,item.footprint[1]*1.96,1);
  scene.add(shadow,item.root);
  const calm=new Calm(gl,{resize,pixels:CALM_PIXELS_4X,signal:life.signal});
  const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
  const stage=(n:number)=>Number.isFinite(n)?clamp(n,0,3):3;
  let yaw=item.yaw,pitch=item.pitch,zoom=1;
  let value=stage(phase),start=value,end=value,progress=1,dirty=true;
  let af=0,aspect=1,resizeNeeded=true,ready=true;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    resizeNeeded=!(w&&h);
    if(resizeNeeded)return;
    aspect=w/h;
    const ratio=calm.ratio(w,h);
    const width=Math.max(1,Math.floor(w*ratio)),height=Math.max(1,Math.floor(h*ratio));
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
  }
  function frame(){
    const a=Math.floor(value),b=Math.ceil(value),f=ease(0,1,value-a),A=frames[a],B=frames[b];
    const center=A.center.clone().lerp(B.center,f);
    lens.position.copy(direction(yaw,pitch)).multiplyScalar(radius*3).add(center);
    lens.lookAt(center);
    const side=Math.max(lerp(A.height,B.height,f)/.886,lerp(A.width,B.width,f)/(.898*aspect))/(zoom*2);
    lens.top=side;lens.bottom=-side;lens.left=-side*aspect;lens.right=side*aspect;
    lens.near=.25*radius;lens.far=6*radius;
    lens.updateProjectionMatrix();
    if(dirty){
      item.pose(value);
      surface.cast(scene,renderer);dirty=false;
    }
    renderer.render(scene,lens);
  }
  function tick(now:number){
    af=0;
    if(!ready||document.hidden||gl!.isContextLost())return;
    const dt=calm.begin(now);
    if(dt===null){af=requestAnimationFrame(tick);return}
    if(resizeNeeded)resize();
    if(resizeNeeded){calm.rest();return}
    if(progress!==1){
      const length=kind==='engine'?1.18:kind==='ship'?1.15:.92;
      progress=reduced.matches?1:Math.min(1,progress+dt/(length*Math.max(1,Math.abs(end-start)*.6)));
      value=progress===1?end:lerp(start,end,progress);dirty=true;
    }
    frame();calm.end();
    canvas.dataset.rendered='1';
    canvas.dataset.pose=progress<1?'moving':String(value);
    if(progress<1)af=requestAnimationFrame(tick);
    else calm.rest();
  }
  function draw(){
    if(!ready)return;
    calm.wake();
    if(!af)af=requestAnimationFrame(tick);
  }
  const size=()=>{resizeNeeded=true;draw()};
  const observer=new ResizeObserver(size);
  observer.observe(canvas);
  document.addEventListener('visibilitychange',draw,{signal:life.signal});
  canvas.addEventListener('webglcontextrestored',()=>{dirty=true;size()},{signal:life.signal});
  draw();
  return {
    drive(n){
      const target=stage(n);
      if(target===value&&progress===1)return;
      value=start=end=target;progress=1;dirty=true;draw();
    },
    project(x,y,z){
      lens.updateMatrixWorld();
      const v=new T.Vector3(x,y,z).project(lens);
      return [(1+v.x)/2,(1-v.y)/2];
    },
    phase(n:number){
      const q=stage(n);
      if(q===end)return;
      start=value;end=q;progress=0;canvas.dataset.pose='moving';draw();
    },
    turn(dx,dy){
      if(!Number.isFinite(dx+dy))return;
      yaw-=dx;pitch=clamp(pitch+dy,-.35,PI*.482);draw();
    },
    zoom(by){
      if(!(by>0))return;
      zoom=clamp(zoom*by,.67,3.5);draw();
    },
    reset(){yaw=item.yaw;pitch=item.pitch;zoom=1;draw()},
    dispose(){
      if(!ready)return;
      ready=false;cancelAnimationFrame(af);
      observer.disconnect();life.abort();calm.dispose();
      scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});
      surface.dispose();renderer.dispose();
      // The caller supplies a fresh canvas when the lesson changes.
      delete canvas.dataset.pose;delete canvas.dataset.rendered;
      if(!canvas.isConnected)renderer.forceContextLoss();
    },
  };
}
