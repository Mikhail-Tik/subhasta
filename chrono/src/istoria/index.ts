import { council } from './council';
import { inquiry } from './inquiry';
import { team } from './team';
import './style.css';
import {icon,esc,path,get,bind,go,link,closeDialog,sheet,type Icon} from './ui';
import {notebook,read,storageKey} from './record';
import {item,instrument,block,isNumber} from './year';
import {hall,catalog,works,objectRoom,tally} from './hall';
import {lesson} from './play';
import {documents,labs,type Room} from './routes';
import type { Exhibit } from './model';
import { activitiesRoom,clearRounds } from './activities';
import { ticket } from './editor';
import { gallery } from './gallery';
import { teacher, journal, project, review } from './school';

const nav:[string,string,Icon][]=[['all','Уроки','bars'],['works','Мастерская','compass'],['journal','Тетрадь','book'],['teacher','Учителю','hat']];
const mobileNav=nav.map(([slug,label,k])=>`<a href="${path(slug)}" data-tab="${slug}">${icon(k)}<span>${label}</span></a>`).join('');
const internal=()=>/^#istoria(?:\/|$)/.test(location.hash);

export function istoria(container:HTMLElement,localRide=''){
 const standalone=!!localRide;
 const record=notebook(),book=record.book;
 const app=document.createElement('section');app.className='hi-app';
 container.replaceChildren(app);
 const sidecar=standalone?'':`<a class="hi-class" href="?all#8-klass" aria-label="К другим предметам" title="К другим предметам">${icon('back')}</a>`;
 app.innerHTML=`<header class="hi-header">${sidecar}<a class="hi-brand" href="${path()}">История<span>8 класс</span></a>
 <nav aria-label="Разделы курса">${mobileNav}</nav>
 <a class="hi-score" href="${path('journal')}" title="Пройдено уроков">${icon('medal')}<span></span></a></header>
 <main class="hi-page" tabindex="-1"></main><div class="hi-alert" hidden role="status"></div>`;
 const host=get(app,'main'),total=get(app,'.hi-score span'),warning=get(app,'.hi-alert');
 let life=new AbortController(),error=false;
 const ctx:Room={host,save,book,standalone,signal:life.signal};
 function clearedElsewhere(){
   clearRounds();record.refresh();
   if(location.hash===path('journal'))void route();else go('journal');
 }
 window.addEventListener('storage',e=>{
   if(e.key===null||e.key===storageKey&&(!e.newValue||read(e.newValue).revision!==book.revision))clearedElsewhere();
 });
 function save(reset=false){
   const state=record.save(reset);
   if(state==='reset'){queueMicrotask(clearedElsewhere);return}
   total.textContent=tally(ctx)+' / 102';
   if(state==='blocked'&&!error){error=true;warning.hidden=false;warning.textContent='Доступ к памяти закрыт. Результат сохранится до закрытия страницы.';setTimeout(()=>warning.hidden=true,8500)}
 }
 function rider(){
   host.innerHTML=`<div class="hi-rider-frame"><div class="hi-wait">Седлаем коня…</div>
       <iframe title="Гонец · от Бородина до Можайска" allow="autoplay; fullscreen"></iframe>
       <button class="hi-out" aria-label="Выйти из поездки">${icon('close')}</button>
       <div class="hi-after" hidden><a href="${path('atlas/94')}" class="hi-small">К карте</a>
       <a href="${path('work/gazette/95')}" class="hi-btn">В типографию ${icon('next')}</a></div></div>`;
   const frame=get<HTMLIFrameElement>(host,'iframe'),signal=life.signal;
   let delivered=false;
   const finished=(d:{v?:number;id?:string;done?:boolean}|undefined)=>{
    if(delivered||signal.aborted||!d||d.v!==1||d.id!=='gonets')return;
    if(d.done===false){go('94');return}
    if(d.done===true){delivered=true;book.road=true;save();get(host,'.hi-after').hidden=false}
   };
   frame.addEventListener('load',()=>{
     frame.contentWindow?.addEventListener('urok-konec',e=>finished((e as CustomEvent).detail),{signal});
     const doc=frame.contentDocument;
     if(doc){
       const style=doc.createElement('style');
       style.textContent='.cg-road.cg-lesson .cg-end{bottom:max(95px,18vh)}.cg-road.cg-lesson .cg-date{max-width:calc(100vw - 88px)}';
       doc.head.append(style);
       const layer=get(host,'.hi-rider-frame');
       const hide=()=>layer.classList.toggle('hi-unobtrusive',!!doc.querySelector('dialog[open],.cg-sheet:not([hidden])'));
       const obs=new MutationObserver(hide);
       obs.observe(doc.documentElement,{subtree:true,attributes:true,attributeFilter:['open','hidden']});
       signal.addEventListener('abort',()=>obs.disconnect(),{once:true});
       hide();

     }
   },{signal});
   let waiting=true;frame.tabIndex=-1;
   const show=()=>{
    if(!waiting||signal.aborted)return;
    waiting=false;frame.tabIndex=0;frame.style.opacity='1';frame.focus();get(host,'.hi-wait').hidden=true;
   };
   const failure=()=>{
     if(!waiting||signal.aborted)return;
     const panel=get(host,'.hi-wait');
     panel.innerHTML=`<div><h2>Поездка требует WebGL 2</h2>
     <p>Если загрузка затянулась, можно подождать или пройти путь донесения по карте и тексту.</p>
     <div class="hi-actions">${link('atlas/94','Открыть карту','hi-btn')}${link(95,'Перейти к рапорту')}</div></div>`;
   };
   frame.addEventListener('ready',show,{signal});
   frame.addEventListener('failed',()=>{failure();waiting=false},{signal});
   window.addEventListener('message',e=>{
    if(e.source===frame.contentWindow&&e.origin===location.origin&&e.data?.type==='urok-konec')finished(e.data.detail);
   },{signal});
   signal.addEventListener('abort',()=>{frame.dispatchEvent(new Event('release'));frame.remove()},{once:true});
   bind(host,'.hi-out',()=>go(94));
   if(standalone){
     // The same compiled courier in an offline document shares the parent origin.
     frame.srcdoc=localRide;
   }else frame.src=location.pathname+(new URLSearchParams(location.search).has('still')?'?still':'')+'#courier';
   const timer=setTimeout(failure,40000);
   signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
 }
 async function route(){
  life.abort();life=new AbortController();
  const current=life.signal;ctx.signal=current;
  closeDialog();record.refresh();
  if(!internal()&&!standalone){location.reload();return}
  const [a='',b='',c='']=location.hash.split('/').slice(1);
  const s=item(Number(a));
  const n=Number(b);
  const full=['work','source','atlas','gonets','time','team'].includes(a);
  app.classList.toggle('hi-full',full);
  app.classList.toggle('hi-home',!a);
  host.className='hi-page';host.replaceChildren();host.scrollTop=0;
  host.focus({preventScroll:true});
  host.removeAttribute('inert');host.removeAttribute('style');
  const tab=s?'all':a==='project'||a==='portrait'||a==='review'?'journal':a==='see'||a==='edit'||a==='voices'?'works':a;
  app.querySelectorAll<HTMLElement>('[data-tab]').forEach(t=>{if(t.dataset.tab===tab)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current')});
  total.textContent=tally(ctx)+' / 102';
  document.title=(s?s.title+' · ':a==='gonets'?'Гонец · ':'')+'История · 8 класс';
  if(!a)hall(ctx);
  else if(a==='all')catalog(ctx,n);
  else if(a==='works')works(ctx);
  else if(a==='see'&&Object.hasOwn(instrument,b))objectRoom(ctx,b as Exhibit);
  else if(a==='journal')journal(ctx);
  else if(a==='team')team(ctx,n);
  else if(a==='voices'&&inquiry(n))council(ctx,inquiry(n)!);
  else if(a==='edit')gallery(ctx,ticket(b));
  else if(a==='portrait')project(ctx,isNumber(n)?n:100,true);
  else if(a==='project')project(ctx,isNumber(n)?n:90);
  else if(a==='teacher')teacher(ctx,item(n)||item(book.last)||item(38)!);
  else if(a==='review')review(ctx);
  else if(s)lesson(ctx,s,b==='again');
  else if(a==='gonets')rider();
  else if((a==='work'&&Object.hasOwn(labs,b))||(a==='source'&&Object.hasOwn(documents,n))||a==='atlas'||a==='time'){
   const number=a==='work'?(isNumber(+c)?+c:labs[b].n):isNumber(n)?n:94;
   const actions={
    back:()=>go(a==='time'?'works':number),courier:()=>go('gonets'),
    finish:()=>{
     if(current.aborted)return;
     if(a==='atlas')book.map=true;
     else{const key=a==='time'?'time':a==='work'?b:'doc-'+number;if(!book.labs.includes(key))book.labs.push(key)}
     save();go(a==='time'?'journal':number);
    }
   };
   const local={...ctx};
   host.innerHTML='<div class="hi-wait">Готовим материалы…</div>';
   try{
    const clean=await activitiesRoom(local,a,b,number,actions);
    if(current.aborted)clean?.();else if(clean)current.addEventListener('abort',clean,{once:true});
   }catch(e){
    if(current.aborted)return;
    console.error(e);host.innerHTML=`<section class="hi-list"><h1>Сцена не открылась</h1>${link(number,'Вернуться к уроку')}</section>`;
   }
  }else{app.classList.remove('hi-full');catalog(ctx,block(1).from)}
 }
 window.addEventListener('hashchange',()=>void route());
 app.addEventListener('click',e=>{
  const a=e.target instanceof Element?e.target.closest('a'):null;
  if(!a||!a.hash||a.hash!==location.hash||a.search!==location.search)return;
  if(a.hash===path()){e.preventDefault();void route()}
  else if(a.hash===path('journal')&&error)sheet('Хранение',esc(warning.textContent));
 });
 void route();
}
