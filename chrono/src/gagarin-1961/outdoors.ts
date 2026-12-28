import * as T from 'three';
import { batch, box, group, painted, part, randomSequence, tau, type XYZ } from './workshop';
import type { Wardrobe } from './skins';
import { shift } from './people';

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
function machine(g:T.Group) {
  // Scaled launch vehicle and service structures. Datum at the concrete,
  // with the engine skirts projecting below it into the gas deflector.
  const hull=steel(0x949385), pipe=steel(0x555953), silver=steel(0xc8c4ac), dark=steel(0x323937);
  const white=steel(0xe6e2d4,.09), paint=steel(0x515e52), rust=steel(0x8d452c), guard=steel(0xb69353);
  const noise=randomSequence(461);
  const weather=painted(512,512,c=>{
    c.fillStyle='#eeeae3';c.fillRect(0,0,512,512);
    for(let i=0;i<19000;i++){
      c.fillStyle=i%3?'#71564321':'#f2f3ef66';c.fillRect(510*noise(),511*noise(),.6+noise()*2,noise()**3*49);
    }
    for(let j=0;j<512;j+=32){
      c.fillStyle='#43342466';c.fillRect(j,0,.8,512);
      for(const y of [3,507]){c.fillRect(j+3,y,3,3);c.fillRect(j+23,y,3,3);}
    }
  });
  for(const m of [paint,pipe,hull,silver]){
    m.map=weather;m.bumpMap=weather;m.bumpScale=.016;
  }
  rod(g,dark,[0,.003,0],[0,.025,0],5.98,72);
  for(let i=0;i<40;i++){
    const p=group(g);p.rotation.y=tau*i/40;
    box(p,pipe,0,.046,5.77,.7,.075,.95);
    for(let j=0;j<4;j++)box(p,paint,.15*j-.21,.093,5.77,.05,.034,.88);
  }
  // Service bus at the edge of the apron, silhouette only.
  const van=group(g,13.6,0,-1);van.rotation.y=-.41;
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
      rod(p,material,[0,h,0],[0,y,0],w,48,r);
      rod(p,pipe,[0,h,0],[0,h+.048,0],w+.016,48);
    });
  }
  profile(g,[[-3,1.03],[1,1.03],[5,1.03],[8.4,1.11],[12.4,1.23],[14,1.35],[17,1.475],[20,1.475],[23.8,1.475],[24.65,1.28]],hull);
  profile(g,[[25.61,1.28],[27.4,1.29],[28.43,1.29]],silver);
  profile(g,[[28.43,1.29],[32.68,1.29],[34.83,.23],[35.06,.02]],white);
  for(let j=0;j<28;j++){
    const p=group(g);p.rotation.y=tau*j/28;
    for(const d of [-1,1]) rod(p,dark,[0,24.64,1.25],[.14*d,25.67,1.27],.031);
    if(j%7===0){
      box(p,silver,0,20.8,1.47,.17,6.7,.075);
      box(p,dark,0,30.5,1.29,.09,2.45,.035);
    }
  }
  for(let k=0;k<4;k++) {
    const side=group(g);side.rotation.y=(k+.5)*tau/4;
    const p=group(side,0,0,2.62);p.rotation.x=-.085;
    profile(p,[[-3,1.25],[-1,1.34],[.5,1.34],[2.5,1.22],[4.8,1.09],[6,.99],[8,.81],[10,.64],[12,.43],[14,.14],[15.2,.035]],hull);
    for(let i=-1;i<=1;i++){
      for(const sign of [-1,1])rod(p,sign>0?pipe:silver,[i*.18,.2,1.36+sign*.033],[i*.18,9,.737+sign*.033],.037);
      box(side,pipe,i*.25,.09,4.8,.16,.13,5);
    }
    // Four support arms and their pivots.
    rod(side,paint,[0,.4,6.3],[0,14.75,1.69],.22);
    for(const s of [-1,1]){
      rod(side,paint,[s,.4,6.3],[s*.27,14.75,1.69],.19);
      rod(side,paint,[s,.4,6.3],[s*.27,11.18,4.5],.16);
      for(let j=0;j<8;j++){
        const h=j*1.33+.75,x=s*(1-j*.09);
        rod(side,pipe,[x,h,6.2-.31*h],[x*.88,h+1.33,6.5-.18*h],.084);
      }
    }
    rod(side,pipe,[-1.28,.54,6.3],[1.28,.54,6.3],.54,20);
    rod(side,rust,[-1.34,.54,6.3],[1.34,.54,6.3],.28,20);
  }
  for(const s of [-1,1]){
    const truss=group(g);
    truss.rotation.y=s*1.52;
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
    const p=group(g,-3.51+j*.62,0,8.65+j*.24);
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
}
export function pad(assets:Wardrobe){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(57,1,.05,900);
  const sky=daylight(scene);
  const ground=part(scene,paving(),new T.PlaneGeometry(70,70),0,-.008,0);
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
  const rigid=group(scene);
  box(rigid,steel(0xb08e53,0),0,-.35,0,940,.1,940);
  machine(rigid);batch(rigid);
  const crew=shift(scene,assets);
  const rope=new T.Vector3();
  return (renderer:T.WebGLRenderer,t:number,look:Look)=>{
    const lifting=ease(t,48,60), upward=ease(t,10,19)-ease(t,23,31);
    const z=19-7*ease(t,0,10)-3*ease(t,24,35);
    const x=-.2-.12*ease(t,5,10)+.89*ease(t,23,35);
    const bob=.019*Math.sin(8*t)*(1-ease(t,9,11)+ease(t,23,25)-ease(t,34,35));
    const eye=camera.position;
    if(look.side)eye.set(-13,3.8,31);
    else eye.set(x+look.strafe-6*lifting,1.63+bob+26.7*lifting,z-look.walk-6*lifting);
    const focus=ease(t,4,10)-ease(t,11,16);
    rope.set(-1.17,1.6,11.3);
    const second=ease(t,28,35)-ease(t,45,51);
    camera.lookAt(new T.Vector3(0,look.side?14:7+18*upward+22*lifting,0)
      .lerp(rope,look.side?0:focus).lerp(rope.set(1.35,1.62,8.6),look.side?0:second));
    camera.rotateY(-look.yaw);camera.rotateX(look.pitch);
    sky.position.copy(eye);
    camera.aspect=innerWidth/innerHeight;
    camera.fov=(look.side?62:62-focus*19-12*ease(t,32,36))/look.zoom;
    camera.updateProjectionMatrix();
    for(const move of crew)move(t);
    renderer.shadowMap.needsUpdate=true;
    renderer.render(scene,camera);
  };
}
