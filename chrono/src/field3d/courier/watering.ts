import * as T from 'three';
import { Kit } from '../room/props';
import { centre, ease, wellZ } from './way';
import { surfaceHeight } from './land';
import type { Journey } from './journey';
import type { Grip } from './glove';

const oak=0x644831, rope=0xb49766, iron=0x352b21;
const wellAt=centre(640)+15.65;
export const trough=new T.Vector3(638.1,surfaceHeight(638.1,wellZ+1.61),wellZ+1.61);

export const rest=trough.clone().add(new T.Vector3(-.19,.973,0));

export function handleAt(j:Journey,bit:T.Matrix4,out:T.Vector3) {
  const w=j.ride.water;
  const dip=w.state==='dip'?Math.sin(Math.PI*ease(.71,1.86,w.age)):0;
  const lip=out.set(0,1.373,-1.432).applyMatrix4(bit);
  lip.y+=.197+.194*(1-w.filled);
  lip.z+=.073;
  out.lerpVectors(rest,lip,w.lift);
  out.y+=.32*w.lift*(1-w.drink)-.176*dip;
  return out;
}

function drawWell() {
  const k=new Kit();
  const z=wellAt, x=640, y=surfaceHeight(x,z);
  k.group(b=>{
    for(let i=-3;i<=4;i++) {
      const h=.158*i;
      for(const s of [-1,1]) {
        b.stick([s*.62,h,-.79],[s*.62,h,.79],.109,.112,i%2?0x73533c:oak,9);
        b.stick([-.79,h+.07,s*.62],[.79,h+.07,s*.62],.115,.108,i%3?oak:0x856044,9);
      }
    }
    b.box(1.17,.05,1.17,0x130f0b,[0,.13,0]);
    for(const s of [-1,1]) {
      const a=s*.817;
      b.stick([a,-.38,0],[a,2.44,.015],.11,.084,oak,10);
      for(const t of [-1,1]) b.rod([a,2.47,0],[a,1.91,t*1.01],.096,oak);
      b.box(1.69,.058,.19,0x907557,[0,.841,.62*s]);
      b.box(.19,.05,1.12,0x826346,[s*.62,.838,0]);
      for(let i=-5;i<=5;i++)b.box(.211,.073,1.37,i%2?0x493c29:0x64513b,[i*.211,2.24,s*.561],[s*.503,0,.014*Math.sin(i)]);
    }
    b.stick([-1.15,1.41,0],[1.154,1.41,0],.071,.067,iron);
    b.stick([-.72,1.41,0],[.72,1.41,0],.174,.162,0x946745,16);
    b.rod([-1.15,1.41,0],[-1.15,1.17,-.21],.059,iron);
    b.stick([-1.15,1.17,-.21],[-1.39,1.17,-.21],.044,.043,oak);
    for(let i=0;i<21;i++) b.arc(.172+.01*Math.sin(i*.422),.013,rope,[.23-.023*i,1.41,0],[0,1.57,.013],undefined,4,16);
    b.stick([-.21,1.41,-.172],[-.21,.142,-.161],.015,.014,rope);
    b.cyl(.23,.23,.31,0x796248,[0,.934,.59]);
  },[x,y,z]);
  k.group(b=>{
    for (const sign of [-1,1]){
      b.box(1.94,.35,.055,0x69523b,[0,.433,.305*sign],[sign*.15,0,0]);
      b.box(.06,.388,.65,0x5a4433,[sign*.934,.427,0]);
      b.rod([sign*.64,.079,-.43],[sign*.64,.079,.43],.27,oak);
    }
    b.box(1.87,.09,.62,oak,[0,.244,0]);
  },trough.toArray());
  return k.done();
}

function pail() {
  const k=new Kit(), tau=Math.PI*2;
  for(let i=0;i<22;i++) {
    const a=i*tau/22;
    k.box(.047,.315,.017,[0x987052,0x64442c,0x896347,0x745238][i%4],[.156*Math.sin(a),-.327,.156*Math.cos(a)],[.094,a,0]);
  }
  k.cyl(.147,.147,.021,oak,[0,-.474,0],undefined,32);
  for(const h of [-.447,-.232]) {
    const r=.17+(h+.232)*.091;
    k.put(new T.CylinderGeometry(r+.002,r,.032,32,1,true),iron,[0,h,0]);
    k.ring(r,.004,0x82694b,[0,h+.016,0],[Math.PI/2,0,0]);
    for(let i=0;i<8;i++)k.ball(.005,0xb49c70,[r*Math.cos(i*tau/8),h,r*Math.sin(i*tau/8)]);
  }
  for (const s of [-1,1]) {
    k.ring(.021,.006,iron,[s*.174,-.182,0],[0,Math.PI/2,0]);
    k.stick([s*.176,-.18,0],[s*.158,-.081,0],.006,.006,iron,9);
    k.stick([s*.158,-.081,0],[s*.065,0,0],.006,.006,iron,9);
  }
  k.stick([-.073,0,0],[.073,0,0],.016,.016,0x795239,14);
  return k.done();
}

