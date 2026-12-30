import { clamp, smoothstep } from '../core/math';
import { routes, pullOut, overview, arcTime, rate, speedup, holdResult, type Direction } from './cargo';
import { course, speedFor } from './course';
import { liftTime, nextTurn, nightTime, returnTime, stationTime, strength, swing, toss } from './path';

export type Stage='aim'|'cast'|'turn'|'miss'|'lost'|'catch'|'caught'|'station'|'cabin'|'drift'|'cargo'|'burn'|'night'|'end';
export type Impact='sleeve'|'thud'|'pass';
export const idleDelay=32;
export const holdTime=1.4;
export const dropLimit=.13;
export const windowStart=2.1;
export const roomTime=7;
const settle=3.45, recover=3.8, missedBy=.85;
const inStation=(u:State)=>u.stage==='station'||u.stage==='cabin'||u.stage==='drift'||u.stage==='cargo'||u.stage==='burn'||u.stage==='night';
type Attempt={turn:number;high:boolean;power:number;side:number;velocity:number;speed:number;
  previousSpeed:number;trail:[number,number][]};
export const initial=()=>({
  stage:'aim' as Stage,turn:0,t:0,age:0,power:0,side:0,lookX:0,lookY:0,
  speed:0,previousSpeed:0,previousPull:0,previousSide:0,heading:0,rotate:0,
  direction:null as Direction|null,lastBurn:null as Direction|null,delay:0,dragX:0,dragY:0,fromMap:0,
  mapStart:-1,mapFrom:0,mapOpen:false,mapHeld:false,
  attempts:[] as Attempt[],high:false,velocity:-1,held:false,idle:0,auto:false,armed:false,retry:false,holding:0,
  zoom:0,closer:false,stationClock:0,drift:0,completed:0,trail:[] as [number,number][],first:true
});
export type State=ReturnType<typeof initial>;
export const waiting=(u:State)=>u.stage==='aim'||u.stage==='turn'||u.stage==='cabin'||u.stage==='lost'||u.stage==='miss'||u.stage==='cargo';
// At this point the last solar panels leave the upper edge of the window.
export const approaching=(u:State)=>u.stage==='station'&&u.age<stationTime-1.95;
export const gardenToss=(u:State)=>toss(u.turn,u.power,u.side);
export const riseDuration=(u:State)=>u.high?0:liftTime;
// Keep the impact or last measured escape point in view, then bring
// the observer back to the launch position while the camera closes.
export const outcomeTime=(u:State)=>u.velocity===4||u.velocity===6?1.6:0;
export const castDuration=(u:State)=>swing+(u.velocity<0?gardenToss(u).length:riseDuration(u)+course(u.speed).length+outcomeTime(u));
export const flightTime=(u:State)=>u.age-swing-riseDuration(u);
export const flying=(u:State)=>u.stage==='cast'&&u.velocity>=0&&flightTime(u)>=0;
// The small whole-orbit view lasts 5.5 s including transitions. A gesture
// takes precedence over it; a second press closes it even halfway through.
export function wide(u:State) {
  if(!flying(u))return 0;
  const t=flightTime(u),len=course(u.speed).length+outcomeTime(u);
  const start=outcomeTime(u)?len-5.5:.51*len-2.75;
  const automatic=smoothstep(0,1.87,t-start)*(1-smoothstep(outcomeTime(u)?3.93:3.63,5.5,t-start));
  const end=1-smoothstep(len-1.57,len-.01,t);
  if(u.mapStart<0||t<u.mapStart)return automatic;
  const since=t-u.mapStart;
  const next=u.mapOpen?(u.mapHeld?1:1-smoothstep(3.65,5.5,since)):0;
  return (u.mapFrom+(next-u.mapFrom)*smoothstep(0,1.85,since))*end;
}
export function releaseView(u:State){
  if(!u.mapHeld)return;
  u.mapHeld=false;
  if(flying(u))u.mapStart=Math.max(u.mapStart,flightTime(u)-3.65);
}
export function switchView(u:State,held=false) {
  if(!flying(u))return;
  awake(u);
  u.mapFrom=wide(u);u.mapOpen=u.mapFrom<.5;u.mapStart=flightTime(u);
  u.mapHeld=held&&u.mapOpen;
}
export function turnAround(u:State,sign=1){
  if(u.stage==='turn'){awake(u);u.rotate=sign;}
}
// The dial and the trackpad move the same clocks, without replaying
// sounds or starting the next action while the viewer is still choosing.
export function duration(u:State){
  switch(u.stage){
    case 'cast':return castDuration(u);
    case 'catch':return returnTime+missedBy;
    case 'caught':return settle;
    case 'station':return stationTime;
    case 'drift':return u.drift>dropLimit?recover:roomTime;
    case 'burn':return u.delay+arcTime(u.direction!)+holdResult;
    case 'night':return nightTime;
    default:return 0;
  }
}
export function seek(u:State,time:number){
  releaseView(u);
  const limit=duration(u);
  if(!limit)return;
  const age=clamp(time,0,limit),delta=age-u.age;
  u.t+=delta;
  if(inStation(u))u.stationClock=Math.max(0,u.stationClock+delta);
  u.age=age;
  if(u.stage==='catch'&&(age<windowStart||age>returnTime))u.armed=false;
  awake(u);
}
export const caught=(u:State)=>u.stage==='catch'&&u.age>=windowStart&&u.age<=returnTime;
export function enter(u:State,stage:Stage){
  u.stage=stage;u.age=0;u.held=false;u.holding=0;u.armed=false;
  u.lookX=u.lookY=0;u.rotate=0;u.mapHeld=false;
  if(stage==='aim'||stage==='cabin'){u.power=u.side=0;}
  if(stage==='turn'){u.heading=0;u.rotate=0;}
  if(stage==='cast'){u.mapStart=-1;u.mapOpen=false;u.mapFrom=0;}
  if(stage==='station'){u.completed=Math.max(6,u.completed);u.stationClock=0;u.retry=false;}
  if(stage==='cabin')u.completed=Math.max(7,u.completed);
  if(stage==='cargo'){
    u.completed=Math.max(8,u.completed);u.direction=u.lastBurn=null;u.delay=u.dragX=u.dragY=u.fromMap=0;
  }
  if(stage==='night')u.completed=9;
}
// Attempts contain only the launch conditions. Replaying one runs the
// same equations and leaves the player's list of attempts intact.
export function replay(u:State,index:number){
  const shot=u.attempts[index];
  if(!shot)return;
  awake(u);u.retry=false;u.zoom=0;u.closer=false;
  Object.assign(u,shot,{trail:shot.trail.slice(),previousPull:shot.power,previousSide:shot.side});
  enter(u,'cast');
}
export function revisit(u:State,step:number){
  u.auto=false;u.idle=0;u.retry=false;u.first=true;u.zoom=0;u.closer=false;
  u.turn=clamp(step,0,4);u.high=step>=4;u.velocity=step>=4?5:-1;
  if(step<4){u.speed=u.previousSpeed=u.previousPull=0;u.trail.length=Math.min(step,u.trail.length);}
  if(step>=4&&!u.speed)u.speed=speedFor(1);
  if(step===5){
    const last=u.attempts.slice().reverse().find(a=>a.velocity===5);
    u.speed=last?.speed??speedFor(1);
  }
  enter(u,step<=4?'aim':step===5?'turn':step===6?'station':step===7?'cabin':step===8?'cargo':'night');
}
export const steering=(u:State)=>u.stage==='cargo'||u.stage==='burn';
export const shipTime=(u:State)=>Math.max(0,u.age-u.delay)*speedup[u.direction!]/rate;
export const returnTimeLeft=(u:State)=>u.delay+arcTime(u.direction!)-u.age;
export function chartView(u:State){
  if(u.stage!=='burn')return 0;
  return u.fromMap*(1-smoothstep(0,u.delay-pullOut+.001,u.age))+
    smoothstep(u.delay-overview,u.delay,u.age)*(1-smoothstep(.25,1.77,-returnTimeLeft(u)));
}
export function pushShip(u:State,d:Direction,automatic=false){
  if(!steering(u))return;
  if(!automatic)awake(u);
  if(u.direction&&shipTime(u)>=routes[u.direction].length)u.lastBurn=u.direction;
  u.fromMap=chartView(u);
  u.delay=pullOut+overview*u.fromMap;
  u.direction=d;
  enter(u,'burn');
}
export function awake(u:State) {
  if(u.auto&&!u.held&&waiting(u)){u.power=0;u.rotate=0;}
  u.auto=false;u.idle=0;
}
export function hold(u:State){
  awake(u);
  if(u.stage==='end'||u.stage==='night'){u.closer=!u.closer;return;}
  if(u.stage==='turn'){turnAround(u);return;}
  if(u.stage==='miss'){u.turn=4;u.high=true;enter(u,'aim');}
  if(u.stage==='lost')enter(u,'catch');
  if(u.stage==='drift')enter(u,'cabin');
  if(u.stage==='aim'||u.stage==='cabin'){u.held=true;u.holding=0;u.power=u.side=0;}
  if(u.stage==='catch')u.armed=u.age<=returnTime;
}
export function letGo(u:State){
  if(u.stage==='catch'&&!caught(u))u.armed=false;
  if(!u.held)return;
  u.held=false;
  if(u.stage==='cabin'){
    u.drift=u.power;enter(u,'drift');
  }else if(u.stage==='aim'){
    u.velocity=strength(u.turn,u.power);
    u.previousPull=u.power;u.previousSide=u.side;
    if(u.velocity<0)u.trail[u.turn]=[u.power,u.side];
    else {u.previousSpeed=u.speed;u.speed=speedFor(u.power);}
    const {turn,high,power,side,velocity,speed,previousSpeed,trail}=u;
    u.attempts.push({turn,high,power,side,velocity,speed,previousSpeed,trail:trail.slice()});
    enter(u,'cast');
  }
}
export function tick(u:State,dt:number,hit:(event:Impact)=>void){
  const was=u.age;
  u.zoom=clamp(u.zoom+dt*(u.closer?.83:-.83));
  u.age+=dt;u.t+=dt;
  if(inStation(u))u.stationClock+=dt;
  if(u.stage==='burn'&&u.age>u.delay){u.dragX=u.dragY=0;}
  if(u.held)u.holding+=dt;
  else if(waiting(u)){
    u.idle+=dt;
    if(u.stage==='turn'&&u.rotate){
      u.heading=clamp(u.heading+dt*u.rotate*1.14,-1,1);
      if(Math.abs(u.heading)>=1){enter(u,'catch');return;}
    }
    if(u.idle>=idleDelay&&!u.auto){u.auto=true;u.idle=0;}
    if(u.auto){
      const sec=Math.min(u.age,u.idle);
      if(u.stage==='aim'||u.stage==='cabin'){
        const a=u.stage==='aim'?2.7:5;
        u.power=(u.stage==='cabin'?0:[.37,.64,.87,.88,1.018][u.turn])*smoothstep(a-1.55,a,sec);
        if(sec>a+.13){u.held=true;letGo(u);}
      }else if(u.stage==='cargo'){
        if(sec>5)pushShip(u,'back',true);
      }else if(u.stage==='turn'){
        if(sec>1.3)u.rotate=1;
      }else if(sec>3.25){
        if(u.stage==='lost')enter(u,'catch');
        else {u.turn=4;u.high=true;enter(u,'aim');}
      }
    }
  }else if(u.stage==='cast'){
    if(was<swing&&u.age>=swing)hit('sleeve');
    if(u.velocity<0){
      const a=gardenToss(u),land=swing+a.time*a.slow;
      const bump=swing+a.impact*a.slow;
      if(was<bump&&u.age>=bump)hit('thud');
      if(was<land&&u.age>=land)hit('thud');
      if(u.age>=swing+a.length){
        u.retry=u.turn>=1&&nextTurn(u.turn,a.range)<=u.turn;
        if(!u.retry)u.turn=nextTurn(u.turn,a.range);
        u.completed=Math.max(u.completed,u.turn);u.first=false;
        enter(u,'aim');
      }
    }else if(u.age>=castDuration(u)){
      u.completed=Math.max(u.completed,u.velocity===5?5:4);
      enter(u,u.velocity===5?'turn':'miss');
    }
  }else if(u.stage==='catch'){
    if(was<returnTime&&u.age>=returnTime&&!u.auto&&!u.armed)hit('pass');
    if(was<=returnTime&&u.age>=returnTime&&(u.auto||u.armed)){hit('thud');enter(u,'caught');}
    else if(u.age>=returnTime+missedBy)enter(u,'lost');
  }else if(u.stage==='caught'&&u.age>settle)enter(u,'station');
  else if(u.stage==='station'&&u.age>=stationTime)enter(u,'cabin');
  else if(u.stage==='drift'){
    if(u.drift>dropLimit&&u.age>=recover){u.retry=true;enter(u,'cabin');}
    else if(u.age>=roomTime)enter(u,'cargo');
  }else if(u.stage==='burn'&&u.age>=duration(u)){
    if(u.direction==='back')enter(u,'night');
    else {u.age=duration(u);u.idle+=dt;if(u.idle>=idleDelay) {u.auto=true;pushShip(u,'back',true);}}
  }else if(u.stage==='night'&&u.age>=nightTime)enter(u,'end');
}
