import {type C,paper,grad,line,patch,random} from './canvas'
import {brush,tone,oval,cord} from './cloth'
import {study,dawn,waterSheet,beam,shimmer} from './gate'
import {fade,clamp} from './pilot'
import {face} from './crew'
import {bagSprites} from './hull'

const {sin,cos,atan2,hypot}=Math

// A reconstructed river landing in the timber suburb above Smolny.
// The houses and the arrangement of the working quay are conjectural.
function* bank(chimneys:XY[]){
 const c=paper(1280,293),r=random(245)
 yield* dawn(c,652,174,true)
 for(let j=0;j<4;j++){
  c.fillStyle=['#c5b78c','#ba9870','#a39574','#867e56'][j]
  for(let x=0;x<1280;x++){
   const y=209+8*sin(x*.008+j)+9*sin(x*.018+j)+j*9-r()*8
   c.fillRect(x,y,1,294-y)
  }
 }
 for(let i=0;i<3020;i++){
  const x=r()*1295,y=229+sin(x*.01)*8+sin(x*.034)*12+r()*24
  oval(c,['#716747','#665c3d','#77764c','#a79452'][i%4],x,y,r()*11,r()*12)
 }
 yield
 for(let i=0;i<24;i++){
  const x=i*59-16+r()*28,y=276-r()*9,w=31+24*r(),h=22+r()*23
  if(i%6===0)continue
  c.save();c.translate(x,y)
  const boards=['#9e6b46','#a5784a','#775237','#b78a5b'][i%4]
  c.fillStyle=boards;c.fillRect(0,-h,w,h)
  c.fillStyle='#70472e';c.fillRect(w*.67,-h,w*.43,h)
  for(let n=1;n<h;n+=3.1){
   line(c,'#39281975',1.2,-1,-n,w*1.11,-n)
   line(c,'#ffcc8575',.9,1,-n-1,w*.65,-n-1)
  }
  if(i===1||i===14||i===19)chimneys.push([x+w*.75+2,y-h-24])
  c.fillStyle='#766350';c.fillRect(w*.75,-h-24,4,17)
  line(c,'#594639',2,w*.75-1,-h-24,w*.75+5,-h-24)
  patch(c,'#45392e',-.11*w,-h+3,w*.34,-h-18,w*.77,-h+3)
  patch(c,'#b1814d',0,-h,w*.34,-h-14,w*.67,-h)
  patch(c,i%2?'#65513f':'#51483b',w*.34,-h-18,w*.8,-h-18,w*1.19,-h+2,w*.77,-h+2)
  line(c,'#f4c07c',1,w*.34,-h-18,w*.8,-h-18)
  for(const a of [.09,.37,.82]){
   c.fillStyle=a<.5?'#d9b374':'#92734e';c.fillRect(w*a,-h+6,7,11)
   c.fillStyle='#3c3328';c.fillRect(w*a+1,-h+7,5,8)
   line(c,'#ffc984',.8,w*a+2,-h+8,w*a+2,-h+13)
  }
  c.restore()
 }
 for(let i=0;i<17;i++){
  const x=54+r()*1230,y=274,h=31+r()*68
  line(c,'#523d2a',1.8,x,y,x+3,y-h)
  for(let j=0;j<45;j++){
   const a=r(),u=x+(r()-.5)*h*.43*sin(a*3.1),v=y-h+h*.71*a
   line(c,'#5c5636',2,x+1,v+7,u,v)
   oval(c,j%3?'#5b5537':'#7c783d',u,v,2+4*r(),3+3*r())
   oval(c,'#c5ad647a',u-1,v-1,1+r(),2)
  }
 }
 for(let i=0;i<1300;i++){
  const x=r()*1280,y=267+sin(x*.021)*7+sin(x*.066)*8+r()*17
  oval(c,i%3?'#494835':'#636039',x,y,1+r()*8,2+r()*7)
 }
 yield
 c.fillStyle=grad(c,274,19,'#886842','#614b32','#544833');c.fillRect(0,274,1280,19)
 for(let j=0;j<6;j++){
  const x=j*254+27
  beam(c,x,280,x+128,284,6,121+j,true)
  for(let k=0;k<6;k++)line(c,'#503828',3,x+k*23,293,x+k*23,270+r()*6)
 }
 c.fillStyle=grad(c,177,114,'#ffd19400','#ffcf7b40','#ecb87583')
 c.fillRect(0,177,1280,114)
 const halo=c.createRadialGradient(647,195,20,647,195,290)
 halo.addColorStop(0,'#ffefbbcd');halo.addColorStop(1,'#ffdb9800')
 c.fillStyle=halo;c.fillRect(0,80,1280,213)
 line(c,'#61442e',2,0,292,1280,292)
 return c.canvas
}

