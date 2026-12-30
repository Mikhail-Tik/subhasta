import { Sleeves,sleeveShader } from './gesture';
import { reunion } from './shoal';
import { firstDip } from './rite';
import { nearHead } from './near';
import { skinUniforms,SKIN_FRAGMENT } from '../skin';
import { campPortrait } from './portrait';
import {littleOne} from './infant';
import * as THREE from 'three';
import type { Figure } from '../../../types/sandbox';
import { atDetail, beardOf, brows, ear, eyes, hairOf, hand, head, kerchief, lids, mouth, surface, traitsOf, trunkAt, veilOf } from '../figure';
import type { Contact } from './ground';
import { CLOTH_EDGE, clothPars, clothColor, clothNormal, FOLD, STUFF, faceCode } from '../cloth';
import { locks, whiskers } from './locks';
import { detailedHead } from '../heads';
import { rng, seedOf, smooth } from '../wind';
import { Batch, colour, solid, tau, type Point } from './batch';

// Keep scripted gestures, walking routes and all historical persons with the shared skeleton.
export const staged = (f:Figure) => !f.path && !f.does?.length && (f.dress==='rus-woman' || f.dress==='rus-man' && f.pose!=='row');
const {sin,cos} = Math;
const linen = [0xa89a83,0x79543f,0x9d8060,0xb6ad99,0x736854,0x707575,0x8b6351,0x615950];
const dye = [0x8d4230,0x88542e,0x4d5140,0x465254,0x5d3020,0x73513b];
const down = new THREE.Vector3(0,-1,0);
export function faceFor(id:string, age:number) {
  const seed = seedOf(id) / 7441595, old=smooth(37,76,age);
  const face=traitsOf(seed,old,age<13?.78:.3+.23*cos(seed));
  if(age<15) Object.assign(face,{jaw:.84, long:.93,nose:.66, noseLen:.76, eyeSize:1.14, forehead:.83,browH:.85});
  if(id==='mother') Object.assign(face,{jaw:.88,nose:.83,noseW:.85,browSlant:.95,eyeSize:1.09,browThick:.76});
  if(id==='cold'||id==='grandfather') Object.assign(face,{squint:[.75,.68],browSlant:-.65});
  return {face,seed,old};
}

function portrait(b:Batch, f: Figure, skin:THREE.Color, fine:boolean) {
  const age=f.years??32, {face,seed,old}=faceFor(f.id,age);
  const woman=f.dress==='rus-woman', r=rng(seedOf(f.id));
  const hair=colour([0x36251d,0x4b382b,0x553424,0x845633,0x2c201b][Math.floor(r()*5)]!).lerp(colour(0xb1a798),old**1.4);
  const skull = b.frame.clone(), small=age<11?1.085:age<16?1.1:1;
  const turn = f.holds ? .36 : f.id==='little-son' ? -.8 : f.id==='grandfather' ? -.12 : r()*.84-.42;
  const nod = f.holds ? -.47 : age<13 ? .105 : f.id==='cold'?-.26:r()*.38-.22;
  b.frame.multiply(new THREE.Matrix4().makeTranslation(0,1.585,-.012))
    .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(nod,turn,.23*r()-.115,'YXZ')))
    .multiply(new THREE.Matrix4().makeScale(small,small,small));
  b.neck = new THREE.Vector3(0,-.062,0).applyMatrix4(b.frame);
  if(fine || f.depth || f.years){
    if(!fine || !nearHead(b,f,skull,skin,hair))campPortrait(b,f,skin,hair,old,skull,fine);
    b.eye=0;b.fabric=STUFF.linen;b.fold=0;b.neck=null;b.frame=skull;
    return;
  }
  const fineHead = fine ? detailedHead('river/'+f.id,face,0,{seed,old,heavy:age<15?.46:.15}) : null;
  const lip=fineHead?.jaw.clone();
  if (fineHead) {
    // Blend out the turn below the jaw. Keep the full circumference of the
    // neck and lower its cut edge into the collar in torso space.
    const rest=b.frame.clone().invert().multiply(skull)
      .multiply(new THREE.Matrix4().makeTranslation(0,1.585,-.012));
    const pos=fineHead.skin.getAttribute('position'), tint=fineHead.skin.getAttribute('tint');
    const vertex=new THREE.Vector3();
    for(let i=0;i<pos.count;i++) {
      vertex.fromBufferAttribute(pos,i);
      const {x,y,z}=vertex, neck=smooth(-.062,-.111,y)*smooth(-.095,-.045,z);
      const hollow=smooth(-.092,-.114,y)*smooth(-.158,-.121,y)*smooth(-.01,-.071,z);
      vertex.z+=.021*hollow;
      if(neck>0) {
        const taper=1-.23*smooth(-.097,-.12,y);
        const dest=new THREE.Vector3(x*taper,y-.041*smooth(-.105,-.127,y),.006+z*taper).applyMatrix4(rest);
        vertex.lerp(dest,neck);
        pos.setXYZ(i,vertex.x,vertex.y,vertex.z);
      }
      const cheek=Math.exp(-(((Math.abs(x)-.043)/.021)**2+((y+.023)/.019)**2))*smooth(-.02,-.062,z);
      const shade=1-.38*smooth(-.067,-.115,y);
      const flush=.13*cheek+.045*neck;
      tint.setXYZ(i,tint.getX(i)*(1+flush)*shade,tint.getY(i)*(1-.73*flush)*shade,tint.getZ(i)*(1-.41*flush)*shade);
    }
    // Relax the stretched triangles under the jaw, keeping the lip seam intact.
    const ix=fineHead.skin.index!.array, sum=new Float32Array(4*pos.count);
    for(let pass=0;pass<6;pass++) {
      sum.fill(0);
      for(let i=0;i<ix.length;i++){
        const a=ix[i]!*4, j=ix[i%3===2?i-2:i+1]!;
        sum[a]!+=pos.getX(j); sum[a+1]!+=pos.getY(j); sum[a+2]!+=pos.getZ(j); sum[a+3]!++;
      }
      for(let i=0;i<pos.count;i++){
        const n=sum[i*4+3]!, y=pos.getY(i);
        if(!n || y>-.074) continue;
        const avg=new THREE.Vector3(sum[i*4],sum[i*4+1],sum[i*4+2]).divideScalar(n);
        vertex.fromBufferAttribute(pos,i).lerp(avg,.67*smooth(-.074,-.09,y)*smooth(-.167,-.145,y));
        pos.setXYZ(i,vertex.x,vertex.y,vertex.z);
      }
    }
    fineHead.skin.computeVertexNormals();
    b.fabric=STUFF.skin;
    b.fold=faceCode(1.585+fineHead.lidY,old,woman||age<18?0:.44);
    b.add(fineHead.skin,skin); b.add(fineHead.jaw,skin);
    b.eye = new THREE.Vector3(0,fineHead.lidY,-.075).applyMatrix4(b.frame).y-b.neck.y;
    b.fabric=STUFF.eye; b.fold=0;
    fineHead.white.forEach(g=>b.add(g,0xcabfb6));
    const pupil=colour([0x4c5a52,0x51372b,0x475961,0x5b492e][seedOf(f.id)%4]!);
    for(const g of fineHead.iris){
      g.computeBoundingBox();
      const box=g.boundingBox!.clone(), c=box.getCenter(new THREE.Vector3());
      b.add(g,pupil);
      b.oval([c.x-.0016,c.y+.0007,box.min.z-.00023],[.00084,.00075,.00034],colour(0xfff9dc,1.65),0,0,5);
    }
    b.eye=0;
    b.fabric=STUFF.skin;
    fineHead.shut.forEach(g=>b.add(g,skin));
    b.fabric=STUFF.hair;
    brows({...face,browThick:(face.browThick??1)*.56,browH:old>.6?-1:face.browH},seed).forEach(g=>b.add(fineHead.onFace(g),hair.clone().lerp(skin,.11).multiplyScalar(1-.61*old)));
  } else {
    b.add(head(face,skin,hair),0xffffff);
    const eye = eyes(face);
    eye.white.forEach(g=>b.add(g,0xb7aaa0)); eye.iris.forEach(g=>b.add(g,0x362a1f));
    brows(face,seed).forEach(g=>b.add(g,hair));
    lids(face).forEach(g=>b.add(g,skin));
    mouth(face).forEach(g=>b.add(g,0x864438));
  }
  if(!fineHead) for(const side of [-1,1]) b.add(ear(side,face),skin);
  b.fabric=STUFF.linen;
  const covered=woman && age>18 && f.id!=='cold';
  if (covered) {
    const ker=f.id==='anxious'?0x725944:f.id==='mother'?0x9c4630:r()>.46?0xbeaf8c:0x5b5652;
    if(fine) {
      b.fabric=STUFF.hair;
      hairOf('short',face,seed,{fringe:.44,volume:.05},false).forEach(g=>b.add(g,hair));
      b.fabric=STUFF.linen;
    }
    kerchief(face,seed).forEach(g=>b.add(g,ker));
    if (f.id==='mother') {
      b.add(veilOf(face,.014,.071,-.046,-.128,seed),0x88402b);
      for(const k of [-1,1]){
        b.add(new THREE.TorusGeometry(.017,.0021,6,24).rotateY(.7*k).translate(.081*k,-.036,-.028),0xb38644);
      }
    }
  } else {
    b.fabric=STUFF.hair;
    const tint:Point=[skin.r/hair.r,skin.g/hair.g,skin.b/hair.b];
    const short=age<15 || r()<.26;
    const cap=hairOf(short?'short':'long',face,seed,{temple:old, fringe:age<15?.84:woman?.39:.11, part:r()-.5, curl:.39, volume:.16, nape:r()},fine,tint);
    if(fine) locks(b,cap[0]!,seedOf(f.id),hair,short);
    cap.forEach(g=>b.add(g,hair));
    if(!woman && age>24) {
      beardOf(face,.021+r()*.041+.034*old,seed,{point:r(),spread:r()*.53},{droop:r()*.32}).forEach((g,i)=>{
        if(lip && i===0) { whiskers(b,lip,hair); g.dispose(); }
        else {
          if(lip) {
            lip.computeBoundingBox();
            const drop=Math.max(-.023,Math.min(.009,lip.boundingBox!.max.y+.058));
            const p=g.getAttribute('position');
            for(let j=0;j<p.count;j++) p.setY(j,p.getY(j)+drop*smooth(.058,.025,Math.abs(p.getX(j))));
          }
          b.add(g,hair);
        }
      });
    }
  }
  lip?.dispose();
  // Swept wet locks. Each tapers to a point and emerges under the scarf
  // or inside the crown, just forward of the ear.
  b.fabric=STUFF.hair;
  if(fine) for(const side of [-1,1]) for(let i=0;i<7;i++){
    const z=-.032+.022*r(), end=-.008-.052*r(), k=r()*.009;
    const path=new THREE.CatmullRomCurve3([
      new THREE.Vector3(side*.053,.075,z-.02),new THREE.Vector3(side*(.068+k),.038,z),
      new THREE.Vector3(side*(.073+k),.003,z-.002),new THREE.Vector3(side*(.067+k),end,z-.013*r())
    ]);
    b.add(surface(3,6,(u,v)=>{
      const p=path.getPoint(v), a=tau*u, w=.0019*(1-v**2)+.0001;
      return [p.x+w*cos(a),p.y,p.z+w*sin(a)];
    }),hair.clone().lerp(skin,.04+r()*.075));
  }
  b.fabric=STUFF.linen;
  b.neck=null;
  b.frame=skull;
}

