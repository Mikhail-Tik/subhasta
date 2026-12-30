import {engrave} from './engraving'
import sheet from '../truscott.webp?url'
import {type C,paper,line,grad,patch,random} from './canvas'
import {brush,oval,tone} from './cloth'
import {riverAt,type State} from './journey'
import {clamp,fade} from './pilot'
import {cols,rows,left,top,sx,sy,divide,cell,xOf,yOf,height,trail,side} from './water'
import {arm,palm} from './boat'
import {face} from './crew'

export const print=new Image()
print.decoding='async'
print.src=sheet
const forest='#213931',ink='#352615',gold='#f3d89e'
export function label(c:C,text:string,x:number,y:number,size=25,color=ink){
 c.save();c.font='600 '+size+'px "Cormorant Garamond",Georgia,serif';c.textAlign='center'
 c.fillStyle=color;c.fillText(text,x,y);c.restore()
}
function plate(c:C,text:string,x:number,y:number,on=false){
 c.save();c.font='600 30px "Cormorant Garamond",Georgia';c.textAlign='center'
 const w=c.measureText(text).width+40
 c.shadowColor='#2e1a0d85';c.shadowBlur=8;c.shadowOffsetY=2
 c.fillStyle=on?forest:'#f9edcc'
 c.fillRect(x-w/2,y-27,w,52);c.shadowBlur=c.shadowOffsetY=0
 c.strokeStyle=on?gold:'#9d724b';c.strokeRect(x-w/2+4,y-23,w-8,44)
 label(c,text,x,y+9,30,on?gold:ink);c.restore()
}

