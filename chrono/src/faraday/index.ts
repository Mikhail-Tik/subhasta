import { Vector2 } from 'three';
import { project, view } from './view';
import { Experiment, limit } from './induction';
import { instruments } from './cards';
import type { Part } from './network';
import { study } from './sound';
import './scene.css';

const axis = project(151,0,61).sub(project(0,0,61)).normalize();
const along = (x: number) => project(x,0,61).dot(axis);
const atZero = along(0);
function offset(p: Vector2) {
  // The inverse of perspective along the shaft. A pixel near the viewer
  // covers a smaller distance than one near the mouth of the coil.
  const x = p.dot(axis) - atZero;
  const a=along(100)-atZero, b=along(-100)-atZero;
  const slope=50*(1/a-1/b), depth=-.5*(1/a+1/b);
  return slope*x/(1+depth*x);
}

function partAt(p: Vector2, stroke: number): Part | undefined {
  if (p.distanceTo(project(18,149,46)) < .128) return 'strelka';
  const x = p.dot(axis);
  const off = p.clone().sub(project(0,0,61)).cross(axis);
  if (x > along(Math.max(0,17-stroke))-.019 && Math.abs(off)<.060 ||
      x > along(133-stroke) && Math.abs(off)<.157) return 'magnit';
  if (x >= along(-180) && x <= atZero+.019 && off<.08 && off>-.138) return 'katushka';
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
  const lab = new Experiment();
  let target=0, stroke=0, speed=0, delay=0, time=0, paused=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function frame(dt: number) {
    if (!paused) {
      time+=dt;
      if (speed) target=limit(target+speed*dt);
      const dx=target-stroke;
      if (dx && !root.classList.contains('is-moving')) root.classList.add('is-moving');
      sound.motion(stroke,target,dt);
      stroke=target;
      delay=(delay+dx)*Math.exp(-dt*23);
      lab.magnet.tip=stroke-17;
      lab.step(dt);
    }
    return {stroke, angle:lab.needle.angle, bend:Math.min(5,Math.max(-5,-delay*.17)),
      breath:reduced.matches ? 0 : .68*Math.sin(time*1.6)+.13*Math.sin(time*3.2),
      rest:paused || (reduced.matches && !speed && !lab.needle.angle && Math.abs(delay)<.001)};
  }
  const {canvas, point, wake} = await view(root,signal,frame);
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
  canvas.addEventListener('pointerdown',e=>{
    if (paused) { facts.hide(); return; }
    if (grip || e.button!==0 || paused) return;
    sound.start();
    const p=pick(e);
    grip={id:e.pointerId,start:new Vector2(e.clientX,e.clientY),previous:offset(p),part:partAt(p,stroke),moved:false};
    canvas.setPointerCapture(e.pointerId);
  },{signal});
  function drag(e: PointerEvent) {
    const p=pick(e);
    if (!grip) {
      const part=partAt(p,stroke);
      canvas.style.cursor=part==='magnit'?'grab':part?'pointer':'default';
      return;
    }
    if (e.pointerId!==grip.id || paused) return;
    if (!grip.moved && grip.start.distanceTo(new Vector2(e.clientX,e.clientY))<4) return;
    grip.moved=true;
    canvas.style.cursor='grabbing';
    const x=offset(p);
    target=limit(target+grip.previous-x);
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
