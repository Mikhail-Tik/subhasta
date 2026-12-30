import {grad,paper,random,type C} from './canvas'
import {bank,center,surface,type Hull} from './flow'
import {fade} from './pilot'
import {group,hillside,shelf} from './shoreArt'

function distance(){
  const c=paper(2070,270),r=random(38)
  c.fillStyle=grad(c,0,295,'#6d91a1','#bdc5bd','#f4d098','#ffe4b3')
  c.fillRect(0,0,2070,400)
  for(let i=0;i<4700;i++){
    const x=r()*2070,y=75+82*Math.sin(x*.006)+25*Math.cos(x*.014)+r()*102
    c.fillStyle=i%2?'#fff9df0c':'#fdcab009'
    c.fillRect(x,y,r()*77,1+r()*7)
  }
  const glow=c.createRadialGradient(1260,221,9,1260,221,550)
  glow.addColorStop(0,'#fffde1');glow.addColorStop(.075,'#ffe8a3ea')
  glow.addColorStop(.46,'#ffd89067');glow.addColorStop(1,'#ffe4bc00')
  c.fillStyle=glow;c.fillRect(0,0,2070,400)
  for(let j=0;j<4;j++){
    c.fillStyle=['#b7ab8b','#afa484','#8b8e76','#64735c'][j]
    c.beginPath()
    c.moveTo(0,311)
    for(let x=0;x<2070;x++){
      const y=237+7*j+Math.sin(x*.012-j)*9+4*Math.sin(x*.008+j)-Math.min(11,Math.abs(x-1100)*.013)-r()*(3+j*1.8)
      c.lineTo(x,y)
    }
    c.lineTo(2070,311);c.fill()
  }
  c.fillStyle=grad(c,242,30,'#fee6bc00','#bcae88');c.fillRect(0,242,2070,30)
  return c.canvas
}

// Keep each landmark attached to a station along the river. Art extends
// inland from the waterline rather than being stretched between stations.
const left=[0,2,0,3,0,1,0,2,0,3,0,2,0,1,3,0,2,0,0,1,3]
const right=[0,3,2,4,3,0,2,1,2,0,3,2,4,0,2,0,3,1,2,3,0]
export function valley(){
  const sky=distance()
  const banks=[[-1,left],[1,right]] as const
  const images=banks.map(([side])=>Array.from({length:side<0?4:5},(_,i)=>side<0&&!i?null:group(i,side<0)))
  const meadow=banks.map(([s])=>hillside(s<0))
  const margin=banks.map(([s])=>[0,1,2].map(seed=>shelf(seed,s<0)))
  function shore(c:C,p:Hull,pan:number,h:number){
    const pos=p.x+center(p.z)
    const head=4.49+surface(p,p.z,p.fork)
    const land={...p,t:0}
    // A single continuous reach behind each group of opaque silhouettes.
    // Its outline encloses every foothold, even on the inside of a bend.
    for(let id=0;id<2;id++){
      const [s,kinds]=banks[id]
      c.save()
      c.translate(pan,h)
      if(s<0)c.scale(-1,1)
      const l=s<0
      const limit=l?pan:1280-pan
      c.save()
      c.beginPath()
      c.moveTo(limit+10,-180)
      let bottom=0
      const far=p.z+236
      const farX=(bank(far)+s*(center(far)-pos))*760/240.2
      c.lineTo(farX,-180)
      for(let d=far;d>p.z-4;d-=d-p.z>114?15:d-p.z>42?7:3){
        const k=760/(d-p.z+4.2)
        const x=(bank(d)+.63+s*(center(d)-pos))*k
        const y=(head-surface(land,d,s))*k
        bottom=Math.max(bottom,y)
        c.lineTo(x,y)
        if(x>limit+25&&d-p.z<22)break
      }
      c.closePath();c.clip()
      const field=meadow[id]
      c.drawImage(field,farX-111,-82)
      if(bottom>=397)c.drawImage(field,0,479,1152,1,farX-111,397,1152,341)
      c.restore()
      const stride=l?13:12
      const offset=l?4:8
      let n=Math.floor((p.z+92)/2.55)
      let j=Math.floor((p.z+185-offset)/stride)
      while(n>=0||j>=0){
        const next=n>=0&&(j<0||n*2.55>offset+stride*j)
        const d=next?n*2.55:offset+stride*j
        const i=next?n--:j--
        const dz=d-p.z
        if(dz<=-4)break
        const k=760/(dz+4.2)
        const x=(bank(d)+s*(center(d)-pos))*k
        if(x-(next?.7:.25)*k>limit)continue
        const y=(head-surface(land,d,s))*k
        if(next){
          c.globalAlpha=fade((92-dz)/36)
          c.drawImage(margin[id][i%3],x-.7*k,y-1.97*k,6.5*k,3.74*k)
          continue
        }
        const kind=kinds[(i+p.leg*(l?3:2))%kinds.length]
        const image=images[id][kind]
        if(!image)continue
        const {art,depth}=image
        c.globalAlpha=fade((185-dz)/121)
        c.drawImage(art,x-.25*k,y-depth*k,13.5*k,(depth+.25)*k)
      }
      c.restore()
    }
  }
  return {sky,shore}
}
