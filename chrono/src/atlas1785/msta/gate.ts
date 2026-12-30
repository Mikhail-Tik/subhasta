import {type C,paper,patch,grad,line,random} from './canvas'
import {tone,oval,brush,cord,cargo} from './cloth'

// Build the fixed layers off screen, in short batches while the player is
// still upstream. A direct jump into the scene can finish the same iterator.
export function study<T extends number[]>(paint:Generator<void,(c:C,...values:T)=>void>){
 let draw:((c:C,...values:T)=>void)|undefined,waiting=false
 function step(){
   if(draw)return
   const result=paint.next()
   if(result.done)draw=result.value
 }
 function prepare(){
   if(draw||waiting||document.hidden)return
   step()
   if(draw)return
   waiting=true
   const next=()=>{waiting=false;prepare()}
   if(typeof requestIdleCallback==='function')requestIdleCallback(next,{timeout:180})
   else setTimeout(next,45)
 }
 function show(c:C,...values:T){
   while(!draw)step()
   draw(c,...values)
 }
 return {prepare,show}
}

// The sky and water are painted once. Only the fine ripples move.
export function* dawn(c:C,x:number,y:number,rose=false){
 const r=random(320)
 c.fillStyle=grad(c,0,330,...(rose?
  ['#637c90','#9baeb5','#d0c1ad','#ffc78f','#fbdfac']:
  ['#7594a2','#abbfbd','#efcf99','#fbdda5','#e5c292']))
 c.fillRect(0,0,1280,720)
 for(let i=0;i<15;i++){
   if(i%3===2)yield
   const u=r()*1536-192,v=r()*239,w=120+r()*479
   const a=.4*r()
   for(let j=0;j<210;j++){
     const dx=(r()+r()+r()-1.5)*w,dy=(r()+r()-1)*16+Math.sin(dx*.033)*5+dx*.033
     c.fillStyle=dy>4?'#ffe3b319':'#6866710e'
     c.globalAlpha=.54+a
     oval(c,c.fillStyle,u+dx,v+dy,3+r()*54,1+r()*4,.016)
   }
 }
 c.globalAlpha=1
 const glow=c.createRadialGradient(x,y,7,x,y,430)
 glow.addColorStop(0,'#ffffe0');glow.addColorStop(.078,'#ffe7a2e8')
 glow.addColorStop(.43,'#ffe39983');glow.addColorStop(1,'#ffd3a400')
 c.fillStyle=glow;c.fillRect(0,0,1280,417);oval(c,'#fffad7',x,y,16,16)
}

export function* waterSheet(width:number,h:number,sun:number,shade:boolean){
 const c=paper(width,h),r=random(width)
 c.fillStyle=grad(c,0,h,...(shade?
   ['#787e67','#54635b','#425953','#354a47','#233637']:
   ['#c8b28c','#8b9690','#5e746e','#475d59','#2c4341']))
 c.fillRect(0,0,width,h)
 for(let j=0;j<14300;j++){
   if(j%1100===1099)yield
   const x=r()*width,y=r()*h,b=y/h,w=(1+2*b)*(1+r()**3*14)
   const shine=Math.abs(x-sun)<(25+b*160)*(r()+r()+r())
   const color=shine?(j%2?'#ffdd9d7a':'#ffe4b646'):j%3?'#0b1e1d57':'#e5dcb95a'
   oval(c,color,x,y,w,(.38+b*2.3)*(.3+r()),(r()-.5)*.13)
 }
 return c.canvas
}

export function shimmer(c:C,x:number,y:number,w:number,h:number,sun:number,t:number){
 c.save()
 const r=random(475)
 for(let j=0;j<202;j++){
   const k=r(),a=x+r()*w,u=a+Math.sin(t*1.7+j*5)*9
   const v=y+h*k+Math.sin(t*2+j*7)*2
   const light=Math.abs(u-sun)<(k*125+43)*(r()+r())
   c.globalAlpha=.17+.13*Math.sin(j*2.1+t*4)
   oval(c,light?'#fff5c2':j%2?'#0f2826':'#f9f6d6',u,v,(1+2*k)*(4+r()*9),.3+k*.89)
 }
 c.restore()
}