// A relief in plan. Contours every 5 m, no vertical scale.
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
let relief:HTMLCanvasElement,hand:HTMLCanvasElement,sleeve:HTMLCanvasElement
function pitcher(c:C,s:State){
 hand??=palm();sleeve??=arm()
 const {x,y,pours,age}=s,dt=age-(pours.at(-1)?.t??-1),a=1-fade(dt/.68)
 c.save();c.translate(x,y)
 oval(c,'#37210c5b',36,5,33,8)
 if(a>0){
   c.save();c.globalAlpha=a
   oval(c,'#f5edceed',0,0,15,5);oval(c,'#326372',0,-1,9,2)
   brush(c,'#5895ae','M-2 -3Q-6 -19 1 -27L5 -28Q-3 -13 2 -3Z')
   line(c,'white',1,-1,-2,1,-21)
   c.restore()
 }
 c.scale(x>965?-1:1,1);c.translate(2,-26);c.rotate(-.58+a*.65)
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
function pour(c:C,s:State){
 relief??=hillshade()
 const w=relief.width,h=relief.height
 c.fillStyle='#ecd7aa';c.shadowColor='#1b1009';c.shadowBlur=22
 c.fillRect(left-18,top-20,w+36,h+40);c.shadowBlur=0
 c.strokeStyle='#59422a';c.strokeRect(left-11,top-12,w+22,h+24)
 c.drawImage(relief,left,top)
 for(const [x,y] of [[278,202],[546,441],[722,219],[965,480],[853,316]]){
   const z=Math.round(height[cell(x,y)]/10)
   c.save();c.shadowColor='#ffeabe';c.shadowBlur=4;label(c,z+' м',x,y,23);c.restore()
 }
 for(const {i,t} of s.pours){
   const way=trail(i),head=clamp((s.age-t)/1.32)*(way.length-1)
   c.save();c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(xOf(i),yOf(i))
   for(let j=0;j<=head;j++)c.lineTo(xOf(way[j]),yOf(way[j]))
   c.strokeStyle='#183e49';c.lineWidth=6;c.stroke()
   c.strokeStyle='#9ddfef';c.lineWidth=2.8;c.stroke()
   oval(c,'#fbf6d6',xOf(i),yOf(i),6,6);oval(c,'#24576a',xOf(i),yOf(i),4,4)
   const tip=way[Math.floor(head)]
   if(head<way.length-1)oval(c,'white',xOf(tip),yOf(tip),6,6)
   c.restore()
 }
 if(s.found)for(const i of divide)oval(c,'#802d16',xOf(i),yOf(i),3.2,4)
 plate(c,'К Волге',129,360,!!(s.seen&1));plate(c,'К Мсте',1130,360,!!(s.seen&2))
 if(s.pours.length&&!s.found&&s.seen!==3){
   const d=side[s.pours.at(-1)!.i]
   plate(c,d===1?'Каспийское море':'Балтийское море',d===1?341:915,548)
 }
 pitcher(c,s)
}

// The cartographer remains outside the graticule. His pointer follows the reader.
function teacher(c:C,s:State){
 const t=s.age,aim=clamp((s.x-520)/410,-1,1)
 c.save();c.translate(1174,292+Math.sin(t*1.9)*2)
 c.scale(2.65,2.65);c.rotate(.05*Math.sin(t*1.67)+aim*.08)
 brush(c,'#a58459','M-7 8L-5 30L18 29L9 5Z')
 face(c,true,-aim)
 brush(c,grad(c,19,83,'#585b46','#273932','#192723'),
 'M-10 25L6 16L16 12Q28 26 32 36L53 184L-32 184Q-21 114 -28 82L-21 56Z')
 brush(c,'#c19858','M-28 170L-23 102L-27 76L-18 43L-8 22L14 13',1)
 brush(c,grad(c,20,38,'#f1d7a1','#b28850'),'M-8 18L13 14L11 21L-9 29L-15 49L-19 37Z')
 for(let i=0;i<5;i++)oval(c,'#c99956',-17,64+i*12,1.4,1.6)
 c.restore()
 c.save();c.translate(1208,405);c.rotate(.06+aim*.084+.034*Math.sin(t*1.4))
 brush(c,grad(c,-42,112,'#67715b','#314139','#1d2924'),'M-8 -47Q26 -56 32 1L43 80Q29 109 -92 59L-90 10L-13 15Z')
 patch(c,'#c1a36c',-91,8,-78,11,-85,63,-97,61)
 brush(c,'#14282396','M-79 36Q-56 62 -38 53L-49 23L-26 41L-29 9L-9 29L2 -1L4 20L21 14L6 51Q-21 80 -79 36')
 brush(c,'#fbd48487','M-89 15Q-47 21 -20 16M-5 -38Q18 -48 24 -23',2)
 line(c,'#453320',6,-73,25,-543,97)
 line(c,'#ebb76c',1.6,-74,23,-542,95)
 oval(c,'#eabe67',-544,97,5,5)
 c.translate(-109,27);c.scale(-.52,.52);c.rotate(.46);hand??=palm();c.drawImage(hand,-119,-71,165,143);c.restore()
}
export function chart(c:C,s:State){
 const h=s.stage===3?fade(s.age/2):1
 c.save()
 c.fillStyle='#d5b883';c.fillRect(0,0,1280,720)
 if(print.naturalWidth){
   c.save();c.translate(629,339);c.rotate(h*Math.PI/2)
   const scale=(.12+h*.97)*17340/print.naturalWidth
   c.save();c.scale(scale,scale)
   c.drawImage(print,-3670*print.naturalWidth/17340,-2575*print.naturalWidth/17340)
   c.restore();c.scale(.12+h*.97,.12+h*.97);engrave(c,.12+h*.97)
   c.restore()
 }
 c.fillStyle=s.stage===4?'#402e1ca1':'#f9e5b5a1';c.fillRect(0,0,1280,720)
 if(s.stage===4)pour(c,s)
 else{
   c.globalAlpha=fade(h*2)
   // Separate explanatory tracing on the plate, not a transcription of shoreline.
   c.lineCap='round'
   const rivers=['M46 523Q114 481 125 437T233 400Q284 418 335 343T408 242Q464 189 558 158',
    'M335 343Q416 374 466 299T550 284Q592 320 614 331',
    'M645 334Q677 302 711 341T764 329Q841 271 877 302T984 231']
   rivers.forEach((d,i)=>{
     brush(c,'#fff0bc',d,14)
     brush(c,s.route===i+1?'#a04122':'#305963',d,8)
   })
   for(const [x,y,a] of [[117,455,2.03],[473.5,194.5,2.63],[440,329,2.47],[813,299,-.39],[957,266,-.86]]){
     c.save();c.translate(x,y);c.rotate(a)
     patch(c,forest,12,0,-11,-10,-7,0,-11,10);c.restore()
   }
   c.setLineDash([4,6]);line(c,'#9b4224',8,614,331,645,334);c.setLineDash([])
   for(const [x,y] of [[335,343],[628,333],[984,231]]){oval(c,ink,x,y,9,9);oval(c,gold,x,y,5,5)}
   label(c,'Вышний Волочёк',632,236,29);line(c,ink,1.6,628,245,628,320)
   plate(c,'Волга',189,458,s.route===1);plate(c,'Тверца',477,376,s.route===2);plate(c,'Мста',855,353,s.route===3)
   plate(c,'К Каспию',158,550);plate(c,'К Петербургу',926,187)
   if(!s.route||s.moved){
     const x=[0,189,477,855][riverAt(s.x,s.y)]
     if(x)oval(c,'#893919',x,x===189?410:x===477?425:402,7,7)
   }
   label(c,'Схема пути по листу 1776 года',630,560,25)
   c.globalAlpha=1;teacher(c,s)
 }
 c.restore()
}
