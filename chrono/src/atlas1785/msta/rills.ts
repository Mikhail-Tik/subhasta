import {type C} from './canvas'
import {oval} from './cloth'
import {type Night} from './nightJourney'
import {fade,clamp} from './pilot'
import {divide,side,trail,xOf,yOf,rows,cols} from './water'

type Pt=[number,number]
const xy=(k:number):Pt=>[xOf(k),yOf(k)]
const mid=(a:Pt,b:Pt,k=.5):Pt=>[a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])]
function smooth(pts:Pt[]){
 return pts.map((p,i)=>i&&i+1<pts.length?mid(p,mid(pts[i-1],pts[i+1]),.63):p)
}
// A quadratic spline. The moving head follows the same curve as the ink
// left behind it. Never round its position to an elevation sample.
function draw(c:C,pts:Pt[],portion=1){
 const end=clamp(portion)*pts.length
 let prev=pts[0]
 c.moveTo(...prev)
 for(let j=0;j<end;j++){
   const b=pts[j],tail=pts[j+1]?mid(b,pts[j+1]):b,t=Math.min(1,end-j)
   const left=mid(prev,b,t)
   prev=t===1?tail:mid(left,mid(b,tail,t),t)
   c.quadraticCurveTo(...left,...prev)
 }
 return prev
}
const ridge=smooth(Array.from({length:rows},(_,j):Pt=>{
 const edge=divide.filter(i=>Math.floor(i/cols)===j)
 return [edge.reduce((x,i)=>x+xOf(i),0)/edge.length,yOf(j*cols)]
}))
export function rills(c:C,s:Night){
 const running:Pt[]=[],sources:number[]=[],beds:{basin:number,path:Pt[]}[]=[]
 c.beginPath()
 for(const {i,t} of s.pours){
   // Adjacent samples of a single pour feed the existing rill.
   if(sources.some(k=>side[k]===side[i]&&Math.hypot(xOf(k)-xOf(i),yOf(k)-yOf(i))<48))continue
   sources.push(i)
   const part=smooth(smooth(trail(i).map(xy)))
   // Two paths on the same flat can run a cell apart all the way
   // to the margin. Round their meeting into the older channel.
   let joined=false
   for(let n=1;n<part.length&&!joined;n++){
     for(const {path,basin} of beds){
       if(basin!==side[i])continue
       const [x,y]=part[n]
       const k=path.findIndex(([a,b])=>Math.abs(x-a)<10&&Math.abs(y-b)<54)
       if(k<0)continue
       const q=Math.min(k+3,path.length-1)
       part.splice(n,part.length-n,mid(part[n-1],path[q]),path[q])
       joined=true;break
     }
   }
   beds.push({path:part,basin:side[i]})
   const f=clamp((s.age-t-.045)/1.18)
   if(!f)continue
   const head=draw(c,part,f)
   if(f<1)running.push(head)
 }
 c.strokeStyle='#123b45';c.lineWidth=6;c.stroke()
 c.strokeStyle='#b3ebeb';c.lineWidth=2.9;c.stroke()
 for(const a of running)oval(c,'#fffbe3',...a,4.5,4.5)
 for(const i of sources){
   oval(c,'#fff2d3',xOf(i),yOf(i),5,5)
   oval(c,'#24576a',xOf(i),yOf(i),3.6,3.6)
 }
 const reveal=s.found?fade((s.age-s.ridgeAt)/.78):0
 if(reveal){
   c.beginPath();draw(c,ridge,reveal)
   c.strokeStyle='#ffedbd';c.lineWidth=7;c.stroke()
   c.strokeStyle='#8d3015';c.lineWidth=3.9;c.stroke()
 }
 if(s.tracing.length&&reveal<1){
   c.save();c.globalAlpha=1-reveal
   c.beginPath();draw(c,smooth(s.tracing.map(xy)))
   c.strokeStyle='#ffedbd';c.lineWidth=7;c.stroke()
   c.strokeStyle='#90300f';c.lineWidth=4;c.stroke()
   const last=s.tracing.at(-1)!
   oval(c,'#8d3015',xOf(last),yOf(last),5,5)
   c.restore()
 }
}
