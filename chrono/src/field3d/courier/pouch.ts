import './pouch.css';
import type { Wardrobe } from './skins';
import type { Guide } from './guide';
import { route,position,roadPlace } from './waybill';
import { REAL } from '../../story/courier/report';
import { newspaper,reception } from './card';

type Viewer=ReturnType<typeof import('./pouchModel').closeUp>;
export function pouch(host:HTMLElement,canvas:HTMLCanvasElement,maps:Wardrobe['maps'],
  guide:()=>Guide,hold:(on:boolean)=>void,blocked:()=>boolean,gun:(done:()=>void)=>boolean,signal:AbortSignal){
  const toggle=document.createElement('button');
  toggle.className='cg-bag';
  toggle.title='Сумка гонца · B';
  toggle.setAttribute('aria-label','Сумка гонца');
  toggle.setAttribute('aria-haspopup','dialog');
  toggle.innerHTML=`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true">
    <path d="M6 9C8-1 24-1 26 9M4 9h24v16q0 3-3 3H7q-3 0-3-3ZM4 12l2 5 8 2m4 0 8-2 2-5"/>
    <rect x="14" y="16" width="4" height="7" rx="1.5"/></svg><span>Сумка</span>`;
  const panel=document.createElement('dialog');
  panel.className='cg-pouch';
  panel.setAttribute('aria-labelledby','cg-pouch-title');
  panel.innerHTML=`
    <header><span>27 августа (8 сентября) 1812 года</span><button class="cp-close" aria-label="Закрыть сумку">×</button></header>
    <div class="cp-body">
      <div class="cp-object"><canvas aria-hidden="true"></canvas><span>Потяни, чтобы повернуть</span></div>
      <article>
        <small>Реконструкция</small>
        <h2 id="cg-pouch-title"></h2>
        <p class="cp-copy" aria-live="polite"></p>
        <button class="cp-main"></button>
        <button class="cp-way">Путь до Можайска <i>›</i></button>
        <button class="cp-gun">В лагере · Ружьё <i>›</i></button>
      </article>
    </div>
    <section class="cp-route" hidden>
      <button class="cp-return">‹ К сумке</button>
      <h2>Путь до Можайска</h2>
      <small class="cp-current"></small>
      <p class="cp-next"></p>
      <nav aria-label="Места в пути"></nav>
      <p class="cp-place"></p>
      <small class="cp-source"></small>
      <small>Порядок мест в сцене условный. Расстояния и время в пути сокращены.</small>
    </section>
    <section class="cp-route cp-report" hidden>
      <button class="cp-return">‹ К сумке</button>
      <h2>Рапорт и газета</h2>
      <small class="cp-date"></small>
      <blockquote class="cp-extract"></blockquote>
      <small>М. И. Богданович. История Отечественной войны 1812 года. Т. 2, 1859, с. 229–230.</small>
      <p>Какие слова объясняют, почему ты ехал в одну сторону с колонной?</p>
      <details>
        <summary>Что пропустили при печати</summary>
        <blockquote>«…я взял намерение отступить 6 верст, что будет за Можайском»</blockquote>
        <small>М. И. Кутузов. Рапорт Александру I. В издании М. И. Богдановича, т. 2, 1859, с. 230.</small>
        <p>У Богдановича указано шесть вёрст, у Михайловского-Данилевского — десять (ч. 2, 1840, с. 254). Обе цифры относятся к замыслу Кутузова. Длину пути гонца до города по ним определить нельзя.</p>
        <p class="cp-reception"></p>
        <p class="cp-press"></p>
      </details>
    </section>`;
  host.append(toggle,panel);
  const pick=<N extends HTMLElement=HTMLElement>(css:string)=>panel.querySelector<N>(css)!;
  const view=pick<HTMLCanvasElement>('canvas'),main=pick<HTMLButtonElement>('.cp-main'),body=pick('.cp-body');
  const story=pick('.cp-route'),way=pick('nav'),turnBack=pick('.cp-return'),action=pick('.cp-way');
  const report=pick('.cp-report');
  const comparison=pick<HTMLDetailsElement>('.cp-report details');
  if(!window.frameElement&&location.hash==='#courier'){
    const lesson=document.createElement('a');
    lesson.href='#istoria/work/gazette/95';
    lesson.textContent='Сверить две версии в типографии →';
    lesson.className='cp-lesson';
    comparison.append(lesson);
  }
  comparison.ontoggle=()=>{
    if(!panel.open||report.hidden)return;
    if(!comparison.open){report.scrollTop=0;return}
    const title=pick('.cp-report summary');
    if(title.getBoundingClientRect().bottom+96>report.getBoundingClientRect().bottom)
      title.scrollIntoView({block:'start'});
  };
  pick('.cp-date').textContent=REAL.by.replace('Александру I','Александру I');
  pick('.cp-extract').textContent='«'+REAL.text+'…»';
  pick('.cp-reception').textContent=reception;
  pick('.cp-press').textContent=newspaper;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let viewer:Viewer|undefined, serial=0,af=0,last=0,angle=0,pitch=0,t=0,target=1;
  let active=false,delivered=false,focus:Element|null=null,failed=false;
  let final=false;
  function update(){
    const g=guide();
    if(final!==g.ended){
      final=g.ended;
      toggle.classList.toggle('cp-final',final);
      toggle.querySelector('span')!.textContent=final?'Рапорт и газета':'Сумка';
      toggle.setAttribute('aria-label',final?'Сумка после вручения. Рапорт и газета':'Сумка гонца');
    }
    toggle.hidden=blocked()||active||g.speaking||g.journey.watch.holding||
      (g.ending>0&&!g.ended)||g.journey.ride.water.holding;
    toggle.classList.toggle('cp-hint',g.turnHint||g.runHint);
  }
  function paint(now:number){
    af=0;
    if(!panel.open||body.hidden||!viewer)return;
    if(document.hidden)return;
    viewer.calm.wake();
    if(viewer.calm.begin(now)===null){af=requestAnimationFrame(paint);return}
    const step=reduced.matches?2:Math.min(.19,Math.max(0,(now-last)/1000))*1.22;
    last=now;
    t+=Math.min(step,Math.max(-step,target-t));
    viewer.render(t,angle,pitch,delivered);
    if(t!==target)af=requestAnimationFrame(paint);
    else viewer.calm.rest();
    view.dataset.pose=t===target?String(t):'moving';
  }
  function draw(){
    if(!af){last=performance.now();af=requestAnimationFrame(paint)}
  }
  const size=()=>{if(viewer&&panel.open&&!body.hidden){viewer.size();draw()}};
  document.addEventListener('visibilitychange',size,{signal});
  const layout=new ResizeObserver(size);layout.observe(view);
  function caption(){
    const title=pick('h2'),copy=pick('.cp-copy');
    title.textContent=delivered?'Пакет передан':target===2?'Донесение':'Сумка гонца';
    copy.textContent=delivered?'«…я взял намерение отступить…» — из рапорта Кутузова государю. М. И. Богданович, т. 2, 1859, с. 230.':
      target===2?'Печать цела. Кутузов адресовал рапорт Александру I. У въезда в Можайск тебя ждёт человек, который отправит пакет дальше.':
      'Довези пакет Кутузова до Можайска. Присмотрись к колонне по дороге. Куда идут войска?';
    main.textContent=delivered?'Рапорт и газета':target===2?'Убрать пакет':'Достать пакет';
    view.parentElement!.querySelector('span')!.textContent=failed?'Осмотр в 3D недоступен':'Потяни, чтобы повернуть';
  }
  function putAway(){
    if(!active)return;
    active=false;serial++;
    cancelAnimationFrame(af);af=0;
    panel.close();canvas.inert=false;hold(false);update();
    if(focus instanceof HTMLElement&&focus.isConnected)focus.focus({preventScroll:true});
    if(focus!==toggle)toggle.blur();
  }
  function flip(){
    if(delivered){
      body.hidden=true;report.hidden=false;report.scrollTop=0;
      comparison.open=false;
      pick('.cp-report button').focus({preventScroll:true});
      return;
    }
    target=target===2?1:2;
    view.dataset.pose="moving";
    angle=pitch=0;
    caption();draw();
  }
  function show(){
    panel.showModal();canvas.inert=true;
    main.focus({preventScroll:true});size();
  }
  async function open(){
    update();
    if(toggle.hidden||signal.aborted)return;
    focus=document.activeElement;
    const request=++serial;
    active=true;
    hold(true);update();
    delivered=guide().ended;
    angle=pitch=t=0;target=1;view.dataset.pose="moving";
    body.hidden=false;story.hidden=report.hidden=true;
    caption();show();
    try{
      const {closeUp}=await import('./pouchModel');
      if(signal.aborted||request!==serial)return;
      viewer??=closeUp(view,maps,signal);
      size();
    }catch(err){
      console.warn('Гонец · сумка',err);
      failed=true;caption();
    }
  }
  function place(i:number){
    for(let k=0;k<way.children.length;k++)way.children[k].setAttribute('aria-pressed',String(i===k));
    pick('.cp-place').textContent=route[i].note;
    pick('.cp-source').textContent=route[i].source;
  }
  route.forEach(({name},i)=>{
    const b=document.createElement('button');b.textContent=name;b.onclick=()=>place(i);way.append(b);
  });
  action.onclick=()=>{
    const {near,next}=position(guide());
    pick('.cp-next').textContent=next;
    pick('.cp-current').textContent='Сейчас · '+roadPlace(guide());
    place(near);body.hidden=true;story.hidden=false;
    story.scrollTop=0;turnBack.focus({preventScroll:true});
  };
  pick('.cp-report button').onclick=()=>{
    report.hidden=true;body.hidden=false;main.focus({preventScroll:true});size();
  };
  turnBack.onclick=()=>{
    story.hidden=true;body.hidden=false;action.focus({preventScroll:true});size();
  };
  pick('.cp-gun').onclick=()=>{
    panel.close();canvas.inert=false;
    if(!gun(show))show();
  };
  toggle.onclick=open;
  main.onclick=flip;
  pick('.cp-close').onclick=putAway;
  panel.oncancel=e=>{e.preventDefault();putAway()};
  let from=0,y=0,id=-1,distance=0;
  view.onpointerdown=e=>{
    if(id!==-1||e.button!==0)return;
    id=e.pointerId;view.setPointerCapture(id);from=e.clientX;y=e.clientY;distance=0;
  };
  view.onpointermove=e=>{
    if(id!==e.pointerId)return;
    const dx=e.clientX-from,dy=e.clientY-y;
    distance+=Math.hypot(dx,dy);
    angle+=dx*.012;pitch=Math.max(-1,Math.min(1,pitch+dy*.009));
    from=e.clientX;y=e.clientY;draw();
  };
  view.onlostpointercapture=()=>{id=-1};
  view.onpointerup=e=>{
    if(id===e.pointerId&&distance<7&&!delivered)flip();
    id=-1;
  };
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(panel.open){
      e.stopImmediatePropagation();
      if(e.code==='Escape'||e.code==='KeyB'){
        e.preventDefault();
        if(!e.repeat){
          if(e.code==='Escape'&&!story.hidden)turnBack.click();
          else if(e.code==='Escape'&&!report.hidden)pick('.cp-report button').click();
          else putAway();
        }
      }else if(!body.hidden&&e.code.startsWith('Arrow')){
        e.preventDefault();
        angle+=e.code==='ArrowLeft'?-.12:e.code==='ArrowRight'?.12:0;
        pitch=Math.max(-1,Math.min(1,pitch+(e.code==='ArrowUp'?-.1:e.code==='ArrowDown'?.1:0)));
        draw();
      }
    }else if(e.code==='KeyB'&&!e.repeat&&!blocked()){
      e.preventDefault();e.stopImmediatePropagation();void open();
    }
  },{capture:true,signal});
  signal.addEventListener('abort',()=>{
    serial++;cancelAnimationFrame(af);layout.disconnect();
    if(panel.open)panel.close();
    viewer?.dispose();panel.remove();toggle.remove();
  },{once:true});
  update();
  return update;
}
