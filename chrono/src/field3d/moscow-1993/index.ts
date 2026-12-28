import * as T from 'three';
import { PRODUCT_NAME } from '../../brand';
import { armour } from './armour';
import { bank, house } from './house';
import { bridge } from './bridge';
import { daylight, lookAtFace } from './optics';
import { smoke, discharge } from './smoke';
import { witnesses } from './witnesses';
import { arrivals, StreetSound } from './sound';
import { duration, fire, flinch, singleDuration, moment, ramp, reportAt } from './moment';
import { follow, passage } from './replay';
import { approach } from './approach';
import { Walk, quiet, storySecond, type Motion, type Item } from './walk';
import { body } from './body';
import { pockets } from './pockets';
import { about, canvas, captions, controls, end, el, play, silent, single } from './controls';

document.title = `Москва · 4 октября 1993 года | ${PRODUCT_NAME}`;
const renderer=new T.WebGLRenderer({canvas,alpha:false});
const camera=new T.PerspectiveCamera(34,16/9,.13,1200);
const scene=new T.Scene();
scene.add(camera);
const draw=daylight(scene,renderer);
house(scene); bank(scene); approach(bridge(scene));
const billow=smoke(scene);
const move=witnesses(scene);
const tanks=armour(scene), shot=discharge(scene,tanks.muzzle);
const person=body(scene,camera), hold=pockets(camera,renderer,scene);
let visitor:Walk|undefined,sound:StreetSound|undefined;
const motion=controls(()=>visitor);
const route=location.hash==='#prohod-2'?follow:passage;
let replay=location.hash==='#prohod'||location.hash==='#prohod-2';
if(replay)play.textContent='Показать проход со звуком · 3 минуты';
function advance(w:Walk,t:number){
  if(replay)route(w,t);
  else w.advance(t,motion());
}
function intervene(){if(visitor)replay=false;}
canvas.addEventListener('pointerdown',intervene);
window.addEventListener('keydown',e=>{if(!about.open&&e.code!=='KeyP')intervene();});
el('things').addEventListener('click',intervene);
el('nearby').addEventListener('click',intervene);
let voice='',running=false,frozen=false,solo=false,position=0;
const framing=(fov:number)=>{
  camera.fov=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,1.52/camera.aspect))*180/Math.PI;
  camera.updateProjectionMatrix();
};

function world(seconds:number,w?:Walk){
  const dt=seconds-fire;
  billow(seconds);
  move(seconds,{speaker:w?.speaker,listener:w?.point,speakingFor:w?w.time-w.since:0,escort:w?.companion});
  tanks.update(dt);shot(dt);
  person(w);hold(w);
}
function stats(){
  const {calls,triangles}=renderer.info.render;
  return {calls,triangles};
}
// Archive marks stay on the original six-second scale. Live playback
// uses seconds so the crowd and smoke keep moving through the quiet.
function frame(t:number,id=0){
  return fixedView(moment(t).seconds,id);
}
function fixedView(seconds:number,id=0){
  position=seconds;
  framing(34);
  const elapsed=seconds-fire;
  const kick=flinch(elapsed,arrivals([0,1.65,0],tanks.muzzle).blast);
  camera.position.set(0,1.65+kick.y,0);
  camera.rotation.set(.066+kick.pitch,kick.yaw,kick.roll,'YXZ');
  world(seconds);
  if(id)lookAtFace(scene,camera,id);
  draw(camera,id?.83:0,elapsed);
  captions();
  return stats();
}
function visit(w:Walk,cover=false) {
  const {at,yaw,pitch,roll}=w.lens(tanks.muzzle);
  camera.position.set(...at);
  camera.rotation.set(pitch,yaw,roll,'YXZ');
  framing(w.item?37:34+13*(1-ramp(w.time,3.77,7.4))+11*ramp(w.time,11,17));
  world(storySecond(w.time),w);
  if(sound){
    sound.update(at,yaw,tanks.muzzle,w.distance,w.item===1||w.speaker===1);
    if(w.words!==voice){
      voice=w.words;
      if((el('speech') as HTMLInputElement).checked)sound.say(w.speaker,w.words,.3+.7*ramp(w.time,reportAt+3.1,reportAt+6.15));
    }
  }
  draw(camera,w.item?.75:0,w.time-reportAt);
  captions(cover?undefined:w,!sound);
  return stats();
}
function resize(){
  camera.aspect=innerWidth/innerHeight;
  renderer.setSize(innerWidth,innerHeight,false);
  if(visitor)visit(visitor);
  else if(solo)fixedView(position);
  else visit(new Walk(),true);
}
window.addEventListener('resize',resize);
canvas.addEventListener('webglcontextrestored',resize);
resize();
play.disabled=silent.disabled=false;

