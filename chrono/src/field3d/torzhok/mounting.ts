import * as T from 'three';
import type { Ride } from '../courier/ride';
import type { Grip } from '../courier/glove';
import type { skeleton } from '../courier/skins';
import { ease, track } from './route';
import { reach } from './reach';

// Stable contacts in the G-1 saddle frame. +Z is towards the croup.
// Times are on the road clock, excluding the two conversations.
export function loadSaddle(r:Ride,t:number){
  const rest=1-ease(80.38,81.49,t);
  // Three planted feet. The unloaded hock yields, leaving the toe down.
  r.lift+=.053*rest;
  r.roll-=.013*rest;
  r.feet[3].z+=.282*rest;
  r.feet[2].z-=.165*rest;
  r.feet[2].lift+=.39*rest;
  r.feet[2].y+=.019*rest;
  const weight=ease(75.69,76.38,t)-ease(77,78.22,t);
  r.roll+=.048*weight;
  r.lift-=.035*weight+.028*(ease(78.1,78.46,t)-ease(78.46,79.31,t));
  r.pitch+=.027*weight-.02*(ease(76.31,76.67,t)-ease(76.67,77.32,t));
  for(const [i,a,b,dist] of [[1,75.95,76.48,-.17],[2,76.49,76.96,-.15],[3,78.34,78.85,.116]]){
    const f=r.feet[i],u=ease(a,b,t),h=Math.sin(Math.PI*u);
    f.lift+=h*.76;
    f.z+=dist*u*(1-ease(80.53,81.45,t));
    f.y+=h*.111;
    f.x+=Math.sign(f.side)*.055*h;
  }
}

export function mountPose(t:number) {
  const x=track(t,[[73.6,-.74],[74.5,-.674],[75.2,-.593],[75.71,-.61],[76.47,-.38],[77.17,-.242],[78.31,-.011],[78.73,.021],[79.64,0]]);
  const y=track(t,[[73.6,0],[74.15,-.029],[74.84,.051],[75.41,.039],[75.78,-.069],[76.41,.716],[76.93,.887],[77.92,.827],[78.43,.635],[78.95,.715],[79.6,.668]]);
  const z=track(t,[[73.6,.165],[74.73,.102],[75.81,.067],[76.49,-.036],[77.39,-.094],[78.55,.028],[79.55,.008]]);
  const swing=track(t,[[75.75,-.818],[76.4,-.771],[77.04,-.595],[77.58,-.028],[78.06,.483],[78.53,.406],[79.16,.34]]);
  const heel=track(t,[[75.73,.085],[76.12,.19],[76.74,1.19],[77.31,1.812],[77.57,1.836],[77.83,1.77],[78.48,1.086],[79.04,.942]]);
  const back=track(t,[[75.75,.264],[76.35,.45],[76.95,.517],[77.55,.548],[78.1,.546],[78.73,.083],[79.22,.034]]);
  return {x,y,z,swing,heel,back};
}

