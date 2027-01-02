import './practical.css';
import { item, instrument } from './year';
import { cabinet, display } from './museum';
import type { Actions } from './activities';
import { labs, type Room } from './routes';
import { esc, bind, get, icon, sheet } from './ui';
import type { Exhibit } from './model';

const staff='М. В. Ломоносов, Полное собрание сочинений, т. 10, письмо 45 к И. И. Шувалову, с. 513–514, примечания на с. 832–834. Проект регламента московских гимназий, т. 9, документ 288, § 1, с. 443–444. ФЭБ, ИМЛИ РАН.';
const cost='Ch.-L. Chassin (ред.). Les élections et les cahiers de Paris en 1789. Париж, 1889, т. III, с. 597. Старая и новая цена в постановлении выборщиков. Для 14 июля старая цена — оценка. K. Derejski. Unfulfilled Dreams? The Financial Situation of Workers in Paris and the Department of Loir-et-Cher between 1789 and 1795, с. 18–20, табл. 1. В таблице использованы данные за 1789 и 1790 годы. Дневная ставка не гарантирует работу каждый день.';
const info:Record<string,[Exhibit,string,string,string]>={
 france:['scales','Кому дать голос?','Версаль · весна 1789 года','В игре условны и суммы, и позиции представителей. Во Франции различались налоги, льготы и местные обычаи. Привилегии не освобождали поголовно от всех платежей.'],
 bread:['scales','За прилавком булочника','Париж · июль 1789 года',cost],
 taxes:['scales','Две избы','Первая ревизия · Россия','Две вымышленные семьи помещичьих крестьян. Показываем основание для начисления налога по ревизским спискам. Имена и возраст придуманы. В действительности община могла распределять платёж по-своему.'],
 school:['letter','Кто сядет за парту?','Москва · 1754–1755 годы',staff],
 gazette:['press','Пропавшая строка','Петербург · август 1812 года','Все даты по старому стилю. Цитата приведена по изданию Богдановича. О пропуске в «Северной почте» от 31 августа, № 70, судим по его сообщению. Экземпляр газеты здесь не воспроизводится.'],
 council:['letter','Две рукописи','Россия · 1820-е годы','РВИО, «Декабристы» и «Муравьёв Никита Михайлович». У проектов были разные редакции. На листах переданы идеи, без имитации подлинного текста.'],
};
const su=(n:number)=>(n===.5?'½':String(n).replace('.5','½'))+' су';
export const money=(paid:number,loaves:number,reduced=false)=>paid-loaves*(reduced?13.5:14.5);
const counters=(labels:string[],values:number[],max:number)=>labels.map((t,i)=>`<div class="hi-counter"><span>${esc(t)}</span>
 <button class="hi-round" data-sub="${i}" aria-label="Меньше · ${esc(t)}" ${values[i]<=0?'disabled':''}>${icon('minus')}</button><strong>${values[i]}</strong>
 <button class="hi-round" data-add="${i}" aria-label="Больше · ${esc(t)}" ${values[i]>=max?'disabled':''}>${icon('plus')}</button></div>`).join('');