let mark=0,shown=0;
function pause(){
  if(!running)return;
  const stop=about.open||document.hidden;
  if(frozen===stop)return;
  frozen=stop;sound?.pause(frozen);
  if(!stop)mark=performance.now()*.001-shown;
}
document.addEventListener('visibilitychange',pause);
about.addEventListener('close',()=>{pause();if(visitor)canvas.focus();});
new MutationObserver(pause).observe(about,{attributes:true,attributeFilter:['open']});

function tick(){
  if(frozen){requestAnimationFrame(tick);return;}
  const total=solo?singleDuration:duration;
  const flash=solo?fire:reportAt;
  const now=Math.min(total,sound?.time??(performance.now()*.001-mark));
  // Preserve the flash, the airborne dust and the human response when
  // a software renderer skips over the whole interval.
  for(const offset of [.021,.175,.58]){
    const at=flash+offset;
    if(shown<at && now>=at){
      shown=at;
      if(visitor){advance(visitor,shown);visit(visitor);}
      else fixedView(shown);
      requestAnimationFrame(tick);return;
    }
  }
  shown=now;
  if(visitor){advance(visitor,shown);visit(visitor);}
  else fixedView(shown);
  if(now<total)requestAnimationFrame(tick);
  else{
    running=false;
    void sound?.close();sound=undefined;
    if(visitor){end(visitor);visitor=undefined;}
    else{
      play.disabled=silent.disabled=false;
      el('show').hidden=single.hidden=false;single.textContent='Повторить со звуком';
    }
  }
}
async function enter(muted:boolean,short=false){
  if(running)return;
  play.disabled=silent.disabled=true;
  running=true;solo=short;frozen=false;shown=0;voice='';
  el('show').hidden=single.hidden=true;about.close();
  if(!muted){
    try{
      sound=new StreetSound();
      await sound.start(short,tanks.muzzle);
    }catch{
      void sound?.close();sound=undefined;
      el('mark').textContent+=' · Звук недоступен';
    }
  }
  visitor=short?undefined:new Walk();
  canvas.focus();mark=performance.now()*.001;pause();
  tick();
}
el('show').onclick=()=>{replay=true;void enter(false);};
play.onclick=()=>enter(false);
silent.onclick=()=>enter(true);
single.onclick=()=>enter(false,true);
el('again').onclick=()=>location.reload();

// Reproduce camera marks and recorded inputs on the very same path as play.
// Exposed only to the screenshot and budget tool.
if(new URLSearchParams(location.search).has('capture')){
  let walk=new Walk();
  const reset=()=>{walk=new Walk();el('ending').hidden=true;el('show').hidden=single.hidden=false;};
  Object.assign(window,{
    moscowFrame:frame,
    moscowReset:reset,
    moscowStep:(t:number,keys:Partial<Motion>={},item?:Item,look?:[number,number])=>{
      if(look)walk.look(...look);
      if(item!==undefined)walk.take(item);
      walk.advance(t,{...quiet,...keys});
      return {u:walk.u,v:walk.v,yaw:walk.yaw,pitch:walk.pitch,speaker:walk.speaker,helped:walk.helped,
        asked:walk.asked,turned:walk.turned,lean:walk.lean,auto:walk.auto};
    },
    moscowRecord:(t:number,legacy=false)=>{
      if(t<walk.time)reset();
      (legacy?follow:route)(walk,t);
      const info=visit(walk);
      if(t>=duration)end(walk,true);
      return {...info,speaker:walk.speaker,object:walk.item,helped:walk.helped};
    },
    moscowVisit:(t:number)=>{
      if(t<walk.time)reset();
      walk.advance(t,quiet);
      const info=visit(walk);
      if(t>=duration)end(walk,true);
      return info;
    },
  });
}
