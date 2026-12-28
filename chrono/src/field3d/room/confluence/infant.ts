import * as THREE from 'three';
import { surface } from '../figure';
import { smooth } from '../wind';
import { Batch, colour, tau } from './batch';

const {sin,cos,exp,sqrt,abs}=Math;
const bulb=(x:number,w:number)=>exp(-((x/w)**2));

/** A baby's cranium accounts for most of its head. Keep the tip of the nose,
 * lips, chubby cheeks and tiny chin continuous with the skin, below the brow.
 * Co-ordinates here are in metres, looking down -Z. */
export function littleOne(b:Batch,seed:number){
  const pose=b.frame.clone(),role=b.fabric,fold=b.fold;
  const linen=colour(0xd9c8ad).lerp(colour(0xc7ab83),.5+.39*sin(seed));
  b.frame.multiply(new THREE.Matrix4().makeTranslation(.005,1.239,-.207)).multiply(new THREE.Matrix4().makeRotationZ(-.36));
  // A tucked envelope, with the ends overlapping across the chest.
  const wrap=(u:number,v:number,thick:number):[number,number,number]=>{
    const a=u*tau, w=(.089+.008*sin(5*v)+.003*sin(3*a+2*v)+.002*cos(6*a-2*v+seed)+thick)*
      smooth(0,.28,v)**.34*smooth(1,.77,v)**.38;
    return [v*.398-.171,w*cos(a)-.017*sin(3.14*v),w*.95*sin(a)];
  };
  b.add(surface(28,20,(u,v)=>wrap(u,v,0),(_,v)=>.81+.16*v),linen);
  for(const [j,start] of [.31,.5,.66].entries()){
    b.add(surface(22,8,(u,v)=>{
      const t=start+.21*v+.087*(j%2?1:-1)*cos(u*tau+.26)+.016*sin(2*u*tau+seed);
      return wrap(u,Math.min(.998,t),.002+.004*j+.004*sin(Math.PI*v)+.002*sin(.9+v*4+6*u));
    },(u,v)=>.82+.14*sin(v*2.64)+.068*cos(2*u*tau+v)+.08*smooth(.84,1,v)),linen);
  }
  b.oval([-.105,.046,.005],[.107,.082,.093],linen);
  b.frame.multiply(new THREE.Matrix4().makeTranslation(-.122,.059,-.049)).multiply(new THREE.Matrix4().makeRotationX(.37+.09*cos(seed)))
    .multiply(new THREE.Matrix4().makeRotationY(-.18+.16*sin(seed)));
  const skin=colour(0xe2b196).lerp(colour(0xd3a78c),.3+.3*cos(seed));
  const sx=.073+.0025*sin(seed), sy=.08+.002*sin(seed*.76);
  const cheek=(x:number,y:number)=>bulb(abs(x)-.032,.017)*bulb(y+.028,.018);
  function profile(x:number,y:number){
    const a=abs(x);
    const dome=.071*sqrt(Math.max(0,1-(x/sx)**2-(y/sy)**2));
    return -dome-.0075*cheek(x,y)-.005*bulb(x,.027)*bulb(y+.046,.023)
      +.0021*bulb(a-.024,.016)*bulb(y+.012,.007)
      -.0096*bulb(x,.0089)*bulb(y+.027,.0077)-.0037*bulb(x,.0064)*bulb(y+.019,.012)
      -.0021*bulb(x,.012)*bulb(y+.043,.006);
  }
  function skull(u:number,v:number){
    const a=tau*u, t=Math.PI*(v-.5), x=sx*sin(a)*cos(t), y=sy*sin(t);
    return [x,y,cos(a)>0?profile(x,y):-.079*cos(a)*cos(t)] as [number,number,number];
  }
  b.add(surface(66,52,skull,(u,v)=>{
    const [x,y]=skull(u,v),flush=cheek(x,y);
    return [1+.034*flush,.985-.17*flush,1-.098*flush];
  }),skin);
  for(const k of [-1,1]){
    b.oval([k*.061,-.017,.001],[.011,.015,.008],skin);
    // Rounded fold of the eyelid, a hairline shadow only along its middle.
    for(const seam of [false,true]){
      b.add(surface(16,5,(u,v)=>{
        const x=k*(.012+.024*u), w=sin(Math.PI*u), y=-.013-.003*w+.0017*u+w*(v-.14)*(seam?.00085:.0065);
        return [x,y,profile(x,y)-.00034-w*(seam?.00193:.0023*sin(.37+2.6*v))];
      },(_u,v)=>.84+.14*v,{open:true}),seam?0xa26350:skin);
    }
    // A sliver of dark iris between the lids as the baby stirs.
    b.add(surface(14,4,(u,v)=>{
      const x=k*(.015+.018*u),w=sin(Math.PI*u),y=-.0138-.0018*w+.001*u-v*w*.0024;
      return [x,y,profile(x,y)-.0004-w*.00145];
    },(u)=>.55+.65*Math.abs(u-.54),{open:true}),0x774934);
    b.oval([k*.0047,-.0307,profile(k*.0047,-.0307)-.0001],[.00145,.00083,.0005],0x965b4c);
  }
  for(const k of [-1,1]){
    b.add(surface(18,6,(u,v)=>{
      const x=(u-.5)*.025, w=sin(Math.PI*u);
      const y=-.043-.0011*w+k*v*w*(k<0?.0034:.0021+.0013*bulb(abs(x)-.003,.002));
      return [x,y,profile(x,y)-.00012-w*.0018*sin(v*2.91)];
    },(_u,v)=>.66+.34*sin(v*2.37),{open:true}),k>0?0xcb7968:0xd88a76);
  }
  for(let i=0;i<46;i++){
    const s=sin(i*41+seed),y0=.063+.004*cos(seed+i);
    b.add(surface(1,6,(u,v)=>{
      const y=y0-.009*v+.004*v*s,x=(.026+.01*v)*s+.008*v*v+u*.00056;
      return [x,y,profile(x,y)-.0004];
    },undefined,{open:true}),0xaf8062);
  }
  // The inner edge cradles the cheeks, leaving the nose and mouth uncovered.
  b.add(surface(48,14,(u,v)=>{
    const a=tau*u,t=v*2.13,edge=.036*sin(a)-.006*sin(3*a)-.016;
    return [(.072+.003*cos(5*a+seed))*cos(a)*cos(t*.68),.084*sin(a)*cos(t*.68),
      -.041+edge+.169*v-.004*sin(6*a+v*4)];
  },(u,v)=>.9+.06*sin(4*tau*u+2*v)+.12*smooth(.13,0,v)),linen);
  b.add(surface(22,9,(u,v)=>{
    const x=(u-.5)*.155,y=-.055-.021*v+.032*(2*u-1)**2+.012*(u-.5);
    return [x,y,Math.min(profile(x,y)-.002,-.049+.011*v)-.009*sin(Math.PI*v)];
  },(_u,v)=>.82+.15*sin(v*3),{open:true}),linen);
  b.frame=pose;b.fabric=role;b.fold=fold;
}
