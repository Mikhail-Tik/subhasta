import * as T from 'three';
import { armour } from './armour';
import { bank, house } from './house';
import { bridge } from './bridge';
import { daylight } from './optics';
import { smoke, discharge } from './smoke';
import { witnesses } from './witnesses';
import { bridgeSound } from './sound';
import { length, moment } from './moment';

const canvas=document.querySelector('canvas')!;
const play=document.querySelector('button')!;
const renderer=new T.WebGLRenderer({canvas,alpha:false});
const camera=new T.PerspectiveCamera(28.8,16/9,.13,1200);
const scene=new T.Scene();
const draw=daylight(scene,renderer);
house(scene); bank(scene); bridge(scene);
const billow=smoke(scene);
const move=witnesses(scene);
const tanks=armour(scene), shot=discharge(scene,tanks.muzzle);
let position=0;

function render(t:number){
  position=t;
  const {seconds,elapsed}=moment(t);
  camera.position.set(0,1.65,0);
  camera.rotation.x=.082;
  billow(seconds);
  move(seconds);
  tanks.update(elapsed);
  shot(elapsed);
  draw(camera);
  const {calls,triangles}=renderer.info.render;
  return {calls,triangles};
}
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=2*Math.atan(Math.tan(14.4*Math.PI/180)*Math.max(1,1.52/camera.aspect))*180/Math.PI;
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
      const samples=bridgeSound(audio.sampleRate);
      buffer=audio.createBuffer(1,samples.length,audio.sampleRate);
      buffer.copyToChannel(samples,0);
    }
    const source=audio.createBufferSource();
    source.buffer=buffer;
    source.connect(audio.destination);
    const start=audio.currentTime;
    source.start(start);
    play.textContent='Один выстрел…';
    const tick=()=>{
      const t=Math.min(1,(audio!.currentTime-start)/length);
      render(t);
      if(t<1) requestAnimationFrame(tick);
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
