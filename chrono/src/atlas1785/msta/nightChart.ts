import {type C,paper,line,grad,patch,random} from './canvas'
import {brush,oval,tone} from './cloth'
import {arm,palm} from './boat'
import {label} from './chart'
import {engraving,warmScan} from './nightEngrave'
import {pointing,type Night} from './nightJourney'
import {clamp,fade} from './pilot'
import {cols,rows,left,top,sx,sy,divide,cell,xOf,yOf,height,trail} from './water'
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
 const t=s.age,q=position(s),lean=clamp((735-s.lookX)/250,-1,1)
 const nod=Math.atan2(269-q.y,1164-q.x)
 const breath=Math.sin(t*1.74)
 const x=1189-17*lean+4*Math.sin(t*.79),y=262+breath*2+8*lean
 c.save();c.translate(x,y)
 c.save();c.rotate(.06+.18*nod+.022*Math.sin(t*1.21))
 c.drawImage(head,-88,-126,201,236.5)
 const wink=.18+.82*fade(Math.abs((t+1.7)%4.13-2.06)*7)
 c.save();c.translate(-44,-4);c.scale(1,wink)
 oval(c,'#e8bb82',0,0,5,1.8)
 oval(c,'#351911',-2,-nod*2,2.3,2.1)
 oval(c,'#ffe1af',-2.6,-.7-nod*2,.92,.94)
 c.restore();c.restore()
 c.drawImage(body,-111,-3+breath,270,480)
 c.restore()
 // Elbow, cuff and pointer trail the eyes. The tip follows the current
 // position of the player's boat, never the way to the next town.
 const hx=1038-46*lean+Math.sin(t*1.33)*4,hy=394+9*Math.sin(t*.93)+.47*(s.lookY-450)
 const ex=1214+Math.sin(t*1.3)*5,ey=474+breath*5
 const a=Math.atan2(hy-s.lookY,hx-s.lookX),length=Math.max(36,Math.hypot(hx-s.lookX,hy-s.lookY)-58)
 c.save();c.translate(ex,ey);c.rotate(.06*lean)
 brush(c,tone(c,-58,-85,114,6,'#4a5a45','#314535','#1b2921','#111c18'),
   'M-59 -86Q-67 -124 -29 -151Q35 -177 54 -101L72 -10Q73 71 -11 57L-47 27Z')
 brush(c,'#15251ccc','M-47 -12L-31 -44L-19 -16L-11 -42L35 -74L17 -56L32 -33L45 -48L35 -19L55 19L-16 34Z')
 brush(c,'#9c9d7166','M-58 -82Q-64 -141 -19 -151M-36 -49L-43 -28',2.5)
 c.restore()
 c.save();c.translate(hx,hy);c.rotate(a)
 line(c,'#402719',7,55,0,-length,0);line(c,'#cc8e47',3,55,-1,-length,-1)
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


