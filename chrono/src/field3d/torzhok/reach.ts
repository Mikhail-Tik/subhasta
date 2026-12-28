import * as T from 'three';
import type { skeleton } from '../courier/skins';

const a=new T.Vector3(), b=a.clone(), c=a.clone(), axis=a.clone(), tip=a.clone(), elbow=a.clone(), below=a.clone();
const from=a.clone(),to=a.clone();
const rot=new T.Quaternion(), local=rot.clone(), target=rot.clone();

// Solve the elbow in the vertical plane through the reaching hand. All
// measurements include the person's scale. Keep the original wrist roll.
export function reach(r: ReturnType<typeof skeleton>, side:'L'|'R', goal:T.Vector3, amount:number) {
  if(amount<=0)return;
  const shoulder=r.bones['upper'+side], arm=r.bones['arm'+side], palm=r.bones['hand'+side];
  shoulder.getWorldPosition(a);arm.getWorldPosition(b);palm.getWorldPosition(c);
  const l=a.distanceTo(b),m=b.distanceTo(c);
  axis.subVectors(goal,a);
  const d=T.MathUtils.clamp(axis.length(),Math.abs(l-m)+.01,l+m-.006);
  axis.normalize();
  tip.copy(a).addScaledVector(axis,d);
  below.set(0,-1,0).addScaledVector(axis,axis.y).normalize();
  const length=(l*l+d*d-m*m)/(2*d);
  elbow.copy(a).addScaledVector(axis,length).addScaledVector(below,Math.sqrt(Math.max(0,l*l-length*length)));
  function solve(joint:T.Bone,next:T.Bone,at:T.Vector3,end:T.Vector3){
    next.getWorldPosition(from).sub(at).normalize();
    to.copy(end).sub(at).normalize();
    rot.setFromUnitVectors(from,to);
    joint.parent!.getWorldQuaternion(local);
    target.copy(local).invert().multiply(rot).multiply(local).multiply(joint.quaternion);
    joint.quaternion.slerp(target,amount);
  }
  solve(shoulder,arm,a,elbow);
  arm.getWorldPosition(b);
  solve(arm,palm,b,tip);
}
