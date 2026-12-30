import * as T from 'three';
import { sound } from './audio';
import { laboratory, V, wheel, wick } from './bench';
import { hand } from './hand';
import { galliumDrop } from './metal';
import { ocular } from './ocular';
import { clamp, contrast, ease, type Sample, violet, warmth } from './physics';
import './desk.css';

type View = 'desk'|'eye'|'palm';
const samples:Record<Sample,string>={sodium:'Натрий',zinc:'Цинк',copper:'Медь',ore:'Руда'};
const controls=`
  <div class="ga-shade"></div>
  <div class="ga-ui">
    <header>
      <div><a href="#chemistry">Химия</a><time></time></div>
      <div class="ga-tools">
        <button class="ga-sound" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/><path class="ga-waves"/></svg>Звук</button>
        <button class="ga-about">Об опыте</button>
      </div>
    </header>
    <div class="ga-intro"><small>Вам 37 лет</small>Вы — Поль Эмиль Лекок де Буабодран</div>
    <button class="ga-tip">Погасить лампу</button>
    <div class="ga-message" aria-live="polite"></div>
    <label class="ga-scale">Щель <span>уже</span><input type="range" min="0" max="100" value="65" aria-label="Ширина щели"><span>шире</span></label>
    <div class="ga-temp"><small>Галлий на ладони</small><output></output></div>
    <footer>
      <nav aria-label="Место опыта">
        <button data-view="desk">Стол</button><button data-view="eye">Окуляр</button><button data-view="palm">Ладонь</button>
      </nav>
      <span class="ga-note">Дома не повторяйте. Искра и соли — только в лаборатории.</span>
      <div class="ga-probes" role="group" aria-label="Пробы">${Object.entries(samples).map(([id,name])=>'<button data-sample="'+id+'">'+name+'</button>').join('')}</div>
      <div class="ga-actions"><button class="ga-close">Ближе</button><button class="ga-again">Ещё раз</button></div>
    </footer>
    <button class="ga-hide" title="Вернуть касанием или клавишей H">Скрыть подписи</button>
  </div>
  <div class="ga-cover"></div>
  <dialog aria-label="Об опыте">
    <h2>Две фиолетовые линии</h2>
    <p>Вы у искрового спектроскопа во Франции. Поверните стол мышью или пальцем. Посмотрите в окуляр, смените пробу. Коснитесь деления или ведите шкалу под нитью. Стрелки ← → поворачивают трубку, ↑ ↓ меняют щель. Клавиша H скрывает подписи.</p>
    <p><strong>27 августа 1875.</strong> В растворе из цинковой обманки рудника Пьерфит Лекок заметил слабую линию. Повторил опыт с большей пробой. К ночи на 28 августа был уверен, что нашёл новый элемент.</p>
    <p><strong>22 ноября.</strong> Дмитрий Менделеев предположил, что галлий и есть предсказанный им в России экаалюминий. Для него в таблице оставалось пустое место. Расчётная плотность — 5,9. Первое измерение дало 4,7, повторные на большей пробе — в среднем 5,935.</p>
    <p><strong>Источники.</strong> Лекок, «Световые спектры» (1874), с. 3, 9–10, 15–16. «О новом металле, галлии» (1877), с. 103–105, 114. Парижская академия наук, т. 81, с. 493–495, 969–972, т. 82, с. 168, 1036–1037, т. 83, с. 612–613.</p>
    <p><strong>Реконструкция.</strong> Обстановка, рука, записи и звук. Шкала в нанометрах и часть линий по справочнику NIST. Яркость условна. Температура кожи принята за 33 °C, время нагрева сокращено. Температура плавления по справочнику Королевского химического общества.</p>
    <p>Кисть и кожа — MakeHuman HM08, MargaretToigo и Mindfront (CC0). Звук — USC, Крейг Смит (CC0), collettivocromocinque (общественное достояние). Голоса и музыки нет.</p>
    <p>Дома не повторяйте. Искра и соли — только в лаборатории.</p>
    <button>К опыту</button>
  </dialog>`;