export function mounting(rig:ReturnType<typeof skeleton>,body:T.Object3D){
  const v=new T.Vector3(), goal=v.clone(),hip=v.clone(),knee=v.clone(),axis=v.clone(),pole=v.clone();
  const left=new T.Matrix4(),right=left.clone(),m=left.clone(),inv=m.clone();
  const root=new T.Quaternion(),parent=root.clone(),q=root.clone();
  const bones=rig.bones;
  const shoe=(side:'L'|'R')=>{
    const chain=['thigh','shin','foot'].map(n=>bones[n+side]);
    const skin=(body.getObjectByName('Face') as T.SkinnedMesh).skeleton;
    const rest=chain.map(b=>skin.boneInverses[skin.bones.indexOf(b)].clone().invert());
    const p=rest.map(b=>new T.Vector3().setFromMatrixPosition(b));
    const a=p[0].distanceTo(p[1]),b=p[1].distanceTo(p[2]);
    const axes=[p[1].clone().sub(p[0]).normalize(),p[2].clone().sub(p[1]).normalize()];
    const order=[hip,knee,goal];
    return (amount:number,yaw:number,pitch:number)=>{
      chain[0].getWorldPosition(hip);
      axis.subVectors(goal,hip);
      const d=Math.max(.08,axis.length()),l=(a*a-b*b+d*d)/(2*d);
      axis.normalize();
      pole.addScaledVector(axis,-pole.dot(axis)).normalize();
      knee.copy(hip).addScaledVector(axis,l).addScaledVector(pole,Math.sqrt(Math.max(.0001,a*a-l*l)));
      // Keep the boot in the iron even at the bottom of the horse's step.
      // Retain the exported bone rolls, including the riding boot's toe.
      for(let i=0;i<3;i++){
        const bone=chain[i],j=order[i];
        bone.parent!.updateWorldMatrix(true,false);
        inv.copy(bone.parent!.matrixWorld).invert();
        if(i<2)q.setFromUnitVectors(axes[i],v.subVectors(order[i+1],j).normalize());
        else q.setFromEuler(new T.Euler(pitch,yaw,0,'YXZ'));
        m.makeRotationFromQuaternion(q).multiply(rest[i]).setPosition(j).premultiply(inv);
        bone.position.lerp(v.setFromMatrixPosition(m),amount);
        bone.quaternion.slerp(parent.setFromRotationMatrix(m.extractRotation(m)),amount);
      }
    };
  };
  const near=shoe('L'),far=shoe('R');
  function follow(hand:T.Bone,before:T.Matrix4,g:Grip){
    hand.updateWorldMatrix(true,false);
    m.multiplyMatrices(hand.matrixWorld,before);
    for(const p of [g.top,g.exit,g.palm])p.applyMatrix4(m);
  }
  return (t:number,horse:T.Object3D,grip:{left:Grip,right:Grip})=>{
    if(t<=73.22||t>=79.94)return;
    const f=ease(73.22,74.04,t)-ease(79.15,79.94,t);
    const h=horse.matrixWorld,pose=mountPose(t);
    for(const [joint,before] of [[bones.handL,left],[bones.handR,right]] as const){
      joint.updateWorldMatrix(true,false);
      before.copy(joint.matrixWorld).invert();
    }
    body.position.lerp(v.set(pose.x,pose.y,pose.z).applyMatrix4(h),f);
    const spin=track(t,[[73.6,-.82],[74.87,-1.21],[75.76,-1.08],[76.68,-.41],[77.36,-.25],[78.56,.044],[79.46,0]]);
    body.quaternion.slerp(root.setFromEuler(new T.Euler(0,Math.PI+spin,0)),f);
    const bend=track(t,[[73.6,.08],[74.81,.18],[75.74,.41],[76.46,.31],[77.42,.324],[78.58,.083],[79.13,.19],[79.81,0]]);
    for(const key of ['chest','spine'])bones[key].rotateX(.5*bend*f);
    const lift=ease(74.05,74.98,t);
    goal.set(track(t,[[74.05,-.634],[74.55,-.535],[75.17,-.335]]),.09+.852*lift,
      track(t,[[74.05,.055],[74.58,.164],[75.01,.034]])).applyMatrix4(h);
    pole.set(-.28,-.13,-1);
    near(f,Math.PI-.77+.92*lift,-.16*Math.sin(lift*Math.PI));
    goal.set(pose.swing,pose.heel,pose.back).applyMatrix4(h);
    pole.set(track(t,[[75.68,.88],[76.52,-.48],[77.45,-.967],[78.15,.92],[79.18,.31]]),
      -.27-.054*ease(76.26,77.19,t)+.038*ease(77.71,78.7,t),-.75);
    far(f,Math.PI+spin-.16,-.68*(ease(75.81,76.49,t)-ease(77.03,77.82,t)));
    const pull=ease(73.44,74.18,t)-ease(78.57,79.84,t);
    reach(rig,'L',goal.set(-.148,1.557,-.395).applyMatrix4(h),pull);
    reach(rig,'R',goal.set(-.174,1.482,.264).applyMatrix4(h),ease(74.14,74.97,t)-ease(76.55,77.29,t));
    bones.handL.rotateX(.49*pull);
    bones.handR.rotateX(.62*(ease(74.14,74.97,t)-ease(76.55,77.29,t)));
    follow(bones.handL,left,grip.left);
    follow(bones.handR,right,grip.right);
  };
}
