import { clamp, lerp, smoothstep, smoother } from '../core/math';
import { Vector3 as V } from 'three';

export const home=new V(0,1.67,0), pitch=.082;
export const swing=.39;
export const launchPoint=new V(.035,.011,-.448).applyAxisAngle(new V(1,0,0),pitch).add(home);
export function ground(x:number,z:number) {
  const d=Math.hypot(x,z);
  if(d<26)return 0;
  return d<29?-.09:Math.min(1,(d-29)/110)*(5*Math.sin(.024*x-.013*z)+3*Math.cos(z*.047)+d*.055)-.12;
}

// At one and the same impulse, a longer backswing travels further. The next
// invitation offers more leverage, but a flick can still fall short.
export function toss(turn:number,power:number,bearing:number){
  const push=clamp(power),side=clamp(bearing,-1,1);
  const range=[2.65+2.42*push,6+16*push,13+42*push][Math.min(turn,2)];
  const x=range*(turn===0?.213:.132)+range*side*.091, z=launchPoint.z-range;
  const y=ground(x,z)+.039, g=9.81;
  const vy=1.51+Math.sqrt(range)*1.35, time=(vy+Math.sqrt(vy*vy+2*g*(launchPoint.y-y)))/g;
  const vx=(x-launchPoint.x)/time,vz=-range/time;
  const bounce=.235, roll=.94, room=clamp((11.45+z)/.9);
  const fix=range>12?1:room;
  function at(t:number) {
    t=Math.max(0,t);
    if(t<=time)return new V(launchPoint.x+vx*t,launchPoint.y+vy*t-.5*g*t*t,launchPoint.z+vz*t);
    const s=t-time;
    const d=fix*(.87+push*.24)*(1-(1-clamp(s/roll))**2);
    const h=s<=bounce?g*.5*s*(bounce-s):0;
    return new V(x+d*vx/-vz,y+h,z-d);
  }
  function eye(t:number) {
    const p=at(t);
    const k=smoother(clamp(t/(time*.83)));
    const ahead=clamp(t/time);
    const back=Math.min(1.18+range*.038,Math.max(.48,-p.z*.65));
    const eye=home.clone();
    eye.z=lerp(0,p.z+back,smoothstep(0,.58,ahead));
    eye.x=lerp(0,p.x-.58,k);
    eye.y=lerp(home.y,Math.max(.62,p.y+.48+.1*back),smoothstep(0,.53,ahead));
    return eye;
  }
  const slow=turn===0?2.65:2.15;
  return {time,at,eye,range,slow,length:(time+roll)*slow+1.82,angle:(t:number)=>-4.9*Math.min(time,t)-clamp((t-time)/roll)*15};
}
export type Toss=ReturnType<typeof toss>;
