import * as T from 'three';
import type { Walker } from './people';
import { grip } from './people';
import { Batch } from './work';
import { reach } from './reach';
import { ease, track } from './route';
import type { Reaction } from './news';

// A point given in the bind pose follows its joint even when a parent
// changes scale. Use this for the brim of the cap and the ends of tools.
export function carried(r:Walker, name:string) {
  const arm=(r.man.getObjectByName('Boots') as T.SkinnedMesh).skeleton;
  const joint=r.bones[name], bind=arm.boneInverses[arm.bones.indexOf(joint)];
  return (v:T.Vector3,x:number,y:number,z:number)=>joint.localToWorld(v.set(x,y,z).applyMatrix4(bind));
}
// reach() aims the wrist. Match the metacarpals to a fixed object as
// well, compensating for a rolled wrist and the actor's individual scale.
export function grasp(r:Walker,side:'L'|'R'){
  const palm=carried(r,'hand'+side),tip=new T.Vector3(),aim=tip.clone(),anchor=tip.clone();
  const start=new T.Quaternion(),elbow=new T.Quaternion();
  const hand=r.bones['hand'+side],sign=side==='L'?1:-1;
  return (point:T.Vector3,amount:number,close:number)=>{
    if(amount<=0)return;
    grip(r,side,close);
    aim.copy(point);
    const shoulder=r.bones['upper'+side],arm=r.bones['arm'+side];
    start.copy(shoulder.quaternion);elbow.copy(arm.quaternion);
    for(let i=0;i<3;i++){
      reach(r,side,aim,1);
      palm(tip,.206*sign,.718,.012);
      hand.getWorldPosition(anchor);
      aim.subVectors(anchor,tip).add(point);
    }
    shoulder.quaternion.slerp(start,1-amount);
    arm.quaternion.slerp(elbow,1-amount);
  };
}
export function takeOff(parent:T.Object3D,r:Walker){
  const b=new Batch(),head=carried(r,'skull'),hand=carried(r,'handL');
  const profile=[[.104,-.021],[.108,.009],[.103,.036],[.095,.052],[.072,.067],[.037,.078],[0,.081]];
  b.add(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),48).scale(1,1,1.124),0x3a322a);
  for(let j=0;j<10;j++){
    const g=new T.TorusGeometry(.101+.002*Math.sin(j*.37),.008,6,51).rotateX(Math.PI/2).scale(1,1,1.146);
    b.add(g,j%3?0x292224:0x352a25,[0,-.029+j*.0043,0]);
  }
  b.oval([0,-.009,0],[.107,.014,.119],0x211815);
  const hat=b.finish(parent,undefined,false),q=new T.Quaternion(),v=new T.Vector3(),goal=v.clone();
  const base=(r.man.getObjectByName('Boots') as T.SkinnedMesh).skeleton;
  const bind=base.boneInverses[base.bones.indexOf(r.bones.skull)];
  const matrix=new T.Matrix4();
  const brim=hat.geometry.attributes.position,uncurled=brim.array.slice();
  const pinch=grasp(r,'L'),turn=new T.Quaternion(),palm=v.clone();
  let pressure=0;
  return (news:Reaction,t:number)=>{
    const elapsed=Math.min(news.grief,(34.67-t)*1.463);
    const take=ease(.19,1.04,elapsed),away=ease(1.09,1.41,elapsed);
    const tilt=ease(1.12,1.97,elapsed),lower=ease(1.51,2.68,elapsed);
    const press=ease(.96,1.21,elapsed)-.47*ease(1.54,2.66,elapsed);
    const forward=ease(1.08,1.71,elapsed);
    head(hat.position,0,1.72,.027);
    hat.quaternion.setFromRotationMatrix(matrix.multiplyMatrices(r.bones.skull.matrixWorld,bind).extractRotation(matrix));
    if(take>0){
      // Roll the front edge past the forehead, forward over the brow
      // before letting the weight of the elbow carry the cap to the coat.
      hat.position.add(v.set(.052*forward,.032*Math.sin(Math.PI*tilt),.21*forward).applyQuaternion(r.man.quaternion));
      hat.position.lerp(r.man.localToWorld(v.set(.132,1.186,.238)),lower);
      q.copy(r.man.quaternion).multiply(turn.setFromEuler(new T.Euler(.29*tilt-1.523*lower,.16*lower,-.26*tilt)));
      hat.quaternion.slerp(q,tilt);
      const anchor=v.set(.073-.014*press,.005,.079).applyQuaternion(hat.quaternion);
      goal.copy(hat.position).add(anchor);
      r.turn('handL',-.16+.21*take-.38*lower,-.3+.34*take,-.196*tilt);
      pinch(goal,take,.67-.54*take+.69*press);
      hand(palm,.206,.718,.012);
      hat.position.lerp(palm.sub(anchor),away);
    }
    if(pressure!==press){
      for(let i=0;i<brim.count;i++){
        const x=uncurled[3*i],y=uncurled[3*i+1],z=uncurled[3*i+2];
        const k=press*Math.exp(-(((x-.078)/.052)**2+((z-.081)/.055)**2));
        brim.setXYZ(i,x-.014*k,y+.007*k*Math.cos(96*x),z-.009*k);
      }
      brim.needsUpdate=true;
      pressure=press;
    }
    return take;
  };
}

export function signOfCross(master:Walker,news:Reaction,t:number,v:T.Vector3) {
  const d=news.grief;
  const weight=(ease(.52,1.29,d)-ease(3.75,4.68,d))*(1-ease(34,35,t));
  if(weight<=0)return;
  const y=track(d,[[1.18,1.592],[1.46,1.592],[2.146,1.076],[2.27,1.076],[2.76,1.36],[3.44,1.36],[3.93,1.21]]);
  const x=track(d,[[1,0],[2.23,0],[2.73,-.188],[2.86,-.188],[3.42,.127],[3.58,.127],[4.21,-.04]]);
  reach(master,'R',master.man.localToWorld(v.set(x-.036,y-.069,.207)),weight);
}
