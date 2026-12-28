import * as THREE from 'three';
import type { Figure } from '../../../types/sandbox';
import { atDetail, beardOf, brows, ear, eyes, hairOf, hand, head, kerchief, lids, mouth, surface, traitsOf, trunkAt, veilOf } from '../figure';
import type { Contact } from './ground';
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
  const skull = b.frame.clone(), small=age<11?1.21:age<16?1.1:1;
  const turn = f.holds ? .35 : f.id==='little-son' ? -.8 : f.id==='grandfather' ? -.12 : r()*.84-.42;
  const nod = f.holds ? -.49 : age<13 ? .23 : f.id==='cold'?-.26:r()*.38-.22;
  b.frame.multiply(new THREE.Matrix4().makeTranslation(0,1.557,-.034))
    .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(nod,turn,.23*r()-.115,'YXZ')))
    .multiply(new THREE.Matrix4().makeScale(small,small,small));
  b.neck = new THREE.Vector3(0,-.062,0).applyMatrix4(b.frame);
  const fineHead = fine ? detailedHead('river/'+f.id,face,0,{seed,old,heavy:age<15?.46:.15}) : null;
  if (fineHead) {
    // These heads include the neck for skinning. Anchor its lower ring inside the
    // tunic instead of rotating the whole length with a child looking upwards.
    const chest=new THREE.Vector3(0,1.378,0).applyMatrix4(skull).applyMatrix4(b.frame.clone().invert());
    const pos=fineHead.skin.getAttribute('position');
    const vertex=new THREE.Vector3();
    for(let i=0;i<pos.count;i++) {
      vertex.fromBufferAttribute(pos,i);
      const q=smooth(-.088,-.144,vertex.y);
      if(q>0) {
        vertex.lerp(chest,q);
        pos.setXYZ(i,vertex.x,vertex.y,vertex.z);
      }
    }
    b.add(fineHead.skin,skin); b.add(fineHead.jaw,skin);
    b.eye = new THREE.Vector3(0,fineHead.lidY,-.075).applyMatrix4(b.frame).y-b.neck.y;
    fineHead.white.forEach(g=>b.add(g,0xbcb1a4));
    fineHead.iris.forEach(g=>b.add(g,old>.5?0x435156:0x433125));
    b.eye=0;
    fineHead.shut.forEach(g=>b.add(g,skin));
    brows(face,seed).forEach(g=>b.add(fineHead.onFace(g),hair));
  } else {
    b.add(head(face,skin,hair),0xffffff);
    const eye = eyes(face);
    eye.white.forEach(g=>b.add(g,0xb7aaa0)); eye.iris.forEach(g=>b.add(g,0x362a1f));
    brows(face,seed).forEach(g=>b.add(g,hair));
    lids(face).forEach(g=>b.add(g,skin));
    mouth(face).forEach(g=>b.add(g,0x864438));
  }
  for(const side of [-1,1]) b.add(ear(side,face),skin);
  const covered=woman && age>18 && f.id!=='cold';
  if (covered) {
    const ker=f.id==='mother'?0x9c4630:r()>.46?0xbeaf8c:0x5b5652;
    kerchief(face,seed).forEach(g=>b.add(g,ker));
    if (f.id==='mother') {
      b.add(veilOf(face,.014,.071,-.046,-.128,seed),0x88402b);
      for(const k of [-1,1]){
        b.add(new THREE.TorusGeometry(.017,.0021,6,24).rotateY(.7*k).translate(.088*k,-.038,-.043),0xb38644);
      }
    }
  } else {
    hairOf(age<15 || r()<.26?'short':'long',face,seed,{temple:old, fringe:age<15?.84:.25, part:r(), volume:.31, nape:r()},fine).forEach(g=>b.add(g,hair));
    if(!woman && age>24) {
      beardOf(face,.025+r()*.071+.056*old,seed,{point:r(),spread:r()*.53},{droop:r()*.32}).forEach(g=>b.add(g,hair));
    }
  }
  // A few wet locks lie below the hairline at the temples.
  if (fine) for(const k of [-1,1]) for(let j=0;j<16;j++) {
    const z=-.049+.018*r(), x=k*(.063+.009*r()), dy=.045+r()*.063;
    const p:Point=[x,.038,z], q:Point=[x+.006*k,.003,z-.005], t:Point=[x+.004*k,.038-dy,z-.009*r()];
    b.rod(p,q,.002,.0016,hair,4); b.rod(q,t,.0016,.0003,hair,4);
  }
  b.neck=null;
  b.frame=skull;
}

/** Sew a sleeve along a bent arm with its own narrowing cuff. The hand's local down
 * axis follows the wrist so that the folded fingers touch the other arm or the bundle. */