/** Sew a sleeve along a bent arm with its own narrowing cuff. The hand's local down
 * axis follows the wrist so that the folded fingers touch the other arm or the bundle. */
function sleeve(b:Batch, side:number, pose:string, paint:THREE.Color, skin:THREE.Color, seed:number, rig?:Sleeves,id='') {
  const reach = pose==='carry', folded=pose==='cold'||pose==='heart', high=pose==='pray';
  const shoulder:Point=[side*.161,1.334+.008*sin(seed+side),0];
  const elbow:Point=[side*(reach?.24:.219)+.009*sin(seed),reach?1.085:1.064,-(reach?.145:folded?.14:high?.142:pose==='race'?-.058:.025)];
  const wrist:Point=pose==='ride'?[side*.147,1.28,-.183]
    :pose==='rail'&&side===1?[.56,1.075,-.179]
    :pose==='race'?[side*.19,1.13,-.264]
    :pose==='whisper'&&side===1?[.087,1.52,-.148]
    :pose==='answer'&&side===-1?[-.26,1.23,-.261]
    :pose==='seat'?[side*.113,1.119,-.2]
    :pose==='heart'?(side===1?[.045,1.19,-.169]:[-.26,.89,-.125])
    : reach?[side*.075,1.176-side*.055,-.302]
    : folded?[-side*.087,1.242-side*.051,-.148]
    : high?[side*.047,1.256,-.261]:[side*(.179+.018*cos(seed+side)),.813+.012*sin(seed+side),-.107+.046*sin(seed+side)];
  if(pose==='rail' && side===1){
    wrist[0]=.517;wrist[1]=1.002;wrist[2]=-.114;
    elbow[0]=.315;elbow[1]=1.115;
  }
  if(pose==='whisper' && side===1){elbow[1]=1.214;elbow[2]=-.196;}
  const verts=[shoulder,elbow,wrist].map(p=>new THREE.Vector3(...p));
  const curve=new THREE.CatmullRomCurve3(verts,false,'catmullrom',.44);
  const radial=new THREE.Vector3(0,0,1);
  b.fold=FOLD.sleeve;
  const start=b.count,rows:number[]=[];
  b.add(surface(14,16,(u,v)=>{
    if(rig)rows.push(v);
    const a=u*tau, c=curve.getPoint(v), dir=curve.getTangent(v);
    const right=new THREE.Vector3().crossVectors(dir,radial).normalize(), front=new THREE.Vector3().crossVectors(right,dir);
    const bend=Math.exp(-(((v-.5)/.17)**2)), wrist=smooth(.87,1,v);
    const splash=smooth(.27,-.024,c.y-b.sway[2]);
    // Folds fan out from the inside elbow in long runs. Wet linen
    // sticks between the ridges and pools against the wrist seam.
    const fan=a*3+v*2.81+seed+1.19*bend;
    const fold=.005*sin(fan)+.0029*sin(a*6-v*4)+bend*.006*cos(v*31+2.6*sin(a)+seed)
      +.006*splash*(.65+sin(fan)*.35)*cos(a*4-v*5+seed);
    const buoyancy=.017*Math.exp(-(((c.y-b.sway[2]+.08)/.089)**2))*(.7+.3*cos(3*a+seed));
    const son=id==='little-son';
    if(son)c.addScaledVector(dir,-.032*smooth(.83,1,v));
    const crease=son?.006*cos(4*a+v*7+.61*bend)*(.43+.57*sin(Math.PI*v)):0;
    const w=(.073-.032*v+.01*sin(Math.PI*v)-.007*splash-.006*wrist+fold+buoyancy)*(son?.796+.073*v:1)+crease;
    return c.addScaledVector(right,w*cos(a)).addScaledVector(front,w*sin(a)).toArray();
  },(u,v)=>.91+.067*sin(u*tau*3+v*3+seed)+.034*sin(7*tau*u+v*9+seed),{least:6,around:7}),paint);
  const patch=b.count;
  b.oval(shoulder,id==='little-son'?[.058,.052,.056]:[.073,.069,.077],paint);
  const dir = verts[2]!.clone().sub(verts[1]!).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(down,dir);
  const cuff=b.count;
  b.add(new THREE.CylinderGeometry(.043,.042,.027,12).scale(id==='little-son'?.828:1,1,id==='little-son'?.828:1).translate(0,id==='little-son'?.034:0,0).applyQuaternion(q).translate(...wrist),paint.clone().multiplyScalar(.6));
  if(pose==='rail' && side===1)dir.set(.38,-.64,-.22).normalize();
  else if(pose==='whisper' && side===1) dir.set(-.48,.69,.33).normalize();
  else if(reach) dir.set(-side,.54,.12).normalize();
  else if(pose==='heart') dir.set(-.41,side,.32).normalize();
  else if(folded) dir.set(-side,.44,.45).normalize();
  else if(high) dir.set(-side*.16,1,.31).normalize();
  q.setFromUnitVectors(down,dir);
  if (folded) q.premultiply(new THREE.Quaternion().setFromAxisAngle(dir,side*1.3));
  b.fabric=STUFF.skin; b.fold=0;
  const index=rig?.bind(id,side,b.sway[0]+.24*side,b.frame.clone(),[shoulder,elbow,wrist],q);
  if(index!==undefined){
    b.sleeve(patch,index,0,0,0,cuff);
    // The shoulder patch ends where the cuff begins.
    b.sleeve(cuff,index,1,0);
    for(let i=rows.length-1;i>=0;i--)b.sleeve(start+i,index,smooth(.32,.69,rows[i]!),0,0,start+i+1);
  }
  if(id==='little-son' && index!==undefined){
    const knuckle=b.count;
    const grip=new THREE.SphereGeometry(1,12,7).scale(.022,.04,.026).translate(-.001*side,-.007,0);
    const arm=new THREE.SphereGeometry(1,10,6).scale(.024,.045,.027).translate(0,.017,0);
    b.add(arm.applyQuaternion(q).translate(...wrist),skin);
    b.sleeve(knuckle,index,1,0);
    b.add(grip.applyQuaternion(q).translate(...wrist),skin);
    b.sleeve(b.count-grip.getAttribute('position').count,index,1,1);
  }
  const clasp=id==='little-son'?hand([0,0,0],side,.79):undefined;
  hand([0,0,0],side,id==='little-son'?.34:reach?.28:.14).forEach((g,i)=>{
    const first=b.count;
    if(clasp && i>0){
      // Keep the four fingertips distinct on the folded selvage. The
      // thumb lies across the fold and closes later than the knuckles.
      for(const piece of [g,clasp[i]!]){
        const p=piece.getAttribute('position');
        for(let j=0;j<p.count;j++){
          const rows=p.count/6, v=Math.floor(j/6)/(rows-1),d=i<5?i-2.43:-1.22;
          if(piece===clasp[i]){
            // A long middle phalanx goes over the hem and the pad of
            // the last one presses back against it. Each finger wraps
            // around the same roll with a slightly different radius.
            const a=j%6*tau/6,bend=(3.47+.107*i)*v;
            const r=(i===5?.0112:.0096-.00036*Math.abs(d))*(1-.16*v)*(v===1?.27:1);
            const flex=.02+(i===2?.003:i===4?-.003:0);
            const radius=flex+r*cos(a);
            if(i<5)p.setXYZ(j,-side*(.005+flex-radius*cos(bend)),
              -.077-radius*sin(bend)+(i===4?.005:0),
              -.029+.018*(i-1)+.0016*sin(3*v+i)+r*sin(a));
            else p.setXYZ(j,-side*(.008+.037*sin(1.82*v)+r*cos(a)),
              -.019-.066*v,-.018-.016*sin(3.9*v)+r*sin(a));
          }else p.setZ(j,p.getZ(j)+d*.0018*(.38+v));
          // Round the last ring and shade the flexion creases independently.
          const tint=piece.getAttribute('tint');
          const valley=.31*Math.exp(-(((v-.42)/.077)**2))+.18*Math.exp(-(((v-.685)/.046)**2));
          tint.setXYZ(j,1.04-valley,.90-valley,.81-valley);
        }
      }
    }
    if(clasp){
      // Store the displacement of each phalanx into a grip in the
      // unused patch slot of the child's fingers. The wet hand and the
      // closed one share the wrist, topology, knuckles and skin.
      if(i){
        const a=g.getAttribute('position'),bent=clasp[i]!.getAttribute('position');
        const delta=new THREE.BufferAttribute(new Float32Array(a.count*3),3);
        const axes=new THREE.Matrix3().setFromMatrix4(b.frame);
        for(let j=0;j<a.count;j++){
          const d=new THREE.Vector3().fromBufferAttribute(bent,j)
            .sub(new THREE.Vector3().fromBufferAttribute(a,j)).applyQuaternion(q).applyMatrix3(axes);
          delta.setXYZ(j,d.x,d.y,-15+d.z);
        }
        g.setAttribute('atlas',delta);
      }
      clasp[i]!.dispose();
    }
    b.add(g.applyQuaternion(q).translate(...wrist),skin);
    if(index!==undefined){
      if(!i)b.sleeve(first,index,1,1);
      else for(let j=first;j<b.count;j++){
        const v=(j-first)/(b.count-first);
        b.sleeve(j,index,1,1,i===5?-.27*v:v*v,j+1);
      }
    }
  });
  b.fabric=STUFF.linen;
  if(b.sway[2]>.5 && wrist[1]>b.sway[2]+.02){
    const wetStart=b.count;
    b.fabric=10;
    for(let j=0;j<3;j++){
      b.fold=side*1.32+.249*j;
      b.oval([wrist[0]+.011*cos(j+seed),wrist[1]-.032,wrist[2]+.007*j],[.0024,.0053+.0015*j,.0024],0xeae9d4,0,0,5);
    }
    if(index!==undefined){
      b.sleeve(wetStart,index,1,0);
      if(id==='little-son'){
        const drip=b.count;
        for(let j=0;j<3;j++){
          b.fold=26+2*j+side*.12;
          b.oval([elbow[0],elbow[1]-.048,elbow[2]-.009*j],[.002,.006,.002],0xe2cfb7,0,0,4);
        }
        b.sleeve(drip,index,.57,0);
      }
    }
    b.fabric=STUFF.linen; b.fold=0;
  }
}

