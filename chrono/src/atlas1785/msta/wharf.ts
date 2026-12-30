import {type C,paper,grad,patch,random,line} from './canvas'
import {cargo,brush,cord,tone,oval} from './cloth'
import {study,dawn,beam,shimmer,waterSheet} from './gate'

function spire(c:C){
 c.save();c.translate(810,292)
 // Perspective from the opposite bank of the Neva.
 const walls=tone(c,-72,0,142,0,'#947552','#c8a774','#8c7456','#dbbf80','#b49665')
 brush(c,walls,'M-74 0L-72 -35L-34 -35L-33 -45L-13 -45L-13 -71L-8 -75L-8 -91L9 -91L9 -75L14 -71L14 -46L31 -46L31 -38L43 -37L44 -53L61 -53L62 -36L70 -36L71 0Z')
 brush(c,'#534f40','M-78 -35L-66 -45L-31 -45L-30 -36ZM-37 -44L-28 -55L-12 -55L-13 -44ZM12 -45L12 -57L27 -54L35 -45ZM29 -37L37 -45L62 -46L72 -37ZM-16 -71L-9 -79L10 -79L17 -71Z')
 for(let x=-65;x<73;x+=9){
   c.fillStyle='#554b40';c.fillRect(x,-31,3.7,9)
   line(c,'#efca855e',2,x-1,-32,x-1,-19)
 }
 for(let i=-1;i<2;i++){
   c.fillStyle='#453a2f';c.fillRect(i*7-1.6,-66,3.3,11)
   oval(c,'#453a2f',i*7,-66,1.7,1.9)
 }
 for(const y of [-51,-70,-83,-91]){
   const w=y<-71?10:16
   line(c,'#574b39',3,-w,y,w,y)
   line(c,'#f2d38b',1,-w,y-1,w,y-1)
 }
 oval(c,'#494132',0,-60,5,5)
 oval(c,'#d3b478',0,-60,3.72,3.72)
 line(c,'#443621',1,0,-63,0,-60);line(c,'#443621',1,0,-60,2,-60)
 const gold=tone(c,-8,0,15,0,'#65472a','#b68948','#f6d486','#8a652d')
 brush(c,gold,'M-9 -93Q-4 -97 -4 -104L0 -166L4 -105Q5 -98 9 -93Z')
 oval(c,'#795a2c',0,-167,2.1,2.1)
 line(c,'#8c6b38',1,0,-178,0,-167)
 line(c,'#745336',1,-3,-174,3,-174)
 brush(c,'#725635','M0 -169L6 -174L4 -168Z')
 brush(c,tone(c,39,0,24,0,'#433e33','#716851','#b0a375'),
   'M40 -53Q40 -63 48 -65L48 -73L55 -73L55 -65Q63 -63 63 -53Z')
 oval(c,gold,51.5,-74,5.2,4.7)
 line(c,'#755934',1,51,-85,51,-78)
 line(c,'#755934',1,49,-83,54,-83)
 c.restore()
}

function city(c:C){
 const r=random(18)
 for(let j=0;j<66;j++){
   const x=j*22-35,h=9+r()*24,w=30+r()*47
   const y=291-h
   const color=['#978268','#91775e','#af956f','#bfa579','#a98362'][j%5]
   c.fillStyle=color;c.fillRect(x,y,w,h)
   patch(c,j%3?'#75695b':'#866953',x-4,y+1,x+5,y-8,x+w-8,y-7,x+w+5,y+1)
   c.fillStyle='#82715a';c.fillRect(x+w*.3,y-12,4,9)
   for(let a=4;a<w-5;a+=7)for(let b=y+3;b<284;b+=9){
     c.fillStyle=j%4?'#625348':'#735c48';c.fillRect(x+a,b,2.6,4.3)
     c.fillStyle='#edc37c';c.fillRect(x+a-1,b,1,5)
   }
 }
 for(let i=0;i<780;i++){
   const x=r()*1280,y=268+r()*18+8*Math.sin(x*.031)
   oval(c,i%3?'#64614d':'#555442',x,y,2+r()*8,3+r()*5)
 }
 spire(c)
 c.fillStyle=grad(c,273,25,'#bc9464','#897150','#67563f')
 c.fillRect(516,274,587,19)
 for(const x of [539,643,897,1030]){
   patch(c,'#927251',x-21,292,x-16,269,x+37,271,x+45,292)
   patch(c,'#c3a06d',x-16,269,x+43,270,x+46,292,x+17,291)
   line(c,'#e5c58c',2,x-14,269,x+44,270)
   for(let j=0;j<6;j++){
     c.fillStyle='#5f5241';c.fillRect(x-7+9*j,275,3,2)
   }
 }
 c.fillStyle=grad(c,202,98,'#fed99000','#f4c2833b','#f4c0839c')
 c.fillRect(0,202,1280,94)
 line(c,'#5e5444',3,0,295,1280,295)
}