function sleeve(b:Batch, side:number, pose:string, paint:THREE.Color, skin:THREE.Color, seed:number) {
  const reach = pose==='carry', folded=pose==='cold'||pose==='heart', high=pose==='pray';
  const shoulder:Point=[side*.161,1.334,0];
  const elbow:Point=[side*(reach?.24:.204),reach?1.085:1.064,-(reach?.145:folded?.14:high?.142:.05)];
  const wrist:Point=pose==='heart'?(side===1?[.045,1.19,-.169]:[-.26,.89,-.125])
    : reach?[side*.075,1.176-side*.055,-.302]
    : folded?[-side*.087,1.242-side*.051,-.148]
    : high?[side*.047,1.256,-.261]:[side*.18,.805,-.111];
  const verts=[shoulder,elbow,wrist].map(p=>new THREE.Vector3(...p));
  const curve=new THREE.CatmullRomCurve3(verts,false,'catmullrom',.44);
  const radial=new THREE.Vector3(0,0,1);
  b.add(surface(16,24,(u,v)=>{
    const a=u*tau, c=curve.getPoint(v), dir=curve.getTangent(v);
    const right=new THREE.Vector3().crossVectors(dir,radial).normalize(), front=new THREE.Vector3().crossVectors(right,dir);
    const w=.076-.039*v+.014*sin(Math.PI*v)+.005*sin(a*5+v*8+seed)+.005*cos(v*66+3*sin(a+v*7));
    return c.addScaledVector(right,w*cos(a)).addScaledVector(front,w*sin(a)).toArray();
  },(u,v)=>.81+.14*cos(v*66+3*sin(u*tau+v*7))+.11*sin(u*tau*5+v*8+seed)),paint);
  b.oval(shoulder,[.074,.074,.08],paint);
  const dir = verts[2]!.clone().sub(verts[1]!).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(down,dir);
  b.add(new THREE.CylinderGeometry(.043,.042,.027,12).applyQuaternion(q).translate(...wrist),paint.clone().multiplyScalar(.6));
  if(reach) dir.set(-side,.54,.12).normalize();
  else if(pose==='heart') dir.set(-.41,side,.32).normalize();
  else if(folded) dir.set(-side,.44,.45).normalize();
  else if(high) dir.set(-side*.16,1,.31).normalize();
  q.setFromUnitVectors(down,dir);
  if (folded) q.premultiply(new THREE.Quaternion().setFromAxisAngle(dir,side*1.3));
  hand([0,0,0],side,reach?.28:.14).forEach(g=>b.add(g.applyQuaternion(q).translate(...wrist),skin));
}

function baby(b:Batch, seed:number) {
  const pose=b.frame.clone(), skin=colour(0xd89371);
  b.frame.multiply(new THREE.Matrix4().makeTranslation(.005,1.239,-.207)).multiply(new THREE.Matrix4().makeRotationZ(-.36));
  b.add(surface(27,28,(u,v)=>{
    const a=u*tau, w=(.092+.005*sin(v*36+3*sin(a))+.003*sin(7*a+seed))*smooth(0,.15,v)**.4*smooth(1,.84,v)**.38;
    return [v*.387-.166,cos(a)*w,sin(a)*w];
  },(u,v)=>.78+.16*sin(v*36+3*sin(u*tau))),0xd4c09a);
  b.oval([-.109,.043,.002],[.1,.095,.09],0xe7d8bf);
  b.frame.multiply(new THREE.Matrix4().makeTranslation(-.149,.065,-.041)).multiply(new THREE.Matrix4().makeRotationX(.56))
    .multiply(new THREE.Matrix4().makeScale(.79,.663,.72));
  const face=traitsOf(seed,0,.84);
  Object.assign(face,{nose:.52,noseLen:.72,cheek:.9,jaw:.87,forehead:1,chin:-.7});
  b.add(head(face,skin,colour(0x80503a)),0xffffff);
  for (const k of [-1,1]) {
    b.add(ear(k,face),skin);
    b.oval([k*.029,.004,-.085],[.013,.0017,.003],0x58342b,k*.11);
  }
  mouth(face).forEach(g=>b.add(g,0x9a4d42));
  b.add(veilOf(face,.006,.056,-.049,-.104,seed),0xc9ae88);
  b.frame=pose;
}

