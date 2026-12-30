import { clamp, lerp, smoothstep, smoother } from '../core/math';
import { course, speedFor } from './course';
import { Vector3 as V } from 'three';

export const home=new V(0,1.67,0), pitch=.082;
export const swing=.39;
export const launchPoint=new V(.035,.011,-.448).applyAxisAngle(new V(1,0,0),pitch).add(home);

// The walking lawn overlies the first cells. Beyond it sample the same two
// triangles per cell as countryside(), including the diagonal through a,c.
export function ground(x:number,z:number) {
  if(z>=-29)return 0;
  const height=(a:number,b:number)=>{
    const d=Math.hypot(a,b);
    return d<29?-.09:Math.min(1,(d-29)/110)*(5*Math.sin(.024*a-.013*b)+3*Math.cos(b*.047)+d*.055)-.12;
  };
  function cell(q:number){
    const i=Math.floor(Math.sign(q)*(Math.sqrt(25+2.4*Math.abs(q))-5)/1.2);
    const f=(k:number)=>k*(5+Math.abs(k)*.6);
    const a=f(i),b=f(i+1);
    return [a,b,(q-a)/(b-a)];
  }
  const [a,b,u]=cell(x),[c,d,v]=cell(z);
  return height(a,c)*(1-Math.max(u,v))+height(b,d)*Math.min(u,v)+(u>v?height(b,c)*(u-v):height(a,d)*(v-u));
}

export const stepName=['В руке','За ограду','Через поле','За горизонт','Обратный путь','Поймать','МКС','Внутри МКС','Грузовик','Ночь'];
export const liftTime=18, returnTime=6, stationTime=13, nightTime=11;
// The value here describes the outcome only. The actual trajectory always
// uses the full, unrounded release speed, also on subsequent attempts.
export function strength(turn:number,power:number){
  if(turn<3||turn===3&&power<.26)return -1;
  const path=course(speedFor(power));
  return path.result==='land'?4:path.result==='orbit'?5:6;
}
export const nextTurn=(turn:number,range:number)=>turn===0?1:turn===1?(range>14?2:1):range>30?3:2;
export function toss(turn:number,power:number,bearing:number){
  const push=clamp(power,0,1.55),side=clamp(bearing,-1,1);
  // Same swing, same range on every visit. The interruption in the range
  // is physical: a short shot can strike the hedge, or graze its top.
  const full=2.35+52*(1-Math.exp(-1.43*push**2.55));
  const x=full*(.166+side*.065),z=launchPoint.z-full;
  const y=ground(x,z)+.039,g=9.80665;
  const vy=1.51+Math.sqrt(full)*1.35,free=(vy+Math.sqrt(vy*vy+2*g*(launchPoint.y-y)))/g;
  const vx=(x-launchPoint.x)/free,vz=-full/free;
  const wall=(-10.32-launchPoint.z)/vz;
  const top=(vy+Math.sqrt(Math.max(0,vy*vy+2*g*(launchPoint.y-2.92))))/g;
  const sideHit=wall<=free&&wall>=top,clip=!sideHit&&wall<top&&launchPoint.z+vz*top>=-12.84;
  const impact=sideHit?wall:clip?top:Infinity;
  const after=sideHit?-.135:clip?.57:1;
  const yAt=(t:number)=>launchPoint.y+t*(vy-.5*g*t);
  const groundTime=(h:number,v:number)=>(v+Math.sqrt(v*v+2*g*(h-.039)))/g;
  const rebound=sideHit?.61:2.86;
  const time=Number.isFinite(impact)?impact+groundTime(yAt(impact),rebound):free;
  const along=(t:number)=>Math.min(t,impact)+Math.max(0,t-impact)*after;
  const range=-vz*along(time);
  const bounce=.235,roll=.94;
  function at(t:number) {
    t=Math.max(0,t);
    const sec=Math.min(t,time),d=along(sec),s=Math.max(0,t-time);
    const dist=Math.sign(after)*(.87+push*.24)*(1-(1-clamp(s/roll))**2);
    const a=launchPoint.x+vx*d+dist*vx/-vz;
    const b=Math.max(full+(-launchPoint.z)<10.32?-10.32:-Infinity,launchPoint.z+vz*d-dist);
    const h=ground(a,b)+.039;
    if(t<time){
      const fall=t-impact;
      return new V(a,Math.max(h,fall>0?yAt(impact)+fall*(rebound-.5*g*fall):yAt(t)),b);
    }
    return new V(a,h+(s<=bounce?g*.5*s*(bounce-s):0),b);
  }
  function eye(t:number) {
    const p=at(t);
    const k=smoother(clamp(t/(time*.83))),ahead=clamp(t/time);
    const back=Math.min(1.18+range*.038,Math.max(.48,-p.z*.65));
    const eye=home.clone();
    eye.z=lerp(0,p.z+back,smoothstep(0,.58,ahead));
    eye.x=lerp(0,p.x-.58,k);
    eye.y=lerp(home.y,Math.max(ground(eye.x,eye.z)+.35,p.y+.25+.05*back),smoothstep(0,.53,ahead));
    eye.y=Math.max(eye.y,3.22*(1-smoothstep(1.6,4.5,Math.abs(eye.z+11.5))));
    return eye;
  }
  const slow=turn===0?2.65:2.15;
  const length=(time+roll)*slow+1.82;
  function camera(dt:number){
    const back=smoother(clamp((dt-length+1.82)/1.82));
    const p=eye(dt/slow).lerp(home,back);
    p.y+=Math.sin(Math.PI*back)*Math.min(9,range*.25);
    p.y=Math.max(p.y,3.22*(1-smoothstep(1.6,4.5,Math.abs(p.z+11.5))));
    return {p,back};
  }
  return {time,impact,at,camera,range,slow,length,angle:(t:number)=>-4.9*Math.min(time,t)-20*clamp((t-time)/roll)*(2-clamp((t-time)/roll))};
}
export type Toss=ReturnType<typeof toss>;
