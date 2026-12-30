import {type C,paper,line,grad,patch,random} from './canvas'
import {brush,oval,tone} from './cloth'
import {rills} from './rills'
import {arm,palm} from './boat'
import {label} from './chart'
import {engraving,warmScan} from './nightEngrave'
import {pointing,type Night} from './nightJourney'
import {clamp,fade} from './pilot'
import {cols,rows,left,top,sx,sy,cell,height} from './water'
import {tvertsa,volgaOut,volgaIn,msta,mill,position} from './nightMap'

const tan='#ffefc0',iron='#25372f',ink='#37210e'
let hand:HTMLCanvasElement,sleeve:HTMLCanvasElement
export function warmMap(){void warmScan()}
function portrait(){
 const c=paper(402,473)
 c.scale(2,2);c.translate(88,126)
 c.lineCap=c.lineJoin='round'
 brush(c,tone(c,-6,30,54,42,'#582917','#b36a43','#6b311e'),'M-20 22L-8 94L58 56L23 5Z')
 brush(c,grad(c,-60,140,'#291a16','#70422c','#36251b'),
  'M-42 -25Q-42 -90 38 -53Q73 -28 54 18Q42 40 62 50Q33 63 20 42L-10 23Z')
 const skin=tone(c,-61,-4,92,-27,'#ffdc99','#e79d60','#975330','#62321f','#311f18')
 brush(c,skin,'M-44 -47Q-56 -34 -54 -17L-50 -11L-50 -1Q-52 4 -65 16Q-67 21 -58 21L-51 20L-50 28L-54 31Q-54 34 -49 34Q-53 38 -49 40Q-44 43 -48 49Q-47 59 -36 58Q-18 56 -3 44L9 14L12 -10L-6 -58Z')
 brush(c,'#d07642','M-44 8Q-37 1 -21 4L-27 18L-43 25L-50 21Z')
 brush(c,'#6b341ec7','M-33 23L-13 13L-8 27Q-22 45 -38 45L-29 41L-41 38L-26 35Z')
 brush(c,'#773a25','M-47 17L-51 20L-58 21L-55 18ZM-34 33L-53 34L-49 31ZM-50 41L-38 40L-46 46Z')
 brush(c,'#fac684','M-54 -16L-42 -25L-37 -37L-45 -37L-52 -32ZM-49 16L-40 12L-29 8L-47 7ZM-48 45L-44 50L-46 54L-47 51ZM-49 -1L-62 15L-56 14Z')
 brush(c,'#5b2c1e','M-52 -9Q-46 -15 -32 -7L-48 1Z')
 brush(c,'#3d2519','M-53 -13Q-44 -19 -32 -12L-43 -14L-48 -10L-52 -9Z')
 brush(c,'#4b261a','M-23 -6Q-33 -6 -41 0M-49 21Q-41 19 -36 31M-39 45L-26 39',1.2)
 brush(c,tone(c,-19,-22,35,28,'#b26c40','#552b19','#201914'),
  'M-42 -39Q-35 -30 -16 -27L-12 -3L-19 16L-12 26L1 14L8 -4L24 -15L14 -45Z')
 oval(c,'#8b492c',-4,4,9,15,.33);oval(c,'#df8551',-7,2,7,13,.44)
 brush(c,'#864328','M-10 1Q0 -11 -6 2L-11 9',2.5)
 brush(c,'#fbbb7b','M-13 1Q-5 -16 -1 -4',1.4)
 for(let j=0;j<15;j++){
   c.save();c.translate(5+j*2.8,-6+j%3*5);c.rotate(.07*j)
   brush(c,j%2?'#b07b517a':'#20170f8c','M0 -20Q-4 5 8 24Q16 46 27 31',1.6)
   c.restore()
 }
 brush(c,tone(c,-66,-85,136,37,'#5f5848','#453b30','#27231f','#1c1c19'),
  'M-47 -36Q-54 -92 -4 -95Q33 -98 48 -72L71 -35L48 -24Z')
 brush(c,tone(c,-66,-74,118,30,'#9d7348','#4f3724','#221f19'),
  'M-81 -79Q-16 -44 66 -89L83 -41Q45 -21 4 -18L-66 -38Z')
 brush(c,'#241e18','M-79 -66Q-7 -44 57 -75L68 -41L21 -26L-60 -37Z')
 brush(c,'#c19459','M-80 -76Q-12 -43 65 -86L75 -56M-73 -45Q10 -11 74 -48',2)
 brush(c,'#fbd79a','M-78 -75Q-60 -66 -38 -65M-72 -43L-36 -33M13 -60L39 -70',1)
 return c.canvas
}
function coat(){
 const c=paper(540,960),r=random(11)
 c.scale(2,2);c.translate(111,0)
 const green=tone(c,-67,48,221,113,'#4d563d','#455442','#2d4135','#1e2d28','#152320','#0f1b19')
 const shape=brush(c,green,'M-31 71L-7 39L47 14L73 44Q115 58 129 125L158 466L-101 469L-72 258L-82 143L-59 100Z')
 c.save();c.clip(shape)
 for(let j=0;j<1400;j++){
   const u=r()*260-103,v=r()*440+48
   line(c,'#fff4b010',1,u,v,u-1,v+7+r()*27)
 }
 c.restore()
 brush(c,'#17251e83','M21 154L16 243L4 255L-41 211L-39 162L-62 237L-22 273L-35 339L12 293L48 322L9 217Z')
 brush(c,'#819070','M-43 84L1 63L-39 106L-75 171L-63 123Z')
 brush(c,grad(c,43,101,'#eec792','#fff1c1','#988565'),
  'M-28 50L36 26L44 42L-9 84L-26 109L-49 137L-64 132L-42 83Z')
 brush(c,'#967452','M-37 90L-22 79L-42 109L-53 112ZM-48 118L-36 115L-55 128Z')
 brush(c,green,'M-54 110L28 30L45 22L56 49L20 74L-53 154Z')
 brush(c,'#b79855','M56 47L22 71L-57 159L-53 267L-81 452',2)
 brush(c,'#ddd08c','M23 70L-55 158L-51 186',1)
 for(let i=0;i<8;i++){
   const x=-41-i*2,y=169+31*i
   oval(c,'#141610',x+2,y+3,6,7);oval(c,'#a67a43',x,y,5,6);oval(c,'#fce497',x-1,y-2,2,2)
 }
 return c.canvas
}
let head:HTMLCanvasElement,body:HTMLCanvasElement
function cartographer(c:C,s:Night){
 head??=portrait();body??=coat();hand??=palm();sleeve??=arm()
 const t=s.age,q=position(s),lean=clamp((704-s.lookX)/157,-1,1)
 const breath=Math.sin(t*1.5),turn=Math.atan2(s.lookY-258,1130-s.lookX)
 const x=1167-20*lean+4*Math.sin(t*.79),y=258+breath*3+7*lean
 c.save();c.translate(x,y)
 // Pivot around the base of the neck. Glance at the boat first, then
 // turn the face and let the shoulder follow.
 c.save();c.translate(13,35)
 c.rotate(-.79*turn+.056+.031*Math.sin(t*1.21))
 c.transform(1-.055*lean,0,.053*lean,1,0,0);c.translate(-13,-35)
 c.drawImage(head,-88,-126,201,236.5)
 const wink=.074+.926*fade(Math.abs((t+1.7)%4.13-2.06)*7.7)
 const glance=clamp((q.y-389)*.027,-1.3,1.45),eye=-2.4+clamp((q.x-675)*.013,-1.5,1.7)
 c.save();c.translate(-43,-4.8);c.scale(1,wink)
 brush(c,'#572e1d','M-8 1Q-4 -7 8 -1Q1 5 -8 1')
 brush(c,'#ffe5b4','M-7 1Q-4 -4 6 -1Q1 2 -7 1')
 oval(c,'#412818',eye,.49*glance-.4,2.9,2.45)
 oval(c,'#1c1815',eye-.7,.49*glance-.35,1.7,1.85)
 oval(c,'#ffedc3',eye-.85,-1.2+.49*glance,.77,.78)
 c.restore()
 c.save();c.translate(-43,-10.8-1.9*lean)
 brush(c,'#402317','M-9 1Q-3 -8 10 0Q-1 -3 -8 3Z')
 c.restore();c.restore()
 c.save();c.translate(35,354);c.rotate(-.042*lean+.008*breath);c.translate(-35,-354)
 c.drawImage(body,-111,-3+breath,270,522)
 c.restore();c.restore()
 // The pointer follows only the boat. Its tip stays outside the hull,
 // including during a sudden reversal at Tver.
 const hx=1023-48*lean+Math.sin(t*1.33)*4,hy=368+10*Math.sin(t*.93)+.59*(s.lookY-410)
 const ex=x+49+Math.sin(t*1.3)*4,ey=472+breath*5-5*lean
 const focusX=q.x*.72+s.lookX*.28,focusY=q.y*.72+s.lookY*.28-34+21*fade((400-q.y)/50)
 const a=Math.atan2(hy-focusY,hx-focusX),length=Math.max(36,Math.hypot(hx-focusX,hy-focusY)-43)
 c.save();c.translate(ex,ey);c.rotate(.06*lean)
 brush(c,tone(c,-58,-85,114,6,'#4a5a45','#314535','#1b2921','#111c18'),
   'M-59 -86Q-67 -124 -29 -151Q35 -177 54 -101L72 -10Q73 71 -11 57L-47 27Z')
 brush(c,'#15251ccc','M-47 -12L-31 -44L-19 -16L-11 -42L35 -74L17 -56L32 -33L45 -48L35 -19L55 19L-16 34Z')
 brush(c,'#9c9d7166','M-58 -82Q-64 -141 -19 -151M-36 -49L-43 -28',2.5)
 c.restore()
 c.save();c.translate(hx,hy);c.rotate(a)
 line(c,'#28190752',6,38,9,-length,5)
 line(c,'#402719',5,55,0,-length,0);line(c,'#ebb56a',2,55,-1,-length,-1)
 oval(c,'#523118',-length,0,7,5);oval(c,'#e0ad61',-length,-2,5,3);c.restore()
 c.save();c.translate(hx,hy);c.scale(-1,1)
 c.rotate(-Math.atan2(ey-hy,ex-hx))
 const reach=Math.hypot(ex-hx,ey-hy)
 patch(c,grad(c,-25,58,'#fab274','#bb7347','#743825','#4b251a'),-29,-24,-reach*.48,-39,-reach*.48,37,-28,30)
 c.save();c.beginPath();c.roundRect(-reach-51,-70,reach+80,140,62);c.clip()
 c.drawImage(sleeve,973,0,467,360,-reach-57,-106,reach+105,212)
 c.restore()
 c.rotate(.17-a*.23)
 c.drawImage(hand,-104,-64,149,129)
 c.restore()
}


