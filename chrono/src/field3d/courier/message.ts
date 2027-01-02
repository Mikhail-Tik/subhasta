import './passage.css';
import { dawn, retreat, sources, reception, newspaper } from './card';
import { choices, reply, witness } from './crossings';
import { well, lookout } from './way';
import type { Guide } from './guide';

const gaits=['Стой','Шаг','Рысь','Галоп'];
const entry='Под Бородином  ·  рассвет 27 августа 1812 года';
const question='Пока пакет у тебя, присмотрись к колонне. Куда идут солдаты?';
const quote='«…я взял намерение отступить…» — из рапорта Кутузова государю. Богданович, т. 2, 1859, с. 230.';
const original='Прочти рапорт целиком у Михайловского-Данилевского, ч. 2, 1840, с. 253–254.';
const last='«…я взял намерение отступить…» · Богданович, т. 2, 1859, с. 230';
const source='Михайловский-Данилевский, ч. 2, 1840, с. 253–254. Богданович, т. 2, 1859, с. 230.';
const reconstruction='Гонец — собирательный образ. Его путь, погода, встречи, слова и передача пакета у въезда в Можайск — реконструкция. Время и доля пройденного пути относятся к сцене. Даты в пути даны по старому стилю.';
const acts=new Set(['Спешиться','В седло','Напоить','Зачерпнуть','Вернуть','Взять','Смотреть','Придержать']);

export function textAt(g:Guide,detail:string) {
  const j=g.journey, r=j.ride, w=r.water;
  const n=g.progress, t=g.ending, x=r.x;
  const place=x<13?'Под Бородином':g.atWater?'Колодец':g.ahead?'Пригорок':x>1015?'Можайск':x>=970?'Спуск к городу':x>=442&&x<472?'Мост':'К Можайску';
  const when=place+'  ·  27 августа 1812';
  const spent=Math.floor(g.arrivalSeconds/60)+' мин '+g.arrivalSeconds%60+' с';
  const where=g.touch&&g.elapsed>=10 ? place+(t?'  ·  в пути '+spent:'  ·  пройдено '+n+' % пути') : g.elapsed<10 ? entry : t ? when+'  ·  в пути '+spent
    : when+'  ·  пройдено '+n+' % пути';
  let sign='', words='';
  if(g.speaking&&g.dialogue.words)return {where,words,sign};
  if(g.elapsed<10){
    if(g.showingHint)sign='В седло';
    words=g.elapsed<5.1?'Ты гонец. Везёшь рапорт Кутузова Александру I.':'Довези пакет до Можайска. Там его примут.';
  } else if(t) {
    if(g.offering)sign='Передать пакет';
    words=t<4.92?'Отсюда пакет повезут дальше, к государю.':t<8?'Пакет передан. Войска уже отходят.':
      t<13?'Вот что Кутузов написал Александру I об отходе войск.':last;
  } else if(j.noRoom) words='Здесь тесно. Чуть дальше будет место.';
  else if(j.standing&&!g.atWater)sign='В седло';
  else if(detail==='«'+well.person.first+'»')words='«Спасибо. Теперь я зачерпну».';
  else if(detail.startsWith('«')) words=detail;
  else if(detail===choices) sign=reply;
  else if(g.atWater && r.speed<.04){
    if (w.state==='full')sign='Напоить';
    else if(w.state==='offer'&&w.age>=6)sign='Вернуть';
    else if(!w.holding && !w.served)sign=j.standing?'Зачерпнуть':j.inSaddle?'Спешиться':'';
    else if(detail==='В седло' && j.standing && r.elapsed-w.returned>5.76)sign=detail;
  } else if(j.watch.observing) {
    sign='Вернуть';
    words=j.watch.prompt(g.touch);
  } else if(g.hillTurn) words=g.touch?'Веди вправо к трубе на пригорке.':'Вправо к трубе на пригорке · →';
  else if(g.ahead && !g.leavingHill && acts.has(detail)) sign=detail;
  else if(g.stopped)sign='В дорогу';
  else if(r.breathingOut>0)words='Конь выбился из сил. Дай ему отдышаться шагом.';
  else if(g.change)words=gaits[g.pace];
  return {where,words,sign};
}

// Receipt and public reading on 30 August, Bogdanovich, vol. 2, 1859, p. 231.
export function farewell(g:Guide){
  const water=g.journey.ride.water.served;
  return 'Ты довёз пакет до Можайска. В Петербурге донесение от 27 августа прочли 30 августа. '+
    (g.overran?water?'Коня ты загнал, но напоил.':'Коня ты загнал и не напоил.':water?'Коня ты напоил и сберёг.':'Конь доехал без воды.');
}