function stud(c:C,x:number,y:number,a=3){
 oval(c,'#1a1715',x,y+1,a+1,a+1)
 oval(c,'#625243',x,y,a,a)
 oval(c,'#dfbc83',x+1,y-a*.53,a*.62,a*.42)
}

// A hewn beam from either end, iron dogs, wet sapwood and the axe marks.
export function beam(c:C,x:number,y:number,u:number,v:number,w:number,seed:number,dark=false){
 const r=random(seed),d=Math.hypot(u-x,v-y)
 c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));c.translate(0,-w*.5)
 c.fillStyle=grad(c,0,w,...(dark?
  ['#a67f51','#7e5030','#57371f','#543222','#211612']:
  ['#f5d298','#ca8647','#9c663b','#875536','#633c21']))
 c.fillRect(0,0,d,w)
 c.fillStyle='#efc5875e';c.fillRect(0,0,d,w*.135)
 for(let j=0;j<Math.max(14,w*d*.024);j++){
   const a=d*r(),b=w*r(),l=(.05+r()*.32)*d
   line(c,j%3?'#311c1250':'#ffde9c67',.37+r()**2*1.53,a,b,Math.min(d,a+l),b+r()*1.38-.69)
 }
 for(let j=0;j<d/170;j++){
   const px=d*(.13+.74*r()),py=w*(.18+r()*.6)
   oval(c,'#3822175a',px,py,w*.31,w*.129)
   oval(c,'#d48e565b',px-1,py,w*.21,w*.083)
   oval(c,'#352219',px+1,py,w*.12,w*.059)
 }
 line(c,'#fbd294ac',1.3,0,.5,d,.5)
 line(c,'#211712',1.7,0,w,d,w)
 c.restore()
}

function* grove(c:C){
 const r=random(99)
 for(let j=0;j<4;j++){
   const bright=['#adab8d','#8c9079','#696f52','#414735'][j]
   for(let x=-2;x<1280;x+=2){
     const y=209+j*19+Math.sin(x*.013+j)*6+20*Math.sin(.008*x+j)-r()*8
     c.fillStyle=bright;c.fillRect(x,y,3,310-y)
   }
 }
 for(let j=0;j<144;j++){
   if(j%16===15)yield
   const x=r()*1470-50,h=(35+92*r())*(.68+.64*Math.sin(x*.0049)**2),y=291-r()*24
   const cone=r()<.56
   const dark=['#525e47','#404f39','#36422e','#5c6242'][j%4]
   line(c,dark,h*.019,x,y,x,y-h)
   for(let i=0;i<90;i++){
     const k=r(),w=h*(cone?k*.165:.195*Math.sin(k*3.14)),sx=(r()-.5)*w*2
     const py=y-h*(1-.86*k),a=1+r()*.026*h
     patch(c,dark,x,py-a,x+sx,py+Math.abs(sx)*.46,x,py+a*2)
     oval(c,sx>0&&r()<.25?'#a9a666':dark,x+sx,py+Math.abs(sx)*.39,a,a*.73)
   }
 }
 const haze=c.createRadialGradient(1010,238,23,1010,238,394)
 haze.addColorStop(0,'#fff0ae91');haze.addColorStop(1,'#ffe2a400')
 c.fillStyle=haze;c.fillRect(0,0,1280,320)
 c.fillStyle=grad(c,274,38,'#86904e','#877449','#393e2e')
 c.fillRect(0,273,1280,41)
 for(let j=0;j<1700;j++){
   const x=r()*1280,y=280+r()*22
   line(c,j%3?'#4335227d':'#e5bd6f9c',.7+r()*2,x,y,x+r()*11-4,y-5-r()*18)
 }
}

