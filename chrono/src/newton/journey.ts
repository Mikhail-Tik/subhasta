import { clamp, smoothstep } from '../core/math';
import { legSeconds, liftTime, nextTurn, nightTime, returnTime, stationTime, strength, swing, toss } from './path';

export type Stage='aim'|'cast'|'miss'|'lost'|'catch'|'caught'|'station'|'cabin'|'drift'|'night'|'end';
export type Impact='sleeve'|'thud'|'pass';
export const idleDelay=32;
export const holdTime=1.4;
export const dropLimit=.13;
export const windowStart=returnTime-2.65;
export const roomTime=7;
const settle=3.45, recover=3.8, missedBy=1.15;
const inStation=(u:State)=>u.stage==='station'||u.stage==='cabin'||u.stage==='drift'||u.stage==='night';
export const initial=()=>({
  stage:'aim' as Stage,turn:0,t:0,age:0,power:0,side:0,lookX:0,lookY:0,
  high:false,velocity:-1,held:false,idle:0,auto:false,armed:false,retry:false,holding:0,
  zoom:0,closer:false,stationClock:0,drift:0,completed:0,trail:[] as [number,number][],first:true
});
export type State=ReturnType<typeof initial>;
export const waiting=(u:State)=>u.stage==='aim'||u.stage==='cabin'||u.stage==='lost'||u.stage==='miss';
export const gardenToss=(u:State)=>toss(u.turn,u.power,u.side);
export const riseDuration=(u:State)=>u.high?0:liftTime;
export const castDuration=(u:State)=>swing+(u.velocity<0?gardenToss(u).length:riseDuration(u)+legSeconds[u.velocity]);
// The dial and the trackpad move the same clocks, without replaying
// sounds or starting the next action while the viewer is still choosing.
export function duration(u:State){
  switch(u.stage){
    case 'cast':return castDuration(u);
    case 'catch':return returnTime+missedBy;
    case 'caught':return settle;
    case 'station':return stationTime;
    case 'drift':return u.drift>dropLimit?recover:roomTime;
    case 'night':return nightTime;
    default:return 0;
  }
}
export function seek(u:State,time:number){
  const limit=duration(u);
  if(!limit)return;
  const age=clamp(time,0,limit),delta=age-u.age;
  u.t+=delta;
  if(inStation(u))u.stationClock=Math.max(0,u.stationClock+delta);
  u.age=age;
  awake(u);
}
export const caught=(u:State)=>u.stage==='catch'&&u.age>=windowStart&&u.age<returnTime+.55;
export function enter(u:State,stage:Stage){
  u.stage=stage;u.age=0;u.held=false;u.holding=0;u.armed=false;
  u.lookX=u.lookY=0;
  if(stage==='aim'||stage==='cabin'){u.power=u.side=0;}
  if(stage==='station'){u.completed=Math.max(6,u.completed);u.stationClock=0;u.retry=false;}
  if(stage==='cabin')u.completed=Math.max(7,u.completed);
  if(stage==='night')u.completed=8;
}
export function revisit(u:State,step:number){
  u.auto=false;u.idle=0;u.retry=false;u.first=true;u.zoom=0;u.closer=false;
  u.turn=clamp(step,0,4);u.high=step>=4;u.velocity=step>=4?5:-1;
  enter(u,step<=4?'aim':step===5?'catch':step===6?'station':step===7?'cabin':'night');
}
export function awake(u:State) {
  if(u.auto&&!u.held&&waiting(u))u.power=0;
  u.auto=false;u.idle=0;
}
export function hold(u:State){
  awake(u);
  if(u.stage==='end'||u.stage==='night'){u.closer=!u.closer;return;}
  if(u.stage==='miss'){u.turn=4;u.high=true;enter(u,'aim');}
  if(u.stage==='lost')enter(u,'catch');
  if(u.stage==='drift')enter(u,'cabin');
  if(u.stage==='aim'||u.stage==='cabin'){u.held=true;u.holding=0;u.power=u.side=0;}
  if(u.stage==='catch')u.armed=true;
}
export function letGo(u:State){
  if(u.stage==='catch'&&!caught(u))u.armed=false;
  if(!u.held)return;
  u.held=false;
  if(u.stage==='cabin'){
    u.drift=u.power;enter(u,'drift');
  }else if(u.stage==='aim'){
    u.velocity=strength(u.turn,u.power);
    if(u.high&&u.velocity<0)u.velocity=2;
    if(u.velocity<0)u.trail[u.turn]=[u.power,u.side];
    enter(u,'cast');
  }
}
export function tick(u:State,dt:number,hit:(event:Impact)=>void){
  const was=u.age;
  u.zoom=clamp(u.zoom+dt*(u.closer?.83:-.83));
  u.age+=dt;u.t+=dt;
  if(inStation(u))u.stationClock+=dt;
  if(u.held)u.holding+=dt;
  else if(waiting(u)){
    u.idle+=dt;
    if(u.idle>=idleDelay&&!u.auto){u.auto=true;u.idle=0;}
    if(u.auto){
      const sec=Math.min(u.age,u.idle);
      if(u.stage==='aim'||u.stage==='cabin'){
        const a=u.stage==='aim'?2.7:5;
        u.power=(u.stage==='cabin'?0:[.56,.81,.83,.76,.8][u.turn])*smoothstep(a-1.55,a,sec);
        if(sec>a+.13){u.held=true;letGo(u);}
      }else if(sec>3.25){
        if(u.stage==='lost')enter(u,'catch');
        else {u.turn=4;u.high=true;enter(u,'aim');}
      }
    }
  }else if(u.stage==='cast'){
    if(was<swing&&u.age>=swing)hit('sleeve');
    if(u.velocity<0){
      const a=gardenToss(u),land=swing+a.time*a.slow;
      if(was<land&&u.age>=land)hit('thud');
      if(u.age>=swing+a.length){
        u.retry=u.turn>=1&&nextTurn(u.turn,a.range)<=u.turn;
        if(!u.retry)u.turn=nextTurn(u.turn,a.range);
        u.completed=Math.max(u.completed,u.turn);u.first=false;
        enter(u,'aim');
      }
    }else if(u.age>=castDuration(u)){
      u.completed=Math.max(u.completed,u.velocity===5?5:4);
      enter(u,u.velocity===5?'catch':'miss');
    }
  }else if(u.stage==='catch'){
    if(was<returnTime-.53&&u.age>=returnTime-.53)hit('pass');
    if(u.age>=returnTime&&(u.auto||u.armed)){hit('thud');enter(u,'caught');}
    else if(u.age>=returnTime+missedBy)enter(u,'lost');
  }else if(u.stage==='caught'&&u.age>settle)enter(u,'station');
  else if(u.stage==='station'&&u.age>=stationTime)enter(u,'cabin');
  else if(u.stage==='drift'){
    if(u.drift>dropLimit&&u.age>=recover){u.retry=true;enter(u,'cabin');}
    else if(u.age>=roomTime)enter(u,'night');
  }else if(u.stage==='night'&&u.age>=nightTime)enter(u,'end');
}
