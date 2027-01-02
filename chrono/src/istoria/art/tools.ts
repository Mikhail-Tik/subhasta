import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export type XYZ=[number,number,number];
export type Profile=[number,number][];
export const PI=Math.PI, TAU=2*PI, H=PI/2;
export const vec=(a:XYZ)=>new T.Vector3(...a);
export const linear=(a:number,b:number,t:number)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
export function ease(a:number,b:number,t:number){
  const x=linear(a,b,t);
  return x*x*(3-2*x);
}

export type Exhibit={
  root:T.Group;
  pose(q:number):void;
  /** angle of the first view, looking down from +z */
  yaw:number;
  pitch:number;
  /** half axes of the contact shadow */
  footprint:[number,number];
};

export const WOOD=1, BRASS=2, IRON=3, FABRIC=4, PAPER=5, LENS=6, GEM=7, VELVET=8, PEARL=9, VERTICAL=10;
export const oak=0xb2753c, walnut=0x82421f, ebony=0x32201b, gold=0xf1ae4a, bronze=0xaf6228,
  steel=0xaeaeaa, iron=0x4b4543, black=0x201918, ivory=0xf4dba2, parchment=0xf6deaf, red=0xb22017;

export function orient(a:XYZ,b:XYZ){
  return new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),vec(b).sub(vec(a)).normalize());
}
const origin:XYZ=[0,0,0];

/** One indexed draw for all the surfaces moving as a unit. Components
 * are built in model space and released as soon as their vertices are copied. */
export class Batch{
  private p:number[]=[];
  private n:number[]=[];
  private m:number[]=[];
  private indices:number[]=[];
  add(g:T.BufferGeometry,color:number,material=0,at:XYZ=origin,rotation?:XYZ){
    if(rotation)g.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]);
    const c=new T.Color(color), p=g.getAttribute('position'), n=g.getAttribute('normal'), off=this.p.length/3;
    for(let i=0;i<p.count;i++){
      this.p.push(p.getX(i)+at[0],p.getY(i)+at[1],p.getZ(i)+at[2]);
      this.n.push(n.getX(i),n.getY(i),n.getZ(i));
      this.m.push(c.r,c.g,c.b,material);
    }
    if(g.index)for(let i=0;i<g.index.count;i++)this.indices.push(off+g.index.getX(i));
    else for(let i=0;i<p.count;i++)this.indices.push(off+i);
    g.dispose();
  }
  box(at:XYZ,size:XYZ,c:number,m=0,b=0,rotation?:XYZ){
    this.add(b?new RoundedBoxGeometry(...size,1,b):new T.BoxGeometry(...size),c,m,at,rotation);
  }
  ball(at:XYZ,r:number,c:number,m=0,scale:XYZ=[1,1,1],seg=12){
    this.add(new T.SphereGeometry(r,seg,Math.max(5,seg/2)).scale(...scale),c,m,at);
  }
  lathe(at:XYZ,profile:Profile,c:number,m=0,n=48,rotation?:XYZ){
    this.add(new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),n),c,m,at,rotation);
  }
  ring(at:XYZ,r:number,t:number,c:number,m=0,rotation?:XYZ,n=48){
    this.add(new T.TorusGeometry(r,t,7,n),c,m,at,rotation);
  }
  bar(a:XYZ,b:XYZ,r:number,c:number,m=0,n=12,tip=r){
    const g=new T.CylinderGeometry(tip,r,vec(a).distanceTo(vec(b)),n);
    g.applyQuaternion(orient(a,b));
    this.add(g,c,m,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]);
  }
  /** The section may be rectangular, as with a timber or hinged lever. */
  beam(a:XYZ,b:XYZ,w:number,d:number,c:number,m=0,bevel=0){
    const h=vec(a).distanceTo(vec(b));
    const geo=bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new T.BoxGeometry(w,h,d);
    geo.applyQuaternion(orient(a,b));
    this.add(geo,c,m,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]);
  }
  curve(points:XYZ[],r:number,c:number,m=0,n=24,s=6){
    this.add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec)),n,r,s),c,m);
  }
  surface(f:(u:number,v:number)=>XYZ,n:number,h:number,c:number,m=0){
    const p:number[]=[],ind:number[]=[];
    for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
      p.push(...f(i/n,j/h));
      if(j&&i){
        const d=j*(n+1)+i,a=d-n-2;
        ind.push(a,a+1,d,a,d,d-1);
      }
    }
    const g=new T.BufferGeometry();
    g.setIndex(ind);g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.computeVertexNormals();
    this.add(g,c,m);
  }
  plaque(points:Profile,z:number,d:number,c:number,m=0,bevel=.006){
    const shape=new T.Shape(points.map(a=>new T.Vector2(...a)));
    const g=new T.ExtrudeGeometry(shape,{depth:d,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:4});
    this.add(g,c,m,[0,0,z]);
  }
  object(mat:T.Material){
    const g=new T.BufferGeometry();
    g.setIndex(this.indices);
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
    g.setAttribute('surface',new T.Float32BufferAttribute(this.m,4));
    g.computeBoundingBox();g.computeBoundingSphere();
    this.p=[];this.n=[];this.m=[];this.indices=[];
    const mesh=new T.Mesh(g,mat);
    mesh.layers.enable(1);
    return mesh;
  }
}
export function foot(k:Batch,x:number,y:number,z:number,r:number){
  k.lathe([x,y,z],[[0,0],[.8*r,0],[r,.18*r],[r,.4*r],[.78*r,.57*r],[.62*r,.77*r],[.95*r,r],[0,r]],bronze,BRASS,20);
}
