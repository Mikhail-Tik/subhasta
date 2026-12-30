import {clamp,fade,launch} from './pilot'
const {sin,cos,sqrt,abs,exp,sign}=Math
export const lengths=[94,204,131]
export const grades=[[40,78],[48,100,163],[42,89]]
export function launchHull(leg:number,seed:number,wet=0){
 return {...launch(leg>0),leg,seed,wet,yaw:0,pitch:0,bob:0,hit:0,pole:0,effort:0,drench:0,brace:0,rumble:0,speed:2.9,
    contact:-1,push:0,ground:false,off:0,rough:0,loss:0,impact:0,strike:0,struckSide:0}
}
export type Hull=ReturnType<typeof launchHull>
export const shortSide=(p:Hull)=>((p.seed+p.leg)&1)?1:-1
export const split=(p:Hull)=>grades[p.leg].at(-1)!
export const center=(z:number)=>9*sin(.036*z-.9)+4*sin(.062*z+1)
export const bearing=(z:number)=>.324*cos(.036*z-.9)+.248*cos(.062*z+1)
export const bank=(z:number)=>17+1.5*sin(z*.056)
export const gapX=(p:Hull,i:number)=>p.leg===0?(i===0?4.5:-1.6):((i+p.seed)%2?4.2:-4.2)
// A given reach has two possible layouts. Keep the immutable rows of
// rocks out of the per-step allocator. Return a copy only to the painter.
const rows=new Map<number,{x:number,z:number,r:number}[]>()
export function stones(p:Hull){return stoneRow(p).slice()}
function stoneRow(p:Hull){
 const key=p.leg*2+(p.seed&1),row=rows.get(key)
 if(row)return row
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
 rows.set(key,r)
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
 const previous=p.z,stern=p.x,angle=p.yaw
 const f=field(p,p.z+6,p.x)
 p.chop=fade((f.slope-1.33)/5)
 p.off*=exp(-dt*2.4)
 p.strike=Math.max(0,p.strike-dt)
 p.hit=Math.max(0,p.hit-1.24*dt)
 p.splash=Math.max(0,p.splash-dt*1.36)
 p.pole=Math.max(0,p.pole-dt*.63)
 const direction=sign(p.x)
 const target=p.effort*.275+p.turn*.103+sin(p.t*1.8)*.012+p.off
 const backing=p.pole>0
 p.yaw=ease(p.yaw,backing?p.push*.12+.15*target:target,backing?3.4:2.1)
 p.speed=ease(p.speed,backing?(p.ground ? .26 : 1.1):f.speed*(1-.72*p.hit),3)
 p.v=ease(p.v,backing?p.push*3.4:f.drift+p.yaw*(4.2+p.speed)+p.oar*.62,backing?4.2:1.62)
 p.x+=p.v*dt
 p.z+=p.speed*dt
 // Test both ends of the deck. Poling starts when the shallows take
 // the bow or stern, before the hull could reach the shoreline.
 const bow=p.x+11*p.yaw
 if(!backing&&(abs(p.x)>bank(p.z)-3.8||abs(bow)>bank(p.z+11)-3.8)){
   const d=abs(bow)>abs(p.x)?-sign(bow):-direction
   p.ground=true;p.push=d;p.pole=1;p.hit=.55;p.speed=.18;p.v=d*.4;p.off=d*.16;p.impact=d
 }
 // The sides extend to ±3.34 m. The core extends 1.29 m to either
 // side, with a further 2.05 m rounded around the ends. Project the
 // nearest point in the moving core and resolve along the true normal.
 const rocks=stoneRow(p),norm=1+p.yaw*p.yaw,unit=1/sqrt(norm)
 for(let iter=0;iter<10;iter++){
   let done=true
   for(const b of rocks){
     const d=b.z-p.z
     if(d< -5.5||d>16.5)continue
     const across=b.x-p.x
     const a=clamp((d+across*p.yaw)/norm,0,11)
     const sideCore=clamp((across-d*p.yaw)*unit,-1.29,1.29)*unit
     const dx=a*p.yaw+sideCore-across,dz=a-sideCore*p.yaw-d
     const r=2.05+b.r
     if(dx*dx+dz*dz>=r*r-1e-9)continue
     const dist=Math.max(1e-7,sqrt(dx*dx+dz*dz))
     const nx=dx/dist,nz=dz/dist
     const normal=nx*p.v+nz*p.speed
     p.x+=nx*(r-dist+.0001);p.z+=nz*(r-dist+.0001)
     if(normal<0){p.v-=1.14*normal*nx;p.speed-=1.14*normal*nz}
     const side=b.x===0?(sign(dx)||1):-sign(b.x)
     if(abs(p.contact-b.z)>3.1&&p.hit<.12){
       p.hit=p.splash=1;p.contact=b.z;p.off=side*.19;p.speed*=.39
       p.loss++;p.wet=Math.min(9,p.wet+1);p.impact=side
       p.strike=1.9;p.struckSide=abs(dx-dz*p.yaw)<.65?0:sign(dx-dz*p.yaw)
     }
     // A grazing contact needs a short push. A full stroke on each
     // side in succession would keep the boat pinned above the fork.
     if(nz<-.35&&p.pole<.36){p.ground=false;p.push=side;p.pole=.42+.55*nz**4}
     done=false
   }
   if(done)break
   // Seated between two stones: retain last feasible pose while poling off.
   if(iter===9){p.x=stern;p.z=previous;p.yaw=angle}
 }
 if(p.leg&&!p.fork&&p.z>=split(p)-11)p.fork=sign(p.x+11*p.yaw)||1
 for(const e of grades[p.leg]){
   if(p.z+10>=e&&previous+10<e){
     const hard=p.leg&&e===split(p)&&p.fork===shortSide(p)
     p.splash=Math.max(p.splash,hard?1:.46)
     if(hard&&!p.rough){p.wet=Math.min(9,p.wet+2);p.rough=2}
   }
 }
 // From the stern we feel three separate moments. The bow passes
 // over the lip, the wave breaks against the waist, then the stern
 // crosses and the load settles. The time comes from distance to water.
 let drop=0,rise=0,rock=0,breaking=0,brace=0,roar=0
 for(const e of grades[p.leg]){
   const d=p.z-e
   if(d< -52||d>25)continue
   const strength=p.leg&&e===split(p)?(p.fork===shortSide(p)?1.08:.69):1
   const bell=(at:number,width:number)=>exp(-(((d-at)/width)**2))
   drop+=bell(-7.2,3.85)*strength
   rise+=bell(.4,3.4)*strength
   rock+=(bell(-7.6,3.1)-.87*bell(-2,3.4)+.5*bell(3.3,4))*strength*(sin(e*3)>0?1:-1)
   breaking+=strength*(.91*bell(-5.4,3.9)+.64*bell(.35,3.3))
   brace+=strength*bell(-6.5,6.6)
   roar+=strength*fade((d+39)/25)*fade((22-d)/17)
 }
 p.brace=ease(p.brace,brace,6)
 p.rumble=ease(p.rumble,roar,4)
 p.drench=ease(p.drench,breaking,9)
 const wave=surface(p,p.z+11,p.fork)-surface(p,p.z,p.fork)
 p.pitch=ease(p.pitch,wave*.068-.126*drop+.109*rise+.016*sin(p.t*3.2)*p.chop,3.6)
 p.bob=ease(p.bob,.11*sin(p.t*2.5)+p.chop*.105*sin(p.t*4.8)+.42*drop-.27*rise-p.hit*.18,5)
 p.heel=ease(p.heel,-.084*p.turn+.017*sin(p.t*1.55)+p.chop*.036*sin(p.t*4.77)+.179*rock+.19*p.impact*p.hit-.096*direction*p.pole,4.8)
}
export function coach(p:Hull){
 const i=grades[p.leg].findIndex(z=>z>p.z-1)
 const dest=i===-1?0:p.leg&&grades[p.leg][i]===split(p)?-7.4*shortSide(p):gapX(p,i)
 return clamp((dest-p.x-p.v*1.15-p.yaw*4.5)*.27,-1,1)
}
