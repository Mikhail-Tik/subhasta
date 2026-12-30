import {type C,grad,line,patch} from './canvas'
import type {Pilot} from './pilot'
import {banks} from './land'
import {current,drops} from './current'
import {boat} from './boat'
export function river(){
 const shore=banks(),waves=current()
 return (c:C,p:Pilot,spare:number)=>{
   const pan=640-p.turn*125-p.v*10
   c.save();c.translate(0,Math.round(Math.sin(p.t*4)*(1+p.chop*5)))
   shore(c,pan,p.x,p.z,spare)
   waves(c,p,pan,spare)
   shore(c,pan,p.x,p.z,spare,true)
   c.restore()
   c.save();c.translate(640,420+Math.sin(p.t*4)*p.chop*3);c.rotate(p.heel);c.translate(-640,-420)
   boat(c,p);drops(c,p);c.restore()
   c.fillStyle=grad(c,590,130,'#1f120500','#1e100574');c.fillRect(0,590,1280,130)
 }
}
export function guide(c:C,t:number){
 const x=640+8*Math.sin(t*4)
 c.save();c.shadowColor='#181006';c.shadowBlur=4
 for(const s of [-1,1]){
    const a=x+s*(75+14*Math.sin(t*3))
    line(c,'#ffe6a3',3,x+s*20,526,a,526)
    patch(c,'#ffebb1',a+s*13,526,a-s*4,518,a,526,a-s*4,534)
 }
 c.beginPath();c.arc(x,526,10,0,6.29);c.fillStyle='#fff3d6';c.fill();c.restore()
}