// Keep the copperplate visible through the blue-green wash. The small
// streaks follow the very same bend as the boat, in the flow direction.
const strokes=new WeakMap<typeof tvertsa,Path2D>()
function flow(c:C,course:typeof tvertsa,t:number,reverse=false){
 c.save();c.lineCap='round';c.lineJoin='round'
 let route=strokes.get(course)
 if(!route){
   route=new Path2D()
   for(const {x,y} of course.points)route.lineTo(x,y)
   strokes.set(course,route)
 }
 // Feather only the ends of the two Volga washes back into the
 // original black line. The river itself continues on the print.
 const wash=(colour:string)=>{
   if(course!==volgaOut&&course!==volgaIn)return colour
   const g=course===volgaOut?c.createLinearGradient(0,384,0,332):c.createLinearGradient(0,519,0,564)
   g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00');return g
 }
 c.lineWidth=6;c.strokeStyle=wash('#fbe7adad');c.stroke(route)
 c.lineWidth=3.8;c.strokeStyle=wash('#113e40');c.stroke(route)
 c.lineWidth=2.1;c.strokeStyle=wash('#57908a');c.stroke(route)
 c.beginPath()
 for(let j=0;j<course.length;j+=31){
   const d=j+(t*18)%31
   if(d>course.length+6)continue
   const a=course.at(reverse?course.length-d:d),b=course.at(reverse?course.length-d+6:d-6)
   c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)
 }
 c.strokeStyle=wash('#fff4bc');c.lineWidth=1.35;c.stroke()
 for(let i=43;i<course.length-15;i+=89){
   if(course===volgaOut&&i>course.length-49)continue
   const a=course.at(reverse?course.length-i:i),b=course.at(reverse?course.length-i+8:i-8)
   c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(a.y-b.y,a.x-b.x))
   patch(c,'#153f3c',6,0,-7,-6,-5,0,-7,6)
   patch(c,'#fceebf',3,0,-5,-3,-3,0,-5,3)
   c.restore()
 }
 c.restore()
}
function tag(c:C,text:string,x:number,y:number,bright=false,size=28){
 c.save();c.translate(x,y)
 c.font='600 '+size+'px "Cormorant Garamond",Georgia,serif'
 const w=c.measureText(text).width/2+15,h=size*.77
 c.shadowColor='#40291569';c.shadowBlur=5;c.shadowOffsetY=2
 patch(c,bright?iron:'#f9ecc8',-w-3,-h,w+4,-h+1,w-1,h-1,-w,h)
 c.shadowColor='transparent'
 for(const side of [-1,1])line(c,bright?'#dcb572':'#956432',1,-w+3,side*(h-4),w-3,side*(h-4))
 label(c,text,0,size*.31,size,bright?tan:ink)
 c.restore()
}
function pin(c:C,x:number,y:number){
 oval(c,ink,x,y,8,8);oval(c,tan,x,y,6,6);oval(c,'#8a3519',x,y,4,4)
}
function barge(c:C,s:Night){
 const {x,y}=position(s)
 c.save();c.translate(x,y)
 c.save();c.rotate(s.heading);c.scale(.76,.76)
 c.shadowColor='#4a2510a8';c.shadowBlur=8;c.shadowOffsetY=7
 brush(c,'#ffebba','M-31 -16L16 -16L35 -8L35 8L16 16L-31 16L-36 7L-36 -7Z')
 c.shadowColor='transparent'
 brush(c,'#3e2410','M-29 -14L16 -14L33 -7L33 7L16 14L-29 14L-34 7L-34 -7Z')
 patch(c,grad(c,-11,22,'#d59349','#713e22','#633a24','#b27130'),-26,-11,14,-11,30,-5,30,5,14,11,-26,11,-30,4,-30,-4)
 for(let i=-2;i<=1;i++)for(const j of [-1,1]){
   oval(c,'#4c230d',i*8+1,j*5,4.4,5)
   oval(c,'#deb67a',i*8,j*5,4,4)
   oval(c,'#ffe6ab',i*8-1,j*5-1,2.5,2)
 }
 patch(c,'#cd4a28',16,-11,38,0,16,11,20,0)
 c.restore()
 if(s.halo>0){
   c.globalAlpha*=fade(s.halo)
   const r=30+4*Math.sin(s.age*3)
   c.strokeStyle='#fff2c5';c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
   c.strokeStyle='#7d3c1f';c.lineWidth=1.5;c.beginPath();c.arc(0,0,r+2,0,Math.PI*2);c.stroke()
 }
 c.restore()
}
function pathOnMap(c:C,s:Night){
 const {age}=s
 const lamp=c.createRadialGradient(629,383,41,597,359,746)
 lamp.addColorStop(0,'#ffebbd39');lamp.addColorStop(.6,'#f9dea84f');lamp.addColorStop(1,'#592d0a68')
 c.fillStyle=lamp;c.fillRect(0,0,1280,720)
 flow(c,volgaOut,age);flow(c,volgaIn,age);flow(c,tvertsa,age,true);flow(c,msta,age)
 const marker=fade((Math.hypot(s.penX-s.lookX,s.penY-s.lookY)-36)/23)
 if(marker>0){
   c.save();c.globalAlpha*=marker
   c.strokeStyle='#27170b';c.lineWidth=3;c.beginPath();c.arc(s.penX,s.penY,8,0,Math.PI*2);c.stroke()
   c.strokeStyle=tan;c.lineWidth=1.6;c.stroke()
   c.restore()
 }
 if(s.ilmen>0){
   c.save();c.globalAlpha*=fade(s.ilmen)
   flow(c,mill,age);tag(c,'К Ильменю',191,332,true,25)
   c.restore()
 }
 if(s.caspy>0){
   c.save();c.globalAlpha*=fade(s.caspy);tag(c,'К Каспию',925,273,true,25);c.restore()
 }
 for(const [x,y,u,v] of [[545,471,592,441],[631,301,559,346],[739,485,708,430],[516,400,584,390],[866,475,784,432],[391,286,415,231]]){
   line(c,'#ffebc1ab',3,x,y,u,v);line(c,ink,1.15,x,y,u,v)
 }
 for(const [x,y] of [[708,430],[592,441],[559,346]])pin(c,x,y)
 tag(c,'Тверь',764,499)
 tag(c,'Торжок',506,482,false,26)
 tag(c,'Вышний Волочёк',706,285,false,29)
 tag(c,'Тверца',474,402,false,25)
 tag(c,'Волга',903,483,false,25)
 tag(c,'Мста',360,296,false,25)
 barge(c,s)
 cartographer(c,s)
}

