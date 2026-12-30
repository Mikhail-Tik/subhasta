import * as T from 'three';
import mesh from '../lomonosov/live.bin?url&no-inline';
import skin from '../lomonosov/lab-colour-own.webp?url';
import { hand, sleeve } from './hands';
import { group, bench, brass, amber, V, UP } from './joinery';
import { lens } from './instruments';
import { clamp, ease } from './route';

// One right-handed pinch, mirrored for the handle in the other hand.
// The folded elbow bends separately, a little behind the fingers.
export async function gesture(p:T.Group){
 const [buf,map]=await Promise.all([fetch(mesh).then(r=>r.arrayBuffer()),new T.TextureLoader().loadAsync(skin)]);
 map.colorSpace=T.SRGBColorSpace;
 const glass=group(p);lens(glass);glass.rotation.z=-.75;
 const at=new V(.060,-.094,.026);
 const x=new V(-.65,-.76,0).normalize(),y=new V(0,0,1),z=x.clone().cross(y);
 const rest=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
 const along=new V(-.54,.74,-.40).normalize().applyQuaternion(rest);
 const point=group(p),a=bench(point);
 a.rod([0,.024,0],[0,.723,0],.00262,0x522511,.0056,20);
 a.rod([0,0,0],[0,.033,0],.0006,brass,.003,18);
 for(const h of [.031,.037,.499,.513,.657,.672,.708,.721])a.rod([0,h,0],[0,h+.0043,0],h>.43?.0067:.0037,h>.6?amber:brass);
 a.egg(0,.729,0,.006,.01,.006,brass);a.finish(.26);
 function make(sign:number){
   const base=group(p);base.scale.x=sign;
   const fingers=hand(buf,map,'R',true);
   const holder=new T.Scene(); const cloth=sleeve(holder,0x1f464a);
   const fold=(cloth.children[2] as T.Mesh).geometry;
   const pos=fold.getAttribute('position'),original=pos.array.slice();
   base.add(fingers.m,cloth);
   const grip=new V(),direction=new V(),elbow=new V();
   return (where:T.Vector3,axis:T.Vector3,sz:number,speed:number,t:number,on:boolean)=>{
     base.visible=on;
     if(!on)return;
     grip.copy(where);grip.x*=sign;
     direction.copy(axis);direction.x*=sign;
     const q=fingers.m.quaternion.setFromUnitVectors(along,direction).multiply(rest);
     q.premultiply(new T.Quaternion().setFromAxisAngle(direction,.12+.048*Math.sin(t*1.6)+speed*.098));
     fingers.m.position.copy(grip).sub(at.clone().applyQuaternion(q).multiplyScalar(sz));
     fingers.m.scale.setScalar(sz);fingers.flex(t,speed);
     cloth.position.copy(fingers.m.position);
     cloth.scale.set(sz*.83,sz,sz*.83);
     elbow.set(.53+.075*Math.sin(t*1.22-.48),-.66,1.45+.18*speed).normalize();
     cloth.quaternion.setFromUnitVectors(UP,elbow);
     const pull=Math.sin(t*1.2-.48)*.42+speed;
     for(let i=0;i<pos.count;i++){
       const u=original[3*i],v=original[3*i+1],w=original[3*i+2];
       const bend=ease((v-.204)/.255);
       const k=1+.17*Math.cos(v*172+Math.atan2(u,w)*1.6+pull*1.3)*Math.exp(-((v-.30)**2)/.006);
       pos.setXYZ(i,u*k-.029*bend,v,w*k+.03*bend);
     }
     pos.needsUpdate=true;
     fold.computeVertexNormals();
   };
 }
 const right=make(1),left=make(-1),grip=new V(),axis=new V();
 return (pt:T.Vector3,r:number,t:number,speed:number,d:number,on:boolean)=>{
   const size=clamp(d*.52,.038,.95);
   const reach=clamp(.572+.055*Math.sin(t*1.25)-pt.x*.26,.22,.94);
   axis.set(reach,-.493-.07*Math.cos(t*1.2)-pt.y*.39,.47+speed*.28).normalize();
   grip.copy(pt).addScaledVector(axis,.565*size);
   point.visible=on&&!r;
   point.position.copy(pt);point.scale.setScalar(size);point.quaternion.setFromUnitVectors(UP,axis);
   right(grip,axis,size,speed,t,point.visible);
   glass.visible=on&&r>0;
   const lh=new V(-.6816,-.7317,.053).normalize();
   glass.position.set(pt.x,pt.y,.0017);glass.scale.setScalar(r);
   const lower=glass.visible?glass.position.clone().addScaledVector(lh,2.38*r):new V(-.57+.011*Math.sin(t*1.01),-.365+.005*Math.sin(t*1.61),.014);
   left(lower,glass.visible?lh:new V(-.91,-.09,.49),glass.visible?r*6:.655,.11+.06*Math.sin(t*1.6),t+.8,on&&(r>0||d>1.27));
   if(!point.visible)grip.z=-1;
   return grip;
 };
}
