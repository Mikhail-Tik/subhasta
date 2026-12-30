import { ease, route, sight, stop, track } from './route';

// Free space for a pair of shoulders on the same floor plan as the ride.
// Keep the trough, the cart shafts and the wheel by the smith clear.
const clearances=[
  [-9.5,3.5,1.52,1.55],[-7.33,-2.05,2.08,1.1],[-7.71,-1.34,.66,.67],
  [2.82,-4.13,1.36,1.58],[5.15,3.32,2.54,1.32],[4,5.88,2.35,1.87],
  [8.59,4.96,1.09,2.11],[0,-4.8,1.75,1.53],
];
export function yardLimit(t:number){
  const {x,z,yaw}=route(t);
  const cx=Math.cos(yaw),sz=Math.sin(yaw);
  const keeperX=track(t,[[31,-1.42],[38.1,-1.42],[42,.05],[45.6,.11]]);
  const keeperZ=track(t,[[31,-.93],[38.1,-.93],[42,-3.7],[45.6,-5.78]]);
  return (a:number,b:number)=>{
    if(a< -8.99||a>8.84||b< -4.8||b>12.2||a>7.94&&b<1.73)return false;
    if(clearances.some(([x,z,w,h])=>Math.abs(a-x)<w&&Math.abs(b-z)<h))return false;
    if(Math.hypot(a-keeperX,b-keeperZ)<.56)return false;
    if(t<=34.7&&Math.hypot(a+3.64,b-.51)<.57)return false;
    const dx=a-x,dz=b-z;
    return Math.abs(dx*cx-dz*sz)>.745||Math.abs(dx*sz+dz*cx)>1.67;
  };
}

export const arrows:Record<string,string>={
  KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',
  KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',
};
type Step={x:number;z:number};

// Space follows the actual clear path back. Trim a bend only if the
// whole chord remains clear, so the return cannot cut through the cart.
export class Stroll {
  x=0;z=0;
  keys=new Set<string>();
  active=false;
  returning=false;
  porch=false;
  phase=0;
  bob=0;
  private limit=yardLimit(stop);
  private trail:Step[]=[];
  start(t:number){
    if(!this.active){
      const p=sight(t);
      this.x=p.cx;this.z=p.cz;
      this.limit=yardLimit(t);
      this.trail=[{x:this.x,z:this.z}];
      this.active=true;
      this.porch=false;
    }
    this.returning=false;
  }
  resume(){
    this.keys.clear();
    this.returning=true;
  }
  private clear(from:Step){
    const a=this.x-from.x,b=this.z-from.z;
    const count=Math.ceil(Math.hypot(a,b)/.09);
    for(let i=1;i<count;i++)if(!this.limit(from.x+a*i/count,from.z+b*i/count))return false;
    return true;
  }
  go(dt:number,yaw:number){
    const keys=this.keys;
    const forward=Number(keys.has('forward'))-Number(keys.has('back'));
    const right=Number(keys.has('right'))-Number(keys.has('left'));
    const distance=Math.hypot(forward,right);
    if(this.porch||!this.active)return;
    const steps=Math.max(1,Math.ceil(dt/.044));
    const speed=(this.returning?1.85:1.51)*dt/steps;
    let travelled=0;
    for(let i=0;i<steps;i++){
      const oldX=this.x,oldZ=this.z;
      if(this.returning){
        const last=this.trail[this.trail.length-1];
        const diff=Math.hypot(this.x-last.x,this.z-last.z);
        const k=diff<.001?1:Math.min(1,speed/diff);
        this.x+=(last.x-this.x)*k;this.z+=(last.z-this.z)*k;
        if(k===1)this.trail.pop();
        if(!this.trail.length){this.active=this.returning=false;break;}
      }else if(distance){
        const x=this.x+(right*Math.cos(yaw)-forward*Math.sin(yaw))*speed/distance;
        const z=this.z-(right*Math.sin(yaw)+forward*Math.cos(yaw))*speed/distance;
        if(this.limit(x,this.z))this.x=x;
        if(this.limit(this.x,z))this.z=z;
        const last=this.trail[this.trail.length-1];
        if(Math.hypot(last.x-this.x,last.z-this.z)>.14){
          if(this.trail.length>1&&this.clear(this.trail[this.trail.length-2]))this.trail.pop();
          this.trail.push({x:this.x,z:this.z});
        }
        if(Math.abs(this.x)<.98&&this.z< -2.78){
          this.porch=true;
          this.keys.clear();
          break;
        }
      }
      travelled+=Math.hypot(this.x-oldX,this.z-oldZ);
    }
    this.phase+=travelled*5.04;
    const goal=travelled>.001?.025*Math.sin(this.phase*2):0;
    this.bob+=(goal-this.bob)*(1-Math.exp(-dt*18));
  }
  place(t:number){
    if(!this.active)return;
    const p=sight(t);
    if(this.porch&&t>=47.5){
      this.active=this.porch=false;
      return;
    }
    const blend=this.porch?ease(45.51,47.5,t):0;
    return {x:(this.x-p.cx)*(1-blend),z:(this.z-p.cz)*(1-blend),bob:this.bob*(1-blend)};
  }
}
