import * as T from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { clamp, smoothstep } from '../core/math';
import { V } from './light';

type Digit={base:T.Bone;mid:T.Bone;tip:T.Bone;length:number;width:number};
const unit=.147,N=84;
const point=(i:number)=>(2*i/N-1)*unit;

/** Rest pose in metres, palm upwards. Blend the soft pads into one surface
 * once. The changing grip only moves bones, never remeshes on a frame. */
export function palm(sleeveLength=.54){
  const wrist=new T.Bone(),bones=[wrist],digits:Digit[]=[];
  const cloth=new T.MeshStandardMaterial({color:0x354a68,roughness:.9});
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.78});
  const mc=new MarchingCubes(N,skin,false,false,50000);
  mc.isolation=0;
  mc.field.fill(-.1);
  function pad(x:number,y:number,z:number,w:number,h:number,d:number,blend:number){
    const span=(v:number,r:number)=>[clamp(Math.floor((1+(v-r-.018)/unit)*N/2),0,N),clamp(Math.ceil((1+(v+r+.018)/unit)*N/2),0,N)];
    const [a,b]=span(x,w),[c,e]=span(y,h),[f,g]=span(z,d);
    for(let k=f;k<g;k++)for(let j=c;j<e;j++)for(let i=a;i<b;i++){
      const idx=i+N*(j+N*k),current=mc.field[idx];
      const r=1-Math.sqrt(((point(i)-x)/w)**2+((point(j)-y)/h)**2+((point(k)-z)/d)**2);
      const v=r*Math.min(w,h,d);
      const t=Math.max(0,blend-Math.abs(current-v));
      mc.field[idx]=Math.max(current,v)+t*t/(4*blend);
    }
  }
  pad(-.098,-.006,0,.071,.022,.033,.01);
  pad(-.033,-.002,-.003,.049,.016,.04,.011);
  pad(.003,-.001,-.002,.036,.0143,.043,.008);
  pad(-.026,.009,.019,.037,.013,.018,.01);
  pad(-.029,.004,-.026,.038,.014,.014,.009);
  for(let i=0;i<5;i++){
    const thumb=i===4,base=new T.Bone(),mid=new T.Bone(),tip=new T.Bone();
    const length=[.065,.079,.087,.08,.063][i],width=[.0078,.009,.0095,.009,.0118][i];
    base.position.set(thumb?-.034:.022-Math.abs(i-2)*.005,thumb?.008:.001,thumb?.031:(i-1.61)*.021);
    base.rotation.y=thumb?-.962:(1.58-i)*.087;
    mid.position.x=length*.46;tip.position.x=length*.307;
    wrist.add(base);base.add(mid);mid.add(tip);
    bones.push(base,mid,tip);digits.push({base,mid,tip,length,width});
    for(let j=0;j<=14;j++){
      const t=j/14,p=new V(length*t,0,0).applyQuaternion(base.quaternion).add(base.position);
      const r=width*(1.05-t*.21+.084*Math.cos(t*14));
      pad(p.x,p.y,p.z,r,r,r*.95,j<3?.006:.002);
    }
  }
  mc.update();
  const geom=new T.BufferGeometry(),len=mc.geometry.drawRange.count;
  for(const [name,f] of [['position',unit],['normal',1]] as const){
    const a=mc.geometry.attributes[name].array.slice(0,len*3);
    geom.setAttribute(name,new T.Float32BufferAttribute(a.map(v=>v*f),3));
  }
  geom.normalizeNormals();mc.geometry.dispose();
  const vertices=geom.attributes.position,weights=[],indices=[],hue=[];
  for(let j=0;j<vertices.count;j++){
    const p=new V().fromBufferAttribute(vertices,j);
    let best=1,k=0,along=0;
    digits.forEach(({base,length},i)=>{
      const q=p.clone().sub(base.position).applyQuaternion(base.quaternion.clone().invert());
      const d=(q.x-clamp(q.x,0,length))**2+q.y*q.y+q.z*q.z;
      if(d<best){k=i;best=d;along=q.x/length;}
    });
    const w=smoothstep(-.18,.24,along)*(1-smoothstep(.016,.036,Math.sqrt(best)));
    const tip=smoothstep(.673,.862,along),mid=smoothstep(.32,.55,along)-tip;
    const joint=k*3+1;
    indices.push(0,joint,joint+1,joint+2);weights.push(1-w,w*(1-tip-mid),w*mid,w*tip);
    const crease=Math.exp(-(((along-.46)*44)**2))+Math.exp(-(((along-.767)*54)**2));
    const light=1-.21*w*crease+.018*Math.sin(p.x*900+p.z*1133);
    const nail=along>.916&&p.y<digits[k].base.position.y-.004&&w>.8;
    hue.push(.69*light,(nail?.36:.281)*light,(nail?.24:.158)*light);
  }
  geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  geom.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geom.setAttribute('color',new T.Float32BufferAttribute(hue,3));
  const hand=new T.SkinnedMesh(geom,skin);hand.add(wrist);
  hand.bind(new T.Skeleton(bones));hand.frustumCulled=false;
  const sleeve=new T.Mesh(new T.CylinderGeometry(.041,.056,sleeveLength,36,48),cloth);
  const pos=sleeve.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const k=y>sleeveLength*.5-.035?.95+.021*Math.cos(1280*y):1+.049*Math.sin(y*121+x*47)+.037*Math.cos(y*193-z*22);
    pos.setXYZ(i,x*k,y,z*k);
  }
  sleeve.geometry.computeVertexNormals();
  sleeve.position.set(-.1-sleeveLength*.497,-.006-sleeveLength*.058,0);sleeve.rotation.z=-1.46;hand.add(sleeve);
  function pose(t:number,u:number){
    const a=smoothstep(.02,.91,u);
    hand.position.set(-.041-.069*a,-.057-.047*u+.0017*Math.sin(2*t),-.502+.026*a);
    hand.rotation.set(.25+.34*u,-.26+.38*u,.09-.18*u+.018*Math.cos(2.43*t));
    digits.forEach(({base,mid,tip},i)=>{
      const flex=(lag:number)=>1-smoothstep(.03*i+lag,.77+.03*i+lag,u);
      const drift=.031*Math.sin(i+t*2.2);
      base.rotation.z=(i===4?.88:.49)*flex(0)+drift;
      mid.rotation.z=(i===4?.36:.58)*flex(.042)+.055;
      tip.rotation.z=.41*flex(.086)+.039;
      if(i===4)base.rotation.y=-.43-.57*u;
    });
  }
  return {hand,pose};
}
