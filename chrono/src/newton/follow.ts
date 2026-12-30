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
  const zero=new V(0,-R,0),right=new V(1,0,0),up=new V();
  function follow(cam:T.PerspectiveCamera,u:State) {
    const t=flightTime(u),track=course(u.speed),f=clamp(t/track.length),p=track.at(f);
    const loop=track.result==='orbit',k=wide(u);
    const back=loop?0:mix(0,1.6,t-track.length);
    const reset=loop?1-mix(track.length-.94,track.length,t):1-back;
    const phase=Math.atan2(p.y,p.x)+(loop&&f>.5?tau:0);
    const angle=phase*(1-back);
    const height=lerp(Math.max(14,Math.hypot(p.x,p.y)-R),100,back);
    // Interpolate altitude logarithmically. Travel round the surface only
    // after gaining height, so nearby shorelines don't whip past the eye.
    const span=Math.min(1.e9,Math.max(track.extent+460,R*1.33));
    const range=span*2.83/clamp(cam.aspect*.92,.33,1);
    const h=height*Math.pow((range-R)/height,k);
    const beta=Math.PI*.5*k*k;
    up.set(0,Math.cos(angle),-Math.sin(angle));
    cam.position.copy(zero).addScaledVector(up,(R+h)*Math.cos(beta))
      .addScaledVector(right,(R+h)*Math.sin(beta));
    const offset=.42*(span-R*1.33)*mix(.6,1,k);
    cam.position.y-=offset;
    const tilt=mix(0,1.14,t)*reset;
    const pitch=Math.max(.25+(.11+.23*mix(140,3000,height))*tilt,
      Math.acos(R/(R+h))+.072+.05*tilt);
    // Rotate the local frame to the chart. Use a single branch of the
    // angle throughout a pass, including the far side (phase = pi).
    const bank=angle+Math.PI*.5-(loop?tau:0);
    cam.quaternion.setFromAxisAngle(right,-angle);
    cam.rotateZ(-beta);
    cam.rotateY(-u.lookX*1.68*reset*(1-k));
    cam.rotateX(-lerp(Math.min(Math.PI/2,pitch),Math.PI/2,k)+u.lookY*.56*(1-k)*reset);
    cam.rotateZ(bank*mix(.13,.98,k));
    cam.fov=lerp(53,49,k);
    return Math.max(1,cam.position.distanceTo(zero)-R);
  }
  function paint(u:State,camera:T.PerspectiveCamera){
    const k=wide(u),alpha=mix(.916,.988,k);
    if(k<=.72){path(0,0,0);ghost(0,0,0);return;}
    const track=course(u.speed),frac=clamp(flightTime(u)/track.length);
    const range=Math.max(3.76,camera.position.length());
    path(u.speed,frac,alpha,range);ghost(u.previousSpeed,1,alpha*.81,range);
    const point=track.at(frac);
    head.position.copy(polar(point.x,point.y)).setLength(magnify(point)*range/(R*Math.sqrt(range*range-1)));
    head.visible=true;head.material.opacity=mix(.916,.959,k);
    head.scale.setScalar(head.position.distanceTo(camera.position)*Math.tan(camera.fov*Math.PI/360)*.17);
    head.renderOrder=6;
  }
  return {follow,paint};
}
