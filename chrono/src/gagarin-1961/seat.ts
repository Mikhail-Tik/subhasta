import { randomSequence } from "./workshop";
import * as T from 'three';
import type { Drift } from '../gagarin-zhizn/inside';
import { optics } from './optics';
import { gloves } from './gloves';
import { instruments, type PanelHook } from './instruments';
import { batch, box, cable, disc, enamel, finishes, group, painted, part, ring, tau } from './workshop';
import { makeSky } from './sky';
import { hull } from './hull';
import { lights } from './light';
import { ease, type Look } from './outdoors';
import { elapsed, hatchGap, load, track } from './time';

export const sights=['Кресло','Доска','Справа','Взор','Люк','Планшет'];
const axes=[
  [0,0,-900,49],[-257,-26,-874,33],[438,42,-998,19],
  [-239,-490,-920,24],[-619,410,526,58],[215,-305,-669,40],
];
type Sky=Awaited<ReturnType<typeof makeSky>>;

// A closed curtain: a little light passes at the rim and through the
// peephole. The report does not describe a window full of naked flames.
export function curtain(parent:T.Group,r:number) {
  const mat=new T.ShaderMaterial({
    uniforms:{heat:{value:0},time:{value:0},gap:{value:0},hole:{value:0}},
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float heat,time,gap,hole;
    void main(){
      vec2 p=st*2.-1.;
      if(st.y<gap||length(p)<hole)discard;
      float angle=atan(p.y,p.x),r=length(p);
      float a=.62+.21*sin(14.*angle-time*17.)+.17*cos(21.*angle+13.*time);
      vec3 col=vec3(.037,.042,.041)*(.82-.66*r+.065*sin(69.*p.y));
      float rim=hole>.0?.04:1.;
      col+=heat*(vec3(1.95,.041,.008)*(.2+a)*rim*exp((r-1.)*10.)+vec3(1.62,.038,.009)*(.53+.14*sin(time*17.))*step(.01,hole)*exp(-r*15.));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  });
  part(parent,mat,new T.CircleGeometry(r,124),0,0,6);
  return (t:number,gap:number,heat:number,hole=0)=>{
    mat.uniforms.time.value=t;
    mat.uniforms.heat.value=heat;
    mat.uniforms.gap.value=gap;
    mat.uniforms.hole.value=hole;
  };
}

function notebook(root:T.Group,live:T.Scene,f:ReturnType<typeof finishes>,rig?:ChairRig){
  const tablet=rig?new T.Group():group(root,231,-304,-683);
  if(!rig)tablet.rotation.set(-.43,-.21,.21);
  box(tablet,enamel(0x443425),0,0,0,164,213,14,6);
  const sheet=painted(384,512,c=>{
    c.fillStyle='#ded6b5';c.fillRect(0,0,384,512);
    if(rig?.rooms){
      const rng=randomSequence(1961);
      for(let i=0;i<38000;i++){
        c.fillStyle=rng()>.42?'#845a2514':'#fffaeb30';c.fillRect(384*rng(),512*rng(),1+rng(),1+rng());
      }
      c.fillStyle='#ab6454';c.fillRect(47,31,1,456);
      c.strokeStyle='#7f857d';c.lineWidth=.9;
      for(let j=1;j<=19;j++){
        c.beginPath();c.moveTo(12,31+j*23);c.lineTo(370,31+j*23);c.stroke();
      }
      c.fillStyle='#877451';
      for(let j=0;j<11;j++){
        c.beginPath();c.ellipse(13,30+j*45,3.4,6.2,.02,0,tau);c.fill();
      }
      return;
    }
    c.strokeStyle='#898882';c.lineWidth=.95;
    for(let i=1;i<18;i++){c.beginPath();c.moveTo(12,i*28);c.lineTo(372,i*28);c.stroke();}
    for(const x of [12,66,208,272,372]){c.beginPath();c.moveTo(x,28);c.lineTo(x,476);c.stroke();}
  });
  box(tablet,enamel(0xfffdfa,0,.93,sheet),0,0,8,151,201,5,1);
  box(tablet,f.steel,0,98,11,79,17,8,3);
  for(const x of [-33,33])f.screw(tablet,x,98,16,2.2,.54);
  ring(tablet,f.copper,66,78,12,6,1.8);
  const pen=group(live), model=new T.Group();
  disc(model,enamel(0xdb882b),0,0,0,4.3,144,6).rotation.x=Math.PI/2;
  part(model,enamel(0xeed29d),new T.ConeGeometry(4.3,14,8),0,79,0);
  part(model,f.black,new T.ConeGeometry(1.2,4,8),0,86,0);
  disc(model,f.steel,0,-69,0,4.5,10,14).rotation.x=Math.PI/2;
  batch(model);pen.add(model);
  const cord=new T.BufferGeometry().setFromPoints(Array.from({length:25},()=>new T.Vector3()));
  const string=new T.Line(cord,new T.LineBasicMaterial({color:0xd8c8a6}));
  live.add(string);string.frustumCulled=false;
  const a=new T.Vector3(283,-202,-701),b=new T.Vector3(),bolt=group(live);
  ring(bolt,f.copper,0,0,0,4,1);
  const point=new T.Vector3();
  if(rig){
    batch(tablet);live.add(tablet);
    const move=rig.loose(live,tablet,pen,bolt,cord);
    rig.objects(move.objects);
    return (_:number,_caught:boolean,camera:T.Camera)=>move.update(rig.state,camera);
  }
  return (t:number,caught:boolean,camera:T.Camera)=>{
    const loose=ease(t,151,159), free=t>=151&&t<180;
    const grab=caught&&free;
    pen.position.set(292-196*loose,-266+305*loose,-617+52*loose);
    if(free) {
      pen.position.x+=Math.sin(t*.39)*52*loose;
      pen.position.y+=Math.cos(t*.61)*51*loose;
    }
    if(grab)pen.position.set(118,-69,-604);
    pen.rotation.set(-.21,0,grab?-.65: .42+loose*(t-151)*.35);
    pen.visible=t<180;
    b.set(0,-77,0).applyEuler(pen.rotation).add(pen.position);
    if(t>=151)b.set(177+21*Math.sin(t*.3),-149,-607);
    bolt.position.copy(b);
    for(let j=0;j<25;j++){
      const u=j/24;
      point.lerpVectors(a,b,u);
      point.y+=Math.sin(Math.PI*u)*(t>=117?65:-64);
      point.z+=Math.sin(Math.PI*u)*42;
      cord.attributes.position.setXYZ(j,point.x,point.y,point.z);
    }
    cord.attributes.position.needsUpdate=true;
    return point.copy(pen.position).project(camera);
  };
}
// Optional second route supplies its own mission clock and physical controls.
// All six sights and the original short showing keep their own timing.
export type ChairState={
  descent?:import('../gagarin-spusk/course').ReturnState,
  time:number, seconds:number, lat:number, lng:number, temp:number|null, km:number, dip:number,
  dim?:number,natural?:boolean,shake:number, load:number, light:number, free:number, gap:number, released:boolean,
  recoil:number, chatter:number, flex:number, beam:number, pass:number, objects:number[], dark:number, calm:boolean,
  right:number, scope:number, filter:boolean, roll:number, head:number[],
};
export type ChairRig={
  stopwatch?:typeof import('../gagarin-spusk/seat').stopwatch,
  eye?:import('../gagarin-zhizn/freedom').Eye,
  rooms?:(live:T.Scene,renderer:T.WebGLRenderer)=>((camera:T.Camera)=>void),
  panel:PanelHook,
  padding:typeof import('../gagarin-zhizn/inside').padding,
  loose:typeof import('../gagarin-zhizn/inside').falling,
  objects:(objects:Drift)=>void,
  mount:(live:T.Scene,hands:T.Group,right:T.Group,vz:T.Group,f:ReturnType<typeof finishes>)=>void,
  latch:(live:T.Scene,mount:T.Group,lever:T.Mesh)=>void,
  pose:(camera:T.Camera,frame:ChairState)=>void,
  state:ChairState,
};
function instrumentsAndPorts(still:T.Scene,live:T.Scene,sky:Sky,rig?:ChairRig){
  const f=finishes(),rigid=group(still);
  const right=hull(rigid,f,sky.material,true,rig?(p,m)=>rig.latch(live,p,m):undefined);
  const flex=rig?.padding(rigid,live,f);
  const pad=enamel(0x504b40);
  pad.side=T.BackSide;
  part(rigid,pad,new T.SphereGeometry(1395,48,32),0,0,0);
  const rear=group(live), hatch=group(rear);
  rear.position.fromArray(axes[4]);rear.lookAt(0,0,0);
  const lid=new T.Group();
  const dark=enamel(0x272c29);
  part(lid,dark,new T.RingGeometry(101,417,140),0,0,0);
  for(let i=0;i<30;i++) {
    const a=i*tau/30;
    f.screw(lid,369*Math.cos(a),369*Math.sin(a),36,12,i);
  }
  for(const s of [-1,1]) {
    box(lid,f.blue,s*237,0,8,87,132,14,5);
    box(lid,f.steel,s*237,0,16,71,53,8,3);
    disc(lid,f.black,s*237,0,21,22,8,16);
    f.screw(lid,s*237,0,26,14,s);
    for(const y of [-49,49])f.screw(lid,s*237,y,17,7,s*y);
    cable(lid,f.rubber,8,[[s*227,-39,16],[s*213,-131,9],[s*101,-216,9],[s*12,-242,5]]);
  }
  ring(lid,f.ivory,0,0,0,366,36);ring(lid,f.steel,0,0,0,143,33);
  ring(lid,f.black,0,0,12,110,10);
  const back=sky.port(2);
  const cover=disc(hatch,dark,0,0,1,105,4);
  part(lid,back,new T.CircleGeometry(110,96),0,0,-4);
  batch(lid);hatch.add(lid);
  const rim=group(rigid);rim.position.copy(rear.position);rim.quaternion.copy(rear.quaternion);
  disc(rim,new T.MeshBasicMaterial({color:0x9fb2b6}),0,0,-112,412,8);
  // Service structure glimpsed only through the open aperture.
  const grille=group(rim,0,0,-71);
  grille.rotation.z=.49;
  for(let k=-2;k<=2;k++){
    const d=Math.sqrt(405**2-(k*136)**2);
    box(grille,k%2?f.blue:f.rubber,k*136,0,0,27,d*2,16);
    for(const y of [-113,118])f.screw(grille,k*136,y,21,7,k+1);
  }
  for(const y of [-113,118])box(grille,f.steel,0,y,11,772,34,14);
  for(const s of [-1,1])box(grille,f.ivory,s*140,-2,22,13,339,11).rotation.z=s*.91;

  ring(rim,f.blue,0,0,0,438,31);ring(rim,f.copper,0,0,18,414,9);
  const vz=group(rigid,-239,-490,-920);vz.lookAt(0,0,0);
  for(const [r,d,m] of [[198,22,f.black],[178,11,f.ivory],[165,8,f.blue],[153,7,f.rubber],[102,8,f.black]] as const)ring(vz,m,0,0,0,r,d);
  for(let i=0;i<16;i++)f.screw(vz,180*Math.cos(tau*i/16),180*Math.sin(tau*i/16),11,4.5,i);
  part(vz,sky.port(1),new T.CircleGeometry(154,168),0,0,-7);
  const panel=instruments(rigid,live,f,sky.earth.uniforms.baked.value,rig?.panel,!!rig?.rooms);
  const hands=group(live),move=gloves(hands,f,!!rig,!!rig?.rooms);
  rig?.mount(live,hands,right,vz,f);
  const elapsedWatch=rig?.stopwatch?.(live,hands);
  const write=notebook(rigid,live,f,rig);
  const shade=(p:T.Group,r:number)=>{
    const q=group(live);q.position.copy(p.position);q.quaternion.copy(p.quaternion);
    return curtain(q,r);
  };
  const curtainR=shade(right,108),curtainV=shade(vz,151);
  for(const k of [-1,1]){
    cable(rigid,f.blue,14,[[k*660,170,-767],[k*680,-312,-720],[k*390,-630,-724],[k*210,-712,-581]]);
    box(rigid,f.black,k*378,-406,-447,94,198,337,39);
  }
  // The service bridge is present only at the pad. Keep the same aperture
  // when the cover is fired in the air.
  if(rig?.stopwatch){
    rim.remove(grille);
    batch(grille);
    // The batch contains the grille's own local transform, not the rim.
    grille.position.set(0,0,0);grille.rotation.z=0;
    const bridge=group(live);bridge.position.copy(rim.position);bridge.quaternion.copy(rim.quaternion);bridge.add(grille);
  }
  batch(rigid);
  for(const m of [...rigid.children])if(m instanceof T.Mesh){
    if(m.material.transparent||m.material.isShaderMaterial)live.add(m);
    if(rig&&m.material.side===T.BackSide)m.castShadow=false;
  }
  return (t:number,camera:T.Camera,caught:boolean,focus:number)=>{
    if(rig){
      const r=rig.state;
      cover.visible=(rig.eye?.back??0)<.995;
      cover.position.x=(rig.eye?.back??0)*221;
      sky.material.uniforms.lean.value=Number(!!rig.eye);
      sky.material.uniforms.glare.value=1-.67*r.dark-1.64*(r.dim??0);
      hands.visible=!rig.eye?.free;
      hatch.position.set(744*r.gap,0,-45*r.gap);
      const q=r.descent;
      grille.visible=!q;
      panel(r.seconds,q?(q.s<12?180+Math.max(0,q.time)/11:q.s<28?185+(q.s-12)*.55:194+(q.s-28)*.38):r.released?117:90+r.time*.08,r.chatter,r);
      move(r.time,r.load,0,0,r);
      flex?.(r);
      const position=write(r.time,false,camera);
      rig.pose(camera,r);
      elapsedWatch?.(r);
      curtainR(r.time,r.right*r.light,q?.heat??0,q?.s!=null&&q.s>-9?.036:0);
      curtainV(r.time,r.scope*r.light,q?.heat??0);
      return position;
    }
    const seconds=elapsed(t), pressure=load(t), heat=ease(t,193.5,197)-ease(t,202,205);
    cover.visible=t<108;
    hatch.position.set(744*hatchGap(t),0,-45*hatchGap(t));
    panel(seconds,t,pressure);move(t,pressure,Number(caught&&t>=151&&t<180),focus===3?304:focus===5?191:0);
    curtainR(t,ease(t,107.86,108.13)-ease(t,177,179),heat,t>=179?.031:0);
    curtainV(t,ease(t,107.86,108.13)-ease(t,193,193.8),heat);
    return write(t,caught,camera);
  };
}
export function fromChair(renderer:T.WebGLRenderer,sky:Sky,rig?:ChairRig){
  const still=new T.Scene(), live=new T.Scene(), camera=new T.PerspectiveCamera(46,16/9,70,1800);
  lights(still);
  live.environment=still.environment;live.environmentIntensity=.42;
  const key=new T.DirectionalLight(0x91d8ff,2.19);key.position.set(-.38,.6,-1);
  live.add(new T.HemisphereLight(0xe7eefc,0x764321,.59),key);
  const glass=optics(renderer,still,live,camera,!!rig);
  const parts=instrumentsAndPorts(still,live,sky,rig);
  if(rig){
    still.updateMatrixWorld(true);
    still.matrixWorldAutoUpdate=false;
  }
  const room=rig?.rooms?.(live,renderer);
  let last='',width=0,height=0;
  const aim=new T.Vector3();
  const transition=part(live,sky.material,new T.CircleGeometry(1,168),0,0,0);
  const black=part(live,new T.MeshBasicMaterial({color:0x010308,depthTest:false,depthWrite:false,transparent:true}),
    new T.PlaneGeometry(2,2),0,0,0);
  black.renderOrder=7;
  const overlay=new T.ShaderMaterial({vertexShader:sky.material.vertexShader,fragmentShader:sky.material.fragmentShader});
  overlay.uniforms=sky.material.uniforms;overlay.depthTest=overlay.depthWrite=false;
  overlay.transparent=true; transition.material=overlay;transition.renderOrder=8;
  // Intersections in mm, independent of the viewport and optical zoom.
  // Use the rigid instrument/window centres even after a manual turn.
  const ray=new T.Raycaster(),target=new T.Sphere(),hit=new T.Vector3();
  function pick(u:number,v:number) {
    ray.setFromCamera(new T.Vector2(2*u-1,1-2*v),camera);
    let near=Infinity, which=-1;
    for(let k=1;k<axes.length;k++){
      target.center.fromArray(axes[k]);
      target.radius=[0,246,167,217,459,139][k];
      if(ray.ray.intersectSphere(target,hit)&&hit.length()<near){near=hit.length();which=k;}
    }
    return which;
  }
  function draw(t:number,look:Look,sight:number,caught:boolean){
    const bridge=t>=118&&t<126;
    const auto=t<80||t>=204?4:t<102?1:t<132?2:t<160?0:t<201?3:2;
    const focus=sight<0?auto:sight;
    const axis=rig?.state.head??axes[focus];
    if(width!==renderer.domElement.width||height!==renderer.domElement.height){
      width=renderer.domElement.width;height=renderer.domElement.height;
      glass.resize(width,height);
    }
    const r=rig?.state;
    const entering=r&&r.time<28?1-ease(r.time,22,28):0;
    const push=r&&!r.calm?r.recoil:0;
    const view=rig?.eye;
    const hash=view?[view.x,view.y,view.z,view.yaw,view.pitch,view.fov,width,height].join('/'):
        [...axis,width,height,look.yaw,look.pitch,look.zoom,entering,push].join('/');
    if(last!==hash){
      last=hash;
      camera.aspect=width/height;
      camera.near=view?12:70;camera.far=view?2730:1800;
      camera.fov=view?view.fov:axis[3]/look.zoom;
      camera.updateProjectionMatrix();
      if(r)camera.position.set(-226*entering,118*entering,235*entering-52*push);
      camera.lookAt(aim.fromArray(axis));camera.rotateY(-look.yaw);camera.rotateX(look.pitch);
      if(view){
        camera.position.set(view.x,view.y,view.z);
        camera.rotation.set(view.pitch,-view.yaw,0,'YXZ');
      }
      if(r?.natural&&!view&&r.time<25){
        // Last pose on the gantry is (.020,30.421,1.912) looking at
        // (.040,30.410,1.780). First pose in mm relative to the same rim.
        const u=ease(r.time,22,24.86);
        const end=camera.quaternion.clone();
        camera.position.lerp(new T.Vector3(-226,118,235),1-u);
        camera.lookAt(aim.copy(camera.position).add(new T.Vector3(20,-11,-132)));
        camera.rotateY(-look.yaw);camera.rotateX(look.pitch);
        camera.quaternion.slerp(end,u);
        camera.fov=T.MathUtils.lerp(62/look.zoom,camera.fov,u);
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();glass.invalidate();
    }
    const pt=parts(t,camera,caught,focus);
    if(rig){
      const r=rig.state;
      transition.visible=black.visible=false;
      sky.material.uniforms.tumble.value=r.descent?.rocking??0;
      if(r.light>0)sky.draw(r.seconds,0,r.roll,r,2);
      if(r.descent)key.color.setHex(0x91d8ff).lerp(new T.Color(0xff3611),r.descent.heat);
      else key.color.setHex(0x91d8ff);
      key.intensity=(1.53+1.76*r.light+.49*r.gap)*(1-.68*r.dark)*(1-.88*(r.dim??0));
      room?.(camera);
      glass.draw(r.time-257,r.free>0||Math.abs(r.recoil)>.01,r);
      return pt;
    }
    transition.visible=bridge&&sight<0&&look.yaw===0&&look.pitch===0;
    black.visible=transition.visible&&t<125.95;
    if(transition.visible){
      const distance=88;
      transition.rotation.copy(camera.rotation);
      transition.position.set(0,0,-distance).applyQuaternion(camera.quaternion);
      transition.scale.setScalar(distance*T.MathUtils.lerp(.176,.093,ease(t,121,125.5)));
      black.position.copy(transition.position);black.quaternion.copy(transition.quaternion);black.scale.setScalar(distance);
      black.material.opacity=1-ease(t,124.3,125.95);
    }
    if(t>=107.8){
      const s=Math.min(elapsed(t),3888);
      const roll=Math.min(10,Math.max(0,t-184))*Math.PI/6;
      sky.draw(s,bridge?1-ease(t,118.4,123.5):0,roll,track(Math.min(t,184)));
    }
    glass.draw(t-117,t>=117&&t<194);
    return pt;
  }
  function object(u:number,v:number,mirror:T.Group){
    ray.setFromCamera(new T.Vector2(u*2-1,1-2*v),camera);
    const points=[[438,42,-998,124],[-239,-490,-920,179],[-619,410,526,112],
      [...mirror.position.toArray(),31],[0,-65,21,211],[796,-152,-340,260],[-794,-140,-355,245]];
    let d=Infinity,id=-1;
    for(const [j,q] of points.entries()){
      if(j===4&&!rig?.eye?.free||j===3&&!mirror.visible)continue;
      target.center.fromArray(q);target.radius=q[3];
      if(ray.ray.intersectSphere(target,hit)&&hit.distanceTo(camera.position)<d){d=hit.distanceTo(camera.position);id=j;}
    }
    return id;
  }
  return Object.assign(draw,{pick,object});
}
