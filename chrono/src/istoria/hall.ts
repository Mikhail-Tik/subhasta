import { inquiries } from './inquiry';
import {tickets} from './editor';
import {blocks,block,item,cases,search,syllabus,instrument,chains} from './year';
import type { Exhibit, Story } from './model';
import { cabinet,display,poster } from './museum';
import { bind,esc,get,icon,link,path,sheet } from './ui';
import { labs,documents,type Room } from './routes';
import ride from '../open/gonets.webp';

export function tally({book}:Room){
 return cases.filter(s=>book.tasks[s.n]?.done).length;
}
const marker=(s:Story,{book}:Room)=>{
 const m=book.tasks[s.n];
 return m?.done?`<span class="hi-badge" aria-label="Пройдено">${icon('check')}</span>`:m?.step?`<span class="hi-note">В работе</span>`:'';
};
export const picture=(kind:Exhibit|'ride')=>{
 const src=kind==='ride'?ride:poster(kind);
 return src?`<img src="${src}" class="hi-thumb hi-${kind}" alt="">`:icon('book');
};
const featured=[
 {n:38,t:'Верфь Петра I',b:'Собрать корабль',to:'work/yards/38',intro:'После первой осады Азова нужны корабли. Почему их стали строить в Воронеже, вдали от моря?',art:'ship',small:'На верфь'},
 {n:18,t:'Цена хлеба',b:'Взять кошелёк',to:'work/bread/18',intro:'Париж, лето 1789 года. Сколько буханок купит на дневной заработок каменщик? А его ученик?',art:'scales',small:'В Париж'},
 {n:94,t:'Гонец',b:'В седло',to:'gonets',intro:'Под Бородином рассвет. Довези рапорт Кутузова до Можайска и узнай, почему солдаты идут с тобой в одну сторону.',art:'letter',small:'В седло'},
 {n:95,t:'Пропавшая строка',b:'Сверить рапорт',to:'work/gazette/95',intro:'Сражение уже позади. Что прочёл император и чего не увидели читатели петербургской газеты?',art:'press',small:'К станку'},
] as const;
export function hall(ctx:Room){
 const {host,book,signal}=ctx;
 let exhibit:ReturnType<typeof display>|undefined;
 const last=book.last?item(book.last):undefined;
 host.innerHTML=`<div class="hi-hall"><div class="hi-feature"></div>
 <nav class="hi-select" aria-label="Выбор сюжета">${featured.map((f,i)=>`<button data-feature="${i}" aria-pressed="false">${picture(f.to==='gonets'?'ride':f.art)}<span><small>Урок ${f.n}</small>${f.small}</span></button>`).join('')}</nav></div>`;
 const show=(i:number)=>{
   const f=featured[i],story=item(f.n)!;
   if(!story)return;
   exhibit?.dispose();
   const scene=get(host,'.hi-feature');
   scene.innerHTML=`<div class="hi-title">
     <div class="hi-eye"><i></i>Урок ${f.n} · ${esc(story.at)}</div>
     <h1>${f.t}</h1><p>${esc(f.intro)}</p>
     <div class="hi-feature-actions">${link(f.to,f.b,'hi-btn')}${link('all','Все 102 урока')}</div>
     ${last?`<a class="hi-continue" href="${path(last.n)}">${icon('book')} ${book.tasks[last.n]?.done?'Вернуться':'Продолжить'} · ${esc(last.title)}</a>`:'<div class="hi-dateline">XVIII — начало XIX века</div>'}
   </div>${cabinet(f.art)}`;
   exhibit=display(host,f.art);
   host.querySelectorAll<HTMLElement>('[data-feature]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.feature)===i)));
 };
 bind(host,'[data-feature]',b=>show(Number(b.dataset.feature)));
 show(0);
 signal.addEventListener('abort',()=>exhibit?.dispose(),{once:true});
}
export function catalog(ctx:Room,from:number){
 const {host,book}=ctx;
 const selected=blocks.find(b=>b.from===from);
 host.innerHTML=`<div class="hi-list"><div class="hi-split"><div><div class="hi-eye">34 урока всеобщей истории · 68 уроков истории России</div>
   <h1>История за год</h1></div>
   <label class="hi-query">${icon('search')} <input type="search" placeholder="Тема, имя, дата или № урока" aria-label="Поиск по урокам"></label></div>
 <div class="hi-library"><nav aria-label="Разделы" class="hi-sections">
  <button data-block="0">Весь курс <small>${tally(ctx)} / 102</small></button>
  ${blocks.map(b=>`<button data-block="${b.from}">${b.title}<small>${b.from}–${b.to}</small></button>`).join('')}
  <button data-block="todo">Осталось пройти <small>${102-tally(ctx)}</small></button>
  <button data-standard>О программе ${icon('book')}</button></nav>
 <div><div class="hi-result" role="status"></div><div class="hi-results"></div></div></div></div>`;
 let filter=String(selected?.from??0);
 const input=get<HTMLInputElement>(host,'input'),result=get(host,'.hi-results');
 function filterRows(){
   const list=search(cases.filter(c=>filter==='0'||(filter==='todo'?!book.tasks[c.n]?.done:block(c.n).from===+filter)),input.value);
   const caption=filter==='0'?'Весь курс':filter==='todo'?'Осталось пройти':block(Number(filter)).title;
   get(host,'.hi-result').textContent=caption+' · найдено '+list.length;
   host.querySelectorAll<HTMLElement>('[data-block]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.block===filter)));
   result.innerHTML=list.map(c=>`<a href="${path(c.n)}" class="hi-entry"><span class="hi-index">${c.n}</span><span><b>${esc(c.title)}</b>
     <small>${esc(syllabus(c.n).title)}</small></span>${marker(c,ctx)}${icon('thin')}</a>`).join('')||
      '<p>В этом разделе совпадений нет.</p><button class="hi-btn" data-all>Показать все уроки</button>';
   bind(host,'[data-all]',()=>{input.value='';filter='0';filterRows()});
 }
 input.oninput=()=>{if(input.value.trim())filter='0';filterRows()};
 bind(host,'[data-block]',button=>{
  filter=button.dataset.block!;input.value='';filterRows();
  history.replaceState(null,'',path(filter==='0'||filter==='todo'?'all':'all/'+filter));
  if(innerWidth>760)host.scrollTop=0;
 });
 bind(host,'[data-standard]',()=>sheet('Как устроен курс',`<p>Основа — Федеральная рабочая программа «История. 5–9 классы», Минпросвещения России, 2025. Поурочное планирование для 8 класса, с. 163–166. Предметные результаты, с. 49–50.</p>
 <p>Из 102 часов 34 отведены всеобщей истории и 68 — истории России. Номера совпадают с поурочным планом. К каждой теме мы составили короткий интерактивный сюжет для части урока. Подробный план работы с классом — в разделе «Учителю».</p>
 <p>Работа с местным материалом встроена в курс. Для проекта выбери конкретный музейный предмет или памятник своего региона.</p>
 <p>Тексты сцен — авторские. Предметы и роли реконструированы. Справка в каждом сюжете называет основания и позволяет отличить учебный пример от исторического свидетельства.</p>
 <small>Издание программы на сайте ЕДСОО — edsoo.ru, раздел «Рабочие программы». Страницы сверены для издания 2025 года. Сокращение «ФРП» обозначает федеральную рабочую программу.</small>`));
 filterRows();get(host,'[data-block="'+filter+'"]').scrollIntoView({block:'nearest',inline:'center'});
}
function card(url:string,label:string,sub:string,kind:Exhibit|'ride',complete:boolean){
 return `<a href="${path(url)}" class="hi-case">${picture(kind)}<span><small>${esc(sub)}</small><b>${esc(label)}</b></span>${icon(complete?'check':'thin')}</a>`;
}
export function works({host,book}:Room){
 host.innerHTML=`<div class="hi-list"><div class="hi-eye">От XVII века до 1825 года · реконструкции</div><h1>Мастерская</h1>
 <h2>По следам гонца</h2><div class="hi-cases">
 ${card('atlas/94','Карта похода','Урок 94 · 1812 год','compass',book.map)}
 ${card('gonets','Доставить донесение','Уроки 94–95 · Поездка в 3D','ride',book.road)}
 ${card('work/gazette/95','Сверить две версии','Урок 95 · Типография','press',book.labs.includes('gazette'))}</div>
 <h2>Попробовать руками</h2><div class="hi-cases">${Object.entries(labs).filter(([id])=>id!=='gazette').map(([id,l])=>card('work/'+id+'/'+l.n,l.name,'Урок '+l.n,item(l.n)!.exhibit,book.labs.includes(id))).join('')}</div>
 <h2>Разобрать подлинный текст</h2><div class="hi-cases">${Object.entries(documents).map(([n,t])=>card('source/'+n,t,'Урок '+n,item(+n)!.exhibit,book.labs.includes('doc-'+n))).join('')}</div>
 <h2>Четыре голоса</h2>
 <p>Отдайте по карточке каждому участнику. Удастся ли обосновать общее решение двумя фрагментами?</p>
 <div class="hi-cases">${inquiries.map(c=>card('voices/'+c.number,c.title,'Урок '+c.number+' · Обсуждение',item(c.number)!.exhibit,book.labs.includes('voices-'+c.number))).join('')}</div>
 <h2>Подготовить выставку</h2>
 <div class="hi-cases">${card('edit','Неверная этикетка',book.labels.length+' из '+tickets.length+' подписей','press',book.labels.length===tickets.length)}
 ${card('portrait/100','Исторический портрет','Составить биографию','letter',book.portrait.filter(x=>x.trim()).length===5)}
 ${card('time','В одно время','Россия и мир · 12 совпадений','compass',book.labs.includes('time'))}</div>
 <h2>Всем классом</h2>${link('team/94','Две команды · выбрать тему','hi-btn')}
 <h2>Пройти по теме</h2><div class="hi-paths">${chains.map(c=>`<details><summary>${esc(c.title)}</summary><p>${esc(c.detail)}</p><div class="hi-step-links">${c.steps.map(i=>link(i,i+' · '+item(i)!.title)).join('')}</div></details>`).join('')}</div>
 <h2>Исследовать свой край</h2>${link('project/90','Составить музейную подпись','hi-btn')}
 <h2>Коллекция в 3D</h2><div class="hi-cases">${Object.entries(instrument).map(([k,info])=>card('see/'+k,info.name,'Реконструкция',k as Exhibit,false)).join('')}</div></div>`;
}
export function objectRoom(ctx:Room,kind:Exhibit){
 const {host,signal}=ctx;
 const data=instrument[kind];
 host.innerHTML=`<div class="hi-collect"><div class="hi-stage">${cabinet(kind)}</div>
 <div><div class="hi-eye">Реконструкция</div><h1>${data.name}</h1><p>${esc(data.look)}</p>
 <div class="hi-steps">${data.scenes.map((s,i)=>`<button data-set="${i}" aria-pressed="${i===3}"><small>0${i+1}</small> ${s}</button>`).join('')}</div>
 <p class="hi-dim">${esc(data.proof)}</p>${link('works','Назад в мастерскую')}</div></div>`;
 const view=display(host,kind);signal.addEventListener('abort',()=>view.dispose(),{once:true});
 bind(host,'[data-set]',b=>{
  host.querySelectorAll('[data-set]').forEach(el=>el.setAttribute('aria-pressed',String(b===el)));
  view.select(Number(b.dataset.set));
 });
}
