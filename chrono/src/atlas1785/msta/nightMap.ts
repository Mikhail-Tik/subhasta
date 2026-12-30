import type {Night} from './nightJourney'
import {clamp} from './pilot'

type XY=[number,number]
function trace(vertices:XY[]){
 let d=0
 const points=vertices.map(([x,y],i)=>{
   if(i>0)d+=Math.hypot(x-vertices[i-1][0],y-vertices[i-1][1])
   return {x,y,d}
 })
 function at(m:number){
   m=clamp(m,0,d)
   let j=1
   while(j<points.length-1&&points[j].d<m)j++
   const a=points[j-1],b=points[j],f=(m-a.d)/(b.d-a.d)
   return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}
 }
 function near(x:number,y:number){
   let range=Infinity,along=0
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y
     const f=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy))
     const r=Math.hypot(x-a.x-dx*f,y-a.y-dy*f)
     if(r<range){range=r;along=a.d+(b.d-a.d)*f}
   }
   return {range,along}
 }
 return {points,length:d,at,near}
}

// Registration on the 1776 plate. See nightEngrave.ts. Distances below are
// lengths on the displayed engraving (pixels), never navigation distances.
export const tvertsa=trace([
 [780,485],[765,490],[750,489],[733,477],[724,475],[703,480],[685,474],
 [665,495],[651,501],[636,524],[614,520],[594,522],[584,512],[566,506],
 [565,481],[560,468],[550,450],[550,436],[554,425],[548,401],[547,386],
 [527,370],[525,345],[504,330]
])
export const volgaOut=trace([
 [780,485],[795,485],[809,478],[817,477],[837,485],[857,486],[871,478],
 [882,478],[901,487],[916,484],[942,496],[953,492],[980,496],[1003,458],
 [1022,439],[1022,412],[1036,383],[1041,360],[1060,340],[1066,326],[1095,300],[1123,290]
])
export const volgaIn=trace([
 [604,723],[624,680],[639,656],[656,642],[678,617],[681,597],
 [711,580],[722,560],[751,530],[762,526],[780,485]
])
export const msta=trace([
 [480,279],[473,266],[473,250],[461,235],[449,211],[442,196],
 [421,190],[416,184],[409,158],[400,151],[382,148],[368,133],[353,129],
 [343,133],[326,127],[302,122],[284,125],[258,110],[241,111],[234,104],
 [219,109],[189,113],[181,106],[175,86],[154,72],[140,54],[122,61],
 [116,68],[108,93],[88,95],[43,75],[16,75],[-4,91]
])
export const mill=trace([[504,330],[505,311],[486,297],[480,279]])
export const mapInitial=()=>({
 mapX:780,mapY:485,along:0,destination:0,drift:false,mapAge:0,lookX:780,lookY:485
})
export function position(s:Night){
 return s.along<0?volgaOut.at(-s.along):tvertsa.at(s.along)
}
export function mapTouch(s:Night,x:number,y:number){
 const t=tvertsa.near(x,y),v=volgaOut.near(x,y),w=volgaIn.near(x,y)
 const town=Math.hypot(x-504,y-330)<56||Math.abs(x-698)<132&&Math.abs(y-283)<28
 const torzhok=Math.abs(x-445)<86&&Math.abs(y-493)<37
 const home=Math.hypot(x-780,y-485)<21||Math.abs(x-808)<65&&Math.abs(y-426)<27
 if(Math.abs(x-461)<59&&Math.abs(y-399)<27){s.drift=false;s.route=0;s.destination=tvertsa.points[19].d;return}
 if(Math.abs(x-327)<50&&Math.abs(y-199)<26){s.route=3;return}
 if(!town&&!home&&!torzhok&&Math.min(t.range,v.range,w.range)>82){
   if(msta.near(x,y).range<64||mill.near(x,y).range<49)s.route=3
   return
 }
 s.mapAge=0
 s.drift=!town&&!home&&!torzhok&&Math.min(v.range,w.range)<t.range
 if(s.drift){s.route=1;s.destination=-178;return}
 s.route=0
 // An isolated tap at the far town first takes the pilot as far as
 // Torzhok. A finger tracing the river can lead her in one gesture.
 if(home)s.destination=0
 else if(torzhok)s.destination=tvertsa.points[13].d
 else if(town||t.along>tvertsa.length-32){
   s.destination=s.destination>115||s.along>115?tvertsa.length:tvertsa.points[13].d
 }else s.destination=t.along
}
export function mapTick(s:Night,dt:number,auto:boolean){
 s.mapAge+=dt
 if(auto){s.route=0;s.drift=false;s.destination=tvertsa.length}

 const dist=s.destination-s.along
 const pace=s.drift?125:auto?155:365
 s.along+=clamp(dist,-pace*dt,pace*dt)
 if(s.along>=tvertsa.length-.05&&s.destination===tvertsa.length&&s.route!==3)s.route=2
 const spot=position(s)
 s.lookX+=(spot.x-s.lookX)*(1-Math.exp(-dt*4))
 s.lookY+=(spot.y-s.lookY)*(1-Math.exp(-dt*4))
}
export function mapMessage(s:Night){
 if(s.route===2)return 'Ты у канала. Дальше через Цну и Мстино на Мсту.'
 if(s.route===1)return 'Волга сносит к Каспию. Попробуй другой путь от Твери.'
 if(s.route===3)return 'Мста за каналом. Как добраться до него от Твери?'
 if(s.along>180)return 'Тянешь против течения. Веди барку до Волочка.'
 return 'Как ты попал на Мсту? Веди барку из Твери к Волочку.'
}
