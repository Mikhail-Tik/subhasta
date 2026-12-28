import * as T from 'three';
import { batch, box, disc, group, part, randomSequence, ring, tau } from './workshop';
import { daylight, ease, rod, steel, type Look } from './outdoors';
import type { Wardrobe } from './skins';
import type { makeSky } from './sky';
import { shield, orbitLight } from './coating';
import { elapsed, track } from './time';

function descentBall(g:T.Group,burnt=false){
  const black=steel(0x13191e,.26),rim=steel(burnt?0x554b3e:0xb6bdc2,.69);
  const gasket=steel(burnt?0x201c18:0x48525a,.46);
  rim.roughness=.26;
  const glass=steel(burnt?0x141719:0x15354f,.71);
  glass.roughness=.13;
  part(g,shield(burnt),new T.SphereGeometry(1.15,128,64),0,0,0);
  const collar=group(g);
  collar.rotation.x=Math.PI/2;
  for(const y of [-.55,-.51])ring(collar,rim,0,0,-y,Math.sqrt(1.15**2-y*y),.012);
  for(let i=0;i<3;i++){
    const p=group(g), [x,y,z]=[[.25,0,.21],[-.44,2.21,-.17],[.04,4.52,.1]][i];
    p.rotation.set(x,y,z);
    const r=i===0?.486:.288,h=Math.sqrt(1.15**2-r*r);
    disc(p,gasket,0,0,h+.017,r,.05);
    ring(p,black,0,0,h+.046,r,.023);
    ring(p,rim,0,0,h+.048,r-.046,.014);
    disc(p,black,0,0,1.125,.183,.079);
    ring(p,rim,0,0,1.167,.183,.021);
    disc(p,glass,0,0,1.166,.159,.01);
    for(let j=0;j<24;j++)disc(p,rim,Math.sin(j*tau/24)*(r-.027),Math.cos(j*tau/24)*(r-.027),h+.053,.009,.02,8);
    for(const s of [-1,1])box(p,rim,s*r,0,h+.044,.051,.13,.052,.009);
  }
  for(let i=0;i<10;i++){
    const o=group(g);o.rotation.y=tau*(i+.25)/10;
    box(o,gasket,0,-.60,.98,.113,.126,.058,.012).rotation.x=.54;
    disc(o,rim,0,-.58,1.021,.029,.044,12);
    if(!burnt && i%2===0){
      rod(o,rim,[0,-.57,1.04],[.04,-.28,1.52],.012,7,.007);
      rod(o,gasket,[.04,-.28,1.52],[.06,-.26,1.56],.018);
    }
  }
}
export function fromSpace(sky:Awaited<ReturnType<typeof makeSky>>){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.05,80);
  orbitLight(scene);
  const orb=group(scene),sphere=group(orb),motor=group(orb);
  descentBall(sphere);
  const steelwork=steel(0x8b939c,.58),pipes=steel(0x465364),foil=steel(0xb5c3cb,.66);
  steelwork.roughness=.35;foil.roughness=.27;
  for(const [h,r] of [[-2.84,1.211],[-2.76,1.19],[-1.83,.964],[-1.75,.927],[-.57,1.026]]){
    ring(motor,foil,0,h,0,r,.024).rotation.x=Math.PI/2;
  }
  rod(motor,steelwork,[0,-2.88,0],[0,-1.74,0],1.21,56,.89);
  rod(motor,pipes,[0,-3.1,0],[0,-2.88,0],.42,56,.31);
  for(let j=0;j<22;j++){
    const g=group(motor);g.rotation.y=tau*j/22;
    rod(g,foil,[0,-2.87,1.21],[0,-1.73,.912],.018);
    rod(g,pipes,[0,-1.75,.91],[0,-.54,1.021],.043);
    if(j%2===0)part(g,pipes,new T.SphereGeometry(.246,20,16),0,-1.31,.87);
    if(j%5===0)rod(g,foil,[0,-.46,1.079],[0,.58,1.93],.012);
  }
  batch(motor);batch(sphere);
  const thrust=part(orb,new T.MeshBasicMaterial({color:0xffbb54,transparent:true,opacity:.65}),new T.ConeGeometry(.36,1.34,32),0,-3.73,0);
  thrust.rotation.z=Math.PI;
  const bg=part(scene,sky.material,new T.PlaneGeometry(52,52),0,-3,-22);
  const sun=new T.DirectionalLight(0xffe6c1,3.4);
  sun.position.set(3,3,1);scene.add(sun,new T.HemisphereLight(0xd8e5f9,0x629edc,.88));
  return (renderer:T.WebGLRenderer,t:number,look:Look)=>{
    const end=Math.min(184,t);
    sky.draw(elapsed(end),0,0,track(end));
    const separate=ease(t,194,199);
    motor.position.y=-separate*8;
    motor.rotation.y=separate*1.61;
    thrust.visible=t>180.22&&t<184;
    thrust.material.opacity=.62+.26*Math.sin(78*t);
    orb.rotation.set(.31+t*.014,t*.023,.84+(Math.max(0,t-184)-Math.max(0,t-194))*Math.PI/6);
    camera.aspect=innerWidth/innerHeight;camera.fov=39/look.zoom;camera.updateProjectionMatrix();
    camera.position.set(6*Math.sin(look.yaw),1.3+look.pitch*4,9*Math.cos(look.yaw));camera.lookAt(0,-.54,0);
    bg.quaternion.copy(camera.quaternion);bg.rotateZ(-.31);
    bg.position.set(0,-2.5,-32).applyQuaternion(camera.quaternion).add(camera.position);
    renderer.render(scene,camera);
  };
}

