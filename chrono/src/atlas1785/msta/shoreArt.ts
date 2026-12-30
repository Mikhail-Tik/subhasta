import {grad,line,paper,patch,random,type C} from './canvas'

type Rand=()=>number
const {sin,cos,PI}=Math

// Dimensions are in the same units as the projected shoreline. Shadows,
// tree roots, the path and the house sill belong to the same piece of land.
function oval(c:C,fill:string,x:number,y:number,w:number,h:number){
  c.fillStyle=fill
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,2*PI)
  c.fill()
}
function leafMass(c:C,r:Rand,x:number,y:number,w:number,h:number,tone:number){
  const colors=['#25352b','#35432c','#515c30','#727940','#999547','#bfb365','#e6ce79']
  c.beginPath()
  const n=22
  for(let j=0;j<n;j++){
    const a=2*PI*j/n,d=.84+r()*.27
    c.lineTo(x+w*cos(a)*d,y+h*sin(a)*d)
  }
  c.closePath()
  c.fillStyle=colors[tone];c.fill()
  // Irregular small tufts replace straight edges at the crown.
  for(let j=0;j<27;j++){
    const a=2*PI*j/27,u=cos(a),v=sin(a)
    const q=.74+.28*r(),xx=x+w*u*q,yy=y+h*v*q
    const lit=u+.67*v+r()*.51
    const idx=tone+(lit<-.52?1:lit>1.21?-1:0)
    oval(c,colors[idx],xx,yy,w*(.05+.18*r()),h*(.08+.14*r()))
    if(j%2)line(c,colors[idx+1],w*.048,xx-.09*w,yy,xx+.04*w,yy-h*.057)
  }
}
function trunk(c:C,r:Rand,x:number,y:number,h:number,light:boolean){
  const q=h*.017,lean=h*.06*(r()-.5)
  patch(c,'#302d1f',x-q*1.7,y,x-q,y-h*.21,x+lean,y-h*.88,x+q,y-h*.21,x+q*1.8,y)
  line(c,light?'#ddc898':'#98764b',1.1*q,x-q*.45,y,x+lean,y-h*.74)
  for(let j=1;j<22;j++){
    const t=j/32
    line(c,j%2?'#392c21':'#edcd8e',q*.27,x-q*.7+t*lean,y-h*t,x-q*r()+t*lean,y-h*t-q*.15)
  }
}
function broadleaf(c:C,r:Rand,x:number,y:number,h:number,light=false){
  oval(c,'#2629205a',x+h*.14,y+.01,h*.29,h*.033)
  oval(c,'#272319bb',x+h*.054,y,h*.12,h*.022)
  trunk(c,r,x,y,h,light)
  for(let i=0;i<9;i++){
    const s=i%2?1:-1,q=h*(.088+.095*r()),top=y-h*(.42+.27*r())
    patch(c,'#392f21',x,y-h*.16,x+s*q*.6,top+q*.52,x+s*q,top,x+s*q*.63,top+q*.73,x,y-h*.11)
    line(c,light?'#cbb48a':'#876342',h*.006,x,y-h*.16,x+s*q*.6,top+q*.52)
  }
  // Build from the shaded understorey to the sunlit western rim.
  const w=h*(light?.18:.26)
  leafMass(c,r,x,y-.571*h,w,.284*h,1)
  for(let j=0;j<36;j++){
    const t=(j+r())/36
    const v=(r()-.48)*1.77*Math.sqrt(Math.max(0,1-(t-.46)**2*3.11))
    const q=.34+r()*.28
    const tone=1+Math.max(0,Math.min(3,Math.floor(t*2.63-v*.98+r()*.76+(light?.44:-.25))))
    leafMass(c,r,x+w*v,y-h*(.32+.54*t),q*w,q*h*.19,tone)
  }
}
function pine(c:C,r:Rand,x:number,y:number,h:number){
  oval(c,'#3436207b',x+h*.09,y,h*.28,.021*h)
  trunk(c,r,x,y,h,false)
  for(let j=0;j<23;j++){
    const t=j/23
    const px=x+.017*h*t
    const b=y-h*(.22+.78*t)
    for(const side of [-1,1]){
      const w=h*(.17-.15*t)*(.7+r()*.45)
      const v=side*w,end=b+w*.34
      patch(c,'#26372b',px-h*.009,b,px,b-h*.083,px+v*.4,b-w*.09,px+v,end,px+v*.45,b+w*.26,px,b+h*.024)
      c.fillStyle=side===1?'#35442a':j%2?'#6f773f':'#525e32'
      c.beginPath()
      for(let k=0;k<13;k++){
        const u=r()
        const tx=px+v*u,ty=b+(end-b)*u-h*.02*r()
        c.moveTo(tx,ty)
        c.lineTo(tx-side*w*.06,ty+w*.2)
        c.lineTo(tx+side*w*.2,ty+w*.31)
      }
      c.fill()
      line(c,side===1?'#172c25':'#a29951',h*.004,px+v*.25,b-h*.021,px+v*.87,end-h*.014)
    }
  }
}
function cottage(c:C,r:Rand,x:number,y:number,size:number){
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  oval(c,'#22281989',.35,.03,3.24,.24)
  patch(c,'#34231a',-2.4,0,-2.4,-1.93,-.48,-3.18,2.11,-1.84,2.11,-.27,-.43,.04)
  // A sunlit log gable, a shaded side wall receding under the eaves.
  for(let i=0;i<18;i++){
    const yy=-.1-i*.166
    const g=Math.max(0,(i-10)/8)
    const a=-2.33+1.82*g,b=-.47-1.78*g
    if(a<b){
      line(c,i%3===0?'#a7663a':'#965936',.135,a,yy,b,yy)
      line(c,'#d79c61',.03,a,yy-.056,b,yy-.056)
    }
    if(i<11){
      line(c,i%3===0?'#68432b':'#593a2b',.139,-.45,yy,2.09,yy-.28)
      line(c,'#a27246',.023,-.45,yy-.055,2.09,yy-.335)
      oval(c,'#e0aa6d',-.435,yy,.093,.073)
      oval(c,'#bd854b',-2.31,yy,.07,.067)
    }
  }
  patch(c,'#714329',-2.35,-1.75,-1.4,-3.25,-.45,-1.75)
  for(let i=0;i<9;i++){
    const q=.1*i
    line(c,'#ae7444',.072,-2.33+q,-1.77-i*.14,-.46-q,-1.77-i*.14)
  }
  for(const u of size<1?[-1.85,-.98,.27,1.38]:[-1.42,.68,1.45]){
    const v=u<0?-1.3:-1.29-u*.125
    const col=u<0?'#e7c493':'#a9815f'
    c.fillStyle='#442b1e';c.fillRect(u-.26,v-.025,.54,.7)
    c.fillStyle=col;c.fillRect(u-.246,v,.494,.592)
    c.fillStyle=u>0?'#152123':'#21292a';c.fillRect(u-.182,v+.071,.36,.45)
    c.fillStyle=col
    c.fillRect(u-.021,v+.045,.043,.46);c.fillRect(u-.18,v+.254,.35,.036)
    c.fillRect(u-.27,v+.565,.562,.069)
  }
  c.fillStyle='#462b1e';c.fillRect(-1.53,-2.29,.25,.29)
  patch(c,'#33271f',-2.64,-1.75,-1.4,-3.34,1.22,-3.48,2.47,-2.06,2.38,-1.84,-.19,-1.64,-1.42,-3.01,-2.55,-1.57)
  patch(c,grad(c,-3.39,1.6,size>1?'#a99a7c':'#ab875b',size>1?'#645a49':'#796148','#584738'),-1.42,-3.34,1.21,-3.48,2.47,-2.06,-.2,-1.81)
  for(let i=0;i<48;i++){
    const q=r()
    line(c,i%3?'#372e254a':'#efd89059',.023+q*.024,-1.4+2.6*q,-3.33-q*.15,-.2+2.66*q,-1.82-q*.25)
  }
  line(c,'#edc687',.086,-2.64,-1.72,-1.4,-3.33)
  line(c,'#bd8a52',.083,-1.4,-3.33,-.21,-1.78)
  line(c,'#e2bc81',.07,-1.48,-3.35,1.26,-3.49)
  c.restore()
}
function rocks(c:C,r:Rand,x:number,y:number,w:number,high=false){
  const h=w*(high?.63:.31)*(.64+r()*.52)
  const a=x-w*.5,b=x+w*.5
  patch(c,high?'#615443':'#473a30',a,y,a+w*.077,y-h*.81,x,y-h,b-w*.09,y-h*.75,b,y)
  patch(c,high?'#a08d6f':'#8b7257',a,y,a+w*.077,y-h*.81,x,y-h,x+w*.23,y-h*.61,x+w*.23,y-h*.16)
  patch(c,high?'#dbc39a':'#bea678',a+w*.06,y-h*.75,x,y-h,b-w*.09,y-h*.75,x+(.27-r()*.22)*w,y-h*.6)
  line(c,'#3c352c',w*.014,x,y-h*.41,x+w*.27,y-h*.47)
  line(c,'#f0d298',w*.018,a+.07*w,y-.72*h,x-.02*w,y-h)
  if(high)for(let i=0;i<27;i++){
    const u=(r()-.5)*.76,v=.08+r()*.63
    line(c,i%3?'#44352648':'#fff0bf66',w*.012,x+u*w,y-h*v,x+(u+.12)*w,y-h*v-.013*w)
  }
}

