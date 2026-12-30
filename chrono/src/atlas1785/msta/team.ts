import {clamp,fade} from './pilot'
import {type C,grad,line,patch,paper} from './canvas'
import {brush,oval,tone,cord} from './cloth'

// Two projected bow platforms. The four sweeps and platforms are attested
// (Sievers, 1775, in Blum II, pp. 70–71). Pose, pivot and distribution are reconstructed.
const flax=['#ffdfa3','#dbb88b','#ac8863','#745943','#453327']
const madder=['#fcbd75','#bd6745','#9d462b','#712f23','#3e201b']
const indigo=['#e6cc93','#8c927a','#586961','#394944','#202723']
const ochre=['#fcd38d','#c39357','#95583a','#663e29','#43291e']
const chalk=['#fff2c6','#dfcca5','#bba98e','#857763','#524339']
const shirts=[indigo,flax,madder,ochre,indigo,chalk]
const stroke=(width:number,height:number,x:number,y:number,draw:(c:C)=>void)=>{
 const c=paper(2*width,2*height)
 c.scale(2,2);c.translate(x,y);draw(c)
 return (g:C,u=0,v=0,r=0,k=1,h=k)=>{
  g.save();g.translate(u,v);g.rotate(r);g.scale(k,h)
  g.drawImage(c.canvas,-x,-y,width,height);g.restore()
 }
}
function clothes(p:string[],id:number){
 const band=id%3===1?'#8c321e':'#493023'
 const blouse=stroke(53,73,26,51,c=>{
  brush(c,tone(c,-19,-24,37,5,...p),
   'M-17 -29Q-19 -37 -10 -38L-6 -41L6 -41Q17 -39 18 -33L16 -17L13 -11L15 -7L12 -4L19 12L8 14L0 12L-6 15L-18 13L-12 -4L-15 -8L-13 -13Z')
  brush(c,'#2b150e55','M-14 -33L-11 -18L1 -11L-10 -16L-12 -11L7 -6L-13 -9ZM13 -30L9 -18L2 -11L11 -17L10 -12L5 -9L12 -11L16 -16ZM-10 -3L-3 1L-9 0L-12 9L-11 -2ZM3 -1L9 12L5 10L2 11L4 7L-3 2L3 4Z')
  brush(c,'#fff1bc58','M-15 -33L-12 -37L6 -33L12 -34L7 -31L-6 -33L2 -30L-8 -31ZM-10 -23L-7 -22L-5 -18ZM-11 -13L-6 -10L-12 -11ZM-7 2L-7 11L-5 12L-4 5Z')
  brush(c,band,'M-14 -8Q2 -4 14 -9L13 -3Q3 0 -13 -3Z')
  brush(c,'#e3a665','M-13 -7Q-1 -4 14 -8',.8)
  brush(c,p[3],'M-10 -39Q0 -34 10 -38L7 -43L-7 -43Z')
  brush(c,p[0],'M-16 -35L-10 -38M-15 -27L-13 -16M-14 11L-7 12L-2 11',.75)
 })
 const sleeve=stroke(40,24,10,12,c=>{
  brush(c,grad(c,-7,14,...p),'M-7 -1Q-6 -8 5 -7L9 -6L16 -7L20 -6L23 -7L26 -4L24 4L19 6L14 5L12 6L1 7Q-9 5 -7 -1Z')
  brush(c,'#29170d52','M2 6L12 1L10 4L17 3L19 0L18 4L23 2L19 6L12 5Z')
  brush(c,'#fff0b961','M-3 -5L4 -7L3 -5L9 -4L4 -4ZM16 -5L19 -6L16 -1L16 -4L10 -4Z')
  line(c,p[0],1,19,-5,18,1)
 })
 const fore=stroke(39,22,8,11,c=>{
  brush(c,grad(c,-5,11,'#ffc286','#c07644','#8f4d34','#482416'),'M0 -5L10 -5L24 -3L24 3L10 5L0 4Z')
  brush(c,grad(c,-6,12,...p),'M-4 -5L2 -6L5 -5L10 -6L13 -2L12 4L6 6L2 5L-5 4Z')
  line(c,p[0],1,6,-5,7,-1)
  line(c,p[3],.8,4,-4,2,5)
 })
 return {blouse,sleeve,fore}
}
function rig(){
 const dress=shirts.map(clothes)
 const caps=[0,1,2,3].map(id=>stroke(38,36,19,18,c=>{
  const hair=id===1?'#69442f':id===3?'#985d35':'#49281a'
  brush(c,grad(c,-10,19,'#392318',hair,'#322118'),
   'M-8 -5L-5 -8L7 -8Q10 -7 10 -2L9 1L11 6L9 5L10 9L7 7L6 9Q1 7 -2 9L-4 8L-6 10L-7 7L-9 8Q-6 4 -9 1Z')
  for(let q=-6;q<8;q+=3)line(c,'#dea26452',.8,q,-4,q+1,5+sin(q))
  if(id===1){
   brush(c,grad(c,-14,12,'#daa265','#67472f','#30241e'),'M-9 -6L-7 -12Q-4 -14 3 -14L7 -12L10 -5Z')
   brush(c,grad(c,-7,5,'#99633a','#372921','#241916'),'M-15 -6Q0 -7 14 -6L15 -4Q0 -1 -14 -4Z')
   line(c,'#c48a4a',.7,-8,-8,8,-8)
  }else if(id===2){
   brush(c,tone(c,-9,-12,18,8,'#f29e60','#9a4028','#5b271c'),'M-10 -4L-10 -9Q-8 -14 4 -13Q11 -13 10 -4Z')
   brush(c,'#47251b','M-11 -5L-10 -7L11 -6L10 -3Z')
   line(c,'#e59d52',.8,-7,-11,0,-12)
  }else{
   brush(c,tone(c,-6,-10,18,13,'#e9b871',hair,'#301d16'),
    'M-9 -1L-10 -4Q-9 -10 -4 -10L-6 -11L1 -12L4 -11L4 -12Q9 -10 10 -5L9 0L6 -2L7 1L2 -2L-2 -1L-5 -3L-7 -1Z')
   brush(c,id===3?'#89412a':'#54372a','M-10 -4Q0 -7 10 -4L10 -2Q0 -4 -10 -2Z')
   brush(c,'#e6ae6891','M-9 -4Q0 -7 9 -4',.65)
  }
 }))
 const visage=stroke(22,26,15,12,c=>{
  brush(c,tone(c,-12,-1,10,0,'#ffcb84','#bb6840','#652e1c'),
   'M-8 -6L-9 -1L-12 2L-10 3L-9 7L-5 8L-1 6L1 -4Z')
  brush(c,'#381e15','M-9 -1L-6 -2L-6 -1L-8 0Z')
  line(c,'#ffdf87',.7,-9,1,-8,1)
  brush(c,'#42271a','M-10 4L-8 3L-6 4L-3 0L-2 6Q-4 9 -9 10L-8 8L-10 9L-9 6L-10 5L-7 5Z')
 })
 const ear=stroke(8,10,4,5,c=>{
  oval(c,'#ad6339',0,0,1.8,2.7,-.45)
  brush(c,'#70321c','M-1 0Q-1 -2 1 -1L1 1L.5 2Z')
  line(c,'#ee9e58',.6,-1,-1,-.5,0)
 })
 const grip=stroke(15,16,8,8,c=>{
  oval(c,'#51291b',0,1,5.1,5)
  for(let i=-2;i<2;i++)line(c,i%2?'#c77948':'#e79d60',2.3,i*2.4+.3,-3,i*2.4+1.1,3.6)
  line(c,'#ffd38a',1,-4,-3,3,-3)
 })
 const leg=stroke(44,26,10,13,c=>{
  brush(c,grad(c,-9,18,'#785f49','#494136','#322c24','#1d1816'),'M-8 -4L5 -9L13 -8L22 -6L26 -6Q33 -4 32 4L28 6L21 5L14 8L10 7L3 10L-6 7Z')
  brush(c,'#24191377','M6 6L15 0L12 5L22 3L13 8L8 6Z')
 })
 const shin=stroke(44,24,9,12,c=>{
  brush(c,grad(c,-7,15,'#815a39','#5b3a24','#33221a','#1c1914'),'M-4 -7L3 -7L8 -6L17 -5L23 -4L29 -5L30 5L26 6L22 4L8 6L0 7L-5 6Z')
  brush(c,'#c99458','M0 -7L0 2M6 -5L9 -1L8 -4M21 -4L24 1',.9)
 })
 const boot=stroke(26,14,7,10,c=>{
  brush(c,grad(c,-8,10,'#794e30','#39221a','#211713'),'M-5 -8L6 -8L8 -5L15 -3L17 0L6 0L2 -1L1 0L-5 0Z')
  line(c,'#ad7545',.8,7,-5,13,-3)
 })
 const planks=stroke(262,105,9,80,c=>{
  patch(c,'#352218',16,-14,222,-14,244,14,8,14)
  for(let j=0;j<4;j++){
   const y=j*5-13
   patch(c,j%2?'#af7041':'#c48c54',15-j*2,y,218+6*j,y,224+6*j,y+4,13-j*2,y+4)
   line(c,'#e0ad73',.8,14,y,218+6*j,y)
  }
  for(const x of [20,94,162,219])line(c,'#4b2c1b',3,x,-13,x+2,12)
  line(c,'#9b5c32',4,8,9,244,9)
  line(c,'#f4bc72',1,8,7,244,7)
  const post=grad(c,-74,68,'#794428','#a7673c','#583521')
  patch(c,post,206,-56,216,-56,218,-5,205,-5)
  line(c,'#f7bf7b',1,206,-55,206,-5)
  cord(c,203,-30,217,-30,4)
  cord(c,203,-26,217,-26,4)
 })
 const sweep=stroke(571,54,204,26,c=>{
  brush(c,grad(c,-6,12,'#fff0a9','#e3a062','#996137','#5b2f1a','#27150e'),'M-196 -3L-188 -5L0 -6L230 -3L242 -7L352 -5L357 -2L353 5L248 8L230 3L0 6L-194 5Z')
  line(c,'#eec182',1,-193,-4,241,-3)
  line(c,'#613721',1,7,1,296,-2)
  for(let i=0;i<6;i++)line(c,i%2?'#443225':'#dab173',2,-7+3*i,-6,-7+3*i,6)
 })
 // The spare hands stand one row further forward. Muted colours keep the
 // six working backs and the two shafts legible against the rest of the crew.
 const helpers=[indigo,ochre,madder,flax].map((p,i)=>stroke(52,123,26,118,c=>{
  brush(c,'#3e3027','M-13 -54L9 -54L15 -26L11 -6L16 -3L16 0L4 0L5 -21L0 -33L-5 -18L-6 -1L-17 -1L-12 -6L-14 -20Z')
  brush(c,tone(c,-15,-83,32,18,p[2],p[3],p[4]),'M-6 -92L7 -92Q19 -91 17 -83L21 -66L14 -58L10 -49L14 -40L-14 -41L-10 -49L-18 -58L-21 -66L-16 -88Z')
  brush(c,'#3a241e','M-12 -59L11 -60L10 -56L-11 -55Z')
  line(c,p[1],2,-16,-87,-8,-91)
  brush(c,'#251b184d','M-16 -81L-9 -67L-5 -61L-11 -62L-13 -70L-14 -66L-11 -58L-17 -67ZM14 -79L8 -68L5 -65L10 -68L7 -62L12 -65Z')
  line(c,p[1],1,-7,-42,3,-42)
  caps[i](c,-1,-95,.15-i*.11,.83)
 }))
 const wake=stroke(178,43,119,24,c=>{
  for(let i=0;i<17;i++){
   const x=sin(i*3.93)*67,y=5*sin(i*9.8)
   oval(c,i%3?'#ffeecb9c':'#7c75636f',x-27,y,1+i*1.12,.65)
  }
  for(let i=0;i<18;i++)oval(c,'#fff1cd99',-10+37*sin(i*4),-i*.95,2-i*.08,1.9-i*.09)
 })
 return {dress,caps,visage,ear,grip,leg,shin,boot,planks,sweep,helpers,wake}
}
let art:ReturnType<typeof rig>|undefined
const {cos,sin,atan2,hypot}=Math
type Sprite=ReturnType<typeof stroke>
function bone(c:C,s:Sprite,span:number,x:number,y:number,u:number,v:number,w=1){
 s(c,x,y,atan2(v-y,u-x),hypot(v-y,u-x)/span,w)
}
const xDeck=[45,108,175],yDeck=[2,-3,1],hat=[0,1,2,3,0,1]
const builds=[1.07,.94,1.03,.95,.92,1.03]
export function team(c:C,t:number,effort:number,hit:number,pole:number,heel=0,trim=0,brace=0){
 const {dress,caps,visage,ear,grip,leg,shin,boot,planks,sweep,helpers,wake}=art??=rig()
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(18,0)
  planks(c)
  const roll=sin(t*1.83+side*.26)
  const power=effort*side
  // A single spar. One hinge sets the tilt of the blade and the height
  // under all six palms. The water's edge moves up the spar as the bow dips.
  const pitch=clamp(.236+.043*power+.039*roll-.035*hit-.65*heel*side,.115,.318)
  const slope=Math.tan(pitch)
  const shaft=(x:number)=>-37+slope*(x-211)
  const water=clamp(42-heel*side*434+trim*182+4*sin(t*3.4+side),-8,72)
  const tip=211+357*cos(pitch)
  const contact=Math.min(tip,211+(water+37)/slope)
  const plunge=fade((shaft(tip)+8-water)/14)
  for(let row=0;row<2;row++){
   const ix=side===1?row:row+2,h=.82+.09*sin(ix*1.17)
   helpers[ix](c,row*66+78,-9,.047*sin(t*1.71+ix)+.105*power,.88,h-.095*hit-.115*brace)
  }
  c.save()
  c.beginPath();c.rect(-10,-147,610,147+water);c.clip()
  sweep(c,211,-37,pitch)
  c.restore()
  if(plunge>0){
   const drip=.5+.5*sin(t*7+side)
   c.save();c.globalAlpha*=plunge
   wake(c,contact,water,-side*heel,.68+.22*drip,.25+.62*drip)
   c.restore()
  }
  for(let j=0;j<3;j++){
   const id=j+(side===1?3:0), {blouse,sleeve,fore}=dress[id]
   const x=xDeck[j],y=yDeck[j],weight=builds[id]
   const phi=t*(1.76+id*.021)+id*1.19
   const flex=sin(phi)+roll
   // Hit and pole both count down from one. Delay the fall by a
   // different fraction of the stroke, keeping rewind entirely reversible.
   const kneel=fade((1-hit)*5-.12*(id%3))*fade(hit*2.25)
   const bend=Math.max(kneel*(j===0?.42:.97),brace*(.52+.13*sin(id*4)))
   const push=j===2?fade((1-pole)*7)*fade(pole*5):0
   const work=.073*flex+.31*power-.19*bend+.17*push
   const pelvis=x+power*4+3*flex,cy=y-54*weight+2*flex+25*bend+5*Math.abs(power)+3*push
   oval(c,'#24151191',x,y,27,3)
   for(const k of [-1,1]){
    const sole=x+k*(k<0?16:13),foot=y-3+k*1.5
    const knee=sole+power*6+(k<0?14:5)*bend,kneeY=foot-24+(k<0?22:6)*bend
    bone(c,leg,28,pelvis+6*k,cy,knee,kneeY,weight)
    bone(c,shin,27,knee,kneeY,sole,foot)
    boot(c,sole,foot+3,0,k*.89,1)
   }
   const leanX=pelvis+32*sin(work)
   const angle=.1*sin(phi+.53)+work*.34
   const glance=fade(.24+.66*sin(t*.91+id*2.1)+.34*Math.abs(power)+(j===2?.65:0))
   const base=182-9*sin(phi)
   const length=188,rod=.53-.15*cos(t*3+side)
   const bottom=base+length*sin(rod),end=length*cos(rod)-132
   if(push){
    c.save();c.globalAlpha*=push
    line(c,'#59371f',5,base-18,-132,bottom-18,end)
    line(c,'#efb970',1.3,base-20,-132,bottom-20,end)
    c.restore()
   }
   for(const k of [-1,1]){
    const ax=leanX+k*14*weight,ay=cy-32*cos(work)+14*k*sin(work)+2*Math.abs(power)
    const grab=-78+16*k
    const hx=(1-push)*(x+20*k)+push*(base-18+(grab+132)*Math.tan(rod))
    const hy=(1-push)*shaft(x+20*k)+push*grab
    const dx=hx-ax,dy=hy-ay,d=Math.max(1,hypot(dx,dy))
    const off=Math.min(12,Math.sqrt(Math.max(2,20*20-.25*d*d)))*k
    const ex=ax+.5*dx+Math.abs(dy)/d*off,ey=ay+.5*dy-dx/d*off+3
    bone(c,sleeve,21,ax,ay,ex,ey,weight)
    bone(c,fore,23,ex,ey,hx,hy)
    grip(c,hx,hy,pitch*(1-push)+(Math.PI/2-rod)*push,.92+.035*sin(phi-.63),.94)
   }
   blouse(c,pelvis,cy,work,weight,1-.09*Math.abs(power))
   c.save()
   c.translate(leanX+9*sin(work)+angle*6,cy-44*cos(work)+2*Math.abs(power)+sin(phi+.4))
   c.rotate(angle)
   c.scale((id===0||id===1?1:-1)*.98,.98)
   if(glance>.15)visage(c,1.3-glance*2,0,0,.7+.3*glance,1)
   caps[hat[id]](c,glance*3,0,0,.96-.065*glance,1)
   ear(c,-8.6+glance*4.9,1.8,0,.45+.53*glance,.87)
   c.restore()
  }
  c.restore()
 }
}
