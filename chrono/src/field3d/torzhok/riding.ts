import { bindRider } from './boarding';
import { loadSaddle, mounting } from './mounting';
import { reach } from './reach';
import * as T from 'three';
import type { officer } from '../courier/officer';
import type { mount } from '../courier/horse';
import type { reins } from '../courier/rein';
import type { Ride } from '../courier/ride';
import { skeleton } from '../courier/skins';
import { surfaceHeight } from '../courier/land';
import { ease, mix, route, shoulder, sight, track } from './route';
import type { Cast } from './meet';

const tau=2*Math.PI;
const phase=[.0,.5,.75,.25];

// A straight, local hoof solve using G-1's joint chains. In stance the foot
// travels backwards at road speed. During recovery its toe describes an arc.
export function steps(r:Ride, turns:number, stride:number, strength:number) {
  const base=surfaceHeight(r.x,r.z);
  r.yaw=0;
  r.lift=strength*.021*Math.sin(2*tau*turns);
  r.pitch=strength*.017*Math.cos(tau*turns);
  r.roll=strength*.018*Math.sin(tau*turns);
  r.seat=strength*.014*Math.sin(2*tau*turns-.46);
  for(let i=0;i<4;i++){
    const f=r.feet[i], u=(turns+phase[i])%1, contact=.639;
    const lift=u<contact?0:(u-contact)/(1-contact);
    const d=u-contact*.5-ease(0,1,lift);
    f.yaw=0;
    f.lift=Math.sin(lift*Math.PI)*strength;
    f.x=r.x+f.side+.019*f.lift*Math.sign(f.side);
    f.y=base+.134*f.lift;
    f.z=mix(f.rest,(i<2?-.56:.624)+stride*d,strength);
  }
}

