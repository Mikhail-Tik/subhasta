import * as THREE from 'three';
import { smooth } from '../wind';
import { beat, reunion } from './shoal';
import type { Point } from './batch';

const {sin,cos,abs,sqrt}=Math;
const v=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
// A palm points along local -Y in the rest pose.
const roles=new Set(['little-son','grandfather','listener','father','sister','neighbour','guest','aunt','young']);

// Author wrist paths in the wearer's own (1.70 m) coordinates. Positive
// x is the wearer's right. The pole gives the elbow a side of the bend.
// Blend the directions as well as the points, so a palm never flips.
type Goal={reach:THREE.Vector3;hand:THREE.Vector3;pole:THREE.Vector3;shrug:number;curl:number};
function target(id:string,k:number,t:number,clock:number,bank:boolean,phase:number,goal:Goal,point:THREE.Vector3) {
  const elapsed=t<0?clock:t;
  const wave=sin(elapsed*.97+phase), slow=cos(.571*elapsed+phase);
  const reach=goal.reach.set(k*(.193+.017*slow),.846+.012*wave,-.12+.041*wave);
  const hand=goal.hand.set(-k*.16,-1,-.12);
  const pole=goal.pole.set(k*.64,-.86,.53);
  let shrug=.009*sin(clock*1.49+phase),curl=.08;
  function to(amount:number,x:number,y:number,z:number,hx:number,hy:number,hz:number,grasp=.15){
    if(amount===0)return;
    reach.lerp(point.set(x,y,z),amount);
    hand.lerp(point.set(hx,hy,hz),amount);
    curl+=(grasp-curl)*amount;
  }
  if(id==='little-son'){
    const c=reunion(t,bank);
    const shiver=beat(t,44.35,45.67,48.2,49.22);
    const balance=bank?beat(t,47.58,49.29,54.3,55.56):0;
    const fold=bank?beat(t,54.34+(k<0?.25:0),55.67,57.42,58.21+(k>0?.44:0)):0;
    const wipe=bank&&k>0?beat(t,50.39,51.28,51.75,52.72):0;
    const dry=bank?smooth(k>0?61.95:62.37,63.71,t):0;
    const across=beat(t,51.29,51.92,52.1,52.52);
    const tap=sin(c.stride+.71*k);
    const cold=sin(27.3*t+.83*k)*sin(t*3.85);
    shrug+=shiver*(.041+.016*cold)+c.lift+.018*fold+.015*balance;
    reach.z+=c.walk*k*.135*tap;
    reach.y+=c.walk*(.062+.028*abs(tap));
    to(shiver,k*.233,1.014+.023*cold,-.245,-k*.3,-.67,-.46);
    to(balance,k*(.485+.094*cos(.6*t+1.32*k)),1.044+.09*wave+.064*k*tap,-.245-.067*k*tap,
      k*.88,-.42+.24*tap,-.4);
    to(wipe,.092-.194*across,1.493+.074*across,-.208+.054*across,-.67,.78-.81*across,.26);
    to(fold,-k*.116,1.206+.059*k-.018*wave,-.192+.019*k,-k,.49,.47,.34);
    const gather=bank?beat(t,61.64,62.55,63.06,63.67):0;
    to(gather,k*.251,1.063,-.379,-k*.42,.23,-.8,.23);
    const draw=c.gather;
    to(dry,k*((k>0?.166:.153)+.004*c.breath-.031*draw),1.271+.011*k+.11*draw,-.227+.002*draw,
      -.665*k,.729,-.14,.23+.54*smooth(63.28,64.32,t-.092*k));
    pole.set(k*(.39+.71*balance+.15*fold-.28*dry),-1.12,.64-.76*fold-1.29*dry-.37*wipe);
  }else if(id==='grandfather'){
    const eye=k<0?beat(t,51.38,52.39,53.54,55.14):0;
    const wipe=beat(t,52.4,53.46,54.06,54.71);
    const heart=k>0?1-beat(t,39.16,40.7,52.1,57.2):0;
    to(heart,.075+.016*slow,1.172+.037*wave,-.18,-.47,1,.34);
    to(eye,.074-.154*wipe,1.489+.054*wipe,-.181,-.44,.81,.38);
    to(k>0?beat(t,50.71,51.51,52.71,54.46):0,.328,1.008,-.359,.73,-.2,-.26);
    shrug+=.054*beat(t,50.96,51.53,51.87,52.79);
  }else if(id==='listener'){
    // She catches one wet cuff in the other hand and works the water out.
    const wring=beat(t,46,49.16,59.34,61.71)+beat(t,15,17.5,25.5,28.41);
    const twist=sin(t*3.24)*cos(t*1.13);
    to(wring,k*.078,1.142+k*.018+.036*wave,-.286+.026*k*twist,-k,.36*k*twist,.26,.55+.27*twist);
    to(k<0?beat(t,32.6,34.13,35.27,36.74):0,-.095,1.31,-.207,.32,1,.38);
  }else if(id==='sister'){
    const tuck=beat(t,46.8,50.4,54.21,56.8);
    to(k>0?tuck:.67*tuck,k*.083,1.261+.039*k+.024*wave,-.192,-k*.57,.81,.36,.4);
    to(k<0?beat(t,53.49,54.15,54.95,55.92):0,-.124,1.421,-.134,.61,.61,.341);
  }else if(id==='neighbour'){
    const lean=beat(t,50.18,52.9,55.31,57.72);
    to(lean,k*.343,1.187-.055*k,-.228,.24*k,.28,-.81);
  }else if(id==='father'){
    to(.66+.27*wave,k*.391,1.193+.031*slow,-.224,k*.82,-.17,-.62);
  }else if(id==='aunt'){
    to(.84+.1*slow,-k*.071,1.158+k*.071+.046*wave,-.19+.021*k,-k,.36,.4,.41);
  }else if(id==='guest'){
    const cross=k>0?beat(t,51.36,53.57,56.1,57.66):0;
    const lower=beat(t,53.84,54.66,55.24,55.83);
    const side=beat(t,54.95,55.4,55.45,56.11)-beat(t,55.56,56.03,56.42,57.41);
    to(cross,.019+.141*side,1.507-.435*lower-.32*abs(side),-.197,-.064,.94,.41,.39);
  }else{
    to(k<0?.54+.3*wave:.2,k*.37,1.14,-.301,-.44*k,.42,-.771);
  }
  hand.normalize();goal.shrug=shrug;goal.curl=curl;
  return goal;
}

