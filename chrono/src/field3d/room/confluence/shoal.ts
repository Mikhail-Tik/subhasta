import { smooth } from '../wind';
import { childBed,childLine } from './ground';

const {sin,cos,PI}=Math;
const travel=8.53;
export const beat=(t:number,a:number,b:number,c:number,d:number)=>smooth(a,b,t)*smooth(d,c,t);

// The boy feels for the first stones, checks his balance, then recognises
// the person waiting for him. The last, short step brings both feet together.
function distance(t:number){
  return travel*smooth(48.4,62.4,t)-.152*beat(t,50.9,52.52,54.3,57.17)
    +.115*beat(t,56.6,58.41,58.92,61.66);
}
// Successively shorter steps where the wet sand holds a heel. Invert
// this table for the swing, keeping the actual travelled distance and all
// 26 contacts shared by the prints, the ripples and the Foley.
const footholds=[...Array.from({length:17},(_,i)=>.36*i),6.12,6.47,6.81,7.14,7.46,7.765,8.04,8.273,8.461,travel];
function phaseAt(s:number){
  let n=0;
  while(n<25 && s>=footholds[n+1]!)n++;
  const a=footholds[n]!,b=footholds[n+1]!;
  return n+Math.max(0,Math.min(1,(s-a)/(b-a)));
}
function print(s:number,k:number){
  if(s>=footholds[25]! && s<travel)s=travel-.057;
  const x=8.61-Math.max(0,Math.min(travel,s));
  const z=childLine(x)-k*(.065+.011*sin(3.82*s+.4*k));
  return {x,z,y:childBed(x,z)};
}
// Support is fixed in world coordinates. Swing starts after weight has
// crossed, with clearance over the new bed height, then heel before toe.
export function stepOnBed(s:number,k:number){
  const index=phaseAt(s),n=Math.min(25,Math.floor(index)),phase=index-n;
  const swing=k===(n%2===0?1:-1);
  if(!swing)return {...print(footholds[n]!,k),air:0,roll:0};
  const sticky=smooth(12,23,n);
  const u=smooth(.048+.094*sticky,.964,phase),air=sin(PI*u);
  const a=print(footholds[Math.max(0,n-1)]!,k),b=print(footholds[n+1]!,k);
  return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,
    y:a.y+(b.y-a.y)*u+air*(.081+.018*cos(.77*n)-.023*sticky),
    air,roll:air*(.34+.144*sticky-.55*u)};
}
// Do not solve the footsteps while importing the room engine. The river,
// impressions and sound all get the same table when the bank is built.
let steps:ReturnType<typeof contacts>|undefined;
export function landingPoints(){return steps??=contacts();}
const contacts=()=>Array.from({length:26},(_,i)=>{
  const s=.036*footholds[i]!+.964*footholds[i+1]!;
  let a=48.4,b=62.4;
  for(let j=0;j<23;j++){
    const m=(a+b)/2;
    if(distance(m)<s)a=m;else b=m;
  }
  return {at:b,...stepOnBed(s,i%2===0?1:-1)};
});
// Authored times keep the river and bank cues together until the embrace.
// After that, allow a breath, the parent's hand and a shared view of the river.
// Environment, sound buffers and player input continue at real time.
export const bankCue=(seconds:number)=>seconds<=65.45?seconds:
  seconds<77.45?65.45+(seconds-65.45)*.3:seconds-8.4;
export const faceRiver=(t:number)=>2.79*smooth(66.48,67.73,t);
export function reunion(t:number,bank:boolean){
  const s=bank?distance(t):0, x=8.61-s, z=childLine(x);
  const walk=smooth(0,.32,s)*smooth(travel,travel-.42,s);
  const stride=PI*phaseAt(s);
  const sand=smooth(5.8,7.42,s);
  const sway=walk*((.033+.017*sand)*sin(stride-.47)+.008*sin(1.36*t));
  const cover=bank?smooth(61.35,63.72,t):0;
  const duck=bank?beat(t,61.31,62.39,62.83,64.03):0;
  const nest=bank?beat(t,63.09,64.68,66.13,66.93):0;
  const breath=sin(t*5.94+.55*sin(t*2.22));
  const rub=bank?beat(t,63.16,63.74,65.31,66.15):0;
  const lift=bank?(.007*breath+.017)*smooth(46,48.86,t):0;
  const sink=.012*walk*cos(2*stride)-.022*walk-.076*duck-.032*nest-.024*sand*walk*(.6+.4*sin(stride*2));
  const gather=bank?smooth(63.7,64.87,t)*(.83+.17*beat(t,64.2,64.9,66.31,67.25)):0;
  const lean=walk*(.043+.011*sin(stride)+.023*sand+.013*sin(2*stride)*sand)+.09*duck+.145*nest+(bank?.063*beat(t,65.18,65.84,66.18,66.76):0);
  return {x,z,bed:childBed(x,z),stride,walk,sway,cover,duck,nest,rub,breath,lift,sink,lean,gather,
    left:stepOnBed(s,1),right:stepOnBed(s,-1)};
}
