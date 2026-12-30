import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type { ChairState } from './seat';
import { batch, box, cable, disc, enamel, group, painted, part, randomSequence, ring, tau, type Finishes, type XYZ } from './workshop';

// Sections of the inflated glove, from the coupler towards the fingertips.
// Separate axes of each section let the fingers curl round the palm.
type Section = [x:number,y:number,z:number,wide:number,deep:number];
function shell(g:T.Group, material:T.Material, profile:Section[], folds:number, twist:number) {
  const centres=new T.CatmullRomCurve3(profile.map(([x,y,z])=>new T.Vector3(x,y,z)),false,'catmullrom');
  const radii=new T.CatmullRomCurve3(profile.map(s=>new T.Vector3(s[3],s[4],0)),false,'catmullrom');
  const length=centres.getLength();
  const point=(u:number,t:number,bias=0):XYZ=>{
    const c=centres.getPoint(t), tangent=centres.getTangent(t);
    const v=new T.Vector3(1,0,0).cross(tangent).normalize();
    const h=tangent.cross(v);
    const r=radii.getPoint(t);
    const phase=t*tau*folds + Math.sin(u*3+twist+t*9)*1.55+Math.sin(u*8-t*10)*.44;
    const pinch=Math.max(0,Math.cos(phase))**5;
    const lobe=.019*Math.sin(7*u+4*t+twist)+.014*Math.cos(12*u-8*t);
    const wrinkle=folds===0 ? 0 : (.032*Math.sin(phase)-.085*pinch+lobe)*Math.sin(Math.PI*t)**.36;
    const crease=folds===6 ? .086*Math.exp(-(((t-.465+.014*Math.sin(4*u))/.021)**2))
      +.076*Math.exp(-(((t-.685+.02*Math.sin(3*u))/.019)**2)) : 0;
    const sx=Math.cos(u), sz=Math.sin(u);
    const off=(x:number,radius:number)=>x*(1.13-.13*x*x)*(radius*(1+wrinkle-crease)+bias);
    c.addScaledVector(h,off(sx,r.x)).addScaledVector(v,off(sz,r.y));
    return [c.x,c.y,c.z];
  };
  const vertices:number[]=[], uvs:number[]=[], indices:number[]=[];
  const n=48,m=folds>7?92:48;
  for(let j=0;j<=m;j++) for(let k=0;k<=n;k++) {
    vertices.push(...point(tau*k/n,j/m));
    uvs.push(k/n*profile[2][3]/10,j/m*length/56);
    if(j===m||k===n)continue;
    const i=j*(n+1)+k, b=i+n+1;
    indices.push(i,b,i+1,i+1,b,b+1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geo.setIndex(indices); geo.computeVertexNormals();
  const normals=geo.getAttribute('normal');
  for(let j=0;j<=m;j++) {
    const a=j*(n+1), b=a+n;
    const avg=new T.Vector3().fromBufferAttribute(normals,a).add(new T.Vector3().fromBufferAttribute(normals,b)).normalize();
    for(const k of [a,b]) normals.setXYZ(k,avg.x,avg.y,avg.z);
  }
  part(g,material,geo,0,0,0);
  return point;
}

function fabric(colour:number) {
  const texture=painted(256,256,c=>{
    const rand=randomSequence(70);
    c.fillStyle='#d2d0c6';c.fillRect(0,0,256,256);
    for(let y=0;y<256;y+=3)for(let x=0;x<256;x+=3){
      c.fillStyle=rand()>.5?'#f7f7ebaa':'#9f9d8da8';
      c.fillRect(x+(y%2),y,1.4,2);
    }
    for(let i=0;i<400;i++){
      c.fillStyle='#937f6985';c.fillRect(rand()*256,rand()*256,rand()*9,1);
    }
  });
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  const mat=enamel(colour,.02,.84,texture);
  mat.bumpMap=texture; mat.bumpScale=.15;
  return mat;
}

// Five sewn fingers share three materials. Preserve every seam and the
// original UVs, but send the five rigid transforms with each material
// instead of resubmitting it for every digit. The wrist remains separate.
function fingers(knuckles:T.Group) {
  const moving=new T.Group(),joints=knuckles.children;
  const transforms=joints.map(j=>j.matrix);
  const geometry=new Map<T.Material,T.BufferGeometry[]>();
  joints.forEach((j,i)=>j.traverse(child=>{
    if(!(child instanceof T.Mesh))return;
    child.updateMatrix();
    const input=child.geometry as T.BufferGeometry;
    const g=input.index?input.toNonIndexed():input.clone();
    g.applyMatrix4(child.matrix);
    g.setAttribute('digitIndex',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count).fill(i),1));
    const pieces=geometry.get(child.material)??[];
    pieces.push(g);geometry.set(child.material,pieces);
  }));
  for(const [source,parts] of geometry) {
    const mat=source.clone();
    mat.onBeforeCompile=shader=>{
      shader.uniforms.finger={value:transforms};
      shader.vertexShader='attribute float digitIndex; uniform mat4 finger[5];\n'+shader.vertexShader
        .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=mat3(finger[int(digitIndex)])*objectNormal;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(finger[int(digitIndex)]*vec4(transformed,1.)).xyz;');
    };
    const combined=mergeGeometries(parts);
    combined.boundingSphere=new T.Sphere(new T.Vector3(0,73,-29),151);
    moving.add(new T.Mesh(combined,mat));
  }
  return {moving,pose(){for(const j of joints)j.updateMatrix();}};
}