function lighter(roof:boolean){
 const c=paper(444,145),r=random(549)
 c.translate(221,136)
 if(roof){
  brush(c,grad(c,-99,68,'#dfb876','#955e37','#624325'),
   'M-140 -42L-127 -89L-106 -100L86 -101L119 -87L129 -41Z')
  for(let j=0;j<30;j++){
   const x=-110+j*7
   line(c,'#5a3c286d',.9,x,-96,x+3,-42)
  }
  for(let j=0;j<5;j++)line(c,'#472a18',3,-122+57*j,-88,-130+59*j,-39)
  line(c,'#f0c088',2,-107,-100,86,-101)
 }
 for(const x of [-149,138]){
  beam(c,x,-31,x,-84,8,x+420,true)
  cord(c,x,-82,x,-65,4)
 }
 const hull=brush(c,grad(c,-69,71,'#bc7d43','#91603a','#593721','#3b2a1d','#24221e'),
  'M-207 -71Q-53 -35 205 -69L191 -32L149 -1L-146 0L-181 -18Z')
 c.save();c.clip(hull)
 for(let j=0;j<7;j++){
  c.save();c.translate(0,-59+j*11)
  brush(c,'#231810','M-215 -5Q-20 21 205 -6',2.2)
  brush(c,'#facd8c76','M-215 -4Q-20 22 205 -5',.8)
  for(let n=0;n<33;n++){
   const x=r()*429-217,y=r()*10-x*x*.00021
   line(c,n%2?'#24181166':'#fee1b354',.83,x,y,x+r()*27,y-.009*x)
  }
  c.restore()
 }
 for(let j=-4;j<=4;j++)beam(c,j*41,-70,j*34,4,9,j+107,true)
 c.restore()
 brush(c,'#2c2116','M-207 -71Q-53 -35 205 -69',9)
 brush(c,'#eeb55d','M-207 -74Q-53 -38 205 -72',3)
 cord(c,-147,-75,-181,-25,3)
 cord(c,138,-75,178,-25,3)
 return c.canvas
}