// Open vent, 24 sewn gores, separate suspension lines and webbing.
function canopy(scene:T.Scene,color:number,span:number){
  const g=group(scene),cloth=steel(color,0), rope=steel(0xf6dfb9,0),riser=steel(0x695039,0);
  cloth.side=T.DoubleSide;
  const geo=new T.SphereGeometry(span,192,36,0,tau,.093,1.34);
  const p=geo.attributes.position;
  for(let j=0;j<p.count;j++){
    const theta=Math.atan2(p.getZ(j),p.getX(j)), puff=.978-.022*Math.cos(theta*24);
    p.setXYZ(j,p.getX(j)*puff,p.getY(j)*.7+.03*Math.sin(48*theta),p.getZ(j)*puff);
  }
  geo.computeVertexNormals();
  part(g,cloth,geo,0,span*1.89,0);
  for(let i=0;i<24;i++){
    const a=tau*i/24, x=Math.cos(a),z=Math.sin(a);
    rod(g,rope,[Math.sign(x||1)*.34,.97,z*.055],[x*span*.952,span*1.982,z*span*.952],span*.00185,4);
    const k=group(g);k.rotation.y=a;
    for(let j=0;j<11;j++){
      const u=.093+1.34*j/11,v=.093+1.34*(j+1)/11;
      rod(k,rope,[Math.sin(u)*span*.956,span*(1.89+.7*Math.cos(u)),0],[Math.sin(v)*span*.956,span*(1.89+.7*Math.cos(v)),0],.014,4);
    }
  }
  const tape=steel(0x948264,0);
  for(const s of [-1,1]){
    box(g,riser,s*.34,.45,0,.059,1.13,.022,.006);
    for(const k of [-1,1]){
      box(g,tape,s*.34+.022*k,.45,.012,.0016,1.13,.001);
      rod(g,tape,[s*.34,.94,0],[s*.34,1,k*.055],.007);
    }
    ring(g,tape,s*.34,.935,0,.042,.006).rotation.y=Math.PI/2;
    box(g,tape,s*.34,.86,0,.062,.011,.025);
  }
  batch(g);
  return g;
}

