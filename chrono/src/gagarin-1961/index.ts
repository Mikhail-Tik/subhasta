import { optics } from './optics';
import { gloves } from './gloves';
import { instruments } from './instruments';
import * as T from 'three';
import { batch, finishes, group } from './workshop';
import { makeSky } from './sky';
import { hull } from './hull';

import { lights } from './light';
export async function cabin(host:HTMLElement) {
  document.title='«Восток» · 12 апреля 1961 года';
  const view=new URLSearchParams(location.search).get('view');
  if(location.hash==='#gagarin'||view==='zhizn')return (await import('../gagarin-zhizn')).life(host);
  if(view!=='cabin')return (await import('./play')).flight(host,view);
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
