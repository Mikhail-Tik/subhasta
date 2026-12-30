import * as T from 'three';
import { clamp } from '../core/math';
import { Calm, CALM_PIXELS_4X } from '../field3d/shared/calm';
import { ear } from './ear';
import { stage } from './stage';
import { plot } from './chart';
import { directions, type Direction } from './cargo';
import { chartView, releaseView, replay, steering, pushShip, flying, wide, switchView, turnAround, idleDelay, initial, awake, hold, letGo, tick, revisit, waiting, duration, seek, holdTime, type Impact } from './journey';
import { stepName } from './path';
import { lesson, place, words } from './cues';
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
    <div class="ny-tip"><svg viewBox="0 0 87 100"><circle cx="74" cy="14" r="7"/><path d="M74 29Q80 68 46 82M52 68L43 83L61 89"/></svg><span>Потяни к себе<br>и отпусти</span></div>
    <button class="ny-orbit" aria-label="Весь путь" title="Удерживай при открытии, чтобы смотреть дольше" hidden>${svg('M13 5A7 7 0 1 0 19 11 M6 11Q-4 21 10 15T22 6Q21 4 17 5 M18 5a1 1 0 1 0 2 0a1 1 0 1 0-2 0')}</button>
    <button class="ny-turn" aria-label="Обернуться" hidden><svg viewBox="0 0 116 39"><path d="M15 7C-20 36 134 36 101 7 M87 10L101 6L105 20"/></svg></button>
    <button class="ny-loupe" hidden aria-label="Приблизить Луну">${svg('M14 14L21 21 M16 9A7 7 0 1 0 2 9A7 7 0 1 0 16 9 M6 9H12 M9 6V12')}</button>
    <div class="ny-memory" hidden><span>Прошлый замах</span></div>
    <div class="ny-course" hidden>
      <span aria-label="Направление движения">Полёт ⟶</span>
      <button data-d="back" aria-label="Назад" title="Назад">${svg('M22 12H2L9 5M2 12L9 19')}</button>
      <button data-d="down" aria-label="Вниз" title="Вниз">${svg('M12 2V22L5 15M12 22L19 15')}</button>
      <button data-d="ahead" aria-label="Вперёд" title="Вперёд">${svg('M2 12H22L15 5M22 12L15 19')}</button>
    </div>
    <footer aria-live="polite"></footer><aside hidden></aside>`;
  host.replaceChildren(root);
  const $=(k:string)=>root.querySelector<HTMLElement>(k)!;
  const [pauseButton,audioButton,infoButton]=root.querySelectorAll('button'),tip=$('.ny-tip'),line=$('footer'),panel=$('aside');
  const map=$('.ny-orbit'),turn=$('.ny-turn'),memory=$('.ny-memory');
  const loupe=$('.ny-loupe');
  const controls=$('.ny-course'),plotter=plot(),choices=controls.querySelectorAll('button');
  root.insertBefore(plotter.svg,controls);
  let steeringNow=false,choice:Direction|null=null,elapsed=0;
  const signal=new AbortController(),how={signal:signal.signal};
  const r=new T.WebGLRenderer({antialias:true}),canvas=r.domElement;
  r.autoClear=false;r.info.autoReset=false;root.prepend(canvas);
  const calm=new Calm(r.getContext() as WebGL2RenderingContext,{pixels:CALM_PIXELS_4X,resize,...how});
  const sound=ear(),events:string[]=[],take=new URLSearchParams(location.search).has('take');
  const u=initial(),keys=new Set<string>();
  const saved=history.state?.throwState;
  const where=$('header b'),when=$('header small');
  const shade=document.createElement('div');shade.className='ny-night';root.prepend(shade);
  const arrow=document.createElementNS('http://www.w3.org/2000/svg','svg');arrow.classList.add('ny-arrow');
  root.insertBefore(arrow,panel);
  const pin=document.createElement('div');
  pin.className='ny-catch';pin.hidden=true;root.append(pin);
  let wind=.44,paused=false,audio=false,fast=false,ready=false,dirty=false,preview=false,dormant=false,wakeAt=0;
  let spinning=false,fromHeading=0;
  let active=-1,x0=0,y0=0,keyboard=false,looking=false,x=0,y=0;
  let eye={x:0,y:0,wind,height:0};
  const space=stage(r);
  function resize(){
    const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;
    r.setPixelRatio(calm.ratio(w,h));r.setSize(w,h,false);
    space.resize(w/h);dirty=false;
  }
  // A back navigation may recreate the document instead of restoring it from
  // cache. In that case the first interactive frame must be the saved one.
  if(saved){
    root.inert=true;tip.hidden=true;
    set(line,'Возвращаемся к броску…');
    resize();await space.ready();await space.load();ready=true;
    Object.assign(u,saved);
    audio=!!history.state?.throwAudio;
    history.replaceState({...history.state,throwState:undefined,throwAudio:undefined},'');
    root.inert=false;
  }
  function hit(k:Impact){sound.hit(k);if(take)events.push(k);}
  function listen(){
    sound.update(wind);sound.enable(audio&&!paused&&!document.hidden);
    audioButton.innerHTML=speaker(audio);audioButton.setAttribute('aria-pressed',String(audio));
  }
  function cancel(){
    if(steeringNow)u.dragX=u.dragY=0;
    releaseView(u);keys.clear();active=-1;steeringNow=false;choice=null;spinning=keyboard=fast=looking=false;
    if(u.held)u.held=false;
    // A catch requested on approach survives a pause, tab switch or guide.
  }
  function wake(){
    calm.wake();dormant=false;clearTimeout(wakeAt);
  }
  function input(){
    awake(u);wake();
  }
  function showArrow(){
    const left=(1+clamp(eye.x,-.91,.91))*.5*innerWidth,top=(1-clamp(eye.y,-.87,.87))*.5*innerHeight;
    const wide=innerWidth>700;
    // Keep the slider under the pointer. Change sides only if the subject
    // approaches the panel, not each time it crosses the centre line.
    if(!panel.querySelector('input:active')){
      const edge=panel.classList.contains('ny-right')?.59:.41;
      panel.classList.toggle('ny-right',wide&&left<innerWidth*edge);
      panel.classList.toggle('ny-above',!wide&&top>innerHeight*.53);
    }
    const start=panel.classList.contains('ny-right')?panel.offsetLeft:panel.offsetWidth;
    const from=wide?Math.min(innerHeight*.4,240):
      panel.classList.contains('ny-above')?panel.offsetHeight:panel.offsetTop;
    if(['turn','lost'].includes(u.stage)||Math.abs(eye.y)>1.06||Math.abs(eye.x)>1.06||u.stage==='miss'&&u.age<1){
      arrow.replaceChildren();return;
    }
    const path=wide?'M'+start+' '+from+' Q'+(left+start)*.5+' '+from+' '+left+' '+top:
      'M'+innerWidth*.5+' '+from+' L'+left+' '+top;
    arrow.innerHTML='<defs><marker id="ny-point" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto"><path d="M1 1L10 6L1 11"/></marker></defs><path d="'+path+'" marker-end="url(#ny-point)"/>';
  }
  function pause(v:boolean,info=false){
    root.classList.toggle('ny-paused',v);
    paused=v;preview=false;cancel();wake();
    pauseButton.innerHTML=v?playMark:pauseMark;pauseButton.setAttribute('aria-label',v?'Продолжить':'Пауза');
    panel.hidden=!v;arrow.replaceChildren();panel.classList.remove('ny-right','ny-above');
    if(v){
      const page=lesson(u);
      const max=duration(u);
      panel.innerHTML=`<button class="ny-close">Продолжить</button><h2>${info?'Что я вижу':'Пауза'}</h2>
      ${info?`<div class="ny-notes">${page.lines.map(s=>'<p>'+s+'</p>').join('')}</div>
      <details><summary>Почему так</summary><p>${page.why}</p>
      <p>Облака из космоса — по данным NOAA за 12 апреля 1961 года. Мелкие детали, свет, сад и рука — реконструкция.</p>
      <a href="${page.href}" target="_blank" rel="noopener">${page.source} ↗</a>${page.other?`<a href="${page.other}" target="_blank" rel="noopener">${page.otherLabel} ↗</a>`:''}</details>`:''}
      ${max?`<label>Вернуться к моменту<input aria-label="Вернуться к моменту" type="range" min="0" max="${max}" step=".01" value="${u.age}"></label>`:''}
      <details open><summary>Повторить</summary>${stepName.slice(0,u.completed+1).map((n,i)=>'<button data-step="'+i+'">'+n+'</button>').join('')}</details>
      ${u.attempts.length?`<details><summary>Мои броски · ${u.attempts.length}</summary>${u.attempts.map((a,n)=>
        '<button data-shot="'+n+'">'+(n+1)+' · '+(a.velocity<0?'сад':a.speed.toLocaleString('ru-RU',{maximumFractionDigits:4})+' км/с')+'</button>').reverse().join('')}</details>`:''}
      <details><summary>Как играть</summary>
      <p>Потяни и отпусти. Или держи пробел и отпусти. Голубой пунктир показывает, где ты отпустил яблоко в прошлый раз. Во время полёта веди мышью, чтобы оглядеться. Стрелки и WASD делают то же. В полёте нажми пробел, чтобы увидеть путь. Держи пробел или значок орбиты, если хочешь смотреть дольше. На обратном пути нажми пробел, чтобы обернуться, и ещё раз, чтобы поймать.</p>
      <p>За окном грузовик летит вправо. Толкни его мышью, нажми стрелку или держи пробел и отпусти на нужном направлении.</p>
      <p>Колесо или два пальца на трекпаде меняют момент полёта. Shift ускоряет вдвое. Esc ставит на паузу. Ещё раз — продолжить.</p></details>
      <details><summary>Опыты и тетрадь</summary>
      ${[['garden','Сад и Луна'],['hands','Две руки'],['hill','Гора Ньютона и скорости'],['orbit','От МКС до Луны'],['page','Тетрадь · 9 класс']].map(([q,n])=>'<a data-experiment href="?all&study='+q+'#nyuton">'+n+'</a>').join('')}
      <p>Вернуться сюда можно кнопкой «К броску».</p></details>
      <a href="./">Выйти</a>`;
      panel.scrollTop=0;
      const why=panel.querySelector('details');
      if(info&&why)why.ontoggle=()=>{
        if(why.open&&why.offsetTop+why.offsetHeight>panel.clientHeight)panel.scrollTop=why.offsetTop-9;
      };
      panel.querySelector('button')!.onclick=()=>pause(false);
      panel.querySelectorAll<HTMLButtonElement>('button[data-step]').forEach(btn=>btn.onclick=()=>{
        revisit(u,+btn.dataset.step!);pause(false);
      });
      panel.querySelectorAll<HTMLButtonElement>('button[data-shot]').forEach(btn=>btn.onclick=()=>{
        replay(u,+btn.dataset.shot!);pause(true);preview=true;
      });
      const dial=panel.querySelector('input');
      if(dial&&info)dial.onchange=()=>showArrow();
      if(dial)dial.oninput=()=>{
        seek(u,dial.valueAsNumber);
        preview=true;wake();
      };
      panel.querySelectorAll<HTMLAnchorElement>('a[data-experiment]').forEach(a=>a.onclick=()=>{
        history.replaceState({...history.state,throwState:{...u,held:false},throwAudio:audio},'');
      });
      if(info)showArrow();
    }else canvas.focus({preventScroll:true});
    listen();
  }
  canvas.tabIndex=-1;
  pauseButton.onclick=()=>{input();pause(!paused);};
  infoButton.onclick=()=>{input();pause(true,true);};
  audioButton.onclick=()=>{input();audio=!audio;listen();audioButton.blur();};
  map.onpointerdown=e=>{
    if(!paused&&e.isPrimary&&e.button===0){
      e.preventDefault();map.setPointerCapture(e.pointerId);
      input();switchView(u,true);
    }
  };
  map.onpointerup=map.onpointercancel=()=>releaseView(u);
  map.onclick=e=>{if(!paused&&!e.detail){input();switchView(u);map.blur();}};
  loupe.onclick=()=>{if(!paused){input();hold(u);loupe.blur();}};
  turn.onclick=()=>{if(!paused){input();turnAround(u);turn.blur();}};
  for(const btn of choices)btn.onclick=()=>{
    if(!paused){input();u.dragX=u.dragY=0;pushShip(u,btn.dataset.d as Direction);btn.blur();}
  };
  function down(key:boolean){
    input();
    if(steering(u)){
      u.dragX=u.dragY=0;steeringNow=true;choice=key?'down':null;elapsed=0;
    }else if(u.stage==='turn'&&!key){
      spinning=true;u.rotate=0;fromHeading=u.heading;
    }else if(u.stage==='cast'||u.stage==='station'||u.stage==='caught'){
      looking=true;x=u.lookX;y=u.lookY;
    }else hold(u);
    keyboard=key;
  }
  function release(){
    if(paused)return;
    if(steeringNow&&choice)pushShip(u,choice);
    else if(steeringNow)u.dragX=u.dragY=0;
    steeringNow=false;choice=null;
    if(spinning&&u.stage==='turn')turnAround(u,Math.sign(u.heading)||1);
    spinning=keyboard=looking=false;active=-1;
    letGo(u);wake();
  }
  function hitsFruit(e:PointerEvent){
    const rect=canvas.getBoundingClientRect();
    const dx=e.clientX-rect.left-(eye.x+1)*rect.width*.5;
    const dy=e.clientY-rect.top-(1-eye.y)*rect.height*.5;
    return Math.hypot(dx,dy)<=Math.max(36,rect.height*.14);
  }
  function beginPointer(e:PointerEvent){
    if(!e.isPrimary||e.button!==0||paused)return;
    if(u.stage==='catch'&&!hitsFruit(e)){
      input();u.armed=false;
      return;
    }
    canvas.setPointerCapture(e.pointerId);down(false);
    active=e.pointerId;x0=e.clientX;y0=e.clientY;
  }
  // A sweep can begin right on the arrow. Capture it on the canvas
  // before the cue disappears so a short sweep keeps moving the view.
  canvas.onpointerdown=beginPointer;
  turn.onpointerdown=beginPointer;
  canvas.onpointermove=e=>{
    if(paused)return;
    // The first pointer event on entering the window can have zero delta.
    if(u.auto||e.movementX||e.movementY)input();
    if(e.pointerId!==active)return;
    const dx=(e.clientX-x0)/(.25*canvas.clientWidth),dy=(e.clientY-y0)/(.287*canvas.clientHeight);
    if(steeringNow){
      const a=e.clientX-x0,b=e.clientY-y0;
      u.dragX=clamp(a/canvas.clientHeight,-.154,.154);u.dragY=clamp(b/canvas.clientHeight,-.034,.13);
      choice=Math.hypot(a,b)<16||-b>Math.abs(a)?null:b>Math.abs(a)?'down':a<0?'back':'ahead';
    }else if(spinning&&u.stage==='turn'){
      u.heading=clamp(fromHeading+dx,-1,1);
      if(Math.abs(u.heading)>.99)turnAround(u,Math.sign(u.heading));
    }else if(u.held){
      u.side=clamp(dx,-1,1);
      u.power=clamp(Math.hypot(dy,dx*.66),0,1.55);
    }else if(looking){
      u.lookX=clamp(x-dx,-1,1);u.lookY=clamp(y+dy,-1,1);
    }
  };
  canvas.onpointerup=e=>{
    if(e.pointerId!==active)return;
    if(u.stage==='aim'&&u.power<.018&&!hitsFruit(e)){cancel();return;}
    release();
  };
  canvas.onpointercancel=cancel;
  canvas.onwheel=e=>{
    if(paused)return;
    e.preventDefault();input();
    if(duration(u))seek(u,u.age+e.deltaY*.008);
    else if(u.stage==='aim'&&e.deltaY<0)revisit(u,Math.max(0,u.turn-1));
  };
  const actions=['Space','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  addEventListener('keydown',e=>{
    if(e.code==='Escape'&&!e.repeat){input();pause(!paused);return;}
    if(paused||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Shift'){fast=true;input();}
    if(!actions.includes(e.code)||e.target instanceof HTMLButtonElement)return;
    e.preventDefault();if(e.repeat)return;
    if(steering(u)&&e.code!=='Space'){
      input();
      u.dragX=u.dragY=0;pushShip(u,['KeyA','ArrowLeft'].includes(e.code)?'back':['KeyS','ArrowDown'].includes(e.code)?'down':'ahead');
      return;
    }
    if(e.code==='Space'&&flying(u)){input();switchView(u,true);return;}
    keys.add(e.code);if(!keyboard)down(true);
  },how);
  addEventListener('keyup',e=>{
    if(e.key==='Shift')fast=false;
    if(e.code==='Space')releaseView(u);
    keys.delete(e.code);if(keyboard&&!keys.size)release();
  },how);
  addEventListener('blur',cancel,how);
  addEventListener('resize',()=>{dirty=true;preview=paused;wake();},how);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)cancel();
    wake();listen();
  },how);
  function advance(dt:number){
    if(paused)return;
    if(keyboard){
      const k=(a:string,b:string)=>+(keys.has(a)||keys.has(b));
      const dx=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),dy=k('KeyW','ArrowUp')-k('KeyS','ArrowDown');
      if(steeringNow){
        elapsed+=dt;choice=directions[(1+Math.floor(elapsed/.92))%3];
      }else if(u.held){
        u.power=clamp((u.holding+.001)/holdTime,0,1.55);
        u.side=clamp(u.side+dt*dx,-1,1);
      }else if(looking){
        u.lookX=clamp(u.lookX-dt*dx,-1,1);u.lookY=clamp(u.lookY+dt*dy,-1,1);
      }
    }
    if(!ready&&u.stage==='cast'&&u.velocity>=0)return;
    if(!steeringNow)tick(u,dt,hit);
  }
  function frame(dt:number){
    if(!paused||preview){
      preview=false;
      if(dirty)resize();
      while(dt>0){const h=Math.min(dt,1/60);advance(h);dt-=h;}
      eye=space.draw(u);wind=eye.wind;sound.update(wind);
      const marker=plotter.draw(u,canvas.clientWidth/canvas.clientHeight);
      if(marker)Object.assign(eye,marker);
      controls.hidden=!steering(u)||chartView(u)>.05||u.stage==='cargo'&&u.age<.63;
      if(!controls.hidden){
        controls.classList.toggle('ny-burn',u.stage==='burn'&&!steeringNow&&(u.direction==='back'||u.age<duration(u)-.61));
        for(const btn of choices)btn.setAttribute('aria-pressed',String(choice===btn.dataset.d));
      }
      tip.hidden=u.held||u.auto||!((u.stage==='aim'&&u.turn===0)||(u.stage==='miss'&&u.age>2.8));
      pin.hidden=u.stage!=='catch'||u.age>2.4;
      if(!pin.hidden)pin.style.opacity=String(clamp(u.age*3)*clamp((2.4-u.age)*1.2));
      loupe.hidden=u.stage!=='end'||u.closer;
      turn.hidden=u.stage!=='turn'||u.rotate!==0||spinning;
      map.hidden=!flying(u);
      if(!map.hidden){
        map.classList.toggle('wide',wide(u)>.5);
        map.setAttribute('aria-label',wide(u)>.5?'К яблоку':'Весь путь');
      }
      memory.hidden=!(u.previousPull>0&&(u.stage==='aim'||u.stage==='miss')&&u.held);
      if(!memory.hidden){
        const d=.339-.061*u.previousPull,ratio=canvas.clientWidth/canvas.clientHeight;
        const pos=(.088+.036*u.previousPull+.025*u.previousSide)*clamp(ratio/1.43,.37,1);
        const k=50/Math.tan(49*Math.PI/360)/d;
        memory.style.left=(50+pos*k/ratio)+'%';memory.style.top=(50+(.033+.026*u.previousPull)*k)+'%';
        memory.style.width=(k*.080)+'vh';
        memory.style.setProperty('--reach',Math.max(5,8*ratio+k*(pos-.04))+'vh');
      }
      pin.style.left=(1+eye.x)*50+'%';pin.style.top=(1-eye.y)*50+'%';
      const [date,at]=place(u);
      set(where,at);set(when,date);set(line,words(u));
      line.classList.toggle('ny-short',u.stage==='catch'||u.stage==='caught'||u.stage==='aim'||u.stage==='miss'||u.stage==='cast'&&u.age<4.39);
      line.classList.toggle('ny-float',u.stage==='drift'||u.stage==='cabin'||u.stage==='station'&&u.age<4);
      line.classList.toggle('ny-evening',u.stage==='night'&&u.age<6.6);
      if(paused&&panel.querySelector('.ny-notes')){
        const page=lesson(u);
        $('.ny-notes').replaceChildren(...page.lines.map(text=>{
          const p=document.createElement('p');p.textContent=text;return p;
        }));
        const source=panel.querySelector('a')!;
        set($('details p'),page.why);
        source.href=page.href;set(source,page.source+' ↗');
        showArrow();
      }
      shade.style.opacity=u.stage==='night'?String(clamp(1-Math.abs(u.age-1.59)/1.47)):'0';
    }
    if(take)return {...u,paused,wind,events:events.splice(0),stats:{...r.info.render},px:canvas.width*canvas.height,eye};
  }
  resize();
  if(!saved){await space.ready();await space.load();ready=true;}
  frame(0);
  if(saved)pause(true);
  root.dataset.ready='1';
  if(!take)r.setAnimationLoop(now=>{
    if((paused&&!preview)||document.hidden||dormant){calm.rest();calm.begin(now);return;}
    const dt=calm.begin(now);if(dt===null)return;
    frame(dt*(fast?2:1));calm.end();
    if(paused)return;
    if(u.stage==='end'&&u.zoom===+u.closer||!steeringNow&&(waiting(u)||u.stage==='burn'&&u.age>=duration(u))&&(!u.held&&!u.auto&&(u.age>13||u.stage==='burn')&&!spinning&&!u.rotate)){
      dormant=true;calm.rest();
      if(u.stage!=='end')wakeAt=window.setTimeout(()=>{
        if(!document.hidden&&!paused){u.idle=idleDelay;wake();}
      },1000*Math.max(.01,idleDelay-u.idle));
    }
  });
  addEventListener('pagehide',e=>{
    if(e.persisted)return;
    r.setAnimationLoop(null);clearTimeout(wakeAt);calm.dispose();signal.abort();sound.enable(false);r.dispose();
  },how);
  wake();
  if(take)Object.assign(window,{__newton:{frame}});
}
