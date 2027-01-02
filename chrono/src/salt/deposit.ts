import { Matrix4, Quaternion, Euler, Vector3, Matrix3 } from 'three';
import { OBB } from 'three/addons/math/OBB.js';

// The straight part of the inner wall, in the coordinates of glass.py.
export const wallRadius = .069;
export const centre = .31;
export const height = .042;
export interface Grain {
  box: OBB;
  contact: Vector3;
  side: number;
  matrix: Matrix4;
}
const signs = [-1, 1];
export function grainAt(a:number, z:number, side:number, rot:Euler):Grain {
  const along = new Vector3(Math.cos(a),-Math.sin(a),0);
  const out = new Vector3(Math.sin(a),Math.cos(a),0);
  const basis = new Matrix4().makeBasis(along,new Vector3(0,0,1),out.clone().negate());
  const q = new Quaternion().setFromRotationMatrix(basis).multiply(new Quaternion().setFromEuler(rot));
  // Translate the whole cube until its outermost corner meets the cylinder.
  let radius=wallRadius;
  const contact=new Vector3();
  for (const x of signs) for (const y of signs) for(const k of signs) {
    const v=new Vector3(x,y,k).multiplyScalar(.5*side).applyQuaternion(q);
    const limit=Math.sqrt(wallRadius**2 - v.dot(along)**2)-v.dot(out);
    if(limit<radius) { radius=limit; contact.copy(v); }
  }
  const p=out.multiplyScalar(radius); p.z=z;
  const box=new OBB(p,new Vector3().setScalar(side/2),new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromQuaternion(q)));
  return { box,contact:contact.add(p),side,matrix:new Matrix4().compose(p,q,new Vector3().setScalar(side)) };
}
export const specimen=grainAt(centre,height,.0029,new Euler(.19,-.21,.27));
export const focusPoint=specimen.box.center;
export function deposit() {
  let seed=381;
  function rand() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const grains:Grain[]=[specimen];
  // Bins in the camera's x,z plane are just a broad phase. Check all
  // separating axes of each candidate against the nearby oriented boxes.
  const bins=new Map<number,Grain[]>();
  const key=(g:Grain)=>Math.floor(g.box.center.x/.0055)*100+Math.floor(g.box.center.z/.0055);
  bins.set(key(specimen),[specimen]);
  for(let i=0;i<8500 && grains.length<1590;i++){
    const near=i%4!==0;
    const theta=rand()*2*Math.PI, reach=rand()**.59;
    const a=near ? centre+.227*reach*Math.cos(theta) : (rand()-.5)*1.63;
    const z=near ? height+.0081*reach*Math.sin(theta) : .020+rand()*.029;
    const side=i<55 ? .0009+.00085*rand() : .000112+.00059*rand()**2;
    const g=grainAt(a,z,side,new Euler(.8*rand()-.4,.8*rand()-.4,rand()*Math.PI));
    let hit=false;
    const k=key(g);
    for(const u of [-100,0,100]) for(const v of [-1,0,1]) {
      const bin=bins.get(k+u+v);
      if(bin && bin.some(h=>g.box.center.distanceToSquared(h.box.center)<.76*(side+h.side)**2 && h.box.intersectsOBB(g.box))) hit=true;
    }
    if(hit) continue;
    grains.push(g);
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k)!.push(g);
  }
  return grains;
}
