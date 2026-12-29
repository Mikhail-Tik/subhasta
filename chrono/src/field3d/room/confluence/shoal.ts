import { smooth } from '../wind';
import { childBed,childLine } from './ground';

const {sin,cos,PI}=Math;
const travel=8.53, pace=travel/26;
export const beat=(t:number,a:number,b:number,c:number,d:number)=>smooth(a,b,t)*smooth(d,c,t);

// The boy feels for the first stones, checks his balance, then recognises
// the person waiting for him. The last, short step brings both feet together.
function distance(t:number){
  return travel*smooth(48.4,62.4,t)-.152*beat(t,50.9,52.52,54.3,57.17)
    +.115*beat(t,56.6,58.41,58.92,61.66);
}
function print(s:number,k:number){
  if(s>=25*pace-.000001 && s<26*pace)s=travel-.057;
  const x=8.61-Math.max(0,Math.min(travel,s));
  const z=childLine(x)-k*(.065+.011*sin(3.82*s+.4*k));
  return {x,z,y:childBed(x,z)};
}
// Support is fixed in world coordinates. Swing starts after weight has
// crossed, with clearance over the new bed height, then heel before toe.
export function stepOnBed(s:number,k:number){
  const n=Math.min(25,Math.floor(s/pace)),phase=s/pace-n;
  const swing=k===(n%2===0?1:-1);
  if(!swing)return {...print(n*pace,k),air:0,roll:0};
  const u=smooth(.048,.964,phase),air=sin(PI*u);
  const a=print((n-1)*pace,k),b=print((n+1)*pace,k);
  return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,
    y:a.y+(b.y-a.y)*u+air*(.081+.018*cos(.77*n)),
    air,roll:air*(.34-.55*u)};
}
// Do not solve the footsteps while importing the room engine. The river,
// impressions and sound all get the same table when the bank is built.
let steps:ReturnType<typeof contacts>|undefined;
export function landingPoints(){return steps??=contacts();}
const contacts=()=>Array.from({length:26},(_,i)=>{
  const s=(i+.964)*pace;
  let a=48.4,b=62.4;
  for(let j=0;j<23;j++){
    const m=(a+b)/2;
    if(distance(m)<s)a=m;else b=m;
  }
  return {at:b,...stepOnBed(s,i%2===0?1:-1)};
});
export function reunion(t:number,bank:boolean){
  const s=bank?distance(t):0, x=8.61-s, z=childLine(x);
  const walk=smooth(0,.32,s)*smooth(travel,travel-.42,s);
  const stride=PI*s/pace;
  const sway=walk*(.033*sin(stride-.47)+.008*sin(1.36*t));
  const cover=bank?smooth(61.35,63.72,t):0;
  const duck=bank?beat(t,61.31,62.39,62.83,64.03):0;
  const nest=bank?beat(t,63.09,64.68,65.6,67.74):0;
  const breath=sin(t*5.94+.55*sin(t*2.22));
  const rub=bank?beat(t,63.16,63.74,65.31,66.15):0;
  const lift=bank?(.007*breath+.017)*smooth(46,48.86,t):0;
  const sink=.012*walk*cos(2*stride)-.022*walk-.076*duck-.032*nest;
  const lean=walk*(.043+.011*sin(stride))+.09*duck+.145*nest;
  return {x,z,bed:childBed(x,z),stride,walk,sway,cover,duck,nest,rub,breath,lift,sink,lean,
    left:stepOnBed(s,1),right:stepOnBed(s,-1)};
}
