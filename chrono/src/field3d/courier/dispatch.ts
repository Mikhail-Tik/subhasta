import * as T from 'three';
import { Kit } from '../room/props';
import type { Grip } from './glove';
import { ease } from './way';
import { surfaceHeight } from './land';
import type { Ride } from './ride';

// A folded dispatch, not a facsimile. Neither a coat of arms, a signature
// nor a route is invented. The same paper changes hands at the last cart.
export function dispatch(scene:T.Scene){
  const b=new Kit();
  for(let i=0;i<5;i++)b.box(.222-i*.0008,.00156,.157, i%2?0xc3a778:0xd2bf99,[.00065*i,i*.00158-.0031,0],[0,.004*i,0]);
  const edge=0x917953, cord=0x826136;
  for(const side of [-1,1]){
    b.rod([side*.11,.0046,-.078],[.004,.0046,.026],.0017,edge);
    b.rod([side*.11,.0046,.078],[side*.061,.0046,.009],.0012,edge);
    b.rod([-.112,side*.0057,.009],[.113,side*.0057,.009],.0024,cord);
    b.rod([.005,side*.0057,-.08],[.005,side*.0057,.08],.0026,cord);
    b.rod([side*.112,.0057,.009],[side*.112,-.0057,.009],.0024,cord);
    b.rod([.005,.0057,side*.08],[.005,-.0057,side*.08],.0026,cord);
  }
  b.cyl(.018,.017,.004,0x792815,[.005,.008,.009],[0,.26,0],17);
  b.ring(.013,.0016,0x9c3c23,[.005,.010,.009],[Math.PI/2,0,0]);
  const paper=new T.Mesh(b.done(),new T.MeshStandardMaterial({vertexColors:true,roughness:.87}));
  paper.name='Донесение';
  paper.frustumCulled=false;
  scene.add(paper);
  const mark=new T.Vector3(),other=new T.Vector3(),edgeAt=new T.Vector3();
  function reach(r:Ride) {
    const t=r.delivery,k=ease(1.7,3.4,t);
    // Slide the glove clear of the short edge before lowering the arm.
    return mark.set(r.x+.453-.394*k-.11*ease(3.77,4.35,t),
      surfaceHeight(r.x,r.z)+1.41+.172*k-.047*ease(3.99,4.38,t),
      r.z+.117+.266*k-.116*ease(3.88,4.33,t));
  }
  return {
    reach, at:paper.position,
    show(t:number,grip:Grip,receiver:T.Vector3,warm:boolean) {
      paper.visible=warm||t>.64;
      if(!paper.visible)return;
      const k=ease(3.35,3.74,t), depart=ease(4.17,5.41,t);
      paper.rotation.set(.338-.54*depart,-.25*depart,-.05-.13*depart);
      // Bring the other corner over the supporting hand as the soldier
      // draws the fold in. The edge remains under his thumb throughout.
      // The glove holds the near corner, leaving the seal clear. Grip.palm is
      // measured between the fingers curled around a rein.
      edgeAt.set(.10125,.01465,.08102).applyQuaternion(paper.quaternion);
      paper.position.copy(grip.palm).add(edgeAt);
      edgeAt.set(.064-.113*depart,0,.05-.008*depart).applyQuaternion(paper.quaternion);
      paper.position.lerp(other.copy(receiver).sub(edgeAt),k);
      paper.position.y+=.003*k;
      paper.scale.setScalar(ease(.64,1.06,t));
    }
  };
}