export async function gallium(host:HTMLElement) {
  const root=document.createElement('section');
  root.className='ga';root.setAttribute('aria-label','Галлий. Опыт Лекока де Буабодрана');
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(31,1,.004,5);
  const canvas=renderer.domElement, glass=document.createElement('canvas');
  glass.className='ga-eye';glass.hidden=true;glass.tabIndex=0;
  glass.setAttribute('aria-label','Зрительная трубка. Ведите шкалу или нажимайте стрелки.');
  const eye=ocular(glass), bench=laboratory(scene), audio=sound();
  const arm=await hand(scene,bench), drop=galliumDrop(scene,renderer,bench.noiseMap,wick);
  root.append(canvas,glass);
  root.insertAdjacentHTML('beforeend',controls);
  host.append(root);
  const select=<E extends Element=HTMLElement>(s:string)=>root.querySelector<E>(s)!;
  const hint=select('.ga-tip'), intro=select('.ga-intro'), message=select('.ga-message'), ui=select('.ga-ui');
  const slider=select<HTMLInputElement>('input'), dialog=select<HTMLDialogElement>('dialog');
  const cover=select('.ga-cover'), temp=select('output'), closer=select('.ga-close'), speaker=select('.ga-sound');
  let view:View='desk', sample:Sample='zinc', centre=480, slit=.65;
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
  select('.ga-about').onclick=()=>dialog.showModal();
  select('dialog button').onclick=()=>dialog.close();
  select('header a').onclick=()=>{location.hash='chemistry';location.reload();};
  function clutter(off:boolean){
    clean=off;ui.hidden=off;
    canvas.style.cursor=glass.style.cursor=off?'none':'';
  }
  select('.ga-hide').onclick=()=>clutter(true);

  function prompt(text:string,action?:string) {
    if(message.dataset.key===text)return;
    message.dataset.key=text;
    message.replaceChildren();
    if(action){
      const b=document.createElement('button'); b.textContent=text;b.dataset.action=action;
      message.append(b);
    }else message.textContent=text;
  }
  function labels() {
    root.dataset.view=view;
    const palm=view==='palm', scope=view==='eye';
    glass.hidden=!scope;canvas.hidden=scope;
    select('.ga-probes').hidden=select('.ga-scale').hidden=!scope;
    select('.ga-actions').hidden=select('.ga-temp').hidden=!palm;
    select('.ga-note').hidden=view!=='desk';
    select('time').textContent=palm?'Франция  ·  1876 год':'Франция  ·  27 августа 1875';
    root.querySelectorAll<HTMLElement>('button[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    root.querySelectorAll<HTMLElement>('[data-sample]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sample===sample)));
    hint.hidden=intro.hidden=true;prompt('');
  }
  function choose(id:Sample){
    touch();audio.play('glass');
    sample=id; selected=clock; adapted=clock;
    // Replicate the mount turning to the comparison lines. The ore keeps the
    // zinc setting so a new mark can be found relative to the known pattern.
    if(id==='sodium')centre=589;
    else if(id==='copper')centre=520;
    else if(id==='zinc'||!Number.isFinite(found))centre=480;
    else centre=violet;
    labels();
  }
  function go(id:View){
    touch();audio.play(id==='palm'?'sleeve':'move');
    view=id; switched=clock; heading=pitch=zoom=targetZoom=0;
    closer.textContent='Ближе';breath=0;
    if(id==='eye') { extinguished=clock-4;adapted=clock;selected=clock; }
    if(id==='desk')extinguished=Infinity;
    labels();
  }
  function lamp(){
    touch();
    if(Number.isFinite(extinguished)){if(clock-extinguished>1.75)go('eye');return;}
    extinguished=clock;audio.play('sleeve');
  }
  hint.onclick=lamp;
  root.querySelectorAll<HTMLElement>('button[data-view]').forEach(b=>b.onclick=()=>go(b.dataset.view as View));
  root.querySelectorAll<HTMLElement>('[data-sample]').forEach(b=>b.onclick=()=>choose(b.dataset.sample as Sample));
  select('.ga-again').onclick=()=>go('palm');
  function magnify(x:number){
    targetZoom=clamp(x);closer.textContent=targetZoom>.5?'Дальше':'Ближе';
  }
  closer.onclick=()=>magnify(targetZoom>.5?0:1);
  message.onclick=event=>{
    const action=(event.target as HTMLElement).dataset.action;
    if(action==='ore')choose('ore');
    if(action==='second'){repeat=clock;audio.play('glass');}
    if(action==='palm')go('palm');
  };
  slider.oninput=()=>{touch();slit=Number(slider.value)/100;};
  slider.onpointerdown=()=>{touch();audio.play('click');};

  const marker=V();
  let down:{x:number;y:number;heading:number;pitch:number;centre:number}|undefined;
  function drag(e:PointerEvent){
    if(!down)return;
    const dx=e.clientX-down.x, dy=e.clientY-down.y;
    if(view==='eye') centre=eye.aim(down.centre,-dx*canvas.width/root.clientWidth);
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
      if(Math.hypot(e.clientX-down.x,e.clientY-down.y)<6) {
        if(view==='desk'){
          if(Math.hypot(e.clientX-marker.x,e.clientY-marker.y)<.13*root.clientHeight)lamp();
          else if(Number.isFinite(extinguished))go('eye');
          else if(Math.abs(e.clientX-root.clientWidth/2)<root.clientWidth*.16)dialog.showModal();
        }else if(view==='eye'){
          centre=eye.aim(centre,(e.clientX/root.clientWidth-.5)*canvas.width);audio.play('click');
        }else magnify(targetZoom>.5?0:1);
      }
      down=undefined;
    };
    field.onwheel=e=>{
      e.preventDefault();
      if(view==='eye')centre=eye.aim(centre,e.deltaY*.45);
      else magnify(targetZoom-Math.sign(e.deltaY)*.22);
    };
  }
  window.addEventListener('keydown',e=>{
    if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='KeyH'){clutter(!clean);return;}
    if(e.key==='Escape'){if(clean)clutter(false);else go('desk');return;}
    if(e.target===slider)return;
    if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){
      e.preventDefault();if(view==='desk')lamp();else if(view==='palm')magnify(1-targetZoom);
    }
    if(view==='eye'){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')centre=clamp(centre+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?5:.5),400,650);
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        slit=clamp(slit+(e.key==='ArrowUp'?.05:-.05));slider.value=String(slit*100);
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
    arm.update(clock,false,since,lit,.011);
    drop(false,clock,0,arm.contact,arm.wrist.quaternion);
    const fov=31-zoom*8, narrow=Math.min(1,ratio()/1.57);
    look(V(0,.135+.003*Math.sin(clock*1.25),0),.78/narrow,.36+.004*Math.sin(clock*.84),fov);
    camera.updateMatrixWorld();
    marker.copy(Number.isFinite(extinguished)?bench.eyepiece:wheel).project(camera);
    marker.x=(marker.x+1)*root.clientWidth*.5;marker.y=(1-marker.y)*root.clientHeight*.5;
    intro.hidden=age>7||since>0;
    hint.hidden=since>=0&&since<2.18;
    const call=since>=0?'Взглянуть в окуляр':'Погасить лампу';
    if(hint.textContent!==call)hint.textContent=call;
    const bound=Math.min(root.clientWidth*.85,Math.max(213,root.clientWidth*.22));
    hint.style.left=clamp(marker.x,bound,root.clientWidth-20)+'px';
    hint.style.top=clamp(marker.y,root.clientHeight*.28,root.clientHeight*.75)+'px';
    audio.update(power);
    renderer.render(scene,camera);
  }
  function observe(){
    const dark=clock-adapted;
    const second=ease((clock-repeat)/1.2);
    const ore=sample==='ore';
    if(!ore){
      if(clock-selected<3.6)prompt('У каждого элемента свой рисунок линий');
      else prompt('Сравнить с рудой из Пьерфита','ore');
    }else if(!Number.isFinite(found)){
      if(Math.abs(centre-violet)>6)prompt(centre>violet?'Подведите нить к слабой линии слева':'Слабая линия правее нити');
      else if(slit>.31)prompt('Сузьте щель');
      else if(contrast(centre,slit,dark)<.73)prompt('Дайте глазам привыкнуть к темноте');
      else {found=clock;audio.play('inhale');}
    }else if(!Number.isFinite(repeat)){
      if(clock-found<2.8)prompt('У цинка здесь пусто');
      else prompt('Проверить на второй пробе','second');
    }else if(clock-repeat<3.35)prompt('Две фиолетовые линии. Галлий.');
    else if(clock-repeat<6.8)prompt('Не его ли предсказал Менделеев?');
    else prompt('Взять галлий на ладонь','palm');
    eye.draw(clock,centre,slit,dark,sample,second);
    audio.update(.225);
  }
  function palm(age:number) {
    const heat=warmth(age);
    bench.update(clock,1,0,sample);
    arm.update(clock,true,age,1,.0103+.0013*heat.liquid);
    if(!drop(true,clock,heat.liquid,arm.contact,arm.wrist.quaternion)){
      cover.style.opacity='1';
      return;
    }
    const target=arm.contact.clone().lerp(V(0,.1,.32),.28);
    look(target,.274/Math.min(1,ratio()/1.43),.788+.012*Math.sin(clock*.97),26-zoom*11);
    renderer.render(scene,camera);
    const reading=age<2.1?'Кожа ≈ 33 °C':heat.liquid<1?'Плавление при 29,8 °C':'Галлий расплавился';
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
    if(!dialog.open&&!document.hidden)clock+=dt;
    const age=clock-switched;
    zoom+=(targetZoom-zoom)*(1-Math.exp(-dt*4));
    cover.style.opacity=String(1-ease(age/.58));
    if(view==='desk')desk(age,previous);
    else if(view==='eye')observe();
    else palm(age);
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  window.addEventListener('hashchange',()=>{if(location.hash!=='#gallij')location.reload();},options);
  return {leave(){
    cancelAnimationFrame(raf);observer.disconnect();events.abort();void audio.close();
    scene.traverse(o=>{
      if(o instanceof T.Mesh||o instanceof T.Sprite||o instanceof T.Points||o instanceof T.Line){
        o.geometry.dispose();o.material.dispose();
      }
    });
    renderer.dispose();root.remove();
  }};
}
