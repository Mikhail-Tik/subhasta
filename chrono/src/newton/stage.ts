import * as T from 'three';
import { clamp, smoothstep, smoother } from '../core/math';
import { grove } from './grove';
import { lighting, moonRay, sunRay, V } from './light';
import { grip } from './grip';
import { prepare } from './motor';
import { home, pitch, swing, toss, legSeconds, stationTime, returnTime, ground } from './path';
import { type State, gardenToss, riseDuration, dropLimit } from './journey';
import { climb, type Skyway, skyway } from './skyway';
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
  front.add(pivot,fruit,sun.clone(),fill.clone());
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
    const line=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffdc93,transparent:true,opacity:.75,depthWrite:false}));
    line.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(121*3),3));
    line.frustumCulled=false;s.add(line);return line;
  });
  let sky:Skyway|undefined,fields:ReturnType<typeof relief>|undefined;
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
        pos.needsUpdate=true;arc.userData.entry=entry;
      }
      const f=dt/a.slow/a.time;
      arc.geometry.setDrawRange(0,current?Math.min(121,Math.floor(f*120)):121);
      arc.material.opacity=current?.52*(1-mix(.62,.97,f))+.65*back:.47;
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
      contact.position.set(p.x-h*.34,y+.008,p.z);
      contact.scale.set(.13+.07*h,.061+.025*h,1);
      contact.material.opacity=.75*(1-mix(.035,1.55,h));
    }
    trace(u,dt,back);
  }
  function fly(u:State,dt:number){
    const sec=dt-riseDuration(u),f=sec/legSeconds[u.velocity];
    const lift=1-mix(.0,4,dt);
    const flySide=.035+.016*Math.sin(.71*dt)+u.side*.057*mix(0,2,dt);
    const distance=.448+1.78*(1-lift)+39*mix(0,1.6,sec);
    fruit.position.set(flySide,.011+.073*Math.sin(dt*1.12)*mix(0,.52,dt),-distance);
    fruit.rotation.set(.27-2.8*dt,-.29+dt*2,.13+Math.sin(dt)*.39);
    fruit.visible=f<.072;
  }
  function near(u:State){
    const {stage,age,t}=u;
    const wait=stage==='catch',caught=stage==='caught';
    const rack=stage==='station',inside=stage==='cabin'||stage==='drift'||stage==='night';
    if(stage==='miss'){
      hand.aim(t,cam.aspect,0,0,0,turn((age-.68)/.92));
      return;
    }
    if(wait||caught||stage==='lost'){
      const back=returnTime-age;
      const close=wait?mix(3.9,.13,back):1;
      const follow=caught?.028*Math.sin(Math.min(1,age/.54)*Math.PI):0;
      const open=caught?1-mix(0,.31,age):u.armed?.7:.95;
      const target=new V(.045+.024*u.lookX,-.019+.017*u.lookY-follow,-.375+follow);
      hand.move(t,target.clone().add(new V(0,-.29*(1-close)-.022*open,0)),open,-.13*open);
      if(wait){
        const d=Math.max(0,back);
        const missed=age>returnTime&&!u.armed;
        fruit.position.copy(target).add(new V(-.048*d*d+.016*Math.sin(3*d),.045*d,.0));
        fruit.position.z-=.23*d+.071*d*d+.15*d**3;
        if(missed)fruit.position.add(new V(-(age-returnTime)*1.23,(age-returnTime)*.24,0));
        fruit.rotation.set(.19+4.8*d,-.29+2.41*d,-.13-.62*d);
      }
      if(stage==='lost')fruit.visible=false;
      return;
    }
    if(rack||inside){
      const gate=rack?1-mix(0,2,age)+mix(stationTime-2.8,stationTime,age):1;
      const k=rack?mix(0,3,age):1,drift=stage==='drift'||stage==='night';
      const after=stage==='night'?7+age:age;
      const fall=drift?mix(.12,1.9,after):0;
      const p=new V(.045-.049*k,-.019+.006*k+.0013*Math.sin(t*1.6),-.375-.06*k);
      const open=drift?mix(0,.45,after)*(u.drift>dropLimit?1-mix(2.55,2.82,after):1):0;
      const swingIn=u.held?u.power:drift?u.drift*(1-mix(0,.55,age)):0;
      p.add(new V(.041*swingIn,-.047*swingIn,.082*swingIn));
      hand.move(t,p.clone().add(new V(.115*fall,-.38*(1-gate)-.062*fall,0)),open);
      fruit.position.copy(p);pivot.visible=fruit.visible=gate>.01;
      if(rack)fruit.position.y-=.38*(1-gate);
      if(drift){
        // Relative velocity is zero only on release without a push.
        const speed=u.drift>dropLimit?.132+.036*clamp(u.drift):.018*u.drift;
        const path=after*speed;
        fruit.position.add(new V(-path,.33*path,-.35*path));
        fruit.rotation.z+=after*(.052+speed*3);
        if(u.drift>dropLimit){
          const recover=mix(2.74,3.8,age);
          fruit.position.lerp(p,recover);
          pivot.position.lerp(fruit.position,mix(1.44,2.71,age));
        }
      }
      return;
    }
    fruit.visible=pivot.visible=false;
  }
  function draw(u:State){
    const {stage,t,age,high,velocity:id}=u;
    const cast=stage==='cast',dt=cast?age-swing:-1,airborne=dt>=0;
    const rising=cast&&id>=0&&!high&&dt<riseDuration(u);
    const night=stage==='night'?mix(1.56,1.62,age):+(stage==='end');
    const local=night>0||(!high&&(stage==='aim'||cast&&id<0||rising));
    let height=1.67;
    l.time.value=t;
    cam.position.copy(home);cam.rotation.set(pitch,0,0);cam.fov=49;cam.near=.017;cam.far=1300;
    if(fruit.parent!==front)front.add(fruit);
    contact.visible=false;
    for(const line of lines)line.visible=false;
    if(sky)sky.port.room.visible=false;
    pivot.visible=fruit.visible=true;
    if(stage==='aim'||cast){
      if(!airborne)hand.aim(t,cam.aspect,clamp(u.power,0,1.38),u.side,cast?age/swing:0,u.first||cast||u.held?1:turn(age/.68));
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
      pivot.visible=fruit.visible=false;
      cam.rotation.x=.145+.078*mix(1.6,9,stage==='end'?11:age);cam.fov=49-11*mix(1.6,9,stage==='end'?11:age);
      const close=turn(u.zoom);
      cam.rotation.x+=(Math.asin(moonRay.y)-cam.rotation.x)*close;
      cam.rotation.y=-Math.atan2(moonRay.x,-moonRay.z)*close;
      cam.fov+=(9-cam.fov)*close;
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
    if(local&&height<62500)r.render(s,cam);
    if(pivot.visible||fruit.parent===front&&fruit.visible||sky?.port.room.visible){
      r.clearDepth();r.render(front,lens);
    }
    const p=fruit.visible?fruit.position.clone().project(fruit.parent===front?lens:cam):null;
    const pin=night&&sky?sky.luna.moon.position.clone().project(cam):p??sky?.marker(u);
    const wind=local?.44*(1-mix(5,2700,height))*(1-night*.57):0;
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
