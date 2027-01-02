import { sound } from '../alkali/sound';
import { card } from '../znat/card';
import { alkali } from '../znat/alkali';
import { family, stage } from './stage';
import { canPredict, prediction, type Signal } from './trial';
import { layout, pauseIcon, playIcon } from './view';
import { spacing } from './water';
import './style.css';
import './activity.css';

export async function trio(host: HTMLElement) {
  const ctrl = new AbortController(), {signal} = ctrl;
  const root = document.createElement('main');
  root.className='tri';
  root.setAttribute('aria-label','Три щелочных металла');
  root.innerHTML=layout;
  host.replaceChildren(root);
  const $ = <E extends HTMLElement=HTMLElement>(s:string) => root.querySelector<E>(s)!;
  const cells=Array.from(root.querySelectorAll<HTMLButtonElement>('.tr-cell'));
  const capture = new URLSearchParams(location.search).has('capture');
  const t=await stage(root, signal, capture);
  const {canvas,calm,dishes}=t, trials=dishes.map(d=>d.trial);
  const ears=sound(), cues:Signal[]=[];
  let time=0, pan=-1, to=-1, paused=false, asking=false, wrong=false, solved=false;
  let reveal=-1, rise=0, spring=0, echo=0;
  const wake=()=>calm?.wake();
  const facts=card(root,{
    open:()=>{root.classList.add('tr-reading');ears.pause(true);},
    close:()=>{root.classList.remove('tr-reading');ears.pause(paused);wake();},
  });
  const pause=<HTMLButtonElement>$('.tr-pause');
  const note=$('.tr-instruction');
  const thumb=$('.tr-thumb');
  const setSound=(on:boolean)=>{
    $('.tr-sound').setAttribute('aria-pressed',String(on));
    void ears.start(on).then(()=>{if(paused||facts.shown)ears.pause(true);});
  };
  let soundChosen=false;
  $('.tr-sound').onclick=()=>{soundChosen=true;setSound(!ears.on);};
  const listen=()=>{ if(!soundChosen&&!capture){soundChosen=true;setSound(true);} };
  for(const [i,tr] of trials.entries()) tr.cue=(cue,loud=1)=>{
    const x=(i-1)*.073;
    ears.play(cue,loud,undefined,x*7);
    if(capture)cues.push({t:time,cue,loud,x});
  };
  function setPause(stop:boolean){
    paused=stop;
    pause.innerHTML=stop?playIcon:pauseIcon;
    pause.setAttribute('aria-label',stop?'Продолжить':'Пауза');
    ears.pause(stop);wake();
  }
  pause.onclick=()=>setPause(!paused);
  // The shared card rebuilds its footer on Back and Escape.
  let current=-1;
  const footer=new MutationObserver(()=>{
    const m=family[current], end=facts.box.querySelector('.zn-from');
    if(!m||!end||facts.box.querySelector('.tr-lesson'))return;
    const a=document.createElement('a');
    a.href=location.pathname+'?all#'+m.id;
    a.target='_blank';a.rel='noopener';a.className='tr-lesson';
    a.textContent='К опыту ↗';
    end.before(a);
  });
  footer.observe(facts.box,{childList:true});
  signal.addEventListener('abort',()=>footer.disconnect());
  function open(i:number,more=false) {
    if(facts.shown)return;
    const m=family[i], by=m?cells[i]:$('.tr-about');
    current=i;
    facts.show(m?.thing??alkali,by);
    if(more)facts.more();
    if(i>=3) {
      const body=facts.box.querySelector<HTMLElement>('.zn-body')!;
      body.scrollTop=body.scrollHeight;
    }
  }
  facts.box.addEventListener('click',(e)=>{
    const link=(e.target as HTMLElement).closest<HTMLAnchorElement>('a.zn-to');
    if(link){link.href=location.pathname+'?all'+link.hash;link.target='_blank';link.rel='noopener';}
  },{capture:true,signal});
  $('.tr-about').onclick=()=>open(-1);
  $('.tr-details').onclick=()=>open(-1,true);
  cells.forEach((b,i)=>{ b.onclick=()=> {
    if(i===3&&asking&&!solved){ thumb.focus();return; }
    open(i,i>=3);
  }; });

  function setRise(value:number){
    rise=Math.min(1.5,Math.max(-1.5,value));
    thumb.style.setProperty('--shift',String(-rise));
    // Keep both labels legible as the flame crosses them.
    scale.style.setProperty('--reach',String(Math.min(1,Math.abs(rise)*1.75)));
    thumb.setAttribute('aria-valuenow',String(Math.sign(rise)));
  }
  function question(){
    $('.tr-ask').textContent=asking?'А рубидий?':'Какой самый бурный?';
    note.textContent=wrong?'Посмотри на три чаши. Как меняется реакция вниз по группе?':'Потяни огонёк выше или ниже калия.';
    $('.tr-guess').hidden=!asking||solved;
    $('.tr-answer').hidden=!solved;
    root.classList.toggle('tr-predict',asking&&!solved);
    root.classList.toggle('tr-solved',solved);
    root.classList.toggle('tr-miss',wrong);
  }
  function answer(value:number) {
    if(!asking||paused||facts.shown||solved||reveal>=0)return;
    const choice=prediction(value);
    if(choice==='higher') {
      reveal=0;spring=echo=0;wrong=false;setRise(1);root.classList.add('tr-correct');
      note.textContent='Рубидий отдал бы электрон легче калия.';
    } else {
      spring=.35;
      if(choice==='lower') { wrong=true;echo=2.25;question(); }
    }
    wake();
  }
  $('.tr-higher').onclick=()=>answer(1);
  $('.tr-lower').onclick=()=>{setRise(-1);answer(-1);};
  const unit=()=>cells[2].getBoundingClientRect().height;
  let drag:{id:number;start:number}|undefined;
  const scale=$('.tr-scale');
  scale.onpointerdown=e=>{
    if(paused||reveal>=0||!((e.target as Element).closest('.tr-thumb'))||drag)return;
    drag={id:e.pointerId,start:e.clientY};spring=0;
    thumb.setPointerCapture(e.pointerId);e.preventDefault();
  };
  thumb.onpointermove=e=>{if(drag?.id===e.pointerId)setRise((drag.start-e.clientY)/unit());};
  thumb.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const diff=(drag.start-e.clientY)/unit();
    drag=undefined;setRise(diff);answer(diff);
  };
  thumb.onpointercancel=()=>{drag=undefined;setRise(0);};
  thumb.onkeydown=e=>{
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();setRise(e.key==='ArrowUp'?1:-1);answer(rise);
    }
  };
  type Finger = { i:number; x:number; y:number; start:number; mode:'pick'|'pan'|'lower'; };
  const fingers=new Map<number,Finger>();
  function reset(all=false){
    fingers.clear();drag=undefined;setRise(0);spring=echo=0;
    pan=to=-1;
    for(const o of dishes){
      o.trial.reset();o.foam.clear();o.foam.step(0,()=>0);
    }
    asking=wrong=solved=false;reveal=-1;
    root.style.removeProperty('--prompt');
    root.classList.remove('tr-correct');setPause(false);question();wake();
    if(all) dropAll();
  }
  $('.tr-reset').onclick=$('.tr-again').onclick=()=>reset();
  function dropAll(){
    listen(); for(const tr of trials)tr.drop();
    wake();
  }
  const all=$('.tr-all');
  function together(){
    if(paused||facts.shown||all.hidden)return;
    if(asking&&wrong)reset(true);
    else if(!asking)dropAll();
  }
  // After a quick flick Chromium can suppress the next synthetic click.
  // Finish a tap on release inside the button. dropAll ignores active trials.
  let contact:PointerEvent|undefined;
  all.onpointerdown=e=>{if(e.isPrimary&&e.pointerType==='touch')contact=e;};
  all.onpointercancel=()=>{contact=undefined;};
  all.onpointerup=e=>{
    if(contact?.pointerId!==e.pointerId)return;
    const start=contact;contact=undefined;
    if(Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)>12)return;
    if(all.contains(document.elementFromPoint(e.clientX,e.clientY)))together();
  };
  all.onclick=together;
  canvas.onpointerdown=e=>{
    if(paused||facts.shown||solved||e.button!==0)return;
    const f=t.frame, at=(f.z+(e.clientX/root.clientWidth-.5)*f.x)/spacing;
    const i=Math.max(0,Math.min(2,Math.round(at)+1));
    if([...fingers.values()].some(p=>p.i===i))return;
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{i,x:e.clientX,y:e.clientY,start:pan,mode:'pick'});
    listen();wake();
  };
  canvas.onpointermove=e=>{
    const a=fingers.get(e.pointerId);
    if(!a||paused||facts.shown)return;
    const dx=e.clientX-a.x,dy=e.clientY-a.y;
    if(a.mode==='pick'&&Math.hypot(dx,dy)>6){
      a.mode=t.portrait()&&Math.abs(dx)>Math.abs(dy)?'pan':'lower';
      if(a.mode==='lower')trials[a.i].take();
    }
    if(a.mode==='pan'){
      pan=to=Math.max(-1,Math.min(1,a.start-dx*t.frame.x/(root.clientWidth*spacing)));
    }else if(a.mode==='lower'){
      const tr=trials[a.i], range=Math.max(40,root.clientHeight*.145);
      tr.move((dx*.38/root.clientWidth-tr.score.m.aim)/.16,(dy/range-tr.score.lower)/3.2);
    }
    wake();
  };
  function finish(e:PointerEvent,cancel=false){
    const a=fingers.get(e.pointerId);if(!a)return;
    fingers.delete(e.pointerId);
    const tr=trials[a.i];
    if(a.mode==='pan'){
      const dx=e.clientX-a.x;
      to=Math.max(-1,Math.min(1,Math.abs(dx)>.14*root.clientWidth?Math.round(a.start)-Math.sign(dx):Math.round(pan)));
    }else if(a.mode==='lower')tr.release(cancel||paused||facts.shown);
    else if(!cancel&&!paused&&!facts.shown){
      if(t.portrait()&&a.i!==Math.round(pan)+1)to=a.i-1;
      else if(tr.ready)tr.drop();
      else open(a.i);
    }
    wake();
  }
  canvas.onpointerup=e=>finish(e);canvas.onpointercancel=e=>finish(e,true);
  addEventListener('keydown',e=>{
    if(facts.shown||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(e.key==='Escape'){setPause(!paused);return;}
    if(paused||solved)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      to=Math.max(-1,Math.min(1,Math.round(to)+(e.key==='ArrowRight'?1:-1)));
    }
    if(['1','2','3'].includes(e.key)){listen();to=Number(e.key)-2;trials[to+1].drop();}
    if(e.code==='Space'&&!(e.target as Element).closest('a,button')){
      e.preventDefault();listen();if(t.portrait())trials[Math.round(to)+1].drop();else dropAll();
    }
    wake();
  },{signal});
  function update(dt:number){
    if(!asking && canPredict(trials)){asking=true;question();}
    if(reveal>=0&&!solved){
      reveal+=dt;
      // Dim the prompt and its shading together before unveiling the atoms.
      const fade=Math.min(1,Math.max(0,(1.25-reveal)/.32));
      root.style.setProperty('--prompt',String(fade*fade*(3-2*fade)));
      if(reveal>=1.25){solved=true;question();}
    }
    if(spring>0){spring=Math.max(0,spring-dt);setRise(spring>0?rise*Math.exp(-12*dt):0);}
    echo=Math.max(0,echo-dt);
    cells.forEach((cell,i)=>{
      cell.classList.toggle('tr-warm',!!trials[i]?.seen||i===3&&asking);
      cell.classList.toggle('tr-lit',i===3&&asking&&reveal<0||echo>0&&i===Math.floor((2.25-echo)/.75)||reveal>=0&&i<=3&&reveal>=i*.265);
    });
    const ready=trials.filter(d=>d.ready).length;
    $('.tr-all').hidden=paused||(!ready&&!(asking&&wrong))||solved;
    const label=$('.tr-all span');
    const action=asking?'Сравнить ещё':ready===3?'Все сразу':ready===1?'Опустить последний':'Остальные вместе';
    if(label.textContent!==action)label.textContent=action;
    $('.tr-hint').hidden=ready!==3||trials.some(d=>d.held);
    $('.tr-swipe').hidden=asking||solved;
  }
  let heat=0, x=0;
  function tick(dt:number,render=true){
    if(!paused&&!facts.shown&&!solved){
      time+=dt;
      pan+=(to-pan)*(1-Math.exp(-dt*13));
      if(Math.abs(to-pan)<.0003)pan=to;
      let total=0, balance=0;
      for(const [i,o] of dishes.entries()){
        const tr=o.trial;
        if(!tr.quiet){
          tr.advance(dt);
          if(tr.held||!tr.ready)o.foam.step(dt,(a,b)=>tr.world.pool.height(a,b));
        }
        total+=tr.score.heat;balance+=tr.score.heat*(i-1);
      }
      heat=Math.min(1.05,total*.73);x=.08*balance/Math.max(total,.1);
      update(dt);
      if(solved)heat=0;
      ears.follow(heat,x);
    }
    if(render)t.draw(time,pan);
    return {heat:[heat,x],time,pan,asking,solved,wrong,phases:trials.map(d=>d.score.phase)};
  }
  tick(0);root.classList.add('tr-ready');
  addEventListener('pagehide',e=>{
    if(e.persisted)return;
    ctrl.abort();facts.dispose();t.dispose();ears.close();
  },{signal});
  if(capture){
    Object.assign(window,{__trio:{...t,tick,cues,trials,facts}});
    return;
  }
  function frame(now:number){
    if(signal.aborted)return;
    requestAnimationFrame(frame);
    const dt=calm!.begin(now);
    if(dt===null)return;
    tick(Math.min(.05,dt));calm!.end();
    if(paused||facts.shown||solved)calm!.rest();
  }
  requestAnimationFrame(frame);
}
