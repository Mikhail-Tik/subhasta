import { Vector2 } from 'three';
import type { Lens } from './camera';
import { view } from './view';
import { Lesson } from './lesson';
import { guide } from './guide';
import { instruments } from './cards';
import type { Part } from './network';
import { study } from './sound';
import './scene.css';

function partAt(p: Vector2, stroke: number, c:Lens): Part | undefined {
  const {axis,along,project,tall}=c;
  if (p.distanceTo(c.middle)<(tall?.23:.132)) return 'strelka';
  const x=p.dot(axis);
  const off=p.clone().sub(project(0,0,61)).cross(axis);
  const width=tall?1.6:1;
  if (x>along(Math.max(0,17-stroke))-.019 && Math.abs(off)<.052*width ||
      x>along(133-stroke) && Math.abs(off)<.175*width) return 'magnit';
  if (x>=along(-180) && x<=along(0)+.019 && off<.085*width && off>-.138*width) return 'katushka';
}

export async function faraday(host: HTMLElement) {
  const root=document.createElement('section');
  root.className='faraday';
  root.setAttribute('aria-label','Разбуди стрелку');
  host.replaceChildren(root);
  const controller=new AbortController(), {signal}=controller;
  addEventListener('pagehide',e=>{ if(!e.persisted) controller.abort(); },{signal});
  const sound=study(signal);
  root.innerHTML=`
    <header><span>Лондон · 17 октября 1831</span><span>Реконструкция</span></header>
    <h1>Мистер Фарадей, двигай магнит</h1>
    <button class="fa-sound" aria-pressed="true" aria-label="Звук">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4 5.5 9H2v6h3.5l5.5 5Z"/>
      <path class="fa-on" d="M15 8q4 4 0 8m3-11q7 7 0 14"/>
      <path class="fa-off" d="m16 9 6 6m0-6-6 6"/></svg><span>Звук</span>
    </button>`;
  const toggle=root.querySelector('button')!;
  toggle.addEventListener('click',()=>toggle.setAttribute('aria-pressed',String(sound.toggle())),{signal});
  const lesson=new Lesson(), {lab}=lesson;
  let started=0, visibleTime=0;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && started){
      visibleTime+=performance.now()-started;
      started=0;
    } else if(!document.hidden && !started) started=performance.now();
  },{signal});
  let sync:(()=>void)|undefined;
  let speed=0, delay=0, time=0, paused=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function frame(dt: number) {
    if(!started && !document.hidden) started=performance.now();
    if (!paused) {
      time+=dt;
      const prior=lesson.stroke, cart=lesson.cart, rot=lesson.rotation, roll=lesson.roll;
      if (speed) lesson.move(speed*dt);
      lesson.tick(dt);
      const dx=lesson.stroke-prior;
      if (dx && !root.classList.contains('is-moving')) root.classList.add('is-moving');
      const spin=lesson.rotation-rot;
      const twist=lesson.roll-roll;
      if (spin || twist>0) sound.motion(25,25+Math.abs(spin||twist)*34,dt,false);
      else sound.motion(prior+cart,lesson.stroke+lesson.cart,dt,!lesson.onCart);
      delay=(delay+dx)*Math.exp(-dt*23);
      sync?.();
      const result=lesson.completion((visibleTime+(started?performance.now()-started:0))/1000);
      if(result) window.dispatchEvent(new CustomEvent('urok-konec',{detail:result}));
    }
    return {
      stroke:lesson.stroke,cart:lesson.cart,onCart:lesson.onCart,
      lift:lesson.lift,rotation:lesson.rotation,roll:lesson.roll,
      turns:lab.coil.turns,reference:lesson.reference,pole:lab.magnet.pole,
      angle:lab.needle.angle,bend:Math.min(5,Math.max(-5,-delay*.17)),
      breath:reduced.matches ? 0 : .68*Math.sin(time*1.6)+.13*Math.sin(time*3.2),
      rest:paused || (reduced.matches && !lesson.busy && !speed && !lab.needle.angle && Math.abs(delay)<.001)};
  }
  const display=await view(root,signal,frame);
  const {canvas,point,wake}=display;
  sync=guide(root,lesson,display,sound.start);
  sync();
  const facts=instruments(root,canvas,on=>{
    paused=on;
    release();
    sound.pause(on);
    root.classList.toggle('is-reading',on);
    wake();
  },signal);
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Двигай магнит вдоль катушки. Стрелки влево и вправо на клавиатуре.');
  type Grip={id:number; start:Vector2; previous:number; part?:Part; moved:boolean};
  let grip:Grip|undefined;
  const pick=(e: PointerEvent)=>point(e.clientX,e.clientY);
  function coordinate(p:Vector2){
    const c=display.lens;
    if(!lesson.cranking) return c.offset(p);
    const d=p.clone().sub(c.project(99,0,126));
    return Math.atan2(-d.y/.67,d.x);
  }
  canvas.addEventListener('pointerdown',e=>{
    if (paused) { facts.hide(); return; }
    if (grip || e.button!==0 || paused) return;
    sound.start();
    const p=pick(e);
    grip={id:e.pointerId,start:new Vector2(e.clientX,e.clientY),previous:coordinate(p),part:partAt(p,lesson.stroke,display.lens),moved:false};
    canvas.setPointerCapture(e.pointerId);
  },{signal});
  function drag(e: PointerEvent) {
    const p=pick(e);
    if (!grip) {
      const part=partAt(p,lesson.stroke,display.lens);
      canvas.style.cursor=part==='magnit'?'grab':part?'pointer':'default';
      return;
    }
    if (e.pointerId!==grip.id || paused) return;
    if (!grip.moved && grip.start.distanceTo(new Vector2(e.clientX,e.clientY))<4) return;
    grip.moved=true;
    canvas.style.cursor='grabbing';
    const x=coordinate(p);
    if(lesson.cranking) {
      const diff=x-grip.previous;
      lesson.spin(Math.atan2(Math.sin(diff),Math.cos(diff)));
    } else lesson.move(grip.previous-x);
    grip.previous=x;
    wake();
  }
  canvas.addEventListener('pointermove',drag,{signal});
  canvas.addEventListener('pointerup',e=>{
    if (grip?.id!==e.pointerId) return;
    drag(e);
    const tap=!grip.moved && grip.part;
    grip=undefined;
    canvas.style.cursor='grab';
    if (tap) facts.show(tap);
  },{signal});
  canvas.addEventListener('lostpointercapture',e=>{if (grip?.id===e.pointerId) grip=undefined;},{signal});
  function release() { speed=0; grip=undefined; }
  addEventListener('blur',release,{signal});
  addEventListener('keydown',e=>{
    if (paused || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key==='Enter' && e.target===canvas) { facts.show('magnit'); return; }
    const sign=({ArrowRight:-1,ArrowDown:-1,ArrowLeft:1,ArrowUp:1} as Record<string,number>)[e.key];
    if (sign) { sound.start(); speed=sign*(e.shiftKey?220:110); e.preventDefault(); wake(); }
  },{signal});
  addEventListener('keyup',e=>{ if (e.key.startsWith('Arrow')) speed=0; },{signal});
}
