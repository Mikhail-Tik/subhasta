import * as T from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Ride } from '../courier/ride';
import type { Wardrobe } from '../courier/skins';
import { mount } from '../courier/horse';
import { LINEN } from '../courier/carving';
import { surfaceHeight } from '../courier/land';
import type { Air } from '../courier/air';
import { bay, croup } from './cloth';
import { steps } from './riding';
import { collar, kibitka, satchel, splashes } from './kibitka';
import { ease, mix } from './route';
import { roadHeight, progressOf } from './postroad';

export function draught(assets:Wardrobe,air:Air,shaft:boolean){
  const h=mount(air,{...assets,horse:clone(assets.horse) as T.Group});
  const r=new Ride([]),root=new T.Group();
  const g=h.mesh.geometry,k=g.attributes.kind,indices=g.index!;
  // G-1 builds bridle, girth, blanket and finally the cavalry saddle.
  // Stop the draft copies at the first vertex of the blanket.
  let blanket=0,i=0;
  while(blanket<k.count&&k.getX(blanket)!==LINEN)blanket++;
  while(i<indices.count&&indices.getX(i)<blanket)i++;
  g.setDrawRange(0,i-i%3);
  bay(h.mesh.material);
  croup(h.mesh);
  h.mesh.material.uniforms.fresh.value=shaft?.84:.039;
  collar(h.mesh,shaft);
  root.add(h.mesh);
  const bits=[new T.Vector3(),new T.Vector3()], breast=bits[0].clone(),runners=bits.map(b=>b.clone());
  const ground=surfaceHeight(r.x,0),x=shaft?0:1.017,step=shaft?1.748:1.812;
  return {
    root,bits,breast,runners,
    pose(t:number,clock:number,d:number,roadY:number,z:number){
      const go=ease(shaft?84.64:84.18,shaft?85.64:85.19,t);
      const advance=shaft?.075*go:-.188+.35*go+.053*go*Math.sin(d*.86);
      const turns=8+(d+advance)/step+(shaft?.42:.22);
      steps(r,turns,step,go);
      const time=clock+(shaft?0:1.86);
      r.turn=(.97*Math.cos(time*.38)-.38)*(1-go)+.296*Math.sin(time*1.17);
      r.hands=-.047+.031*Math.sin(time*2.09)+.031*go*Math.sin(turns*6.283);
      root.position.setScalar(0);root.rotation.y=0;
      const head=h.pose(time,r);
      const front=2.936+advance;
      root.rotation.y=Math.PI;
      root.position.set(x+r.x,roadHeight(z+front)-ground-roadY,front);
      root.updateMatrix();
      for(const [i,b] of bits.entries())b.set((1-2*i)*.075,1.447,-1.315).applyMatrix4(head).applyMatrix4(root.matrix);
      for(const [i,runner] of runners.entries()){
        runner.set((1-2*i)*.208,1.563,.418).applyMatrix4(h.mesh.matrix).applyMatrix4(root.matrix);
      }
      breast.set(0,1.244,-.631).applyMatrix4(h.mesh.matrix).applyMatrix4(root.matrix);
    }
  };
}

