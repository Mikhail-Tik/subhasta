import { clamp, lerp, smoothstep, smoother } from '../core/math';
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

export const stepName=['В руке','За ограду','Через поле','За горизонт','Обратный путь','Поймать','МКС','Внутри МКС','Ночь'];
export const liftTime=18, returnTime=6, stationTime=13, nightTime=11;
export const legSeconds=[8,10,11,13,16,26,16];
export function strength(turn:number,power:number){
  if(turn<3||power<.22)return -1;
  if(power>1.33)return 6;
  if(turn===3)return power<.38?2:power<.53?3:power<.93?4:5;
  return power<.35?3:power<.54?4:5;
}
export const nextTurn=(turn:number,range:number)=>turn===0?1:turn===1?(range>14?2:1):range>30?3:2;
export function toss(turn:number,power:number,bearing:number){
  const push=clamp(power),side=clamp(bearing,-1,1);
  // A short pull lands on this side. The higher throw clears the hedge
  // including its sprays, even at the two extreme lateral angles.
  const range=turn===0?2.65+2.42*push:turn===1?
    (push<.37?6+7*push:17+7*push):push<.31?17+8*push:31+20*push;
  const x=range*(turn===0?.213:.125)+range*side*(turn===0?.085:.055),z=launchPoint.z-range;
  const y=ground(x,z)+.039,g=9.80665;
  const vy=1.51+Math.sqrt(range)*1.35,time=(vy+Math.sqrt(vy*vy+2*g*(launchPoint.y-y)))/g;
  const vx=(x-launchPoint.x)/time,vz=-range/time;
  const bounce=.235,roll=.94;
  function at(t:number) {
    t=Math.max(0,t);
    if(t<=time)return new V(launchPoint.x+vx*t,launchPoint.y+vy*t-.5*g*t*t,launchPoint.z+vz*t);
    const s=t-time;
    const d=(.87+push*.24)*(1-(1-clamp(s/roll))**2);
    const h=s<=bounce?g*.5*s*(bounce-s):0;
    const a=x+d*vx/-vz,b=z-d;
    return new V(a,ground(a,b)+.039+h,b);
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
    return {p,back};
  }
  return {time,at,camera,range,slow,length,angle:(t:number)=>-4.9*Math.min(time,t)-20*clamp((t-time)/roll)*(2-clamp((t-time)/roll))};
}
export type Toss=ReturnType<typeof toss>;
