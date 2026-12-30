import * as T from 'three';
import { gaze } from './gaze';
import { ease } from './route';

type XYZ=[number,number,number];
export const ports:XYZ[]=[[438,42,-998],[-239,-490,-920],[-619,410,526]];
export type Mode='film'|'seat'|'inside';
export type Pose={x:number,y:number,z:number,yaw:number,pitch:number,fov:number};
export type Eye=Pose & {free:boolean,mirror:number,back:number,depart?:number};
const V=T.Vector3,clamp=T.MathUtils.clamp;
const axes=ports.map(v=>new V(...v).normalize());
// Coordinates are millimetres in the optical frame of the existing chair.
// Keep a standoff in front of each pane; reserve the full latch travel.
const limits=[895,860,734];
const obstacles=[
  [-345,-986,-184,345,-96,413],  // back, armrests, torso
  [-247,-323,97,247,199,370],    // upper headrest
  [-255,-955,-692,255,-442,-65], // shins and seat pan
  [-685,-274,-1260,-20,241,-721], // dashboard and bank
  [11,-420,-625,141,-73,-445],  // grip
  [-429,-411,-561,-179,-167,-93],[179,-411,-561,429,-167,-93],
  [490,-582,-638,1048,161,-88], // stowage
  [-1200,-630,-779,-587,204,-116], // radio
  [-350,-700,-376,350,-422,-52],
  [-448,-592,-643,-298,-282,-234],[298,-592,-643,448,-282,-234],
  [-78,-590,670,625,148,1120],
  [343,-637,617,570,368,850],[-570,-637,617,-343,368,850],
  [-980,-1230,-940,982,-701,881],
];
export function clearance(p:T.Vector3) {
  let d=Math.min(985-p.length(),p.distanceTo(new V(0,-3,15))-228);
  for(let i=0;i<3;i++)d=Math.min(d,limits[i]-axes[i].dot(p));
  for(const [x,y,z,X,Y,Z] of obstacles)d=Math.min(d,Math.max(x-p.x,p.x-X,y-p.y,p.y-Y,z-p.z,p.z-Z));
  return d;
}
export function pose(p:XYZ,a:XYZ,fov:number):Pose{
  const [x,y,z]=p,dx=a[0]-x,dy=a[1]-y,dz=a[2]-z;
  return {x,y,z,yaw:Math.atan2(dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz)),fov};
}
export const seat=pose([0,0,0],[0,0,-900],48);
export const hub=pose([0,68,-318],[0,-80,-900],65);
export const nearGlass=pose([178,19,-246],ports[0],19);
export const reflection=pose([-20,-4,-40],[-74,-95,-320],24);
export const lookBack=pose([-90,39,19],ports[2],57);
export const docks=[
  pose([346,31,-765],ports[0],53),
  pose([-297,-365,-711],ports[1],61),
  pose([-437,282,363],ports[2],56),
  pose([-492,208,-490],[0,-133,0],63),
  pose([60,95,-369],[-290,0,-880],57),
  pose([132,32,-440],[695,-156,-393],60),
  pose([-161,77,-455],[-822,-125,-370],60),
  pose([413,327,155],[24,-202,83],72),
];
const paths=[hub,...docks,pose([-330,62,-586],ports[1],67),pose([-500,307,-110],ports[2],71),
  pose([0,425,-38],[0,0,-600],60),pose([490,353,-188],[0,0,0],69),
  pose([430,110,512],[0,0,0],69),pose([-444,177,448],[0,0,0],69),
  pose([46,242,475],[0,0,0],61),pose([-370,-316,-654],ports[1],65),
  pose([165,295,-666],ports[0],58),pose([-495,300,-535],ports[2],70)];