// The two ends of each line follow different skeletons. Sample parabolas
// in wagon space so the sag does not change when the driver turns.
export function leather(frame:T.Group,count=8,width=count===8?.009:.014) {
  const n=18;
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5,1,true),new T.MeshStandardMaterial({color:0x52321b,roughness:.94}),n*count);
  mesh.frustumCulled=false;frame.add(mesh);
  const old=new T.Vector3(),v=old.clone(),delta=v.clone(),m=new T.Matrix4();
  const axis=new T.Vector3(0,1,0),rot=new T.Quaternion(),size=v.clone();
  const set=(j:number,from:T.Vector3,to:T.Vector3,sag:number,spread=0)=>{
    const w=width;
    old.copy(from);
    for(let i=0;i<n;i++){
      const f=(i+1)/n,h=4*f*(1-f);
      v.lerpVectors(from,to,f);v.y-=sag*h;v.x+=spread*h;
      delta.subVectors(v,old);
      size.set(w,delta.length()+.003,w);
      rot.setFromUnitVectors(axis,delta.normalize());
      mesh.setMatrixAt(j*n+i,m.compose(old.lerp(v,.5),rot,size));
      old.copy(v);
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
  return Object.assign(set,{mesh});
}
function shade(frame:T.Group){
  const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,
    vertexShader:'varying vec2 st;void main(){st=uv-.5;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 st;void main(){gl_FragColor=vec4(.014,.009,.007,.72*exp(-dot(st,st)*17.));}'});
  const o=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat,7);
  frame.add(o);o.frustumCulled=false;
  const m=new T.Matrix4();
  return (z:number,y:number)=>{
    let i=0;
    for(const [x,d,a,b] of [[0,0,3.7,4.58],[0,3,1.764,3.962],[1.12,2.86,1.754,3.694],[-.78,.83,.42,.698],[.78,.83,.42,.698],[-.78,-.81,.421,.754],[.78,-.81,.421,.754]])
      o.setMatrixAt(i++,m.makeScale(a,1,b).setPosition(x,roadHeight(z+d)-y+.021,d));
    o.instanceMatrix.needsUpdate=true;
  };
}
export function team(root:T.Group,assets:Wardrobe,air:Air){
  const frame=new T.Group(),box=new T.Group(),a=draught(assets,air,true),b=draught(assets,air,false);
  const spare=leather(frame,2);
  const line=leather(frame,12,.009),shadow=shade(frame),bag=satchel(frame);
  const roll=kibitka(box,assets),mud=splashes(frame);
  frame.add(box,a.root,b.root);root.add(frame);frame.visible=false;
  const v=new T.Vector3(),w=v.clone(),u=v.clone(),uMatrix=new T.Matrix4();
  const trace=leather(frame,4);
  return {frame,bag,
    pose(t:number,clock:number){
      const {x,z,d,yaw,pull,tug,rattle}=progressOf(t);
      const y=roadHeight(z);
      frame.position.setScalar(0);frame.rotation.y=0;
      a.pose(t,clock,d,y,z);b.pose(t,clock,d,y,z);
      shadow(z,y);
      frame.position.set(x,y,z);frame.rotation.y=yaw;
      box.position.y=rattle;
      box.rotation.set(.027*tug+.6*rattle+(roadHeight(z-.81)-roadHeight(z+.834))*.59,0,.97*rattle);
      frame.updateWorldMatrix(true,false);
      roll(d,pull);mud(d,pull);
    },
    reins(t:number,hands:T.Vector3[]) {
      uMatrix.copy(frame.matrixWorld).invert();
      const take=ease(79.09,80.694,t),start=ease(83.72,84.71,t);
      for(let i=0;i<2;i++){
        const s=2*i-1;
        v.set(.211+s*.28,1.16,1.032).lerp(w.copy(hands[i]).applyMatrix4(uMatrix),take);
        const sag=mix(.052,.028,take)-.014*start;
        // Thread the lines past the cheeks of the collar.
        for(const [j,h] of [a,b].entries()){
          w.copy(h.breast);w.x+=s*.366;w.y+=.246;
          // A low hand cannot pull a straight line through the croup.
          // Pass the rein through the terret on the rear backstrap.
          line(2*j+i,v,h.runners[i],sag,s*.021);
          line(4+2*j+i,h.runners[i],w,.013,s*.041);
          line(8+2*j+i,w,h.bits[i],.018,s*.048);
        }
      }
    },
    hitch(bit:T.Matrix4,horse:T.Matrix4,visible:boolean) {
      spare.mesh.visible=visible;
      line.mesh.visible=visible;
      if(!visible)return;
      uMatrix.copy(frame.matrixWorld).invert();
      for(let j=0;j<2;j++){
        const s=2*j-1;
        v.set(.07*s,1.445,-1.315).applyMatrix4(bit).applyMatrix4(horse).applyMatrix4(uMatrix);
        w.set(s*.21,1.523,-.224).applyMatrix4(horse).applyMatrix4(uMatrix);
        spare(j,v,w,.157*Number(visible),s*.23);
      }
    },
    traces(t:number) {
      for(const s of [-1,1]){
        v.set(1.126+s*.39,.656,1.558);
        w.copy(b.breast);w.x+=s*.353;
        trace(s>0?1:0,v,w,.121-.093*ease(84.13,84.88,t),s*.045);
        u.set(.494*s,1.126,3.765);
        trace(s>0?3:2,u,w.copy(a.breast).setX(a.breast.x+s*.292),.027);
      }
    }
  };
}