// The image footprint is never stretched along just one axis. Give the
// picture an ample margin so even the remotest twig ends inside the canvas.
const scale=36
export function group(kind:number,left:boolean){
  const r=random(1872+kind*47+(left?231:0))
  const house=kind===1||kind===4
  const top=left?(kind===0?1.3:2.1):kind===2?4.05:kind===0?2.53:3.3
  const depth=left?8:house?9:11
  const c=paper(13.5*scale,(depth+.25)*scale)
  c.scale(scale,scale);c.translate(.25,depth)
  const rise=(x:number)=>-top*Math.min(1,Math.max(0,(x+.22)*.22))**.61
  const grass=(x:number)=>rise(x)-.06+.07*sin(3*x)+.09*cos(.78*x)
  const shelf=left?'#8e924a':'#626732'
  // A gentle irregular edge to the sward. The base has no alpha mask.
  c.fillStyle=grad(c,-top,top,left?'#d2b259':'#b2a153',shelf,left?'#7e713c':'#7c6041','#49422f')
  c.beginPath()
  const foot=(x:number)=>-.09-.08*Math.sin(x*.9)-.049*x
  const crown=(x:number)=>Math.min(foot(x),grass(x)+Math.max(0,x-8.2)**2*.136)
  for(let i=0;i<=130;i++){
    const x=i*.1
    c.lineTo(x,crown(x)+r()*.052)
  }
  for(let i=130;i>=0;i--){
    const x=i*.1
    c.lineTo(x,foot(x)+.058*r())
  }
  c.fill()
  // Fine, slanting touches of grass and loose soil, gathered in patches.
  for(let i=0;i<1400;i++){
    const x=.26+12.15*r(),v=r()
    const y=grass(x)*v-.08
    if(y>foot(x)||y<crown(x))continue
    const w=.023+r()*.064
    line(c,i%4===1?'#482d2066':i%4===2?'#474d2e4f':'#ffde8568',w*.58,x,y,x+w*.67,y-w*1.36)
  }
  if(!left&&kind===2){
    for(let i=0;i<37;i++){
      const x=.72+r()*7.8,y=rise(x)*.32+.28*r()
      rocks(c,r,x,y,.6+r()*Math.min(1.34,-rise(x)*.58),true)
    }
  }
  if(house){
    const path=(w:number,col:string)=>{
      c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(1.1,-.28)
      c.bezierCurveTo(3,-top*.48,5.7,-top*.42,4,-top*.62)
      c.bezierCurveTo(3,-top*.79,3.78,-top*.86,6,-top*.92)
      c.stroke()
    }
    path(.32,'#73623f');path(.26,'#b59c62');path(.13,'#dcc087')
    pine(c,r,8.8,.13-top,4.63)
    broadleaf(c,r,9.92,.14-top,5.6,true)
    cottage(c,r,6.15,-top+.22,kind===4?.94:1.08)
  }else if(!left){
    if(kind!==2)pine(c,r,8.97,-top+.17,kind===0?7.7:6.4)
    broadleaf(c,r,6.74,-top+.23,kind===2?6.3:5.7,kind===3)
    if(kind!==3)broadleaf(c,r,3.09,rise(3.09)+.18,kind===2?5.7:4.24,kind===0)
    else pine(c,r,4.02,-top+.14,6.37)
  }else if(kind===3){
    broadleaf(c,r,5.44,.17-top,5.84)
    broadleaf(c,r,8.12,.17-top,4.39,true)
  }else if(kind===2){
    pine(c,r,8.04,.2-top,4.22)
    broadleaf(c,r,4.19,.3-top,3.35,true)
  }
  for(let i=0;i<17;i++){
    const x=1+r()*8,y=rise(x)+.23+r()*.56,q=.19+.46*r()
    if(x>3&&x<8&&house)continue
    if(y<-.34)leafMass(c,r,x,y,q,q*.56,2+i%3)
  }
  // Grasses overlap the foot of the mound and the end of the worn path.
  for(let i=0;i<970;i++){
    const x=.38+12.04*r(),y=foot(x)+.37*r()-.17
    const d=.08+.23*r()
    line(c,i%3===0?'#b5a054a6':i%3===1?'#767a3ea6':'#55502884',.024+r()*.04,x,y,x+d*.32,y-d)
  }
  if(house){
    for(let i=0;i<112;i++){
      const x=.89+r()*.63,y=-.07-.24*r()
      line(c,i%2?'#b7ab5d':'#867d42',.028,x,y,x+.066,y-r()*.24)
    }
  }
  for(let i=0;i<380;i++){
    const x=r()*10.05,y=rise(x)+.31+r()*.75
    if(y>foot(x)||y<crown(x))continue
    line(c,i%3===0?'#e1be74':i%3===1?'#9d9a51':'#2f3824',.024,x,y,x+.031+r()*.074,y-.057-r()*.136)
  }
  return {art:c.canvas,depth}
}

