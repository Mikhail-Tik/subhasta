import {type C,grad,line,paper,random,patch} from './canvas'
import {sack,oval} from './cloth'
import {palm,arm,tiller} from './boat'
import {team} from './team'
import type {Hull} from './flow'
const {sin,cos}=Math

export function bagSprites(){
 return [false,true].map(wet=>{
   const c=paper(300,252);c.scale(2,2);c.translate(75,78)
   sack(c,random(3),2,wet)
   return c.canvas
 })
}
export function deckProjection(p:Hull){
   const yaw=p.yaw*.81,sy=sin(yaw),cy=cos(yaw),sr=sin(p.heel),cr=cos(p.heel)
   return (x:number,z:number,h=0)=>{
     const side=x*cr+h*sr,depth=4.2+z*cy-side*sy-p.pitch*h
     const k=760/Math.max(2,depth)
     return [640+(side*cy+(z-1.45)*sy)*k,168+(3.87+p.bob*.47+x*sr-p.pitch*(z-1.7)-h*cr)*k,k] as const
   }
}

export function buildHull(){
 const grain=bagSprites(),hands=palm(),cuffs=arm(),wood=tiller()
 const colors=['#855132','#a37044','#a9774c','#ab7444','#916442']
 const r=random(502)
 const marks=Array.from({length:87},()=>[r()*5.85-2.925,r()*10,r()*3])
 return (c:C,p:Hull)=>{
   const u=deckProjection(p)
   const face=(fill:string,a:ReturnType<typeof u>,b:ReturnType<typeof u>,d:ReturnType<typeof u>,e:ReturnType<typeof u>)=>
     patch(c,fill,a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1])
   const edge=(color:string,w:number,a:ReturnType<typeof u>,b:ReturnType<typeof u>)=>line(c,color,w,a[0],a[1],b[0],b[1])
   face('#351f19',u(-3.35,-1),u(3.35,-1),u(3.35,11),u(-3.35,11))
   for(let i=0;i<19;i++){
     const x=-3.23+i*.34
     face(colors[i%5],u(x,-1),u(x+.333,-1),u(x+.333,11),u(x,11))
     edge('#ffd690a6',1.4,u(x,-1),u(x,11))
   }
   for(const [x,z,l] of marks)edge('#42251259',1,u(x,z),u(x+.02,z+l))
   for(const d of [-1,1]){
     face('#4b2616',u(3*d,-1),u(3*d,11),u(3*d,11,.63),u(3*d,-1,.63))
     for(let j=0;j<4;j++){
       const y=.154*j
       face(j%2?'#875235':'#6e402a',u(3*d,-1,y),u(3*d,11,y),u(3*d,11,y+.129),u(3*d,-1,y+.129))
     }
     for(let z=1;z<11;z+=2.7){
       face('#af7141',u(2.88*d,z),u(2.88*d,z+.2),u(2.88*d,z+.2,.71),u(2.88*d,z,.71))
       edge('#482917',4,u(2.88*d,z),u(2.88*d,z,.71))
     }
     face('#321c14',u(2.88*d,-1,.6),u(2.88*d,11,.6),u(2.88*d,11,.77),u(2.88*d,-1,.77))
     face('#b97b48',u(2.88*d,-1,.77),u(2.88*d,11,.77),u(3.34*d,11,.77),u(3.34*d,-1,.77))
     for(let i=0;i<6;i++)edge(i===0?'#ffeab3':'#7044279a',i===0?2.2:1,u((2.88+i*.077)*d,-1,.77),u((2.88+i*.077)*d,11,.77))
     for(let z=0;z<11;z+=1.4){
       const [x,y,k]=u(3.12*d,z,.77);oval(c,'#271914',x,y,k*.043,k*.024);oval(c,'#dfad6c',x-1,y-1,k*.022,k*.01)
     }
   }
   const deck=u(0,9.1,.51),l=u(-3.22,9.1,.51),b=u(3.22,9.1,.51)
   c.save();c.translate(deck[0],deck[1]);c.transform((b[0]-l[0])/450,(b[1]-l[1])/450,.072*sin(p.heel),deck[2]*.0155,0,0)
   team(c,p.t,p.effort,p.hit,p.pole,p.heel,p.pitch,p.brace)
   c.restore()
   let count=0
   for(const [z,n] of [[6.6,3],[4.64,3],[2.71,3]]){
     for(let j=0;j<n;j++){
       const [x,y,k]=u((j-1)*1.48,z+sin(count*21)*.37,.44)
       c.save();c.translate(x,y);c.rotate(.26*sin(5+count*1.48)+p.heel)
       c.scale(.0134*k,.0109*k)
       oval(c,'#26170daa',-3,24,64,21)
       c.drawImage(grain[+(count<p.wet)],-75,-78,150,126)
       c.restore();count++
     }
   }
   const shift=p.oar*269,top=564+34*p.oar**2+sin(p.t*3)*3+sin(p.t*5.3)*p.chop*10+p.hit*21
   const tilt=.14-shift*.0021,x=640+shift
   c.save();c.translate(x,top);c.rotate(-tilt);c.drawImage(wood,-50,-81,100,330);c.restore()
   for(const sign of [-1,1]){
     const a=sign===-1?0:86,xx=x+sin(tilt)*a,yy=top+cos(tilt)*a
     c.save();c.translate(xx,yy);c.scale(-sign,1)
     const pose=-Math.atan2(807-yy,493-sign*shift)*.85,grip=sign*tilt
     const wrist=(a:number,l:number,y:number)=>[-l*cos(a)-y*sin(a),-l*sin(a)+y*cos(a)] as const
     const skin=grad(c,-22,71,'#d69861','#a25832','#68321f')
     c.beginPath();c.moveTo(...wrist(pose,87,-34));c.lineTo(...wrist(grip,43,-20));c.lineTo(...wrist(grip,43,34));c.lineTo(...wrist(pose,87,34));c.fillStyle=skin;c.fill()
     c.save();c.rotate(grip);c.drawImage(hands,-119,-71,165,143);c.restore()
     c.rotate(pose);c.drawImage(cuffs,-895,-120,960,240);c.restore()
   }
 }
}
