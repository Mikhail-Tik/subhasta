import { clamp, EARTH_KM as R } from '../core/math';
import { GM, TOP, at, launch } from './physics';

// A fictional throw, but the speed is continuous and independent of attempt.
// Finer control near circular speed. No attraction to a "correct" value.
export function speedFor(pull:number) {
  const d=clamp(pull,0,1.55)-1;
  return (1+d)*(.9+6.96*(d*d-d+1))+52*Math.max(d,0)**3;
}
export const escapeSpeed=Math.sqrt(2*GM/TOP);
export const grazingSpeed=Math.sqrt(2*GM*R/(TOP*(R+TOP)));
export const circularSpeed=Math.sqrt(GM/TOP);

const tau=Math.PI*2;
function zero(test:(x:number)=>boolean,lo:number,hi:number){
  for(let k=0;k<46;k++){
    const m=(lo+hi)*.5;
    if(test(m))hi=m;else lo=m;
  }
  return (lo+hi)*.5;
}
// Lagrange f,g solution in the plane of the orbit. x points outwards at
// release, y points along the initial tangent. Units are km and seconds.
// d is the change in eccentric anomaly from release, not the polar angle.
export function ellipse(r:number,radial:number,tangent:number){
  const a=1/(2/r-(tangent*tangent+radial*radial)/GM);
  if(!(a>0))throw Error('Незамкнутый путь');
  const n=Math.sqrt(GM/a**3),b=1-r/a,c=r*radial/Math.sqrt(GM*a);
  const mean=(d:number)=>d-b*Math.sin(d)+c*(1-Math.cos(d));
  const after=(d:number)=>{
    const f=1-2*a/r*Math.sin(d/2)**2;
    const g=((r/a)*Math.sin(d)+c*(1-Math.cos(d)))/n;
    return {x:r*f+g*radial,y:g*tangent};
  };
  const point=(seconds:number)=>after(zero(d=>mean(d)>=seconds*n,0,tau));
  const height=(d:number)=>{const p=after(d);return Math.hypot(p.x,p.y)-R;};
  return {a,period:tau/n,point,after,height,time:(d:number)=>mean(d)/n,
    crossing:(level:number,lo:number,hi:number)=>zero(d=>height(d)<=level,lo,hi)};
}
export type Point={x:number;y:number};
export type Course={speed:number;result:'land'|'orbit'|'escape';duration:number;length:number;at:(f:number)=>Point;extent:number};
function calculate(speed:number):Course {
  if(speed>=escapeSpeed){
    const flight=launch(speed);
    return {speed,result:'escape',duration:flight.duration,length:11,at:f=>at(flight,f),extent:3*R};
  }
  const path=ellipse(TOP,0,speed);
  const lands=speed<=grazingSpeed;
  const duration=lands?path.time(path.crossing(0,0,Math.PI)):path.period;
  return {speed,result:lands?'land':'orbit',duration,length:lands?7+5*duration/(path.period*.5):22,
    at:f=>path.point(clamp(f)*duration),extent:lands?TOP:Math.max(TOP,2*path.a-TOP)};
}
// Only the current and preceding paths are used by the renderer. History
// stores the initial conditions alone, including across navigation.
const recent=new Map<number,Course>();
export function course(speed:number){
  let path=recent.get(speed);
  if(!path){
    path=calculate(speed);
    if(recent.size>=4)recent.delete(recent.keys().next().value!);
    recent.set(speed,path);
  }
  return path;
}
