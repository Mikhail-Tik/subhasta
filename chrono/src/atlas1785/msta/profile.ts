import {engraving} from './nightEngrave'
import {type C,grad,line,patch} from './canvas'
import {oval} from './cloth'
import {profile,profX,comparing,type Night} from './nightJourney'
import {grades,lengths,type Hull} from './flow'
import {clamp,fade} from './pilot'
function at(r:number[],m:number){
 const i=Math.floor(m)
 return r[i]+((r[i+1]??r[i])-r[i])*(m-i)
}
const white='#ffedbf',ink='#233f3a'
export function pin(c:C,x:number,y:number,r:number,hot:boolean){
 c.save();c.translate(x,y);c.scale(r,r)
 c.shadowColor='#1d261f87';c.shadowBlur=3
 line(c,hot?white:ink,4,0,-1,0,-49)
 patch(c,hot?'#ffbd58':'#b13f1f',1,-50,34,-41,26,-33,34,-25,1,-31)
 oval(c,hot?'#141e18':ink,0,0,9,9);oval(c,white,0,0,5,5)
 c.restore()
}
export function plan(c:C,s:Night){
 const {p,marks}=s,r=profile(p)
 c.save()
 c.fillStyle='#14211d4d';c.fillRect(0,96,1280,502)
 c.shadowColor='#28190d';c.shadowBlur=27
 c.fillStyle=grad(c,129,408,'#f3dea7','#f4e6c0','#d6b985')
 c.beginPath();c.roundRect(120,129,1040,402,6);c.fill()
 c.shadowBlur=0
 c.save();c.globalAlpha=.115;c.clip()
 engraving(c,s.time);c.restore()
 c.strokeStyle='#977245';c.lineWidth=1.5;c.strokeRect(134,143,1012,374)
 for(let i=0;i<13;i++)line(c,'#7942171e',1,158,176+25*i,1122,176+25*i)
 for(let i=0;i<25;i++)line(c,'#7942171e',1,187+i*37.75,163,187+i*37.75,493)
 c.beginPath()
 r.forEach((y,i)=>c.lineTo(profX(p,i),y))
 c.strokeStyle=ink;c.lineWidth=5;c.lineJoin='round';c.stroke()
 c.lineTo(1093,491);c.lineTo(187,491);c.closePath()
 c.fillStyle=grad(c,206,274,'#336b6261','#78946c37');c.fill()
 marks.forEach((m,j)=>{
   const t=fade((s.age-(s.markedAt[j]??-1))/.38),home=980+50*j
   pin(c,home+(profX(p,m)-home)*t,213+(at(r,m)-213)*t-49*Math.sin(t*Math.PI),.83+.17*t,false)
 })
 for(let j=marks.length;j<grades[p.leg].length;j++)pin(c,980+50*j,213,.83,false)
 if(s.hover>0&&s.hover<lengths[p.leg]){
   const x=profX(p,s.hover),y=at(r,s.hover)
   c.strokeStyle='#944128';c.lineWidth=2;c.beginPath();c.arc(x,y,15,0,Math.PI*2);c.stroke()
 }
 c.restore()
}
// A compact strip relates the pilot's own marks to the arriving waves.
// A crest is revealed only as the bow reaches it.
export function logline(c:C,p:Hull,marks:number[],x:number,y:number,w:number){
 if(comparing(p)){
   const appear=fade((p.z-grades[p.leg].at(-1)!-24)/1.7)
   // One scale, two lengths, the same vertical change. The chosen course
   // has a solid end mark. These are retrospective marks, never buttons.
   c.save();c.globalAlpha*=appear;c.translate(x,y)
   c.fillStyle='#112522ee';c.beginPath();c.roundRect(-33,-33,w+66,116,9);c.fill()
   const a=65,b=w-5,mid=(a+b)/2
   line(c,'#c6d8c39c',1.6,a,-18,a,31)
   line(c,'#c6d8c39c',1.6,a,31,b,31)
   line(c,'#c6d8c39c',1.6,a-6,-18,a+6,-18)
   c.font='600 22px Manrope,sans-serif';c.fillStyle=white;c.textAlign='center'
   c.fillText('22 см',15,14)
   for(const [k,end] of [[20,mid],[40,b]]){
     const own=!!p.rough===(k===20)
     const color=own?'#ffd176':'#d0e9e1'
     line(c,color,own?4.3:2.5,a,-18,end,31)
     oval(c,color,end,31,own?6:4,own?6:4)
     c.fillStyle=color;c.fillText(k+' м',end,64)
   }
   c.restore()
   return
 }
 const r=profile(p),u=(i:number)=>x+i*w/lengths[p.leg],v=(i:number)=>y+(at(r,i)-214)/4.5
 c.save()
 c.globalAlpha*=fade((grades[p.leg].at(-1)!+24-p.z)/1.4)
 c.fillStyle='#162320da';c.beginPath();c.roundRect(x-18,y-27,w+36,101,9);c.fill()
 c.beginPath()
 r.forEach((_,i)=>c.lineTo(u(i),v(i)))
 c.strokeStyle='#fae5b4';c.lineWidth=2.1;c.stroke()
 for(const m of marks)pin(c,u(m),v(m),.48,true)
 const z=clamp(p.z+10,0,lengths[p.leg])
 for(const e of grades[p.leg])if(e<=z){
   const ok=marks.some(m=>Math.abs(e-m)<(e===grades[p.leg].at(-1)?19:10))
   oval(c,ok?'#93e2c1':'#f69662',u(e),v(e),5,5)
 }
 line(c,'#fffdeb',2,u(z),y-17,u(z),y+66)
 oval(c,'#fffdeb',u(z),v(z),5,5);c.restore()
}