function ploughland(scene:T.Scene,assets:Wardrobe) {
  const rand=randomSequence(1961);
  const mesh=new T.PlaneGeometry(1200,1200,280,250).rotateX(-Math.PI/2);
  const p=mesh.attributes.position, colors=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    p.setY(i,Math.min(1,Math.max(0,Math.hypot(x,z)-38)*.01)*(1.1*Math.sin(z*.077+x*.03)+.7*Math.sin(x*.124)));
    const row=Math.floor((z+x*.265)/39),v=(row%3===0?2.22:1.77)+rand()*.24;
    colors.push(v,v*(row%3===1?.85:.69),v*.52);
  }
  mesh.computeVertexNormals();
  const tiling=(key:string)=>{
    const map=assets.maps[key].clone();map.repeat.set(240,193);map.needsUpdate=true;return map;
  };
  const soil=new T.MeshStandardMaterial({map:tiling('earth'),normalMap:tiling('earth-NR'),vertexColors:true});
  part(scene,soil,mesh,0,-.14,0).receiveShadow=true;
  const ground=group(scene);
  const near=new T.PlaneGeometry(67,82,512,256).rotateX(-Math.PI/2);
  const v=near.attributes.position;
  const nearColors=[];
  for(let j=0;j<v.count;j++){
    const x=v.getX(j),z=v.getZ(j);
    const ridge=Math.sin(10*x-3.7*z+.15*Math.sin(z*4));
    const edge=Math.hypot(x*.02985,z*.02439)+.045*Math.sin(x*.52+z*.36)+.036*Math.cos(z*.74);
    const fade=1-ease(edge,.28,.97);
    nearColors.push(.95,.84,.79,fade);
    v.setY(j,.007+.074*ridge+rand()*.064);
  }
  near.computeVertexNormals();
  near.setAttribute('color',new T.Float32BufferAttribute(nearColors,4));
  const texture=tiling('earth'),nm=tiling('earth-NR');
  texture.repeat.set(18,18);nm.repeat.set(18,18);
  const detail=new T.MeshStandardMaterial({map:texture,normalMap:nm,color:0xffd3ac,transparent:true,vertexColors:true});
  part(ground,detail,near,0,0,0);
  const straw=steel(0xab8e54,0),leaf=steel(0x757033,0);
  for(let j=0;j<3900;j++){
    const x=rand()*50-25,z=rand()*34-27,h=.04+.19*rand();
    rod(ground,j%4?straw:leaf,[x,0,z],[x+rand()*.12,h,z],.012,3,.001);
  }
  const tree=steel(0x52472e,0);
  for(let j=0;j<258;j++){
    const x=rand()*220-110,z=-124+.26*x+rand()*24,h=2+rand()*6;
    rod(ground,tree,[x,-1,z],[x,h,z],.26,5,.056);
    const canopy=part(ground,tree,new T.IcosahedronGeometry(1,1),x,h*.83,z);
    canopy.scale.set(h*.26,h*.45,h*.29);
    for(let limb=0;limb<15;limb++){
      const tx=(rand()-.5)*h*.98,tz=(rand()-.5)*h*.81,ty=h*(.65+.65*rand());
      rod(ground,tree,[x,h*.59,z],[x+tx,ty,z+tz],.062,3,.009);
      const twigs=part(ground,tree,new T.IcosahedronGeometry(1,0),x+tx*.86,ty,z+tz*.86);
      twigs.scale.set(h*.113,h*.197,h*.164);
    }
  }
  batch(ground);
  return detail;
}
export function landing(assets:Wardrobe) {
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,900);
  const sky=daylight(scene,true);
  const furrows=ploughland(scene,assets);
  scene.fog=new T.FogExp2(0xe9dfcd,.006);
  const harness=group(scene);
  const khaki=steel(0x54432d);
  box(harness,khaki,0,-.18,0,.63,.65,.39,.102);
  box(harness,khaki,0,-.71,0,.51,.42,.33,.067);
  for(const x of [-.15,.15])box(harness,steel(0x302921),x,-.31,.19,.066,.96,.061);
  batch(harness);
  const ball=group(scene);descentBall(ball,true);batch(ball);
  const white=canopy(scene,0xe8e5d7,7),main=canopy(scene,0xff5a13,4.86),reserve=canopy(scene,0xe45b1c,3.29);
  return (renderer:T.WebGLRenderer,t:number,look:Look)=>{
    const altitude=1.58+114*(1-ease(t,206,228));
    const landed=ease(t,217,220),deployed=ease(t,208.65,210);
    const ground=t>=220;
    furrows.opacity=ground?1:ease(t,217,220);
    main.visible=t>208.65;reserve.visible=t>216.8;
    white.visible=t>206.38;
    ball.position.set(-9,1.19+108*(1-ease(t,206,217)),-25);
    ball.rotation.y=1.41+Math.min(217,t)*.048;
    white.position.copy(ball.position);
    white.position.y+=.74;
    white.scale.setScalar(Math.max(.001,ease(t,206.38,208.4)));
    white.scale.y*=1-.956*landed;
    white.position.x-=landed*6.9;
    white.position.y-=landed*1.5;
    const offset=0;
    main.position.set(3.8,altitude,offset-9);
    reserve.position.copy(main.position);
    main.rotation.z=.33+.04*Math.sin(t);
    reserve.rotation.z=-.49+.045*Math.sin(2*t);
    main.scale.setScalar(Math.max(.001,deployed));
    reserve.scale.setScalar(Math.max(.001,ease(t,216.8,220.5)));
    harness.position.copy(main.position);
    harness.visible=ground||look.side;
    const settle=ease(t,227,229.8);
    for(const q of [main,reserve]){
      q.scale.y*=1-.97*settle;
      q.position.y-=settle*1.52;
      q.position.z-=settle*4;
      q.rotation.z*=1-settle;
      q.position.x+=(q===main?-3:4)*settle;
    }
    const eye=camera.position,under=ease(t,208.7,210.5)-ease(t,212,214);
    if(look.side||ground){
      eye.set(4.61,1.61,26);
      camera.lookAt(0,ground?altitude+5.5-3*settle:ball.position.y+5,-11);
    }else{
      eye.set(3.8,altitude+.38,-8.5);
      camera.lookAt(ball.position.clone().add(new T.Vector3(0,5,0)).lerp(new T.Vector3(3.63,altitude+9,-10),under));
      camera.rotateZ(.052*Math.sin(t*1.23)+.72*(1-ease(t,206,209)));
    }
    if(!ground&&!look.side&&t>=213)eye.z+=ease(t,213,214)*2.1;
    sky.position.copy(eye);
    camera.rotateY(-look.yaw);camera.rotateX(look.pitch);
    camera.fov=(ground?47:t<210?72-7*ease(t,208,210):65)/look.zoom;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate=true;
    renderer.render(scene,camera);
  };
}
