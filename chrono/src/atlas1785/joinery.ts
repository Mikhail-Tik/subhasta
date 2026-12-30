import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { random, surface } from './plate';

export const V=T.Vector3, UP=new V(0,1,0), front=new V(0,0,1);
export const brass=0xc9904f, amber=0xf7d793, walnut=0x64331c, ebony=0x271711, ivory=0xf8e4ba;
export const group=(p:T.Object3D,x=0,y=0,z=0)=>{const g=new T.Group(); g.position.set(x,y,z);p.add(g);return g;};
export const tex=(c:CanvasRenderingContext2D)=>{
 const t=new T.CanvasTexture(c.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
};
export function painting(p:T.Object3D,map:T.Texture,w:number,h:number,x:number,y:number,z:number,clear=false){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:clear,depthWrite:!clear,side:T.DoubleSide}));
 p.add(m);m.position.set(x,y,z);return m;
}
export function grain(c:CanvasRenderingContext2D,level:number,seed=83){
 const {width:w,height:h}=c.canvas;
 const img=c.getImageData(0,0,w,h), a=img.data,r=random(seed);
 for(let i=0;i<a.length;i+=4){
   const k=(r()-.5)*level;
   a[i]+=k;a[i+1]+=k;a[i+2]+=k;
 }
 c.putImageData(img,0,0);
}

// All solid parts that travel together share one draw call, including turned
// collars, pins and engraving. No scene-wide material or geometry caches.
export function bench(parent:T.Object3D){
 const parts:{g:T.BufferGeometry,m:T.Object3D,colour:number}[]=[];
 const shape=(g:T.BufferGeometry,x:number,y:number,z:number,colour:number)=>{
   const m=new T.Object3D();m.position.set(x,y,z);parts.push({g,m,colour});return m;
 };
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>shape(new T.BoxGeometry(w,h,d),x,y,z,c);
 const disc=(x:number,y:number,z:number,r:number,h:number,c:number,r2=r,n=36)=>shape(new T.CylinderGeometry(r2,r,h,n),x,y,z,c);
 const egg=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,n=16)=>shape(new T.SphereGeometry(1,n,12).scale(w,h,d),x,y,z,c);
 const ring=(x:number,y:number,z:number,r:number,t:number,c:number,a=Math.PI*2,n=56)=>shape(new T.TorusGeometry(r,t,7,n,a),x,y,z,c);
 const rod=(a:number[],b:number[],r:number,c:number,r1=r,n=12)=>{
   const v=new V().fromArray(b).sub(new V().fromArray(a)),d=v.length();
   const m=disc((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,d,c,r1,n);
   m.quaternion.setFromUnitVectors(UP,v.normalize());return m;
 };
 const turned=(x:number,y:number,z:number,profile:number[][],c:number,n=32)=>
    shape(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),n),x,y,z,c);
 function finish(gloss=0,light=0){
   const list=parts.map(({g,m,colour})=>{
     m.updateMatrix();g.applyMatrix4(m.matrix); g.clearGroups();g.deleteAttribute('uv');
     const n=g.getAttribute('position').count, rgb=new Float32Array(n*3), c=new T.Color(colour);
     for(let i=0;i<n;i++)c.toArray(rgb,i*3);
     g.setAttribute('color',new T.BufferAttribute(rgb,3));return g;
   });
   const mesh=new T.Mesh(mergeGeometries(list),new T.MeshPhongMaterial({vertexColors:true,shininess:34,
     specular:new T.Color(gloss,gloss*.84,gloss*.52),emissive:new T.Color(light,light*.77,light*.6),side:T.DoubleSide}));
   parent.add(mesh);return mesh;
 }
 return {box,disc,egg,rod,ring,turned,finish,shape};
}
let shade:T.Texture|undefined;
export function shadow(p:T.Object3D,x:number,z:number,w:number,d:number,y=.001){
 if(!shade){
   const c=surface(128,128),g=c.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,'#160a02e9');g.addColorStop(.55,'#1a0807ad');g.addColorStop(1,'#12050100');
   c.fillStyle=g;c.fillRect(0,0,128,128);shade=tex(c);
 }
 const mat=painting(p,shade,w,d,x,y,z,true);mat.rotation.x=-Math.PI/2;return mat;
}
