import {breakers} from './breakers'
import {type C,grad,random,line,patch} from './canvas'
import {valley} from './shore'
import {center,bearing,surface,split,stones,type Hull} from './flow'
import {clamp,fade} from './pilot'
import {stone,spray,ripples} from './current'
import {boat} from './boat'
import {buildHull,deckProjection} from './hull'
const {sin}=Math
// The view from the same boat at rest. The tongue in midstream carries
// white flecks downstream. A few leaves turn slowly in the bank eddy.
function slack(c:C,t:number,foam:HTMLCanvasElement,strength:number){
 const r=random(236)
 c.save()
 for(let j=0;j<47;j++){
   const phase=(t*.56+j*.145)%1,u=phase*phase
   const x=433-491*u+(r()-.5)*(117+352*u)
   const y=258+206*u+12*r()
   c.globalAlpha=strength*(.37+r()*.51)*sin(phase*Math.PI)
   const w=(25+82*u)*(1+r())
   if(j%3===0)c.drawImage(foam,x-w/2,y-w*.117,w,w*.18)
   else line(c,'#fff2bc',1+2*u,x,y,x+w*.49,y-3*u)
 }
 for(let i=0;i<3;i++){
   const x=989+i*74+9*sin(i+t*.68),y=362+i*36+2*sin(t+i)
   const q=(t*.35+i*.42)%1
   c.globalAlpha=strength*(1-q)*.68
   c.beginPath();c.ellipse(x,y,16+q*41,4+q*8,0,0,Math.PI*2)
   c.lineWidth=1.6;c.strokeStyle='#efe8b9';c.stroke()
   c.globalAlpha=strength
   patch(c,'#cc9645',x-14,y+2,x-3,y-4,x+14,y-3,x+4,y+3)
   line(c,'#f8e39c',1.6,x-15,y+3,x+12,y-3)
 }
 c.restore()
}
export function bend(flat=false){
 const {sky,shore}=valley(),hull=flat?null:buildHull(),wave=ripples(true)
 const rocks=[stone(45),stone(26),stone(17)],foam=[spray(12),spray(8)],surf=breakers()
 return (c:C,p:Hull,spare:number,rest=0)=>{
   const {z,t}=p
   if(flat)spare=2
   const pan=640-(.19*p.yaw+.55*bearing(z+9))*740
   const approach=p.leg?fade((62-(split(p)-z))/30)*fade((split(p)-z-5)/16):0
   const pos=p.x+center(z),h=164-63*approach+7*sin(t*1.5)+p.bob*19+p.pitch*91
   const head=4.49+surface(p,z,p.fork)
   const project=(x:number,d:number)=>{
     const k=760/Math.max(.5,d-z+4.2)
     return [pan+(center(d)+x-pos)*k,h+(head-surface(p,d,Math.sign(x)))*k,k] as const
   }
   c.drawImage(sky,clamp(pan-640,-362,360)-390,h-243)
   c.fillStyle=grad(c,h,560,'#bcae88','#656d5c','#374b40','#273e39','#454c3c','#21352f')
   c.fillRect(0,h+22,1280,760-h)
   // A pair of perspective meshes, split at the island. Render from far
   // to near, so a standing crest can hide the trough beyond it.
   const fork=split(p)
   const deck=deckProjection(p)
   const [lx,ly]=deck(-3.35,11),[rx,ry]=deck(3.35,11)
   const [a,b]=deck(-3.35,-1),[e,f]=deck(3.35,-1)
   const bow=Math.max(ly,ry)+3,stern=Math.min(b,f)-3
   const slopeL=(a-lx)/Math.max(1,b-ly),slopeR=(e-rx)/Math.max(1,f-ry)
   // Most of the reach has one surface. Split just the apron of
   // the island. Matching texture coordinates along the common edge.
   let l=h+22,rh=l
   for(let j=23;j<628;j+=5){
     const d=z+3413/j-4.2,k=j/4.49
     const half=p.leg>0&&Math.abs(d-fork)<27
     const v=(((d-p.t*.62)*13.4)%432+432)%432
     const size=Math.min(750,115000/(j+24)),u=((pos*23-pan*.36+9*sin(d+t))%768+768)%768
     const slice=Math.min(28,107500/(j*j)+1.5)
     const y=h+(head-surface(p,d,-1))*k
     const y2=half?h+(head-surface(p,d,1))*k:y
     if(half||l!==rh){
       const w=clamp(pan+(center(d)-pos)*k,0,1280)
       if(w>0&&y>l)c.drawImage(wave,u,v,size*w/1280,slice,0,l,w+.3,y-l+.74)
       if(w<1280&&y2>rh)c.drawImage(wave,u+size*w/1280,v,size*(1280-w)/1280,slice,w,rh,1280-w,y2-rh+.74)
     }else if(y>l){
       if(hull&&l>bow&&y<stern&&slopeL<=0&&slopeR>=0){
         // The deck is opaque. Leave a few extra pixels under each edge
         // and sample the same ripple coordinates as on a full strip.
         const x1=clamp(lx+(l-ly)*slopeL+3,0,1280),x2=clamp(rx+(l-ry)*slopeR-3,0,1280)
         if(x1>0)c.drawImage(wave,u,v,size*x1/1280,slice,0,l,x1,y-l+.74)
         if(x2<1280)c.drawImage(wave,u+size*x2/1280,v,size*(1280-x2)/1280,slice,x2,l,1280-x2,y-l+.74)
       }else c.drawImage(wave,u,v,size,slice,0,l,1280,y-l+.74)
     }
     l=y;rh=y2
   }
   c.globalAlpha=1
   const r=random(12)
   for(let j=0;j<55;j++){
     const q=r(),x=pan+191+(r()+r()-1)*(74+q*245)
     c.globalAlpha=(.51+.48*sin(j*10+t*4))*(1-q*.8)*(spare&&j>44?.88:1)
     c.fillStyle='#ffe2a3';c.fillRect(x+7*sin(t+j),h+q*q*334+18,3+r()*27,1+q*2)
   }
   c.globalAlpha=1
   surf.ahead(c,p,project)
   for(const b of stones(p).reverse()){
     if(b.z-z< -2||b.z-z>166)continue
     const [x,y,k]=project(b.x,b.z)
     if(x< -4*k||x>1280+4*k)continue
     const w=k*b.r
     c.globalAlpha=fade((166-b.z+z)/99)
     if(!b.x&&p.leg){
       c.drawImage(rocks[0],x-1.12*w,y-1.34*w,2.26*w,1.47*w)
       c.drawImage(rocks[1],x-.96*w,y-.87*w,1.25*w,.99*w)
     }else c.drawImage(rocks[Math.floor(b.z)%3],x-w,y-w*.87,2*w,w)
     c.drawImage(foam[0],x-1.71*w+w*.12*sin(t*3),y-w*.38,3.55*w,w*.73)
   }
   c.globalAlpha=1
   shore(c,p,pan,h)
   if(rest>0)slack(c,t,foam[1],rest)
   if(hull)hull(c,p)
   else{
     c.save();c.translate(640,420+p.bob*13);c.rotate(p.heel);c.translate(-640,-420)
     boat(c,p);c.restore()
   }
   surf.over(c,p)
   c.fillStyle=grad(c,560,160,'#1f120500','#130d0780');c.fillRect(0,560,1280,160)
 }
}
