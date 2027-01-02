import {inquiries} from './inquiry';
import {seminar} from './data/seminar';
import {tickets} from './editor';
import './school.css';
import { clean, shuffle } from './record';
import { activities, type Room } from './routes';
import { blocks, cases, instrument, item, search, syllabus, topic } from './year';
import { bind, esc, get, icon, link, back, path, sheet, copyText, go } from './ui';
import { tally } from './hall';
import { clearRounds } from './activities';
import type { Story } from './model';

import { variants } from './shuffle';
export {variants};
const abc='АБВ';
const rubric=[
 'Выбраны и верно связаны все три свидетельства.',
 'В объяснении использованы две конкретные детали.',
 'Отмечено, какой вывод нельзя сделать по этим данным и чем его можно проверить.',
];
const rules='<ol>'+rubric.map(t=>'<li>'+t+'</li>').join('')+'</ol>';
const key=(s:Story)=>s.moves.map(([clue,answer,why],i)=>`<p><b>${i+1}${abc[variants(s).indexOf(i)]}. ${esc(clue)} · ${esc(answer)}</b><br>${esc(why)}</p>`).join('');
const choices=(s:Story)=>variants(s).map((j,k)=>`<p><b>${abc[k]}.</b> ${esc(s.moves[j][1])}</p>`).join('');
const questions=(s:Story)=>s.moves.map(([q],k)=>`<p><b>${k+1}.</b> ${esc(q)}</p>`).join('');
const blank=(n=2)=>'<div class="hi-lines">'+('<div></div>'.repeat(n))+'</div>';
export function paper(s:Story,solution:boolean){
 return `<header>История · 8 класс &nbsp; / &nbsp; ${topic(s.n)} · № ${s.n} &nbsp; / &nbsp; ${solution?'Для учителя':'Рабочий лист'}</header>
 <h1>${esc(s.title)}</h1><p>${esc(syllabus(s.n).title)} · ${esc(s.at)}</p>
 ${solution?`<h2>Ключ к рабочему листу</h2>${key(s)}
 <h2>Вывод</h2><p>${esc(s.end)}</p><p>${esc(s.discuss)}</p>
 <h2>Критерии для разбора</h2>${rules}
 <p>Опора для класса. ${esc(s.hint)}</p><p>Граница реконструкции. ${esc(instrument[s.exhibit].proof)}</p>
 <p>${esc(s.ref)}</p>`:`<p>${esc(s.intro)}</p>
 <h2>1. ${esc(s.task)}</h2>
 <div class="hi-columns"><div>${questions(s)}</div><div>${choices(s)}</div></div>
 <p>Впиши буквы по порядку &nbsp; 1 ____ &nbsp;&nbsp; 2 ____ &nbsp;&nbsp; 3 ____</p>
 <h2>2. Отстаивай свою версию</h2><p>${esc(s.discuss)} Используй две детали.</p>${blank(4)}
 <h2>3. Проверь границы вывода</h2><p>Чего нельзя установить по этой реконструкции? Какой источник ты бы искал?</p>${blank(3)}`}
 <footer>ФРП «История. 5–9 классы», 2025, с. ${syllabus(s.n).page} · Учебная реконструкция</footer>`;
}
function printSheet(body:string){
 document.querySelector('.hi-print')?.remove();
 const page=document.createElement('article');
 page.className='hi-print';page.innerHTML=body;document.body.append(page);
 window.addEventListener('afterprint',()=>page.remove(),{once:true});
 window.print();
}
function board(s:Story){
 const dialog=document.createElement('dialog');
 dialog.className='hi-layer hi-board';
 dialog.setAttribute('aria-label','Задание на доске');
 dialog.innerHTML=`<div class="hi-desk"><div class="hi-split"><span class="hi-eye">Урок ${s.n} · ${esc(s.at)}</span><button class="hi-round" data-close aria-label="Закрыть">${icon('close')}</button></div><div data-screen></div>
 <div class="hi-actions"><button data-prev>Назад</button><span role="status"></span><button class="hi-btn" data-next></button></div></div>`;
 document.body.append(dialog);dialog.onclose=()=>dialog.remove();
 const slides=[
  `<h1>${esc(s.title)}</h1><p>${esc(s.intro)}</p><p>Предложите две версии. Что понадобится для проверки?</p>`,
  `<h2>${esc(s.task)}</h2><div class="hi-columns"><div>${questions(s)}</div><div>${choices(s)}</div></div><p>Запишите три буквы в нужном порядке.</p>`,
  ...s.moves.map(([q,a,why],i)=>`<p>${i+1}. ${esc(q)}</p><h2>${abc[variants(s).indexOf(i)]}. ${esc(a)}</h2><p>${esc(why)}</p>`),
  `<h2>${esc(s.discuss)}</h2><p>В защиту своей версии приведите два свидетельства. Назовите одно сомнение.</p>`,
  `<h2>Сверим вывод</h2><p>${esc(s.end)}</p><small>${esc(s.ref)}</small>`,
 ];
 let i=0;
 const next=get<HTMLButtonElement>(dialog,'[data-next]'),prev=get<HTMLButtonElement>(dialog,'[data-prev]');
 function show(){
  get(dialog,'[data-screen]').innerHTML=slides[i];get(dialog,'[role=status]').textContent=(i+1)+' / '+slides.length;
  prev.disabled=i===0;next.textContent=i===1?'Открыть первый ответ':i===6?'Закончить':'Дальше';
  dialog.scrollTop=0;
 }
 next.onclick=()=>{if(i===6)dialog.close();else{i++;show()}};
 prev.onclick=()=>{if(i>0){i--;show()}};
 dialog.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();(e.key==='ArrowLeft'?prev:next).click()}};
 bind(dialog,'[data-close]',()=>dialog.close());show();dialog.showModal();next.focus();
}
const textSkill={sequence:'Восстановить ход событий и обосновать переход между ними.',find:'Выбрать свидетельство для каждого вывода и указать пределы доказательства.',match:'Связать понятия с признаками и объяснить две связи.'};
export function teacher(ctx:Room,s:Story){
 const {host,standalone}=ctx;
 const n=s.n,extra=activities(n),extension=seminar[n];
 const plan=[
 ['0–4','Первая версия',s.intro+' Попросите записать догадку до показа вариантов.'],
 ['4–12','Проверка контекста','Обозначьте на карте и на линии времени место действия. '+s.at+'. Подберите в учебнике параграф по теме «'+syllabus(n).title+'». Обсудите, что можно узнать по модели «'+instrument[s.exhibit].name+'».'],
 ['12–22','Работа в парах',s.task+' Один ученик выбирает, другой ищет возражение. Поменяйтесь ролями после первого хода. Сверьте три решения на доске.'],
 ['22–33','Обсуждение',s.discuss+' '+(extra.length?'Выберите одно занятие ниже, чтобы собрать дополнительные аргументы.':'Сопоставьте две детали из задания с изложением в учебнике. Назовите недостающий источник.')],
 ['33–40','Выходной билет','На обороте листа запишите первоначальную версию, что заставило её уточнить и один вопрос, оставшийся без ответа.'],
 ];
 host.innerHTML=`<div class="hi-list hi-school">
 <div class="hi-eye">Учителю · ${topic(n)} · 40 минут</div><h1>${esc(s.title)}</h1>
 <div class="hi-actions"><button data-subject>${icon('search')} Урок ${n} из 102 · Сменить</button>
 <button data-board class="hi-btn">На доску ${icon('expand')}</button>${link('team/'+n,'Две команды','hi-small')}${link(n,'Пройти урок')}</div>
 <div class="hi-double"><section>
 <h2>${esc(syllabus(n).title)}</h2><p>${textSkill[s.mode]}</p>
 ${plan.map(([time,t,p])=>`<div class="hi-timing"><b>${time} <span>мин</span></b><div><h3>${t}</h3><p>${esc(p)}</p></div></div>`).join('')}
 <h3>Если нужно помочь</h3><p>${esc(s.hint)}</p>
 ${extension?`<h2>${esc(extension.title)}</h2>
 <div class="hi-eye">Углубление · вместо обсуждения или домой</div><p>${esc(extension.ask)}</p>
 <details><summary>Ориентиры ответа</summary><p>${esc(extension.guide)}</p><small>${esc(extension.ref)}</small></details>
 <button class="hi-small" data-print-more>Распечатать для обсуждения</button><br><br>`:''}
 <h3>Связать с другой темой</h3><p>${esc(s.bridge||'Каким новым источником можно проверить полученный вывод? Предложите два варианта и назовите их ограничения.')}</p>
 ${s.link?link(s.link,s.link+' · '+item(s.link)!.title):''}
 </section><aside>
 <h2>Для класса</h2><p>Один экран на всех или работа в парах. Для печати достаточно чёрно-белого принтера. Ключ выводится отдельно.</p>
 <div class="hi-stack"><button data-print class="hi-btn">Печать задания</button><button data-key class="hi-small">Печать ключа</button>
 <button data-copy class="hi-small">${standalone?'Скопировать задание':'Скопировать ссылку на урок'}</button></div>
 <details><summary>Ответы и критерии</summary>${key(s)}<b>${esc(s.end)}</b>${rules}<small>Обсудите каждый критерий отдельно. Число попыток в тетради не заменяет оценку.</small></details>
 <details><summary>Источники и допущения</summary><p>${esc(s.ref)}</p><p>${esc(instrument[s.exhibit].proof)}</p><p>Минпросвещения России. Федеральная рабочая программа «История. 5–9 классы», 2025, с. 49–50, ${syllabus(n).page}.</p></details>
 <details><summary>Как провести без интернета</summary><p>Заранее сохраните отдельный файл курса и откройте его в браузере. Продиктуйте номер урока. В разделе «Уроки» введите его в поиск. Если 3D недоступно, используйте иллюстрацию и лист. Для поездки нужен WebGL 2.</p><p>На общем компьютере тетрадь общая. Попросите класс работать на бумаге. Для ответов на доске используйте стрелки влево и вправо. Этот режим не меняет тетрадь.</p></details>
 <h2>К этому занятию</h2>
 <div class="hi-stack">${extra.map(e=>link(e.url,e.title)).join('')}${link('see/'+s.exhibit,instrument[s.exhibit].name)}${extra.some(e=>e.url.startsWith('project/'))?'':link('project/'+n,'История края')}${link('time','В одно время')}</div>
 </aside></div></div>`;
 bind(host,'[data-subject]',()=>{
  const d=sheet('Выберите урок','<label class="hi-query">'+icon('search')+'<input type="search" placeholder="Имя, тема или номер" aria-label="Поиск"></label><div data-sorted></div>');
  const input=get<HTMLInputElement>(d,'input'),rows=get(d,'[data-sorted]');
  const update=()=>{
   rows.innerHTML=search(cases,input.value).map(c=>`<a href="${path('teacher/'+c.n)}" class="hi-entry"><span class="hi-index">${c.n}</span><span>${esc(c.title)}<br><small>${esc(syllabus(c.n).title)}</small></span></a>`).join('')||'<p>Попробуйте другой запрос.</p>';
   bind(rows,'a',()=>d.close());
  };
  input.oninput=update;update();input.focus();
 });
 bind(host,'[data-copy]',el=>copyText(standalone?`Откройте «История · 8 класс» → «Уроки». Введите в поиск ${n} · «${s.title}». ${s.task} ${s.discuss}`:location.href.split('#')[0]+path(n),el));
 bind(host,'[data-print]',()=>printSheet(paper(s,false)));
 bind(host,'[data-key]',()=>printSheet(paper(s,true)));
 if(extension)bind(host,'[data-print-more]',()=>printSheet(`<header>История · 8 класс · урок ${n} · обсуждение</header>
  <h1>${esc(extension.title)}</h1><p>${esc(extension.ask)}</p><h2>Первый довод</h2>${blank(4)}
  <h2>Пример или свидетельство</h2>${blank(4)}<h2>Возражение</h2>${blank(4)}<h2>Уточнённый вывод</h2>${blank(4)}
  <footer>${esc(extension.ref)}</footer>`));
 bind(host,'[data-board]',()=>board(s));
}

