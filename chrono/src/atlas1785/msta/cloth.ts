import {type C, line, paper, random, patch, grad} from './canvas'

export type Ink=string|CanvasGradient
const paths=new Map<string,Path2D>()
export function brush(c:C,ink:Ink,d:string,width=0){
 let p=paths.get(d)
 if(!p){p=new Path2D(d);paths.set(d,p)}
 if(width){c.strokeStyle=ink;c.lineWidth=width;c.stroke(p)}
 else{c.fillStyle=ink;c.fill(p)}
 return p
}
export function tone(c:C,x:number,y:number,w:number,h:number,...inks:string[]){
 const g=c.createLinearGradient(x,y,x+w,y+h)
 inks.forEach((v,i)=>g.addColorStop(i/(inks.length-1),v))
 return g
}
export function oval(c:C,ink:Ink,x:number,y:number,a:number,b:number,rot=0){
 c.fillStyle=ink;c.beginPath();c.ellipse(x,y,a,b,rot,0,Math.PI*2);c.fill()
}
export function cord(c:C,x:number,y:number,u:number,v:number,w:number){
 line(c,'#2e2017',w+2,x,y,u,v);line(c,'#94734b',w,x,y,u,v)
 const dx=u-x,dy=v-y,n=Math.ceil(Math.hypot(dx,dy)/(.58*w))
 c.beginPath()
 for(let i=0;i<n;i++){
   const a=i/n,b=(i+.75)/n
   c.moveTo(x+dx*a+dy*.75/n,y+dy*a-dx*.75/n)
   c.lineTo(x+dx*b-dy*.63/n,y+dy*b+dx*.63/n)
 }
 c.strokeStyle='#dfbe83';c.lineWidth=w*.23;c.stroke()
}
// Work in the four corners of a timber. Fibres, trunnels and splits all converge.
function timber(c:C,r:()=>number,x:number,y:number,u:number,v:number,a:number,b:number,s:number,t:number,
 ink:Ink,n:number){
 c.save()
 patch(c,ink,x,y,u,v,s,t,a,b);c.clip()
 for(let k=0;k<n;k++){
   const p=r(),l=r(),h=r()*.64,j=(.5-r())*3
   const from=x+(u-x)*p,fy=y+(v-y)*p,to=a+(s-a)*p,ty=b+(t-b)*p
   c.strokeStyle=r()<.46?'#3b170d40':'#ffe3a327';c.lineWidth=.4+r()**3*2.6
   c.beginPath();c.moveTo(from+(to-from)*l,fy+(ty-fy)*l)
   c.quadraticCurveTo(from+(to-from)*(l+h*.6)+j,fy+(ty-fy)*(l+h*.6)+j,from+(to-from)*(l+h),fy+(ty-fy)*(l+h))
   c.stroke()
 }
 c.restore()
 line(c,'#362217',1.6,x,y,a,b);line(c,'#edc8888d',1.4,u,v,s,t)
}
function nail(c:C,x:number,y:number,r:number){
 oval(c,'#cc9159',x,y+.5,r+1,r*.74);oval(c,'#211711',x,y,r,r*.73)
 oval(c,'#958371',x+.3,y-r*.29,r*.51,r*.24)
}
export function deck(){
 const c=paper(1280,440),r=random()
 c.translate(0,-300);c.lineJoin='round'
 patch(c,'#422516',517,356,763,356,1050,740,230,740)
 // Carvel planks under the hold
 for(let i=0;i<14;i++){
   const x=507+i*19,u=227+i*59
   timber(c,r,x,357,x+19,357,u,740,u+59,740,grad(c,360,373,i%2?'#a36b3c':'#b37a48','#99653e',i%3?'#694128':'#775039','#472b1c'),150)
   for(let j=0;j<4;j++){
     const k=.12+j*.23
     nail(c,x+(u-x)*k+5,357+383*k,.91+1.27*k)
   }
 }
 timber(c,r,491,348,789,348,484,380,796,380,grad(c,349,31,'#452817','#7e492b','#58321f'),72)
 timber(c,r,501,345,779,345,489,351,791,351,'#d6a060',50)
 for(const sign of [-1,1]){
   c.save();c.translate(640,0);c.scale(sign,1)
   const side=sign===1
   for(let i=0;i<4;i++){
     const w=sign===1?'#4a291c':'#98582b'
     timber(c,r,129+5*i,379-7*i,134+5*i,372-7*i,377+32*i,734,409+32*i,734,
       grad(c,361,385,w,side?'#432613':'#a46a3c',i%2?'#56301e':'#69432d'),78)
   }
   for(const t of [.05,.21,.41,.69,.96]){
     const x=130+t*229,y=373+t*333,h=30+74*t,b=x+10+6*t,w=8+15*t
     timber(c,r,x-w*.7,y,x+w*.7,y,b-w*.7,y-h,b+w*.7,y-h,'#704029',20)
     line(c,side?'#b27842':'#de9d5c',2,x-w*.7,y,b-w*.7,y-h)
     nail(c,x+4,y-12-22*t,1.6+t*1.55)
   }
   timber(c,r,139,343,151,346,455,740,548,740,grad(c,342,372,'#a26835','#64351c','#341e18'),178)
   timber(c,r,139,343,154,339,462,740,555,740,grad(c,339,395,'#efc587','#bf8646','#9a6039','#653f28'),215)
   for(const t of [.02,.22,.42,.61,.96])nail(c,147+t*365,342+t*399,1.65+t*2.3)
   c.restore()
 }
 return c.canvas
}

