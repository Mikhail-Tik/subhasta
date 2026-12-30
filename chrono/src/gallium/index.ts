import * as T from 'three';
import { sound } from './audio';
import { laboratory, V, wick } from './bench';
import { hand } from './hand';
import { galliumDrop } from './metal';
import { ocular } from './ocular';
import { clamp, contrast, ease, type Sample, violet, warmth } from './physics';
import { identify, opticalState, type Lesson, signatures } from './light';
import './desk.css';
import './light.css';
import './paper.css';
import { article } from './article';
import { balance } from './balance';
import { guide, type XY } from './guide';
import { writing } from './writing';
import type { View } from './questions';


const samples:Record<Sample,string>={sodium:'Натрий',zinc:'Цинк',copper:'Медь',ore:'Руда'};
const controls=`
  <div class="ga-lab" hidden><section class="ga-article"></section><section class="ga-balance"></section><section class="ga-pen"></section></div>
  <div class="ga-shade"></div>
  <div class="ga-ui">
    <header>
      <div><a href="#chemistry">Химия</a><time></time></div>
      <div class="ga-tools">
        <button class="ga-sound" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/><path class="ga-waves"/></svg>Звук</button>
        <button class="ga-about">Что я вижу</button>
        <button class="ga-hide" aria-label="Скрыть подписи" title="Вернуть касанием или клавишей H">⛶</button>
      </div>
    </header>
    <div class="ga-intro"><small>Вам 37 лет</small>Вы — Поль Эмиль Лекок де Буабодран</div>
    <button class="ga-tip">Взглянуть в окуляр</button>
    <div class="ga-message" aria-live="polite"></div>
    <div class="ga-choices">
      <button class="ga-select" aria-expanded="false">Пробы</button>
      <div hidden class="ga-probes" role="group" aria-label="Пробы"><button data-sample="lamp">Лампа</button>${Object.entries(samples).map(([id,name])=>'<button data-sample="'+id+'">'+name+'</button>').join('')}<button data-sample="match">Угадай</button></div>
    </div>
    <label class="ga-scale"><b aria-hidden="true"></b><span>Щель</span><input type="range" min="0" max="100" value="65" aria-label="Ширина щели"></label>
    <label class="ga-negative">Закройте цинк<input type="range" value="0" min="0" max="100" aria-label="Трафарет цинка"></label>
    <div class="ga-temp"><small>Галлий на ладони</small><output></output></div>
    <footer>
      <nav aria-label="Место опыта">
        <button data-view="desk">Стол</button><button data-view="eye">Окуляр</button><button data-view="article">Клетка</button><button data-view="balance">Весы</button><button data-view="palm">Ладонь</button><button data-view="pen">Перо</button>
      </nav>
      <span class="ga-note">Дома не повторяйте. Искра и соли — только в лаборатории.</span>
      <div class="ga-actions"><button class="ga-close">Ближе</button><button class="ga-again">Ещё раз</button><button class="ga-write">Записать →</button></div>
    </footer>

  </div>
  <div class="ga-cover"></div>
  <dialog aria-label="Об опыте">
    <h2>Две фиолетовые линии</h2>
    <p>Вы у искрового спектроскопа во Франции. Поверните стол мышью или пальцем. Посмотрите в окуляр, смените пробу. Коснитесь деления или ведите шкалу под нитью. Стрелки ← → поворачивают трубку, ↑ ↓ меняют щель. Клавиша H скрывает подписи.</p>
    <p><strong>27 августа 1875.</strong> В растворе из цинковой обманки рудника Пьерфит Лекок заметил слабую линию. Повторил опыт с большей пробой. К ночи на 28 августа был уверен, что нашёл новый элемент.</p>
    <p><strong>22 ноября.</strong> Дмитрий Менделеев предположил, что галлий и есть предсказанный им в России экаалюминий. Для него в таблице оставалось пустое место. Расчётная плотность — 5,9. Первое измерение дало 4,7, повторные на большей пробе — в среднем 5,935.</p>
    <p><strong>Источники.</strong> Лекок, «Световые спектры» (1874), с. 3, 9–10, 15–16. «О новом металле, галлии» (1877), с. 103–105, 114. Парижская академия наук, т. 81, с. 493–495, 969–972, т. 82, с. 168, 1036–1037, т. 83, с. 612–613.</p>
    <p><strong>Реконструкция.</strong> Обстановка, рука, записи и звук. Шкала в нанометрах и часть линий по справочнику NIST. Яркость условна. Температура кожи принята за 33 °C, время нагрева сокращено. Температура плавления по справочнику Королевского химического общества.</p>
    <p><strong>Упрощения.</strong> Ход лучей, тень и положение зеркал условны. Сплошной свет лампы идеализирован. Прибор и шкала современные по расчёту. Показываем часть линий, их ширина и яркость усилены. Подвижный трафарет и сравнение проб придуманы для опыта.</p>
    <p>Статья изложена по печатному тексту. Масса 69,723 дана по современным данным. Вид весов, полости, слияние и показания в мг — реконструкция, размеры увеличены. Плотность воды принята за 1 г/см³, подвес обнулён, влиянием воздуха пренебрегаем.</p>
    <p>Металл в начале при 21 °C. Температуру кожи можно изменить во вкладке «Почему так» на ладони. Форма кристалла, плёнка и след пальца условны. Отражение комнаты записано в начале опыта. На листе Aᵣ округлены до 70 и 16. Запись хранится только в этом браузере.</p>
    <p>Кисть и кожа — MakeHuman HM08, MargaretToigo и Mindfront (CC0). Звук — USC, Крейг Смит (CC0), collettivocromocinque (общественное достояние). Голоса и музыки нет.</p>
    <p>Дома не повторяйте. Искра и соли — только в лаборатории.</p>
    <button>К опыту</button>
  </dialog>`;

