import * as T from 'three';
import live from '../lomonosov/live.json';
import mesh from '../lomonosov/live.bin?url&no-inline';
import skin from '../lomonosov/lab-colour-own.webp?url';
import { clamp, ease } from './route';

const V = T.Vector3;
const silk = (colour: number) => new T.MeshPhongMaterial({color:colour,specular:0x19110a,shininess:22});
export const gold = () => new T.MeshPhongMaterial({color:0xb07c3e,specular:0x967649,shininess:18});
export function turned(parent: T.Object3D, profile: number[][], mat: T.Material, n=40) {
  const m=new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),mat);
  parent.add(m); return m;
}

// The same CC0 hand and joint order as the laboratory. Read only the two hands,
// retaining skin coordinates and four weights per vertex, without loading the room.
export function hand(buf: ArrayBuffer, texture: T.Texture, side: 'L'|'R', hold: boolean) {
  const part=live.parts.find(p=>p.item==='hand'+side)!;
  const n=part.vertices, g=new T.BufferGeometry();
  const data=new Uint16Array(buf,part.position,n*4);
  const normals=new Int8Array(buf,part.normal,n*4);
  const position=[], normal=[];
  for(let i=0;i<n;i++) for(let k=0;k<3;k++) {
    position.push(part.min[k]+data[i*4+k]/65535*part.size[k]);
    normal.push(normals[i*4+k]/127);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(buf,part.uv,2*n),2,true));
  g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,part.joints!,4*n),4));
  g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,part.weights!,4*n),4,true));
  g.setIndex(new T.BufferAttribute(new Uint32Array(buf,part.index,part.indices),1));
  const m=new T.SkinnedMesh(g,new T.MeshPhongMaterial({map:texture,color:hold?0xffe3cc:0xffebd7,
    side:T.DoubleSide,specular:0x332018,shininess:18}));
  const joints=live.rig.joints[side].map(p=>new V().fromArray(p));
  const bones=Array.from({length:17},()=>new T.Bone());
  m.add(bones[0],bones[16]);
  joints.forEach((p,i)=>{
    const base=i%3 ? i : 0;
    bones[base].add(bones[i+1]);
    bones[i+1].position.copy(p);
    if (base) bones[i+1].position.sub(joints[i-1]);
  });
  m.updateMatrixWorld(true); m.bind(new T.Skeleton(bones)); m.frustumCulled=false;
  const sign=side==='L'?-1:1;
  function flex(time:number,travel:number) {
    const tight=live.rig.poses[side].pinch.turns;
    for(let j=0;j<15;j++){
      const f=Math.floor(j/3), i=j%3;
      const motion=Math.sin(time*1.6+f*1.41-i*.32)*.014 + travel*.045;
      if(hold) {
        const [x,y,z]=tight[j];
        bones[j+1].rotation.set(x,y,z+(f===1?-.07:f===0?-.022:motion),'YXZ');
      } else {
        // Extend the fingers towards the paper; a little weight comes on one after another.
        const spread=[.18,.065,.012,-.014,-.045][f];
        const curl=f===0?[-.45,-.07,-.15][i]:[.006,-.26,-.27][i]+f*.014;
        bones[j+1].rotation.set(i?0:spread,0,sign*(curl+motion),'YXZ');
      }
    }
  }
  return {m,flex};
}

// Gathered lawn beneath a turned wool cuff. The sleeve can turn at the wrist.
export function sleeve(scene: T.Scene, colour:number, court=false) {
  const arm=new T.Group(), metal=gold(), cloth=silk(colour);
  const band=silk(0xffebc4);
  for(const [start,length,r0,r1,material,lobes] of [
    [.004,.062,.038,.052,band,28],[.047,.103,.06,.075,cloth,13],
    [.14,court?.16:1.84,.067,court?.078:.189,cloth,14],
  ] as const) {
    const g=new T.CylinderGeometry(r1,r0,length,80,start>.13 && !court?60:22,false);
    const pos=g.getAttribute('position');
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i), z=pos.getZ(i), h=pos.getY(i), y=h+length/2;
      const a=Math.atan2(z,x), warp=Math.sin(a*5+y*30)*.7;
      const fold=(.052*Math.cos(a*lobes+warp)+.036*Math.sin(a*7+12*y)+.045*Math.sin(y*103+warp*4));
      const rad=1+fold*(start<.04?.66:start<.1?.14:1.24);
      pos.setXYZ(i,x*rad,y+start+.0035*Math.sin(9*a+2*y),z*rad);
    }
    g.computeVertexNormals(); arm.add(new T.Mesh(g,material));
  }
  for(const [y,r,w] of [[.05,.062,.0038],[.058,.063,.0013],[.134,.075,.0017],[.144,.077,.004],[.012,.041,.002]]) {
    turned(arm,[[r-.006,y-w],[r,y-w],[r+.001,y],[r,y+w],[r-.006,y+w]],y<.03?band:metal);
  }
  // Gold braid with small alternating leaves.
  const stitch=new T.InstancedMesh(new T.SphereGeometry(1,8,6),metal,64);
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32;
    const q=new T.Quaternion().setFromEuler(new T.Euler(0,a,i%2?.75:-.75,'YXZ'));
    stitch.setMatrixAt(i,new T.Matrix4().compose(new V(.066*Math.sin(a),.071,.066*Math.cos(a)),q,new V(.0016,.005,.0014)));
  }
  arm.add(stitch);
  if(court) {
    const pearls=new T.InstancedMesh(new T.SphereGeometry(.0049,14,10),silk(0xfff1cf),27);
    for(let i=0;i<27;i++) pearls.setMatrixAt(i,new T.Matrix4().makeTranslation(.041*Math.sin(i*.233),.018,.041*Math.cos(i*.233)));
    arm.add(pearls);
  }
  scene.add(arm); return arm;
}

