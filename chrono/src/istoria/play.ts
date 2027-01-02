import {seminar} from './data/seminar';
import { block,instrument,syllabus,topic,item,isNumber } from './year';
import type { Story } from './model';
import { cabinet,display } from './museum';
import { beginAgain,empty,step,shuffle } from './record';
import { get,esc,bind,link,back,icon,sheet } from './ui';
import { shortcuts,type Room } from './routes';

const stepWord={match:'Найди пару',sequence:'Восстанови порядок',find:'Найди свидетельство'};
export function details(s:Story){
 const data=instrument[s.exhibit];
 sheet('Что известно',`<p class="hi-eye">${esc(s.at)}</p><h3>${esc(s.title)}</h3><p>${esc(s.intro)}</p>
 <h3>На чём основан сюжет</h3><p>${esc(s.ref)}</p>
 <h3>Что воссоздано</h3><p>Обстановка и поручение ученику придуманы для разбора темы. ${esc(data.proof)}</p>
 <h3>Место в программе</h3><p>${topic(s.n)} · урок ${s.n}. ${esc(syllabus(s.n).title)}.</p>
 <small>Минпросвещения России. Федеральная рабочая программа основного общего образования, «История. 5–9 классы», 2025, с. ${syllabus(s.n).page}. Изложения написаны для занятия. Страницы школьного учебника не воспроизводятся.</small>`);
}
export function lesson(ctx:Room,s:Story,repeat=false){
 const {book,save,host,signal}=ctx,n=s.n;
 const mark=book.tasks[n]=repeat?beginAgain(book.tasks[n]??empty()):book.tasks[n]??empty();
 book.last=n;save();
 host.innerHTML=`<div class="hi-strip">${back('all/'+block(n).from,'Все уроки')}<span data-n="Урок ${n}">${topic(n)} · ${n} / 102</span><button data-refs>${icon('book')} Источники</button></div>
 <div class="hi-room">
   <div class="hi-stage">${cabinet(s.exhibit)}
    <div class="hi-ident"><span>${esc(instrument[s.exhibit].name)}</span> · реконструкция</div>
    <div class="hi-passage" aria-label="Отдельные занятия">${shortcuts(n)}</div>
   </div>
   <div class="hi-story">
    <div class="hi-eye">${esc(s.at)}</div><h1 tabindex="-1">${esc(s.title)}</h1>
    <p class="hi-intro">${esc(s.intro)}</p>
    <div class="hi-game"></div>
   </div>
 </div>`;
 bind(host,'[data-refs]',()=>details(s));
 const game=get(host,'.hi-game');
 let seen=mark.step,order=shuffle(n,mark.round),picks:number[]=[],highlight=-1;
 if(s.mode==='sequence'&&order.join('')==='012')order=[2,1,0];
 const view=display(host,s.exhibit,seen);
 signal.addEventListener('abort',()=>view.dispose(),{once:true});
 const focus=(q:string)=>{
   const target=game.querySelector<HTMLElement>(q);
   if(!target)return;
   target.focus({preventScroll:true});
   const r=target.getBoundingClientRect();
   if(r.bottom>innerHeight||r.top<0)target.scrollIntoView({block:'nearest'});
 };
 function reveal(answers:number[]){
   const i=mark.step;
   game.innerHTML=`<div class="hi-good"><span class="hi-eye">${icon('check')} ${i===3?'Разбор завершён':'Связь найдена'}</span>
     ${answers.map(a=>`<h3>${esc(s.moves[a][1])}</h3><p>${esc(s.moves[a][2])}</p>`).join('')}</div>
     <button class="hi-btn" data-on>${i===3?'Сделать вывод':'Дальше'} ${icon('next')}</button>`;
   bind(game,'[data-on]',()=>{seen=mark.step;paint();focus('.hi-question, .hi-sum h2')});
   focus('[data-on]');
 }
 function solved(){
   const direct=s.link&&s.link!==n?item(s.link):undefined;
   const next=n+1;
   game.innerHTML=`<div class="hi-sum"><div class="hi-eye">${icon('medal')} ${mark.first?'Самостоятельно':'Пройдено с разбором'}</div>
    <h2 tabindex="-1">Что удалось выяснить</h2><p>${esc(s.end)}</p>
    <blockquote>${esc(s.discuss)}</blockquote>
    <details><summary>Почему так</summary>${s.moves.map(([a,b,c])=>`<p><b>${esc(a)} · ${esc(b)}</b><br>${esc(c)}</p>`).join('')}</details>
    ${seminar[n]?`<details><summary>Вопрос для исследования · ${esc(seminar[n].title)}</summary><p>${esc(seminar[n].ask)}</p><small>${esc(seminar[n].ref)}</small></details>`:''}
    ${direct?`<p class="hi-next-note">${esc(s.bridge)}</p>${link(direct.n,direct.title,'hi-btn')}`:''}
    <div class="hi-row">${isNumber(next)&&next!==direct?.n?link(next,'Урок '+next):''}${n===102?link('journal','Итоги года'):''}
    <button data-retry>${icon('rotate')} Ещё раз</button>${link('teacher/'+n,'Учителю')}</div></div>`;
   bind(game,'[data-retry]',()=>{
    Object.assign(mark,beginAgain(mark));seen=0;picks=[];highlight=-1;
    order=shuffle(n,mark.round);if(s.mode==='sequence'&&order.join('')==='012')order=[2,1,0];
    save();view.select(0);viewReset();paint();focus('.hi-question');
   });
 }
 function viewReset(){host.querySelector<HTMLButtonElement>('[data-zoom="rotate"]')?.click()}
 function hint(msg:string){
   const note=get(game,'.hi-hint');note.textContent=msg;note.hidden=false;
   if(note.getBoundingClientRect().bottom>innerHeight)note.scrollIntoView({block:'nearest'});
 }
 function answer(id:number){
   const index=mark.step;
   if(step(mark,id)){
    save();view.select(mark.step);reveal([index]);
   }else{
    save();get(game,`[data-choose="${id}"]`).classList.add('hi-miss');
    hint('Попробуй ещё раз. '+s.hint);
   }
 }
 function sort(){
  const slots=get(game,'.hi-rank'),menu=get(game,'.hi-choices');
  slots.innerHTML=s.moves.map(([clue],i)=>{
   const j=picks[i],filled=j!==undefined;
   return `<button class="${filled?'hi-set':''}" data-place="${i}" aria-label="${i+1}. ${esc(filled?s.moves[j][1]+'. Убрать':clue)}" ${filled?'':'aria-disabled="true"'}><b>${i+1}</b> ${esc(filled?s.moves[j][1]:clue)}${filled?icon('close'):''}</button>`;
  }).join('');
  menu.innerHTML=order.filter(k=>!picks.includes(k)).map(k=>`<button draggable="true" data-part="${k}">${icon('plus')}${esc(s.moves[k][1])}</button>`).join('');
  const check=get<HTMLButtonElement>(game,'[data-order]');check.disabled=picks.length<3;
  const choose=(k:number)=>{
    if(!order.includes(k)||picks.includes(k))return;
    picks.push(k);view.select(picks.length);sort();focus(picks.length===3?'[data-order]':'[data-part]');
  };
  bind(menu,'[data-part]',b=>choose(Number(b.dataset.part)));
  menu.querySelectorAll<HTMLElement>('[data-part]').forEach(b=>b.ondragstart=e=>e.dataTransfer?.setData('text/plain','move-'+b.dataset.part));
  slots.querySelectorAll<HTMLElement>('[data-place]').forEach(b=>{
    const i=Number(b.dataset.place);
    b.ondragover=e=>e.preventDefault();
    b.ondrop=e=>{
      e.preventDefault();const part=e.dataTransfer?.getData('text/plain');
      if(!part||!/^move-[012]$/.test(part))return;
      const k=Number(part.slice(-1));
      if(!picks.includes(k)){picks.splice(i,0,k);view.select(picks.length);sort()}
    };
    b.onclick=()=>{if(i<picks.length){picks.splice(i,1);view.select(picks.length);sort();focus('[data-part]')}};
  });
  bind(game,'[data-order]',()=>{
    if(picks.length!==3)return;
    const wrong=picks.findIndex((p,i)=>i!==p);
    if(wrong!==-1){
      mark.misses++;save();
      get(game,`[data-place="${wrong}"]`).classList.add('hi-miss');
      hint('Проверь место '+(wrong+1)+'. Нажми на строку, чтобы её убрать. '+s.hint);return;
    }
    picks.forEach(i=>step(mark,i));save();view.select(3);reveal(picks);
  });
 }
 function paint(){
   if(mark.step===3){solved();return}
   const seq=s.mode==='sequence',paired=s.mode==='match';
   const clue=s.moves[mark.step][0];
   const prompt=seq?s.task:clue;
   game.innerHTML=`<div class="hi-meta"><span>${stepWord[s.mode]}</span>
     <span>${seq?'Три шага':`Шаг ${mark.step+1} из 3`}</span></div>
    ${seq?'':`<p class="hi-instruction">${esc(s.task)}</p>`}
    <h2 class="hi-question" tabindex="-1">${esc(prompt)}</h2>
    ${seq?`<div class="hi-rank"></div><p class="hi-instruction">Нажимай в нужном порядке. Повторное нажатие уберёт строку.</p><div class="hi-choices"></div>
     <button data-order class="hi-btn" disabled>Проверить порядок ${icon('next')}</button>`:paired?
     `<div class="hi-pairs">${shuffle(n,mark.round,mark.step).map(i=>`<button data-choice="${i}" data-choose="${i}" aria-pressed="false">${esc(s.moves[i][1])}</button>`).join('')}</div><button class="hi-btn" data-prove disabled>Соединить ${icon('next')}</button>`:
     `<div class="hi-choices">${shuffle(n,mark.round,mark.step*2).map(i=>`<button data-choose="${i}">${esc(s.moves[i][1])}${icon('thin')}</button>`).join('')}</div>`}
     <p class="hi-hint" role="status" hidden></p>
     <div class="hi-row"><button data-reason>${icon('light')} Подсказка</button>${link('teacher/'+n,'Учителю')}</div>`;
   if(seq)sort();
   else if(paired){
    const button=get<HTMLButtonElement>(game,'[data-prove]');
    bind(game,'[data-choice]',b=>{
      highlight=Number(b.dataset.choice);
      game.querySelectorAll('[data-choice]').forEach(el=>el.setAttribute('aria-pressed',String(b===el)));
      button.disabled=false;
    });
    button.onclick=()=>{if(highlight>=0)answer(highlight);highlight=-1};
   }else bind(game,'[data-choose]',b=>answer(Number(b.dataset.choose)));
   bind(game,'[data-reason]',()=>{mark.helped=true;save();hint(s.hint)});
 }
 paint();
}
