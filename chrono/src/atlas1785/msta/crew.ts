import {type C,grad,line,patch} from './canvas'
import {brush,oval,tone} from './cloth'
import {fade,type Pilot} from './pilot'

export function face(c:C,near:boolean,turn:number){
 // Three-quarter view towards the oar. The profile travels beneath the fixed brim.
 c.save();c.translate(-turn*3,0)
 brush(c,tone(c,-17,0,31,0,'#f0b378','#c07b4d','#7d3c27','#442b20'),
  'M-13 -9Q-17 -6 -15 -2L-19 4L-15 5L-14 10Q-13 14 -7 14L-7 20L9 19L8 6L11 -9Z')
 brush(c,'#63311d','M-15 -1L-11 -2L-9 0L-14 0Z')
 line(c,'#2a1c16',1,-15,.4,-12,.2)
 line(c,'#ffcf87',.7,-15,1.6,-13,2)
 brush(c,grad(c,1,16,'#5f3b24','#372217','#20191a'),
  'M-16 6L-12 5L-8 8L-5 1L0 0L-3 8Q-5 15 -11 16L-14 18L-13 16L-17 17L-16 11L-17 9L-12 9L-10 8Z')
 line(c,'#a06943',.55,-15,9,-13,14)
 c.restore()
 brush(c,grad(c,-10,23,'#251b15','#503021','#291d18'),
  'M-12 -10L-3 -13L11 -11Q16 -7 16 0L19 8L16 6L19 12Q16 17 13 14L14 17L3 14L0 16L-3 11L-6 9L-6 2L-10 3L-9 -3Z')
 for(let j=0;j<7;j++){
   c.save();c.translate(-5+j*2.8,1.7*Math.sin(j))
   brush(c,'#92613a8c','M1 -8C-2 -4 6 8 3 11',.8);c.restore()
 }
 oval(c,'#a96040',-4,2,2.9,4.1,-.24)
 brush(c,'#733b27','M-6 2Q-6 -3 -3 1L-4 4',1)
 if(near){
   brush(c,grad(c,-22,17,'#845a39','#544337','#2c2320'),
    'M-17 -9L-14 -19Q-3 -24 9 -20L16 -16L17 -7Z')
   brush(c,grad(c,-12,9,'#755239','#3a2b24','#170f0f'),
    'M-23 -8Q-15 -12 -9 -11L19 -10L24 -7L16 -5L-10 -6Z')
   brush(c,'#c59259','M-17 -12Q-8 -11 17 -10',1)
   brush(c,'#d69c57','M-14 -19Q-2 -23 7 -20',.9)
 }else{
   brush(c,tone(c,-14,-20,30,12,'#c37850','#954022','#742f21','#56261a'),
    'M-16 -6L-17 -14Q-15 -21 -3 -21L6 -21Q17 -20 17 -7Z')
   brush(c,'#391f18','M-18 -6L-17 -11L18 -10L18 -4Z')
   line(c,'#d59651',1.3,-15,-16,3,-19)
 }
}