// A distant continuous meadow, seen between the nearer tree groups.
// The far quilt is painted once. Nothing in a near crown is masked.
export function hillside(left:boolean){
  const c=paper(1152,480),r=random(left?791:221)
  const crest=(x:number)=>94-(left?.022:.042)*x+6*cos(x*.022)+3*sin(x*.056)
  c.fillStyle=grad(c,34,144,'#c1b68a',left?'#b0a152':'#88803e',left?'#ad9651':'#796c3b',left?'#736a3b':'#5c5533')
  c.beginPath()
  c.moveTo(0,820)
  for(let x=0;x<=1440;x+=2)c.lineTo(x,crest(x)+.8*r())
  c.lineTo(1440,820)
  c.fill()
  for(let i=0;i<32000;i++){
    const x=r()*1190,q=r()**2,y=crest(x)+.2+370*q
    const d=.35+r()*(1+q*6)
    const ochre=sin(x*.022+y*.123)+cos(x*.033-y*.256)+sin(.05*x+.051*y)*.7
    c.fillStyle=ochre+r()*3>1.56?'#ffdb7d3c':left?'#5f512325':'#453c2038'
    c.beginPath();c.moveTo(x,y)
    c.lineTo(x+.42*d,y-d)
    c.lineTo(x+.82*d,y+d*.16)
    c.lineTo(x+d*1.94,y-.87*d)
    c.fill()
  }
  for(let k=0;k<2;k++){
    c.globalAlpha=.49+k*.21
    for(let x=193;x<1400;x+=3+r()*12){
      const y=crest(x)+4+9*k
      const h=(left?9:20)+r()*(left?15:28)
      const wide=.68+.28*cos(x*.034)+.28*sin(x*.071)
      leafMass(c,r,x,y-4,10+h*.13,h*wide*.42,1+k)
      if(r()<.23)patch(c,'#3b4a32',x-.108*h,y+2,x,y-h*wide*.88,x+.108*h,y+3)
    }
  }
  c.globalAlpha=1
  // Only the distant ridge fades into the existing mist.
  const haze=c.createLinearGradient(125,0,426,0)
  haze.addColorStop(0,'#cbb482');haze.addColorStop(.57,'#cbb48288');haze.addColorStop(1,'#cbb48200')
  c.globalCompositeOperation='source-atop';c.fillStyle=haze;c.fillRect(0,0,427,820)
  c.globalCompositeOperation='destination-in'
  const edge=c.createLinearGradient(111,0,160,0)
  edge.addColorStop(0,'#0000');edge.addColorStop(1,'#000')
  c.fillStyle=edge;c.fillRect(0,0,1440,820)
  return c.canvas
}

