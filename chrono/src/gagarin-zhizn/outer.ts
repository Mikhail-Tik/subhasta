import * as T from 'three';
import {blend,docks,pose,seat,hub,type Eye,type Pose} from './freedom';
import {ease,type Moment} from './route';
import {normal,vessel,blockE} from './vessel';
import {separation} from './separation';
import {orbitLight} from '../gagarin-1961/coating';
import type {pad} from '../gagarin-1961/outdoors';
import {llToVec} from '../core/math';
import {brake,flight,release} from './flight';
import {portFrame,type makeSky} from '../gagarin-1961/sky';
import {curtain,type ChairState} from '../gagarin-1961/seat';

const V=T.Vector3,clamp=T.MathUtils.clamp;
const glass=pose(normal.clone().multiplyScalar(1083).toArray(),normal.clone().multiplyScalar(1300).toArray(),47);
const outwards=new T.Quaternion().setFromEuler(new T.Euler(glass.pitch,-glass.yaw,0,'YXZ'));
export type OrbitView={pad:boolean,opening?:number,angle:number,height:number,distance:number,cut:number,turn:number,block:boolean,zoom:number};
export const vantage=(pad=false):OrbitView=>({pad,angle:pad?.62:0,height:pad?3.8:.29,distance:pad?17:6.2,turn:1,cut:0,block:false,zoom:0});
export type Study={eye?:Eye,out?:OrbitView};
const inside=(a:Pose,b:Pose,u:number,free=true):Study=>({eye:{...blend(a,b,u),back:1,mirror:0,free,depart:free?1:u}});
// The glass fills the viewport before changing length units. The normal,
// lens and Earth uniforms on the two sides are shared.
export function passageOut(t:number):Study{
  if(t<1)return inside(docks[0],glass,ease(t,0,1));
  const turn=ease(t,1.31,4.45);
  return {out:{...vantage(),turn,angle:.44*turn,height:.0385+.27*turn,distance:1.152+5.18*ease(t,1,4.48)}};
}
// Before launch the right window is covered. Meet the very same blind
// at the same scale from both coordinate systems. In the teaching view
// it slides open on the transparent shroud. Nothing is switched on board.
const blind=pose(normal.clone().multiplyScalar(1048).toArray(),normal.clone().multiplyScalar(1300).toArray(),47);
const startAngle=Math.atan2(normal.x,normal.z);
export function passagePad(t:number):Study{
  if(t<1)return inside(docks[0],blind,ease(t,0,1));
  const turn=ease(t,1.66,4.48);
  const d=1.048+5.2*ease(t,1.45,4.48);
  return {out:{...vantage(true),turn,opening:ease(t,1,1.55),angle:startAngle-.47*turn,
    height:31.592+normal.y*d,distance:Math.hypot(normal.x,normal.z)*d,cut:1}};
}
export function circuit(t:number):Study{
  if(t<1.72)return inside(seat,hub,ease(t,0,1.66),false);
  if(t<3.96)return inside(hub,docks[0],ease(t,1.72,3.96));
  if(t<8.5)return passageOut(t-3.96);
  const orbit=ease(t,8.5,25.6);
  const reveal=ease(t,23.3,25.9)*(1-ease(t,28.9,30.72));
  const close=ease(t,30.75,38.2);
  const look=ease(t,34.1,39.8);
  const angle=.44*(1-orbit)+orbit*(2*Math.PI-.28*(1-close));
  return {out:{...vantage(),angle,
    height:T.MathUtils.lerp(.3085+.23*Math.sin(orbit*2*Math.PI)+.07*reveal,.03855,close),
    distance:T.MathUtils.lerp(6.332+1.1*Math.sin(orbit*Math.PI)-.52*reveal,1.535,close)-.13*look,
    cut:reveal,zoom:close}};
}