// Lateen and square rig, the long spars tied off above the gunwale.
function sail(c:C,x:number,y:number,k:number,s:number,furled:boolean){
 c.save();c.translate(x,y);c.scale(s*k,k)
 c.lineCap='round'
 const tar='#332824'
 const spar=(a:number,b:number,u:number,v:number,w:number)=>{
   line(c,tar,w,a,b,u,v)
   line(c,'#c19457',w*.22,a+1,b,u+1,v)
 }
 const sheet=(a:number,b:number,u:number,v:number,w=1)=>line(c,'#3c3025cd',w,a,b,u,v)
 spar(-41,-27,-48,-238,5.5)
 spar(61,-29,59,-194,4)
 spar(106,-29,183,-76,4.5)
 sheet(-47,-212,59,-175)
 sheet(59,-175,174,-72)
 sheet(-47,-208,118,-36)
 sheet(-47,-223,-151,-39)
 sheet(-48,-236,95,-30,.84)
 sheet(60,-167,-138,-39,.83)
 for(const [x,y] of [[-45,-176],[60,-148]]){
   for(let i=0;i<6;i++)sheet(x,y,x-19+i*7,-31,1.15)
   for(let i=0;i<18;i++){
     const a=(i+1)/19
     sheet(x-a*19,y+(Math.abs(y)-31)*a,x+a*16,y+(Math.abs(y)-31)*a,.6)
   }
   spar(x-9,y-1,x+10,y,4)
   spar(x-57,y+26,x+61,y+20,3.5)
   spar(x-36,y-17,x+42,y-22,2.7)
   if(furled){
     c.save();c.translate(x,y)
     brush(c,'#aa916f','M-54 27L58 21Q33 31 19 27Q-9 35 -21 30Q-44 36 -54 27Z')
     for(let j=-4;j<5;j++)sheet(j*11,25-j*.54,j*11+2,30-j*.54)
     c.restore()
   }
 }
 if(!furled){
   const flax=tone(c,-49,-193,88,128,'#fff0bd','#d5b87d','#b4966c','#735940')
   brush(c,flax,'M-101 -149Q-47 -148 11 -154Q-9 -102 13 -64Q-34 -78 -90 -52Q-105 -88 -101 -149Z')
   brush(c,flax,'M65 -159Q86 -111 164 -68L71 -52Q90 -91 65 -159Z')
   brush(c,'#7157368f','M-80 -148Q-86 -109 -73 -61M-61 -149Q-69 -103 -51 -69M-42 -150Q-53 -111 -33 -69M-20 -152Q-31 -107 -14 -69M-95 -104L4 -120',1.6)
   brush(c,'#ffe7bb8c','M-100 -147L6 -152L-26 -142L-59 -141ZM77 -126Q95 -97 133 -76L83 -81Z')
 }
 brush(c,grad(c,-53,56,'#956237','#663b22','#35231a','#231c19'),
   'M-159 -55L-89 -47L-71 -39Q36 -29 141 -53Q140 -25 116 -11L91 -1L-109 0Q-144 -10 -159 -55Z')
 brush(c,'#bb8a50','M-158 -54L-89 -46L-71 -38Q37 -28 140 -52M-148 -39Q8 -11 137 -42',4)
 brush(c,'#1d1816','M-146 -28Q3 -3 134 -31',3)
 for(let j=-8;j<9;j++){
   const dx=j*15,dy=-23-j*j*.139
   c.fillStyle='#211c19';c.fillRect(dx-2,dy,6,5)
   line(c,'#b59867',1,dx-2,dy+5,dx+4,dy+5)
 }
 line(c,'#3f3123',3,-116,0,98,-1)
 c.restore()
}

function* harbour(){
 const c=paper(1280,407)
 c.save();c.beginPath();c.rect(0,0,1280,296);c.clip()
 yield* dawn(c,523,230,true)
 yield
 city(c);c.restore()
 for(let i=0;i<6;i++){
   c.globalAlpha=.46+i*.048
   sail(c,[45,199,399,583,953,1225][i],301+i*2,[.42,.47,.26,.31,.27,.48][i],i%2?1:-1,i%3!==0)
 }
 c.globalAlpha=.95
 sail(c,184,371,1.12,1,true)
 sail(c,1105,331,.58,-1,false)
 c.globalAlpha=1
 return c.canvas
}

