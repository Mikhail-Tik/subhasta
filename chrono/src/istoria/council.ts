import './council.css';
import type {Room} from './routes';
import {decisions,inquiries,letters,table,type Inquiry} from './inquiry';
import {back,bind,esc,get,icon,link,sheet} from './ui';
import envelope from './img/letter.webp';

export function council({host,book,save}:Room,c:Inquiry){
 let t=table();
 const n=c.number;
 const headline=()=>`<div class="hi-eye">Четыре голоса <i></i> Урок ${n}</div>
  <h1>${esc(c.title)}</h1><p class="hi-dim">${esc(c.era)}</p>`;
 const claim=`<div class="hi-proposal"><small>Проверяем утверждение</small><strong>${esc(c.claim)}</strong></div>`;
 const votes=(what:string)=>`<fieldset><legend>${what}</legend>
   <div class="hi-votes">${decisions.map((d,i)=>`<button class="hi-small" data-vote="${i}" aria-pressed="${t.last===i}">${d}</button>`).join('')}</div></fieldset>`;
 const citation=(i:number)=>{
   const a=c.cards[i];
   return `<blockquote class="hi-evidence"><p>«${esc(a.piece)}»</p><cite>${esc(a.where)}</cite></blockquote>`;
 };
 const opening=()=>`<div class="hi-desk-start"><section>${headline()}
    <p>${esc(c.intro)}</p>${claim}${votes('Ваше первое впечатление?')}
    <p class="hi-dim">Можно играть одному или вчетвером. Сначала выберите общую версию. Потом каждый откроет свою карточку.</p>
   </section><img alt="" src="${envelope}"></div>`;
 const cards=()=>`<div class="hi-evidence-grid">${c.cards.map((a,i)=>`
    <button data-reader="${i}" class="${t.has(i)?'is-read':''} ${t.selected(i)?'is-cited':''}">
    <b>${letters[i]}</b><strong>${esc(a.role)}</strong>
    <span>${t.selected(i)?'В доводах':t.has(i)?'Перечитать':'Открыть'} ${icon(t.selected(i)?'check':'thin')}</span></button>`).join('')}</div>`;
 const desk=()=>`${headline()}${claim}
   <p>Прочтите вслух по одному фрагменту. Выберите два, которые помогут проверить утверждение.</p>
   ${cards()}
   <div class="hi-tally" role="status">Прочитано ${t.count} из 4 · В доводах ${t.total} из 2</div>
   ${t.ready()?`<p>${esc(c.question)}</p>${votes('Ваше решение после обсуждения?')}
    <div class="hi-actions"><button data-conclude class="hi-btn" ${t.last<0?'disabled':''}>Сверить вывод ${icon('next')}</button></div>`
     :t.count===4?'<p>Откройте нужную карточку ещё раз и нажмите «В доводы».</p>':''}`;
 const result=()=>`${headline()}${claim}
   <div class="hi-outcomes">${[t.first,t.last,c.verdict].map((v,i)=>`<div><small>${['Сначала','После обсуждения','По источникам'][i]}</small><strong>${decisions[v]}</strong></div>`).join('')}</div>
   <h2>${t.last===c.verdict?'Как это доказать?':'Что стоит пересмотреть?'}</h2>
   <p>${esc(c.solution)}</p>
   <p><b>Граница вывода.</b> ${esc(c.limit)}</p>
   <p>${t.first===t.last?'Какой довод заставил вас проверить свою версию ещё раз?':'Какие слова заставили вас изменить решение?'}</p>
   ${c.cards.map((a,i)=>`<details><summary>${letters[i]} · ${esc(a.role)}${t.selected(i)?' · Ваш довод':''}</summary>${citation(i)}<p>${esc(a.key)}</p></details>`).join('')}
   <h2>Новый вопрос</h2><p>${esc(c.extra)}</p>
   <p class="hi-dim">В тетради отмечено участие. Убедительность доводов обсудите вместе.</p>
   <div class="hi-actions">${link(n,'Урок '+n,'hi-btn')}<button data-repeat>Сыграть снова</button></div>
   <div class="hi-row">${inquiries.filter(a=>a.number!==n).map(a=>link('voices/'+a.number,a.title)).join('')}</div>`;
 function read(i:number){
   const card=c.cards[i];
   const busy=t.total===2&&!t.selected(i);
   t.open(i);
   const layer=sheet(letters[i]+' · '+card.role,`
     <div class="hi-eye">Фрагмент источника</div>${citation(i)}
     <p>${esc(card.ask)}</p><p class="hi-dim">${busy?'Уже выбрано два фрагмента. Чтобы заменить один из них, откройте его и снимите выбор.':'Объясните, что можно установить по этой строке.'}</p>
     <div class="hi-actions"><button class="hi-btn" data-cite ${busy?'disabled':''}>${t.selected(i)?'Снять выбор':'В доводы'}</button><button data-discuss>К столу</button></div>`);
   bind(layer,'[data-cite]',()=>{t.cite(i);layer.close()});
   bind(layer,'[data-discuss]',()=>layer.close());
   layer.addEventListener('close',()=>{
     if(!host.contains(target))return;
     draw('[data-reader="'+i+'"]');
   },{once:true});
 }
 const target=document.createElement('section');
 target.className='hi-list hi-council';
 host.replaceChildren(target);
 function draw(focus?:string){
   target.innerHTML=`<div class="hi-topics">${back('works','В мастерскую')}
     <button class="hi-link" data-rules>Как играть</button>
     <button class="hi-link" data-origin>${icon('book')} Источники</button></div>
     ${t.first<0?opening():t.complete?result():desk()}`;
   bind(target,'[data-rules]',()=>sheet('Четыре голоса',`
      <p>На игру уйдёт около 12 минут. Вчетвером распределите буквы. На большом экране одну роль может взять целая группа.</p>
      <p>1. Проведите голосование. Отметьте первую версию. Можно выбрать «Данных мало».</p>
      <p>2. Открывайте карточки в любом порядке. Прочтите выдержку, назовите источник и ответьте на вопрос своей роли.</p>
      <p>3. Нажмите «В доводы» у двух карточек. Сопоставьте их. Какую часть утверждения они помогают проверить? Проголосуйте ещё раз и сверьте вывод.</p>
      <p>По одному баллу за точную ссылку, связь двух фрагментов и ограничение вывода. Баллы выставляет учитель. Версию менять можно.</p>
      <small>Роли и ситуация учебные. Голосование не сохраняется. В тетради останется только отметка об участии.</small>`));
   bind(target,'[data-origin]',()=>sheet('Основания разбора',`
      <p>${esc(c.edition)}</p>
      <p>Здесь приведены фрагменты. Слова участников, утверждение для проверки и вопросы составлены для урока.</p>
      ${[['Открыть издание',c.url],...c.more??[]].map(([text,url])=>`<p><a class="hi-link" href="${esc(url)}" target="_blank" rel="noreferrer">${esc(text)} ↗</a></p>`).join('')}
      <small>Для перехода на сайт нужен интернет.</small>`));
   bind(target,'[data-reader]',b=>read(Number(b.dataset.reader)));
   bind(target,'[data-vote]',b=>{
     const v=Number(b.dataset.vote);
     if(t.first<0){t.initial(v);draw()}
     else{t.vote(v);draw('[data-vote="'+v+'"]')}
   });
   bind(target,'[data-conclude]',()=>{
     t.finish();if(!t.complete)return;
     const key='voices-'+n;
     if(!book.labs.includes(key)){book.labs.push(key);save()}
     draw();
   });
   bind(target,'[data-repeat]',()=>{t=table();draw()});
   if(focus)get(target,focus).focus({preventScroll:true});
   else{host.scrollTop=0;const title=get(target,'h1');title.tabIndex=-1;title.focus({preventScroll:true})}
 }
 draw();
}