function boots(c:C){
 const pants=tone(c,-27,0,75,0,'#443227','#241e1d','#34281f','#1c1b18','#473931')
 brush(c,pants,'M-14 -79L-25 -47L-26 -13L-14 -11L-9 -37L-1 -44L3 -59Q11 -58 17 -42L25 -17L37 -14L37 -41L30 -77Z')
 for(const s of [-1,1]){
   c.save();c.scale(s,1);if(s>0)c.translate(10,0)
   brush(c,grad(c,-39,37,'#301e17','#483323','#31231c','#171514'),
   'M10 -40L30 -41L26 -33L29 -28L24 -12L27 -8L38 -4L40 0L14 0L14 -2L10 -2L11 -9L13 -13L9 -34Z')
   brush(c,'#815539','M10 -40L29 -41M12 -30L21 -32M14 -15L24 -12M18 -6L30 -7',1.2)
   line(c,'#211912',1.6,18,-27,27,-24)
   c.restore()
 }
}
function pull(c:C,bx:number,by:number,hx:number,hy:number,near:boolean,back:boolean,dip:number){
 const dx=hx-bx,dy=hy-by,d=Math.max(1,Math.hypot(dx,dy))
 const arc=Math.sqrt(Math.max(12,(back?28:31)**2-d*d*.25))*(1-.28*dip)
 const ex=bx+dx*.51-(back?arc:-arc)*dy/d,ey=by+dy*.51+(back?arc:-arc)*dx/d
 const sleeve=(x:number,y:number,u:number,v:number,w:number)=>{
   c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
   const h=Math.hypot(v-y,u-x)
   const shirt=near?['#e8d0a2','#bfa67d','#87755f','#584937']:['#b56542','#884126','#672d1c','#492519']
   c.scale(h/36,w/22)
   brush(c,grad(c,-11,22,...shirt),'M-3 -10Q8 -13 14 -9L20 -10L27 -9Q34 -12 40 -7L38 9L28 11L25 9L15 10L11 8Q-9 13 -9 3Q-11 -6 -3 -10')
   brush(c,'#27191067','M-3 10L9 6L15 0L12 8L23 9L16 4L29 8L33 1L32 8L39 8L36 11Z')
   brush(c,'#ffdea364','M8 -9L11 -6L5 -7ZM32 -7L24 -5L31 -6L34 0Z')
   c.restore()
 }
 sleeve(bx,by,ex,ey,21)
 const wristX=hx*.62+ex*.38,wristY=hy*.62+ey*.38
 line(c,'#7a452b',12,ex,ey,hx,hy)
 line(c,'#d89861',6,ex,ey-1,hx,hy-1)
 sleeve(ex,ey,wristX,wristY,16)
 c.save();c.translate(hx,hy);c.rotate(-.22)
 oval(c,'#6b3726',1,1,7,6)
 for(let i=-2;i<=1;i++)line(c,i%2?'#d18e58':'#ab613b',2.4,i*2.6,-3,i*2.5+1,4)
 c.restore()
}
function man(c:C,p:Pilot,near:boolean){
 const seed=near?0:1.62,omega=near?1.65:1.57
 const cycle=p.t*omega+seed+p.chop*.36
 const wave=Math.sin(cycle),dip=.5+.5*Math.cos(cycle)
 const brace=p.chop*.66+.34*p.splash
 const glance=fade((Math.sin(p.t*1.54+seed)-.18)*1.33)
 const flex=wave*6+brace*6
 const x=near?434:826,y=near?458:421,k=near?1.03:.89
 c.save();c.translate(x,y);c.scale(near?k:-k,k)
 c.lineCap='round';c.lineJoin='round'
 oval(c,'#281609a1',-5,0,49,5)
 boots(c)
 const lean=Math.sin(cycle+.34)*.17+.10*brace+.07
 const shoulder=-60*lean
 const base=-76+flex
 const raised=-16*dip+5+3*brace
 const handle=4+wave*11
 // The loom turns about a fixed wooden thole. The blade vanishes under water.
 const loom=(u:number)=>-43+(u+48)*(-.22+raised/64)
 pull(c,shoulder+18,base-50,handle+17,loom(handle+17),near,true,dip)
 c.save();c.translate(0,base);c.rotate(-lean)
 const tint=near?['#514034','#826951','#ab9877','#d3c29b','#f2d5a0']:['#dd8053','#a14a2e','#7b301f','#4c241a']
 brush(c,tone(c,-31,-36,65,8,...tint),
  'M-28 -48Q-27 -56 -16 -60L-9 -64L9 -64L15 -60Q30 -57 30 -40L25 -21L21 -8L25 0L18 1L29 12L29 22L6 23L2 15L1 23L-8 26L-30 21L-24 8L-18 0L-22 -9L-20 -16Q-32 -36 -28 -48Z')
 brush(c,'#34211462',
  'M-20 -44Q-14 -26 13 -15L-4 -17L-19 -24L-6 -15L-8 -12L-19 -16L-15 -10L10 -6L-22 -6L-27 -25ZM21 -46L12 -15L20 -23L18 -12L6 -11L20 -10L26 -28ZM-10 1L-12 21L-21 21L-16 6L-25 17L-17 -1ZM10 -2L20 18L13 16L16 21L9 14Z')
 brush(c,'#ffdc954d','M-19 -52L-2 -50L14 -53L7 -47L14 -44L4 -46L-5 -42L4 -46ZM-4 3L-7 21L-2 20L-2 10ZM10 -19L16 -30L15 -20L8 -16Z')
 brush(c,'#34241b7a','M-25 18Q-16 21 -9 20M8 17L28 18M-16 -57L3 -51L16 -55',1)
 brush(c,near?'#833c26':'#382a21','M-20 -10Q0 -6 21 -10L22 -2L-22 -3Z')
 brush(c,near?'#e39462':'#b58650','M-20 -8Q0 -4 21 -8',1.2)
 brush(c,near?'#d3ba88':'#752b1c','M-14 -59L-12 -67L11 -66L15 -57L7 -58L-1 -54Z')
 c.translate(-5-3*glance,-69+Math.cos(cycle+.6)*2);c.rotate(.06-.20*glance+.14*lean)
 face(c,near,glance)
 c.restore()
 // Oarlock and the dipping blade.
 const end=-246+23*wave
 const depth=loom(end)
 const wood=grad(c,-66,116,'#7a3f1d','#a36533','#56311c','#391e14')
 line(c,'#311d13',11,handle+27,loom(handle+27),end,depth)
 line(c,wood,8,handle+27,loom(handle+27)-1,end,depth-1)
 line(c,'#ebb875',1.2,handle+27,loom(handle+27)-4,end,depth-4)
 oval(c,'#713e24',-47,-43,8,11)
 line(c,'#46281b',6,-52,-31,-52,-54)
 line(c,'#dfb56d',2,-54,-36,-54,-53)
 patch(c,'#55341d',end+8,depth-6,end-10,depth-12,end-68,depth+1,end-57,depth+17,end,depth+4)
 line(c,'#ad7041',2,end+5,depth-5,end-58,depth+1)
 for(let j=0;j<14;j++){
   const u=(p.t*1.8+j*.371)%1
   oval(c,'#fff3d599',end-26+Math.cos(j*25)*54,depth+12+u*14-Math.sin(u*Math.PI)*j*1.3*dip,Math.max(.7,j*.9),.45+(j%3)*.28)
 }
 pull(c,shoulder-17,base-47,handle-12,loom(handle-12),near,false,dip)
 c.restore()
}
export function crew(c:C,p:Pilot){
 man(c,p,false);man(c,p,true)
}
