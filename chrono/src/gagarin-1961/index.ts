import { optics } from './optics';
import { gloves } from './gloves';
import { instruments } from './instruments';
import * as T from 'three';
import { batch, finishes, group, painted } from './workshop';
import { makeSky } from './sky';
import { hull } from './hull';

function lights(scene:T.Scene) {
  scene.add(new T.HemisphereLight(0xb5cbde,0xb06d43,.15));
  const key = new T.DirectionalLight(0xc2e1ff,1.85);
  key.position.set(640,320,-740);
  key.target.position.set(-185,-120,-900);
  key.castShadow=true;
  Object.assign(key.shadow.camera, { left:-600,right:600,top:600,bottom:-600,near:20,far:2000 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(2048,2048);
  key.shadow.normalBias=.45;
  key.shadow.bias=-.0002;
  key.shadow.radius=3;
  const port = new T.PointLight(0x83caff,158000,1400);
  port.position.set(150,30,-831);
  const lamp = new T.PointLight(0xffab56,85900,1100);
  lamp.position.set(-425,197,-683);
  const bounce = new T.PointLight(0xff9a50,24200,620);
  bounce.position.set(-160,-7,-449);
  scene.add(key,key.target,port,lamp,bounce);
  scene.environmentIntensity=.53;
  // The unseen half of the capsule reflected in the metalwork.
  const env=painted(512,256,c=>{
    c.fillStyle='#292620'; c.fillRect(0,0,512,256);
    c.fillStyle='#525965'; c.fillRect(0,0,512,111);
    c.fillStyle='#fff4c3'; c.fillRect(96,36,145,24);
    c.fillStyle='#d7ecff'; c.fillRect(309,84,102,72);
    c.fillStyle='#91754d'; c.fillRect(60,143,192,36);
    c.fillStyle='#96acbb'; c.fillRect(130,82,36,115);
    c.fillStyle='#eee1d0'; c.fillRect(246,100,16,48);
  });
  env.mapping=T.EquirectangularReflectionMapping;
  scene.environment=env;
}

export async function cabin(host:HTMLElement) {
  document.title='«Восток» · 12 апреля 1961 года';
  const renderer=new T.WebGLRenderer({antialias:true});
  renderer.info.autoReset=false;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.autoUpdate=false;
  const canvas=renderer.domElement;
  Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',background:'#080a0e'});
  canvas.setAttribute('aria-label','Реконструкция. Из кресла «Востока», 12 апреля 1961 года, 09:21 по Москве. Земля в правом иллюминаторе.');
  host.appendChild(canvas);
  const sky=await makeSky(renderer,window.__CHRONO_TEX ?? 'tex/');
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,16/9,70,1800);
  const live=new T.Scene();
  const glass=optics(renderer,scene,live,camera);
  let passes=0;
  const resize=()=>{
    passes=0;
    camera.aspect=innerWidth/innerHeight;
    camera.fov=Math.max(34,2*Math.atan(.44/camera.aspect)*180/Math.PI);
    camera.updateProjectionMatrix();
    glass.resize(innerWidth,innerHeight);
    renderer.setSize(innerWidth,innerHeight,false);
  };
  resize();
  addEventListener('resize',resize);
  lights(scene);
  live.environment=scene.environment;
  live.add(new T.HemisphereLight(0xe7eefc,0x764321,.56));
  const fixed=group(scene), f=finishes();
  hull(fixed,f,sky.material);
  const panel=instruments(fixed,live,f,sky.earth.uniforms.baked.value);
  const hands=gloves(group(live),f);
  const reflected=new T.DirectionalLight(0x91d8ff,2.26);
  reflected.position.set(-.38,.6,-1);
  live.add(reflected);
  live.environmentIntensity=.48;
  batch(fixed);
  // Transparent panes sit over the moving parts, their depth against the
  // metalwork comes from the cached camera pass.
  for (const m of [...fixed.children]) {
    if (m instanceof T.Mesh && (m.material.transparent || m.material === sky.material)) live.add(m);
  }

  const peak={triangles:0,calls:0};
  function draw(t:number) {
    renderer.info.reset();
    sky.draw(t);
    panel(t);
    hands(t);
    glass.draw(t);
    const {triangles,calls}=renderer.info.render;
    peak.triangles=Math.max(peak.triangles,triangles);
    peak.calls=Math.max(peak.calls,calls);
    passes++;
  }
  // Earth only asks for its high-resolution tile list on the fourth look.
  // Keep updating even a held frame until tile loads and fades finish.
  const settled=()=>passes>=5 && !sky.earth.pending && !sky.earth.refining;
  let zero=0, held:number|null=null;
  function tick(now:number) {
    if (!zero) zero = now;
    if (held===null) draw((now-zero)/1000 % 60);
    else if (!settled()) draw(held);
    requestAnimationFrame(tick);
  }
  const bench={
    peak,
    get settled(){return settled();},
    get frame(){const {triangles,calls}=renderer.info.render; return {triangles,calls};},
    seek(t:number){held=t; draw(t);},
    play(){held=null; zero=performance.now();},
  };
  Object.assign(window,{__vostok:bench});
  requestAnimationFrame(tick);
}