// Faint watercolour precisely registered to the black line of the river.
// Short moving strokes carry direction even at the scale of the wall map.
function flow(c:C,course:typeof tvertsa,t:number,reverse=false){
 const width=course===tvertsa?5.3:6.1
 c.save();c.lineCap='round';c.lineJoin='round';c.beginPath()
 for(const {x,y} of course.points)c.lineTo(x,y)
 c.lineWidth=width+5;c.strokeStyle='#fbedbdc2';c.stroke()
 c.lineWidth=width+1.6;c.strokeStyle='#204343';c.stroke()
 c.lineWidth=width*.78;c.strokeStyle='#529398';c.stroke()
 c.beginPath()
 for(let j=0;j<course.length;j+=40){
   const d=(j+(t*22)%40)
   if(d>course.length)continue
   const a=course.at(reverse?course.length-d:d),b=course.at(reverse?course.length-d+9:d-9)
   c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)
 }
 c.strokeStyle='#fffcdd';c.lineWidth=1.9;c.stroke()
 for(let i=45;i<course.length;i+=126){
   const a=course.at(reverse?course.length-i:i),b=course.at(reverse?course.length-i+11:i-11)
   c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(a.y-b.y,a.x-b.x))
   patch(c,'#153f3c',8,0,-9,-8,-6,0,-9,8)
   patch(c,'#fceebf',5,0,-6,-5,-4,0,-6,5)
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
 const {x,y}=position(s),waterway=s.along<0?volgaOut:tvertsa
 const a=waterway.at(Math.abs(s.along)-21),b=waterway.at(Math.abs(s.along)+21)
 const way=Math.atan2(b.y-a.y,b.x-a.x)+(s.along<0&&s.destination>=0?Math.PI:0)
 c.save();c.translate(x,y)
 c.save();c.rotate(way)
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
 if(!s.drift&&s.along<2&&s.route!==2){
   const r=37+6*Math.sin(s.age*3)
   c.strokeStyle='#fff2c5';c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
   c.strokeStyle='#7d3c1f';c.lineWidth=1.5;c.beginPath();c.arc(0,0,r+2,0,Math.PI*2);c.stroke()
 }
 c.restore()
}
function pathOnMap(c:C,s:Night){
 const {age}=s
 const lamp=c.createRadialGradient(586,350,51,619,369,741)
 lamp.addColorStop(0,'#ffedb72b');lamp.addColorStop(.64,'#ead5a42e');lamp.addColorStop(1,'#52270455')
 c.fillStyle=lamp;c.fillRect(0,0,1280,720)
 flow(c,volgaOut,age);flow(c,volgaIn,age);flow(c,tvertsa,age,true);flow(c,msta,age)
 if(s.route===2)flow(c,mill,age)
 line(c,ink,1,585,304,504,330)
 line(c,ink,1,484,484,566,506)
 for(const [x,y] of [[780,485],[566,506],[504,330]])pin(c,x,y)
 tag(c,'Тверь',803,423)
 tag(c,'Торжок',439,480,false,25)
 tag(c,'Вышний Волочёк',688,280,false,30)
 tag(c,'Тверца',461,399,false,25)
 tag(c,'Волга',915,540,false,25)
 tag(c,'Мста',327,199,false,25)
 if(s.drift)tag(c,'К Каспию',880,331,true)
 if(s.route===2)tag(c,'К Ильменю',143,152,true,25)
 barge(c,s)
 if(Math.hypot(s.x-s.lookX,s.y-s.lookY)>44){
   oval(c,'#37220c',s.x,s.y,6,6)
   oval(c,tan,s.x,s.y,4,4)
 }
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
 const {x,y,pours,age}=s,dt=age-(pours.at(-1)?.t??-1),a=s.pouring?1:1-fade(dt/.76)
 c.save();c.translate(x,y)
 oval(c,'#37210c5b',36,5,33,8)
 if(a>0){
   c.save();c.globalAlpha=a
   oval(c,'#f5edceed',0,0,15,5);oval(c,'#326372',0,-1,9,2)
   const drift=Math.sin(age*9)*3; c.beginPath();c.moveTo(2,-26-29*a);c.quadraticCurveTo(drift-4,-25,0,1);c.strokeStyle='#275260';c.lineWidth=9;c.stroke();c.strokeStyle='#a2e1ed';c.lineWidth=5;c.stroke()
   for(let n=0;n<4;n++){const f=(n*.25+age*2.5)%1;oval(c,'#fff9dc',drift*f-1,f*(26+29*a)-26-29*a,1.55,3.8)}
   c.restore()
 }
 c.scale(x>965?-1:1,1);c.translate(2,-26-29*a);c.rotate(-.58+a*.65)
 c.lineCap='round'
 brush(c,'#522e19','M52 -33Q104 -68 75 -25L58 -8',12)
 brush(c,'#dc8a4f','M52 -36Q104 -68 75 -28L58 -10',6)
 brush(c,tone(c,-6,-21,77,-21,'#512a1d','#b86d35','#faa955','#bf6e39','#723620','#43241b'),
  'M0 0L6 -8Q13 -16 8 -28L6 -31L15 -38L23 -33Q31 -43 39 -51Q57 -69 72 -47Q80 -29 66 -17Q44 -1 26 -4L16 -9Z')
 brush(c,'#31190e','M0 0Q-5 -5 6 -31L10 -34Q15 -18 0 0')
 brush(c,'#fae0a1','M0 0Q-5 -5 6 -31L12 -36M22 -33Q28 -17 44 -7M24 -36Q31 -20 48 -9',2)
 brush(c,'#6c3b1b','M16 -9L13 -14Q10 -11 5 -9M18 -24L27 -12',2)
 c.translate(78,-32);c.scale(-.54,.54);c.rotate(-.46)
 c.drawImage(sleeve,0,0,975,360,-2460,-120,2216,240);c.drawImage(sleeve,973,0,467,360,-246,-120,311,240);c.drawImage(hand,-119,-71,165,143);c.restore()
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
 const running:number[]=[]
 c.beginPath()
 for(const {i,t} of s.pours){
   const way=trail(i),head=clamp((s.age-t)/1.28)*(way.length-1)
   c.moveTo(xOf(i),yOf(i))
   for(let j=1;j<=head;j++){
     if(j+1<=head&&way[j+1]-way[j]===way[j]-way[j-1])continue
     c.lineTo(xOf(way[j]),yOf(way[j]))
   }
   if(head<way.length-1)running.push(way[Math.floor(head)])
 }
 c.strokeStyle='#133c43';c.lineWidth=6;c.stroke()
 c.strokeStyle='#a9e1e5';c.lineWidth=2.8;c.stroke()
 for(const k of running)oval(c,'white',xOf(k),yOf(k),5,5)
 for(const {i} of s.pours){
   oval(c,'#fff2d3',xOf(i),yOf(i),5,5)
   oval(c,'#24576a',xOf(i),yOf(i),3.6,3.6)
 }
 if(s.found){
   c.beginPath()
   for(const i of divide){c.moveTo(xOf(i),yOf(i));c.lineTo(xOf(i),yOf(i)+1)}
   c.strokeStyle='#893719';c.lineWidth=5.6;c.stroke()
 }
 if(s.tracing.length){
   c.beginPath()
   for(const k of s.tracing)c.lineTo(xOf(k),yOf(k))
   c.strokeStyle='#ffedbd';c.lineWidth=7;c.stroke()
   c.strokeStyle='#90300f';c.lineWidth=4;c.stroke()
   const last=s.tracing.at(-1)!
   pin(c,xOf(last),yOf(last))
 }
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
 }else pitcher(c,s)
 south(c)
 tag(c,'К Волге',111,360,!!(s.seen&1));tag(c,'К Мсте',1152,360,!!(s.seen&2))
 if(s.seen&1)tag(c,'Каспийское море',322,558,false,24)
 if(s.seen&2)tag(c,'Балтийское море',934,558,false,24)
}
export function nightChart(c:C,s:Night){
 c.save()
 engraving(c)
 if(s.stage===4)experiments(c,s)
 else pathOnMap(c,s)
 c.restore()
}
