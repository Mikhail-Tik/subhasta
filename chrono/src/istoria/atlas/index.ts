import { icon, sheet } from '../ui';
import { closing, nextOpen, replay, sources, stops, towns, type Line, type Town } from './campaign';
import { fit, hitTest, limits, type View, type Mark } from './cartography';
import { plate } from './plate';
import './atlas.css';

// Незаконченный путь остаётся в памяти, в том числе при переходе в «Гонца».
// Отметку за всю карту записывает хозяин сцены в actions.finish().
const solved = new Set<number>();
let current = 0;
export function resetAtlas(){ solved.clear(); current=0 }

const timeline=[...stops,closing];
const mounted=`<svg aria-hidden="true" width="25" height="24" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"><path d="M4 21h16l-2-5c1-2 2-5 2-7l2 1 2-2-6-5-1-2-2 2C8 3 5 9 5 15l3-3-1 4h9M13 8c.5 4-5 5-6 8m10-10h.4"/></svg>`;

export function atlas(host:HTMLElement, actions:{back:()=>void; courier:()=>void; finish:()=>void}):()=>void {
  const root=document.createElement('section');
  root.className='hmap-app';root.setAttribute('aria-label','Карта кампании 1812 года');
  root.innerHTML=`
    <header class="hmap-header">
      <button data-map="back">${icon('back')}Назад</button>
      <h1>Поход <span>1812</span><span class="hmap-long"> года</span></h1>
      <button data-map="sources" aria-label="Источники и обозначения" title="Источники и обозначения">${icon('book')}<span class="hmap-long">Источники</span></button>
      <button data-map="courier" class="hmap-ride" title="По дороге из Бородина">${mounted}Гонец</button>
    </header>
    <div class="hmap-work">
      <div class="hmap-left">
        <div class="hmap-paper">
          <canvas tabindex="0" role="img" aria-label="Карта похода. Стрелки сдвигают карту, плюс и минус меняют масштаб, пробел возвращает к заданию. Точки доступны также списком."></canvas>
          <button data-map="movie" class="hmap-movie" hidden></button>
          <div class="hmap-tools">
            <button data-map="out" aria-label="Отдалить карту" title="Отдалить">${icon('minus')}</button>
            <button data-map="in" aria-label="Приблизить карту" title="Приблизить">${icon('plus')}</button>
            <button data-map="overview" aria-label="Весь маршрут" title="Весь маршрут">${icon('expand')}</button>
            <button data-map="focus" aria-label="К точкам задания" title="К точкам задания">${icon('pin')}</button>
          </div>
        </div>
        <div class="hmap-legend">
          <button data-layer="ru" aria-pressed="true">Русские войска</button>
          <button data-layer="in" aria-pressed="true">Великая армия</button>
          <button data-layer="out" aria-pressed="true">Её отход</button>
          <i>Схема · реконструкция</i>
        </div>
      </div>
      <div class="hmap-aside"><div class="hmap-status"></div>
        <article aria-live="polite" aria-atomic="true"></article>
      </div>
      <nav class="hmap-time" aria-label="Ход кампании">
        <input aria-label="Событие кампании" type="range" min="0" max="${stops.length}" value="${current}" step="1">
        <div class="hmap-chapters">${timeline.map((s,i)=>`<button data-step="${i}" aria-label="${s.short}, ${s.date}" title="${s.short}, ${s.date}"><span>${s.short}</span><i>${i+1}</i></button>`).join('')}</div>
      </nav>
    </div>`;
  host.replaceChildren(root);
  const find=<T extends HTMLElement=HTMLElement>(q:string)=>root.querySelector<T>(q)!;
  const canvas=find<HTMLCanvasElement>('canvas'),body=find('article'),aside=find('.hmap-aside');
  const scroll=find<HTMLInputElement>('input');
  const chapters=[...root.querySelectorAll<HTMLButtonElement>('[data-step]')];
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const draw=plate(canvas);
  const life=new AbortController(),signal=life.signal;
  let width=0,height=0,view:View={x:0,y:0,z:1},marks:Mark[]=[],anim=0;
  let source:HTMLDialogElement|undefined;
  let over:Town|undefined,overview=false;
  const hidden=new Set<Line['side']>();
  let reveal=1;
  const movie=find<HTMLButtonElement>('.hmap-movie');
  let replayIndex=-1,timer=0;
  function stopReplay(){
    window.clearTimeout(timer);timer=0;replayIndex=-1;movie.hidden=true;
  }
  function playReplay(){
    if(replayIndex<0){
      recenter(true,false);host.scrollTop=0;
      hidden.clear();
      root.querySelectorAll('[data-layer]').forEach(key=>key.setAttribute('aria-pressed','true'));
    }
    window.clearTimeout(timer);
    replayIndex++;
    if(replayIndex>=replay.length){stopReplay();paint();return}
    movie.hidden=false;movie.textContent=replay[replayIndex][1]+' · Пауза';
    paint();
    timer=window.setTimeout(playReplay,2100);
  }
  function toggleReplay(){
    if(timer){
      window.clearTimeout(timer);timer=0;
      movie.textContent=replay[replayIndex][1]+' · Дальше';
    }else playReplay();
  }
  const hover=(key?:Town)=>{
    if(over===key)return;
    over=key;canvas.style.cursor=over?'pointer':'grab';
    for(const el of root.querySelectorAll<HTMLElement>('[data-town]'))el.classList.toggle('hmap-hover',el.dataset.town===over);
    paint();
  };
  function paint(){
    if(width&&height&&!signal.aborted)marks=draw(view,width,height,current,solved.has(current),hidden,reveal,over,replay[replayIndex]?.[0]);
  }
  function recenter(all=false,smooth=true,trace=false){
    overview=all;reveal=1;
    cancelAnimationFrame(anim);
    const from=view,to=fit(current,all,width,height),start=performance.now();
    if(!smooth||reduced.matches){view=to;paint();return}
    const render=(now:number)=>{
      if(signal.aborted)return;
      const t=Math.min(1,Math.max(0,(now-start)/(trace?720:410)));
      const f=t*t*(3-2*t);
      if(trace)reveal=f;
      view={
        x:from.x+(to.x-from.x)*f,y:from.y+(to.y-from.y)*f,
        z:from.z*(to.z/from.z)**f,
      };
      paint();
      if(t<1)anim=requestAnimationFrame(render);
    };
    anim=requestAnimationFrame(render);
  }
  function shift(x:number,y:number){
    cancelAnimationFrame(anim);reveal=1;
    view=limits({...view,x:view.x-x/view.z,y:view.y-y/view.z},width,height);paint();
  }
  function zoom(ratio:number,x=width/2,y=height/2){
    cancelAnimationFrame(anim);reveal=1;
    const z=limits({...view,z:view.z*ratio},width,height).z;
    const delta=1/view.z-1/z;
    view=limits({x:view.x+(x-width/2)*delta,y:view.y+(y-height/2)*delta,z},width,height);paint();
  }
  function display(){
    const step=stops[current],item=timeline[current],done=solved.has(current);
    scroll.value=String(current);
    scroll.setAttribute('aria-valuetext',item.short+' · '+item.date);
    scroll.style.setProperty('--filled',current/stops.length*100+'%');
    chapters.forEach((b,i)=>{
      b.classList.toggle('hmap-done',solved.has(i));
      if(i===current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
    });
    const outcome=['22 июля (3 августа)','26 августа (7 сентября)','27 августа (8 сентября)','Сентябрь и октябрь','12 (24) октября','14 (26) октября','14–17 (26–29) ноября'];
    find('.hmap-status').innerHTML=`<span title="Старый стиль, в скобках новый стиль">${done?outcome[current]:item.date}</span><span title="Восстановлено участков"><span class="hmap-where">Путь</span><span class="hmap-kind">Схема</span> · ${solved.size} / ${stops.length}</span>`;
    const lead=`<h2 tabindex="-1">${item.title}</h2>`;
    if(!step){
      const complete=solved.size===stops.length;
      body.innerHTML=lead+`<p>${closing.context}</p><p class="hmap-result">${closing.result}</p>
        <button class="hmap-next" data-map="${complete?'finish':'missing'}">${complete?'Завершить и отметить в тетради':'Восстановить пропущенный участок'} ${icon(complete?'check':'next')}</button>
        <button class="hmap-again" data-map="watch">${icon('compass')}Показать поход по месяцам</button>
        <button class="hmap-again" data-map="restart">${icon('rotate')}Пройти путь заново</button>`;
    }else if(done){
      body.innerHTML=lead+`<p class="hmap-towns">${towns[step.from][0]} ${icon('next')} ${towns[step.to][0]}</p>
        <p class="hmap-result">${step.result}</p>
        <button class="hmap-next" data-map="next">${current===stops.length-1?'Увидеть весь путь':'Дальше'} ${icon('next')}</button>
        ${current===2?`<button data-map="courier" class="hmap-again">${mounted}В седло · путь гонца</button>`:''}`;
    }else{
      body.innerHTML=lead+`<p>${step.context}</p>
        <p class="hmap-ask">${step.ask}</p>
        <div class="hmap-options">${step.options.map(([key],i)=>`<button data-town="${key}"><b>${'АБВ'[i]}</b>${towns[key][0]}</button>`).join('')}</div>
        <p class="hmap-feedback" hidden></p>`;
      for(const b of root.querySelectorAll<HTMLButtonElement>('[data-town]')){
        b.onfocus=b.onpointerenter=()=>hover(b.dataset.town as Town);
        b.onblur=b.onpointerleave=()=>hover();
      }
    }
    aside.scrollTop=0;
  }
  function go(i:number,focus=false){
    stopReplay();current=i;over=undefined;canvas.style.cursor='grab';
    display();recenter();
    if(focus){
      host.scrollTop=0;
      find('h2').focus({preventScroll:true});
    }
  }
  function guess(key:Town){
    if(solved.has(current))return;
    const step=stops[current];
    const option=step?.options.find(([town])=>town===key);
    if(!option)return;
    if(key!==step.to){
      const feedback=find('.hmap-feedback');
      feedback.hidden=false;feedback.textContent=option[1];
      find('[data-town="'+key+'"]').classList.add('hmap-tried');
      if(aside.scrollHeight>aside.clientHeight)aside.scrollTop=aside.scrollHeight;
      else if(feedback.getBoundingClientRect().bottom>window.innerHeight)feedback.scrollIntoView({block:'nearest'});
      return;
    }
    solved.add(current);
    over=undefined;canvas.style.cursor='grab';
    // После верного решения раскрываем линии, даже если ученик скрывал их.
    hidden.clear();
    root.querySelectorAll('[data-layer]').forEach(key=>key.setAttribute('aria-pressed','true'));
    display();recenter(false,true,true);
    find('.hmap-next').focus({preventScroll:true});
  }
  function references(){
    const entry=timeline[current];
    if(timer&&replayIndex>=0)toggleReplay();
    source=sheet('Как читать карту',`
      <p>Даты даны по старому стилю, в скобках по новому. На севере карты — буква С. Отметь цель на карте или в списке, двигай ползунок времени. Чтобы вернуться к заданию после перемещения карты, нажми значок метки. Кнопки под картой позволяют сравнивать направления по одному.</p>
      <p>Это учебная реконструкция. Линии соединяют отдельные места и показывают направления. Они не повторяют изгибы дорог и не показывают численность армий. Соседние линии разнесены для чтения. География и расстояния приближённые. Персонаж гонца и вручение пакета у Можайска вымышлены.</p>
      <h3>${entry.title} · ${entry.date}</h3><ul>${entry.sources.map(k=>`<li><a class="hmap-ref" href="${sources[k][1]}" target="_blank" rel="noopener noreferrer">${sources[k][0]}</a></li>`).join('')}</ul>
      <p>Федеральная рабочая программа по истории, 5–9 классы, 2025, с. 29 и 131. Часть о войне 1812 года.</p>
      <p>Реки и берега современной физической карты — <a class="hmap-ref" href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>, общественное достояние. Использованы гидрография Европы в масштабе 1:10 млн и побережье Балтики в масштабе 1:50 млн. Север вверху. Равнопромежуточная цилиндрическая проекция по 55° с. ш.</p>`);
  }
  root.addEventListener('click',e=>{
    const b=(e.target as Element).closest('button');
    if(!b)return;
    if(b.dataset.step)return go(Number(b.dataset.step));
    if(b.dataset.layer){
      const side=b.dataset.layer as Line['side'];
      if(hidden.has(side))hidden.delete(side);else hidden.add(side);
      b.setAttribute('aria-pressed',String(!hidden.has(side)));paint();return;
    }
    if(b.dataset.town)return guess(b.dataset.town as Town);
    switch(b.dataset.map){
      case 'movie':return toggleReplay();
      case 'watch':stopReplay();return playReplay();
      case 'back':return actions.back();
      case 'courier':return actions.courier();
      case 'finish':if(solved.size===stops.length)actions.finish();return;
      case 'next':return go(nextOpen(current,solved),true);
      case 'missing':return go(nextOpen(-1,solved),true);
      case 'restart':resetAtlas();return go(0,true);
      case 'sources':return references();
      case 'overview':return recenter(true);
      case 'focus':return recenter();
      case 'in':return zoom(1.5);
      case 'out':return zoom(1/1.5);
    }
  },{signal});
  scroll.oninput=()=>go(Number(scroll.value));
  canvas.onkeydown=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    switch(e.key){
      case 'ArrowUp':shift(0,55);break;
      case 'ArrowDown':shift(0,-55);break;
      case 'ArrowLeft':shift(55,0);break;
      case 'ArrowRight':shift(-55,0);break;
      case '+':case '=':zoom(1.5);break;
      case '-':zoom(1/1.5);break;
      case ' ':recenter();break;
      default:return;
    }
    e.preventDefault();
  };
  canvas.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey)return;
    e.preventDefault();zoom(e.deltaY>0 ? .84 : 1.19,e.offsetX,e.offsetY);
  },{passive:false,signal});
  let drag:{x:number;y:number;id:number;tap:boolean}|undefined;
  canvas.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    drag={x:e.offsetX,y:e.offsetY,id:e.pointerId,tap:true};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag){hover(hitTest(marks,e.offsetX,e.offsetY));return}
    if(e.pointerId!==drag.id)return;
    const x=e.offsetX-drag.x,y=e.offsetY-drag.y;
    if(drag.tap&&Math.hypot(x,y)<5)return;
    hover();canvas.style.cursor='grabbing';shift(x,y);
    drag={x:e.offsetX,y:e.offsetY,id:e.pointerId,tap:false};
  };
  canvas.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const key=drag.tap?hitTest(marks,e.offsetX,e.offsetY):undefined;
    drag=undefined;canvas.style.cursor='grab';
    if(key)guess(key);
  };
  canvas.onpointerleave=()=>hover();
  canvas.onlostpointercapture=()=>{drag=undefined;canvas.style.cursor='grab'};
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    if(width&&height)recenter(overview,false);
  }
  const observer=new ResizeObserver(resize);
  display();observer.observe(canvas);resize();
  void document.fonts.ready.then(paint);
  return ()=>{
    life.abort();stopReplay();observer.disconnect();cancelAnimationFrame(anim);
    source?.close();root.remove();
  };
}
