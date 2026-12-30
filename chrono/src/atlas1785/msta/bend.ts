import {type C,grad,random,line,patch} from './canvas'
import {valley} from './groves'
import {bank,center,bearing,surface,split,shortSide,stones,grades,type Hull} from './flow'
import {clamp,fade} from './pilot'
import {stone,spray,ripples} from './current'
import {boat} from './boat'
import {buildHull} from './hull'
const {sin,abs}=Math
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
 const {sky,trees}=valley(),hull=flat?null:buildHull(),wave=ripples()
 const rocks=[stone(45),stone(26),stone(17)],foam=[spray(12),spray(8)]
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
   for(const s of [-1,1]){
     let prev=h+22
     const step=spare===2?7:4
     for(let j=23;j<688;j+=step){
       const d=z+3413/j-4.2,k=j/4.49
       const y=h+(head-surface(p,d,s))*k
       const x=pan+(center(d)-pos)*k
       const w=Math.max(0,Math.min(1280,x))
       const left=s<0?0:w,width=s<0?w:1280-w
       if(width>0&&y>prev){
         const v=(((d-p.t*.62)*13.4)%432+432)%432
         const size=Math.min(750,115000/(j+24)),u=768+((pos*23-pan*.36+9*sin(d+t))%657)
         const delta=y-prev
         c.globalAlpha=.87
         c.drawImage(wave,u+size*left/1280,v,size*width/1280,Math.min(28,step*21500/(j*j)+1.5),left,prev,width,delta+.8)
         if(p.leg&&s===shortSide(p)&&abs(d-fork)<6){
            c.globalAlpha=fade((6-abs(d-fork))/3)*.77;c.fillStyle=d<fork?'#173733':'#d2d7bf';c.fillRect(left,prev,width,delta+.6)
         }
       }
       prev=y
     }
   }
   c.globalAlpha=1
   const r=random(12)
   for(let j=0;j<(spare?48:146);j++){
     const q=r(),x=pan+191+(r()+r()-1)*(74+q*245)
     c.globalAlpha=(.51+.48*sin(j*10+t*4))*(1-q*.8)
     c.fillStyle='#ffe2a3';c.fillRect(x+7*sin(t+j),h+q*q*334+18,3+r()*27,1+q*2)
   }
   c.globalAlpha=1
   for(let j=Math.floor((z+206)/9);j*9-z>1;j--){
      const d=j*9
      for(const s of [-1,1]){
        const [x,y,k]=project(bank(d)*s,d)
        const w=k*(23+4*sin(j*.72)),height=k*(s<0?6.4+3*sin(j*.51+s):12+3.8*sin(j*.51+s))
        const left=x+s*w*.34-.5*w
        if(left>1280||left+w<0)continue
        const a=trees[s<0?(j%11===2?0:2):1+2*(j%2)]
        c.globalAlpha=clamp((207-d+z)/146)
        if(spare<2&&d-z<122){
          c.save();c.globalAlpha*=.38;c.translate(left,y);c.scale(1,-1);c.drawImage(a,0,-height*.55,w,height*.6);c.restore()
        }
        c.drawImage(a,left,y-height*.945,w,height)
      }
   }
   c.globalAlpha=1
   for(const e of grades[p.leg]){
     if(e-z< -1||e-z>150)continue
     const two=p.leg&&e===fork
     for(const s of [-1,1]){
       const sharp=two&&s===shortSide(p)
       const [mid,v,k]=project(s*7.4,e-1)
       const alpha=fade((157-e+z)/95)
       c.globalAlpha=alpha
       if(sharp){
         const g=grad(c,v-.25*k,1.1*k,'#b8cec2','#627e6f','#203630')
         patch(c,g,mid-5.5*k,v,mid+5.5*k,v,mid+6*k,v+.92*k,mid-6*k,v+.92*k)
         line(c,'#e2edd9',k*.105,mid-5.5*k,v,mid+5.5*k,v)
         line(c,'#ffedb7',k*.056,mid-4.8*k,v+3,mid+4.8*k,v+3)
       }
       for(let i=0;i<(two&&!sharp?7:14);i++){
         const f=(t*(sharp?1.32:.8)+i*.813)%1
         const d=e+(sharp?4:1)+sin(i*2.1+s)*3+f*3
         const [x,y,m]=project(s*(7.5+sin(i*33)*5.3),d)
         if(d<z-.2||x< -4*m||x>1280+4*m)continue
         c.globalAlpha=alpha*sin(f*3.14)*(sharp?.94:two?.28:.79)
         c.drawImage(foam[i%2],x-4*m,y-(.94+f*.23)*m,8*m,(sharp?2:1.42)*m)
       }
       c.globalAlpha=1
     }
   }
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
   if(rest>0)slack(c,t,foam[1],rest)
   if(hull)hull(c,p)
   else{
     c.save();c.translate(640,420+p.bob*13);c.rotate(p.heel);c.translate(-640,-420)
     boat(c,p);c.restore()
   }
   if(p.splash>0||p.chop>.32){
    for(let i=0;i<(spare?58:153);i++){
     const u=(p.t*1.41+i*.461)%1,s=i%2?-1:1
     const power=(.24+p.splash)*(.39+1.23*r())+p.chop*.23
     const x=640+s*(242+334*r()+u*(r()-.48)*300),y=546-111*r()-u*(1-u)*954*power
     c.globalAlpha=Math.min(1,p.chop+p.splash)*sin(u*3.14)
     line(c,'#ffffeed9',.7+r()*2,x,y,x+s*(r()-.5)*5,y+(u-.5)*19)
    }
    c.globalAlpha=1
   }
   c.fillStyle=grad(c,560,160,'#1f120500','#130d0780');c.fillRect(0,560,1280,160)
 }
}
