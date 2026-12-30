import * as T from 'three';
import { clamp, lerp, smoothstep, smoother, EARTH_KM as R } from '../core/math';
import { type Light, V, quarter, moonRay } from './light';
import { planet } from './orbit';
import { prepare } from './motor';
import { station, cabin } from './station';
import { circle } from './motion';
import { legSeconds, liftTime, pitch, stationTime, swing } from './path';
import { riseDuration, type State } from './journey';

const mixDiagram=(k:number)=>smoothstep(.1,.78,k);
const TAU=Math.PI*2;
const turning=circle(400);
const panorama=new V(0,100,0);
const speedList=[0,0,0,0,0,0,0];
const blend=(t:number,span:number)=>smoother(clamp(t/span));

// The climb is an imagined change of scale. Start the measured trajectory
// only when the camera reaches the release point, tangent at h=100 km.
export function climb(cam:T.PerspectiveCamera,dt:number,side:number){
  const u=clamp(dt/liftTime);
  const h=1.67+99998.33*(Math.exp(10*u)-1)/(Math.exp(10)-1);
  const towards=1-smoothstep(48000,100000,h);
  const follow=smoothstep(0,2.4,dt);
  cam.position.set(.17*side*(h-1.67)*towards,h,-(h-1.67)*.42*towards);
  const angle=.5+.24*smoothstep(20,560,h)-.49*smoothstep(720,28000,h);
  cam.rotation.set(lerp(pitch,-angle,follow),0,.078*Math.sin(u*TAU)*follow);
  cam.fov=49+8*smoothstep(1,8,dt)-4*smoothstep(8,18,dt);
  cam.near=Math.max(.017,h*.001);cam.far=Math.max(2800,h*30);
  return h;
}
export async function skyway(r:T.WebGLRenderer,l:Light,garden:T.Scene,cam:T.PerspectiveCamera,front:T.Scene,lens:T.PerspectiveCamera){
  const [globe,luna]=await Promise.all([planet(r,l,true),quarter()]);
  luna.moon.visible=false;garden.add(luna.moon);
  luna.soft.value=0;
  const {scene,camera,head,air}=globe;
  const stationView=new T.Scene(),port=cabin(false),iss=station(),sun=new T.DirectionalLight(0xfff5db,3.2);
  const outside=new T.PerspectiveCamera(45,1,.5,3000);
  sun.position.set(4,6,3);
  stationView.add(iss,sun,new T.HemisphereLight(0xdbeaff,0x658db2,1.73));
  port.room.visible=false;front.add(port.room);
  const local=new T.PerspectiveCamera();
  await prepare(r,[scene,camera],[stationView,outside],[front,lens],[garden,cam]);
  port.room.visible=false;
  function moon(eye:T.PerspectiveCamera,night:number){
    luna.moon.position.copy(eye.position).addScaledVector(moonRay,350);
    luna.moon.quaternion.copy(eye.quaternion);
    luna.daylight.value=1-night;
    luna.moon.scale.setScalar(.008889*350*(1+5*night));
  }
  const focus=new V();
  function draw(u:State,h:number,night:number) {
    const {stage,velocity,age}=u;
    const dt=stage==='cast'?age-swing-riseDuration(u):0;
    const launch=stage==='cast'&&velocity>=0;
    const early=launch&&dt<0&&!u.high;
    const stationShot=stage==='station'||stage==='cabin'||stage==='drift'||(stage==='night'&&night===0);
    const around=stage==='catch'||stage==='lost'||stage==='caught';
    const orbital=launch&&dt>=0;
    const above=!early&&(stage==='miss'||orbital||around||stationShot||(u.high&&(stage==='aim'||launch)));
    const show=above||h>15000;
    const zoom=stage==='station'?age:stage==='night'?stationTime+age:stationTime;
    port.room.visible=stationShot&&zoom>stationTime-3;
    if(!show)return;
    local.aspect=cam.aspect;
    local.up.set(0,1,0);
    let id=-1,frac=0,height=100,diagram=0;
    const under=orbital||stage==='miss';
    if(!above){
      local.position.copy(cam.position).multiplyScalar(.001);
      local.quaternion.copy(cam.quaternion);local.fov=cam.fov;height=h/1000;
    }else if(stationShot){
      // Reset to the station's orbit. Equal velocity on this new orbit,
      // never a rendezvous between the 100 and 400 km paths.
      const step=stage==='station'?blend(zoom,4):1;
      const seconds=u.stationClock;
      const a=seconds*TAU*12/turning.period;
      local.position.set(0,lerp(100,turning.radius*Math.cos(a)-R,step),-turning.radius*Math.sin(a)*step);
      const q=local.position.clone().add(new V(0,R,0)).normalize();
      const x=new V(1,0,0),along=new V(0,-Math.sin(a),-Math.cos(a));
      const direction=along.multiplyScalar(-1).addScaledVector(q,-.25-.11*step).addScaledVector(x,.16*step);
      local.up.copy(q);local.lookAt(focus.copy(local.position).add(direction));local.rotateZ(.15*step);
      local.fov=53;height=100+300*step;
    }else{
      const duration=legSeconds[velocity]||1;
      if(under){id=velocity;frac=stage==='miss'?1:clamp(dt/duration);}
      const inbound=around||id===5&&frac>.5;
      const k=under?Math.min(smoothstep(0,.31,frac),id===5?1-smoothstep(.69,1,frac):1):0;
      const wide=1.06/Math.min(1.06,Math.max(.35,cam.aspect));
      diagram=mixDiagram(k);
      const distance=(id===6?59500:52200)*wide;
      const a=(u.lookX*.13+(id>=0?u.side*.048:0))*k;
      local.position.copy(panorama);
      local.position.x=distance*k*k*Math.cos(a);
      local.position.z=distance*k*k*Math.sin(a);
      local.position.y+=Math.sin(k*Math.PI)*3400-6471*k*k+u.lookY*2000*k;
      const ahead=inbound?1:-1;
      focus.set(0,100-1328*(1-k)-6471*k,5200*(1-k)*ahead);
      local.lookAt(focus);
      local.fov=lerp(53,id===6?33:18.8,k*k);
      if(!k){local.rotateY(.37*u.lookX);local.rotateX(.18*u.lookY);}
      height=Math.max(100,Math.hypot(local.position.x,local.position.y+R,local.position.z)-R);
    }
    globe.pose(local,height,id>=0?1:0,speedList,id,frac,0,diagram);
    globe.peak.visible=false;
    // At the very start and return the apple is near enough for the actual model.
    if(id>=0)head.visible=frac>.032&&(id!==5||frac<.97)&&frac<1;
    air.group.visible=above||h>15500;
    r.render(scene,camera);r.clearDepth();
    if(stationShot){
      const close=smoothstep(0,stationTime-2.5,zoom);
      outside.aspect=cam.aspect;outside.fov=45;outside.updateProjectionMatrix();
      iss.position.set(lerp(-145,0,close),lerp(12,0,close),-lerp(670,Math.max(108,168/outside.aspect),close));
      iss.rotation.set(.34+close*.14,-.64+close*.53,-.29+close*.16);
      iss.rotateY(u.lookX*.46);iss.rotateX(u.lookY*.28);
      if(zoom<stationTime-.48){
        const enter=smoothstep(stationTime-3,stationTime-.48,zoom);
        iss.position.y+=enter*126;
        r.render(stationView,outside);r.clearDepth();
      }
      const gate=smoothstep(stationTime-3,stationTime-.3,zoom);
      port.room.position.z=(1-gate)*.66;
    }
  }
  function marker(u:State){
    if(u.stage==='station')return iss.position.clone().project(outside);
    if(head.visible)return head.position.clone().project(camera);
    const end=globe.trails.find(o=>o instanceof T.Sprite&&o.visible);
    return end?end.position.clone().project(camera):null;
  }
  return {draw,moon,port,globe,luna,marker};
}
export type Skyway=Awaited<ReturnType<typeof skyway>>;