export const position=(q:Pose)=>new V(q.x,q.y,q.z);
const distance=(a:Pose,b:Pose)=>position(a).distanceTo(b);
export function blend(a:Pose,b:Pose,u:number):Pose{
  const lerp=(k:keyof Pose)=>T.MathUtils.lerp(a[k],b[k],u);
  const dy=b.yaw-a.yaw;
  return {x:lerp('x'),y:lerp('y'),z:lerp('z'),yaw:a.yaw+Math.atan2(Math.sin(dy),Math.cos(dy))*u,pitch:lerp('pitch'),fov:lerp('fov')};
}
// Clearance is a 1-Lipschitz lower bound. March no further than the
// clearance, so even a long frame cannot take a shortcut through a solid.
export function clearLine(a:Pose,b:Pose){
  const span=distance(a,b),p=position(a),v=position(b).sub(p).normalize();
  for(let u=0;u<span;){
    const margin=clearance(p);
    if(margin<.1)return false;
    const step=Math.min(span-u,margin);
    p.addScaledVector(v,step);u+=step;
  }
  return clearance(p)>=.1;
}
// Find the shortest visible chain of waypoints around the helmet and seat.
export function passage(start:Pose,end:Pose):Pose[]{
  if(clearLine(start,end))return [start,end];
  const nodes=[start,end,...paths],cost=nodes.map(()=>Infinity),prev:number[]=[],closed=new Set<number>();
  cost[0]=0;
  for(;;){
    let i=-1;
    for(let j=0;j<nodes.length;j++)if(!closed.has(j)&&cost[j]<(i<0?Infinity:cost[i]))i=j;
    if(i<0)return [];
    if(i===1)break;
    closed.add(i);
    for(let j=0;j<nodes.length;j++)if(!closed.has(j)){
      const d=cost[i]+distance(nodes[i],nodes[j]);
      if(d<cost[j]&&clearLine(nodes[i],nodes[j])){cost[j]=d;prev[j]=i;}
    }
  }
  const out:Pose[]=[];
  for(let i=1;i!==undefined;i=prev[i])out.unshift(nodes[i]);
  return out;
}
export const keys=['KeyW','KeyS','KeyA','KeyD','KeyR','KeyF','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
export class Freedom {
  mode:Mode='film';
  at={...seat};
  held=new Set<string>();
  velocity=new V();
  mirror=0;
  back=0;
  raised=false;
  rear=false;
  private path:Pose[]=[];
  private age=0;
  private duration=0;
  private old={...seat};
  private entry=false;

  get busy(){return this.path.length>0||this.held.size>0||this.velocity.lengthSq()>.5||this.raised!==!!this.mirror||this.mirror>0&&this.mirror<1||this.back>0&&this.back<1||this.rear!==!!this.back;}
  get eye():Eye|undefined{
    if(this.mode==='film')return;
    return {...this.at,mirror:this.mirror,back:this.back,free:this.mode==='inside'&&!this.entry,
      depart:this.mode==='inside'?(this.entry?ease(this.age,0,this.duration):1):0};
  }
  reset(){
    this.at={...seat};this.mode='film';this.path=[];this.held.clear();
    this.velocity.setScalar(0);this.raised=this.rear=this.entry=false;this.mirror=this.back=0;
  }
  take(s:number,sight:number){
    if(this.mode!=='film')return;
    const [x,y,z,f]=gaze(s,sight);
    this.at=pose([0,0,0],[x,y,z],f);
    this.mode='seat';
  }
  private move(chain:Pose[],time:number){
    this.old={...this.at};this.velocity.setScalar(0);this.path=chain;this.duration=time;this.age=0;
  }
  board(){
    this.reset();this.mode='seat';this.at={...seat};
  }
  inspect(){
    if(this.mode==='inside')return;
    this.raised=false;this.rear=true;this.mode='inside';this.entry=true;this.held.clear();
    this.move([hub],.82);
  }
  focus(i:number){
    if(this.mode==='inside'){
      const start=this.entry?hub:this.at;
      const chain=passage(start,docks[i]);
      if(!chain.length)return false;
      if(i===2)this.rear=true;
      this.move(this.entry?chain:chain.slice(1),1.55);
    }else{
      this.mode='seat';this.raised=false;
      if(i===2)this.rear=true;
      this.move([[nearGlass,pose([-104,-72,-128],ports[1],29),lookBack][i]??seat],.98);
    }
    return true;
  }
  lift(){
    if(this.mode==='inside')this.board();
    this.mode='seat';this.raised=!this.raised;
    this.move([this.raised?reflection:seat],1.12);
  }
  private cancel(){
    if(!this.entry)this.path=[];
  }
  turn(dx:number,dy:number){
    this.cancel();
    if(this.entry)return;
    const f=this.at.fov/45;
    this.at.yaw+=dx*f;this.at.pitch=clamp(this.at.pitch+dy*f,-1.39,1.39);
    if(this.mode==='seat')this.at.yaw=clamp(this.at.yaw,-2.66,2.66);
  }
  thrust(x:number,y:number,z:number){
    if(this.entry)return;
    this.cancel();
    const {yaw:a,pitch:b}=this.at;
    this.velocity.x+=x*Math.cos(a)+z*Math.sin(a)*Math.cos(b);
    this.velocity.y+=y+z*Math.sin(b);
    this.velocity.z+=x*Math.sin(a)-z*Math.cos(a)*Math.cos(b);
    this.velocity.clampLength(0,this.mode==='seat'?310:490);
  }
  zoom(factor:number){
    this.at.fov=clamp(this.at.fov*factor,11,86);
  }
  advance(dt:number){
    if(this.mode==='film')return;
    dt=Math.min(dt,.2);
    const slew=(n:number,on:boolean)=>clamp(n+(on?1:-1)*dt*1.48,0,1);
    this.mirror=slew(this.mirror,this.raised);
    this.back=slew(this.back,this.rear);
    const key=(k:string)=>Number(this.held.has(k));
    if(this.held.size){
      this.turn((key('ArrowRight')-key('ArrowLeft'))*dt,(key('ArrowUp')-key('ArrowDown'))*dt);
      this.thrust((key('KeyD')-key('KeyA'))*dt*1140,(key('KeyR')-key('KeyF'))*dt*1140,(key('KeyW')-key('KeyS'))*dt*1140);
    }
    if(this.path.length){
      this.age+=dt;
      this.at=blend(this.old,this.path[0],ease(this.age,0,this.duration));
      if(this.age>=this.duration){
        this.entry=false;this.old={...this.at};this.path.shift();this.age=0;this.duration=1.48;
      }
      return;
    }
    const v=this.velocity;
    if(v.lengthSq()<.5)return;
    // Soft stop in the last 7 cm. A tangential component can still slide.
    const p=position(this.at),free=this.mode==='inside';
    const scale=free?clamp(clearance(p)/70,.16,1):1;
    for(const k of ['x','y','z'] as const){
      const q=p.clone();q[k]+=v[k]*dt*scale;
      if(free){
        if(clearance(q)<1||!clearLine(this.at,{...this.at,[k]:q[k]})){v[k]=0;continue;}
      }else{
        q.x=clamp(q.x,-218,218);q.y=clamp(q.y,-136,158);q.z=clamp(q.z,-285,71);
      }
      this.at[k]=p[k]=q[k];
    }
    v.multiplyScalar(Math.exp(-dt*(free?2.13:3.87)));
  }
}