function* bank(){
 const c=paper(1280,720),r=random(313)
 yield* dawn(c,1013,203)
 yield* grove(c)
 yield
 c.fillStyle=grad(c,312,250,'#79654a','#534935','#363629','#25312b')
 c.fillRect(0,310,1280,410)
 // Stones on the exposed bank are swallowed by the rising tailwater.
 for(let j=0;j<590;j++){
   if(j%72===71)yield
   const y=307+j*.38,x=450+r()*880,w=8+r()*36,h=w*(.15+r()*.45)
   c.save();c.translate(x,y);c.rotate((r()-.5)*.76);c.translate(-x,-y)
   patch(c,j%2?'#554639':'#443e31',x-w,y,x-w*.6,y-h,x+w*.58,y-h*.93,x+w,y,x+.4*w,y+h*.5,x-w*.7,y+h*.47)
   patch(c,j%3?'#8f805f':'#b49a71',x-w*.6,y-h,x+w*.58,y-h*.93,x+w,y,x+w*.23,y-h*.52,x-w*.44,y-h*.35)
   line(c,'#dabc8b88',1,x-w*.66,y-h,x+w*.55,y-h*.94)
   for(let j=0;j<19;j++)oval(c,j%3?'#241f1b37':'#f6c38529',x+(r()-.5)*w*1.66,y-r()*h,1+r()*.95,.89)
   c.restore()
 }
 for(let i=0;i<3;i++)beam(c,718,286+i*15,1300,301+i*14,17,i+7,true)
 for(let i=0;i<5;i++){
   const x=774+i*121
   beam(c,x,496,x,283+(i%2)*11,19,11+i,true)
   oval(c,'#b58e5e',x,283+(i%2)*11,9.5,3.2)
   stud(c,x,313)
 }
 c.drawImage(yield* waterSheet(748,425,330,false),0,295)
 yield
 for(let i=0;i<690;i++){
   const x=r()*540,y=295+49*r()
   line(c,'#1f372b47',r()*2.8,x,y,x+r()*40,y)
 }
 // Timber crib beside the shallow upper reach.
 for(let j=0;j<8;j++)beam(c,-20,518+j*28,561,568+j*28,29,40+j,true)
 yield
 for(let j=0;j<4;j++)beam(c,-16,490+j*13,545,540+j*14,14,85+j)
 for(const x of [71,282,474]){
   beam(c,x,742,x,506+x*.09,39,x,true)
   oval(c,'#c29767',x,507+x*.09,19,6)
   oval(c,'#805535',x,508+x*.09,12,4)
   stud(c,x,554+x*.09,4)
 }
 return c.canvas
}

function shield(){
 const c=paper(256,312)
 c.translate(128,156);c.transform(1,-.21,0,1,0,0)
 for(let j=0;j<8;j++)beam(c,-124,-102+j*29,124,-102+j*29,30,141+j,j>=6)
 c.fillStyle=grad(c,14,104,'#16282600','#122521a8');c.fillRect(-121,14,242,100)
 for(const s of [-1,1]){
   const x=s*82
   beam(c,x,-116,x,114,23,221+s)
   for(let j=0;j<6;j++)stud(c,x,-98+37*j)
 }
 for(const y of [-92,89]){
   c.fillStyle=grad(c,y-9,18,'#9c805b','#493b2f','#241e1a')
   c.fillRect(-124,y-9,248,18)
   for(const x of [-104,-81,-53,0,53,81,104])stud(c,x,y)
 }
 c.transform(1,.21,0,1,0,0)
 brush(c,tone(c,-32,-20,60,0,'#241f1a','#625240','#38281e'),
 'M-13 -110L13 -110L19 -59L16 -34L39 -16L37 13L9 31L-10 32L-36 16L-38 -13L-17 -36Z')
 for(const [x,y] of [[-26,0],[26,0],[0,-77],[0,23]])stud(c,x,y)
 return c.canvas
}

