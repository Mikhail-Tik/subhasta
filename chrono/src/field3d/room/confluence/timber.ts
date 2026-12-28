import * as THREE from 'three';
import { surface } from '../figure';
import { rng } from '../wind';
import { Batch, colour, tau } from './batch';

// Hewn post and half-lap, with crossed turns of bast and a wedge. All details
// of this marker are conjectural. Its location and note belong to the scene.
export function timber(b:Batch,x:number,z:number,yaw:number) {
  const r=rng(103), {sin,cos,abs}=Math;
  b.place(x,-.035,z,yaw);
  b.frame.multiply(new THREE.Matrix4().makeRotationZ(-.014));
  const origin=b.frame.clone();
  for(const arm of [false,true]){
    b.frame.copy(origin);
    if(arm) b.frame.multiply(new THREE.Matrix4().makeTranslation(.015,2.71,.053))
      .multiply(new THREE.Matrix4().makeRotationZ(1.55));
    const a=arm?-.756:-.15, length=arm?1.52:3.66, width=arm?.089:.099;
    const hewn=(t:number,v:number):[number,number,number]=>{
      const q=t*tau, y=a+v*length;
      const w=width*(1.01-.068*v)+.003*sin(7*y+q)+.002*sin(29*y+3*q);
      const edge=(u:number)=>Math.sign(u)*Math.pow(abs(u),.36);
      const notch=arm && abs(y)<.113 ? -.043 : 0;
      return [edge(cos(q))*w,y+.008*sin(2*q+1.2)+.004*cos(4*q),edge(sin(q))*w+notch];
    };
    b.add(surface(20,arm?26:42,hewn,(u,v)=>.74+.18*sin(121*u+v)+.18*r()+.06*sin(72*v+13*u)),0x92603b);
    for(const v of [0,1]) b.add(surface(20,3,(t,f)=>{
      const [px,py,pz]=hewn(t,v);return [px*f,py,pz*f];
    },(_,f)=>.83+.13*cos(f*21)),0xa9744a);
    for(let j=0;j<(arm?38:72);j++){
      const u=.253+(r()-.5)*.29,v=r()*.92;
      const point=hewn(u,v), q=hewn(u+.005*r(),v+.013+r()*.057);
      b.rod(point,q,.001+r()*.004,.0003,r()<.55?0x432d20:0xc39256,3);
    }
  }
  b.frame.copy(origin);
  for(const k of [-1,1]) for(let j=0;j<3;j++){
    const cord=new THREE.TorusGeometry(.166+j*.005,.009,5,22)
      .scale(1.09,.893,1).rotateX(Math.PI/2).rotateZ(.78*k)
      .translate(.013*j,2.697+.017*j,.021);
    b.add(cord,colour(0xb88a57,.7+.31*r()));
  }
  b.oval([.136,2.585,.112],[.039,.034,.032],0x755131);
  b.rod([.136,2.585,.112],[.145,2.411,.129],.011,.006,0xa77949);
  b.box(.125,.11,.025,.049,.31,.13,0x654831,0,.17);
  for(let j=0;j<27;j++){
    const a=tau*r(), d=.14+r()*.158;
    b.oval([cos(a)*d,.049,sin(a)*d],[.06+r()*.081,r()*.074+.025,.089],colour(0x604935,.61+r()*.4),0,a,5);
  }
  b.place(0,0,0);
}
