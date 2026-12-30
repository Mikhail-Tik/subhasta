import {paper,grad,patch,random,line} from './canvas'


function forest(seed:number){
 const r=random(seed),b=paper(620,550)
 const fill=grad(b,205,297,'#4c5642','#413929','#272820')
 const bright=seed%2
 function tree(x:number,y:number,h:number,pale:boolean){
   b.save();b.translate(x,y);b.rotate((r()-.5)*.12)
   line(b,pale?'#746646':'#342e22',h*.013,0,0,0,-h*.7)
   line(b,'#d9ad7159',h*.003,1,0,1,-h*.71)
   const broad=r()<.78
   if(broad){
     for(let i=0;i<42;i++){
       const px=(r()-.5)*h*.42,py=-h*(.4+.4*r())+Math.abs(px),w=h*(.08+.061*r())
       b.fillStyle=pale?i%3?"#6d7544":"#89894a":i%4?"#444e2b":"#595f2e"
       b.beginPath()
       for(let u=0;u<23;u++){
         const a=u*.27318,q=w*(.78+r()*.37)
         b.lineTo(px+q*Math.cos(a),py+q*Math.sin(a))
       }
       b.closePath();b.fill()
       b.fillStyle=i%2?'#b6a04a63':'#c3bf785c'
       for(let j=0;j<29;j++)b.fillRect(px+(r()-.5)*w*1.7,py-r()*w*.87,1+r()*4,2)
     }
   }
   for(let i=0;i<(broad?14:98);i++){
     const t=(broad?.29:0)+r()*(broad?.59:.88),d=(.09+.116*t)*h*(.22+r()*.78)*(broad?1.25:1)*(broad?.34+.52*Math.sin(t*3.4):Math.sqrt(t))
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
 for(let i=0;i<(bright?7:15);i++){
  const x=58+r()*509
  tree(x,401,205+r()*186-i*2,i<12)
 }
 patch(b,fill,0,486,69,245,184,235,271,250,428,238,527,278,620,478,620,514,0,514)
 for(let i=0;i<(bright?45:180);i++){
   const x=r()*560,y=237+r()*238+Math.max(0,80-x, x-470)*1.7
   const w=10+r()*120
   if(y>478)continue
   b.fillStyle=['#a28f6d','#514f3a','#9b845e','#f4dfaf','#c4bd98','#6e6650'][i%6]
   b.globalAlpha=bright?.72:.43
   patch(b,b.fillStyle as string,x,y,x+w*.77,y-2,x+w,y+4,x+w*.94,y+11+r()*21,x+2,y+14)
   for(let j=0;j<28;j++)b.fillRect(x+r()*w,y+r()*32,r()*w*.32,1+r()*2)
 }
 b.globalAlpha=1
 if(bright){
   patch(b,grad(b,272,202,'#828347','#b29c55','#4a562d'),14,468,53,334,139,309,314,271,482,245,539,251,606,465)
   for(let i=0;i<1690;i++){
    const x=75+445*r(),y=350+104*r()-x*.12
    line(b,i%2?'#fff1b32e':'#333d2927',2,x,y,x+3+17*r(),y-1.4)
   }
   if(seed===9)for(let i=0;i<3;i++){
     const x=227+92*i,y=295-13*i
     b.fillStyle='#694128';b.fillRect(x,y,66,37)
     for(let a=0;a<9;a++)line(b,'#be8150',1,x,y+a*4,x+66,y+a*4)
     patch(b,'#39291e',x-7,y,x+11,y-29,x+50,y-29,x+71,y)
     for(let j=0;j<3;j++){b.fillStyle='#231e12';b.fillRect(x+8+j*18,y+8,9,12)}
   }
 }
 for(let i=0;i<(bright?5:13);i++)tree(60+r()*500,370+r()*93,77+182*r(),r()<.33)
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
export function valley(){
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
     const y=239+6*j+Math.sin(x*.012-j)*9+4*Math.sin(x*.008+j)-Math.min(11,Math.abs(x-1100)*.013)-r()*(4+j*2)
     sky.fillRect(x,y,1,355-y)
   }
 }
 sky.fillStyle=grad(sky,250,90,'#fee6bc00','#f6ddafbb');sky.fillRect(0,250,2070,90)
 const trees=[forest(9),forest(18),forest(3),forest(26)]
 return {sky:sky.canvas,trees}
}
