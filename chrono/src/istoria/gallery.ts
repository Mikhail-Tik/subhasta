import { back, bind, esc, get, link, path, icon, sheet } from './ui';
import { tickets,type Ticket } from './editor';
import { shuffle } from './shuffle';
import { cabinet,display } from './museum';
import { item,topic } from './year';
import type { Room } from './routes';
import './gallery.css';

export function gallery(ctx:Room,entry?:Ticket){
 const {host,book,signal,save}=ctx;
 if(!entry){
   let section='all';
   host.innerHTML=`<div class="hi-list hi-editor">${back('works','В мастерскую')}
   <div class="hi-eye">Музей · Отобрано подписей ${book.labels.length} из ${tickets.length}</div>
   <h1>Неверная этикетка</h1>
   <p>До открытия зала у экспоната осталось три подписи. Сверь их с данными и отправь в печать только одну. У каждой истории есть источник.</p>
   <div class="hi-filters">${[['all','Все'],['rus','Россия'],['world','Мир'],['next','Ещё в работе']].map(([s,t])=>`<button class="hi-small" data-shelf="${s}">${t}</button>`).join('')}</div>
   <div class="hi-exhibits"></div></div>`;
   function contents(){
    const rows=tickets.filter(t=>section==='all'||(section==='next'?!book.labels.includes(t.id):(t.n<=34)===(section==='world')));
    host.querySelectorAll<HTMLElement>('[data-shelf]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shelf===section)));
    get(host,'.hi-exhibits').innerHTML=rows.map((t)=>`<a href="${path('edit/'+t.id)}"><span><small>Урок ${t.n} · ${esc(t.at)}</small><b>${esc(t.title)}</b></span>${icon(book.labels.includes(t.id)?'check':'thin')}</a>`).join('')||
      `<p>Выставка готова. Все подписи выбраны.</p>${link('journal','В тетрадь')}`;
   }
   bind(host,'[data-shelf]',el=>{section=el.dataset.shelf!;contents()});contents();return;
 }
 const e=entry;
 host.innerHTML=`<div class="hi-strip">${back('edit','К выставке')}<span data-n="Урок ${e.n}">${topic(e.n)} · ${e.n}</span><button data-basis>${icon('book')} Источник</button></div>
 <div class="hi-room hi-reporter">
 <div class="hi-stage">${cabinet('press')}<div class="hi-ident">Ручной печатный станок · учебная модель</div></div>
 <div class="hi-story"><div class="hi-eye">${esc(e.at)}</div><h1>${esc(e.title)}</h1><p>${esc(e.scene)}</p>
 <div class="hi-game"></div></div></div>`;
 const view=display(host,'press',0);
 signal.addEventListener('abort',()=>view.dispose(),{once:true});
 bind(host,'[data-basis]',()=>sheet('Проверить подпись',`<h3>${esc(e.title)}</h3><p>${esc(e.ref)}</p><p>Для занятия придумана ситуация с подготовкой выставки. Варианты подписи — учебные формулировки. Две из них содержат ошибки.</p>${link(e.n,item(e.n)!.title)}`));
 const game=get(host,'.hi-game');
 const sequence=shuffle(1+tickets.indexOf(e),book.labels.length);
 let selected=-1;
 function choose(){
   view.select(0);selected=-1;
   game.innerHTML=`<div class="hi-meta">В печать пойдёт одна подпись</div><div class="hi-pairs">
    ${sequence.map((id,j)=>`<button aria-pressed="false" data-tag="${id}"><b>${'АБВ'[j]}</b>${esc(e.versions[id])}</button>`).join('')}</div>
    <button class="hi-btn" data-send disabled>Под пресс ${icon('next')}</button>
    <p role="status" class="hi-hint" hidden></p><div class="hi-row">${link(e.n,'К уроку '+e.n)}</div>`;
   const send=get<HTMLButtonElement>(game,'[data-send]');
   bind(game,'[data-tag]',el=>{
     selected=Number(el.dataset.tag);
     game.querySelectorAll('[data-tag]').forEach(v=>v.setAttribute('aria-pressed',String(v===el)));
     send.disabled=false;view.select(1);
   });
   send.onclick=()=>{
     if(selected<0)return;
     if(selected!==0){
       view.select(0);get(game,'[data-tag="'+selected+'"]').classList.add('hi-miss');
       const p=get(game,'[role=status]');p.hidden=false;
       p.textContent='Верни лист на проверку. Найди в описании деталь, которая противоречит выбранной подписи. Источник доступен вверху.';
       if(p.getBoundingClientRect().bottom>innerHeight)p.scrollIntoView({block:'nearest'});
       send.disabled=true;return;
     }
     if(!book.labels.includes(e.id))book.labels.push(e.id);
     save();view.select(2);
     const timer=setTimeout(()=>{if(!signal.aborted)view.select(3)},460);
     signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
     const next=tickets.find(t=>t.n===e.n&&!book.labels.includes(t.id))??tickets.find(t=>t.n>e.n&&!book.labels.includes(t.id))??tickets.find(t=>!book.labels.includes(t.id));
     game.innerHTML=`<div class="hi-paper"><small>Музей · утверждено для выставки</small><h2 tabindex="-1">${esc(e.versions[0])}</h2></div>
     <p>${esc(e.why)}</p><div class="hi-eye">${icon('medal')} ${book.labels.length} из ${tickets.length}</div>
     ${next?link('edit/'+next.id,'Следующая подпись','hi-btn'):link('journal','Итоги выставки','hi-btn')}
     <div class="hi-row">${link(e.n,'Урок '+e.n)}<button data-retry>${icon('rotate')} Ещё раз</button></div>`;
     const heading=get(game,'h2');heading.focus({preventScroll:true});
     if(heading.getBoundingClientRect().top<0)heading.scrollIntoView({block:'center'});
     bind(game,'[data-retry]',()=>{clearTimeout(timer);choose();get(game,'[data-tag]').focus()});
   };
 }
 choose();
}