function hillshade(){
 const w=Math.round(sx*(cols-1)),h=Math.round(sy*(rows-1)),c=paper(w,h),r=random(19)
 const pixel=c.createImageData(w,h)
 const altitude=(x:number,y:number)=>{
   const u=clamp(x/sx,0,cols-1.01),v=clamp(y/sy,0,rows-1.01)
   const a=u%1,b=v%1,i=Math.floor(u)+Math.floor(v)*cols
   return ((height[i]*(1-a)+height[i+1]*a)*(1-b)+(height[i+cols]*(1-a)+height[i+cols+1]*a)*b)/10
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const z=altitude(i,j),k=4*(i+j*w),a=fade((z-157)/24),b=fade((z-177)/26)
   const e=altitude(i+1,j)-z,n=altitude(i,j+1)-z
   const shade=clamp((e+n)*125,-66,61)+r()*15-8-(z%5<Math.hypot(e,n)*1.3?42:0)
   pixel.data[k]=139+85*a+13*b+shade
   pixel.data[k+1]=167+12*a+35*b+shade
   pixel.data[k+2]=131-18*a+44*b+shade
   pixel.data[k+3]=240
 }
 c.putImageData(pixel,0,0)
 return c.canvas
}
let relief:HTMLCanvasElement
function pitcher(c:C,s:Night){
 hand??=palm();sleeve??=arm()
 const {cupX:x,cupY:y,age,tilt:a}=s
 const pull=fade(s.away),angle=-.54+.64*a
 c.save();c.translate(x,y-pull*(y+104))
 oval(c,'#37210c5b',36,5,33,8)
 if(a>.04&&pull<.1){
   c.save();c.globalAlpha=fade((a-.04)/.64)*(1-pull*10)
   const dx=clamp(s.x-x,-34,34),dy=clamp(s.y-y,-16,22)
   oval(c,'#f5edceed',dx,dy,15,5);oval(c,'#326372',dx,dy-1,9,2)
   const drift=Math.sin(age*9)*3
   c.beginPath();c.moveTo(2,-26-29*a);c.quadraticCurveTo(drift-4+dx*.45,-25,dx,dy+1)
   c.strokeStyle='#275260';c.lineWidth=9;c.stroke();c.strokeStyle='#a2e1ed';c.lineWidth=5;c.stroke()
   for(let n=0;n<4;n++){const f=(n*.25+age*2.5)%1;oval(c,'#fff9dc',(drift+dx)*f-1,f*(26+29*a+dy)-26-29*a,1.55,3.8)}
   c.restore()
 }
 c.translate(2,-26-29*a);c.rotate(angle)
 c.lineCap='round'
 brush(c,'#522e19','M52 -33Q104 -68 75 -25L58 -8',12)
 brush(c,'#dc8a4f','M52 -36Q104 -68 75 -28L58 -10',6)
 brush(c,tone(c,-6,-21,77,-21,'#512a1d','#b86d35','#faa955','#bf6e39','#723620','#43241b'),
  'M0 0L6 -8Q13 -16 8 -28L6 -31L15 -38L23 -33Q31 -43 39 -51Q57 -69 72 -47Q80 -29 66 -17Q44 -1 26 -4L16 -9Z')
 brush(c,'#31190e','M0 0Q-5 -5 6 -31L10 -34Q15 -18 0 0')
 brush(c,'#fae0a1','M0 0Q-5 -5 6 -31L12 -36M22 -33Q28 -17 44 -7M24 -36Q31 -20 48 -9',2)
 brush(c,'#6c3b1b','M16 -9L13 -14Q10 -11 5 -9M18 -24L27 -12',2)
 // The grip rotates around the jug handle. The elbow enters from
 // above the sheet, independently of how far the lip has tipped.
 c.translate(78,-32);c.rotate(-angle)
 c.scale(-.54,.54);c.rotate(1.02+.19*a-.17*(x-640)/460)
 c.drawImage(sleeve,973,0,467,360,-246,-120,311,240)
 c.save();c.translate(-223,0)
 brush(c,tone(c,-500,-72,-510,194,'#797c63','#596754','#35463a','#1b2824'),
  'M18 -56L-61 -86Q-186 -130 -287 -85Q-446 6 -1350 -399L-1500 14Q-475 248 -290 163Q-180 122 -27 74L19 69Z')
 brush(c,'#28363385','M-266 138Q-160 57 -152 -27L-124 73L-29 38L-51 77ZM-230 -31Q-91 -75 -49 -24L-121 -40Z')
 brush(c,'#e8c68945','M-244 -76Q-149 -103 -52 -67L-148 -77ZM-51 46L-132 73L-85 37Z')
 c.restore()
 c.drawImage(hand,-119,-71,165,143);c.restore()
}