function person(b:Batch, f:Figure, fine:boolean) {
  const age=f.years??32, woman=f.dress==='rus-woman', h=(f.height??1.68)/1.7, seed=seedOf(f.id), r=rng(seed);
  const x=f.at[0],z=f.at[1], depth=f.depth??0;
  const cloth=colour(f.palette?.[0]??linen[Math.floor(r()*linen.length)]!,depth?.68:1);
  if(f.id==='sister') cloth.setHex(0x414955);
  if(f.id==='neighbour') cloth.setHex(0x6b412f);
  if(f.id==='father') cloth.setHex(0xa99e82);
  if(f.id==='little-son') cloth.setHex(0x786458);
  const edge=dye[Math.floor(r()*dye.length)]!;
  const skin=colour(age<12?0xd49779:woman?0xc58b70:0xb37556,.78+r()*.43);
  b.place(x,-depth,z,(f.turn??0)*Math.PI/180,h);
  b.sway=[r()*tau,depth?.018:.011,depth];
  const pose=f.holds?'carry':f.id==='grandfather'?'heart':f.id==='cold'||f.id==='waiting'?'cold':f.pose;
  const upper=depth?.003:.014;
  b.add(surface(38,31,(u,v)=>{
    const a=tau*u, y=.84+v*.62, k=smooth(.98,1.25,y);
    const fold=.006*sin(13*a+sin(v*8)+seed)+.004*sin(18*a+y*8)+.005*sin(y*55+3*sin(a*3+v*4))*(1-k);
    const [px,pz]=trunkAt(y,cos(a),sin(a),upper+fold,woman);
    return [px,y,pz];
  },(u,v)=>.86+.18*sin(u*tau*13+sin(v*8)+seed)),cloth);
  b.rod([0,1.395,0],[0,1.55,-.029],.058,.052,skin,16);
  b.add(new THREE.TorusGeometry(.073,.009,7,28).rotateX(Math.PI/2).translate(0,1.439,0),edge);
  b.oval([0,1.428,-.082],[.009,.009,.007],0xbd9251);
  if(depth<1){
    b.add(surface(22,13,(u,v)=>{
      const a=tau*u, w=.159+.01*sin(11*a+v*3)+.064*(1-v);
      return [cos(a)*w,(woman?.13:.66)+(woman?.84:.31)*v,sin(a)*w*.75];
    },(u,v)=>.82+.2*sin(11*u*tau+v*3)),cloth);
    b.rod([0,.97,0],[0,1.01,0],.163,.161,0x4c3021,18);
    for(const k of [-1,1]){
      b.rod([k*.107,.05,-.04*k],[k*.08,.85,0],.045,.081,0x654938,9);
      b.oval([k*.107,.051,-.055-.04*k],[.05,.05,.114],skin);
    }
  }
  for(const k of [-1,1]) sleeve(b,k,pose,cloth,skin,seed);
  portrait(b,f,skin,fine);
  if(f.holds) baby(b,r()*819);
}

export function bathers(figures:Figure[],group:THREE.Group,clock:THREE.IUniform<number>){
  const b = new Batch();
  for(const f of figures) {
    const fine = ['grandfather','mother','little-son','cold','uncle','sister','waiting'].includes(f.id);
    atDetail(fine?1:.46,()=>person(b,f,fine));
  }
  const mesh=solid(group,b.geometry(),'Семьи у воды',true);
  mesh.material.onBeforeCompile = s=>{
    s.uniforms.clock=clock;
    s.vertexShader='attribute vec3 sway; attribute vec4 joint; uniform float clock; varying vec3 bankP;\n'+s.vertexShader.replace('#include <begin_vertex>', /* glsl */ `
      #include <begin_vertex>
      float phase=clock*(1.4+.11*sway.x)+sway.x;
      float chest=smoothstep(.75,1.42,position.y+sway.z);
      transformed.y+=sway.y*chest*(.73*sin(phase)+.05*sin(phase*14.));
      transformed.z+=sway.y*chest*(cos(phase*.64)+.17*sin(phase*1.86));
      if(joint.y > -9.) {
        vec3 q=position-joint.xyz;
        float glance=.11*sin(.39*phase)+.049*sin(phase*1.58);
        float nod=.064*cos(phase*.78);
        transformed.xz+=vec2(q.z,-q.x)*glance;
        transformed.yz+=vec2(-q.z,q.y)*nod;
        if(joint.w>.0) {
          float blink=1.-smoothstep(.002,.021,abs(fract(phase*.153)-.5));
          transformed.y-=blink*(q.y-joint.w);
        }
      }
      bankP=transformed;
    `);
    s.fragmentShader='varying vec3 bankP;\n'+s.fragmentShader.replace('#include <color_fragment>', /* glsl */ `
      #include <color_fragment>
      float grain=fract(sin(dot(floor(bankP*690.),vec3(.293,23.28,73.15)))*913.2);
      float wet=smoothstep(.1,.9,bankP.x)*(1.-smoothstep(-.055,.29+.029*sin(bankP.z*65.),bankP.y));
      diffuseColor.rgb*=mix(vec3(.96),vec3(.31,.415,.49),wet)*(.925+.15*grain);
    `);
  };
}