function frame(){
 const c=paper(370,625)
 c.translate(-455,0)
 for(const s of [-1,1]){
   const x=640+119*s,y=130-s*25
   beam(c,x+18,y+456,x+18,y-11,32,97+s,true)
   beam(c,x,y+461,x,y-16,41,66+s)
   line(c,'#392112',5,x-s*18,y+459,x-s*18,y+22)
   for(const k of [12,84,412]){
     c.fillStyle=tone(c,x-21,0,45,0,'#1c1914','#685340','#433829','#9d7951')
     c.fillRect(x-21,y+k,44,15)
     stud(c,x,y+k+7,4)
   }
   beam(c,x,y+99,640+29*s,133-s*6,21,235+s,true)
   stud(c,x,y+96,4)
 }
 beam(c,465,167,814,94,34,37)
 for(const x of [521,759])stud(c,x,130-(x-640)*.21,6)
 // A single suspended block with the sheave enclosed by its cheeks.
 cord(c,638,110,641,139,13)
 oval(c,'#38251b',640,151,25,28)
 oval(c,'#cea15c',640,148,22,24)
 oval(c,'#553320',641,146,18,22)
 brush(c,tone(c,620,0,38,0,'#59402a','#b4743a','#ecb96f'),
 'M628 122Q640 119 652 122L657 157Q656 176 640 177Q623 176 623 157Z')
 stud(c,640,151,7)
 return c.canvas
}

function lighter(){
 const c=paper(438,204),r=random(113)
 c.save();c.translate(221,161)
 for(const x of [-117,119]){
   beam(c,x,1,x,-82,9,501+x,true)
   cord(c,x,-74,x,-54,5)
 }
 brush(c,grad(c,-104,75,'#6f542e','#49301e','#221912'),
 'M-178 -58L-133 -69L-42 -114L63 -110L150 -57L128 -31L-141 -32Z')
 c.drawImage(cargo()(0),-206,-164,412,176)
 const hull=brush(c,grad(c,-67,81,'#95552a','#854e2a','#57301d','#30251d','#1e2622'),
   'M-201 -70Q-124 -44 127 -54L200 -69L182 -24L154 0L-140 0L-177 -19Z')
 c.save();c.clip(hull)
 for(let j=0;j<6;j++){
   c.save();c.translate(0,-57+j*12)
   brush(c,'#28160fcf','M-209 -12Q-21 15 210 -10',2)
   brush(c,'#ffdda454','M-209 -10Q-21 17 210 -8',1)
   for(let k=0;k<70;k++){
     const x=r()*395-197,y=r()*10-12*x*x/40000
     line(c,k%3?'#39170e59':'#d59a6551',.83,x,y,x+4+r()*30,y-x*.008)
   }
   c.restore()
 }
 for(let i=0;i<9;i++){
   const x=-168+i*42
   beam(c,x,-64,x*.84,1,8,61+i,true)
   stud(c,x,-43,1.5)
 }
 c.restore()
 brush(c,'#392112','M-201 -70Q-124 -44 127 -54L200 -69',9)
 brush(c,'#ddb06b','M-201 -73Q-124 -47 127 -57L200 -72',3)
 cord(c,-117,-69,-173,-19,3)
 cord(c,119,-67,175,-21,3)
 c.restore()
 return c.canvas
}

function froth(){
 const c=paper(352,108),r=random(241)
 for(let j=0;j<1550;j++){
   const u=(r()+r()+r()-1.5)*.7,h=1+r()**3*5
   const x=176+u*190,y=55+((r()+r()-1)*50+9*Math.sin(x*.052))*Math.cos(u*1.57)
   c.globalAlpha=(1-Math.abs(u))*.57
   oval(c,j%3?'#fffbe4':'#cedad0',x,y,h*2,h)
 }
 return c.canvas
}

function spill(c:C,lift:number,wave:number,t:number,foam:HTMLCanvasElement){
 if(lift<=0)return
 c.save()
 const floor=607-104*wave,start=568-180*lift
 const r=random(397)
 c.globalAlpha=Math.min(1,lift*8)
 const key=c.globalAlpha
 const rush=grad(c,start-24,Math.max(4,floor-start+12),'#182d2b','#496860','#91a397','#d0dccdeb','#7b918800')
 c.beginPath();c.moveTo(534,start+14);c.lineTo(738,start-37)
 c.quadraticCurveTo(775,floor-111,882,floor-49)
 c.lineTo(575,floor+51);c.lineTo(531,start+16);c.fillStyle=rush;c.fill()
 for(let j=0;j<229;j++){
   const a=r(),k=(r()+t*(.79+r()*.66))%1,b=Math.min(1,k+r()*.32)
   const x=532+205*a,y=start-29-43*a
   const d=floor-62*a-y
   const q=55+a*90+r()*32
   c.globalAlpha=key*(.12+.63*k*k)*Math.sin(k*3.14)
   line(c,j%3?'#f4f5df':'#223a36',.6+r()*4,x+q*k,y+k*k*d,x+q*b,y+b*b*d)
 }
 for(let j=0;j<15;j++){
   const k=(t*.85+j*.427)%1,a=r()
   c.globalAlpha=key*Math.sin(k*Math.PI)*.85
   c.drawImage(foam,429+a*241+k*126,floor-68-54*a+Math.sin(j+t*5)*11,334,92)
 }
 c.globalAlpha=key
 for(let j=0;j<109;j++){
   const k=(t*1.46+j*.311)%1,a=r(),h=r()*71*lift
   const x=582+277*a+k*77,y=floor-58*a-4*k*(1-k)*h
   oval(c,'#ffffebbc',x,y,1+r()*1.7,.6+r()*1.4)
 }
 c.restore()
}