function post(c:C,x:number,y:number,w:number){
 const r=random(132)
 c.save();c.translate(x,y);c.scale(w/32,w/32)
 oval(c,'#21181278',-23,1,63,14)
 const wood=tone(c,-32,0,64,0,'#211812','#573822','#96613a','#bd8846','#53361e')
 brush(c,wood,'M-33 -3L-29 -97Q1 -113 31 -97L34 -1Q8 10 -33 -3Z')
 for(let i=0;i<178;i++){
   const x=r()*55-27,y=r()*48-95
   line(c,i%3?'#311b136b':'#fdc5718c',r()*1.7,x,y,x*1.07,y+9+r()*32)
 }
 oval(c,'#dfb26d',1,-97,30.5,9)
 for(let i=0;i<6;i++)oval(c,i%2?'#bd8746':'#a77844',1,-97,28-i*4,8-i*1.19)
 line(c,'#47311e',2,0,-97,-20,-103)
 for(let j=0;j<4;j++){
   c.save();c.translate(0,-71+j*9)
   brush(c,'#241811','M-31 0Q-8 12 32 2',11)
   brush(c,'#957049','M-31 0Q-8 12 32 2',9)
   for(let x=-30;x<30;x+=5){
     const y=5-5*x*x/900
     line(c,'#e6c082',2,x,y-4,x+3,y+4)
   }
   c.restore()
 }
 c.restore()
}

function* pier(){
 const c=paper(1280,440),r=random(333)
 c.translate(0,-280)
 let y=417
 for(let j=0;j<12;j++){
   const w=14+3*j
   beam(c,-24,y,1304,y+50,w+1,j+27,j>8)
   for(let k=-2;k<4;k++){
     const x=689+k*(y-226)*1.39,dy=y+50*x/1280
     for(let a=0;a<2;a++){
       oval(c,'#311d13',x+7*a,dy+(a-.5)*w*.5,1+w*.056,1+w*.028)
       oval(c,'#e6b278',x+7*a,dy+(a-.5)*w*.5-.4,.9,.57)
     }
     if((j+k)%3===0)line(c,'#301e17',2,x,dy-w*.5,x+(x-689)*.082,dy+w*.5)
   }
   y+=w
   if(j%2)yield
 }
 c.fillStyle=grad(c,429,274,'#fbe09d26','#e5b06e16','#37201566')
 c.fillRect(0,458,1280,270)
 cord(c,-21,323,177,415,11)
 cord(c,1129,464,1303,372,9)
 post(c,176,468,32)
 post(c,1128,518,37)
 for(let i=0;i<380;i++){
   const x=155+r()*968,y=530+r()*94
   line(c,i%3?'#f6ce8396':'#36241583',1+r()*.84,x,y,x+r()*6,y+r()*3-1.5)
 }
 return c.canvas
}

function* port(){
 const skyline=yield* harbour()
 const water=yield* waterSheet(1280,270,523,false)
 const quay=yield* pier()
 yield
 const bags=cargo()
 let count=0,goods=bags(0)
 return (c:C,wet:number,t:number)=>{
   c.save()
   const n=Math.min(9,Math.max(0,Math.round(wet*9)))
   if(count!==n){goods=bags(n);count=n}
   c.drawImage(water,0,295)
   // Broken reflections follow the different waterlines of the anchored ships.
   for(const [x,w,y] of [[0,386,371],[386,568,310],[954,326,331]]){
     for(let j=0;j<141;j+=4){
       c.globalAlpha=.47*(1-j/144)
       const u=4*Math.sin(1.6*t+j*.73)+.1*j*Math.cos(t*2+j*.42)
       c.drawImage(skyline,x,y-4-j*1.45,w,6,x+u,y+j,w,4.3)
     }
   }
   c.globalAlpha=1
   c.drawImage(skyline,0,0)
   shimmer(c,0,315,1280,123,523,t)
   for(let j=0;j<4;j++){
     const x=521+j*28+19*Math.sin(t*.41+j*.52)
     const y=172+Math.cos(t*.55+j*1.61)*7-j*8
     const h=3.7*Math.sin(5*t+j*2)
     c.strokeStyle='#584434';c.lineWidth=1.4
     c.beginPath();c.moveTo(x-8,y-h);c.quadraticCurveTo(x-4,y-4,x,y)
     c.quadraticCurveTo(x+4,y-5,x+8,y-h*1.13);c.stroke()
   }
   c.drawImage(quay,0,280)
   c.translate(673,572);c.scale(1.19,.95);c.translate(-640,-549)
   c.drawImage(goods,214,290)
   c.restore()
 }
}
const landing=study(port())
export function prepareWharf(){landing.prepare()}
export function wharf(c:C,wet:number,t:number){
 landing.show(c,wet,t)
}
