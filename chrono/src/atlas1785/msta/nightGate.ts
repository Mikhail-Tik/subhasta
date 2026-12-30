import {type C,paper,patch,grad,line,random} from './canvas'
import {tone,oval,brush,cord,cargo} from './cloth'
import {face} from './crew'
import {clamp,fade} from './pilot'
import {study,dawn,waterSheet,beam} from './gate'
import {spray} from './current'
const {cos,sin}=Math

// Compressed side view. The two reaches share one horizon, but their shores
// and sounding marks differ in height. No hydraulic equipment is to scale.
function pin(c:C,x:number,y:number,size=3){
 oval(c,'#2a1c17',x,y+1,size+1,size+1)
 oval(c,'#6d5742',x,y,size,size)
 oval(c,'#efbb7e',x+1,y-size*.56,size*.63,size*.38)
}
function* landscape(){
 const c=paper(1280,720),r=random(527)
 yield* dawn(c,288,175)
 for(let k=0;k<5;k++){
  c.fillStyle=['#cfb78c','#b29e7a','#939171','#6a7651','#444d30'][k]
  for(let i=0;i<1280;i++){
   const y=188+10*k+sin(i*.017+k)*5+sin(i*.007+k*.4)*13-r()*8
   c.fillRect(i,y,1,271-y)
  }
 }
 for(let i=0;i<156;i++){
  if(i%12===0)yield
  const u=r()*1332-26,y=245+r()*10,h=30+(50+50*sin(u*.007)**2)*r()**2
  const leaf=['#485338','#34432e','#434834','#5a6136'][i%4]
  line(c,'#574122',1.2,u,y,u,y-h)
  for(let j=0;j<86;j++){
   const f=r(),w=h*(i%4?.22*sin(f*3.14):.24*f)
   const x=u+(r()*2-1)*w,v=y-h+.77*h*f
   line(c,leaf,2.2,u,v,x,v+w*.23)
   oval(c,j%5?leaf:'#9790497d',x,v+w*.23,1+r()*3,.9+r()*2)
  }
 }
 const haze=c.createRadialGradient(274,192,14,274,192,340)
 haze.addColorStop(0,'#fff6b6cd');haze.addColorStop(.4,'#ffda8365');haze.addColorStop(1,'#ffdfa300')
 c.fillStyle=haze;c.fillRect(0,80,728,200)
 c.fillStyle=grad(c,245,300,'#947942','#8a6e43','#aa8558','#775c42','#92704e','#715642')
 c.fillRect(0,245,1280,478)
 for(let i=0;i<2800;i++){
  const x=r()*1280,y=r()*34+241
  line(c,i%3?'#453c2780':'#f5cf86aa',r()*2+.38,x,y,x-4+15*r(),y-3-15*r())
 }
 yield
 for(let i=0;i<15;i++)beam(c,686,282+i*11,1300,302+i*13,14,444+i,true)
 for(let i=0;i<6;i++){
  const x=765+111*i,y=279+3*i
  beam(c,x,489,x,y-12,19,i+48)
  oval(c,'#bd945a',x,y-10,9,3)
  for(let v=0;v<7;v++)line(c,'#ffdaa0',1.6,x-8,y+49+v*18,x+1,y+49+v*18)
  pin(c,x,y+14)
 }
 for(let i=0;i<1600;i++){
  if(i%140===0)yield
  const x=454+r()*870,y=403+i*.21+sin(i*2.41)*19
  const w=2+r()**3*(5+.043*(y-275)),h=w*(.5+r()*.56)
  oval(c,'#311d166b',x+3,y,w*1.42,h*.49)
  oval(c,['#5c4734','#74644e','#593e2d','#3c3529'][i%4],x,y-h*.43,w,h*.66)
  patch(c,i%2?'#bda47c':'#948166',x-w,y-h*.6,x-w*.41,y-h*1.07,x+w*.4,y-h*1.04,x+w,y-h*.51,x+.37*w,y-h*.71,x-.56*w,y-h*.27)
  line(c,'#e5c195',.9,x-w*.5,y-h*1.08,x+w*.38,y-h*1.04)
 }
 return c.canvas
}
function* crib(){
 const c=paper(580,511)
 c.translate(0,-209)
 for(let j=0;j<11;j++){
  if(j%4===0)yield
  beam(c,-28,470+j*27,546,556+j*28,28,410+j,true)
 }
 for(let i=0;i<5;i++)beam(c,-24,428+i*11,533,515+i*13,13,480+i)
 for(const x of [62,272,459]){
  const y=446+.158*x
  beam(c,x,743,x,y,44,x,true)
  oval(c,'#c88e53',x,y,22,6)
  oval(c,'#905831',x,y,14,4)
  pin(c,x,y+52,5)
 }
 beam(c,510,741,530,530,49,83,true)
 beam(c,499,740,519,545,19,111)
 pin(c,521,591,5)
 return c.canvas
}
function scale(){
 const c=paper(44,290)
 beam(c,22,284,22,5,28,97)
 oval(c,'#cd9850',22,5,14,4)
 for(let n=0;n<17;n++){
  line(c,'#331f1c',4,8,18+n*16,n%4===0?33:20,18+n*16)
  line(c,'#ffe6a7',1.5,8,16+n*16,n%4===0?33:20,16+n*16)
 }
 pin(c,28,28)
 return c.canvas
}
function frame(){
 const c=paper(400,620)
 c.translate(-441,0)
 for(const d of [-1,1]){
  const x=640+d*121,y=153-d*22
  beam(c,x+20,y+422,x+20,y-18,42,d+301,true)
  beam(c,x,y+436,x,y-24,41,d+391)
  line(c,'#332117',4,x-18*d,y+433,x-18*d,y)
  for(const u of [4,97,369]){
   c.fillStyle=tone(c,x-22,0,45,0,'#2e221c','#ac7851','#483325','#3e2f26')
   c.fillRect(x-22,y+u,45,19)
   pin(c,x,y+u+9,5)
  }
  beam(c,x,y+111,640+22*d,151-d*3,23,41+d,true)
  pin(c,x,y+109,5)
 }
 beam(c,455,187,823,113,35,61)
 for(const x of [519,761])pin(c,x,187-(x-455)*.201,6)
 cord(c,640,133,640,155,11)
 oval(c,'#2f1f18',640,172,26,27)
 oval(c,'#c6904f',640,171,21,24)
 brush(c,tone(c,620,170,33,0,'#775130','#e7b16a','#875832'),
  'M626 145Q640 134 654 145L657 175Q656 193 640 194Q626 192 623 175Z')
 pin(c,640,173,6)
 return c.canvas
}
function panel(){
 const c=paper(284,286)
 c.translate(142,143)
 c.save();c.transform(1,-.205,0,1,0,0)
 for(let j=0;j<8;j++)beam(c,-125,-93+j*27,124,-93+j*27,28,12+j,j>4)
 c.fillStyle=grad(c,-19,128,'#241a1200','#112820bf');c.fillRect(-123,-19,247,128)
 for(const x of [-77,80]){
  beam(c,x,-109,x,109,24,200+x)
  for(let j=0;j<6;j++)pin(c,x,-91+j*36)
 }
 for(const v of [-86,89]){
  c.fillStyle=grad(c,v-9,19,'#c29a66','#715543','#261e18')
  c.fillRect(-125,v-9,250,19)
  for(let i=-3;i<=3;i++)pin(c,i*31,v)
 }
 c.restore()
 brush(c,tone(c,-31,0,62,4,'#36271f','#77604b','#35261d'),
  'M-12 -104L13 -104L16 -38L35 -16L35 17L14 36L-13 36L-37 17L-37 -13L-16 -39Z')
 for(const [x,y] of [[-28,2],[28,2],[0,-66],[0,28]])pin(c,x,y)
 return c.canvas
}
function vessel(){
 const c=paper(438,191),r=random(311)
 c.translate(220,164)
 brush(c,grad(c,-85,47,'#674128','#281914'),
  'M-201 -68L-144 -91L137 -91L202 -71L149 -45L-148 -45Z')
 c.drawImage(cargo()(0),-229,-156,454,154)
 const path=brush(c,grad(c,-72,75,'#ac6b37','#874722','#633322','#422519','#201d17'),
  'M-204 -77Q0 -41 203 -77L190 -32L143 0L-151 0L-190 -36Z')
 c.save();c.clip(path)
 for(let j=0;j<6;j++){
  c.save();c.translate(0,-61+j*12)
  brush(c,'#231910','M-206 -9Q0 18 206 -9',2.5)
  brush(c,'#fece82a6','M-206 -7Q0 20 206 -7',1)
  for(let i=0;i<67;i++){
   const x=r()*428-222,y=r()*10+6-14*(x/212)**2
   line(c,i%3?'#421c1544':'#efad5a4d',.83,x,y,x+24,y-.01*x)
  }
  c.restore()
 }
 for(let j=-4;j<=4;j++){
  const x=42*j
  beam(c,x,-80,x*.86,1,9,111+j,true)
  pin(c,x,-43,1.83)
 }
 c.restore()
 brush(c,'#382217','M-204 -77Q0 -41 203 -77',10)
 brush(c,'#f9bf75','M-204 -80Q0 -44 203 -80',3)
 for(const d of [-1,1]){
  beam(c,134*d,-48,134*d,-112,9,205+d)
  cord(c,d*133,-103,d*133,-91,5)
  cord(c,d*133,-100,d*175,-37,3.5)
 }
 return c.canvas
}
function hands(c:C,t:number,surge:number){
 for(const side of [-1,1]){
  const reach=fade(surge*1.6+(1+sin(t*1.9+side))*.17),n=sin(t*1.7+side)
  c.save();c.translate(side*103,-88);c.scale(-side,1)
  const lean=-.19+reach*.45+n*.075
  c.save();c.rotate(lean)
  brush(c,side>0?grad(c,-49,46,'#df9463','#923923','#57271a'):grad(c,-45,51,'#fbdd9e','#c09161','#5d4734'),
   'M-14 -34L-14 -15L-12 1L-21 25L17 25L12 -4L15 -29Q13 -40 5 -42L-8 -41Z')
  brush(c,'#452c20','M-14 -10L13 -7L12 -1L-12 -4Z')
  c.translate(0,-45+n);c.rotate(-.28*reach);c.scale(.57,.57)
  face(c,side<0,.67)
  c.restore()
  const shoulder=-8+lean*32,elbow=-19-9*reach,wristX=-31,wristY=21-reach*37
  line(c,side>0?'#a94d30':'#d9b77e',11,shoulder,-32,elbow,-17)
  line(c,side>0?'#893a23':'#a98254',8,elbow,-17,wristX,wristY)
  oval(c,'#dd945a',wristX,wristY,5,4)
  c.restore()
 }
}
function issue(c:C,t:number,lift:number,y:number,foam:HTMLCanvasElement){
 if(lift<=0)return
 c.save()
 const r=random(97),v=569-180*lift,k=fade(lift*9),h=clamp(lift*1.5)
 const bed=Math.max(y+53,v+67)
 c.globalAlpha=k
 const rush=grad(c,v-6,bed-v+13,'#243f36','#3d655e','#a8bfaf','#e7efda','#c0d3c200')
 c.beginPath();c.moveTo(538,v+15);c.lineTo(746,v-32)
 c.quadraticCurveTo(774,bed-66,851,bed-33)
 c.lineTo(560,bed+32);c.closePath();c.fillStyle=rush;c.fill()
 for(let j=0;j<116;j++){
  const a=r(),q=(r()+t*(.91+r()*.8))%1,b=Math.min(1,q+r()*.36)
  const x=531+209*a,u=v+10-43*a,d=bed-32*a-u,w=(53+a*78+r()*35)*(.64+.36*h)
  c.globalAlpha=k*(.15+.68*q*q)*sin(q*3.14)
  line(c,j%3?'#f6fae9':'#1c3735',.7+r()*4,x+w*q,u+d*q*q,x+w*b,u+d*b*b)
 }
 for(let i=0;i<10;i++){
  const a=r(),q=(t*.92+i*.407)%1
  c.globalAlpha=k*sin(q*3.14)*.74
  c.drawImage(foam,457+a*184+q*127,bed-45-42*a+8*sin(t*6+i),268,43+57*h)
 }
 for(let i=0;i<54;i++){
  const a=r(),q=(t*1.54+i*.417)%1
  c.globalAlpha=k*(1-q)
  oval(c,'#fffeeb',590+250*a+q*74,bed-38*a-261*h*q*(1-q)*r(),1+2*r(),1+r())
 }
 c.restore()
}
function glint(c:C,t:number,ax:number,ay:number,w:number,h:number,light:number){
 const r=random(913)
 for(let j=0;j<72;j++){
  const a=r(),x=ax+w*a+5*sin(t*2+j),q=r(),v=ay+h*q+sin(t*2+j*3.3)*1.5
  c.globalAlpha=.21+.16*sin(j*.9+t*3)
  oval(c,Math.abs(x-light)<r()*174?'#fff4be':j%2?'#254139':'#ffedb4',x,v,3+18*r(),.52+q*.75)
 }
 c.globalAlpha=1
}

