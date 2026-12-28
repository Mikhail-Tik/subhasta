import { instruments } from './instruments';
import * as T from 'three';
import { batch, finishes, group, painted } from './workshop';
import { makeSky } from './sky';
import { hull } from './hull';

function lights(scene:T.Scene) {
  scene.add(new T.HemisphereLight(0xddeaff,0xc08a60,.42));
  const key = new T.DirectionalLight(0xc2e1ff,1.24);
  key.position.set(640,320,-740);
  key.target.position.set(-185,-120,-900);
  key.castShadow=true;
  Object.assign(key.shadow.camera, { left:-600,right:600,top:600,bottom:-600,near:20,far:2000 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(2048,2048);
  key.shadow.normalBias=.45;
  key.shadow.bias=-.0002;
  key.shadow.radius=3;
  const port = new T.PointLight(0x80beff,167000,1400);
  port.position.set(150,30,-831);
  const lamp = new T.PointLight(0xffb467,89200,1100);
  lamp.position.set(-422,242,-591);
  scene.add(key,key.target,port,lamp);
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
  const resize=()=>{
    camera.aspect=innerWidth/innerHeight;
    camera.fov=Math.max(34,2*Math.atan(.44/camera.aspect)*180/Math.PI);
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight,false);
  };
  resize();
  addEventListener('resize',resize);
  lights(scene);
  const fixed=group(scene), f=finishes();
  hull(fixed,f,sky.material);
  const panel=instruments(fixed,scene,f,sky.earth.uniforms.baked.value);
  batch(fixed);
  let first=true;
  function draw(t:number) {
    renderer.info.reset();
    sky.draw(t);
    panel(t);
    renderer.shadowMap.needsUpdate=first;
    first=false;
    renderer.render(scene,camera);
  }
  let zero=performance.now(), paused=false;
  function tick(now:number) {
    if(!paused) draw((now-zero)/1000 % 30);
    requestAnimationFrame(tick);
  }
  const bench={
    get settled(){return !sky.earth.pending && !sky.earth.refining;},
    get frame(){const {triangles,calls}=renderer.info.render; return {triangles,calls};},
    seek(t:number){paused=true; draw(t);},
    play(){paused=false; zero=performance.now();},
  };
  Object.assign(window,{__vostok:bench});
  requestAnimationFrame(tick);
}