export class OrbitControls {
  place:OrbitView=vantage();
  active=false;
  private leaving=false;
  private docking=false;
  private age=0;
  private target=0;
  private rate=new T.Vector3();
  private goal?:OrbitView;
  private start?:OrbitView;
  get busy(){return this.active&&(this.leaving||this.docking||!!this.goal||Math.abs(this.place.cut-this.target)>.0001||this.rate.lengthSq()>.0001);}
  get view():Study|undefined{
    if(!this.active||this.docking)return;
    return this.leaving?(this.place.pad?passagePad(this.age):passageOut(this.age)):{out:this.place};
  }
  get waiting(){return this.docking;}
  reset(){
    this.active=this.leaving=this.docking=false;
    this.target=this.age=0;this.rate.setScalar(0);this.goal=this.start=undefined;
  }
  begin(pad:boolean,seated=true){
    this.reset();this.active=true;this.place=vantage(pad);
    this.docking=seated;
    if(pad&&seated)this.target=1;
  }
  cut(){this.target=1-this.target;}
  private fly(next:OrbitView){
    this.start={...this.place};this.goal=next;this.age=0;this.rate.setScalar(0);
  }
  lift(y:number){
    this.fly({...this.place,height:y,angle:y===31.6?2.33:y<0?.41:.78,distance:y===31.6?6.6:y<0?9.15:24});
  }
  stage(){
    this.fly({...vantage(),block:!this.place.block,distance:8});
    this.target=0;
  }
  pane(){
    this.fly({...vantage(),distance:this.place.zoom>0?6.2:1.47,height:.03855,zoom:this.place.zoom>0?0:1});
    this.target=0;
  }
  drag(yaw:number,pitch:number,zoom=0){
    if(this.docking||this.leaving)return;
    this.goal=undefined;
    if(this.place.zoom>0&&Math.abs(yaw)+Math.abs(pitch)>0){this.pane();return;}
    this.rate.add(new V(yaw*6,pitch*6,zoom*6)).clampLength(0,7);
  }
  advance(dt:number,ready:boolean){
    if(!this.active)return;
    dt=Math.min(dt,.2);
    if(this.docking){
      if(!ready)return;
      this.leaving=true;this.docking=false;
    }
    this.age+=dt;
    if(this.leaving){
      if(this.age>=4.48){
        this.place=this.view!.out!;this.leaving=false;
      }
      return;
    }
    const v=this.place;
    if(this.goal&&this.start){
      const f=ease(this.age,0,1.6),g=this.goal,a=this.start;
      for(const k of ['height','distance','zoom'] as const)v[k]=T.MathUtils.lerp(a[k],g[k],f);
      v.angle=a.angle+Math.atan2(Math.sin(g.angle-a.angle),Math.cos(g.angle-a.angle))*f;
      v.block=g.block;
      if(f===1)this.goal=undefined;
    }
    // Stop exactly on the detent. A residual positive opacity would
    // keep the hidden hull, clipping planes and transparent pass alive.
    const remaining=this.target-v.cut;
    v.cut=Math.abs(remaining)<=dt+.0001?this.target:v.cut+Math.sign(remaining)*dt;
    v.angle+=this.rate.x*dt;
    v.height=v.pad?clamp(v.height+this.rate.y*13*dt,-4.95,38):clamp(v.height+this.rate.y*dt,-1.31,1.31);
    const min=v.pad?(v.height<0?7:v.height<17?10:4.1):v.zoom>.1?1.34:v.block?3.4:4;
    if(!this.goal)v.distance=clamp(v.distance*Math.exp(this.rate.z*dt),min,v.pad?65:20);
    this.rate.multiplyScalar(Math.exp(-dt*5.6));
  }
}