const strip=(i:number,max:number)=>`<div class="hi-tokens" aria-hidden="true">${Array.from({length:max},(_,k)=>`<i class="${k<i?'hi-paid':''}"></i>`).join('')}</div>`;
const next=(label:string)=>`<button class="hi-btn" data-test>${esc(label)} ${icon('next')}</button><p class="hi-hint" role="status" hidden></p>`;
export function practical(ctx:Room,k:string,actions:Actions){
 const {host}=ctx;
 const [kind,title,at,note]=info[k],s=item(labs[k].n)!;
 host.innerHTML=`<div class="hi-strip"><button data-back>${icon('back')} К уроку</button><span data-n="Опыт">Мастерская · реконструкция</span><button data-ref>${icon('book')} Источники</button></div>
 <div class="hi-room hi-lab">
 <div class="hi-stage">${cabinet(kind)}<div class="hi-ident">${instrument[kind].name} · учебная модель</div><div class="hi-ledger"></div></div>
 <div class="hi-story"><div class="hi-eye">${at}</div><h1>${title}</h1><div class="hi-game"></div></div></div>`;
 const view=display(host,kind,0);
 const box=get(host,'.hi-game'),ledger=get(host,'.hi-ledger');
 bind(host,'[data-back]',actions.back);
 bind(host,'[data-ref]',()=>sheet('Данные и допущения',`<h3>${title}</h3><p>${esc(note)}</p><p>${esc(s.ref)}</p><p>${esc(instrument[kind].proof)}</p>`));
 function mark(msg:string){
  const p=get(box,'[role=status]');p.hidden=false;p.textContent=msg;
  if(p.getBoundingClientRect().bottom>innerHeight)p.scrollIntoView({block:'nearest'});
 }
 const show=(html:string,focus=false)=>{
   box.innerHTML=html;
   if(focus){
    const h=box.querySelector<HTMLElement>('h2')!;
    h.tabIndex=-1;h.focus({preventScroll:true});const y=h.getBoundingClientRect().top;
    if(y<0||y>innerHeight*.63)h.scrollIntoView({block:'start'});
   }
 };
 const finish=(headline:string,why:string)=>{
   view.select(3);
   show(`<div class="hi-good"><span class="hi-eye">${icon('medal')} Опыт завершён</span><h2>${esc(headline)}</h2><p>${esc(why)}</p></div>
   <blockquote>${esc(s.discuss)}</blockquote><button data-finish class="hi-btn">Отметить в тетради ${icon('check')}</button>`,true);
   bind(box,'[data-finish]',actions.finish);
 };
 function adjust(values:number[],max:number,draw:()=>void){
   bind(box,'[data-add],[data-sub]',button=>{
    const rise=button.dataset.add!==undefined,i=Number(button.dataset.add??button.dataset.sub);
    values[i]=Math.min(max,Math.max(0,values[i]+(rise?1:-1)));draw();
    const plus=rise?values[i]<max:values[i]===0;
    get(box,'[data-'+(plus?'add':'sub')+'="'+i+'"]').focus({preventScroll:true});
   });
 }
 function question(h:string,text:string,options:string[],correct:number,hint:string,yes:()=>void,focus=true){
   show(`<h2>${esc(h)}</h2>${text}<div class="hi-choices">${options.map((a,i)=>`<button data-option="${i}">${esc(a)}${icon('thin')}</button>`).join('')}</div><p class="hi-hint" role="status" hidden></p>`,focus);
   bind(box,'[data-option]',b=>{
    if(Number(b.dataset.option)===correct)yes();
    else{b.classList.add('hi-miss');mark(hint)}
   });
 }
 function france(){
   const coins=[0,0,0];
   function collect(){
    const total=coins.reduce((a,b)=>a+b,0);
    view.select(total===6?2:total?1:0);
    ledger.innerHTML=`<small>Условные монеты · ${total} из 6</small>${strip(total,Math.max(total,6))}`;
    show(`<p>Казне нужны шесть монет. Разложи сбор между сословиями. Сначала попробуй сохранить льготу двум первым, затем поровну раздели сбор между тремя.</p>
    <p class="hi-note">Учебная модель. Численность сословий различалась. Суммы условны.</p>
    ${counters(['Духовенство','Дворянство','Третье сословие'],coins,6)}
    <p role="status" aria-live="polite">Итого ${total} из 6. ${total===6&&coins[2]===6?'Весь сбор на третьем сословии. Сними с него четыре монеты.':total>6?'Собрано лишнее.':total===6&&coins[2]===2&&coins[0]===2?'Проект готов к голосованию.':'Цель — три равные доли.'}</p>
    <button class="hi-btn" data-vote ${coins.every(x=>x===2)?'':'disabled'}>Вынести на голосование</button>`);
    adjust(coins,6,collect);
    bind(box,'[data-vote]',()=>{
      ledger.innerHTML='<small>Условное собрание</small><p>Против · по одному представителю духовенства и дворянства<br>За · трое представителей третьего сословия</p>';
      question('Кто победит при голосовании по сословиям?','<p>Духовенство и дворянство против. Третье сословие за. У каждого сословия один голос.</p>',['Сбор одобрен','Сбор отклонён'],1,'Сосчитай сословия, а не людей.',()=>{
        question('А если у каждого по голосу?','<p>В нашем примере два депутата против и три за. Депутатов третьего сословия здесь больше, чем остальных вместе. Это вымышленный состав.</p>',['Сбор одобрен','Сбор отклонён'],0,'Считаем голоса всех пятерых.',()=>finish('Те же люди, другой исход','При одном голосе от сословия получалось два против одного. При поимённом голосовании в нашем примере результат изменился. В 1789 году спор о порядке голосования перерос в спор о том, кто представляет нацию.'));
      });
    });
   }
   collect();
 }
 function bread(){
  const loaves=[0],wages=[40,45,60];
  let index=0;
  const answers:number[]=[];
  function pay(){
   const wage=wages[index],left=money(wage,loaves[0]);
   ledger.innerHTML=`<small>Твой дневной заработок · ${su(wage)}</small>${strip(loaves[0],5)}
   <p>${answers.map((x,i)=>su(wages[i])+' → '+x+' шт.').join(' · ')}</p>`;
   view.select(loaves[0]===0?0:left<0?1:left<14.5?3:2);
   show(`<p class="hi-eye">Кошелёк ${index+1} из 3 · ${index===2?'Мастер':'Ученик каменщика'}</p>
   <h2>Сколько целых буханок можно купить?</h2><p>Четырёхфунтовая буханка стоит 14½ су. Потрать как можно больше из ${su(wage)} без долга. Другие расходы пока отложим.</p>
   ${counters(['Буханки'],loaves,5)}
   <div class="hi-price" aria-live="polite"><div><small>Чек</small>${su(wage-left)}</div><div><small>${left>=0?'Остаток':'Не хватает'}</small>${su(Math.abs(left))}</div></div>
   ${next('Расплатиться')}<small>Для середины июля это оценка цены. Заработок приведён за отработанный день.</small>`);
   adjust(loaves,5,pay);
   bind(box,'[data-test]',()=>{
    if(left<0||left>=14.5){mark(left<0?'В долг не дают. Убери лишний хлеб.':'Останется ещё хотя бы на одну буханку.');return}
    answers.push(loaves[0]);index++;loaves[0]=0;
    if(index<3){pay();get(box,'[data-add]').focus();return}
    ledger.innerHTML='<small>До снижения цены</small><p>Ученик · при 40 су — 2, при 45 су — 3.<br>Мастер · при 60 су — 4.</p>';
    question('С 22 июля цена ниже','<p>Вместо 14½ су теперь платят 13½. Хватит ли 40 су на три буханки?</p>',['Да, останется сдача','Хватит ровно','Не хватит половины су'],2,'Три раза по 13 плюс три половинки.',()=>finish('Даже полсу меняют покупку','Новая цена трёх буханок — 40½ су. Дешевле, но при заработке в 40 су третья всё ещё недоступна. Реальный бюджет зависел и от числа дней с работой, и от других расходов.'));
   });
  }
  pay();
 }
 function taxes(){
  const names=['Иван · 42 года','Дарья · 40 лет','Фёдор · 33 года','Авдотья · 32 года','Сын Егор · 7 лет','Сын Пётр · 2 года'];
  const picked=new Set<number>();
  show(`<p>Проверь две вымышленные семьи помещичьих крестьян. На кого начисляли подушную подать по первой ревизии? Отметь имена.</p>
   <div class="hi-pairs">${names.map((name,i)=>`${i===0||i===2?'<small>Двор '+(i===0?'первый':'второй')+'</small>':''}<button data-name="${i}" aria-pressed="false">${name}</button>`).join('')}</div>${next('Внести в список')}`);
  bind(box,'[data-name]',el=>{
   const i=Number(el.dataset.name);if(picked.has(i))picked.delete(i);else picked.add(i);
   el.setAttribute('aria-pressed',String(picked.has(i)));view.select(Math.min(2,picked.size));
   ledger.innerHTML=`<small>Отмечено · ${picked.size}</small>${strip(picked.size,6)}`;
  });
  bind(box,'[data-test]',()=>{
    if([1,3].some(i=>picked.has(i))){mark('В основу расчёта положили мужские души податного населения.');return}
    if(picked.size!==4){mark('Сверь хозяев и сыновей. Освобождает ли малолетство?');return}
    ledger.innerHTML='<small>Начислено на четыре души</small><p>Первый двор · 1 ставка<br>Второй двор · 3 ставки</p>';
    question('Один из записанных умер','<p>Представим, что список сохраняется без изменения до новой ревизии. За сколько душ по-прежнему начислят подать?</p>',['За три','За четыре','За две'],1,'Что определяет сумму — число живущих сегодня или список?',()=>finish('Платёж пережил человека','До нового учёта прежний список сохраняет значение для начисления. Распределение взносов внутри общины могло отличаться от нашего расчёта по дворам.'));
  });
 }
 function school(){
   const seats=[12];
   function count(){
    ledger.innerHTML=`<small>Предложено по письму · 12 профессоров</small>${strip(seats[0],12)}`;
    show(`<div class="hi-paper">«При Университете необходимо должна быть Гимназия, без которой Университет, как пашня без семян»<small>М. В. Ломоносов — И. И. Шувалову, 1754. ПСС, т. 10, с. 514.</small></div>
    <h2>Подготовь штат</h2><p>В письме предложено двенадцать профессоров. В проекте вместо шести философских кафедр осталось четыре. Остальное число мест сохрани. Сколько мест предусмотреть?</p>${counters(['Профессора'],seats,12)}${next('Сверить проект')}`);
    adjust(seats,12,count);
    bind(box,'[data-test]',()=>{
      if(seats[0]!==10){mark('На сколько уменьшилось число кафедр? Вычти разницу из двенадцати.');return}
      view.select(1);
      question('Все десять уже преподают?','<p>Перед тобой утверждённый проект с числом должностей. Можно ли по нему узнать, сколько преподавателей вышло на занятия?</p>',['Да, все места заняты','Понадобятся другие документы'],1,'Сравни план с отчётом о работе.',()=>{
       view.select(2);
       question('Примут ли в гимназию?','<p>По проекту регламента гимназий для приёма крепостного нужна вольная. Юноша принёс рекомендательное письмо от учителя. Чего не хватает?</p>',['Документа об освобождении','Письма от второго учителя','Доказательства знания латыни'],0,'Отзыв об учёбе не меняет правовое положение.',()=>finish('У проекта есть границы','В проект заложили десять профессорских мест, часть кафедр оставалась незанятой. Для гимназистов важна была и сословная принадлежность. Условие в проекте регламента не доказывает, как решили судьбу отдельного ученика.'));
      });
    });
   }
   count();
 }
 function gazette(){
  ledger.innerHTML='<small>По старому стилю</small><p>27 августа · донесение<br>30 августа · публичное чтение<br>31 августа · «Северная почта», № 70</p>';
  question('Зачем армия идёт к Можайску?',`<div class="hi-paper">«…я взял намерение отступить 6 верст, что будет за Можайском»<small>Кутузов — Александру I. По изданию М. И. Богдановича, т. 2, с. 230.</small></div>
   <p>Найди в тексте сообщение, без которого читателю трудно объяснить путь солдат.</p>`,['Дата набора газеты','Длина маршрута гонца','Намерение отвести войска'],2,'В чём состоит решение главнокомандующего?',()=>{
    view.select(1);
    show(`<h2>Подготовь оттиск</h2><p>Богданович пишет, что в газете пропустили слова об отходе. Выбери, что убрать из учебного пересказа перед печатью.</p>
     <div class="hi-paper hi-setting"><small>Учебная схема · не текст газеты</small>
     <button data-line="0" aria-pressed="false">Упорный бой при Бородине</button>
     <button data-line="1" aria-pressed="false">Решение отступить за Можайск</button></div>${next('Отпечатать')}`,true);
    const lines=box.querySelectorAll<HTMLElement>('[data-line]');
    bind(box,'[data-line]',b=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));view.select(2)});
    bind(box,'[data-test]',()=>{
      if(lines[0].getAttribute('aria-pressed')==='true'||lines[1].getAttribute('aria-pressed')!=='true'){mark('Оставь сообщение о бое. Удали только решение об отходе.');return}
      view.select(3);
      ledger.innerHTML='<div class="hi-paper">Упорный бой при Бородине<hr><small>Учебный оттиск · о решении отойти здесь не узнать</small></div>';
      question('Шесть или десять вёрст?','<p>В издании Богдановича — шесть. У Михайловского-Данилевского — десять. Оба сообщают о намерении отойти, а в газете, по Богдановичу, строки нет. Какой вывод выдержит проверку?</p>',['Двору скрыли решение об отходе','В донесении речь об отходе, точное расстояние стоит перепроверить','Гонец проехал ровно восемь вёрст'],1,'Отличай версии рапорта от публикации и план армии от пути отдельного всадника.',()=>finish('У читателей разная картина','Строка об отходе есть в передаче рапорта государю. Утверждение о пропуске в печати известно по Богдановичу. Следующий шаг — найти сам выпуск № 70 и сравнить его с документом. Причину пропуска по одному описанию установить нельзя.'));
    });
  },false);
 }
 function council(){
  const clauses=['Республика','Отмена крепостного права','Конституционная монархия','Федеративное устройство','Унитарное устройство'];
  const correct=[1,2,0,0,1],labels=['Н. М. Муравьёв','П. И. Пестель','Оба проекта'];
  let i=0;
  const pile=()=>{
    ledger.innerHTML=labels.map((l,j)=>`<small>${l}</small><p>${esc(clauses.filter((_,a)=>a<i&&correct[a]===j).join(' · ')||'—')}</p>`).join('');
    if(i===clauses.length){
     question('Проекты стали законами?','<p>«Конституция» Муравьёва и «Русская правда» Пестеля предлагали разное устройство государства. Выбери подпись для музейной витрины.</p>',['Варианты будущего России','Законодательство императора','Итог Венского конгресса'],0,'В чём разница между замыслом и действующим законом?',()=>finish('Общая цель, разное устройство','Оба автора выступали за отмену крепостного права. Пестель предлагал единую республику. В рассматриваемом проекте Муравьёва власть монарха ограничена конституцией, страна разделена на части с широкими правами. Оба проекта остались замыслами.'));return;
    }
    question('Кому вернуть лист?',`<p>Сравни «Конституцию» Муравьёва и «Русскую правду» Пестеля. Перед тобой пересказ идеи.</p><div class="hi-paper"><small>Лист ${i+1} из 5</small>${clauses[i]}</div>`,labels,correct[i],
      ['Пестель выступал против сохранения монархии.','Вспомни общую цель декабристов.','В проекте Муравьёва император сохранял исполнительную власть.','Федерация даёт своим частям широкие права. Так было у Муравьёва.','Пестель хотел сохранить единое устройство с сильным центром.'][i],
      ()=>{i++;view.select(Math.min(3,i));pile()},i>0);
  };
  pile();
 }
 const start:Record<string,()=>void>={france,bread,school,taxes,gazette,council};start[k]();
 return ()=>view.dispose();
}
