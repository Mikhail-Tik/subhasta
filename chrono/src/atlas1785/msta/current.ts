import {grad,line,paper,patch,random,type C} from './canvas'
import {clamp,fade,gap,ledges,type Pilot} from './pilot'
const sin=Math.sin,cos=Math.cos
// Two independent wave trains. Project horizontal strips onto the water plane.
export function ripples(compact=false){
 const w=768,h=432,c=paper(w,h),r=random(39)
 const field=c.createImageData(w,h),a=field.data
 const noise=Float32Array.from({length:65536},r)
 function f(x:number,y:number){
   const ix=Math.floor(x),iy=Math.floor(y),b=x-ix,d=y-iy
   const l=ix&255,u=(ix+1)&255,t=(iy&255)*256,v=((iy+1)&255)*256
   return (noise[l+t]*(1-b)+noise[u+t]*b)*(1-d)+(noise[l+v]*(1-b)+noise[u+v]*b)*d
 }
 for(let i=0;i<a.length;i+=4){
   const x=(i>>2)%w/w,y=Math.floor((i>>2)/w)/h,dx=256*x,dy=256*y
   const n=f(dx*.25,dy+f(dx*.0625,dy*.125)*4)
   const b=n*.48+f(dx*.5,dy*2+n*3)*.28+f(dx,dy*4)*.14+r()*.1
   const k=b>.5?1:0
   a[i]=k?236:12;a[i+1]=k?229:25;a[i+2]=k?197:24;a[i+3]=Math.min(251,(k?270:470)*Math.abs(.52-b)+Math.max(0,b-.78)*1400)
 }
 c.putImageData(field,0,0)
 // A full period plus just enough guard pixels for the largest slice.
 const tiles=compact?2:3,pair=paper(w*tiles,compact?h+30:h*2)
 for(let m=0;m<tiles;m++)for(let j=0;j<2;j++)pair.drawImage(c.canvas,m*w,j*h)
 return pair.canvas
}
export function stone(seed:number){
 const c=paper(360,160),r=random(seed)
 const a=[5,142,38,69+r()*41,91,39+r()*44,177,9+r()*54,257,31+r()*50,320,81+r()*25,355,144]
 c.beginPath();c.moveTo(5,142);for(let k=2;k<a.length;k+=2)c.lineTo(a[k],a[k+1]);c.closePath();c.clip()
 c.fillStyle=grad(c,20,128,'#ad8664','#6f6050','#373b35','#222b29');c.fillRect(0,0,360,160)
 for(let i=0;i<140;i++){
   const x=r()*360,y=r()*140,m=r()*74
   patch(c,['#fff8ce11','#765b4818','#191b1b37'][i%3],x,y,x+m,y-m*.58,x+m*1.35,y-m*.24,x+5,y+12)
 }
 for(let i=0;i<4600;i++){
   c.fillStyle=i%2?'#f9ecbd36':'#130f1444';c.fillRect(r()*360,r()*145,r()*3,r()*2)
 }
 c.strokeStyle='#f1d19888';c.lineWidth=7;c.stroke()
 return c.canvas
}
export function spray(seed:number){
 const c=paper(680,148),r=random(seed)
 for(let i=0;i<3200;i++){
   const x=r()*680,y=85+sin(x*.017+seed)*9+(r()-.5)*r()*94,h=r()**3*12+.46
   c.fillStyle=i%3?'#fffdecb9':'#ced7cd6a'
   c.globalAlpha=clamp(1-Math.abs(x/331-1)**2)*(.1+.6*r())
   c.beginPath();c.ellipse(x,y,h*2,h,-.18,0,6.29);c.fill()
 }
 return c.canvas
}
export function current(){
 const waves=ripples(),rock=[stone(6),stone(8),stone(9)],foam=[spray(4),spray(7)]
 return (c:C,p:Pilot,pan:number,spare:number)=>{
   const r=random(650),z=p.z,t=p.t
   c.fillStyle=grad(c,220,537,'#e4d3a9','#7c8b80','#53685f','#324841','#1c302f')
   c.fillRect(-128,225,1536,630)
   const sx=pan*.55+516-p.x*1.55
   for(let n=0;n<(spare===2?1:2);n++){
     const step=spare?5:3,offset=(n?z*.92:1.6*z)+t*.83
     c.globalAlpha=n?.45:.94
     for(let k=1;k<553;k+=step){
       const depth=2390/(k+5)
       const u=768+((p.x*13-pan*.48+(n?1:-1)*(t*6+9*sin(k*.063+t)))%740)
       const v=((depth+offset)*(n?4:7))%432
       c.drawImage(waves,u,v,Math.min(760,130000/(k+48)),Math.min(55,step*13000/((k+8)**2)+1.42),-80,225+k,1440,step+.6)
     }
   }
   c.globalAlpha=1
   for(let i=0;i<(spare?195:440);i++){
     const u=r(),y=225+365*u*u
     const x=sx+(r()+r()+r()-1.5)*(65+u*166)-u*p.x*9
     const alpha=(.5+.5*sin(i*9+t*4))*(1-u*.94)
     c.fillStyle='rgba(255,232,169,'+alpha+')';c.fillRect(x,y,2+r()*32,1+2*r())
   }
   for(const lip of ledges(p.big).reverse()){
     const d=lip-z
     if(d<1||d>175)continue
     const k=735/d,y=225+3.25*k
     c.globalAlpha=fade((175-d)/77)
     for(const s of [-1,1]){
       for(let j=0;j<7;j++){
         if(lip===248&&j===0&&s===-1)continue
         const zz=d+sin(lip+j*5+s)*1.27
         if(zz<1)continue
         const m=735/zz
         const x=pan+((lip===248?(j===0?0:s*(13.8+(j-1)*2.63)):gap(lip,p.big)+s*((p.big?9.6:12.65)+j*2.63))-p.x)*m,v=225+3.25*m
         if(x< -6*m||x>1280+6*m)continue
         const a=(1.47+.2*sin(j*8+s*lip))*m
         c.drawImage(rock[(j+lip)%3],x-1.59*a,v-1.63*a,3.3*a,1.79*a)
         c.drawImage(foam[j%2],x-3.4*m+sin(t*3+j)*m*.4,v-m*(.94+.12*cos(t*6+j)),7*m,1.63*m)
       }
     }
     for(let i=0;i<16;i++){
       const f=(t*.8+i*.823)%1,dist=d+1+sin(i*29)*4+f*2
       if(dist<1.5)continue
       const m=735/dist,x=pan+((lip===248?4:gap(lip,p.big))+sin(i*31)*13-p.x)*m
       if(x< -5*m||x>1280+5*m)continue
       c.globalAlpha=fade((175-d)/73)*sin(f*3.14)*.94
       c.drawImage(foam[i%2],x-4*m,225+m*(2.5-.18*sin(f*3.14)),8*m,1.45*m)
     }
     c.globalAlpha=1
     if(k<50)line(c,'#f8efd85b',k*.048,pan-9*k,y,pan+9*k,y)
   }
 }
}
export function drops(c:C,p:Pilot){
 if(p.splash<=0&&p.chop<.22)return
 const r=random(103)
 for(let i=0;i<380;i++){
    const sign=i%2?-1:1,u=(p.t*1.45+i*.461)%1
    const power=(.28+p.splash)*(.46+1.13*r())+p.chop*.24
    const x=640+sign*(268+310*r()+u*(r()-.54)*344),y=557-131*r()-u*(1-u)*1060*power
    c.globalAlpha=Math.min(1,p.chop+p.splash)*sin(u*3.14)
    line(c,'#ffffeeae',.6+r()*2,x,y,x+sign*(r()-.5)*3,y+(u-.5)*16)
 }
 c.globalAlpha=1
}
