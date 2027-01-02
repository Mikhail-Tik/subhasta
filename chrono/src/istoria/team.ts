import { blocks,cases,chains,item,topic } from './year';
import { shuffle } from './shuffle';
import { get,link,bind,icon,esc,sheet,path,back } from './ui';
import type { Room } from './routes';
import type { Story } from './model';
import './team.css';

export type Turn={s:Story;move:number;order:number[]};
export function flight(n:number,pack:string,seed:number):Turn[]{
 const src=pack.split('-');
 const origin=item(n)??item(94)!;
 const b=blocks[Number(src[1])];
 const trail=chains[Number(src[1])];
 const selection=src[0]==='chapter'&&b?cases.filter(s=>s.n>=b.from&&s.n<=b.to):src[0]==='path'&&trail?trail.steps.map(t=>item(t)!):[origin];
 // In a chapter, sample the beginning, middle and end. A short path includes every stop.
 const length=Math.min(6,selection.length);
 const rounds=selection.length===1?[origin,origin,origin]:src[0]==='chapter'?
   Array.from({length},(_,i)=>selection[Math.floor((i+(seed%9)/10)*selection.length/length)]):selection;
 return rounds.map((s,i)=>({s,move:pack==='lesson'?i:(seed+i)%3,order:shuffle(s.n,seed,i)}));
}
export function team({host}:Room,n:number){
 const origin=item(n)??item(94)!;
 const a=origin.n;
 host.innerHTML=`<div class="hi-classroom"><div class="hi-strip">${back('teacher/'+a,'К плану')}<span data-n="Класс">Игра на одном экране</span>
  <button data-rules>${icon('book')} Правила</button></div><div class="hi-deskplay"></div></div>`;
 const root=get(host,'.hi-deskplay');
 const rules=`<p>Разделите класс на две команды. Для каждой нужны три карточки с буквами А, Б и В. Их можно написать от руки.</p>
 <p>Попросите обе команды обсудить задачу и поднять по одной букве одновременно. На экране отметьте оба решения. До проверки выбор можно менять.</p>
 <p>За верное решение начисляется одно очко. За объяснение с опорой на факт можно добавить ещё одно каждой команде. Даже если ответ неверен, предложите найти ошибку и обосновать исправление.</p>
 <p>Время обсуждения выбирает учитель. Игра не записывается в тетрадь, имена вводить не требуется.</p>`;
 bind(host,'[data-rules]',()=>sheet('Две команды',rules));
 let set='lesson',turns:Turn[]=[],i=0,scores=[0,0],responses=[-1,-1],bonus=[false,false],seed=0;
 const reconsider=new Set<number>();
 const prepare=()=>{
  host.scrollTop=0;
  root.innerHTML=`<div class="hi-eye">Весь класс · две команды</div><h1>Чья версия убедительнее?</h1>
  <p>Выберите ответы на бумаге. Поднимите их одновременно. Учитель отметит обе версии на экране. За хороший довод команда получит ещё одно очко.</p>
  <label>Выберите маршрут
  <select data-pack>
  <option value="lesson">Урок ${a} · ${esc(origin.title)}</option>
  <optgroup label="Расследования">${chains.map((c,j)=>`<option value="path-${j}">${esc(c.title)}</option>`).join('')}</optgroup>
  <optgroup label="Повторение по разделам">${blocks.map((b,j)=>`<option value="chapter-${j}">${b.from}–${b.to} · ${esc(b.title)}</option>`).join('')}</optgroup></select></label>
  <p class="hi-scout"></p>
  <button class="hi-btn" data-begin>Начать игру ${icon('next')}</button>
  <p class="hi-dim">Без таймера. Счёт действует до выхода из игры.</p>`;
  const list=get<HTMLSelectElement>(root,'[data-pack]');
  list.value=set;
  function reset(){
   set=list.value;
   seed=Math.floor(Math.random()*900);
   turns=flight(a,set,seed);
   get(root,'.hi-scout').textContent=turns.length+' '+(turns.length<5?'раунда':'раундов')+' · '+(set==='lesson'?origin.at:turns.map(t=>t.s.n).join(' → '));
   scores=[0,0];i=0;reconsider.clear();
  }
  list.onchange=reset;reset();bind(root,'[data-begin]',challenge);
 };
 const names=['Команда 1','Команда 2'];
 const points=(team:number)=>scores[team]+Number(bonus[team]);
 const score=()=>names.map((name,j)=>`<div><span>${name}</span><b>${points(j)}</b></div>`).join('');
 const focus=()=>{
   host.scrollTop=0;
   const h=get(root,'h2');h.tabIndex=-1;h.focus({preventScroll:true});
 };
 function challenge(){
   const {s,move,order}=turns[i];
   responses=[-1,-1];bonus=[false,false];
   root.innerHTML=`<div class="hi-twosides"><div><div class="hi-eye">Раунд ${i+1} из ${turns.length} · ${esc(s.at)}</div>
   <h2>${esc(s.title)}</h2><p>${esc(s.intro)}</p>
   <p class="hi-dim">${s.mode==='sequence'?'Что стоит на месте № '+(move+1)+' в цепочке из трёх событий?':esc(s.task)}</p><h3>${esc(s.moves[move][0])}</h3>
   <ol>${order.map((v,k)=>`<li><b>${'АБВ'[k]}</b><span>${esc(s.moves[v][1])}</span></li>`).join('')}</ol></div>
   <aside><div class="hi-live">${score()}</div>
   ${names.map((name,j)=>`<fieldset><legend>${name}</legend>
    ${order.map((_,k)=>`<button data-side="${j}" data-v="${k}" aria-pressed="false">${'АБВ'[k]}</button>`).join('')}</fieldset>`).join('')}
   <button class="hi-btn" data-reveal disabled>Проверить ${icon('next')}</button></aside></div>`;
   const reveal=get<HTMLButtonElement>(root,'[data-reveal]');
   bind(root,'[data-side]',el=>{
    const t=Number(el.dataset.side);
    responses[t]=Number(el.dataset.v);
    root.querySelectorAll('[data-side="'+t+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
    reveal.disabled=responses.includes(-1);
   });
   reveal.onclick=resolve;focus();
 }
 function resolve(){
   const {s,move,order}=turns[i];
   const answer=order.indexOf(move);
   responses.forEach((k,t)=>{if(k===answer)scores[t]++;else reconsider.add(s.n)});
   root.innerHTML=`<div class="hi-twosides"><div>
   <div class="hi-eye">Урок ${s.n} · ${esc(topic(s.n))}</div><h2>${'АБВ'[answer]}. ${esc(s.moves[move][1])}</h2>
   <p>${esc(s.moves[move][2])}</p><blockquote>${esc(s.discuss)}</blockquote>
   <details><summary>Основание</summary><small>${esc(s.ref)}</small></details></div>
   <aside><div class="hi-live" aria-live="polite">${score()}</div>
   ${responses.map((r,t)=>`<div class="hi-vote">${names[t]} · ${'АБВ'[r]} · ${r===answer?'верно, +1':'нужна поправка'}</div>`).join('')}
   <p>Добавьте очко за обоснование или разбор ошибки.</p>
   ${names.map((name,j)=>`<button class="hi-small" data-extra="${j}" aria-pressed="false">${name} · за довод +1</button>`).join('')}
   <button class="hi-btn" data-accept>${i+1===turns.length?'Подвести итог':'Следующий раунд'} ${icon('next')}</button></aside></div>`;
   bind(root,'[data-extra]',el=>{
     const j=Number(el.dataset.extra);bonus[j]=!bonus[j];el.setAttribute('aria-pressed',String(bonus[j]));get(root,'.hi-live').innerHTML=score();
   });
   bind(root,'[data-accept]',()=>{
     scores=[points(0),points(1)];bonus=[false,false];
     if(++i<turns.length)challenge();else ending();
   });focus();
 }
 function ending(){
   const title=scores[0]===scores[1]?'Ничья':'Победила команда '+(scores[0]>scores[1]?1:2);
   root.innerHTML=`<div class="hi-eye">Итоги · ${turns.length} раундов</div><h2>${title}</h2>
    <div class="hi-live">${score()}</div>
    <p>${reconsider.size?'К каким сюжетам стоит вернуться?':'Все ответы верны. Предложите по одной ловушке для другой команды.'}</p>
    <div class="hi-stack">${[...reconsider].map(n=>link('teacher/'+n,n+' · '+item(n)!.title)).join('')}</div>
    <div class="hi-actions"><button class="hi-btn" data-rematch>Сыграть ещё</button>
    <a class="hi-link" href="${path('teacher/'+a)}">К плану урока</a></div>`;
   bind(root,'[data-rematch]',prepare);focus();
 }
 prepare();
}
