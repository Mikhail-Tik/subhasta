import * as THREE from 'three';
import { surface } from '../figure';
import { rng } from '../wind';
import { Batch } from './batch';

/** Fine locks follow the first rings of the scalp. Strand roots are sampled
 * from the actual hair after cutting, so the part is different on every head. */
export function locks(b:Batch,cap:THREE.BufferGeometry,seed:number,tone:THREE.Color,short:boolean){
  const p=cap.getAttribute('position'), r=rng(seed);
  // hairOf at full detail winds 60 points from the front round to the back.
  const cols=60;
  if(p.count%cols || p.count<cols*8)return;
  for(let i=0;i<62;i++){
    const start=.45+29*r(), fall=short?.003+.012*r():.003+.013*r();
    const spread=.13+.32*r(), swing=(r()-.48)*2, salt=r();
    b.add(surface(2,7,(u,v)=>{
      const col=Math.min(29.9,Math.max(.05,start+(u-.5)*spread*(1-v*v)+swing*Math.sin(3.14*v)));
      const row=7*(1-v), k=Math.floor(row)*cols+Math.floor(col);
      const point=(i:number)=>new THREE.Vector3().fromBufferAttribute(p,i);
      const at=(j:number)=>point(j).lerp(point(j+1),col%1);
      const q=at(k).lerp(at(k+cols),row%1);
      const tip=v**4;
      const outward=q.clone().setY(.004).normalize();
      q.addScaledVector(outward,.00055+u*(1-u)*.005+.0023*tip+.00082*salt);
      q.y-=fall*tip;
      q.x+=.004*tip*swing;
      return q.toArray();
    },(u,v)=>.69+.47*salt+.18*v+.19*Math.sin(3.14*u),{open:true}),tone);
  }
}

/** Sample the upper lip, including the depth of its corners. A generic
 * moustache fitted to skull width can intersect a long, downward-pointing nose. */
export function whiskers(b:Batch,jaw:THREE.BufferGeometry,paint:THREE.Color){
  const pos=jaw.getAttribute('position');
  const field:Array<[number,number]>=[];
  for(let j=0;j<=12;j++){
    const x=j*.0027;
    let z=0,y=-1;
    for(let i=0;i<pos.count;i++){
      if(Math.abs(Math.abs(pos.getX(i))-x)>.003) continue;
      y=Math.max(y,pos.getY(i));z=Math.min(z,pos.getZ(i));
    }
    const last=field.at(-1)??[-.055,-.09];
    field.push(z?[y,z]:[last[0]-.0015,last[1]+.002]);
  }
  for(const side of [-1,1]) b.add(surface(12,5,(u,v)=>{
    const [y,z]=field[Math.round(12*u)]!;
    return [side*(.0003+.0324*u),y+.004-.009*u*u+(v-.5)*.011*(1-.38*u),z-.0038*Math.sin(v*Math.PI)-.002];
  },(u,v)=>.82+.16*Math.sin(65*u+v*4), {open:true,thin:(u,v)=>Math.max(Math.abs(v*2-1)**2,u**6)}),paint);
}