export async function hands(scene:T.Scene) {
  const [buf,map]=await Promise.all([fetch(mesh).then(r=>r.arrayBuffer()),new T.TextureLoader().loadAsync(skin)]);
  map.colorSpace=T.SRGBColorSpace;
  const right=hand(buf,map,'R',true), left=hand(buf,map,'L',false), guest=hand(buf,map,'R',false);
  scene.add(right.m,left.m,guest.m);
  const sleeveR=sleeve(scene,0x183944), sleeveL=sleeve(scene,0x183944), court=sleeve(scene,0x593441,true);
  const axis=new V(0,1,0);
  const pointer=new T.Group(), brass=gold();
  turned(pointer,[[.00245,.024],[.00255,.03],[.0029,.035],[.0029,.042],[.0054,.51],[.0063,.58],[.005,.612],[.001,.62]],silk(0x532409));
  turned(pointer,[[0,0],[.00058,.0015],[.00262,.023],[.0036,.024],[.0036,.029],[.0028,.03]],brass);
  for(const [h,r] of [[.033,.00325],[.04,.0033],[.462,.0059],[.472,.0059],[.595,.0069],[.61,.0068]]) {
    turned(pointer,[[r-.001,h-.002],[r,h-.0013],[r+.0004,h],[r,h+.0013],[r-.001,h+.002]],brass,20);
  }
  scene.add(pointer);
  const at=new V(.060,-.094,.026);
  const x=new V(-.65,-.76,0).normalize(), y=new V(0,0,1), z=x.clone().cross(y);
  const rest=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  const along=new V(-.54,.74,-.40).normalize().applyQuaternion(rest);
  const armDir=new V(), hold=new V(), cuff=new V(), across=new V();
  function other(t:number, yaw:number, aside:number) {
    for (const [a,s,isGuest] of [[left,sleeveL,false],[guest,court,true]] as const) {
      const pulse=Math.sin(t*(isGuest?1.04:1.4)+(isGuest?2:0));
      const reach=isGuest?Math.pow(.5+.5*Math.sin(t*.91-1.6),3):0;
      const yaw0=isGuest?Math.PI+.18+pulse*.03:-.18+pulse*.013;
      a.m.position.set(isGuest?-.083+.004*pulse-.032*reach:-.64,.024+pulse*.0017+.011*Math.sin(reach*Math.PI),isGuest?-.444+.023*reach:.445);
      a.m.rotation.set(isGuest?1.51:1.507,yaw0-.13*reach,isGuest?-1.57:1.57,'YZX');
      a.m.scale.setScalar(isGuest?.92:1);
      a.flex(t+(isGuest?3:0),reach*.43);
      if(isGuest) { a.m.position.x+=aside; a.m.position.z-=.12*ease(aside); a.m.position.y+=.082*ease(aside); }
      s.position.copy(a.m.position);
      s.quaternion.setFromUnitVectors(axis,armDir.set(isGuest?.54+.14*reach:-.21,(isGuest?.48:.21)+pulse*.025,isGuest?-1:1).normalize());
      // Our supporting hand lifts clear as we go around the table.
      if(!isGuest) {
        const retreat=ease((1-Math.cos(yaw))/.21);
        a.m.position.y+=.11*Math.sin(retreat*Math.PI);
        a.m.position.z+=1.9*retreat; s.position.copy(a.m.position);
        s.visible=a.m.visible=a.m.visible && retreat<1;
      }
    }
  }
  return (tip:T.Vector3, clock:number, yaw:number, speed:number, down:number, aside:number)=>{
    const t=clock, swing=Math.sin(t*1.34);
    other(t,yaw,aside);
    const bearing=yaw+clamp(.70-(tip.x*Math.cos(yaw)-tip.z*Math.sin(yaw))*.82,.16,1.08)+.016*swing;
    const lift=.215+speed*.11+.012*Math.cos(t*1.68)+down*.73;
    armDir.set(Math.sin(bearing)*Math.cos(lift),Math.sin(lift),Math.cos(bearing)*Math.cos(lift));
    pointer.position.copy(tip);
    pointer.quaternion.setFromUnitVectors(axis,armDir);
    hold.copy(tip).addScaledVector(armDir,.476);
    const q=right.m.quaternion.setFromUnitVectors(along,armDir).multiply(rest);
    q.premultiply(new T.Quaternion().setFromAxisAngle(armDir,-.055+.058*swing+speed*.16));
    cuff.copy(hold).sub(across.copy(at).applyQuaternion(q));
    right.m.position.copy(cuff); right.flex(t,speed);
    sleeveR.position.copy(cuff);
    const back=yaw+.16+.38*(bearing-yaw)+.029*Math.sin(t*1.24-.3);
    sleeveR.quaternion.setFromUnitVectors(axis,across.set(Math.sin(back),.12+.04*swing,Math.cos(back)).normalize());
    return {hold,cuff};
  };
}