function timberPost(c:C,x:number,y:number,k:number){
 c.save();c.translate(x,y);c.scale(k,k)
 oval(c,'#23181178',-1,3,44,11)
 beam(c,0,8,0,-100,58,231,true)
 oval(c,'#dfa85f',0,-100,29,8)
 for(let j=0;j<5;j++)oval(c,j%2?'#c6935e':'#9d6840',0,-100,26-4*j,7-j)
 line(c,'#422415',1.7,-6,-98,-25,-105)
 for(let j=0;j<4;j++){
  c.save();c.translate(0,-79+j*9)
  brush(c,'#251913','M-31 0Q-3 11 31 0',10)
  brush(c,'#9e7349','M-31 0Q-3 11 31 0',8)
  for(let a=-30;a<30;a+=5){
   const v=5-5*a*a/900
   line(c,'#e2bc85',1.6,a,v-3,a+3,v+3)
  }
  c.restore()
 }
 c.restore()
}
function* boards(){
 const c=paper(1280,450),r=random(338)
 c.translate(0,-270)
 let y=385
 for(let j=0;j<13;j++){
  if(j%2)yield
  const w=14+j*2.37
  beam(c,-15,y,1297,y+16,w+2,j+527,j>7)
  for(let k=-2;k<3;k++){
   const u=610+k*(y-236)*1.48,v=y+16*u/1280
   if((j+k)%3===0)line(c,'#392414',2,u,v-w/2,u+(u-610)*.07,v+w/2)
   for(const d of [-1,1]){
    oval(c,'#40271a',u+8*d,v,1.8+w*.04,1.65+w*.02)
    oval(c,'#ffc079',u+8*d,v-.55,1,.61)
   }
  }
  y+=w
 }
 c.fillStyle=grad(c,402,301,'#ffd97d33','#a074450e','#2d1c12a9');c.fillRect(0,403,1280,317)
 cord(c,-31,303,119,376,10)
 cord(c,1153,393,1312,316,9)
 // A short slope down from the barge, with cleats nailed across four planks.
 brush(c,'#2c1b13a8','M119 400L628 515L658 532L137 476Z')
 beam(c,116,426,611,536,17,169,true)
 for(let j=-2;j<2;j++){
  const dy=14*j+6
  beam(c,114,395+dy,612,506+dy,15,171+j,true)
 }
 for(let j=0;j<9;j++){
  const x=138+j*56,y=ground(x)
  beam(c,x+7,y-26,x-6,y+26,6,241+j)
  for(const d of [-15,14]){
   oval(c,'#422819',x-d*.25,y+d,1.9,1.3)
   oval(c,'#e6bd7a',x-d*.25,y+d-1,.8,.5)
  }
 }
 timberPost(c,86,452,.91);timberPost(c,1183,458,1.12)
 for(let i=0;i<130;i++){
  const x=606+r()*460,y=474+r()*55
  line(c,i%2?'#ffda8d95':'#4a241477',1+r()*.9,x,y,x+4*r(),y+2*r())
 }
 return c.canvas
}

