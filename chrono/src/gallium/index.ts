import { sound } from './audio';
import { ocular } from './ocular';
import { stage } from './stage';
import { readingAlarm } from './pace';
import { limits } from './sight';
import { CALM_PIXELS_4X, calmRatio } from './calm';
import { clamp, contrast, ease, type Sample, violet, warmth } from './physics';
import { identify, opticalState, type Lesson, signatures } from './light';
import './desk.css';
import './light.css';
import './paper.css';
import { article } from './article';
import { balance } from './balance';
import { guide } from './guide';
import { writing } from './writing';
import './trail.css';
import type { View } from './questions';
import { blinks, placeOf, presence, span } from './flight';
import { ending } from './ending';
import './flight.css';


const samples:Record<Sample,string>={sodium:'Натрий',zinc:'Цинк',copper:'Медь',ore:'Руда'};
const controls=`
  <div class="ga-lab" hidden><section class="ga-article"></section><section class="ga-balance"></section><section class="ga-pen"></section></div>
  <div class="ga-shade"></div><div class="ga-shade ga-shade-eye"></div><div class="ga-shade ga-shade-lab"></div>
  <div class="ga-ui">
    <header>
      <div><button class="ga-stop" aria-label="Пауза и выход" title="Пауза · Esc"><svg viewBox="0 0 16 16" aria-hidden="true"><path stroke="currentColor" stroke-width="2.5" d="M5 2v12M11 2v12"/></svg></button><time></time></div>
      <div class="ga-tools">
        <button class="ga-sound" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/><path class="ga-waves"/></svg>Звук</button>
        <button class="ga-about"><i>i</i> Что я вижу</button>
        <button class="ga-hide" aria-label="Скрыть подписи" title="Вернуть касанием или клавишей H">⛶</button>
      </div>
    </header>
    <div class="ga-intro">Ты — Лекок де Буабодран</div>
    <button class="ga-tip">Взглянуть в окуляр</button>
    <div class="ga-message" aria-live="polite"></div>
    <div class="ga-choices">
      <button class="ga-select" aria-expanded="false">Пробы</button>
      <div hidden class="ga-probes" role="group" aria-label="Пробы"><button data-sample="lamp">Лампа</button>${Object.entries(samples).map(([id,name])=>'<button data-sample="'+id+'">'+name+'</button>').join('')}<button data-sample="match">Угадай</button></div>
    </div>
    <label class="ga-scale"><b aria-hidden="true"></b><span>Щель</span><input type="range" min="0" max="100" value="65" aria-label="Ширина щели"></label>
    <label class="ga-negative">Закрой цинк<input type="range" value="0" min="0" max="100" aria-label="Трафарет цинка"></label>
    <div class="ga-temp"><small>Галлий на ладони</small><output></output></div>
    <footer>
      <nav class="ga-thread" aria-label="Четыре шага">
        <button data-step="1">Свет</button><i></i><button data-step="2">Галлий</button><i></i>
        <button data-step="3">Клетка</button><i></i><button data-step="4">Ладонь</button>
      </nav>
      <nav class="ga-places" aria-label="Место опыта">
        <button data-view="desk">Стол</button><button data-view="eye">Окуляр</button><button data-view="article">Клетка</button><button data-view="balance">Весы</button><button data-view="palm">Ладонь</button><button data-view="pen">Перо</button>
      </nav>
      <span class="ga-note">Дома не повторяй. Искра и соли — только в лаборатории.</span>
      <div class="ga-actions"><button class="ga-close">Ближе</button><button class="ga-again">Ещё раз</button><button class="ga-write">Записать →</button></div>
    </footer>

  </div>
  <div class="ga-finale" hidden>
    <p>По свету узнали галлий. По месту в таблице предсказали его свойства.</p>
    <button class="ga-exam">Задача про галлий →</button>
    <a class="ga-dream" href="?all#mendeleev-son" hidden>Поймай элемент →</a>
  </div>
  <div class="ga-cover"></div>
  <dialog aria-label="Об опыте">
    <h2>Две фиолетовые линии</h2>
    <p>Тебе 37 лет. Ты у искрового спектроскопа во Франции. Поверни стол мышью или пальцем. Посмотри в окуляр, смени пробу. Коснись деления или веди шкалу под нитью. Стрелки ← → поворачивают трубку, ↑ ↓ меняют щель. Клавиша H скрывает подписи.</p>
    <p><strong>27 августа 1875.</strong> В растворе из цинковой обманки рудника Пьерфит Лекок заметил слабую линию. Повторил опыт с большей пробой. К ночи на 28 августа был уверен, что нашёл новый элемент.</p>
    <p><strong>22 ноября.</strong> Дмитрий Менделеев предположил, что галлий и есть предсказанный им в России экаалюминий. Для него в таблице оставалось пустое место. Расчётная плотность — 5,9. Первое измерение дало 4,7, повторные на большей пробе — в среднем 5,935.</p>
    <p><strong>Источники.</strong> Лекок, «Световые спектры» (1874), с. 3, 9–10, 15–16. «О новом металле, галлии» (1877), с. 103–105, 114, 138–139. Парижская академия наук, т. 81, с. 493–495, 969–972, 1104–1105, т. 82, с. 168, 1036–1037, т. 83, с. 612–613.</p>
    <p><strong>Реконструкция.</strong> Обстановка, рука, записи и звук. Шкала в нанометрах и часть линий по справочнику NIST. Яркость условна. Почта показана условно. Лекок сообщает о получении ноябрьского выпуска в заметке от 6 декабря. Точный день неизвестен. Температура кожи принята за 33 °C, время нагрева сокращено. Температура плавления по справочнику Королевского химического общества.</p>
    <p><strong>Упрощения.</strong> Ход лучей, тень и положение зеркал условны. Сплошной свет лампы идеализирован. Прибор и шкала современные по расчёту. Показываем часть линий, их ширина и яркость усилены. Подвижный трафарет и сравнение проб придуманы для опыта.</p>
    <p>Статья изложена по печатному тексту. Масса 69,723 дана по современным данным. Вид весов, полости, слияние и показания в мг — реконструкция, размеры увеличены. Плотность воды принята за 1 г/см³, подвес обнулён, влиянием воздуха пренебрегаем.</p>
    <p>Металл в начале при 21 °C. Температуру кожи можно изменить во вкладке «Почему так» на ладони. Форма кристалла, плёнка и след пальца условны. Отражение комнаты записано в начале опыта. На листе Aᵣ округлены до 70 и 16. Запись хранится только в этом браузере.</p>
    <p>Кисть и кожа — MakeHuman HM08, MargaretToigo и Mindfront (CC0). Звук — USC, Крейг Смит (CC0), collettivocromocinque (общественное достояние). Голоса и музыки нет.</p>
    <p>Дома не повторяй. Искра и соли — только в лаборатории.</p>
    <button>К опыту</button>
  </dialog>
  <dialog class="ga-pause" aria-label="Пауза">
    <h2>Пауза</h2><div class="ga-slot"></div>
    <p>Пробел ведёт дальше. Стрелки и WASD двигают прибор. Shift ускоряет шаг.</p>
    <div class="ga-exit"><button class="ga-continue" autofocus>Продолжить</button><button class="ga-home">Выйти</button></div>
  </dialog>`;

