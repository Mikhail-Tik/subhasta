import {brake,flight,g0,ms,mu,radius} from '../gagarin-zhizn/flight';
import {ease,mission,wave} from '../gagarin-zhizn/route';

// Seconds on screen relative to pressurisation. The clock below is Moscow time.
// All dynamics between anchors are a reconstruction. See briefs/gagarin-spusk.
export const start=-12,end=106,breakup=28,ejection=55,ground=94;
export const chapters=[[-12,'Перед спуском'],[0,'Торможение'],[30,'Огонь'],[54,'Люк'],[83,'Поле']] as const;
const initial=flight(brake),R=radius*1000,dt=.25,gravity=mu*1e9;
const spin=2*Math.PI/86164.09*Math.cos((64+57/60)*Math.PI/180);
const at=(h:number,m:number)=>ms(h,m)-brake;
export const separationTime=at(10,36),landingTime=at(10,53);
const thrust=1614*g0;
export const estimate=thrust*40/4725;
type State={r:number,v:number,w:number,arc:number};
function rates(q:State,s:number){
  const {r,v,w}=q;
  const air=v-r*spin,speed=Math.hypot(air,w);
  const density=1.225*Math.exp(-(r-R)/6800);
  const drag=.5*density*speed/560;
  const firing=ease(s,2.2,3.7)*(1-ease(s,42.2,44));
  const motor=firing*thrust/(4725-6*Math.min(s,44));
  // Effective downward component picked to meet the ejection minute.
  // There is no record here of the engine's actual pitch.
  return {r:w,arc:v/r,v:-w*v/r-motor*.8-drag*air,
    w:v*v/r-gravity/(r*r)-motor*.6-drag*w,
    g:(drag*speed+motor)/g0,speed,firing};
}
function advance(a:State,b:State,h:number):State{
  return {r:a.r+h*b.r,v:a.v+h*b.v,w:a.w+h*b.w,arc:a.arc+h*b.arc};
}
function integrate(){
  const w=(initial.h-flight(brake-.1).h)*10000,r=R+initial.h*1000;
  let q={r,w,v:Math.sqrt((1000*initial.speed)**2-w*w)+spin*r,arc:0};
  const path=[];
  for(let i=0;i<6000;i++){
    const time=i*dt,d=rates(q,time);
    path.push({time,h:Math.max(7000,q.r-R),speed:d.speed,g:d.g,motor:d.firing,arc:q.arc});
    if(q.r<=R+7000)return path;
    q=advance(q,rates(advance(q,d,dt/2),time+dt/2),dt);
  }
  throw Error('Вне расчёта спуска');
}
const path=integrate(),last=path.at(-1)!;
export const peak=path.reduce((a,b)=>a.g>b.g?a:b),ejectTime=last.time;
const main=ejectTime+45,spare=main+152;
const cues=[
  [0,0],[.7,2.2],[1.15,3.7],[11.5,42.2],[12,44],[15,56],[20,164],[26,at(10,35)],
  [breakup,separationTime],[31,743],[36,peak.time-90],[41.5,peak.time],[46,peak.time+29],
  [51,ejectTime-15],[54,ejectTime-1],[55,ejectTime],[55.5,ejectTime+.5],
  [62,main],[68,spare],[76,spare+110],[81,landingTime-168],
  [86,landingTime-26],[89,landingTime-5],[ground,landingTime],[end,landingTime+end-ground],
];
function interpolate(t:number,a:number,b:number){return Math.max(0,Math.min(1,(t-a)/(b-a)));}
export function seconds(s:number){
  if(s<=0)return mission(480+s)-brake;
  const i=Math.max(1,cues.findIndex(([t])=>t>=Math.min(s,end)));
  const [a,x]=cues[i-1],[b,y]=cues[i];
  return x+(y-x)*interpolate(s,a,b);
}
function above(t:number){
  if(t<0){const p=flight(brake+t);return {h:p.h*1000,speed:p.speed*1000,g:0,motor:0,lat:p.lat,lng:p.lng};}
  const i=Math.min(path.length-2,Math.floor(t/dt)),a=path[i],b=path[i+1];
  const lerp=(k:keyof typeof a)=>a[k]+(b[k]-a[k])*interpolate(t,a.time,b.time);
  // Great-circle ground track pinned to the two known endpoints, with
  // progress taken from integrated angular travel (not from movie time).
  const u=lerp('arc')/last.arc,rad=Math.PI/180,lon=45+59/60,lat=51+16/60;
  const A=initial.lat*rad,B=lat*rad,L=(lon-initial.lng)*rad;
  const d=Math.acos(Math.sin(A)*Math.sin(B)+Math.cos(A)*Math.cos(B)*Math.cos(L));
  const a1=Math.sin(d*(1-u)),a2=Math.sin(d*u);
  return {lat:Math.asin((a1*Math.sin(A)+a2*Math.sin(B))/Math.sin(d))/rad,
    lng:initial.lng+Math.atan2(a2*Math.cos(B)*Math.sin(L),a1*Math.cos(A)+a2*Math.cos(B)*Math.cos(L))/rad,
    h:lerp('h'),g:lerp('g'),speed:lerp('speed'),motor:lerp('motor')};
}
export function course(s:number){
  const time=seconds(s),p=above(time);
  if(time>=ejectTime){
    const release=time<main,second=time>=spare;
    const from=release?ejectTime:second?spare:main,to=release?main:second?landingTime:spare;
    const drop=release?3000:second?3000:1000;
    p.h=(release?7000:second?3000:4000)-drop*interpolate(time,from,to);
    p.speed=time>=landingTime?0:drop/(to-from);
    p.g=1; // steady descent approximation, not an opening shock measurement
  }
  // After 2 s the impulse is below 0.00011 of its initial amplitude.
  // Let the fixed cabin plate be reused when the viewer holds a direction.
  const kick=(at:number)=>s<at||s-at>=2?0:Math.exp(-4.6*(s-at))*Math.cos((s-at)*12);
  const heat=wave(s,29.4,40.4,42,49.6);
  // The optical field turns ~30 degrees/s in the two real-time shots.
  // Do not multiply visual rotation by the time lapse.
  const phase=Math.max(0,s-12)*Math.PI/6;
  const turn=Math.min(phase,16*Math.PI/6);
  const rocking=(turn-(s>=28?Math.PI*2:0))*(1-ease(s,28,34))+(Math.PI/12)*Math.sin(s*2.1)*wave(s,28,31,43,52);
  const jolt=kick(.7)*.23+kick(12)*.67+kick(28)*.96+kick(54)*.51+kick(55)+kick(62)*.56+kick(94)*.24;
  const vibration=p.motor*.4+heat*.37+p.g*.067;
  return {...p,time,s,clock:time+brake,heat,jolt,rocking,vibration,phase,
    chapter:chapters.filter(([t])=>t<=s).at(-1)??chapters[0]};
}
export type ReturnState=ReturnType<typeof course>;
