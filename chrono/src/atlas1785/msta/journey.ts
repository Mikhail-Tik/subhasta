import {clamp,launch,steer,gap,ledges} from './pilot'
import {cell,left,top,sx,sy,cols,rows,side,xOf,yOf,closest} from './water'

export const names=['','Мста','У берега','Лист 1776 года','Волочёк','Волочёк','Пороги Мсты','Нева']
export const initial=()=>({
 stage:1,age:0,time:0,p:launch(),moved:false,x:460,y:352,route:0,seen:0,found:false,
 pours:[] as {i:number,t:number}[],lift:0,wave:0,answered:0,choice:0
})
export type State=ReturnType<typeof initial>
function go(s:State,stage:number){
 s.stage=stage;s.age=0;s.moved=false
 if(stage===6)s.p=launch(true)
}
export const waiting=(s:State)=>s.stage===6&&!s.p.fork&&s.p.z>=206&&s.p.z<211&&!s.choice
export function point(s:State,x:number,y:number){
 s.x=clamp(x,left,left+sx*(cols-1));s.y=clamp(y,top,top+sy*(rows-1))
}
// Hit both captions and the meanders. The upper Volga doubles back over the Tvertsa.
const targets=[
 [[47,522],[125,437],[189,458],[158,550],[231,398],[291,390],[333,343],[374,269],[405,238],[479,189],[557,158]],
 [[367,353],[422,328],[473,292],[536,278],[599,321],[477,376]],
 [[661,325],[722,340],[779,312],[855,353],[870,298],[931,276],[981,234],[926,187]]
]
export function riverAt(x:number,y:number){
 let d=144**2,hit=0
 targets.forEach((arm,j)=>{for(const [u,v] of arm){
   const ds=(x-u)**2+(y-v)**2
   if(ds<d){hit=j+1;d=ds}
 }})
 return hit
}
export function touch(s:State,x:number,y:number){
 const {stage}=s
 if(stage===3||stage===4){
   point(s,x,y)
   if(stage===3){
     s.route=riverAt(x,y)
     return
   }
   if(x<left-44||x>left+sx*(cols-1)+44||y<top-40||y>top+sy*(rows-1)+45)return
   const i=cell(s.x,s.y),last=s.pours.at(-1)
   if(last?.i===i&&s.age-last.t<.25)return
   if(s.seen===3){
     const k=closest(s.x,s.y)
     if(Math.hypot(xOf(k)-s.x,yOf(k)-s.y)<31)s.found=true
   }
   s.pours.push({i,t:s.age})
   if(s.pours.length>18)s.pours.shift()
   s.seen|=side[i]
 }else if(stage===5){s.lift=clamp((460-y)/180);s.moved=true}
 else if(waiting(s)&&Math.abs(x-640)>20)s.choice=Math.sign(x-640)
}
export function action(s:State){
 switch(s.stage){
   case 2:go(s,3);s.x=224;s.y=362;break
   case 3:if(s.route===2){go(s,4);point(s,524,348)}else touch(s,s.x,s.y);break
   case 4:if(s.found)go(s,5);else touch(s,s.x,s.y);break
   case 5:if(s.wave>=.93)go(s,6);else{s.lift=s.lift>.9?0:1;s.moved=true}break
 }
}
export function tick(s:State,dt:number,dx:number,dy:number,auto=false){
 const {p,stage}=s
 s.age+=dt;s.time+=dt
 if(stage===1||stage===6){
   if(auto&&p.big){
     const next=ledges(true).find(l=>l>p.z+2)??248
     const dest=next===248?-7:gap(next,true)
     dx=clamp((dest-p.x-p.v*1.15)*.28,-1,1)
     if(waiting(s))s.choice=-1
   }
   if(Math.abs(dx)>.035)s.moved=true
   if(waiting(s)){
     if(Math.abs(dx)>.2)s.choice=Math.sign(dx)
     else {p.t+=dt;return}
   }
   if(s.choice&&!p.fork){
     if(Math.abs(dx)>.25)s.choice=Math.sign(dx)
     dx=s.choice
     if(p.z>=211)p.fork=s.choice
   }
   steer(p,dx,dt)
   if(!p.big&&p.z>=93)go(s,2)
   if(p.big&&p.z>=291)go(s,7)
 }else if(stage===2){
   p.t+=dt;p.z+=dt*Math.exp(-s.age*.6)*3
   p.oar*=Math.exp(-dt*4);p.turn*=Math.exp(-dt*3)
   p.heel*=Math.exp(-dt*4);p.v*=Math.exp(-dt*3);p.chop=0
   if(auto&&s.age>4)action(s)
 }else if(stage===3||stage===4){
   if(dx||dy){s.moved=true;point(s,s.x+dx*246*dt,s.y+dy*246*dt)}
   if(auto){
     s.answered+=dt
     if(s.answered>=2.8){
       s.answered=0
       if(stage===3&&s.route!==2)touch(s,447,346)
       else if(stage===4&&!s.found){
         const k=closest(695,340)
         touch(s,!(s.seen&1)?494:!(s.seen&2)?861:xOf(k),yOf(k))
       }else action(s)
     }
   }
 }else if(stage===5){
   if(dx||dy||auto)s.moved=true
   s.lift=clamp(s.lift+(auto?.29:dx-dy)*dt*.8)
   s.wave=clamp(s.wave+dt*(s.lift*.19-(1-s.lift)*.125))
   if(auto&&s.wave>=1)action(s)
 }
}
