import {locks} from './locks';
import * as THREE from 'three';
import type {Figure} from '../../../types/sandbox';
import {faceFor, looksOf} from '../people';
import {detailedHead} from '../heads';
import {hairOf,hairLine,brows,beardOf,kerchief,wimple,surface} from '../figure';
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
  if(young)Object.assign(face,{nose:.66,noseLen:.71,jaw:.81,browThick:.62,eyeSize:1.16,squint:[0,0]});
  const old=young?0:looks?.old??smooth(22,70,f.years??30),seed=.4+60*r();
  const cut=young||f.id==='joy'||r()<.39?'short':'long';
  const style={temple:old*.64,bald:old*.42,volume:young?.24:.04+.14*r(),
    fringe:young?.84:.08+.36*r(),part:r()-.5,curl:.47*r(),nape:.26+.45*r(),burn:young?.01:.83};
  const head=detailedHead(f.id,face,0,{seed,old,woman,heavy:young?.78:looks?.stout??0,mood:f.id==='joy'||f.id==='mother'||f.id==='guest'?1:young||f.id==='listener'?2:woman?0:Math.floor(r()*4)},
    woman,1,undefined,undefined,woman,woman?undefined:hairLine(cut,seed,style));
  if(!head)return false;

  // Keep the shared eye centres. Shorten the lower face and
  // give the cheek pad its own volume on the scene copy, including the lip.
  if(young){
    const pad=(g:THREE.BufferGeometry)=>{
      const p=g.getAttribute('position');
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const mid=Math.exp(-(((Math.abs(x)-.035)/.021)**2+((y+.037)/.025)**2))*smooth(-.024,-.061,z);
        const low=smooth(-.009,-.085,y)*smooth(-.137,-.104,y);
        const nose=Math.exp(-((x/.016)**2+((y+.029)/.018)**2))*smooth(-.084,-.099,z);
        const dy=y-head.lidY;
        const socket=Math.exp(-(((Math.abs(x)-.029)/.016)**2+(dy/.011)**2))*smooth(-.036,-.067,z);
        // With the lowered child's hair line the dome of the scalp touched
        // the inner whorl when viewed from above. Allow for the full nod.
        const crown=smooth(.071,.107,y);
        p.setXYZ(i,x*(1+.136*mid-.05*crown),y+.0146*low+.58*dy*socket-.006*crown,
          z*(1-.048*crown)-.0068*mid+.006*nose);
      }
      return g;
    };
    pad(head.skin);pad(head.jaw);
    for(const g of [...head.iris,...head.white,...head.shut]){
      g.computeBoundingBox();const centre=g.boundingBox!.getCenter(new THREE.Vector3());
      g.translate(-centre.x,-centre.y,-centre.z).scale(1.077,1.128,1.029).translate(centre.x,centre.y,centre.z);
    }
  }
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
    const hairpieces=hairOf(cut,face,seed,style,false,tint);
    if(young){
      for(const g of hairpieces){
        const p=g.getAttribute('position');
        for(let j=0;j<p.count;j++){
          const y=p.getY(j);
          p.setY(j,y+.0043*smooth(.068,.113,y));
        }
      }
      locks(b,hairpieces[0]!,seedOf(f.id),hair,true);
    }
    hairpieces.forEach(g=>b.add(g,hair));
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
    // Shallow pleats converge above the ear and fall behind the shoulders.
    // Do not swing either the long back panel or the ties through the tunic.
    for(const [index,g] of wrap.entries()){
      const p=g.getAttribute('position');
      for(let j=0;j<p.count;j++){
        point.fromBufferAttribute(p,j);
        const {x,y,z}=point;
        if(index===0){
          const a=Math.atan2(x,-z),edge=smooth(.13,.052,y);
          const pleat=.0047*sin(6*a+seed+15*y)+.0026*sin(9*a+seed-27*y);
          const ease=.0047+pleat*(.36+.76*edge);
          point.x+=sin(a)*ease;point.z-=cos(a)*ease;
          point.y+=.0018*sin(55*x+seed)+.0035*edge*sin(3*a+seed)+.002*cos(a*9+seed)*edge;
        }else if(index===3){
          const tail=point.clone();tail.z+=.009*sin(x*91+12*y+seed);
          tail.y+=.009*cos(25*x+seed);
          point.lerp(tail.applyMatrix4(rest),smooth(-.039,-.15,y));
        }else if(index>=4){
          const t=smooth(-.124,-.206,y);
          const root=point.clone();
          root.z=-.127-.051*t-.004*sin(x*178+y*21)+.58*(z+.095);
          root.y+=.002*t;root.x+=.022*t;
          point.lerp(root.applyMatrix4(rest),.88+.12*t);
        }else{
          const t=smooth(-.065,-.14,y);
          point.x+=Math.sign(x)*(.0022*sin(88*z+19*y)+.0017*sin(147*y+seed));
          point.lerp(point.clone().applyMatrix4(rest),.54*t);
        }
        p.setXYZ(j,point.x,point.y,point.z);
      }
      g.computeVertexNormals();
    }
    // Fold the lower corners around the knot. The collar sits behind
    // these folds even when the mother inclines her head.
    const throat=wimple(seed);
    const tp=throat.getAttribute('position');
    for(let i=0;i<tp.count;i++){
      point.fromBufferAttribute(tp,i);
      const u=smooth(-.057,-.142,point.y),front=smooth(-.007,-.062,point.z);
      const tip=point.clone();
      tip.z-=u*front*(.065+.006*cos(162*point.y+11*point.x));
      tip.y+=u*(.012*sin(22*point.x+.6)+.006*sin(36*point.z));
      tip.x*=1+.23*u;
      point.lerp(tip.applyMatrix4(rest),u);
      tp.setXYZ(i,point.x,point.y,point.z);
    }
    throat.computeVertexNormals();
    wrap.push(throat);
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
    wrap.forEach((g,index)=>{
      const old=b.neck;
      if(index>=3)b.neck=null;
      b.add(g,index===0?scarf:colour(scarf,.91+.075*sin(index+seed)));
      b.neck=old;
    });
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
