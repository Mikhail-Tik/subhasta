import * as T from 'three';
import { clamp, smoothstep, smoother } from '../core/math';
import { Calm, CALM_PIXELS_4X } from '../field3d/shared/calm';
import { linked } from '../field3d/shared/linked';
import { grove } from './grove';
import { lighting, sunRay, V } from './light';
import { grip } from './grip';
import { ear } from './ear';
import { home, pitch, swing, toss, type Toss } from './path';
import './throw.css';

const svg=(path:string)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const pauseMark=svg('M8 5V19M16 5V19'), playMark=svg('M7 4L20 12L7 20Z');
const speaker=(v:boolean)=>svg('M3 9H7L12 5V19L7 15H3Z '+(v?'M16 8Q20 12 16 16M19 5Q25 12 19 19':'M16 10L21 15M16 15L21 10'));
const set=(e:HTMLElement,s:string)=>{if(e.textContent!==s)e.textContent=s;};
export async function play(host:HTMLElement){
  const root=document.createElement('main');
  root.className='ny';
  document.title='Бросай · Ньютон и яблоня';
  root.innerHTML=`
    <header><div><small>Вечер · 1666</small><b>Вулсторп</b></div>
    <nav><button aria-label="Пауза">${pauseMark}</button><button aria-label="Звук" aria-pressed="false">${speaker(false)}</button>
    <button aria-label="Что я вижу">${svg('M12 11V17M12 7V7.3M12 2A10 10 0 1 0 12.01 2')}</button></nav></header>
    <div class="ny-tip"><svg viewBox="0 0 87 100"><circle cx="74" cy="14" r="7"/><path d="M74 29Q74 55 17 80M22 65L14 81L32 87"/></svg><span>Потяни к себе<br>и отпусти</span></div>
    <footer aria-live="polite"></footer><aside hidden></aside>`;
  host.replaceChildren(root);
  const $=(k:string)=>root.querySelector<HTMLElement>(k)!;
  const [pauseButton,audioButton,infoButton]=root.querySelectorAll('button'),tip=$('.ny-tip'),line=$('footer'),panel=$('aside');
  const signal=new AbortController(),how={signal:signal.signal};
  const r=new T.WebGLRenderer({antialias:true}),canvas=r.domElement;
  r.autoClear=false;r.info.autoReset=false;root.prepend(canvas);
  const calm=new Calm(r.getContext() as WebGL2RenderingContext,{pixels:CALM_PIXELS_4X,resize,...how});
  const cam=new T.PerspectiveCamera(49,1,.017,1300),s=new T.Scene(),l=lighting(),g=grove(l);
  const hand=grip(l),sun=new T.DirectionalLight(0xffdfae,2.74);
  const {pivot,fruit}=hand;
  sun.position.copy(sunRay).add(new V(0,.27,.35));
  s.add(g.world,l.sky,cam,pivot,fruit,sun,new T.HemisphereLight(0xfff0d2,0x995738,1.28));
  const contact=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x29100a,transparent:true,opacity:.62,depthWrite:false}));
  contact.renderOrder=3;contact.rotation.x=-Math.PI/2;s.add(contact);
  const lines=Array.from({length:3},()=>{
    const line=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffda86,transparent:true,opacity:.75}));
    line.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(121*3),3));
    line.frustumCulled=false;s.add(line);return line;
  });
  function trace(j:number,a:Toss){
    const pos=lines[j].geometry.attributes.position;
    for(let i=0;i<=120;i++){
      const p=a.at(a.time*i/120);pos.setXYZ(i,p.x,p.y,p.z);
    }
    pos.needsUpdate=true;
  }
  function resize(){
    const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;
    r.setPixelRatio(calm.ratio(w,h));r.setSize(w,h,false);
    cam.aspect=w/h;cam.updateProjectionMatrix();
  }
  resize();
  g.silhouette.update(home,0);
  const sound=ear(),events:string[]=[];
  const take=new URLSearchParams(location.search).has('take');
  let turn=0,t=0,age=0,power=0,side=0,wind=.44;
  let held=false,fast=false,paused=false,audio=false,automatic=false;
  let startX=0,startY=0,keyboard=false,active=-1,heldTime=0;
  let shot:Toss|null=null;
  function hit(k:'sleeve'|'thud'|'pass'){sound.hit(k);if(take)events.push(k);}
  function listen(){
    sound.update(wind);sound.enable(audio&&!paused&&!document.hidden);
    audioButton.innerHTML=speaker(audio);audioButton.setAttribute('aria-pressed',String(audio));
  }
  function pause(v:boolean,info=false){
    paused=v;held=false;active=-1;keyboard=false;fast=false;
    pauseButton.innerHTML=v?playMark:pauseMark;
    pauseButton.setAttribute('aria-label',v?'Продолжить':'Пауза');
    panel.hidden=!v;
    if(v){
      panel.innerHTML='<h2>'+(info?'Что я вижу':'Пауза')+'</h2>'+
        (info?'<p>В руке яблоко. Потяни к себе и отпусти.</p><p>С клавиатуры держи пробел и отпусти.</p><p>Сад — реконструкция.</p><a href="?all&study=garden#nyuton">Опыты и тетрадь</a>':'')+
        '<div><button>Продолжить</button><button>Повторить бросок</button><a href="./">Выйти</a></div>';
      const [go,replay]=panel.querySelectorAll('button');
      go.onclick=()=>pause(false);replay.onclick=()=>{reset(turn);pause(false);};
    }
    listen();calm.wake();
  }
  pauseButton.onclick=()=>pause(!paused);
  infoButton.onclick=()=>pause(true,true);
  audioButton.onclick=()=>{audio=!audio;listen();};
  function reset(next:number){
    turn=next;age=power=side=0;held=false;shot=null;active=-1;automatic=false;
  }
  function down(key:boolean){
    if(paused||held)return;
    if(shot)reset(turn);
    held=true;heldTime=0;keyboard=key;power=side=0;automatic=false;
  }
  function release(){
    if(!held||paused)return;
    held=keyboard=false;active=-1;age=0;
    shot=toss(turn,power,side);trace(turn,shot);
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||paused)return;
    canvas.setPointerCapture(e.pointerId);down(false);
    active=e.pointerId;startY=e.clientY;startX=e.clientX;
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==active||!held)return;
    side=clamp((e.clientX-startX)/(.27*canvas.clientWidth),-1,1);
    power=clamp(Math.hypot(e.clientY-startY,(e.clientX-startX)*.52)/(.26*canvas.clientHeight));
  };
  canvas.onpointerup=e=>{if(e.pointerId===active)release();};
  canvas.onpointercancel=()=>{held=false;active=-1;power=side=0;};
  const keys=new Set<string>();
  const actions=['Space','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  addEventListener('keydown',e=>{
    if(e.code==='Escape'&&!e.repeat){pause(!paused);return;}
    if(paused||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Shift')fast=true;
    if(!actions.includes(e.code))return;
    e.preventDefault();if(e.repeat)return;
    keys.add(e.code);down(true);
  },how);
  addEventListener('keyup',e=>{
    if(e.key==='Shift')fast=false;
    keys.delete(e.code);
    if(keyboard&&!keys.size)release();
  },how);
  addEventListener('blur',()=>{keys.clear();held=fast=keyboard=false;active=-1;},how);
  document.addEventListener('visibilitychange',listen,how);
  addEventListener('resize',resize,how);
  function advance(dt:number){
    if(paused)return;
    t+=dt;
    const before=age;age+=dt;
    if(held){
      heldTime+=dt;
      if(keyboard){
        power=clamp(heldTime/1.26);
        const left=keys.has('KeyA')||keys.has('ArrowLeft'),right=keys.has('KeyD')||keys.has('ArrowRight');
        side=clamp(side+dt*(+right-+left),-1,1);
      }
    }else if(!shot&&age>32){
      automatic=true;power=.8*smoothstep(32,33.45,age);
      if(age>=33.6){held=true;release();}
    }else if(shot){
      if(before<swing&&age>=swing)hit('sleeve');
      const impact=swing+shot.time*shot.slow;
      if(before<impact&&age>=impact)hit('thud');
      if(age>swing+shot.length)reset((turn+1)%3);
    }
  }
  function draw(){
    l.time.value=t;
    cam.position.copy(home);cam.rotation.set(pitch,0,0);cam.fov=49;
    const flight=age-swing,airborne=!!shot&&flight>=0;
    const rise=smoother((shot?1:clamp(age/.68)));
    hand.aim(t,cam.aspect,power,side,shot?age/swing:0,t<age+.001?1:rise);
    pivot.visible=!airborne||flight<.6;fruit.visible=true;
    contact.visible=false;
    let back=0;
    if(shot&&airborne){
      const sec=flight/shot.slow;
      const p=shot.at(sec);
      back=smoother(clamp((flight-shot.length+1.82)/1.82));
      cam.position.copy(shot.eye(sec)).lerp(home,back);
      cam.position.y+=Math.sin(Math.PI*back)*Math.min(9,shot.range*.23);
      const out=cam.quaternion.clone();
      cam.lookAt(p);
      cam.quaternion.slerp(out,1-smoothstep(0,.49,flight)*(1-back));
      cam.fov=49-14*smoothstep(.0,1.1,flight)*(1-back);
      fruit.position.copy(p);
      fruit.rotation.x+=shot.angle(sec);fruit.rotation.y+=Math.min(sec,shot.time)*1.3;
      if(pivot.visible)handRelease(flight);
      contact.visible=shot.range<24&&p.y<1.5;
      contact.position.set(p.x-p.y*.35,.012,p.z);
      contact.scale.set(.11+.03*p.y,.057+.018*p.y,1);
      contact.material.opacity=.71*(1-smoothstep(.035,1.8,p.y));
    }
    if(!airborne||pivot.visible){
      pivot.position.applyQuaternion(cam.quaternion).add(cam.position);
      pivot.quaternion.copy(cam.quaternion);
      if(!airborne){
        fruit.position.applyQuaternion(cam.quaternion).add(cam.position);
        fruit.quaternion.premultiply(cam.quaternion);
      }
    }
    for(let j=0;j<lines.length;j++){
      const arc=lines[j],current=j===turn&&airborne&&shot;
      arc.visible=j<turn||!!current;
      arc.geometry.setDrawRange(0,current?Math.min(121,Math.floor(flight/current.slow/current.time*120)):121);
      arc.material.opacity=current?.58*(1-smoothstep(.62,.97,flight/current.slow/current.time))+.63*back:.52;
    }
    tip.hidden=held||!!shot||turn!==0||automatic;
    set(line,shot||held?'':turn===1?'А за ограду?':turn===2?'Теперь за поле.':'');
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    r.info.reset();r.clear();r.render(s,cam);
  }
  function handRelease(dt:number){
    const position=fruit.position.clone(),q=fruit.quaternion.clone();
    const a=smoothstep(.02,.55,dt);
    hand.move(t,new V(.035+.16*a,.011+.034*Math.sin(a*5)-.47*a,-.448-.08*a),.53+.47*smoothstep(0,.18,dt),.26-.23*a);
    fruit.position.copy(position);fruit.quaternion.copy(q);
  }
  function frame(dt:number){
    while(dt>0){const h=Math.min(dt,1/60);advance(h);dt-=h;}
    draw();
    if(take)return {t,turn,age,power,side,wind,events:events.splice(0),...r.info.render};
  }
  await r.compileAsync(s,cam);await linked(r);
  frame(0);
  if(take)Object.assign(window,{__newton:{frame}});
  else r.setAnimationLoop(now=>{
    const dt=calm.begin(now);if(dt===null)return;
    if(paused){calm.rest();return;}
    frame(dt*(fast?2:1));calm.end();
  });
  addEventListener('pagehide',e=>{
    if(e.persisted)return;
    r.setAnimationLoop(null);calm.dispose();signal.abort();sound.enable(false);r.dispose();
  },how);
}
