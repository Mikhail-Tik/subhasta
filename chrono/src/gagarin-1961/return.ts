import * as T from 'three';
import { batch, box, disc, group, part, ring, tau } from './workshop';
import { daylight, ease, rod, steel, type Look } from './outdoors';
import type { Wardrobe } from './skins';
import type { makeSky } from './sky';
import { level, ploughland } from './plough';
import { bystanders } from './witness';
import { shield, orbitLight } from './coating';
import { elapsed, track } from './time';

export function descentBall(g:T.Group,burnt=false){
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
    camera.aspect=renderer.domElement.width/renderer.domElement.height;camera.fov=39/look.zoom;camera.updateProjectionMatrix();
    camera.position.set(6*Math.sin(look.yaw),1.3+look.pitch*4,9*Math.cos(look.yaw));camera.lookAt(0,-.54,0);
    bg.quaternion.copy(camera.quaternion);bg.rotateZ(-.31);
    bg.position.set(0,-2.5,-32).applyQuaternion(camera.quaternion).add(camera.position);
    renderer.render(scene,camera);
  };
}

// Open vent, 24 sewn gores, separate suspension lines and webbing.
function canopy(scene:T.Scene,color:number,span:number){
  const g=group(scene),cloth=steel(color,0), rope=steel(0xf6dfb9,0),riser=steel(0x695039,0);
  cloth.side=T.DoubleSide;cloth.roughness=.91;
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
  // Let waves travel from the vent to the spilling edge. Steer the
  // stiffness with the tension in the lines. A single cloth program is
  // used aloft and on the ground, including the straining of the seams.
  const time={value:0},spill={value:0};
  for(const m of [cloth,rope]){
    m.customProgramCacheKey=()=> 'canopy-wave';
    m.onBeforeCompile=shader=>{
      shader.uniforms.gust=time;shader.uniforms.spill=spill;
      shader.vertexShader='uniform float gust,spill;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float a=position.x,b=position.z;
        float billow=.62*sin(a*2.83+b*1.94-gust*3.1)+.38*sin(a*7.4-b*2.1+gust*2.94);
        float tension=smoothstep(1.,5.,position.y);
        float wave=sin(gust*1.91+b*1.03+a*.92)+.53*sin(a*2.72-b*1.2-gust*.84);
        float fold=mix(.07,3.65,spill)*billow+2.52*wave*spill;
        transformed.y+=tension*fold;
        transformed.x+=tension*(.035+.29*spill)*sin(b+gust*2.);
        transformed.z+=spill*tension*.62*cos(a*.49+gust*1.2);
        if(spill>.48){
          // Follow the same slope as level() in the landing zone. Creases
          // catch the wind unevenly. A slack hem stays down on the soil.
          vec2 at=(modelMatrix*vec4(transformed,1.)).xz;
          float ground=-3.24*smoothstep(0.,69.,22.-at.y)-2.77*smoothstep(25.,137.,-at.y);
          float wavefront=sin(1.17*a+.64*b-2.1*gust+.81*sin(b*2.5))*.5+.5;
          float pocket=smoothstep(.12,.99,wavefront)*(.43+.3*sin(a*.58-b+.86*gust));
          float crease=abs(sin(5.42*a+2.66*b+wave+.45*gust));
          float lay=ground+.057+tension*(.106*crease+pocket+.086*billow);
          float local=(lay-modelMatrix[3].y)/max(.025,modelMatrix[1].y);
          transformed.y=mix(transformed.y,local,smoothstep(.48,1.,spill));
        }
      `);
      if(m===cloth){
        shader.fragmentShader='uniform float spill;\n'+shader.fragmentShader.replace('#include <normal_fragment_begin>',`
          #include <normal_fragment_begin>
          if(spill>.48){
            vec3 creaseNormal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
            normal=normalize(mix(normal,creaseNormal,smoothstep(.48,1.,spill)*.87));
          }
        `);
      }
    };
  }
  return Object.assign(g,{wind(t:number,amount:number){time.value=t+span;spill.value=amount;}});
}

export function landing(assets:Wardrobe) {
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,900);
  const sky=daylight(scene,true);
  const furrows=ploughland(scene,assets),witnesses=bystanders(scene,assets);
  scene.fog=new T.FogExp2(0xced6db,.0033);
  const harness=group(scene);
  const khaki=steel(0x54432d);
  box(harness,khaki,0,-.18,0,.63,.65,.39,.102);
  box(harness,khaki,0,-.71,0,.51,.42,.33,.067);
  for(const x of [-.15,.15])box(harness,steel(0x302921),x,-.31,.19,.066,.96,.061);
  batch(harness);
  const ball=group(scene);descentBall(ball,true);batch(ball);
  const white=canopy(scene,0xe8e5d7,7),main=canopy(scene,0xf25418,4.86),reserve=canopy(scene,0xd9521f,3.29);
  return (renderer:T.WebGLRenderer,t:number,look:Look)=>{
    const altitude=1.58+level(3.8,-9)+114*(1-ease(t,206,228));
    const landed=ease(t,217,220),deployed=ease(t,208.65,210);
    const ground=t>=220;
    const settle=ease(t,227.55,230.4);
    witnesses(t);furrows(altitude,landed,settle);
    main.visible=t>208.65;reserve.visible=t>216.8;
    white.visible=t>206.38;
    ball.position.set(-9,1.11+level(-9,-25)+108*(1-ease(t,206,217)),-25);
    ball.rotation.y=1.41+Math.min(217,t)*.048;
    white.position.copy(ball.position);
    white.position.y+=.74;
    white.scale.setScalar(Math.max(.001,ease(t,206.38,208.4)));
    white.scale.y*=1-.956*landed;
    white.position.x-=landed*6.9;
    white.position.y-=landed*1.94;
    white.wind(t,landed);
    const offset=0;
    main.position.set(3.8,altitude,offset-9);
    reserve.position.copy(main.position);
    main.rotation.z=.33+.04*Math.sin(t);
    reserve.rotation.z=-.49+.045*Math.sin(2*t);
    main.scale.setScalar(Math.max(.001,deployed));
    reserve.scale.setScalar(Math.max(.001,ease(t,216.8,220.5)));
    harness.position.copy(main.position);
    harness.visible=ground||look.side;
    harness.visible=harness.visible&&t<228.8;
    for(const q of [main,reserve]){
      q.scale.y*=1-.943*settle;
      q.wind(t,settle);
      q.position.y-=settle*1.50;
      q.position.z-=settle*4;
      q.rotation.z*=1-settle;
      q.position.x+=(q===main?1.36:10.55)*settle;
      q.position.z+=(q===main?-1.44:2.2)*settle;
      q.position.y+=(q===main?.012:.41)*settle;
      q.rotation.y=(q===main?.42:-.33)*settle;
      q.scale.z*=1-.31*settle;
    }
    const eye=camera.position,under=ease(t,208.7,210.5)-ease(t,212,214);
    if(look.side||ground){
      const close=ease(t,225,238);
      eye.set(4.61-.06*close,1.61-.09*close,26-.91*close);
      camera.lookAt(0+3.73*close,ground?altitude+5.5-4.2*settle-6.5*close:ball.position.y+5,-11);
    }else{
      eye.set(3.8,altitude+.38,-8.5);
      camera.lookAt(ball.position.clone().add(new T.Vector3(0,5,0)).lerp(new T.Vector3(3.63,altitude+9,-10),under));
      camera.rotateZ(.052*Math.sin(t*1.23)+.72*(1-ease(t,206,209)));
    }
    if(!ground&&!look.side&&t>=213)eye.z+=ease(t,213,214)*2.1;
    sky.position.copy(eye);
    camera.rotateY(-look.yaw);camera.rotateX(look.pitch);
    camera.fov=(ground?47-6*ease(t,227,239):t<210?72-7*ease(t,208,210):65)/look.zoom;camera.aspect=renderer.domElement.width/renderer.domElement.height;camera.updateProjectionMatrix();
    const sun=scene.children.find((o):o is T.DirectionalLight=>o instanceof T.DirectionalLight)!;
    sun.target.position.set(2,0,ground?12:0);
    sun.position.copy(sun.target.position).add(new T.Vector3(41.2,49.8,22.7));
    renderer.shadowMap.needsUpdate=true;
    renderer.render(scene,camera);
  };
}