export {littleOne as baby} from './infant';

function person(b:Batch, f:Figure, fine:boolean,rig:Sleeves) {
  const age=f.years??32, woman=f.dress==='rus-woman', h=(f.height??1.68)/1.7, seed=seedOf(f.id), r=rng(seed);
  const x=f.at[0],z=f.at[1], depth=f.depth??0;
  const rider=f.id==='shoulders', walking=f.id.startsWith('road/');
  const role=f.id.split('/')[1];
  const cloth=colour(f.palette?.[0]??linen[Math.floor(r()*linen.length)]!,depth?.83:1);
  if(f.id==='sister') cloth.setHex(0x414955);
  if(f.id==='neighbour') cloth.setHex(0x6b412f);
  if(f.id==='father') cloth.setHex(0xa99e82);
  if(f.id==='little-son') cloth.setHex(0xa18a73);
  const edge=dye[Math.floor(r()*dye.length)]!;
  const skin=colour(age<12?0xd49779:woman?0xd1a38b:0xbd8d70,.78+r()*.43);
  b.place(x,-depth,z,(f.turn??0)*Math.PI/180,h);
  if(rider)b.frame.setPosition(0,1.031,.068);
  b.sway=[r()*tau,depth?.018:.011,depth];
  const son=f.id==='little-son';
  const pose=rider?'seat':walking?role!:f.holds?'carry':['grandfather','memory','neighbour','watcher'].includes(f.id)?'heart':
    f.id==='waiting'?'whisper':['cold','aunt'].includes(f.id)?'cold':f.id==='listener'?'heart':
    f.id==='guest'?'stand':f.pose;
  b.fold=FOLD.body;
  b.add(surface(31,23,(u,v)=>{
    const a=tau*u, y=.84+v*.62, k=smooth(.98,1.25,y);
    const dry=smooth(-.02,.31+.07*sin(3*a+seed),y*h-depth);
    const upper=(.002+.011*dry)*(1-smooth(1.38,1.46,y));
    const buoyancy=.017*Math.exp(-(((y*h-depth+.08)/.056)**2))*(.72+.28*cos(4*a+seed));
    const pull=v*2.8+2.3*sin(a+seed)*(1-v)+.46*cos(a*2+v*7);
    const valley=.5+.5*cos(5*a+pull+seed);
    const fold=(.77+.23*dry)*(.014*(valley*valley-.32)+.0056*sin(8*a+v*3.6+seed)+.0032*cos(9*a-v*3+seed)
      +.0039*sin(y*46+3*sin(a*3+v*4))*(1-k));
    const [px,pz]=trunkAt(y,cos(a),sin(a),upper+buoyancy+fold*(1-smooth(1.36,1.45,y)),woman);
    if(son){
      const side=Math.abs(px),front=smooth(0,-.06,pz);
      const ridge=(where:number,w:number)=>Math.exp(-(((y-where)/w)**2));
      const clavicle=ridge(1.385+.265*side,.017)*smooth(.015,.082,side);
      const blade=ridge(1.293+.264*side,.073)*smooth(.013,.076,side);
      const underarm=ridge(1.283-.85*(.15-side),.024)*smooth(.074,.153,side);
      const ribs=ridge(1.224,.11)*sin(5*a+5*v);
      return [px*(.935-.061*underarm),y,pz*.986-front*(.013*clavicle+.008*ribs)
        +.014*blade*(1-front)+.014*underarm*front];
    }
    return [px,y,pz];
  },(u,v)=>.921+.083*sin(u*tau*6+v*4+seed)+.043*cos(u*tau*9-v*3+seed),{around:16,least:10}),cloth);
  b.fabric=STUFF.skin; b.fold=0;
  // P-17 includes the throat down to the collar. Leave the inner support
  // well inside this tapered skin, including on the smaller child's body.
  b.rod([0,1.385,.004],[0,1.494,.01],age<13?.038:woman?.041:.046,age<13?.029:.037,skin.clone().multiplyScalar(.83),16);
  b.fabric=STUFF.linen;
  // Split neck, round neck and side ties. A button is exceptional.
  const cut=seed%5, band=colour(edge).lerp(cloth,.41+.12*cos(seed));
  b.add(surface(26,3,(u,v)=>{
    const a=tau*u, slit=(cut===1||cut===3)?.024*Math.exp(-((sin(a+1.54)**2)*31)):0;
    const w=(age<13?.046:.054)+.002*cut+.005*v;
    return [w*cos(a),(age<13?1.468:1.462)-.014*v-slit*(1-sin(a))-.004*cos(a*2+seed),w*sin(a)];
  }),cut%2===0?band:cloth);
  if(cut===1||cut===3){
    // Reinforced edges follow the curve of the chest. A short flax tie
    // passes through both folded hems just below the collar.
    const facing=(v:number,k:number):Point=>{
      const y=1.451-.086*v,w=.007*(1-v);
      const z=trunkAt(y,0,-1,.014,woman)[1];
      return [.006*(cut-2)*v+k*w,y,z-.003];
    };
    for(const k of [-1,1]){
      b.add(surface(3,10,(u,v)=>{
        const [x,y,z]=facing(v,k);
        return [x+k*.01*u,y,z-.0016*sin(Math.PI*u)];
      },(u,v)=>.78+.29*sin(2.81*u)+.042*v,{open:true}),cloth.clone().lerp(band,.29));
      const [x,y,z]=facing(.16,k);
      b.rod([x,y,z],[0,y-.003,z-.008],.002,.0019,0xbea67c,5);
      b.rod([0,y-.003,z-.008],[k*.013,y-.017,z-.023],.00195,.0011,0xd6bf93,5);
    }
  }
  if(cut===2)b.oval([.022,1.43,-.064],[.007,.007,.004],0xbd9251);
  if(cut===0){
    b.add(surface(8,6,(u,v)=>{
      const y=1.129+.069*v-.01*u,x=-.115+.061*u+.007*v;
      const z=trunkAt(y,x/.16,-Math.sqrt(1-(x/.16)**2),.014,woman)[1];
      return [x,y,z-.004];
    },(u,v)=>.86+.09*cos(u*11+v),{open:true}),cloth.clone().lerp(colour(0xd4ba96),.31));
  }
  // Keep the whole body below the surface, even at neck depth.
  const deep=depth>1.03;
  if(walking||son)b.stride=woman?-6:-5;
  b.add(surface(deep?10:22,deep?4:13,(u,v)=>{
    const a=tau*u, w=.159+.01*sin(11*a+v*3)+(.042+.024*cos(seed))*(1-v);
    const y=(woman?.13:.62)+(woman?.84:.35)*v-.062*sin(seed)*(1-v);
    const ease=walking&&woman?.052*(1-v):0;
    return [cos(a)*(w+ease),y+.018*sin(a*3+seed)*(1-v),sin(a)*(w*.75+ease)];
  },(u,v)=>.82+.2*sin(11*u*tau+v*3),walking&&woman?{around:15,least:9}:{}),cloth);
  b.stride=0;
  if(seed%4!==1){
    const width=seed%3===1?.019:.039;
    b.add(new THREE.CylinderGeometry(.158,.16,width,19).scale(woman?.932:1,1,.76)
      .translate(0,.965+width/2,0),seed%3===1?band:0x513727);
  }
  for(const k of [-1,1]){
    if(rider){
      b.rod([k*.163,.83,0],[k*.29,.85,-.378],.109,.079,cloth);
      b.rod([k*.29,.85,-.378],[k*.35,.447,-.48],.072,.051,0x856548);
      b.oval([k*.35,.44,-.49],[.057,.061,.112],0x593723);
      continue;
    }
    if(walking||son){
      b.stride=k===1?-1:-2;
      // Rings at the calf and kneecap let the swinging leg bend independently
      // of the planted foot. Keep the heel and ankle in a single bend group.
      b.fold=FOLD.leg;
      b.add(surface(9,12,(u,v)=>{
        const a=tau*u,y=.054+.817*v;
        const w=.049+.038*v+.012*sin(2*Math.PI*v)**2+.005*cos(a*4+y*14+seed);
        return [k*(.099-.022*v)+cos(a)*w,y,.018*sin(v*6.2)+sin(a)*w*1.12];
      },(u,v)=>.85+.131*sin(4*u*tau+10*v+seed)+.1*cos(47*v+2*sin(u*tau)),{around:8,least:11}),
      cloth.clone().lerp(colour(0x594638),.72).multiplyScalar(.65+.28*cos(seed)));
      b.fabric=son?STUFF.skin:STUFF.leather;b.fold=0;
      if(son){
        b.rod([k*.099,.043,0],[k*.099,.135,.01],.045,.046,skin,10);
        b.oval([k*.099,.041,-.037],[.048,.046,.112],skin,0,0,12);
        for(let toe=0;toe<5;toe++)b.oval([k*(.062+.018*toe),.02,-.137+toe*.005],
          [.012-.001*toe,.016-.001*toe,.031-.002*toe],skin,0,0,6);
      }else{
      b.rod([k*.099,.043,0],[k*.099,.146,.009],.057,.054,0x533922,9);
      b.oval([k*.099,.046,-.053],[.058,.056,.131],0x543b29,0,0,10);
      b.oval([k*.099,.014,-.054],[.059,.018,.132],0x34261a,0,0,10);
      }
      b.fabric=STUFF.linen;
    }else{
      b.rod([k*.107,.05,-.04*k],[k*.08,.85,0],.045,.081,0x654938,deep?5:8);
      b.oval([k*.107,.049,-.055-.04*k],[.05,.05,.114],depth?skin:0x533922,0,0,deep?5:8);
    }
  }
  b.stride=0;
  for(const k of [-1,1]){
    const free=walking && role!=='ride' && !(k===1 && (role==='rail'||role==='whisper')) && !(role==='answer' && k===-1);
    if(free||son||f.id==='waiting'||f.id==='watcher'||f.holds)b.stride=k===1?-3:-4;
    const moving=rig.moves(f.id);
    sleeve(b,k,moving?'stand':pose,cloth,skin,seed,moving?rig:undefined,f.id);
    b.stride=0;
  }
  portrait(b,f,skin,fine);
  if(f.holds && f.id!=="anxious"){
    b.stride=-7;b.fold=8; littleOne(b,r()*819); b.fold=0;b.stride=0;
  }
}