export function riding(pair:T.Group, horse:ReturnType<typeof mount>, rider:ReturnType<typeof officer>,
  straps:ReturnType<typeof reins>, r:Ride, cast:Cast) {
  const local=new T.Matrix4(), gait=new T.Quaternion(), stepAxis=new T.Vector3(1,0,0);
  const hand=new T.Vector3(), guide=cast.driver.body.bones.handR;
  const skin=cast.driver.body.man.getObjectByName('Face') as T.SkinnedMesh;
  const bind=skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(guide)];
  const clasp=new T.Matrix4();
  const rig=skeleton(rider.mesh), ghost=new T.Vector3();
  const bracing=bindRider(rider.mesh);
  const body=rider.mesh, mountUp=mounting(rig,body);
  const inverse=new T.Matrix4(), q=new T.Quaternion(), v=new T.Vector3();
  // Tilt a limb in the current character plane, keeping the export's bone rolls.
  function bend(name:string,angle:number,x=1,y=0,z=0){
    const bone=rig.bones[name];
    bone.parent!.getWorldQuaternion(q).invert();
    // The horse turns away while the dismounted rider still shares its
    // parent. Resolve the rider's axes in world space before going into
    // the limb's parent. The elbow must not follow the departing bridle.
    const axis=stepAxis.set(x,y,z).normalize().applyQuaternion(body.quaternion).applyQuaternion(pair.quaternion).applyQuaternion(q);
    bone.quaternion.premultiply(gait.setFromAxisAngle(axis,angle));
  }
  const base=surfaceHeight(r.x,0);
  r.beside.x=r.x-.80;
  r.beside.z=-.42;
  r.beside.side=-1;

  return (t:number,clock:number,pat:number,camera:T.PerspectiveCamera,over:number)=>{
    const {x,z,yaw,pace,px,pz,walking,floor,progress}=route(t);
    const view=sight(t), {look,pitch,bob,settled}=view;
    const fresh=t>64;
    horse.mesh.material.uniforms.fresh.value=Number(fresh);
    const wave=clock*1.91, turns=22+t*1.071;
    steps(r,turns,t<10?1.63:1.14,pace);
    // Fade round the near shoulder on a curved path, never through the face.
    const eye=shoulder(t,view,over);
    const {arc,inward}=eye;
    camera.position.set(eye.x,eye.y,eye.z);
    const pan=fresh?track(t,[[64,2.67],[71.4,2.35],[74,2.16],[77,2.14],[79.55,2.14],[81.75,2.85]]):track(t,[[0,.19],[20,-.26],[23,-.38],[26,-.885],[30,-.67],[32,-.662],[34,-.62],[37,.155],[39,.465],[40,.394],[43,-.782],[46,-.617]]);
    camera.rotation.set(mix(pitch,fresh?-.077:-.226,over)+bob*.18-.089*inward,mix(look,pan,over)-.12*arc+.202*inward,-.26*r.roll+.004*walking*Math.cos(6.42*t),'YXZ');
    camera.fov=74-(fresh?21:12)*over+5*inward-9*(ease(45,51,t)-ease(65,69,t))-16*settled;
    camera.near=.034;
    camera.updateProjectionMatrix();
    // Only the moving eye continues through the hall. The next pose is
    // determined by the route, including on the very first frame outside.
    const rest=ease(65.22,65.91,t)-ease(67.15,67.69,t);
    horse.mesh.visible=rest===0||pair.visible;
    if(rest>0){
      // Only the officer enters the hall. Open his gloved hand on the
      // jamb, brace, slide along the post, then let the fingers go last.
      horse.mesh.visible=t>66;
      pair.visible=true;
      camera.rotation.y+=.124*rest;camera.rotation.x-=.138*rest;
      camera.position.x+=.034*rest;
      camera.position.z-=.091*rest;
    }
    if(!pair.visible)return;
    // Solve in horse space, as in the approved still.
    pair.position.set(0,0,0);
    pair.quaternion.identity();
    r.hands=.039*pace*Math.sin(turns*tau-.62)-.156*ease(22,24.71,t)+.039*ease(32,37,t)+.014*Math.cos(wave);
    r.turn=.63*Math.sin(wave*.785)*pace+.66*ease(26,30,t);
    r.lean=.056*pace+.17*ease(26,28,t)*(1-ease(29,32,t));
    if(fresh){
      loadSaddle(r,t);
      r.lean-=.271*Math.sin(Math.PI*progress);
      r.turn=.28*Math.sin(wave*.75)*pace;
      r.hands=.046*pace*Math.sin(turns*tau-.62);
    }
    r.beside.x=r.x-(fresh?.74:.8);
    r.beside.z=fresh?.165:-.42;
    const bit=horse.pose(clock,r);
    const grip=rider.pose(clock,horse.mesh,r,progress,over<(fresh?.277:.067));
    mountUp(t,horse.mesh,grip);
    const altitude=.015+.083*(fresh?ease(18,18.6,z)-ease(25.45,26,z):ease(4.2,4.71,t)*(1-ease(7.93,8.46,t)));
    local.makeRotationY(yaw).setPosition(x-r.x*Math.cos(yaw),altitude-base,z+r.x*Math.sin(yaw));
    inverse.copy(local).invert();
    const transfer=ease(28.77,30.93,t)*(1-ease(73.76,74.63,t));
    guide.updateWorldMatrix(true,false);
    clasp.copy(inverse).multiply(guide.matrixWorld).multiply(bind);
    for(const g of [grip.left,grip.right]) {
      g.palm.lerp(hand.set(-.206,.718,.012).applyMatrix4(clasp),transfer);
      g.exit.lerp(hand.set(-.209,.723,-.032).applyMatrix4(clasp),transfer);
      g.top.lerp(hand.set(-.216,.715,.056).applyMatrix4(clasp),transfer);
    }
    straps.update(bit,grip.right,clock,grip.left,grip.split,grip.reverse);
    pair.position.setFromMatrixPosition(local);
    pair.quaternion.setFromRotationMatrix(local);
    const free=ease(28.36,30.06,t)*(1-ease(73.03,73.7,t));
    const limp=ease(27.8,29.5,t)*(1-ease(29.75,31.34,t));
    if(free>0){
      body.position.lerp(v.set(px,.012+floor+.014*walking-.108*limp+.88*bob,pz).applyMatrix4(inverse),free);
      const face=fresh?track(t,[[64,1.54],[67,3.14],[73,3.81],[73.68,3.962]]):track(t,[[28,.82],[31,1.55],[34,1.38],[37,.105],[40,-.16],[43,.81],[47,.13],[50,.014],[54,-.26],[57,-1.53]]);
      body.quaternion.slerp(q.setFromAxisAngle(v.set(0,1,0),Math.PI-face-yaw),free);
      const stride=Math.sin(6.42*t)*walking;
      for(const s of [-1,1]){
        const key=s===1?'L':'R';
        const bendK=Math.max(0,s*Math.cos(t*6.42))*walking;
        bend('thigh'+key,free*(-.47*s*stride-.15*bendK-.34*limp+s*.09));
        bend('shin'+key,free*(.42*bendK+.65*limp-.096*s));
        bend('upper'+key,free*(s*.42*stride+(s===1?.53-.61*pat:-.128)-.32*limp));
        bend('arm'+key,free*(s===1?.73-.68*pat:.12));
      }
      bend('chest',free*(.31*limp+.12*pat));
      bend('skull',free*(.29*limp-.09*pat+.04*Math.sin(wave)));
      bend('upperL',pat*.175,0,0,1);
      bend('handL',pat*.26*Math.cos(wave*1.8));
    }
    // The breath needs the bit, not the world matrices of all four legs
    // and every finger. Three updates descendants together at render time.
    horse.mesh.updateWorldMatrix(true,false);
    reach(rig,'L',v.set(-3.32,1.493+.052*Math.cos(wave*1.8),1.67+.104*Math.sin(wave*1.8)),pat);
    // In first person the courier's torso is below the eye, never in its path.
    if(rest>0){
      const brace=ease(65.3,66.05,t)-ease(67.17,67.62,t);
      const slide=ease(66.27,67.1,t);
      const touch=ease(65.84,66.34,t)-ease(67.24,67.63,t);
      body.position.copy(v.set(.11,.33,camera.position.z-.143).applyMatrix4(inverse));
      body.quaternion.copy(pair.quaternion).invert();
      bracing.turn('spine',.053+.042*rest,-.102*rest);
      bracing.turn('chest',.071,-.256*rest);
      bracing.turn('upperL',-.25-.972*brace,0,.167);
      bracing.turn('armL',-.311-.419*brace,-.081);
      bracing.turn('handL',-.24-.436*touch,-.039,.084);
      for(let i=2;i<=5;i++){
        bracing.turn('d'+i+'1L',.042*(3.5-i),0,-.16+.071*touch);
        bracing.turn('d'+i+'2L',0,0,-.21+.115*touch);
        bracing.turn('d'+i+'3L',0,0,-.111+.057*touch);
      }
      reach(bracing,'L',v.set(.519-.116*slide,1.598+.036*touch-.151*slide,-6.414+.298*slide),brace);
    }
    ghost.copy(camera.position).applyMatrix4(inverse);
    // At a walk the shoulder has already left the frustum when the eye
    // comes level with the collar. Keep the cheek outside the near plane.
    const pastShoulder = over > (fresh?.284:walking > 0 ? .16 : .067);
    body.visible=fresh?rest>0||(pastShoulder||t>77.2&&Math.abs(look-yaw)<.78):t<49 && (pastShoulder || t<28 || (pat>.02 && ghost.distanceTo(body.position)<1.75));
  };
}