// One low sediment shelf per interval, with its wet footing and broken
// reflection painted below the waterline, never a flipped land rectangle.
export function shelf(seed:number,left:boolean){
  const c=paper(576,230),r=random(162+seed*91+(left?359:0))
  c.scale(48,48);c.translate(0,2.55)
  const rise=(x:number)=>-.2-.26*sin(x*.49)**2-.29*sin(x+seed)**2
  const coverage=c.createLinearGradient(0,0,12,0)
  for(const n of [0,.1,.9,1])coverage.addColorStop(n,n===0||n===1?'#0000':'#000')
  c.fillStyle=grad(c,0,2.17,'#242c24a5','#34332549','#242c2000')
  c.fillRect(0,0,12,2.2)
  c.fillStyle=grad(c,-1.1,1.16,left?'#b6a359':'#949242','#817146','#443b2a')
  c.beginPath();c.moveTo(0,.15)
  for(let i=0;i<=120;i++)c.lineTo(i*.1,rise(i*.1)-.14*r())
  c.lineTo(12,.15);c.fill()
  for(let i=0;i<250;i++){
    const x=r()*12,y=r()**2*1.8+.1
    line(c,i%4?'#23282369':'#d0a85c41',.023+.074*r(),x,y,x+r(),y)
  }
  for(let i=0;i<61;i++){
    const x=.24+r()*11.6,h=rise(x)
    if(i%7===2)leafMass(c,r,x,h,.31+r()*.46,.14+r()*.41,2+i%3)
    else rocks(c,r,x,h+.49*r(),.18+.54*r())
  }
  for(let i=0;i<310;i++){
    const x=r()*12,y=rise(x)+r()*.39,d=r()**2*.35
    line(c,i%3===1?'#c5a058':i%3===2?'#8a9149':'#39422b',.017+r()*.04,x,y,x+.35*d,y-d)
  }
  for(let i=0;i<42;i++){
    const x=r()*12,y=.02+r()*.18
    rocks(c,r,x,y,.14+r()**2*(left?.83:1.34))
    line(c,'#dbc9959a',.025,x-.26,y,x+.24,y)
  }
  c.globalCompositeOperation='destination-in'
  c.fillStyle=coverage;c.fillRect(0,-3,12,7)
  return c.canvas
}