export function bathers(figures:Figure[],group:THREE.Group,clock:THREE.IUniform<number>,portraitDistance=false){
  const b = new Batch(true);
  const rig=new Sleeves();
  const spans:Array<{f:Figure,to:number}>=[];
  for(const f of figures) {
    const fine = portraitDistance || ['grandfather','mother','little-son','cold','uncle','sister','guest'].includes(f.id);
    atDetail(fine?1:.31,()=>person(b,f,fine,rig));
    if(firstDip[f.id] && f.depth){
      b.place(f.at[0],-f.depth,f.at[1],(f.turn??0)*Math.PI/180,(f.height??1.68)/1.7);
      b.fabric=10;
      for(let i=0;i<9;i++){
        const a=i*.61-2.46;
        b.fold=3+i*.217;
        b.oval([.079*sin(a),1.598-.079*Math.abs(sin(a)),-.112*cos(a)],[.0024,.009+.003*sin(i),.0024],0xfff7dc,0,0,4);
      }
      if(f.id==='little-son'||f.id==='grandfather'){
        const boy=f.id==='little-son';
        for(let j=0;j<21;j++){
          const hem=j>10 && boy,k=sin(17.17*j);
          b.fold=12+j;
          b.oval([k*(hem?.173:boy?.078:.04),hem?.512:boy?1.598-.081*Math.abs(k):1.436,
            hem?-.115+.059*Math.abs(k):boy?-.11+.052*k*k:-.118],
            [.0026,.005+.006*Math.abs(k),.0026],0xf4ead2,0,0,4);
        }
      }
      b.fabric=STUFF.linen;b.fold=0;
    }
    spans.push({f,to:b.count});
  }
  const mesh=solid(group,b.geometry(),'Семьи у воды',true);
  const motion=new Float32Array(b.count*4),facing=new Float32Array(b.count*2);
  let i=0;
  for(const {f,to} of spans){
    const a=(f.turn??0)*Math.PI/180;
    const origin=firstDip[f.id]??(f.id==='mother'?-1:f.holds?-2:f.id==='waiting'?-4:f.id==='watcher'?-5:-3);
    const dx=-sin(a),dz=-cos(a);
    for(;i<to;i++){
      motion[i*4]=f.at[0];motion[i*4+1]=f.at[1];motion[i*4+2]=f.height??1.68;motion[i*4+3]=origin;
      facing[i*2]=dx;facing[i*2+1]=dz;
    }
  }
  mesh.geometry.setAttribute('ritePose',new THREE.BufferAttribute(motion,4));
  mesh.geometry.setAttribute('facing',new THREE.BufferAttribute(facing,2));
  mesh.userData.rite={value:-1};
  mesh.material.alphaToCoverage=true;
  mesh.userData.clock=clock;
  mesh.userData.look={value:0};
  mesh.userData.child={value:new THREE.Vector4()};
  mesh.userData.step={value:new THREE.Vector4()};
  mesh.userData.complexion={value:null};
  const steps=[new THREE.Vector4(),new THREE.Vector4()];
  const weight=new THREE.Vector4(), meeting=new THREE.Vector4();
  // All batches share one program, including the distant procession.
  if(rig.matrices.length>54)throw Error('Too many reaching hands in one family batch');
  while(rig.matrices.length<30)rig.matrices.push(new THREE.Matrix4());
  while(rig.fingers.length<10)rig.fingers.push(new THREE.Vector4());
  const family=figures.some(f=>f.id==='little-son');
  mesh.userData.move=()=>{
    const t=mesh.userData.rite.value,bank=mesh.userData.look.value>1;
    rig.update(t,clock.value,bank);
    if(!family)return;
    const c=reunion(t,bank);
    for(const [i,f] of [c.left,c.right].entries()){
      steps[i]!.set(f.x-c.x,f.y-c.bed,f.z-c.z,f.roll);
    }
    weight.set(c.sway,c.lean,c.lift,c.sink);
    meeting.set(c.duck,c.nest,c.breath,bank?smooth(47.,48.63,t):0);
  };
  mesh.userData.move();
  mesh.material.onBeforeCompile = s=>{
    Object.assign(s.uniforms,skinUniforms());
    s.uniforms.clock=clock;
    s.uniforms.arms={value:rig.matrices};
    s.uniforms.flex={value:rig.fingers};
    s.uniforms.steps={value:steps};s.uniforms.weight={value:weight};s.uniforms.meeting={value:meeting};
    s.uniforms.rite=mesh.userData.rite;
    s.uniforms.child=mesh.userData.child;
    s.uniforms.sonTurn=mesh.userData.look;
    s.uniforms.stepPose=mesh.userData.step;
    s.uniforms.complexion=mesh.userData.complexion;
    s.vertexShader='uniform float rite; uniform vec4 child; attribute vec4 ritePose; attribute vec2 facing; varying float soaked,youngFace; varying vec2 vSkinUv, vSkinW; uniform float sonTurn; uniform vec4 stepPose; attribute vec3 atlas,rest,thread; varying vec3 vAtlas; varying vec3 vRest; varying vec4 vCloth; attribute vec3 sway; attribute vec4 joint; uniform float clock; varying vec3 bankP; uniform vec4 steps[2],weight,meeting;\n'+sleeveShader(rig.matrices.length)+s.vertexShader.replace('#include <begin_vertex>', /* glsl */ `
      #include <begin_vertex>
      bool boy=abs(sway.z-.67)<.001;
      youngFace=boy?1.:0.;
      float dt=rite-ritePose.w;
      float hug=smoothstep(37.91,40.45,rite)*(1.-.41*smoothstep(46.6,50.,rite));
      bool mother=ritePose.w==-1.;
      float seek=mother?max(smoothstep(31.43,32.98,rite)*(1.-smoothstep(35.61,37.24,rite)),
                            smoothstep(43.4,44.73,rite)*(1.-smoothstep(46.17,47.64,rite))):0.;
      float calling=mother?smoothstep(44.32,44.91,rite)*(1.-smoothstep(45.18,45.88,rite)):0.;
      float shade=mother?max(smoothstep(23.17,24.63,rite)*(1.-smoothstep(26.42,28.1,rite)),
                          smoothstep(36.6,38.24,rite)*(1.-smoothstep(41.45,43.11,rite))):0.;
      float lull=clock*1.93+.31*sin(clock*.84);
      float mourn=smoothstep(41.7,45.4,rite);
      float shake=smoothstep(44.91,45.75,rite)*(1.-smoothstep(48.,52.,rite));
      float search=smoothstep(34.4,36.34,rite);
      bool old=ritePose.w==40.5, red=ritePose.w==17.5, girl=ritePose.w==20.4;
      float wipe=smoothstep(50.93,52.32,rite)*(1.-smoothstep(53.54,55.46,rite));
      float gasp=old?smoothstep(50.5,51.43,rite)*(1.-smoothstep(51.86,53.3,rite)):0.;
      float stepT=-child.x*9.575;
      if(joint.y< -11.){
        float fingers=(-joint.y-12.)*flex[int(joint.x+.5)/3].x;
        vec2 inward=vec2(facing.y,-facing.x);
        transformed.xz+=inward*(.009*fingers);
        if(boy && atlas.z< -14.){
          float delay=joint.y> -12.?.19:.076*(-12.-joint.y);
          float grasp=smoothstep(delay,1.,flex[int(joint.x+.5)/3].y);
          transformed+=grasp*vec3(atlas.xy,atlas.z+15.);
        }
        transformed=(armPose()*vec4(transformed,1.)).xyz;
      }
      float towardRiver=meeting.w*2.79*smoothstep(66.48,67.73,rite);
      float turn=sonTurn*(-2.48+.032*cos(clock*2.))-.14*child.w+towardRiver;
      float activeDip=step(.01,ritePose.w)*step(0.,dt)*(1.-step(12.,dt));
      float beat=mod(dt,4.);
      float bow=activeDip*smoothstep(0.,.92,beat)*(1.-smoothstep(2.03,2.94,beat));
      float inhale=activeDip*smoothstep(2.46,3.06,beat)*(1.-smoothstep(3.24,4.,beat));
      soaked=step(.01,ritePose.w)*smoothstep(.24,.79,dt);
      float phase=clock*(1.4+.11*sway.x)+sway.x;
      float chest=smoothstep(.75,1.42,position.y+sway.z);
      float breath=boy?meeting.w*.006*meeting.z:gasp*.039;
      float part=joint.y< -11.?1.:smoothstep(.64,1.36,rest.y);
      float sideLook=.087*sin(.717*phase)+.043*sin(1.681*phase+.43);
      vec2 sideways=vec2(-facing.y,facing.x);
      transformed.y+=part*breath;
      if(!boy && rite>=0.){
        float weightShift=(.024*sin(.73*phase)+.009*cos(1.321*phase))*(.6+.4*sin(.77*phase));
        float torsion=red?-.638+.132*sin(.318*phase):girl?.18*sin(.62*phase)+.59*smoothstep(51.,55.8,rite):.68*sideLook;
        if(old)torsion-=.15*wipe;
        if(mother)torsion+=.55*seek+.079*sin(lull);
        if(ritePose.w<0.)torsion*=.58;
        float a=torsion*part;
        transformed.xz=ritePose.xy+mat2(cos(a),-sin(a),sin(a),cos(a))*(transformed.xz-ritePose.xy);
        transformed.xz+=sideways*weightShift*smoothstep(.24,.81,rest.y);
        transformed.y+=.008*sin(.83*phase)*part;
      }
      transformed.y+=sway.y*chest*(.73*sin(phase)+.05*sin(phase*14.));
      transformed.z+=sway.y*chest*(cos(phase*.64)+.17*sin(phase*1.86));
      if(joint.y > -9.) {
        vec3 q=position-joint.xyz;
        float glance=.13*sin(.39*phase)+.056*sin(phase*1.58);
        // Rotate relative to the moving neck, without turning body sway into a nod.
        float nod=.064*cos(phase*.78),headYaw=0.;
        if(ritePose.w==-5.){
          float pause=.5+.5*sin(.71*clock+.32*sin(1.2*clock));
          glance+=.38*pause;nod-=.235*(1.-pause);
        }
        if(rite>=0.){
          float look=step(.01,ritePose.w)*smoothstep(10.2,12.3,dt)*(1.-smoothstep(13.1,16.9,dt));
          glance+=.43*look*sin(sway.x*3.8)+.17*inhale;
          if(ritePose.w==-1.||ritePose.w==-2.){
            glance-=.17*sin(rite*.59);
            if(mother){
              nod-=hug*.096-.11*sin(lull-.4);
              glance=.24*sin(rite*.92+.3)+.13*cos(lull)+.76*seek;
            }
          }
          if(ritePose.w==-4.)nod-=mourn*.31;
          if(red){
            // He looks along the line of people, then down at his own hands.
            glance=.42*glance-.563-.173*cos(rite*.456)-.139*sin(.74*rite);
          }
          if(girl)glance+=.28*sin(rite*.657)+.24*smoothstep(50.47,53.6,rite);
          if(old)glance+=.16*wipe+.23*sin(.593*rite);
          if(boy){
            // His eyes lead his shoulders on each return to the air.
            float sought=.78+.24*sin(dt*2.34)*inhale+.14*sin(dt*3.4)*shake;
            if(sonTurn<.5)sought-=.39*inhale;
            float feel=smoothstep(47.34,48.89,rite)*(1.-smoothstep(51.04,52.67,rite));
            float downLook=smoothstep(55.32,56.14,rite)*(1.-smoothstep(56.57,57.54,rite));
            float watch=smoothstep(63.2,63.74,rite)*(1.-smoothstep(64.11,64.73,rite));
            sought+=.12*watch;
            sought+=meeting.w*(.31*feel-.28*downLook+.108*sin(2.01*rite)+.17*meeting.x-.19*meeting.y);
            glance=glance*(1.-.79*search)+mix(.21*sonTurn,sought,search);
            float meet=meeting.w*smoothstep(59.7,61.,rite)*(1.-meeting.x);
            glance=mix(glance,.796+.043*sin(2.3*rite)+.105*watch,meet*.92);
            glance+=meeting.w*(.76*smoothstep(66.25,66.82,rite)*(1.-smoothstep(66.92,67.86,rite))
              +.097*sin(1.4*phase)*smoothstep(67.,68.,rite));
            nod-=.19*bow+.034*shake*sin(rite*32.);
            headYaw=glance;
            float c=cos(glance),s=sin(glance);
            transformed.xz+=smoothstep(1.443,1.511,rest.y)*
              (mat2(c,-s,s,c)*q.xz-q.xz);
            glance=0.;
          }
          // A glance, then a quiet gasp, on the same lids and lip as at rest.
          float lip=1.-smoothstep(.0,.017,length((rest.xy-vec2(0.,1.533))*vec2(.69,1.)));
          if(thread.x<.5 && rest.z<-.071){
            float open=.004*inhale+.013*gasp+(boy?.004*meeting.w*(.66+.56*meeting.z):0.);
            open+=.017*calling;
            float lower=1.-smoothstep(1.531,1.549,rest.y);
            transformed.y-=lip*open*lower;
            if(boy){
              float tremble=.00122*sin(36.*rite)*sin(7.8*rite)*meeting.w;
              transformed.y+=lip*lower*(tremble-.0015*meeting.z*meeting.w);
              transformed.xz-=facing*lip*.0017*lower*meeting.w;
            }
            if(girl)transformed.y-=.004*lip*smoothstep(.004,.027,abs(rest.x))*(1.+.6*cos(phase));
          }
          float shy=smoothstep(-6.,-3.1,dt)*(1.-smoothstep(-2.9,-.08,dt));
          float lift=.157*inhale-.146*shy+.088*look;
          if(boy){
            float feel=smoothstep(47.12,48.93,rite)*(1.-smoothstep(50.43,51.6,rite));
            float wipeEyes=smoothstep(50.16,50.92,rite)*(1.-smoothstep(51.73,52.74,rite));
            lift+=meeting.w*(.125*smoothstep(53.,61.54,rite)-.38*feel-.245*wipeEyes
                -.104*abs(cos(.88*rite))-.62*meeting.x-.074*meeting.y+.047*smoothstep(63.6,64.31,rite)*(1.-smoothstep(65.34,66.11,rite)));
          }
          if(boy)lift-=meeting.w*.19*smoothstep(65.33,65.94,rite)*(1.-smoothstep(66.05,66.93,rite));
          if(old)lift+=.19*gasp-.284*wipe;
          lift+=seek*.42;
          if(red)lift+=-.13+.154*sin(rite*.619);
          if(girl)lift-=.17+.161*cos(rite*1.11);
          if(boy){
            // Pitch after yaw about the turned ear-to-ear axis. The initial
            // -0.80 radian rotation is already baked into the local portrait.
            float a=headYaw-.8,tilt=lift+nod;
            vec2 dir=mat2(cos(a),-sin(a),sin(a),cos(a))*facing;
            float proj=dot(q.xz,mat2(cos(.8),sin(.8),-sin(.8),cos(.8))*facing);
            float k=smoothstep(1.443,1.511,rest.y);
            transformed.y+=k*(proj*sin(tilt)+q.y*(cos(tilt)-1.));
            transformed.xz+=k*dir*((cos(tilt)-1.)*proj-sin(tilt)*q.y);
            // The light follows the same rotation as the temple and brow.
            vec3 n=normal;
            float d=dot(n.xz,mat2(cos(.8),sin(.8),-sin(.8),cos(.8))*facing);
            n.xz=mat2(cos(headYaw),-sin(headYaw),sin(headYaw),cos(headYaw))*n.xz+
              dir*((cos(tilt)-1.)*d-sin(tilt)*n.y);
            n.y=d*sin(tilt)+n.y*cos(tilt);
            n.xz=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*n.xz;
            #ifndef FLAT_SHADED
              vNormal=normalize(mix(vNormal,normalMatrix*n,k));
            #endif
            nod=0.;
          }else if(red){
            // Pitch in the plane of the turned face. A shear along the
            // original bearing would stretch the crown in profile.
            float a=glance-.638+.132*sin(.318*phase);
            float tilt=lift+.041*cos(.78*phase),proj=dot(q.xz,facing);
            vec2 dir=mat2(cos(a),-sin(a),sin(a),cos(a))*facing;
            transformed.y+=proj*sin(tilt)+q.y*(cos(tilt)-1.);
            transformed.xz+=dir*((cos(tilt)-1.)*proj-sin(tilt)*q.y);
            nod=0.;
          }else{
            transformed.y+=dot(q.xz,facing)*lift;
            transformed.xz-=facing*q.y*lift;
          }
        }
        if(red && rite>=0.){
          float a=glance-.638+.132*sin(.318*phase);
          mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
          float chestTurn=a-glance;
          transformed.xz+=turn*q.xz-mat2(cos(chestTurn),-sin(chestTurn),sin(chestTurn),cos(chestTurn))*q.xz;
        }else if(mother){
          float k=smoothstep(1.44,1.51,rest.y);
          transformed.xz+=k*(mat2(cos(glance),-sin(glance),sin(glance),cos(glance))*q.xz-q.xz);
        }else transformed.xz+=vec2(q.z,-q.x)*glance;
        transformed.yz+=vec2(-q.z,q.y)*nod;
        if(joint.w>.0) {
          // The iris is a spherical cap. Move it about the centre of the
          // eye, never through the white, even in a profile view.
          if(thread.x==9. && thread.y>.5){
            vec3 swivel=vec3(.036*sin(.41*phase),.079*tanh(3.*sin(.83*phase+.73)),0.);
            transformed+=(boy?.002:.009)*cross(swivel,normal);
            if(boy){
              float catchEye=smoothstep(63.33,63.86,rite)*(1.-smoothstep(65.88,66.45,rite));
              transformed.y+=meeting.w*(-.00024*catchEye-.00145*meeting.x+.00012*sin(7.2*rite));
              transformed.xz+=sideways*(.00067*sin(.81*rite)-.00039*catchEye);
            }
          }
          float eyelid=(boy && rite>=0.)?rite*1.54+.7:phase;
          float blink=1.-smoothstep(.002,.021,abs(fract(eyelid*.153)-.5));
          blink=max(blink,smoothstep(.16,.53,bow));
          if(old)blink=max(blink,.78*wipe);
          if(boy)blink=max(blink,meeting.w*max(meeting.x*.96,smoothstep(50.89,51.26,rite)*(1.-smoothstep(51.65,52.05,rite))));
          if(boy)blink=max(blink,smoothstep(64.99,65.09,rite)*(1.-smoothstep(65.13,65.31,rite)));
          transformed.y-=blink*(q.y-joint.w+.0038);
          if(boy){
            // Keep the globe under the upper lid even at full pitch.
            float a=headYaw-.8;
            transformed.xz-=mat2(cos(a),-sin(a),sin(a),cos(a))*facing*(.012*blink);
          }
        }
      }
      if(stepPose.y>0.){
        float stride=asin(.97*sin(stepPose.x))*.76*stepPose.y;
        float lower=1.-smoothstep(.105,.86,rest.y);
        float tag=-atlas.z;
        if(tag>.5 && tag<2.5){
          float k=tag<1.5?1.:-1.;
          float air=max(0.,k*cos(stepPose.x));
          float knee=4.*lower*(1.-lower);
          transformed.z-=lower*stride*k+(.041+.118*air)*knee;
          transformed.y+=lower*(air*(.101+.124*stepPose.y)+stepPose.z*(stride*k-position.z));
          transformed.y+=air*position.z*.34*lower;
        } else if(tag>2.5 && tag<4.5){
          float swing=(tag<3.5?1.:-1.)*stride;
          transformed.z+=swing*(1.-smoothstep(.77,1.31,rest.y))*.78;
          transformed.y+=swing*swing*.32*(1.-smoothstep(.77,1.31,rest.y));
        } else if(tag>5.5) {
          // Let the long hem wrap both shins and follow the leading knee.
          // Pulling the entire hem forward exposes the trailing calf.
          float reach=abs(stride)*lower;
          transformed.z-=stride*lower*clamp(7.*position.x,-1.,1.)*.75;
          transformed.z+=clamp(10.*position.z,-1.,1.)*(.61*reach+.043*lower);
          transformed.z-=.39*lower*(1.-lower);
          transformed.y+=.097*reach;
        } else if(tag>4.5) {
          transformed.z+=stride*lower*clamp(-position.x*11.,-1.,1.)-.097*lower;
          transformed.y+=lower*abs(stride)*.17;
        }
        transformed.y+=.029*abs(cos(stepPose.x))*smoothstep(.15,1.,position.y);
        transformed.x+=.027*sin(stepPose.x)*smoothstep(.32,1.37,position.y);
        transformed.xz+=vec2(-position.z,position.x)*sin(stepPose.x)*.139*smoothstep(.84,1.31,position.y);
        if(joint.y>0.){
          transformed.xz+=vec2(position.z-joint.z,joint.x-position.x)*stepPose.w;
        }
      }
      vAtlas=atlas;vRest=rest;
      vSkinUv=atlas.xy;
      vSkinW=vec2(max(0.,atlas.z-2.),floor(mod(thread.y+.5,100.)*.1)/9.);
      vCloth=vec4(thread,thread.x<.5?.52:thread.x>1.5?.43:1.);
      if(atlas.z==-11.)vCloth.x=8.;
      if(thread.x>9.5 && thread.y<2.) {
        float drop=fract(clock*.73+sway.x+thread.y);
        transformed.y-=8.9*drop*drop;
        transformed.z+=.028*drop;
      }
      if(thread.x>1.5 && thread.x<3.5){
        if(thread.y>7.5)transformed.y+=.005*sin(3.8*clock+sway.x);
        float afloat=1.-smoothstep(.017,.17,abs(position.y+.08));
        transformed.y+=afloat*(.013*sin(3.1*clock+position.x*12.)+.006*cos(clock*5.+position.z*24.));
        transformed.z+=afloat*(.01+.008*sin(2.*clock+position.x*16.));
      }
      if(rite>=0. && (ritePose.w==-1.||ritePose.w==-2.)){
        float rock=.047*sin(rite*1.87+sway.x)+.019*cos(rite*2.3);
        transformed.xz+=chest*rock*vec2(facing.y,-facing.x);
        if(ritePose.w==-1.){
          // The infant and the forearms move together. The supporting
          // wrist rises last, the other hand shades the cheek.
          float arm=smoothstep(.045,.274,-rest.z);
          float cradle=atlas.z< -6.5?1.:(atlas.z< -2.5?arm:0.);
          float shield=atlas.z==-4.?shade*smoothstep(.165,.304,-rest.z):0.;
          transformed.y+=cradle*(.035*sin(lull-.32)+.008*sin(4.6*clock))+.096*shield;
          transformed.xz+=cradle*(.06*sin(lull+.84)*sideways+.023*cos(lull)*facing);
          transformed.xz+=shield*(-.037*sideways+.027*facing);
          if(atlas.z< -6.5){
            float chestRise=.0041*sin(4.7*clock+.52*cos(clock));
            transformed.y+=chestRise+.017*sin(lull)*clamp(6.*rest.x,-1.,1.);
          }
          transformed.y+=hug*.086*cradle;
          transformed.xz+=facing*hug*(.024*chest-.034*cradle);
        }
      }
      if(ritePose.w==-4. && atlas.z==-3.){
        float wipe=(1.-smoothstep(1.28,1.42,rest.y))*.016;
        float hand=smoothstep(1.24,1.52,rest.y);
        float holdHand=.5+.5*sin(clock*1.47+.21*cos(clock));
        transformed.xz+=vec2(.027,-.034)*hand*mourn+vec2(.04,-.02)*hand*holdHand;
        transformed.y-=.071*holdHand*hand;
        transformed.y+=hand*(.024*mourn+.008*sin(rite*2.4))+wipe;
      }
      if(ritePose.w==-5.){
        float hesitate=.5+.5*cos(clock*1.16+.37*sin(clock*.87));
        float a=(smoothstep(41.6,47.,rite)*.72+.13*hesitate)*smoothstep(.1,1.14,rest.y);
        if(atlas.z==-3.){
          float touch=smoothstep(.106,.176,-rest.z)*smoothstep(1.06,1.23,rest.y);
          transformed.y+=touch*(.079*hesitate+.011*cos(clock*2.19));
          transformed.xz+=sideways*touch*.066*(1.-hesitate);
        }
        transformed.xz=ritePose.xy+mat2(cos(a),-sin(a),sin(a),cos(a))*(transformed.xz-ritePose.xy);
      }
      if(activeDip>.5){
        // Rotate the upper body about the pelvis. Knees advance as the hips
        // descend. Pin the soles to the bed throughout all three movements.
        float h=ritePose.z,alt=position.y+sway.z;
        float bend=smoothstep(.016,.49*h,alt);
        float theta=bow*(.39+.19*clamp(h-sway.z,0.,1.));
        float c=cos(theta),s=sin(theta);
        float a=dot(transformed.xz-ritePose.xy,facing);
        float b=transformed.y+sway.z-.49*h;
        float down=max(.17,h-sway.z+.16-(1.-c)*.51*h);
        transformed.xz+=facing*(bend*(s*b+(c-1.)*a-.146*bow)+.99*bow*bend*(1.-bend));
        transformed.y+=bend*((c-1.)*b-s*a-down*bow)+.038*inhale*chest;
      }
      if(thread.x>9.5 && thread.y>2.){
        float age=beat-2.57-.24*(thread.y-3.);
        if(thread.y>11.){
          float stream=dt-10.81;
          float delay=fract(thread.y*.674)*.83;
          float drip=mod(stream-delay,.68+.35*fract(thread.y*.473));
          if(stream<delay || stream>(boy?(thread.y>25.?19.:14.8):5.1) || drip>.53)transformed.y=-3.;
          else{
            transformed.y-=4.81*drip*drip;
            transformed.xz+=facing*(.019+.064*drip-.28*drip*child.w);
          }
        }else if(activeDip<.5||age<0.||age>.56)transformed.y=-3.;
        else{
          transformed.y-=4.85*age*age;
          transformed.xz+=facing*(.029+.12*age);
        }
      }
      if(boy){
        if(atlas.z<=-8. && atlas.z> -10.)transformed.y+=soaked*(atlas.z+8.);
        if(thread.x==1. && thread.y<1.5 && atlas.z> -8. && rest.y>1.619){
          float fringe=(1.-smoothstep(1.63,1.705,rest.y))*smoothstep(.02,.08,-rest.z);
          transformed.y-=soaked*fringe*smoothstep(1.619,1.631,rest.y)*(.008+.004*sin(rest.x*276.));
        }
        float leg=1.-smoothstep(.077,.867,rest.y);
        float k=atlas.z==-1.||atlas.z==-3.?1.:-1.;
        bool legs=atlas.z==-1.||atlas.z==-2.;
        float load=meeting.w;
        float reach=rest.y>1.31?1.:smoothstep(.22,1.31,rest.y);
        if(joint.y< -11.)reach=1.;
        if(atlas.z==-5.){
          transformed.xz+=facing*(.079*sin(stepT)*clamp(13.*rest.x,-1.,1.)+.037)*leg*child.w;
          transformed.xz-=facing*(.056+.028*cos(phase*1.34+rest.x*44.))*leg*child.w;
        }
        if(thread.x>1.5 && thread.x<3.5 && joint.y> -11.){
          float clings=smoothstep(.34,.61,rest.y)*(1.-smoothstep(1.37,1.46,rest.y));
          vec2 radial=transformed.xz-ritePose.xy;
          transformed.xz-=radial*soaked*clings*(.039+.019*sin(rest.y*16.+rest.x*31.));
        }
        transformed.y+=chest*.011*sin(38.*rite)*shake;
        transformed.xz+=facing*weight.y*reach;
        transformed.xz+=sideways*weight.x*(legs?1.-leg:reach);
        transformed.y+=weight.w*(legs?1.-leg:smoothstep(.12,.48,rest.y));
        transformed.y+=weight.z*part*(joint.y< -11.?.18:.45);
        mat2 orientation=mat2(cos(turn),-sin(turn),sin(turn),cos(turn));
        transformed.xz=ritePose.xy+orientation*(transformed.xz-ritePose.xy);
        if(legs && load>0.){
          vec4 planted=steps[k>0.?0:1];
          float stepStart=k>0.?66.42:67.02;
          float swing=smoothstep(stepStart,stepStart+.59,rite);
          float footTurn=2.79*swing;
          planted.xz=mat2(cos(footTurn),-sin(footTurn),sin(footTurn),cos(footTurn))*planted.xz;
          planted.y+=.036*sin(3.14159*swing);
          vec2 offset=planted.xz-orientation*sideways*k*.099*1.14/1.7;
          float knee=4.*leg*(1.-leg);
          transformed.xz+=load*(offset*leg+orientation*facing*(.052+max(planted.y,0.)*.74)*knee);
          transformed.y+=load*leg*(planted.y+planted.w*rest.z*.67);
        }
        transformed+=child.xzy;
      }
      float under=smoothstep(.0,.21,-.08-transformed.y);
      transformed.xz+=.019*under*vec2(sin(clock*2.+position.y*43.+position.x*8.),cos(3.*clock+position.z*16.));
      bankP=transformed;
    `);
    s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      if(joint.y< -11.)objectNormal=mat3(armPose())*objectNormal;
      if(sonTurn>0. && abs(sway.z-.67)<.001){
        float follow=smoothstep(34.4,36.34,rite)*smoothstep(1.443,1.511,rest.y);
        float a=-2.48*sonTurn-.14*child.w+meeting.w*2.79*smoothstep(66.48,67.73,rite)+(joint.y> -9.?.78*follow:0.);
        objectNormal.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*objectNormal.xz;
      }`);
    // Use the same filament, skin and weave functions as the shared portraits.
    s.fragmentShader=s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float soaked,youngFace; varying vec3 bankP,vAtlas; uniform sampler2D complexion;\n'+clothPars(true)+SKIN_FRAGMENT.pars)
      .replace('#include <color_fragment>', '#include <color_fragment>\n'+clothColor(true,10)+ /* glsl */ `
        // Coverage for sub-pixel hair on a single-sampled target.
        if(vCloth.x>.5 && vCloth.x<1.5 && diffuseColor.a<(vCloth.y>1.5?.42:.19))discard;
        if(vCloth.x>9.5 && bankP.y<-.073) discard;
        ${SKIN_FRAGMENT.color}
        if(vAtlas.z>.02 && vAtlas.z<1.5){
          vec3 texel=texture2D(complexion,vAtlas.xy).rgb;
          vec3 face=pow(texel,vec3(2.2))*vec3(.92,.813,.735);
          float weight=smoothstep(.02,.83,vAtlas.z)*step(.01,texel.r);
          diffuseColor.rgb=mix(diffuseColor.rgb,face*(.77+.54*diffuseColor.r),weight*.805);
          vec2 lip=(vRest.xy-vec2(0.,1.544))/vec2(.021,.0061);
          float mouth=exp(-dot(lip,lip))*smoothstep(.069,.08,-vRest.z);
          diffuseColor.rgb*=1.-mouth*vec3(.038,.37,.28);
          float years=floor(mod(vCloth.y+.5,100.)*.1)/9.;
          float lines=sin(937.*vRest.y+1.28*sin(vRest.x*116.+vCloth.z)+.49*clNoise(vRest*261.));
          float brow=smoothstep(1.624,1.632,vRest.y)*(1.-smoothstep(1.656,1.665,vRest.y));
          diffuseColor.rgb*=1.-years*years*brow*clNear*smoothstep(.073,.081,-vRest.z)*.21*pow(max(0.,lines),4.);
        }
        float comb=0.;
        if(abs(vAtlas.z+11.)<.01){
          float h=vRest.y-1.585;
          float root=vAtlas.x*.054*smoothstep(.02,.103,h);
          float a=atan(vRest.x-root,.023-vRest.z);
          float sweep=a+vAtlas.y*sin(21.*h+19.*vRest.z)+.038*sin(3.*a+69.*h);
          vec2 r=vec2(cos(sweep),sin(sweep));
          float strand=clNoise(vec3(112.*r,29.*h));
          float hair=clNoise(vec3(283.*r,46.*h));
          float wav=clNoise(vec3(28.*r,11.*h));
          if(.33*strand+.67*hair<vCloth.y*.91)discard;
          comb=(.32*wav+.36*strand+.32*hair);
          diffuseColor.rgb*=(1.-.57*soaked)*(.38+1.13*comb);
        }else if(vCloth.x>.5 && vCloth.x<1.5){
          float strands=clNoise(vRest*vec3(277.,33.,253.));
          diffuseColor.rgb*=1.-(.764-.18*strands)*soaked;
        }
        float chill=0.;
        if(youngFace>.5 && vCloth.x<.5 && vRest.z<-.052){
          vec2 lid=(vec2(abs(vRest.x),vRest.y)-vec2(.029,1.585))/vec2(.018,.009);
          vec2 nose=vec2(vRest.x,vRest.y-1.56)/vec2(.015,.019);
          chill=(exp(-dot(lid,lid))+.98*exp(-dot(nose,nose)))*soaked;
          diffuseColor.rgb*=vec3(1.+.17*chill,1.-.13*chill,1.-.09*chill);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.324,.194),.085*soaked);
        }
        float wet=0.;
        if(vCloth.x>1.5 && vCloth.x<3.5){
          float wick=.056*clNoise(vRest*10.+vCloth.z)+.019*clNoise(vRest*39.)+.021*sin(vRest.z*31.+vRest.x*19.);
          wet=smoothstep(.1,.88,bankP.x)*(1.-smoothstep(.027+wick,.194+wick,bankP.y));
          wet=max(wet,soaked*(.98-.08*clNoise(vRest*17.)));
          float fibres=clNoise(vRest*vec3(123.,18.,134.)+vCloth.z)-.5;
          diffuseColor.rgb*=1.+.21*fibres*clNear;
          vec3 damp=youngFace>.5?vec3(.588,.572,.55):vec3(.328,.366,.353);
          diffuseColor.rgb*=mix(vec3(1.),damp,wet);
          float line=abs(bankP.y+.078-.007*sin(bankP.z*53.+bankP.x*41.)-.009*clNoise(bankP*46.));
          diffuseColor.rgb*=1.-wet*.29*(1.-smoothstep(.01,.089,line));
          float lip=1.-smoothstep(.002,.021,line);
          diffuseColor.rgb+=vec3(.13,.117,.081)*lip*wet*(.38+.62*clNoise(bankP*66.));
        }
      `)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n'+clothNormal(true)+ /* glsl */ `
        ${SKIN_FRAGMENT.normal}
        if(wet>0. && clNear>0.){
          float slope=sin(93.*vRest.x+36.*vRest.y+8.*sin(22.*vRest.z+vCloth.z));
          normal=normalize(normal+wet*clNear*vec3(.059*slope,.031*cos(66.*vRest.z+.3*slope),0.));
        }
        if(vAtlas.z>.02 && vAtlas.z<1.5 && clNear>0.){
          vec3 pores=texture2D(complexion,mod(vAtlas.xy,.5)+.5).rgb-.5;
          normal=normalize(normal+vec3(pores.xy*.34,0.)*clNear*vAtlas.z);
        }
      `)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n'+CLOTH_EDGE+ /* glsl */ `
        reflectedLight.directDiffuse+=reflectedLight.directSpecular;
        if(vAtlas.z>.02) reflectedLight.indirectDiffuse+=.042*diffuseColor.rgb;
        if(youngFace>.5){
          if(vCloth.x>8.5 && vCloth.x<9.5 && vCloth.y>1.5)reflectedLight.indirectDiffuse+=vec3(.98,.94,.86);
          else reflectedLight.indirectDiffuse+=(vCloth.x<.5?.094:.022)*diffuseColor.rgb;
        }
        #if NUM_DIR_LIGHTS > 0
        float sheen=vCloth.x>9.5?.09:vCloth.x>8.5?.011:(vCloth.x<.5?.021:.008*wet);
        if(vCloth.x>.5 && vCloth.x<1.5)sheen+=.045*soaked*clNoise(vRest*vec3(238.,19.,169.));
        if(comb>0.)sheen+=.053*soaked*smoothstep(.39,.82,comb);
        if(wet>0.)sheen+=.033*wet*smoothstep(.38,.71,clNoise(vRest*vec3(161.,18.,127.)));
        if(soaked>0. && vCloth.x<.5 && vRest.y>1.48 && vRest.z<-.035){
          float stream=clNoise(vec3(248.*vRest.x,18.*vRest.y,41.*vRest.z));
          sheen+=.054*soaked*smoothstep(.43,.72,stream)+.079*chill;
          if(youngFace>.5){
            float film=smoothstep(.6,.835,clNoise(vRest*vec3(401.,103.,248.)));
            reflectedLight.indirectDiffuse+=soaked*film*vec3(.018,.013,.011);
          }
        }
        vec3 halfWay=normalize(directionalLights[0].direction+geometryViewDir);
        reflectedLight.directDiffuse+=directionalLights[0].color*sheen*pow(max(dot(halfWay,normal),0.),46.);
        #endif
      `)
      .replace('#include <opaque_fragment>', `
        float below=max(0.,-.08-bankP.y);
        if(cameraPosition.y<-.08){
          float light=clNoise(bankP*vec3(6.,11.,4.));
          float attenuate=exp(-.64*length(vViewPosition)-.83*below);
          outgoingLight=mix(vec3(.044,.056,.031),outgoingLight*vec3(.61,.8,.65)*(.83+.33*light),attenuate);
        }else if(below>0.){
          float path=below/max(.43,abs(cameraPosition.y+.08-bankP.y)/max(.001,length(vViewPosition)));
          // Fine coverage at depth exposes the actual bed between rays.
          float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          if(grain<smoothstep(.083,.53,path))discard;
          vec3 silt=vec3(.099,.079,.057)*(.87+.12*clNoise(bankP*11.));
          outgoingLight=mix(silt,outgoingLight,exp(-path*4.1));
        }
        #include <opaque_fragment>
      `);
  };
  return mesh;
}

/** Small groups behind the first ranks. Narrow enough for the open footpath between
 *  the two guards and the door. No borrowed hats or uniforms from a later era. */
export function witnesses(group:THREE.Group, contact?:Contact, clock?:THREE.IUniform<number>) {
  const b=new Batch(true), r=rng(1067);
  const knots=[
    [-3.9, .76, 5], [-6, 5.48, 4], [-10, 10.9, 7], [-5.7, 12.1, 5], [-8, -4, 4],
    [.75,12.45,1],[-2.78,6.96,2],
    [-14, -1, 7], [-16, 14, 8], [-2, -7, 8], [-9, 20, 9], [-15, -9, 11],
    [-34, 4, 6], [-39, 11, 8], [-47, 15, 12], [-58, 19, 10],
  ] as const;
  atDetail(.24,()=>{
    for(const [x,z,n] of knots) for(let i=0;i<n;i++) {
      const id='bank/'+x+'/'+z+'/'+i;
      const sitting=n===1, leaving=i===n-1 && n>3 && r()>.24;
      const pair=i<2 && n>1, child=pair && (n===2 || n===5 || n===8);
      const arguing=pair && !child && n!==7;
      const angle=2.37*i+r()*.94, d=(.42+.39*r())*Math.sqrt(i)+(leaving?.74:0);
      const young=child?i===1:!pair&&r()<.22;
      const size=child?(i===0?.952:.657):young?.63+.18*r():.895+.182*r(), age=young?9:17+r()*52;
      const {face,seed,old}=faceFor(id,age);
      const cloth=colour(linen[Math.floor(r()*linen.length)]!, .73+.59*r());
      const hair=colour(0x3d2c23,.56+1.21*r()).lerp(colour(0xaa9881),old**2);
      const skin=colour(0xae775b,.78+.5*r());
      const covered=!sitting && !young && (child || r()<.43);
      const floor=covered?.15:.57+.21*r(), w=.156+.036*r();
      const px=pair?x+(i===1?(child?-.126:.118):0):x+d*cos(angle);
      let pz=pair?z+(i===1?(child?.55:.79):0):z+d*sin(angle);
      // Leave the last curved stretch past the cross clear as well. This
      // pair stand hand in hand, so displace both by exactly the same amount.
      if(n===2)pz+=1.87;
      if(px>-27&&px<-3){
        // Match the last three bends through the dwellings. A straight
        // extrapolation from the water misses the track by a metre here.
        const centre=px< -11?12.4-.48*(px+11):px< -5.4?8.83-.6375*(px+5.4):5.53-.7692*(px+1.11);
        const gap=1.31;
        if(Math.abs(pz-centre)<gap)pz=centre+(pz>centre?1:-1)*(gap+.51*Math.abs(pz-centre));
      }
      const yaw=child?-Math.PI/2:arguing?(i===0?-2.93:.14):leaving?1.04+.71*r():sitting?.87:-1.5+(r()-.5)*3.56;
      contact?.(px,pz,size*.61);
      b.place(px,sitting?.245-.79*size:0,pz,yaw,size);
      if(leaving) b.frame.multiply(new THREE.Matrix4().makeRotationX(-.098));
      // Fold the hem at the belt and round both shoulders into the neck.
      const nearRoad=px>-19 && Math.abs(pz-(5.51-.543*px))<3.1;
      const nearby=nearRoad || (px>-9 && Math.abs(pz-5.5)<9);
      // Walkers can approach the group behind the watcher. Reinvest
      // small distant joints in their faces, shoulders and sleeve seams.
      const close=x===-3.9 || x===-6,far=!nearby;
      const detail=(at:Point,size:Point,paint:THREE.Color|number,sides:number)=>{
        if(!far)b.oval(at,size,paint,0,0,sides);
        else b.add(new THREE.OctahedronGeometry(1).scale(...size).translate(...at),paint);
      };
      const profile=[[floor,w+.06],[.87,w+.016],[.963,w*.86],[1.02,w*.87],[1.17,w*.92],
        [1.32,w],[1.37,w*.95],[1.409,.123],[1.443,.073],[1.447,.035]] as const;
      b.add(surface(close?19:10,9,(u,v)=>{
        const [y,width]=profile[Math.round(v*9)]!, a=u*tau;
        const fold=.009*sin(a*4+v*5+seed)+.006*cos(a*3-v*2+seed);
        return [cos(a)*(width+fold),y+.017*fold*50*(1-v),sin(a)*(width*.67+fold)];
      },(u,v)=>.78+.15*cos(u*tau*4+seed+v*5)+.12*v,{least:nearby?9:5,around:close?19:nearby?10:6}),cloth);
      b.add(new THREE.CylinderGeometry(w*.97,w*.98,.038,nearby?10:6,1,true).scale(1,1,.74).translate(0,.967,0),0x513623);
      b.rod([0,1.374,0],[0,1.557,0],.079,.047,skin,px< -27?4:6);
      const folded=!leaving && r()<.44;
      for(const k of [-1,1]) {
        const foot:Point=[.11*k,sitting?.49:.046,sitting?-.52:(leaving?.26:.14)*k*(.4+r())];
        const hip:Point=[.075*k,.8,0];
        if(sitting){
          const knee:Point=[k*.142,.842,-.39];
          b.rod(knee,hip,.07,.097,cloth,6);
          b.rod(knee,foot,.066,.04,0x624834,5);
        } else b.rod(foot,hip,.051,.08,0x524234,4);
        detail(foot,[.051,.052,.123],0x473023,close?8:4);
        const elbow:Point=[k*(w+.032+.082*r()),1.037+.071*r(),-(arguing?.176:.111*r())];
        let wrist:Point=folded?[k*.045,1.19+.11*r(),-.21]:[k*(w+.045),.83,-.16*r()];
        if(arguing && k===(i?1:-1)) wrist=[k*.164,1.08+r()*.32,-.255-.088*r()];
        if(leaving) wrist=[k*.24,.85,k*.215];
        if(sitting) wrist=[k*.195,.912,-.314];
        if(child && k===(i?-1:1)){
          // Shared hand point in world space, despite different heights.
          wrist=[k*(i?.334:.216)/size,.816/size,(i?-.115:.011)/size];
          elbow[0]=k*.265; elbow[2]=-.096;
        }
        if(close){
          b.oval([k*w*.9,1.337,0],[.084,.083,.08],cloth,0,0,8);
          b.oval(elbow,[.063,.067,.063],cloth,0,0,8);
        }
        b.rod([k*w*.545,1.386,0],[k*w*.933,1.319,0],.056,.071,cloth,close?9:5);
        b.rod([k*w*.93,1.336,0],elbow,.074,.058,cloth,close?9:4);
        b.rod(elbow,wrist,.064,.039,cloth,close?9:4);
        detail(wrist,[.038,.063,.043],skin,close?8:px< -27?4:5);
      }
      const root=b.frame.clone();
      b.frame.multiply(new THREE.Matrix4().makeTranslation(0,1.548,-.024))
        .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(child?(i?.35:-.48):r()*.45-.28,child?(i?.49:-.62):arguing?.08:r()*1.54-.72,r()*.22-.11)));
      const alongPath=px>=-18 && px<-3.2 && Math.abs(pz-(5.51-.543*px))<2.79;
      if(n===2 || alongPath || close){
        if(n===2 || (close && !alongPath)){
          // Preserve the sequence used to dress the following groups.
          r();r();if(covered)r();else if(!young && age>24)r();
        }
        campPortrait(b,{id,years:age,dress:covered?'rus-woman':'rus-man'},skin,hair,old,root,false);
        b.eye=0;b.fold=0;b.fabric=STUFF.linen;
        continue;
      }
      atDetail(far?.156:.24,()=>{
        b.add(head(face,skin,hair),0xffffff);
        b.add(veilOf(face,.012,.05+r()*.024,-.05,-.082-r()*.071,seed),covered?(r()>.7?0x853d2a:0xc1ad8e):hair);
        for(const k of [-1,1]) detail([.032*k,.005,-.081],[.012,.005,.011],0x342318,4);
        if(!covered && !young && age>24) detail([0,-.072,-.067],[.062,.048+.057*r(),.038],hair,px< -27?5:7);
      });
    }
  });
  const mesh=solid(group,b.geometry(),'Группы идущих к берегу',true);
  if(clock)mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.dawn=clock;
    shader.vertexShader='uniform float dawn;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float chest=smoothstep(.78,1.4,position.y);
      float breath=1.74*dawn+position.x*.91+position.z*1.72;
      transformed.y+=chest*.0064*sin(breath);
      transformed.xz+=chest*vec2(.014*sin(.71*breath),.009*cos(1.12*breath));
    `);
  };
}