export function message(host:HTMLElement, get:()=>Guide, hold:(pause:boolean)=>void, reset:()=>void, leaving:()=>void=()=>{},signal?:AbortSignal) {
  const layer=document.createElement('section');
  layer.className='cg-road';
  const frame=window.frameElement;
  const home=frame?.getAttribute('data-home');
  layer.innerHTML=`
    <button class="cg-date" title="О донесении и управлении · I"><span></span><i>i</i></button>
    <button class="cg-back"></button>
    <div class="cg-words" aria-live="polite"></div>
    <div class="cg-dialogue" hidden>
      <div class="cg-speech" aria-live="polite" aria-atomic="true" hidden><small></small><div></div></div>
      <button class="cg-talk" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4H18a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H11L5 21l.6-4A3 3 0 0 1 3 14V7a3 3 0 0 1 3-3Z"/><path d="M8 9h8M8 13h5"/></svg>
        <span></span><kbd>T</kbd>
      </button>
      <button class="cg-pass" hidden>Дальше <kbd>E</kbd></button>
    </div>
    <button class="cg-sign"><svg viewBox="0 0 20 30" aria-hidden="true">
      <rect x="1" y="1" width="18" height="28" rx="9" fill="none" stroke="currentColor" stroke-width="1.7"/>
      <path d="M3 13V10Q3 4 9 3V13Z" fill="currentColor"/></svg><span></span><kbd>E</kbd></button>
    <div class="cg-stroke" hidden aria-live="polite">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-3" opacity=".5"/><path d="M12 17V6m-4 4 4-4 4 4"/></svg>
      <span></span>
    </div>
    <div class="cg-end" hidden><h2>Пакет передан</h2><p></p><button>Проехать ещё раз</button></div>
    <div class="cg-sheet" hidden><article role="dialog" aria-modal="true" aria-label="Дорога гонца">
      <h2></h2><p></p><section>
      <p class="cg-report"></p><p class="cg-source"></p><p>${reconstruction}</p>
      <details><summary>Езда и взгляд</summary><div class="cg-by-finger">
        <p>Веди пальцем по дороге. Вверх прибавишь ходу, вниз сдержишь коня, вбок повернёшь. Конь сам держится дороги, когда палец отпущен. Прижми и держи, и он пойдёт галопом, пока держишь.</p>
        <p>Второй палец или палец по небу поворачивает голову. Сведи два пальца, и увидишь себя со стороны. Разведи, и вернёшься в седло.</p>
        <p>На развилке веди вправо к пригорку. Коснись трубы, потом ещё раз, чтобы посмотреть. Веди пальцем по стеклу, разведи два пальца для увеличения. Для резкости веди вверх или вниз по тёмному краю. Коснись стекла, чтобы опустить трубу.</p>
        <p>Колодец, ведро, трубу и встречных трогай прямо на картинке. Остановил коня: коснись седла внизу, чтобы спешиться, или картинки выше, чтобы ехать дальше. Спросят, откуда ты: коснись, чтобы ответить, или веди вверх и кричи «С пакетом. Пусти!»</p>
        <p>Коснись «Спросить» рядом со встречным. Во время ответа можно задать ещё один вопрос или ехать дальше.</p>
        <p>Нажми на сумку, чтобы рассмотреть запечатанный пакет. В разделе «В лагере» можно осмотреть ружьё.</p>
      </div><div class="cg-by-key">
        <p>Конь держит дорогу. Нажми на рисунок или E, чтобы сделать то, что показано. E в пути — спешиться. Пробел — стой или ехать дальше.</p>
        <p>Веди мышь с нажатой кнопкой или проведи двумя пальцами по трекпаду. C — прямо. V — вид сзади. Правая кнопка — всмотреться.</p>
        <p>Стрелки или WASD — ход и поворот. Держи левую кнопку или Shift для галопа. Отпусти, чтобы сбавить ход. 1, 2, 3 — шаг, рысь, галоп. Вправо перед пригорком — к трубе.</p>
        <p>Пробел подносит трубу к глазу и опускает её. Веди мышью или стрелками. Клавиши + и − меняют увеличение, [ и ] наводят резкость. C возвращает взгляд на дорогу. E в окуляре — отдать трубу.</p>
        <p>X — действие или ответ. Z — «С пакетом. Пусти!» Колесо у трубы — резкость, с Shift — увеличение. R — сначала.</p>
        <p>T — спросить встречного. Во время ответа нажми T ещё раз для следующего вопроса или E, чтобы закончить разговор.</p>
        <p>B — сумка с пакетом. G — осмотр ружья в лагере. Из сумки можно перейти к осмотру через «В лагере».</p>
      </div></details>
      <details class="cg-heard" hidden><summary>Разговоры в пути</summary><div></div></details>
      <details class="cg-after" hidden><summary>Что напечатали в Петербурге</summary><p>${reception}</p><p>${newspaper}</p></details>
      <details><summary>Источники и допущения</summary></details></section>
      <footer><button>Продолжить</button><button>Сначала</button><button>Выйти</button></footer>
    </article></div>`;
  const element=<N extends HTMLElement>(css:string)=>layer.querySelector<N>(css)!;
  let fitted='', half=0;
  const date=element<HTMLButtonElement>('.cg-date'), value=element('span'), back=element<HTMLButtonElement>('.cg-back');
  const words=element('.cg-words'), sign=element<HTMLButtonElement>('.cg-sign'), label=element('.cg-sign span');
  const key=element('.cg-sign kbd');
  const sheet=element('.cg-sheet'), note=element('article > p'), info=element('article section'), title=element('.cg-sheet h2');
  const panel=element('.cg-dialogue'), talk=element<HTMLButtonElement>('.cg-talk'), prompt=element('.cg-talk span');
  const skip=element<HTMLButtonElement>('.cg-pass'), speech=element('.cg-speech'), role=element('.cg-speech small'), line=element('.cg-speech div');
  const conversations=element('.cg-heard'), history=element('.cg-heard div'), after=element('.cg-after');
  talk.onclick=()=>{get().talk();talk.blur()};
  skip.onclick=()=>{get().dialogue.leave();skip.blur()};
  const fact=element('.cg-report'),page=element('.cg-source');
  const more=element<HTMLDetailsElement>('details:last-child'),[resume,again,leave]=layer.querySelectorAll<HTMLButtonElement>('footer button');
  for(const line of [quote,...sources]){
    const p=document.createElement('p');
    p.textContent=line;more.append(p);
    if(line===retreat||line===quote)p.className='cg-excerpt';
  }
  // Inside a lesson the frame around the scene has a cross of its own.
  const lesson=!!frame&&!home;
  layer.classList.toggle('cg-lesson',lesson);
  const coarse=matchMedia('(hover:none) and (pointer:coarse)');
  const stroke=element('.cg-stroke'), strokeWord=element('.cg-stroke span');
  const shown=new Set<string>();
  let current='';
  const end=element('.cg-end'), endWords=element('.cg-end p'), endAgain=element<HTMLButtonElement>('.cg-end button');
  back.hidden=!home;back.textContent=home?(coarse.matches?'':'Esc · ')+home:'';
  let reading=false;
  function freeze(on:boolean,read=false){
    reading=read;
    sheet.hidden=!on;
    info.hidden=!read;
    const g=get(),j=g.journey,town=g.ending>=4.92, person=g.dialogue.current??g.speaker;
    const hill=g.ahead&&!person&&!j.ride.encounters.nearQuestion;
    fact.textContent=person?.context??(town?retreat:hill?
      'К рассвету на поле оставался арьергард. С передовой наблюдали за неприятельскими всадниками в зрительную трубку полковника Потёмкина. Встреча гонца с наблюдателем и вид с этого пригорка — реконструкция.':question);
    page.textContent=person?.source??(town?original:hill?lookout.find.source:source);
    after.hidden=!town;
    conversations.hidden=!g.dialogue.heard.size;
    if(read){
      history.replaceChildren();
      for(const [who,count] of g.dialogue.heard){
        const head=document.createElement('p');
        head.textContent=who.speaker+' · реконструкция';
        history.append(head);
        for(const [q,a] of who.lines.slice(0,count)){
          const p=document.createElement('p');
          p.textContent='— '+q+'\n— '+a;
          history.append(p);
        }
        const cite=document.createElement('p');
        cite.textContent=who.context+' '+who.source;
        history.append(cite);
      }
    }
    more.querySelectorAll<HTMLElement>('.cg-excerpt').forEach(line=>{line.hidden=town});
    title.textContent=read?'27 августа (8 сентября) 1812 года':g.ended?'Можайск':'Пауза';
    note.textContent=read ? person ? person.speaker+' · разговор и место встречи — реконструкция.' : town ? quote
      : j.ride.water.here ? well.find.source : j.ride.encounters.nearQuestion ? witness
      : hill ? 'Зрительная труба на пригорке' : dawn
      :g.ended?'Пакет передан.':value.textContent;
    resume.hidden=g.ended&&!read;
    resume.textContent=g.ended?'К кадру':'Продолжить';
    hold(on);
    if(on){
      // A source opened earlier must never scroll the current note off screen.
      if(read){
        info.querySelectorAll('details').forEach(detail=>{detail.open=false});
        element('article').scrollTop=0;
      }
      (g.ended?again:resume).focus({preventScroll:true});
    }
    else {date.blur();resume.blur()}
  }
  function exit(){
    hold(true);
    leaving();
    if(lesson)return;
    if(home) frame?.dispatchEvent(new Event('return'));
    else location.assign(location.pathname+location.search);
  }
  const flip=()=>freeze(!!sheet.hidden||!reading,!!sheet.hidden||!reading);
  back.onclick=leave.onclick=exit;
  resume.onclick=()=>freeze(false);
  again.onclick=endAgain.onclick=()=>{reset();freeze(false)};
  date.onclick=flip;
  // «В дорогу» means just that, also where the telescope is at hand.
  sign.onclick=()=>{const g=get();if(label.textContent==='В дорогу')g.go();else g.act();sign.blur()};
  sheet.addEventListener('click',e=>{if(e.target===sheet)freeze(false)});
  addEventListener('keydown',e=>{
    if(e.code==='KeyI'||e.key==='Escape'){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat) {
        if(e.code==='KeyI')flip();
        else if(!sheet.hidden)freeze(false);
        else if(home)exit();
        else freeze(true);
      }
    }else if(!sheet.hidden) {
      if(e.code==='Space'&&e.target===resume)e.preventDefault();
      if(e.code==='Space'&&!e.repeat)freeze(false);
      e.stopImmediatePropagation();
    }
  },{capture:true,signal});
  host.append(layer);
  const set=(el:HTMLElement,s:string)=>{if(el.textContent!==s)el.textContent=s};
  return (detail:string,x:number,y:number)=>{
    const g=get();
    if(coarse.matches)g.touch=true;
    const txt=textAt(g,detail);
    set(value,txt.where);
    const d=g.dialogue, ask=d.question||g.speaker?.call;
    panel.hidden=!ask&&!d.current;
    talk.hidden=!ask;
    skip.hidden=!d.current;
    panel.classList.toggle('cg-in-talk',!!d.words);
    speech.hidden=!d.words;
    if(ask)set(prompt,ask);
    if(d.current&&d.words){
      set(role,(d.answering?d.current.speaker:'Гонец')+' · реконструкция');
      set(line,d.words);
    }
    words.hidden=!txt.words;
    set(words,txt.words);
    // The guide recognises the gesture. Never offer the same hint twice,
    // even after a stop, a change of view or another ride in this lesson.
    const byFinger=g.touch||coarse.matches;
    layer.classList.toggle('cg-touch',byFinger);
    const hint=byFinger&&!txt.sign&&!g.hillTurn ? g.runHint?'Вверх — галоп':g.turnHint?'Вбок — поворот':'' : '';
    if(hint!==current){
      current=hint;
      stroke.hidden=!hint||shown.has(hint);
      if(!stroke.hidden){
        shown.add(hint);
        stroke.classList.toggle('cg-aside',!g.runHint);
        set(strokeWord,hint);
      }
    }
    // The lesson puts its own two buttons under the last picture.
    end.hidden=!g.ended;
    if(g.ended&&lesson)words.hidden=true;
    if(g.ended)set(endWords,farewell(g));
    const run=g.runHint&&!txt.sign&&!byFinger;
    sign.hidden=!txt.sign&&!run;
    // Let the hold pass to the reins, even on top of the picture.
    sign.classList.toggle('cg-run',run);
    sign.tabIndex=run?-1:0;
    if(run){
      set(label,'Держи для галопа');
      set(key,'Shift');
      sign.style.left='24%';
      sign.style.top='54%';
    } else if(txt.sign){
      set(label,txt.sign===reply?'Ответить «От Бородина»':g.atWater&&txt.sign==='Вернуть'?'Вернуть ведро':txt.sign);
      set(key,'E');
      const action=g.atWater||g.ahead;
      const mount=g.atWater&&txt.sign==='В седло';
      const bucket=g.atWater&&['Напоить','Вернуть','Зачерпнуть'].includes(txt.sign);
      // A long answer on a narrow telephone moves in from the edge.
      const fit=label.textContent+' '+innerWidth;
      if(fit!==fitted){fitted=fit;half=50*sign.offsetWidth/innerWidth+2.5}
      // Leave the brass within reach. On a wide screen the projected
      // action would otherwise cover the tube itself on the stand.
      const aspect=innerWidth/innerHeight, scope=g.journey.watch.observing;
      const at=scope?(aspect>.68?86:50):txt.sign==='Взять'&&aspect>1?50:g.offering?34:txt.sign===reply?77:bucket?72:mount?42:g.showingHint?23:action?x:50;
      sign.style.left=Math.max(half,Math.min(100-half,at))+'%';
      sign.style.top=(scope?(aspect>1.5?78:82):g.offering?73:txt.sign===reply?76:bucket?78:mount?52:g.showingHint?55:action?Math.min(81,y):81)+'%';
    }
  };
}