function south(c:C){
 c.save();c.translate(110,210)
 oval(c,'#fbeabb',0,0,32,32)
 c.lineWidth=1.5;c.strokeStyle='#724519'
 c.beginPath();c.arc(0,0,28,0,Math.PI*2);c.stroke()
 patch(c,iron,0,25,-11,0,11,0)
 patch(c,'#8b3116',0,-46,-11,0,0,5,11,0)
 patch(c,'#d08642',0,-46,0,5,11,0)
 oval(c,tan,0,0,3,3)
 label(c,'Юг',0,-54,30,tan);c.restore()
}
function experiments(c:C,s:Night){
 relief??=hillshade()
 const w=relief.width,h=relief.height
 c.fillStyle='#3a261c9c';c.fillRect(0,0,1280,720)
 c.fillStyle='#ecd7aa';c.shadowColor='#1b1009';c.shadowBlur=20
 c.fillRect(left-18,top-20,w+36,h+40);c.shadowBlur=0
 c.strokeStyle='#59422a';c.strokeRect(left-11,top-12,w+22,h+24)
 c.drawImage(relief,left,top)
 c.lineJoin=c.lineCap='round'
 rills(c,s)
 // A thin paper halo keeps heights legible where a stream crosses ink.
 c.save()
 c.font='600 23px "Cormorant Garamond",Georgia,serif';c.textAlign='center'
 c.strokeStyle='#ffebbc';c.lineWidth=3;c.fillStyle='#352615'
 for(const [x,y] of [[278,202],[546,441],[785,208],[965,480],[853,316]]){
   const text=Math.round(height[cell(x,y)]/10)+' м'
   c.strokeText(text,x,y);c.fillText(text,x,y)
 }
 c.restore()
 if(pointing(s)){
   oval(c,'#f8e8c4',s.x,s.y,6,6)
   oval(c,'#963714',s.x,s.y,4,4)
 }
 if(s.away<1){
   c.save();c.beginPath();c.rect(0,77,1280,643);c.clip();pitcher(c,s);c.restore()
 }
 c.fillStyle=grad(c,0,77,'#30251d','#453323','#785235');c.fillRect(0,0,1280,77)
 line(c,'#e3c283',2,0,77,1280,77)
 south(c)
 tag(c,'К Волге',111,360,!!(s.seen&1));tag(c,'К Мсте',1152,360,!!(s.seen&2))
 if(s.seen&1)tag(c,'Каспийское море',322,558,false,24)
 if(s.seen&2)tag(c,'Балтийское море',934,558,false,24)
}
export function nightChart(c:C,s:Night){
 c.save()
 engraving(c,s.time)
 if(s.stage===4)experiments(c,s)
 else pathOnMap(c,s)
 c.restore()
}
