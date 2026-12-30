import * as T from 'three';
import { clamp, lerp, EARTH_KM as R, smoothstep as mix } from '../core/math';
import { course, type Point } from './course';
import { flightTime, type State, wide } from './journey';
import { polar } from './orbit';
import { V } from './light';

const samples=480, tau=2*Math.PI;
const magnify=(p:Point)=>{
  const radius=Math.hypot(p.x,p.y);
  // Enlarge only the gap to the ground. Monotone even for an escape.
  return R+(radius-R)+480*(1-Math.exp(-Math.max(0,radius-R)/96));
};

export function courses(scene:T.Scene,head:T.Sprite){
  function ribbon(colour:number){
    const geo=new T.BufferGeometry();
    const pos=new T.BufferAttribute(new Float32Array(6*(samples+1)),3);
    geo.setAttribute('position',pos);
    const index:number[]=[];
    for(let i=0;i<samples*2;i+=2)index.push(i,i+1,i+2,i+2,i+1,i+3);
    geo.setIndex(index);
    const line=new T.Mesh(geo,new T.MeshBasicMaterial({color:colour,side:T.DoubleSide,transparent:true,depthWrite:false}));
    line.material.forceSinglePass=true;
    line.frustumCulled=false;line.visible=false;line.renderOrder=4;scene.add(line);
    const nodes:{direction:T.Vector3;radius:number}[]=[];
    let key=-1,aperture=0;
    function paint(speed:number,f:number,alpha:number,range=4){
      line.visible=alpha>0&&speed>0;
      if(!line.visible)return;
      const track=course(speed);
      if(speed!==key){
        key=speed;aperture=0;nodes.length=0;
        for(let i=0;i<=samples;i++){
          const p=track.at(i/samples);
          nodes.push({direction:polar(p.x,p.y).normalize(),radius:magnify(p)/R});
        }
      }
      if(range!==aperture){
        aperture=range;
        const correction=range/Math.sqrt(range*range-1);
        const width=.00167*range;
        for(let i=0;i<=samples;i++){
          const {direction:w,radius}=nodes[i];
          const r=correction*radius;
          for(const j of [0,1]){
            const edge=r+(j-.5)*2*width;
            pos.setXYZ(2*i+j,w.x*edge,w.y*edge,w.z*edge);
          }
        }
        pos.needsUpdate=true;
      }
      geo.setDrawRange(0,6*Math.floor(samples*clamp(f)));
      line.material.opacity=alpha;
    }
    return paint;
  }
  const path=ribbon(0xffd176),ghost=ribbon(0x9fdcff);
  const zero=new V(0,-R,0),right=new V(1,0,0),up=new V(),along=new V(),eye=new V(),target=new V();
  function follow(cam:T.PerspectiveCamera,u:State) {
    const t=flightTime(u),track=course(u.speed),f=clamp(t/track.length),p=track.at(f);
    if(t>track.length&&track.result!=='orbit'){
      // With a manually closed map the observer sees the return.
      // Sweep around the limb, never through the interior.
      const back=u.mapStart<0?1:mix(0,1.6,t-track.length);
      const bearing=(1-back)*Math.atan2(p.y,p.x);
      const radius=lerp(Math.hypot(p.x,p.y),R+100,back);
      p.x=radius*Math.cos(bearing);p.y=radius*Math.sin(bearing);
    }
    const radius=Math.hypot(p.x,p.y);
    const angle=Math.atan2(p.y,p.x)+(p.y<0?tau:0);
    const k=wide(u),height=Math.max(0,radius-R);
    // Track the actual radius vector. Only the observer is held a little
    // above the ground on impact. View rotation is around the moving apple.
    up.set(0,p.x/radius,-p.y/radius);
    along.set(0,-p.y/radius,-p.x/radius);
    const reset=track.result==='orbit'?1:1-mix(track.length,track.length+1.55,t);
    const yaw=u.lookX*1.68*reset;
    // From a high ellipse the limb may be almost straight below us.
    // Set the unattended gaze first, then allow a free tilt either way.
    const horizon=Math.acos(R/(R+height));
    const pitch=Math.min(Math.PI/2-.002,Math.max(.25+(.11+.23*mix(140,3000,height))*mix(0,1.2,t)*reset,horizon+.13));

    const dir=along.clone().multiplyScalar(Math.cos(yaw)).addScaledVector(right,Math.sin(yaw));
    dir.multiplyScalar(Math.cos(pitch)).addScaledVector(up,-Math.sin(pitch));
    eye.copy(zero).addScaledVector(up,R+Math.max(14,height));
    target.copy(eye).addScaledVector(dir,240);
    // Pull out to a side view along a curved path, never through the Earth.
    if(k>0){
      const scale=1/Math.min(1,Math.max(.33,cam.aspect*.92));
      const span=Math.min(1.e9,Math.max(track.extent+460,R*1.33));
      const range=span*2.83*scale;
      const axis=right.clone().applyAxisAngle(new V(0,1,0),u.lookX*.4);
      const center=zero.clone().addScaledVector(new V(0,1,0),-.42*(span-R*1.33));
      const e=mix(.25,1,k);
      eye.lerp(center,e).addScaledVector(axis,range*k*k);
      eye.addScaledVector(up,1580*k*(1-k));
      // Interpolate unit directions, not targets a few metres and
      // several planetary radii away. Keep the limb in view on the way in.
      const toward=zero.clone().lerp(center,mix(.45,1,k)).sub(eye).normalize();
      target.copy(eye).add(dir.lerp(toward,mix(0,.36,k)));
      const roll=angle>Math.PI?angle-tau:angle;
      // Avoid a roll discontinuity when crossing the far side.
      const corrected=f>.5?angle-tau:angle;
      const theta=(track.result==='orbit'?corrected:roll)*(1-mix(.1,.75,k));
      up.set(0,Math.cos(theta),-Math.sin(theta));
    }
    cam.position.copy(eye);cam.up.copy(up);cam.lookAt(target);
    cam.rotateX(u.lookY*.56*(1-k)*reset);
    cam.fov=lerp(53,49,k);
    return Math.max(1,eye.distanceTo(zero)-R);
  }
  function paint(u:State,camera:T.PerspectiveCamera){
    const k=wide(u),alpha=mix(.12,.72,k);
    if(!alpha){path(0,0,0);ghost(0,0,0);return;}
    const track=course(u.speed),frac=clamp(flightTime(u)/track.length);
    const range=Math.max(3.76,camera.position.length());
    path(u.speed,frac,alpha,range);ghost(u.previousSpeed,1,alpha*.81,range);
    const point=track.at(frac);
    head.position.copy(polar(point.x,point.y)).setLength(magnify(point)*range/(R*Math.sqrt(range*range-1)));
    head.visible=true;head.material.opacity=mix(.06,.25,k);
    head.scale.setScalar(head.position.distanceTo(camera.position)*Math.tan(camera.fov*Math.PI/360)*.17);
    head.renderOrder=6;
  }
  return {follow,paint};
}