type Driver=(t:number,clock:number,bank:boolean)=>void;
export class Sleeves {
  readonly matrices:THREE.Matrix4[]=[];
  readonly fingers:THREE.Vector4[]=[];
  private readonly drivers:Driver[]=[];
  update(t:number,clock:number,bank:boolean){for(const drive of this.drivers)drive(t,clock,bank);}
  moves(id:string){return roles.has(id);}
  bind(id:string,k:number,phase:number,frame:THREE.Matrix4,points:Point[],palm:THREE.Quaternion){
    const index=this.matrices.length;
    const [a,b,c]=points.map(p=>v(...p)) as [THREE.Vector3,THREE.Vector3,THREE.Vector3];
    const upper=b.clone().sub(a).normalize(),lower=c.clone().sub(b).normalize();
    const inverse=frame.clone().invert(),rotation=palm.clone().invert();
    const lengths=[a.distanceTo(b),b.distanceTo(c)];
    const joints=[new THREE.Matrix4(),new THREE.Matrix4(),new THREE.Matrix4()];
    const bend=new THREE.Vector4();
    this.matrices.push(...joints);this.fingers.push(bend);
    // Reuse each arm's workspace between frames. The delayed grip may
    // reuse the goal only after all three matrices have been written.
    const goal:Goal={reach:v(0,0,0),hand:v(0,0,0),pole:v(0,0,0),shrug:0,curl:0};
    const point=v(0,0,0),anchor=v(0,0,0),elbow=v(0,0,0),wrist=v(0,0,0);
    const shoulder=v(0,0,0),axis=v(0,0,0),side=v(0,0,0),normal=v(0,0,0);
    const q=new THREE.Quaternion(),roll=new THREE.Quaternion(),basis=new THREE.Matrix4();
    const bind=(m:THREE.Matrix4,rotation:THREE.Quaternion,start:THREE.Vector3,end:THREE.Vector3)=>{
      m.makeRotationFromQuaternion(rotation).setPosition(anchor.copy(end).sub(point.copy(start).applyQuaternion(rotation)));
      m.premultiply(frame).multiply(inverse);
    };
    this.drivers.push((t,clock,bank)=>{
      const now=target(id,k,t,clock,bank,phase,goal,point);
      shoulder.copy(a).add(point.set(.003*k,now.shrug,.006*cos(clock+phase)));
      axis.copy(now.reach).sub(shoulder);
      const span=Math.min(lengths[0]!+lengths[1]!-.003,Math.max(.099,axis.length()));
      axis.normalize();
      const d=(span*span+lengths[0]!**2-lengths[1]!**2)/(2*span);
      const offset=now.pole.addScaledVector(axis,-now.pole.dot(axis)).normalize();
      elbow.copy(shoulder).addScaledVector(axis,d).addScaledVector(offset,sqrt(Math.max(0,lengths[0]!**2-d*d)));
      wrist.copy(shoulder).addScaledVector(axis,span);
      bind(joints[0]!,q.setFromUnitVectors(upper,point.copy(elbow).sub(shoulder).normalize()),a,shoulder);
      bind(joints[1]!,q.setFromUnitVectors(lower,point.copy(wrist).sub(elbow).normalize()),b,elbow);
      // Resolve palm roll about the bend, including the instant the fingers point up.
      side.set(1,0,0).applyQuaternion(q);
      const across=side.addScaledVector(now.hand,-side.dot(now.hand)).normalize();
      const back=normal.copy(across).cross(now.hand).negate();
      q.setFromRotationMatrix(basis.makeBasis(across,now.hand.negate(),back));
      const turn=id==='little-son'&&bank?smooth(61.86,63.51,t):0;
      if(turn){
        // The back of the hand faces the parent. Fold the fingers
        // away from the eye over the inner edge of the cloth.
        const edge=side.set(.781,0,-.624*k);
        edge.addScaledVector(now.hand,-edge.dot(now.hand)).normalize();
        const width=normal.copy(edge).cross(now.hand);
        q.slerp(roll.setFromRotationMatrix(basis.makeBasis(edge,now.hand,width)),turn);
      }
      bind(joints[2]!,q.multiply(rotation),c,wrist);
      // Finger flexion follows the wrist and closes on the edge of the linen.
      const grip=target(id,k,t-.118,clock-.118,bank,phase,goal,point).curl;
      const closed=turn*smooth(63.34,63.91,t+.067*k);
      bend.set(k*grip*(1-closed),closed,0,0);
    });
    return index;
  }
}

export function sleeveShader(count:number){
  return `
    uniform mat4 arms[${Math.max(3,count)}];
    uniform vec4 flex[${Math.max(1,count/3)}];
    mat4 armPose(){
      int j=int(joint.x+.5);
      return (arms[j]*(1.-joint.z)+arms[j+1]*joint.z)*(1.-joint.w)+arms[j+2]*joint.w;
    }
  `;
}