function* build(){
 const background=yield* landscape()
 const embankment=yield* crib()
 const impound=yield* waterSheet(781,359,294,false)
 const outfall=yield* waterSheet(795,406,458,true)
 const ruler=scale(),dam=frame(),board=panel()
 yield
 const boat=vessel()
 yield
 const foam=spray(45)
 return (c:C,lift:number,wave:number,t:number,front:number)=>{
  c.save()
  c.drawImage(background,0,0)
  const level=251+23*wave+6*lift
  c.save()
  c.beginPath();c.moveTo(0,level);c.lineTo(758,level)
  c.lineTo(756,541);c.lineTo(501,590);c.lineTo(0,492);c.closePath();c.clip()
  c.drawImage(impound,-4,level)
  c.restore()
  glint(c,t,0,level+3,512,197,295)
  c.save()
  c.beginPath();c.rect(417,184,65,level+116-184);c.clip()
  c.drawImage(ruler,425,194)
  c.restore()
  oval(c,'#1a362e9e',446,level+117,29,3)
  oval(c,'#fffaafcf',448,level+118,21,1)
  c.drawImage(embankment,0,209)
  const y=460-180*lift
  // The wetting front travels independently of the rising pool. Until it
  // arrives, the listing barge stays in contact with the stones.
  const edge=618+785*front
  const arrive=fade((edge-833)/259),surge=fade((edge-814)/155)*fade((1282-edge)/191)
  const pool=wave*arrive
  const float=fade((pool-.48)/.4)
  const shore=524-159*wave
  const base=552-143*pool+(sin(t*2.13)*2+sin(t*3.7)*surge*6)*float
  const lean=.147*(1-float)+float*(.012*sin(t*1.88)-surge*.047)
  if(front>0){
   c.save()
   const rim=(q:number)=>edge-112+183*q+40*sin(q*4.5)+12*sin(t*5+q*13)+6*sin(q*61-t*1.8)
   c.beginPath();c.moveTo(534,shore+53);c.lineTo(edge-122,shore)
   for(let i=0;i<=42;i++)c.lineTo(rim(i/42),shore+(724-shore)*i/42)
   c.lineTo(532,724);c.closePath();c.clip()
   c.drawImage(outfall,531,shore)
   glint(c,t,537,shore+15,767,241,950)
   for(let i=0;i<11;i++){
    const q=(t*.32+i*.311)%1
    c.globalAlpha=(1-q)*sin(q*3.14)*(.21+.52*lift)
    c.drawImage(foam,579+622*q,534+sin(i*1.92)*83-117*wave,251+101*q,43+31*q)
   }
   c.globalAlpha=1
   if(float>0){
    c.save();c.translate(1040,base);c.scale(1,-.7);c.rotate(lean)
    for(let i=0;i<116;i+=5){
     c.globalAlpha=(1-i/116)*.38*float
     c.drawImage(boat,0,159-i,438,5,-220+sin(i*1.1+t*2)*i*.1,-5-i,438,5.2)
    }
    c.restore()
   }
   c.restore()
   if(edge<1397){
    for(let i=0;i<15;i++){
     const q=i/14
     c.save();c.translate(rim(q)-3,shore+6+(719-shore)*q)
     c.rotate(.81-.55*cos(4.5*q));c.globalAlpha=.41+.23*sin(t*6+i)
     c.drawImage(foam,-61,-32,129,64+13*sin(q*7+t*4))
     c.restore()
    }
   }
  }
  c.save();c.translate(1040,base)
  oval(c,'#211b15ad',2,10*(1-float),194,7+12*(1-float),lean*.64)
  c.rotate(lean)
  hands(c,t,Math.max(surge,float*.63))
  c.drawImage(boat,-220,-164)
  if(float>0){
   c.globalAlpha=float
   line(c,'#ffe7b3cc',1.6,-151,0,147,0)
   c.drawImage(foam,-173,-13,344,24)
  }
  c.restore()
  issue(c,t,lift,shore+44,foam)
  c.drawImage(board,498,y-143)
  cord(c,620,165,639,y-27,10)
  cord(c,661,165,701,226+lift*180,9)
  for(let j=0;j<3;j++)cord(c,691,224+j*5+lift*180,711,221+j*5+lift*180,5)
  c.save()
  const mark=567-130*wave
  c.beginPath();c.rect(441,0,400,mark);c.rect(441,mark-1,156,621-mark);c.clip()
  c.drawImage(dam,441,0)
  c.fillStyle=grad(c,mark-47,54,'#17252300','#132420a1')
  c.fillRect(740,mark-47,62,50)
  c.restore()
  oval(c,'#14251f94',771,mark,34,4)
  if(front>.2)for(let i=0;i<9;i++)oval(c,i%2?'#e9e9cba1':'#224036a4',771+sin(t*2+i*7)*33,mark+2+i,3+(i%4)*5,.9)
  c.save();c.translate(640,y)
  oval(c,'#170e0ca1',-4,5,25,24)
  for(const h of [0,-3]){
   c.strokeStyle=h?tone(c,-18,24,31,-49,'#5c3920','#ddad5c','#ffedaa'):'#271713'
   c.lineWidth=h?8:13;c.beginPath();c.ellipse(0,h,24,25,0,0,6.29);c.stroke()
  }
  cord(c,-8,-24,8,-30,8)
  c.restore();c.restore()
 }
}
const works=study(build())
export function prepareNightGate(){works.prepare()}
export function nightGate(c:C,lift:number,wave:number,t:number,front:number){
 works.show(c,lift,wave,t,front)
}
