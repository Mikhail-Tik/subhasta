import {clamp,fade,launch} from './pilot'
const {sin,cos,sqrt,abs,exp,sign}=Math
export const lengths=[106,206,143]
export const grades=[[40,78],[48,100,163],[42,89]]
export function launchHull(leg:number,seed:number,wet=0){
 return {...launch(leg>0),leg,seed,wet,yaw:0,pitch:0,bob:0,hit:0,pole:0,effort:0,speed:2.9,
    contact:-1,off:0,rough:0,loss:0,impact:0}
}
export type Hull=ReturnType<typeof launchHull>
export const shortSide=(p:Hull)=>((p.seed+p.leg)&1)?1:-1
export const split=(p:Hull)=>grades[p.leg].at(-1)!
export const center=(z:number)=>9*sin(.036*z-.9)+4*sin(.062*z+1)
export const bearing=(z:number)=>.324*cos(.036*z-.9)+.248*cos(.062*z+1)
export const bank=(z:number)=>17+1.5*sin(z*.056)
export const gapX=(p:Hull,i:number)=>p.leg===0?(i===0?4.8:-2):((i+p.seed)%2?4.2:-4.2)
export function stones(p:Hull){
 const r:{x:number,z:number,r:number}[]=[]
 grades[p.leg].forEach((z,i)=>{
   const fork=p.leg>0&&z===split(p)
   if(fork)r.push({x:0,z,r:2.15})
   for(const b of [-1,1]){
     const edge=fork?14:p.leg?8.4:8.8
     for(let j=0;j<3;j++){
       const x=(fork?0:gapX(p,i))+b*(edge+j*3.75)
       if(abs(x)<bank(z)+1)r.push({x,z:z+j*1.3,r:1.9-.24*j})
     }
   }
 })
 return r
}
// Model reach, not a survey. S in m/km. R≈depth for a wide channel.
// The mean speed for quasi-uniform flow is C√(RS).
export const chezy=(s:number,h:number)=>51*sqrt(Math.max(0,h*s*.001))
const pulse=(a:number)=>fade(1.35-abs(a))
export function gradeAt(p:Hull,z:number,side=0){
 let k=1.33
 for(const crest of grades[p.leg]){
   if(p.leg&&crest===split(p)){
     const steep=side===shortSide(p)
     if(abs(z-crest)<(steep?10:20))return steep?11:5.5
   }else k+=(6.25-1.33)*pulse((z-crest)/10)
 }
 return k
}
export function field(p:Hull,z:number,x:number){
 const slope=gradeAt(p,z,sign(x))
 const depth=2.08+.11*sin(z*.12+x*.05+p.seed)-1.76*fade((abs(x)-9)/8)
 const drift=.32*sin(z*.143+p.seed*2.1)+.23*cos(z*.071-p.seed)-x*.018
 return {slope,depth,speed:chezy(slope,depth),drift}
}
// Camera and hull use the same standing train. The exaggeration of the
// free surface makes the edge of the tongue visible from the stern.
export function surface(p:Hull,z:number,side=0){
 let v=-.002*z
 for(const e of grades[p.leg]){
   const fork=p.leg&&e===split(p),fast=fork&&side===shortSide(p)
   const w=fork?(fast?4:11):6,u=z-e
   v-=(fork?1.14:.69)*fade(.5+u/(w*2))
   v+=.23*sin((u+2)*.85-.6*sin(p.t*2))*exp(-((u-3)**2)/32)*(fast?1.8:1)
 }
 return v+.049*sin(z*1.3-p.t*2.1)
}
export function helm(p:Hull,force:number,dt:number){
 const ease=(a:number,target:number,r:number)=>a+(target-a)*(1-exp(-r*dt))
 p.t+=dt
 p.oar=ease(p.oar,clamp(force,-1,1),9)
 p.turn=ease(p.turn,p.oar,3.15)
 p.effort=ease(p.effort,p.turn,2.65)
 p.yaw=ease(p.yaw,p.effort*.275+p.turn*.103+sin(p.t*1.8)*.012+p.off,2.1)
 const f=field(p,p.z+6,p.x)
 p.chop=fade((f.slope-1.33)/5)
 p.off*=exp(-dt*2.4)
 p.hit=Math.max(0,p.hit-1.24*dt)
 p.splash=Math.max(0,p.splash-dt*1.36)
 p.pole=Math.max(0,p.pole-dt*.52)
 const direction=sign(p.x)
 p.speed=ease(p.speed,p.pole>.1?.43:f.speed*(1-.72*p.hit),3)
 p.v=ease(p.v,p.pole>0?-direction*2.8:f.drift+p.yaw*(4.2+p.speed)+p.oar*.62,1.62)
 p.x+=p.v*dt
 p.z+=p.speed*dt
 if(p.leg&&!p.fork&&p.z>=split(p)-12)p.fork=sign(p.x+11*p.yaw)||1
 // Bow and stern are the ends of a moving capsule. Resolve actual contacts
 // at the hull, never recenter in a gap. The current can pin it on the bar.
 for(const [i,b] of stones(p).entries()){
   const d=b.z-p.z
   if(d< -4.1||d>15.1)continue
   const a=clamp(d,0,11.0)
   const delta=p.x+a*p.yaw-b.x
   const rr=(2.05+b.r)**2-(d-a)**2
   if(rr<=0||delta*delta>=rr)continue
   const n=sign(delta)||-sign(b.x)||1
   p.x+=n*sqrt(rr)-delta
   if(n*p.v<0)p.v*=-.36
   if(p.contact!==i&&p.hit<.12){
     p.hit=p.splash=1;p.contact=i;p.off=n*.19;p.speed*=.39
     p.loss++;p.wet=Math.min(9,p.wet+1);p.impact=n
   }
 }
 if(abs(p.x)>bank(p.z)-3.8&&p.pole===0){
   p.pole=1;p.hit=.55;p.speed=.18;p.v=-direction*.4;p.off=-direction*.16;p.impact=-direction
 }
 for(const e of grades[p.leg]){
   if(p.z+10>=e&&p.z+10-p.speed*dt<e){
     const hard=p.leg&&e===split(p)&&p.fork===shortSide(p)
     p.splash=Math.max(p.splash,hard?1:.46)
     if(hard){p.wet=Math.min(9,p.wet+2);p.rough=2}
   }
 }
 const wave=surface(p,p.z+11,p.fork)-surface(p,p.z,p.fork)
 p.pitch=ease(p.pitch,wave*.097+.016*sin(p.t*3.2)*p.chop,3.6)
 p.bob=ease(p.bob,.11*sin(p.t*2.5)+p.chop*.27*sin(p.t*4.8)-p.hit*.18,5)
 p.heel=ease(p.heel,-.084*p.turn+.017*sin(p.t*1.55)+p.chop*.085*sin(p.t*4.77)+.19*p.impact*p.hit-.096*direction*p.pole,4.8)
}
export function coach(p:Hull){
 const i=grades[p.leg].findIndex(z=>z>p.z-1)
 const dest=i===-1?0:p.leg&&grades[p.leg][i]===split(p)?-7.4*shortSide(p):gapX(p,i)
 return clamp((dest-p.x-p.v*1.15-p.yaw*4.5)*.27,-1,1)
}