const localFields=[
 ['Что за вещь и где она хранится','Местный памятник, предмет, карта или запись XVIII — первой четверти XIX века. Где это можно проверить?'],
 ['Паспорт источника','Укажи название, автора, дату и место создания, музей и номер или издание и страницу. Отметь пробелы.'],
 ['Две наблюдаемые детали','Опиши, что видишь. Какую деталь легко пропустить?'],
 ['Связь с событием курса','Сопоставь с другим источником или учебником. В чём они сходятся или расходятся?'],
 ['Подпись для посетителей','В трёх предложениях объясни, о чём говорит вещь. Отдельно отметь предположение и его границы.'],
];
const biography=[
 ['Человек и эпоха','Укажи имя, годы жизни и должность или занятие. Отметь одно важное обстоятельство его времени.'],
 ['Два источника','Укажи авторов, даты, название и страницу или музейный номер. Объясни, почему один свидетель мог не согласиться с другим.'],
 ['Решение и его последствия','Назови один выбор, возможную альтернативу и последствия для двух разных групп.'],
 ['Версия и возражение','Сопоставь два суждения о человеке. Приведи довод за каждое. С чем не согласен ты?'],
 ['Твой портрет в трёх предложениях','Назови поступок, подкрепи свою оценку фактом и укажи, чего нам пока не хватает для уверенности.'],
];
export function project({host,save,book}:Room,n:number,person=false){
 const fields=person?biography:localFields,field=person?'portrait':'project';
 const title=person?'Исторический портрет':'Музей моего края';
 const s=item(n)!;
 host.innerHTML=`<div class="hi-list hi-school hi-project">${back(n,'К уроку '+n)}
 <div class="hi-eye">${title} · общий черновик</div><h1>${person?'Человек и его выбор':'Вещь из твоего региона'}</h1>
 <p>${person?'Выбери деятеля XVIII или начала XIX века. Покажи его современникам и сегодняшнему зрителю. В чём их оценки могут разойтись?':'Представь, что в музей заглянул класс из другого города. Что стоит показать гостям? Выбери один экспонат. Если есть только поздняя копия, укажи дату копии отдельно.'}</p>
 <p class="hi-dim">Тема для поиска · ${esc(syllabus(n).title)}. ${esc(s.discuss)}</p>
 <p>Не записывай личные данные. Черновик этого проекта один на все уроки в этом браузере. На общем устройстве его увидит следующий ученик.</p>
 ${fields.map(([h,t],i)=>`<label><b>${i+1}. ${h}</b><small>${t}</small><textarea rows="3" maxlength="650" data-note="${i}">${esc(book[field][i])}</textarea></label>`).join('')}
 <div class="hi-actions"><button data-label class="hi-btn">Показать результат</button><button data-copy>Скопировать</button><button data-project-print>Распечатать</button></div><p role="status"></p>
 ${link('journal','В тетрадь')}</div>`;
 const state=()=>get(host,'[role=status]').textContent='Заполнено полей · '+book[field].filter(x=>x.trim()).length+' из 5';
 const value=(i:number)=>book[field][i]?.trim()||'';
 const written=()=>fields.map(([h],i)=>h+'\n'+value(i)).join('\n\n');
 host.querySelectorAll<HTMLTextAreaElement>('[data-note]').forEach(area=>area.oninput=()=>{
  book[field][Number(area.dataset.note)]=area.value.slice(0,650);save();state();
 });
 state();
 bind(host,'[data-label]',()=>sheet(title,`<h3>${esc(value(0)||(person?'Имя героя':'Название экспоната'))}</h3><p>${esc(value(4)||'Напиши вывод в последнем поле.')}</p><small>${esc(value(1)||'Добавь сведения об источниках.')}</small><hr><p>Проверь, можно ли найти источник по описанию. Различает ли читатель факт и твою оценку?</p>`));
 bind(host,'[data-copy]',el=>copyText(written(),el));
 bind(host,'[data-project-print]',()=>printSheet('<header>История · 8 класс · '+title+'</header>'+fields.map(([h,t],i)=>`<h2>${h}</h2>${value(i)?'<p>'+esc(value(i))+'</p>':'<p>'+t+'</p>'+blank()}`).join('')));
}
export function journal(ctx:Room){
 const {host,save,book}=ctx,count=tally(ctx);
 const difficult=cases.filter(c=>{const m=book.tasks[c.n];return m?.done&&!m.first&&!book.recalled.includes(c.n)});
 const last=item(book.last);
 host.innerHTML=`<div class="hi-list hi-school">
 <div class="hi-eye">Тетрадь на этом устройстве</div><h1>Пройдено ${count} из 102</h1>
 <div class="hi-actions">${last?link(last.n,'Урок '+last.n+' · '+last.title,'hi-btn'):link('all','Выбрать урок','hi-btn')}${link('review','Проверить себя')}${link('time','В одно время')}</div>
 <div class="hi-double"><section><h2>По разделам</h2>${blocks.map(b=>{
   const list=cases.filter(c=>c.n>=b.from&&c.n<=b.to),t=list.filter(c=>book.tasks[c.n]?.done).length;
   return `<details><summary><span class="hi-fraction">${t} / ${list.length}</span>${b.title}<progress value="${t}" max="${list.length}"></progress></summary>
   ${list.map(c=>`<a class="hi-entry" href="${path(c.n)}"><span class="hi-index">${c.n}</span><span>${esc(c.title)}<br><small>${book.tasks[c.n]?.done?book.recalled.includes(c.n)?'Повторено':book.tasks[c.n].first?'Самостоятельно':'С разбором':book.tasks[c.n]?.step?'В работе':'Начать'}</small></span>${icon('thin')}</a>`).join('')}</details>`;
 }).join('')}</section><aside>
 <h2>Личные открытия</h2>
 <div class="hi-rewards">${([
 [book.map,'Картограф','atlas/94','Проследи путь армий'],
 [book.road,'Гонец','gonets','Доставь донесение'],
 [book.labs.includes('gazette'),'Редактор','work/gazette/95','Сверь две версии рапорта'],
 [inquiries.every(c=>book.labs.includes('voices-'+c.number)),'Круглый стол','works','Обсуди четыре дела в «Четырёх голосах»'],
 [book.labs.includes('time'),'Хронист','time','Сопоставь события'],
 [book.labs.filter(k=>k.startsWith('doc-')).length===6,'Архивист','works','Изучи шесть источников'],
 ] as const).map(([won,t,u,h])=>`<a href="${path(u)}" class="${won?'hi-won':''}">${icon(won?'medal':'compass')}<span>${t}<small>${won?'Получено':h}</small></span></a>`).join('')}</div>
 ${link('edit','Музей · '+book.labels.length+' из '+tickets.length+' подписей')}
 <h2>Вспомнить</h2><p>${difficult.length?'В этих сюжетах пригодилась помощь или были ошибки. Можно проверить себя ещё раз.':'Для тренировки соберём до пяти коротких вопросов из разных сюжетов.'}</p>
 ${difficult.slice(0,5).map(s=>'<p>'+link(s.n,s.title)+'</p>').join('')}
 ${link('review','Начать повторение','hi-btn')}
 <h2>Музей моего края</h2>${link('project/90',book.project.some(Boolean)?'Продолжить черновик':'Составить подпись')}
 <h2>Исторический портрет</h2>${link('portrait/100',book.portrait.some(Boolean)?'Продолжить портрет':'Написать портрет')}
 </aside></div>
 <div class="hi-storage"><p>Отметки, повторы и черновики хранятся в этом браузере, если доступна его память. На общем устройстве это общая тетрадь. Здесь нет оценок и отправки учителю.</p>
 <button class="hi-small" data-clear>Очистить тетрадь</button></div></div>`;
 bind(host,'[data-clear]',()=>{
   const d=sheet('Начать заново?','<p>Исчезнут все отметки этого курса и оба черновика в этом браузере. Отменить очистку нельзя.</p><div class="hi-actions"><button data-stop>Оставить</button><button class="hi-btn" data-ok>Очистить</button></div>');
   bind(d,'[data-stop]',()=>d.close());
   bind(d,'[data-ok]',()=>{d.close();Object.assign(book,clean());save(true);clearRounds();journal(ctx);host.scrollTop=0});
 });
}
export function review({host,book,save}:Room){
 const studied=cases.filter(s=>book.tasks[s.n]?.done);
 const mix=studied.length?studied:[38,18,48,95,86].map(n=>item(n)!);
 const priority=(s:Story)=>book.recalled.includes(s.n)?2:book.tasks[s.n]?.first?1:0;
 const list=mix.map(s=>({s,rand:Math.random()})).sort((a,b)=>priority(a.s)-priority(b.s)||a.rand-b.rand).slice(0,5);
 let i=0;
 const again:number[]=[];
 host.innerHTML=`<div class="hi-list hi-school hi-practice">${back('journal','К тетради')}<div data-round></div></div>`;
 const box=get(host,'[data-round]');
 function paint(){
  if(i===list.length){
   box.innerHTML=`<h1>Вспомнили ${i-again.length} из ${i}</h1><p>Засчитаны ответы с первой попытки. Основные уроки нужно пройти отдельно.</p>
   ${again.map(n=>'<p>'+link(n,'Разобрать · '+item(n)!.title)+'</p>').join('')}
   <div class="hi-actions"><button class="hi-btn" data-again>Ещё раунд</button>${link('journal','К тетради')}</div>`;
   bind(box,'[data-again]',()=>go('review/'+Date.now()));return;
  }
  const {s}=list[i],j=Math.floor(Math.random()*3),[q,a,why]=s.moves[j];
  box.innerHTML=`<p class="hi-eye">${studied.length?'Повторение':'Пробный раунд'} · ${i+1} из ${list.length} · ${esc(s.at)}</p>
  <h2>${esc(s.title)}</h2><p>${esc(s.intro)}</p><p>${s.mode==='sequence'?'Какое событие поставить на место № '+(j+1)+'?':esc(s.task)}</p>
  <h3>${esc(q)}</h3><div class="hi-choices">${shuffle(s.n,i,j).map(k=>`<button data-pick="${k}">${esc(s.moves[k][1])}${icon('thin')}</button>`).join('')}</div>`;
  bind(box,'[data-pick]',el=>{
    const right=Number(el.dataset.pick)===j;
    if(!right){again.push(s.n);book.recalled=book.recalled.filter(n=>n!==s.n)}
    else if(studied.length&&!book.recalled.includes(s.n))book.recalled.push(s.n);
    save();
    box.innerHTML=`<p class="hi-eye">${right?'Верно':'Вернёмся к этой теме'}</p><h2>${esc(a)}</h2><p>${esc(why)}</p>
    <button data-further class="hi-btn">${i+1===list.length?'Результат':'Дальше'} ${icon('next')}</button>`;
    bind(box,'[data-further]',()=>{i++;paint();host.scrollTop=0;get<HTMLElement>(box,'button').focus({preventScroll:true})});
    get(box,'[data-further]').focus();
  });
 }
 paint();
}