function* sluice(){
 const land=yield* bank()
 yield
 const dam=frame(),board=shield()
 yield
 const boat=lighter()
 yield
 const frothMap=froth()
 const river=yield* waterSheet(769,374,1013-528,true)
 return (c:C,lift:number,wave:number,t:number)=>{
   c.save()
   const y=460-180*lift,surf=469-104*wave,base=523-104*wave+Math.sin(t*1.8)*1.4
   c.drawImage(land,0,0)
   shimmer(c,0,302,522,176,330,t)
   c.drawImage(river,528,surf)
   shimmer(c,539,surf+2,754,247,1013,t)
   c.save();c.translate(1040,base)
   c.save();c.scale(1,-.76)
   for(let j=1;j<138;j+=4){
     c.globalAlpha=.42*(1-j/138)
     c.drawImage(boat,0,161-j,438,4,-221+Math.sin(j*1.25+t*2)*j*.12,-j,438,4.2)
   }
   c.restore()
   oval(c,'#0b1c1bb6',-5,1,183,7)
   c.rotate(Math.sin(2*t)*.006)
   c.drawImage(boat,-221,-161)
   line(c,'#ffecbb9e',1.4,-146,1,147,1)
   c.restore()
   spill(c,lift,wave,t,frothMap)
   c.drawImage(board,512,y-156)
   cord(c,621,145,639,y-18,10)
   cord(c,659,145,698,236+lift*180,9)
   const end=236+lift*180
   for(let j=0;j<3;j++)cord(c,689,end+j*5-9,705,end+j*5-12,5)
   cord(c,698,end,699,end+11,7)
   c.save()
   const mark=566-103*wave
   c.beginPath();c.rect(455,0,372,mark);c.rect(455,mark-1,139,623-mark);c.clip()
   c.drawImage(dam,455,0)
   c.fillStyle=grad(c,mark-46,52,'#27373200','#0f221dac')
   c.fillRect(739,mark-48,55,49)
   c.restore()
   oval(c,'#1a251e8c',766,mark,38,4)
   oval(c,'#16251d74',537,616,41,5)
   for(let j=0;j<12;j++){
     const u=(j*.63+t*.57)%1
     const shade=j%2?'#f5edc4b9':'#1e292675'
     oval(c,shade,765+Math.sin(j*11)*37+u*8,mark+u*13,4+(j%5)*4,.95)
     oval(c,shade,548+Math.cos(j*32)*22+u*9,614+u*14,4+(j%5)*4,.76)
   }
   c.save();c.translate(640,y)
   oval(c,'#100f0da1',-3,5,25,23)
   for(const a of [0,-3]){
     c.strokeStyle=a?tone(c,-18,24,31,-49,'#482f19','#d09b4f','#ffe6a2'):'#271713'
     c.lineWidth=a?8:12;c.beginPath();c.ellipse(0,a,23,24,0,0,6.29);c.stroke()
   }
   cord(c,-8,-20,8,-26,8)
   c.restore()
   c.restore()
 }
}
const works=study(sluice())
export function prepareGate(){works.prepare()}
export function gate(c:C,lift:number,wave:number,t:number){
 works.show(c,lift,wave,t)
}