/** Distant representation at the same survey points. From the upper road an
 * adult spans only a few pixels. Keep both arms and the silhouette of the child. */
export function distant(figures:Figure[],group:THREE.Group){
  const b=new Batch();
  for(const f of figures){
    const [x,z]=f.at,id=seedOf(f.id),height=(f.height??1.68)/1.7, cloth=f.palette?.[0]??linen[id%linen.length]!;
    b.place(x,-(f.depth??0),z,(f.turn??0)*Math.PI/180,height);
    b.rod([0,.63,0],[0,1.395,0],.196,.166,cloth,6);
    b.oval([0,1.558,0],[.109,.157,.114],0xb08263,0,0,6);
    b.oval([0,1.627,.018],[.12,.103,.113],f.dress==='rus-woman'?dye[id%dye.length]!:0x432c20,0,0,6);
    for(const k of [-1,1]){
      b.rod([.149*k,1.332,0],[.225*k,1.073,-.128],.091,.074,cloth,4);
      b.rod([.225*k,1.073,-.128],[.057*k,1.193,-.217],.076,.046,cloth,4);
      b.rod([.094*k,.72,0],[.113*k,.001,.04*k],.088,.054,0x554135,4);
    }
    if(f.holds)b.oval([0,1.231,-.187],[.191,.117,.098],0xc9b69c,.28,0,7);
  }
  return solid(group,b.geometry(),'Семьи внизу');
}
