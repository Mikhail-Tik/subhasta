import {esc,get,icon,path} from '../ui';
import {poster} from '../museum';
import {item} from '../year';
import {choose,needle,next,pairs,start,tick,verify,type Moment,type Parallel} from './years';
import './style.css';

type Actions={back:()=>void;finish:()=>void};
// A detour into a referenced lesson and back should keep the current round.
// No personal details, timers or additional persistent student record.
let run=start();
export function resetTime(){run=start()}

function dial(){
 const ticks=Array.from({length:60},(_,i)=>`<path transform="rotate(${i*6} 200 200)" stroke-width="${i%5?1:2.4}" d="M200 17v${i%5?6:13}"/>`).join('');
 const marks=pairs.map((a,i)=>{
   const angle=i*2*Math.PI/pairs.length;
   const x=50+38.5*Math.sin(angle),y=50-38.5*Math.cos(angle);
   return `<button data-tick="${i}" role="radio" tabindex="-1" aria-checked="false" style="left:${x}%;top:${y}%">${a.date}</button>`;
 }).join('');
 return `<div class="histime-clock" role="radiogroup" aria-label="Годы событий. Выбери год или передвинь стрелку">
  <svg class="histime-plate" aria-hidden="true" viewBox="0 0 400 400" fill="none" stroke="currentColor">
   <circle cx="200" cy="200" r="195"/><circle cx="200" cy="200" r="186"/>
   <g>${ticks}</g><circle cx="200" cy="200" r="122"/><circle cx="200" cy="200" r="117"/>
   <path d="M200 87V313M87 200H313M120 120L280 280M120 280L280 120" opacity=".22"/>
  </svg>
  <svg class="histime-hand" aria-hidden="true" viewBox="0 0 400 400">
    <path d="M200 67L193 107L200 226L207 107Z" fill="currentColor"/><path d="M200 67L193 107L200 226Z" fill="#ffedd1"/>
  </svg>
  <div class="histime-date" aria-hidden="true"><small>Общий год</small><strong>?</strong></div>${marks}</div>`;
}

function view(m:Moment,foreign:boolean){
 return `<article class="histime-view ${foreign?'histime-other':'histime-here'}">
   <div class="histime-sky"><img src="${esc(poster(m.art))}" alt=""></div>
   <div class="histime-caption"><small>${foreign?'Мир':'Россия'} · ${esc(m.place)}</small>
   <h2>${esc(m.title)}</h2></div></article>`;
}
function details(p:Parallel){
 const link=(m:Moment)=>`<a href="${path(m.lesson)}">Урок ${m.lesson} · ${esc(item(m.lesson)!.title)} ${icon('thin')}</a>`;
 const cite=(m:Moment)=>`<p><strong>Урок ${m.lesson}.</strong> ${esc([m.extra,item(m.lesson)!.ref].filter(Boolean).join(' '))}</p>`;
 return `<div class="histime-why"><p>${esc(p.compare)}</p>
   <p class="histime-ask">${esc(p.ask)}</p>
   <div class="histime-joins">${link(p.world)}${link(p.russia)}</div>
   <details class="histime-refs"><summary>Источники и реконструкция</summary>
   ${cite(p.world)}${cite(p.russia)}
   <p>Сопоставление и вопросы составлены для урока. Изображения — учебные модели, а не личные вещи участников.</p>
   </details></div>`;
}

