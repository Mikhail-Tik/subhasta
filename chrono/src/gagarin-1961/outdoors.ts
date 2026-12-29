import * as T from 'three';
import { batch, box, group, painted, part, randomSequence, ring, tau, type XYZ } from './workshop';
import type { Wardrobe } from './skins';
import { shift } from './people';
import { plating } from './coating';
import { plume } from './exhaust';

export type Look = {yaw:number;pitch:number;walk:number;strafe:number;side:boolean;zoom:number};
export const ease=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
export const steel=(color:number,metalness=.28)=>new T.MeshStandardMaterial({color,metalness,roughness:.68});
export function rod(g:T.Object3D,mat:T.Material,a:XYZ,b:XYZ,r:number,n=6,top=r){
  const A=new T.Vector3(...a), B=new T.Vector3(...b), v=B.clone().sub(A);
  const m=part(g,mat,new T.CylinderGeometry(top,r,v.length(),n),0,0,0);
  m.position.lerpVectors(A,B,.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  return m;
}
export function daylight(scene:T.Scene,field=false){
  const sun=new T.Vector3(.87,field?1.05:.51,.48).normalize();
  scene.background=new T.Color(0xf6e3c2);
  scene.fog=new T.FogExp2(0xe5d9c3,.007);
  const sky=part(scene,new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false,uniforms:{sun:{value:sun}},
    vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 d;uniform vec3 sun;
    void main(){
      vec3 v=normalize(d);float s=max(0.,dot(v,sun));
      vec3 c=mix(vec3(.78,.77,.68),vec3(.085,.245,.52),pow(smoothstep(.0,.94,v.y),.44));
      c+=vec3(1.,.78,.51)*(.41*pow(s,5.)+1.7*pow(s,135.)+4.*pow(s,3000.));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  }),new T.SphereGeometry(680,50,18),0,0,0);
  sky.renderOrder=-3;
  const key=new T.DirectionalLight(0xffdcab,3.37);
  key.position.copy(sun).multiplyScalar(68);
  key.target.position.set(0,6,3);
  key.position.add(key.target.position);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-23,right:23,top:32,bottom:-18,near:1,far:130});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(2048,2048);
  key.shadow.normalBias=.014;key.shadow.bias=-.00021;
  key.shadow.radius=2.1;
  scene.add(key,key.target,new T.HemisphereLight(0xc9dfff,0xb58b66,1.56));
  return sky;
}
function paving(){
  const rand=randomSequence(51);
  const map=painted(1024,1024,c=>{
    c.fillStyle='#aa9e87';c.fillRect(0,0,1024,1024);
    for(let i=0;i<98000;i++) {
      const d=rand()**8*7+1;
      c.fillStyle=rand()>.58?'#ffeed738':'#39362b33';
      c.fillRect(rand()*1024,rand()*1024,d,1+d*.5);
    }
    for(let i=0;i<4;i++){
      c.fillStyle='#312b29a6';c.fillRect(i*256,0,2,1024);c.fillRect(0,i*256,1024,2);
      c.fillStyle='#efe5cc';c.fillRect(i*256+2,0,1,1024);c.fillRect(0,i*256+2,1024,1);
      let x=i*256,y=rand()*1024;
      c.beginPath();c.moveTo(x,y);
      for(let j=0;j<31;j++){x+=3*rand();y+=14*rand()-6;c.lineTo(x,y);}
      c.strokeStyle='#181716a9';c.stroke();
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(6,6);
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.062,roughness:.93});
}
function machine(g:T.Group,scene:T.Scene,occupied=false) {
  const body=new T.Group(),wings:T.Group[]=[],arms:T.Group[]=[];
  const cold=plating(true),skin=plating(),nose=plating();
  nose.color.setHex(0xc6cecb);
  // Scaled launch vehicle and service structures. Datum at the concrete,
  // with the engine skirts projecting below it into the gas deflector.
  const hull=steel(0x949385), pipe=steel(0x555953), silver=steel(0xc8c4ac), dark=steel(0x323937);
  const white=steel(0xe6e2d4,.09), paint=steel(0x515e52), rust=steel(0x8d452c), guard=steel(0xb69353);
  const cloudy=steel(0xbfcbd2,.51);
  const hinge=(yaw:number,pivot:number,list:T.Group[])=>{
    const carrier=group(scene);carrier.rotation.y=yaw;
    const pin=group(carrier,0,0,pivot);
    const cradle=new T.Group();
    // Bake the attached parts in local coordinates before tilting.
    list.push(pin);
    return {cradle,finish(){batch(cradle);cradle.position.z=-pivot;pin.add(cradle);}};
  };
  rod(g,dark,[0,.003,0],[0,.025,0],5.98,72);
  for(let i=0;i<40;i++){
    const p=group(g);p.rotation.y=tau*i/40;
    box(p,pipe,0,.046,5.77,.7,.075,.95);
    for(let j=0;j<4;j++)box(p,paint,.15*j-.21,.093,5.77,.05,.034,.88);
  }
  // Service bus at the edge of the apron, silhouette only.
  const service=new T.Group(),van=group(occupied?new T.Group():service,14.9,0,-5.8);van.rotation.y=-.41;
  box(van,paint,0,1.22,0,6.65,1.59,2.23,.19);
  box(van,silver,0,2.19,0,6.66,1.23,2.25,.22);
  for(let j=0;j<7;j++)box(van,dark,-2.78+.92*j,2.16,0,.81,.88,2.27,.076);
  for(const end of [-1,1]){
    box(van,dark,end*3.31,2.12,0,.09,.8,1.96,.04);
    rod(van,dark,[end*2,.51,-1.2],[end*2,.51,1.2],.51,26);
    rod(van,paint,[end*2,.51,-1.23],[end*2,.51,1.23],.27,20);
  }
  function profile(p:T.Group,points:number[][],material:T.Material) {
    points.slice(1).forEach(([y,r],i)=>{
      const [h,w]=points[i];
      const cryogenic=material===skin&&(p===body?h>=12:h>=2.5);
      rod(p,cryogenic?cold:material,[0,h,0],[0,y,0],w,64,r);
      if(occupied&&material===nose)ring(p,pipe,0,h+.024,0,w,.024).rotation.x=Math.PI/2;
      else rod(p,pipe,[0,h,0],[0,h+.048,0],w+.016,48);
    });
  }
  profile(body,[[-3,1.03],[1,1.03],[5,1.03],[8.4,1.11],[12.4,1.23],[14,1.35],[17,1.475],[20,1.475],[23.8,1.475],[24.65,1.28]],skin);
  profile(body,[[25.61,1.28],[27.4,1.29],[28.43,1.29]],silver);
  profile(body,[[28.43,1.29],[32.68,1.29],[34.83,.23],[35.06,.02]],nose);
  const hatch=group(body,0,30.43,1.274);
  rod(hatch,dark,[0,0,-.11],[0,0,.061],.63,48);
  rod(hatch,cloudy,[0,0,.06],[0,0,.091],.53,48);
  rod(hatch,pipe,[0,0,.09],[0,0,.096],.36,48);
  for(let n=0;n<16;n++){
    const a=n*tau/16;
    rod(hatch,silver,[.58*Math.sin(a),.58*Math.cos(a),.056],[.58*Math.sin(a),.58*Math.cos(a),.074],.021);
  }
  for(let j=0;j<28;j++){
    const p=group(body);p.rotation.y=tau*j/28;
    for(const d of [-1,1]) rod(p,dark,[0,24.64,1.25],[.14*d,25.67,1.27],.031);
    if(j%7===0){
      box(p,silver,0,20.8,1.47,.17,6.7,.075);
      box(p,dark,0,30.5,1.29,.09,2.45,.035);
    }
  }
  for(let k=0;k<4;k++) {
    const side=group(body);side.rotation.y=(k+.5)*tau/4;
    const p=group(side,0,0,2.62);p.rotation.x=-.085;
    profile(p,[[-3,1.25],[-1,1.34],[.5,1.34],[2.5,1.22],[4.8,1.09],[6,.99],[8,.81],[10,.64],[12,.43],[14,.14],[15.2,.035]],skin);
    for(let i=-1;i<=1;i++){
      for(const sign of [-1,1])rod(p,sign>0?pipe:silver,[i*.18,.2,1.36+sign*.033],[i*.18,9,.737+sign*.033],.037);
      const bracket=group(g);bracket.rotation.y=(k+.5)*tau/4;
      box(bracket,pipe,i*.25,.09,4.8,.16,.13,5);
    }
    const leg=hinge(side.rotation.y,6.3,arms);
    const arm=leg.cradle;
    rod(arm,paint,[0,.4,6.3],[0,14.75,1.69],.22);
    for(const s of [-1,1]){
      rod(arm,paint,[s,.4,6.3],[s*.27,14.75,1.69],.19);
      rod(arm,paint,[s,.4,6.3],[s*.27,11.18,4.5],.16);
      for(let j=0;j<8;j++){
        const h=j*1.33+.75,x=s*(1-j*.09);
        rod(arm,pipe,[x,h,6.2-.31*h],[x*.88,h+1.33,6.5-.18*h],.084);
      }
    }
    rod(arm,pipe,[-1.28,.54,6.3],[1.28,.54,6.3],.54,20);
    rod(arm,rust,[-1.34,.54,6.3],[1.34,.54,6.3],.28,20);
    leg.finish();
  }
  for(const s of [-1,1]){
    const wing=hinge(s*1.52,11.7,wings);
    const truss=wing.cradle;
    for(let j=-1;j<=1;j++){
      const path=new T.CatmullRomCurve3([new T.Vector3(j*.2,0,12),new T.Vector3(j*.29,9,9.9),new T.Vector3(j*.24,21,7.5),new T.Vector3(j*.21,30.2,5.3),new T.Vector3(j*.16,29.4,1.28)]);
      part(truss,j<0?rust:dark,new T.TubeGeometry(path,70,.078,8),0,0,0);
    }
    for(let i=0;i<12;i++){
      const h=i*2.51,z=10.8-h*.226,u=z-.567;
      for(const j of [-1,1]){
        for(const v of [-1,1]){
          rod(truss,paint,[j*1.25,h,z+v],[j*1.25,h+2.51,u+v],.139);
          rod(truss,pipe,[j*1.25,h,z+v],[-j*1.25,h+2.51,u+v],.065);
          rod(truss,pipe,[j*1.25,h,z+v],[j*1.25,h+2.51,u-v],.065);
        }
        rod(truss,paint,[j*1.25,h,z-1],[j*1.25,h,z+1],.118);
        for(let b=0;b<6;b++)rod(truss,silver,[-.32,h+.4*b,z+1.11-.09*b],[.32,h+.4*b,z+1.11-.09*b],.028);
      }
      if(i>2&&i%2===1){
        const end=1.69;
        box(truss,paint,0,h,(z+end)/2,3.42,.21,z-end);
        for(let rib=0;rib<12;rib++)box(truss,pipe,rib*.29-1.58,h-.13,(z+end)/2,.055,.089,z-end);
        for(const j of [-1,1]){
          for(let v=0;v<6;v++)rod(truss,guard,[j*1.67,h,end+v*(z-end)/5],[j*1.67,h+.95,end+v*(z-end)/5],.023);
          for(const q of [.55,.95])rod(truss,guard,[j*1.67,h+q,z],[j*1.67,h+q,end],.031);
          rod(truss,dark,[j*1.4,h,end],[j*1.4,h-2,z-.61],.097);
        }
      }
    }
    wing.finish();
  }
  for(const x of [-21,26,-35]){
    const p=group(g,x,0,x===26?11:-24);
    for(const s of [-1,1]){
      rod(p,dark,[s,0,0],[s*.35,41,0],.084);
      for(let k=0;k<22;k++)rod(p,pipe,[s*(1-.03*k),k*1.83,0],[-s*(.97-.03*k),(k+1)*1.83,0],.035);
    }
    box(p,pipe,0,39,0,3.48,.09,2);
    for(let k=-2;k<=2;k++)box(p,silver,.63*k,39.62,0,.51,.78,.39);
  }
  for(let j=0;j<3;j++){
    const p=group(service,-3.51+j*.62,0,8.65+j*.24);
    box(p,paint,0,.64,0,.59,1.27,.43,.034);
    box(p,dark,0,.95,.226,.47,.39,.035);
    for(let k=-1;k<=1;k++){
      rod(p,silver,[k*.121,1,.228],[k*.121,1,.273],.049,16);
      rod(p,k===0?rust:pipe,[k*.121,.858,.224],[k*.121,.858,.26],.029,16);
    }
    const pts=Array.from({length:17},(_,i)=>new T.Vector3(j*.14+.36+.87*i+.08*Math.sin(i),.029+.42*Math.exp(-i*5),.19*j+2*Math.sin(i*.57)));
    const end=pts[pts.length-1];
    box(p,paint,end.x,.28,end.z,.98,.56,.65,.03);
    box(p,pipe,end.x,.59,end.z,.89,.08,.61);
    part(p,dark,new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.026,6),0,0,0);
  }
  // Open metal stair and cage. Two perforated stringers, six treads
  // and tube railings on the side facing the camera (Pillet 73, 74).
  const flight=group(service,-6,0,7.05);flight.rotation.y=1.11;
  for(let i=0;i<7;i++){
    box(flight,pipe,0,i*.208+.166,-.322*i,1.84,.078,.35);
    box(flight,cloudy,0,i*.208+.204,.15-.322*i,1.84,.019,.034);
    for(const s of [-1,1]){
      const u=s*.923;
      if(i%2===0)rod(flight,silver,[u,i*.208+.14,-.32*i],[u,i*.208+1.22,-.32*i],.024);
      box(flight,paint,u,i*.208+.066,-.322*i,.061,.28,.34);
      rod(flight,dark,[u,i*.208+.066,-.322*i],[u*1.046,i*.208+.066,-.322*i],.092,20);
    }
  }
  for(const s of [-1,1]){
    const u=s*.923;
    rod(flight,white,[u,1.22,0],[u,2.47,-1.92],.037);
    for(const h of [.68,1.23])rod(flight,silver,[u,1.25+h,-1.92],[u,1.25+h,-3.3],.028);
    box(flight,paint,s*1.03,2.72,-4.34,.135,2.74,1.99);
    box(flight,pipe,s*.96,2.67,-3.36,.079,2.5,.061);
    for(let j=0;j<6;j++)rod(flight,dark,[s*.97,1.67+j*.39,-3.36],[s*.97,1.67+j*.39,-3.31],.078,16);
  }
  box(flight,silver,0,1.334,-3.56,2.25,.24,2.93);
  box(flight,dark,0,2.74,-5.15,2,2.52,.093);
  box(flight,paint,0,4.01,-4.21,2.24,.14,2.09);
  box(flight,guard,0,3.94,-3.16,2.17,.048,.023);
  for(let j=0;j<4;j++)rod(flight,pipe,[j*.46-.67,4,-4.1],[j*.46-.67,28,-4.1],.041);
  for(let n=0;n<6;n++){
    const p=group(flight,-1.18,0,-3.79);
    rod(p,paint,[0,n*4.66,-.5],[0,(n+1)*4.66,.5],.06);
    rod(p,paint,[0,n*4.66,.5],[0,(n+1)*4.66,-.5],.062);
    for(const b of [-1,1])rod(p,pipe,[0,n*4.66,.5*b],[0,(n+1)*4.66,.5*b],.091);
  }
  // Only the concrete in front of the nozzles is cut in study mode.
  // Keep the ground and launch vehicle on their original materials.
  const pit=occupied?new T.Group():g;
  const slice=new T.Plane();
  const walls:T.Material[]=[];
  // Launch table on the rim of the flame trench. Leave the centre open.
  for(const s of [-1,1]){
    box(pit,pipe,14*s,-1,0,18,2,17);
    for(let k=0;k<6;k++){
      box(pit,hull,s*(6.7+k*3.4),-7,5,1.9,13,4.8);
      box(pit,silver,s*(6.7+k*3.4),-1.4,7.46,2.9,1.5,.26);
      for(let j=0;j<3;j++)box(pit,pipe,s*(5.7+k*3.4+j*.99),-.3,7.69,.66,.09,.36);
    }
  }
  box(pit,pipe,0,-1.31,5.7,14,.74,1.75);
  // The gas flue cuts through a sloping concrete apron. The lighting
  // masts and hinges have a footing on either side of the excavation.
  for(const s of [-1,1]){
    box(pit,hull,64*s,-7.6,-5,107,15.15,40);
    box(pit,pipe,9.1*s,-7.29,3,8.7,13.8,10);
    box(pit,hull,9.7*s,-7.11,8.6,8.9,14,1.2);
    for(let k=0;k<15;k++){
      box(pit,paint,s*(7.1+k*2),.53,8.3,.06,1.09,.072);
      box(pit,pipe,s*(7.1+k*2),-2.49,9.23,.23,4.75,.29);
    }
    for(const y of [.62,1.06])rod(pit,silver,[s*7.1,y,8.3],[s*35.1,y,8.3],.046);
    const slant=box(pit,pipe,6.8*s,-10,16,2.1,17,20);
    slant.rotation.z=-s*.32;
  }
  box(pit,dark,0,-8,-7,16,14,2);
  if(occupied){
    batch(pit);
    for(const m of pit.children)if(m instanceof T.Mesh){
      m.material=m.material.clone();
      walls.push(m.material);
    }
    scene.add(pit);
  }
  const mouths=new T.Group(),throat=steel(0x0e1013,.05),skirt=steel(0x9f7854,.49);
  batch(service);scene.add(service);
  for(let i=0;i<5;i++){
    const u=group(body);u.rotation.y=(i+.5)*tau/4;
    for(const s of [-1,1])for(const k of [-1,1]){
      const z=(i===4?0:2.82)+k*.43;
      rod(u,dark,[s*.44,-3.23,z],[s*.44,-2.72,z],.37,24,.21);
      rod(u,silver,[s*.44,-3.24,z],[s*.44,-3.19,z],.381,24);
      if(occupied){
        const n=group(mouths);n.rotation.y=u.rotation.y;
        // Rings of the chamber liners in the shadow of the skirts.
        for(let j=0;j<6;j++)rod(n,j%2?throat:skirt,[s*.44,-3.259-j*.002,z],
          [s*.44,-3.241,z],.356-.034*j,40);
      }
    }
  }
  batch(body);scene.add(body);
  if(occupied){batch(mouths);scene.add(mouths);}
  return (time:number,expose=0,observer?:T.Vector3)=>{
    if(occupied){
      const below=!!observer&&observer.y<0;
      mouths.visible=below;
      if(below){
        slice.normal.set(-observer.x,0,-observer.z).normalize();
        slice.constant=3.7;
      }
      for(const m of walls)if(!!m.clippingPlanes!==below){
        m.clippingPlanes=below?[slice]:null;m.needsUpdate=true;
      }
      if(nose.transparent!==(expose>0))nose.needsUpdate=true;
      nose.transparent=expose>0;nose.opacity=1-.94*expose;nose.depthWrite=expose===0;
    }
    const rise=1.9*Math.max(0,time-100)**2;
    body.position.y=rise;
    service.visible=time<80;
    for(const wing of wings)wing.rotation.x=1.83*ease(time,77,86);
    for(const leg of arms)leg.rotation.x=.99*ease(time,100,102.5);
    return rise;
  };
}
export type PadCamera={eye:T.Vector3,aim:T.Vector3,fov:number,craft:T.Group,expose:number,shade:T.Group};
export function pad(assets:Wardrobe,ride?:(camera:T.PerspectiveCamera,scene:T.Scene)=>((s:number,side:boolean,survey?:boolean)=>void)){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(57,1,.05,900);
  const sky=daylight(scene);
  const ground=part(scene,paving(),new T.PlaneGeometry(70,70),0,-.008,0);
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
  const rigid=group(scene);
  const plain=box(scene,steel(0xa8966d,0),0,-.35,0,940,.1,940);
  const ridge=new T.PlaneGeometry(1000,180,160,9).rotateX(-Math.PI/2);
  const vertices=ridge.attributes.position,rand=randomSequence(339);
  for(let j=0;j<vertices.count;j++){
    const x=vertices.getX(j),z=vertices.getZ(j);
    vertices.setY(j,Math.sin(x*.042)*2+Math.cos(.132*x+z*.016)*1.3+rand()*.74-25*ease(z,-61,89));
  }
  ridge.computeVertexNormals();
  const steppe=part(scene,steel(0xb9a97b,0),ridge,0,9,-250);
  const launch=machine(rigid,scene,!!ride);batch(rigid);
  const exhaust=plume(scene);
  const fog=scene.fog as T.FogExp2;
  const sun=scene.children.find((child):child is T.DirectionalLight=>child instanceof T.DirectionalLight)!;
  const people=new T.Scene();
  scene.add(people);
  const crew=ride?[]:shift(people,assets);
  const lift=ride?.(camera,scene);
  const rope=new T.Vector3();
  let vessel:T.Group|undefined;
  return (renderer:T.WebGLRenderer,t:number,look:Look,study?:PadCamera)=>{
    if(vessel&&!study){scene.remove(vessel);vessel=undefined;}
    if(study){
      if(!study.shade.parent)scene.add(study.shade);
      if(vessel?.parent!==scene){vessel=study.craft;scene.add(vessel);}
      vessel.visible=study.expose>0;
      vessel.position.set(0,31.592,0);
    }
    const lifting=ease(t,48,60), upward=ease(t,10,19)-ease(t,23,31);
    const z=19-6.55*ease(t,0,10)+.44*ease(t,24,35);
    const x=-.2-.12*ease(t,5,10)-.9*ease(t,23,35);
    const bob=.019*Math.sin(8*t)*(1-ease(t,9,11)+ease(t,23,25)-ease(t,34,35));
    const eye=camera.position;
    if(look.side)eye.set(-13,3.8,31);
    else eye.set(x+look.strafe-6.67*lifting,1.63+bob+26.7*lifting,z-look.walk-8.9*lifting);
    const focus=ease(t,4,10)-ease(t,11,16);
    rope.set(-1.17,1.6,11.3);
    const second=ease(t,27,36)-ease(t,46,53);
    camera.lookAt(new T.Vector3(0,look.side?14:7+18*upward+22*lifting,0)
      .lerp(rope,look.side?0:focus).lerp(rope.set(-6.73,1.85,6.91),look.side?0:second));
    const distant=t>=93;
    const rise=launch(t,study?.expose,study?.eye);
    people.visible=!distant&&!(ride&&look.side);
    plain.position.y=distant?-14:-.35;
    steppe.position.y=distant?2.6:10;
    ground.visible=!distant;
    fog.density=distant?.00064:.004;
    const light=sky.material as T.ShaderMaterial;
    const vector=light.uniforms.sun.value as T.Vector3;
    vector.set(.87,distant?1.07:.51,.48).normalize();
    sun.position.copy(vector).multiplyScalar(68).add(sun.target.position);
    if(distant){
      eye.set(-103,4.8,418);camera.far=1250;
      camera.lookAt(0,12+rise*.64,0);
    }
    lift?.(t,look.side,!!study);
    camera.rotateY(-look.yaw*(distant?.072:1));camera.rotateX(look.pitch*(distant?.072:1));
    if(study){
      camera.position.copy(study.eye);camera.lookAt(study.aim);
    }
    sky.position.copy(eye);
    sky.scale.setScalar(distant?1.7:1);
    camera.aspect=renderer.domElement.width/renderer.domElement.height;
    camera.fov=(lift?(look.side?24:62):distant?6.9:look.side?62:60-focus*21-30*second)/look.zoom;
    if(study)camera.fov=study.fov;
    camera.near=study?.shade.visible ? .004 : .05;
    camera.updateProjectionMatrix();
    exhaust(t,camera,rise);
    if(!distant)for(const move of crew)move(t);
    renderer.shadowMap.needsUpdate=true;
    renderer.render(scene,camera);
    if(study)study.shade.visible=false;
  };
}
