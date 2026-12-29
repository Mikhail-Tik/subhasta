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
  return (news:Reaction,t:number)=>{
    const elapsed=news.grief, lower=ease(1.44,2.54,elapsed),take=ease(.18,1.04,elapsed)*(1-ease(32.07,33.97,t));
    const lift=ease(1.05,1.47,elapsed)*(1-ease(1.53,2.28,elapsed));
    const away=ease(1.02,1.14,elapsed)*(1-ease(32.8,33.31,t));
    const rise=lift*.152;
    const worn=head(v,0,1.686,.035);
    hat.position.copy(worn);
    hat.quaternion.setFromRotationMatrix(matrix.multiplyMatrices(r.bones.skull.matrixWorld,bind).extractRotation(matrix));
    if(take>0){
      head(goal,.154,1.619,.106);
      goal.y+=rise;
      goal.lerp(r.man.localToWorld(v.set(.142,1.215,.256)),lower);
      goal.z+=.206*lift;
      grip(r,'L',1-.44*take);
      reach(r,'L',goal,take);
      hand(goal,.204,.716,.01);
      goal.add(v.set(-.089+.054*lower,-.014-.065*lower,.017).applyQuaternion(r.man.quaternion));
      hat.position.lerp(goal,away);
      q.copy(r.man.quaternion);
      q.multiply(new T.Quaternion().setFromAxisAngle(v.set(1,0,0),-1.31*lower));
      hat.quaternion.slerp(q,away);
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
