export const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(n,b))
export const fade=(n:number)=>clamp(n)**2*(3-2*clamp(n))
export type Pilot={x:number,v:number,oar:number,turn:number,t:number,z:number,chop:number,heel:number,splash:number,wet:number,big:boolean,fork:number}
export const launch=(big=false):Pilot=>({x:0,v:0,oar:0,turn:0,t:0,z:0,chop:0,heel:0,splash:0,wet:0,big,fork:0})
export const ledges=(big:boolean)=>big?[57,119,189,248]:[48,79]
export function gap(z:number,big:boolean){
 const i=ledges(big).indexOf(z)
 return big?[5,-6,7,0][i]:[-2,2][i]
}
export function steer(p:Pilot,want:number,dt:number){
 const approach=(to:number,from:number,rate:number)=>from+(to-from)*(1-Math.exp(-rate*dt))
 p.oar=approach(clamp(want,-1,1),p.oar,8)
 p.turn=approach(p.oar,p.turn,2.05)
 const stone=ledges(p.big).reduce((a,b)=>Math.abs(p.z+11-a)<Math.abs(p.z+11-b)?a:b)
 if(p.big&&!p.fork&&p.z>=211)p.fork=p.x<0?-1:1
 const offset=p.x-(stone===248?7*p.fork:gap(stone,p.big)), dist=stone-p.z-11
 const strike=fade((Math.abs(offset)-(stone===248?2:p.big?2.65:6.5))/2.2)
 p.chop=fade((21-Math.abs(dist+4))/15)
 p.v=approach(p.turn*4-.037*p.x+Math.sin(p.t*1.3)*.27*p.chop,p.v,1.58)
 const speed=3.35+p.chop*(stone===248&&p.fork===1?3.4:1.74)
 const advance=speed*dt
 const prev=p.x
 p.x+=p.v*dt
 // The shoulders of the tongue spill laterally around the stones.
 // Constrain the entire hull, including the stern as it passes.
 let lo=-13,hi=13
 for(const lip of ledges(p.big)){
   if(lip===248&&!p.fork)continue
   const center=lip===248?p.fork*7:gap(lip,p.big)
   const d=lip-p.z-advance
   const w=(lip===248?3.25:p.big?4.2:7.3)+Math.max(0,d-14,-d-1)**2*.061
   lo=Math.max(lo,center-w);hi=Math.min(hi,center+w)
 }
 p.x=clamp(p.x,lo,hi)
 if((prev-p.x)*p.v>=0)p.v*=Math.exp(-6*dt)
 p.heel=approach(-p.turn*.035+p.chop*.027*Math.sin(p.t*5)+clamp((p.x-prev)/Math.max(.001,dt),-4,4)*.004,p.heel,5)
 p.splash=Math.max(0,p.splash-dt*1.25)
 if(dist>0&&dist<=advance){
   p.splash=.36+.64*strike
   if(stone===248&&p.fork===1){p.splash=1;p.wet+=2}
   else if(stone!==248&&p.big&&strike>.12)p.wet+=strike>.43?2:1
 }
 p.t+=dt;p.z+=advance
}