export function orbitView(renderer:T.WebGLRenderer,sky:Awaited<ReturnType<typeof makeSky>>,ground:ReturnType<typeof pad>){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.009,28000);
  orbitLight(scene);
  const craft=vessel(),stage=blockE();
  const sun=new T.DirectionalLight(0xffeed1,3.45);
  const fill=new T.HemisphereLight(0x9aaac5,0x5f91bf,1.12);
  const reflected=new T.DirectionalLight(0x96d2ff,1.44);
  reflected.position.set(.3,-.4,-.88);
  const surround=sky.surroundings();
  scene.add(craft.root,stage,sun,fill,reflected,surround.sky);
  const point=new V(),direction=new V();
  const fromShip=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(portFrame.clone().invert()));
  const offset=Math.atan2(normal.x,-normal.z);
  const tangent=new V(),up=new V(),rot=new T.Matrix3();
  const shade=new T.Group(),shutter=curtain(shade,108);
  shade.scale.setScalar(.001);
  shade.position.set(.438,31.592+.042,-.998);
  shade.quaternion.copy(portFrame);
  const look={side:false,walk:0,strafe:0,pitch:0,yaw:0,zoom:1};
  // Separate spherical reference frames in metres and Earth radii.
  return (v:OrbitView,p:Moment,r:ChairState)=>{
    const {height:h,distance:d,angle:a}=v;
    renderer.localClippingEnabled=true;
    if(v.pad){
      const below=ease(-h,0,2.8);
      const y=h+.34*v.turn-3.64*below;
      camera.position.set(d*Math.sin(a),y,d*Math.cos(a));
      if(v.turn<1){
        const yaw=a-Math.PI*v.turn;
        point.set(Math.sin(yaw),Math.tan(glass.pitch-.09*v.turn-.25*Math.sin(v.turn*Math.PI)),Math.cos(yaw)).add(camera.position);
      }else point.set(0,h+.57*below,0);
      shade.visible=(v.opening??1)<1;
      if(shade.visible)shutter(p.s,v.opening!,0);
      craft.root.position.y=31.592;
      craft.update(camera,0,true);
      ground(renderer,85,look,{eye:camera.position,aim:point,fov:47+v.turn,shade,craft:craft.root,expose:v.cut});
      renderer.localClippingEnabled=false;
      return;
    }
    if(craft.root.parent!==scene)scene.add(craft.root);
    craft.root.position.setScalar(0);craft.root.visible=true;
    sky.draw(r.seconds,0,r.roll,r,2);
    sky.material.uniforms.glare.value=.07;
    rot.multiplyMatrices(surround.eye,fromShip).transpose();
    sun.position.copy(surround.sun).applyMatrix3(rot);
    sun.intensity=3.88*(1-.968*r.dark);
    reflected.intensity=1.21*(1-.801*r.dark);fill.intensity=1.22-.794*r.dark;
    const stageAt=separation(p.t);
    up.copy(sky.material.uniforms.cam.value).normalize().applyMatrix3(rot);
    // Recover the inertial flight direction from the very same track
    // used by the ground atlas. Undo Earth spin over the finite step.
    const dt=p.t+.1>brake?-.1:.1,next=flight(p.t+dt);
    tangent.fromArray(llToVec(next.lat,next.lng+360*dt/86164.09)).applyMatrix3(rot);
    tangent.addScaledVector(up,-up.dot(tangent)).normalize().multiplyScalar(Math.sign(dt));
    stage.position.copy(tangent).multiplyScalar(stageAt.along).addScaledVector(up,stageAt.radial);
    stage.visible=stageAt.detached;
    stage.quaternion.setFromUnitVectors(new V(0,1,0),tangent);
    stage.rotateX(.18*Math.sin((p.t-release)*.047));
    const aim=v.block?stage.position:point.set(0,-.91*(1-v.zoom)*v.turn,0);
    direction.set(Math.sin(a+offset)*Math.cos(h),Math.sin(h),-Math.cos(a+offset)*Math.cos(h));
    if(v.block){
      direction.copy(stage.position).normalize().applyAxisAngle(new V(0,1,0),a+.33);
      direction.y+=h-.29;direction.normalize();
    }
    // The detent still measures from the shell. Back off the lens at
    // the end of the move so the frame includes the window surround.
    camera.position.copy(direction).multiplyScalar(d+.45*v.zoom);
    if(v.block)camera.position.add(stage.position);
    camera.lookAt(aim);
    if(v.turn<1){
      const back=camera.quaternion.clone();
      const q=outwards.clone();
      q.multiply(new T.Quaternion().setFromEuler(new T.Euler(-.37*Math.sin(v.turn*Math.PI),0,0)));
      camera.quaternion.slerpQuaternions(q,back,v.turn);
    }
    camera.aspect=renderer.domElement.width/renderer.domElement.height;
    camera.fov=47+.85*v.turn-3*v.zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const angle=Math.tan(camera.fov*Math.PI/360);
    surround.lens.set(angle*camera.aspect,angle);
    surround.orientation.setFromMatrix4(camera.matrixWorld).premultiply(fromShip);
    craft.update(camera,v.cut,false,p.s);
    renderer.render(scene,camera);
    renderer.localClippingEnabled=false;
  };
}