export async function gallium(host:HTMLElement) {
  const root=document.createElement('section');
  root.className='ga';root.setAttribute('aria-label','Галлий. Опыт Лекока де Буабодрана');
  // A usable aperture is painted before WebGL, texture decoding or the first shader compilation.
  root.innerHTML=`<div class="ga-loading"><small>Франция · 27 августа 1875</small>
    <h1>Ты — Поль Эмиль Лекок де Буабодран</h1>
    <div class="ga-beam"><i></i></div>
    <label>Пока глаза привыкают, измени ширину щели
      <input aria-label="Щель лампы" type="range" value="78"></label>
    <p>Дома не повторяй. Искра и соли — только в лаборатории.</p></div>`;
  host.append(root);
  // Request both digit and Cyrillic ranges before the first reading. An
  // arriving fallback replacement must not move the scale during a pause.
  void document.fonts.load('400 17px "JetBrains Mono"','0123456789, нм').catch(()=>{});
  const loading=root.firstElementChild as HTMLElement, jaw=loading.querySelector('input')!;
  jaw.oninput=()=>loading.style.setProperty('--slit',1+Number(jaw.value)*.29+'px');
  await new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
  const events=new AbortController(), options={signal:events.signal};
  let initialized=false;
  const room=await stage(root,events.signal,()=>{if(initialized)wake();});
  const canvas=room.screen,glass=document.createElement('canvas');
  glass.className='ga-eye';glass.hidden=true;glass.tabIndex=0;
  glass.setAttribute('aria-label','Зрительная трубка. Веди шкалу или нажимай стрелки.');
  const eye=ocular(glass),audio=sound();
  const cup=document.createElement('div');cup.className='ga-cup';cup.hidden=true;
  root.append(canvas,cup,glass);
  root.insertAdjacentHTML('beforeend',controls);
  const select=<E extends Element=HTMLElement>(s:string)=>root.querySelector<E>(s)!;
  const hint=select('.ga-tip'), intro=select('.ga-intro'), message=select('.ga-message'), ui=select('.ga-ui');
  const slider=select<HTMLInputElement>('.ga-scale input'), dialog=select<HTMLDialogElement>('dialog');
  const cover=select('.ga-cover'), temp=select('.ga-temp output'), closer=select('.ga-close'), speaker=select('.ga-sound');
  const optic=opticalState(), choices=select('.ga-choices'), dropdown=select('.ga-probes');
  const picker=select('.ga-select'), negative=select<HTMLInputElement>('.ga-negative input');
  let view:View='desk', sample:Sample='zinc', centre=480, slit=Number(jaw.value)/100;
  let handTemp=33;
  let first=true, revisit=false, matchCount=0, adjusted=false;
  function jaws(value:number){
    slit=clamp(value);
    slider.value=String(Math.round(slit*100));
    root.style.setProperty('--jaw',(.08+slit**2*1.14)+'em');
  }
  jaws(slit);
  let clock=0, switched=0, extinguished=Infinity, selected=0, adapted=0, found=Infinity, repeat=Infinity;
  let heading=0, pitch=0, zoom=0, targetZoom=0;
  let started=false, muted=false, clean=false, breath=0;
  const ratio=()=>root.clientWidth/root.clientHeight;
  let width=0,height=0,dirty=true,stale=false;
  function resize(){
    const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);
    if(dirty){room.resize();stale=true;}
    if(view==='eye'){
      const scale=calmRatio(w,h,devicePixelRatio,CALM_PIXELS_4X);
      const x=Math.floor(w*scale),y=Math.floor(h*scale);
      if(x!==width||y!==height)eye.resize(width=x,height=y);
    }
    dirty=false;
  }
  const observer=new ResizeObserver(()=>{dirty=true;wake();});observer.observe(root);

  function listen(on:boolean){
    started=true;muted=!on;
    speaker.setAttribute('aria-pressed',String(on));
    select('.ga-waves').setAttribute('d',on?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6');
    audio.start(on);
  }
  select('.ga-waves').setAttribute('d','M16 9l6 6m0-6-6 6');
  function touch(){ if(!started&&navigator.userActivation?.isActive)listen(true); }
  speaker.onclick=()=>listen(!started||muted);

  const end=ending(()=>({
    promahi:pages.misses(),kozha:handTemp,rasplav:warmth(clock-switched,handTemp).liquid>=1&&view==='palm',
    ...(weigh.own()===undefined?{}:{plotnost:weigh.own()!})
  }));
  const menu=select<HTMLDialogElement>('.ga-pause');
  select('.ga-slot').append(select('.ga-places'),select('.ga-hide'));
  select('.ga-hide').textContent='Скрыть подписи · H';
  const leave=()=>{history.replaceState(null,'',location.pathname);location.reload();};
  select('.ga-home').onclick=()=>{end.send(false);leave();};
  select('.ga-continue').onclick=()=>menu.close();
  function stopHere(){
    if(menu.open||dialog.open)return;
    if(clean)clutter(false);
    pause(true);menu.showModal();
  }
  menu.onclose=()=>pause(false);
  select('.ga-stop').onclick=stopHere;
  function clutter(off:boolean){
    clean=off;ui.hidden=off;
    canvas.style.cursor=glass.style.cursor=off?'none':'';
  }
  select('.ga-hide').onclick=()=>{menu.close();clutter(true);};
  labRestore();
  function labRestore(){
    select('.ga-lab').addEventListener('pointerdown',()=>{if(clean)clutter(false);},{capture:true});
  }

  function prompt(text:string,action?:string) {
    if(message.dataset.key===text)return;
    message.dataset.key=text;
    message.replaceChildren();
    if(action){
      const b=document.createElement('button'); b.textContent=text;b.dataset.action=action;
      message.append(b);
    }else message.textContent=text;
  }
  const lab=select('.ga-lab');
  const pages=article(select('.ga-article'),{play:audio.play,next:()=>go('balance')});
  writing(select('.ga-pen'),{play:audio.play});
  const weigh=balance(select('.ga-balance'),{play:audio.play,next:()=>go('palm')});
  const removeGuide=guide(root,dialog,()=>({
    view,optic,sample,centre,dark:clock>extinguished+1.13,found:Number.isFinite(found),second:Number.isFinite(repeat),
    stage:lab.querySelector<HTMLElement>('.ga-'+view)?.dataset.stage??'',
    heat:warmth(clock-switched,handTemp).liquid,skin:handTemp,
    project:room.point,
    place:select('time').textContent+' · '+where(),
    record:view==='balance'?weigh.record():'',
    tryPalm:value=>{handTemp=value;go('palm');}
  }),pause);
  const finale=select('.ga-finale');
  // Do not send a visitor to an unavailable scene on a build with only the two doors.
  const dreams=import.meta.glob('../mendeleev/index.ts');
  select('.ga-dream').hidden=!dreams['../mendeleev/index.ts'];
  select('.ga-exam').onclick=select('.ga-write').onclick=()=>go('pen');
  const page=select('.ga-article'),scale=select('.ga-balance');
  function step(){
    if(view==='desk')return 1;
    if(view==='eye')return optic.lesson==='search'&&sample==='ore'?2:1;
    return view==='palm'||view==='pen'?4:3;
  }
  function where(){
    return view==='pen'?'Задача после опыта. Доля элемента в оксиде.':
      ['','1 из 4. Различи свет лампы и искры. Затем найдём незнакомую линию.',
      '2 из 4. Проверь линию в новой пробе. Впереди прогноз Менделеева.',
      '3 из 4. Сверь свойства и проверь плотность. Затем согреем металл рукой.',
      '4 из 4. Проверь, хватит ли тепла руки. После опыта можно решить задачу.'][step()];
  }
  // Only the door from the cards carries a prediction. Keep the eyepiece clear.
  const forecast=new URLSearchParams(location.search).get('prognoz')?.replace(',','.');
  const prediction=forecast && /^\d{2}(?:\.\d{1,4})?$/.test(forecast) && +forecast>65.2 && +forecast<75
    ? '  ·  Твой прогноз '+forecast.replace('.',',') : '';
  function stamp(){
    const date=view==='pen'?'Тетрадь  ·  Сегодня':
      view==='article'?(page.dataset.stage==='post'?'Почта  ·  Ноябрьский выпуск 1875':'Франция  ·  1 мая 1876'):
      view==='balance'?(['join','cooled','secondAir','secondWater'].includes(scale.dataset.stage!)?'Франция  ·  18 сентября 1876':'Франция  ·  1 мая 1876'):
      view==='palm'?'Франция  ·  1876  ·  Реконструкция':
      step()===2&&Number.isFinite(repeat)?'Франция  ·  Ночь на 28 августа 1875':'Франция  ·  27 августа 1875';
    const label=select('time'), text=date+(view==='desk'||view==='pen'?prediction:'');
    if(label.textContent!==text)label.textContent=text;
  }
  function labels() {
    root.dataset.view=view;root.dataset.gesture='';
    const palm=view==='palm', scope=view==='eye';
    root.dataset.lesson=optic.lesson;
    choices.hidden=!scope;
    dropdown.hidden=true;picker.setAttribute('aria-expanded','false');
    picker.textContent=(optic.lesson==='lamp'?'Лампа':optic.lesson==='match'?'Пробы':samples[sample])+'  ▾';
    select('.ga-scale').hidden=!scope||optic.lesson==='match';
    select('.ga-negative').hidden=!scope||optic.lesson!=='search'||sample!=='ore'||optic.stencil>=1;
    select('.ga-actions').hidden=select('.ga-temp').hidden=!palm;
    select('.ga-note').hidden=view!=='desk';
    stamp();finale.hidden=true;
    root.dataset.step=String(step());
    root.querySelectorAll<HTMLElement>('[data-step]').forEach(b=>{
      b.setAttribute('aria-current',Number(b.dataset.step)===step()?'step':'false');
    });
    root.querySelectorAll<HTMLElement>('button[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    root.querySelectorAll<HTMLElement>('[data-sample]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sample===(['lamp','match'].includes(optic.lesson)?optic.lesson:sample))));
    hint.hidden=intro.hidden=true;prompt('');
  }
  function teach(id:Lesson){
    optic.lesson=id;adjusted=false;
    if(id==='salt') sample='sodium';
    if(id==='spark')sample='zinc';
    if(id==='match'){
      optic.offset=0;optic.choice=-1;
      optic.unknown=signatures[matchCount++%2];root.dataset.match=optic.unknown;
    }
    if(id==='lamp'||id==='spark')jaws(.82);
    if(id==='lamp')extinguished=Infinity;
    selected=clock;labels();
  }
  function weighSignature(index:number){
    optic.choice=index;optic.offset=index?1:-1;
    audio.play('glass');
  }
  function choose(id:Sample){
    touch();audio.play('glass');
    optic.lesson='search';optic.stencil=0;negative.value='0';
    sample=id; selected=clock; adapted=clock;
    if(id==='ore'&&!Number.isFinite(found))jaws(.65);
    // Replicate the mount turning to the comparison lines. The ore keeps the
    // zinc setting so a new mark can be found relative to the known pattern.
    if(id==='sodium')centre=589;
    else if(id==='copper')centre=520;
    else if(id==='zinc'||!Number.isFinite(found))centre=480;
    else centre=violet;
    labels();
  }
  // The way of the gaze from the last place to this one, 0..1. Whatever is left
  // behind keeps its last picture until the gaze is gone from it.
  let previous:View='desk',took=0,setOut=0,eyed=0,papered=0,wasEyed=0,wasPapered=0,laid=0,wasLaid=0,handed=false;
  let waiting:View|undefined;
  let blink:{to:View;at:number}|undefined,opened=-1;
  const way=()=>took?clamp((clock-setOut)/took):1;
  const sheets=['article','balance','pen'].map(id=>select('.ga-'+id));
  const shades=[select('.ga-shade'),select('.ga-shade-eye'),select('.ga-shade-lab')];
  function go(id:View){
    // Papers in motion come to rest before the next ones are moved.
    if(way()<1&&placeOf(view)==='table'&&placeOf(previous)==='table'){waiting=id;return;}
    if(!initialized||blink||!blinks(view,id)){if(!blink)enter(id);return;}
    wake();alarm.reset();touch();blink={to:id,at:clock};
  }
  function enter(id:View,cut=false){
    if(initialized){wake();alarm.reset();}
    if(id!==view||cut){
      const flying=way()<1;
      room.leave(placeOf(view),clock,heading,pitch,zoom,flying);
      if(view==='palm')handed=true;else if(placeOf(view)!=='table'||!flying)handed=false;
      previous=view;took=cut?0:span(view,id);setOut=clock;wasEyed=eyed;wasPapered=papered;wasLaid=laid;
    }
    touch();audio.play(id==='palm'?'sleeve':id==='article'||id==='pen'?'page':'move');
    if(clean)clutter(false);
    if(id==='article')pages.mail();
    if(id==='balance'){weigh.reset();weigh.update(0);}
    view=id; switched=clock+took*(id==='palm'?.55:1); heading=pitch=zoom=targetZoom=0;
    closer.textContent='Ближе';breath=0;
    if(id==='eye') {
      if(!Number.isFinite(extinguished)&&optic.lesson==='lamp')adjusted=false;
      if(Number.isFinite(extinguished)&&optic.lesson==='lamp')teach('spark');
      adapted=clock;selected=clock;
    }
    if(id==='desk'){found=repeat=extinguished=Infinity;optic.lesson='lamp';revisit=true;adjusted=false;jaws(.78);}
    labels();
  }
  function lamp(){
    touch();
    if(Number.isFinite(extinguished)){if(clock-extinguished>1.75)go('eye');return;}
    go('eye');
  }
  hint.onclick=lamp;
  picker.onclick=()=>{dropdown.hidden=!dropdown.hidden;picker.setAttribute('aria-expanded',String(!dropdown.hidden));};
  function mask(value:number){
    optic.stencil=value>=.93?1:clamp(value);negative.value=String(Math.round(100*optic.stencil));
  }
  negative.oninput=()=>mask(Number(negative.value)/100);
  negative.onpointerdown=()=>{touch();audio.play('move');};
  root.querySelectorAll<HTMLElement>('button[data-view]').forEach(b=>b.onclick=()=>{menu.close();go(b.dataset.view as View);});
  root.querySelectorAll<HTMLElement>('[data-sample]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.sample!;
    if(id==='match'||id==='lamp'){touch();audio.play('glass');teach(id);}else choose(id as Sample);
  });
  root.querySelectorAll<HTMLElement>('button[data-step]').forEach(b=>b.onclick=()=>{
    switch(b.dataset.step){
      case '1':go('desk');break;
      case '2':found=repeat=Infinity;choose('ore');go('eye');break;
      case '3':go('article');break;
      case '4':go('palm');break;
    }
  });
  select('.ga-again').onclick=()=>go('palm');
  function magnify(x:number){
    targetZoom=clamp(x);closer.textContent=targetZoom>.5?'Дальше':'Ближе';
  }
  closer.onclick=()=>magnify(targetZoom>.5?0:1);
  message.onclick=event=>{
    const action=(event.target as HTMLElement).dataset.action;
    if(action==='flash'){
      go('desk');sample='zinc';extinguished=switched-.35;audio.play('sleeve');return;
    }
    if(action==='salt'||action==='match'){audio.play('glass');teach(action);}
    if(action==='ore'){found=repeat=Infinity;choose('ore');}
    if(action==='second'){repeat=clock;audio.play('glass');}
    if(action==='article')go('article');
  };
  slider.oninput=()=>{touch();jaws(Number(slider.value)/100);adjusted=true;};
  slider.onpointerdown=()=>{touch();audio.play('click');};

  const covering=()=>view==='eye'&&optic.lesson==='search'&&sample==='ore'&&optic.stencil<.95&&!Number.isFinite(found);
  function aim(value:number){
    centre=sample==='ore'&&Math.abs(value-violet)<4.8?violet:clamp(value,400,650);
  }
  const marker={x:0,y:0};
  let down:{x:number;y:number;heading:number;pitch:number;centre:number;stencil:number}|undefined;
  function drag(e:PointerEvent){
    if(!down||!e.isPrimary)return;wake();
    const dx=e.clientX-down.x, dy=e.clientY-down.y;
    if(view==='eye'&&optic.lesson==='match'){
      optic.offset=clamp((e.clientY-root.clientHeight*(ratio()<1?.439:.505))/Math.min(root.clientHeight*.15,root.clientWidth*.158),-1,1);
      optic.choice=-1;
    }
    else if(view==='eye'&&optic.lesson!=='search'){jaws(e.clientX/root.clientWidth);adjusted=true;}
    else if(view==='eye'&&down.stencil<.95&&sample==='ore'&&!Number.isFinite(found))mask(down.stencil+dx/(root.clientWidth*.38));
    else if(view==='eye')aim(eye.aim(down.centre,-dx*glass.width/root.clientWidth));
    else {
      const pos=limits(view==='palm',down.heading-dx*3/root.clientWidth,down.pitch+dy*2.2/root.clientHeight);
      heading=pos.yaw;pitch=pos.pitch;
    }
  }
  for(const field of [canvas,glass]){
    field.onpointerdown=e=>{
      if(!e.isPrimary)return;
      if(clean){clutter(false);return;}
      touch();field.setPointerCapture(e.pointerId);
      down={x:e.clientX,y:e.clientY,heading,pitch,centre,stencil:optic.stencil};
    };
    field.onpointermove=drag;
    field.onpointercancel=()=>{down=undefined;};
    field.onpointerup=e=>{
      if(!down)return;
      if(view==='eye'&&optic.lesson==='match'){
        const d=e.clientY-root.clientHeight*(ratio()<1?.439:.505);
        if(Math.abs(d)>root.clientHeight*.04)weighSignature(d>0?1:0);
        else{optic.choice=-1;optic.offset=0;}
        down=undefined;return;
      }
      if(Math.hypot(e.clientX-down.x,e.clientY-down.y)<6) {
        if(view==='desk'){
          if(Math.hypot(e.clientX-marker.x,e.clientY-marker.y)<.13*root.clientHeight)lamp();
          else if(Number.isFinite(extinguished))go('eye');

        }else if(view==='eye'){
          if(covering())mask(clamp(e.clientX/root.clientWidth)*1.35);
          else if(optic.lesson==='search')aim(eye.aim(centre,(e.clientX/root.clientWidth-.5)*glass.width));
          else {jaws(e.clientX/root.clientWidth);adjusted=true;}
          audio.play('click');
        }else magnify(targetZoom>.5?0:1);
      }
      down=undefined;
    };
  }
  let delta=0,wheeled=-1000,fast=false;
  root.addEventListener('wheel',e=>{
    if(dialog.open||menu.open||view==='pen'||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    const dx=e.deltaX,dy=e.deltaY;
    const step=(Math.abs(dx)>Math.abs(dy)?dx:dy)*(e.deltaMode===1?16:e.deltaMode===2?240:1)*(e.shiftKey?2:1);
    if(!step)return;
    if(e.timeStamp-wheeled>230)delta=0;
    wheeled=e.timeStamp;delta+=step;
    if(view==='eye'&&optic.lesson==='match'){
      if(Math.abs(delta)>22){weighSignature(delta>0?1:0);delta=0;}
    }else if(covering())mask(optic.stencil+step/230);
    else if(view==='eye'&&optic.lesson==='search'&&Math.abs(centre-violet)>5)
      aim(eye.aim(centre,-step*glass.width/root.clientWidth));
    else if(view==='eye'){jaws(slit-step/260);adjusted=true;}
    else if(view==='palm'||view==='desk')magnify(targetZoom-step/360);
    else if(view==='balance'&&scale.dataset.stage==='pick')guess(step*.08);
  },{...options,passive:false});
  function guess(dx:number){
    const r=scale.querySelector('input')!;
    r.value=String(Number(r.value)+dx);r.dispatchEvent(new Event('input'));
  }
  const directions:Record<string,[number,number]>={
    ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],
    ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]
  };
  function speed(on:boolean){fast=on;alarm.speed(on);}
  window.addEventListener('keyup',e=>{if(e.key==='Shift')speed(false);},options);
  window.addEventListener('blur',()=>speed(false),options);
  window.addEventListener('keydown',e=>{
    if(dialog.open||menu.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();stopHere();return;}
    if(e.target instanceof HTMLInputElement&&e.target.type!=='range')return;
    if(e.key==='Shift'){if(!e.repeat)speed(true);return;}
    if(e.code==='KeyH'){clutter(!clean);return;}
    if(!directions[e.code]&&e.code!=='Space')return;
    e.preventDefault();interact();touch();
    if(e.code==='Space'){if(!e.repeat)advance();return;}
    const [x,y]=directions[e.code],n=e.shiftKey?3:1;
    if(view==='eye'&&optic.lesson==='match')weighSignature(x+y>0?1:0);
    else if(covering())mask(optic.stencil+(x+y)*.13*n);
    else if(view==='eye'&&optic.lesson==='search'&&x){
      centre=clamp(centre+x*n*(Math.abs(centre-violet)>6?3:.5),400,650);
    }
    else if(view==='eye'){jaws(slit+(x-y)*n*.068);adjusted=true;}
    else if(view==='balance'&&scale.dataset.stage==='pick')guess((x-y)*n);
    else if(view==='desk'||view==='palm'){
      const pos=limits(view==='palm',heading+x*.035*n,pitch-y*.028*n);
      heading=pos.yaw;pitch=pos.pitch;
    }
  },options);

  // The instrument as it stands now, seen from the desk or on the way past it.
  function instrument(age:number){
    const since=clock-extinguished,leaving=Number.isFinite(extinguished)&&since<0;
    const power=ease((since-1.25)/.12);
    const tube=!leaving&&(since<0||since>2.12);
    room.draw(false,clock,view!=='desk'||leaving?(since<2.12&&since>0?since:9):tube?(since<0?age:since-2.12):since,
      1-ease((since-.91)/.27),power,sample,tube,0,heading,pitch,zoom,placeOf(view),way());
    return power;
  }
  /** The drawn ocular sits in the ring of the instrument and grows with it.
   * Papers rise over the table, neighbouring papers move past each other. */
  function show(){
    const t=way(),place=placeOf(view),flying=t<1;
    eyed=presence(wasEyed,+(place==='eye'),t);papered=presence(wasPapered,+(place==='table'),t);
    const scope=place==='eye',among=place==='table'&&placeOf(previous)==='table';
    // An upright page is taller than the ring. The desk stays behind it, out of focus.
    const tall=ratio()<1;
    canvas.hidden=!flying&&place!=='desk'&&place!=='palm'&&!(scope&&tall)||among&&wasPapered===1;
    if(!flying){
      took=0;
      if(waiting){const id=waiting;waiting=undefined;queueMicrotask(()=>go(id));}
      glass.hidden=!scope;
      cup.hidden=true;glass.style.cssText=canvas.style.opacity=canvas.style.filter='';
      if(scope&&tall){
        const {radius,cy}=room.iris();
        glass.style.clipPath='circle('+radius*1.11+'px at 50% '+cy+'px)';
        canvas.style.opacity='.5';canvas.style.filter='blur(7px)';
      }
    }else{
      const ring=room.iris(),seen=ring.facing*ease((ring.size-.09)/.22);
      cup.hidden=glass.hidden=!(scope||wasEyed>0)||seen<=0;
      if(!glass.hidden){
        const s=ring.size,x=root.clientWidth*.5;
        glass.style.transformOrigin='0 0';
        glass.style.transform='translate('+(ring.x-x*s)+'px,'+(ring.y-ring.cy*s)+'px) scale('+s+')';
        glass.style.clipPath='circle('+ring.radius*1.11+'px at '+x+'px '+ring.cy+'px)';
        // The canvas is cut by the page above and below. The cup completes the circle.
        const soft=Math.min(9,40*(1-s))+'%';
        glass.style.maskImage='linear-gradient(transparent,#000 '+soft+',#000 calc(100% - '+soft+'),transparent)';
        cup.style.width=cup.style.height=2.22*ring.radius*s+'px';
        cup.style.left=ring.x+'px';cup.style.top=ring.y+'px';
        cup.style.opacity=glass.style.opacity=String(seen);
      }
      const close=ease((ring.size-.5)/.5)*ring.facing*+(scope||wasEyed>0);
      canvas.style.opacity=String(1-close*(tall?.5:1));
      canvas.style.filter=tall&&close>0?'blur('+7*close+'px)':'';
    }
    lab.hidden=papered<=0&&laid<=0&&!(flying&&place==='table');
    lab.style.setProperty('--wood',String(papered));
    const active=sheets[['article','balance','pen'].indexOf(place==='table'?view:previous)];
    const old=among&&flying?sheets[['article','balance','pen'].indexOf(previous)]:undefined;
    const side=!old||sheets.indexOf(active)>sheets.indexOf(old)?1:-1;
    // Things do not dissolve. Papers are laid down from the near edge after the
    // eyepiece, and stay to the right of the palm when the gaze moves to it.
    const off=laid=place==='table'?wasLaid+(1-wasLaid)*(1-(1-clamp((t-.3)/.7))**3):wasLaid*(1-clamp(t/.62)**2);
    const beside=place==='palm'||previous==='palm'?1:0;
    for(const el of sheets){
      el.hidden=el!==active&&el!==old;
      if(el.hidden)continue;
      const u=ease(t),on=el===active;
      el.style.zIndex=el===old?'1':'';
      el.style.setProperty('--own',!old?'1':String(on?u:1-u));
      el.style.setProperty('--slide',(old?side*(on?1-u:-u):beside*(1-off))*104+'vw');
      el.style.setProperty('--rise',old?'0vh':(1-beside)*(1-off)*96+'vh');
      el.style.pointerEvents=on&&off>.9?'':'none';
    }
    const dim=Math.max(eyed,papered);
    [1-dim,eyed,papered].forEach((o,i)=>{shades[i].style.opacity=String(o);});
    if(flying)root.dataset.fly='';else delete root.dataset.fly;
  }
  function desk(age:number, previous:number){
    const since=clock-extinguished;
    if(previous<extinguished+.95&&since>=.95)audio.play('click');
    const power=instrument(age);
    [marker.x,marker.y]=room.point('tube');
    intro.hidden=age>7||since>0||revisit;
    hint.hidden=way()<1||Number.isFinite(extinguished)&&since<3.22;
    const call=since>=0?'Посмотреть на искру':'Свет лампы в окуляре';
    if(hint.textContent!==call)hint.textContent=call;
    const bound=Math.min(root.clientWidth*.85,Math.max(213,root.clientWidth*.22));
    hint.style.left=clamp(marker.x,bound,root.clientWidth-20)+'px';
    hint.style.top=clamp(marker.y,root.clientHeight*.28,root.clientHeight*.72)+'px';
    audio.update(power);
  }
  function observe(){
    const dark=clock-adapted;
    const second=ease((clock-repeat)/1.2);
    const ore=sample==='ore';
    const lesson=optic.lesson;
    if(lesson==='lamp'){
      if(!adjusted||slit>.36)prompt('Сузь щель. Как меняется радуга?');
      else prompt('Видны все цвета. Погасить лампу →','flash');
    }else if(lesson==='spark'){
      if(!adjusted||slit>.35)prompt('Куда делись цвета? Сузь ту же щель');
      else prompt('Каждая полоска — та же щель в одном цвете. К натрию →','salt');
    }else if(lesson==='salt'){
      if(clock-selected<3.1)prompt('Натрий в поваренной соли так же окрашивает пламя');
      else prompt('У каждого элемента свои цвета. Угадать пробу →','match');
    }else if(lesson==='match'){
      if(optic.choice<0)prompt('Наложи пробу на знакомые полоски');
      else if(identify(optic.unknown,signatures[optic.choice]))prompt('Все линии совпали. Теперь руда из Пьерфита →','ore');
      else prompt('Полоски разошлись. Сдвинь пробу');
    }else if(!ore){
      if(clock-selected<3.6)prompt('У каждого элемента свой рисунок линий');
      else prompt('Сравнить с рудой из Пьерфита','ore');
    }else if(optic.stencil<.95&&!Number.isFinite(found))prompt('Заслони знакомые линии цинка');
    else if(!Number.isFinite(found)){
      if(Math.abs(centre-violet)>6)prompt(centre>violet?'Подведи нить к слабой линии слева':'Слабая линия правее нити');
      else if(slit>.31)prompt('Сузь щель');
      else if(contrast(centre,slit,dark)<.73)prompt('Дай глазам привыкнуть к темноте');
      else {found=clock;audio.play('inhale');}
    }else if(!Number.isFinite(repeat)){
      if(clock-found<2.8)prompt('У цинка здесь пусто');
      else prompt('Проверить на второй пробе','second');
    }else if(clock-repeat<3.35)prompt('Две фиолетовые линии. Галлий.');
    else prompt('К утру сомнений нет. Открыть ноябрьскую почту →','article');
    if(Number.isFinite(found))optic.stencil=0;
    const mask=ore&&lesson==='search'&&optic.stencil<.95&&!Number.isFinite(found);
    select('.ga-negative').hidden=!mask;
    select('.ga-scale').hidden=mask||lesson==='match';
    root.dataset.gesture=mask?'mask':lesson==='match'&&optic.choice<0?'match':
      (lesson==='search'&&ore&&!Number.isFinite(found)&&Math.abs(centre-violet)>6)?'aim':
      ((lesson==='lamp'||lesson==='spark')&&(!adjusted||slit>.36))||
      (ore&&!Number.isFinite(found)&&slit>.31)?'slit':'';
    eye.draw(clock,centre,slit,dark,sample,second,optic);
    audio.update(lesson==='lamp'?0:.225);
  }
  function palm(age:number) {
    const heat=warmth(age,handTemp);
    room.draw(true,clock,age,1,0,sample,false,heat.liquid,heading,pitch,zoom,'palm',way());
    const reading=age<2.1?'Кожа ≈ '+handTemp+' °C':handTemp<29.8?'Галлий остался твёрдым':heat.liquid===0?'Галлий нагревается':heat.liquid<1?'Плавление при 29,8 °C':'Галлий расплавился';
    const finish=age>=11.25&&(heat.liquid>=1||handTemp<29.8);
    if(finish&&finale.hidden){
      end.send(true);
      // The lesson shell lays its own buttons along the lower edge.
      if(parent!==window||root.closest('.kl-scene'))root.classList.add('ga-shell');
      finale.hidden=false;
      finale.querySelector('p')!.textContent=heat.liquid===1?
        'По свету узнали галлий. По месту в таблице предсказали его свойства.':
        'Ладонь холоднее точки плавления. Галлий остался твёрдым.';
    }
    if(temp.textContent!==reading)temp.textContent=reading;
    select('.ga-temp').hidden=finish;
    if(age>3.3&&breath===0){audio.play('inhale');breath++;}
    if(age>5&&breath===1){audio.play('exhale');breath++;}
    if(age>10.2&&breath===2){audio.play('move');breath++;}
    audio.update(0);
  }
  labels();
  type Sweep={start:number;set:(amount:number)=>void};
  let sweep:Sweep|undefined;
  function slide(from:number,to:number,set:(x:number)=>void){
    sweep={start:clock,set:t=>set(from+t*(to-from))};
  }
  function advance(){
    if(held||document.hidden||blink||way()<1)return;
    wake();
    if(view==='desk'){lamp();return;}
    if(view==='article'){pages.advance();return;}
    if(view==='balance'){weigh.advance();return;}
    if(view==='palm'){if(!finale.hidden)go('pen');else magnify(1-targetZoom);return;}
    if(view==='pen'){if(select('.ga-pen').dataset.stage==='done')leave();else select('.ga-step').click();return;}
    const action=message.querySelector('button');
    if(action){action.click();return;}
    const id=optic.lesson;
    if(id==='match'){
      const correct=signatures.indexOf(optic.unknown);
      slide(optic.offset,correct?1:-1,x=>{
        optic.offset=x;if(Math.abs(x-(correct?1:-1))<.001)weighSignature(correct);
      });
    }else if(covering())slide(optic.stencil,1,mask);
    else if(id==='search'&&Math.abs(centre-violet)>6)slide(centre,violet,aim);
    else if(id==='lamp'||id==='spark'||(id==='search'&&slit>.31)){
      slide(slit,.13,jaws);adjusted=true;audio.play('click');
    }
  }
  const alarm=readingAlarm(advance);
  let pressing=false;
  function plan(){
    if(sweep||pressing||blink||way()<1||view==='pen'||view==='palm'||clean||!dropdown.hidden){alarm.reset();return;}
    if(view==='desk'){
      if(hint.hidden){alarm.reset();return;}
      // Let the visitor take in the instrument before the first automatic cut.
      // This also keeps the 3D scene up through the shared device check (2.5 s + 7 s + sampling).
      alarm.plan('desk',Number.isFinite(extinguished)?2.3:12.5);return;
    }
    if(view==='article'){
      const n=Number(page.dataset.pairs);
      if(page.dataset.stage==='post')alarm.plan('post',7.5);
      else alarm.plan('pair'+n,[8,2.1,1.6,1.15,6][n]);
      return;
    }
    if(view==='balance'){
      const stage=scale.dataset.stage!;
      alarm.plan(stage+(scale.dataset.chosen??''),stage==='pick'&&!scale.dataset.chosen?6:stage.endsWith('Water')||stage==='water'?5.5:3.9);
      return;
    }
    const action=message.querySelector('button')?.dataset.action;
    if(action)alarm.plan(action,action==='article'?3.8:3.2);
    else if(root.dataset.gesture||optic.lesson==='match')alarm.plan(message.dataset.key!,4.4);
    else alarm.reset();
  }
  function interact(){
    if(frozen())return;
    alarm.reset();sweep=undefined;wake();
  }
  let last=performance.now(),raf=0,drawn=0;
  let held=false,paused:Animation[]=[];
  let resting=false;
  const frozen=()=>held||document.hidden||events.signal.aborted;
  function stop(){
    cancelAnimationFrame(raf);raf=0;
    room.rest();
  }
  function wake(){
    if(frozen()||!initialized)return;
    if(!raf&&resting){last=performance.now();resting=false;}
    room.wake();
    if(!raf)raf=requestAnimationFrame(frame);
  }
  function pause(on:boolean){
    end.hold(on||document.hidden);
    if(!paused.length&&(held!==on||document.hidden)){
      if(on||document.hidden){
        paused=root.getAnimations({subtree:true}).filter(a=>a.playState==='running');
        paused.forEach(a=>a.pause());
      }
    }
    held=on;stop();
    if(!frozen()){paused.forEach(a=>a.play());paused=[];}
    alarm.hold(frozen());
    audio.pause(frozen());
    last=performance.now();wake();
  }
  document.addEventListener('visibilitychange',()=>pause(held),options);
  root.addEventListener('pointerdown',e=>{
    if(frozen()||!e.isPrimary||(e.target as Element).closest('.ga-about,.ga-stop'))return;
    pressing=true;interact();
    if(!(e.target as Element).closest('.ga-sound'))touch();
  },{...options,capture:true});
  for(const name of ['pointercancel','pointerup'] as const)window.addEventListener(name,e=>{
    if(e.isPrimary&&pressing){pressing=false;interact();}
  },options);
  for(const name of ['input','wheel','click'] as const)root.addEventListener(name,e=>{
    if(!(e.target as Element).closest('.ga-about,.ga-stop,dialog'))interact();
  },{...options,capture:true});
  function frame(now:number){
    raf=0;
    if(frozen())return;
    if(now+.15<drawn){wake();return;}
    const gl=view==='desk'||view==='palm'||way()<1||dirty&&view==='eye';
    if(dirty)resize();
    if(gl&&!room.begin(now)){wake();return;}
    const before=clock,dt=Math.max(0,(now-last)/1000);
    last=now;drawn=Math.max(now,drawn)+1000/60;clock+=dt*(fast?2:1);
    if(sweep){
      const t=clamp((clock-sweep.start)/1.1);sweep.set(ease(t));
      if(t===1)sweep=undefined;
    }
    if(blink&&clock-blink.at>=.26){const {to}=blink;blink=undefined;opened=clock;enter(to,true);}
    const age=clock-switched,flying=way()<1;
    zoom+=(targetZoom-zoom)*(1-Math.exp(-dt*4));
    cover.style.opacity=String(blink?ease((clock-blink.at)/.24):opened<0?0:1-ease((clock-opened)/.42));
    let moving=flying||!!blink||opened>=0&&clock-opened<.43||age<.43;
    if(view==='desk'){desk(age,before);moving=true;}
    else if(view==='eye'){
      resize();if(flying||stale)instrument(age);observe();
      moving ||= optic.lesson==='search'||(optic.lesson==='salt'&&clock-selected<3.1);
    }
    else if(view==='palm'){palm(age);moving=!!finale.hidden||age<13||Math.abs(zoom-targetZoom)>.001;}
    else {
      audio.update(0);
      // On the way from the palm to the papers the hand and the metal stay in it.
      if(flying&&handed)room.draw(true,clock,20,1,0,sample,false,warmth(20,handTemp).liquid,heading,pitch,zoom,'table',way());
      else if(flying)instrument(age);
      if(view==='balance')moving=weigh.update(clock)||moving;
    }
    stale=false;
    show();
    if(first){
      first=false;end.start();
      loading.style.pointerEvents='none';
      loading.animate([{opacity:1},{opacity:0}],{duration:620,easing:'ease-in-out'}).onfinish=()=>loading.remove();
      jaws(Number(jaw.value)/100);
      root.dataset.ready='true';
    }
    stamp();plan();
    if(moving||sweep)wake();
    else{room.rest();resting=true;}
  }
  initialized=true;wake();
  window.addEventListener('hashchange',()=>{if(location.hash!=='#gallij')location.reload();},options);
  return {leave(){
    end.send(false);
    alarm.reset();stop();observer.disconnect();removeGuide();events.abort();void audio.close();
    room.dispose();root.remove();
  }};
}
