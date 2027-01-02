import { card, cellOf } from '../znat/card';
import { chlor } from '../znat/chlor';
import { sol } from '../znat/sol';
import type { Thing } from '../znat/thing';
import { svyaz } from '../znat/svyaz';
import { Bond } from './bond';
import { readout } from './labels';
import { stage } from './stage';
import { Bench, pose, ramp, type Focus } from './reaction';
import { sound, type Cue, type SoundEvent } from './sound';
import './salt.css';

const cube = '<span class="zn-cell salt-cube"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 12 20 4 35 12 35 29 20 37 5 29Z M5 12 20 20 35 12 M20 20V37"/></svg></span>';
const down = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v17m-6-6 6 6 6-6"/></svg>';
const again = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8.5 8.5 0 1 1 1 7 M4 4v6h6"/></svg>';

export async function salt(host: HTMLElement) {
  const root = document.createElement('section');
  root.className = 'salt';
  root.setAttribute('aria-label','Как рождается соль. Реконструкция опыта');
  root.innerHTML = `
    <header>
      <button class="s-pause" aria-label="Пауза"><svg viewBox="0 0 20 20"><path d="M7 4v12M13 4v12"/></svg></button>
      <span class="s-caption">Реконструкция опыта</span>
      <button class="s-bond" hidden>Ионная связь</button>
      <button class="s-audio" aria-label="Звук" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path class="s-mute" d="m16 9 6 6m0-6-6 6"/><path class="s-on" d="M16 8q4 4 0 8M19 5q7 7 0 14"/></svg><span>Звук</span></button>
      <button class="s-restart" aria-label="Сначала">${again}<span>Сначала</span></button>
    </header>
    <span class="s-scale">Увеличено</span>
    <p class="s-guide" aria-live="polite" hidden></p>
    <button class="s-repeat" hidden>Внутрь ещё раз</button>
    <nav aria-label="Вещества">
      <button class="s-cl" aria-label="Хлор. Нужно знать">${cellOf(chlor)}</button>
      <button class="s-salt" aria-label="Поваренная соль. Нужно знать" hidden>${cube}</button>
    </nav>
    <div class="s-act" aria-live="polite"><button class="s-next"></button><p></p></div>
    <footer>Дома не повторяй: этот опыт делает учитель под вытяжкой</footer>
    <dialog><h2>Пауза</h2><p>Хлор ядовит. Натрий едок. Продукт опыта пробовать нельзя.</p>
      <p class="s-help"></p>
      <div class="s-actions"><button class="s-resume">Продолжить</button><button class="s-reenter" hidden>К атомам</button><button class="s-again">Сначала</button><button class="s-exit">Выйти</button></div></dialog>`;
  host.append(root);
  const events = new AbortController(), {signal} = events;
  const capture = new URLSearchParams(location.search).get('capture') === '1';
  const room = await stage(root, signal, capture ? 1 : 0);
  const $ = <T extends HTMLElement=HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const next = $<HTMLButtonElement>('.s-next'), line = $('.s-act p'), dialog = $<HTMLDialogElement>('dialog');
  const ears = sound(), cues: SoundEvent[] = [];
  let bench = new Bench(), lived = 0, ended = false, touched = 0, muted = false;
  let aside = 0, preview = 0, focus: Focus | undefined, held = -1, message = '';
  let shown: Thing = chlor,bond:Bond|undefined;
  const marks=readout(root);
  const guide=$('.s-guide'), about=$('.s-bond'), repeat=$('.s-repeat'), caption=$('.s-caption');
  function listen(on: boolean) {
    muted = !on;
    ears.enable(on);
    $('.s-audio').setAttribute('aria-pressed',String(on));
  }
  function cue(name: Cue) {
    cues.push({at:lived,cue:name});
    ears.play(name);
  }
  function start() {
    if (!muted && !ears.on) listen(true);
    room.wake();
    touched++;
  }
  function finish(done: boolean) {
    if (ended) return;
    ended = true;
    const detail = {v:1,id:'sol',done,sec:Math.round(lived),data:{kasaniy:touched}};
    dispatchEvent(new CustomEvent('urok-konec',{detail}));
    if (parent!==window) parent.postMessage({type:'urok-konec',detail},location.origin);
  }
  const facts = card(root,{
    open() { root.classList.add('reading'); ears.pause(true); room.wake(); },
    close() { root.classList.remove('reading'); preview=0; focus=undefined; ears.pause(document.hidden); room.wake(); }
  });
  function show(t: Thing) {
    if (dialog.open) return;
    preview=0; focus=undefined;
    shown=t;
    // The sodium lesson is available behind ?all only. Keep unpublished
    // addresses out of the common graph, resolve the local door here.
    const local = t.more.map(c => c.to?.id==='shchelochnye' ? {...c,to:{...c.to,hash:'shchelochnye'}} : c);
    facts.show({...t,more:local}, $(t===chlor?'.s-cl':t===sol?'.s-salt':'.s-bond'));
    decorate();
  }
  function decorate() {
    const box = facts.box;
    if (box.dataset.layer==='must') {
      if (shown===sol) box.querySelector('.zn-head')!.insertAdjacentHTML('afterbegin',cube);
      const formula = box.querySelector('.zn-formula b')!;
      formula.replaceChildren();
      for (const token of shown.must.formula!.text.split(/(NaCl|Cl₂|Na)/)) {
        if (!['NaCl','Cl₂','Na'].includes(token)) {formula.append(token); continue;}
        const b=document.createElement('button');
        b.textContent=token;
        b.setAttribute('aria-label','Показать '+token);
        b.onclick=()=>{focus=token as Focus;preview=2.7;room.wake();};
        formula.append(b);
      }
    } else {
      const chapters = box.querySelectorAll('.zn-body section');
      shown.more.forEach((c,i)=>{
        if (!c.to || c.to.id==='shchelochnye') return;
        const here=['sol','chlor'].includes(c.to.id);
        const jump=document.createElement(here?'button':'p');
        jump.className='s-link';
        jump.textContent=c.to.name+' · '+c.to.why;
        if (here) jump.onclick=()=>show(c.to!.id==='sol'?sol:chlor);
        chapters[i].append(jump);
      });
    }
  }
  const back = new MutationObserver(()=>{
    if (facts.shown && facts.box.dataset.layer==='must' && !facts.box.querySelector('.zn-formula button')) decorate();
  });
  back.observe(facts.box,{childList:true});
  facts.box.addEventListener('click', e=>{
    if ((e.target as Element).closest('.zn-more,.zn-back')) decorate();
  },{signal});


  function words() {
    const p=bench.phase;
    const inside=!!bond?.inside;
    const complete=bond?.phase==='back';
    about.hidden=!bond;
    repeat.hidden=!complete;
    guide.hidden=!inside||!bond?.hint;
    const hint=bond?.hint??'';
    if(guide.textContent!==hint)guide.textContent=hint;
    const name=inside?'Модель':'Реконструкция опыта';
    if(caption.textContent!==name)caption.textContent=name;
    root.classList.toggle('in-model',inside);
    root.classList.toggle('after-model',complete);
    const phase=bond?.phase??p;
    if(root.dataset.phase!==phase)root.dataset.phase=phase;
    const txt=p==='guard'?'Опусти защитное стекло':p==='lower'?'Опусти ложечку':inside?'':p==='done'?(complete?'Почему кубик?':'Внутрь кристалла'):'';
    const sub=p==='guard' || p==='lower'?'Хлор ядовит. Натрий едок.':p==='done'?(complete?'Ионы чередуются по трём осям.':'Коснись крупной грани') :'';
    $('.s-salt').hidden=bench.elapsed<1.05;
    if(message===txt) return;
    message=txt;
    root.classList.toggle('is-done',p==='done');
    next.innerHTML=(p==='guard'||p==='lower'?down:'')+txt;
    next.hidden=!txt;
    line.textContent=sub;
    $('.s-act').hidden=!txt;
  }
  function enter() {
    bond=new Bond(cue);
    bond.resize(root.clientWidth,root.clientHeight);
    held=-1;
    words();room.wake();
  }
  about.onclick=()=>show(svyaz);
  repeat.onclick=enter;
  function go(){
    if(facts.shown || dialog.open) return;
    if(bond?.inside){start();bond.key();return;}
    if(bench.phase==='done') {if(bond)show(svyaz);else {start();enter();}return;}
    start();
    bench.release(bench.phase==='guard',true);
  }
  function restart() {
    facts.hide();
    if(dialog.open) dialog.close();
    bond=undefined;bench=new Bench(); lived=0; ended=false; touched=0; cues.length=0; held=-1;
    words(); room.wake();
  }
  $('.s-cl').onclick=()=>show(chlor);
  $('.s-salt').onclick=()=>show(sol);
  $('.s-restart').onclick=restart;
  $('.s-audio').onclick=()=>listen(!ears.on);
  $('.s-pause').onclick=()=>{
    $('.s-reenter').hidden=!bond;
    $('.s-help').textContent=(bond?'Веди электрон к хлору. Решётку можно поворачивать пальцем.':'Веди вниз пальцем или мышью.')+' С клавиатуры нажимай пробел.';
    dialog.showModal();ears.pause(true);
  };
  $('.s-reenter').onclick=()=>{dialog.close();enter();};
  $('.s-again').onclick=restart;
  $('.s-resume').onclick=()=>dialog.close();
  $('.s-exit').onclick=()=>{if(parent!==window){ended=false;finish(false);}else location.assign(location.pathname+'?all#8-klass');};
  dialog.addEventListener('close',()=>{ears.pause(false);room.wake();},{signal});
  next.onclick=go;
  const canvas=room.canvas;
  const at=(e:PointerEvent)=>bond!.toWorld(e.clientX,e.clientY,root.clientWidth,root.clientHeight);
  let x=0,y=0,last=0,guard=false,moved=false;
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || dialog.open) return;
    if(facts.shown){facts.hide();return;}
    start();
    x=e.clientX; last=y=e.clientY; moved=false; held=e.pointerId;
    canvas.setPointerCapture(held);
    if(bond?.inside){
      bond.down(at(e),50*bond.half/root.clientHeight);return;
    }
    const point=room.target();
    guard=bench.phase==='guard' && Math.hypot(point.x-x,point.y-y)>Math.max(32,root.clientHeight*.078);
    bench.hold();
  },{signal});
  canvas.addEventListener('pointermove',e=>{
    if(held!==e.pointerId || facts.shown) return;
    if(Math.hypot(x-e.clientX,y-e.clientY)>7) moved=true;
    if(!moved) return;
    if(bond?.inside){bond.move(at(e));return;}
    bench.drag((e.clientY-last)/(root.clientHeight*(guard?.32:.44)),guard);
    last=e.clientY;
  },{signal});
  function up(e:PointerEvent) {
    if(held!==e.pointerId) return;
    held=-1;
    const tap=!moved && e.type==='pointerup';
    if(bond?.inside){bond.up(at(e),e.type!=='pointerup');return;}
    if(tap && bench.phase==='done') {
      if(!bond&&Math.hypot(x-root.clientWidth/2,y-root.clientHeight/2)<Math.min(root.clientWidth*.45,root.clientHeight*.33))enter();
      else show(sol);
      return;
    }
    if(tap && Math.abs(x/root.clientWidth-.5)<.21 && y>root.clientHeight*.38 && y<root.clientHeight*.85) {
      show(bench.elapsed>1.05?sol:chlor);
      return;
    }
    bench.release(guard,tap);
  }
  canvas.addEventListener('pointerup',up,{signal});
  canvas.addEventListener('pointercancel',up,{signal});
  window.addEventListener('keydown',e=>{
    if(dialog.open || facts.shown || e.repeat) return;
    if(e.code==='Escape') $('.s-pause').click();
    if(e.code==='Space' && (!(e.target instanceof HTMLButtonElement)||e.target===next)){e.preventDefault();go();}
  },{signal});
  document.addEventListener('visibilitychange',()=>ears.pause(document.hidden||facts.shown||dialog.open),{signal});

  let shieldWas=false,burning=false;
  function tick(dt:number) {
    if(dialog.open) return;
    if(!facts.shown) {
      lived+=dt;
      if(bond?.inside)bond.tick(dt);else bench.step(dt);
      if(bench.shield===1&&!shieldWas) cue('glass');
      if(bench.spoon===1&&!burning) {cue('click');cue('hiss');}
      shieldWas=bench.shield===1; burning=bench.spoon===1;
      if(bond?.phase==='back') finish(true);
      words();
    }
    aside=Math.min(1,Math.max(0,aside+dt*(facts.shown?1:-1)/.44));
    const amount=ramp(0,.55,preview)*ramp(0,.55,2.7-preview);
    const m=pose(bench,focus,amount);
    if(preview>0){m.time+=2.7-preview;preview=Math.max(0,preview-dt);}
    room.draw(m,ramp(0,1,aside),bond);
    marks(bond);
    if(facts.shown && aside===1 && preview===0 && !amount) room.rest();
  }
  words();
  root.dataset.ready='true';
  if(capture) {
    Object.assign(window,{__salt:{tick,cues,room,get bench(){return bench;},get bond(){return bond;},facts}});
  } else {
    room.renderer.setAnimationLoop(now=>{
      const dt=room.begin(now);
      if(dt===null || dialog.open) return;
      tick(Math.min(dt,.08)); room.end();
    });
  }
  host.addEventListener('release',()=>{
    room.renderer.setAnimationLoop(null);
    back.disconnect(); events.abort(); facts.dispose(); ears.close();
  },{once:true});
}
