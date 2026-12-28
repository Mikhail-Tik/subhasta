import * as T from 'three';
import { PRODUCT_NAME } from '../../brand';
import { armour } from './armour';
import { bank, house } from './house';
import { bridge } from './bridge';
import { daylight, lookAtFace } from './optics';
import { smoke, discharge } from './smoke';
import { witnesses } from './witnesses';
import { bridgeSound, arrivals } from './sound';
import { fire, length, moment } from './moment';

document.title = `Москва · 4 октября 1993 года | ${PRODUCT_NAME}`;
const canvas=document.querySelector('canvas')!;
const play=document.querySelector<HTMLButtonElement>('#play')!;
const about=document.querySelector('dialog')!;
document.querySelector<HTMLButtonElement>('#about')!.onclick=()=>about.showModal();
const renderer=new T.WebGLRenderer({canvas,alpha:false});
const camera=new T.PerspectiveCamera(34,16/9,.13,1200);
const scene=new T.Scene();
const draw=daylight(scene,renderer);
house(scene); bank(scene); bridge(scene);
const billow=smoke(scene);
const move=witnesses(scene);
const tanks=armour(scene), shot=discharge(scene,tanks.muzzle);
let position=0;

function render(t:number,id=0){
  position=t;
  const {seconds,elapsed}=moment(t);
  camera.fov=34; camera.updateProjectionMatrix();
  camera.position.set(0,1.65,0);
  camera.rotation.set(.066,0,0);
  billow(seconds);
  move(seconds);
  tanks.update(elapsed);
  shot(elapsed);
  if(id)lookAtFace(scene,camera,id);
  draw(camera,id?.83:0);
  const {calls,triangles}=renderer.info.render;
  return {calls,triangles};
}
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=2*Math.atan(Math.tan(17*Math.PI/180)*Math.max(1,1.52/camera.aspect))*180/Math.PI;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight,false);
  render(position);
}
window.addEventListener('resize',resize);
resize();
play.disabled=false;

// A gesture, with a warning, starts the single report. No automatic replay.
let audio:AudioContext|undefined,buffer:AudioBuffer|undefined;
play.onclick=async()=>{
  play.disabled=true;
  try {
    audio??=new AudioContext();
    await audio.resume();
    if(!buffer){
      const samples=bridgeSound(audio.sampleRate,arrivals([0,1.65,0],tanks.muzzle));
      buffer=audio.createBuffer(1,samples.length,audio.sampleRate);
      buffer.copyToChannel(samples,0);
    }
    const source=audio.createBufferSource();
    source.buffer=buffer;
    source.connect(audio.destination);
    const start=audio.currentTime;
    source.start(start);
    play.textContent='Один выстрел…';
    let shown=0;
    const tick=()=>{
      const now=Math.min(length,audio!.currentTime-start);
      // Slow renderers can jump across the whole flash or the reaction.
      // Always present each once, then catch up to the audio clock.
      if(shown<fire && now>=fire) shown=Math.min(now,fire+.025);
      else if(shown<fire+.28 && now>=fire+.28) shown=Math.min(now,fire+.34);
      else shown=now;
      render(shown/length);
      if(shown<length) requestAnimationFrame(tick);
      else {
        play.textContent='Повторить со звуком';
        play.disabled=false;
      }
    };
    requestAnimationFrame(tick);
  } catch {
    play.textContent='Звук недоступен · повторить';
    play.disabled=false;
  }
};

// Expose the same renderer for photographic marks and the independent budget run.
if(new URLSearchParams(location.search).has('capture')) Object.assign(window,{moscowFrame:render});
