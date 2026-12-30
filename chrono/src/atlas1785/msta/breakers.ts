import {type C,paper,grad,line,random} from './canvas'
import {type Hull,grades,split,gapX,shortSide} from './flow'
import {fade,clamp} from './pilot'
import {deckProjection} from './hull'

const {sin,cos,PI}=Math
type Project=(x:number,d:number)=>readonly [number,number,number]

// A standing roller has a dark upstream face and a broken white lip.
// Cache the fine brushwork once. The three crests are out of phase.
function crest(seed:number){
 const c=paper(460,150),r=random(seed),phase=seed*7
 const h=(t:number)=>120-Math.max(0,sin(t*PI))**1.2*(59+14*sin(11*t+phase)+6*sin(31*t)+4*sin(45*t+phase)+4*sin(84*t))
 c.beginPath();c.moveTo(0,120)
 for(let i=0;i<=460;i+=2)c.lineTo(i,h(i/460))
 c.quadraticCurveTo(243,161,0,120)
 c.fillStyle=grad(c,40,102,'#d3e3c7','#74a99e','#335e58cc','#16363900');c.fill()
 for(let i=0;i<250;i++){
   const f=r(),x=f*460,y=h(f),len=r()*(120-y),d=sin(5*f+phase)*12
   line(c,i%3?'#eaffef30':'#102f3260',r()*3,x,y+2,x+d,y+len)
 }
 for(let i=0;i<1550;i++){
   const t=r(),a=sin(t*PI),q=r(),u=2+q*q*11
   const y=h(t)+(r()+r()-1)*(8+26*a)
   c.globalAlpha=a*(.24+.73*r());c.fillStyle=i%3?'#fffdea':'#c6e2d9'
   c.beginPath();c.ellipse(t*460,y,u,u*.58,r()-.5,0,2*PI);c.fill()
 }
 c.globalAlpha=1
 for(let i=0;i<380;i++){
   const t=r(),x=t*460,y=h(t)-r()**2*46*sin(PI*t)
   line(c,'#fffdebca',r()*2+.47,x,y,x-1,y+r()*4)
 }
 return c.canvas
}
function veil(seed:number){
 const c=paper(420,278),r=random(seed)
 for(let i=0;i<530;i++){
   const t=r(),a=sin(t*PI),x=32+t*361,y=268-(.18+.82*r())*a*251
   const k=.5+3*r()**2
   line(c,i%4?'#fffce8ec':'#bcddd4bb',k,x,y,x+4*(.55-t),y+k*(.8+r()))
 }
 return c.canvas
}
export function breakers(){
 const ridges=[crest(19),crest(47),crest(8)],mist=[veil(2),veil(53)]
 function ahead(c:C,p:Hull,project:Project){
   const fork=split(p)
   for(let j=grades[p.leg].length-1;j>=0;j--){
     const e=grades[p.leg][j],dist=e-p.z
     if(dist>136||dist< -14)continue
     const twin=p.leg&&fork===e
     for(const lane of twin?[-1,1]:[0]){
       const steep=twin&&shortSide(p)===lane
       const mid=twin?lane*7.5:gapX(p,j)
       const power=steep?1.23:twin?.51:.93
       const alpha=fade((136-dist)/68)*fade((dist+14)/9)
       if(dist>1){
         const [x,y,k]=project(mid,e+1.6),[u,v,l]=project(mid*.88,e-6)
         const w=(twin?4.56:6.7)*k,b=(twin?4.9:7.7)*l
         c.globalAlpha=alpha*fade((dist-1)/8)
         const g=grad(c,y,Math.max(1,v-y),'#102e2de8','#193f3de0','#24565069','#324b4100')
         c.beginPath();c.moveTo(u-b,v)
         c.quadraticCurveTo(x-w,y+1.1*k,x-w*.62,y)
         c.quadraticCurveTo(x,y-.32*k,x+w*.63,y)
         c.quadraticCurveTo(x+w,y+k,u+b,v);c.closePath();c.fillStyle=g;c.fill()
         if(steep){
           c.beginPath();c.moveTo(x-w*.87,y);c.quadraticCurveTo(x,y-.38*k,x+w*.87,y)
           c.strokeStyle='#e2f0cb';c.lineWidth=k*.082;c.stroke()
         }
       }
       for(let i=0;i<6;i++){
         const s=i%2?1:-1,d=e+7.3-i*1.44+sin(i*3.1+p.t*2)*.33
         if(d-p.z<.15)continue
         const off=(twin?1.3:1.5)+.51*i
         const [x,y,m]=project(mid+s*off,d)
         const w=(twin?4.6:6.4)*m
         if(x< -w||x>1280+w||y>820)continue
         const a=power*(.66+.23*sin(3.76*p.t+i*3.72)+.26*cos(i*2.44))
         const h=(.87+1.56*a)*m
         c.globalAlpha=alpha*fade((d-p.z-.15)/3)*clamp(.36+.6*power)
         c.drawImage(ridges[(i+j)%3],x-w/2,y-.89*h,w,h)
       }
     }
   }
   c.globalAlpha=1
 }
 function over(c:C,p:Hull){
   const power=clamp(p.drench+p.hit*.58)
   if(power<.005)return
   const u=deckProjection(p)
   for(const s of [-1,1]){
     const side=clamp(power*(.84+.19*sin(p.t*5+s*2)+s*p.heel))
     const [x,y]=u(3.22*s,6,.7)
     c.save();c.translate(x,y);c.scale(s,1)
     const high=114+side*198
     c.globalAlpha=side*.91
     c.drawImage(ridges[s+1],-28,75-high*.7,493,high*.92)
     for(let i=0;i<3;i++){
       const t=(p.t*1.38+.334*i+(s+1)*.09)%1
       c.globalAlpha=side*sin(PI*t)*(.72-i*.13)
       c.drawImage(mist[i%2],-176-216*t+18*sin(i*55),60-4*t*(1-t)*high*.87,392+225*t,high)
     }
     c.restore()
   }
 }
 return {ahead,over}
}
