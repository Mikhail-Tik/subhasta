import * as T from 'three';
import mesh from '../lomonosov/live.bin?url&no-inline';
import skin from '../lomonosov/lab-colour-own.webp?url';
import { hand, sleeve } from './hands';
import { group, bench, brass, amber, V, UP } from './joinery';
import { lens } from './instruments';
import { clamp, ease } from './route';

// The cut and bend of a sleeve are fixed. Only the phase of the gathered
// fabric changes with the arm. Expand cos(a + phase) once per vertex.
export function elbowFold(g:T.BufferGeometry){
 const pos=g.getAttribute('position') as T.BufferAttribute;
 const normal=g.getAttribute('normal') as T.BufferAttribute;
 const vertices=pos.array,original=vertices.slice(),normals=normal.array;
 const index=g.getIndex()!.array;
 const wave=new Float64Array(pos.count*3);
 for(let i=0;i<vertices.length;i+=3){
   const y=original[i+1],angle=y*172+Math.atan2(original[i],original[i+2])*1.6;
   const amplitude=.17*Math.exp(-((y-.30)**2)/.006);
   wave[i]=amplitude*Math.cos(angle);
   wave[i+1]=amplitude*Math.sin(angle);
   wave[i+2]=ease((y-.204)/.255);
 }
 pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 return (phase:number)=>{
   const c=Math.cos(phase),s=Math.sin(phase);
   for(let i=0;i<vertices.length;i+=3){
     const k=1+c*wave[i]-s*wave[i+1];
     vertices[i]=original[i]*k-.029*wave[i+2];
     vertices[i+2]=original[i+2]*k+.03*wave[i+2];
   }
   // Area-weighted normals on the indexed cylinder, in its own packed
   // arrays. Keep both cap seams and the full original tessellation.
   normals.fill(0);
   for(let i=0;i<index.length;i+=3){
     const a=index[i]*3,b=index[i+1]*3,d=index[i+2]*3;
     const x=vertices[d]-vertices[b],y=vertices[d+1]-vertices[b+1],z=vertices[d+2]-vertices[b+2];
     const u=vertices[a]-vertices[b],v=vertices[a+1]-vertices[b+1],w=vertices[a+2]-vertices[b+2];
     const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
     normals[a]+=nx;normals[a+1]+=ny;normals[a+2]+=nz;
     normals[b]+=nx;normals[b+1]+=ny;normals[b+2]+=nz;
     normals[d]+=nx;normals[d+1]+=ny;normals[d+2]+=nz;
   }
   for(let i=0;i<normals.length;i+=3){
     const x=normals[i],y=normals[i+1],z=normals[i+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1);
     normals[i]=x*k;normals[i+1]=y*k;normals[i+2]=z*k;
   }
   pos.needsUpdate=normal.needsUpdate=true;
 };
}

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
   const fold=elbowFold((cloth.children[2] as T.Mesh).geometry);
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
     fold(pull*1.3);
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
