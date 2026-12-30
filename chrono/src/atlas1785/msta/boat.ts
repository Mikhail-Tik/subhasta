import {paper,grad,random,line,type C} from './canvas'
import {type Pilot} from './pilot'
import {cargo,deck,tone,oval,brush,cord} from './cloth'
import {crew} from './crew'

export function palm(){
 const c=paper(330,286),r=random(11)
 c.scale(2,2);c.translate(119,71)
 const shade=tone(c,-56,35,17,-66,'#462319','#935435','#b8744c','#e7aa72','#fee1a4')
 c.lineCap='round'
 brush(c,shade,'M-76 -8L-71 -12Q-58 -39 -42 -34L-17 -25Q-8 -36 6 -30L23 -19Q27 4 21 18L15 31L-33 39L-67 28L-71 32Z')
 brush(c,'#582d20a9','M-74 21L-49 32L-39 30L-57 21L-15 31L4 23L-16 36L-34 39L-62 30L-71 32Z')
 for(let j=3;j>=0;j--){
   c.save();c.translate(0,-29+15*j);c.scale(j===3?.77:1,1)
   const fold=grad(c,-5,19,'#f5c58a','#cf8758','#a05837','#562a1d')
   brush(c,fold,'M-46 7L-27 -1L-19 -5L-5 -4L7 -5Q15 -6 24 -2L29 4L26 11L7 12L-11 10L-26 13Z')
   brush(c,'#8741258c','M-43 7L-27 -1L-17 -4L-20 1L-24 7L-16 8L-6 1L-10 10L4 8L-3 11L-25 13Z')
   brush(c,'#fdd69391','M-37 6L-24 -1L-20 -3L-26 2ZM-11 -1L1 -3L6 0L-1 2ZM9 -3L21 -2L23 1L13 0Z')
   brush(c,'#60321f91','M-17 4L-16 10M-14 6L-14 10M5 1L6 7M8 0L8 6',.85)
   brush(c,'#fff2bd83','M-30 1L-22 -3L-10 -3M-6 -2L14 -3',.9)
   c.restore()
 }
 brush(c,tone(c,-44,-36,13,32,'#ffd69a','#d99059','#a05134','#75311f'),
  'M-75 -6L-61 -25L-33 -40Q-25 -46 -16 -44L4 -41Q13 -40 17 -34L24 -27L22 -19Q14 -16 6 -20L-12 -25Q-24 -13 -31 -9L-42 -5L-62 5Z')
 brush(c,'#85442e','M-68 -13L-42 -21L-19 -28L-32 -16L-36 -9L-37 -18L-55 -12Z')
 brush(c,'#f9c488','M-56 -26L-39 -35L-29 -38L-34 -32L-49 -25Z')
 brush(c,'#ad6043','M3 -35Q9 -39 17 -32L23 -26L20 -21L9 -24Z')
 brush(c,'#f0b580','M6 -36L13 -35L21 -27L18 -24L9 -26Z')
 brush(c,'#ffcf97','M-60 -25L-34 -39L-25 -42L-10 -42M6 -36Q12 -37 16 -31',1.3)
 brush(c,'#6432209c','M-26 -38L-21 -36L-18 -29M-22 -40L-17 -36M-64 5L-52 0L-39 1M-71 21L-61 18L-50 21',1)
 for(let i=0;i<164;i++)oval(c,'#6132213d',r()*98-78,r()*40-16,.45,.36)
 return c.canvas
}
export function arm(){
 const c=paper(1440,360),r=random(35)
 c.scale(1.5,1.5);c.translate(895,120)
 const wool=tone(c,-186,-69,-14,153,'#7e806d','#636f60','#434f46','#293933','#202922','#151817')
 c.save()
 const cuff=brush(c,wool,'M-885 -103L-253 -78L-214 -54Q-196 -60 -177 -52L-148 -53L-126 -49L-107 -44L-88 -45L-72 40L-102 61L-135 57L-151 68L-190 67L-222 76L-887 112Z')
 c.clip(cuff)
 for(let i=0;i<650;i++){
   const h=r()*143-73,x=-214-r()*660
   line(c,i%4?'#fff0c119':'#14150d26',r()*.9+.28,x,h,x+99+r()*97,h*.78+r()*14)
 }
 brush(c,'#181e1c7f','M-201 -42L-176 -47L-168 -29L-158 17L-178 -15ZM-167 -49Q-143 -41 -149 -18L-164 -31ZM-160 45L-145 25L-149 -8L-132 39L-105 10L-118 53L-153 68ZM-279 -46L-203 -41L-236 -35L-178 -12Z')
 brush(c,'#e4c38557','M-219 -53L-208 -53L-188 -31L-201 -39ZM-180 -48L-158 -51L-154 -43L-162 -45L-148 -29L-165 -44ZM-142 -48L-125 -47L-112 -21L-135 -39Z')
 c.restore()
 brush(c,tone(c,-94,-36,26,80,'#fcdea0','#bca477','#80664c','#473828'),
  'M-96 -41Q-86 -42 -77 -38Q-72 -43 -66 -35L-57 -31Q-67 -13 -57 6L-62 23L-56 32L-66 46L-79 44L-85 51L-99 46Z')
 brush(c,'#745942','M-79 -36Q-86 0 -74 38M-69 -37Q-73 -2 -68 20M-81 -25L-85 3',1.5)
 brush(c,grad(c,-51,119,'#9c9775','#616251','#363f37','#1c251f'),
 'M-141 -50Q-117 -45 -90 -49Q-103 -1 -79 55L-126 64Q-148 7 -141 -50Z')
 brush(c,'#c79a54','M-133 -48Q-145 -1 -119 62M-98 -45Q-110 -1 -87 54',2)
 brush(c,'#17231e','M-142 -49Q-154 5 -128 64M-106 -45Q-118 -1 -95 55',1.2)
 for(const y of [-21,9]){
   oval(c,'#29281c',-119+y*.083,y+1,5.6,5.6)
   oval(c,'#bb8a49',-119+y*.083,y,4.5,4.3)
   oval(c,'#ffe1a2',-117+y*.083,y-2,1.5,1)
 }
 return c.canvas
}
export function tiller(){
 const c=paper(200,660),r=random()
 c.scale(2,2);c.translate(50,11)
 c.save()
 const shaft=brush(c,tone(c,-23,0,49,0,'#462519','#83512a','#c28447','#dfa05a','#aa6e3d','#613317'),
  'M-22 5Q-21 0 -11 0L13 0L22 6L24 124L35 310L-34 310L-23 123Z')
 c.clip(shaft)
 for(let i=0;i<143;i++){
   const x=r()*47-23,y=r()*225
   line(c,i%2?'#f7c58845':'#3815055d',r()*1.6,x,y,x*1.31,y+30+r()*151)
 }
 c.restore();oval(c,'#efbe76',0,3,21,4)
 oval(c,'#bc824a',0,4,18,2.9)
 for(let i=0;i<5;i++)cord(c,-24,128+i*4,24,126+i*4,3.5)
 return c.canvas
}
function rig(){
 const hull=deck(),fill=cargo(),hands=palm(),cuffs=arm(),wood=tiller()
 let soaked=-1,grain:HTMLCanvasElement
 return (c:C,p:Pilot)=>{
   if(p.wet!==soaked){soaked=p.wet;grain=fill(soaked)}
   c.drawImage(hull,0,300)
   crew(c,p)
   c.drawImage(grain,214,290)
   const shift=p.oar*192,top=578+10*p.oar*p.oar+Math.sin(p.t*2.8)*1.9+Math.sin(p.t*6)*5*p.chop
   const tilt=(130-shift)*.00145,x=640+shift
   c.save();c.translate(x,top);c.rotate(-tilt);c.drawImage(wood,-50,-81,100,330)
   c.restore()
   for(const sign of [-1,1]){
     const a=sign===-1?0:86
     const xx=x+Math.sin(tilt)*a,yy=top+Math.cos(tilt)*a
     const slope=-Math.atan2(790-yy,398-sign*shift)
     c.save();c.translate(xx,yy);c.scale(-sign,1)
     const pose=slope*.72-.05
     const skin=grad(c,-22,71,'#d69861','#a25832','#68321f')
     const grip=sign*tilt
     const wrist=(a:number,l:number,y:number)=>[-l*Math.cos(a)-y*Math.sin(a),-l*Math.sin(a)+y*Math.cos(a)] as const
     c.beginPath();c.moveTo(...wrist(pose,87,-34));c.lineTo(...wrist(grip,43,-20));c.lineTo(...wrist(grip,43,34));c.lineTo(...wrist(pose,87,34))
     c.fillStyle=skin;c.fill()
     c.save();c.rotate(grip)
     c.drawImage(hands,-119,-71,165,143);c.restore()
     c.rotate(pose);c.drawImage(cuffs,-895,-120,960,240)
     c.restore()
   }
 }
}
let paint:ReturnType<typeof rig>|undefined
export function boat(c:C,p:Pilot){
 c.save()
 paint??=rig()
 paint(c,p)
 c.restore()
}
