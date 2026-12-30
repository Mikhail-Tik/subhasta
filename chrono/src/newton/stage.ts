import * as T from 'three';
import { clamp, smoothstep, smoother } from '../core/math';
import { grove } from './grove';
import { lighting, sunRay, V } from './light';
import { grip } from './grip';
import { prepare } from './motor';
import { course } from './course';
import { home, pitch, swing, toss, ground } from './path';
import { type State, approaching, gardenToss, riseDuration, wide } from './journey';
import { climb, nightRay, type Skyway, skyway } from './skyway';
import type { relief } from './relief';

const mix=smoothstep;
const turn=(n:number)=>smoother(clamp(n));
const look=(cam:T.PerspectiveCamera,u:State)=>{
  cam.rotateY(.162*u.lookX);cam.rotateX(.106*u.lookY);
};
export function stage(r:T.WebGLRenderer){
  const cam=new T.PerspectiveCamera(49,1,.017,1300),s=new T.Scene(),l=lighting(),g=grove(l,true);
  const front=new T.Scene(),lens=new T.PerspectiveCamera(49,1,.01,6),hand=grip(l);
  const {pivot,fruit}=hand;
  const sun=new T.DirectionalLight(0xffdfae,2.74),fill=new T.HemisphereLight(0xfff0d2,0x995738,1.28);
  sun.position.copy(sunRay).add(new V(0,.27,.35));
  s.add(g.world,l.sky,cam,sun,fill);
  const key=sun.clone(),bounce=fill.clone();
  front.add(pivot,fruit,key,bounce);
  g.silhouette.update(home,0);
  const patch=document.createElement('canvas');patch.width=patch.height=64;
  const ctx=patch.getContext('2d')!,shade=ctx.createRadialGradient(32,32,0,32,32,32);
  shade.addColorStop(0,'white');shade.addColorStop(.43,'#ffffffea');shade.addColorStop(1,'#ffffff00');
  ctx.fillStyle=shade;ctx.fillRect(0,0,64,64);
  const shadowMap=new T.CanvasTexture(patch);
  const contact=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({map:shadowMap,color:0x29100a,transparent:true,opacity:.6,depthWrite:false}));
  contact.renderOrder=3;contact.rotation.x=-Math.PI/2;s.add(contact);
  // Contact shadows of the old fruit along the path.
  for(const [a,b] of [[1.326,-5.11],[.665,-4.43],[.84,-6.16],[.53,-5.85],[-2.13,-8.2],[-1.75,-7.6],[-1.23,-7.88],[.24,-8.33],[-.47,-6.61],[1.17,-3.52]]){
    const shadow=contact.clone();shadow.material=contact.material.clone();
    shadow.scale.set(.105,.065,1);shadow.position.set(a-.031,.007,b);g.world.add(shadow);
  }
  const lines=Array.from({length:3},()=>{
    const line=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffdc93,vertexColors:true,transparent:true,opacity:.75,depthWrite:false}));
    line.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(121*3),3));
    line.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(121*4).fill(1),4));
    line.frustumCulled=false;s.add(line);return line;
  });
  let sky:Skyway|undefined,fields:ReturnType<typeof relief>|undefined;
  const sample=new V();
  function trace(u:State,dt:number,back:number){
    for(let j=0;j<3;j++){
      const arc=lines[j],entry=u.trail[j],current=j===u.turn&&dt>=0&&u.stage==='cast'&&u.velocity<0;
      arc.visible=!!entry&&(j<u.turn||current||u.retry&&j===u.turn);
      if(!arc.visible)continue;
      const a=toss(j,...entry);
      if(arc.userData.entry!==entry){
        const pos=arc.geometry.attributes.position;
        for(let i=0;i<=120;i++){
          const p=a.at(a.time*i/120);pos.setXYZ(i,p.x,p.y,p.z);
        }
        pos.needsUpdate=true;arc.userData.entry=entry;arc.userData.tip=0;
      }
      // Suppress foreshortened pieces almost touching the lens.
      const {position,color}=arc.geometry.attributes;
      // Only the very last segment depends on the time of this frame.
      // Restore it first, including on replay or a jump in the notebook.
      const f=clamp(dt/a.slow/a.time),tip=Math.ceil(f*120);
      const last=arc.userData.tip;
      if(last){
        const p=a.at(a.time*last/120);
        position.setXYZ(last,p.x,p.y,p.z);
      }
      if(current&&tip){
        const p=a.at(a.time*f);
        position.setXYZ(tip,p.x,p.y,p.z);
      }
      if(current||last)position.needsUpdate=true;
      arc.userData.tip=current?tip:0;
      for(let i=0;i<position.count;i++){
        const depth=sample.fromBufferAttribute(position,i).distanceTo(cam.position);
        color.setW(i,mix(2,5,depth));
      }
      color.needsUpdate=true;
      arc.geometry.setDrawRange(0,current?tip+1:121);
      // From the hand the long arcs are nearly vertical. Keep them
      // low on the field, fade before they line up over the house.
      const reveal=dt<0?0:mix(.1,1,dt)*(1-mix(.22,.96,back));
      arc.material.opacity=current?.73*(1-mix(.91,1,f))+.41*back*(1-back):.27*reveal;
      arc.visible=arc.material.opacity>.001;
    }
  }
  const base=new V(.035,.011,-.448);
  function garden(u:State,dt:number) {
    let back=0;
    if(u.stage==='cast'&&dt>=0){
      const shot=gardenToss(u),sec=dt/shot.slow,p=shot.at(sec);
      const view=shot.camera(dt);
      back=view.back;
      cam.position.copy(view.p);
      const out=cam.quaternion.clone();
      cam.lookAt(p);
      cam.quaternion.slerp(out,1-mix(0,.49,dt)*(1-back));
      cam.fov=49-14*mix(.0,1.1,dt)*(1-back);
      s.add(fruit);fruit.position.copy(p);
      fruit.rotation.set(.27+shot.angle(sec),-.29+Math.min(sec,shot.time)*1.3,.13);
      contact.visible=p.y-ground(p.x,p.z)<1.5;
      const y=ground(p.x,p.z),h=p.y-y;
      g.brush.set(p.x,h,p.z);
      contact.position.set(p.x-h*.34,y+.008,p.z);
      contact.scale.set(.13+.07*h,.061+.025*h,1);
      contact.material.opacity=.75*(1-mix(.035,1.55,h));
    }
    trace(u,dt,back);
  }
  function fly(u:State,dt:number){
    const sec=dt-riseDuration(u),k=wide(u);
    const lift=1-mix(.0,4,dt);
    const flySide=.035+.016*Math.sin(.71*dt)+u.side*.057*mix(0,2,dt);
    const orbit=mix(-1,1.5,sec),free=mix(.1,1.5,dt);
    const distance=.448+1.05*(1-lift)*(1-orbit)+.17*free*orbit+4.72*mix(.08,.86,k);
    const x=flySide*(1-orbit)+(.03+.047*Math.sin(sec*.78)-.095*u.lookX)*orbit;
    const y=.011+.043*Math.sin(dt*1.12)*free-.086*u.lookY*orbit;
    const finish=u.velocity===5?mix(20.85,22,sec):0;
    const loss=u.velocity===4?mix(-1.1,0,sec-course(u.speed).length):0;
    const escape=u.velocity===6?mix(8.3,11,sec):0;
    fruit.position.set(x-finish*(.83+.56*lens.aspect),y-.59*loss+.36*escape,-distance-.42*finish-4.8*escape);
    fruit.rotation.set(.27-1.85*dt,-.29+dt*1.15,.13+Math.sin(dt)*.39);
    fruit.visible=k<.96&&(u.velocity===5||sec<course(u.speed).length);
  }
  function near(u:State){
    const {stage,age,t}=u;
    const wait=stage==='catch',caught=stage==='caught';
    const rack=stage==='station',inside=stage==='cabin'||stage==='drift';
    if(stage==='miss'){
      hand.aim(t,cam.aspect,0,0,0,turn((age-.68)/.92));
      return;
    }
    if(wait||caught||stage==='lost'){
      hand.receive(u,lens.aspect);
      return;
    }
    if(rack||inside){
      hand.atStation(u,lens.aspect);
      return;
    }
    fruit.visible=pivot.visible=false;
  }
  function draw(u:State){
    const {stage,t,age,high,velocity:id}=u;
    fruit.scale.setScalar(1);
    const cast=stage==='cast',dt=cast?age-swing:-1,airborne=dt>=0;
    const rising=cast&&id>=0&&!high&&dt<riseDuration(u);
    const night=stage==='night'?mix(1.56,1.62,age):+(stage==='end');
    const local=night>0||(!high&&(stage==='aim'||cast&&id<0||rising));
    let height=1.67;
    l.time.value=t;l.nightGlow.value=night;
    key.intensity=night?3.12:2.74;bounce.intensity=night?.77:1.28;
    if(night){
      const ray=nightRay.clone().applyAxisAngle(new V(1,0,0),-.18);
      key.position.copy(ray);hand.sun.copy(ray);
    }else{
      key.position.copy(sun.position);hand.sun.set(.89,.42,.51);
    }
    key.color.setHex(night?0xaccbff:0xffdfae);
    bounce.color.setHex(night?0xa7cbff:0xfff0d2);
    bounce.groundColor.setHex(night?0x657491:0x995738);
    g.hero.visible=!night;
    cam.position.copy(home);cam.rotation.set(pitch,0,0,'XYZ');cam.fov=49;cam.near=.017;cam.far=1300;
    if(fruit.parent!==front)front.add(fruit);
    contact.visible=false;g.brush.y=20;
    for(const line of lines)line.visible=false;
    if(sky)sky.port.room.visible=false;
    pivot.visible=fruit.visible=true;
    if(stage==='aim'||cast){
      if(!airborne)hand.aim(t,cam.aspect,clamp(u.power,0,1.55),u.side,cast?age/swing:0,u.first||cast||u.held?1:turn(age/.68));
      else {
        const a=mix(.02,.55,dt);
        hand.move(t,base.clone().add(new V(.16*a,.034*Math.sin(a*5)-.47*a,-.08*a)),.53+.47*mix(0,.18,dt),.26-.23*a);
        pivot.visible=dt<.57;
      }
      if(!high&&(!cast||id<0))garden(u,dt);
      else if(cast&&airborne){
        if(rising)height=climb(cam,dt,u.side);
        fly(u,dt);
      }
    }else if(night){
      hand.aim(t,cam.aspect,0,0,0,(1-turn(u.zoom))*mix(1.6,4,stage==='end'?11:age));
      pivot.visible=fruit.visible=u.zoom<.97;
      cam.rotation.x=.145+.078*mix(1.6,9,stage==='end'?11:age);cam.fov=49-11*mix(1.6,9,stage==='end'?11:age);
      const close=turn(u.zoom);
      cam.rotation.order='YXZ';
      cam.rotation.x+=(Math.asin(nightRay.y)-cam.rotation.x)*close;
      cam.rotation.y=-Math.atan2(nightRay.x,-nightRay.z)*close;
      cam.fov+=(Math.min(28,9/Math.min(1,cam.aspect*1.42))-cam.fov)*close;
    }else near(u);
    if(local)look(cam,u);
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    l.dusk.value=Math.max(night,mix(2100,17000,height));
    if(local){
      g.world.visible=height<730;l.sky.visible=height<=15000;
      g.stage(height,night);g.high(mix(60,650,height));
      fields?.update(height,t);
      if(sky){
        sky.luna.moon.visible=height<230;
        sky.moon(cam,night);
      }
    }
    sun.intensity=2.74-2.56*night;fill.intensity=1.28-night;
    r.setClearColor(0x080e1b);r.info.reset();r.clear();
    sky?.draw(u,height,night);
    // Keep the same subject on screen when the model becomes a point.
    if(sky&&cast&&id>=0&&fruit.visible&&wide(u)>.68){
      const k=wide(u),dot=sky.marker(u),z=-fruit.position.z;
      const ref=z*Math.tan(lens.fov*Math.PI/360);
      const a=mix(.72,.91,k);
      if(dot)fruit.position.lerp(new V(dot.x*ref*lens.aspect,dot.y*ref,-z),a);
      fruit.scale.setScalar(1-mix(.80,.96,k));
    }
    if(local&&height<62500)r.render(s,cam);
    if(pivot.visible||fruit.parent===front&&fruit.visible||sky?.port.room.visible){
      r.clearDepth();r.render(front,lens);
    }
    const p=fruit.visible?fruit.position.clone().project(fruit.parent===front?lens:cam):null;
    let pin=night&&sky?sky.luna.moon.position.clone().project(cam):p??sky?.marker(u);
    if(approaching(u))pin=sky?.marker(u);
    // In the brief gap between the arrays and the returning hand, point
    // to the Earth seen through the window.
    if(stage==='station'&&(!pin||Math.abs(pin.y)>1.04))pin=new T.Vector3(0,-.18,0);
    const wind=local?.44*(1-mix(5,2700,height))*(1-night*.57)*(1-(stage==='end'?1:night*mix(5.5,9,age))):0;
    return {x:pin?.x??0,y:pin?.y??0,wind,height};
  }
  return {draw,ready:()=>prepare(r,[s,cam],[front,lens]),resize(aspect:number){
    cam.aspect=lens.aspect=aspect;cam.updateProjectionMatrix();lens.updateProjectionMatrix();
  },async load(){
    const module=await import('./relief');
    fields=module.relief(l,g.world);fields.world.visible=false;s.add(fields.world);
    for(const map of fields.maps)r.initTexture(map);
    sky=await skyway(r,l,s,cam,front,lens);
  }};
}