const madder=['#ffcf83','#d57d4b','#a64728','#742d1c','#42221a']
const moss=['#fff0b1','#b9b89a','#78867a','#4a5d53','#27342f']
const skin=['#ffd89d','#db9360','#a75533','#55281b']
type XY=readonly [number,number]
function link(c:C,x:number,y:number,u:number,v:number,draw:()=>void){
 c.save();c.translate(x,y);c.rotate(atan2(v-y,u-x))
 c.scale(hypot(v-y,u-x)/60,1)
 draw();c.restore()
}
const ground=(x:number)=>405+Math.min(1,(x-158)/446)*99
function shoe(c:C,x:number,y:number,up:number){
 c.save();c.translate(x,y-up);c.rotate(.22*clamp((605-x)/34)+up*.009)
 brush(c,grad(c,-28,30,'#5f3c27','#402419','#231911','#18110f'),
  'M-12 -32L12 -31L11 -24L15 -15L25 -9Q41 -8 38 0L9 0L4 -2L-1 0L-10 0L-14 -9L-10 -20Z')
 brush(c,'#b07a4a','M-11 -22L10 -19M-3 -15Q9 -21 14 -14M19 -9L31 -7',1.2)
 line(c,'#150f0c',2,-11,0,38,0)
 c.restore()
}
type Stance={x:number,y:number,a:number,r:boolean,foot1:number,foot2:number,step1:number,step2:number}
function loader(c:C,p:Stance,t:number){
 const {x,y,a,r}=p,shirt=r?moss:madder
 const tilt=.22*clamp((607-x)/64)
 oval(c,'#2116075a',x+54,ground(x+54),121,12,tilt)
 for(const d of [-1,1]){
  const boot=d>0?p.foot2:p.foot1,up=d>0?p.step2:p.step1
  const sole=ground(boot)+3*d
  oval(c,'#2415078c',boot+8,sole+2,33,5-up*.15,.22*clamp((607-boot)/45))
  // The supporting sole stays fixed. Solve the bent knee from ankle and hip.
  const dx=boot-x-15*d,dy=sole-16-up-y
  const dist=Math.max(1,hypot(dx,dy)),rise=Math.sqrt(Math.max(30,56*56-dist*dist*.25))
  const knee=x+15*d+dx*.5+rise*dy/dist
  const middle=y+dy*.5-rise*dx/dist
  link(c,x+15*d,y,knee,middle,()=>{
   brush(c,grad(c,-24,48,'#937552','#5c4937','#392f24','#251d19'),
    'M-8 -18L5 -23L29 -21L38 -18L50 -19L60 -16L67 -7L64 12L48 16L42 21L29 20L22 23L-5 19Z')
   brush(c,'#1a131186','M21 22L33 8L44 6L36 12L29 18L41 17L34 21ZM41 16L54 7L49 15L42 18Z')
   brush(c,'#f9c2814d','M14 -17L45 -13L28 -9L39 -10L23 -11ZM42 -14L49 -17L59 -13L49 -14Z')
  })
  link(c,knee,middle,boot,sole-16-up,()=>{
   brush(c,grad(c,-17,35,'#a17047','#6c4129','#39261b','#271913','#1c1511'),
    'M-3 -19L8 -19L6 -16L17 -14L39 -13L48 -16L57 -11L62 -12L62 13L55 12L45 15L36 12L18 15L7 17L9 19L-4 19Z')
   brush(c,'#cd9153','M1 -17L1 11M7 -15L7 -1M23 -12L29 -6M33 -11L42 -7L46 0',1.4)
  })
  shoe(c,boot,sole,up)
 }
 c.save();c.translate(x,y);c.rotate(a)
 brush(c,tone(c,-43,-63,86,19,...shirt),
  'M-38 -75Q-39 -89 -18 -96L-1 -98L18 -95Q31 -92 35 -84L39 -68L37 -50L30 -36L34 -24L31 -12L41 16L21 22L7 20L-7 25L-45 18L-35 -9L-37 -16L-29 -33L-33 -42Z')
 brush(c,'#2216094d',
  'M-32 -80L-15 -45L8 -30L-13 -35L-26 -46L-18 -26L13 -15L-32 -19L-29 -28L-19 -25L-30 -35ZM30 -74L20 -47L6 -32L27 -46L12 -24L28 -31L21 -20L33 -24L29 -37ZM-27 -2L-36 13L-22 15L-19 2L-19 17L-13 19L-8 -6ZM8 -5L23 9L17 3L26 15L12 15L10 8L5 8Z')
 brush(c,'#ffe9ab66',
  'M-26 -91L-11 -94Q-8 -83 14 -79L27 -79L15 -75L22 -70L2 -78L-14 -74L-2 -81ZM-21 -56L-15 -51L-20 -52ZM-24 -24L-10 -21L-20 -20ZM-26 2L-28 14L-25 13L-21 1Z')
 brush(c,r?'#853820':'#31261c','M-35 -19Q0 -12 33 -20L32 -7Q0 -3 -36 -8Z')
 brush(c,'#dc9a62','M-34 -15Q0 -10 32 -17M-35 -10Q0 -6 29 -11',1.6)
 brush(c,r?'#8c3d24':'#463024','M-34 -11Q-35 14 -47 31L-36 28L-20 -11Z')
 brush(c,shirt[2],'M-13 -93L-10 -105L16 -101L20 -91L7 -86Z')
 // A few narrow stitches and the shadow under the collar.
 brush(c,'#44251c64','M-21 -91Q0 -79 21 -90Q-1 -72 -21 -91Z')
 brush(c,'#f8d292a6','M10 -83L15 -56M13 -84L18 -56M-33 -4L-40 14L-9 19L10 16M15 17L34 14',1)
 for(let j=0;j<4;j++)line(c,'#64391e94',1,11+j,-80+j*5,15+j,-79+j*5)
 c.restore()
 profile(c,p,t)
}
function profile(c:C,p:Stance,t:number){
 const {x,y,a,r}=p
 c.save();c.translate(x,y);c.rotate(a)
 c.translate(4+sin(t*1.49)*2,-110+cos(t*2.2)*2)
 c.scale(-1.16,1.16);c.rotate(.09*sin(t*1.7)+.51*a)
 face(c,r,.55+.43*sin(t*1.34))
 c.restore()
}
function arm(c:C,p:Stance,wrist:XY,near:boolean,angle:number,bend=1){
 const shirt=p.r?moss:madder
 const left=near?-16:19
 const ax=p.x+cos(p.a)*left+79*sin(p.a),ay=p.y-79*cos(p.a)+left*sin(p.a)
 const [wx,wy]=wrist
 const length=Math.max(1,hypot(wx-ax,wy-ay))
 // Keep the joint supple as the arm reaches its full extension.
 const delta=51*51-length*length/4
 const h=Math.sqrt(36+(delta+hypot(delta,240))*.5)
 // As the bag rolls forward, the elbow passes towards the viewer.
 const fold=1-bend*bend
 const elbowX=mix((ax+wx)/2-bend*(wy-ay)*h/length,ax-47,fold)
 const elbowY=mix((ay+wy)/2+bend*(wx-ax)*h/length,ay+36,fold)
 link(c,ax,ay,elbowX,elbowY,()=>{
  brush(c,grad(c,-18,36,...shirt),
   'M-10 -12Q2 -25 18 -18L23 -19L32 -16L37 -18L43 -15L53 -17L60 -13L63 -15L69 -5L67 8L61 11L57 15L51 14L40 18L35 15L21 19L11 16Q-5 21 -15 6Z')
  brush(c,'#3b1a0e60','M-9 7L10 12L23 9L15 15L26 16L19 18L6 14L-4 13ZM34 14L49 6L42 14L56 10L60 12L45 16Z')
  brush(c,'#ffe39882','M-8 -8Q1 -19 18 -16L8 -14L17 -9L5 -12ZM23 -16L36 -17L30 -12L29 -4L24 -10ZM42 -12L49 -14L44 -4Z')
  line(c,shirt[3],2,52,-14,47,-6)
 })
 link(c,elbowX,elbowY,wx,wy,()=>{
  brush(c,grad(c,-12,24,...skin),'M-6 -11Q3 -14 14 -11L35 -9L61 -7L62 8L41 7L16 11L3 11L-6 5Z')
  brush(c,grad(c,-14,28,...shirt),'M-7 -10L1 -13L9 -12L19 -14L24 -8L23 12L14 11L8 14L-7 10Z')
  brush(c,'#f7c38b','M-3 -8L3 -10L9 -9M13 -10L14 1M22 -9L33 -8',1.3)
  brush(c,'#411f165e','M0 9L14 4L10 9L20 8L14 11L7 10ZM25 6L39 2L52 4L36 7Z')
 })
 c.save();c.translate(wx,wy);c.rotate(angle)
 c.lineCap='round'
 oval(c,'#39190f52',1,2,11,10)
 oval(c,'#853d23',0,1,10,9)
 for(let j=-1;j<3;j++){
  line(c,'#672e1b',4.8,-3,j*3.6,12-Math.abs(j)*1.5,j*3.8-1)
  line(c,j%2?'#de8e58':'#f4b575',3.6,-4,j*3.6,12-Math.abs(j)*1.5,j*3.8-2)
  line(c,'#803c2488',.83,4,j*3.6-2,4.7,j*3.6-.1)
  line(c,'#ffdda9',.83,7,j*3.6-2.8,9,j*3.6-2.9)
 }
 line(c,'#dc8850',5,-5,-3,5,-10)
 c.restore()
}
const mix=(x:number,y:number,u:number)=>x+(y-x)*u
const between=(a:XY,b:XY,u:number):XY=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
function landingPose(t:number,dry:number){
 const slide=(start:number,span:number)=>dry?fade((t-start)/span):0
 const take=slide(.61,1.59),dip=sin(Math.PI*take),load=slide(1.58,.88)
 const release=slide(2.15,.82),signal=slide(3.5,1.22)-slide(4.73,1.29)
 const pass=slide(5.94,1.14),swing=slide(6.79,1.19),bend=slide(7.26,.87)
 const set=slide(7.77,.36),open=slide(8.16,.57),rise=slide(8.31,1.25)
 const lower=dry<3
 // Four separate footfalls. The near boot takes the load at the end.
 const a=slide(2.61,.78),b=slide(3.39,.78),d=slide(4.17,.78),e=slide(4.95,.78)
 const back=slide(8.42,.62),follow=slide(9.04,.55)
 const foot1=375+105*a+104*d-57*back,foot2=420+110*b+100*e-46*follow
 const step1=17*sin((a+d)*Math.PI)**2+14*sin(back*Math.PI),step2=17*sin((b+e)*Math.PI)**2+12*sin(follow*Math.PI)
 const roll=sin((a+b+d+e)*Math.PI)
 // Constant forward speed between acceleration and braking.
 const pace=dry?clamp((t-2.39)/3.56):0,edge=Math.min(pace,1-pace)
 const distance=edge<.14?edge**2/.28:edge-.07
 const travel=pace<.5?distance/.86:1-distance/.86
 const haul=dry?0:sin(2.2*t)*.5
 const x=397.5+210*travel+4*roll-6*dip+15*swing-59*rise+14*haul
 const advance=slide(1.07,.68)-slide(6.58,.7),retreat=slide(6,.61)
 const older:Stance={
  x:224+17*take-9*release+4*advance-24*retreat+4*sin(1.7*t)+16*haul,
  y:ground(226)-108+10*dip-5*take+6*release+3*advance-5*retreat+2*cos(1.7*t),
  a:.12+.17*take-.23*release+.057*sin(1.8*t)+.19*haul,r:false,
  foot1:188-19*retreat,foot2:257+24*advance,
  step1:13*sin(Math.PI*retreat),step2:14*sin(Math.PI*advance)}
 const porter:Stance={
  x,y:ground(x)-111+19*dip+7*load+6*roll*roll+6*pass+(lower?36:19)*bend-(lower?49:32)*rise+1.5*sin(1.73*t),
  a:.035+.25*dip+.18*load+.048*roll+.21*pass+.17*bend-.52*rise+.018*cos(2*t)+.21*haul,
  r:true,foot1,foot2,step1,step2}
 const shoulder:XY=[porter.x+89*sin(porter.a)-51,porter.y-89*cos(porter.a)-22]
 const lap:XY=[porter.x+1,porter.y-12]
 const front:XY=[lower?703:751,lower?478:419]
 const initial:XY=[296+5*sin(t*1.4),266+10*dip+cos(1.7*t)*2]
 const held=between(initial,shoulder,take)
 const path=between(between(held,lap,pass),front,swing)
 const bx=path[0],by=path[1]-15*sin(swing*Math.PI)-(lower?64:24)*(swing-set)+2*sin(set*Math.PI)
 const pitch=-.22-.28*take-.07*roll-.78*pass+1.18*swing+.12*set
 return {older,porter,bx,by,pitch,front,set,signal,release,haul,bend,swing,pass,open,lower}
}

