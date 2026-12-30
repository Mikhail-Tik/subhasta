import { PerspectiveCamera, Vector3 } from 'three';
import { treeSites } from './boughs';
import { byReach, column } from './formation';
import { surfaceHeight } from './land';
import { highObjects, smooth, type Ride, type Obstacle } from './ride';
import { supplies, railPosts } from './scenery';

const tall=byReach([...highObjects,...treeSites.map(([x,z,k,a]):Obstacle=>[x+a,z,.23*k,true])],5.4);
const nearby=byReach([...supplies,...railPosts],1);
const aim=new Vector3(), procession=column();

// The boom retracts before a roof, trunk or the well. The shot stays
// above a passing load. Both distances come from the current simulation,
// so the camera can be scrubbed in either direction.
export function shelter(camera:PerspectiveCamera,r:Ride){
  const eye=camera.position;
  const dx=eye.x-r.x,dz=eye.z-r.z;
  const length=Math.hypot(dx,dz);
  if(length<.48)return;
  let reach=length;
  const ux=dx/length,uz=dz/length;
  for (const o of tall(r.x)){
    const a=o[0]-r.x,b=o[1]-r.z,along=ux*a+uz*b;
    if(along<=0||along>length+o[2]+.6)continue;
    const across=ux*b-uz*a, rr=o[2]+.27;
    if(Math.abs(across)<rr+.34){
      const stop=along-Math.sqrt(Math.max(0,rr*rr-across*across));
      const weight=smooth((rr+.34-Math.abs(across))/.34);
      reach=Math.min(reach,length-weight*(length-Math.max(0,stop)));
    }
  }
  const x=r.x+reach*ux,z=r.z+reach*uz;
  let floor=surfaceHeight(x,z)+.42;
  const avoid=(list:readonly Obstacle[],h:number)=>{
    for(const [a,b,radius,high] of list){
      const d2=(a-x)**2+(b-z)**2;
      if(d2>(radius+.75)**2)continue;
      const top=surfaceHeight(a,b)+(high?h:1.18);
      floor=Math.max(floor,eye.y+(top-eye.y)*smooth((radius+.75-Math.sqrt(d2))/.55));
    }
  };
  avoid(r.obstacles,2.51);
  avoid(nearby(x),2.44);
  avoid(procession(r.columnTime,r.x,r.passage.motion),3.24);
  if(r.x>580)avoid(r.queue.discs,3.22);
  // The walking view at the well is already close. Only a boom forced
  // in by an obstacle needs to pass over the rider.
  const overHorse=smooth((length-reach)/.46)*smooth((2.14-reach)/.97);
  const y=Math.max(eye.y,floor,surfaceHeight(r.x,r.z)+3.16*overHorse);
  if(y===eye.y&&reach===length)return;
  camera.getWorldDirection(aim).multiplyScalar(length).add(eye);
  eye.set(x,y,z);
  camera.lookAt(aim);
}
