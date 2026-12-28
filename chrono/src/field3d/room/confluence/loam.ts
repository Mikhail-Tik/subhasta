import * as THREE from 'three';
import {rng} from '../wind';
import {Batch,colour,solid,tau,type Point} from './batch';
import {at,footing} from './walk';

const {cos,sin}=Math;

// Broken edges of the ruts. Scatter stones in fans below the roots, on
// separate seeds from the travellers and the buildings.
export function shoulders(group:THREE.Group){
  const b=new Batch(true),r=rng(1843);
  for(let i=0;i<132;i++){
    const t=4+((i+.93*r())/132)**1.62*93;
    const lane=t>48&&r()>.49?'birches':'road', sign=r()>.46?1:-1;
    const off=(lane==='birches'?1.23:2.16)+r()**1.5*4.83;
    const p=at(t,lane,off*sign);
    const tuft=r()>.23, w=.087+.29*r();
    if(i%4===1){
      let a:Point=[p.x,p.y-.056,p.z];
      for(let j=0;j<7;j++){
        const x=a[0]+r()*.33,z=a[2]-sign*(.11+.29*r());
        const v:Point=[x,footing(x,z)+.019+.056*r(),z];
        b.rod(a,v,.071-.009*j,.063-.009*j,colour(0x62402a,.7+.4*r()),5);
        if(j===3){
          const s=x+.29;
          b.rod(v,[s,footing(s,z+.17)-.04,z+.17],.042,.013,0x513521,4);
        }
        a=v;
      }
    }
    for(let j=0;j<21;j++){
      const a=r()*tau,d=r()*.72, x=p.x+d*cos(a),z=p.z+d*sin(a);
      const y=footing(x,z),h=w*(.36+.75*r());
      if(!tuft && j<9){
        const size=h*(.14+.26*r());
        b.add(new THREE.DodecahedronGeometry(size).rotateY(a).scale(1.21,.41+.24*r(),.78).translate(x,y+.012,z),
          colour(j%2?0x957858:0x826f56,.64+.53*r()));
      } else {
        const width=.016+.019*r(), lean=h*(.43+.69*r());
        const x0=width*sin(a),z0=width*cos(a);
        const verts=new THREE.BufferGeometry();
        verts.setAttribute('position',new THREE.Float32BufferAttribute([
          x-x0,y-.054,z+z0,x+x0,y-.054,z-z0,x+.19*lean*cos(a),y+.54*h,z+.19*lean*sin(a),
          x+.19*lean*cos(a)+x0,y+.54*h,z+.19*lean*sin(a)-z0,x+lean*cos(a),y+h,z+lean*sin(a)
        ],3));
        verts.setIndex([0,1,2,2,1,3,2,3,4]);verts.computeVertexNormals();
        b.add(verts,colour(j%7?0x768337:0xb6a356,.41+.93*r()));
      }
    }
  }
  return solid(group,b.geometry(),'Корни, осыпи и травы у обочин');
}