// The optional reading tab can point to the actual load even mid-stride.
export function cargoPoint(dry:number,t:number):XY{
 const {bx,by}=landingPose(t,dry)
 return dry?[bx,by]:[318,322]
}

function landingParty(c:C,t:number,dry:number,grain:HTMLCanvasElement){
 const {older,porter,bx,by,pitch,front,set,signal,release,haul,bend,swing,pass,open,lower}=landingPose(t,dry)
 const sack=(x:number,y:number,angle:number,compress=0)=>{
  c.save();c.translate(x,y);c.rotate(angle);c.scale(.827+compress*.05,.88-compress*.071)
  c.drawImage(grain,-75,-78,150,126);c.restore()
 }
 // Exactly dry - 1 are already ashore. Only the last sack changes hands.
 for(let j=0;j<dry-1;j++){
  const upper=j>=5
  const px=upper?847+(j-5)*96:703+(j+(dry===2?1:0))*96
  const py=(upper?419:478)+sin(7*j)*1.6
  oval(c,upper?'#321f1280':'#29170fa6',px+12,py+25,60,12)
  sack(px,py,.092*sin(j*5),1)
 }
 const grip=(dx:number,dy:number):XY=>[bx+dx,by+dy]
 const left:XY=!dry?[older.x+33+28*haul,319+8*haul]:between(grip(-36,15),[older.x+17+signal*27,older.y+11-128*signal+4*cos(t)],release)
 const rollOff=sin(Math.PI*pass)
 const right:XY=!dry?[porter.x-5+33*haul,327+8*haul]:between(grip(-10-12*swing+16*rollOff,-5-14*rollOff+(lower?10:17)*swing),[porter.x+9,porter.y+10+4*sin(t)],open)
 const give:XY=!dry?[left[0]+34,left[1]+2]:between(grip(-8,23),[older.x+41,older.y-24+6*sin(1.74*t)],release)
 const steady:XY=!dry?[right[0]+60,right[1]+4]:between(grip(23-46*swing,22),[porter.x+48,porter.y-18+4*cos(t)],open)
 if(dry){
  arm(c,older,give,false,-.25+release)
  arm(c,porter,steady,false,-.58+1.53*open,-1+2*pass)
 }else{
  cord(c,87,407,...left,8)
 }
 loader(c,older,t+.65);loader(c,porter,t)
 if(dry){
  c.save();c.globalAlpha=.16+.76*bend
  oval(c,'#29170fa6',bx+10,mix(ground(bx),front[1]+25,swing),58,10)
  c.restore()
  sack(bx,by,pitch,set+.2*sin(Math.PI*set))
 }else{
  // No dry grain. Haul in the mooring line instead.
  cord(c,...left,...right,8);cord(c,...right,...steady,8)
  cord(c,...steady,619,435,8)
  oval(c,'#29190c70',669,442,74,12)
  for(let i=0;i<4;i++){
   c.save();c.translate(668,438-i*5)
   for(const [col,w] of [['#412616',8],['#ae7843',6],['#d39c66',2]] as const){
    c.beginPath();c.ellipse(0,0,51,9,0,0,Math.PI*2)
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
   c.restore()
  }
  arm(c,older,give,false,.15)
  arm(c,porter,steady,false,.15)
 }
 arm(c,older,left,true,dry?-.23+release*(1.47-1.34*signal):.3)
 arm(c,porter,right,true,dry?-1.37+.91*pass+1.74*open:.3,dry?-1+2*pass:1)
}

function boatman(c:C,t:number,y:number){
 // A long pole rests in the river while the worker leans on it.
 const push=sin(t*1.44),lift=Math.max(0,cos(t*1.44))
 const u=9+push*6,w=22+push*13
 c.save();c.translate(1168,y-38)
 line(c,'#493120',4,-6,0,-3,-10)
 line(c,'#493120',4,7,-1,4,-10)
 c.save();c.translate(0,-9);c.rotate(.18+.27*push)
 brush(c,grad(c,-23,26,'#f5d695','#aa6a40','#723821'),
  'M-8 2L-6 -5L-7 -19Q0 -24 7 -18L5 -5L8 1Z')
 line(c,'#523120',2,-6,-5,6,-6)
 c.save();c.translate(0,-24);c.scale(-.253,.253);face(c,false,.64);c.restore()
 c.restore()
 const top:XY=[u,-37+push*5],toe:XY=[w+26,45-18*lift]
 line(c,'#342013',2.35,...top,...toe)
 line(c,'#ca8a53',.8,top[0]+.7,top[1],toe[0]+.7,toe[1])
 c.lineCap='round'
 for(const side of [1,-1]){
  const hand=between(top,toe,side>0?.09:.255)
  line(c,'#703e28',4.7,u-8,-25,hand[0]-8,hand[1]+6)
  line(c,'#b47440',3.3,u-8,-26,hand[0]-8,hand[1]+5)
  line(c,'#e2a267',2.9,hand[0]-8,hand[1]+5,...hand)
  oval(c,'#d58b55',...hand,2.4,1.9)
 }
 c.globalAlpha=1-lift
 oval(c,'#ffecbc',...toe,6+3*push,1)
 c.restore()
}
function skiff(c:C,t:number){
 const x=540+37*t+sin(2.1*t)*2,y=325+1.4*sin(2.2*t)
 c.save();c.translate(x,y);c.scale(-1,1)
 oval(c,'#38251969',0,2,53,3)
 const body=sin(2.1*t)
 c.save();c.translate(0,-13);c.rotate(body*.32)
 brush(c,'#673d2b','M-4 1L-3 -12L1 -11L6 2Z')
 oval(c,'#4a3327',0,-14,3,3)
 c.restore()
 brush(c,grad(c,-17,18,'#aa7947','#844925','#402820','#2c251b'),
  'M-57 -19Q-13 -7 57 -15L41 0L-36 0Z')
 brush(c,'#ecc16f','M-57 -19Q-13 -7 57 -15',1.6)
 line(c,'#4c321e',2,2+body*3,-19,27+body*10,4+3*cos(t*2.1))
 oval(c,'#fff8c480',29+body*10,6,8,1)
 for(let j=0;j<4;j++){
  const u=(t*.91+j/4)%1
  c.globalAlpha=1-u
  line(c,'#fff2bd',1.2,29+u*70,-1+u*8,34+u*88,1+u*8)
  line(c,'#fffbd1',1,31+u*73,-4-u*5,41+u*86,-4-u*5)
 }
 c.restore()
}
function* morning(){
 const chimneys:XY[]=[]
 const village=yield* bank(chimneys)
 const river=yield* waterSheet(1280,211,643,false)
 const boats=[lighter(true),lighter(false)]
 yield
 const quay=yield* boards()
 const grain=bagSprites()[0]
 return (c:C,dry:number,t:number)=>{
  const count=clamp(Math.round(dry),0,9)
  c.save();c.lineJoin="round";c.drawImage(river,0,292)
  c.drawImage(village,0,0)
  // Wood smoke beyond the water. Each plume thins before it recycles.
  for(const [x,y] of chimneys){
   for(let j=0;j<21;j++){
    const f=(j/21+t*.156)%1
    c.globalAlpha=.077*(1-f)
    oval(c,'#f5e2c9',x-f*f*72+3*sin(9*f+t),y-58*f,3+24*f,5+5*f,-.36)
   }
  }
  c.globalAlpha=1
  for(let i=0;i<64;i+=3){
   c.globalAlpha=.4*(1-i/64)
   c.drawImage(village,0,289-i*1.6,1280,6,5*sin(t*1.76+i),293+i,1280,3.1)
  }
  for(const [x,y,k,id] of [[20,298,.21,0],[473,301,.18,1],[972,300,.29,1],[1231,297,.25,0],[61,382,.93,1],[1074,332,.63,0]]){
   const bottom=y+sin(t*1.42+x*.31)*k*2
   c.globalAlpha=clamp(k*1.56,.54,1)
   c.drawImage(boats[id],x-220*k,bottom-136*k,444*k,145*k)
   for(let i=0;i<120;i+=6){
    c.globalAlpha=.55*(1-i/120)
    c.drawImage(boats[id],0,130-i,444,6,x-220*k+sin(t+i*1.3)*(1+.068*i),bottom+i*k*.6,444*k,4*k)
   }
  }
  c.globalAlpha=1
  shimmer(c,0,308,1280,109,647,t)
  boatman(c,t,332+sin(t*1.42+1074*.31)*1.26)
  skiff(c,t)
  for(let i=0;i<4;i++){
   const x=660-22*t+33*i,y=145+sin(t*.75+i*.33)*6+i*7
   const wing=5*sin(t*4.5+i*2)
   c.strokeStyle='#554536';c.lineWidth=1.3
   c.beginPath();c.moveTo(x-9,y-wing);c.quadraticCurveTo(x-5,y-3,x,y)
   c.quadraticCurveTo(x+5,y-5,x+9,y-wing*.88);c.stroke()
  }
  c.drawImage(quay,0,270)
  landingParty(c,t,count,grain)
  c.restore()
 }
}
const landing=study(morning())
export function prepareNightPort(){landing.prepare()}
export function nightPort(c:C,dry:number,t:number){
 landing.show(c,dry,t)
}
