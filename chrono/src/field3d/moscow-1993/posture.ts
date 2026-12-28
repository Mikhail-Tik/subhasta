import * as T from 'three';
import { Batch, plain, type Point } from './forms';
import { ramp } from './moment';

// The waist and the shoulder girdle bend at different rates. Sleeves and
// trousers share a continuous set of weights through each elbow and knee.
export function posture(){
  const bones:T.Bone[]=[], ids:number[]=[], amounts:number[]=[];
  const batch=new Batch();
  function joint(parent:T.Bone|null,x:number,y:number,z=0){
    const b=new T.Bone();
    b.position.set(x,y,z);
    if(parent)parent.add(b);
    bones.push(b);return b;
  }
  const pelvis=joint(null,0,.9);
  const waist=joint(pelvis,0,.069);
  const chest=joint(waist,0,.206);
  const head=joint(chest,0,.324,-.017);
  const mouth=joint(head,0,.029);
  const eyes=joint(head,0,.083);
  const pairs=[-1,1].map(s=>{
    const arm=joint(chest,s*.19,.176);
    const fore=joint(arm,s*.035,-.266,.01);
    const thigh=joint(pelvis,s*.09,0);
    const shin=joint(thigh,-s*.005,-.415);
    const foot=joint(shin,-s*.006,-.409);
    return {arm,fore,thigh,shin,foot};
  });
  function part(g:T.BufferGeometry,c:number,b:T.Bone,other=b,blend?:(y:number,i:number)=>number,at:Point=[0,0,0]){
    const a=bones.indexOf(b), d=bones.indexOf(other), pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const r=blend?blend(pos.getY(i),i):0;
      ids.push(a,d,0,0);amounts.push(1-r,r,0,0);
    }
    batch.add(g,c,at);
  }
  function attach(parent:T.Object3D) {
    const g=batch.geometry();
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(amounts,4));
    const actor=new T.SkinnedMesh(g,plain);
    actor.add(pelvis); actor.bind(new T.Skeleton(bones));
    actor.boundingSphere=new T.Sphere(new T.Vector3(0,.93,0),1.26);
    actor.castShadow=actor.receiveShadow=true;
    parent.add(actor);
    return actor;
  }
  return {head, eyes, mouth, pelvis, waist, chest,pairs,part,attach,
    coat:(b:Batch)=>part(b.geometry(),0xffffff,waist,chest,y=>ramp(y,1.02,1.31))};
}
export type Rig=ReturnType<typeof posture>;