export function time(host:HTMLElement,actions:Actions):()=>void {
 const root=document.createElement('section');
 root.className='histime-app';
 root.innerHTML=`<header class="histime-head">
   <button data-act="back">${icon('back')} Назад</button>
   <span class="histime-count"></span>
   <button data-act="line">${icon('book')} Лента</button>
  </header>
  <div class="histime-game">
   <div class="histime-title">
    <h1 tabindex="-1">В одно время</h1>
    <p>Что у этих событий общего? Один год. Найди его на циферблате.</p>
   </div>
   <div class="histime-grid">
    <div class="histime-left"></div>
    <div class="histime-instrument">
     ${dial()}<div class="histime-help">Деления показывают выбранные годы. <br>Промежутки между ними условны.</div>
    </div>
    <div class="histime-right"></div>
   </div>
   <div class="histime-answer">
    <p role="status" class="histime-note" aria-live="polite"></p>
    <button data-act="verify" class="histime-main">Сверить год ${icon('next')}</button>
   </div>
   <div class="histime-solved" hidden></div>
  </div>
  <div class="histime-almanac" hidden></div>`;
 host.replaceChildren(root);
 const left=get(root,'.histime-left'),right=get(root,'.histime-right'),clock=get(root,'.histime-clock'),
   hand=get(root,'.histime-hand'),date=get(root,'.histime-date strong'),count=get(root,'.histime-count'),
   check=get(root,'.histime-answer'),note=get(root,'.histime-note'),solved=get(root,'.histime-solved'),
   title=get(root,'.histime-title'),game=get(root,'.histime-game'),
   almanac=get(root,'.histime-almanac'),toggle=get(root,'[data-act=line]');
 const dates=[...clock.querySelectorAll<HTMLButtonElement>('[data-tick]')];
 let stop=false,drag:number|null=null;
 const score=()=>run.round+Number(run.solved);
 const number=()=>run.order[run.round];
 function update(){
   const selected=run.choice;
   const opened=run.order.slice(0,score());
   count.textContent='Открыто · '+score()+' / '+pairs.length;
   dates.forEach((b,i)=>{
     b.tabIndex=i===(selected??0)?0:-1;
     b.setAttribute('aria-checked',String(i===selected));
     b.classList.toggle('histime-open',opened.includes(i));
     b.disabled=run.solved;
   });
   hand.style.transform='rotate('+360*(selected??0)/pairs.length+'deg)';
   hand.style.visibility=selected===null?'hidden':'visible';
   date.textContent=selected===null?'?':String(pairs[selected].date);
   note.textContent='';
 }
 function render(focus=false){
   const p=pairs[number()],last=score()===pairs.length;
   root.classList.toggle('histime-match',run.solved);
   left.innerHTML=view(p.world,true);
   right.innerHTML=view(p.russia,false);
   check.hidden=run.solved;
   solved.hidden=!run.solved;
   solved.innerHTML=run.solved?`
     <h2 tabindex="-1">${last?'Все годы найдены':p.date+' год · Совпало'}</h2>
     ${last?`<p class="histime-tally">С первой попытки · ${run.first} из ${pairs.length}. Все пары можно перечитать в ленте.</p>`:''}
     ${details(p)}
     <div class="histime-bottom">${last?`<button data-act="restart">${icon('rotate')} Ещё раз</button>
         <button data-act="finish" class="histime-main">Записать в тетрадь ${icon('check')}</button>`:
         `<button data-act="next" class="histime-main">Следующая пара ${icon('next')}</button>`}</div>`:'';
   update();
   if(focus){
     const target=run.solved?get(solved,'h2'):get(title,'h1');
     target.focus({preventScroll:true});
     if(!run.solved)root.scrollTop=0;
     else if(solved.getBoundingClientRect().bottom>root.getBoundingClientRect().bottom)solved.scrollIntoView({block:'nearest'});
   }
 }
 function browse(){
   const show=almanac.hidden;
   game.hidden=show;almanac.hidden=!show;
   toggle.innerHTML=show?icon('rotate')+' К игре':icon('book')+' Лента';
   if(show){
    const done=run.order.slice(0,score());
    almanac.innerHTML=`<h1 tabindex="-1">Два события одного года</h1>
      <p>Раскрой год, чтобы сопоставить события и перейти к урокам. Ленту можно читать в любом порядке.</p>
      ${pairs.map((p,i)=>`<details class="histime-entry"><summary>
       <b>${p.date}${done.includes(i)?icon('check'):''}</b><span>${esc(p.world.title)}</span><span>${esc(p.russia.title)}</span>${icon('down')}
      </summary>${details(p)}</details>`).join('')}`;
    get(almanac,'h1').focus({preventScroll:true});
   }else{almanac.replaceChildren();(run.solved?get(solved,'h2'):get(title,'h1')).focus({preventScroll:true})}
   root.scrollTop=0;
 }
 function select(i:number,focus=false){
   choose(run,i);update();
   if(focus)dates[i].focus({preventScroll:true});
 }
 function click(e:MouseEvent){
   if(stop||!(e.target instanceof Element))return;
   const b=e.target.closest('button');
   if(!b||!root.contains(b))return;
   if(b.dataset.tick!==undefined){select(Number(b.dataset.tick));return}
   switch(b.dataset.act){
    case 'back':stop=true;actions.back();break;
    case 'line':browse();break;
    case 'verify':{
      const message=verify(run);
      if(message){note.textContent=message;check.scrollIntoView({block:'nearest'})}
      else render(true);
      break;
    }
    case 'next':next(run);render(true);break;
    case 'restart':resetTime();render(true);break;
    case 'finish':if(score()===pairs.length){stop=true;actions.finish()}break;
   }
 }
 function key(e:KeyboardEvent){
   if(run.solved||stop||e.ctrlKey||e.altKey||e.metaKey)return;
   const i=run.choice??0;
   const keys:Record<string,number>={ArrowRight:tick(i+1),ArrowDown:tick(i+1),ArrowLeft:tick(i-1),ArrowUp:tick(i-1),Home:0,End:pairs.length-1};
   if(Object.hasOwn(keys,e.key)){
     e.preventDefault();select(keys[e.key],true);
   }
 }
 function rotate(e:PointerEvent){
   if(e.pointerId!==drag||run.solved||stop)return;
   const box=clock.getBoundingClientRect();
   const dx=e.clientX-box.left-box.width/2,dy=e.clientY-box.top-box.height/2;
   if(Math.hypot(dx,dy)>box.width*.11)select(needle(dx,dy));
 }
 function down(e:PointerEvent){
   if(!e.isPrimary||e.button!==0||stop||run.solved||(e.target instanceof Element&&e.target.closest('button')))return;
   drag=e.pointerId;clock.setPointerCapture(drag);rotate(e);
 }
 function release(e:PointerEvent){
   if(e.pointerId===drag)drag=null;
 }
 const cleanup=new AbortController(),opts={signal:cleanup.signal};
 root.addEventListener('click',click,opts);
 clock.addEventListener('keydown',key,opts);
 clock.addEventListener('pointerdown',down,opts);
 clock.addEventListener('pointermove',rotate,opts);
 clock.addEventListener('lostpointercapture',release,opts);
 clock.addEventListener('pointercancel',release,opts);
 render();
 return ()=>{stop=true;cleanup.abort();root.remove()};
}
