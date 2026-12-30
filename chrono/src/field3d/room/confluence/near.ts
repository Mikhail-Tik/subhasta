import {parting,wetLocks} from './parting';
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
/** P-17 supplies the head itself (including the child's traits), skin coordinates,
 * eyes, eyelids and facial hair. Keep the pose and the two hands of the local rig.
 * Children use faceFor's age/height adjustments rather than an adult portrait. */
export function nearHead(b:Batch,f:Figure,body:THREE.Matrix4,tone:THREE.Color,hair:THREE.Color){
  // Select among the shared kit's variations, keeping the same face wherever
  // that person is seen. Both women are looking down at the baby.
  const variant=f.id==='mother'?3:f.id==='anxious'?2:f.id==='little-son'?4:f.id==='joy'?1:0;
  const face=faceFor(f,variant,988),looks=looksOf(f),r=rng(seedOf(f.id));
  const woman=f.dress==='rus-woman',young=(f.years??30)<16;
  if(young)Object.assign(face,{nose:.66,noseLen:.71,jaw:.81,browThick:.62,eyeSize:1.12,rough:.78,squint:[0,0],gaze:[0,0]});
  const old=young?0:looks?.old??smooth(22,70,f.years??30),seed=.4+60*r();
  const cut=young||f.id==='joy'||f.id==='father'||f.id==='guest'?'short':'long';
  // The bank has no recorded hair colours. Keep the same man recognisable
  // at the waterline, in profile and on returning from below.
  const hues:Record<string,number>={guest:0xb48a54,uncle:0x64412a,father:0x97522c,
    friends:0x4d3226,neighbour:0x887056,kin:0x78624a,'little-son':0x966340};
  if(hues[f.id])hair.setHex(hues[f.id]!);
  const style={temple:old*.64,bald:old*.42,volume:young?.24:.04+.14*r(),
    fringe:young?.84:.08+.36*r(),part:r()-.5,curl:.47*r(),nape:.26+.45*r(),burn:young?.01:.83};
  if(f.id==='father')Object.assign(style,{temple:.28,volume:.097,fringe:.12,part:.33,curl:.61,bald:0});
  if(f.id==='guest')Object.assign(style,{volume:.39,fringe:.86,part:-.31,curl:.19,burn:.13});
  if(f.id==='uncle')Object.assign(style,{volume:.27,bald:.24,temple:.4,fringe:.17,nape:.77});
  if(f.id==='friends')Object.assign(style,{volume:.42,part:.28,curl:.92,fringe:.34,nape:.53});
  const head=detailedHead(f.id,face,0,{seed,old,woman,heavy:young?.78:looks?.stout??0,mood:f.id==='joy'||f.id==='mother'||f.id==='guest'?1:young||f.id==='listener'||f.id==='sister'?2:woman?0:Math.floor(r()*4)},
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
        p.setXYZ(i,x*(1+.175*mid-.05*crown),y+.016*low+(.43+(f.id==='little-son'?.22*smooth(-.003,.003,dy):0))*dy*socket-.006*crown,
          z*(1-.048*crown)-.0073*mid+.0075*nose);
      }
      return g;
    };
    pad(head.skin);pad(head.jaw);
    // Scale a whole eye about its own globe. Using the cap's bounding
    // box instead could put the pupil inside the sclera at grazing angles.
    head.white.forEach((ball,i)=>{
      ball.computeBoundingBox();
      const centre=ball.boundingBox!.getCenter(new THREE.Vector3());
      for(const g of [ball,head.iris[i]!,head.glint[i]!,head.shut[i]!]){
        g.translate(-centre.x,-centre.y,-centre.z).scale(1.071,1.102,1.029)
          .translate(centre.x,centre.y,centre.z);
      }
    });
  }
  // Rig the bottom edge of the shared collar to the shirt. The head and eyes turn
  // together, the very last rings of neck stay attached when looking down.
  const rest=b.frame.clone().invert().multiply(body).multiply(new THREE.Matrix4().makeTranslation(0,1.585,-.012));
  const point=new THREE.Vector3();
  for(const g of [head.skin,head.jaw]){
    const positions=g.getAttribute('position');
    for(let i=0;i<positions.count;i++){
      point.fromBufferAttribute(positions,i);
      if(f.id==='father' && point.y>.06){
        const scale=smooth(.06,.109,point.y);
        positions.setXYZ(i,point.x*(1-.046*scale),point.y-.006*scale,point.z*(1-.058*scale));
      }
      const w=smooth(-.074,-.13,point.y)*smooth(-.089,-.043,point.z);
      if(w>.001){
        const root=point.clone();
        if(young){
          const collar=smooth(-.071,-.12,point.y);
          root.x*=1-.22*collar;root.z*=1-.21*collar;
          root.y-=.017*collar;
        }
        root.applyMatrix4(rest);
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
  const iris=f.id==='little-son'?colour(0x647062):colour([0x4a3220,0x4a5133,0x485258,0x37281f][seedOf(f.id)%4]!);
  b.fold=1;
  head.iris.forEach((g,i)=>{
    const centre=centres[i]!;
    const tilt=f.holds?-.177:young?-.135:-.027;
    const radius=young?1.027:1.024;
    const project=(part:THREE.BufferGeometry)=>part.translate(-centre.x,-centre.y,-centre.z)
      .scale(radius,radius,radius).rotateX(tilt).rotateY(young?.031*Math.sign(centre.x):0)
      .translate(centre.x,centre.y,centre.z-(young?.00033:0));
    b.add(project(g),iris);
    if(young)b.fold=2;
    b.add(project(head.glint[i]!),colour(0xfff9e4,young?2.34:1.49));
    b.fold=1;
  });
  b.eye=0;b.fold=0;b.fabric=STUFF.skin;
  head.shut.forEach(g=>b.add(g,tone));
  b.fabric=STUFF.hair;
  brows({...face,browThick:(face.browThick??1)*(woman?.65:young?.74:.96)},seed).forEach(g=>b.add(head.onFace(g),hair.clone().lerp(tone,woman?.189:young?.245:.097).multiplyScalar(.84-.42*old)));
  if(f.id==='little-son' && parting()){
    wetLocks(b,face,hairLine(cut,seed,style),hair,tone);
  }else if(!woman) {
    const mix=(x:number,y:number)=>Math.min(30,x/Math.max(.004,y));
    const tint:Point=[mix(tone.r,hair.r),mix(tone.g,hair.g),mix(tone.b,hair.b)];
    const hairpieces=hairOf(cut,face,seed,style,true,tint);
    if(young || f.id==='father'){
      for(const g of hairpieces){
        const p=g.getAttribute('position');
        for(let j=0;j<p.count;j++){
          const y=p.getY(j);
          p.setY(j,y+.0043*smooth(.068,.113,y));
        }
      }
      locks(b,hairpieces[0]!,seedOf(f.id),hair,true);
      if(f.id==='little-son'){
        // The roots are on P-17's actual hairline. Only the wet tips
        // descend, each lock independently, and stop above the eyes.
        const cap=hairpieces[0]!.getAttribute('position');
        for(let i=0;i<60;i++){
          const x=cap.getX(i),y=cap.getY(i),z=cap.getZ(i);
          if(z>-.064 || y<.039 || Math.abs(x)>.062)continue;
          const fall=.014+.017*(.5+.5*sin(i*2.6));
          const gain=colour(0x58371f,.67+.18*sin(i*2.7));
          const lock=surface(2,8,(u,v)=>{
            const width=(.005+.002*sin(i))*(1-v*v),s=x+.009*v+.002*sin(4*v+i);
            return [s+width*(u-.5),y+.012-.022*v,
              z-.006*v-.002*cos(u*3.14)-.002*sin(6*v+i)];
          },undefined,{open:true,thin:(_,v)=>.7*v});
          // Encode length in the existing per-vertex patch slot.
          const count=lock.getAttribute('position').count;
          const travel=new THREE.BufferAttribute(new Float32Array(count*3),3);
          for(let j=0;j<count;j++)travel.setZ(j,-8-fall*(Math.floor(j/3)/8)**2);
          lock.setAttribute('atlas',travel);b.add(lock,gain);
        }
      }
    }
    hairpieces.forEach(g=>b.add(g,hair));
    if(!young){
      const len=f.id==='guest'?0:f.id==='father'?.012:f.id==='friends'?.067:f.id==='joy'?.017:.027+old*.038+.01*r();
      const thin=f.id==='guest'||f.id==='father';
      const beard={point:f.id==='friends'?.58:.26*r(),spread:.17+.42*r(),thick:thin?.44:.71+.23*r(),span:.86+.14*r()};
      const lip={k:.79+.28*r(),thick:thin?.61:.77+.32*r(),droop:.39*r(),fall:.003+.011*r()};
      beardOf(face,len,seed,beard,lip).forEach(g=>b.add(head.onJaw(g),hair));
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
          const a=Math.atan2(x,-z),edge=smooth(.127,.046,y),brow=smooth(.04,.089,-z);
          // Bias-cut cloth pulled obliquely towards the knot. A fold has
          // one broad lit side, a narrow trough and loses height at the crown.
          const angle=a*6.3+seed+17*y+1.1*sin(3*a-23*y);
          const pleat=.0072*sin(angle)+.0034*sin(angle*2+.83)+.0047*cos(12*a-34*y);
          const ease=(.0054+pleat)*(.38+.79*edge)*smooth(.015,.079,Math.hypot(x,z));
          point.x+=sin(a)*ease;point.z-=cos(a)*ease;
          point.y+=edge*(.004*sin(3*a+seed)+.0027*cos(a*9+seed))
            +.0054*sin(46*x+seed)*brow-.009*brow*edge+.004*cos(a*4+seed)*smooth(.13,.08,y);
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
      const fold=cos(112*point.y+23*point.x+seed);
      tip.z-=u*front*(.056+.008*fold+.009*cos(59*point.x+31*point.y));
      tip.y-=u*front*(.011+.011*fold);
      tip.y+=u*(.012*sin(22*point.x+.6)+.006*sin(36*point.z));
      tip.x*=1+.23*u;
      point.lerp(tip.applyMatrix4(rest),u);
      tp.setXYZ(i,point.x,point.y,point.z);
    }
    throat.computeVertexNormals();
    wrap.push(throat);
    // The lower edge doubles back under the chin. The tucked half sits
    // higher on one cheek and opens out in an uneven fan at the collar.
    const sideFold=sin(seed+.14)>.3?1:-1;
    b.add(surface(41,12,(u,v)=>{
      const s=u*2-1,fall=1-s*s, pleat=sin(v*11+1.33*s+seed);
      const depth=.006*pleat+.009*sin(v*3.14);
      return [s*(.084+.019*v),-.046-.073*fall-.036*v+s*.015*sideFold+.004*pleat,
        -.023-.085*fall-.007*v-depth];
    },(u,v)=>.96+.18*sin(11*v+2.66*u+seed-.49),{open:true}),scarf);
    // Hem follows the actual edge of the shared scarf.
    const edge=wrap[0]!.getAttribute('position');
    const ring:Array<THREE.Vector3>=[];
    const count=edge.count/17; // veilOf has sixteen rows plus the rim at full detail
    if(Number.isInteger(count) && count>2){
      for(let j=0;j<count;j++)ring.push(new THREE.Vector3().fromBufferAttribute(edge,3*count+j));
      const rolled=new THREE.CatmullRomCurve3(ring,true);
      const high=ring.map((_,j)=>new THREE.Vector3().fromBufferAttribute(edge,8*count+j));
      const crown=new THREE.CatmullRomCurve3(high,true);
      // A second turn of the same linen. Its diagonal pull changes across
      // the brow. The raised first fold shades the tucked edge below it.
      b.add(surface(count*2,9,(u,v)=>{
        const hem=rolled.getPoint(u),upper=crown.getPoint(u),a=Math.atan2(hem.x,-hem.z);
        const fall=.57+.22*sin(a+.48*seed)+.13*sin(3*a+seed);
        const s=v*fall;
        const q=hem.lerp(upper,s);
        const ridge=sin(v*9.5+.41*sin(a*5+seed));
        const depth=.004+.006*sin(Math.PI*v)+.0039*ridge-.009*smooth(.83,1,v);
        const slack=.0057*sin(a*3.1+seed)+.002*sin(8*a+seed);
        return [q.x+sin(a)*depth,q.y-.0065+slack*(1-v)+.012*sin(v*1.72),q.z-cos(a)*depth];
      },(u,v)=>.95+.15*cos(v*9.5+.41*sin(tau*5*u+seed))+.073*sin(u*tau*5+seed)),scarf);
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