export async function gallium(host:HTMLElement) {
  const root=document.createElement('section');
  root.className='ga';root.setAttribute('aria-label','Галлий. Опыт Лекока де Буабодрана');
  // A usable aperture is painted before WebGL, texture decoding or the first shader compilation.
  root.innerHTML=`<div class="ga-loading"><small>Франция · 27 августа 1875</small>
    <h1>Вы — Поль Эмиль Лекок де Буабодран</h1>
    <div class="ga-beam"><i></i></div>
    <label>Пока глаза привыкают, измените ширину щели
      <input aria-label="Щель лампы" type="range" value="78"></label>
    <p>Дома не повторяйте. Искра и соли — только в лаборатории.</p></div>`;
  host.append(root);
  // Request both digit and Cyrillic ranges before the first reading. An
  // arriving fallback replacement must not move the scale during a pause.
  void document.fonts.load('400 17px "JetBrains Mono"','0123456789, нм').catch(()=>{});
  const loading=root.firstElementChild as HTMLElement, jaw=loading.querySelector('input')!;
  jaw.oninput=()=>loading.style.setProperty('--slit',1+Number(jaw.value)*.29+'px');
  await new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(31,1,.004,5);
  const canvas=renderer.domElement, glass=document.createElement('canvas');
  glass.className='ga-eye';glass.hidden=true;glass.tabIndex=0;
  glass.setAttribute('aria-label','Зрительная трубка. Ведите шкалу или нажимайте стрелки.');
  const eye=ocular(glass), bench=laboratory(scene), audio=sound();
  const arm=await hand(scene,bench), drop=galliumDrop(scene,renderer,bench.noiseMap,wick);
  // Upload the skinned hand and prepare the light and spark together on a
  // small, detached surface. The aperture stays usable during compilation.
  renderer.setSize(192,108,false);
  camera.aspect=16/9;camera.position.set(.055,.417,.902);
  camera.lookAt(.055,.09,.034);camera.updateProjectionMatrix();
  bench.update(0,1,1,'zinc');arm.update(0,false,1,1,.011,true);
  await renderer.compileAsync(scene,camera);
  renderer.render(scene,camera);
  root.append(canvas,glass);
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
  const events=new AbortController(), options={signal:events.signal};
  const ratio=()=>camera.aspect;
  function resize(){
    const w=root.clientWidth,h=root.clientHeight;
    const scale=Math.min(devicePixelRatio,1.75,Math.sqrt(3_686_400/(w*h)));
    renderer.setPixelRatio(scale);renderer.setSize(w,h,false);
    eye.resize(canvas.width,canvas.height);
    camera.aspect=w/h;
  }
  resize();const observer=new ResizeObserver(resize);observer.observe(root);

  function listen(on:boolean){
    started=true;muted=!on;
    speaker.setAttribute('aria-pressed',String(on));
    select('.ga-waves').setAttribute('d',on?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6');
    audio.start(on);
  }
  select('.ga-waves').setAttribute('d','M16 9l6 6m0-6-6 6');
  function touch(){ if(!started)listen(true); }
  speaker.onclick=()=>listen(!started||muted);

  select('header a').onclick=()=>{location.hash='chemistry';location.reload();};
  function clutter(off:boolean){
    clean=off;ui.hidden=off;
    canvas.style.cursor=glass.style.cursor=off?'none':'';
  }
  select('.ga-hide').onclick=()=>clutter(true);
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
  article(select('.ga-article'),{play:audio.play,next:()=>go('balance')});
  writing(select('.ga-pen'),{play:audio.play});
  const weigh=balance(select('.ga-balance'),{play:audio.play,next:()=>go('palm')});
  const removeGuide=guide(root,dialog,()=>({
    view,optic,sample,centre,dark:clock>extinguished+1.13,found:Number.isFinite(found),second:Number.isFinite(repeat),
    stage:select('.ga-'+(view==='balance'?'balance':'pen')).dataset.stage??'',
    heat:warmth(clock-switched,handTemp).liquid,skin:handTemp,
    project:(key):XY=>{
      const obj=key==='wick'?wick:key==='arc'?bench.electrode:key==='tube'?bench.eyepiece:arm.contact;
      const pt=obj.clone().project(camera);
      return [(pt.x+1)*root.clientWidth*.5,(1-pt.y)*root.clientHeight*.5];
    },
    tryPalm:value=>{handTemp=value;go('palm');}
  }),audio.pause);
  select('.ga-write').onclick=()=>go('pen');
  function labels() {
    root.dataset.view=view;
    const palm=view==='palm', scope=view==='eye';
    const work=view==='article'||view==='balance'||view==='pen';
    glass.hidden=!scope;canvas.hidden=scope||work;lab.hidden=!work;
    for(const id of ['article','balance','pen'])select('.ga-'+id).hidden=view!==id;
    root.dataset.lesson=optic.lesson;
    choices.hidden=!scope;
    dropdown.hidden=true;picker.setAttribute('aria-expanded','false');
    picker.textContent=(optic.lesson==='lamp'?'Лампа':optic.lesson==='match'?'Пробы':samples[sample])+'  ▾';
    select('.ga-scale').hidden=!scope||optic.lesson==='match';
    select('.ga-negative').hidden=!scope||optic.lesson!=='search'||sample!=='ore'||optic.stencil>=1;
    select('.ga-actions').hidden=select('.ga-temp').hidden=!palm;
    select('.ga-note').hidden=view!=='desk';
    select('time').textContent=view==='pen'?'Тетрадь':view==='article'?'Франция  ·  1875–1876':view==='balance'||palm?'Франция  ·  1876 год':'Франция  ·  27 августа 1875';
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
      optic.unknown=signatures[matchCount++%2];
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
  function go(id:View){
    touch();audio.play(id==='palm'?'sleeve':id==='article'||id==='pen'?'page':'move');
    if(clean)clutter(false);
    view=id; switched=clock; heading=pitch=zoom=targetZoom=0;
    closer.textContent='Ближе';breath=0;
    if(id==='eye') {
      if(!Number.isFinite(extinguished)&&optic.lesson==='lamp')adjusted=false;
      if(Number.isFinite(extinguished)&&optic.lesson==='lamp')teach('spark');
      adapted=clock;selected=clock;
    }
    if(id==='desk'){extinguished=Infinity;optic.lesson='lamp';revisit=true;adjusted=false;jaws(.78);}
    labels();
  }
  function lamp(){
    touch();
    if(Number.isFinite(extinguished)){if(clock-extinguished>1.75)go('eye');return;}
    go('eye');
  }
  hint.onclick=lamp;
  picker.onclick=()=>{dropdown.hidden=!dropdown.hidden;picker.setAttribute('aria-expanded',String(!dropdown.hidden));};
  negative.oninput=()=>{optic.stencil=Number(negative.value)/100;};
  negative.onpointerdown=()=>{touch();audio.play('move');};
  root.querySelectorAll<HTMLElement>('button[data-view]').forEach(b=>b.onclick=()=>go(b.dataset.view as View));
  root.querySelectorAll<HTMLElement>('[data-sample]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.sample!;
    if(id==='match'||id==='lamp'){touch();audio.play('glass');teach(id);}else choose(id as Sample);
  });
  select('.ga-again').onclick=()=>go('palm');
  function magnify(x:number){
    targetZoom=clamp(x);closer.textContent=targetZoom>.5?'Дальше':'Ближе';
  }
  closer.onclick=()=>magnify(targetZoom>.5?0:1);
  message.onclick=event=>{
    const action=(event.target as HTMLElement).dataset.action;
    if(action==='flash'){
      go('desk');sample='zinc';extinguished=clock;audio.play('sleeve');return;
    }
    if(action==='salt'||action==='match'){audio.play('glass');teach(action);}
    if(action==='ore')choose('ore');
    if(action==='second'){repeat=clock;audio.play('glass');}
    if(action==='article')go('article');
  };
  slider.oninput=()=>{touch();jaws(Number(slider.value)/100);adjusted=true;};
  slider.onpointerdown=()=>{touch();audio.play('click');};

  const marker=V();
  let down:{x:number;y:number;heading:number;pitch:number;centre:number}|undefined;
  function drag(e:PointerEvent){
    if(!down)return;
    const dx=e.clientX-down.x, dy=e.clientY-down.y;
    if(view==='eye'&&optic.lesson==='match'){
      optic.offset=clamp((e.clientY-root.clientHeight*(ratio()<1?.439:.505))/Math.min(root.clientHeight*.15,root.clientWidth*.158),-1,1);
      optic.choice=-1;
    }
    else if(view==='eye'&&optic.lesson!=='search'){jaws(e.clientX/root.clientWidth);adjusted=true;}
    else if(view==='eye') centre=eye.aim(down.centre,-dx*canvas.width/root.clientWidth);
    else {
      heading=down.heading-dx*3/root.clientWidth;
      pitch=clamp(down.pitch+dy*2.2/root.clientHeight,-.32,.88);
      if(view==='palm')heading=clamp(heading,-1.15,1.15);
    }
  }
  for(const field of [canvas,glass]){
    field.onpointerdown=e=>{
      if(clean){clutter(false);return;}
      touch();field.setPointerCapture(e.pointerId);
      down={x:e.clientX,y:e.clientY,heading,pitch,centre};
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
          if(optic.lesson==='search')centre=eye.aim(centre,(e.clientX/root.clientWidth-.5)*canvas.width);
          else {jaws(e.clientX/root.clientWidth);adjusted=true;}
          audio.play('click');
        }else magnify(targetZoom>.5?0:1);
      }
      down=undefined;
    };
    field.onwheel=e=>{
      e.preventDefault();
      if(view==='eye'&&optic.lesson==='search')centre=eye.aim(centre,e.deltaY*.45);
      else if(view==='eye'){jaws(slit-Math.sign(e.deltaY)*.09);adjusted=true;}
      else magnify(targetZoom-Math.sign(e.deltaY)*.22);
    };
  }
  window.addEventListener('keydown',e=>{
    if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.target instanceof HTMLInputElement && e.target.type!=='range')return;
    if(e.code==='KeyH'){clutter(!clean);return;}
    if(e.key==='Escape'){if(clean)clutter(false);else go('desk');return;}
    if(e.target instanceof HTMLInputElement)return;
    if(view==='eye'&&optic.lesson==='match'){
      if(e.key==='ArrowDown'||e.key==='ArrowUp')weighSignature(e.key==='ArrowDown'?1:0);
      return;
    }
    if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){
      e.preventDefault();if(view==='desk')lamp();else if(view==='palm')magnify(1-targetZoom);
    }
    if(view==='eye'){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')centre=clamp(centre+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?5:.5),400,650);
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        jaws(slit+(e.key==='ArrowUp'?.05:-.05));adjusted=true;
      }
    }
  },options);

  function look(at:T.Vector3, distance:number, tilt:number, fov:number) {
    camera.position.setFromSphericalCoords(distance,Math.PI/2-tilt-pitch,heading);
    camera.position.add(at);camera.lookAt(at);
    camera.fov=fov;camera.updateProjectionMatrix();
  }
  function desk(age:number, previous:number){
    const since=clock-extinguished;
    if(previous<extinguished+.95&&since>=.95)audio.play('click');
    const power=ease((since-1.25)/.12);
    const lit=1-ease((since-.91)/.27);
    bench.update(clock,lit,power,sample);
    const tube=since<0||since>2.12;
    arm.update(clock,false,tube?(since<0?age:since-2.12):since,lit,.011,tube);
    drop(false,clock,0,arm.contact,arm.wrist.quaternion);
    const fov=31-zoom*8, narrow=Math.min(1,ratio()/1.57);
    look(V(.055,.09+.003*Math.sin(clock*1.25),.034),.928/narrow,.36+.004*Math.sin(clock*.84),fov);
    camera.updateMatrixWorld();
    marker.copy(bench.eyepiece).project(camera);
    marker.x=(marker.x+1)*root.clientWidth*.5;marker.y=(1-marker.y)*root.clientHeight*.5;
    intro.hidden=age>7||since>0||revisit;
    hint.hidden=since>=0&&since<3.22;
    const call=since>=0?'Посмотреть на искру':'Свет лампы в окуляре';
    if(hint.textContent!==call)hint.textContent=call;
    const bound=Math.min(root.clientWidth*.85,Math.max(213,root.clientWidth*.22));
    hint.style.left=clamp(marker.x,bound,root.clientWidth-20)+'px';
    hint.style.top=clamp(marker.y,root.clientHeight*.28,root.clientHeight*.72)+'px';
    audio.update(power);
    renderer.render(scene,camera);
  }
  function observe(){
    const dark=clock-adapted;
    const second=ease((clock-repeat)/1.2);
    const ore=sample==='ore';
    const lesson=optic.lesson;
    if(lesson==='lamp'){
      if(!adjusted||slit>.36)prompt('Сузьте щель. Как меняется радуга?');
      else prompt('Видны все цвета. Погасить лампу →','flash');
    }else if(lesson==='spark'){
      if(!adjusted||slit>.35)prompt('Куда делись цвета? Сузьте ту же щель');
      else prompt('Каждая полоска — та же щель в одном цвете. К натрию →','salt');
    }else if(lesson==='salt'){
      if(clock-selected<3.1)prompt('Натрий в поваренной соли так же окрашивает пламя');
      else prompt('У каждого элемента свои цвета. Угадать пробу →','match');
    }else if(lesson==='match'){
      if(optic.choice<0)prompt('Наложите пробу на знакомые полоски');
      else if(identify(optic.unknown,signatures[optic.choice]))prompt('Все линии совпали. Теперь руда из Пьерфита →','ore');
      else prompt('Полоски разошлись. Сдвиньте пробу');
    }else if(!ore){
      if(clock-selected<3.6)prompt('У каждого элемента свой рисунок линий');
      else prompt('Сравнить с рудой из Пьерфита','ore');
    }else if(optic.stencil<.95&&!Number.isFinite(found))prompt('Заслоните знакомые линии цинка');
    else if(!Number.isFinite(found)){
      if(Math.abs(centre-violet)>6)prompt(centre>violet?'Подведите нить к слабой линии слева':'Слабая линия правее нити');
      else if(slit>.31)prompt('Сузьте щель');
      else if(contrast(centre,slit,dark)<.73)prompt('Дайте глазам привыкнуть к темноте');
      else {found=clock;audio.play('inhale');}
    }else if(!Number.isFinite(repeat)){
      if(clock-found<2.8)prompt('У цинка здесь пусто');
      else prompt('Проверить на второй пробе','second');
    }else if(clock-repeat<3.35)prompt('Две фиолетовые линии. Галлий.');
    else if(clock-repeat<4.95)prompt('Не его ли предсказал Менделеев?');
    else prompt('Сверить с прогнозом Менделеева →','article');
    if(Number.isFinite(found))optic.stencil=0;
    const mask=ore&&lesson==='search'&&optic.stencil<.95&&!Number.isFinite(found);
    select('.ga-negative').hidden=!mask;
    select('.ga-scale').hidden=mask||lesson==='match';
    eye.draw(clock,centre,slit,dark,sample,second,optic);
    audio.update(lesson==='lamp'?0:.225);
  }
  function palm(age:number) {
    const heat=warmth(age,handTemp);
    bench.update(clock,1,0,sample);
    arm.update(clock,true,age,1,.0103+.0013*heat.liquid);
    if(!drop(true,clock,heat.liquid,arm.contact,arm.wrist.quaternion)){
      cover.style.opacity='1';
      return;
    }
    const target=arm.contact.clone().lerp(V(0,.1,.32),.28);
    look(target,.274/Math.min(1,ratio()/1.43),.788+.012*Math.sin(clock*.97),26-zoom*11);
    renderer.render(scene,camera);
    const reading=age<2.1?'Кожа ≈ '+handTemp+' °C':handTemp<29.8?'Галлий остался твёрдым':heat.liquid===0?'Галлий нагревается':heat.liquid<1?'Плавление при 29,8 °C':'Галлий расплавился';
    if(temp.textContent!==reading) temp.textContent=reading;
    if(age>3.3&&breath===0){audio.play('inhale');breath++;}
    if(age>5&&breath===1){audio.play('exhale');breath++;}
    if(age>10.2&&breath===2){audio.play('move');breath++;}
    audio.update(0);
  }
  labels();
  let last=performance.now(), raf=0;
  function frame(now:number){
    const previous=clock,dt=Math.max(0,Math.min((now-last)/1000,.35));
    last=now;
    if(dialog.open){raf=requestAnimationFrame(frame);return;}
    if(!document.hidden)clock+=dt;
    const age=clock-switched;
    zoom+=(targetZoom-zoom)*(1-Math.exp(-dt*4));
    cover.style.opacity=String(1-ease(age/.42));
    if(view==='desk')desk(age,previous);
    else if(view==='eye')observe();
    else if(view==='palm')palm(age);
    else {audio.update(0);if(view==='balance')weigh(clock);}
    if(first){
      first=false;loading.remove();jaws(Number(jaw.value)/100);
      root.dataset.ready='true';
    }
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  window.addEventListener('hashchange',()=>{if(location.hash!=='#gallij')location.reload();},options);
  return {leave(){
    cancelAnimationFrame(raf);observer.disconnect();removeGuide();events.abort();void audio.close();
    scene.traverse(o=>{
      if(o instanceof T.Mesh||o instanceof T.Sprite||o instanceof T.Points||o instanceof T.Line){
        o.geometry.dispose();o.material.dispose();
      }
    });
    renderer.dispose();root.remove();
  }};
}