export function sack(c:C,r:()=>number,i:number,wet:boolean){
 const shape='M-13 -41Q-42 -44 -54 -26C-64 -19 -63 5 -58 20Q-67 30 -56 30C-21 39 27 41 46 27L58 29L54 17Q61 -1 55 -16C48 -35 37 -37 14 -42L5 -50L-5 -48Z'
 const light=i%3?['#59432d','#a68252','#d4b17a','#f5dfab']:['#513f2b','#87623c','#b88f5e','#e3c589']
 c.save()
 const outline=brush(c,tone(c,-25,38,21,-84,...light),shape)
 c.clip(outline)
 oval(c,'#ffe9af3b',15,-26,35,10,.06)
 const weave='#48291445'
 for(let k=-58;k<62;k+=1.8){
   c.beginPath();c.moveTo(k,-44);c.quadraticCurveTo(1.42*k,4,k,37)
   c.strokeStyle=weave;c.lineWidth=.42;c.stroke()
   c.beginPath();c.moveTo(-66,k);c.quadraticCurveTo(0,k+10,68,k-2)
   c.strokeStyle='#fff6ce74';c.lineWidth=.48;c.stroke()
 }
 for(let j=0;j<12;j++){
   const s=j%2?-1:1,y=-21+j*4
   patch(c,'#331c175f',s*62,y,s*(26+27*r()),y-r()*11,s*62,y+4)
 }
 for(let j=0;j<15;j++){
   const x=r()*99-50
   c.fillStyle='#59361550';c.beginPath();c.moveTo(-2,-49)
   c.quadraticCurveTo(x*.52,-35,x,-31+r()*27);c.quadraticCurveTo(x*.46,-37,4,-48);c.fill()
 }
 brush(c,'#d4ad75ca','M43 -32Q62 -7 46 26',2)
 c.setLineDash([2,2]);brush(c,'#423220bd','M42 -33Q60 -6 45 26',1.6);c.setLineDash([])
 for(let j=0;j<460;j++)oval(c,j%2?'#2a180f38':'#fcf8cd55',r()*116-58,r()*82-45,.4+r()*.6,.35)
 if(wet){
   const g=grad(c,-37,68,'#63503d91','#373127c8','#131d20d8')
   c.beginPath();c.moveTo(-74,42)
   for(let j=-73;j<=73;j+=4)c.lineTo(j,-24+7*Math.sin(j*.13)+r()*6)
   c.lineTo(79,44);c.fillStyle=g;c.fill()
   for(let j=0;j<26;j++)oval(c,'#fcf6cc90',r()*112-56,r()*49-26,r()*2,.7)
 }
 c.restore()
 brush(c,tone(c,-17,-4,32,0,'#473321','#cc9d61','#84633b','#f3d199'),'M-7 -41L-11 -51L-22 -57L-18 -69Q-9 -65 -5 -69L1 -66L10 -70L17 -66L6 -51L8 -43Z')
 brush(c,'#503e2c','M-18 -68Q-7 -67 0 -64L11 -68L16 -66L-4 -61Z')
 line(c,'#795735',2,-6,-52,-10,-62);line(c,'#ddc191',1.5,-2,-51,3,-64)
 cord(c,-10,-51,7,-53,4.7)
 brush(c,'#493b27','M-5 -50Q13 -49 11 -40Q1 -40 2 -52Q-12 -45 -14 -30',1.8)
 brush(c,'#e0c494','M-5 -51Q13 -50 11 -41Q1 -41 2 -53Q-12 -46 -14 -31',1)
}
export function cargo(){
 const bags=[[530,430,1.02,-.29],[733,431,1.16,.3],[601,410,.93,-.16],[679,393,.87,.09],
 [436,536,1.22,-.44],[822,545,1.33,.28],[625,490,1.28,-.23],[553,548,1.26,-.15],[710,549,1.32,.31]]
 const c=paper(852,354)

 const r=random(19)
 c.translate(-214,-290);c.lineJoin="round"
 return (count:number)=>{
   c.clearRect(214,290,852,354)
   for(const [x,y,s] of bags)oval(c,'#20150884',x-14*s,y+21*s,71*s,21*s)
   for(const [i,[x,y,s,angle]] of bags.entries()){
     const sr=random(3+i)
     c.save();c.translate(x,y);c.scale(s,s*.83)
     c.rotate(angle);sack(c,sr,i,i<count)
     c.restore()
   }
   for(const sign of [-1,1]){
     const x=640+sign*195
     cord(c,x,478,x+sign*90,573,6)
     oval(c,'#f1e5ce12',x,493,4+r()*2,2)
   }
   return c.canvas
 }
}