/** Small groups behind the first ranks. Narrow enough for the open footpath between
 *  the two guards and the door. No borrowed hats or uniforms from a later era. */
export function witnesses(group:THREE.Group, contact?:Contact) {
  const b=new Batch(), r=rng(1067);
  const knots=[
    [-6, 1.6, 5], [-7, 4.58, 4], [-11, 10, 7], [-5.7, 12.1, 5], [-8, -4, 4],
    [-14, -1, 7], [-16, 14, 8], [-2, -7, 8], [-9, 20, 9], [-15, -9, 11],
    [-34, 4, 6], [-39, 11, 8], [-47, 15, 12], [-58, 19, 10],
  ] as const;
  atDetail(.24,()=>{
    for(const [x,z,n] of knots) for(let i=0;i<n;i++) {
      const id='bank/'+x+'/'+z+'/'+i;
      const angle=i*2.4, d=.78*Math.sqrt(i), young=r()<.18;
      const size=young?.63+.18*r():.895+.182*r(), age=young?9:17+r()*52;
      const {face,seed,old}=faceFor(id,age);
      const cloth=colour(linen[Math.floor(r()*linen.length)]!, .73+.59*r());
      const hair=colour(0x3d2c23,.56+1.21*r()).lerp(colour(0xaa9881),old**2);
      const skin=colour(0xae775b,.78+.5*r());
      const covered=r()<.43 && !young;
      const floor=covered?.15:.57+.21*r(), w=.156+.036*r();
      const px=x+d*cos(angle), pz=z+d*sin(angle);
      contact?.(px,pz,size*.61);
      b.place(px,0,pz,-1.5+(r()-.5)*2.62,size);
      // Fold the hem at the belt and round both shoulders into the neck.
      const profile=[[floor,w+.06],[.87,w+.016],[.963,w*.86],[1.02,w*.87],[1.17,w*.92],
        [1.32,w],[1.37,w*.95],[1.409,.123],[1.443,.073],[1.447,.035]] as const;
      b.add(surface(10,9,(u,v)=>{
        const [y,width]=profile[Math.round(v*9)]!, a=u*tau;
        const fold=.009*sin(a*4+v*5+seed)+.006*cos(a*3-v*2+seed);
        return [cos(a)*(width+fold),y+.017*fold*50*(1-v),sin(a)*(width*.67+fold)];
      },(u,v)=>.78+.15*cos(u*tau*4+seed+v*5)+.12*v,{least:9,around:10}),cloth);
      b.add(new THREE.CylinderGeometry(w*.97,w*.98,.038,10,1,true).scale(1,1,.74).translate(0,.967,0),0x513623);
      b.rod([0,1.374,0],[0,1.557,0],.079,.047,skin);
      const folded=r()<.45;
      for(const k of [-1,1]) {
        const foot:Point=[.11*k,.046,.12*k*r()];
        b.rod(foot,[.075*k,.8,0],.051,.08,0x524234);
        b.oval(foot,[.051,.057,.123],0x473023,0,0,5);
        const elbow:Point=[k*(w+.05),1.047,-.083*r()];
        const wrist:Point=folded?[k*.045,1.19+.11*r(),-.21]:[k*(w+.045),.83,-.16*r()];
        b.rod([k*w*.545,1.386,0],[k*w*.933,1.319,0],.056,.071,cloth,5);
        b.rod([k*w*.93,1.336,0],elbow,.074,.058,cloth);
        b.rod(elbow,wrist,.064,.039,cloth);
        b.oval(wrist,[.038,.063,.043],skin,0,0,5);
      }
      b.frame.multiply(new THREE.Matrix4().makeTranslation(0,1.548,-.024))
        .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r()*.5-.36,r()*1.25-.54,0)));
      b.add(head(face,skin,hair),0xffffff);
      b.add(veilOf(face,.012,.05+r()*.024,-.05,-.082-r()*.071,seed),covered?(r()>.7?0x853d2a:0xc1ad8e):hair);
      for(const k of [-1,1]) b.oval([.032*k,.005,-.081],[.012,.005,.011],0x342318,0,0,5);
      if(!covered && !young && age>24) b.oval([0,-.072,-.067],[.062,.048+.057*r(),.038],hair,0,0,7);
    }
  });
  solid(group,b.geometry(),'Группы идущих к берегу',true);
}