export function watering(scene:T.Scene,camera:T.PerspectiveCamera) {
  const wood=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide});
  const water=new T.MeshStandardMaterial({color:0x445f67,roughness:.23,metalness:.22,emissive:0x121d22});
  const wet=new T.Mesh(new T.BoxGeometry(1.822,.021,.577),water);
  wet.position.copy(trough);wet.position.y+=.543;
  const well=new T.Mesh(drawWell(),wood), bucket=new T.Mesh(pail(),wood);
  const filling=new T.Mesh(new T.CylinderGeometry(.151,.135,.014,36),water);
  const ripples=new T.Mesh(new T.RingGeometry(.75,1,46),new T.MeshBasicMaterial({
    color:0xc6d5db,transparent:true,opacity:.25,side:T.DoubleSide,depthWrite:false}));
  ripples.rotation.x=-Math.PI/2;
  bucket.add(filling,ripples);scene.add(well,bucket,wet);

  const point=new T.Vector3(), eye=new T.Vector3(), look=new T.Vector3();
  const rotation=new T.Quaternion(), start=new T.Quaternion();
  return (j:Journey, hand:Grip, bit:T.Matrix4, time:number, warm=false) => {
    const r=j.ride,w=r.water;
    bucket.visible=wet.visible=well.visible=warm || Math.abs(r.x-638)<78;
    if (!bucket.visible) return 0;
    const dip=w.state==='dip'?Math.sin(Math.PI*ease(.71,1.86,w.age)):0;
    const work=w.lift, drink=w.drink, slosh=.007*Math.sin(11*time);
    handleAt(j,bit,bucket.position).lerp(hand.palm,w.reaching);
    bucket.rotation.set(w.nod*work*(1-drink)+.44*dip,r.yaw+1.38+w.spin*work*(1-drink),-.05*work+.28*dip,'YXZ');
    filling.visible=w.filled>0;
    filling.scale.setScalar(.898+.102*w.filled);
    filling.position.y=-.446+.23*w.filled+slosh*w.contact;
    filling.rotation.z=-bucket.rotation.z;
    const age=(1.84*time)%1;
    ripples.position.y=filling.position.y+.009;
    ripples.material.opacity=.49*(1-age)*w.contact;
    ripples.scale.setScalar(.15*age);
    // A side view includes the body, the bucket and the steaming muzzle.
    // The point of view moves in an arc, continuously from the dismount.
    if (!w.here || !r.beside.side) return 0;
    const k=ease(.04,.97,1-j.progress);
    const a=r.yaw+1.38*r.beside.side;
    const dist=3.13-2.32*work+.11*drink;
    eye.set(r.x+dist*Math.sin(a),surfaceHeight(r.x,r.z)+1.61+.22*work-.15*drink,r.z+dist*Math.cos(a));
    eye.addScaledVector(point.set(-Math.sin(r.yaw),0,-Math.cos(r.yaw)),1.02+work*1.19+drink*.33);
    look.set(r.x,surfaceHeight(r.x,r.z)+1.17,r.z).lerp(trough,.25);
    look.y+=.11;
    look.lerp(point.copy(bucket.position).add(new T.Vector3(0,-.162,0)),work*.94);
    // On giving the bucket back the woman, her bundle and the open
    // road behind her belong in the same view. Pass above the rim.
    const since=r.elapsed-w.returned;
    const reply=w.served && w.returned>=0?ease(0,1.32,since)*(1-ease(5.3,7,since)):0;
    if(reply>0){
      const x=639.7, z=centre(x)+13.75, y=surfaceHeight(x,z);
      eye.lerp(point.set(x-1.35,y+1.56,z-1.53),reply);
      eye.y+=.23*Math.sin(reply*Math.PI);
      look.lerp(point.set(x,y+1.17,z),reply);
    }
    camera.position.lerp(eye,k);start.copy(camera.quaternion);camera.lookAt(look);
    camera.quaternion.slerpQuaternions(start,rotation.copy(camera.quaternion),k);
    camera.fov=T.MathUtils.lerp(camera.fov,51-6*work+5*drink-7*reply,k);
    camera.updateProjectionMatrix();
    return camera.position.distanceTo(look);
  };
}

// Reach the bail, carry the weight to the head, then put it back. The
// shoulder, elbow and fingers all belong to the regular riding skeleton.
export function drawArm(bones:Record<string,T.Bone>) {
  const from=new T.Vector3(), to=new T.Vector3(), origin=new T.Vector3();
  const q=new T.Quaternion(), parent=new T.Quaternion();
  return (handle:T.Vector3,grasp:()=>Grip,weight:number) => {
    const goal=handle.clone().lerpVectors(grasp().palm,handle,weight);
    for(let i=0;i<6;i++) for (const joint of [bones.armR,bones.upperR]) {
      const palm=grasp().palm;
      origin.setFromMatrixPosition(joint.matrixWorld);
      from.subVectors(palm,origin).normalize();to.subVectors(goal,origin).normalize();
      joint.parent!.getWorldQuaternion(parent);
      q.setFromUnitVectors(from,to).multiply(parent).premultiply(parent.invert());
      joint.quaternion.premultiply(q);
    }
  };
}
