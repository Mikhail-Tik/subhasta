import * as T from 'three';
import { Batch, tint } from './forms';
import { hand, legOf, shoe } from '../room/figure';
import { plumeTexture } from './smoke';
import { ground } from './gathering';
import { coat, flesh } from './pockets';
import { ramp } from './moment';
import type { Walk } from './walk';

export function body(scene:T.Scene,camera:T.Camera){
  const root=new T.Group(),trunk=new Batch();
  trunk.oval([0,1.17,.114],[.236,.374,.167],coat,20);
  trunk.rod([0,.836,.088],[0,1.31,.113],.186,coat,.194,24);
  trunk.rod([0,.89,.089],[0,.942,.09],.195,tint(coat,.6),.194,22);
  for(let j=0;j<6;j++)trunk.oval([0,.934+.078*j,-.096],[.012,.012,.007],0x958269);
  const jacket=trunk.mesh(root,true);
  const head=new T.Mesh(new T.SphereGeometry(.124),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
  head.castShadow=true;root.add(head);
  const pairs=[-1,1].map(s=>{
    const trousers=new Batch(),sleeve=new Batch();
    trousers.add(legOf(s,'trousers',.94,.092,{k:1.18,seed:943,crease:.55}),0x344353);
    trousers.add(shoe(s*.097,s),0x312520);
    const leg=trousers.mesh(root,true);
    leg.geometry.translate(0,-.9,0);
    sleeve.rod([0,0,0],[0,-.29,0],.085,coat,.072,18);
    sleeve.oval([0,-.27,0],[.076,.084,.073],coat);
    sleeve.rod([0,-.26,0],[0,-.529,-.083],.072,coat,.058,18);
    sleeve.rod([0,-.52,-.081],[0,-.565,-.095],.059,tint(coat,.61),.052,18);
    const fingers=new Batch();
    for(const g of hand([0,0,0],s,.24))fingers.add(g,flesh);
    const arm=sleeve.mesh(root,true);
    const palm=fingers.mesh(arm,true);
    palm.position.set(0,-.565,-.095);
    return {leg,s,arm,palm};
  });
  scene.add(root);
  const mist=new T.Sprite(new T.SpriteMaterial({map:plumeTexture(),transparent:true,depthWrite:false,fog:false}));
  mist.renderOrder=7;camera.add(mist);
  return (w?:Walk)=>{
    root.visible=mist.visible=!!w;
    if(!w)return;
    const {x,z}=w.point,t=w.time,pace=Math.sin(w.distance*4.37)*(w.moving?1:0);
    root.position.set(x,ground(x,z),z);root.rotation.y=w.yaw;
    const low=w.low*.565+w.lean*.205;
    head.position.set(0,1.648-low,.067);
    jacket.position.y=-low;jacket.position.z=w.low*.16;
    pairs.forEach(({leg,s,arm,palm})=>{
      leg.position.set(0,.9-low,-.042+.17*w.low);
      leg.rotation.x=.24*s*pace+.52*w.low;
      leg.scale.y=1-.37*w.low;
      arm.visible=!w.item;
      arm.position.set(s*.23,1.33-low,-.026-.13*w.lean);
      palm.rotation.y=s*1.41*w.lean;
      arm.rotation.set(.1-.31*pace*s+1.306*w.lean+.51*w.low,0,s*.074);
    });
    const phase=t%4.17;
    mist.visible=!w.item&&phase<2.56;
    if(mist.visible){
      mist.position.set(.041+phase*.075,-.159+.081*phase,-.47-.36*phase);
      mist.scale.setScalar(.176+.279*phase);
      mist.material.opacity=.17*ramp(phase,.05,.565)*(1-ramp(phase,.65,2.56));
    }
  };
}
