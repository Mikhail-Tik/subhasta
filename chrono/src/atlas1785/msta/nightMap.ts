import type {Night} from './nightJourney'
import {clamp} from './pilot'

type XY=[number,number]
function trace(vertices:XY[]){
 // Round the bends on the copperplate. The same points are used for
 // tracing with the finger, carrying the boat and drawing the current.
 const curve:XY[]=[vertices[0]]
 for(let i=1;i<vertices.length-1;i++){
   const [x,y]=vertices[i]
   const [a,b]=vertices[i-1],[u,v]=vertices[i+1]
   curve.push([x+.19*(a-x),y+.19*(b-y)],[x+.19*(u-x),y+.19*(v-y)])
 }
 curve.push(vertices.at(-1)!)
 let d=0
 const points=curve.map(([x,y],i)=>{
   if(i>0)d+=Math.hypot(x-curve[i-1][0],y-curve[i-1][1])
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

// Traced on the 1776 impression at its native resolution. Screen coordinates
// in the 1280 × 720 reference view. These lengths are not sailing distances.
export const tvertsa=trace([
 [708,430],[698,433],[692,431],[687,426],[681,424],[670,428],[658,424],
 [648,433],[636,440],[629,451],[618,449],[606,451],[601,443],[592,441],
 [592,421],[585,412],[584,407],[586,399],[583,385],[582,375],[570,366],
 [570,354],[559,346]
])
export const volgaOut=trace([
 [708,430],[718,430],[729,426],[740,430],[749,431],[759,425],[769,431],
 [778,430],[792,436],[800,434],[813,436],[822,423],[833,410],[840,403],
 [840,391],[847,378],[849,366],[860,351],[867,343],[878,339],[888,332]
])
export const volgaIn=trace([
 [631,564],[621,552],[624,534],[634,520],[649,509],[650,497],[658,488],
 [668,481],[672,471],[681,462],[697,452],[705,443],[708,430]
])
export const msta=trace([
 [546,319],[541,311],[541,302],[535,288],[530,282],[526,273],[516,270],
 [512,266],[510,251],[507,248],[493,247],[487,239],[479,237],[471,240],
 [461,238],[453,234],[442,235],[434,232],[423,233],[418,229],[407,222],
 [402,230],[397,226],[390,217],[383,208],[380,189],[371,192],[362,187],
 [352,180],[341,180],[338,198],[332,204],[325,222],[321,230],[299,229],
 [292,214],[276,216],[273,227],[263,239],[258,250],[250,252],[242,248]
])
export const mill=trace([[559,346],[558,337],[549,330],[546,319]])
const torzhokD=tvertsa.near(592,441).along,riverD=tvertsa.near(584,390).along
export const mapInitial=()=>({
 mapX:708,mapY:430,along:0,destination:0,drift:false,mapAge:0,lookX:708,lookY:430,
 mapSpeed:0,heading:Math.PI,halo:1,caspy:0,ilmen:0,penX:708,penY:430
})
export function position(s:Night){
 return s.along<0?volgaOut.at(-s.along):tvertsa.at(s.along)
}
export function mapTouch(s:Night,x:number,y:number){
 const t=tvertsa.near(x,y),v=volgaOut.near(x,y),w=volgaIn.near(x,y)
 const label=(u:number,v:number,r:number)=>Math.abs(x-u)<r&&Math.abs(y-v)<24
 const town=Math.hypot(x-559,y-346)<19||label(706,285,124)
 const torzhok=label(506,482,71)
 const home=Math.hypot(x-708,y-430)<13||label(764,499,54)
 const river=label(474,402,56),volga=label(903,483,58)
 const beyond=Math.min(msta.near(x,y).range,mill.near(x,y).range)
 const gap=Math.min(t.range,v.range,w.range)
 if(!town&&!home&&!torzhok&&!river&&!volga){
   if(label(360,296,52)||beyond<gap&&beyond<42){s.route=3;return}
   if(gap>60)return
 }
 s.mapAge=0
 s.drift=!town&&!home&&!torzhok&&!river&&(volga||Math.min(v.range,w.range)<t.range)
 if(s.drift){s.route=1;s.destination=-106;return}
 s.route=0
 // A tap on the far town reaches Torzhok first. Following the river
 // by hand lets the boat cover the whole distance in one gesture.
 if(home)s.destination=0
 else if(river)s.destination=riverD
 else if(torzhok)s.destination=torzhokD
 else if(town||t.along>tvertsa.length-18){
   s.destination=s.destination>62||s.along>62?tvertsa.length:torzhokD
 }else s.destination=t.along
}
export function mapTick(s:Night,dt:number,auto:boolean){
 s.mapAge+=dt
 if(auto){s.route=0;s.drift=false;s.destination=tvertsa.length}
 const dist=s.destination-s.along,pace=s.drift?144:auto?158:236
 const speed=Math.sign(dist)*Math.min(pace,Math.sqrt(2*1100*Math.abs(dist)))
 s.mapSpeed+=clamp(speed-s.mapSpeed,-dt*1200,dt*1200)
 const step=s.mapSpeed*dt
 if(Math.abs(dist)<=Math.abs(step)&&step*dist>=0){
   s.along=s.destination;s.mapSpeed=0
 }else s.along=clamp(s.along+step,-106,tvertsa.length)
 if(s.along>=tvertsa.length-.05&&s.destination===tvertsa.length&&s.route!==3)s.route=2
 const spot=position(s)
 const course=s.along<0?volgaOut:tvertsa
 const a=course.at(Math.abs(s.along)-15),b=course.at(Math.abs(s.along)+15)
 const target=Math.atan2(b.y-a.y,b.x-a.x)+(s.along<0&&!s.drift?Math.PI:0)
 const delta=target-s.heading
 s.heading+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*10)),-dt*6,dt*6)
 s.lookX+=(spot.x-s.lookX)*(1-Math.exp(-dt*5))
 s.lookY+=(spot.y-s.lookY)*(1-Math.exp(-dt*5))
 s.penX+=(s.x-s.penX)*(1-Math.exp(-dt*26))
 s.penY+=(s.y-s.penY)*(1-Math.exp(-dt*26))
 s.halo=clamp(s.halo+(!s.drift&&s.along===0?dt:-dt)*6)
 s.caspy=clamp(s.caspy+(s.drift?dt:-dt)*3.6)
 s.ilmen=clamp(s.ilmen+(s.route===2?dt:-dt)*3.6)
}
export function mapMessage(s:Night){
 if(s.route===2)return 'Ты у канала. Дальше через Цну и Мстино на Мсту.'
 if(s.route===1)return 'Волга сносит к Каспию. Попробуй другой путь от Твери.'
 if(s.route===3)return 'Мста за каналом. Как добраться до него от Твери?'
 if(s.along>98)return 'Тянешь против течения. Веди барку до Волочка.'
 return 'Как ты попал на Мсту? Веди барку из Твери к Волочку.'
}
