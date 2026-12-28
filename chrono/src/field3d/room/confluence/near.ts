import * as THREE from 'three';
import type {Figure} from '../../../types/sandbox';
import {faceFor, looksOf} from '../people';
import {detailedHead} from '../heads';
import {hairOf,hairLine,brows,beardOf,kerchief,surface} from '../figure';
import {faceCode,STUFF} from '../cloth';
import {rng,seedOf,smooth} from '../wind';
import {Batch,colour,tau,type Point} from './batch';

const {sin,cos}=Math;
/** P-16 supplies the head itself (including the child's traits), skin coordinates,
 * eyes, eyelids and facial hair. Keep the pose and the two hands of the local rig.
 * Children use faceFor's age/height adjustments rather than an adult portrait. */
export function nearHead(b:Batch,f:Figure,body:THREE.Matrix4,tone:THREE.Color,hair:THREE.Color){
  // Select among the shared kit's variations, keeping the same face wherever
  // that person is seen. Both women are looking down at the baby.
  const variant=f.id==='mother'?3:f.id==='anxious'?2:f.id==='little-son'?4:f.id==='joy'?1:0;
  const face=faceFor(f,variant,988),looks=looksOf(f),r=rng(seedOf(f.id));
  const woman=f.dress==='rus-woman',young=(f.years??30)<16;
  const old=young?0:looks?.old??smooth(22,70,f.years??30),seed=.4+60*r();
  const cut=young||f.id==='joy'||r()<.39?'short':'long';
  const style={temple:old*.64,bald:old*.42,volume:young?.24:.04+.14*r(),
    fringe:young?.84:.08+.36*r(),part:r()-.5,curl:.47*r(),nape:.26+.45*r(),burn:young?.01:.83};
  const head=detailedHead(f.id,face,0,{seed,old,woman,heavy:young?.78:looks?.stout??0,mood:f.id==='joy'||f.id==='mother'?1:young?2:woman?0:Math.floor(r()*4)},
    woman,1,undefined,undefined,woman,woman?undefined:hairLine(cut,seed,style));
  if(!head)return false;

  // Rig the bottom edge of the shared collar to the shirt. The head and eyes turn
  // together, the very last rings of neck stay attached when looking down.
  const rest=b.frame.clone().invert().multiply(body).multiply(new THREE.Matrix4().makeTranslation(0,1.585,-.012));
  const point=new THREE.Vector3();
  for(const g of [head.skin,head.jaw]){
    const positions=g.getAttribute('position');
    for(let i=0;i<positions.count;i++){
      point.fromBufferAttribute(positions,i);
      const w=smooth(-.074,-.13,point.y)*smooth(-.089,-.043,point.z);
      if(w>.001){
        const root=point.clone().applyMatrix4(rest);
        point.lerp(root,w);
        positions.setXYZ(i,point.x,point.y,point.z);
      }
    }
  }
  b.fabric=STUFF.skin;b.fold=faceCode(1.585+head.lidY,old,woman||young?0:.56);
  b.add(head.skin,tone);b.add(head.jaw,tone);
  b.fabric=STUFF.eye;b.fold=0;
  b.eye=new THREE.Vector3(0,head.lidY,-.075).applyMatrix4(b.frame).y-b.neck!.y;
  const centres=head.white.map(g=>{
    g.computeBoundingBox();
    const centre=g.boundingBox!.getCenter(new THREE.Vector3());
    b.add(g,0xcabfb3);
    return centre;
  });
  const iris=colour([0x4a3220,0x4a5133,0x485258,0x37281f][seedOf(f.id)%4]!);
  b.fold=1;
  head.iris.forEach((g,i)=>{
    const centre=centres[i]!;
    const tilt=f.holds?-.177:young?.021:-.027;
    g.translate(-centre.x,-centre.y,-centre.z).scale(1.022,1.022,1.022)
      .rotateX(tilt).translate(centre.x,centre.y,centre.z);
    g.computeBoundingBox();
    const box=g.boundingBox!,glint=box.getCenter(new THREE.Vector3());
    b.add(g,iris);
    b.oval([glint.x-.0018,glint.y+.0019,box.min.z-.00013],[.00079,.00065,.00039],colour(0xfff9e4,1.52),0,0,6);
  });
  b.eye=0;b.fold=0;b.fabric=STUFF.skin;
  head.shut.forEach(g=>b.add(g,tone));
  b.fabric=STUFF.hair;
  brows({...face,browThick:(face.browThick??1)*(woman?.65:young?.74:.96)},seed).forEach(g=>b.add(head.onFace(g),hair.clone().lerp(tone,woman?.189:.097).multiplyScalar(.84-.42*old)));
  if(!woman) {
    const mix=(x:number,y:number)=>Math.min(30,x/Math.max(.004,y));
    const tint:Point=[mix(tone.r,hair.r),mix(tone.g,hair.g),mix(tone.b,hair.b)];
    hairOf(cut,face,seed,style,false,tint).forEach(g=>b.add(g,hair));
    if(!young){
      const len=f.id==='joy'?.017:.027+old*.038+.01*r();
      beardOf(face,len,seed,{point:.26*r(),spread:.28+.37*r()},{droop:.11+.4*r()})
        .forEach(g=>b.add(head.onJaw(g),hair));
    }
  } else {
    // The hairline is inside the folded edge. The braid continues behind the ear.
    const scarf=f.id==='anxious'?0x895437:f.id==='mother'?0x983f2b:f.id==='sister'?0x4d565d:0xb7a280;
    b.fabric=STUFF.linen;
    const wrap=kerchief(face,seed,.008);
    // Hem follows the actual edge of the shared scarf.
    const edge=wrap[0]!.getAttribute('position');
    const ring:Array<THREE.Vector3>=[];
    const count=edge.count/17; // veilOf has sixteen rows plus the rim at full detail
    if(Number.isInteger(count) && count>2){
      for(let j=0;j<count;j++)ring.push(new THREE.Vector3().fromBufferAttribute(edge,3*count+j));
      b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring,true),count*2,.0016,4,true),colour(scarf,1.2));
    }
    // Fold the two side pieces into the brow seam. At a grazing angle
    // the free corner would otherwise cut across the forehead in a step.
    for(const k of [-1,1]){
      const piece=wrap[k>0?2:1]!,p=piece.getAttribute('position');
      const hem:THREE.Vector3[]=[];
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
        const upper=smooth(-.023,.035,y),edge=smooth(-.011,-.05,z);
        const fall=smooth(.046,.018,y)*smooth(-.098,-.036,y);
        const shift=.003*upper+.004*fall;
        p.setXYZ(j,x+k*shift,y+.011*upper*edge,z-(.004+.005*fall)*edge);
        if(j<17)hem.push(new THREE.Vector3().fromBufferAttribute(p,j));
      }
      piece.computeVertexNormals();
      const path=new THREE.CatmullRomCurve3(hem);
      b.add(new THREE.TubeGeometry(path,31,.0021,5,false),colour(scarf,1.34));
    }
    wrap.forEach(g=>b.add(g,scarf));
    const side=seedOf(f.id)%2?1:-1;
    b.fabric=STUFF.hair;
    for(let j=0;j<3;j++)b.add(surface(6,22,(u,v)=>{
      const a=j*tau/3+v*25, w=.009*(1-v*.57);
      return [side*(.07+.049*v)+w*(cos(a)+cos(u*tau)),-.041-v*.293,.056-.161*v+w*(sin(a)+sin(u*tau))];
    },undefined,{thin:(_,v)=>.24+.49*v}),hair);
    if(f.id==='mother'){
      b.fabric=STUFF.metal;
      for(const k of [-1,1])b.add(new THREE.TorusGeometry(.016,.0017,5,21).rotateY(.7*k).translate(.085*k,-.04,-.031),0xb38644);
    }
  }
  return true;
}
