import {type C,paper,grad,patch,random,line} from './canvas'
import {clamp} from './pilot'

function forest(seed:number){
 const r=random(seed),b=paper(620,550)
 const fill=grad(b,205,297,'#4c5642','#413929','#272820')
 const bright=seed%2
 function tree(x:number,y:number,h:number,pale:boolean){
   b.save();b.translate(x,y);b.rotate((r()-.5)*.12)
   line(b,pale?'#746646':'#342e22',h*.013,0,0,0,-h)
   line(b,'#d9ad7159',h*.003,1,0,1,-h)
   const broad=r()<.26
   for(let i=0;i<98;i++){
     const t=r()*.88,d=(.09+.116*t)*h*(.22+r()*.78)*(broad?1.25:1)*Math.sqrt(t)
     const s=r()>.5?1:-1
     const yy=h*(t-1),xx=d*s
     const col=pale?(s<0?'#5a6348':'#6b714c'):s<0?'#243328':'#313e2e'
     patch(b,col,0,yy,xx,yy+(broad?0:d*.47),xx*.5,yy+d*.47,0,yy+h*.074)
     b.fillStyle=s>0&&r()<.29?(pale?'#a2a05d':'#777441'):col
     for(let j=0;j<9;j++){
       const k=r(),q=h*(.004+r()*.022)
       b.fillRect(xx*(.25+k*.85),yy+d*.43*k+(r()-.35)*h*.05,q,q*(.3+r()))
     }
   }
   b.restore()
 }
 for(let i=0;i<27;i++){
  const x=58+r()*509
  tree(x,401,205+r()*186-i*2,i<12)
 }
 patch(b,fill,0,486,69,245,184,235,271,250,428,238,527,278,620,478,620,514,0,514)
 for(let i=0;i<180;i++){
   const x=r()*560,y=237+r()*238+Math.max(0,80-x, x-470)*1.7
   const w=10+r()*120
   if(y>478)continue
   b.fillStyle=['#755440','#513526','#a67750','#c79d6a','#785549','#392b23'][i%6]
   b.globalAlpha=bright?.42:.19
   patch(b,b.fillStyle as string,x,y,x+w*.77,y-2,x+w,y+4,x+w*.94,y+11+r()*21,x+2,y+14)
   for(let j=0;j<28;j++)b.fillRect(x+r()*w,y+r()*32,r()*w*.32,1+r()*2)
 }
 b.globalAlpha=1
 for(let i=0;i<13;i++)tree(60+r()*500,370+r()*93,77+182*r(),r()<.33)
 for(let i=0;i<1400;i++){
   const x=r()*605,y=402+r()*105
   b.fillStyle=['#42442c','#655d36','#877344','#998452','#343824','#4c5332','#333924'][i%7]
   const n=2+r()*8
   b.beginPath();b.ellipse(x,y,n,n*.72,0,0,6.29);b.fill()
   b.fillStyle='#b3a36a90'
   for(let j=0;j<8;j++)b.fillRect(x+r()*n,y-r()*n,1+3*r(),2)
 }
 for(let i=0;i<206;i++){
   const x=r()*600,y=489+r()*32,w=r()*26+5
   patch(b,'#302e26',x-w,y,x-w*.65,y-w*.5,x+.63*w,y-.47*w,x+w,y)
   patch(b,bright?'#967354':'#625443',x-w*.66,y-w*.5,x+.55*w,y-w*.62,x+w,y,x+.12*w,y-w*.26)
   line(b,'#b79869',1,x-w*.6,y-w*.53,x+w*.3,y-w*.59)
 }
 b.globalCompositeOperation='destination-in'
 const edge=b.createLinearGradient(0,0,620,0)
 ;['#0000','#000','#000','#0000'].forEach((x,i)=>edge.addColorStop([0,.15,.85,1][i],x))
 b.fillStyle=edge;b.fillRect(0,0,620,550)
 return b.canvas
}
export function banks(){
 const sky=paper(2070,400),r=random(38)
 sky.fillStyle=grad(sky,0,295,'#6d91a1','#bdc5bd','#f4d098','#ffe4b3')
 sky.fillRect(0,0,2070,400)
 for(let i=0;i<6000;i++){
   const x=r()*2070,y=75+82*Math.sin(x*.006)+25*Math.cos(x*.014)+r()*102
   sky.fillStyle=i%2?'#fff9df0c':'#fdcab009';sky.fillRect(x,y,r()*77,1+r()*7)
 }
 const glow=sky.createRadialGradient(1260,221,9,1260,221,550)
 glow.addColorStop(0,'#fffde1');glow.addColorStop(.075,'#ffe8a3ea');glow.addColorStop(.46,'#ffd89067');glow.addColorStop(1,'#ffe4bc00')
 sky.fillStyle=glow;sky.fillRect(0,0,2070,400)
 for(let j=0;j<5;j++){
   sky.fillStyle=['#b7ab8b','#afa484','#91917a','#6f7966','#526457'][j]
   for(let x=0;x<2070;x++){
     const y=239+14*j+Math.sin(x*.012-j)*9+14*Math.sin(x*.008+j)-Math.min(90,Math.abs(x-1100)*.12)-r()*(4+j*2)
     sky.fillRect(x,y,1,355-y)
   }
 }
 sky.fillStyle=grad(sky,250,90,'#fee6bc00','#f6ddafbb');sky.fillRect(0,250,2070,90)
 const trees=[forest(9),forest(18),forest(3),forest(26)]
 return (c:C,pan:number,rx:number,z0:number,spare:number,overlay=false)=>{
    if(!overlay){c.drawImage(sky.canvas,pan*.55+288-1035-rx*1.3,-98);return}
    for(let j=Math.ceil((z0+257)/10);j*10-z0>4;j--){
      const z=j*10-z0,k=735/z,y=225+3.25*k
      for(const s of [-1,1]){
        const x=pan+(s*(25+2*Math.cos(.08*j*10+s))+5*Math.sin(j*.45)-rx)*k
        if(Math.abs(x-640)>920+4*k)continue
        const w=k*25,h=k*(17+3*Math.sin(j*3+s))
        const left=x+s*w*.35-w*.5
        const a=trees[(j%2)*2+(s===1?1:0)]
        c.globalAlpha=clamp((256-z)/142)
        c.drawImage(a,left,y-h*.947,w,h)
        if(spare<2&&z<136){
          c.save();c.globalAlpha*=.38*clamp((136-z)/55)
          c.translate(left,y);c.scale(1,-1);c.drawImage(a,0,-h*.44,w,h*.47);c.restore()
        }
        c.globalAlpha=1
      }
    }
 }
}
