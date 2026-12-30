import {initial as old,point as aim} from './journey'
import {mapInitial,mapTick,mapTouch} from './nightMap'
import {launchHull,coach,helm,grades,lengths,split,gradeAt,type Hull} from './flow'
import {clamp} from './pilot'
import {closest,xOf,yOf,cell,side,top,sy,rows} from './water'

export const names=['','Мста','У берега','Лист 1776 года','Волочёк','У щита','Пороги Мсты','Новый порог','Нева']
export const initial=(seed=1)=>({
 ...old(),...mapInitial(),p:launchHull(0,seed),tracing:[] as number[],drawing:false,pouring:false,target:0,front:0,
 cupX:524,cupY:348,leadX:524,leadY:348,tilt:0,tip:0,away:0,ridgeAt:0,changedAt:0,
 planning:false,markedAt:[] as number[],marks:[] as number[],hover:0,edit:-1,results:[] as {wet:number,matched:number,steep:boolean,atFork:boolean}[]
})
export type Night=ReturnType<typeof initial>
export const sailing=(s:Night)=>s.stage===1||((s.stage===6||s.stage===7)&&!s.planning)
export const approaching=(s:Night)=>sailing(s)&&s.stage>1&&s.p.z>=split(s.p)-38&&!s.p.fork
// Look only at recorded outcomes. No advance warning while choosing a course.
export function lastIncident(past:Night[]){
 for(let i=past.length-1;i>0;i--){
   const a=past[i-1],b=past[i]
   if(a.p.wet>=b.p.wet)continue
   const where=b.p.struckSide===0?'носом':b.p.struckSide>0?'левым бортом':'правым бортом'
   const cause=b.p.loss>a.p.loss?'До удара '+where:'До захлёста на скате'
   let start=i-1
   while(start>0&&past[start].time>b.time-5&&past[start-1].stage===b.stage&&!past[start-1].planning)start--
   return {start,cause,time:b.time}
 }
 return null
}
// Both runs settle at the same elevation. Keep the prediction in sight
// until even the stern has cleared the longer (40 m) branch.
export const comparing=(p:Hull)=>p.leg>0&&p.z>=split(p)+24
export const profX=(p:Hull,z:number)=>187+906*z/lengths[p.leg]
export const profZ=(p:Hull,x:number)=>clamp((x-187)/906)*lengths[p.leg]
export function profile(p:Hull){
 const line=[0]
 for(let i=1;i<=lengths[p.leg];i++)line.push(line[i-1]+gradeAt(p,i-.5,0))
 return line.map(n=>214+236*n/line.at(-1)!)
}
export const hits=(s:Night)=>grades[s.p.leg].filter(z=>s.marks.some(m=>Math.abs(z-m)<(z===split(s.p)?19:10))).length
function go(s:Night,stage:number){
 s.stage=stage;s.changedAt=0;s.age=s.answered=0;s.moved=s.drawing=s.pouring=false;s.edit=-1
 if(stage===3){s.x=s.mapX;s.y=s.mapY}
 if(stage===4){s.x=524;s.y=348}
 if(stage===6||stage===7){
   s.p=launchHull(stage-5,s.p.seed,s.p.wet)
   s.planning=true;s.marks=[];s.markedAt=[];s.hover=0;s.x=187;s.y=214
 }
}
export function point(s:Night,x:number,y:number){
 s.changedAt=s.age
 if(s.planning){s.x=clamp(x,187,1093);s.y=y;s.hover=profZ(s.p,s.x)}
 else aim(s,x,y)
}
export const pointing=(s:Night)=>s.drawing||s.seen===3&&!s.pouring
export function pour(s:Night){
 const i=cell(s.x,s.y),last=s.pours.at(-1)
 if(s.drawing||s.seen===3&&!s.found&&!s.pouring){
   const k=closest(s.x,s.y)
   if(Math.hypot(xOf(k)-s.x,yOf(k)-s.y)<56){
     s.drawing=s.pouring
     if(!s.tracing.includes(k))s.tracing.push(k)
     const ys=s.tracing.map(yOf)
     if(ys.length>=3&&Math.max(...ys)-Math.min(...ys)>128&&!s.found){s.found=true;s.ridgeAt=s.age}
     return
   }
   if(s.drawing)return
 }
 if(last&&(s.age-last.t<.072||last.i===i&&s.age-last.t<.33))return
 s.changedAt=s.age
 s.pours.push({i,t:s.age})
 // Retain at least one witness from each basin even after a long pour.
 if(s.pours.length>32){
   const first=side[s.pours[0].i]
   s.pours.splice(s.pours.some((v,j)=>j&&side[v.i]===first)?0:1,1)
 }
 s.seen|=side[i]
}
export function touch(s:Night,x:number,y:number,down=true){
 if(s.planning){
   if(y<126||y>578||x<129||x>1151)return
   point(s,x,y)
   if(down){
     const k=s.marks.reduce((j,m,i)=>Math.abs(m-s.hover)<Math.abs((s.marks[j]??Infinity)-s.hover)?i:j,-1)
     s.edit=k<0||s.marks.length<grades[s.p.leg].length&&Math.abs(s.marks[k]-s.hover)>4?s.marks.length:k
   }
   if(s.edit>=0){
     if(s.edit===s.marks.length)s.markedAt.push(s.age)
     s.marks[s.edit]=s.hover
   }
 }else if(s.stage===3){point(s,x,y);mapTouch(s,x,y)}
 else if(s.stage===4){
   if(x<142||x>1120||y<119||y>590)return
   point(s,x,y)
   if(down&&s.pouring){
     const k=closest(s.x,s.y)
     s.drawing=s.seen===3&&Math.hypot(xOf(k)-s.x,yOf(k)-s.y)<56
   }
   pour(s)
 }else if(s.stage===5){s.target=clamp((460-y)/180);s.moved=true}
}
export function action(s:Night){
 if(s.planning){
    if(s.marks.length===grades[s.p.leg].length){s.planning=false;s.age=s.answered=0}
    else touch(s,s.x,330)
 }else if(s.stage===2)go(s,3)
 else if(s.stage===3){if(s.route===2)go(s,4);else touch(s,s.x,s.y)}
 else if(s.stage===4){if(s.found)go(s,5);else pour(s)}
 else if(s.stage===5){
    if(s.wave>=.88)go(s,6)
    else{s.target=s.target>.95?0:1;s.moved=true}
 }
}
export function tick(s:Night,dt:number,dx:number,dy:number,auto=false){
 const p=s.p
 s.age+=dt;s.time+=dt
 if(auto)s.answered+=dt
 if(sailing(s)){
    if(Math.abs(dx)>.025)s.moved=true
    helm(p,auto?coach(p):dx,dt)
    if(p.z>=lengths[p.leg]){
       s.results.push({wet:p.wet,matched:hits(s),steep:p.rough>0,atFork:s.marks.some(m=>Math.abs(m-split(p))<19)})
       go(s,s.stage+1)
    }
 }else if(s.planning){
    if(dx||dy)point(s,s.x+(dx-dy)*dt*238,305)
    if(auto&&s.answered>=1.65){
       if(s.marks.length>=grades[p.leg].length)action(s)
       else{s.markedAt.push(s.age);s.marks.push(grades[p.leg][s.marks.length]);s.answered=0}
    }
 }else if(s.stage===2){
   p.t+=dt;p.z+=dt*Math.exp(-s.age*.6)*1.8
   p.bob=.046*Math.sin(p.t*2.2);p.yaw*=Math.exp(-dt*2)
   p.oar*=Math.exp(-dt*4);p.turn*=Math.exp(-dt*3);p.effort*=Math.exp(-dt*2);p.pitch*=Math.exp(-dt*3)
   p.heel*=Math.exp(-dt*4);p.v*=Math.exp(-dt*3);p.chop=p.hit=p.splash=p.pole=0
   if(auto&&s.age>4)action(s)
 }else if(s.stage===3||s.stage===4){
   if(dx||dy){s.moved=true;point(s,s.x+dx*246*dt,s.y+dy*246*dt)}
   if(s.stage===3)mapTick(s,dt,auto)
   if(s.stage===4){
     if(s.pouring)pour(s)
     const lead=1-Math.exp(-dt*21),tip=1-Math.exp(-dt*14)
     const puttingDown=pointing(s)
     if(!puttingDown){
       s.leadX+=lead*(s.x-s.leadX);s.leadY+=lead*(s.y-s.leadY)
       s.cupX+=lead*(s.leadX-s.cupX);s.cupY+=lead*(s.leadY-s.cupY)
     }
     const pouring=!puttingDown&&(s.pouring||s.age-(s.pours.at(-1)?.t??-1)<.27)
     s.tip+=tip*(Number(pouring)-s.tip)
     s.tilt+=tip*(s.tip-s.tilt)
     s.away=clamp(s.away+(puttingDown?1:-1)*dt*1.52)
   }
   if(auto&&s.answered>2.1){
     s.answered=0
     if(s.stage===4&&!s.found){
       const k=closest(702,top+sy*rows*(.21+.17*(s.tracing.length%4)))
       touch(s,!(s.seen&1)?388:!(s.seen&2)?883:xOf(k),yOf(k))
     }else if(s.stage!==3||s.route===2)action(s)
   }
 }else if(s.stage===5){
   if(dx||dy||auto)s.moved=true
   s.target=clamp(s.target+(auto?.28:dx-dy)*dt*.79)
   const rate=s.target>s.lift?.49:.75
   s.lift+=clamp(s.target-s.lift,-rate*dt,rate*dt)*(.62+.54*Math.cos(42*s.lift)**2)
   s.front=clamp(s.front+dt*(s.lift>.04?.24+.19*s.lift:-.5))
   const incoming=s.lift*s.front
   s.wave=clamp(s.wave+dt*clamp((incoming-s.wave)*.8,-.19,.22))
   if(auto&&s.wave>.95)action(s)
 }
}