export function gloves(parent:T.Group,f:Finishes,extended=false,combine=false,release?:(outer:T.Group,lining:T.Group)=>void) {
  const cloth=fabric(0xcecab0),guard=fabric(0xa4a495),thread=enamel(0xb4ae97),suit=fabric(0xff5510);
  const {steel,black,blue,copper}=f;
  function hand(side:number,x:number,y:number,z:number,turn:number,tilt:number) {
    const pivot=group(parent,x,y,z);
    const wrist=new T.Group();
    let g=wrist;
    pivot.rotation.order='ZXY';
    pivot.rotation.set(tilt,-side*.24,turn);
    const sleeve:Section[]=extended?[[side*18,-593,131,97,81],[side*15,-401,80,88,76],[side*6,-257,34,75,72]]:[];
    const cuff=shell(g,suit,[...sleeve,[0,-192,15,66,69],[0,-145,13,64,65],[0,-100,4,60,60],
      [0,-72,0,63,59],[0,-54,0,52,54],[0,-41,0,49,46],[0,-26,0,44,41]],extended?18:9,side+2);
    for(const u of [1.04,1.14,2.65]) cable(g,guard,1.4,Array.from({length:16},(_,i)=>cuff(u,i/15)));
    for(const [h,r,w,mat] of [[-34,53,18,black],[-28,52,6,steel],[-19,50,12,blue],[-12,50,3,copper],
      [-9,49,5,steel],[-5,47,11,black]] as const){
      disc(g,mat,0,h,0,r,w,80).rotation.x=Math.PI/2;
    }
    ring(g,steel,0,-22,0,51,1.2).rotation.x=Math.PI/2;
    box(g,blue,0,-19,50,32,23,8,3);
    box(g,steel,0,-20,54,21,11,4,1);
    for(const k of [-1,1])f.screw(g,k*6,-20,57,1.7,.1);
    const separate=release&&side>0;
    if(separate){batch(wrist);g=new T.Group();}
    const palm=shell(g,cloth,[[0,-9,0,43,41],[0,5,0,45,38],[0,23,0,46,33],
      [0,49,1,51,29],[0,69,0,52,26],[0,84,-1,49,22],[0,94,-1,42,12],[0,99,-4,30,.1]],5,side);
    // Wrapped wrist seam and the three raised darts along the back.
    for(const t of [.17,.19,.24])cable(g,guard,1.1,Array.from({length:26},(_,i)=>palm(i*tau/25,t)));
    for(const [idx,u] of [1.08,1.57,2.06].entries()){
      const points=Array.from({length:14},(_,i)=>palm(u+(idx-1)*(.024*i-.22),.29+.029*i,.13));
      cable(g,guard,1.35,points);cable(g,thread,.48,points.map(([x,y,z])=>[x,y,z+1.1]));
    }
    // The glove is sealed. Move the sewn fingers around their actual
    // knuckles as units so that their seams cannot slide off the fabric.
    const flex:((t:number,float:number,grasp:number,natural?:boolean)=>void)[]=[];
    const knuckles=new T.Group();
    for(let j=0;j<4;j++) {
      const dx=side*[-36,-11,14,37][j];
      const digit=group(knuckles);
      const r=[13.3,14.6,12.6,10.9][j];
      const k=[1,1.06,.93,.8][j], curl=1+j*.11;
      const skin=shell(digit,cloth,[[0,-10,-4,r*.89,16],[0,6,2,r,18],[0,23*k,3,r,16],
        [0,42*k,0,r*.94,14],[0,57*k,-6*curl,r,13],[0,70*k,-17*curl,r*.92,12],
        [0,79*k,-29*curl,r*.82,10],[0,82*k,-36*curl,6,6],[0,83*k,-38*curl,.08,.08]],6,7*j);
      for(const u of [.67,2.47]) cable(digit,thread,.51,Array.from({length:42},(_,i)=>skin(u,.16+i*.018,-.12)));
      for(const t of [.49,.67]) cable(digit,guard,.37,Array.from({length:14},(_,i)=>skin(.62+i*.146,t,.04)));
      batch(digit);
      digit.position.set(dx,[75,80,77,68][j],0);
      const root=-.058*j-(side<0?.065:0);
      flex.push((t,float,grasp,natural)=>{
        if(natural){
          const phi=t*(side<0?.86:.53)-j*.34+side;
          const flex=.31+.053*j+.094*Math.sin(phi)+.048*Math.sin(phi*2.17);
          digit.rotation.x=root-flex-(.42+.05*j)*grasp;
          digit.rotation.z=-side*[-.069,-.011,.04,.088][j]*(1-grasp*.46)+side*.011*Math.cos(phi);
          return;
        }
        const wave=.53+.35*Math.sin(t*1.46-side-j*.62)+.12*Math.cos(t*.63+side);
        digit.rotation.x=root-(.075+float*.16)*wave-(.23+.034*j)*grasp;
        digit.rotation.z=-side*[-.18,-.04,.10,.22][j]+side*.049*wave*float;
      });
    }
    const thumb=group(knuckles,side*-36,29,-9);
    thumb.rotation.z=side*.92;
    thumb.rotation.y=side*.12;
    const skin=shell(thumb,cloth,[[0,-12,-1,15,16],[0,6,-1,22,21],[0,24,-6,19,18],
      [side*2,41,-9,16,16],[side*6,59,-12,14,15],[side*9,72,-18,13,12],
      [side*11,80,-21,8,8],[side*12,83,-23,.1,.1]],4,side);
    cable(thumb,guard,1.15,Array.from({length:16},(_,i)=>skin(1.35,.05+i*.061,.1)));
    batch(g);
    const bundle=combine?fingers(knuckles):undefined;
    if(separate&&release){
      // Separate only at the wrist. The textured lining follows the same
      // joint matrices as the pressure glove while the hand slides out.
      const outer=new T.Group(),lining=new T.Group();
      outer.add(g,bundle?.moving??knuckles);
      const knit=fabric(0x95a6b3),trim=fabric(0x70808c);
      for(const m of g.children)if(m instanceof T.Mesh){
        const copy=m.clone();copy.material=m.material===cloth?knit:trim;lining.add(copy);
      }
      if(bundle){
        const digits=bundle.moving.clone();
        digits.traverse(m=>{
          if(!(m instanceof T.Mesh))return;
          const mat=m.material.clone();
          mat.onBeforeCompile=m.material.onBeforeCompile;
          mat.color.setHex(0x95a6b3);
          m.material=mat;
        });
        lining.add(digits);
      }
      lining.scale.set(.87,.91,.84);
      pivot.add(wrist,outer,lining);release(outer,lining);
    }else pivot.add(g,bundle?.moving??knuckles);
    return (t:number,load:number,reach:number,apart:number,r?:ChairState)=>{
      const drift=Math.sin(t*.79+side)+.24*Math.sin(t*2.21);
      const float=r?r.free:T.MathUtils.smoothstep(t,116,122)*(1-T.MathUtils.smoothstep(t,178,182));
      const sway=float*Math.sin(.57*t+side*1.6);
      const hold=side>0&&r?.natural?Math.max(r.objects[0],r.objects[2]):0;
      const grasp=r?.natural?hold*.99+.47*r.load+.62*Math.max(0,r.recoil)+.31*(1+Math.sin(t*(side>0?.59:1.02)+side)):r?-.71*load+1.57*Math.max(0,r.recoil)+.76*Math.sin(t*.72+side)*(.37+.4*float)+.42*r.objects[0]:reach+.38*load;
      for(const bend of flex)bend(t,float,grasp,r?.natural);
      thumb.rotation.z=side*(.92-.22*grasp+.062*sway);
      if(r?.natural){
        thumb.rotation.z=side*(.62+.28*hold-.11*grasp+.08*sway);
        thumb.rotation.y=side*(.27+hold*.48);
        thumb.rotation.x=-.13*grasp+.54*hold;
      }
      bundle?.pose();
      pivot.position.set(x+3*drift-69*reach+side*apart+11*sway,
        y+3*drift-load*16+63*reach+(39*float+19*sway)*(1-reach),z+4*drift+53*reach-17*sway);
      pivot.rotation.z=turn+side*.026*drift-.17*reach+side*.084*sway;
      pivot.rotation.x=tilt+.09*sway-.03*load;
    };
  }
  const right=hand(1,253,-165,-658,.72,-.61);
  const left=hand(-1,-88,-188,-600,-.99,-.42);
  return (t:number,load=0,reach=0,apart=0,r?:ChairState)=>{
    right(t,load,reach,apart*.33,r); left(t,load,0,apart,r);
  };
}
